import { EXPOENTE_CUSTO_VILA, NIVEL_VILA_MAX, MANIA_A_CADA, MELHORIA_MAX, DOBRAS_MAX, NUM_MISSOES, FRASE_NIVEL_MAX, JANELA_VOLTAS_MAX, PAUTA_COMPASSOS, PAUTAS_GUARDADAS, AMIGOS_MAX, ANDAR_CONCERTOS, ANDAR_REGENTE, ANDARES_DUETO, CHAVES_INICIAIS, INSTRUMENTO_MAX, INTERVALO_REGENTE, MARE_FASE_S, MERCADOR_VOLTA_MAX_H, MELODIA_NOTAS, PORTA_ESPERA_S, PORTA_REFROES_MAX, REFROES_POR_SUBIDA, RELIQUIA_CONCHA, RELIQUIA_TERCO_MAX_S, RELIQUIAS_NA_MOCHILA, SEMANA_HISTORICO, SEMANA_METAS, SINOS_MELODIA, TEMPO_FASE_S, VERSAO_SAVE, NOITES_POR_CIDADE, TRIO, TOADAS_NA_MESA } from './config';
import { arrumarCanja } from './canja';
import { TOADAS } from './data/toadas';
import { arrumarToada } from './toadas';
import { TEATRO_POR_PERGUNTA } from './data/teatro';
import { limparNome } from './amigos';
import { chavesIniciais, sairDaCamara } from './camaras';
import { valorComFolga } from './folga';
import { criarEstadoInicial, estradaInicial } from './estado';
import { RARIDADES } from './config';
import { MANIA_POR_ID } from './data/manias';
import { PROEZAS } from './data/proezas';
import { AUSENCIAS } from './data/ausencias';
import { CIDADES } from './data/cidades';
import { caminhosDe } from './data/classes';
import { DESAFIOS, IDS_DESAFIOS } from './data/desafios';
import { VOZES } from './data/regente';
import { DUETO_POR_ID, DUETOS } from './data/duetos';
import { IDS_HEROIS } from './data/herois';
import { METAIS } from './data/metal';
import { PORTA_POR_ID, PORTAS, TIPOS_PORTA } from './data/portas';
import { limiteDoOrgao } from './instrumentos';
import { vagasDeDueto } from './duetos';
import { NOS_ECO } from './data/arvore';
import { CONSTRUCAO_POR_ID } from './data/construcoes';
import { DESTINOS, LEMBRANCAS, NOTICIAS } from './data/viagens';
import { FRASE_POR_ID } from './data/frases';
import { hpInimigo } from './monstros';
import { tamanhoDaMusica } from './estrada';
import { abrirPauta } from './pauta';
import { ESTILOS, REFRAO_POR_ID } from './data/refroes';
import { LUGARES, RELIQUIA_POR_ID } from './data/reliquias';
import type { Missao, TipoMissao, Amigo, Casa, CidadeId, DuetoId, Estrada, Expedicao, GameState, HeroiId, Item, NoiteDeAmigo, PortaId, Praca, RefraoId, ReliquiaId, SemanaJogada, VisitaMercador } from './types';

type Obj = Record<string, unknown>;

function ehObjeto(v: unknown): v is Obj {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Teto de segurança para notas sem limite: 2^60 Ecos é inalcançável jogando. */
const NIVEL_NOTA_MAX = 60;
const NIVEL_LIGA_MAX = 1000;
/** Um andar ou uma melhoria sem limite num código colado faria o jogo contar até travar a página. */
export const ANDAR_SAVE_MAX = 20_000;
/** Bem acima do que se junta jogando: Lendários entram mesmo com a mochila cheia, e há save de verdade com mais de 800 peças. */
const PECAS_SAVE_MAX = 5_000;
const LISTA_SAVE_MAX = 2_000;
const TEXTO_SAVE_MAX = 80;
/** Maior código aceito. O save mais longo já medido tem 0,14 MB. */
export const CODIGO_SAVE_MAX = 4_000_000;

const SLOTS = ['arma', 'armadura', 'amuleto'];

function itemValido(v: unknown): v is Item {
  if (!ehObjeto(v)) return false;
  return (
    typeof v.id === 'string' && v.id.length <= TEXTO_SAVE_MAX &&
    typeof v.nome === 'string' && v.nome.length <= TEXTO_SAVE_MAX &&
    SLOTS.includes(v.slot as string) &&
    (RARIDADES as readonly string[]).includes(v.raridade as string) &&
    typeof v.andar === 'number' && Number.isFinite(v.andar) && v.andar >= 1 &&
    typeof v.melhoria === 'number' && Number.isFinite(v.melhoria) && v.melhoria >= 0
  );
}

const itemSeguro = (i: Item): Item => ({ ...i, andar: Math.min(ANDAR_SAVE_MAX, i.andar), melhoria: Math.min(MELHORIA_MAX, Math.floor(i.melhoria)) });

const TIPOS_MISSAO: TipoMissao[] = ['derrotarMonstros', 'derrotarChefes', 'alcancarAndar', 'comprarConstrucao', 'subirNiveis', 'ganharOuro', 'tocar'];

function missaoValida(v: unknown): v is Missao {
  if (!ehObjeto(v) || !ehObjeto(v.recompensa)) return false;
  const { recompensa } = v;
  return (
    typeof v.id === 'string' &&
    TIPOS_MISSAO.includes(v.tipo as TipoMissao) &&
    Number.isFinite(v.alvo) && Number.isFinite(v.inicio) &&
    (recompensa.tipo === 'ouro' || recompensa.tipo === 'fragmentos') &&
    Number.isFinite(recompensa.valor) && (recompensa.valor as number) >= 0 &&
    (v.tipo !== 'comprarConstrucao' || (typeof v.construcao === 'string' && Object.hasOwn(CONSTRUCAO_POR_ID, v.construcao)))
  );
}

/** Uma viagem por destino e por herói, com tempo possível. */
function expedicoesValidas(fonte: unknown[]): Expedicao[] {
  const r: Expedicao[] = [];
  for (const e of fonte) {
    if (!ehObjeto(e)) continue;
    const def = DESTINOS.find((d) => d.id === e.destino);
    const heroi = IDS_HEROIS.find((id) => id === e.heroi);
    if (!def || !heroi || r.some((x) => x.destino === def.id || x.heroi === heroi)) continue;
    const total = def.horas * 3600;
    r.push({ destino: def.id, heroi, resta: typeof e.resta === 'number' && e.resta >= 0 && e.resta <= total ? e.resta : total });
  }
  return r;
}

/** No máximo três, sem herói repetido (as vagas de verdade são conferidas no fim da leitura). */
function duetosValidos(fonte: unknown[]): DuetoId[] {
  const r: DuetoId[] = [];
  for (const d of DUETOS) {
    const ocupado = r.some((x) => DUETO_POR_ID[x].par.some((h) => d.par.includes(h)));
    if (fonte.includes(d.id) && !ocupado && r.length < ANDARES_DUETO.length + 1) r.push(d.id);
  }
  return r;
}

/** Sem repetir e sem refrão que não existe, na ordem em que estavam. */
function refroesValidos(fonte: unknown[]): RefraoId[] {
  return [...new Set(fonte)].filter((id): id is RefraoId => typeof id === 'string' && Object.hasOwn(REFRAO_POR_ID, id));
}

/** Sem repetir e sem relíquia que não existe, na ordem em que apareceram. */
function reliquiasValidas(fonte: unknown[]): ReliquiaId[] {
  return [...new Set(fonte)].filter((id): id is ReliquiaId => typeof id === 'string' && Object.hasOwn(RELIQUIA_POR_ID, id));
}

const portaValida = (v: unknown): v is PortaId => typeof v === 'string' && Object.hasOwn(PORTA_POR_ID, v);

const inteiro = (v: unknown, max = Infinity): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);

function jogadaValida(v: unknown): SemanaJogada {
  const o = ehObjeto(v) ? v : {};
  return { semana: inteiro(o.semana), melhor: inteiro(o.melhor), metas: inteiro(o.metas, SEMANA_METAS.length), tentativas: inteiro(o.tentativas) };
}

function pracaValida(fonte: unknown): Praca {
  const o = ehObjeto(fonte) ? fonte : {};
  const amigos: Amigo[] = [];
  for (const a of Array.isArray(o.amigos) ? o.amigos : []) {
    if (!ehObjeto(a) || typeof a.id !== 'string' || typeof a.nome !== 'string' || !Array.isArray(a.herois) || amigos.length >= AMIGOS_MAX) continue;
    const nome = limparNome(a.nome);
    const { herois, classes } = a as { herois: unknown[]; classes?: unknown };
    const deles = IDS_HEROIS.filter((id) => herois.includes(id));
    if (!nome || deles.length === 0 || amigos.some((x) => x.id === a.id)) continue;
    const classeDe = (id: HeroiId) => caminhosDe(id).find((c) => Array.isArray(classes) && classes.includes(c.id))?.id ?? '';
    amigos.push({ id: a.id, nome, andar: Math.max(1, inteiro(a.andar)), herois: deles, classes: deles.map(classeDe), semana: inteiro(a.semana), melhor: inteiro(a.melhor), passou: a.passou === true, musica: pautaValida(a.musica) ?? [], noite: noiteDeAmigoValida(a.noite), superou: a.superou === true });
  }
  return {
    id: typeof o.id === 'string' && /^[0-9a-f]{6}$/.test(o.id) ? o.id : '',
    nome: typeof o.nome === 'string' ? limparNome(o.nome) : '',
    amigos,
    junto: amigos.some((a) => a.id === o.junto) ? (o.junto as string) : '',
    semana: jogadaValida(o.semana),
    historico: (Array.isArray(o.historico) ? o.historico : []).map(jogadaValida).filter((j) => j.tentativas > 0).slice(0, SEMANA_HISTORICO),
  };
}

function noiteDeAmigoValida(v: unknown): NoiteDeAmigo | null {
  if (!ehObjeto(v)) return null;
  const cidade = CIDADES.find((c) => c.id === v.cidade)?.id;
  const trio = IDS_HEROIS.filter((h) => Array.isArray(v.trio) && v.trio.includes(h));
  const musica = cidade ? pautaValida(v.musica, tamanhoDaMusica(cidade)) : null;
  return cidade && musica && trio.length === TRIO ? { cidade, trio, musica } : null;
}

/** Compassos com frases que existem, ou nada. */
function pautaValida(v: unknown, tamanho = PAUTA_COMPASSOS): Casa[] | null {
  return Array.isArray(v) && v.length === tamanho && v.every((c) => c === '' || (typeof c === 'string' && Object.hasOwn(FRASE_POR_ID, c))) ? (v as Casa[]) : null;
}

/** Conta que dobra um preço: inteira e com teto. */
const dobras = (v: unknown): number => (typeof v === 'number' && v > 0 ? Math.min(DOBRAS_MAX, Math.floor(v)) : 0);

/** Uma visita da mercadora só vale com a peça inteira. */
function visitaValida(v: unknown): VisitaMercador | null {
  if (!ehObjeto(v) || !itemValido(v.peca)) return null;
  return { peca: { ...itemSeguro(v.peca), novo: true }, pecaVendida: v.pecaVendida === true, trocaFeita: v.trocaFeita === true, chaveVendida: v.chaveVendida === true, reserva: itemValido(v.reserva) ? { ...itemSeguro(v.reserva), novo: true } : null, reservaVendida: v.reservaVendida === true, reliquiaVendida: v.reliquiaVendida === true, vista: v.vista === true, trocas: dobras(v.trocas) };
}

/** Noites, músicas e trios de cada cidade. Quem estava na estrada volta para a torre. */
function estradaValida(v: unknown): Estrada {
  const r = estradaInicial();
  if (!ehObjeto(v)) return r;
  const de = (campo: string, id: CidadeId) => (ehObjeto(v[campo]) ? (v[campo] as Obj)[id] : undefined);
  for (const { id } of CIDADES) {
    const n = de('noites', id);
    const trio = de('trios', id);
    if (typeof n === 'number' && Number.isInteger(n) && n > 0) r.noites[id] = Math.min(NOITES_POR_CIDADE, n);
    r.musicas[id] = pautaValida(de('musicas', id), tamanhoDaMusica(id)) ?? [];
    if (Array.isArray(trio)) r.trios[id] = IDS_HEROIS.filter((h) => trio.includes(h)).slice(0, TRIO);
  }
  r.mostra = CIDADES.find((c) => c.id === v.mostra && r.noites[c.id] > 0)?.id ?? '';
  r.resposta = v.resposta === true;
  r.naPraca = r.resposta && v.naPraca === 'delas' ? 'delas' : 'nossa';
  return r;
}

/**
 * Copia de `fonte` apenas os campos que existem no `padrao` com o mesmo tipo.
 * Números inválidos (NaN, Infinity, negativos) ficam com o valor padrão.
 */
function mesclar(padrao: unknown, fonte: unknown, chave: string): unknown {
  if (chave === 'tentativa') return null; // uma tentativa nunca vai para o save
  if (padrao === null) {
    // campos que podem ser nulos: equipamento e chefeTempoRestante
    if (fonte === null || fonte === undefined) return null;
    if (chave === 'chefeTempoRestante') {
      return typeof fonte === 'number' && Number.isFinite(fonte) && fonte >= 0 ? fonte : null;
    }
    if (chave === 'visita') return visitaValida(fonte);
    return itemValido(fonte) ? { ...itemSeguro(fonte), novo: Boolean(fonte.novo) } : null;
  }
  if (typeof padrao === 'number') {
    return typeof fonte === 'number' && Number.isFinite(fonte) && fonte >= 0 ? fonte : padrao;
  }
  if (typeof padrao === 'boolean') return typeof fonte === 'boolean' ? fonte : padrao;
  if (typeof padrao === 'string') return typeof fonte === 'string' ? fonte : padrao;
  if (Array.isArray(padrao)) {
    if (!Array.isArray(fonte)) return padrao;
    if (chave === 'inventario') return fonte.filter(itemValido).slice(0, PECAS_SAVE_MAX).map((i) => ({ ...itemSeguro(i), novo: Boolean(i.novo) }));
    if (chave === 'lembrancas') return [...LEMBRANCAS, ...NOTICIAS].map((l) => l.id).filter((id) => fonte.includes(id));
    if (chave === 'historias') return AUSENCIAS.map((a) => a.id).filter((id) => fonte.includes(id));
    if (chave === 'conquistas' || chave === 'memorias' || chave === 'cenas' || chave === 'falasDoSino') return [...new Set(fonte.filter((x) => typeof x === 'string' && x.length <= TEXTO_SAVE_MAX))].slice(0, LISTA_SAVE_MAX);
    if (chave === 'duetos') return duetosValidos(fonte);
    if (chave === 'meus') return refroesValidos(fonte).slice(0, REFROES_POR_SUBIDA + 1 + PORTA_REFROES_MAX);
    if (chave === 'oferta' && !fonte.some(portaValida)) return refroesValidos(fonte).slice(0, 3);
    if (chave === 'conhecidos') return refroesValidos(fonte);
    if (chave === 'achadas' || chave === 'novas' || chave === 'usando') return reliquiasValidas(fonte);
    if (chave === 'chefes') return [...new Set(fonte)].filter((n) => typeof n === 'number' && Number.isInteger(n) && n > 0 && n <= ANDAR_SAVE_MAX).slice(0, LISTA_SAVE_MAX);
    if (chave === 'pautas') return (padrao as Casa[][]).map((p, i) => pautaValida(fonte[i]) ?? p);
    if (chave === 'tocando' || chave === 'daCidade') return pautaValida(fonte) ?? [];
    if (chave === 'concertos') return [...new Set(fonte)].filter((n) => typeof n === 'number' && Number.isInteger(n) && n > 0 && n <= ANDAR_SAVE_MAX).slice(0, LISTA_SAVE_MAX);
    if (chave === 'proezasFeitas') return PROEZAS.map((p) => p.andar).filter((a) => fonte.includes(a));
    if (chave === 'mesa') return TOADAS.map((t) => t.id).filter((id) => fonte.includes(id)).slice(0, TOADAS_NA_MESA);
    if (chave === 'despertos') return ESTILOS.map((x) => x.id).filter((id) => fonte.includes(id));
    if (chave === 'caminho') return fonte.slice(0, LISTA_SAVE_MAX).map((t) => (ehObjeto(t) && portaValida(t.porta) ? { porta: t.porta, premio: t.premio === true } : { porta: '', premio: false }));
    if (chave === 'oferta' && fonte.some(portaValida)) return fonte.length === 2 && fonte.every(portaValida) && fonte[0] !== fonte[1] ? fonte : [];
    if (chave === 'conhecidas') return PORTAS.map((p) => p.id).filter((id) => fonte.includes(id));
    if (chave === 'reflexos') return IDS_HEROIS.filter((id) => fonte.includes(id));
    if (chave === 'expedicoes') return expedicoesValidas(fonte);
    if (chave === 'herois') return IDS_HEROIS.filter((id) => fonte.includes(id)); // grupo do eco anterior
    if (chave === 'canto') return fonte.every((n) => Number.isInteger(n) && n >= 0 && n < SINOS_MELODIA) ? fonte : [];
    if (chave === 'melodia') return fonte.length === MELODIA_NOTAS && fonte.every((n) => Number.isInteger(n) && n >= 0 && n < SINOS_MELODIA) ? fonte : [];
    if (chave === 'missoes') {
      return fonte.filter(missaoValida).slice(0, NUM_MISSOES);
    }
    return fonte;
  }
  if (chave === 'estrada') return estradaValida(fonte);
  if (chave === 'praca') return pracaValida(fonte);
  if (chave === 'azar') return ehObjeto(fonte) ? Object.fromEntries(LUGARES.map((l) => [l.id, fonte[l.id]]).filter(([, n]) => typeof n === 'number' && Number.isFinite(n) && n > 0)) : {};
  if (ehObjeto(padrao)) {
    const fonteObj = ehObjeto(fonte) ? fonte : {};
    const r: Obj = {};
    for (const k of Object.keys(padrao)) r[k] = mesclar(padrao[k], fonteObj[k], k);
    return r;
  }
  return padrao;
}

/** Onde ficava o primeiro concerto até a v35. */
const CONCERTOS_ANTES = 650;

/** Migrações entre versões de save. Cada função leva da versão N para N+1. */
const MIGRACOES: Record<number, (s: Obj) => Obj> = {
  // v2 (jogo 2.0): som e nível de efeitos. Os campos novos ganham o valor padrão em `mesclar`.
  1: (s) => s,
  // v3: compasso, habilidades e golpes de chefe (só campos novos). A curva de vida mudou: ver `ajustarVida`.
  2: (s) => s,
  // v4: regras das regiões, memórias e cenas da Regente (só campos novos)
  3: (s) => s,
  // v5: eco da subida anterior e expedições (só campos novos)
  4: (s) => s,
  // v6: desmontar automático, data do último backup e convite para instalar (só campos novos)
  5: (s) => s,
  // v7: Partitura do Sino (as seis notas antigas mantêm id, nível e custo; as novas começam em 0)
  6: (s) => s,
  // v8: duetos (só campos novos)
  7: (s) => s,
  // v9: vozes, final e desafios. Quem já venceu a Regente recebe as vozes que ela teria devolvido, menos a última: o final é para ser visto.
  8: (s) => {
    if (!Array.isArray(s.cenas) || !s.cenas.includes('verdade')) return s;
    const recorde = ehObjeto(s.estatisticas) ? Number(s.estatisticas.andarMaxHistorico) || 0 : 0;
    const vitorias = 1 + Math.max(0, Math.floor((recorde - ANDAR_REGENTE - 1) / INTERVALO_REGENTE));
    return { ...s, vozes: Math.min(VOZES.length - 1, vitorias) };
  },
  // v10: histórias da volta (só campos novos)
  9: (s) => s,
  // v11: câmaras de equipamento. Os chefes que a pessoa já venceu valem chaves, até o teto.
  10: (s) => {
    const recorde = ehObjeto(s.estatisticas) ? Number(s.estatisticas.andarMaxHistorico) || 1 : 1;
    return { ...s, camaras: { chaves: chavesIniciais(recorde, CHAVES_INICIAIS) } };
  },
  // v12: mercadora (só campos novos; quem já passou do andar dela recebe a primeira visita logo)
  11: (s) => s,
  // v13: classes dos heróis e a peça reservada da mercadora (só campos novos)
  12: (s) => s,
  // v14: refrões. Quem está no meio de uma subida recebe as cartas dos andares que já venceu nela.
  13: (s) => {
    const e = ehObjeto(s.estatisticas) ? s.estatisticas : {};
    return { ...s, refroes: { recorde: Number(e.andarMaxHistorico) || 1, estreia: !Number(e.prestigios) } };
  },
  // v15: Relojoaria, Mar e Avesso, e o Bronze do Sino refundido. O recorde de sempre vale para a primeira fundição.
  14: (s) => {
    const e = ehObjeto(s.estatisticas) ? s.estatisticas : {};
    return { ...s, metal: { recorde: Number(e.andarMaxHistorico) || 1 } };
  },
  // v16: relíquias (só campos novos)
  15: (s) => s,
  // v17: praça, com a torre da semana e os ecos de amigos (só campos novos)
  16: (s) => s,
  // v18: volta ao chefe sozinho (só campos novos)
  17: (s) => s,
  // v19: encruzilhadas e instrumentos (só campos novos). Quem já está acima do andar 300 encontra a primeira porta na próxima.
  18: (s) => s,
  // v20: reflexos e o minuto de silêncio (só campos novos). Os reflexos esperam nos andares deles, mesmo para quem já passou.
  19: (s) => s,
  // v21: a abertura e as falas do Sino. Quem já joga encontra a abertura no Diário, sem ela aparecer sozinha.
  20: (s) => ({ ...s, cenas: [...(Array.isArray(s.cenas) ? s.cenas : []), 'abertura'] }),
  // v22: a pauta, os concertos e a entrada direta (só campos novos). Quem já tem os seis instrumentos a encontra aberta: ver `abrirPauta`.
  21: (s) => s,
  // v23: mais 12 frases, a música da cidade e a pauta dos amigos (só campos novos)
  22: (s) => s,
  // v24: a estrada e as cidades (só campos novos)
  23: (s) => s,
  // v25: a resposta de Outra Margem, a cidade que vai no código e a noite dos amigos (só campos novos)
  24: (s) => s,
  // v26: tempo de luta depois do recorde, para o aviso da boa hora do Sino (só campo novo)
  25: (s) => s,
  // v27: as perguntas dos chefes do teatro (só campos novos)
  26: (s) => s,
  // v28: a região depois do 1300 (só campos novos)
  27: (s) => s,
  // v29: manias e proezas (só campos novos)
  28: (s) => s,
  // v30: equipar e gastar ouro sozinho, desligados (só campos novos)
  29: (s) => s,
  // v31: acertos no anel da subida (só campo novo), e peças que passam do +30, que a versão anterior cortaria
  30: (s) => s,
  // v32: toadas e canjas (só campos novos)
  31: (s) => s,
  // v33: encomenda, chamadas e trocas da mercadora (só campos novos)
  32: (s) => s,
  // v34: timbres, relíquias despertas e acordes (só campos novos). O timbre de cada peça sai do número dela.
  33: (s) => s,
  // v35 (jogo 9.0): a Vila tem poucos níveis e caros; timbres, relíquias despertas, acordes e o domínio das toadas saíram e viram fragmentos.
  34: (s) => {
    const numero = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(ANDAR_SAVE_MAX, Math.floor(v)) : 0);
    const soma = (v: unknown): number => (ehObjeto(v) ? Object.values(v).reduce<number>((t, n) => t + numero(n), 0) : 0);
    const vila = ehObjeto(s.construcoes) ? Object.fromEntries(Object.entries(s.construcoes).map(([id, n]) => [id, nivelDaVilaNova(numero(n))])) : s.construcoes;
    const reliquias = ehObjeto(s.reliquias) ? s.reliquias : {};
    const despertas = Array.isArray(reliquias.despertas) ? Math.min(TROCA_DESPERTAS_MAX, new Set(reliquias.despertas).size) : 0;
    const gravados = ehObjeto(s.herois) ? Object.values(s.herois).reduce<number>((t, h) => t + (ehObjeto(h) && ehObjeto(h.gravados) ? Object.values(h.gravados).filter(Boolean).length : 0), 0) : 0;
    const troca = soma(s.timbres) * TROCA_TIMBRE + gravados * TROCA_GRAVADO + TROCA_DESPERTA * ((despertas * (despertas + 1)) / 2) + soma(ehObjeto(s.toada) ? s.toada.dominio : null) * TROCA_DOMINIO;
    // a missão de construir pedia dezenas de unidades: outra entra no lugar dela
    const missoes = Array.isArray(s.missoes) ? s.missoes.filter((m) => !(ehObjeto(m) && m.tipo === 'comprarConstrucao')) : s.missoes;
    return { ...s, missoes, construcoes: vila, fragmentos: (typeof s.fragmentos === 'number' ? s.fragmentos : 0) + troca };
  },
  // v36 (jogo 9.2): instrumentos, concertos e estrada ficam mais perto do começo. Os concertos já ouvidos descem com as plateias.
  35: (s) => {
    const musica = ehObjeto(s.musica) ? s.musica : {};
    const concertos = Array.isArray(musica.concertos) ? musica.concertos.filter((a): a is number => typeof a === 'number' && a >= CONCERTOS_ANTES).map((a) => a - CONCERTOS_ANTES + ANDAR_CONCERTOS) : [];
    return { ...s, musica: { ...musica, concertos } };
  },
  // v37 (jogo 9.3): acima de 1e250 o ouro e os preços crescem mais devagar. O que já estava guardado encolhe do mesmo jeito.
  36: (s) => {
    const encolher = (v: unknown): unknown => (typeof v === 'number' && v > 0 ? valorComFolga(v) : v);
    const { ouro, estatisticas, reliquias } = s;
    return {
      ...s,
      ouro: encolher(ouro),
      estatisticas: ehObjeto(estatisticas) ? { ...estatisticas, ouroTotal: encolher(estatisticas.ouroTotal), ouroNaRun: encolher(estatisticas.ouroNaRun) } : estatisticas,
      reliquias: ehObjeto(reliquias) ? { ...reliquias, porquinho: encolher(reliquias.porquinho) } : reliquias,
    };
  },
};

/** Quantos fragmentos vale cada coisa que saiu na 9.0. */
const TROCA_TIMBRE = 50; // por cópia
const TROCA_GRAVADO = 2_000;
const TROCA_DESPERTA = 2_000; // o preço do despertar crescia assim, a cada um
const TROCA_DESPERTAS_MAX = 24;
const TROCA_DOMINIO = 1_000; // por nível

/** O nível que custa hoje o mesmo que as unidades de antes custavam (×1,15 cada). */
const nivelDaVilaNova = (unidades: number): number => {
  if (unidades <= 0) return 0;
  const potencia = (unidades * Math.log10(1.15)) / EXPOENTE_CUSTO_VILA; // = nível × (nível + 1)
  return Math.min(NIVEL_VILA_MAX, Math.max(1, Math.round((Math.sqrt(1 + 4 * potencia) - 1) / 2)));
};

export function migrar(dados: Obj): Obj {
  let s = dados;
  let v = typeof s.versaoSave === 'number' ? s.versaoSave : 0;
  while (v < VERSAO_SAVE) {
    const fn = MIGRACOES[v];
    if (fn) s = fn(s);
    v++;
  }
  return { ...s, versaoSave: VERSAO_SAVE };
}

/** Na v3 os monstros acima do andar 30 têm menos vida: mantém a mesma proporção na luta em andamento. */
function ajustarVida(s: GameState): void {
  const fracao = s.combate.hpMax > 0 ? Math.min(1, s.combate.hp / s.combate.hpMax) : 1;
  s.combate.hpMax = hpInimigo(s.andarAtual);
  s.combate.hp = s.combate.hpMax * fracao;
}

/** Uma luta de câmara em andamento não vai para o save: a torre volta como estava e a chave continua. */
export function serializar(estado: GameState): string {
  return JSON.stringify(sairDaCamara(estado));
}

/** Cada peça tem um número só dela: duas com o mesmo se desmontariam juntas. Peças novas começam depois do maior. */
function separarPecas(s: GameState): void {
  const { visita } = s.mercador;
  const pecas = [...IDS_HEROIS.flatMap((id) => Object.values(s.herois[id].equip)), ...s.inventario].filter((i): i is Item => i !== null);
  // a peça vendida pela mercadora continua na banca com o mesmo número da que foi para a mochila
  const numeros = [...pecas, visita?.peca, visita?.reserva].map((i) => Number(/^i(\d{1,12})$/.exec(i?.id ?? '')?.[1] ?? 0));
  s.proximoId = numeros.reduce((maior, n) => Math.max(maior, n + 1), Math.min(1e12, Math.floor(s.proximoId)));
  const vistos = new Set<string>();
  for (const i of pecas) {
    if (vistos.has(i.id)) i.id = `i${s.proximoId++}`;
    vistos.add(i.id);
  }
}

export type ResultadoCarga =
  | { ok: true; estado: GameState }
  | { ok: false; motivo: 'vazio' | 'corrompido' | 'versaoNova' };

/** Lê um save em texto. Nunca lança exceção. */
export function desserializar(texto: string | null, agora: number = Date.now()): ResultadoCarga {
  if (!texto) return { ok: false, motivo: 'vazio' };
  try {
    const dados: unknown = JSON.parse(texto);
    if (!ehObjeto(dados)) return { ok: false, motivo: 'corrompido' };
    // save de uma versão mais nova do jogo: não mexer, para não perder dados
    if (typeof dados.versaoSave === 'number' && dados.versaoSave > VERSAO_SAVE) return { ok: false, motivo: 'versaoNova' };
    const migrado = migrar(dados);
    const estado = mesclar(criarEstadoInicial(agora), migrado, '') as GameState;
    estado.andarAtual = Math.min(ANDAR_SAVE_MAX, estado.andarAtual);
    estado.andarMax = Math.min(ANDAR_SAVE_MAX, estado.andarMax);
    estado.estatisticas.andarMaxHistorico = Math.min(ANDAR_SAVE_MAX, estado.estatisticas.andarMaxHistorico);
    if (estado.andarAtual < 1) estado.andarAtual = 1;
    if (estado.andarMax < estado.andarAtual) estado.andarMax = estado.andarAtual;
    if (!(estado.combate.hpMax > 0)) estado.combate.hpMax = 1;
    if (typeof dados.versaoSave !== 'number' || dados.versaoSave < 3) ajustarVida(estado);
    if (estado.combate.hp > estado.combate.hpMax) estado.combate.hp = estado.combate.hpMax;
    if (!(IDS_HEROIS as string[]).includes(estado.combate.copiando)) estado.combate.copiando = '';
    if (!Object.hasOwn(MANIA_POR_ID, estado.combate.mania)) estado.combate.mania = '';
    // as contas de vistas escolhem a próxima mania por posição na lista
    for (const id of Object.keys(estado.manias) as (keyof typeof estado.manias)[]) estado.manias[id] = Math.min(1e9, Math.floor(estado.manias[id]));
    if (estado.combate.mania === '') estado.combate.maniaResta = 0;
    estado.combate.maniaEm = Math.min(MANIA_A_CADA, Math.floor(estado.combate.maniaEm));
    const t = estado.combate.teatro;
    // pergunta que não existe ou sem o herói chamado: a luta pergunta de novo
    if (!Object.hasOwn(TEATRO_POR_PERGUNTA, t.pergunta) || (t.pergunta === 'deixa' && !(IDS_HEROIS as string[]).includes(t.heroi)) || (t.pergunta === 'canto' && t.canto.length === 0)) t.pergunta = t.heroi = '';
    if (estado.combate.melodiaFeitas >= MELODIA_NOTAS) estado.combate.melodiaFeitas = 0;
    if (estado.configuracoes.notacao !== 'cientifica') estado.configuracoes.notacao = 'sufixos';
    const conf = estado.configuracoes;
    if (conf.efeitos !== 'completo' && conf.efeitos !== 'leve') conf.efeitos = 'auto';
    if (conf.desmontarAuto !== 'comum' && conf.desmontarAuto !== 'incomum') conf.desmontarAuto = 'nao';
    conf.volumeMusica = Math.min(1, conf.volumeMusica);
    conf.volumeEfeitos = Math.min(1, conf.volumeEfeitos);
    for (const n of NOS_ECO) estado.arvoreEcos[n.id] = Math.min(n.max ?? NIVEL_NOTA_MAX, Math.floor(estado.arvoreEcos[n.id]));
    estado.vozes = Math.min(VOZES.length, Math.floor(estado.vozes));
    if (!(IDS_DESAFIOS as string[]).includes(estado.desafio)) estado.desafio = '';
    for (const d of DESAFIOS) estado.desafiosFeitos[d.id] = Math.min(d.metas.length, Math.floor(estado.desafiosFeitos[d.id]));
    const cam = estado.camaras;
    cam.luta = null;
    cam.chaves = Math.floor(cam.chaves);
    cam.semLendario = Math.floor(cam.semLendario);
    for (const p of ['arma', 'armadura', 'amuleto'] as const) cam.niveis[p] = Math.floor(cam.niveis[p]);
    for (const id of IDS_HEROIS) if (!caminhosDe(id).some((c) => c.id === estado.classes.caminho[id])) estado.classes.caminho[id] = '';
    const ref = estado.refroes;
    if (!ESTILOS.some((x) => x.id === ref.sozinho)) ref.sozinho = '';
    ref.oferta = ref.oferta.filter((id) => !ref.meus.includes(id));
    arrumarToada(estado);
    arrumarCanja(estado);
    const { portas, instrumentos } = estado;
    if (!TIPOS_PORTA.some((t) => t.id === portas.sozinho)) portas.sozinho = '';
    if (!portaValida(portas.ultima)) portas.ultima = '';
    portas.refroes = Math.min(PORTA_REFROES_MAX, Math.floor(portas.refroes));
    portas.espera = Math.min(PORTA_ESPERA_S, portas.espera);
    for (const id of IDS_HEROIS) instrumentos.niveis[id] = Math.min(INSTRUMENTO_MAX, Math.floor(instrumentos.niveis[id]));
    instrumentos.orgao = Math.min(limiteDoOrgao(estado), instrumentos.orgao);
    const { musica } = estado;
    for (const id of Object.keys(musica.frases) as (keyof typeof musica.frases)[]) musica.frases[id] = Math.min(FRASE_NIVEL_MAX, Math.floor(musica.frases[id]));
    const sabida = (c: Casa) => (c !== '' && musica.frases[c] <= 0 ? '' : c);
    musica.pautas = musica.pautas.map((p) => p.map(sabida));
    musica.tocando = musica.tocando.map(sabida);
    musica.ativa = Math.min(PAUTAS_GUARDADAS - 1, Math.floor(musica.ativa));
    musica.voltas = Math.min(JANELA_VOLTAS_MAX, Math.floor(musica.voltas));
    if (musica.posicao >= PAUTA_COMPASSOS) musica.posicao = 0;
    abrirPauta(estado);
    const { metal } = estado;
    for (const m of METAIS) metal.compras[m.id] = Math.min(m.max ?? NIVEL_LIGA_MAX, Math.floor(metal.compras[m.id]));
    metal.recorde = Math.max(estado.andarMax, metal.recorde);
    const rel = estado.reliquias;
    rel.novas = rel.novas.filter((id) => rel.achadas.includes(id));
    rel.usando = rel.usando.filter((id) => rel.achadas.includes(id)).slice(0, RELIQUIAS_NA_MOCHILA);
    rel.ferida = Math.min(RELIQUIA_CONCHA, rel.ferida);
    rel.coro = Math.min(RELIQUIA_TERCO_MAX_S, rel.coro);
    estado.duetos = estado.duetos.slice(0, vagasDeDueto(estado));
    if (estado.combate.tempo >= 2 * TEMPO_FASE_S) estado.combate.tempo = 0;
    if (estado.combate.mare >= 2 * MARE_FASE_S) estado.combate.mare = 0;
    estado.mercador.volta = Math.min(MERCADOR_VOLTA_MAX_H * 3600, estado.mercador.volta);
    estado.mercador.visitas = Math.floor(estado.mercador.visitas);
    estado.mercador.chamadas = dobras(estado.mercador.chamadas);
    if (!['arma', 'armadura', 'amuleto'].includes(estado.mercador.encomenda)) estado.mercador.encomenda = '';
    estado.combate.oferenda = Math.floor(estado.combate.oferenda);
    separarPecas(estado);
    estado.andarAtual = Math.floor(estado.andarAtual);
    estado.andarMax = Math.floor(estado.andarMax);
    return { ok: true, estado };
  } catch {
    return { ok: false, motivo: 'corrompido' };
  }
}

/** Versão gravada em um save em texto, ou null se não der para ler. */
export function versaoDoTexto(texto: string | null): number | null {
  if (!texto) return null;
  try {
    const d: unknown = JSON.parse(texto);
    return ehObjeto(d) ? (typeof d.versaoSave === 'number' ? d.versaoSave : 0) : null;
  } catch {
    return null;
  }
}

/** Exporta o save em Base64 (com suporte a acentos). */
export const exportarBase64 = (estado: GameState): string => codificar(serializar(estado));

export function codificar(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

export function importarBase64(codigo: string, agora: number = Date.now()): ResultadoCarga {
  if (codigo.length > CODIGO_SAVE_MAX) return { ok: false, motivo: 'corrompido' };
  try {
    const bin = atob(codigo.trim());
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return desserializar(new TextDecoder().decode(bytes), agora);
  } catch {
    return { ok: false, motivo: 'corrompido' };
  }
}
