import { describe, expect, it } from 'vitest';
import { VERSAO_SAVE } from './config';
import { usarHabilidade } from './combate';
import { COLECOES, MEMORIAS } from './data/memorias';
import { CENAS } from './data/regente';
import { TEMAS } from './data/temas';
import { criarEstadoInicial } from './estado';
import { calcularDPS, tempoChefe } from './herois';
import { memoriaAqui, memoriaPendente, proximaCena, recolherMemoria, regiaoCompleta } from './memorias';
import { ehAndarChefe, temaDoAndar } from './monstros';
import { multOuroGlobal } from './multiplicadores';
import { ecosAoPrestigiar, prestigiar } from './prestigio';
import { desserializar, serializar } from './save';

describe('memórias', () => {
  it('cada uma fica na sua região, fora dos andares de chefe, com id único', () => {
    expect(COLECOES).toHaveLength(TEMAS.length);
    COLECOES.forEach((c, i) => c.memorias.forEach((m) => expect(temaDoAndar(m.andar).indice).toBe(i)));
    expect(MEMORIAS.some((m) => ehAndarChefe(m.andar))).toBe(false);
    expect(new Set(MEMORIAS.map((m) => m.id)).size).toBe(MEMORIAS.length);
  });

  it('só dá para recolher no andar certo, e uma vez', () => {
    const s = criarEstadoInicial(0);
    expect(recolherMemoria(s).estado).toBe(s);
    s.andarAtual = s.andarMax = 2;
    expect(memoriaPendente(s, 0)?.andar).toBe(2);
    const r = recolherMemoria(s);
    expect(r.estado.memorias).toEqual(['porao1']);
    expect(r.eventos).toEqual([{ tipo: 'memoria', id: 'porao1', regiao: 0, completou: false }]);
    expect(memoriaAqui(r.estado)).toBeNull();
  });

  it('completar uma região dá o bônus dela', () => {
    const s = criarEstadoInicial(0);
    s.andarMax = 60;
    s.herois.bruna.nivel = 10;
    const antes = { dps: calcularDPS(s), tempo: tempoChefe(s), ouro: multOuroGlobal(s), ecos: ecosAoPrestigiar(s) };
    const recarga = usarHabilidade(s, 'bruna').estado.recargas.bruna;
    s.memorias = MEMORIAS.map((m) => m.id);
    expect(COLECOES.every((_, i) => regiaoCompleta(s, i))).toBe(true);
    expect(calcularDPS(s)).toBeCloseTo(antes.dps * 1.1);
    expect(tempoChefe(s)).toBe(antes.tempo + 2);
    expect(multOuroGlobal(s)).toBeCloseTo(antes.ouro * 1.15);
    expect(ecosAoPrestigiar(s)).toBe(Math.floor(antes.ecos * 1.1));
    expect(usarHabilidade(s, 'bruna').estado.recargas.bruna).toBeCloseTo(recarga * 0.9);
  });

  it('o Sino não apaga memórias nem cenas, e o save guarda tudo', () => {
    const s = criarEstadoInicial(0);
    s.andarMax = 40;
    s.memorias = ['porao1'];
    s.cenas = ['voz'];
    const p = prestigiar(s, 0);
    expect(p).toMatchObject({ memorias: ['porao1'], cenas: ['voz'] });
    const r = desserializar(serializar(p));
    expect(r.ok && r.estado.memorias).toEqual(['porao1']);
  });

  it('save da versão 3 ganha os campos novos', () => {
    const velho = JSON.parse(serializar(criarEstadoInicial(0)));
    delete velho.memorias;
    delete velho.cenas;
    delete velho.combate.melodia;
    velho.versaoSave = 3;
    const r = desserializar(JSON.stringify(velho));
    expect(r.ok && r.estado).toMatchObject({ versaoSave: VERSAO_SAVE, memorias: [], cenas: ['abertura'] });
  });

  it('as cenas da Regente vêm em ordem, uma por chefe', () => {
    const s = criarEstadoInicial(0);
    expect(proximaCena(s, 10)?.id).toBe('voz');
    expect(proximaCena(s, 60)?.id).toBe('voz');
    s.cenas = ['voz'];
    expect(proximaCena(s, 10)).toBeNull();
    s.cenas = CENAS.map((c) => c.id);
    expect(proximaCena(s, 500)).toBeNull();
  });
});
