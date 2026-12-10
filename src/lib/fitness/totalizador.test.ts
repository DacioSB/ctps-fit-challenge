import { describe, expect, it } from "vitest";
import { criarDatasetInicial } from "./dataset";
import type { Atividade } from "./types";
import { totalizarCaloriasDoDia } from "./totalizador";

describe("totalizarCaloriasDoDia", () => {
  const referenceDate = new Date(2026, 4, 15, 12, 0, 0);
  const atividades = criarDatasetInicial(referenceDate);

  // RN-02: Hoje (D-0) — Corrida concluida (240) + Alongamento recuperacao (60) = 300 kcal.
  // Treino Intervalado planejada (300) NÃO entra.
  it("soma apenas concluida e recuperacao de D-0 (RN-02: 300 kcal)", () => {
    expect(totalizarCaloriasDoDia(atividades)).toBe(300);
  });

  // RN-02 independência dos filtros visuais: passa TODA a lista original
  // para totalizarCaloriasDoDia — nunca passe a lista filtrada pela UI.
  // Simule aqui uma tabela que está filtrando mas o totalizador recebe a lista intacta.
  it("retorna o mesmo total quando o componente passa a lista original (desacoplado de filtros)", () => {
    // Na UI real, os filtros afetam apenas a tabela exibida (atividadesFiltradas).
    // O totalizador sempre recebe `atividades` (a lista completa).
    // Simulamos isso passando a lista inteira independentemente do estado dos filtros.
    const listasSobDiversosFiltros: readonly Atividade[][] = [
      atividades, // filtros neutros
      atividades, // status = "planejada" → tabela muda, mas totalizador recebe a mesma lista
      atividades, // status = "recuperacao"
      atividades, // modalidade = "ciclismo"
      atividades, // status = "planejada" + modalidade = "musculacao" (sem correspondência na tabela)
    ];

    listasSobDiversosFiltros.forEach((lista) => {
      expect(totalizarCaloriasDoDia(lista)).toBe(300);
    });
  });

  it("retorna 0 para um dia sem Atividades elegíveis", () => {
    // Lista vazia ou só planejadas
    const soPlanejadas = atividades.filter((a) => a.status === "planejada");
    expect(totalizarCaloriasDoDia(soPlanejadas)).toBe(0);
    expect(totalizarCaloriasDoDia([])).toBe(0);
  });
});
