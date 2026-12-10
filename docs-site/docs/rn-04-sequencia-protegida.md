---
title: RN-04 — Sequência Protegida e Dia de Escudo
sidebar_position: 4
---

# RN-04 — Política de Sequência Protegida e Dia de Escudo

Esta é a regra oficial da **Sequência Protegida**. Ela define o que conta como um dia válido, como a sequência sobrevive a uma quebra e como o estado do recurso é persistido.

## Nome oficial

O nome oficial do recurso é **Sequência Protegida**. É esse o termo a usar em código, interface, documentação e comunicação — não "streak", "ofensiva" ou "combo".

O nome da regra de negócio correspondente é **RN-04** (*Sequência Protegida e Dia de Escudo*).

## Enunciado

> A **Sequência Protegida** contabiliza os **dias consecutivos qualificados** a partir de **Hoje** (`D-0`), retroagendo em **janela móvel de 7 dias**, e protege a sequência de **uma** quebra por **Dia de Escudo**.

Três elementos compõem a regra:

| Elemento | Definição |
| --- | --- |
| **Critério diário** | O que faz um dia ser considerado qualificado. |
| **Dia de Escudo** | A proteção contra uma quebra, limitada a `1` por janela móvel de 7 dias. |
| **Persistência** | A chave obrigatória `ctps.fitness.streakMode` no `localStorage`. |

## Critério diário de qualificação

Um dia é **qualificado** quando satisfaz **qualquer uma** das duas condições:

1. **Limiar calórico** — a soma das calorias das **Atividades realizadas** do dia é `>= 150 kcal`.
2. **Sessão regenerativa** — o dia tem **ao menos 1 Atividade** com **Status da Atividade** `recuperacao`.

### Quais Atividades entram no limiar calórico

As **Atividades realizadas** do dia — isto é, aquelas com **Status da Atividade** `concluida` ou `recuperacao`. Atividades `planejada` **nunca** entram: ainda não foram realizadas, e uma intenção não gasta energia.

A mesma separação de passado e futuro da [RN-02](./rn-02-totalizador-diario-de-calorias.md) vale aqui, mas com um critério diferente: a **RN-02** soma em kcal, a **RN-04** decide se o dia conta.

### Por que `recuperacao` qualifica mesmo abaixo do limiar

A condição 2 é uma **OU**, não um complemento. Uma **Atividade** `recuperacao` de `80 kcal` está abaixo de `150 kcal` e, ainda assim, **qualifica o dia inteiro**.

O motivo é de domínio: a consistência que a **Sequência Protegida** mede é a de **manter o hábito de se mover**, não a de acumular volume. Uma sessão regenerativa em dia de recuperação é uma adesão legítima — e o critério de `>= 150 kcal` mede intensidade, que não é a mesma coisa.

### Efeito prático sobre a contagem

O critério é uma **OU**, não uma soma. Um dia com `200 kcal` em `concluida` **e** uma **Atividade** `recuperacao` qualifica o dia **uma única vez**. Dias qualificados contam uma vez cada — nunca duas.

## Dia de Escudo

O **Dia de Escudo** é o benefício que impede a perda da sequência em **um** dia sem **Atividade** qualificada.

### Limite: 1 por janela móvel de 7 dias

A proteção é limitada a **`1` Dia de Escudo por janela móvel de 7 dias**. A janela é **móvel** e ancorada em **Hoje** (`D-0`): a cada novo dia, a janela desliza e a contagem de escudos é reavaliada sobre os 7 dias mais recentes (`D-0` … `D-6`).

### O dia ponteado não soma no contador

Quando o **Dia de Escudo** cobre uma lacuna, o dia protegido **não** é contado como dia qualificado.

A sequência quantifica **adesão efetiva**, não dias "cobertos". Um dia ponteado pelo escudo **preserva** a sequência, mas não **contabiliza** dias — o contador avança apenas sobre dias que-qualificaram por si mesmos.

Esse detalhe é o que separa "mantive o ritmo" de "fui coberto pelo escudo". Os dois aparecem no painel, mas contam diferente: o contador de dias mostra só os dias qualificados; os escudos restantes mostram o quanto de proteção ainda está disponível.

### Sem consumir escudo com `Hoje` em aberto

Se **Hoje** (`D-0`) ainda estiver **em aberto** — isto é, ainda **não** qualificado, porque o dia de referência ainda pode receber **Atividades** —, **nenhum Dia de Escudo é consumido**.

Enquanto `D-0` estiver em aberto, a sequência está **pendente** de resolução, não quebrada. O escudo permanece intacto (`1 de 1`) e **nenhum dia é contabilizado**: nem o próprio `D-0`, nem os dias anteriores.

O motivo é simples: gastar o escudo cedo demais consumiria a proteção antes de a sequência poder ser reavaliada ao fim do dia. `D-0` em aberto é uma **pendência**, não uma **quebra** — e pendência não consome benefício.

### Consequência prática

O **Dia de Escudo** só é gasto em **dias encerrados**. Como a varredura começa em `D-0` e a primeira lacuna encontrada interrompe a contagem, um `D-0` ainda em aberto impede qualquer consumo de escudo na janela.

Enquanto a pendência lasts, o painel exibe **`0` dias qualificados** e **`1 de 1` escudos restantes**. Ao encerrar o dia, a sequência é reavaliada e passa a valer a regra completa.

## Algoritmo normativo

A regra se implementa como uma varredura única, do dia mais recente para o mais antigo, sobre a janela móvel de 7 dias (`D-0` … `D-6`):

```
dias = 0
escudos = 1

para cada dia, de D-0 até D-6:
    se o dia é qualificado:
        dias += 1
        continua

    // o dia não qualificou: é uma lacuna
    se o dia é D-0 (Hoje ainda em aberto):
        encerra em pendência      // não soma dia, NÃO consome escudo

    se escudos > 0:
        escudos -= 1               // dia ponteado: NÃO soma em dias
        continua

    encerra                       // lacuna sem escudo: sequência termina
```

Três invariantes saem daí e valem para qualquer implementação:

1. Só dias **qualificados** somam no contador — o dia ponteado pelo escudo nunca soma.
2. No máximo **um** escudo é consumido por janela móvel de 7 dias.
3. Enquanto `D-0` estiver **em aberto**, o escudo **não** é consumido.

## Exemplo trabalhado — dataset inicial

No dataset inicial, com `Hoje` = `D-0` já qualificado:

| Dia | Atividades | kcal realizadas | Qualificado? | Efeito |
| --- | --- | --- | --- | --- |
| `D-0` | Corrida `concluida` (240) + Alongamento `recuperacao` (60) | 300 | ✅ (`>= 150 kcal`) | Soma `+1` dia |
| `D-1` | Caminhada Leve `concluida` (90) | 90 | ❌ | Lacuna → **Dia de Escudo** aplicado (não soma dia) |
| `D-2` | Musculação `concluida` (220) | 220 | ✅ (`>= 150 kcal`) | Soma `+1` dia |
| `D-3` | Sessão Regenerativa `recuperacao` (80) | 80 | ✅ (condição `recuperacao`) | Soma `+1` dia |
| `D-4` | Ciclismo `concluida` (310) | 310 | ✅ (`>= 150 kcal`) | Soma `+1` dia |
| `D-5` | — | 0 | ❌ | Lacuna sem escudo restante → sequência encerra |

Resultado no painel:

- **Dias qualificados: `4 dias`** (`D-0`, `D-2`, `D-3`, `D-4` — o dia ponteado `D-1` não entra na contagem).
- **Escudos restantes: `0 de 1`** (o único escudo foi aplicado em `D-1`).

Note que `D-3` qualifica com `80 kcal` — abaixo do limiar — mas é uma **Atividade** `recuperacao`, e por isso conta. E note que `D-1` consumiu o escudo: a sequência atravessou `D-1` e seguiu até `D-4`, onde a segunda lacuna (`D-5`) encerrou a contagem.

## Exibição de escudos restantes na semana

O painel exibe os **escudos restantes** da janela móvel de 7 dias no formato **`X de 1`**, onde `X` é a quantidade ainda disponível:

| Situação | Exibição |
| --- | --- |
| Escudo disponível, nenhuma lacuna protegida | `1 de 1` |
| Escudo aplicado em uma lacuna | `0 de 1` |
| `Hoje` em aberto, escudo ainda não consumido | `1 de 1` |

Esse número é **derivado**, nunca digitado: ele é o resultado da aplicação da regra sobre as **Atividades** do usuário.

## Persistência do modo

O modo da **Sequência Protegida** é persistido no `localStorage` do navegador, sob a chave **obrigatória**:

```
ctps.fitness.streakMode
```

| Aspecto | Valor |
| --- | --- |
| Chave | `ctps.fitness.streakMode` |
| Valores | `"true"` \| `"false"` |
| Padrão | `"false"` |
| Tipo | `localStorage` (persiste entre recarregamentos) |

Regras de leitura:

- O valor é lido como **string**; a ausência da chave equivale a `"false"`.
- `"true"` significa que a **Sequência Protegida** está **ativa** — o card exibe dias qualificados e escudos restantes.
- `"false"` significa que está **inativa** — o card não apresenta contagem nem escudo.
- A preferência é do usuário e **sobrevive ao recarregamento** da página: alternar o modo e recarregar deve devolver exatamente o estado anterior.

## Onde esta regra mora

| Elemento | Valor |
| --- | --- |
| Nome oficial do recurso | Sequência Protegida |
| Janela de cálculo | Móvel, `D-0` … `D-6` (7 dias) |
| Critério 1 | `>= 150 kcal` realizadas |
| Critério 2 | `>= 1` **Atividade** com status `recuperacao` |
| Atividades `planejada` | Nunca qualificam e nunca entram no limiar |
| Dia de Escudo | `1` por janela móvel de 7 dias |
| Dia ponteado | Preserva a sequência, **não** soma no contador |
| `Hoje` em aberto | Interrompe a varredura, **não** consome escudo |
| Escudos restantes | Exibidos como `X de 1` |
| Chave de persistência | `ctps.fitness.streakMode` (padrão `"false"`) |
| Unidade de saída | Dias consecutivos qualificados |

O nome oficial do recurso e o vocabulário usado acima estão no [Glossário Oficial](./glossario.md). A regra irmã está em [RN-02 — Totalizador Diário de Calorias](./rn-02-totalizador-diario-de-calorias.md).
