import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CHAVE_SAVE, CHAVE_SAVE_ANTIGO, CHAVE_SAVE_CORROMPIDO, CHAVE_SAVE_DIA, CHAVE_SAVE_RESERVA, COPIAS_DE_DIA, COPIAS_DE_VERSAO, VERSAO_SAVE } from '../game/config';
import { criarEstadoInicial } from '../game/estado';
import { serializar } from '../game/save';

const DIA = 86_400_000;
const T0 = new Date(2026, 11, 20, 12).getTime();
const save = (ouro: number, extra: object = {}) => serializar({ ...criarEstadoInicial(T0), ouro, ...extra });

/** Um localStorage de mentira, com limite de caracteres. */
function guardaRoupa(limite = Infinity) {
  const dados: Record<string, string> = {};
  const metodos: Record<string, unknown> = {
    getItem: (c: string) => dados[c] ?? null,
    removeItem: (c: string) => void delete dados[c],
    setItem: (c: string, v: string) => {
      const usado = Object.entries(dados).reduce((t, [k, x]) => t + (k === c ? 0 : k.length + x.length), 0);
      if (usado + c.length + v.length > limite) throw new Error('QuotaExceededError');
      dados[c] = v;
    },
  };
  for (const [nome, value] of Object.entries(metodos)) Object.defineProperty(dados, nome, { value, enumerable: false });
  vi.stubGlobal('localStorage', dados);
  return dados;
}

async function abrir() {
  vi.resetModules();
  return import('./persistencia');
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

describe('cópias do progresso', () => {
  it('guarda uma por dia, como o dia começou, e só as mais novas', async () => {
    const d = guardaRoupa();
    d[CHAVE_SAVE] = save(1);
    const p = await abrir();
    for (let i = 0; i < 6; i++) {
      vi.setSystemTime(T0 + i * DIA);
      p.gravarSave({ ...criarEstadoInicial(T0), ouro: 100 + i });
      vi.setSystemTime(T0 + i * DIA + 3_600_000);
      p.gravarSave({ ...criarEstadoInicial(T0), ouro: 200 + i });
    }
    const dias = p.lerCopias();
    expect(dias).toHaveLength(COPIAS_DE_DIA);
    expect(dias.map((c) => c.estado.ouro)).toEqual([204, 203, 202]);
    expect(dias[0].dia?.getDate()).toBe(25);
  });

  it('save estragado ou sumido volta pela reserva, e sem ela pela cópia do dia', async () => {
    for (const texto of ['{"ouro":', undefined]) {
      const d = guardaRoupa();
      if (texto) d[CHAVE_SAVE] = texto;
      d[`${CHAVE_SAVE_DIA}2026-12-19`] = save(19);
      const p = await abrir();
      expect(p.lerSave(T0)).toMatchObject({ novo: false, recuperado: true, estado: { ouro: 19 } });
      d[CHAVE_SAVE_RESERVA] = save(20);
      expect(p.lerSave(T0).estado.ouro).toBe(20);
    }
  });

  it('jogo novo continua novo', async () => {
    guardaRoupa();
    expect((await abrir()).lerSave(T0)).toMatchObject({ novo: true, recuperado: false });
  });

  it('converter guarda o save de antes e deixa só as conversões mais novas', async () => {
    const d = guardaRoupa();
    for (let v = 20; v < 28; v++) d[`${CHAVE_SAVE_ANTIGO}${v}`] = save(v);
    d[CHAVE_SAVE] = save(7, { versaoSave: VERSAO_SAVE - 1 });
    const antes = d[CHAVE_SAVE];
    (await abrir()).lerSave(T0);
    expect(d[`${CHAVE_SAVE_ANTIGO}${VERSAO_SAVE}`]).toBe(antes);
    expect(Object.keys(d).filter((c) => c.startsWith(CHAVE_SAVE_ANTIGO))).toHaveLength(COPIAS_DE_VERSAO);
  });

  it('sem espaço, as cópias velhas saem e o progresso de agora entra', async () => {
    const um = save(1).length + 60;
    const d = guardaRoupa(um * 4);
    for (const dia of ['18', '19']) d[`${CHAVE_SAVE_DIA}2026-12-${dia}`] = save(1);
    d[`${CHAVE_SAVE_ANTIGO}25`] = save(1);
    d[CHAVE_SAVE_CORROMPIDO] = 'x'.repeat(um - 100);
    const p = await abrir();
    expect(p.gravarSave({ ...criarEstadoInicial(T0), ouro: 999 })).toBe(true);
    expect(JSON.parse(d[CHAVE_SAVE]).ouro).toBe(999);
    expect(d[`${CHAVE_SAVE_ANTIGO}25`]).toBeUndefined();
    expect(d[`${CHAVE_SAVE_DIA}2026-12-19`]).toBeDefined();
  });

  it('a tela de erro troca o save pela cópia e guarda o que quebrou', async () => {
    const d = guardaRoupa();
    const ruim = (d[CHAVE_SAVE] = save(5));
    const p = await abrir();
    expect(p.voltarACopia()).toBe(false);
    d[`${CHAVE_SAVE_DIA}2026-12-19`] = save(19);
    expect(p.voltarACopia()).toBe(true);
    expect(JSON.parse(d[CHAVE_SAVE]).ouro).toBe(19);
    expect(d[CHAVE_SAVE_CORROMPIDO]).toBe(ruim);
  });
});
