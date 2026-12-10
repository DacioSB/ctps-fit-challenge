---
title: RN-02 — Totalizador Diário de Calorias
sidebar_position: 3
---

# RN-02 — Critério de Consolidação Calórica

Esta é a regra oficial do **Totalizador Diário de Calorias**. Ela define o que entra na soma — e, tão importante quanto, o que **não** entra.

## Enunciado

> O **Totalizador Diário de Calorias** consolida **exclusivamente** as **Atividades** de **Hoje** (`D-0`) cujo **Status da Atividade** seja `concluida` ou `recuperacao`.

Daí decorrem três restrições, e as três são independentes entre si:

| Restrição | O que significa |
| --- | --- |
| **Janela temporal** | Só entram **Atividades** de **Hoje** (`D-0`). Atividades de `D-1`, `D-2` ou qualquer outro dia ficam de fora, por mais recentes ou relevantes que pareçam. |
| **Status elegíveis** | Só entram **Atividades** com **Status da Atividade** `concluida` ou `recuperacao`. `planejada` é **sempre** excluída. |
| **Independência dos filtros visuais** | O total **não** depende dos filtros de modalidade e de **Status da Atividade** aplicados à tabela de **Atividades** da interface. |

## Por que `recuperacao` entra e `planejada` não

O **Status da Atividade** separa o que **já aconteceu** do que **ainda vai acontecer**. Uma Atividade `planejada` é uma intenção: nada foi gasto, nada foi realizado, e nada tem direito de aparecer como caloria consumida.

Já o status `recuperacao` representa uma **sessão regenerativa leve que já foi realizada**. O gasto aconteceu — só que ocorreu em uma **Atividade** leve. Por isso ele entra na consolidação junto com `concluida`: o totalizador mede energia **realmente dispendida**, não intenção.

Chamar de "gasto" o que ainda não foi feito é o erro conceitual que esta regra existe para impedir.

## Independência dos filtros visuais

Esta é a parte da regra que costuma ser ignorada.

Os filtros da tabela de **Atividades** (modalidade e **Status da Atividade**) são um recurso de **inspeção visual** do histórico. Eles muda o que o usuário **vê**, e nada mais. O **Totalizador Diário de Calorias** é um **indicador de domínio**: ele responde "quanto eu gastei hoje?", não "quanto gastei entre as linhas que a tabela está mostrando agora?".

Consequência prática: **mudar um filtro nunca pode mudar o total**.

- Filtrar a tabela por `planejada` pode esvaziar a lista — o total permanece o mesmo.
- Filtrar por modalidade `ciclismo` pode esconder a única Atividade de `D-0` — o total permanece o mesmo.
- Alternar entre os filtros e voltar ao estado inicial devolve o mesmo total do início.

Uma implementação que soma "as linhas atualmente visíveis" está lendo a *vista*, não o *domínio*. Ela acerta por coincidência quando os filtros estão neutros e erra assim que o usuário mexe em um filtro.

## Forma normativa da consolidação

```
total = Σ calorias(atividade)
        para cada atividade em ATIVIDADES_DE_HOJE
        onde atividade.status ∈ { concluida, recuperacao }
```

Repare que a entrada do cálculo é a **lista completa de Atividades de Hoje**. Nenhum filtro, nenhuma seleção, nenhuma linha visível participa da expressão.

O conjunto de **Atividades** elegíveis é uma **função do domínio**: ele depende do dia de referência e do **Status da Atividade** — e de nada mais.

## Exemplo trabalhado — dataset inicial

No dataset inicial, **Hoje** (`D-0`) tem três **Atividades**:

| Atividade | Modalidade | Calorias | Status da Atividade | Entra no total? |
| --- | --- | --- | --- | --- |
| Corrida | `corrida` | 240 kcal | `concluida` | ✅ |
| Treino Intervalado | `corrida` | 300 kcal | `planejada` | ❌ |
| Alongamento | `caminhada` | 60 kcal | `recuperacao` | ✅ |

```
240 (Corrida, concluida) + 60 (Alongamento, recuperacao) = 300 kcal
```

O valor correto do **Totalizador Diário de Calorias** em `D-0` é **300 kcal**.

Note o que ficou de fora: os `300 kcal` do Treino Intervalado. Ele é a maior Atividade do dia e não aparece no total — porque está `planejada`.

### O mesmo total, sob qualquer filtro

| Filtro aplicado à tabela | Linhas visíveis | Totalizador |
| --- | --- | --- |
| Nenhum (todas) | Corrida, Treino Intervalado, Alongamento | **300 kcal** |
| Status = `planejada` | Treino Intervalado | **300 kcal** |
| Status = `recuperacao` | Alongamento | **300 kcal** |
| Modalidade = `ciclismo` | — | **300 kcal** |
| Modalidade = `caminhada` | Alongamento | **300 kcal** |

A última coluna não se move. Essa é a prova observável de que a consolidação está desacoplada dos filtros visuais.

## Relação com a RN-04

A **RN-02** e a **RN-04** usam o mesmo conjunto de **Atividades**, mas respondem a perguntas diferentes, e por isso têm **critérios diferentes**:

- A **RN-02** pergunta "quanto gastei hoje?" e produz **calorias**. Não existe limiar: `60 kcal` de uma sessão de recuperação contam.
- A **RN-04** pergunta "meu dia hoje contou?" e produz **dias qualificados**. Existe um limiar (`>= 150 kcal`) e uma alternativa (`recuperacao`).

Não reaproveite o limiar de uma regra na outra: a mesma Atividade de `60 kcal` **entra** na soma da **RN-02** (adianta `60 kcal` ao total do dia) e, por ser `recuperacao`, **qualifica o dia** na **RN-04** — mesmo ficando abaixo do limiar de `150 kcal`.

## Onde esta regra mora

| Elemento | Valor |
| --- | --- |
| Janela temporal | `Hoje` (`D-0`) |
| Status elegíveis | `concluida`, `recuperacao` |
| Status excluídos | `planejada` |
| Dependência dos filtros visuais | **Nenhuma** |
| Unidade de saída | `kcal` (calorias) |
| Limiar de qualificação | **Não existe** nesta regra |

O nome oficial do indicador e o vocabulário usado acima estão no [Glossário Oficial](./glossario.md). A regra irmã está em [RN-04 — Sequência Protegida e Dia de Escudo](./rn-04-sequencia-protegida.md).
