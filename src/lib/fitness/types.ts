export type ModalidadeAtividade =
  | "corrida"
  | "musculacao"
  | "ciclismo"
  | "caminhada";

export type StatusAtividade = "concluida" | "planejada" | "recuperacao";

export interface Atividade {
  id: string;
  titulo: string;
  modalidade: ModalidadeAtividade;
  calorias: number;
  data: string;
  diaOffset: number;
  status: StatusAtividade;
}

export type FiltroModalidade = ModalidadeAtividade | "todas";

export type FiltroStatus = StatusAtividade | "todos";

export interface FiltrosAtividades {
  modalidade: FiltroModalidade;
  status: FiltroStatus;
}
