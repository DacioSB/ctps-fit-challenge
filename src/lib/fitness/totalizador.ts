import type { Atividade } from "./types";

/**
 * Soma o gasto calórico das Atividades do dia de referência indicado (`diaOffset`).
 */
export function totalizarCaloriasDoDia(
  atividades: readonly Atividade[],
  diaOffset: number,
): number {
  return atividades
    .filter((atividade) => atividade.diaOffset === diaOffset)
    .reduce((total, atividade) => total + atividade.calorias, 0);
}
