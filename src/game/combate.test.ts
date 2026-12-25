import { describe, expect, it } from 'vitest';
import { desafiarChefe, iniciarInimigo, mudarAndar, tocarInimigo } from './combate';
import { criarEstadoInicial } from './estado';
import { TEMAS } from './data/temas';
import { aparenciaInimigo, ehAndarChefe, hpInimigo, hpMonstro, lugarDoAvesso, ouroBaseInimigo, temaDoAndar } from './monstros';
import { tick } from './tick';
import type { GameState } from './types';

const semSorte = () => 0.99;

describe('monstros', () => {
  it('HP segue 10 × 1,55^(n−1) até o andar 30 e depois 1,35 por andar', () => {
    expect(hpMonstro(1)).toBe(10);
    expect(hpMonstro(2)).toBe(16);
    expect(hpMonstro(10)).toBe(Math.round(10 * 1.55 ** 9));
    expect(hpMonstro(30)).toBe(Math.round(10 * 1.55 ** 29));
    expect(hpMonstro(35)).toBe(Math.round(10 * 1.55 ** 29 * 1.35 ** 5));
  });
  it('chefe a cada 10 andares com HP ×10 e ouro ×5', () => {
    expect(ehAndarChefe(10)).toBe(true);
    expect(ehAndarChefe(11)).toBe(false);
    expect(hpInimigo(10)).toBe(hpMonstro(10) * 10);
    expect(ouroBaseInimigo(10)).toBeCloseTo((hpMonstro(10) / 15) * 5);
    expect(ouroBaseInimigo(1)).toBe(1);
  });
  it('HP nunca vira infinito', () => {
    expect(Number.isFinite(hpMonstro(100_000))).toBe(true);
    expect(Number.isFinite(hpInimigo(100_000))).toBe(true);
  });
  it('temas por faixa', () => {
    expect(temaDoAndar(1).nome).toBe('Porão Úmido');
    expect(temaDoAndar(25).nome).toBe('Salões Esquecidos');
    expect(temaDoAndar(50).nome).toBe('Biblioteca Viva');
    expect(temaDoAndar(100).nome).toBe('Forja Rubra');
    expect(temaDoAndar(150).nome).toBe('Céu Partido');
    expect([151, 201, 301].map((a) => temaDoAndar(a).nome)).toEqual(['Relojoaria Parada', 'Mar de Dentro', 'O Avesso']);
    expect(temaDoAndar(400).nome).toBe('O Avesso do Porão');
    expect(temaDoAndar(401).nome).toBe('O Avesso dos Salões');
    expect(aparenciaInimigo(10, 0).nome).toBe('Rei Sapo');
  });
  it('cada 50 andares do Avesso são o avesso de uma região, e depois do último o primeiro volta', () => {
    expect([300, 301, 350, 351, 650, 651, 700].map((a) => lugarDoAvesso(a)?.regiao)).toEqual([undefined, null, null, 0, 5, 6, 6]);
    expect(lugarDoAvesso(701)).toEqual({ regiao: null, nome: 'O Avesso, 2ª volta' });
    expect(lugarDoAvesso(1300)?.nome).toBe('O Avesso da Biblioteca, 3ª volta');
    expect(lugarDoAvesso(1301)).toBeNull();
    // a região das regras continua a mesma, e os moradores se misturam
    expect(temaDoAndar(351).indice).toBe(temaDoAndar(301).indice);
    expect(TEMAS[0].nomes).toContain(aparenciaInimigo(351, 1).nome);
    expect(TEMAS[7].nomes).toContain(aparenciaInimigo(351, 2).nome);
    expect(TEMAS[7].nomes).toContain(aparenciaInimigo(301, 1).nome);
  });
});

function forte(s: GameState, nivel = 2000): GameState {
  s.herois.bruna.nivel = nivel;
  return s;
}

describe('combate', () => {
  it('derrota monstros, ganha ouro e sobe a cada 10', () => {
    const s = forte(criarEstadoInicial(0), 50);
    const r = tick(s, 5, semSorte);
    expect(r.estado.estatisticas.monstrosDerrotados).toBeGreaterThan(10);
    expect(r.estado.andarAtual).toBeGreaterThan(1);
    expect(r.estado.ouro).toBeGreaterThan(s.ouro);
  });
  it('sem auto-subir fica farmando no andar', () => {
    const s = forte(criarEstadoInicial(0), 50);
    s.combate.autoSubir = false;
    const r = tick(s, 10, semSorte);
    expect(r.estado.andarAtual).toBe(1);
    expect(r.estado.monstrosNoAndar).toBe(10);
  });
  it('falhar o chefe volta 1 andar e desliga o auto-subir', () => {
    const s = criarEstadoInicial(0);
    s.andarAtual = 10;
    s.andarMax = 10;
    iniciarInimigo(s);
    expect(s.combate.chefeTempoRestante).toBe(30);
    const r = tick(s, 31, semSorte);
    expect(r.estado.andarAtual).toBe(9);
    expect(r.estado.combate.autoSubir).toBe(false);
    expect(r.eventos.some((e) => e.tipo === 'chefeFalhou')).toBe(true);
    // desafiar de novo vai para o chefe
    const d = desafiarChefe(r.estado);
    expect(d.andarAtual).toBe(10);
    expect(d.combate.chefeTempoRestante).toBe(30);
  });
  it('vencer o chefe sobe de andar', () => {
    const s = forte(criarEstadoInicial(0), 400);
    s.andarAtual = 10;
    s.andarMax = 10;
    iniciarInimigo(s);
    const r = tick(s, 5, semSorte);
    expect(r.estado.andarAtual).toBeGreaterThan(10);
    expect(r.estado.estatisticas.chefesDerrotados).toBe(1);
  });
  it('toque causa dano e pode derrotar', () => {
    const s = criarEstadoInicial(0);
    const r = tocarInimigo(s, semSorte);
    expect(r.dano).toBeCloseTo(1.25);
    expect(r.estado.combate.hp).toBeCloseTo(10 - 1.25);
    expect(r.estado.estatisticas.toques).toBe(1);
    s.combate.hp = 1;
    expect(tocarInimigo(s, semSorte).estado.estatisticas.monstrosDerrotados).toBe(1);
  });
  it('navegar entre andares alcançados', () => {
    const s = criarEstadoInicial(0);
    s.andarAtual = 5;
    s.andarMax = 5;
    const a = mudarAndar(s, -1);
    expect(a.andarAtual).toBe(4);
    expect(a.combate.autoSubir).toBe(false);
    expect(mudarAndar(s, 1)).toBe(s);
    expect(mudarAndar(a, 1).andarAtual).toBe(5);
  });
  it('tick com dt inválido não muda nada', () => {
    const s = criarEstadoInicial(0);
    expect(tick(s, NaN).estado).toBe(s);
    expect(tick(s, -1).estado).toBe(s);
  });
});
