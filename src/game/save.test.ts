import { describe, expect, it } from 'vitest';
import { NIVEL_VILA_MAX, VERSAO_SAVE } from './config';
import { criarEstadoInicial } from './estado';
import { hpInimigo } from './monstros';
import { desserializar, exportarBase64, importarBase64, serializar } from './save';

describe('save/load', () => {
  it('ida e volta preserva o estado', () => {
    const s = criarEstadoInicial(1000);
    s.ouro = 12345.5;
    s.proximoId = 2;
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

describe('save da versão 1 no jogo 2.0', () => {
  const antigo = () => {
    const s = JSON.parse(serializar(criarEstadoInicial(1000)));
    s.versaoSave = 1;
    s.ouro = 42_000_000;
    s.ecos = 5;
    s.herois.icaro.nivel = 12;
    s.conquistas = ['andar10'];
    delete s.configuracoes.volumeMusica;
    delete s.configuracoes.volumeEfeitos;
    delete s.configuracoes.efeitos;
    s.configuracoes.vibracao = false;
    return s;
  };

  it('converte sem perder nada e preenche as opções novas', () => {
    const r = desserializar(JSON.stringify(antigo()), 1000);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.estado).toMatchObject({ versaoSave: VERSAO_SAVE, ouro: 42_000_000, ecos: 5, conquistas: ['andar10'] });
    expect(r.estado.herois.icaro.nivel).toBe(12);
    expect(r.estado.configuracoes).toMatchObject({ vibracao: false, volumeMusica: 0.6, volumeEfeitos: 0.8, efeitos: 'auto' });
  });

  it('na v3 a luta em andamento mantém a proporção de vida e as novidades começam zeradas', () => {
    const s = antigo();
    s.versaoSave = 2;
    s.andarAtual = s.andarMax = 38;
    s.combate = { hp: 5e8, hpMax: 1e9, chefeTempoRestante: null, espera: 0, autoSubir: true };
    delete s.recargas;
    delete s.configuracoes.habilidadesAuto;
    const r = desserializar(JSON.stringify(s), 1000);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado.combate.hpMax).toBe(hpInimigo(38));
    expect(r.estado.combate.hp / r.estado.combate.hpMax).toBeCloseTo(0.5);
    expect(r.estado.combate).toMatchObject({ sequencia: 0, rufar: 0, aviso: 0 });
    expect(r.estado.recargas.icaro).toBe(0);
    expect(r.estado.configuracoes.habilidadesAuto).toBe(false);
  });

  it('limita volumes e efeitos inválidos', () => {
    const s = antigo();
    s.configuracoes = { ...s.configuracoes, volumeMusica: 9, efeitos: 'xyz' };
    const r = desserializar(JSON.stringify(s), 1000);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado.configuracoes.volumeMusica).toBe(1);
    expect(r.estado.configuracoes.efeitos).toBe('auto');
  });

  it('recusa um save de versão mais nova em vez de estragá-lo', () => {
    expect(desserializar(JSON.stringify({ ...antigo(), versaoSave: 99 }))).toEqual({ ok: false, motivo: 'versaoNova' });
  });

  it('na v15 o recorde de sempre vale para a primeira fundição, e valores estranhos são cortados', () => {
    const v14 = JSON.parse(serializar(criarEstadoInicial(0)));
    v14.versaoSave = 14;
    v14.andarAtual = v14.andarMax = 40;
    v14.estatisticas.andarMaxHistorico = 312;
    v14.ecos = 55;
    delete v14.metal;
    delete v14.combate.tempo;
    delete v14.combate.mare;
    const r = desserializar(JSON.stringify(v14), 0);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado.metal).toEqual({ bronze: 0, total: 0, refundicoes: 0, recorde: 312, compras: { refrao: 0, dueto: 0, solos: 0, liga: 0 } });
    expect(r.estado).toMatchObject({ ecos: 55, andarMax: 40, combate: { tempo: 0, mare: 0 } });
    const v15 = JSON.parse(serializar(r.estado));
    v15.metal.compras = { refrao: 9, dueto: 9, solos: -1, liga: 2.5 };
    v15.duetos = ['roda', 'oferenda', 'missa'];
    const q = desserializar(JSON.stringify(v15), 0);
    if (!q.ok) throw new Error('não carregou');
    expect(q.estado.metal.compras).toEqual({ refrao: 1, dueto: 1, solos: 0, liga: 2 });
  });

  it('save da versão 4 ganha expedições e eco vazios', () => {
    const v4 = JSON.parse(serializar(criarEstadoInicial(0)));
    v4.versaoSave = 4;
    v4.ouro = 777;
    for (const k of ['expedicoes', 'lembrancas', 'ecoAnterior']) delete v4[k];
    delete v4.estatisticas.expedicoes;
    const r = desserializar(JSON.stringify(v4), 0);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado).toMatchObject({ versaoSave: VERSAO_SAVE, ouro: 777, expedicoes: [], lembrancas: [], ecoAnterior: { dps: 0, andar: 0, herois: [] } });
    expect(r.estado.estatisticas.expedicoes).toBe(0);
  });

  it('v36: os concertos já ouvidos descem junto com as plateias', () => {
    const v35 = JSON.parse(serializar(criarEstadoInicial(0)));
    v35.versaoSave = 35;
    v35.musica.concertos = [650, 700, 'x', 900, 300];
    const r = desserializar(JSON.stringify(v35), 0);
    expect(r.ok && r.estado.musica.concertos).toEqual([450, 500, 700]);
    delete v35.musica;
    expect(desserializar(JSON.stringify(v35), 0).ok).toBe(true);
  });
  it('save da versão 34 troca as unidades da Vila por níveis e devolve em fragmentos o que saiu', () => {
    const v34 = JSON.parse(serializar(criarEstadoInicial(0)));
    Object.assign(v34, { versaoSave: 34, fragmentos: 10, ouro: 5, timbres: { rufar: 40, xote: 3, estragado: 'x' } });
    v34.construcoes = { ...v34.construcoes, fogueira: 300, horta: 1, mina: 0, ferraria: 1e9 };
    v34.reliquias = { ...v34.reliquias, despertas: ['a', 'b', 'b'] };
    v34.toada = { ...v34.toada, dominio: { valsa: 2 } };
    v34.herois.bruna.gravados = { x: 'rufar' };
    v34.missoes = [{ id: 'm', tipo: 'comprarConstrucao', alvo: 25, inicio: 0, construcao: 'horta', recompensa: { tipo: 'ouro', valor: 1 } }];
    const r = desserializar(JSON.stringify(v34), 0);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado.fragmentos).toBe(10 + 43 * 50 + 2_000 + 2_000 * 3 + 2 * 1_000);
    const { fogueira, horta, mina, ferraria } = r.estado.construcoes;
    expect([horta, mina, ferraria]).toEqual([1, 0, NIVEL_VILA_MAX]);
    expect(fogueira).toBeGreaterThan(3);
    expect(fogueira).toBeLessThan(40);
    expect(r.estado.ouro).toBe(5);
    expect(r.estado.missoes.some((m) => m.alvo === 25 && m.construcao === 'horta')).toBe(false);
    for (const chave of ['timbres', 'despertas', 'dominio', 'gravados']) expect(serializar(r.estado)).not.toContain(`"${chave}"`);
  });
});
