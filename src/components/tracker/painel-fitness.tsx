"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, Calendar, Flame, RotateCcw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { criarDatasetInicial } from "@/lib/fitness/dataset";
import {
  MODALIDADE_LABELS,
  MODALIDADES_DISPONIVEIS,
  STATUS_ATIVIDADE_LABELS,
  STATUS_DISPONIVEIS,
  filtrarAtividades,
  formatarRotuloDia,
} from "@/lib/fitness/filters";
import { totalizarCaloriasDoDia } from "@/lib/fitness/totalizador";
import { calcularSequenciaProtegida } from "@/lib/fitness/streak-calculator";
import type {
  Atividade,
  FiltroModalidade,
  FiltroStatus,
  StatusAtividade,
} from "@/lib/fitness/types";

interface PainelFitnessProps {
  atividadesIniciais?: readonly Atividade[];
  referenceDate?: Date;
}

const STATUS_BADGE_VARIANT: Record<
  StatusAtividade,
  "default" | "secondary" | "outline"
> = {
  concluida: "default",
  planejada: "secondary",
  recuperacao: "outline",
};

/**
 * Painel principal de acompanhamento de Atividades físicas e filtros por modalidade e Status da Atividade.
 */
export function PainelFitness({
  atividadesIniciais,
  referenceDate,
}: PainelFitnessProps) {
  const atividades = useMemo(
    () => atividadesIniciais ?? criarDatasetInicial(referenceDate),
    [atividadesIniciais, referenceDate],
  );

  const [modalidade, setModalidade] = useState<FiltroModalidade>("todas");
  const [status, setStatus] = useState<FiltroStatus>("todos");
  const [streakMode, setStreakMode] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const stored = localStorage.getItem("ctps.fitness.streakMode");
    if (stored === null) return false;
    return stored === "true";
  });

  // Persist streakMode preference to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(
      "ctps.fitness.streakMode",
      streakMode ? "true" : "false",
    );
  }, [streakMode]);

  const atividadesFiltradas = useMemo(
    () => filtrarAtividades(atividades, { modalidade, status }),
    [atividades, modalidade, status],
  );

  // RN-02: Totalizador desacoplado dos filtros — passa TODAS as atividades de D-0
  const totalCaloriasHoje = useMemo(
    () => totalizarCaloriasDoDia(atividades),
    [atividades],
  );

  // RN-04: Cálculo da Sequência Protegida
  const streakResultado = useMemo(() => {
    if (!streakMode) return null;
    return calcularSequenciaProtegida(atividades, referenceDate ?? new Date());
  }, [atividades, streakMode, referenceDate]);

  const possuiFiltroAtivo = modalidade !== "todas" || status !== "todos";

  const limparFiltros = () => {
    setModalidade("todas");
    setStatus("todos");
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary">
          <Activity className="size-5" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wider uppercase">
            Acompanhamento Diário
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          CTPS Fitness Challenge
        </h1>
        <p className="text-sm text-muted-foreground">
          Consulte suas Atividades recentes e filtre por modalidade ou Status da
          Atividade.
        </p>
      </header>

      <section aria-label="Resumo do dia" className="grid gap-3 sm:grid-cols-2">
        <Card data-testid="ctps-totalizador-diario">
          <CardHeader>
            <CardTitle>
              <h2>Totalizador Diário de Calorias</h2>
            </CardTitle>
            <CardDescription>
              Consolidado do dia de referência Hoje (D-0).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="flex items-baseline gap-1.5 text-3xl font-bold tracking-tight">
              {totalCaloriasHoje}
              <span className="text-sm font-medium text-muted-foreground">
                kcal
              </span>
            </p>
            <Badge variant="secondary">{formatarRotuloDia(0)}</Badge>
          </CardContent>
        </Card>

        <Card
          data-testid="ctps-streak-card"
          data-streak-status={streakMode ? "active" : "inactive"}
        >
          <CardHeader>
            <CardTitle>
              <h2>Sequência Protegida</h2>
            </CardTitle>
            <CardDescription>
              Acompanhe sua consistência diária e dias protegidos.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="streak-toggle" className="text-sm font-medium">
                Modo Sequência Protegida
              </label>
              <Switch
                id="streak-toggle"
                data-testid="ctps-streak-toggle"
                role="switch"
                checked={streakMode}
                onCheckedChange={(checked) => setStreakMode(checked)}
                aria-label="Alternar modo da Sequência Protegida"
              />
            </div>
            {streakMode && streakResultado ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    Dias qualificados:
                  </span>
                  <Badge variant="default" className="bg-emerald-600 text-white">
                    <ShieldCheck className="mr-1 size-3.5" aria-hidden="true" />
                    {streakResultado.diasQualificados} dias
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    Escudos restantes:
                  </span>
                  <Badge variant="secondary">
                    <Flame className="mr-1 size-3.5" aria-hidden="true" />
                    {streakResultado.escudosRestantes} de 1
                  </Badge>
                </div>
              </div>
            ) : streakMode ? null : (
              <div className="flex items-center gap-2 pt-1">
                <Badge variant="secondary">
                  <Flame className="mr-1 size-3.5" aria-hidden="true" />
                  Inativo
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Filtros de Atividades</CardTitle>
          <CardDescription>
            Combine modalidade e Status da Atividade para inspecionar o
            histórico recente.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="filtro-modalidade">Modalidade</Label>
              <Select
                value={modalidade}
                onValueChange={(value) =>
                  setModalidade(value as FiltroModalidade)
                }
              >
                <SelectTrigger
                  id="filtro-modalidade"
                  aria-label="Modalidade"
                  className="w-48"
                >
                  <SelectValue placeholder="Todas as modalidades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas as modalidades</SelectItem>
                  {MODALIDADES_DISPONIVEIS.map((item) => (
                    <SelectItem key={item} value={item}>
                      {MODALIDADE_LABELS[item]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label id="rotulo-filtro-status">Status da Atividade</Label>
              <Tabs
                value={status}
                onValueChange={(value) => setStatus(value as FiltroStatus)}
              >
                <TabsList aria-labelledby="rotulo-filtro-status">
                  <TabsTrigger value="todos">Todos</TabsTrigger>
                  {STATUS_DISPONIVEIS.map((item) => (
                    <TabsTrigger key={item} value={item}>
                      {STATUS_ATIVIDADE_LABELS[item]}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={limparFiltros}
            disabled={!possuiFiltroAtivo}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Limpar filtros
          </Button>
        </CardContent>
      </Card>

      <section aria-labelledby="titulo-lista-atividades" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="titulo-lista-atividades"
            className="text-lg font-semibold tracking-tight"
          >
            Lista de Atividades
          </h2>
          <Badge variant="secondary">
            {atividadesFiltradas.length}{" "}
            {atividadesFiltradas.length === 1 ? "atividade" : "atividades"}
          </Badge>
        </div>

        {atividadesFiltradas.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-3 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                Nenhuma Atividade encontrada para os filtros selecionados.
              </p>
              <Button variant="secondary" size="sm" onClick={limparFiltros}>
                Limpar filtros
              </Button>
            </CardContent>
          </Card>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {atividadesFiltradas.map((atividade) => (
              <li key={atividade.id}>
                <Card size="sm" className="h-full justify-between">
                  <CardHeader className="flex flex-row items-start justify-between gap-2">
                    <div className="space-y-1">
                      <CardTitle>
                        <h3>{atividade.titulo}</h3>
                      </CardTitle>
                      <CardDescription>
                        Modalidade: {MODALIDADE_LABELS[atividade.modalidade]}
                      </CardDescription>
                    </div>
                    <Badge variant={STATUS_BADGE_VARIANT[atividade.status]}>
                      {STATUS_ATIVIDADE_LABELS[atividade.status]}
                    </Badge>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      <Flame className="size-3.5 text-amber-500" aria-hidden="true" />
                      {atividade.calorias} kcal
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="size-3.5" aria-hidden="true" />
                      {formatarRotuloDia(atividade.diaOffset)} · {atividade.data}
                    </span>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
