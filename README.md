# CTPS Fitness Challenge

Painel de acompanhamento de atividades físicas, calorias e consistência diária, construído com **Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui**.

O repositório é a base de um workshop interno de 30 minutos. A aplicação já está de pé e pode ser executada localmente, mas **duas missões** ficam em aberto para você resolver.

## Pré-requisitos

- [Node.js](https://nodejs.org/) **20.9 ou superior** (LTS)
- **npm** 10 ou superior (já incluso no Node.js)

## Instalação

```bash
npm install
```

## Execução

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador para acessar o painel.

## Testes

```bash
# Suíte completa (domínio, integração e usabilidade)
npm test

# Somente a suíte de usabilidade (tela, acessibilidade e fluxo)
npm run test:usability
```

## Qualidade de código

```bash
npm run lint
npm run typecheck
```

## Missões do workshop

O painel exibe a lista de **Atividades**, filtros por modalidade e por **Status da Atividade**, além de dois cards de resumo. Duas missões fazem parte do desafio.

### Missão 1 — Sequência Protegida

O card **Sequência Protegida** aparece hoje apenas como um espaço reservado ("Em breve"), sem controle nem cálculo.

Implemente o recurso no card: acompanhamento de consistência diária com a contagem de dias qualificados e a proteção contra quebras, um controle acessível de ativação e desativação do modo e a persistência da preferência do usuário entre recarregamentos da página. O restante do layout do painel deve permanecer o mesmo.

### Missão 2 — Totalizador Diário de Calorias

O card **Totalizador Diário de Calorias** está com um comportamento incorreto: o valor do dia muda conforme você alterna os filtros da lista de Atividades — e chega a parecer maior do que o gasto real do dia.

Reproduza o problema, identifique a causa e corrija o cálculo para que ele reflita fielmente o que foi gasto no dia.

## Critério de conclusão

- `npm test` e `npm run test:usability` passam.
- `npm run lint` e `npm run typecheck` não reportam erros.
- As duas missões estão resolvidas e o painel continua acessível e estável.
