import { describe, expect, it } from 'vitest';
import {
  andarDaPeca,
  baterCompasso,
  entrarNaCamara,
  hpGuardiao,
  marcaAtual,
  nivelMaximo,
  nivelSugerido,
  novaSequencia,
  pisoDaVida,
  podeEntrar,
  repetirCamara,
  sairDaCamara,
  tamanhoDaSequencia,
} from './camaras';
import { desafiarChefe, iniciarInimigo, mudarAndar, passoCombate, tocarInimigo, usarHabilidade } from './combate';
import { ANUNCIO_SEQUENCIA, CAMARA_FOLEGO, CAMARA_GARANTIA, CAMARA_PARTES, CHAVES_INICIAIS, INVENTARIO_MAX, RESPIRO_CAMARA, VERSAO_SAVE } from './config';
import { CAMARAS } from './data/camaras';
import { criarEstadoInicial } from './estado';
import { enviarExpedicao, passarExpedicoes, receberExpedicao } from './expedicoes';
import { gerarItem } from './itens';
import { prestigiar } from './prestigio';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { EventoJogo, GameState, HeroiId, Slot } from './types';

const meio = () => 0.5;

function pronto(andar = 85, chaves = 5): GameState {
  const s = criarEstadoInicial(0);
  for (const id of Object.keys(s.herois) as HeroiId[]) s.herois[id].nivel = 60;
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = s.metal.recorde = andar;
  s.camaras.chaves = chaves;
  iniciarInimigo(s, meio);
  return s;
}

function dentro(porta: Slot = 'arma', nivel = 1): GameState {
  const s = pronto();
  s.camaras.niveis[porta] = nivel - 1;
  const d = entrarNaCamara(s, porta, nivel);
  d.combate.espera = 0;
  return d;
}

/** Bate até a primeira marca da sequência ficar valendo. */
function ateSequencia(s: GameState, rng = meio): GameState {
  for (let i = 0; i < RESPIRO_CAMARA + ANUNCIO_SEQUENCIA; i++) s = baterCompasso(s, rng).estado;
  return s;
}

describe('portas e chaves', () => {
  it('só abre com o recorde 50, uma chave e fora dos desafios', () => {
    expect(podeEntrar(pronto(), 'arma', 1)).toBe(true);
    expect(podeEntrar(pronto(49), 'arma', 1)).toBe(false);
    expect(podeEntrar(pronto(85, 0), 'arma', 1)).toBe(false);
    expect(podeEntrar({ ...pronto(), desafio: 'tres' }, 'arma', 1)).toBe(false);
    // recorde 85: o último chefe vencido é o do andar 80, que equivale ao nível 4
    expect(podeEntrar(pronto(), 'arma', 4)).toBe(true);
    expect(podeEntrar(pronto(), 'arma', 5)).toBe(false);
  });

  it('chefe dá chave só na primeira vitória da vida', () => {
    const s = pronto(60, 0);
    s.combate.hp = 1e-9;
    s.combate.espera = 0;
    const ev: EventoJogo[] = [];
    passoCombate(s, 0.01, meio, ev);
    expect(s.camaras.chaves).toBe(1);
    expect(ev.some((e) => e.tipo === 'chave')).toBe(true);
    s.andarAtual = 60;
    iniciarInimigo(s, meio);
    s.combate.hp = 1e-9;
    s.combate.espera = 0;
    passoCombate(s, 0.01, meio, []);
    expect(s.camaras.chaves).toBe(1);
  });

  it('chegar ao andar 50 avisa que as portas abriram, uma vez', () => {
    const s = pronto(49, 0);
    s.monstrosNoAndar = 9;
    s.combate.hp = 1e-9;
    s.combate.espera = 0;
    const ev: EventoJogo[] = [];
    passoCombate(s, 0.01, meio, ev);
    expect(s.andarAtual).toBe(50);
    expect(ev.filter((e) => e.tipo === 'camarasAbertas')).toHaveLength(1);
  });

  it('a viagem às Vilas mudas traz uma chave só quando completa', () => {
    const vai = enviarExpedicao(pronto(85, 0), 'vilas', 'ravi');
    expect(receberExpedicao(vai, 'vilas', meio).estado.camaras.chaves).toBe(0);
    passarExpedicoes(vai, 9 * 3600, []);
    expect(receberExpedicao(vai, 'vilas', meio).estado.camaras.chaves).toBe(1);
  });
});

describe('nível sugerido', () => {
  it('acompanha a força da subida e volta ao já vencido quando o grupo recomeça', () => {
    const s = pronto(125);
    expect(nivelSugerido(s, 'arma')).toBe(8);
    s.camaras.niveis.arma = 3;
    s.andarMax = 20;
    expect(nivelSugerido(s, 'arma')).toBe(3);
    s.camaras.niveis.arma = 0;
    expect(nivelSugerido(s, 'arma')).toBe(1);
    expect(nivelMaximo(s, 'arma')).toBe(8);
    s.camaras.niveis.arma = 8;
    expect(nivelMaximo(s, 'arma')).toBe(9);
  });
});

describe('a luta', () => {
  it('guarda a torre e devolve igual ao sair, sem gastar a chave', () => {
    const antes = pronto();
    antes.recargas.bruna = 7;
    const s = entrarNaCamara(antes, 'arma', 1);
    expect(s.combate.hpMax).toBe(hpGuardiao('arma', 1));
    expect(s.recargas.bruna).toBe(0);
    const fora = sairDaCamara(s);
    expect(fora).toEqual(antes);
  });

  it('andar, chefe e auto-subir não mexem na luta', () => {
    const s = dentro();
    expect(mudarAndar(s, -1)).toBe(s);
    expect(desafiarChefe(s)).toBe(s);
  });

  it('golpe sem defesa tira fôlego; no anel, não', () => {
    let s = ateSequencia(dentro());
    expect(marcaAtual(s.camaras.luta)).toBe('golpe');
    s = baterCompasso(s, meio).estado;
    expect(s.camaras.luta!.folego).toBe(CAMARA_FOLEGO - 1);
    const t = tocarInimigo(s, meio, 'perfeito');
    expect(t.dano).toBeGreaterThan(0);
    s = baterCompasso(t.estado, meio).estado;
    expect(s.camaras.luta!.folego).toBe(CAMARA_FOLEGO - 1);
    expect(s.camaras.luta!.respostas).toEqual([false, true]);
  });

  it('uma habilidade cobre um golpe só', () => {
    let s = ateSequencia(dentro());
    s = usarHabilidade(s, 'bruna', meio).estado;
    s = baterCompasso(s, meio).estado;
    expect(s.camaras.luta!.folego).toBe(CAMARA_FOLEGO);
    s = baterCompasso(s, meio).estado;
    expect(s.camaras.luta!.folego).toBe(CAMARA_FOLEGO - 1);
  });

  it('golpe falso pune quem toca no anel e ignora quem espera', () => {
    let s = dentro('amuleto', 1);
    s = ateSequencia(s);
    s.camaras.luta!.sequencia = ['finta', 'finta', 'golpe'];
    s = baterCompasso(s, meio).estado;
    expect(s.camaras.luta!.folego).toBe(CAMARA_FOLEGO);
    const t = tocarInimigo(s, meio, 'perfeito');
    expect(t.dano).toBe(0);
    expect(t.estado.camaras.luta!.folego).toBe(CAMARA_FOLEGO - 1);
    expect(tocarInimigo(t.estado, meio, 'perfeito').estado.camaras.luta!.folego).toBe(CAMARA_FOLEGO - 1);
  });

  it('a sequência toda defendida abre a couraça e devolve um fôlego', () => {
    let s = ateSequencia(dentro('armadura', 1));
    expect(s.combate.escudo).toBeGreaterThan(0);
    s.camaras.luta!.folego = 3;
    while (s.camaras.luta!.sequencia.length > 0) s = baterCompasso(tocarInimigo(s, meio, 'perfeito').estado, meio).estado;
    expect(s.combate.escudo).toBe(0);
    expect(s.combate.atordoado).toBeGreaterThan(0);
    expect(s.camaras.luta!.folego).toBe(4);
  });

  it('nem o grupo mais forte derruba mais de um pedaço por sequência', () => {
    let s = dentro();
    s.combate.hp = s.combate.hpMax = 1;
    s = tick(s, 5, meio).estado;
    expect(s.camaras.luta!.partes).toBe(CAMARA_PARTES);
    expect(s.combate.hp).toBeCloseTo(pisoDaVida(s));
    for (let v = 1; v < CAMARA_PARTES; v++) {
      s = ateSequencia(s);
      while (s.camaras.luta!.sequencia.length > 0) s = baterCompasso(tocarInimigo(s, meio, 'perfeito').estado, meio).estado;
      expect(s.camaras.luta!.partes).toBe(CAMARA_PARTES - v);
      if (v < CAMARA_PARTES - 1) s = tick(s, 1, meio).estado;
    }
    const fim = tick(s, 1, meio);
    expect(fim.eventos.some((e) => e.tipo === 'camaraVencida')).toBe(true);
    expect(fim.estado.camaras.luta).toBeNull();
    expect(fim.estado.andarAtual).toBe(85);
  });

  it('perde sem fôlego ou sem tempo, e a chave fica', () => {
    let s = dentro('arma', 1);
    const ev: EventoJogo[] = [];
    for (let i = 0; i < 80 && s.camaras.luta; i++) {
      const r = baterCompasso(s, meio);
      s = r.estado;
      ev.push(...r.eventos);
    }
    expect(ev.find((e) => e.tipo === 'camaraPerdida')).toMatchObject({ motivo: 'folego', nivel: 1 });
    expect(s.camaras.chaves).toBe(5);
    const r = tick(dentro('arma', 45), 200, meio);
    expect(r.eventos.find((e) => e.tipo === 'camaraPerdida')).toMatchObject({ motivo: 'tempo' });
    expect(r.estado.camaras.chaves).toBe(5);
    expect(r.estado.estatisticas.chefesFalhados).toBe(0);
  });

  it('com a luta parada só a vila anda', () => {
    const s = dentro();
    s.construcoes.fogueira = 10;
    const r = tick(s, 5, meio, true).estado;
    expect(r.combate).toEqual(s.combate);
    expect(r.ouro).toBeGreaterThan(s.ouro);
  });

  it('sequências respeitam o que cada porta promete', () => {
    for (let n = 1; n < 20; n++) {
      for (const x of [0, 0.3, 0.7, 0.999]) {
        const rng = () => x;
        expect(novaSequencia('arma', n, rng).every((m) => m === 'golpe')).toBe(true);
        expect(novaSequencia('armadura', n, rng)).not.toContain('finta');
        expect(novaSequencia('amuleto', n, rng)).toContain('finta');
        for (const c of CAMARAS) {
          expect(novaSequencia(c.porta, n, rng)).toHaveLength(tamanhoDaSequencia(n));
          expect(novaSequencia(c.porta, n, rng)).toContain('golpe');
        }
      }
    }
  });

  it('níveis altíssimos não quebram a conta', () => {
    expect(Number.isFinite(hpGuardiao('arma', 500))).toBe(true);
  });
});

describe('prêmio', () => {
  it('repetir entrega na hora a peça da porta, Rara ou melhor, e gasta a chave', () => {
    const s = pronto();
    s.camaras.niveis.amuleto = 3;
    const r = repetirCamara(s, 'amuleto', 3, Math.random);
    const e = r.eventos.find((x) => x.tipo === 'camaraVencida')!;
    expect(e).toMatchObject({ porta: 'amuleto', nivel: 3, lutou: false, novoNivel: false });
    const item = r.estado.inventario.at(-1)!;
    expect(item.slot).toBe('amuleto');
    expect(item.andar).toBe(andarDaPeca(3));
    expect(['raro', 'epico', 'lendario']).toContain(item.raridade);
    expect(r.estado.camaras.chaves).toBe(4);
    expect(r.estado.fragmentos).toBeGreaterThan(0);
    expect(repetirCamara(s, 'amuleto', 4).estado).toBe(s);
  });

  it('a quinta vitória sem Lendário entrega um', () => {
    let s = pronto(85, 10);
    s.camaras.niveis.arma = 1;
    for (let i = 0; i < CAMARA_GARANTIA; i++) s = repetirCamara(s, 'arma', 1, () => 0).estado;
    expect(s.inventario.map((i) => i.raridade)).toEqual(['raro', 'raro', 'raro', 'raro', 'lendario']);
    expect(s.camaras.semLendario).toBe(0);
  });

  it('mochila cheia não transforma o prêmio em fragmentos', () => {
    const s = pronto();
    s.camaras.niveis.arma = 1;
    for (let i = 0; i < INVENTARIO_MAX; i++) s.inventario.push(gerarItem(s, 5, false, meio, 'comum'));
    const r = repetirCamara(s, 'arma', 1, () => 0).estado;
    expect(r.inventario).toHaveLength(INVENTARIO_MAX);
    expect(r.inventario.at(-1)!.raridade).toBe('raro');
  });
});

describe('save das câmaras', () => {
  it('save da versão 10 ganha chaves dos chefes já vencidos, até cinco', () => {
    const antigo = (andar: number) => {
      const s = JSON.parse(serializar(pronto(andar, 0)));
      delete s.camaras;
      delete s.estatisticas.camaras;
      return JSON.stringify({ ...s, versaoSave: 10 });
    };
    for (const [andar, chaves] of [[1, 0], [35, 3], [51, CHAVES_INICIAIS], [240, CHAVES_INICIAIS]]) {
      const r = desserializar(antigo(andar), 0);
      expect(r.ok && r.estado.camaras).toEqual({ chaves, niveis: { arma: 0, armadura: 0, amuleto: 0 }, semLendario: 0, luta: null });
      expect(r.ok && r.estado.versaoSave).toBe(VERSAO_SAVE);
      expect(r.ok && r.estado.andarMax).toBe(andar);
    }
  });

  it('fechar o jogo no meio da luta devolve a torre e a chave', () => {
    const antes = pronto();
    antes.camaras.niveis.arma = 2;
    antes.camaras.semLendario = 3;
    const r = desserializar(serializar(entrarNaCamara(antes, 'arma', 3)), 0);
    expect(r.ok && r.estado).toEqual(antes);
  });

  it('números estragados não passam', () => {
    const s = JSON.parse(serializar(pronto()));
    s.camaras = { chaves: -4, niveis: { arma: 2.7, armadura: 'x' }, semLendario: null, luta: { porta: 'arma' } };
    const r = desserializar(JSON.stringify(s), 0);
    expect(r.ok && r.estado.camaras).toEqual({ chaves: 0, niveis: { arma: 2, armadura: 0, amuleto: 0 }, semLendario: 0, luta: null });
  });

  it('tocar o Sino mantém chaves e níveis e sai da câmara', () => {
    const s = dentro('arma', 3);
    const d = prestigiar(s, 0, [], meio);
    expect(d.camaras).toMatchObject({ chaves: 5, luta: null });
    expect(d.camaras.niveis.arma).toBe(2);
    expect(d.combate.hpMax).toBeLessThan(1000);
  });
});
