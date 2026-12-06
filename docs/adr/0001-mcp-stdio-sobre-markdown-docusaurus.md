# Servidor MCP stdio lendo diretamente os Markdowns do Docusaurus

O portal de documentação oficial do domínio fica em `docs-site/` (Docusaurus), mas durante um workshop de 30 minutos exigir que cada participante instale dependências do Docusaurus e mantenha um servidor HTTP rodando em paralelo adicionaria atrito e risco de falha de porta/ambiente. Decidimos implementar um servidor MCP local em Node via `stdio` (`scripts/mcp-docs-server.mjs`, usando `@modelcontextprotocol/sdk` na raiz) que lê diretamente os arquivos `.md` de `docs-site/docs/`, mantendo o Docusaurus completo para publicação ou navegação local opcional (`docs:dev` / `docs:build`).

## Considered Options

- Servidor MCP HTTP/SSE acoplado a uma instância em execução do Docusaurus
- Índice JSON pré-gerado sem Docusaurus no repositório

## Consequences

- O servidor `ctps-fitness-docs` fica pronto para execução local via Node (`stdio`) após `npm install` na raiz, mas **não** vem pré-conectado em `.kiro/settings/mcp.json` — cada participante decide se conecta o MCP ao seu agente ou se consulta o Docusaurus manualmente.
- Qualquer alteração nos arquivos `.md` de `docs-site/docs/` fica imediatamente visível nas consultas MCP sem precisar reconstruir um índice intermediário.
