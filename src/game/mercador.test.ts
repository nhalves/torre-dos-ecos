import { describe, expect, it } from 'vitest';
import { NIVEL_VILA_MAX, ANDAR_MERCADOR, INVENTARIO_MAX, MERCADOR_VOLTA_MAX_H, MERCADOR_VOLTA_MIN_H } from './config';
import { falaDaVisita, FALAS_MERCADORA } from './data/mercadora';
import { criarEstadoInicial } from './estado';
import { desmontar, fragmentosDoItem, gerarItem } from './itens';
import { fragmentosDaCamara, nivelMaximo } from './camaras';
import { equiparMelhores, melhoraAlguem } from './equipar';
import { chamarMercador, chegarMercador, comprarChave, comprarPeca, encomendar, epicasParaTroca, passarMercador, precoDaChamada, precoDaChave, precoDaChaveEmFragmentos, precoDaPeca, precoDaTroca, trocarEpicas, trocarPecaDaBanca } from './mercador';
import { aplicarGanhosOffline, calcularGanhosOffline, mercadorNaVolta } from './offline';
import { prestigiar } from './prestigio';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { GameState, Raridade } from './types';

const H = 3600;
const meio = () => 0.5;

function pronto(andar = 120): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  for (const h of Object.values(s.herois)) h.nivel = 300;
  s.construcoes.mina = 100;
  return s;
}

function comVisita(raridade: Raridade = 'lendario'): GameState {
  const s = pronto();
  chegarMercador(s, meio, []);
  s.mercador.visita!.peca = gerarItem(s, 120, false, meio, raridade, 'arma');
  return s;
}

describe('visitas', () => {
  it('não aparece antes do andar dela e chega logo depois', () => {
    const cedo = pronto(ANDAR_MERCADOR - 1);
    passarMercador(cedo, 100 * H, meio, []);
    expect(cedo.mercador.visita).toBeNull();
    const r = tick(pronto(ANDAR_MERCADOR), 1, meio);
    expect(r.estado.mercador.visita).not.toBeNull();
    expect(r.eventos).toContainEqual({ tipo: 'mercadorChegou' });
  });

  it('volta entre 4 e 8 horas e fica até a visita seguinte', () => {
    for (const x of [0, 0.5, 0.999]) {
      const s = pronto();
      chegarMercador(s, () => x, []);
      expect(s.mercador.volta).toBeGreaterThanOrEqual(MERCADOR_VOLTA_MIN_H * H);
      expect(s.mercador.volta).toBeLessThanOrEqual(MERCADOR_VOLTA_MAX_H * H);
      const peca = s.mercador.visita!.peca.id;
      passarMercador(s, s.mercador.volta - 1, () => x, []);
      expect(s.mercador.visita!.peca.id).toBe(peca);
      passarMercador(s, 2, () => x, []);
      expect(s.mercador.visita!.peca.id).not.toBe(peca);
      expect(s.mercador.visitas).toBe(2);
    }
  });

  it('o tempo passa com o jogo fechado, sem o limite do ouro', () => {
    const s = pronto();
    chegarMercador(s, meio, []);
    const curta = calcularGanhosOffline(s, 2 * H, meio);
    expect(mercadorNaVolta(s, curta)).toBe(false);
    expect(aplicarGanhosOffline(s, curta, meio).mercador.visitas).toBe(1);
    const longa = calcularGanhosOffline(s, 30 * H, meio);
    expect(mercadorNaVolta(s, longa)).toBe(true);
    expect(aplicarGanhosOffline(s, longa, meio).mercador.visitas).toBe(2);
  });

  it('sobrevive a salvar, fechar e tocar o Sino', () => {
    const s = comprarPeca({ ...comVisita(), fragmentos: 1e6 }).estado;
    const r = desserializar(serializar(s), 0);
    expect(r.ok && r.estado.mercador).toEqual(s.mercador);
    expect(prestigiar(s, 0).mercador).toEqual(s.mercador);
  });

  it('save da versão 11 recebe a primeira visita, e visita estragada é descartada', () => {
    const { mercador: _, ...velho } = pronto();
    const r = desserializar(JSON.stringify({ ...velho, versaoSave: 11 }), 0);
    expect(r.ok && r.estado.mercador).toEqual({ volta: 0, visitas: 0, visita: null, encomenda: '', chamadas: 0 });
    const ruim = desserializar(JSON.stringify({ ...pronto(), mercador: { volta: 1e12, visitas: 3, visita: { peca: { id: 1 } } } }), 0);
    expect(ruim.ok && ruim.estado.mercador).toEqual({ volta: MERCADOR_VOLTA_MAX_H * H, visitas: 3, visita: null, encomenda: '', chamadas: 0 });
  });

  it('sempre tem o que dizer', () => {
    expect(falaDaVisita(1)).toBe(FALAS_MERCADORA[0]);
    for (let n = 0; n < 40; n++) expect(falaDaVisita(n)).toBeTruthy();
    expect(falaDaVisita(FALAS_MERCADORA.length + 1)).toBe(FALAS_MERCADORA[1]);
  });
});

describe('ofertas', () => {
  it('cada oferta vale uma vez por visita e cobra o preço mostrado', () => {
    const s = comVisita();
    s.fragmentos = 1e6;
    s.ouro = 1e60;
    const preco = precoDaPeca(s, s.mercador.visita!.peca);
    const a = comprarPeca(s);
    expect(a.estado.fragmentos).toBe(1e6 - preco);
    expect(a.estado.inventario.map((i) => i.id)).toContain(a.item!.id);
    expect(comprarPeca(a.estado).estado).toBe(a.estado);
    const c = comprarChave(s);
    expect(c.estado.camaras.chaves).toBe(s.camaras.chaves + 1);
    expect(comprarChave(c.estado).estado).toBe(c.estado);
  });

  it('sem dinheiro ou sem visita, nada muda', () => {
    const s = comVisita();
    s.fragmentos = s.ouro = 0;
    for (const f of [comprarPeca, comprarChave, (e: GameState) => trocarEpicas(e, 'arma', meio)]) {
      expect(f(s).estado).toBe(s);
      const vazio = { ...pronto(), fragmentos: 1e6, ouro: 1e60 };
      expect(f(vazio).estado).toBe(vazio);
    }
  });

  it('comprar e desmontar sempre dá prejuízo, mesmo com todos os bônus de fragmentos', () => {
    for (const r of ['epico', 'lendario'] as const) {
      const s = comVisita(r);
      s.construcoes.mina = NIVEL_VILA_MAX;
      s.arvoreEcos.bagagem = 60;
      s.fragmentos = 1e6;
      const peca = s.mercador.visita!.peca;
      expect(precoDaPeca(s, peca)).toBeGreaterThan(fragmentosDoItem(s, peca));
      const { estado, item } = comprarPeca(s);
      expect(desmontar(estado, item!.id).fragmentos).toBeLessThan(1e6);
    }
  });

  it('a troca leva as três Épicas mais fracas, nunca as melhoradas nem as equipadas', () => {
    const s = comVisita();
    const epica = (andar: number) => gerarItem(s, andar, false, meio, 'epico', 'arma');
    const [fraca, media, boa, otima, melhorada] = [10, 20, 30, 90, 1].map(epica);
    melhorada.melhoria = 2;
    s.inventario = [otima, melhorada, media, fraca, boa];
    s.herois.bruna.equip.arma = epica(5);
    expect(epicasParaTroca(s)).toEqual([fraca, media, boa]);
    const r = trocarEpicas(s, 'amuleto', () => 0.1);
    expect(r.item).toMatchObject({ slot: 'amuleto', raridade: 'lendario', andar: 120 });
    expect(r.estado.inventario.map((i) => i.id)).toEqual([otima.id, melhorada.id, r.item!.id]);
    expect(trocarEpicas(s, 'armadura', () => 0.9).item).toMatchObject({ slot: 'armadura', raridade: 'epico' });
    expect(trocarEpicas(r.estado, 'arma').estado).toBe(r.estado);
  });

  it('a peça comprada entra mesmo com a mochila cheia', () => {
    const s = comVisita('epico');
    s.fragmentos = 1e6;
    s.inventario = Array.from({ length: INVENTARIO_MAX }, () => gerarItem(s, 1, false, meio, 'comum'));
    expect(comprarPeca(s).estado.inventario.some((i) => i.id === s.mercador.visita!.peca.id)).toBe(true);
  });

  it('descer de andar não barateia a chave', () => {
    const s = comVisita();
    expect(precoDaChave({ ...s, andarAtual: 1 })).toBe(precoDaChave(s));
    expect(precoDaChave(s)).toBeGreaterThan(1);
  });
});

describe('encomenda e chamada', () => {
  const vestir = (s: GameState, raridade: Raridade, andar: number, melhoria = 0) => {
    for (const h of Object.values(s.herois)) for (const slot of ['arma', 'armadura', 'amuleto'] as const) h.equip[slot] = { ...gerarItem(s, andar, false, meio, raridade, slot), melhoria };
  };

  it('a peça à vista sempre melhora alguém, do tipo pedido', () => {
    let x = 7;
    const rng = () => (x = (x * 16807) % 2147483647) / 2147483647;
    for (const [r, andar, m] of [['comum', 5, 0], ['epico', 120, 50], ['lendario', 120, 0], ['lendario', 130, 50]] as const)
      for (const tipo of ['', 'arma', 'armadura', 'amuleto'] as const)
        for (let i = 0; i < 20; i++) {
          const s = encomendar(pronto(), tipo);
          vestir(s, r, andar, m);
          chegarMercador(s, rng, []);
          const { peca } = s.mercador.visita!;
          if (tipo) expect(peca.slot).toBe(tipo);
          expect(melhoraAlguem(s, peca)).toBe(true);
          s.inventario = [peca];
          expect(equiparMelhores(s)).not.toBe(s);
        }
  });

  it('chamar traz a banca nova na hora, custa o dobro a cada vez e volta ao normal na visita seguinte', () => {
    const s = comVisita();
    s.fragmentos = 1e6;
    const preco = precoDaChamada(s);
    const a = chamarMercador(s, meio).estado;
    expect(a.fragmentos).toBe(1e6 - preco);
    expect(a.mercador.visitas).toBe(s.mercador.visitas + 1);
    expect(a.mercador.visita!.peca.id).not.toBe(s.mercador.visita!.peca.id);
    expect(a.mercador.volta).toBe(s.mercador.volta);
    expect(precoDaChamada(a)).toBe(preco * 2);
    passarMercador(a, a.mercador.volta + 1, meio, []);
    expect(precoDaChamada(a)).toBe(preco);
    const pobre = { ...s, fragmentos: preco - 1 };
    expect(chamarMercador(pobre).estado).toBe(pobre);
  });

  it('a banca chamada em cima da hora fica pelo menos uma hora', () => {
    const s = comVisita();
    s.fragmentos = 1e6;
    s.mercador.volta = 5;
    expect(chamarMercador(s, meio).estado.mercador.volta).toBe(H);
  });

  it('ver outra peça mexe só nela, e não depois de vendida', () => {
    const s = comVisita();
    s.fragmentos = 1e6;
    const r = trocarPecaDaBanca(s, meio).estado;
    expect(r.mercador.visita).toMatchObject({ trocas: 1, reserva: s.mercador.visita!.reserva, pecaVendida: false });
    expect(r.mercador.visita!.peca.id).not.toBe(s.mercador.visita!.peca.id);
    expect(precoDaTroca(r)).toBe(precoDaTroca(s) * 2);
    const vendida = comprarPeca(s).estado;
    expect(trocarPecaDaBanca(vendida).estado).toBe(vendida);
  });

  it('a chave em fragmentos custa mais do que a câmara devolve, e é a mesma da visita', () => {
    const s = comVisita();
    s.construcoes.mina = NIVEL_VILA_MAX;
    s.fragmentos = 1e9;
    s.ouro = 1e60;
    for (const porta of ['arma', 'armadura', 'amuleto'] as const) expect(precoDaChaveEmFragmentos(s)).toBeGreaterThan(fragmentosDaCamara(s, nivelMaximo(s, porta)));
    const r = comprarChave(s, true).estado;
    expect(r.camaras.chaves).toBe(s.camaras.chaves + 1);
    expect(r.ouro).toBe(s.ouro);
    expect(comprarChave(r).estado).toBe(r);
  });

  it('save da versão 32 abre com a visita que tinha, e valores estragados são corrigidos', () => {
    const s = comVisita();
    const velho = JSON.parse(serializar(s));
    velho.versaoSave = 32;
    delete velho.mercador.encomenda;
    delete velho.mercador.chamadas;
    delete velho.mercador.visita.trocas;
    const r = desserializar(JSON.stringify(velho), 0);
    expect(r.ok && r.estado.mercador).toEqual(s.mercador);
    velho.versaoSave = 33;
    Object.assign(velho.mercador, { encomenda: 'constructor', chamadas: 1e300 });
    velho.mercador.visita.trocas = 1e300;
    const ruim = desserializar(JSON.stringify(velho), 0);
    expect(ruim.ok && ruim.estado.mercador).toMatchObject({ encomenda: '', chamadas: 40, visita: { trocas: 40 } });
    expect(ruim.ok && Number.isFinite(precoDaChamada(ruim.estado))).toBe(true);
  });
});
