import { describe, expect, it } from 'vitest';
import { VERSAO_SAVE } from './config';
import { agirSozinho, gastarLiberado, gastarOuro } from './automatico';
import { criarEstadoInicial } from './estado';
import { comprarHeroiAteMarco, ofertaHeroi, ofertaHeroiAteMarco } from './herois';
import { migrar } from './save';
import { criarTentativa } from './semana';
import { melhorCompra } from './sugestao';
import { tick } from './tick';
import type { EventoJogo, GameState, Item } from './types';

const arma = (id: string, andar: number, melhoria = 0): Item => ({ id, nome: 'Espada', slot: 'arma', raridade: 'raro', andar, melhoria, novo: true });

/** Um grupo que já tocou o Sino, com algum ouro. */
function veterano(ouro = 1e6): GameState {
  const s = criarEstadoInicial(0);
  s.estatisticas.prestigios = 1;
  s.herois.bruna.nivel = 30;
  s.herois.ravi.nivel = 10;
  s.ouro = ouro;
  return s;
}

describe('marcos dos heróis na melhor compra', () => {
  it('vai direto ao marco que dobra o dano de quem mais bate', () => {
    const s = veterano();
    s.herois.bruna.nivel = 95;
    s.herois.ravi.nivel = 60;
    s.construcoes = { fogueira: 60, horta: 60, mina: 60, ferraria: 60, mercado: 60, biblioteca: 60 };
    s.ouro = ofertaHeroiAteMarco(s, 'bruna')!.custo * 1.05;
    expect(melhorCompra(s)).toMatchObject({ tipo: 'heroi', id: 'bruna', ateMarco: true, quantidade: 5, podeComprar: true });
    const r = comprarHeroiAteMarco(s, 'bruna');
    expect(r.herois.bruna.nivel).toBe(100);
    expect(r.ouro).toBeGreaterThanOrEqual(0);
    expect(r.estatisticas.niveisComprados).toBe(s.estatisticas.niveisComprados + 5);
  });

  it('sem ouro para o marco inteiro, não finge que cabe', () => {
    const s = veterano();
    s.herois.bruna.nivel = 90;
    s.ouro = ofertaHeroiAteMarco(s, 'bruna')!.custo * 0.9;
    expect(comprarHeroiAteMarco(s, 'bruna')).toBe(s);
    const r = melhorCompra(s)!;
    expect(r.tipo === 'heroi' && r.id === 'bruna' && r.ateMarco === true).toBe(false);
    expect(r.custo).toBeLessThanOrEqual(s.ouro);
  });

  it('no máximo, não compra menos do que o ouro paga', () => {
    const s = veterano(1e12);
    const r = melhorCompra(s, 'max')!;
    if (r.tipo === 'heroi') expect(r.quantidade).toBe(ofertaHeroi(s, r.id, 'max').quantidade);
  });

  it('quem ainda não entrou no grupo não tem marco', () => {
    expect(ofertaHeroiAteMarco(veterano(), 'icaro')).toBeNull();
  });
});

describe('gastar ouro sozinho', () => {
  it('abre com o primeiro Sino, e vale na torre da semana', () => {
    const s = criarEstadoInicial(0);
    expect(gastarLiberado(s)).toBe(false);
    s.configuracoes.gastarSozinho = true;
    s.ouro = 1e4;
    expect(agirSozinho(s, [])).toBe(s);
    expect(gastarLiberado(veterano())).toBe(true);
    const refundido = criarEstadoInicial(0);
    refundido.metal.refundicoes = 1;
    expect(gastarLiberado(refundido)).toBe(true);
    expect(gastarLiberado(criarTentativa(veterano(), 2970))).toBe(true);
  });

  it('desligado, o jogo não gasta nada', () => {
    const s = veterano();
    const r = tick(s, 3, () => 0.5).estado;
    expect(r.herois.bruna.nivel).toBe(30);
    expect(r.ouro).toBeGreaterThanOrEqual(s.ouro);
  });

  it('ligado, gasta uma vez por segundo e nunca fica devendo', () => {
    let s = veterano();
    s.configuracoes.gastarSozinho = true;
    s = tick(s, 0.4, () => 0.5).estado;
    expect(s.estatisticas.niveisComprados).toBe(0);
    for (let i = 0; i < 100; i++) {
      s = tick(s, 0.5, () => 0.5).estado;
      expect(s.ouro).toBeGreaterThanOrEqual(0);
    }
    expect(s.estatisticas.niveisComprados).toBeGreaterThan(0);
    expect(s.ouro).toBeLessThan(1e6);
  });

  it('com a luta parada, espera', () => {
    const s = veterano();
    s.configuracoes.gastarSozinho = true;
    expect(tick(s, 2, () => 0.5, true).estado.estatisticas.niveisComprados).toBe(0);
  });

  it('avisa quando chama um herói novo', () => {
    const s = veterano(1e9);
    s.herois.ravi.nivel = 0;
    const eventos: EventoJogo[] = [];
    let r = s;
    for (let i = 0; i < 10; i++) r = gastarOuro(r, eventos);
    expect(r.herois.ravi.nivel).toBeGreaterThan(0);
    expect(eventos).toContainEqual({ tipo: 'recrutou', id: 'ravi' });
  });

  it('esvazia um bolso enorme em poucos segundos, sem número inválido', () => {
    let s = veterano(1e200);
    for (let i = 0; i < 20; i++) s = gastarOuro(s);
    expect(Number.isFinite(s.ouro)).toBe(true);
    expect(s.ouro).toBeGreaterThanOrEqual(0);
    expect(s.ouro).toBeLessThan(1e198);
  });
});

describe('equipar sozinho', () => {
  it('veste a peça melhor, leva as melhorias e não desmonta nada', () => {
    const s = veterano(0);
    s.herois.bruna.equip.arma = arma('velha', 5, 2);
    s.inventario = [arma('nova', 40), arma('ruim', 1)];
    expect(tick(s, 1, () => 0.99).estado.herois.bruna.equip.arma!.id).toBe('velha');
    s.configuracoes.equiparSozinho = true;
    const r = agirSozinho(s, []);
    expect(r.herois.bruna.equip.arma!.id).toBe('nova');
    const pecas = [...r.inventario, ...Object.values(r.herois).flatMap((h) => Object.values(h.equip))].filter((i) => i !== null).map((i) => i.id).sort();
    expect(pecas).toEqual(['nova', 'ruim', 'velha']);
    expect(agirSozinho(r, [])).toBe(r);
  });
});

it('um save da versão 29 abre com os dois desligados', () => {
  const s = structuredClone(criarEstadoInicial(0)) as unknown as Record<string, unknown>;
  s.versaoSave = 29;
  expect(migrar(s).versaoSave).toBe(VERSAO_SAVE);
  expect(criarEstadoInicial(0).configuracoes).toMatchObject({ equiparSozinho: false, gastarSozinho: false });
});
