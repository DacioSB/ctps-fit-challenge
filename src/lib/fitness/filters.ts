import type {
  Atividade,
  FiltrosAtividades,
  ModalidadeAtividade,
  StatusAtividade,
} from "./types";

export const MODALIDADE_LABELS: Record<ModalidadeAtividade, string> = {
  corrida: "Corrida",
  musculacao: "Musculação",
  ciclismo: "Ciclismo",
  caminhada: "Caminhada",
};

export const STATUS_ATIVIDADE_LABELS: Record<StatusAtividade, string> = {
  concluida: "Concluída",
  planejada: "Planejada",
  recuperacao: "Recuperação",
};

export const MODALIDADES_DISPONIVEIS = Object.keys(
  MODALIDADE_LABELS,
) as readonly ModalidadeAtividade[];

export const STATUS_DISPONIVEIS = Object.keys(
  STATUS_ATIVIDADE_LABELS,
) as readonly StatusAtividade[];

/**
 * Filtra uma lista de Atividades por modalidade e Status da Atividade.
 */
export function filtrarAtividades(
  atividades: readonly Atividade[],
  filtros: FiltrosAtividades,
): Atividade[] {
  return atividades.filter((atividade) => {
    const correspondeModalidade =
      filtros.modalidade === "todas" ||
      atividade.modalidade === filtros.modalidade;
    const correspondeStatus =
      filtros.status === "todos" || atividade.status === filtros.status;

    return correspondeModalidade && correspondeStatus;
  });
}

/**
 * Formata o rótulo amigável do dia em relação à data de referência Hoje (D-0).
 */
export function formatarRotuloDia(diaOffset: number): string {
  if (diaOffset === 0) {
    return "Hoje (D-0)";
  }
  return `D-${diaOffset}`;
}
