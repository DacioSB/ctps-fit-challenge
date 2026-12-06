# CTPS Fitness Challenge

Domínio da aplicação de acompanhamento de atividades físicas, consolidação calórica e consistência diária para o desafio técnico.

## Language

**Atividade**:
Registro individual de prática física contendo modalidade, gasto calórico estimado, data e **Status da Atividade**.
_Avoid_: Treino, exercício, registro

**Status da Atividade**:
Situação de execução de uma **Atividade**, podendo ser `concluida` (realizada), `planejada` (agendada, ainda não realizada) ou `recuperacao` (sessão regenerativa leve já realizada).
_Avoid_: Estado, fase

**Totalizador Diário de Calorias**:
Indicador que consolida o gasto calórico do dia de referência a partir das **Atividades** elegíveis segundo as regras do domínio.
_Avoid_: Soma geral, contador

**Sequência Protegida**:
Modo de acompanhamento de consistência diária que contabiliza dias consecutivos qualificados e permite proteção contra quebras via **Dia de Escudo**.
_Avoid_: Streak simples, ofensiva, combo

**Dia de Escudo**:
Benefício semanal da **Sequência Protegida** que impede a perda da sequência em um dia sem **Atividade** qualificada.
_Avoid_: Folga, freeze, pausa
