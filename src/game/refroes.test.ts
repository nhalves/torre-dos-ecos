import { describe, expect, it } from 'vitest';
import { tocarInimigo, usarHabilidade } from './combate';
import { ANDARES_REFRAO_ESTREIA, RECORDE_MINIMO_REFRAO, REFRAO_DOBRO_BATIDAS, REFRAO_FOLEGO_S, REFRAO_IMPROVISO_S, REFRAO_MAESTRO_ATE_S, REFRAO_MAESTRO_S, REFRAO_TURNE_MAX, REFRAO_VOZES_MAX, REFROES_POR_SUBIDA } from './config';
import { ESTILOS, REFRAO_POR_ID, REFROES } from './data/refroes';
import { RELIQUIAS } from './data/reliquias';
import { dpsDoEco, forcaDoEco } from './ecoAnterior';
import { criarEstadoInicial } from './estado';
import { dpsEfetivo } from './habilidades';
import { calcularDPS, danoHeroi, ofertaHeroi } from './herois';
import { hpInimigo, ouroInimigo } from './monstros';
import { prestigiar } from './prestigio';
import { andaresDosRefroes, despertou, domina, escolhasPendentes, escolherRefrao, escolherSozinho, forcaDoEstilo, multLeilao, prepararOferta, sortearOferta, trocarOferta } from './refroes';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { GameState, RefraoId } from './types';

const meio = () => 0.5;

/** Grupo completo contra um chefe que não cai. */
function comRefroes(...ids: RefraoId[]): GameState {
  const s = criarEstadoInicial(0);
  for (const h of Object.values(s.herois)) h.nivel = 50;
  s.andarAtual = s.andarMax = 60;
  s.combate.hp = s.combate.hpMax = 1e200;
  s.combate.chefeTempoRestante = 30;
  s.combate.golpeEm = 99;
  s.refroes.meus = ids;
  return s;
}

describe('refrões: quando chegam', () => {
  it('na estreia o primeiro vem no andar marcado, e a luta não para', () => {
    const s = criarEstadoInicial(0);
    s.andarMax = ANDARES_REFRAO_ESTREIA[0] - 1;
    expect(escolhasPendentes(s)).toBe(0);
    s.andarMax++;
    const r = tick(s, 0.1, meio);
    expect(r.estado.refroes.oferta).toHaveLength(3);
    expect(r.eventos.some((e) => e.tipo === 'refraoChegou')).toBe(true);
    // a oferta fica guardada: reabrir o jogo não sorteia outra
    expect(tick(r.estado, 5, Math.random).estado.refroes.oferta).toEqual(r.estado.refroes.oferta);
  });

  it('são sempre quatro andares crescentes, qualquer que seja o recorde', () => {
    for (const recorde of [1, 30, 87, 250, 5000]) {
      const s = criarEstadoInicial(0);
      s.refroes.estreia = false;
      s.refroes.recorde = recorde;
      const a = andaresDosRefroes(s);
      expect(a).toHaveLength(REFROES_POR_SUBIDA);
      expect([...new Set(a)].sort((x, y) => x - y)).toEqual(a);
      expect(a[a.length - 1]).toBeLessThanOrEqual(Math.max(RECORDE_MINIMO_REFRAO, recorde));
    }
  });

  it('a primeira mesa da vida é sempre a mesma, com três estilos', () => {
    const s = criarEstadoInicial(0);
    const mesa = sortearOferta(s, Math.random);
    expect(sortearOferta(s, () => 0)).toEqual(mesa);
    expect(new Set(mesa.map((id) => REFRAO_POR_ID[id].estilo)).size).toBe(3);
  });

  it('as três cartas são diferentes, de dois estilos ou mais, e nunca repetem o que já foi escolhido', () => {
    let x = 7;
    const rng = () => (x = (x * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 300; i++) {
      const s = comRefroes('doisTempos', 'bis');
      const o = sortearOferta(s, rng);
      expect(new Set(o).size).toBe(3);
      expect(new Set(o.map((id) => REFRAO_POR_ID[id].estilo)).size).toBeGreaterThan(1);
      expect(o).not.toContain('bis');
      expect(o).not.toContain('ecoFiel'); // sem eco da subida anterior não adianta
    }
  });

  it('trocar as cartas vale uma vez por subida', () => {
    const s = comRefroes();
    prepararOferta(s, meio, []);
    const b = trocarOferta(s, meio);
    expect(b.refroes.oferta.some((id) => s.refroes.oferta.includes(id))).toBe(false);
    expect(trocarOferta(b, meio)).toBe(b);
  });

  it('só dá para escolher o que está na mesa', () => {
    const s = comRefroes();
    prepararOferta(s, meio, []);
    const fora = REFROES.find((r) => !s.refroes.oferta.includes(r.id))!.id;
    expect(escolherRefrao(s, fora).estado).toBe(s);
    const r = escolherRefrao(s, s.refroes.oferta[0], meio).estado;
    expect(r.refroes.meus).toEqual([s.refroes.oferta[0]]);
  });

  it('no automático o jogo pega seis cartas sozinho e desperta o estilo marcado', () => {
    for (const { id } of ESTILOS) {
      const s = comRefroes();
      s.andarMax = 999;
      const r = escolherSozinho(s, id, meio);
      expect(r.estado.refroes.meus).toHaveLength(REFROES_POR_SUBIDA);
      expect(r.estado.refroes.oferta).toEqual([]);
      expect(despertou(r.estado, id)).toBe(true);
      expect(r.eventos.filter((e) => e.tipo === 'despertou')).toHaveLength(1 + (r.estado.refroes.despertos.length - 1));
    }
  });

  it('o Sino leva os refrões e guarda o que a pessoa já conheceu e a escolha automática', () => {
    const s = escolherSozinho(comRefroes(), 'coro', meio).estado;
    s.estatisticas.andarMaxHistorico = s.metal.recorde = 60;
    const d = prestigiar(s, 0);
    expect(d.refroes).toMatchObject({ meus: [], oferta: [], estreia: false, recorde: 60, sozinho: 'coro', conhecidos: s.refroes.conhecidos });
  });
});

describe('refrões: o que mudam', () => {
  it('Mãos trocadas: o mais fraco bate como o mais forte', () => {
    const a = comRefroes();
    const d = Object.keys(a.herois).map((id) => danoHeroi(a, id as 'bruna'));
    const soma = d.reduce((t, n) => t + n, 0);
    expect(calcularDPS(comRefroes('maosTrocadas')) / calcularDPS(a)).toBeCloseTo((soma + Math.max(...d) - Math.min(...d)) / soma);
  });

  it('Dois tempos: o acerto bate mais e conta por dois', () => {
    const a = tocarInimigo(comRefroes(), meio, 'perfeito');
    const b = tocarInimigo(comRefroes('doisTempos'), meio, 'perfeito');
    expect(b.dano / a.dano).toBeCloseTo(REFRAO_DOBRO_BATIDAS);
    expect(b.estado.combate.sequencia).toBe(2);
  });

  it('Fôlego preso: só depois da espera, e o toque gasta', () => {
    const s = comRefroes('folegoPreso');
    expect(tocarInimigo(s, meio).eventos).toEqual([]);
    s.combate.quieto = 15;
    const r = tocarInimigo(s, meio);
    const golpe = r.eventos.find((e) => e.tipo === 'golpeDeRefrao');
    expect(golpe).toMatchObject({ dano: expect.closeTo(dpsEfetivo(comRefroes()) * REFRAO_FOLEGO_S, -2) });
    expect(r.estado.combate.quieto).toBe(0);
  });

  it('Bis: errar corta pela metade', () => {
    const s = comRefroes('bis');
    s.combate.sequencia = 9;
    expect(tocarInimigo(s, meio, 'cedo').estado.combate.sequencia).toBe(4);
  });

  it('Última nota: derruba quem está quase caindo, menos na câmara', () => {
    const s = comRefroes('ultimaNota');
    s.combate.hp = s.combate.hpMax * 0.14;
    expect(tocarInimigo(s, meio, 'perfeito').eventos.some((e) => e.tipo === 'abate')).toBe(true);
    s.combate.hp = s.combate.hpMax * 0.2;
    expect(tocarInimigo(s, meio, 'perfeito').eventos.some((e) => e.tipo === 'abate')).toBe(false);
  });

  it('Dueto aberto: qualquer dupla improvisa', () => {
    const a = usarHabilidade(comRefroes('duetoAberto'), 'kira', meio).estado;
    const r = usarHabilidade(a, 'bruna', meio);
    expect(r.eventos.find((e) => e.tipo === 'improviso')).toMatchObject({ par: ['kira', 'bruna'], dano: expect.closeTo(calcularDPS(a, true) * REFRAO_IMPROVISO_S, -2) });
    expect(r.estado.combate.deixas.kira).toBe(0);
  });

  it('Coro inteiro: o relógio do chefe corre pela metade', () => {
    const s = comRefroes('unissono', 'cerco', 'semPlateia');
    expect(tick(s, 4, meio).estado.combate.chefeTempoRestante).toBeCloseTo(28);
    expect(tick(comRefroes(), 4, meio).estado.combate.chefeTempoRestante).toBeCloseTo(26);
  });

  it('Cerco: a simulação para exatamente na metade da vida', () => {
    const s = comRefroes('cerco');
    const dps = dpsEfetivo(s);
    s.combate.hp = s.combate.hpMax = dps * 2;
    // 1 s até a metade, e a outra metade cai em 1/2,5 s
    const um = tick(s, 1.3, meio);
    expect(um.eventos.some((e) => e.tipo === 'abate')).toBe(false);
    expect(tick(s, 1.5, meio).eventos.some((e) => e.tipo === 'abate')).toBe(true);
  });

  it('Eco fiel: o eco não cansa', () => {
    const s = comRefroes('ecoFiel');
    s.ecoAnterior = { dps: 1000, andar: 30, herois: ['bruna'] };
    expect(forcaDoEco(s)).toBe(1);
    expect(dpsDoEco(s)).toBe(1000);
  });

  it('Feira: preço, andar mais curto, vida e ouro', () => {
    expect(ofertaHeroi(comRefroes('pechincha'), 'bruna', 1).custo).toBeLessThan(ofertaHeroi(comRefroes(), 'bruna', 1).custo * 0.6);
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 500;
    s.refroes.meus = ['doisDegraus', 'precoAlto'];
    let r = tick(s, 1, meio);
    for (let i = 0; i < 18 && r.estado.andarAtual === 1; i++) r = tick(r.estado, 0.25, meio);
    expect(r.estado.andarAtual).toBeGreaterThan(1);
    expect(r.estado.combate.hpMax).toBeCloseTo(hpInimigo(r.estado.andarAtual) * 1.5);
    const m = comRefroes('moedaNoAnel');
    expect(tocarInimigo(m, meio, 'perfeito').estado.ouro - m.ouro).toBeCloseTo(ouroInimigo(m, 60, false));
  });

  it('nenhum conjunto de refrões produz NaN, infinito ou negativo', () => {
    let s = comRefroes(...REFROES.map((r) => r.id));
    s.configuracoes.habilidadesAuto = true;
    for (let i = 0; i < 200; i++) {
      s = tocarInimigo(tick(s, 1, meio).estado, meio, i % 3 ? 'perfeito' : 'cedo').estado;
      for (const n of [s.combate.hp, s.ouro, dpsEfetivo(s), ...Object.values(s.recargas)]) expect(Number.isFinite(n) && n >= 0).toBe(true);
    }
  });
});

describe('save da versão 13', () => {
  const v13 = (andarMax: number, prestigios: number) => {
    const s = JSON.parse(serializar(criarEstadoInicial(0)));
    s.versaoSave = 13;
    s.ouro = 777;
    s.andarAtual = s.andarMax = andarMax;
    s.estatisticas.andarMaxHistorico = 200;
    s.estatisticas.prestigios = prestigios;
    delete s.refroes;
    delete s.combate.dourado;
    return desserializar(JSON.stringify(s), 0);
  };

  it('mantém tudo e entrega as cartas dos andares já vencidos na subida', () => {
    const r = v13(110, 4);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado).toMatchObject({ ouro: 777, andarMax: 110, refroes: { recorde: 200, estreia: false, meus: [], oferta: [] } });
    expect(escolhasPendentes(r.estado)).toBe(3);
  });

  it('quem nunca tocou o Sino segue na estreia', () => {
    const r = v13(12, 0);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado.refroes.estreia).toBe(true);
    expect(escolhasPendentes(r.estado)).toBe(0);
  });

  it('descarta refrão que não existe e repetido', () => {
    const s = JSON.parse(serializar(criarEstadoInicial(0)));
    s.refroes = { ...s.refroes, meus: ['bis', 'bis', 'xyz', 3], oferta: ['bis', 'cerco'], sozinho: 'rock' };
    const r = desserializar(JSON.stringify(s), 0);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado.refroes).toMatchObject({ meus: ['bis'], oferta: ['cerco'], sozinho: '' });
  });
});

describe('o último efeito e as relíquias', () => {
  const compasso: RefraoId[] = ['bis', 'palmas', 'contratempo', 'doisTempos'];

  it('duas despertam, quatro liberam o último', () => {
    expect([1, 2, 3, 4].map((n) => despertou(comRefroes(...compasso.slice(0, n)), 'compasso'))).toEqual([false, true, true, true]);
    expect([1, 2, 3, 4].map((n) => domina(comRefroes(...compasso.slice(0, n)), 'compasso'))).toEqual([false, false, false, true]);
  });

  it('relíquia do estilo vale uma carta, mas não sozinha nem em dobro', () => {
    const com = (n: number, ...usando: GameState['reliquias']['usando']) => {
      const s = comRefroes(...compasso.slice(0, n));
      s.reliquias.usando = usando;
      return s;
    };
    expect(forcaDoEstilo(com(0, 'baqueta'), 'compasso')).toBe(0);
    expect(forcaDoEstilo(com(1, 'baqueta'), 'compasso')).toBe(2);
    expect(forcaDoEstilo(com(1, 'baqueta', 'fivela'), 'compasso')).toBe(2);
    expect(forcaDoEstilo(com(1, 'vela'), 'compasso')).toBe(1);
    expect(domina(com(3, 'baqueta'), 'compasso')).toBe(true);
    for (const e of ESTILOS) expect(RELIQUIAS.filter((r) => r.estilo === e.id)).toHaveLength(6);
  });

  it('quem despertou um estilo sempre acha uma carta dele na mesa', () => {
    const s = comRefroes('bis', 'palmas');
    for (let i = 0; i < 40; i++) expect(sortearOferta(s, Math.random).some((id) => REFRAO_POR_ID[id].estilo === 'compasso')).toBe(true);
  });

  it('Maestro devolve tempo ao relógio, Turnê e Mil vozes crescem contra o chefe até o teto', () => {
    const maestro = comRefroes(...compasso);
    maestro.combate.espera = 0;
    maestro.combate.chefeTempoRestante = 10;
    expect(tocarInimigo(maestro, meio, 'perfeito').estado.combate.chefeTempoRestante).toBeCloseTo(10 + REFRAO_MAESTRO_S);
    maestro.combate.luta = REFRAO_MAESTRO_ATE_S + 1;
    expect(tocarInimigo(maestro, meio, 'perfeito').estado.combate.chefeTempoRestante).toBeCloseTo(10);
    const turne = comRefroes('ecoNoPalco', 'duetoAberto', 'passaVez', 'abertura');
    const vozes = comRefroes('maosTrocadas', 'cerco', 'unissono', 'semPausa');
    const vezes = (s: GameState, c: Partial<GameState['combate']>) => dpsEfetivo({ ...s, combate: { ...s.combate, ...c } }) / dpsEfetivo(s);
    expect(vezes(turne, { turne: 5 })).toBeCloseTo(2);
    expect(vezes(turne, { turne: 1e6 })).toBeCloseTo(1 + REFRAO_TURNE_MAX);
    vozes.combate.luta = 0;
    expect(vezes(vozes, { luta: 20 })).toBeCloseTo(2);
    expect(vezes(vozes, { luta: 1e9 })).toBeCloseTo(1 + REFRAO_VOZES_MAX);
    expect(vezes(vozes, { luta: 20, chefeTempoRestante: null })).toBeLessThanOrEqual(1);
  });

  it('Leilão dobra o ouro por chefe, até o teto', () => {
    const s = comRefroes('chuva', 'caixinha', 'pechincha', 'precoAlto');
    expect([0, 1, 4, 99].map((leilao) => multLeilao({ ...s, refroes: { ...s.refroes, leilao } }))).toEqual([1, 2, 4, 4]);
    expect(multLeilao({ ...comRefroes('chuva'), refroes: { ...s.refroes, meus: ['chuva'], leilao: 4 } })).toBe(1);
  });
});
