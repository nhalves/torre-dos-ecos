import { describe, expect, it } from 'vitest';
import { criarEstadoInicial } from './estado';
import { desserializar, exportarBase64, importarBase64, serializar } from './save';

describe('save/load', () => {
  it('ida e volta preserva o estado', () => {
    const s = criarEstadoInicial(1000);
    s.ouro = 12345.5;
    s.herois.ravi.nivel = 7;
    s.inventario.push({ id: 'i1', nome: 'Espada', slot: 'arma', raridade: 'raro', andar: 12, melhoria: 2, novo: true });
    const r = desserializar(serializar(s), 1000);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.estado).toEqual(s);
  });

  it('save vazio ou corrompido não lança exceção', () => {
    expect(desserializar(null)).toEqual({ ok: false, motivo: 'vazio' });
    expect(desserializar('{isso não é json')).toEqual({ ok: false, motivo: 'corrompido' });
    expect(desserializar('42')).toEqual({ ok: false, motivo: 'corrompido' });
  });

  it('corrige campos inválidos e preenche campos ausentes', () => {
    const r = desserializar(JSON.stringify({ ouro: 'muito', ecos: -3, andarAtual: 5, herois: { ravi: { nivel: NaN } }, inventario: [{ lixo: true }] }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.estado.ouro).toBe(15);
    expect(r.estado.ecos).toBe(0);
    expect(r.estado.andarAtual).toBe(5);
    expect(r.estado.andarMax).toBe(5);
    expect(r.estado.herois.ravi.nivel).toBe(0);
    expect(r.estado.herois.bruna.nivel).toBe(1);
    expect(r.estado.inventario).toEqual([]);
    expect(r.estado.versaoSave).toBeGreaterThanOrEqual(1);
  });

  it('exporta e importa em Base64 com acentos', () => {
    const s = criarEstadoInicial(5);
    s.inventario.push({ id: 'i1', nome: 'Amuleto Lendário Ígneo', slot: 'amuleto', raridade: 'lendario', andar: 40, melhoria: 0, novo: false });
    const r = importarBase64(exportarBase64(s), 5);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.estado.inventario[0].nome).toBe('Amuleto Lendário Ígneo');
    expect(importarBase64('%%%não é base64').ok).toBe(false);
  });
});
