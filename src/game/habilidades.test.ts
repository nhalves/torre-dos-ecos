import { describe, expect, it } from 'vitest';
import { iniciarInimigo, tocarInimigo, usarHabilidade } from './combate';
import { compassoAtivo, julgarToque } from './compasso';
import { criarEstadoInicial } from './estado';
import { dpsEfetivo } from './habilidades';
import { calcularDPS, danoToque } from './herois';
import { tick } from './tick';
import type { GameState, HeroiId } from './types';

const semSorte = () => 0.99;
const HP = 1e15;

/** Grupo inteiro no nível 10, contra um inimigo que não cai. */
function luta(andar = 5): GameState {
  const s = criarEstadoInicial(0);
  for (const id of Object.keys(s.herois) as HeroiId[]) s.herois[id].nivel = 10;
  s.andarAtual = s.andarMax = andar;
  iniciarInimigo(s);
  s.combate.hp = s.combate.hpMax = HP;
  return s;
}

describe('compasso', () => {
  it('julga pelo momento do toque', () => {
    expect(julgarToque(0)).toBe('perfeito');
    expect(julgarToque(-0.13)).toBe('perfeito');
    expect(julgarToque(0.13)).toBe('perfeito');
    expect(julgarToque(-0.3)).toBe('cedo');
    expect(julgarToque(0.3)).toBe('normal');
    expect(julgarToque(-0.7)).toBe('normal');
    expect(julgarToque(NaN)).toBe('normal');
  });
  it('acerto vale 6 toques e a sequência aumenta até o dobro', () => {
    let s = luta();
    s.estatisticas.andarMaxHistorico = 999; // sem proeza neste andar
    const base = danoToque(s);
    const r = tocarInimigo(s, semSorte, 'perfeito');
    expect(r.critico).toBe(true);
    expect(r.dano).toBeCloseTo(base * 6);
    s = r.estado;
    for (let i = 0; i < 30; i++) s = tocarInimigo(s, semSorte, 'perfeito').estado;
    expect(tocarInimigo(s, semSorte, 'perfeito').dano).toBeCloseTo(base * 12);
    expect(s.estatisticas).toMatchObject({ perfeitos: 31, melhorSequencia: 31 });
  });
  it('tocar cedo ou parar de acertar perde a sequência', () => {
    const s = tocarInimigo(luta(), semSorte, 'perfeito').estado;
    expect(tocarInimigo(s, semSorte, 'cedo').estado.combate.sequencia).toBe(0);
    expect(tick(s, 4, semSorte).estado.combate.sequencia).toBe(1);
    expect(tick(s, 6, semSorte).estado.combate.sequencia).toBe(0);
  });
  it('o anel some quando os monstros caem rápido demais', () => {
    const s = luta();
    expect(compassoAtivo(s)).toBe(true);
    s.combate.hpMax = calcularDPS(s) * 0.5;
    expect(compassoAtivo(s)).toBe(false);
  });
});

describe('habilidades', () => {
  const dano = (s: GameState, seg: number) => HP - tick(s, seg, semSorte).estado.combate.hp;

  it('só a partir do nível 10 e com recarga', () => {
    const s = luta();
    s.herois.bruna.nivel = 9;
    expect(usarHabilidade(s, 'bruna').estado).toBe(s);
    s.herois.bruna.nivel = 10;
    const r = usarHabilidade(s, 'bruna').estado;
    expect(r.recargas.bruna).toBe(60);
    expect(usarHabilidade(r, 'bruna').estado).toBe(r);
    expect(tick(r, 60, semSorte).estado.recargas.bruna).toBe(0);
  });
  it('Rufar dobra o dano do grupo por exatamente 8 s', () => {
    const s = luta();
    const dps = calcularDPS(s);
    expect(dano(usarHabilidade(s, 'bruna').estado, 20) / dps).toBeCloseTo(28, 3);
  });
  it('Nota certeira torna tudo crítico; Estilhaço soma 50%', () => {
    const s = luta();
    expect(dpsEfetivo(usarHabilidade(s, 'ravi').estado)).toBeCloseTo((calcularDPS(s) * 3) / 1.1);
    expect(dpsEfetivo(usarHabilidade(s, 'lucia').estado)).toBeCloseTo(calcularDPS(s) * 1.5);
  });
  it('Coro só funciona contra chefe e soma 8 s', () => {
    expect(usarHabilidade(luta(), 'tome').eventos).toHaveLength(0);
    expect(usarHabilidade(luta(10), 'tome').estado.combate.chefeTempoRestante).toBe(43);
  });
  it('Dedo leve dá 10 vezes o ouro de um único monstro', () => {
    const s = luta();
    s.combate.hp = 1;
    const normal = tocarInimigo(s, semSorte).estado.ouro - s.ouro;
    const r = tocarInimigo(usarHabilidade(s, 'kira').estado, semSorte).estado;
    expect(r.ouro - s.ouro).toBeCloseTo(normal * 10);
    expect(r.combate.dedoLeve).toBe(0);
  });
  it('Alvorada vale 30 s de dano e pode derrotar', () => {
    const s = luta();
    expect(HP - usarHabilidade(s, 'icaro').estado.combate.hp).toBeCloseTo(calcularDPS(s) * 30, 0);
    s.combate.hp = 1;
    expect(usarHabilidade(s, 'icaro').estado.estatisticas.monstrosDerrotados).toBe(1);
  });
  it('no automático usa sozinho, com 70% da força, e nunca com ele desligado', () => {
    const s = luta(10);
    expect(tick(s, 5, semSorte).estado.estatisticas.habilidadesUsadas).toBe(0);
    s.configuracoes.habilidadesAuto = true;
    const r = tick(s, 0.1, semSorte).estado;
    expect(r.estatisticas.habilidadesUsadas).toBe(5); // guarda uma para o golpe
    expect(r.combate.rufar).toBeCloseTo(5.5, 5);
    expect(tick(s, 7, semSorte).estado.estatisticas.golpesInterrompidos).toBe(1);
  });
});

describe('golpes dos chefes', () => {
  it('anuncia aos 6 s e, sem reação, acerta 3 s depois', () => {
    const s = luta(10); // Rei Sapo: engole 3 s
    const a = tick(s, 6.5, semSorte);
    expect(a.eventos.map((e) => e.tipo)).toContain('golpeAnunciado');
    expect(a.estado.combate.aviso).toBeCloseTo(2.5);
    const b = tick(a.estado, 2.5, semSorte);
    expect(b.eventos.map((e) => e.tipo)).toContain('golpeAcertou');
    expect(b.estado.combate.chefeTempoRestante).toBeCloseTo(35 - 9 - 3);
  });
  it('um acerto no compasso ou uma habilidade interrompe e atordoa', () => {
    const s = tick(luta(10), 7, semSorte).estado;
    expect(tocarInimigo(s, semSorte).estado.combate.aviso).toBeGreaterThan(0);
    for (const r of [tocarInimigo(s, semSorte, 'perfeito').estado, usarHabilidade(s, 'tome').estado]) {
      expect(r.combate.aviso).toBe(0);
      expect(r.combate.atordoado).toBe(3);
      expect(dpsEfetivo(r)).toBeCloseTo(calcularDPS(r, true) * 1.5);
      expect(r.estatisticas.golpesInterrompidos).toBe(1);
    }
  });
  it('escudo, cura e silêncio fazem o que o aviso diz', () => {
    const escudo = tick(luta(20), 9.1, semSorte).estado;
    expect(dpsEfetivo(escudo)).toBeCloseTo(calcularDPS(escudo, true) * 0.5);
    const s = luta(40);
    s.recargas.bruna = 50;
    expect(tick(s, 9, semSorte).estado.recargas.bruna).toBeCloseTo(41 + 8);
    const c = luta(60); // Mestre da Forja
    c.combate.hp = HP / 2;
    expect(tick(c, 9, semSorte).estado.combate.hp).toBeGreaterThan(HP * 0.55);
  });
  it('passos pequenos ou grandes dão o mesmo resultado', () => {
    // o primeiro passo entrega as conquistas, que também mudam o dano
    const s = usarHabilidade(tick(luta(10), 0.01, semSorte).estado, 'bruna').estado;
    let a = s;
    for (let i = 0; i < 200; i++) a = tick(a, 0.1, semSorte).estado;
    const b = tick(s, 20, semSorte).estado;
    expect((HP - a.combate.hp) / (HP - b.combate.hp)).toBeCloseTo(1, 4);
    expect(a.combate.chefeTempoRestante).toBeCloseTo(b.combate.chefeTempoRestante!, 5);
  });
});
