---
name: teste-usabilidade
description: Geracao padronizada de testes automatizados de tela, acessibilidade e fluxo de usuario para homologacao de entregas. Acionar explicitamente via /teste-usabilidade ou ao validar requisitos de qualidade e usabilidade do frontend.
---

# Padrão de Testes de Usabilidade (Frontend)

Toda alteração visível em tela ou correção de fluxo exige cobertura em `tests/usability/`.

## 1. Local e Nomenclatura
- Crie ou atualize arquivos em `tests/usability/<nome-da-feature>.usability.test.tsx`.
- Para correções de bug de interface, inclua um cenário de regressão com o prefixo `Regressão:`.

## 2. Regras de Escrita (Vitest + Testing Library + userEvent)
- **Sempre** selecione controles pelo papel acessível (`screen.getByRole('switch', { name: ... })`) — nunca apenas por classes CSS.
- Simule interação real com `@testing-library/user-event` (`await user.click(...)`).
- Verifique obrigatoriamente:
  1. Estado inicial acessível (`aria-checked` e `data-streak-status`).
  2. Mudança visual e de texto/badge após interação do usuário.
  3. Persistência no `localStorage` usando a chave documentada na RN oficial.
  4. Cenário de regressão do filtro de atividades vs. totalizador de calorias.

## 3. Execução Obrigatória
- Rode `npm run test:usability` e garanta 100% de aprovação antes de considerar a entrega pronta.
