import { describe, expect, it } from 'vitest';
import { ANEL_ACERTOS, ANEL_ECOS_MAX, AUSENCIA_ANDARES_POR_HORA } from './config';
import { VOZES } from './data/regente';
import { tocarInimigo } from './combate';
import { andarNaVolta } from './entrada';
import { criarEstadoInicial } from './estado';
import { aplicarGanhosOffline, calcularGanhosOffline } from './offline';
import { bonusDoAnel, ecosAoPrestigiar, prestigiar } from './prestigio';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { GameState } from './types';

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

describe('Ecos de quem acerta o anel', () => {
  it('cada acerto conta, e o bônus tem teto', () => {
    const s = depoisDoSino(205);
    s.combate.espera = 0;
    const t = tocarInimigo(s, meio, 'perfeito').estado;
    expect(t.acertosNaSubida).toBe(1);
    expect(tocarInimigo(s, meio).estado.acertosNaSubida).toBe(0);
    expect(bonusDoAnel({ ...s, acertosNaSubida: ANEL_ACERTOS / 2 })).toBeCloseTo(ANEL_ECOS_MAX / 2);
    expect(bonusDoAnel({ ...s, acertosNaSubida: 1e9 })).toBe(ANEL_ECOS_MAX);
  });
  it('soma aos Ecos do Sino e recomeça com a subida', () => {
    const s = { ...depoisDoSino(205), andarMax: 205 };
    const sem = ecosAoPrestigiar(s);
    const com = { ...s, acertosNaSubida: ANEL_ACERTOS };
    expect(ecosAoPrestigiar(com)).toBeGreaterThan(sem * (1 + ANEL_ECOS_MAX) - 2);
    expect(prestigiar(com, 0, [], meio).acertosNaSubida).toBe(0);
  });
  it('save sem a conta abre em zero', () => {
    const velho = JSON.parse(serializar(depoisDoSino(205)));
    delete velho.acertosNaSubida;
    const r = desserializar(JSON.stringify(velho));
    expect(r.ok && r.estado.acertosNaSubida).toBe(0);
  });
});
