import type { RARIDADES } from './config';

export type HeroiId = 'bruna' | 'ravi' | 'lucia' | 'tome' | 'kira' | 'icaro';
export type ConstrucaoId = 'fogueira' | 'horta' | 'mina' | 'ferraria' | 'mercado' | 'biblioteca';
export type NoEcoId = 'ganancia' | 'furia' | 'paciencia' | 'heranca' | 'salto' | 'sorte';
export type Raridade = (typeof RARIDADES)[number];
export type Slot = 'arma' | 'armadura' | 'amuleto';
export type Efeitos = 'auto' | 'completo' | 'leve';
export type Notacao = 'sufixos' | 'cientifica';
export type ModoCompra = 1 | 10 | 'max';

export interface Item {
  id: string;
  nome: string;
  slot: Slot;
  raridade: Raridade;
  andar: number;
  melhoria: number;
  novo: boolean;
}

export interface HeroiEstado {
  nivel: number; // 0 = não recrutado
  equip: Record<Slot, Item | null>;
}

export type TipoMissao =
  | 'derrotarMonstros'
  | 'derrotarChefes'
  | 'alcancarAndar'
  | 'comprarConstrucao'
  | 'subirNiveis'
  | 'ganharOuro'
  | 'tocar';

export interface Missao {
  id: string;
  tipo: TipoMissao;
  alvo: number; // quantidade a progredir (ou andar absoluto para alcancarAndar)
  inicio: number; // valor da estatística quando a missão começou
  construcao?: ConstrucaoId;
  recompensa: { tipo: 'ouro' | 'fragmentos'; valor: number };
}

export interface Estatisticas {
  monstrosDerrotados: number;
  chefesDerrotados: number;
  chefesFalhados: number;
  ouroTotal: number; // ouro ganho na vida toda
  ouroNaRun: number;
  toques: number;
  prestigios: number;
  ecosTotais: number;
  itensObtidos: number;
  lendariosObtidos: number;
  tempoJogadoS: number;
  andarMaxHistorico: number;
  niveisComprados: number;
  construcoesCompradas: Record<ConstrucaoId, number>;
  missoesConcluidas: number;
  melhoriasFeitas: number;
  inicioRun: number; // timestamp do início da run atual
}

export interface Configuracoes {
  vibracao: boolean;
  numerosFlutuantes: boolean;
  notacao: Notacao;
  confirmarPrestigio: boolean;
  volumeMusica: number; // 0 a 1
  volumeEfeitos: number; // 0 a 1
  efeitos: Efeitos; // quantidade de partículas e animações
}

export interface Combate {
  hp: number;
  hpMax: number;
  chefeTempoRestante: number | null; // null = não é chefe
  espera: number; // tempo até o próximo monstro aparecer
  autoSubir: boolean;
}

export interface GameState {
  ouro: number;
  ecos: number; // ecos não gastos
  andarAtual: number;
  andarMax: number; // maior andar alcançado nesta run
  monstrosNoAndar: number;
  herois: Record<HeroiId, HeroiEstado>;
  construcoes: Record<ConstrucaoId, number>;
  inventario: Item[];
  fragmentos: number;
  arvoreEcos: Record<NoEcoId, number>;
  conquistas: string[];
  missoes: Missao[];
  estatisticas: Estatisticas;
  configuracoes: Configuracoes;
  combate: Combate;
  proximoId: number;
  ultimoSave: number;
  versaoSave: number;
}

export type EventoJogo =
  | { tipo: 'abate'; chefe: boolean; ouro: number }
  | { tipo: 'drop'; item: Item; desmontadoAuto: boolean }
  | { tipo: 'chefeFalhou'; andar: number }
  | { tipo: 'novoAndar'; andar: number }
  | { tipo: 'conquista'; id: string }
  | { tipo: 'missao'; missao: Missao };
