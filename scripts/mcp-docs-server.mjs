import fs from "node:fs/promises";
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const DOCS_ROOT = path.resolve(import.meta.dirname, "..", "docs-site", "docs");
const MARKDOWN_EXTENSIONS = new Set([".md", ".mdx"]);

const SNIPPET_BEFORE = 120;
const SNIPPET_AFTER = 320;
const SNIPPET_OVERLAP_THRESHOLD = 0.6;

// Relevance weights: exact/contains title matches and full phrases rank first,
// followed by headings, title occurrences, body occurrences, and plain terms.
// The title/phrase bonuses are large enough that a document whose title is the
// rule outranks others with many incidental body mentions. A rule ID in the
// title gets an extra bonus so combined queries keep the rule document first.
const TITLE_EXACT_BONUS = 5000;
const TITLE_CONTAINS_BONUS = 1000;
const RULE_ID_TITLE_BONUS = 5000;
const RULE_ID_PATTERN = /^[a-z]+-\d+$/;
const FULL_PHRASE_BONUS = 1000;
const BODY_MATCH_BONUS = 10;
const TITLE_MATCH_BONUS = 30;
const HEADING_MATCH_BONUS = 15;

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
 * Reads every Markdown document with relative path, title, and content.
 * @returns {Promise<Array<{ path: string; title: string; content: string }>>}
 */
async function readAllDocs() {
  const relativePaths = await collectMarkdownFiles(DOCS_ROOT);
  return Promise.all(
    relativePaths.map(async (relPath) => {
      const fullPath = path.join(DOCS_ROOT, relPath);
      const content = await fs.readFile(fullPath, "utf8");
      return {
        path: relPath,
        title: extractTitle(content, relPath),
        content,
      };
    }),
  );
}

/**
 * Lists all Markdown documents in `docs-site/docs/` with relative path and title.
 * @returns {Promise<Array<{ path: string; title: string }>>}
 */
async function listDocs() {
  const docs = await readAllDocs();
  return docs.map(({ path, title }) => ({ path, title }));
}

/**
 * Normalizes text while keeping a map from each normalized character to its
 * original index.
 * @param {string} value
 * @returns {{ normalized: string, map: number[] }}
 */
function normalizeWithMap(value) {
  let normalized = "";
  const map = [];

  for (let index = 0; index < value.length; ) {
    const codePoint = value.codePointAt(index);
    const char = String.fromCodePoint(codePoint);
    const folded = char
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    for (const foldedChar of folded) {
      normalized += foldedChar;
      map.push(index);
    }

    index += char.length;
  }

  return { normalized, map };
}

/**
 * @typedef {Object} TextData
 * @property {string} raw
 * @property {string} normalized
 * @property {number[]} map
 */

/**
 * Normalizes text while keeping the original text and the character map.
 * @param {string} value
 * @returns {TextData}
 */
function prepareText(value) {
  const { normalized, map } = normalizeWithMap(value);
  return { raw: value, normalized, map };
}

/**
 * Normalizes text for case-insensitive and accent-insensitive comparison.
 * @param {string} value
 * @returns {string}
 */
function normalizeText(value) {
  return normalizeWithMap(value).normalized;
}

/**
 * Removes punctuation from the edges of a query term, keeping internal
 * characters such as the dots in `ctps.fitness.streakMode`.
 * @param {string} term
 * @returns {string}
 */
function trimEdgePunctuation(term) {
  return term
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .replace(/[^\p{L}\p{N}]+$/u, "");
}

/**
 * Removes the YAML frontmatter so search snippets show document content, not
 * metadata. Titles are handled separately.
 * @param {string} content
 * @returns {string}
 */
function splitFrontmatter(content) {
  const match = content.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
  if (!match) {
    return content;
  }
  return content.slice(match[0].length);
}

/**
 * Tells whether a position starts a Markdown heading line.
 * @param {string} text
 * @param {number} index
 * @returns {boolean}
 */
function isHeadingAt(text, index) {
  const lineStart = text.lastIndexOf("\n", index - 1) + 1;
  const line = text.slice(lineStart, index);
  return /^\s{0,3}#{1,6}\s/.test(line);
}

/**
 * Finds every occurrence of `needle` in `haystack`.
 * @param {string} haystack
 * @param {string} needle
 * @returns {number[]}
 */
function findOccurrences(haystack, needle) {
  const positions = [];
  if (needle.length === 0) {
    return positions;
  }

  let index = haystack.indexOf(needle);
  while (index !== -1) {
    positions.push(index);
    index = haystack.indexOf(needle, index + needle.length);
  }

  return positions;
}

/**
 * Maps a normalized match range back to the original text.
 * @param {TextData} text
 * @param {number} normalizedIndex
 * @param {string} term
 * @returns {{ start: number, end: number }}
 */
function originalRange(text, normalizedIndex, term) {
  const start = text.map[normalizedIndex];
  const lastNormalizedIndex = Math.min(
    normalizedIndex + term.length - 1,
    text.map.length - 1,
  );
  const end = text.map[lastNormalizedIndex] + 1;
  return { start, end };
}

/**
 * Builds a readable excerpt around a match, preserving the original text.
 * @param {TextData} text
 * @param {{ start: number, end: number }} match
 * @returns {{ text: string, range: { start: number, end: number } }}
 */
function makeSnippet(text, match) {
  const start = Math.max(0, match.start - SNIPPET_BEFORE);
  const end = Math.min(text.raw.length, match.end + SNIPPET_AFTER);

  let value = text.raw.slice(start, end);
  if (start > 0) {
    value = `…${value}`;
  }
  if (end < text.raw.length) {
    value = `${value}…`;
  }

  return {
    text: value.replace(/\s+/g, " ").trim(),
    range: { start, end },
  };
}

/**
 * Checks whether two excerpt ranges overlap too much to be worth returning
 * as separate snippets.
 * @param {{ start: number, end: number }} a
 * @param {{ start: number, end: number }} b
 * @param {number} threshold
 * @returns {boolean}
 */
function rangesOverlap(a, b, threshold) {
  const overlap = Math.max(
    0,
    Math.min(a.end, b.end) - Math.max(a.start, b.start),
  );
  const shorter = Math.min(a.end - a.start, b.end - b.start);
  return shorter > 0 && overlap / shorter > threshold;
}

/**
 * Collects match candidates from the document body and title, preferring body
 * positions and headings for excerpts.
 * @param {{ body: TextData, title: TextData, terms: string[] }} options
 * @returns {Array<{
 *   text: TextData;
 *   normalizedIndex: number;
 *   term: string;
 *   start: number;
 *   isHeading: boolean;
 *   inTitle: boolean;
 * }>}
 */
function collectSnippetCandidates({ body, title, terms }) {
  const candidates = [];

  for (const term of terms) {
    for (const normalizedIndex of findOccurrences(body.normalized, term)) {
      const start = body.map[normalizedIndex];
      candidates.push({
        text: body,
        normalizedIndex,
        term,
        start,
        isHeading: isHeadingAt(body.raw, start),
        inTitle: false,
      });
    }

    for (const normalizedIndex of findOccurrences(title.normalized, term)) {
      const start = title.map[normalizedIndex];
      candidates.push({
        text: title,
        normalizedIndex,
        term,
        start,
        isHeading: false,
        inTitle: true,
      });
    }
  }

  return candidates;
}

/**
 * Builds up to three relevant excerpts for a document. When the document only
 * matches in its title, the title itself is used as the excerpt source.
 * @param {{ body: TextData, title: TextData, terms: string[] }} options
 * @returns {string[]}
 */
function buildSnippets({ body, title, terms, maxSnippets = 3 }) {
  const candidates = collectSnippetCandidates({ body, title, terms });
  const bodyCandidates = candidates.filter((candidate) => !candidate.inTitle);
  const titleCandidates = candidates.filter((candidate) => candidate.inTitle);
  const source = bodyCandidates.length > 0 ? bodyCandidates : titleCandidates;

  source.sort(
    (a, b) =>
      Number(b.isHeading) - Number(a.isHeading) || a.start - b.start,
  );

  const selected = [];
  for (const candidate of source) {
    if (selected.length >= maxSnippets) {
      break;
    }

    const match = originalRange(
      candidate.text,
      candidate.normalizedIndex,
      candidate.term,
    );
    const snippet = makeSnippet(candidate.text, match);

    if (
      selected.some((item) =>
        rangesOverlap(item.range, snippet.range, SNIPPET_OVERLAP_THRESHOLD),
      )
    ) {
      continue;
    }

    selected.push({ range: snippet.range, text: snippet.text });
  }

  return selected.map((item) => item.text);
}

/**
 * Scores a document against the query terms, or returns null when a term is
 * absent from both the body and the title.
 * @param {{ body: TextData, title: TextData, terms: string[], normalizedQuery: string }} options
 * @returns {{ score: number, hasFullPhrase: boolean } | null}
 */
function scoreDocument({ body, title, terms, normalizedQuery }) {
  const termMatches = terms.map((term) => ({
    term,
    bodyPositions: findOccurrences(body.normalized, term),
    titlePositions: findOccurrences(title.normalized, term),
  }));

  if (
    termMatches.some(
      (match) =>
        match.bodyPositions.length === 0 && match.titlePositions.length === 0,
    )
  ) {
    return null;
  }

  const ruleIdTitleMatches = [];
  const otherTitleTermMatches = [];
  for (const term of terms) {
    if (!title.normalized.includes(term)) {
      continue;
    }
    if (RULE_ID_PATTERN.test(term)) {
      ruleIdTitleMatches.push(term);
    } else {
      otherTitleTermMatches.push(term);
    }
  }

  const titleBonus =
    title.normalized === normalizedQuery
      ? TITLE_EXACT_BONUS
      : title.normalized.includes(normalizedQuery)
        ? TITLE_CONTAINS_BONUS
        : 0;

  const hasFullPhrase =
    body.normalized.includes(normalizedQuery) ||
    title.normalized.includes(normalizedQuery);

  let score =
    titleBonus +
    ruleIdTitleMatches.length * RULE_ID_TITLE_BONUS +
    otherTitleTermMatches.length * TITLE_CONTAINS_BONUS +
    (hasFullPhrase ? FULL_PHRASE_BONUS : 0);
  let headingMatches = 0;

  for (const match of termMatches) {
    score += match.bodyPositions.length * BODY_MATCH_BONUS;
    score += match.titlePositions.length * TITLE_MATCH_BONUS;

    for (const position of match.bodyPositions) {
      if (isHeadingAt(body.raw, body.map[position])) {
        headingMatches += 1;
      }
    }
  }

  score += headingMatches * HEADING_MATCH_BONUS;

  return { score, hasFullPhrase };
}

/**
 * Searches all Docusaurus Markdown documents for a normalized query.
 * @param {string} query
 * @returns {Promise<{ content: Array<{ type: "text"; text: string }> }>}
 */
async function searchDocs(query) {
  const trimmedQuery = query.trim();
  // Split on whitespace and common separators, but keep internal dots/hyphens
  // so identifiers like ctps.fitness.streakMode stay intact.
  const normalizedQuery = normalizeText(trimmedQuery)
    .split(/[\s,;()\[\]]+/)
    .map(trimEdgePunctuation)
    .filter(Boolean)
    .join(" ");
  const terms = normalizedQuery ? normalizedQuery.split(" ") : [];

  if (terms.length === 0) {
    return toolError(
      "INVALID_QUERY",
      "A consulta de busca deve ser uma string não vazia.",
      "",
    );
  }

  const docs = await readAllDocs();

  const results = [];

  for (const doc of docs) {
    const body = prepareText(splitFrontmatter(doc.content));
    const title = prepareText(doc.title);
    const scored = scoreDocument({ body, title, terms, normalizedQuery });

    if (!scored) {
      continue;
    }

    const snippets = buildSnippets({
      body,
      title,
      terms: scored.hasFullPhrase ? [normalizedQuery] : terms,
    });

    results.push({
      path: doc.path,
      title: doc.title,
      score: scored.score,
      snippets,
    });
  }

  results.sort(
    (a, b) => b.score - a.score || a.path.localeCompare(b.path),
  );

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            query: trimmedQuery,
            total: results.length,
            results: results.map(({ path, title, snippets }) => ({
              path,
              title,
              snippets,
            })),
          },
          null,
          2,
        ),
      },
    ],
  };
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

server.registerTool(
  "search_docs",
  {
    title: "Buscar Documentos",
    description:
      "Busca nos documentos Markdown do portal Docusaurus (docs-site/docs/) por consulta textual, ignorando maiúsculas/minúsculas e acentos. Todos os termos da consulta precisam estar presentes (AND). Retorna documentos ranqueados por relevância com caminho relativo, título e trechos relevantes.",
    inputSchema: {
      query: z
        .string()
        .min(1)
        .describe(
          "Consulta textual ou identificador de regra (ex.: RN-02, Sequência Protegida, ctps.fitness.streakMode).",
        ),
    },
  },
  async ({ query }) => searchDocs(query),
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Erro fatal no servidor MCP ctps-fitness-docs:", error);
  process.exit(1);
});
