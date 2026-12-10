---
title: Glossário Oficial
sidebar_position: 5
---

# Glossário Oficial

O vocabulário do CTPS Fitness Challenge. Os termos abaixo são **oficiais**: use-os em código, interface, documentação e comunicação.

Cada entrada declara também os **sinônimos a evitar** — palavras que podem parecer corretas, mas que não são o termo do domínio. E, quando o termo tem regra própria, aponta para ela.

O glossário **não** substitui a leitura das regras: ele diz **o que cada termo é**, enquanto a [RN-02](./rn-02-totalizador-diario-de-calorias.md) e a [RN-04](./rn-04-sequencia-protegida.md) dizem **o que cada termo faz**.

## Language

### Atividade

Registro individual de prática física contendo modalidade, gasto calórico estimado, data e **Status da Atividade**.
_Avoid_: Treino, exercício, registro

### Status da Atividade

Situação de execução de uma **Atividade**, podendo ser `concluida` (realizada), `planejada` (agendada, ainda não realizada) ou `recuperacao` (sessão regenerativa leve já realizada).
_Avoid_: Estado, fase

### Totalizador Diário de Calorias

Indicador que consolida o gasto calórico do dia de referência a partir das **Atividades** elegíveis segundo as regras do domínio.
_Avoid_: Soma geral, contador

### Sequência Protegida

Modo de acompanhamento de consistência diária que contabiliza dias consecutivos qualificados e permite proteção contra quebras via **Dia de Escudo**.
_Avoid_: Streak simples, ofensiva, combo

### Dia de Escudo

Benefício da **Sequência Protegida**, limitado a `1` por janela móvel de 7 dias, que impede a perda da sequência em um dia sem **Atividade** qualificada.
_Avoid_: Folga, freeze, pausa

---

## Glossário por termo

### Atividade

**Definição.** Registro individual de prática física. É a unidade fundamental do domínio: **todo** indicador é derivado da lista de **Atividades**, e nada mais.

**O que carrega.** Quatro informações:

| Informação | O que diz |
| --- | --- |
| Identificador | Distingue uma **Atividade** de outra. |
| Modalidade | Que tipo de prática foi (ou será) realizada: `corrida`, `musculacao`, `ciclismo` ou `caminhada`. |
| Gasto calórico estimado | Quanto a prática custou em energia (`kcal`). É uma **estimativa**, não uma medição. |
| Data | Quando aconteceu, ancorada numa data de referência em que `D-0` é **Hoje**. |
| **Status da Atividade** | Em que ponto do ciclo de vida a prática está. |

**Por que o Status da Atividade existe.** Separar o que **já aconteceu** do que **ainda vai acontecer**. Sem ele, uma lista de **Atividades** seria plana e o domínio não conseguiria distinguir histórico de intenção.

**Onde o status decide.** O **Status da Atividade** é o campo que define a elegibilidade em cada regra:

| Regra | `concluida` | `recuperacao` | `planejada` |
| --- | --- | --- | --- |
| [RN-02](./rn-02-totalizador-diario-de-calorias.md) — soma calórica | ✅ entra | ✅ entra | ❌ não entra |
| [RN-04](./rn-04-sequencia-protegida.md) — qualifica o dia | ✅ (pelo limiar de `kcal`) | ✅ (qualifica o dia) | ❌ nunca qualifica |

### Status da Atividade

**Definição.** Situação de execução de uma **Atividade**.

**Valores.**

| Valor | Significado |
| --- | --- |
| `concluida` | A prática foi realizada. |
| `planejada` | A prática está agendada, mas ainda não aconteceu. |
| `recuperacao` | Uma sessão regenerativa leve, **já realizada**. |

**O caso especial de `recuperacao`.** O status `recuperacao` representa uma sessão regenerativa **já realizada** — não uma intenção. Por isso:

- na **RN-02**, ele **entra** na soma calórica junto com `concluida` (e `planejada` fica de fora);
- na **RN-04**, ele **qualifica o dia inteiro**, mesmo abaixo do limiar de `150 kcal`.

O critério de `>= 150 kcal` da **RN-04** mede **intensidade**. A **Sequência Protegida** mede **regularidade**. São coisas diferentes, e é por isso que `recuperacao` é uma **alternativa** ao limiar, e não um complemento.

### Totalizador Diário de Calorias

**Definição.** Indicador que consolida o gasto calórico do dia de referência a partir das **Atividades** elegíveis segundo as regras do domínio.

**Regra.** [RN-02](./rn-02-totalizador-diario-de-calorias.md).

**O que ele responde.** "Quanto eu gastei hoje?" — um retrato de **um** dia.

**Três consequências que fazem parte do termo:**

1. **Janela temporal.** Só **Atividades** de **Hoje** (`D-0`). É um indicador *diário*, não acumulado.
2. **Elegibilidade por status.** Só `concluida` e `recuperacao`. `planejada` nunca entra.
3. **Independência dos filtros visuais.** O total não muda quando o usuário filtra a tabela de **Atividades** por modalidade ou por **Status da Atividade**.

**Por que a independência faz parte do termo.** Filtrar a tabela é um ato de **inspeção visual**; o totalizador é um **indicador de domínio**. Se o total variasse com um filtro, o indicador passaria a descrever "as linhas visíveis agora" em vez de "o que foi gasto hoje" — e a resposta mudaria conforme o usuário mexe nos controles.

### Sequência Protegida

**Definição.** Modo de acompanhamento de consistência diária que contabiliza dias consecutivos qualificados e permite proteção contra quebras via **Dia de Escudo**.

**Regra.** [RN-04](./rn-04-sequencia-protegida.md).

**O que ela responde.** "Eu venho sendo consistente?" — uma trajetória ao longo de **vários** dias, não um retrato.

**Nome oficial.** O nome do recurso é **Sequência Protegida**. É esse o termo a usar em código, interface e documentação.

**Persistência.** O modo é persistido no `localStorage` sob a chave **`ctps.fitness.streakMode`**, com valores `"true"` | `"false"` e padrão `"false"`.

### Dia de Escudo

**Definição.** Benefício da **Sequência Protegida**, limitado a `1` por janela móvel de 7 dias, que impede a perda da sequência em um dia sem **Atividade** qualificada.

**Regra.** [RN-04](./rn-04-sequencia-protegida.md).

**O que ele responde.** "Uma falha vai quebrar minha sequência?" — é o único elemento do domínio que atua sobre **lacunas**, e não sobre dias qualificados.

**Limite.** `1` por **janela móvel de 7 dias** (`D-0` … `D-6`).

**O dia ponteado não conta.** O dia protegido pelo **Dia de Escudo** **preserva** a sequência, mas **não** soma no contador de dias qualificados. O contador mede **adesão efetiva**, não dias "cobertos".

**Consumo.** O escudo só é gasto em **dias encerrados**: enquanto **Hoje** (`D-0`) estiver em aberto e não qualificado, a sequência está **pendente** e nenhum escudo é consumido.

---

## Termos que não são do domínio

Estas palavras aparecem no vocabulário informal e são **evitadas** por não pertencerem ao modelo:

| Palavra | Por que não é o termo |
| --- | --- |
| Treino / exercício | O domínio registra **Atividades**; um treino pode ser composto por várias delas. |
| Registro | Sozinho, não diz o que foi registrado. |
| Estado / fase | O domínio fala em **Status da Atividade** — situação de execução, não transição de estados. |
| Soma geral / contador | O **Totalizador Diário de Calorias** é um indicador com critério de elegibilidade; "soma" esconde a regra. |
| Streak simples / ofensiva / combo | O recurso oficial é a **Sequência Protegida**, com **Dia de Escudo**. |
| Folga / freeze / pausa | O domínio tem **Dia de Escudo**: um benefício limitado, não uma pausa livre. |

## Glossário de apoio

Vocabulário auxiliar usado nas regras, sem conceptualização própria:

| Termo | Significado |
| --- | --- |
| `D-0` | O dia de referência: **Hoje**. |
| `D-1`, `D-2`, … | Dias anteriores a **Hoje**, contados para trás. |
| Janela móvel de 7 dias | O conjunto `D-0` … `D-6`, que desliza a cada novo dia. |
| Dia qualificado | Dia que satisfaz o critério de qualificação da **RN-04**. |
| Dia ponteado | Dia protegido pelo **Dia de Escudo** — não soma no contador. |
| Lacuna | Dia **encerrado** que não qualificou e, portanto, quebra a sequência. |
| Pendência | Situação em que **Hoje** (`D-0`) ainda pode qualificar — a sequência ainda não foi resolvida. |
| `kcal` | Unidade de gasto calórico. |
