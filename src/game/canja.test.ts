import { describe, expect, it } from 'vitest';
import { aceitarCanja, canjasAbertas, conviteDaCanja, escreverFrase, estrelasDaCanja, julgarNota, multCanja, multCanjas, parteDaFrase, PASSOS_DA_FRASE, terminarCanja } from './canja';
import { iniciarInimigo } from './combate';
import { ANDAR_CANJA, CANJA_A_CADA_S, CANJA_CONVITE_S, CANJA_DANO, CANJA_DANO_S, CANJA_NIVEL_MAX, CANJA_PRIMEIRA_S } from './config';
import { criarEstadoInicial } from './estado';
import { desserializar, serializar } from './save';
import { sorteioDe } from './sorteio';
import { tick } from './tick';
import type { GameState } from './types';

const meio = () => 0.5;

function luta(andar = ANDAR_CANJA): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  s.herois.bruna.nivel = s.herois.ravi.nivel = 5;
  s.combate.autoSubir = false;
  iniciarInimigo(s, meio);
  s.combate.hp = s.combate.hpMax = 1e12;
  return s;
}

describe('convite', () => {
  it('abre no andar certo e espera a pessoa', () => {
    expect(canjasAbertas(luta(ANDAR_CANJA - 1))).toBe(false);
    const r = tick(luta(), CANJA_PRIMEIRA_S + 1, meio);
    expect(r.eventos.filter((e) => e.tipo === 'canjaChegou')).toHaveLength(1);
    expect(conviteDaCanja(r.estado)).not.toBeNull();
    const depois = tick(r.estado, CANJA_CONVITE_S, meio).estado;
    expect(conviteDaCanja(depois)).toBeNull();
    expect(depois.canja.espera).toBeGreaterThan(CANJA_A_CADA_S - 5);
    expect(depois.ouro).toBeGreaterThanOrEqual(r.estado.ouro);
  });

  it('contra chefe a nota espera', () => {
    const s = luta(20);
    s.canja.espera = 0.5;
    const r = tick(s, 5, meio);
    expect(r.estado.canja.convite).toBe(0);
    expect(r.estado.canja.espera).toBe(0.5);
  });

  it('no Choro a espera cai pela metade', () => {
    const s = luta();
    s.estatisticas.prestigios = 1;
    s.toada.atual = 'choro';
    s.canja.espera = CANJA_A_CADA_S;
    expect(tick(s, 1, meio).estado.canja.espera).toBeCloseTo(CANJA_A_CADA_S / 2 - 1);
  });

  it('aceitar recolhe a nota e já conta a próxima', () => {
    const s = tick(luta(), CANJA_PRIMEIRA_S + 1, meio).estado;
    const a = aceitarCanja(s);
    expect(conviteDaCanja(a)).toBeNull();
    expect(a.canja.espera).toBe(CANJA_A_CADA_S);
    expect(aceitarCanja(a)).toBe(a);
  });
});

describe('frase', () => {
  it('cabe nos passos, em ordem, com espaço entre as notas, em qualquer dificuldade', () => {
    for (const anel of [4, 8] as const)
      for (let nivel = 0; nivel <= CANJA_NIVEL_MAX; nivel++)
        for (let i = 0; i < 30; i++) {
          const f = escreverFrase(nivel, anel, sorteioDe(`${anel}-${nivel}-${i}`));
          expect(f[0].passo).toBe(0);
          expect(f.length).toBeGreaterThan(5);
          expect(f[f.length - 1].passo).toBeLessThan(PASSOS_DA_FRASE);
          for (let k = 1; k < f.length; k++) expect(f[k].passo - f[k - 1].passo).toBeGreaterThanOrEqual(2);
        }
  });

  it('julga pelo desvio e desconta quem bate em tudo', () => {
    expect([0, -0.08, 0.15, 0.3].map(julgarNota)).toEqual(['perfeita', 'perfeita', 'boa', null]);
    expect(parteDaFrase(10, 10, 0, 0)).toBe(1);
    expect(parteDaFrase(10, 10, 0, 20)).toBe(0.5);
    expect(parteDaFrase(0, 0, 0, 0)).toBe(0);
    expect([0, 0.4, 0.75, 1].map(estrelasDaCanja)).toEqual([0, 1, 2, 3]);
  });
});

describe('prêmio', () => {
  it('ouro, embalo que acaba e afinidade que fica', () => {
    const s = luta();
    const r = terminarCanja(s, 'ravi', 1);
    expect(r.estado.ouro).toBeGreaterThan(s.ouro);
    expect(multCanja(r.estado)).toBeCloseTo(1 + CANJA_DANO);
    expect(r.estado.canja.niveis.ravi).toBe(1);
    const depois = tick(r.estado, CANJA_DANO_S + 1, meio).estado;
    expect(multCanja(depois)).toBe(1);
    expect(multCanjas(depois)).toBeGreaterThan(1);
  });

  it('frase perdida não tira nada nem encurta o embalo anterior', () => {
    const s = terminarCanja(luta(), 'ravi', 1).estado;
    const r = terminarCanja(s, 'bruna', 0).estado;
    expect(r.ouro).toBe(s.ouro);
    expect(r.canja).toMatchObject({ embalo: s.canja.embalo, forca: s.canja.forca });
    expect(r.canja.niveis.bruna).toBe(0);
  });

  it('valores impossíveis viram o limite, também vindos do save', () => {
    expect(terminarCanja(luta(), 'ravi', NaN).estado.canja.forca).toBe(0);
    expect(terminarCanja(luta(), 'ravi', 1e9).estado.canja.forca).toBe(CANJA_DANO);
    const s = luta();
    Object.assign(s.canja, { espera: 1e99, convite: 1e99, heroi: 'ninguem', embalo: 1e99, forca: 1e99 });
    s.canja.niveis.kira = 999;
    const r = desserializar(serializar(s), 0);
    if (!r.ok) throw new Error('save recusado');
    expect(r.estado.canja).toMatchObject({ espera: CANJA_A_CADA_S, convite: 0, heroi: '', forca: CANJA_DANO });
    expect(r.estado.canja.niveis.kira).toBe(CANJA_NIVEL_MAX);
    expect(r.estado.canja.embalo).toBeLessThanOrEqual(CANJA_DANO_S * 2);
  });
});
