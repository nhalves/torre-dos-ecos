import { describe, expect, it } from 'vitest';
import { fundir } from './bancada';
import { passoCombate, usarHabilidade } from './combate';
import { ANDAR_TIMBRES, TIMBRE_COPIAS } from './config';
import { IDS_HEROIS } from './data/herois';
import { TIMBRE_POR_ID, TIMBRES, timbresDo } from './data/timbres';
import { criarEstadoInicial } from './estado';
import { recargaDaHabilidade } from './habilidades';
import { tempoChefe } from './herois';
import { desmontar } from './itens';
import { desserializar, serializar } from './save';
import { forcaDoTimbre, grauDoTimbre, gravarTimbre, precoDeGravar, proximoGrau, timbreDaPeca, timbreDoHeroi } from './timbres';
import type { GameState, Item, Raridade, Slot, TimbreId } from './types';

let n = 1000;
const peca = (raridade: Raridade, slot: Slot): Item => ({ id: `i${n++}`, nome: 'Espada de Ferro', slot, raridade, andar: 100, melhoria: 0, novo: false });

const abrir = (texto: string): GameState => {
  const r = desserializar(texto);
  if (!r.ok) throw new Error('save recusado');
  return r.estado;
};

function comTimbre(id: TimbreId, raridade: Raridade = 'epico'): Item {
  for (;;) {
    const p = peca(raridade, TIMBRE_POR_ID[id].slot);
    if (timbreDaPeca(p) === id) return p;
  }
}

/** Grupo contra um chefe que não cai, com o timbre no Ícaro. */
function luta(id?: TimbreId): GameState {
  const s = criarEstadoInicial(0);
  for (const h of IDS_HEROIS) s.herois[h].nivel = 50;
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = s.metal.recorde = 100;
  s.combate.hp = s.combate.hpMax = 1e200;
  s.combate.chefeTempoRestante = 30;
  s.combate.golpeEm = 99;
  s.refroes.estreia = false;
  s.refroes.recorde = 1e6;
  s.fragmentos = 1e6;
  if (id) s.herois.icaro.equip[TIMBRE_POR_ID[id].slot] = comTimbre(id);
  return s;
}

describe('timbres', () => {
  it('só peças Épicas e Lendárias trazem um, sempre o mesmo e do tipo certo', () => {
    for (const slot of ['arma', 'armadura', 'amuleto'] as const) {
      expect(timbreDaPeca(peca('raro', slot))).toBeNull();
      const vistos = new Set<string>();
      for (let i = 0; i < 90; i++) {
        const p = peca('lendario', slot);
        const id = timbreDaPeca(p)!;
        expect(timbreDaPeca({ ...p, melhoria: 9 })).toBe(id);
        vistos.add(id);
      }
      expect([...vistos].sort()).toEqual(timbresDo(slot).map((x) => x.id).sort());
    }
  });

  it('desmontar e fundir guardam o timbre; a Lendária vale cinco', () => {
    let s = luta();
    const a = comTimbre('troco');
    const b = comTimbre('troco', 'lendario');
    s.inventario = [a, b];
    s = desmontar(s, a.id);
    expect(s.timbres.troco).toBe(1);
    s = desmontar(s, b.id);
    expect(s.timbres.troco).toBe(6);
    s = luta();
    for (const h of IDS_HEROIS) for (const slot of ['arma', 'armadura', 'amuleto'] as const) s.herois[h].equip[slot] = { ...peca('lendario', slot), andar: 900 };
    s.inventario = Array.from({ length: 5 }, () => ({ ...comTimbre('canto'), andar: 1 }));
    expect(fundir(s, 'epico', 'arma', () => 0.5).estado.timbres.canto).toBe(5);
  });

  it('sobe de grau com as cópias, e cada grau é mais forte', () => {
    const s = luta('marcato');
    expect(grauDoTimbre(s, 'marcato')).toBe(1);
    TIMBRE_COPIAS.forEach((copias, i) => {
      s.timbres.marcato = copias;
      expect(grauDoTimbre(s, 'marcato')).toBe(i + 1);
      expect(forcaDoTimbre(s, 'icaro', 'marcato')).toBe(TIMBRE_POR_ID.marcato.forca[i]);
    });
    expect(proximoGrau(s, 'marcato')).toBeNull();
    for (const x of TIMBRES) for (let i = 1; i < 5; i++) expect(x.forca[i]).toBeGreaterThan(x.forca[i - 1]);
  });

  it('gravar cobra fragmentos, vale por cima da peça e fica quando ela muda', () => {
    const s = luta('marcato');
    expect(gravarTimbre(s, 'icaro', 'repique')).toBe(s); // ainda não guardou nenhum
    s.timbres.repique = 1;
    const g = gravarTimbre(s, 'icaro', 'repique');
    expect(g.fragmentos).toBe(s.fragmentos - precoDeGravar(s));
    expect(timbreDoHeroi(g, 'icaro', 'arma')).toBe('repique');
    expect(gravarTimbre(g, 'icaro', 'repique')).toBe(g);
    g.herois.icaro.equip.arma = comTimbre('dedilhado');
    expect(timbreDoHeroi(g, 'icaro', 'arma')).toBe('repique');
    g.herois.icaro.equip.arma = peca('raro', 'arma');
    expect(timbreDoHeroi(g, 'icaro', 'arma')).toBeNull();
    s.fragmentos = 0;
    expect(gravarTimbre(s, 'icaro', 'repique')).toBe(s);
  });

  it('calam antes do andar deles, na torre da semana e no Mãos nuas', () => {
    const s = luta('folego');
    expect(tempoChefe(s) - tempoChefe(luta())).toBeCloseTo(1);
    s.desafio = 'maos';
    expect(forcaDoTimbre(s, 'icaro', 'folego')).toBe(0);
    s.desafio = '';
    s.andarMax = s.estatisticas.andarMaxHistorico = ANDAR_TIMBRES - 1;
    expect(forcaDoTimbre(s, 'icaro', 'folego')).toBe(0);
  });

  it('o repique devolve a habilidade e o compasso encurta a recarga', () => {
    const s = luta('repique');
    expect(usarHabilidade(s, 'icaro', () => 0.01).estado.recargas.icaro).toBe(0);
    expect(usarHabilidade(s, 'icaro', () => 0.99).estado.recargas.icaro).toBeGreaterThan(0);
    expect(recargaDaHabilidade(luta('compasso'), 'icaro') / recargaDaHabilidade(luta(), 'icaro')).toBeCloseTo(1 - TIMBRE_POR_ID.compasso.forca[0]);
  });

  it('o abafador às vezes anula o golpe do chefe', () => {
    for (const [sorte, anula] of [[0.001, true], [0.99, false]] as const) {
      const s = luta('abafador');
      s.combate.aviso = 0.05;
      const eventos: Parameters<typeof passoCombate>[3] = [];
      passoCombate(s, 0.1, () => sorte, eventos);
      expect(eventos.some((e) => e.tipo === 'timbre')).toBe(anula);
    }
  });

  it('o save leva cópias e gravações, e joga fora o que não existe', () => {
    const s = luta('marcato');
    s.timbres.canto = 41;
    s.herois.icaro.gravados.arma = 'repique';
    const cru = JSON.parse(serializar(s));
    const volta = abrir(JSON.stringify(cru));
    expect(volta.timbres.canto).toBe(41);
    expect(volta.herois.icaro.gravados.arma).toBe('repique');
    cru.timbres = { canto: -4, nada: 3 };
    cru.herois.icaro.gravados = { arma: 'canto', armadura: 7 };
    const ruim = abrir(JSON.stringify(cru));
    expect(ruim.timbres.canto).toBe(0);
    expect(Object.keys(ruim.timbres)).toHaveLength(TIMBRES.length);
    expect(ruim.herois.icaro.gravados).toEqual({ arma: '', armadura: '', amuleto: '' });
  });
});
