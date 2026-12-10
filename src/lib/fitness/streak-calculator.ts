import type { Atividade } from "./types";

/**
 * Resultado do cálculo da Sequência Protegida.
 */
export interface StreakResultado {
  diasQualificados: number;
  escudosRestantes: number;
}

const JANELA_JANTOR = 7;
const LIMITE_CALORICO = 150;
const MAX_ESCUDOS = 1;

/**
 * Calcula os dias consecutivos qualificados a partir de Hoje (D-0),
 * retroagendo em janela móvel de 7 dias (D-0..D-6).
 *
 * Um dia é qualificado quando:
 *   - Soma das calorias realizadas (concluida + recuperacao) >= 150 kcal, OU
 *   - Possui ao menos 1 atividade com status "recuperacao"
 *
 * A proteção por Dia de Escudo (máx 1 por janela) permite pontear uma lacuna
 * sem somar o dia protegido ao contador. Enquanto D-0 estiver em aberto,
 * nenhum escudo é consumido.
 */
export function calcularSequenciaProtegida(
  atividades: readonly Atividade[],
  referenceDate: Date,
): StreakResultado {
  const dias = obterDiasDaJanela(atividades, referenceDate);

  let diasQualificados = 0;
  let escudosRestantes = MAX_ESCUDOS;

  for (let i = 0; i < dias.length; i++) {
    const info = dias[i];

    // D-0 ainda em aberto (sem atividades de hoje que ainda não fecharam)?
    // No dataset inicial D-0 já possui atividades qualificadas, então isso só
    // ocorre em cenários de teste onde o dia de referência pode ter zero atividades elegíveis.
    if (!info.diaEncerrado && !info.estaQualificado) {
      // D-0 em aberto: não soma dia, NÃO consome escudo → encerra a varredura aqui
      break;
    }

    if (info.estaQualificado) {
      diasQualificados += 1;
      continue;
    }

    // Lacuna: tentar usar escudo (apenas se não for D-0 em aberto)
    if (escudosRestantes > 0 && !(info.diaOffset === 0 && !info.diaEncerrado)) {
      escudosRestantes -= 1;
      // Dia ponteado: NÃO soma no contador
      continue;
    }

    // Lacuna sem escudo disponível: sequência termina
    break;
  }

  return {
    diasQualificados,
    escudosRestantes,
  };
}

interface DiaInfo {
  diaOffset: number;
  estaQualificado: boolean;
  diaEncerrado: boolean;
}

function obterAtividadesDosDia(atividades: readonly Atividade[], offset: number): Atividade[] {
  return atividades.filter((a) => a.diaOffset === offset);
}

/**
 * Verifica se um dia é qualificado pela RN-04.
 * Critério: >= 150 kcal realizadas OU >= 1 atividade com status "recuperacao".
 * Apenas atividades com status concluida ou recuperacao contam no limiar calórico.
 */
function diaEstaQualificado(atividadesDia: Atividade[]): boolean {
  // Condição 2: ao menos 1 atividade com status "recuperacao"
  const temRecuperacao = atividadesDia.some(
    (a) => a.status === "recuperacao",
  );
  if (temRecuperacao) {
    return true;
  }

  // Condição 1: limiar calórico >= 150 (somente realizadas)
  const caloriasRealizadas = atividadesDia
    .filter((a) => a.status === "concluida" || a.status === "recuperacao")
    .reduce((sum, a) => sum + a.calorias, 0);

  return caloriasRealizadas >= LIMITE_CALORICO;
}

function obterDiasDaJanela(
  atividades: readonly Atividade[],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _referenceDate: Date,
): DiaInfo[] {
  const dias: DiaInfo[] = [];

  for (let offset = 0; offset < JANELA_JANTOR; offset++) {
    const atividadesDia = obterAtividadesDosDia(atividades, offset);
    const estaQualificado = diaEstaQualificado(atividadesDia);
    const diaEncerrado = offset !== 0; // Somente D-0 pode estar "em aberto"

    dias.push({ diaOffset: offset, estaQualificado, diaEncerrado });
  }

  return dias;
}
