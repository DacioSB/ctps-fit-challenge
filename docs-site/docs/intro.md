---
title: Visão Geral
sidebar_position: 1
slug: /
---

# CTPS Fitness Challenge

Este portal é a fonte de conhecimento escrita do CTPS Fitness Challenge: um painel de acompanhamento de prática física que consolida calorias do dia e acompanha consistência ao longo do tempo.

## O que o projeto faz

Sobre a mesma base de **Atividades**, o painel responde a duas perguntas:

- **Quanto eu gastei hoje?** — o **Totalizador Diário de Calorias** consolida o gasto de um dia.
- **Eu venho sendo consistente?** — a **Sequência Protegida** acompanha dias consecutivos qualificados, com o **Dia de Escudo** como proteção contra quebras.

## Como ler este portal

- **[Arquitetura do Domínio](./arquitetura.md)** — os conceitos, como se relacionam e onde cada regra mora.
- **Regras de Negócio** — os critérios exatos de cada indicador:
  - **[RN-02 — Totalizador Diário de Calorias](./rn-02-totalizador-diario-de-calorias.md)** — o que entra na consolidação calórica de **Hoje**.
  - **[RN-04 — Sequência Protegida e Dia de Escudo](./rn-04-sequencia-protegida.md)** — o que qualifica um dia, como a sequência sobrevive a uma quebra e onde o modo é persistido.
- **[Glossário Oficial](./glossario.md)** — o vocabulário oficial do projeto.

O vocabulário usado em todo o portal é o do glossário. Os termos aparecem em **negrito** na primeira menção.

## O que este portal não é

Não é um tutorial de implementação nem um changelog. Descreve o domínio, não o código.