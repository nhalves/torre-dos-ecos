// Um código de save pode vir de qualquer pessoa: nenhum pode travar o jogo, nem na hora nem ao abrir de novo.
import { describe, expect, it } from 'vitest';
import { MELHORIA_MAX, NUM_MISSOES } from './config';
import { criarEstadoInicial } from './estado';
import { ANDAR_SAVE_MAX, CODIGO_SAVE_MAX, desserializar, importarBase64, serializar } from './save';
import { tick } from './tick';
import type { GameState, Item } from './types';

type Solto = Record<string, any>;

function abrir(mexer: (s: Solto) => void): GameState {
  const s = JSON.parse(JSON.stringify(criarEstadoInicial(1000))) as Solto;
  mexer(s);
  const r = desserializar(JSON.stringify(s), 1000);
  if (!r.ok) throw new Error(r.motivo);
  return r.estado;
}
const peca = (extra: Partial<Item> = {}): Item => ({ id: 'i1', nome: 'Espada', slot: 'arma', raridade: 'raro', andar: 12, melhoria: 2, novo: false, ...extra });
const roda = (s: GameState) => {
  for (let i = 0; i < 3; i++) s = tick(s, 0.5, () => 0.5, false).estado;
  return s;
};

describe('save adulterado', () => {
  it.each([1e15, 1e308])('andar %s é cortado e a luta anda', (andar) => {
    const s = abrir((x) => {
      x.andarAtual = x.andarMax = andar;
      x.estatisticas.andarMaxHistorico = andar;
    });
    expect([s.andarAtual, s.andarMax, s.estatisticas.andarMaxHistorico]).toEqual([ANDAR_SAVE_MAX, ANDAR_SAVE_MAX, ANDAR_SAVE_MAX]);
    const depois = roda(s);
    expect(Number.isFinite(depois.combate.hpMax)).toBe(true);
    expect(desserializar(serializar(depois), 1000).ok).toBe(true);
  });

  it('melhoria de peça para no máximo, vestida, guardada ou na mercadora', () => {
    const s = abrir((x) => {
      x.inventario = [peca({ melhoria: 1e308 })];
      x.herois.ravi.equip.arma = peca({ melhoria: 1e15 });
      x.mercador.visita = { peca: peca({ melhoria: 1e15 }), reserva: peca({ melhoria: 1e15 }) };
    });
    expect(s.inventario[0].melhoria).toBe(MELHORIA_MAX);
    expect(s.herois.ravi.equip.arma?.melhoria).toBe(MELHORIA_MAX);
    expect(s.mercador.visita?.peca.melhoria).toBe(MELHORIA_MAX);
    expect(s.mercador.visita?.reserva?.melhoria).toBe(MELHORIA_MAX);
  });

  it('listas e textos gigantes são cortados, sem perder uma mochila de quem joga há muito tempo', () => {
    const muitas = Array.from({ length: 2000 }, (_, i) => peca({ id: `i${i}` }));
    expect(abrir((x) => (x.inventario = muitas)).inventario).toEqual(muitas);
    const s = abrir((x) => {
      x.inventario = [peca({ nome: 'a'.repeat(5000) }), ...Array.from({ length: 20_000 }, (_, i) => peca({ id: `i${i}` }))];
      x.memorias = Array.from({ length: 50_000 }, (_, i) => `m${i}`);
      x.portas.caminho = Array.from({ length: 50_000 }, () => ({ porta: '', premio: false }));
    });
    expect(s.inventario).toHaveLength(5000);
    expect(s.inventario.every((i) => i.nome.length < 100)).toBe(true);
    expect(s.memorias.length).toBeLessThanOrEqual(2000);
    expect(s.portas.caminho.length).toBeLessThanOrEqual(2000);
  });

  it.each(['constructor', 'toString', '__proto__'])('nome interno do JavaScript (%s) não passa por conteúdo do jogo', (nome) => {
    const s = abrir((x) => {
      x.musica.tocando = Array(8).fill(nome);
      x.musica.pautas[0] = Array(8).fill(nome);
      x.combate.teatro.pergunta = nome;
    });
    expect(s.musica.tocando).toEqual([]);
    expect(s.musica.pautas[0]).toEqual(Array(8).fill(''));
    expect(s.combate.teatro.pergunta).toBe('');
    roda(s);
  });

  it('missão com prêmio, tipo ou construção que não existe é trocada', () => {
    const boa = { id: 'm1', tipo: 'tocar', alvo: 10, inicio: 0, recompensa: { tipo: 'ouro', valor: 5 } };
    const s = abrir((x) => {
      x.missoes = [boa, { ...boa, recompensa: { tipo: 'ouro', valor: 'x' } }, { ...boa, recompensa: { tipo: 'nada', valor: 1 } }, { ...boa, tipo: 'constructor' }, { ...boa, tipo: 'comprarConstrucao', construcao: 'toString' }];
    });
    expect(s.missoes).toEqual([boa]);
    const depois = roda(s);
    expect(depois.missoes).toHaveLength(NUM_MISSOES);
    expect(Number.isFinite(depois.ouro)).toBe(true);
  });

  it('contas quebradas de manias não escolhem uma que não existe', () => {
    const s = abrir((x) => (x.manias = { fujao: 1e308, casca: 1.5, ouvido: 1e308, alarme: 1.2 }));
    expect(Object.values(s.manias).every((n) => Number.isSafeInteger(n) && n > 0)).toBe(true);
  });

  it('peças com o mesmo número são separadas, e as novas não repetem nenhum', () => {
    const s = abrir((x) => {
      x.herois.bruna.equip.arma = peca({ id: 'i7' });
      x.inventario = [peca({ id: 'i7' }), peca({ id: 'i9' })];
      x.proximoId = 2;
    });
    expect(s.herois.bruna.equip.arma?.id).toBe('i7');
    expect(s.inventario.map((i) => i.id)).toEqual(['i10', 'i9']);
    expect(s.proximoId).toBe(11);
  });

  it('código grande demais é recusado sem ser lido', () => {
    expect(importarBase64('A'.repeat(CODIGO_SAVE_MAX + 1))).toEqual({ ok: false, motivo: 'corrompido' });
  });
});
