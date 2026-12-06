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

