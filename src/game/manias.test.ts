import { describe, expect, it } from 'vitest';
import { iniciarInimigo, tocarInimigo, usarHabilidade } from './combate';
import { ALARME_CURA, CASCA_DANO, CASCA_S, FUJAO_OURO, MANIA_A_CADA, MANIA_ATE, OUVIDO_CURA, OUVIDO_S } from './config';
import { MANIAS } from './data/manias';
import { criarEstadoInicial } from './estado';
import { dpsEfetivo } from './habilidades';
import { calcularDPS } from './herois';
import { ouroInimigo } from './monstros';
import { tick } from './tick';
import type { EventoJogo, GameState, ManiaId } from './types';

const semSorte = () => 0.999;

/** Um grupo diante de um monstro que aguenta uns `segundos`, com a mania pedida. */
function diante(id: ManiaId, andar = 24, segundos = 8): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = andar;
  s.estatisticas.andarMaxHistorico = 200;
  s.herois.bruna.nivel = 60;
  for (const m of MANIAS) s.manias[m.id] = m.id === id ? 0 : 1;
  s.combate.maniaEm = 1;
  iniciarInimigo(s, semSorte);
  // a vida acompanha o grupo, para o teste não depender dos números do andar
  s.combate.hp = s.combate.hpMax = calcularDPS(s) * segundos;
  return s;
}

const fins = (ev: EventoJogo[]) => ev.flatMap((e) => (e.tipo === 'mania' ? [`${e.id} ${e.fim}`] : []));

describe('manias', () => {
  it('aparece uma a cada cinco monstros, nunca em chefe, em desafio ou acima do limite', () => {
    const conta = (andar: number, mudar: (s: GameState) => void = () => {}) => {
      const s = criarEstadoInicial(0);
      s.andarAtual = andar;
      mudar(s);
      let n = 0;
      for (let i = 0; i < MANIA_A_CADA * 4; i++) {
        iniciarInimigo(s, semSorte);
        if (s.combate.mania) n++;
      }
      return n;
    };
    expect(conta(12)).toBe(4);
    expect(conta(2)).toBe(0);
    expect(conta(20)).toBe(0);
    expect(conta(MANIA_ATE + 1)).toBe(0);
    expect(conta(12, (s) => (s.desafio = 'tres'))).toBe(0);
    expect(conta(12, (s) => (s.herois.bruna.nivel = 5000))).toBe(0); // cai em um instante
  });

  it('cada uma estreia no seu andar, e a estreia passa na frente', () => {
    const s = criarEstadoInicial(0);
    const primeira = (andar: number) => {
      s.andarAtual = andar;
      s.combate.maniaEm = 1;
      iniciarInimigo(s, semSorte);
      return s.combate.mania;
    };
    const tres = [primeira(5), primeira(6), primeira(13)];
    s.herois.bruna.nivel = 10;
    expect([...tres, primeira(22)]).toEqual(['fujao', 'casca', 'ouvido', 'alarme']);
  });

  it('o alarme espera alguém saber uma habilidade', () => {
    const s = criarEstadoInicial(0);
    s.andarAtual = 24;
    for (let i = 0; i < 60; i++) iniciarInimigo(s, semSorte);
    expect(s.manias.alarme).toBe(0);
    expect(s.manias.casca).toBeGreaterThan(0);
  });

  it('fujão: sozinho o grupo não alcança, e ele sai sem contar para o andar', () => {
    const s = diante('fujao', 24, 40);
    const r = tick(s, s.combate.maniaResta + 0.1, semSorte);
    expect(fins(r.eventos)).toEqual(['fujao mal']);
    expect(r.eventos.some((e) => e.tipo === 'abate')).toBe(false);
    expect(r.estado).toMatchObject({ monstrosNoAndar: 0, combate: { mania: '' } });
  });

  it('fujão: quem derruba a tempo recebe o ouro dele', () => {
    const s = diante('fujao');
    s.combate.hp = 1e-6;
    const r = tocarInimigo(s, semSorte);
    expect(fins(r.eventos)).toEqual(['fujao bem']);
    expect(r.eventos.find((e) => e.tipo === 'abate')).toMatchObject({ ouro: ouroInimigo(s, 24, false) * FUJAO_OURO });
  });

  it('casca: segura o dano até o anel, uma habilidade ou o tempo', () => {
    const s = diante('casca');
    expect(dpsEfetivo(s)).toBeCloseTo(calcularDPS(s) * CASCA_DANO);
    expect(tocarInimigo(s, semSorte).estado.combate.maniaResta).toBe(CASCA_S);
    for (const r of [tocarInimigo(s, semSorte, 'perfeito'), usarHabilidade(s, 'bruna', semSorte)]) {
      expect(fins(r.eventos)).toEqual(['casca bem']);
      expect(r.estado.combate).toMatchObject({ maniaResta: 0, maniaBem: true });
      expect(r.estado.combate.atordoado).toBeGreaterThan(0);
    }
    const sozinho = tick(s, CASCA_S, semSorte);
    expect(fins(sozinho.eventos)).toEqual(['casca mal']);
    expect(dpsEfetivo(sozinho.estado)).toBeCloseTo(calcularDPS(sozinho.estado));
  });

  it('ouvido fino: toque fora do anel cura, acerto não, e depois de um tempo ele se cansa', () => {
    const s = diante('ouvido', 24, 30);
    s.combate.hp /= 2;
    const fora = tocarInimigo(s, semSorte);
    expect(fora.estado.combate.hp + fora.dano - s.combate.hp).toBeCloseTo(s.combate.hpMax * OUVIDO_CURA);
    expect(fora.estado.combate.maniaBem).toBe(false);
    expect(tocarInimigo(s, semSorte, 'perfeito').estado.combate).toMatchObject({ maniaBem: true });
    const depois = tick(s, OUVIDO_S, semSorte).estado;
    expect(tocarInimigo(depois, semSorte).estado.combate.hp).toBeLessThan(depois.combate.hp);
  });

  it('alarme: só a habilidade cala; sem ela, ele se cura uma vez', () => {
    const s = diante('alarme', 24, 20);
    expect(tocarInimigo(s, semSorte, 'perfeito').estado.combate.maniaResta).toBeGreaterThan(0);
    expect(fins(usarHabilidade(s, 'bruna', semSorte).eventos)).toEqual(['alarme bem']);
    const espera = s.combate.maniaResta;
    s.combate.hp = s.combate.hpMax * 0.5;
    const r = tick(s, espera, semSorte);
    expect(fins(r.eventos)).toEqual(['alarme mal']);
    expect(r.estado.combate.hp).toBeCloseTo(s.combate.hpMax * (0.5 + ALARME_CURA) - calcularDPS(s) * espera);
  });

  it('a regra da região não vale contra um monstro de mania', () => {
    const s = diante('casca', 24, 60);
    expect(tick(s, 5, semSorte).eventos.some((e) => e.tipo === 'sumiu')).toBe(false);
  });

  it('ninguém fica preso: quem bate sem parar também vence o ouvido fino', () => {
    let s = diante('ouvido', 24, 6);
    const antes = s.estatisticas.monstrosDerrotados;
    for (let i = 0; i < 200 && s.estatisticas.monstrosDerrotados === antes; i++) {
      s = tick(s, 0.1, semSorte).estado;
      s = tocarInimigo(s, semSorte).estado;
    }
    expect(s.estatisticas.monstrosDerrotados).toBeGreaterThan(antes);
  });
});
