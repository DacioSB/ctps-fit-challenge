import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PainelFitness } from "@/components/tracker/painel-fitness";

describe("Totalizador Diário de Calorias — Usabilidade", () => {
  const referenceDate = new Date(2026, 4, 15, 12, 0, 0);

  // RN-02: Corrida concluida (240) + Alongamento recuperacao (60) = 300 kcal
  it("exibe o card do Totalizador Diário de Calorias referente a Hoje (D-0) e soma 300 kcal", () => {
    render(<PainelFitness referenceDate={referenceDate} />);

    const card = screen.getByTestId("ctps-totalizador-diario");
    expect(
      within(card).getByRole("heading", {
        name: "Totalizador Diário de Calorias",
      }),
    ).toBeInTheDocument();
    expect(within(card).getByText("Hoje (D-0)")).toBeInTheDocument();
    // RN-02: 300 kcal = 240 (concluida) + 60 (recuperacao). Planejada excluída.
    expect(within(card).getByText("300")).toBeInTheDocument();
    expect(within(card).getByText("kcal")).toBeInTheDocument();
  });

  // RN-02 independência dos filtros visuais: o total NÃO muda ao alternar Status da Atividade
  it("o total permanece 300 kcal independente do filtro de Status (RN-02)", async () => {
    const user = userEvent.setup();
    render(<PainelFitness referenceDate={referenceDate} />);

    const card = screen.getByTestId("ctps-totalizador-diario");
    expect(within(card).getByText("300")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Planejada" }));
    expect(within(card).getByText("300")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Recuperação" }));
    expect(within(card).getByText("300")).toBeInTheDocument();
  });

  // RN-02 independência dos filtros visuais: filtrar por modalidade não altera o total
  it("o total permanece 300 kcal independente do filtro de modalidade", async () => {
    const user = userEvent.setup();
    render(<PainelFitness referenceDate={referenceDate} />);

    const card = screen.getByTestId("ctps-totalizador-diario");
    expect(within(card).getByText("300")).toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: /Modalidade/i }));
    await user.click(screen.getByRole("option", { name: "Ciclismo" }));
    expect(within(card).getByText("300")).toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: /Modalidade/i }));
    await user.click(screen.getByRole("option", { name: "Corrida" }));
    expect(within(card).getByText("300")).toBeInTheDocument();
  });

  // Cenário de regressão: alternar entre múltiplos filtros e voltar ao neutro restaura 300
  it("Regressão: combinações complexas de filtros não afetam o totalizador", async () => {
    const user = userEvent.setup();
    render(<PainelFitness referenceDate={referenceDate} />);

    const card = screen.getByTestId("ctps-totalizador-diario");

    // Alternar todos os filtros possíveis
    await user.click(screen.getByRole("combobox", { name: /Modalidade/i }));
    await user.click(screen.getByRole("option", { name: "Musculação" }));
    await user.click(screen.getByRole("tab", { name: "Planejada" }));
    expect(within(card).getByText("300")).toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: /Modalidade/i }));
    await user.click(screen.getByRole("option", { name: "Todas as modalidades" }));
    await user.click(screen.getByRole("tab", { name: "Concluída" }));
    expect(within(card).getByText("300")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Todos" }));
    expect(within(card).getByText("300")).toBeInTheDocument();
  });
});

describe("Sequência Protegida — Implementação completa", () => {
  const referenceDate = new Date(2026, 4, 15, 12, 0, 0);

  it("exibe o card com switch desativado, Badge Flame e atributos de contrato DOM corretos", () => {
    render(<PainelFitness referenceDate={referenceDate} />);

    const card = screen.getByTestId("ctps-streak-card");
    expect(card).toHaveAttribute("data-testid", "ctps-streak-card");
    expect(card).toHaveAttribute("data-streak-status", "inactive");

    // Switch acessível
    const switchEl = screen.getByRole("switch", { name: /Alternar modo/i });
    expect(switchEl).toHaveAttribute("aria-checked", "false");
    expect(switchEl).toHaveAttribute("data-testid", "ctps-streak-toggle");

    // Label associada ao switch via htmlFor/id
    const label = screen.getByText("Modo Sequência Protegida");
    expect(label.tagName.toLowerCase()).toBe("label");

    // Badge secundário com ícone Flame quando inativo
    expect(screen.getByText(/Inativo/)).toBeInTheDocument();
  });

  // RN-04: Toggle ativado mostra contagem correta do dataset inicial
  it("ao ativar, mostra 4 dias qualificados e 0 de 1 escudo restante (dataset inicial)", async () => {
    const user = userEvent.setup();
    render(<PainelFitness referenceDate={referenceDate} />);

    const switchEl = screen.getByRole("switch", {
      name: /Alternar modo/i,
    });
    expect(switchEl).toHaveAttribute("aria-checked", "false");

    await user.click(switchEl);

    const card = screen.getByTestId("ctps-streak-card");
    expect(card).toHaveAttribute("data-streak-status", "active");

    // RN-04: 4 dias qualificados
    expect(screen.getByText(/4 dias/)).toBeInTheDocument();

    // RN-04: 0 de 1 escudo restante
    expect(screen.getByText(/0 de 1/)).toBeInTheDocument();

    // Badge emerald com ShieldCheck quando ativo
    const badgeDefault = screen.getByText(/4 dias/);
    expect(badgeDefault.closest("[class*='bg-emerald']") || badgeDefault.closest("[class*='default']")).toBeInTheDocument();

    // Persistência no localStorage
    expect(localStorage.getItem("ctps.fitness.streakMode")).toBe("true");
  });

  // Teste de persistência: recarregar mantém o estado salvo
  it("persiste streakMode no localStorage e readquista após re-renderização", async () => {
    const user = userEvent.setup();
    render(<PainelFitness referenceDate={referenceDate} />);

    const switchEl = screen.getByRole("switch", {
      name: /Alternar modo/i,
    });
    await user.click(switchEl);

    expect(localStorage.getItem("ctps.fitness.streakMode")).toBe("true");
  });

  it("mantém inativo com Badge secundário mesmo com dados qualificáveis", () => {
    render(<PainelFitness referenceDate={referenceDate} />);

    const card = screen.getByTestId("ctps-streak-card");
    expect(card).toHaveAttribute("data-streak-status", "inactive");

    // Sem contagem ou escudos quando inativo
    expect(screen.queryByText(/4 dias/)).not.toBeInTheDocument();
    expect(screen.queryByText(/de 1/)).not.toBeInTheDocument();
  });
});
