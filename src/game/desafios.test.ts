import { describe, expect, it } from 'vitest';
import { comprarConstrucao } from './acampamento';
import { passoCombate, usarHabilidade } from './combate';
import { VERSAO_SAVE } from './config';
import { CONSTRUCOES } from './data/construcoes';
import { DESAFIOS } from './data/desafios';
import { CENAS, VOZES } from './data/regente';
import { conferirDesafio, desistirDoDesafio, finalVisto, proximaMeta } from './desafios';
import { limiteDoEco } from './ecoAnterior';
import { criarEstadoInicial } from './estado';
import { calcularDPS, comprarNiveisHeroi, tempoChefe } from './herois';
import { iniciarInimigo } from './combate';
import { multEcos } from './multiplicadores';
import { ecosAoPrestigiar, prestigiar } from './prestigio';
import { desserializar, serializar } from './save';
import { melhorCompra } from './sugestao';
import type { DesafioId, EventoJogo, GameState, HeroiId } from './types';

function pronto(andar = 240): GameState {
  const s = criarEstadoInicial(0);
  for (const id of Object.keys(s.herois) as HeroiId[]) s.herois[id].nivel = 100;
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  s.cenas = CENAS.map((c) => c.id);
  s.vozes = VOZES.length;
  s.ouro = 1e30;
  s.ecos = 50;
  return s;
}

/** Derrota o inimigo do andar atual de uma vez. */
function vencer(s: GameState): EventoJogo[] {
  const ev: EventoJogo[] = [];
  s.combate.espera = 0;
  iniciarInimigo(s, () => 0.5);
  s.combate.hp = 1e-6;
  s.combate.espera = 0;
  passoCombate(s, 0.01, () => 0.5, ev);
  return ev;
}

describe('vozes e final', () => {
  it('cada vitória sobre a Regente devolve uma voz, na ordem, e a sexta abre o final', () => {
    const s = pronto(150);
    s.vozes = 0;
    s.cenas = CENAS.filter((c) => c.id !== 'verdade').map((c) => c.id);
    const ev = vencer(s);
    expect(ev.some((e) => e.tipo === 'cena' && e.id === 'verdade')).toBe(true);
    expect(ev).toContainEqual({ tipo: 'voz', id: 'bruna' });
    for (const [i, v] of VOZES.slice(1).entries()) {
      // só ela aparece do 150 ao 300; quem não terminou ali a reencontra na próxima subida
      s.andarAtual = s.andarMax = [200, 250, 300, 150, 200][i];
      expect(finalVisto(s)).toBe(false);
      expect(vencer(s)).toContainEqual({ tipo: 'voz', id: v.heroi });
    }
    expect(finalVisto(s)).toBe(true);
    s.andarAtual = s.andarMax = 600;
    expect(vencer(s).some((e) => e.tipo === 'voz')).toBe(false);
  });

  it('voltar ao mesmo andar na mesma subida não devolve outra voz', () => {
    const s = pronto(150);
    s.vozes = 0;
    vencer(s);
    s.andarAtual = 150;
    expect(vencer(s).some((e) => e.tipo === 'voz')).toBe(false);
    expect(s.vozes).toBe(1);
  });

  it('outros chefes não devolvem voz, e cada voz soma 10% de dano', () => {
    const s = pronto(160);
    s.vozes = 0;
    expect(vencer(s).some((e) => e.tipo === 'voz')).toBe(false);
    const antes = calcularDPS(s);
    s.vozes = 3;
    expect(calcularDPS(s) / antes).toBeCloseTo(1.3);
  });
});

describe('desafios da praça', () => {
  const comecar = (id: DesafioId) => prestigiar(pronto(), 0, [], Math.random, id);

  it('só começa depois do final', () => {
    const s = pronto();
    s.vozes = 5;
    expect(prestigiar(s, 0, [], Math.random, 'tres')).toBe(s);
    expect(comecar('tres').desafio).toBe('tres');
  });

  it('meta cumprida vale na hora, uma vez só, e pode pular várias', () => {
    const s = comecar('tres');
    const [a, b] = DESAFIOS.find((d) => d.id === 'tres')!.metas;
    s.andarMax = b;
    const ev: EventoJogo[] = [];
    conferirDesafio(s, ev);
    expect(ev).toEqual([{ tipo: 'desafio', id: 'tres', meta: a }, { tipo: 'desafio', id: 'tres', meta: b }]);
    conferirDesafio(s, ev);
    expect(ev).toHaveLength(2);
    expect(s.desafiosFeitos.tres).toBe(2);
  });

  it('desafio completo não recomeça', () => {
    const s = pronto();
    s.desafiosFeitos.tres = 3;
    expect(proximaMeta(s, 'tres')).toBeNull();
    expect(prestigiar(s, 0, [], Math.random, 'tres')).toBe(s);
  });

  it('Três vozes: os outros não entram, nem pela melhor compra', () => {
    const s = comecar('tres');
    s.ouro = 1e12;
    expect(comprarNiveisHeroi(s, 'tome', 1)).toBe(s);
    expect(comprarNiveisHeroi(s, 'ravi', 1).herois.ravi.nivel).toBe(1);
    s.herois.ravi.nivel = s.herois.lucia.nivel = 1;
    const sug = melhorCompra(s);
    expect(sug?.tipo === 'heroi' && ['tome', 'kira', 'icaro'].includes(sug.id)).toBe(false);
  });

  it('Sem solos: habilidades não saem', () => {
    const s = pronto();
    s.desafio = 'silencio';
    iniciarInimigo(s);
    expect(usarHabilidade(s, 'bruna').eventos).toHaveLength(0);
    s.desafio = '';
    expect(usarHabilidade(s, 'bruna').eventos.length).toBeGreaterThan(0);
  });

  it('Dobrado: metade do tempo', () => {
    const s = pronto();
    const normal = tempoChefe(s);
    s.desafio = 'pressa';
    expect(tempoChefe(s)).toBeCloseTo(normal / 2);
  });

  it('Mãos vazias, Longe de casa e Primeira vez tiram o que prometem', () => {
    const s = pronto();
    const sem = calcularDPS(s);
    s.herois.bruna.equip.arma = { id: 'x', nome: 'x', slot: 'arma', raridade: 'lendario', andar: 100, melhoria: 0, novo: false };
    expect(calcularDPS(s)).toBeGreaterThan(sem);
    s.desafio = 'maos';
    expect(calcularDPS(s)).toBeCloseTo(sem, -3);
    s.desafio = 'longe';
    for (const c of CONSTRUCOES) expect(comprarConstrucao(s, c.id, 1)).toBe(s);
    expect(melhorCompra(s)?.tipo).toBe('heroi');
    expect(multEcos(s)).toBeGreaterThan(1);
    s.desafio = 'primeira';
    expect(multEcos(s)).toBe(1);
  });

  it('o eco anterior fica de fora e não é trocado por um grupo mais fraco', () => {
    const s = comecar('silencio');
    expect(s.ecoAnterior.andar).toBe(240);
    expect(limiteDoEco(s)).toBe(0);
    s.andarMax = 100;
    const d = prestigiar(s, 0);
    expect(d.desafio).toBe('');
    expect(d.ecoAnterior.andar).toBe(240);
    expect(limiteDoEco(d)).toBeGreaterThan(0);
  });

  it('desistir tira a regra e mantém a subida e as metas', () => {
    const s = comecar('pressa');
    s.andarMax = 90;
    s.desafiosFeitos.pressa = 1;
    const d = desistirDoDesafio(s);
    expect([d.desafio, d.andarMax, d.desafiosFeitos.pressa]).toEqual(['', 90, 1]);
  });

  it('os prêmios valem fora do desafio', () => {
    const s = pronto();
    const [dps, tempo, ecos] = [calcularDPS(s), tempoChefe(s), ecosAoPrestigiar(s)];
    s.desafiosFeitos = { tres: 1, silencio: 1, pressa: 1, maos: 1, longe: 1, primeira: 1 };
    expect(calcularDPS(s) / dps).toBeCloseTo(1.1);
    expect(tempoChefe(s)).toBe(tempo + 1);
    expect(ecosAoPrestigiar(s)).toBeGreaterThan(ecos);
  });
});

describe('save v9', () => {
  const v8 = (recorde: number, cenas: string[]) => {
    const { vozes: _v, desafio: _d, desafiosFeitos: _f, ...velho } = pronto(60);
    return JSON.stringify({ ...velho, cenas, versaoSave: 8, estatisticas: { ...velho.estatisticas, andarMaxHistorico: recorde } });
  };
  const vozes = (t: string) => {
    const r = desserializar(t, 0);
    if (!r.ok) throw new Error(r.motivo);
    expect(r.estado.versaoSave).toBe(VERSAO_SAVE);
    return r.estado.vozes;
  };

  it('quem já venceu a Regente recebe vozes, mas nunca o final pronto', () => {
    expect(vozes(v8(120, ['voz']))).toBe(0);
    expect(vozes(v8(151, ['verdade']))).toBe(1);
    expect(vozes(v8(200, ['verdade']))).toBe(1);
    expect(vozes(v8(201, ['verdade']))).toBe(2);
    expect(vozes(v8(900, ['verdade']))).toBe(VOZES.length - 1);
  });

  it('guarda o desafio em andamento e recusa um que não existe', () => {
    const s = pronto();
    s.desafio = 'longe';
    s.desafiosFeitos.longe = 2;
    const r = desserializar(serializar(s), 0);
    expect(r.ok && [r.estado.desafio, r.estado.desafiosFeitos.longe]).toEqual(['longe', 2]);
    const ruim = desserializar(JSON.stringify({ ...s, desafio: 'xyz', desafiosFeitos: { longe: 99 } }), 0);
    expect(ruim.ok && [ruim.estado.desafio, ruim.estado.desafiosFeitos.longe]).toEqual(['', 3]);
  });
});
