import { describe, expect, it } from 'vitest';
import { AUSENCIA_ANDARES_POR_HORA, REFROES_PARA_DOMINAR, TAREFA_ECOS_POR_CARTA, TAREFA_META } from './config';
import { VOZES } from './data/regente';
import { tocarInimigo } from './combate';
import { andarNaVolta } from './entrada';
import { criarEstadoInicial } from './estado';
import { aplicarGanhosOffline, calcularGanhosOffline } from './offline';
import { ecosAoPrestigiar, prestigiar } from './prestigio';
import { contaDaTarefa, ecosDasTarefas } from './refroes';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { GameState, RefraoId } from './types';

const H = 3600;
const meio = () => 0.5;

/** Logo depois de um Sino tocado neste andar. */
function depoisDoSino(andar: number, vozes = VOZES.length): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = s.metal.recorde = andar;
  s.herois.bruna.nivel = 200;
  s.vozes = vozes;
  return prestigiar(s, 0, [], meio);
}

describe('a subida de quem está fora', () => {
  it('segue o eco até 80% da última subida, e nunca para num chefe', () => {
    const s = depoisDoSino(205);
    expect(andarNaVolta(s, 8 * H)).toBe(164);
    expect(andarNaVolta(depoisDoSino(200), 8 * H)).toBe(159);
  });
  it('leva tempo, e saída rápida não conta', () => {
    const s = depoisDoSino(405);
    expect(andarNaVolta(s, H)).toBe(s.andarMax + AUSENCIA_ANDARES_POR_HORA);
    expect(andarNaVolta(s, 9 * 60)).toBe(s.andarMax);
    expect(andarNaVolta(s, NaN)).toBe(s.andarMax);
  });
  it('não acontece na primeira subida, em desafio, nem com o grupo parado', () => {
    expect(andarNaVolta({ ...criarEstadoInicial(0), andarMax: 12 }, 8 * H)).toBe(12);
    const s = depoisDoSino(205);
    expect(andarNaVolta({ ...s, desafio: 'tres' }, 8 * H)).toBe(s.andarMax);
    expect(andarNaVolta({ ...s, combate: { ...s.combate, autoSubir: false } }, 8 * H)).toBe(s.andarMax);
  });
  it('não pula a Regente de quem ainda busca as vozes, nem leva para baixo', () => {
    expect(andarNaVolta(depoisDoSino(300, 2), 8 * H)).toBe(149);
    expect(andarNaVolta({ ...depoisDoSino(205), andarMax: 190 }, 8 * H)).toBe(190);
  });
  it('a volta entrega o andar, o ouro do caminho e uma luta que anda, sem mexer no recorde', () => {
    const s = depoisDoSino(405);
    s.ecoAnterior.dps = 1e48;
    const g = calcularGanhosOffline(s, 8 * H, meio);
    expect(g.ouroSubida).toBeGreaterThan(0);
    expect(g.total).toBeCloseTo(g.ouroAcampamento + g.ouroCombate + g.ouroSubida);
    const d = aplicarGanhosOffline(s, g, meio);
    expect([d.andarAtual, d.andarMax]).toEqual([g.andar, g.andar]);
    expect(d.estatisticas.andarMaxHistorico).toBe(405);
    expect(d.alemDoRecordeS).toBe(0);
    expect(tick(d, 60, meio).estado.andarMax).toBeGreaterThan(d.andarMax);
    // quem passou desse andar com a janela aberta não volta atrás
    expect(aplicarGanhosOffline({ ...s, andarAtual: 380, andarMax: 380 }, g, meio).andarMax).toBe(380);
  });
});

describe('a tarefa de cada estilo', () => {
  /** Subida com estas cartas, sem relíquia. */
  const com = (meus: RefraoId[], refroes: Partial<GameState['refroes']> = {}, acertosNaSubida = 0): GameState => {
    const s = depoisDoSino(205);
    return { ...s, andarMax: 205, acertosNaSubida, refroes: { ...s.refroes, meus, ...refroes } };
  };
  it('cada estilo tem a sua conta', () => {
    const s = depoisDoSino(205);
    s.combate.espera = 0;
    expect(contaDaTarefa(tocarInimigo(s, meio, 'perfeito').estado, 'compasso')).toBe(1);
    expect(contaDaTarefa(tocarInimigo(s, meio).estado, 'compasso')).toBe(0);
    const quieto = tick(s, 60, meio).estado;
    expect(contaDaTarefa(quieto, 'coro')).toBeGreaterThan(30);
    expect(contaDaTarefa(com([], { solos: 7, dourados: 9 }), 'solo')).toBe(7);
    expect(contaDaTarefa(com([], { solos: 7, dourados: 9 }), 'feira')).toBe(9);
  });
  it('só rende com o estilo desperto, cresce com as cartas e tem teto', () => {
    const cheio = TAREFA_META.solo;
    expect(ecosDasTarefas(com(['abertura'], { solos: cheio }))).toBe(0);
    expect(ecosDasTarefas(com(['abertura', 'passaVez'], { solos: cheio }))).toBeCloseTo(2 * TAREFA_ECOS_POR_CARTA);
    expect(ecosDasTarefas(com(['abertura', 'passaVez'], { solos: cheio / 2 }))).toBeCloseTo(TAREFA_ECOS_POR_CARTA);
    const todas: RefraoId[] = ['abertura', 'passaVez', 'semEnsaio', 'palcoAceso', 'ecoNoPalco'];
    expect(ecosDasTarefas(com(todas, { solos: 1e9 }))).toBeCloseTo(REFROES_PARA_DOMINAR * TAREFA_ECOS_POR_CARTA);
  });
  it('soma aos Ecos do Sino e recomeça com a subida', () => {
    const cartas: RefraoId[] = ['bis', 'palmas'];
    const sem = ecosAoPrestigiar(com(cartas));
    const feita = com(cartas, { sossego: 50, dourados: 3, leilao: 2 }, TAREFA_META.compasso);
    expect(ecosAoPrestigiar(feita)).toBeGreaterThan(sem * (1 + 2 * TAREFA_ECOS_POR_CARTA) - 2);
    const depois = prestigiar(feita, 0, [], meio);
    expect(depois.acertosNaSubida).toBe(0);
    expect(depois.refroes).toMatchObject({ sossego: 0, dourados: 0, leilao: 0 });
  });
  it('save sem as contas abre em zero', () => {
    const velho = JSON.parse(serializar(depoisDoSino(205)));
    delete velho.acertosNaSubida;
    delete velho.refroes.sossego;
    velho.refroes.dourados = 'x';
    const r = desserializar(JSON.stringify(velho));
    expect(r.ok && [r.estado.acertosNaSubida, r.estado.refroes.sossego, r.estado.refroes.dourados]).toEqual([0, 0, 0]);
  });
});
