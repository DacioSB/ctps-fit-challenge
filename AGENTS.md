# AGENTS.md — CTPS Fitness Challenge

Aplicação de demonstração em **Next.js (App Router) + TypeScript + Tailwind + shadcn/ui** para acompanhamento de atividades físicas, calorias e sequência (streak).

## Comandos Essenciais
- Desenvolvimento: `npm run dev`
- Testes: `npm test`
- Testes de usabilidade: `npm run test:usability`
- Lint e tipos: `npm run lint && npm run typecheck`

## Estrutura do Repositório
- `src/app/` — Páginas e layout (App Router)
- `src/components/ui/` — Primitivos do **shadcn/ui** (não reinventar controles nativos)
- `src/components/tracker/` — Componentes de domínio do painel fitness
- `src/lib/fitness/` — Regras de cálculo, filtros e persistência
- `tests/usability/` — Suíte de testes de acessibilidade e fluxo de tela

## Fontes de Verdade (Contexto Externo e Skills)
- **Regras de negócio (cálculo de calorias, política de streak e nomenclatura oficial):** estão documentadas no portal Docusaurus e disponíveis via servidor **MCP `ctps-fitness-docs`**. Sempre consulte as RNs antes de implementar ou alterar regras de domínio.
- **Padrões de UI e Testes:** utilize as skills locais em `.kiro/skills/` (`padrao-interface` e `teste-usabilidade`) ao homologar componentes e entregas.

## Restrições Gerais
- Não altere arquivos dentro de `src/components/ui/` manualmente sem necessidade.
- Não mascare erros de estado ou cálculo com fallbacks silenciosos.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues (`DacioSB/ctps-fit-challenge`) via `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the default five canonical triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at the repo root). See `docs/agents/domain.md`.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
