import { HP_BASE_MONSTRO, MANIA_A_CADA, OURO_INICIAL, PAUTA_COMPASSOS, PAUTAS_GUARDADAS, PRIMEIRO_SUMICO_S, REFRAO_UNISSONO_A_CADA_S, RELIQUIA_MUSICA_A_CADA_S, VERSAO_SAVE, CANJA_PRIMEIRA_S } from './config';
import { CIDADES } from './data/cidades';
import { IDS_CONSTRUCOES } from './data/construcoes';
import { IDS_DESAFIOS } from './data/desafios';
import { IDS_DUETOS } from './data/duetos';
import { IDS_HEROIS } from './data/herois';
import { FRASES } from './data/frases';
import { IDS_NOS_ECO } from './data/arvore';
import type { Casa, CidadeId, Classes, Combate, ConstrucaoId, DesafioId, DuetoId, Estrada, GameState, HeroiEstado, HeroiId, Instrumentos, Metal, Musica, NoEcoId, Portas, Praca, Refroes, Reliquias, Canja, Toadas } from './types';

export function heroiVazio(nivel = 0): HeroiEstado {
  return { nivel, equip: { arma: null, armadura: null, amuleto: null }, gravados: { arma: '', armadura: '', amuleto: '' } };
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

export function recargasIniciais(): Record<HeroiId, number> {
  const r = {} as Record<HeroiId, number>;
  for (const id of IDS_HEROIS) r[id] = 0;
  return r;
}

export function duetosTocadosIniciais(): Record<DuetoId, number> {
  const r = {} as Record<DuetoId, number>;
  for (const id of IDS_DUETOS) r[id] = 0;
  return r;
}

export function desafiosIniciais(): Record<DesafioId, number> {
  const r = {} as Record<DesafioId, number>;
  for (const id of IDS_DESAFIOS) r[id] = 0;
  return r;
}

export function classesIniciais(): Classes {
  const r: Classes = { caminho: {} as Classes['caminho'], trocou: {} as Classes['trocou'] };
  for (const id of IDS_HEROIS) {
    r.caminho[id] = '';
    r.trocou[id] = false;
  }
  return r;
}

export function refroesIniciais(): Refroes {
  return { meus: [], oferta: [], trocou: false, recorde: 1, estreia: true, sozinho: '', andares: 0, solos: 0, unissono: REFRAO_UNISSONO_A_CADA_S, conhecidos: [], despertos: [] };
}

export function metalInicial(): Metal {
  return { bronze: 0, total: 0, refundicoes: 0, recorde: 1, compras: { refrao: 0, dueto: 0, solos: 0, liga: 0 } };
}

export function reliquiasIniciais(): Reliquias {
  return { achadas: [], novas: [], usando: [], azar: {}, feitos: {}, despertas: [], acordes: [], chefes: [], toques: 0, porquinho: 0, coro: 0, musica: RELIQUIA_MUSICA_A_CADA_S, feridaAndar: 0, ferida: 0 };
}

export function portasIniciais(): Portas {
  return { caminho: [], oferta: [], espera: 0, refroes: 0, dobro: false, sozinho: '', direto: false, ultima: '', conhecidas: [] };
}

export function instrumentosIniciais(): Instrumentos {
  return { niveis: recargasIniciais(), orgao: 0 };
}

export function musicaInicial(): Musica {
  return {
    frases: Object.fromEntries(FRASES.map((f) => [f.id, 0])) as Musica['frases'],
    pautas: Array.from({ length: PAUTAS_GUARDADAS }, () => Array.from({ length: PAUTA_COMPASSOS }, () => '' as const)),
    ativa: 0,
    sozinha: true,
    tocando: [],
    posicao: 0,
    voltas: 0,
    concertos: [],
    direto: false,
    daCidade: [],
  };
}

export function estradaInicial(): Estrada {
  const porCidade = <T>(v: () => T) => Object.fromEntries(CIDADES.map((c) => [c.id, v()])) as Record<CidadeId, T>;
  return { noites: porCidade(() => 0), musicas: porCidade((): Casa[] => []), trios: porCidade((): HeroiId[] => []), mostra: '', resposta: false, naPraca: 'nossa', fora: [] };
}

export function pracaInicial(): Praca {
  return { id: '', nome: '', amigos: [], junto: '', semana: { semana: 0, melhor: 0, metas: 0, tentativas: 0 }, historico: [] };
}

export function combateInicial(): Combate {
  return {
    hp: HP_BASE_MONSTRO,
    hpMax: HP_BASE_MONSTRO,
    chefeTempoRestante: null,
    espera: 0,
    autoSubir: true,
    voltaDano: 0,
    voltaEm: 0,
    sequencia: 0,
    sequenciaTempo: 0,
    quieto: 0,
    rufar: 0,
    certeira: 0,
    estilhaco: 0,
    dedoLeve: 0,
    dedoLeveResta: 0,
    deixas: recargasIniciais(),
    roda: 0,
    oferenda: 0,
    dourado: false,
    golpeEm: 0,
    aviso: 0,
    escudo: 0,
    feitico: 0,
    rachaduras: 0,
    atordoado: 0,
    golpesDados: 0,
    barulho: false,
    reflexos: recargasIniciais(),
    copiando: '',
    sumirEm: PRIMEIRO_SUMICO_S,
    sumido: 0,
    exposto: 0,
    calor: 0,
    acordado: 0,
    melodia: [],
    melodiaFeitas: 0,
    melodiaEspera: 0,
    tempo: 0,
    mare: 0,
    luta: 0,
    provocado: 0,
    velaAcesa: false,
    areia: 0,
    sobra: 0,
    teatro: { pergunta: '', heroi: '', canto: [], feito: 0, tempo: 0, folga: 0, errou: false, respondidas: 0, limpas: 0, tropecos: 0, tropecoAndar: 0, embaloAte: 0 },
    mania: '',
    maniaResta: 0,
    maniaTotal: 0,
    maniaBem: false,
    maniaEm: MANIA_A_CADA,
  };
}

export function toadasIniciais(): Toadas {
  return { atual: '', mesa: [], ultima: '', sozinho: false, conta: 0, dominio: { valsa: 0, frevo: 0, maracatu: 0, ciranda: 0, baiao: 0, choro: 0 } };
}

export function canjaInicial(): Canja {
  return { espera: CANJA_PRIMEIRA_S, convite: 0, heroi: '', embalo: 0, forca: 0, niveis: recargasIniciais(), tocadas: 0 };
}

export function criarEstadoInicial(agora: number = Date.now()): GameState {
  return {
    ouro: OURO_INICIAL,
    ecos: 0,
    andarAtual: 1,
    andarMax: 1,
    monstrosNoAndar: 0,
    herois: heroisIniciais(),
    recargas: recargasIniciais(),
    construcoes: construcoesIniciais(),
    inventario: [],
    fragmentos: 0,
    arvoreEcos: arvoreInicial(),
    partituraRefeita: false,
    conquistas: [],
    missoes: [],
    memorias: [],
    cenas: [],
    falasDoSino: [],
    vozes: 0,
    desafio: '',
    desafiosFeitos: desafiosIniciais(),
    expedicoes: [],
    duetos: [],
    duetosTocados: duetosTocadosIniciais(),
    historias: [],
    lembrancas: [],
    ecoAnterior: { dps: 0, andar: 0, herois: [] },
    camaras: { chaves: 0, niveis: { arma: 0, armadura: 0, amuleto: 0 }, semLendario: 0, luta: null },
    mercador: { volta: 0, visitas: 0, visita: null, encomenda: '', chamadas: 0 },
    classes: classesIniciais(),
    refroes: refroesIniciais(),
    alemDoRecordeS: 0,
    acertosNaSubida: 0,
    metal: metalInicial(),
    timbres: { repique: 0, marcato: 0, dedilhado: 0, abafador: 0, folego: 0, compasso: 0, troco: 0, gorjeta: 0, canto: 0 },
    reliquias: reliquiasIniciais(),
    portas: portasIniciais(),
    instrumentos: instrumentosIniciais(),
    musica: musicaInicial(),
    estrada: estradaInicial(),
    reflexos: [],
    praca: pracaInicial(),
    proeza: { andar: 0, feito: 0, falhou: false },
    proezasFeitas: [],
    manias: { fujao: 0, casca: 0, ouvido: 0, alarme: 0 },
    toada: toadasIniciais(),
    canja: canjaInicial(),
    tentativa: null,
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
      perfeitos: 0,
      decor: 0,
      melhorSequencia: 0,
      golpesInterrompidos: 0,
      habilidadesUsadas: 0,
      melodias: 0,
      expedicoes: 0,
      camaras: 0,
      comprasMercador: 0,
      inicioRun: agora,
    },
    configuracoes: {
      vibracao: true,
      numerosFlutuantes: true,
      notacao: 'sufixos',
      confirmarPrestigio: true,
      volumeMusica: 0.6,
      volumeEfeitos: 0.8,
      habilidadesAuto: false,
      voltarSozinho: true,
      efeitos: 'auto',
      desmontarAuto: 'nao',
      equiparSozinho: false,
      gastarSozinho: false,
      licoes: true,
    },
    combate: combateInicial(),
    proximoId: 1,
    ultimoSave: agora,
    ultimoBackup: 0,
    conviteInstalar: false,
    versaoSave: VERSAO_SAVE,
  };
}

/** O estado é só texto, número, lista e objeto simples: copiar à mão custa bem menos que `structuredClone`, e isto roda dez vezes por segundo. */
function copiar<T>(o: T): T {
  if (o === null || typeof o !== 'object') return o;
  if (Array.isArray(o)) return o.map(copiar) as T;
  const r = {} as T;
  for (const k in o) r[k] = copiar(o[k]);
  return r;
}

export function clonarEstado(s: GameState): GameState {
  return copiar(s);
}
