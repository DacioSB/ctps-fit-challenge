import { describe, expect, it } from "vitest";
import { criarDatasetInicial } from "./dataset";
import type { Atividade } from "./types";
import { calcularSequenciaProtegida } from "./streak-calculator";

describe("calcularSequenciaProtegida", () => {
  const referenceDate = new Date(2026, 4, 15, 12, 0, 0);
  const atividades = criarDatasetInicial(referenceDate);

  // Dataset inicial completo: D-0 (300 kcal) → D-1 (90, lacuna com escudo) → D-2 (220) → D-3 (80, recuperacao) → D-4 (310) → D-5 (vazio, sequência encerra)
  it("retorna 4 dias qualificados e 0 de 1 escudo no dataset inicial (RN-04)", () => {
    const resultado = calcularSequenciaProtegida(atividades, referenceDate);

    expect(resultado.diasQualificados).toBe(4);
    expect(resultado.escudosRestantes).toBe(0);
  });

  // D-0 em aberto (sem atividades hoje): não consome escudo, sequência zerada
  it("não consome escudo quando D-0 está em aberto e retorna contagem zero", () => {
    // Apenas atividades sem D-0 → varredura para em D-0 sem consumir escudo
    const semD0 = atividades.filter((a) => a.diaOffset !== 0);
    const resultado = calcularSequenciaProtegida(semD0, referenceDate);

    expect(resultado.diasQualificados).toBe(0);
    expect(resultado.escudosRestantes).toBe(1);
  });

  // Todas as 7 dias qualificados consecutivos: sem uso de escudos
  it("sem lacunas: todos os 7 dias qualificados, 1 de 1 escudo restante", () => {
    const ref = new Date(2026, 4, 15, 12, 0, 0);
    const iso = ref.toISOString().split("T")[0];

    const todasQualificadas: Atividade[] = [
      { id: "h0", titulo: "H0", modalidade: "corrida", calorias: 300, diaOffset: 0, status: "concluida", data: iso },
      { id: "h1", titulo: "H1", modalidade: "corrida", calorias: 200, diaOffset: 1, status: "concluida", data: iso },
      { id: "h2", titulo: "H2", modalidade: "musculacao", calorias: 250, diaOffset: 2, status: "concluida", data: iso },
      { id: "h3", titulo: "H3", modalidade: "corrida", calorias: 180, diaOffset: 3, status: "concluida", data: iso },
      { id: "h4", titulo: "H4", modalidade: "corrida", calorias: 220, diaOffset: 4, status: "concluida", data: iso },
      { id: "h5", titulo: "H5", modalidade: "ciclismo", calorias: 160, diaOffset: 5, status: "concluida", data: iso },
      { id: "h6", titulo: "H6", modalidade: "corrida", calorias: 150, diaOffset: 6, status: "concluida", data: iso },
    ];

    const resultado = calcularSequenciaProtegida(todasQualificadas, ref);

    expect(resultado.diasQualificados).toBe(7);
    expect(resultado.escudosRestantes).toBe(1);
  });

  // Escudo protege lacuna em D-1; D-5 sem escudo encerra sequência
  it("escudo aplica em lacuna intermediária e segunda lacuna encerra a sequência", () => {
    // Mesma estrutura do dataset inicial: D-1 lacura coberta, D-5 lacura sem escudo
    const ref = new Date(2026, 4, 15, 12, 0, 0);
    const iso = ref.toISOString().split("T")[0];

    const datasetComLacunas: Atividade[] = [
      { id: "d0-corr", titulo: "Corrida", modalidade: "corrida", calorias: 300, diaOffset: 0, status: "concluida", data: iso },
      // D-1 vazia — lacura, escudo aplica
      { id: "d2-musc", titulo: "Musculação", modalidade: "musculacao", calorias: 220, diaOffset: 2, status: "concluida", data: iso },
      { id: "d3-recu", titulo: "Sessão Regenerativa", modalidade: "caminhada", calorias: 80, diaOffset: 3, status: "recuperacao", data: iso },
      { id: "d4-cicli", titulo: "Ciclismo", modalidade: "ciclismo", calorias: 310, diaOffset: 4, status: "concluida", data: iso },
      // D-5 vazia — segunda lacura, sem escudo → sequência encerra
      { id: "d6-corri", titulo: "Corrida", modalidade: "corrida", calorias: 200, diaOffset: 6, status: "concluida", data: iso },
    ];

    const resultado = calcularSequenciaProtegida(datasetComLacunas, ref);

    // D-0 qual, D-1 protegido, D-2 qual, D-3 qual, D-4 qual, D-5 sem escudo → encerra
    // Dias qualificados: D-0 + D-2 + D-3 + D-4 = 4 (D-1 protegido NÃO conta)
    expect(resultado.diasQualificados).toBe(4);
    expect(resultado.escudosRestantes).toBe(0);
  });

  // Recuperacao qualifica mesmo abaixo de 150 kcal — precisa ter dados até D-6
  it("dia com apenas recuperacao (ex: 80 kcal) qualifica por condição 2 e mantém atividade até D-6 com outro dia recuperacao", () => {
    const ref = new Date(2026, 4, 15, 12, 0, 0);
    const iso = ref.toISOString().split("T")[0];

    const doisDiasRec: Atividade[] = [
      { id: "h-rec", titulo: "Hoje rec", modalidade: "caminhada", calorias: 80, diaOffset: 0, status: "recuperacao", data: iso },
      { id: "d6-rec", titulo: "Dia 6 rec", modalidade: "caminhada", calorias: 50, diaOffset: 6, status: "recuperacao", data: iso },
    ];

    const resultado = calcularSequenciaProtegida(doisDiasRec, ref);

    // D-0 qual (recuperacao), D-1..D-5 vazios (lacuras) → 1ª lacura usa escudo, 2ª lacura encerra
    // Total: 1 dia qualificado (D-0), 0 de 1 escudos restantes
    expect(resultado.diasQualificados).toBe(1);
    expect(resultado.escudosRestantes).toBe(0);
  });

  // Dia isolado qualificado (somente D-0) — lacura em D-1 consome escudo, lacura em D-2 encerra
  it("dia com concluida >= 150 kcal qualifica pelo limiar calórico", () => {
    const ref = new Date(2026, 4, 15, 12, 0, 0);
    const iso = ref.toISOString().split("T")[0];

    const altoCaloria: Atividade[] = [
      { id: "h-cicl", titulo: "Ciclismo forte", modalidade: "ciclismo", calorias: 310, diaOffset: 0, status: "concluida", data: iso },
    ];

    const resultado = calcularSequenciaProtegida(altoCaloria, ref);

    // D-0 qual, D-1 lacura → escudo consome, D-2 lacura → sem escudo, encerra
    expect(resultado.diasQualificados).toBe(1);
    expect(resultado.escudosRestantes).toBe(0);
  });
});
