---
name: padrao-interface
description: Protocolo de conformidade visual shadcn/ui, acessibilidade e atributos de telemetria para homologacao de componentes no CTPS Fitness Tracker. Acionar explicitamente via /padrao-interface ou ao validar padroes de interface do repositorio.
---

# Padrão de Interface (Next.js + shadcn/ui)

Ao criar ou alterar controles interativos no painel fitness, siga rigorosamente este contrato:

## 1. Primitivos Obrigatórios (shadcn/ui)
- **Proibido** usar `<button>`, `<input type="checkbox">` ou `<select>` HTML nativos diretamente em componentes de domínio (`src/components/tracker/`).
- Controles de alternância (on/off) DEVEM usar o componente `Switch` de `@/components/ui/switch`, acompanhado de `Label` (`@/components/ui/label`) e encapsulado em `Card` (`@/components/ui/card`).
- Indicadores de status ou contagem DEVEM usar `Badge` de `@/components/ui/badge`.

## 2. Acessibilidade e Contratos DOM (Sinais Obrigatórios)
Todo controle interativo de feature nova deve expor:
- `data-testid="ctps-streak-toggle"` no elemento `Switch` (ou padrão `ctps-<recurso>-toggle`).
- `aria-label` descritivo e associação explícita com `Label` via `htmlFor` / `id`.
- Atributo `data-streak-status="active" | "inactive"` no container principal do card de streak.

## 3. Tokens Visuais de Estado
- Quando o modo protegido estiver **ativo**, o `Badge` de status deve usar a variante `default` com a classe utilitária `bg-emerald-600 text-white` e exibir o ícone `ShieldCheck` do `lucide-react`.
- Quando **inativo**, usar variante `secondary` e ícone `Flame` do `lucide-react`.

## 4. Verificação
- Confirme com `npm run typecheck` e `npm run lint` antes de encerrar.
