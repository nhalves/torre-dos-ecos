import { describe, expect, it } from 'vitest';
import { iniciarInimigo, passoCombate, usarHabilidade } from './combate';
import { AFINACAO_VEZES, BONUS_AFINACAO, MULT_OFERENDA, MULT_RODA, SEGUNDOS_AVANCAR, SEGUNDOS_MISSA } from './config';
import { DUETOS } from './data/duetos';
import { IDS_HEROIS } from './data/herois';
import { afinacao, alternarDueto, esperandoResposta, vagasDeDueto } from './duetos';
import { criarEstadoInicial } from './estado';
import { dpsEfetivo, podeUsarHabilidade } from './habilidades';
import { calcularDPS } from './herois';
import { ouroInimigo } from './monstros';
import { prestigiar } from './prestigio';
import { desserializar, serializar } from './save';
import type { DuetoId, GameState, HeroiId } from './types';

const HP = 1e15;
const rng = () => 0.99;

function luta(duetos: DuetoId[], andar = 5): GameState {
  const s = criarEstadoInicial(0);
  for (const id of IDS_HEROIS) s.herois[id].nivel = 10;
  s.andarAtual = andar;
  s.andarMax = s.estatisticas.andarMaxHistorico = 60;
  s.duetos = duetos;
  iniciarInimigo(s, rng);
  s.combate.hp = s.combate.hpMax = HP;
  return s;
}

const usar = (s: GameState, ...ids: HeroiId[]) => ids.reduce((e, id) => usarHabilidade(e, id, rng).estado, s);

describe('duetos', () => {
  it('cada herói aparece em dois pares', () => {
    for (const id of IDS_HEROIS) expect(DUETOS.filter((d) => d.par.includes(id))).toHaveLength(2);
  });

  it('vagas abrem com o recorde, e cada herói toca em um só', () => {
    const s = luta([]);
    s.andarMax = s.estatisticas.andarMaxHistorico = 21;
    expect(alternarDueto(s, 'roda')).toBe(s);
    s.estatisticas.andarMaxHistorico = 26;
    expect(vagasDeDueto(s)).toBe(1);
    expect(alternarDueto(alternarDueto(s, 'roda'), 'missa').duetos).toEqual(['missa']);
    s.estatisticas.andarMaxHistorico = 60;
    const dois = alternarDueto(alternarDueto(s, 'roda'), 'missa');
    expect(dois.duetos).toEqual(['roda', 'missa']);
    expect(alternarDueto(dois, 'vidro').duetos).toEqual(['vidro']); // divide Ravi e Lúcia
    expect(alternarDueto(dois, 'porta').duetos).toEqual(['missa', 'porta']); // sai o mais antigo
    expect(alternarDueto(dois, 'roda').duetos).toEqual(['missa']);
  });

  it('quem já tocou um dueto continua com a vaga que abriu mais cedo', () => {
    const s = luta([]);
    s.andarMax = s.estatisticas.andarMaxHistorico = 20;
    s.duetosTocados.roda = 1;
    expect(vagasDeDueto(s)).toBe(1);
  });

  it('duas habilidades do par em 8 s soltam o golpe, uma vez', () => {
    const s = usar(luta(['avancar']), 'bruna');
    expect(esperandoResposta(s, 'icaro')).toBe(true);
    const r = usarHabilidade(s, 'icaro', rng);
    const e = r.eventos.find((x) => x.tipo === 'dueto');
    expect(e).toMatchObject({ id: 'avancar', dano: expect.closeTo(calcularDPS(s) * SEGUNDOS_AVANCAR, 3) });
    expect(r.estado.duetosTocados.avancar).toBe(1);
    expect(esperandoResposta(r.estado, 'bruna')).toBe(false);
  });

  it('a deixa vence, e quem não é par não responde', () => {
    let s = usar(luta(['avancar']), 'bruna');
    expect(usarHabilidade(s, 'ravi', rng).eventos.some((e) => e.tipo === 'dueto')).toBe(false);
    s = structuredClone(s);
    passoCombate(s, 8.1, rng, []);
    expect(usarHabilidade(s, 'icaro', rng).eventos.some((e) => e.tipo === 'dueto')).toBe(false);
  });

  it('cada efeito faz o que promete', () => {
    const roda = usar(luta(['roda']), 'bruna', 'ravi');
    const semRoda = usar(luta([]), 'bruna', 'ravi');
    expect(dpsEfetivo(roda)).toBeCloseTo(dpsEfetivo(semRoda) * MULT_RODA);
    expect(usar(luta(['vidro']), 'ravi', 'lucia').combate.atordoado).toBeGreaterThan(10);
    const chefe = luta(['missa'], 10);
    expect(usar(chefe, 'lucia', 'tome').combate.chefeTempoRestante).toBeCloseTo(chefe.combate.chefeTempoRestante! + 8 + SEGUNDOS_MISSA);
    const of = usar(luta(['oferenda']), 'kira', 'tome');
    of.combate.dedoLeve = 0;
    of.combate.hp = 1e-9;
    const antes = of.ouro;
    const n = of.combate.oferenda;
    passoCombate(of, 0.001, rng, []);
    expect(of.ouro - antes).toBeCloseTo(ouroInimigo(of, 5, false) * MULT_OFERENDA);
    expect(of.combate.oferenda).toBe(n - 1);
    const porta = usar(luta(['porta']), 'bruna', 'kira', 'icaro');
    expect(porta.recargas.bruna).toBeCloseTo(30);
    expect(porta.recargas.icaro).toBeCloseTo(120);
  });

  it('fora de chefe o Coro só serve para completar um dueto', () => {
    expect(podeUsarHabilidade(luta([]), 'tome')).toBe(false);
    expect(podeUsarHabilidade(luta(['missa']), 'tome')).toBe(true);
  });

  it('afinação sobe com o uso e fortalece o golpe', () => {
    const s = luta(['avancar']);
    s.duetosTocados.avancar = AFINACAO_VEZES[0];
    expect(afinacao(s, 'avancar')).toBe(1);
    const e = usarHabilidade(usar(s, 'bruna'), 'icaro', rng).eventos.find((x) => x.tipo === 'dueto');
    expect(e).toMatchObject({ dano: expect.closeTo(calcularDPS(s) * SEGUNDOS_AVANCAR * (1 + BONUS_AFINACAO), 3) });
  });

  it('no Auto o par se combina sozinho', () => {
    const s = luta(['avancar']);
    s.configuracoes.habilidadesAuto = true;
    passoCombate(s, 1, rng, []);
    expect(s.duetosTocados.avancar).toBe(1);
  });

  it('escolha e afinação passam pelo Sino e pelo save, que recusa pares inválidos', () => {
    const s = luta(['roda', 'missa']);
    s.duetosTocados.roda = 12;
    const r = desserializar(serializar(prestigiar(s, 0)), 0);
    expect(r.ok && r.estado.duetos).toEqual(['roda', 'missa']);
    expect(r.ok && r.estado.duetosTocados.roda).toBe(12);
    const ruim = desserializar(JSON.stringify({ ...s, duetos: ['roda', 'vidro', 'xx', 'porta'] }), 0);
    expect(ruim.ok && ruim.estado.duetos).toEqual(['roda', 'porta']);
    const { duetos: _a, duetosTocados: _b, ...velho } = s;
    const v7 = desserializar(JSON.stringify({ ...velho, versaoSave: 7 }), 0);
    expect(v7.ok && v7.estado).toMatchObject({ duetos: [], duetosTocados: { roda: 0 } });
  });
});
