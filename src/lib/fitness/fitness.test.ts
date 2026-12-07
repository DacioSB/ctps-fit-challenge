import { describe, expect, it } from "vitest";
import { criarDatasetInicial, obterDataIsoLocal } from "./dataset";
import { filtrarAtividades } from "./filters";

describe("Dataset determinístico inicial (D-0..D-5)", () => {
  it("gera exatamente as 7 atividades de D-0 a D-4 ancoradas na data de referência Hoje e nenhuma em D-5", () => {
    const referenceDate = new Date(2026, 4, 15, 14, 30, 0); // 2026-05-15
    const atividades = criarDatasetInicial(referenceDate);

    expect(atividades).toHaveLength(7);

    const d0 = obterDataIsoLocal(referenceDate, 0);
    const d1 = obterDataIsoLocal(referenceDate, 1);
    const d2 = obterDataIsoLocal(referenceDate, 2);
    const d3 = obterDataIsoLocal(referenceDate, 3);
    const d4 = obterDataIsoLocal(referenceDate, 4);
    const d5 = obterDataIsoLocal(referenceDate, 5);

    expect(d0).toBe("2026-05-15");
    expect(d5).toBe("2026-05-10");

    expect(
      atividades
        .filter((a) => a.data === d0)
        .map(({ titulo, calorias, status }) => ({ titulo, calorias, status })),
    ).toEqual([
      { titulo: "Corrida", calorias: 240, status: "concluida" },
      { titulo: "Treino Intervalado", calorias: 300, status: "planejada" },
      { titulo: "Alongamento", calorias: 60, status: "recuperacao" },
    ]);

    expect(
      atividades
        .filter((a) => a.data === d1)
        .map(({ titulo, calorias, status }) => ({ titulo, calorias, status })),
    ).toEqual([{ titulo: "Caminhada Leve", calorias: 90, status: "concluida" }]);

    expect(
      atividades
        .filter((a) => a.data === d2)
        .map(({ titulo, calorias, status }) => ({ titulo, calorias, status })),
    ).toEqual([{ titulo: "Musculação", calorias: 220, status: "concluida" }]);

    expect(
      atividades
        .filter((a) => a.data === d3)
        .map(({ titulo, calorias, status }) => ({ titulo, calorias, status })),
    ).toEqual([
      { titulo: "Sessão Regenerativa", calorias: 80, status: "recuperacao" },
    ]);

    expect(
      atividades
        .filter((a) => a.data === d4)
        .map(({ titulo, calorias, status }) => ({ titulo, calorias, status })),
    ).toEqual([{ titulo: "Ciclismo", calorias: 310, status: "concluida" }]);

    expect(atividades.filter((a) => a.data === d5)).toHaveLength(0);
  });
});

describe("Filtragem de Atividades por modalidade e Status da Atividade", () => {
  const referenceDate = new Date(2026, 4, 15, 12, 0, 0);
  const atividades = criarDatasetInicial(referenceDate);

  it("retorna todas as atividades quando os filtros estão em 'todas' e 'todos'", () => {
    const resultado = filtrarAtividades(atividades, {
      modalidade: "todas",
      status: "todos",
    });

    expect(resultado).toHaveLength(7);
  });

  it("filtra corretamente por modalidade (corrida, musculacao, ciclismo, caminhada)", () => {
    expect(
      filtrarAtividades(atividades, { modalidade: "corrida", status: "todos" }).map(
        (a) => a.titulo,
      ),
    ).toEqual(["Corrida", "Treino Intervalado"]);

    expect(
      filtrarAtividades(atividades, { modalidade: "musculacao", status: "todos" }).map(
        (a) => a.titulo,
      ),
    ).toEqual(["Musculação"]);

    expect(
      filtrarAtividades(atividades, { modalidade: "ciclismo", status: "todos" }).map(
        (a) => a.titulo,
      ),
    ).toEqual(["Ciclismo"]);

    expect(
      filtrarAtividades(atividades, { modalidade: "caminhada", status: "todos" }).map(
        (a) => a.titulo,
      ),
    ).toEqual(["Alongamento", "Caminhada Leve", "Sessão Regenerativa"]);
  });

  it("filtra corretamente por Status da Atividade (concluida, planejada, recuperacao) e combinado com modalidade", () => {
    expect(
      filtrarAtividades(atividades, { modalidade: "todas", status: "concluida" }).map(
        (a) => a.titulo,
      ),
    ).toEqual(["Corrida", "Caminhada Leve", "Musculação", "Ciclismo"]);

    expect(
      filtrarAtividades(atividades, { modalidade: "todas", status: "planejada" }).map(
        (a) => a.titulo,
      ),
    ).toEqual(["Treino Intervalado"]);

    expect(
      filtrarAtividades(atividades, { modalidade: "todas", status: "recuperacao" }).map(
        (a) => a.titulo,
      ),
    ).toEqual(["Alongamento", "Sessão Regenerativa"]);

    expect(
      filtrarAtividades(atividades, {
        modalidade: "corrida",
        status: "concluida",
      }).map((a) => a.titulo),
    ).toEqual(["Corrida"]);
  });
});
