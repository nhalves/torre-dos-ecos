import { describe, expect, it } from 'vitest';
import { passoCombate } from './combate';
import { VOZES } from './data/regente';
import { COMPASSO_CIDADE_S, MONSTROS_POR_ANDAR, OURO_MAXIMO, PAUTA_COMPASSOS, PREMIO_NOITE, PREMIO_OUTRA_MARGEM, PREMIO_TRES_PASSOS, RUAS_POR_NOITE, VERSAO_SAVE } from './config';
import { multEstrada, noitesVencidas, temCostume } from './costumes';
import { CIDADE_POR_ID, CIDADES } from './data/cidades';
import { FRASES } from './data/frases';
import { IDS_HEROIS } from './data/herois';
import { MORADORES } from './data/moradores';
import { criarEstadoInicial } from './estado';
import { aceitarAjuda, andarDaCidade, andarNoite, aplausoDoAmigo, aplausoPorCompasso, baterPalma, cidadeAberta, comecarNoite, compassoEscrito, desafiarAmigo, escreverNaNoite, frasesDoTrio, guardarNoite, metaDaRua, musicaDoTrio, partir, prepararCidade, tentarRuaDeNovo, trioSugerido, valorNaRua, type Lugar } from './estrada';
import { calcularOuroPorSegundo } from './acampamento';
import { ouroDoTrecho } from './entrada';
import { ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import { adaptarPauta, andarDaEntrada, atende, concertoAtual, efeitoNaTorre, proximaPauta, valorNaTorre } from './pauta';
import { monstrosPorAndar } from './refroes';
import { desserializar, serializar } from './save';
import type { Amigo, Casa, CidadeId, FraseId, GameState, HeroiId, Noite } from './types';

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
    const s = naEstrada(799);
    expect(cidadeAberta(s, 'falatorio')).toBe(true);
    expect(cidadeAberta(s, 'vidraca')).toBe(false);
    s.estatisticas.andarMaxHistorico = andarDaCidade('vidraca');
    expect(cidadeAberta(s, 'vidraca')).toBe(true);
    // quem já tocou lá não perde a cidade, mesmo com o recorde abaixo do dela
    expect(cidadeAberta(s, 'outramargem')).toBe(false);
    s.estrada.noites.outramargem = 1;
    expect(cidadeAberta(s, 'outramargem')).toBe(true);
    s.estrada.noites.outramargem = 0;
    s.musica.daCidade = [];
    expect(cidadeAberta(s, 'falatorio')).toBe(false);
  });
  it('cada uma lê a mesma música de outro jeito', () => {
    const casas = p('- marcha - janela oracao assobio amem vidrofino');
    const valores = CIDADES.map((c) => valorNaRua(lugar(c.id), casas));
    expect(new Set(valores).size).toBe(CIDADES.length);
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
  it('em Três Passos só o primeiro de cada três soa forte', () => {
    const v = aplausoPorCompasso(lugar('trespassos'), p('janela - - janela - - janela -'));
    const fraco = aplausoPorCompasso(lugar('trespassos'), p('- janela - - janela - - janela'));
    expect(v[3]).toBeGreaterThan(fraco[4] * 2);
  });
  it('em Vira-Folha as duas folhas se revezam, e a frase repetida perde força', () => {
    const s = naEstrada(1250);
    const uma = 'marcha - janela - - - - -';
    const iguais = p(`${uma} ${uma}`);
    const l = lugar('virafolha');
    expect(aplausoPorCompasso(l, iguais)[0]).toBeLessThan(aplausoPorCompasso(l, p(`${uma} - moda - - - - - -`))[0]);
    let n: Noite = { ...comeca(s, 'virafolha', iguais), resta: 999, aplauso: -1e9 };
    expect(n.tocando).toHaveLength(16);
    expect(compassoEscrito(n)).toBe(0);
    n = andarNoite(s, n, COMPASSO_CIDADE_S * 8.5, zero);
    expect(compassoEscrito(n)).toBe(8);
    n = andarNoite(s, n, COMPASSO_CIDADE_S * 8, zero);
    expect(compassoEscrito(n)).toBe(0);
  });
  it('em Outra Margem a pessoa escreve quatro compassos e cada rua responde do seu jeito', () => {
    const s = naEstrada(1400);
    const n = comeca(s, 'outramargem', p('marcha janela marcha janela marcha janela marcha janela'));
    expect(n.escrita.slice(4)).toEqual(['', '', '', '']);
    const { ruas } = CIDADE_POR_ID.outramargem;
    expect(n.tocando.slice(4)).toEqual(ruas[0].resposta);
    for (const r of ruas) expect(r.resposta).toHaveLength(4);
    // grave ouvindo agudo soa mais que grave ouvindo grave
    const com = (resposta: Casa[]) => aplausoPorCompasso(lugar('outramargem', { resposta }), p('marcha - - - - - - -'))[0];
    expect(com(p('janela - - -'))).toBeGreaterThan(com(p('nave - - -')) * 1.5);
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
    expect(comecarNoite(naEstrada(690), 'falatorio', 0, TRIO, [])).toBeNull();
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
    s.vozes = VOZES.length;
    const antes = andarDaEntrada(s)!;
    s.estrada.noites.contramao = 1;
    expect(andarDaEntrada(s)).toBe(antes + 100);
  });
  it('Três Passos e Outra Margem mudam a pauta da torre', () => {
    const s = naEstrada(1400);
    const casas = p('marcha - janela - oracao - amem -');
    const antes = casas.map((_, i) => efeitoNaTorre(s, casas, i).dano);
    s.estrada.noites.trespassos = s.estrada.noites.outramargem = 1;
    const depois = casas.map((_, i) => efeitoNaTorre(s, casas, i).dano);
    expect(depois[0]).toBeCloseTo(antes[0] * (1 + PREMIO_TRES_PASSOS));
    expect(depois[2]).toBeCloseTo(antes[2]);
    expect(depois[1]).toBeCloseTo(antes[1] + PREMIO_OUTRA_MARGEM);
    expect(valorNaTorre(s, casas)).toBeGreaterThan(1);
  });
  it('Vira-Folha troca para a pauta guardada que agrada a plateia, e só quando a atual não agrada', () => {
    const s = naEstrada(1400);
    s.andarAtual = 450;
    s.combate.chefeTempoRestante = 60;
    const plateia = concertoAtual(s)!;
    const boa = adaptarPauta(s, musicaDoTrio(s, 'falatorio', TRIO), plateia);
    expect(atende(plateia, boa)).toBe(true);
    const ruim = p('marcha marcha marcha marcha marcha marcha marcha marcha');
    expect(atende(plateia, ruim)).toBe(false);
    s.musica.sozinha = false;
    s.musica.pautas = [ruim, boa, ruim];
    s.musica.ativa = 0;
    expect(proximaPauta(s)).toEqual(ruim);
    s.estrada.noites.virafolha = 1;
    expect(proximaPauta(s)).toEqual(boa);
    s.musica.pautas = [ruim, ruim, ruim];
    expect(proximaPauta(s)).toEqual(ruim);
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
  it('em andar muito alto o ouro fica no teto, e nunca some', () => {
    const s = naEstrada(1760);
    s.ecos = 430_000;
    for (const id in s.construcoes) s.construcoes[id as keyof typeof s.construcoes] = 2000;
    for (const andar of [1250, 1700, 1760, 2500, 9000]) expect(ouroInimigo(s, andar)).toBeGreaterThan(1e200);
    // a folga deixa o ouro crescer até onde a vida dos monstros para
    expect(ouroInimigo(s, 2000)).toBeGreaterThan(ouroInimigo(s, 1760));
    expect(ouroInimigo(s, 9000)).toBeLessThanOrEqual(OURO_MAXIMO);
    s.andarAtual = 1;
    expect(ouroDoTrecho(s, 2500)).toBe(OURO_MAXIMO);
    expect(calcularOuroPorSegundo(s)).toBeGreaterThan(0);
    ganharOuro(s, Infinity);
    expect(s.ouro).toBe(OURO_MAXIMO);
    ganharOuro(s, NaN);
    expect(s.ouro).toBe(OURO_MAXIMO);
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
    expect(r.ok && r.estado.estrada.noites).toEqual({ falatorio: 3, vidraca: 0, contramao: 0, trespassos: 0, virafolha: 0, outramargem: 0 });
    expect(r.ok && r.estado.estrada.fora).toEqual([]);
  });
});

describe('o save da 5.1', () => {
  it('um save da 5.0 ganha as cidades novas sem perder as noites', () => {
    const s = naEstrada(1400);
    s.estrada.noites.falatorio = 2;
    s.estrada.musicas.falatorio = musicaDoTrio(s, 'falatorio', TRIO);
    const velho = JSON.parse(serializar(s));
    velho.versaoSave = 24;
    for (const k of ['mostra', 'resposta', 'naPraca']) delete velho.estrada[k];
    for (const id of ['trespassos', 'virafolha', 'outramargem']) for (const k of ['noites', 'musicas', 'trios']) delete velho.estrada[k][id];
    for (const a of velho.praca.amigos) delete a.noite;
    const r = desserializar(JSON.stringify(velho), 0);
    expect(r.ok && r.estado.estrada).toEqual(s.estrada);
  });
  it('guarda a resposta, a música de 16 compassos e a cidade do código', () => {
    const s = naEstrada(1400);
    s.estrada = { ...s.estrada, resposta: true, naPraca: 'delas', mostra: 'virafolha' };
    s.estrada.noites.virafolha = 1;
    s.estrada.musicas.virafolha = musicaDoTrio(s, 'virafolha', TRIO);
    s.estrada.trios.virafolha = [...TRIO];
    const r = desserializar(serializar(s), 0);
    expect(r.ok && r.estado.estrada).toEqual(s.estrada);
    expect(s.estrada.musicas.virafolha).toHaveLength(16);
  });
});

describe('a noite de um amigo', () => {
  const amigo = (cidade: CidadeId, musica: Casa[]): Amigo => ({ id: 'x', nome: 'Nina', andar: 1400, herois: [], classes: [], refroes: [], semana: 0, melhor: 0, musica: [], passou: false, noite: { cidade, trio: TRIO, musica }, superou: false }) as unknown as Amigo;
  it('é só a praça, sem bagagem, e a meta é o aplauso da música dele', () => {
    const s = naEstrada(1400);
    s.classes.caminho.bruna = 'x' as never;
    const boa = musicaDoTrio(s, 'virafolha', TRIO, 6);
    const a = amigo('virafolha', musicaDoTrio(s, 'virafolha', TRIO, 0));
    s.praca.amigos = [a];
    const n = desafiarAmigo(s, a, TRIO, boa)!;
    expect(n.rua).toBe(RUAS_POR_NOITE - 1);
    expect(metaDaRua(n)).toBeGreaterThan(0);
    expect(Number.isFinite(metaDaRua(n))).toBe(true);
    expect(aplausoDoAmigo(s, { cidade: 'virafolha', trio: TRIO, musica: boa })).toBeGreaterThan(metaDaRua(n));
    const fim = andarNoite(s, n, 500, zero);
    expect(fim.fase).toBe('ganhou');
    const depois = guardarNoite(s, fim);
    expect(depois.praca.amigos[0].superou).toBe(true);
    // não conta como noite vencida
    expect(depois.estrada.noites.virafolha).toBe(0);
    expect(depois.estrada.mostra).toBe('');
  });
  it('não começa em cidade fechada', () => {
    const s = naEstrada(1000);
    expect(desafiarAmigo(s, amigo('outramargem', p('marcha - - - - - - -')), TRIO, [])).toBeNull();
  });
});
