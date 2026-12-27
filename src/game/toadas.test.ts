import { describe, expect, it } from 'vitest';
import { BAIAO_A_CADA, CIRANDA_DANO, FREVO_DANO, FREVO_RELOGIO_S, VALSA_A_CADA } from './config';
import { iniciarInimigo, tocarInimigo, usarHabilidade } from './combate';
import { novidadeNaTela } from './agora';
import { TOADAS } from './data/toadas';
import { criarEstadoInicial } from './estado';
import { dpsEfetivo, recargaDaHabilidade } from './habilidades';
import { calcularGanhosOffline } from './offline';
import { criarTentativa, guardarTentativa } from './semana';
import { tick } from './tick';
import { arrumarToada, escolherToada, toadaAgora, toadaSozinha } from './toadas';
import { tempoChefe } from './herois';
import type { GameState, ToadaId } from './types';

const meio = () => 0.5;

/** Uma subida depois do segundo Sino, com vida de sobra no monstro. */
function subida(id: ToadaId | '' = '', andar = 12): GameState {
  const s = criarEstadoInicial(0);
  s.estatisticas.prestigios = 2;
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  for (const h of ['bruna', 'ravi', 'lucia'] as const) s.herois[h].nivel = 20;
  s.toada.atual = id;
  iniciarInimigo(s, meio);
  s.combate.hp = s.combate.hpMax = 1e12;
  return s;
}

describe('a mesa', () => {
  it('só abre depois do segundo Sino: no primeiro, a novidade são os Ecos', () => {
    const s = subida();
    s.estatisticas.prestigios = 1;
    expect(tick(s, 1, meio).estado.toada.mesa).toEqual([]);
    const r = tick(subida(), 1, meio);
    expect(r.estado.toada.mesa).toHaveLength(3);
    expect(r.eventos.filter((e) => e.tipo === 'toadaChegou')).toHaveLength(1);
    expect(tick(r.estado, 1, meio).eventos.some((e) => e.tipo === 'toadaChegou')).toBe(false);
  });

  it('vira o botão da luta, sempre com o mesmo objeto para a tela não redesenhar sem parar', () => {
    const s = tick(subida(), 1, meio).estado;
    expect(novidadeNaTela(s)?.id).toBe('toada');
    expect(novidadeNaTela(s)).toBe(novidadeNaTela(structuredClone(s)));
  });

  it('nunca oferece a da subida anterior', () => {
    for (let i = 0; i < 40; i++) {
      const s = subida();
      s.toada.ultima = 'frevo';
      expect(tick(s, 1, Math.random).estado.toada.mesa).not.toContain('frevo');
    }
  });

  it('escolhe uma vez, só entre as três', () => {
    const s = tick(subida(), 1, meio).estado;
    const fora = TOADAS.find((t) => !s.toada.mesa.includes(t.id))!.id;
    expect(escolherToada(s, fora).estado).toBe(s);
    const r = escolherToada(s, s.toada.mesa[1]).estado;
    expect(r.toada).toMatchObject({ atual: s.toada.mesa[1], mesa: [] });
    expect(escolherToada(r, 'valsa').estado).toBe(r);
  });

  it('com a escolha do grupo ligada, a subida já começa com uma', () => {
    const s = tick(subida(), 1, meio).estado;
    const r = tick(toadaSozinha(s, true), 1, meio);
    expect(s.toada.mesa).toContain(r.estado.toada.atual);
  });

  it('desafio e câmara calam a toada', () => {
    const s = subida('frevo');
    s.desafio = 'tres';
    expect(toadaAgora(s)).toBe('');
  });
});

describe('cada regra', () => {
  const dano = (id: ToadaId | '') => dpsEfetivo(subida(id));

  it('Frevo: mais dano em monstros comuns, menos relógio no chefe', () => {
    expect(dano('frevo') / dano('')).toBeCloseTo(FREVO_DANO);
    expect(tempoChefe(subida()) - tempoChefe(subida('frevo'))).toBeCloseTo(FREVO_RELOGIO_S);
    const chefe = subida('frevo', 20);
    expect(chefe.combate.chefeTempoRestante).not.toBeNull();
    expect(dpsEfetivo(chefe)).toBeCloseTo(dpsEfetivo(subida('', 20)));
  });

  it('Valsa: o terceiro acerto é um golpe do grupo', () => {
    let s = subida('valsa');
    const golpes: number[] = [];
    for (let i = 1; i <= VALSA_A_CADA * 2; i++) {
      const r = tocarInimigo(s, meio, 'perfeito');
      if (r.eventos.some((e) => e.tipo === 'golpeDeRefrao' && e.id === 'valsa')) golpes.push(i);
      s = r.estado;
    }
    expect(golpes).toEqual([VALSA_A_CADA, VALSA_A_CADA * 2]);
  });

  it('Maracatu: a habilidade atordoa, bate e demora mais', () => {
    const s = subida('maracatu');
    const r = usarHabilidade(s, 'bruna', meio);
    expect(r.estado.combate.atordoado).toBeGreaterThan(0);
    expect(r.eventos.some((e) => e.tipo === 'golpeDeRefrao' && e.id === 'maracatu' && e.dano > 0)).toBe(true);
    expect(recargaDaHabilidade(s, 'bruna')).toBeGreaterThan(recargaDaHabilidade(subida(), 'bruna'));
  });

  it('Ciranda: cresce com a mão parada, e o toque desfaz', () => {
    const s = tick(subida('ciranda', 5), 6, meio).estado;
    const t = tocarInimigo(s, meio).estado;
    expect(dpsEfetivo(s) / dpsEfetivo(t)).toBeCloseTo(CIRANDA_DANO);
  });

  it('Baião: um dourado a cada cinco, sem ganhar por trocar de andar', () => {
    let s = subida('baiao', 13);
    s.combate.hp = s.combate.hpMax = 1;
    const ordem: boolean[] = [];
    for (let i = 0; i < BAIAO_A_CADA * 2; i++) {
      ordem.push(s.combate.dourado);
      s.combate.espera = 0;
      s.combate.hp = 1e-6;
      s = tocarInimigo(s, meio).estado;
    }
    expect(ordem.filter(Boolean)).toHaveLength(2);
    expect(ordem[BAIAO_A_CADA - 1]).toBe(true);
  });
});

describe('onde ela não entra', () => {
  it('na ausência, nem a toada nem o embalo da canja contam', () => {
    const ganhos = (s: GameState) => calcularGanhosOffline(s, 3600, meio).total;
    const sem = ganhos(subida());
    for (const { id } of TOADAS) expect(ganhos(subida(id)), id).toBe(sem);
    const embalado = subida();
    Object.assign(embalado.canja, { embalo: 30, forca: 0.5 });
    expect(ganhos(embalado)).toBe(sem);
  });

  it('a torre da semana corre sem toada nem canja, e a da subida volta depois', () => {
    const s = subida('frevo', 120);
    let t = criarTentativa(s, 2973, 0);
    for (let i = 0; i < 300; i++) t = tick(t, 1, meio).estado;
    expect(toadaAgora(t)).toBe('');
    expect(t.toada.mesa).toEqual([]);
    expect(t.canja.convite).toBe(0);
    expect(guardarTentativa(s, t, meio).estado).toMatchObject({ toada: s.toada, canja: s.canja });
  });
});

describe('save', () => {
  it('um save escrito à mão volta para os limites', () => {
    const s = subida();
    Object.assign(s.toada, { atual: 'polca', ultima: 'x', conta: 1e9 + 0.5 });
    arrumarToada(s);
    expect(s.toada).toMatchObject({ atual: '', ultima: '' });
    expect(s.toada.conta).toBeLessThan(BAIAO_A_CADA);
  });
});
