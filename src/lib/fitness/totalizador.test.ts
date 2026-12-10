import { describe, expect, it } from "vitest";
import { criarDatasetInicial } from "./dataset";
import { totalizarCaloriasDoDia } from "./totalizador";

describe("totalizarCaloriasDoDia", () => {
  const referenceDate = new Date(2026, 4, 15, 12, 0, 0);
  const atividades = criarDatasetInicial(referenceDate);

  it("soma as calorias das Atividades do dia solicitado", () => {
    expect(totalizarCaloriasDoDia(atividades, 0)).toBe(600);
    expect(totalizarCaloriasDoDia(atividades, 1)).toBe(90);
    expect(totalizarCaloriasDoDia(atividades, 2)).toBe(220);
    expect(totalizarCaloriasDoDia(atividades, 3)).toBe(80);
    expect(totalizarCaloriasDoDia(atividades, 4)).toBe(310);
  });

  it("retorna 0 para um dia sem Atividades", () => {
    expect(totalizarCaloriasDoDia(atividades, 5)).toBe(0);
  });

  it("retorna 0 para uma lista vazia", () => {
    expect(totalizarCaloriasDoDia([], 0)).toBe(0);
  });
});
