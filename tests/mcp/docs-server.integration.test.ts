// @vitest-environment node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { CallToolResultSchema, type CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);
const docsRoot = path.join(projectRoot, "docs-site", "docs");
const serverScript = path.join(projectRoot, "scripts", "mcp-docs-server.mjs");

type ToolResult = CallToolResult;

let client: Client | undefined;

async function startClient(): Promise<Client> {
  const newClient = new Client({
    name: "ctps-fitness-docs-integration",
    version: "1.0.0",
  });

  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [serverScript],
    cwd: projectRoot,
  });

  await newClient.connect(transport);
  return newClient;
}

function getClient(): Client {
  if (!client) {
    throw new Error("Cliente MCP não foi inicializado.");
  }
  return client;
}

async function callTool(
  name: string,
  args: Record<string, unknown> = {},
): Promise<ToolResult> {
  const response = await getClient().callTool(
    { name, arguments: args },
    CallToolResultSchema,
  );

  // O SDK tipa a resposta como uma união que também inclui o formato de tarefas.
  // Este teste não usa tarefas; a resposta é sempre um resultado de ferramenta.
  return response as ToolResult;
}

function textOf(result: ToolResult): string {
  const content = result.content.find((item) => item.type === "text");
  if (!content || content.type !== "text") {
    throw new Error("A resposta da ferramenta não continha conteúdo de texto.");
  }
  return content.text;
}

function parseError(
  result: ToolResult,
): { error: string; message: string; path: string } {
  expect(result.isError).toBe(true);
  return JSON.parse(textOf(result)) as {
    error: string;
    message: string;
    path: string;
  };
}

async function collectMarkdownFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(fullPath)));
    } else if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name)) {
      files.push(path.relative(docsRoot, fullPath).split(path.sep).join("/"));
    }
  }

  return files.sort((a, b) => a.localeCompare(b));
}

type SearchDocResult = {
  path: string;
  title: string;
  snippets: string[];
};

type SearchResponse = {
  query: string;
  total: number;
  results: SearchDocResult[];
};

async function searchDocs(query: string): Promise<SearchResponse> {
  const result = await callTool("search_docs", { query });
  expect(result.isError).toBeFalsy();
  return JSON.parse(textOf(result)) as SearchResponse;
}

function snippetsOf(payload: SearchResponse): string {
  return payload.results[0].snippets.join("\n");
}

function allSnippets(payload: SearchResponse): string {
  return payload.results.flatMap((doc) => doc.snippets).join("\n");
}

describe("Servidor MCP ctps-fitness-docs sobre stdio", () => {
  beforeAll(async () => {
    client = await startClient();
  }, 10_000);

  afterAll(async () => {
    await client?.close();
  });

  it("list_docs enumera todos os documentos Markdown reais com caminho e título", async () => {
    const result = await callTool("list_docs");
    expect(result.isError).toBeFalsy();

    const payload = JSON.parse(textOf(result)) as {
      docs: Array<{ path: string; title: string }>;
    };

    const expectedPaths = await collectMarkdownFiles(docsRoot);
    const actualPaths = payload.docs.map((doc) => doc.path);

    expect(actualPaths).toEqual(expectedPaths);
    expect(actualPaths).toEqual(
      expect.arrayContaining([
        "rn-02-totalizador-diario-de-calorias.md",
        "rn-04-sequencia-protegida.md",
        "glossario.md",
      ]),
    );

    for (const doc of payload.docs) {
      expect(doc.path).toMatch(/\.(md|mdx)$/);
      expect(doc.title.trim().length).toBeGreaterThan(0);
    }

    const titles = new Map(payload.docs.map((doc) => [doc.path, doc.title]));
    expect(titles.get("rn-02-totalizador-diario-de-calorias.md")).toBe(
      "RN-02 — Totalizador Diário de Calorias",
    );
    expect(titles.get("rn-04-sequencia-protegida.md")).toBe(
      "RN-04 — Sequência Protegida e Dia de Escudo",
    );
    expect(titles.get("glossario.md")).toBe("Glossário Oficial");
  });

  it.each([
    "rn-02-totalizador-diario-de-calorias.md",
    "rn-04-sequencia-protegida.md",
  ])("get_doc retorna o conteúdo integral de %s", async (docPath) => {
    const result = await callTool("get_doc", { path: docPath });
    expect(result.isError).toBeFalsy();

    const expected = await fs.readFile(path.join(docsRoot, docPath), "utf8");
    expect(textOf(result)).toBe(expected);
  });

  it("get_doc retorna erro estruturado quando o documento não existe", async () => {
    const result = await callTool("get_doc", {
      path: "documento-inexistente.md",
    });
    const payload = parseError(result);

    expect(payload.error).toBe("DOC_NOT_FOUND");
    expect(payload.path).toBe("documento-inexistente.md");
    expect(payload.message).toContain("Documento não encontrado");
  });

  it.each([
    ["caminho relativo que ascende", "../../package.json"],
    ["caminho absoluto", projectRoot],
  ] as const)("get_doc recusa %s", async (_label, docPath) => {
    const result = await callTool("get_doc", { path: docPath });
    const payload = parseError(result);

    expect(payload.error).toBe("PATH_OUTSIDE_DOCS");
    expect(payload.path).toBe(docPath);
  });

  it("ranqueia documentos por relevância e retorna caminho, título e trechos", async () => {
    const payload = await searchDocs("sequencia protegida");

    expect(payload.query).toBe("sequencia protegida");
    expect(payload.total).toBeGreaterThan(0);
    expect(payload.results.length).toBe(payload.total);
    expect(payload.results[0].path).toBe("rn-04-sequencia-protegida.md");
    expect(payload.results[0].title).toContain("Sequência Protegida");
    expect(payload.results[0].snippets.length).toBeGreaterThan(0);
    expect(snippetsOf(payload)).toMatch(/Sequência Protegida/i);

    const paths = payload.results.map((doc) => doc.path);
    expect(paths.indexOf("rn-04-sequencia-protegida.md")).toBeLessThan(
      paths.indexOf("rn-02-totalizador-diario-de-calorias.md"),
    );
  });

  it("ignora diferenças de maiúsculas/minúsculas e acentuação", async () => {
    const payload = await searchDocs("SEQUENCIA PROTEGIDA");

    expect(payload.results[0].path).toBe("rn-04-sequencia-protegida.md");
  });

  it("localiza RN-02 no documento correto com trechos de regra", async () => {
    const payload = await searchDocs("RN-02");

    expect(payload.results[0].path).toBe(
      "rn-02-totalizador-diario-de-calorias.md",
    );
    const snippets = snippetsOf(payload);
    expect(snippets).toMatch(/consolida\s*\**exclusivamente/i);
    expect(snippets).toMatch(/Status elegíveis/);
    expect(snippets).toMatch(/concluida/);
    expect(snippets).toMatch(/recuperacao/);
    expect(snippets).toMatch(/desacoplada dos filtros visuais/i);
  });

  it("localiza RN-04 no documento correto com trechos de regra", async () => {
    const payload = await searchDocs("RN-04");

    expect(payload.results[0].path).toBe(
      "rn-04-sequencia-protegida.md",
    );
    const snippets = snippetsOf(payload);
    expect(snippets).toMatch(/Sequência Protegida/);
    expect(snippets).toMatch(/Dia de Escudo/);
    expect(snippets).toMatch(/recuperacao/);
    expect(snippets).toMatch(/150 kcal/);
    expect(snippets).toMatch(/janela móvel de 7 dias/);
  });

  it("localiza Dia de Escudo no documento de RN-04", async () => {
    const payload = await searchDocs("Dia de Escudo");

    expect(payload.results[0].path).toBe("rn-04-sequencia-protegida.md");
    expect(snippetsOf(payload)).toMatch(/Dia de Escudo/i);
  });

  it.each([
    ["RN-04 ctps.fitness.streakMode", "ctps.fitness.streakMode"],
    ["RN-04 calorias", "calorias"],
    ["RN-04 recuperacao", "recuperacao"],
    ["RN-04 planejada", "planejada"],
  ])(
    "ranqueia primeiro o documento da regra e encontra todos os termos em %s",
    async (query, secondTerm) => {
      const payload = await searchDocs(query);

      expect(payload.results[0].path).toBe("rn-04-sequencia-protegida.md");
      expect(allSnippets(payload)).toContain(secondTerm);
    },
  );

  it("localiza a chave ctps.fitness.streakMode no documento de RN-04", async () => {
    const payload = await searchDocs("ctps.fitness.streakMode");

    expect(payload.results[0].path).toBe("rn-04-sequencia-protegida.md");
    expect(snippetsOf(payload)).toContain(
      "ctps.fitness.streakMode",
    );
  });

  it("ignora pontuação nas bordas dos termos", async () => {
    const payload = await searchDocs("RN-04, calorias");

    expect(payload.results[0].path).toBe("rn-04-sequencia-protegida.md");
  });

  it.each(["RN-04,calorias", "RN-04(recuperacao)"])(
    "aceita separadores de pontuação sem espaços em %s",
    async (query) => {
      const payload = await searchDocs(query);

      expect(payload.results[0].path).toBe("rn-04-sequencia-protegida.md");
    },
  );

  it("ignora pontuação final sem remover pontos internos da chave", async () => {
    const payload = await searchDocs("ctps.fitness.streakMode.");

    expect(payload.results[0].path).toBe("rn-04-sequencia-protegida.md");
  });

  it("retorna erro para consulta só de pontuação", async () => {
    const result = await callTool("search_docs", { query: "!!!" });

    expect(result.isError).toBe(true);
    const payload = JSON.parse(textOf(result)) as { error: string };
    expect(payload.error).toBe("INVALID_QUERY");
  });

  it("retorna resultados vazios quando nenhum documento corresponde", async () => {
    const payload = await searchDocs("termo-inexistente-xyz-123");

    expect(payload.total).toBe(0);
    expect(payload.results).toEqual([]);
  });
});