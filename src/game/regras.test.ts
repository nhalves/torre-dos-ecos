import { describe, expect, it } from 'vitest';
import { AVISO_GOLPE_S, CALOR_MAX, EXPOSTO_S, MARE_FASE_S, MARE_HABILIDADE, MELODIA_NOTAS, SUMIDO_S, TEMPO_CORRE_DANO, TEMPO_FASE_S } from './config';
import { iniciarInimigo, passoCombate, tocarInimigo, tocarSino, usarHabilidade } from './combate';
import { criarEstadoInicial } from './estado';
import { dpsEfetivo, podeUsarHabilidade } from './habilidades';
import { chefeDoAndar } from './monstros';
import { golpeAtual, naMare, regrasDoAndar } from './regras';
import type { EventoJogo, GameState } from './types';

/** Luta longa no andar pedido: vida enorme e grupo com habilidades. */
function luta(andar: number): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = andar;
  for (const id of ['bruna', 'ravi', 'lucia'] as const) s.herois[id].nivel = 20;
  iniciarInimigo(s, () => 0);
  s.combate.hp = s.combate.hpMax = 1e9;
  return s;
}

function passar(s: GameState, dt: number): EventoJogo[] {
  const ev: EventoJogo[] = [];
  passoCombate(s, dt, () => 0.5, ev);
  return ev;
}

describe('regra de cada região', () => {
  it('só o Porão não tem regra', () => {
    expect([5, 15, 30, 60, 120, 160, 250].map(regrasDoAndar)).toEqual([[], ['sumir'], ['copiar'], ['calor'], ['melodia'], ['tempo'], ['mare']]);
  });

  it('Salões: some, não recebe dano, e volta recebendo o dobro', () => {
    const s = luta(12);
    const normal = dpsEfetivo(s);
    expect(passar(s, 3).map((e) => e.tipo)).toContain('sumiu');
    expect(dpsEfetivo(s)).toBe(0);
    expect(podeUsarHabilidade(s, 'bruna')).toBe(false);
    expect(tocarInimigo(s, () => 0.9, 'perfeito').dano).toBe(0);
    const hp = s.combate.hp;
    passar(s, SUMIDO_S / 2);
    expect(s.combate.hp).toBe(hp);
    expect(passar(s, SUMIDO_S / 2).map((e) => e.tipo)).toContain('reapareceu');
    expect(dpsEfetivo(s)).toBeCloseTo(normal * 2);
    passar(s, EXPOSTO_S);
    expect(dpsEfetivo(s)).toBeCloseTo(normal);
  });

  it('Salões: o resultado não depende do tamanho do passo', () => {
    const a = luta(12);
    const b = luta(12);
    passar(a, 11);
    for (let i = 0; i < 110; i++) passar(b, 0.1);
    expect((a.combate.hpMax - a.combate.hp) / (b.combate.hpMax - b.combate.hp)).toBeCloseTo(1, 4);
  });

  it('Salões: o chefe não some durante o aviso nem trava a luta', () => {
    const s = luta(20);
    s.combate.chefeTempoRestante = 1000;
    let avisos = 0;
    for (let i = 0; i < 600; i++) {
      avisos += passar(s, 0.1).filter((e) => e.tipo === 'golpeAnunciado').length;
      if (s.combate.aviso > 0) expect(s.combate.sumido).toBe(0);
    }
    expect(avisos).toBeGreaterThanOrEqual(4);
  });

  it('Biblioteca: copia a habilidade usada e outra ação impede', () => {
    let s = luta(30 + 1);
    s = usarHabilidade(s, 'lucia', () => 0.5).estado;
    expect(s.combate.copiando).toBe('lucia');
    expect(golpeAtual(s)).toEqual({ golpe: 'escudo', nome: 'Copiando Estilhaço', quieto: false });
    const impedido = usarHabilidade(s, 'bruna', () => 0.5).estado;
    expect(impedido.combate).toMatchObject({ copiando: '', aviso: 0 });
    expect(impedido.combate.atordoado).toBeGreaterThan(0);
    expect(passar(s, AVISO_GOLPE_S).some((e) => e.tipo === 'golpeAcertou')).toBe(true);
    expect(s.combate.escudo).toBeGreaterThan(0);
    expect(s.combate.copiando).toBe('');
  });

  it('Forja: o calor sobe até o limite e o compasso esfria', () => {
    const s = luta(51);
    const frio = dpsEfetivo(s);
    passar(s, 8);
    expect(dpsEfetivo(s)).toBeLessThan(frio);
    passar(s, 60);
    expect(s.combate.calor).toBe(CALOR_MAX);
    expect(dpsEfetivo(s)).toBeCloseTo(frio * 0.6);
    expect(dpsEfetivo(tocarInimigo(s, () => 0.9, 'perfeito').estado)).toBeCloseTo(frio * 0.68);
  });

  it('Céu: a melodia na ordem fere, e a nota errada recomeça', () => {
    let s = luta(101);
    s.combate.melodia = [0, 2, 1, 1];
    s = tocarSino(s, 0).estado;
    s = tocarSino(s, 1).estado;
    expect(s.combate.melodiaFeitas).toBe(0);
    const antes = s.combate.hp;
    let ev: EventoJogo[] = [];
    for (const n of [0, 2, 1, 1]) ({ estado: s, eventos: ev } = tocarSino(s, n));
    expect(ev.some((e) => e.tipo === 'melodia')).toBe(true);
    expect(s.combate.hp).toBeLessThan(antes);
    expect(s.combate.melodia).toHaveLength(MELODIA_NOTAS);
    expect(tocarSino(s, s.combate.melodia[0]).eventos).toEqual([]); // espera antes da próxima
  });

  it('Relojoaria: correndo o grupo bate mais, arrastando o relógio do chefe anda devagar', () => {
    const s = luta(160);
    s.combate.chefeTempoRestante = 1000;
    s.combate.golpeEm = 1000;
    const corre = dpsEfetivo(s);
    expect(passar(s, TEMPO_FASE_S)).toEqual([{ tipo: 'tempoMudou', corre: false }]);
    expect(s.combate.chefeTempoRestante).toBeCloseTo(1000 - TEMPO_FASE_S);
    expect(corre / dpsEfetivo(s)).toBeCloseTo(TEMPO_CORRE_DANO);
    expect(passar(s, TEMPO_FASE_S)).toEqual([{ tipo: 'tempoMudou', corre: true }]);
    expect(s.combate.chefeTempoRestante).toBeCloseTo(1000 - TEMPO_FASE_S * 1.5);
  });

  it('Mar: a maré troca quem bate em dobro e quem tem a habilidade maior', () => {
    let s = luta(210);
    s.combate.chefeTempoRestante = null;
    expect([naMare(s, 'ravi'), naMare(s, 'bruna')]).toEqual([true, false]);
    const sozinha = structuredClone(s);
    sozinha.herois.ravi.nivel = sozinha.herois.lucia.nivel = 0;
    const antes = dpsEfetivo(sozinha);
    passar(sozinha, MARE_FASE_S);
    expect(dpsEfetivo(sozinha) / antes).toBeCloseTo(2);
    const base = usarHabilidade(s, 'bruna', () => 0.5).estado.combate.rufar;
    expect(passar(s, MARE_FASE_S).map((e) => e.tipo)).toContain('mareMudou');
    expect(naMare(s, 'bruna')).toBe(true);
    s = usarHabilidade(s, 'bruna', () => 0.5).estado;
    expect(s.combate.rufar / base).toBeCloseTo(MARE_HABILIDADE);
  });

  it('Avesso: duas regras por vez, outro par a cada dez andares, e o passo não muda a conta', () => {
    const pares = [301, 311, 321, 331, 341, 351].map((a) => regrasDoAndar(a).join('+'));
    expect(new Set(pares).size).toBe(6);
    expect(regrasDoAndar(310)).toBe(regrasDoAndar(301));
    expect(regrasDoAndar(361)).toBe(regrasDoAndar(301));
    for (const andar of [301, 311, 321, 331, 341, 351]) {
      expect(regrasDoAndar(andar)).toHaveLength(2);
      const a = luta(andar);
      const b = luta(andar);
      for (const s of [a, b]) Object.assign(s.portas, { oferta: [], caminho: Array(4).fill({ porta: '', premio: false }) });
      for (let i = 0; i < 40; i++) passar(a, 1);
      for (let i = 0; i < 400; i++) passar(b, 0.1);
      expect((a.combate.hpMax - a.combate.hp) / (b.combate.hpMax - b.combate.hp)).toBeCloseTo(1, 4);
    }
  });

  it('fora do Céu os sinos não fazem nada', () => {
    const s = luta(5);
    expect(tocarSino(s, 0).estado).toBe(s);
  });

  it('a Regente aparece no 150 e troca de golpe', () => {
    expect(chefeDoAndar(150).nome).toBe('A Regente');
    expect(chefeDoAndar(100).nome).not.toBe('A Regente');
    const s = luta(150);
    s.combate.chefeTempoRestante = 1000;
    const vistos = new Set<string>();
    for (let i = 0; i < 500; i++) {
      passar(s, 0.1);
      if (s.combate.aviso > 0) vistos.add(golpeAtual(s).nome);
    }
    expect(vistos.size).toBe(4);
  });
});
