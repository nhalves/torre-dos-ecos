import { describe, expect, it } from 'vitest';
import { passoCombate } from './combate';
import { COMPASSO_CIDADE_S, MONSTROS_POR_ANDAR, OURO_MAXIMO, PAUTA_COMPASSOS, PREMIO_NOITE, RUAS_POR_NOITE, VERSAO_SAVE } from './config';
import { multEstrada, noitesVencidas, temCostume } from './costumes';
import { CIDADES } from './data/cidades';
import { FRASES } from './data/frases';
import { IDS_HEROIS } from './data/herois';
import { MORADORES } from './data/moradores';
import { criarEstadoInicial } from './estado';
import { aceitarAjuda, andarDaCidade, andarNoite, aplausoPorCompasso, baterPalma, cidadeAberta, comecarNoite, compassoEscrito, escreverNaNoite, frasesDoTrio, guardarNoite, metaDaRua, musicaDoTrio, partir, prepararCidade, tentarRuaDeNovo, trioSugerido, valorNaRua, type Lugar } from './estrada';
import { ganharOuro } from './ouro';
import { andarDaEntrada } from './pauta';
import { monstrosPorAndar } from './refroes';
import { desserializar, serializar } from './save';
import type { Casa, CidadeId, FraseId, GameState, HeroiId, Noite } from './types';

const zero = () => 0;
const p = (texto: string): Casa[] => texto.split(' ').map((c) => (c === '-' ? '' : (c as FraseId)));
const lugar = (cidade: CidadeId, mais: Partial<Lugar> = {}): Lugar => ({ cidade, gosta: null, ajudas: [], bagagem: 1, ...mais });

function naEstrada(andar = 1150): GameState {
  const s = criarEstadoInicial(0);
  for (const id of IDS_HEROIS) {
    s.herois[id].nivel = 10;
    s.instrumentos.niveis[id] = 1;
  }
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  for (const f of FRASES) s.musica.frases[f.id] = 1;
  s.musica.daCidade = p('- marcha - janela - oracao - vidrofino');
  return s;
}
const TRIO: HeroiId[] = ['bruna', 'ravi', 'lucia'];
const comeca = (s: GameState, cidade: CidadeId = 'falatorio', escrita: Casa[] = musicaDoTrio(s, cidade, TRIO)) => comecarNoite(s, cidade, 0, TRIO, escrita)!;
const vence = (s: GameState, n: Noite) => andarNoite(s, { ...n, aplauso: metaDaRua(n) * 0.9999999 }, 5, zero);

describe('as cidades', () => {
  it('abrem com o recorde e só depois do concerto da praça', () => {
    const s = naEstrada(999);
    expect(cidadeAberta(s, 'falatorio')).toBe(true);
    expect(cidadeAberta(s, 'vidraca')).toBe(false);
    s.estatisticas.andarMaxHistorico = andarDaCidade('vidraca');
    expect(cidadeAberta(s, 'vidraca')).toBe(true);
    s.musica.daCidade = [];
    expect(cidadeAberta(s, 'falatorio')).toBe(false);
  });
  it('cada uma lê a mesma música de outro jeito', () => {
    const casas = p('- marcha - janela oracao assobio amem vidrofino');
    const valores = CIDADES.map((c) => valorNaRua(lugar(c.id), casas));
    expect(new Set(valores).size).toBe(3);
    for (const v of valores) expect(v).toBeGreaterThan(0);
  });
  it('em Falatório a pausa atrapalha a frase que vem depois', () => {
    const l = lugar('falatorio');
    expect(aplausoPorCompasso(l, p('- marcha - - - - - -'))[1]).toBeLessThan(aplausoPorCompasso(l, p('alvorada marcha - - - - - -'))[1]);
  });
  it('em Contramão o fim escrito soa primeiro, e o começo vale mais', () => {
    const s = naEstrada();
    const n = comeca(s, 'contramao', p('marcha - - - - - - amem'));
    // Tomé não está no trio: a frase dele sai
    expect(n.escrita[7]).toBe('');
    expect(compassoEscrito(n)).toBe(PAUTA_COMPASSOS - 1);
    const v = aplausoPorCompasso(lugar('contramao'), p('marcha - - - - - - marcha'));
    expect(v[0]).toBeGreaterThan(v[7]);
  });
  it('todo morador muda alguma coisa, e nenhum quebra a conta', () => {
    for (const c of CIDADES) for (const m of MORADORES) {
      const v = valorNaRua(lugar(c.id, { ajudas: [m.id], gosta: 'bruna' }), p('marcha - marcha janela tinido assobio - meianota'), 3);
      expect(Number.isFinite(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(valorNaRua(lugar(c.id, { gosta: 'bruna' }), p('marcha - marcha janela tinido assobio - meianota'), 3));
    }
  });
});

describe('a noite', () => {
  it('pode começar logo depois de um recomeço, com os heróis sem nível', () => {
    const s = naEstrada();
    for (const id of IDS_HEROIS) s.herois[id].nivel = 0;
    expect(comecarNoite(s, 'contramao', 0, trioSugerido(s, 'contramao'), [])).not.toBeNull();
  });
  it('não começa fechada, com trio errado ou no meio de uma câmara', () => {
    const s = naEstrada();
    expect(comecarNoite(s, 'falatorio', 1, TRIO, [])).toBeNull();
    expect(comecarNoite(s, 'falatorio', 0, ['bruna', 'bruna', 'ravi'], [])).toBeNull();
    expect(comecarNoite(naEstrada(700), 'falatorio', 0, TRIO, [])).toBeNull();
  });
  it('vence rua a rua com uma ajuda em cada, e a quinta termina', () => {
    const s = naEstrada();
    let n = comeca(s);
    for (let r = 0; r < RUAS_POR_NOITE - 1; r++) {
      n = vence(s, n);
      expect(n.fase).toBe('oferta');
      expect(new Set(n.oferta).size).toBe(3);
      expect(n.oferta.some((m) => n.ajudas.includes(m))).toBe(false);
      n = aceitarAjuda(n, n.oferta[0]);
      expect(n.rua).toBe(r + 1);
    }
    expect(vence(s, n).fase).toBe('ganhou');
  });
  it('a rua dorme sem aplauso, e tentar de novo guarda as ajudas', () => {
    const s = naEstrada();
    let n = aceitarAjuda(vence(s, comeca(s, 'falatorio', p('- - - - - - - -'))), 'padeira');
    n = { ...n, fase: 'toca', ajudas: ['coro'] };
    for (let i = 0; i < 400 && n.fase === 'toca'; i++) n = andarNoite(s, n, 0.5, zero);
    expect(n.fase).toBe('perdeu');
    const dois = tentarRuaDeNovo(n);
    expect([dois.fase, dois.aplauso, dois.rua, dois.ajudas]).toEqual(['toca', 0, n.rua, ['coro']]);
  });
  it('passos curtos e longos dão a mesma conta', () => {
    const s = naEstrada();
    const n = comeca(s);
    let a = n;
    for (let i = 0; i < 100; i++) a = andarNoite(s, a, 0.1, zero);
    expect(a.aplauso).toBeCloseTo(andarNoite(s, n, 10, zero).aplauso, 4);
  });
  it('a mudança só entra quando a volta acaba', () => {
    const s = naEstrada();
    let n = andarNoite(s, comeca(s, 'falatorio', p('marcha marcha - - - - - -')), COMPASSO_CIDADE_S * 1.5, zero);
    n = escreverNaNoite(s, n, p('passo passo passo - - - - -'));
    expect(n.tocando[0]).toBe('marcha');
    n = andarNoite(s, n, COMPASSO_CIDADE_S * 7, zero);
    expect(n.tocando[0]).toBe('passo');
  });
  it('a palma vale perto da virada, uma vez, e some no compasso seguinte', () => {
    const s = naEstrada();
    const n = andarNoite(s, comeca(s), COMPASSO_CIDADE_S * 1.01, zero);
    const uma = baterPalma(n);
    expect(uma.palma).toBe('perfeita');
    expect(uma.noite.palma).toBeGreaterThan(0);
    expect(baterPalma(uma.noite).palma).toBe('fora');
    expect(baterPalma({ ...n, posicao: 1.5 }).palma).toBe('fora');
    expect(andarNoite(s, uma.noite, COMPASSO_CIDADE_S, zero).palma).toBe(0);
  });
  it('o grupo só escreve o que o trio sabe', () => {
    const s = naEstrada();
    for (const c of musicaDoTrio(s, 'vidraca', TRIO)) if (c !== '') expect(frasesDoTrio(s, TRIO)).toContain(c);
  });
});

describe('o que volta para a torre', () => {
  it('a noite nova dá força e costume; repetir não dá outra vez', () => {
    const s = naEstrada();
    const n: Noite = { ...comeca(s), fase: 'ganhou' };
    const um = guardarNoite(s, n);
    expect([noitesVencidas(um), multEstrada(um), temCostume(um, 'falatorio')]).toEqual([1, PREMIO_NOITE, true]);
    expect(multEstrada(guardarNoite(um, n))).toBe(PREMIO_NOITE);
    expect(monstrosPorAndar(s)).toBe(MONSTROS_POR_ANDAR);
    expect(monstrosPorAndar(um)).toBe(8);
  });
  it('Contramão aproxima a entrada direta', () => {
    const s = naEstrada(1155);
    const antes = andarDaEntrada(s)!;
    s.estrada.noites.contramao = 1;
    expect(andarDaEntrada(s)).toBe(antes + 100);
  });
  it('quem viaja não luta na torre, e volta a lutar depois', () => {
    const s = naEstrada();
    const dano = (e: GameState) => {
      const c = structuredClone(e);
      const antes = (c.combate.hp = c.combate.hpMax = 1e300);
      passoCombate(c, 1, () => 0.99, []);
      return antes - c.combate.hp;
    };
    expect(dano(partir(s, IDS_HEROIS))).toBe(0);
    expect(partir(partir(s, TRIO), []).estrada.fora).toEqual([]);
  });
  it('o ouro para no limite em vez de virar infinito', () => {
    const s = naEstrada();
    s.ouro = OURO_MAXIMO;
    ganharOuro(s, 1e307);
    expect(s.ouro).toBe(OURO_MAXIMO);
  });
});

describe('o save da estrada', () => {
  it('vai e volta', () => {
    const s = prepararCidade(naEstrada(), 'vidraca', TRIO, p('marcha - - - - - - assobio'));
    s.estrada.noites.vidraca = 2;
    const r = desserializar(serializar(s), 0);
    expect(r.ok && r.estado.estrada).toEqual(s.estrada);
  });
  it('um save da 4.1 ganha a estrada vazia e não perde nada', () => {
    const s = naEstrada();
    const velho = JSON.parse(serializar(s)) as Record<string, unknown>;
    delete velho.estrada;
    velho.versaoSave = 23;
    const r = desserializar(JSON.stringify(velho), 0);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.estado.versaoSave).toBe(VERSAO_SAVE);
    expect(noitesVencidas(r.estado)).toBe(0);
    expect(r.estado.musica).toEqual(s.musica);
  });
  it('conserta valores impossíveis e traz quem ficou fora', () => {
    const velho = JSON.parse(serializar(naEstrada()));
    velho.estrada = { noites: { falatorio: 99, vidraca: -3, contramao: 'x' }, musicas: { falatorio: ['nada', 7] }, trios: { falatorio: ['bruna', 'bruna', 'bruna'] }, fora: ['bruna'] };
    const r = desserializar(JSON.stringify(velho), 0);
    expect(r.ok && r.estado.estrada.noites).toEqual({ falatorio: 3, vidraca: 0, contramao: 0 });
    expect(r.ok && r.estado.estrada.fora).toEqual([]);
  });
});
