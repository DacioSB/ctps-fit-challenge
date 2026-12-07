import type { Atividade, ModalidadeAtividade, StatusAtividade } from "./types";

interface AtividadeSeed {
  id: string;
  titulo: string;
  modalidade: ModalidadeAtividade;
  calorias: number;
  diaOffset: number;
  status: StatusAtividade;
}

const DATASET_SEED: readonly AtividadeSeed[] = [
  {
    id: "d0-corrida",
    titulo: "Corrida",
    modalidade: "corrida",
    calorias: 240,
    diaOffset: 0,
    status: "concluida",
  },
  {
    id: "d0-treino-intervalado",
    titulo: "Treino Intervalado",
    modalidade: "corrida",
    calorias: 300,
    diaOffset: 0,
    status: "planejada",
  },
  {
    id: "d0-alongamento",
    titulo: "Alongamento",
    modalidade: "caminhada",
    calorias: 60,
    diaOffset: 0,
    status: "recuperacao",
  },
  {
    id: "d1-caminhada-leve",
    titulo: "Caminhada Leve",
    modalidade: "caminhada",
    calorias: 90,
    diaOffset: 1,
    status: "concluida",
  },
  {
    id: "d2-musculacao",
    titulo: "Musculação",
    modalidade: "musculacao",
    calorias: 220,
    diaOffset: 2,
    status: "concluida",
  },
  {
    id: "d3-sessao-regenerativa",
    titulo: "Sessão Regenerativa",
    modalidade: "caminhada",
    calorias: 80,
    diaOffset: 3,
    status: "recuperacao",
  },
  {
    id: "d4-ciclismo",
    titulo: "Ciclismo",
    modalidade: "ciclismo",
    calorias: 310,
    diaOffset: 4,
    status: "concluida",
  },
];

/**
 * Formata uma data local como YYYY-MM-DD recuando `offsetDias` a partir da data de referência.
 */
export function obterDataIsoLocal(
  referenceDate: Date = new Date(),
  offsetDias: number = 0,
): string {
  const data = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - offsetDias,
  );
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

/**
 * Gera o dataset determinístico inicial (D-0..D-5) ancorado em `referenceDate` (Hoje).
 */
export function criarDatasetInicial(
  referenceDate: Date = new Date(),
): Atividade[] {
  return DATASET_SEED.map((item) => ({
    ...item,
    data: obterDataIsoLocal(referenceDate, item.diaOffset),
  }));
}
