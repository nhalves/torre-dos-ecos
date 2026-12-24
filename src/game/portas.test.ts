import { describe, expect, it } from 'vitest';
import { escolherPorta, passoCombate, tocarInimigo, usarHabilidade } from './combate';
import { ANDARES_POR_PORTA, INSTRUMENTO_MAX, PORTA_ESPERA_S, PORTA_REFROES_MAX } from './config';
import { PORTA_POR_ID, PORTAS } from './data/portas';
import { INSTRUMENTOS } from './data/instrumentos';
import { criarEstadoInicial } from './estado';
import { dpsEfetivo, podeUsarHabilidade } from './habilidades';
import { ofertaHeroi, tempoChefe } from './herois';
import { ganharInstrumento, instrumentoDoAndar, limiteDoOrgao } from './instrumentos';
import { chefeDoAndar, haChefe, hpInimigo } from './monstros';
import { naEncruzilhada, portaAtual, portaPreferida, prepararEncruzilhada, proximaEncruzilhada, sortearPortas, trechoDoAndar } from './portas';
import { pagarPorta } from './premios';
import { prestigiar } from './prestigio';
import { escolhasPendentes, monstrosPorAndar } from './refroes';
import { regrasDeAgora } from './regras';
import { exportarBase64, importarBase64 } from './save';
import { criarTentativa } from './semana';
import type { EventoJogo, GameState, PortaId } from './types';
import { IDS_HEROIS } from './data/herois';

/** Um grupo forte no andar pedido, com a luta começando. */
function no(andar: number, porta?: PortaId, premio = true): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  for (const id of IDS_HEROIS) s.herois[id].nivel = 400;
  s.configuracoes.habilidadesAuto = false;
  const t = trechoDoAndar(andar);
  if (porta) s.portas.caminho = Array.from({ length: t + 1 }, () => ({ porta, premio }));
  s.combate.hp = s.combate.hpMax = hpInimigo(andar);
  s.combate.espera = 0;
  return s;
}
const meio = () => 0.5;

describe('encruzilhadas', () => {
  it('aparecem no 301 e depois a cada 25 andares', () => {
    expect([300, 301, 325, 326, 350, 351].map(trechoDoAndar)).toEqual([-1, 0, 0, 1, 1, 2]);
    expect(proximaEncruzilhada(no(40))).toBe(300);
    expect(proximaEncruzilhada(no(301))).toBe(325);
    const s = no(300);
    const ev: EventoJogo[] = [];
    prepararEncruzilhada(s, meio, ev);
    expect(ev).toEqual([]);
    s.andarAtual = s.andarMax = 301;
    prepararEncruzilhada(s, meio, ev);
    expect(ev).toEqual([{ tipo: 'encruzilhada' }]);
    expect(naEncruzilhada(s)).toBe(true);
  });

  it('mostram dois tipos diferentes, sempre um do preferido, e nunca a porta anterior', () => {
    for (let i = 0; i < 300; i++) {
      const s = no(326, 'cofre');
      s.portas.caminho.length = 1;
      s.portas.sozinho = 'fartura';
      const [a, b] = sortearPortas(s, Math.random);
      expect(PORTA_POR_ID[a].tipo).not.toBe(PORTA_POR_ID[b].tipo);
      expect([a, b].some((id) => PORTA_POR_ID[id].tipo === 'fartura')).toBe(true);
      expect([a, b]).not.toContain('cofre');
    }
  });

  it('a luta para, e sem escolha o grupo entra sozinho na preferida', () => {
    const s = no(301);
    s.portas.sozinho = 'ritmo';
    const ev: EventoJogo[] = [];
    prepararEncruzilhada(s, Math.random, ev);
    const hp = s.combate.hp;
    passoCombate(s, PORTA_ESPERA_S - 1, meio, ev);
    expect(s.combate.hp).toBe(hp);
    expect(podeUsarHabilidade(s, 'icaro')).toBe(false);
    const vai = portaPreferida(s);
    passoCombate(s, 2, meio, ev);
    expect(PORTA_POR_ID[vai].tipo).toBe('ritmo');
    expect(portaAtual(s)).toBe(vai);
    expect(naEncruzilhada(s)).toBe(false);
  });

  it('só dá para entrar em uma das duas da mesa', () => {
    const s = no(301);
    s.portas.oferta = ['sinos', 'cofre'];
    expect(escolherPorta(s, 'poco').estado).toBe(s);
    const r = escolherPorta(s, 'cofre', meio);
    expect(r.estado.portas.caminho).toEqual([{ porta: 'cofre', premio: true }]);
    expect(escolherPorta(r.estado, 'sinos').estado).toBe(r.estado);
  });

  it('bem antes do recorde o grupo repete a última, sem parar e sem prêmio', () => {
    const s = no(301);
    s.estatisticas.andarMaxHistorico = 600;
    s.portas.ultima = 'rivais';
    prepararEncruzilhada(s, meio, []);
    expect(s.portas.caminho).toEqual([{ porta: 'rivais', premio: false }]);
    s.andarAtual = s.andarMax = 326;
    const antes = s.camaras.chaves;
    pagarPorta(s, meio, []);
    expect(s.camaras.chaves).toBe(antes);
  });

  it('quem já estava lá em cima encontra a próxima, sem dever as de trás', () => {
    const s = no(407);
    prepararEncruzilhada(s, meio, []);
    expect(s.portas.caminho.map((t) => t.porta)).toEqual(['', '', '', '']);
    expect(naEncruzilhada(s)).toBe(true);
  });

  it('o Sino apaga o caminho e guarda o que se conheceu', () => {
    const s = no(330, 'cofre');
    Object.assign(s.portas, { conhecidas: ['cofre'], ultima: 'cofre', sozinho: 'briga', refroes: 2, dobro: true });
    const d = prestigiar(s, 0, [], meio);
    expect(d.portas).toMatchObject({ caminho: [], refroes: 0, dobro: false, conhecidas: ['cofre'], ultima: 'cofre', sozinho: 'briga' });
  });

  it('não existem na torre da semana', () => {
    const t = criarTentativa(no(400), 10);
    t.andarAtual = t.andarMax = 326;
    prepararEncruzilhada(t, meio, []);
    expect(naEncruzilhada(t)).toBe(false);
    expect(portaAtual(t)).toBe(null);
    expect(Object.values(t.instrumentos.niveis).every((n) => n === 0)).toBe(true);
  });
});

describe('regra de cada porta', () => {
  it('todas têm uma regra testada aqui', () => {
    expect(PORTAS).toHaveLength(12);
    expect(new Set(PORTAS.map((p) => p.id)).size).toBe(12);
  });
  it('Corredor dos sinos: chefe a cada 5', () => {
    expect(haChefe(no(305, 'sinos'), 305)).toBe(true);
    expect(haChefe(no(305, 'cofre'), 305)).toBe(false);
  });
  it('Porta selada e Poço mudam o relógio; o Poço cala as regras', () => {
    const base = tempoChefe(no(310, 'cofre'));
    expect(tempoChefe(no(310, 'selada'))).toBeCloseTo(base * 0.6);
    expect(tempoChefe(no(310, 'poco'))).toBeCloseTo(base + 10);
    expect(regrasDeAgora(no(310, 'poco'))).toEqual([]);
    expect(regrasDeAgora(no(310, 'cofre'))).toHaveLength(2);
  });
  it('Escada torta dobra os monstros e Pedágio cobra na entrada e barateia os heróis', () => {
    expect(monstrosPorAndar(no(303, 'torta'))).toBe(2 * monstrosPorAndar(no(303, 'cofre')));
    const s = no(301);
    s.ouro = 100;
    s.portas.oferta = ['pedagio', 'sinos'];
    const d = escolherPorta(s, 'pedagio', meio).estado;
    expect(d.ouro).toBe(50);
    expect(ofertaHeroi(d, 'bruna', 1).custo / ofertaHeroi(s, 'bruna', 1).custo).toBeCloseTo(0.3);
  });
  it('Sala sem eco cala as habilidades; Sonolentos e Espelhos mudam o grupo', () => {
    expect(podeUsarHabilidade(no(303, 'semeco'), 'bruna')).toBe(false);
    expect(podeUsarHabilidade(no(303, 'cofre'), 'bruna')).toBe(true);
    const base = dpsEfetivo(no(303, 'cofre'));
    expect(dpsEfetivo(no(303, 'sonolenta')) / base).toBeCloseTo(1.8);
    expect(dpsEfetivo(no(303, 'espelhos')) / base).toBeCloseTo(0.75);
    expect(tocarInimigo(no(303, 'sonolenta'), meio).dano).toBeLessThanOrEqual(1);
    expect(tocarInimigo(no(303, 'cofre'), meio).dano).toBeGreaterThan(1);
  });
  it('Tambores: metade da recarga e um segundo do relógio', () => {
    const usar = (porta: PortaId) => {
      const s = no(310, porta);
      s.combate.chefeTempoRestante = 20;
      return usarHabilidade(s, 'bruna').estado;
    };
    expect(usar('tambores').recargas.bruna).toBeCloseTo(usar('cofre').recargas.bruna / 2);
    expect(usar('tambores').combate.chefeTempoRestante).toBe(19);
  });
});

describe('prêmio da saída', () => {
  const sair = (porta: PortaId, mudar?: (s: GameState) => void) => {
    const s = no(326, porta);
    s.portas.caminho.length = 1;
    mudar?.(s);
    const ev: EventoJogo[] = [];
    pagarPorta(s, meio, ev);
    return { s, ev };
  };
  it('cada tipo de prêmio chega', () => {
    expect(sair('escura').s.fragmentos).toBe(1000);
    expect(sair('rivais').s.camaras.chaves).toBe(no(1).camaras.chaves + 1);
    expect(sair('cofre').s.ouro).toBeGreaterThan(0);
    expect(sair('selada').s.estatisticas.itensObtidos).toBe(1);
    expect(escolhasPendentes(sair('semeco').s)).toBe(escolhasPendentes(no(326)) + 1);
  });
  it('o Realejo dobra, e os refrões a mais têm teto', () => {
    expect(sair('escura', (s) => (s.portas.dobro = true)).s.fragmentos).toBe(2000);
    expect(sair('semeco', (s) => (s.portas.refroes = PORTA_REFROES_MAX)).s.portas.refroes).toBe(PORTA_REFROES_MAX);
  });
  it('só sai no primeiro andar do trecho seguinte', () => {
    const s = no(327, 'escura');
    pagarPorta(s, meio, []);
    expect(s.fragmentos).toBe(0);
  });
});

describe('instrumentos', () => {
  it('um guardião a cada 50 andares, do 350 em diante, e a volta recomeça', () => {
    expect(INSTRUMENTOS.map((_, i) => instrumentoDoAndar(350 + i * 50)?.heroi)).toEqual(['bruna', 'ravi', 'lucia', 'tome', 'icaro', 'kira']);
    expect(instrumentoDoAndar(650)?.heroi).toBe('bruna');
    expect(instrumentoDoAndar(300)).toBe(null);
    expect(chefeDoAndar(350).nome).toBe('Tambor-Mor');
  });
  it('cada vitória inédita na subida afina um ponto, até o máximo', () => {
    const s = no(350, 'cofre');
    for (let i = 0; i < INSTRUMENTO_MAX + 2; i++) ganharInstrumento(s, 350, []);
    expect(s.instrumentos.niveis.bruna).toBe(INSTRUMENTO_MAX);
    const t = no(360, 'cofre');
    ganharInstrumento(t, 350, []);
    expect(t.instrumentos.niveis.bruna).toBe(0);
  });
  it('o tempo que sobra fica no Órgão e entra no chefe seguinte', () => {
    const s = no(320, 'cofre');
    s.instrumentos.niveis.tome = 1;
    s.instrumentos.orgao = 0;
    s.combate.chefeTempoRestante = 25;
    s.combate.hp = 1e-9;
    passoCombate(s, 0.05, meio, []);
    expect(s.instrumentos.orgao).toBe(limiteDoOrgao(s));
    s.andarAtual = s.andarMax = 329;
    s.monstrosNoAndar = 99;
    s.combate.chefeTempoRestante = null;
    for (let i = 0; i < 400 && s.combate.chefeTempoRestante === null; i++) {
      s.combate.hp = Math.min(s.combate.hp, 1e-9);
      if (naEncruzilhada(s)) Object.assign(s, escolherPorta(s, s.portas.oferta[0], meio).estado);
      passoCombate(s, 0.05, meio, []);
    }
    expect(s.combate.chefeTempoRestante).toBeGreaterThan(tempoChefe(s));
    expect(s.instrumentos.orgao).toBe(0);
  });
  it('a Harmônica racha o chefe duas vezes durante o Estilhaço', () => {
    const s = no(310, 'cofre');
    s.instrumentos.niveis.lucia = 1;
    Object.assign(s.combate, { chefeTempoRestante: 1000, estilhaco: 1000, hpMax: 1e300, hp: 6e299 });
    const ev: EventoJogo[] = [];
    passoCombate(s, 0.05, meio, ev);
    s.combate.hp = 3e299;
    passoCombate(s, 0.05, meio, ev);
    passoCombate(s, 0.05, meio, ev);
    expect(ev.filter((e) => e.tipo === 'rachadura')).toHaveLength(2);
    expect(s.combate.atordoado).toBeGreaterThan(3);
  });
});

describe('save', () => {
  it('guarda caminho, coleção e afinação, e arruma o que vier errado', () => {
    const s = no(340, 'cofre');
    Object.assign(s.portas, { conhecidas: ['cofre'], ultima: 'cofre', sozinho: 'briga', refroes: 1 });
    s.instrumentos.niveis.kira = 3;
    const r = importarBase64(exportarBase64(s));
    if (!r.ok) throw new Error('não abriu');
    expect(r.estado.portas).toEqual(s.portas);
    expect(r.estado.instrumentos).toEqual(s.instrumentos);
    const ruim = JSON.parse(JSON.stringify(s));
    ruim.portas = { caminho: [{ porta: 'xx', premio: 1 }, 3], oferta: ['cofre'], espera: 999, refroes: 50, dobro: false, sozinho: 'nada', direto: false, ultima: 'zz', conhecidas: ['cofre', 'oi'] };
    ruim.instrumentos = { niveis: { bruna: 77 }, orgao: 500 };
    const q = importarBase64(exportarBase64(ruim));
    if (!q.ok) throw new Error('não abriu');
    expect(q.estado.portas).toMatchObject({ caminho: [{ porta: '', premio: false }, { porta: '', premio: false }], oferta: [], refroes: PORTA_REFROES_MAX, sozinho: '', ultima: '', conhecidas: ['cofre'] });
    expect(q.estado.instrumentos).toMatchObject({ niveis: { bruna: INSTRUMENTO_MAX, ravi: 0 }, orgao: 0 });
  });
  it('um save da 3.4 abre sem nada disso e sem perder o resto', () => {
    const s = JSON.parse(JSON.stringify(no(512)));
    delete s.portas;
    delete s.instrumentos;
    s.versaoSave = 18;
    const r = importarBase64(exportarBase64(s));
    if (!r.ok) throw new Error('não abriu');
    expect(r.estado.andarMax).toBe(512);
    expect(r.estado.portas.caminho).toEqual([]);
    expect(Object.values(r.estado.instrumentos.niveis)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(ANDARES_POR_PORTA).toBe(25);
  });
});
