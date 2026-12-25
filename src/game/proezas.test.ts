import { describe, expect, it } from 'vitest';
import { iniciarInimigo, tocarInimigo } from './combate';
import { BONUS_PROEZA, PROEZA_MONSTROS } from './config';
import { PROEZAS } from './data/proezas';
import { criarEstadoInicial } from './estado';
import { multDanoGlobal } from './herois';
import { ouroInimigo } from './monstros';
import { anotarProeza, proezaAtual, proximaProeza } from './proezas';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { GameState } from './types';

const semSorte = () => 0.999;

function no(andar: number, recorde = andar): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = andar;
  s.estatisticas.andarMaxHistorico = recorde;
  s.herois.bruna.nivel = 5;
  iniciarInimigo(s, semSorte);
  return s;
}

describe('proezas', () => {
  it('valem só em andar novo, uma vez, fora de desafios', () => {
    expect(proezaAtual(no(8))?.andar).toBe(8);
    expect(proezaAtual(no(8, 9))).toBeNull();
    expect(proezaAtual(no(9))).toBeNull();
    expect(proezaAtual({ ...no(8), desafio: 'tres' })).toBeNull();
    expect(proezaAtual({ ...no(8), proezasFeitas: [8] })).toBeNull();
  });

  it('nos andares de chefe a contagem é possível, e as de chefe só ficam neles', () => {
    for (const p of PROEZAS) if (p.conta === 'golpe' || p.conta === 'tempo') expect(p.andar % 10).toBe(0);
    expect(new Set(PROEZAS.map((p) => p.andar)).size).toBe(PROEZAS.length);
  });

  it('cumprida, paga ouro na hora e dano para sempre', () => {
    let s = no(8);
    s = tocarInimigo(s, semSorte, 'perfeito').estado;
    expect(s.proeza.feito).toBe(1);
    const ouro = s.ouro;
    const antes = multDanoGlobal(s);
    const eventos: Parameters<typeof anotarProeza>[2] = [];
    anotarProeza(s, 'anel', eventos);
    expect(eventos).toEqual([{ tipo: 'proeza', andar: 8, ouro: ouroInimigo(s, 8, false) * PROEZA_MONSTROS }]);
    expect(s.ouro).toBeGreaterThan(ouro);
    expect(multDanoGlobal(s) / antes).toBeCloseTo(1 + BONUS_PROEZA);
    expect(proezaAtual(s)).toBeNull();
  });

  it('contra o chefe, um golpe levado perde a proeza, e outra tentativa recomeça a conta', () => {
    const s = no(10);
    const r = tick(s, 10, semSorte);
    expect(r.eventos.filter((e) => e.tipo === 'proezaPerdida')).toHaveLength(1);
    expect(proezaAtual(r.estado)).toBeNull();
    iniciarInimigo(r.estado, semSorte);
    expect(proezaAtual(r.estado)?.andar).toBe(10);
  });

  it('vencer sem levar golpe, ou com tempo de sobra, cumpre no fim', () => {
    for (const andar of [10, 20]) {
      const s = no(andar);
      s.combate.hp = 1e-6;
      const r = tocarInimigo(s, semSorte);
      expect(r.estado.proezasFeitas).toEqual([andar]);
      expect(r.estado.andarAtual).toBe(andar + 1);
    }
    const tarde = no(20);
    tarde.combate.hp = 1e-6;
    tarde.combate.chefeTempoRestante = 2;
    expect(tocarInimigo(tarde, semSorte).estado.proezasFeitas).toEqual([]);
  });

  it('a próxima acompanha o recorde e acaba depois da última', () => {
    expect(proximaProeza(no(11))?.andar).toBe(15);
    expect(proximaProeza(no(101))).toBeNull();
  });
});

describe('save 29', () => {
  it('um save da 28 carrega inteiro, com as novidades zeradas', () => {
    const v28 = JSON.parse(serializar(no(23)));
    v28.versaoSave = 28;
    v28.ouro = 4321;
    for (const k of ['proeza', 'proezasFeitas', 'manias']) delete v28[k];
    for (const k of ['mania', 'maniaResta', 'maniaTotal', 'maniaBem', 'maniaEm']) delete v28.combate[k];
    const r = desserializar(JSON.stringify(v28), 0);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado).toMatchObject({ ouro: 4321, andarAtual: 23, proezasFeitas: [], manias: { fujao: 0 }, combate: { mania: '', maniaResta: 0 } });
  });
  it('valores estranhos são cortados', () => {
    const s = JSON.parse(serializar(no(23)));
    s.proezasFeitas = [10, 10, 11, 'x', 1e9];
    Object.assign(s.combate, { mania: 'constructor', maniaResta: 1e9, maniaEm: 1e9 });
    const r = desserializar(JSON.stringify(s), 0);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado.proezasFeitas).toEqual([10]);
    expect(r.estado.combate).toMatchObject({ mania: '', maniaResta: 0, maniaEm: 5 });
  });
});
