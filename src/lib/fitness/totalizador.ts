import type { Atividade } from "./types";

/**
 * Soma o gasto calórico das Atividades **de Hoje (D-0)** com Status da Atividade
 * `concluida` ou `recuperacao`.
 *
 * Regras (RN-02):
 * - Apenas Atividades do dia 0 participam da soma.
 * - `planejada` é sempre excluída: ainda não foi realizada, nada foi gasto.
 * - `recuperacao` entra junto com `concluida`: representa sessão regenerativa já feita.
 * - O total é completamente independente dos filtros visuais da tabela de Atividades.
 */
export function totalizarCaloriasDoDia(
  atividades: readonly Atividade[],
): number {
  return atividades
    .filter((atividade) => {
      const hoje = atividade.diaOffset === 0;
      const elegivel =
        atividade.status === "concluida" ||
        atividade.status === "recuperacao";
      return hoje && elegivel;
    })
    .reduce((total, atividade) => total + atividade.calorias, 0);
}
