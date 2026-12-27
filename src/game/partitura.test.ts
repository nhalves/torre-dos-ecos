import { describe, expect, it } from 'vitest';
import { passoCombate, tocarInimigo } from './combate';
import { BONUS_RONDA, NIVEIS_PARA_SOLO, SEGUNDOS_NOTA_CHEIA } from './config';
import { IDS_HEROIS } from './data/herois';
import { criarEstadoInicial } from './estado';
import { enviarExpedicao } from './expedicoes';
import { dpsEfetivo } from './habilidades';
import { calcularDPS, lutando } from './herois';
import { multEcos } from './multiplicadores';
import { calcularGanhosOffline } from './offline';
import { comprarNo, custoNo, ecosAcumulados, ecosGastos, podeComprarNo, refazerPartitura, travaDoNo } from './partitura';
import { prestigiar } from './prestigio';
import { desserializar } from './save';
import type { GameState } from './types';

function comEcos(n: number): GameState {
  const s = criarEstadoInicial(0);
  s.ecos = n;
  for (const id of IDS_HEROIS) s.herois[id].nivel = 5;
  return s;
}

describe('partitura do Sino', () => {
  it('gastar Ecos nunca enfraquece o grupo', () => {
    let s = comEcos(60);
    for (const id of ['furia', 'furia', 'furia', 'ganancia', 'paciencia', 'sorte'] as const) {
      const depois = comprarNo(s, id);
      expect(depois).not.toBe(s);
      expect(multEcos(depois)).toBeCloseTo(multEcos(s));
      expect(calcularDPS(depois)).toBeGreaterThanOrEqual(calcularDPS(s) * 0.999999);
      s = depois;
    }
    expect(ecosAcumulados(s)).toBe(60);
  });

  it('custo dobra a cada nível e respeita os limites', () => {
    expect([0, 1, 2, 3].map((n) => custoNo('furia', n))).toEqual([1, 2, 4, 8]);
    expect(custoNo('ouvido', 1)).toBe(4);
    let s = comEcos(100);
    for (let i = 0; i < 10; i++) s = comprarNo(s, 'paciencia');
    expect(s.arvoreEcos.paciencia).toBe(4);
    expect(s.ecos).toBe(85);
    const pobre = { ...s, ecos: 0 };
    expect(comprarNo(pobre, 'furia')).toBe(pobre);
  });

  it('solo abre com níveis no caminho, e só um soa por vez', () => {
    let s = comEcos(300);
    expect(travaDoNo(s, 'ronda')).toEqual({ tipo: 'niveis', faltam: NIVEIS_PARA_SOLO });
    s.arvoreEcos.paciencia = 4;
    s.arvoreEcos.sonho = 1;
    s.arvoreEcos.sorte = 5;
    expect(podeComprarNo(s, 'ronda')).toBe(true);
    s = comprarNo(s, 'ronda');
    expect(travaDoNo(s, 'caravana')).toEqual({ tipo: 'outroSolo', ids: ['ronda'] });
    expect(comprarNo(s, 'caravana')).toBe(s);
  });

  it('refazer devolve tudo, uma vez por subida', () => {
    let s = comEcos(20);
    s = comprarNo(comprarNo(s, 'furia'), 'embalo');
    s = refazerPartitura(s);
    expect(s.ecos).toBe(20);
    expect(ecosGastos(s)).toBe(0);
    s = comprarNo(s, 'sorte');
    expect(refazerPartitura(s)).toBe(s);
    s.andarMax = 30;
    expect(refazerPartitura(prestigiar(s, 0)).arvoreEcos.sorte).toBe(0);
  });

  it('save antigo mantém as notas compradas e volta a contar os Ecos gastos', () => {
    const { partituraRefeita: _, ...velho } = criarEstadoInicial(0);
    const texto = JSON.stringify({ ...velho, versaoSave: 6, ecos: 16, arvoreEcos: { ganancia: 3, furia: 3, paciencia: 2, heranca: 1, salto: 2, sorte: 0 } });
    const r = desserializar(texto, 0);
    if (!r.ok) throw new Error(r.motivo);
    expect(r.estado.arvoreEcos).toMatchObject({ ganancia: 3, furia: 3, paciencia: 2, heranca: 1, salto: 2, sorte: 0, pulso: 0, ronda: 0 });
    expect(ecosAcumulados(r.estado)).toBe(16 + 7 + 7 + 3 + 1 + 3);
    expect(r.estado.partituraRefeita).toBe(false);
  });

  it('Nota cheia solta um golpe no décimo acerto seguido', () => {
    let s = comEcos(0);
    s.arvoreEcos.notaCheia = 1;
    s.combate.hp = s.combate.hpMax = 1e12;
    for (let i = 1; i <= 10; i++) {
      const r = tocarInimigo(s, () => 0.5, 'perfeito');
      s = r.estado;
      const golpe = r.eventos.find((e) => e.tipo === 'notaCheia');
      if (i < 10) expect(golpe).toBeUndefined();
      else expect(golpe).toMatchObject({ dano: expect.closeTo(dpsEfetivo(s) * SEGUNDOS_NOTA_CHEIA, 3) });
    }
  });

  it('Ronda aquece sem toques, some ao tocar e vale fora do jogo', () => {
    let s = comEcos(0);
    s.combate.hp = s.combate.hpMax = 1e12;
    const semRonda = calcularGanhosOffline(s, 3600).abates;
    s.arvoreEcos.ronda = 1;
    const base = calcularDPS(s);
    passoCombate(s, 14, () => 0.5, []);
    expect(dpsEfetivo(s)).toBeCloseTo(base);
    passoCombate(s, 2, () => 0.5, []);
    expect(dpsEfetivo(s)).toBeCloseTo(base * (1 + BONUS_RONDA));
    expect(s.combate.hp).toBeCloseTo(1e12 - base * (16 + BONUS_RONDA), 1);
    s = tocarInimigo(s, () => 0.5).estado;
    expect(dpsEfetivo(s)).toBeCloseTo(base);
    expect(calcularGanhosOffline(s, 3600).abates).toBeGreaterThanOrEqual(semRonda);
  });

  it('Caravana soma dano por quem está em viagem', () => {
    const s = comEcos(0);
    s.andarMax = s.estatisticas.andarMaxHistorico = 32;
    const sem = enviarExpedicao(s, 'rio', 'icaro');
    expect(calcularDPS(sem)).toBeCloseTo(calcularDPS(s));
    s.arvoreEcos.caravana = 1;
    const com = enviarExpedicao(s, 'rio', 'icaro');
    expect(lutando(com, 'icaro')).toBe(true);
    expect(calcularDPS(com)).toBeCloseTo(calcularDPS(s) * 1.15);
  });
});
