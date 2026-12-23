import { HP_BASE_MONSTRO, OURO_INICIAL, VERSAO_SAVE } from './config';
import { IDS_CONSTRUCOES } from './data/construcoes';
import { IDS_HEROIS } from './data/herois';
import { IDS_NOS_ECO } from './data/arvore';
import type { ConstrucaoId, GameState, HeroiEstado, HeroiId, NoEcoId } from './types';

export function heroiVazio(nivel = 0): HeroiEstado {
  return { nivel, equip: { arma: null, armadura: null, amuleto: null } };
}

export function heroisIniciais(): Record<HeroiId, HeroiEstado> {
  const r = {} as Record<HeroiId, HeroiEstado>;
  for (const id of IDS_HEROIS) r[id] = heroiVazio(id === 'bruna' ? 1 : 0);
  return r;
}

export function construcoesIniciais(): Record<ConstrucaoId, number> {
  const r = {} as Record<ConstrucaoId, number>;
  for (const id of IDS_CONSTRUCOES) r[id] = 0;
  return r;
}

export function arvoreInicial(): Record<NoEcoId, number> {
  const r = {} as Record<NoEcoId, number>;
  for (const id of IDS_NOS_ECO) r[id] = 0;
  return r;
}

export function criarEstadoInicial(agora: number = Date.now()): GameState {
  return {
    ouro: OURO_INICIAL,
    ecos: 0,
    andarAtual: 1,
    andarMax: 1,
    monstrosNoAndar: 0,
    herois: heroisIniciais(),
    construcoes: construcoesIniciais(),
    inventario: [],
    fragmentos: 0,
    arvoreEcos: arvoreInicial(),
    conquistas: [],
    missoes: [],
    estatisticas: {
      monstrosDerrotados: 0,
      chefesDerrotados: 0,
      chefesFalhados: 0,
      ouroTotal: 0,
      ouroNaRun: 0,
      toques: 0,
      prestigios: 0,
      ecosTotais: 0,
      itensObtidos: 0,
      lendariosObtidos: 0,
      tempoJogadoS: 0,
      andarMaxHistorico: 1,
      niveisComprados: 0,
      construcoesCompradas: construcoesIniciais(),
      missoesConcluidas: 0,
      melhoriasFeitas: 0,
      inicioRun: agora,
    },
    configuracoes: {
      vibracao: true,
      numerosFlutuantes: true,
      notacao: 'sufixos',
      confirmarPrestigio: true,
      volumeMusica: 0.6,
      volumeEfeitos: 0.8,
      efeitos: 'auto',
    },
    combate: {
      hp: HP_BASE_MONSTRO,
      hpMax: HP_BASE_MONSTRO,
      chefeTempoRestante: null,
      espera: 0,
      autoSubir: true,
    },
    proximoId: 1,
    ultimoSave: agora,
    versaoSave: VERSAO_SAVE,
  };
}

export function clonarEstado(s: GameState): GameState {
  return structuredClone(s);
}
