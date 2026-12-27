import {
  ANDAR_DO_CAFE,
  ANDARES_POR_HORA,
  ANDARES_POR_HORA_DO_DIA,
  ANDAR_MANHA,
  ANDAR_FIM_DAS_VOZES, ANDAR_REGENTE,
  ANDAR_TROCA_FATOR_HP,
  DIVISOR_OURO_MONSTRO,
  FATOR_HP_ANDAR,
  FATOR_HP_ANDAR_TARDIO,
  HORA_DA_MANHA,
  HP_BASE_MONSTRO,
  INTERVALO_CHEFE,
  INTERVALO_REGENTE,
  ANDAR_CHEFE_CHEIO,
  ANDAR_PRESTIGIO,
  MULT_HP_CHEFE,
  MULT_HP_CHEFE_MAX,
  MULT_OURO_CHEFE,
  NEGOCIANTE_OURO,
  PASSIVA_KIRA_OURO,
  PORTA_SINOS_INTERVALO,
  OURO_MAXIMO,
} from './config';
import { temClasse } from './classes';
import { REGENTE, ANDARES_POR_LUGAR, LUGARES_DO_AVESSO, TEMAS, type ChefeDef } from './data/temas';
import { valorComFolga } from './folga';
import { instrumentoDoAndar } from './instrumentos';
import { multOuroAmuletos } from './itens';
import { multOuroGlobal } from './multiplicadores';
import { trechoDoAndar } from './portas';
import { plateiaDoAndar } from './pauta';
import { reflexoDoAndar } from './reflexos';
import { figuraDoAndar } from './teatro';
import { bonusVila } from './vila';
import type { GameState } from './types';

const HP_MAXIMO = 1e300;

export function ehAndarChefe(andar: number): boolean {
  return andar > 0 && andar % INTERVALO_CHEFE === 0;
}

/** Há um chefe neste andar para esta pessoa: o Corredor dos sinos tem um a cada 5. */
export function haChefe(s: GameState, andar: number): boolean {
  return ehAndarChefe(andar) || (andar % PORTA_SINOS_INTERVALO === 0 && !s.tentativa && s.portas.caminho[trechoDoAndar(andar)]?.porta === 'sinos');
}

/** HP de um monstro normal no andar n (GDD §6). */
export function hpMonstro(andar: number): number {
  const n = Math.max(1, Math.floor(andar));
  let hp: number;
  if (n <= ANDAR_TROCA_FATOR_HP) hp = HP_BASE_MONSTRO * FATOR_HP_ANDAR ** (n - 1);
  else hp = HP_BASE_MONSTRO * FATOR_HP_ANDAR ** (ANDAR_TROCA_FATOR_HP - 1) * FATOR_HP_ANDAR_TARDIO ** (n - ANDAR_TROCA_FATOR_HP);
  if (!Number.isFinite(hp) || hp > HP_MAXIMO) return HP_MAXIMO;
  return Math.max(1, Math.round(hp));
}

/** Quantos monstros valem a vida do chefe: 10 até o primeiro Sino, e daí cresce. */
export function vidaDeChefe(andar: number): number {
  const caminho = Math.min(1, Math.max(0, (andar - ANDAR_PRESTIGIO) / (ANDAR_CHEFE_CHEIO - ANDAR_PRESTIGIO)));
  return MULT_HP_CHEFE + (MULT_HP_CHEFE_MAX - MULT_HP_CHEFE) * caminho;
}

/** HP do inimigo do andar. */
export function hpInimigo(andar: number, chefe = ehAndarChefe(andar)): number {
  return Math.min(HP_MAXIMO, hpMonstro(andar) * (chefe ? vidaDeChefe(andar) : 1));
}

/** Ouro base de um inimigo, sem multiplicadores: HP/15 (mín. 1), chefe ×5. */
export function ouroBaseInimigo(andar: number, chefe = ehAndarChefe(andar)): number {
  const base = Math.max(1, hpMonstro(andar) / DIVISOR_OURO_MONSTRO);
  return base * (chefe ? MULT_OURO_CHEFE : 1);
}

/** Multiplicador de ouro por monstro: global × Kira × amuletos × Mercado. */
export function multOuroMonstro(s: GameState): number {
  const kira = s.herois.kira.nivel > 0 ? 1 + (temClasse(s, 'negociante') ? NEGOCIANTE_OURO : PASSIVA_KIRA_OURO) : 1;
  return multOuroGlobal(s) * kira * multOuroAmuletos(s) * (1 + bonusVila(s, 'mercado'));
}

/** `vezes` são os bônus daquela luta, que entram antes da folga. */
export function ouroInimigo(s: GameState, andar: number, chefe = ehAndarChefe(andar), vezes = 1): number {
  const r = valorComFolga(ouroBaseInimigo(andar, chefe), multOuroMonstro(s) * vezes);
  // passou do maior número que existe: vale o teto, e nunca zero
  return r > 0 ? Math.min(OURO_MAXIMO, r) : 0;
}

/** Que horas são no Dia Seguinte. A manhã passa devagar; depois do café, bem mais depressa. */
export const horaDaManha = (andar: number): number =>
  HORA_DA_MANHA + (andar <= ANDAR_DO_CAFE ? Math.floor((andar - ANDAR_MANHA - 1) / ANDARES_POR_HORA) : (ANDAR_DO_CAFE - ANDAR_MANHA) / ANDARES_POR_HORA + Math.floor((andar - ANDAR_DO_CAFE - 1) / ANDARES_POR_HORA_DO_DIA));

export type Momento = 'manha' | 'dia' | 'tarde' | 'poente' | 'noite';

/** Como o céu do Dia Seguinte está nesta hora. */
export function momentoDoDia(hora: number): Momento {
  const h = hora % 24;
  if (h < 5 || h >= 20) return 'noite';
  return h < 11 ? 'manha' : h < 15 ? 'dia' : h < 18 ? 'tarde' : 'poente';
}

export function temaDoAndar(andar: number): { nome: string; indice: number } {
  const indice = TEMAS.findIndex((t) => andar <= t.ate);
  const tema = TEMAS[indice];
  if (andar > ANDAR_MANHA) return { nome: `${tema.nome}, ${horaDaManha(andar) % 24} h`, indice };
  return { nome: lugarDoAvesso(andar)?.nome ?? tema.nome, indice };
}

const REGIAO_AVESSO = TEMAS.findIndex((t) => t.regra?.id === 'pares');

/** Em que lugar do Avesso este andar fica, ou null fora dele. Depois do último, o primeiro volta. */
export function lugarDoAvesso(andar: number): { regiao: number | null; nome: string } | null {
  const comeco = TEMAS[REGIAO_AVESSO - 1].ate;
  if (andar <= comeco || andar > TEMAS[REGIAO_AVESSO].ate) return null;
  const n = Math.floor((andar - comeco - 1) / ANDARES_POR_LUGAR);
  const lugar = LUGARES_DO_AVESSO[n % LUGARES_DO_AVESSO.length];
  const volta = Math.floor(n / LUGARES_DO_AVESSO.length) + 1;
  return volta > 1 ? { ...lugar, nome: `${lugar.nome}, ${volta}ª volta` } : lugar;
}

/** `comReflexos`: quem já viu o final encontra os reflexos no lugar dos chefes comuns. `comMusica`: quem tem a pauta encontra plateias. */
export function chefeDoAndar(andar: number, comReflexos = false, comMusica = false): ChefeDef {
  const plateia = comMusica ? plateiaDoAndar(andar) : null;
  if (plateia) return plateia.chefe;
  const instrumento = instrumentoDoAndar(andar);
  if (instrumento) return instrumento.guardiao;
  const reflexo = comReflexos ? reflexoDoAndar(andar) : null;
  if (reflexo) return reflexo.chefe;
  if (andar >= ANDAR_REGENTE && andar < ANDAR_FIM_DAS_VOZES && andar % INTERVALO_REGENTE === 0) return REGENTE;
  const doTeatro = figuraDoAndar(andar);
  if (doTeatro) return doTeatro.chefe;
  const { chefes } = TEMAS[temaDoAndar(andar).indice];
  return chefes[Math.floor(andar / INTERVALO_CHEFE) % chefes.length];
}

/** Aparência do inimigo (figura + nome), determinística por andar e posição. */
export function aparenciaInimigo(andar: number, posicao: number, chefe = ehAndarChefe(andar), comReflexos = false, comMusica = false): { arte: string; nome: string } {
  const tema = TEMAS[temaDoAndar(andar).indice];
  if (chefe) {
    const c = chefeDoAndar(andar, comReflexos, comMusica);
    return { arte: c.arte, nome: c.nome };
  }
  // no avesso de uma região, quem morava lá aparece no meio dos de casa
  const regiao = lugarDoAvesso(andar)?.regiao ?? null;
  const daqui = regiao !== null && posicao % 2 === 1 ? TEMAS[regiao] : tema;
  const i = (andar * 7 + posicao * 3) % daqui.nomes.length;
  return { arte: daqui.arte[i % daqui.arte.length], nome: daqui.nomes[i] };
}
