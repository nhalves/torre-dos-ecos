import { describe, expect, it } from 'vitest';
import { usarHabilidade } from './combate';
import { ACORDE_RONDA_RECARGA, ACORDE_VIGILIA_S, BONUS_ESTANTE, DESPERTA_ROLHA_MULT, PRECO_DESPERTAR, RELIQUIA_ROLHA_MULT } from './config';
import { ACORDES } from './data/acordes';
import { RELIQUIA_POR_ID, RELIQUIAS } from './data/reliquias';
import { criarEstadoInicial } from './estado';
import { cortarGolpe, dpsEfetivo, recargaDaHabilidade } from './habilidades';
import { calcularDPS, tempoChefe } from './herois';
import { prestigiar } from './prestigio';
import { acordeAtual, contarFeito, despertarReliquia, feitoDe, levarAcorde, levarReliquia, prontaParaDespertar } from './reliquias';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { EventoJogo, GameState, ReliquiaId } from './types';

const abrir = (texto: string): GameState => {
  const r = desserializar(texto);
  if (!r.ok) throw new Error('save recusado');
  return r.estado;
};

function com(...ids: ReliquiaId[]): GameState {
  const s = criarEstadoInicial(0);
  for (const h of Object.values(s.herois)) h.nivel = 50;
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = s.metal.recorde = 61;
  s.combate.hp = s.combate.hpMax = 1e200;
  s.combate.chefeTempoRestante = null;
  s.reliquias.achadas = RELIQUIAS.map((r) => r.id);
  s.reliquias.usando = [...ids];
  s.refroes.estreia = false;
  s.refroes.recorde = 1e6;
  s.fragmentos = 1e6;
  return s;
}

describe('despertar', () => {
  it('a proeza só conta com o grupo levando, avisa uma vez e para no alvo', () => {
    const s = com('rolha');
    const ev: EventoJogo[] = [];
    contarFeito(s, 'brasa', ev);
    expect(feitoDe(s, 'brasa')).toBe(0);
    for (let i = 0; i < 40; i++) contarFeito(s, 'rolha', ev);
    expect(feitoDe(s, 'rolha')).toBe(RELIQUIA_POR_ID.rolha.alvo);
    expect(ev).toEqual([{ tipo: 'podeDespertar', id: 'rolha' }]);
  });

  it('cobra cada vez mais, muda o efeito e sobrevive ao Sino', () => {
    let s = com('rolha');
    expect(despertarReliquia(s, 'rolha')).toBe(s);
    s.reliquias.feitos = { rolha: 999, dado: 999 };
    const antes = dpsEfetivo(s);
    s = despertarReliquia(s, 'rolha');
    expect(s.fragmentos).toBe(1e6 - PRECO_DESPERTAR);
    expect(dpsEfetivo(s) / antes).toBeCloseTo(DESPERTA_ROLHA_MULT / RELIQUIA_ROLHA_MULT);
    s = despertarReliquia(s, 'dado');
    expect(s.fragmentos).toBe(1e6 - 3 * PRECO_DESPERTAR);
    expect(prontaParaDespertar(s, 'dado')).toBe(false);
    expect(prestigiar(s, 0, [], () => 0.5, '').reliquias.despertas).toEqual(['rolha', 'dado']);
  });

  it('a desperta que fica na estante soma ao grupo', () => {
    const s = com();
    const antes = calcularDPS(s);
    s.reliquias.despertas = ['ampulheta', 'mala'];
    expect(calcularDPS(s) / antes).toBeCloseTo(1 + 2 * BONUS_ESTANTE);
    s.reliquias.usando = ['ampulheta'];
    expect(calcularDPS(s) / antes).toBeCloseTo(1 + BONUS_ESTANTE);
  });

  it('cada relíquia tem proeza, alvo e efeito', () => {
    for (const r of RELIQUIAS) {
      expect(r.alvo).toBeGreaterThan(0);
      expect(r.proeza).toBeTruthy();
      expect(r.desperta).toBeTruthy();
    }
  });
});

describe('acordes', () => {
  it('as 24 relíquias formam oito trios, sem repetir', () => {
    expect(ACORDES).toHaveLength(8);
    expect(ACORDES.flatMap((a) => a.trio).sort()).toEqual(RELIQUIAS.map((r) => r.id).sort());
  });

  it('descobre ao levar as três, e depois leva o trio de uma vez', () => {
    let s = com('vela', 'brasa');
    expect(levarAcorde(s, 'vigilia')).toBe(s);
    s = levarReliquia(s, 'ampulheta');
    expect(acordeAtual(s)).toBe('vigilia');
    expect(s.reliquias.acordes).toEqual(['vigilia']);
    s = levarReliquia(s, 'dado', 'vela');
    expect(acordeAtual(s)).toBeNull();
    s = levarAcorde(s, 'vigilia');
    expect(s.reliquias.usando).toEqual(['vela', 'brasa', 'ampulheta']);
  });

  it('Vigília, Última ronda e Revide fazem o que dizem', () => {
    expect(tempoChefe(com('vela', 'brasa', 'ampulheta')) - tempoChefe(com())).toBeCloseTo(ACORDE_VIGILIA_S);
    expect(recargaDaHabilidade(com('caderneta', 'terco', 'talabarte'), 'icaro') / recargaDaHabilidade(com(), 'icaro')).toBeCloseTo(ACORDE_RONDA_RECARGA);
    const s = com('apito', 'fivela', 'concha');
    s.andarAtual = 60;
    s.combate.chefeTempoRestante = 30;
    const ev: EventoJogo[] = [];
    cortarGolpe(s, ev);
    expect(ev.some((e) => e.tipo === 'golpeDeRefrao' && e.id === 'revide')).toBe(true);
    expect(s.combate.hp / s.combate.hpMax).toBeCloseTo(0.96);
  });

  it('Festa muda toca duas; Serenata soma dano a cada habilidade', () => {
    const s = com('rolha', 'musica', 'gude');
    s.reliquias.musica = 0.01;
    const ev = tick(s, 0.1, () => 0.3).eventos;
    expect(ev.filter((e) => e.tipo === 'habilidade')).toHaveLength(2);
    const r = usarHabilidade(com('palheta', 'caco', 'bocal'), 'icaro', () => 0.5);
    expect(r.eventos.some((e) => e.tipo === 'golpeDeRefrao' && e.id === 'serenata')).toBe(true);
  });

  it('o save limpa o que não existe', () => {
    const s = com('vela');
    s.reliquias.feitos = { vela: 3 };
    s.reliquias.despertas = ['dado'];
    s.reliquias.acordes = ['ronda'];
    const cru = JSON.parse(serializar(s));
    const v = abrir(JSON.stringify(cru)).reliquias;
    expect([v.feitos, v.despertas, v.acordes]).toEqual([{ vela: 3 }, ['dado'], ['ronda']]);
    cru.reliquias.feitos = { vela: 'x', nada: 2 };
    cru.reliquias.despertas = ['nada', 'dado', 'dado'];
    cru.reliquias.acordes = [1, 'ronda', 'x'];
    const r = abrir(JSON.stringify(cru)).reliquias;
    expect([r.feitos, r.despertas, r.acordes]).toEqual([{}, ['dado'], ['ronda']]);
  });
});
