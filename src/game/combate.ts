import {
  ANDAR_MANHA,
  ACORDE_CURA_S,
  ANDAR_CAMARAS,
  AVISO_GOLPE_S,
  BONUS_SEQUENCIA,
  CAPITA_POR_ACERTO_S,
  CHEFE_DE_VERDADE_S,
  CONCERTO_VIDA,
  CURA_FRACAO,
  ENGOLIR_S,
  ESCUDO_S,
  FEITICO_S,
  FURTO_OURO,
  HARMONICA_ATORDOA_S,
  HARMONICA_VIDA,
  HARMONICA_VIDA_NIVEL,
  HARPA_ADIANTA_NIVEL_S,
  HARPA_ADIANTA_S,
  INTERVALO_GOLPE_S,
  MARCHA_RELOGIO,
  MAX_ABATES_POR_PASSO,
  MEMORIA_BONUS_ACERTO,
  MULT_CHEFES_BRAVOS,
  MULT_OFERENDA,
  NOTA_CHEIA_A_CADA,
  PORTA_COFRE_VIDA,
  PORTA_ESCURA_ACERTO,
  PORTA_ESPELHO_S,
  PORTA_RIVAIS_PRESSA,
  PRIMEIRO_GOLPE_S,
  REFLEXO_PRIMEIRO_GOLPE_S,
  REFLEXO_FORCA,
  REFRAO_CONTRATEMPO_S,
  REFRAO_DOBRO_BATIDAS,
  REFRAO_ENSAIO_MANUAL,
  REFRAO_FOLEGO_ESPERA_S,
  REFRAO_FOLEGO_S,
  REFRAO_PRECO_VIDA,
  REFRAO_REGENCIA_A_CADA,
  REFRAO_REGENCIA_S,
  REFRAO_RELOGIO,
  REFRAO_ULTIMA,
  REFRAO_ULTIMA_CHEFE,
  REFRAO_UNISSONO_A_CADA_S,
  REFRAO_UNISSONO_S,
  RELIQUIA_AMPULHETA_S,
  RELIQUIA_APITO_GOLPE,
  RELIQUIA_BAQUETA_TOQUES,
  RELIQUIA_BRASA_MAX,
  RELIQUIA_BRASA_POR_S,
  ACORDE_CONTRADANCA_ACERTO,
  ACORDE_FESTA_HABILIDADES,
  ACORDE_QUERMESSE_OURO,
  DESPERTA_AMPULHETA_S,
  DESPERTA_BAQUETA_TOQUES,
  DESPERTA_CADERNETA_S,
  DESPERTA_CONCHA,
  DESPERTA_GUDE_CHEFE,
  DESPERTA_MUSICA_A_CADA_S,
  DESPERTA_PORQUINHO_FRAGMENTOS,
  DESPERTA_TALABARTE_MULT,
  DIVISOR_ANDAR_ITEM,
  TIMBRE_ABAFADOR_MAX,
  RELIQUIA_CADERNETA_S,
  RELIQUIA_CONCHA,
  RELIQUIA_GUDE_CHEFE,
  RELIQUIA_GUDE_INIMIGOS,
  RELIQUIA_MUSICA_A_CADA_S,
  RELIQUIA_PORQUINHO_MULT,
  RELIQUIA_PORQUINHO_PARTE,
  RELIQUIA_TALABARTE_MULT,
  RELIQUIA_VELA_S,
  RONDA_ESPERA_S,
  SEGUNDOS_NOTA_CHEIA,
  SEMANA_COURO,
  SILENCIO_S,
  SOLISTA_ACERTO,
  SOLISTA_POR_ACERTO_S,
  TEMPO_APOS_CHEFE_S,
  TEMPO_ARRASTA_RELOGIO,
  TEMPO_ENTRE_MONSTROS_S,
  TEMPO_SEQUENCIA_S,
  VOLTA_CHEFE_S,
  VOLTA_FOLGA,
  VOLTA_PISO,
  BAIAO_A_CADA,
  CIRANDA_ESPERA_S,
  CIRANDA_TOQUE,
  VALSA_A_CADA,
  VALSA_GOLPE_S,
} from './config';
import { naToada, vezDoDourado } from './toadas';
import { conferirAmigos } from './amigos';
import { temClasse } from './classes';
import { temCondicao } from './condicoes';
import { HABILIDADES } from './data/habilidades';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado, recargasIniciais } from './estado';
import { adiantarHabilidades, aplicarHabilidade, cercado, cortarGolpe, dpsEfetivo, fazerBarulho, ferir, golpeDoGrupo, escolherAutomatica, habilidadeAprendida, interromperGolpe, multAlvo, podeUsarHabilidade, rufarDaSentinela, semHabilidades } from './habilidades';
import { calcularDPS, chanceCritico, danoToque, lutando, multCritico, tempoChefe } from './herois';
import { aoDerrotarInimigo } from './drops';
import { ehAndarChefe, haChefe, hpInimigo, ouroInimigo } from './monstros';
import { forcaAutomatica, multAcerto, sequenciaMax } from './partitura';
import { proximaCena, regiaoCompleta, vozDevolvida } from './memorias';
import { conferirDesafio } from './desafios';
import { chanceDourado, despertou, monstrosPorAndar, multOuroRefroes, temRefrao } from './refroes';
import { ganharOuro } from './ouro';
import { reliquiaDoChefe, temReliquia, andarDoSapato, contarFeito, desperta, temAcorde } from './reliquias';
import { forcaDoEco } from './ecoAnterior';
import { acordar, aliviarCalor, ateMudarRegra, feiticoAtual, golpeAtual, novaMelodia, passarRegra, pedeSilencio, prepararRegra, tempoArrasta, temRegra, tocarNota } from './regras';
import { cobrirGrupo, perderCamara, pisoDaVida, responderAoGolpe, segurarVida, vencerCamara } from './camaras';
import { ganharInstrumento, instrumento, limiteDoOrgao } from './instrumentos';
import { entrarNaPorta, multOuroPorta, naEncruzilhada, naPorta, portaAtual, portaPreferida, prepararEncruzilhada } from './portas';
import { abrirPauta, andarMusica, ateOCompasso, comecarMusica, concertoAtual, ganharConcerto, ganharSegundaFrase, musicaAgora, musicaToca, plateiaDoAndar } from './pauta';
import { encontraReflexo, ganharReflexo, minutoGuardado } from './reflexos';
import { janelasAbertas } from './manha';
import { ouroDaMania, ouvirToque, passarMania, responderMania, sortearMania } from './manias';
import { anotarProeza, prepararProeza, proezaDoChefe } from './proezas';
import { aplaudirElenco, ateResponder, cantando, cantarDeVolta, habilidadeNaPergunta, passarPergunta, pedePsiu, perguntaAgora, perguntar, prepararTeatro, tocarNaPergunta, tropecar, vidaDoTeatro } from './teatro';
import { pagarPorta } from './premios';
import { forcaDoTimbre, somaDoTimbre } from './timbres';
import type { EventoJogo, GameState, HeroiId, PortaId, Ritmo } from './types';

export type Rng = () => number;

/** Prepara o inimigo do andar atual com HP cheio. */
export function iniciarInimigo(s: GameState, rng: Rng = Math.random, eventos: EventoJogo[] = []): void {
  prepararEncruzilhada(s, rng, eventos);
  const chefe = haChefe(s, s.andarAtual);
  s.combate.chefeTempoRestante = chefe ? tempoChefe(s) : null;
  const hp = hpInimigo(s.andarAtual, chefe) * vidaDoTeatro(s) * (chefe && musicaToca(s) && plateiaDoAndar(s.andarAtual) ? CONCERTO_VIDA : 1) * (chefe && naPorta(s, 'cofre') ? PORTA_COFRE_VIDA : 1) * (!chefe && temRefrao(s, 'precoAlto') ? REFRAO_PRECO_VIDA : 1) * (!chefe && temCondicao(s, 'couro') ? SEMANA_COURO : 1);
  s.combate.hpMax = hp;
  s.combate.hp = hp;
  const chance = chefe ? 0 : chanceDourado(s);
  s.combate.dourado = (chance > 0 && rng() < chance) || (!chefe && vezDoDourado(s));
  s.combate.golpeEm = chefe && encontraReflexo(s) ? REFLEXO_PRIMEIRO_GOLPE_S : PRIMEIRO_GOLPE_S * pressaDosGolpes(s);
  s.combate.luta = 0;
  s.combate.provocado = 0;
  s.combate.velaAcesa = false;
  s.combate.areia = 0;
  s.combate.aviso = 0;
  s.combate.escudo = 0;
  s.combate.feitico = 0;
  s.combate.rachaduras = 0;
  s.combate.atordoado = 0;
  s.combate.golpesDados = 0;
  s.combate.barulho = false;
  prepararTeatro(s);
  if (chefe) {
    rufarDaSentinela(s, eventos);
    if (temRefrao(s, 'abertura')) s.recargas = recargasIniciais();
    if (temReliquia(s, 'concha') && s.reliquias.feridaAndar === s.andarAtual) {
      s.combate.hp = hp * (1 - s.reliquias.ferida);
      eventos.push({ tipo: 'reliquia', id: 'concha' });
    }
    // só com o Ravi na luta e sem ninguém calado
    if (desperta(s, 'palheta') && !semHabilidades(s) && habilidadeAprendida(s, 'ravi') && lutando(s, 'ravi')) s.combate.certeira = Math.max(s.combate.certeira, HABILIDADES.ravi.duracaoS);
    if (temReliquia(s, 'terco') && s.reliquias.coro > 0 && ehDeVerdade(s)) {
      s.combate.chefeTempoRestante! += s.reliquias.coro;
      s.reliquias.coro = 0;
      eventos.push({ tipo: 'reliquia', id: 'terco' });
    }
    if (s.instrumentos.orgao > 0 && ehDeVerdade(s)) {
      s.combate.chefeTempoRestante! += s.instrumentos.orgao;
      s.instrumentos.orgao = 0;
    }
  }
  if (concertoAtual(s)) comecarMusica(s, eventos);
  sortearMania(s, chefe, eventos);
  prepararProeza(s, chefe);
  prepararRegra(s);
  if (temRegra(s, 'melodia') && s.combate.melodia.length === 0) s.combate.melodia = novaMelodia(rng);
}

/** Fração do intervalo normal entre os golpes de um chefe. */
const pressaDosGolpes = (s: GameState) => (temReliquia(s, 'apito') ? RELIQUIA_APITO_GOLPE : 1) * (temCondicao(s, 'bravos') ? MULT_CHEFES_BRAVOS : 1) * (naPorta(s, 'rivais') ? PORTA_RIVAIS_PRESSA : 1);

/** O chefe aguenta mais que uns segundos: a vitória tem peso. */
const ehDeVerdade = (s: GameState) => s.combate.hpMax > dpsEfetivo(s) * CHEFE_DE_VERDADE_S;

function irParaAndar(s: GameState, andar: number, eventos: EventoJogo[], rng: Rng = Math.random): void {
  const tinhaEco = forcaDoEco(s) > 0;
  s.andarAtual = Math.max(1, andar);
  s.monstrosNoAndar = 0;
  if (tinhaEco && forcaDoEco(s) === 0) eventos.push({ tipo: 'ecoPartiu' });
  if (s.andarAtual > s.andarMax) {
    s.andarMax = s.andarAtual;
    eventos.push({ tipo: 'novoAndar', andar: s.andarAtual });
    conferirDesafio(s, eventos);
    conferirAmigos(s, eventos);
    pagarPorta(s, rng, eventos);
  }
  s.metal.recorde = Math.max(s.metal.recorde, s.andarAtual);
  const recorde = s.estatisticas.andarMaxHistorico;
  if (s.andarAtual > recorde) s.estatisticas.andarMaxHistorico = s.andarAtual;
  if (recorde < ANDAR_CAMARAS && !s.tentativa && s.andarAtual >= ANDAR_CAMARAS) eventos.push({ tipo: 'camarasAbertas' });
}

/** Andar vencido lutando: conta para a Subida sem pausa. */
function subirAndar(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  s.refroes.andares++;
  if (andarDoSapato(s)) contarFeito(s, 'sapato', eventos);
  irParaAndar(s, s.andarAtual + 1, eventos, rng);
}

const andarLimpo = (s: GameState) => s.monstrosNoAndar >= monstrosPorAndar(s);

function derrotarInimigo(s: GameState, rng: Rng, eventos: EventoJogo[], seguidos = 1): void {
  if (s.camaras.luta) return vencerCamara(s, rng, eventos);
  const chefe = s.combate.chefeTempoRestante !== null;
  const deVerdade = chefe && ehDeVerdade(s);
  const { sobra } = s.combate;
  s.combate.sobra = 0;
  const ouro = ouroInimigo(s, s.andarAtual, chefe) * multOuroRefroes(s, chefe) * multOuroPorta(s, chefe) * Math.max(1, s.combate.dedoLeve) * (s.combate.oferenda > 0 ? MULT_OFERENDA : 1) * musicaAgora(s).ouro * ouroDaMania(s, eventos) * (chefe ? 1 + somaDoTimbre(s, 'gorjeta') : temAcorde(s, 'quermesse') ? ACORDE_QUERMESSE_OURO : 1);
  contarFeitosDoAbate(s, chefe, seguidos, eventos);
  if (chefe && s.combate.dedoLeve > 0 && temClasse(s, 'gatuna')) {
    eventos.push({ tipo: 'classe', id: 'gatuna' });
    aoDerrotarInimigo(s, true, rng, eventos);
  }
  if (chefe && s.combate.dedoLeve > 0 && instrumento(s, 'kira') > 0 && portaAtual(s)) s.portas.dobro = true;
  if (--s.combate.dedoLeveResta <= 0) s.combate.dedoLeve = s.combate.dedoLeveResta = 0;
  if (s.combate.oferenda > 0) s.combate.oferenda--;
  receberOuro(s, ouro, chefe, eventos);
  if (temReliquia(s, 'caderneta')) adiantarHabilidades(s, desperta(s, 'caderneta') ? DESPERTA_CADERNETA_S : RELIQUIA_CADERNETA_S);
  s.estatisticas.monstrosDerrotados++;
  if (!chefe && naToada(s, 'baiao')) s.toada.conta = (s.toada.conta + 1) % BAIAO_A_CADA;
  eventos.push({ tipo: 'abate', chefe, ouro });
  aoDerrotarInimigo(s, chefe, rng, eventos);
  if (chefe && temRefrao(s, 'caixinha')) aoDerrotarInimigo(s, true, rng, eventos);
  if (chefe) {
    s.estatisticas.chefesDerrotados++;
    const troco = somaDoTimbre(s, 'troco');
    if (troco > 0) s.fragmentos += Math.round(troco * (1 + s.andarAtual / DIVISOR_ANDAR_ITEM));
    if (s.combate.rufar > 0 && instrumento(s, 'bruna') > 0) s.recargas.bruna = 0;
    s.instrumentos.orgao = Math.min(limiteDoOrgao(s), s.combate.chefeTempoRestante ?? 0);
    if (s.andarAtual >= s.estatisticas.andarMaxHistorico && !s.tentativa && ehAndarChefe(s.andarAtual)) {
      // chefe vencido pela primeira vez na vida
      s.camaras.chaves++;
      eventos.push({ tipo: 'chave' });
      if (s.andarAtual > ANDAR_MANHA) eventos.push({ tipo: 'janela', total: janelasAbertas(s.andarAtual + 1) });
    }
    if (s.reliquias.feridaAndar === s.andarAtual) s.reliquias.feridaAndar = s.reliquias.ferida = 0;
    if (temReliquia(s, 'palheta')) s.combate.certeira = 0;
    reliquiaDoChefe(s, rng, eventos);
    const cena = proximaCena(s, s.andarAtual);
    if (cena) {
      s.cenas.push(cena.id);
      eventos.push({ tipo: 'cena', id: cena.id });
    }
    const voz = vozDevolvida(s, s.andarAtual);
    if (voz) {
      s.vozes++;
      eventos.push({ tipo: 'voz', id: voz.heroi });
    }
    ganharConcerto(s, s.andarAtual, eventos);
    ganharSegundaFrase(s, s.andarAtual, eventos);
    ganharInstrumento(s, s.andarAtual, eventos);
    aplaudirElenco(s, eventos);
    if (abrirPauta(s)) comecarMusica(s, eventos);
    ganharReflexo(s, s.andarAtual, eventos);
    proezaDoChefe(s, eventos);
    subirAndar(s, rng, eventos);
  } else {
    s.monstrosNoAndar = Math.min(monstrosPorAndar(s), s.monstrosNoAndar + 1);
    if (andarLimpo(s) && s.combate.autoSubir) subirAndar(s, rng, eventos);
  }
  s.combate.espera = deVerdade ? TEMPO_APOS_CHEFE_S : TEMPO_ENTRE_MONSTROS_S;
  if (s.combate.estilhaco > 0 && temClasse(s, 'vidreira')) s.combate.estilhaco = Math.max(s.combate.estilhaco, HABILIDADES.lucia.duracaoS);
  iniciarInimigo(s, rng, eventos);
  if (sobra > 0 && temReliquia(s, 'gude')) rolarSobra(s, sobra, rng, eventos, seguidos);
}

/** Proezas de relíquia que dependem de quem caiu, e de como (rascunho mutável). */
function contarFeitosDoAbate(s: GameState, chefe: boolean, seguidos: number, eventos: EventoJogo[]): void {
  const c = s.combate;
  if (s.reliquias.usando.length === 0) return;
  contarFeito(s, 'caderneta', eventos);
  if (c.dourado) contarFeito(s, 'vagalume', eventos);
  if (c.dedoLeve > 0) contarFeito(s, 'luva', eventos);
  if (seguidos > 1) contarFeito(s, 'gude', eventos);
  if (RELIQUIA_BRASA_POR_S * c.luta >= RELIQUIA_BRASA_MAX) contarFeito(s, 'brasa', eventos);
  if (!chefe) return;
  contarFeito(s, 'rolha', eventos);
  contarFeito(s, 'pedra', eventos);
  if (c.velaAcesa) contarFeito(s, 'vela', eventos);
  if (c.certeira > 0) contarFeito(s, 'palheta', eventos);
  if (s.reliquias.feridaAndar === s.andarAtual) contarFeito(s, 'concha', eventos);
}

/** Bola de gude: o dano que passou da vida de um inimigo acerta o próximo (rascunho mutável). */
function rolarSobra(s: GameState, sobra: number, rng: Rng, eventos: EventoJogo[], seguidos: number): void {
  const c = s.combate;
  if (c.chefeTempoRestante !== null) {
    c.hp -= Math.min(sobra, c.hpMax * (desperta(s, 'gude') ? DESPERTA_GUDE_CHEFE : RELIQUIA_GUDE_CHEFE));
    eventos.push({ tipo: 'reliquia', id: 'gude' });
  } else if (seguidos < RELIQUIA_GUDE_INIMIGOS) {
    ferir(s, sobra);
    if (c.hp <= 0) derrotarInimigo(s, rng, eventos, seguidos + 1);
  }
}

/** Ouro de um inimigo. Com o Porquinho, metade espera o próximo chefe (rascunho mutável). */
function receberOuro(s: GameState, ouro: number, chefe: boolean, eventos: EventoJogo[]): void {
  if (chefe && s.reliquias.porquinho > 0) {
    const guardado = s.reliquias.porquinho * (temReliquia(s, 'porquinho') ? RELIQUIA_PORQUINHO_MULT : 1);
    s.reliquias.porquinho = 0;
    ganharOuro(s, guardado);
    contarFeito(s, 'porquinho', eventos);
    if (desperta(s, 'porquinho')) s.fragmentos += Math.round(DESPERTA_PORQUINHO_FRAGMENTOS * (1 + s.andarAtual / DIVISOR_ANDAR_ITEM));
    eventos.push({ tipo: 'porquinho', ouro: guardado });
  }
  const parte = !chefe && temReliquia(s, 'porquinho') ? ouro * RELIQUIA_PORQUINHO_PARTE : 0;
  s.reliquias.porquinho += parte;
  ganharOuro(s, ouro - parte);
}

function falharChefe(s: GameState, eventos: EventoJogo[]): void {
  if (s.camaras.luta) return perderCamara(s, 'tempo', eventos);
  const andar = s.andarAtual;
  s.estatisticas.chefesFalhados++;
  tropecar(s);
  // o que faltou de vida diz quanto mais forte o grupo precisa voltar
  const feito = Math.max(VOLTA_PISO, 1 - s.combate.hp / s.combate.hpMax);
  s.combate.voltaDano = Math.max(Number.MIN_VALUE, (calcularDPS(s) / feito) * VOLTA_FOLGA); // zero desligaria a volta de quem está sem ninguém na luta
  s.combate.voltaEm = VOLTA_CHEFE_S;
  if (temReliquia(s, 'concha')) {
    s.reliquias.feridaAndar = andar;
    s.reliquias.ferida = Math.max(0, 1 - s.combate.hp / s.combate.hpMax) * (desperta(s, 'concha') ? DESPERTA_CONCHA : RELIQUIA_CONCHA);
  }
  s.andarAtual = Math.max(1, andar - 1);
  s.monstrosNoAndar = monstrosPorAndar(s);
  s.refroes.andares = 0;
  s.combate.autoSubir = false;
  s.combate.espera = TEMPO_ENTRE_MONSTROS_S;
  iniciarInimigo(s);
  eventos.push({ tipo: 'chefeFalhou', andar });
}

/** O grupo volta sozinho ao chefe que resistiu quando ficou forte o bastante, ou depois de um tempo (rascunho mutável). */
function voltarAoChefe(s: GameState, dt: number, rng: Rng): void {
  const c = s.combate;
  if (c.voltaDano <= 0 || !s.configuracoes.voltarSozinho || s.camaras.luta) return;
  if (!esperandoChefe(s)) {
    c.voltaDano = 0;
    return;
  }
  c.voltaEm -= dt;
  if (c.voltaEm > 0 && calcularDPS(s) < c.voltaDano) return;
  c.voltaDano = 0;
  c.autoSubir = true;
  irParaAndar(s, s.andarAtual + 1, []);
  c.espera = TEMPO_ENTRE_MONSTROS_S;
  iniciarInimigo(s, rng);
}

/** Parado no andar logo abaixo de um chefe, que já pode ser desafiado. */
export function esperandoChefe(s: GameState): boolean {
  return !s.combate.autoSubir && s.combate.chefeTempoRestante === null && haChefe(s, s.andarAtual + 1) && andarLimpo(s);
}

/** O golpe anunciado acontece. */
function acertarGolpe(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  const c = s.combate;
  const { golpe } = golpeAtual(s);
  c.copiando = '';
  const abafa = Math.min(TIMBRE_ABAFADOR_MAX, somaDoTimbre(s, 'abafador'));
  if (abafa > 0 && rng() < abafa) {
    eventos.push({ tipo: 'timbre', id: 'abafador' });
    return;
  }
  switch (golpe) {
    case 'engolir':
      if (c.chefeTempoRestante !== null) c.chefeTempoRestante = Math.max(0, c.chefeTempoRestante - ENGOLIR_S);
      else c.escudo = ESCUDO_S; // monstro comum não tem relógio: a cópia protege
      break;
    case 'escudo':
      c.escudo = ESCUDO_S;
      break;
    case 'cura':
      c.hp = Math.min(c.hpMax, c.hp + c.hpMax * CURA_FRACAO);
      break;
    case 'silencio':
      for (const id of IDS_HEROIS) if (habilidadeAprendida(s, id)) s.recargas[id] += SILENCIO_S;
      break;
    case 'cortar':
      c.sequencia = c.rufar = c.certeira = c.estilhaco = c.roda = 0;
      break;
    case 'furto': {
      const ouro = s.ouro * FURTO_OURO;
      s.ouro -= ouro;
      eventos.push({ tipo: 'furto', ouro });
      break;
    }
    default:
      c.feitico = FEITICO_S[golpe];
  }
  anotarProeza(s, 'golpe', eventos);
  eventos.push({ tipo: 'golpeAcertou', golpe });
}

/** Contadores que mudam o dano: a simulação nunca passa por cima do fim de um deles. */
const DURACOES = ['rufar', 'certeira', 'estilhaco', 'roda', 'escudo', 'feitico', 'atordoado'] as const;

/** Avança o combate automático `dt` segundos (rascunho mutável). */
export function passoCombate(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[]): void {
  if (naEncruzilhada(s)) {
    andarMusica(s, dt, eventos);
    s.portas.espera -= dt;
    if (s.portas.espera > 0) return;
    entrarNaPorta(s, portaPreferida(s), eventos);
    iniciarInimigo(s, rng, eventos);
    return;
  }
  voltarAoChefe(s, dt, rng);
  andarMusica(s, 0, eventos); // a primeira nota sai junto com a luta
  const pressa = musicaAgora(s).recarga;
  const talabarte = s.combate.rufar > 0 && temReliquia(s, 'talabarte');
  for (const id of IDS_HEROIS) s.recargas[id] = Math.max(0, s.recargas[id] - dt * pressa * (talabarte && id !== 'bruna' ? (desperta(s, 'talabarte') ? DESPERTA_TALABARTE_MULT : RELIQUIA_TALABARTE_MULT) : 1));
  for (const id of IDS_HEROIS) s.combate.deixas[id] = Math.max(0, s.combate.deixas[id] - dt);
  if (!temReliquia(s, 'no') && !naPorta(s, 'escura')) s.combate.sequenciaTempo = Math.max(0, s.combate.sequenciaTempo - dt);
  if (s.combate.sequenciaTempo <= 0) s.combate.sequencia = 0;

  s.combate.melodiaEspera = Math.max(0, s.combate.melodiaEspera - dt);

  if (temRefrao(s, 'unissono') && s.combate.espera <= 0 && s.combate.sumido <= 0) {
    s.refroes.unissono -= dt;
    if (s.refroes.unissono <= 0) {
      s.refroes.unissono += REFRAO_UNISSONO_A_CADA_S;
      golpeDoGrupo(s, REFRAO_UNISSONO_S, 'unissono', eventos);
      segurarVida(s);
      if (s.combate.hp <= 0) derrotarInimigo(s, rng, eventos);
    }
  }

  repetirReflexos(s, dt, rng, eventos);
  if (temReliquia(s, 'musica') && s.combate.espera <= 0 && s.combate.sumido <= 0) tocarCaixa(s, dt, rng, eventos);

  let t = dt;
  let iter = 0;
  while (t > 1e-9 && iter++ < MAX_ABATES_POR_PASSO * 2) {
    const c = s.combate;
    // o abate anterior pode ter levado o grupo a uma encruzilhada
    if (naEncruzilhada(s)) return;
    rachar(s, eventos);
    if (c.hp <= 0) {
      derrotarInimigo(s, rng, eventos);
      continue;
    }
    if (c.espera > 0) {
      const uso = Math.min(c.espera, t, ateOCompasso(s));
      c.espera -= uso;
      andarMusica(s, uso, eventos);
      t -= uso;
      continue;
    }
    perguntar(s, rng, eventos);
    const auto = escolherAutomatica(s);
    if (auto) {
      aplicarHabilidade(s, auto, forcaAutomatica(s), eventos);
      repicar(s, auto, rng, eventos);
      segurarVida(s);
      if (c.hp <= 0) derrotarInimigo(s, rng, eventos);
      continue;
    }
    const chefe = c.chefeTempoRestante !== null;
    const areiaMax = desperta(s, 'ampulheta') ? DESPERTA_AMPULHETA_S : RELIQUIA_AMPULHETA_S;
    const parado = chefe && c.atordoado > 0 && temReliquia(s, 'ampulheta') && c.areia < areiaMax;
    const musica = musicaAgora(s);
    if (musica.corta && chefe && c.aviso > 0) {
      cortarGolpe(s, eventos);
      c.barulho = false;
    }
    // enquanto o Galo canta ninguém pode responder, então o relógio também escuta
    const relogio = parado || cantando(s) ? 0 : musica.relogio * (despertou(s, 'coro') ? REFRAO_RELOGIO : 1) * (tempoArrasta(s) ? TEMPO_ARRASTA_RELOGIO : 1) * (feiticoAtual(s) === 'marcha' ? MARCHA_RELOGIO : 1);
    const dps = dpsEfetivo(s) - (feiticoAtual(s) === 'acorde' ? c.hpMax * ACORDE_CURA_S : 0);
    let trecho = t;
    if (dps > 0 && temRefrao(s, 'cerco') && !cercado(s)) trecho = Math.min(trecho, (c.hp - c.hpMax / 2) / dps);
    for (const d of DURACOES) if (c[d] > 0 && (d !== 'certeira' || !chefe || !temReliquia(s, 'palheta'))) trecho = Math.min(trecho, c[d]);
    if (parado) trecho = Math.min(trecho, areiaMax - c.areia);
    trecho = Math.min(trecho, ateMudarRegra(s), ateOCompasso(s), ateResponder(s));
    if ((s.arvoreEcos.ronda > 0 || temRefrao(s, 'semPlateia')) && c.quieto < RONDA_ESPERA_S) trecho = Math.min(trecho, RONDA_ESPERA_S - c.quieto);
    if (naToada(s, 'ciranda') && c.quieto < CIRANDA_ESPERA_S) trecho = Math.min(trecho, CIRANDA_ESPERA_S - c.quieto);
    if (c.aviso > 0) trecho = Math.min(trecho, c.aviso);
    if (chefe) trecho = Math.min(trecho, (c.chefeTempoRestante as number) / relogio, s.camaras.luta || parado || perguntaAgora(s) !== '' || c.aviso > 0 || c.golpeEm <= 0 ? Infinity : c.golpeEm);
    const piso = pisoDaVida(s);
    // para exatamente onde a próxima pergunta começa
    if (!s.camaras.luta && piso > 0 && dps > 0 && c.hp > piso * (1 + 1e-9)) trecho = Math.min(trecho, (c.hp - piso) / dps);
    const tempoMatar = dps > 0 && piso <= 0 ? c.hp / dps : Infinity;
    const venceu = tempoMatar <= trecho;
    if (venceu) trecho = tempoMatar;

    t -= trecho;
    c.quieto = Math.min(RONDA_ESPERA_S, c.quieto + trecho);
    if (RONDA_ESPERA_S - c.quieto < 1e-9) c.quieto = RONDA_ESPERA_S;
    c.luta += trecho;
    if (parado) {
      c.areia = areiaMax - gastar(areiaMax - c.areia, trecho);
      contarFeito(s, 'ampulheta', eventos, trecho);
    }
    for (const d of DURACOES) if (d !== 'certeira' || !chefe || !temReliquia(s, 'palheta')) c[d] = gastar(c[d], trecho);
    andarMusica(s, trecho, eventos);
    if (venceu) {
      derrotarInimigo(s, rng, eventos);
      continue;
    }
    c.hp = Math.min(c.hpMax, Math.max(piso, c.hp - dps * trecho));
    if (passarMania(s, trecho, eventos)) {
      // fugiu: entra outro no lugar, sem contar para o andar
      c.espera = TEMPO_ENTRE_MONSTROS_S;
      iniciarInimigo(s, rng, eventos);
      continue;
    }
    passarRegra(s, trecho, eventos);
    passarPergunta(s, trecho, eventos);
    if (chefe) c.chefeTempoRestante = gastar(c.chefeTempoRestante as number, trecho * relogio);
    if (c.aviso > 0) {
      c.aviso = gastar(c.aviso, trecho);
      if (c.aviso <= 0) {
        // passou inteiro sem ninguém tocar em nada
        if (golpeAtual(s).quieto && !c.barulho) cortarGolpe(s, eventos, 'quieto');
        else acertarGolpe(s, rng, eventos);
        c.barulho = false;
      }
    } else if (chefe && !s.camaras.luta && !parado && perguntaAgora(s) === '') {
      c.golpeEm = gastar(c.golpeEm, trecho);
      if (c.golpeEm <= 0 && c.sumido <= 0) {
        c.golpeEm = (INTERVALO_GOLPE_S - AVISO_GOLPE_S) * pressaDosGolpes(s);
        c.aviso = AVISO_GOLPE_S;
        c.golpesDados++;
        if (c.golpesDados === 1 && minutoGuardado(s) && !s.tentativa) cortarGolpe(s, eventos, 'silencio');
        else eventos.push({ tipo: 'golpeAnunciado' });
      }
    }
    if (chefe && (c.chefeTempoRestante as number) <= 0 && !acenderVela(s, eventos)) falharChefe(s, eventos);
  }
}

/** Repique: às vezes a habilidade volta pronta na hora (rascunho mutável). */
function repicar(s: GameState, id: HeroiId, rng: Rng, eventos: EventoJogo[]): void {
  const chance = forcaDoTimbre(s, id, 'repique');
  if (chance <= 0 || rng() >= chance) return;
  s.recargas[id] = 0;
  eventos.push({ tipo: 'timbre', id: 'repique', heroi: id });
}

/** Harmônica de vidro: durante o Estilhaço, o chefe perde um pedaço ao passar de cada terço da vida (rascunho mutável). */
function rachar(s: GameState, eventos: EventoJogo[]): void {
  const c = s.combate;
  const nivel = instrumento(s, 'lucia');
  if (nivel <= 0 || c.chefeTempoRestante === null || s.camaras.luta || c.estilhaco <= 0 || c.rachaduras >= 2 || c.hp > (c.hpMax * (2 - c.rachaduras)) / 3) return;
  c.rachaduras++;
  c.atordoado = Math.max(c.atordoado, HARMONICA_ATORDOA_S);
  const dano = c.hpMax * (HARMONICA_VIDA + HARMONICA_VIDA_NIVEL * nivel);
  ferir(s, dano);
  eventos.push({ tipo: 'rachadura', dano });
}

/** Toco de vela: na primeira vez que o relógio zera, a luta ganha uma sobrevida (rascunho mutável). */
function acenderVela(s: GameState, eventos: EventoJogo[]): boolean {
  if (s.combate.velaAcesa || !temReliquia(s, 'vela')) return false;
  s.combate.velaAcesa = true;
  s.combate.chefeTempoRestante = RELIQUIA_VELA_S;
  s.recargas = recargasIniciais();
  eventos.push({ tipo: 'reliquia', id: 'vela' });
  return true;
}

/** Caixa de música: de tempos em tempos toca a habilidade de alguém, sem gastar a recarga (rascunho mutável). */
function tocarCaixa(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[]): void {
  s.reliquias.musica -= dt;
  if (s.reliquias.musica > 0 || s.desafio === 'silencio' || pedeSilencio(s) || pedePsiu(s)) return;
  const chefe = s.combate.chefeTempoRestante !== null;
  const podem = IDS_HEROIS.filter((id) => habilidadeAprendida(s, id) && lutando(s, id) && !(id === 'kira' && s.combate.dedoLeve > 0) && (chefe || !HABILIDADES[id].soChefe));
  if (podem.length === 0) return;
  s.reliquias.musica = desperta(s, 'musica') ? DESPERTA_MUSICA_A_CADA_S : RELIQUIA_MUSICA_A_CADA_S;
  contarFeito(s, 'musica', eventos);
  eventos.push({ tipo: 'reliquia', id: 'musica' });
  for (let vezes = temAcorde(s, 'festaMuda') ? ACORDE_FESTA_HABILIDADES : 1; vezes > 0 && podem.length > 0; vezes--) {
    const [id] = podem.splice(Math.min(podem.length - 1, Math.floor(rng() * podem.length)), 1);
    const recarga = s.recargas[id];
    aplicarHabilidade(s, id, 1, eventos);
    s.recargas[id] = recarga;
  }
  segurarVida(s);
  if (s.combate.hp <= 0) derrotarInimigo(s, rng, eventos);
}

/** O reflexo repete, mais fraco, a habilidade que o herói acabou de usar (rascunho mutável). */
function repetirReflexos(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[]): void {
  for (const id of s.reflexos) {
    const c = s.combate;
    if (c.reflexos[id] <= 0) continue;
    c.reflexos[id] = Math.max(0.001, c.reflexos[id] - dt);
    if (c.reflexos[id] > 0.001 || c.espera > 0 || c.sumido > 0 || pedeSilencio(s) || pedePsiu(s)) continue;
    // o Coro só vale contra chefes, e o Dedo leve espera o anterior pagar
    if (!lutando(s, id) || naEncruzilhada(s) || (id === 'tome' && c.chefeTempoRestante === null) || (id === 'kira' && c.dedoLeve > 0)) continue;
    c.reflexos[id] = 0;
    const recarga = s.recargas[id];
    aplicarHabilidade(s, id, REFLEXO_FORCA, eventos, false, true);
    s.recargas[id] = recarga;
    segurarVida(s);
    if (c.hp <= 0) derrotarInimigo(s, rng, eventos);
  }
}

/** Subtrai sem deixar sobras de arredondamento, que virariam passos minúsculos. */
function gastar(valor: number, uso: number): number {
  const r = valor - uso;
  return r > 1e-9 ? r : 0;
}

export interface ResultadoToque {
  estado: GameState;
  dano: number;
  critico: boolean;
  ritmo: Ritmo; // a Baqueta lascada transforma um toque comum em acerto
  eventos: EventoJogo[];
}

/** Toque no monstro: 1 + 5% do DPS. No compasso é sempre crítico, vale mais e soma sequência. */
export function tocarInimigo(estado: GameState, rng: Rng = Math.random, ritmo: Ritmo = 'normal'): ResultadoToque {
  const eventos: EventoJogo[] = [];
  if (estado.combate.espera > 0 || estado.combate.sumido > 0 || naEncruzilhada(estado)) return { estado, dano: 0, critico: false, ritmo, eventos };
  const s = clonarEstado(estado);
  const c = s.combate;
  if (ritmo === 'normal' && !s.camaras.luta && temReliquia(s, 'baqueta') && ++s.reliquias.toques >= (desperta(s, 'baqueta') ? DESPERTA_BAQUETA_TOQUES : RELIQUIA_BAQUETA_TOQUES)) {
    s.reliquias.toques = 0;
    contarFeito(s, 'baqueta', eventos);
    ritmo = 'perfeito';
  }
  const folego = temRefrao(s, 'folegoPreso') && c.quieto >= REFRAO_FOLEGO_ESPERA_S;
  c.quieto = 0;
  if (pedeSilencio(s)) fazerBarulho(s);
  if (ritmo === 'perfeito' && !responderAoGolpe(s, eventos)) return { estado: s, dano: 0, critico: false, ritmo, eventos };
  if (!tocarNaPergunta(s, ritmo, eventos)) return { estado: s, dano: 0, critico: false, ritmo, eventos };
  const critico = ritmo === 'perfeito' || c.certeira > 0 || rng() < chanceCritico(s);
  let mult = critico ? multCritico(s) : 1;
  if (critico && ritmo !== 'perfeito') contarFeito(s, 'dado', eventos);
  if (ritmo === 'perfeito') {
    mult = multAcerto(s) * (regiaoCompleta(s, 5) ? 1 + MEMORIA_BONUS_ACERTO : 1) * (1 + BONUS_SEQUENCIA * Math.min(c.sequencia, sequenciaMax(s)));
    if (temRefrao(s, 'doisTempos')) mult *= REFRAO_DOBRO_BATIDAS;
    if (temAcorde(s, 'contradanca')) mult *= ACORDE_CONTRADANCA_ACERTO;
    contarFeito(s, 'no', eventos);
    if (naPorta(s, 'escura')) mult *= PORTA_ESCURA_ACERTO;
    if (instrumento(s, 'ravi') > 0) adiantarHabilidades(s, HARPA_ADIANTA_S + HARPA_ADIANTA_NIVEL_S * instrumento(s, 'ravi'));
    c.sequencia += temRefrao(s, 'doisTempos') ? 2 : 1;
    c.sequenciaTempo = TEMPO_SEQUENCIA_S * (temRefrao(s, 'bis') ? 3 : 1);
    if (c.rufar > 0 && temClasse(s, 'capita')) c.rufar += CAPITA_POR_ACERTO_S;
    if (c.certeira > 0 && temClasse(s, 'solista')) {
      c.certeira += SOLISTA_POR_ACERTO_S;
      mult *= SOLISTA_ACERTO;
    }
    s.estatisticas.perfeitos++;
    s.acertosNaSubida++;
    s.estatisticas.melhorSequencia = Math.max(s.estatisticas.melhorSequencia, c.sequencia);
    interromperGolpe(s, eventos);
    responderMania(s, 'anel', eventos);
    anotarProeza(s, 'anel', eventos);
    anotarProeza(s, 'sequencia', eventos, c.sequencia);
    aliviarCalor(c, 'perfeito');
  } else if (ritmo === 'cedo') {
    c.sequencia = temRefrao(s, 'bis') || desperta(s, 'no') ? Math.floor(c.sequencia / 2) : 0;
  }
  if (ritmo !== 'perfeito') {
    acordar(s, eventos);
    ouvirToque(s, eventos);
  }
  const antes = estado.combate.sequencia;
  /** A sequência passou por um múltiplo de `n` (com Dois tempos ela anda de dois em dois). */
  const completou = (n: number) => ritmo === 'perfeito' && Math.floor(c.sequencia / n) > Math.floor(antes / n);
  let dano = danoToque(s) * mult * multAlvo(s) * (naToada(s, 'ciranda') ? CIRANDA_TOQUE : 1);
  if (naPorta(s, 'sonolenta')) dano = Math.min(1, dano);
  if (ritmo === 'perfeito' && naPorta(s, 'espelhos')) {
    const golpe = dpsEfetivo(s) * PORTA_ESPELHO_S;
    dano += golpe;
    eventos.push({ tipo: 'espelho', dano: golpe });
  }
  if (s.arvoreEcos.notaCheia > 0 && completou(NOTA_CHEIA_A_CADA)) {
    const golpe = dpsEfetivo(s) * SEGUNDOS_NOTA_CHEIA;
    dano += golpe;
    eventos.push({ tipo: 'notaCheia', dano: golpe });
  }
  s.estatisticas.toques++;
  ferir(s, dano);
  if (folego) golpeDoGrupo(s, REFRAO_FOLEGO_S, 'folegoPreso', eventos);
  if (naToada(s, 'valsa') && completou(VALSA_A_CADA)) golpeDoGrupo(s, VALSA_GOLPE_S, 'valsa', eventos);
  if (despertou(s, 'compasso') && completou(REFRAO_REGENCIA_A_CADA)) golpeDoGrupo(s, REFRAO_REGENCIA_S, 'compasso', eventos);
  if (ritmo === 'perfeito') {
    if (temRefrao(s, 'contratempo')) adiantarHabilidades(s, REFRAO_CONTRATEMPO_S);
    if (temRefrao(s, 'moedaNoAnel')) {
      const ouro = ouroInimigo(s, s.andarAtual, false);
      ganharOuro(s, ouro);
      eventos.push({ tipo: 'moedaNoAnel', ouro });
    }
    const limite = c.hpMax * (c.chefeTempoRestante !== null ? REFRAO_ULTIMA_CHEFE : REFRAO_ULTIMA);
    if (temRefrao(s, 'ultimaNota') && c.hp > 0 && c.hp <= limite && !s.camaras.luta) {
      eventos.push({ tipo: 'golpeDeRefrao', id: 'ultimaNota', dano: c.hp });
      c.hp = 0;
    }
  }
  segurarVida(s);
  if (c.hp <= 0) derrotarInimigo(s, rng, eventos);
  return { estado: s, dano, critico, ritmo, eventos };
}

/** Usa a habilidade de um herói pela mão do jogador (força total). */
export function usarHabilidade(estado: GameState, id: HeroiId, rng: Rng = Math.random, noCompasso = false): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!podeUsarHabilidade(estado, id)) return { estado, eventos };
  const s = clonarEstado(estado);
  if (!habilidadeNaPergunta(s, id, eventos)) return { estado: s, eventos };
  aplicarHabilidade(s, id, temRefrao(s, 'semEnsaio') ? REFRAO_ENSAIO_MANUAL : 1, eventos, noCompasso);
  repicar(s, id, rng, eventos);
  cobrirGrupo(s);
  segurarVida(s);
  if (s.combate.hp <= 0) derrotarInimigo(s, rng, eventos);
  return { estado: s, eventos };
}

/** Toca um dos sinos do Céu Partido. A melodia completa fere o inimigo e corta o golpe anunciado. */
export function tocarSino(estado: GameState, sino: number, rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  const s = clonarEstado(estado);
  if (cantarDeVolta(s, sino, eventos)) return { estado: s, eventos };
  const segundos = tocarNota(s, sino, rng, eventos);
  if (eventos.length === 0) return { estado, eventos };
  if (segundos > 0) {
    interromperGolpe(s, eventos);
    const dano = dpsEfetivo(s) * segundos;
    ferir(s, dano);
    eventos.push({ tipo: 'melodia', dano });
    if (s.combate.hp <= 0) derrotarInimigo(s, rng, eventos);
  }
  return { estado: s, eventos };
}

/** A pessoa escolheu uma das duas portas da encruzilhada. */
export function escolherPorta(estado: GameState, id: PortaId, rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!naEncruzilhada(estado) || !estado.portas.oferta.includes(id)) return { estado, eventos };
  const s = clonarEstado(estado);
  entrarNaPorta(s, id, eventos);
  s.combate.espera = TEMPO_ENTRE_MONSTROS_S;
  iniciarInimigo(s, rng, eventos);
  return { estado: s, eventos };
}

export function alternarAutoSubir(estado: GameState): GameState {
  if (estado.camaras.luta) return estado;
  const s = clonarEstado(estado);
  s.combate.autoSubir = !s.combate.autoSubir;
  s.combate.voltaDano = 0;
  if (s.combate.autoSubir && andarLimpo(s) && !haChefe(s, s.andarAtual)) {
    irParaAndar(s, s.andarAtual + 1, []);
    iniciarInimigo(s);
  }
  return s;
}

/** Liga o auto-subir e, se o andar já foi limpo, vai direto para o próximo (o chefe). */
export function desafiarChefe(estado: GameState): GameState {
  if (estado.camaras.luta) return estado;
  const s = clonarEstado(estado);
  s.combate.autoSubir = true;
  s.combate.voltaDano = 0;
  if (andarLimpo(s) && !haChefe(s, s.andarAtual)) {
    irParaAndar(s, s.andarAtual + 1, []);
  }
  s.combate.espera = 0;
  iniciarInimigo(s);
  return s;
}

/** Navega entre andares já alcançados. Descer desliga o auto-subir. */
export function mudarAndar(estado: GameState, delta: number): GameState {
  const alvo = Math.min(estado.andarMax, Math.max(1, estado.andarAtual + delta));
  if (alvo === estado.andarAtual || alvo < (estado.tentativa?.de ?? 1) || estado.camaras.luta) return estado;
  const s = clonarEstado(estado);
  s.andarAtual = alvo;
  s.monstrosNoAndar = alvo < s.andarMax ? monstrosPorAndar(s) : 0;
  // escolher o andar com a mão cancela a volta ao chefe
  s.combate.voltaDano = 0;
  if (delta < 0) s.combate.autoSubir = false;
  s.combate.espera = 0;
  iniciarInimigo(s);
  return s;
}
