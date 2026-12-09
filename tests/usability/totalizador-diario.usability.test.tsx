import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PainelFitness } from "@/components/tracker/painel-fitness";

describe("Totalizador Diário de Calorias — Usabilidade", () => {
  const referenceDate = new Date(2026, 4, 15, 12, 0, 0);

  it("exibe o card do Totalizador Diário de Calorias referente a Hoje (D-0)", () => {
    render(<PainelFitness referenceDate={referenceDate} />);

    const card = screen.getByTestId("ctps-totalizador-diario");
    expect(
      within(card).getByRole("heading", {
        name: "Totalizador Diário de Calorias",
      }),
    ).toBeInTheDocument();
    expect(within(card).getByText("Hoje (D-0)")).toBeInTheDocument();
    expect(within(card).getByText("600")).toBeInTheDocument();
    expect(within(card).getByText("kcal")).toBeInTheDocument();
  });

  it("acompanha os filtros visuais da lista ao alternar Status da Atividade", async () => {
    const user = userEvent.setup();
    render(<PainelFitness referenceDate={referenceDate} />);

    await user.click(screen.getByRole("tab", { name: "Planejada" }));
    expect(
      within(screen.getByTestId("ctps-totalizador-diario")).getByText("300"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Recuperação" }));
    expect(
      within(screen.getByTestId("ctps-totalizador-diario")).getByText("60"),
    ).toBeInTheDocument();
  });

  it("acompanha o filtro de modalidade da lista", async () => {
    const user = userEvent.setup();
    render(<PainelFitness referenceDate={referenceDate} />);

    await user.click(screen.getByRole("combobox", { name: /Modalidade/i }));
    await user.click(screen.getByRole("option", { name: "Ciclismo" }));

    expect(
      within(screen.getByTestId("ctps-totalizador-diario")).getByText("0"),
    ).toBeInTheDocument();
  });
});

describe("Sequência Protegida — Espaço reservado", () => {
  const referenceDate = new Date(2026, 4, 15, 12, 0, 0);

  it("exibe o card de espaço reservado com mensagem neutra, sem controle funcional", () => {
    render(<PainelFitness referenceDate={referenceDate} />);

    const card = screen.getByTestId("ctps-streak-placeholder");
    expect(
      within(card).getByRole("heading", { name: "Sequência Protegida" }),
    ).toBeInTheDocument();
    expect(within(card).getByText(/em construção/i)).toBeInTheDocument();
    expect(within(card).getByText(/em breve/i)).toBeInTheDocument();

    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });
});
