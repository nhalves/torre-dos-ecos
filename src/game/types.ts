import type { RARIDADES } from './config';

export type HeroiId = 'bruna' | 'ravi' | 'lucia' | 'tome' | 'kira' | 'icaro';
export type ConstrucaoId = 'fogueira' | 'horta' | 'mina' | 'ferraria' | 'mercado' | 'biblioteca';
export type NoEcoId =
  | 'ganancia' | 'furia' | 'heranca' | 'salto'
  | 'pulso' | 'embalo' | 'ouvido' | 'notaCheia'
  | 'paciencia' | 'sonho' | 'maoFirme' | 'ronda'
  | 'sorte' | 'bagagem' | 'passoLeve' | 'caravana';
export type DuetoId = 'avancar' | 'roda' | 'vidro' | 'missa' | 'oferenda' | 'porta';
export type DesafioId = 'tres' | 'silencio' | 'pressa' | 'maos' | 'longe' | 'primeira';
export type DestinoId = 'rio' | 'estrada' | 'vilas';
export type Raridade = (typeof RARIDADES)[number];
export type Slot = 'arma' | 'armadura' | 'amuleto';
/** O que o golpe anunciado de um chefe faz se ninguém interromper. */
export type GolpeId = 'engolir' | 'escudo' | 'cura' | 'silencio';
/** Como o toque caiu em relação ao anel do compasso. */
export type Ritmo = 'normal' | 'perfeito' | 'cedo';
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
  perfeitos: number; // toques no compasso
  melhorSequencia: number;
  golpesInterrompidos: number;
  habilidadesUsadas: number;
  melodias: number; // melodias completas no Céu Partido
  expedicoes: number; // viagens completas
  inicioRun: number; // timestamp do início da run atual
}

export interface Configuracoes {
  vibracao: boolean;
  numerosFlutuantes: boolean;
  notacao: Notacao;
  confirmarPrestigio: boolean;
  volumeMusica: number; // 0 a 1
  volumeEfeitos: number; // 0 a 1
  habilidadesAuto: boolean;
  efeitos: Efeitos; // quantidade de partículas e animações
  desmontarAuto: DesmontarAuto;
}

/** Até que raridade as peças que não melhoram ninguém viram fragmentos sozinhas. */
export type DesmontarAuto = 'nao' | 'comum' | 'incomum';

export interface Expedicao {
  destino: DestinoId;
  heroi: HeroiId;
  resta: number; // segundos (0 = já voltou, esperando ser recebido)
}

/** Como o grupo estava quando o Sino tocou pela última vez. */
export interface EcoAnterior {
  dps: number;
  andar: number;
  herois: HeroiId[];
}

export interface Combate {
  hp: number;
  hpMax: number;
  chefeTempoRestante: number | null; // null = não é chefe
  espera: number; // tempo até o próximo monstro aparecer
  autoSubir: boolean;
  // compasso
  sequencia: number; // acertos seguidos
  sequenciaTempo: number; // segundos até a sequência se perder
  quieto: number; // segundos sem toque no inimigo (Ronda)
  // habilidades em andamento, em segundos (0 = nada)
  rufar: number;
  certeira: number;
  estilhaco: number;
  dedoLeve: number; // multiplicador de ouro do próximo monstro (0 = nada)
  // duetos
  deixas: Record<HeroiId, number>; // segundos que o parceiro ainda tem para responder
  roda: number; // segundos de dano aumentado (Roda de viola)
  oferenda: number; // inimigos que ainda dão ouro a mais
  // golpe do chefe
  golpeEm: number; // segundos até o próximo anúncio
  aviso: number; // segundos que restam para interromper (0 = nada anunciado)
  escudo: number;
  atordoado: number;
  golpesDados: number; // quantos golpes este chefe já anunciou
  // regras das regiões
  copiando: HeroiId | ''; // habilidade que o inimigo está copiando (usa o mesmo aviso)
  sumirEm: number;
  sumido: number;
  exposto: number;
  calor: number;
  melodia: number[]; // sinos a tocar, em ordem
  melodiaFeitas: number;
  melodiaEspera: number;
}

export interface GameState {
  ouro: number;
  ecos: number; // ecos na mão; os gastos estão na partitura
  andarAtual: number;
  andarMax: number; // maior andar alcançado nesta run
  monstrosNoAndar: number;
  herois: Record<HeroiId, HeroiEstado>;
  recargas: Record<HeroiId, number>; // segundos até a habilidade voltar
  construcoes: Record<ConstrucaoId, number>;
  inventario: Item[];
  fragmentos: number;
  arvoreEcos: Record<NoEcoId, number>;
  partituraRefeita: boolean; // a troca grátis desta subida já foi usada
  conquistas: string[];
  missoes: Missao[];
  memorias: string[]; // fragmentos de história achados
  cenas: string[]; // encontros com a Regente já vistos
  vozes: number; // quantas vozes a Regente já devolveu, na ordem de VOZES
  desafio: DesafioId | ''; // regra que vale nesta subida
  desafiosFeitos: Record<DesafioId, number>; // metas cumpridas em cada um
  expedicoes: Expedicao[];
  duetos: DuetoId[]; // escolhidos, do mais antigo ao mais novo
  duetosTocados: Record<DuetoId, number>;
  historias: string[]; // o que o grupo já contou nas voltas
  lembrancas: string[]; // o que os heróis acharam fora da torre
  ecoAnterior: EcoAnterior;
  estatisticas: Estatisticas;
  configuracoes: Configuracoes;
  combate: Combate;
  proximoId: number;
  ultimoSave: number;
  ultimoBackup: number; // quando o save foi copiado para fora do navegador (0 = nunca)
  conviteInstalar: boolean; // o convite para instalar já apareceu
  versaoSave: number;
}

export type EventoJogo =
  | { tipo: 'abate'; chefe: boolean; ouro: number }
  | { tipo: 'drop'; item: Item; desmontadoAuto: boolean }
  | { tipo: 'chefeFalhou'; andar: number }
  | { tipo: 'habilidade'; id: HeroiId; dano: number }
  | { tipo: 'dueto'; id: DuetoId; dano: number; afinou: boolean }
  | { tipo: 'golpeAnunciado' }
  | { tipo: 'golpeInterrompido' }
  | { tipo: 'golpeAcertou'; golpe: GolpeId }
  | { tipo: 'novoAndar'; andar: number }
  | { tipo: 'sumiu' }
  | { tipo: 'reapareceu' }
  | { tipo: 'nota'; sino: number; certa: boolean }
  | { tipo: 'melodia'; dano: number }
  | { tipo: 'notaCheia'; dano: number }
  | { tipo: 'memoria'; id: string; regiao: number; completou: boolean }
  | { tipo: 'cena'; id: string }
  | { tipo: 'voz'; id: HeroiId }
  | { tipo: 'desafio'; id: DesafioId; meta: number }
  | { tipo: 'ecoPartiu' }
  | { tipo: 'expedicaoVoltou'; heroi: HeroiId; destino: DestinoId }
  | { tipo: 'expedicaoRecebida'; heroi: HeroiId; destino: DestinoId; fragmentos: number; lembranca: string | null }
  | { tipo: 'conquista'; id: string }
  | { tipo: 'missao'; missao: Missao };
