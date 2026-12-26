import {
  ARAUTO_MULT,
  ATORDOADO_S,
  AUTO_TEMPO_MONSTRO_S,
  AVISO_GOLPE_S,
  BONUS_RONDA,
  CAIXA_RUFAR,
  CAPITA_RUFAR,
  CONCERTO_VIDA,
  DEIXA_S,
  HARPA_CRITICO,
  MARE_DANO,
  MARE_HABILIDADE,
  MEMORIA_BONUS_RECARGA,
  MESTRE_ATORDOA_S,
  MULT_ATORDOADO,
  MULT_DEDO_LEVE,
  MULT_ESCUDO,
  MULT_ESTILHACO,
  MULT_RODA,
  MULT_RUFAR,
  NOITE_DANO,
  PORTA_ESPELHO_DANO,
  PORTA_SONO_MULT,
  PORTA_TAMBOR_RECARGA,
  PORTA_TAMBOR_RELOGIO_S,
  PREMIO_SILENCIO,
  QUIETO_FOLGA_S,
  REALEJO_OURO,
  NIVEL_HABILIDADE,
  REFRAO_CERCO_MULT,
  REFRAO_ECO_FORCA,
  REFRAO_FINAL_A_CADA,
  REFRAO_FINAL_S,
  REFRAO_IMPROVISO_S,
  REFRAO_PALCO_MULT,
  REFRAO_PALMAS,
  REFRAO_PASSA_VEZ_S,
  REFRAO_PLATEIA_MULT,
  REFLEXO_ESPERA_S,
  RELIQUIA_AMPULHETA_MULT,
  RELIQUIA_APITO_DANO,
  RELIQUIA_APITO_MAX,
  RELIQUIA_BOCAL_MULT,
  RELIQUIA_BOCAL_S,
  RELIQUIA_BRASA_MAX,
  RELIQUIA_BRASA_POR_S,
  RELIQUIA_CACO_S,
  RELIQUIA_FIVELA_S,
  RELIQUIA_LUVA_INIMIGOS,
  RELIQUIA_ROLHA_MULT,
  RELIQUIA_TERCO_MAX_S,
  ACORDE_ESTRADA_DANO,
  ACORDE_REVIDE_VIDA,
  ACORDE_RONDA_RECARGA,
  ACORDE_SERENATA_S,
  DESPERTA_APITO_MAX,
  DESPERTA_BOCAL_MULT,
  DESPERTA_BRASA_INICIO,
  DESPERTA_CACO_S,
  DESPERTA_FIVELA_S,
  DESPERTA_LUVA_INIMIGOS,
  DESPERTA_ROLHA_MULT,
  DESPERTA_TERCO_MAX_S,
  DESPERTA_VELA_DANO,
  RONDA_ESPERA_S,
  SEGUNDOS_ALVORADA,
  SEGUNDOS_CORO,
  SEMANA_FOLEGO,
  SEMANA_GARGANTA,
  SENTINELA_RUFAR_S,
  TEMPO_CORRE_DANO,
  TROMBETA_DANO,
  VIDREIRA_ESTILHACO,
  MARACATU_ATORDOA_S,
  MARACATU_GOLPE_S,
  MARACATU_RECARGA,
} from './config';
import { multCanja } from './canja';
import { multToada, naToada } from './toadas';
import { temCondicao } from './condicoes';
import { classeDe, temClasse } from './classes';
import { CLASSE_POR_ID } from './data/classes';
import { DUETO_POR_ID } from './data/duetos';
import { HABILIDADES } from './data/habilidades';
import { IDS_HEROIS } from './data/herois';
import { afinacao, deixaPara, duetoDoHeroi, esperandoResposta, tocarDueto } from './duetos';
import { dpsDoEco } from './ecoAnterior';
import { calcularDPS, chanceCritico, danoHeroi, lutando, multCritico } from './herois';
import { regiaoCompleta } from './memorias';
import { instrumento } from './instrumentos';
import { naEncruzilhada, naPorta, portaAtual } from './portas';
import { temCostume } from './costumes';
import { atende, concertoAtual, musicaAgora, saltarParaOForte } from './pauta';
import { rondando, sequenciaMax } from './partitura';
import { despertou, temRefrao } from './refroes';
import { contarFeito, desperta, temAcorde, temReliquia } from './reliquias';
import { temReflexo } from './reflexos';
import { forcaDoTimbre } from './timbres';
import { bonusVila } from './vila';
import { aliviarCalor, comecarCopia, feiticoAtual, multRegra, multSono, naMare, pedeSilencio, temRegra, tempoCorre } from './regras';
import { responderMania } from './manias';
import { anotarProeza } from './proezas';
import { perguntaAgora } from './teatro';
import type { AcordeId, EstiloId, EventoJogo, GameState, HeroiId, RefraoId, ReliquiaId, ToadaId } from './types';

export function habilidadeAprendida(s: GameState, id: HeroiId): boolean {
  return s.herois[id].nivel >= NIVEL_HABILIDADE;
}

/** O que a habilidade faz hoje, com a classe de quem a usa. */
export function descricaoDaHabilidade(s: GameState, id: HeroiId): string {
  const classe = classeDe(s, id);
  return (classe && CLASSE_POR_ID[classe].habilidade) || HABILIDADES[id].descricao;
}

/** Ninguém pode usar habilidades: pelo desafio ou pela Rolha de cera. */
export const semHabilidades = (s: GameState): boolean => s.desafio === 'silencio' || temReliquia(s, 'rolha') || naPorta(s, 'semeco');

/** Quantos segundos o Terço de sineiro guarda. */
export const tetoDoTerco = (s: GameState): number => (s.reliquias.despertas.includes('terco') ? DESPERTA_TERCO_MAX_S : RELIQUIA_TERCO_MAX_S);

export function podeUsarHabilidade(s: GameState, id: HeroiId): boolean {
  if (semHabilidades(s) || naEncruzilhada(s)) return false;
  if (!habilidadeAprendida(s, id) || !lutando(s, id) || s.recargas[id] > 0 || s.combate.espera > 0 || s.combate.sumido > 0) return false;
  // fora de chefe, o Coro só serve para completar um dueto
  if (HABILIDADES[id].soChefe && s.combate.chefeTempoRestante === null && !duetoDoHeroi(s, id) && !temRefrao(s, 'duetoAberto') && !(temReliquia(s, 'terco') && s.reliquias.coro < tetoDoTerco(s))) return false;
  return !(id === 'kira' && s.combate.dedoLeve > 0);
}

/** Quanto o alvo está vulnerável: vale para o grupo e para os toques. */
export function multAlvo(s: GameState): number {
  const c = s.combate;
  return (c.estilhaco > 0 ? (temClasse(s, 'vidreira') ? VIDREIRA_ESTILHACO : MULT_ESTILHACO) : 1) * (c.atordoado > 0 ? MULT_ATORDOADO : 1) * (c.escudo > 0 ? MULT_ESCUDO : 1) * multRegra(c) * multSono(s) * multConcerto(s) * (tempoCorre(s) ? TEMPO_CORRE_DANO : 1) * multMare(s);
}

/** A plateia que ouve o que pediu aplaude muito mais. */
function multConcerto(s: GameState): number {
  const plateia = concertoAtual(s);
  return plateia && atende(plateia, s.musica.tocando) ? CONCERTO_VIDA : 1;
}

/** Mar de Dentro: quem está na maré dele bate em dobro, e o grupo ganha conforme o peso de cada um. */
function multMare(s: GameState): number {
  if (!temRegra(s, 'mare')) return 1;
  let tudo = 0;
  let naVez = 0;
  for (const id of IDS_HEROIS) {
    if (!lutando(s, id)) continue;
    const dano = danoHeroi(s, id);
    tudo += dano;
    if (naMare(s, id)) naVez += dano;
  }
  return tudo > 0 ? 1 + ((MARE_DANO - 1) * naVez) / tudo : 1;
}

/** Dano por segundo do grupo neste instante, com habilidades e golpes do chefe. */
export function dpsEfetivo(s: GameState): number {
  const c = s.combate;
  const rufar = (c.rufar > 0 ? (temClasse(s, 'capita') ? CAPITA_RUFAR : MULT_RUFAR) + CAIXA_RUFAR * instrumento(s, 'bruna') : 1) * (c.roda > 0 ? MULT_RODA : 1);
  // o DPS já traz o crítico médio; aqui ele vira crítico garantido
  const certeira = c.certeira > 0 ? (multCritico(s) + HARPA_CRITICO * instrumento(s, 'ravi')) / (1 + chanceCritico(s) * (multCritico(s) - 1)) : 1;
  return (calcularDPS(s, c.chefeTempoRestante !== null) * rufar * certeira + dpsDoEco(s)) * multAlvo(s) * (rondando(s) ? 1 + BONUS_RONDA : 1) * multRefroes(s) * multReliquias(s) * multPorta(s) * (1 + musicaAgora(s).dano) * multToada(s) * multCanja(s);
}

/** A porta desta parte da torre e o golpe próprio do guardião. */
function multPorta(s: GameState): number {
  const porta = portaAtual(s);
  const feitico = feiticoAtual(s);
  return (porta === 'sonolenta' ? PORTA_SONO_MULT : porta === 'espelhos' ? PORTA_ESPELHO_DANO : 1) * (feitico === 'vidro' ? 0 : feitico === 'noite' ? NOITE_DANO : 1);
}

/** Relíquias que mudam o dano do grupo conforme a luta. */
function multReliquias(s: GameState): number {
  const c = s.combate;
  let m = 1;
  if (temReliquia(s, 'rolha')) m *= desperta(s, 'rolha') ? DESPERTA_ROLHA_MULT : RELIQUIA_ROLHA_MULT;
  if (c.velaAcesa && desperta(s, 'vela')) m *= DESPERTA_VELA_DANO;
  if (s.andarAtual < s.estatisticas.andarMaxHistorico && temAcorde(s, 'peNaEstrada')) m *= ACORDE_ESTRADA_DANO;
  if (temReliquia(s, 'brasa')) m *= 1 + Math.min(RELIQUIA_BRASA_MAX, (desperta(s, 'brasa') ? DESPERTA_BRASA_INICIO : 0) + RELIQUIA_BRASA_POR_S * c.luta);
  if (temReliquia(s, 'apito')) m *= 1 + RELIQUIA_APITO_DANO * Math.min(desperta(s, 'apito') ? DESPERTA_APITO_MAX : RELIQUIA_APITO_MAX, c.provocado);
  return m;
}

/** Tira vida do inimigo e guarda o que passou dela (rascunho mutável). */
export function ferir(s: GameState, dano: number): void {
  const c = s.combate;
  c.sobra = c.hp > 0 ? Math.max(0, dano - c.hp) : c.sobra + dano;
  c.hp = Math.max(0, c.hp - dano);
}

/** Refrões que mudam o dano do grupo conforme o que está acontecendo na luta. */
function multRefroes(s: GameState): number {
  const c = s.combate;
  let m = 1;
  if (temRefrao(s, 'palmas')) m *= 1 + REFRAO_PALMAS * Math.min(c.sequencia, sequenciaMax(s));
  if (temRefrao(s, 'palcoAceso') && (c.rufar > 0 || c.certeira > 0 || c.estilhaco > 0 || c.roda > 0)) m *= REFRAO_PALCO_MULT;
  if (temRefrao(s, 'semPlateia') && c.quieto >= RONDA_ESPERA_S) m *= REFRAO_PLATEIA_MULT;
  if (temRefrao(s, 'cerco') && cercado(s)) m *= REFRAO_CERCO_MULT;
  return m;
}

/** O inimigo já perdeu metade da vida. */
export function cercado(s: GameState): boolean {
  return s.combate.hp <= (s.combate.hpMax / 2) * (1 + 1e-9);
}

/** Um golpe que vale `segundos` do dano do grupo (rascunho mutável). Quem chama confere se a vida chegou a zero. */
export function golpeDoGrupo(s: GameState, segundos: number, id: RefraoId | EstiloId | ReliquiaId | ToadaId | AcordeId, eventos: EventoJogo[]): number {
  const dano = dpsEfetivo(s) * segundos;
  ferir(s, dano);
  eventos.push({ tipo: 'golpeDeRefrao', id, dano });
  return dano;
}

/** Tira segundos da espera das habilidades, menos a de `fora` (rascunho mutável). */
export function adiantarHabilidades(s: GameState, segundos: number, fora?: HeroiId): void {
  for (const id of IDS_HEROIS) if (id !== fora) s.recargas[id] = Math.max(0, s.recargas[id] - segundos);
}

/** Corta o golpe anunciado do chefe e o deixa atordoado (rascunho mutável). */
export function interromperGolpe(s: GameState, eventos: EventoJogo[]): void {
  if (s.combate.aviso <= 0) return;
  if (pedeSilencio(s)) return fazerBarulho(s);
  cortarGolpe(s, eventos);
}

/** Um golpe que pedia silêncio ouviu alguma coisa: ele sai na hora (rascunho mutável). */
export function fazerBarulho(s: GameState): void {
  const c = s.combate;
  if (c.aviso > AVISO_GOLPE_S - QUIETO_FOLGA_S) return;
  c.barulho = true;
  c.aviso = Math.min(c.aviso, 1e-3);
}

/** O golpe não acontece e o chefe fica atordoado (rascunho mutável). */
export function cortarGolpe(s: GameState, eventos: EventoJogo[], porque?: 'quieto' | 'silencio'): void {
  s.combate.aviso = 0;
  s.combate.copiando = '';
  s.combate.atordoado = Math.max(s.combate.atordoado, ATORDOADO_S * (temReliquia(s, 'ampulheta') ? RELIQUIA_AMPULHETA_MULT : 1));
  if (temReliquia(s, 'apito') && s.combate.chefeTempoRestante !== null && ++s.combate.provocado === RELIQUIA_APITO_MAX) contarFeito(s, 'apito', eventos);
  contarFeito(s, 'fivela', eventos);
  s.estatisticas.golpesInterrompidos++;
  anotarProeza(s, 'corte', eventos);
  eventos.push({ tipo: 'golpeInterrompido', ...(porque && { porque }) });
  if (!porque && temCostume(s, 'vidraca')) saltarParaOForte(s, eventos);
  if (temReliquia(s, 'fivela')) golpeDoGrupo(s, desperta(s, 'fivela') ? DESPERTA_FIVELA_S : RELIQUIA_FIVELA_S, 'fivela', eventos);
  if (s.combate.chefeTempoRestante !== null && !s.camaras.luta && temAcorde(s, 'revide')) {
    const dano = s.combate.hpMax * ACORDE_REVIDE_VIDA;
    ferir(s, dano);
    eventos.push({ tipo: 'golpeDeRefrao', id: 'revide', dano });
  }
}

/** Segundos até a habilidade voltar, com a memória da Biblioteca Viva e a Biblioteca da vila. */
export function recargaDaHabilidade(s: GameState, id: HeroiId): number {
  return (HABILIDADES[id].recargaS * (temCondicao(s, 'folego') ? SEMANA_FOLEGO : temCondicao(s, 'garganta') ? SEMANA_GARGANTA : 1) * (regiaoCompleta(s, 2) ? 1 - MEMORIA_BONUS_RECARGA : 1)) / (1 + bonusVila(s, 'biblioteca') + PREMIO_SILENCIO * s.desafiosFeitos.silencio) * (naPorta(s, 'tambores') ? PORTA_TAMBOR_RECARGA : 1) * (naToada(s, 'maracatu') ? MARACATU_RECARGA : 1) * (temAcorde(s, 'ronda') ? ACORDE_RONDA_RECARGA : 1) * (1 - forcaDoTimbre(s, id, 'compasso'));
}

/** Aplica a habilidade no rascunho. Quem chama confere se a vida do inimigo chegou a zero. `noCompasso`: usada com o anel fechado. `reflexo`: é o do Avesso repetindo. */
export function aplicarHabilidade(s: GameState, id: HeroiId, forca: number, eventos: EventoJogo[], noCompasso = false, reflexo = false): void {
  const c = s.combate;
  const def = HABILIDADES[id];
  let dano = 0;
  if (temRefrao(s, 'ecoNoPalco')) forca *= 1 + REFRAO_ECO_FORCA;
  if (naMare(s, id)) forca *= MARE_HABILIDADE;
  forca *= 1 + forcaDoTimbre(s, id, 'canto');
  s.recargas[id] = recargaDaHabilidade(s, id);
  if (!reflexo && temReflexo(s, id)) c.reflexos[id] = REFLEXO_ESPERA_S;
  if (!reflexo && temRefrao(s, 'passaVez')) adiantarHabilidades(s, REFRAO_PASSA_VEZ_S, id);
  aliviarCalor(c, 'habilidade');
  if (!reflexo) s.estatisticas.habilidadesUsadas++;
  interromperGolpe(s, eventos);
  responderMania(s, 'habilidade', eventos);
  if (!reflexo) anotarProeza(s, 'habilidade', eventos);
  if (!reflexo && c.chefeTempoRestante !== null && naPorta(s, 'tambores')) c.chefeTempoRestante = Math.max(0.1, c.chefeTempoRestante - PORTA_TAMBOR_RELOGIO_S);
  switch (id) {
    case 'bruna':
      c.rufar += def.duracaoS * forca; // soma ao da Sentinela
      break;
    case 'ravi':
      c.certeira += def.duracaoS * forca;
      break;
    case 'lucia':
      c.estilhaco += def.duracaoS * forca; // soma ao que veio do inimigo anterior
      break;
    case 'tome':
      if (c.chefeTempoRestante === null) {
        if (temReliquia(s, 'terco')) {
          const antes = s.reliquias.coro;
          s.reliquias.coro = Math.min(tetoDoTerco(s), antes + SEGUNDOS_CORO * forca);
          contarFeito(s, 'terco', eventos, Math.max(0, s.reliquias.coro - antes));
        }
        break;
      }
      c.chefeTempoRestante += SEGUNDOS_CORO * forca;
      if (temClasse(s, 'mestre')) c.atordoado = Math.max(c.atordoado, MESTRE_ATORDOA_S * forca);
      break;
    case 'kira':
      c.dedoLeve = (MULT_DEDO_LEVE + REALEJO_OURO * instrumento(s, 'kira')) * forca;
      c.dedoLeveResta = temReliquia(s, 'luva') ? (desperta(s, 'luva') ? DESPERTA_LUVA_INIMIGOS : RELIQUIA_LUVA_INIMIGOS) : 1;
      break;
    case 'icaro':
      dano = calcularDPS(s, c.chefeTempoRestante !== null) * SEGUNDOS_ALVORADA * forca * multAlvo(s) * (1 + TROMBETA_DANO * instrumento(s, 'icaro'));
      if (noCompasso && temClasse(s, 'arauto')) {
        dano *= ARAUTO_MULT;
        eventos.push({ tipo: 'classe', id: 'arauto' });
      }
      if (temReliquia(s, 'bocal') && c.chefeTempoRestante !== null && c.chefeTempoRestante <= RELIQUIA_BOCAL_S) {
        dano *= desperta(s, 'bocal') ? DESPERTA_BOCAL_MULT : RELIQUIA_BOCAL_MULT;
        contarFeito(s, 'bocal', eventos);
        eventos.push({ tipo: 'reliquia', id: 'bocal' });
      }
      ferir(s, dano);
      if (c.hp <= 0 && c.chefeTempoRestante !== null && instrumento(s, 'icaro') > 0) s.recargas.icaro /= 2;
      break;
  }
  eventos.push({ tipo: 'habilidade', id, dano, ...(reflexo && { reflexo }) });
  if (id !== 'bruna' && c.rufar > 0) contarFeito(s, 'talabarte', eventos);
  if (id !== 'lucia' && c.estilhaco > 0 && temReliquia(s, 'caco')) {
    golpeDoGrupo(s, desperta(s, 'caco') ? DESPERTA_CACO_S : RELIQUIA_CACO_S, 'caco', eventos);
    contarFeito(s, 'caco', eventos);
  }
  if (!reflexo && temAcorde(s, 'serenata')) golpeDoGrupo(s, ACORDE_SERENATA_S, 'serenata', eventos);
  if (!reflexo && naToada(s, 'maracatu')) {
    c.atordoado = Math.max(c.atordoado, MARACATU_ATORDOA_S);
    golpeDoGrupo(s, MARACATU_GOLPE_S, 'maracatu', eventos);
  }
  // o reflexo não começa dueto, não conta como solo e não é copiado
  if (reflexo) return;
  responderDueto(s, id, forca, eventos);
  s.refroes.solos++;
  if (despertou(s, 'solo') && s.refroes.solos % REFRAO_FINAL_A_CADA === 0) golpeDoGrupo(s, REFRAO_FINAL_S, 'solo', eventos);
  comecarCopia(s, id, eventos);
}

/** Sentinela: o Rufar entra junto com o chefe, sem gastar a recarga (rascunho mutável). */
export function rufarDaSentinela(s: GameState, eventos: EventoJogo[]): void {
  if (!temClasse(s, 'sentinela') || !habilidadeAprendida(s, 'bruna') || !lutando(s, 'bruna') || s.desafio === 'silencio') return;
  s.combate.rufar = Math.max(s.combate.rufar, SENTINELA_RUFAR_S);
  eventos.push({ tipo: 'classe', id: 'sentinela' });
}

/** Se o parceiro acabou de tocar, sai o dueto; se não, a habilidade fica como deixa para ele. */
function responderDueto(s: GameState, id: HeroiId, forca: number, eventos: EventoJogo[]): void {
  const c = s.combate;
  const deixa = deixaPara(s, id);
  if (!deixa) {
    if (duetoDoHeroi(s, id) || temRefrao(s, 'duetoAberto')) c.deixas[id] = DEIXA_S;
    return;
  }
  c.deixas[id] = c.deixas[deixa.de] = 0;
  const antes = deixa.dueto ? afinacao(s, deixa.dueto.id) : 0;
  const segundos = deixa.dueto ? tocarDueto(s, deixa.dueto.id, forca) : REFRAO_IMPROVISO_S * forca;
  const dano = calcularDPS(s, c.chefeTempoRestante !== null) * segundos * multAlvo(s);
  if (dano > 0) ferir(s, dano);
  if (deixa.dueto) eventos.push({ tipo: 'dueto', id: deixa.dueto.id, dano, afinou: afinacao(s, deixa.dueto.id) > antes });
  else eventos.push({ tipo: 'improviso', par: [deixa.de, id], dano });
}

/**
 * Escolha do modo automático. Responde à deixa de um dueto antes de tudo. Contra chefes guarda sempre uma para interromper o golpe;
 * em monstros comuns só gasta as de dano, e só se a luta for demorada.
 */
export function escolherAutomatica(s: GameState): HeroiId | null {
  if (!s.configuracoes.habilidadesAuto || pedeSilencio(s) || perguntaAgora(s) !== '') return null;
  const { chefeTempoRestante: relogio } = s.combate;
  // com o Bocal, a Alvorada espera o fim do relógio
  const prontas = IDS_HEROIS.filter((id) => podeUsarHabilidade(s, id) && !(id === 'icaro' && relogio !== null && relogio > RELIQUIA_BOCAL_S && temReliquia(s, 'bocal')));
  if (prontas.length === 0) return null;
  if (relogio !== null && prontas.includes('icaro') && temReliquia(s, 'bocal')) return 'icaro';
  const resposta = prontas.find((id) => esperandoResposta(s, id));
  if (resposta) return resposta;
  // com os dois prontos, começa o dueto
  const par = s.duetos.map((d) => DUETO_POR_ID[d].par).find((p) => p.every((id) => prontas.includes(id))) ?? (temRefrao(s, 'duetoAberto') && prontas.length > 1 ? prontas : undefined);
  if (par && s.combate.chefeTempoRestante !== null) return par[0];
  if (s.combate.chefeTempoRestante !== null) return s.combate.aviso > 0 || prontas.length > 1 ? prontas[0] : null;
  if (s.combate.aviso > 0) return prontas[0]; // cópia em andamento
  if (prontas.includes('tome') && temReliquia(s, 'terco')) return 'tome';
  if (s.combate.hpMax < (calcularDPS(s) + dpsDoEco(s)) * AUTO_TEMPO_MONSTRO_S) return null;
  return par?.[0] ?? prontas.find((id) => HABILIDADES[id].duracaoS > 0) ?? null;
}
