import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PainelFitness } from "@/components/tracker/painel-fitness";

describe("Painel de Atividades — Usabilidade e Filtragem", () => {
  const referenceDate = new Date(2026, 4, 15, 12, 0, 0);

  it("exibe todas as Atividades do dataset inicial D-0..D-5 e os controles acessíveis de filtro", () => {
    render(<PainelFitness referenceDate={referenceDate} />);

    expect(
      screen.getByRole("heading", { name: /CTPS Fitness Challenge/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("combobox", { name: /Modalidade/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("tablist", { name: /Status da Atividade/i }),
    ).toBeInTheDocument();

    expect(screen.getByRole("tab", { name: "Todos" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    expect(screen.getByText("Corrida")).toBeInTheDocument();
    expect(screen.getByText("240 kcal")).toBeInTheDocument();
    expect(screen.getByText("Treino Intervalado")).toBeInTheDocument();
    expect(screen.getByText("300 kcal")).toBeInTheDocument();
    expect(screen.getByText("Alongamento")).toBeInTheDocument();
    expect(screen.getByText("60 kcal")).toBeInTheDocument();
    expect(screen.getByText("Caminhada Leve")).toBeInTheDocument();
    expect(screen.getByText("90 kcal")).toBeInTheDocument();
    expect(screen.getByText("Musculação")).toBeInTheDocument();
    expect(screen.getByText("220 kcal")).toBeInTheDocument();
    expect(screen.getByText("Sessão Regenerativa")).toBeInTheDocument();
    expect(screen.getByText("80 kcal")).toBeInTheDocument();
    expect(screen.getByText("Ciclismo")).toBeInTheDocument();
    expect(screen.getByText("310 kcal")).toBeInTheDocument();
    expect(screen.getByText("7 atividades")).toBeInTheDocument();
  });

  it("filtra a lista ao selecionar uma modalidade no Select do shadcn/ui", async () => {
    const user = userEvent.setup();
    render(<PainelFitness referenceDate={referenceDate} />);

    const selectModalidade = screen.getByRole("combobox", {
      name: /Modalidade/i,
    });
    await user.click(selectModalidade);
    await user.click(screen.getByRole("option", { name: "Ciclismo" }));

    const lista = screen.getByRole("list");
    expect(within(lista).getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Ciclismo" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Corrida" })).not.toBeInTheDocument();
    expect(screen.getByText("1 atividade")).toBeInTheDocument();
  });

  it("filtra a lista ao alternar Status da Atividade nas Tabs do shadcn/ui", async () => {
    const user = userEvent.setup();
    render(<PainelFitness referenceDate={referenceDate} />);

    await user.click(screen.getByRole("tab", { name: "Recuperação" }));

    expect(
      screen.getByRole("tab", { name: "Recuperação" }),
    ).toHaveAttribute("aria-selected", "true");

    const lista = screen.getByRole("list");
    expect(within(lista).getAllByRole("listitem")).toHaveLength(2);
    expect(
      screen.getByRole("heading", { name: "Alongamento" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Sessão Regenerativa" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Treino Intervalado" }),
    ).not.toBeInTheDocument();
  });

  it("exibe estado vazio ao combinar filtros sem correspondência e restaura tudo ao clicar em Limpar filtros", async () => {
    const user = userEvent.setup();
    render(<PainelFitness referenceDate={referenceDate} />);

    await user.click(screen.getByRole("combobox", { name: /Modalidade/i }));
    await user.click(screen.getByRole("option", { name: "Musculação" }));
    await user.click(screen.getByRole("tab", { name: "Planejada" }));

    expect(
      screen.getByText(/Nenhuma Atividade encontrada para os filtros selecionados/i),
    ).toBeInTheDocument();
    expect(screen.getByText("0 atividades")).toBeInTheDocument();

    const botoesLimpar = screen.getAllByRole("button", {
      name: /Limpar filtros/i,
    });
    await user.click(botoesLimpar[0]);

    const lista = screen.getByRole("list");
    expect(within(lista).getAllByRole("listitem")).toHaveLength(7);
    expect(screen.getByText("7 atividades")).toBeInTheDocument();
  });
});
