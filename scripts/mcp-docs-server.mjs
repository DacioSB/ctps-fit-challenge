import fs from "node:fs/promises";
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const DOCS_ROOT = path.resolve(import.meta.dirname, "..", "docs-site", "docs");
const MARKDOWN_EXTENSIONS = new Set([".md", ".mdx"]);

/**
 * Extracts a human-readable title from YAML frontmatter, first H1 heading, or filename.
 * @param {string} content
 * @param {string} relativePath
 * @returns {string}
 */
function extractTitle(content, relativePath) {
  const frontmatterMatch = content.match(
    /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/,
  );
  if (frontmatterMatch) {
    const titleLine = frontmatterMatch[1].match(/^title:\s*(.+)$/m);
    if (titleLine) {
      const raw = titleLine[1].trim();
      const unquoted = raw.replace(/^(['"])(.*)\1$/, "$2").trim();
      if (unquoted.length > 0) {
        return unquoted;
      }
    }
  }

  const h1Match = content.match(/^#\s+(.+)$/m);
  if (h1Match && h1Match[1].trim().length > 0) {
    return h1Match[1].trim();
  }

  return path.basename(relativePath, path.extname(relativePath));
}

/**
 * Recursively collects all Markdown files under `dir` as sorted POSIX relative paths.
 * @param {string} dir
 * @param {string} rootDir
 * @returns {Promise<string[]>}
 */
async function collectMarkdownFiles(dir, rootDir = dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(fullPath, rootDir)));
    } else if (
      entry.isFile() &&
      MARKDOWN_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
    ) {
      const rel = path.relative(rootDir, fullPath).split(path.sep).join("/");
      files.push(rel);
    }
  }

  files.sort((a, b) => a.localeCompare(b));
  return files;
}

/**
 * Lists all Markdown documents in `docs-site/docs/` with relative path and title.
 * @returns {Promise<Array<{ path: string; title: string }>>}
 */
async function listDocs() {
  const relativePaths = await collectMarkdownFiles(DOCS_ROOT);
  const docs = await Promise.all(
    relativePaths.map(async (relPath) => {
      const fullPath = path.join(DOCS_ROOT, relPath);
      const content = await fs.readFile(fullPath, "utf8");
      return {
        path: relPath,
        title: extractTitle(content, relPath),
      };
    }),
  );
  return docs;
}

/**
 * Creates a structured MCP tool error response.
 * @param {string} code
 * @param {string} message
 * @param {string} docPath
 */
function toolError(code, message, docPath) {
  return {
    isError: true,
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            error: code,
            message,
            path: docPath,
          },
          null,
          2,
        ),
      },
    ],
  };
}

/**
 * Validates and resolves a relative document path inside `DOCS_ROOT`.
 * @param {string} docPath
 * @returns {Promise<{ ok: true; fullPath: string } | { ok: false; response: ReturnType<typeof toolError> }>}
 */
async function resolveSafeDocPath(docPath) {
  if (typeof docPath !== "string" || docPath.trim().length === 0) {
    return {
      ok: false,
      response: toolError(
        "INVALID_PATH",
        "O caminho do documento deve ser uma string não vazia.",
        String(docPath ?? ""),
      ),
    };
  }

  if (docPath.includes("\0") || path.isAbsolute(docPath)) {
    return {
      ok: false,
      response: toolError(
        "PATH_OUTSIDE_DOCS",
        "O caminho deve ser relativo ao diretório de documentação.",
        docPath,
      ),
    };
  }

  const resolvedRoot = path.resolve(DOCS_ROOT);
  const resolvedTarget = path.resolve(resolvedRoot, docPath);
  const rel = path.relative(resolvedRoot, resolvedTarget);

  if (rel === "" || rel.startsWith("..") || path.isAbsolute(rel)) {
    return {
      ok: false,
      response: toolError(
        "PATH_OUTSIDE_DOCS",
        "Acesso negado: o caminho tenta sair do diretório de documentação.",
        docPath,
      ),
    };
  }

  let stat;
  try {
    stat = await fs.stat(resolvedTarget);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "ENOENT") {
      return {
        ok: false,
        response: toolError(
          "DOC_NOT_FOUND",
          `Documento não encontrado: ${docPath}`,
          docPath,
        ),
      };
    }
    throw err;
  }

  if (!stat.isFile()) {
    return {
      ok: false,
      response: toolError(
        "DOC_NOT_FOUND",
        `O caminho informado não é um arquivo de documento: ${docPath}`,
        docPath,
      ),
    };
  }

  const [realRoot, realTarget] = await Promise.all([
    fs.realpath(resolvedRoot),
    fs.realpath(resolvedTarget),
  ]);
  const realRel = path.relative(realRoot, realTarget);

  if (realRel === "" || realRel.startsWith("..") || path.isAbsolute(realRel)) {
    return {
      ok: false,
      response: toolError(
        "PATH_OUTSIDE_DOCS",
        "Acesso negado: o caminho resolvido aponta para fora do diretório de documentação.",
        docPath,
      ),
    };
  }

  return { ok: true, fullPath: realTarget };
}

const server = new McpServer({
  name: "ctps-fitness-docs",
  version: "1.0.0",
});

server.registerTool(
  "list_docs",
  {
    title: "Listar Documentos",
    description:
      "Lista todos os documentos Markdown do portal Docusaurus (docs-site/docs/) com caminho relativo e título.",
  },
  async () => {
    const docs = await listDocs();
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ docs }, null, 2),
        },
      ],
    };
  },
);

server.registerTool(
  "get_doc",
  {
    title: "Ler Documento",
    description:
      "Retorna o conteúdo Markdown integral de um documento a partir do seu caminho relativo em docs-site/docs/.",
    inputSchema: {
      path: z
        .string()
        .min(1)
        .describe(
          "Caminho relativo do documento Markdown (ex.: rn-02-totalizador-diario-de-calorias.md).",
        ),
    },
  },
  async ({ path: docPath }) => {
    const resolved = await resolveSafeDocPath(docPath);
    if (!resolved.ok) {
      return resolved.response;
    }

    const content = await fs.readFile(resolved.fullPath, "utf8");
    return {
      content: [
        {
          type: "text",
          text: content,
        },
      ],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Erro fatal no servidor MCP ctps-fitness-docs:", error);
  process.exit(1);
});
