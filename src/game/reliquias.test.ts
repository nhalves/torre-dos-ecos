import { describe, expect, it } from 'vitest';
import { desafiarChefe, tocarInimigo, usarHabilidade } from './combate';
import { RELIQUIA_TALABARTE_MULT, RELIQUIA_SAPATO_ALCANCE, RELIQUIA_GUDE_CHEFE,
  ANDAR_RELIQUIAS, PRECO_RELIQUIA, RELIQUIA_AMPULHETA_S, RELIQUIA_BAQUETA_TOQUES, RELIQUIA_BOCAL_MULT, RELIQUIA_BRASA_MAX, RELIQUIA_CADERNETA_S, RELIQUIA_CONCHA, RELIQUIA_DADO_MULT,
  RELIQUIA_LUVA_INIMIGOS, RELIQUIA_MALA_DANO, RELIQUIA_PORQUINHO_MULT, RELIQUIA_ROLHA_MULT, RELIQUIA_SAPATO_MONSTROS, RELIQUIA_TERCO_MAX_S, RELIQUIA_VELA_S, RELIQUIAS_NA_MOCHILA,
} from './config';
import { LUGARES, RELIQUIAS } from './data/reliquias';
import { criarEstadoInicial } from './estado';
import { dpsEfetivo } from './habilidades';
import { calcularDPS, multCritico } from './herois';
import { chegarMercador, comprarReliquia, precoDaReliquia, reliquiaNaBanca } from './mercador';
import { hpInimigo } from './monstros';
import { prestigiar } from './prestigio';
import { monstrosPorAndar } from './refroes';
import { acharReliquia, chanceDaReliquia, levarReliquia, procurarReliquia, reliquiaDoChefe } from './reliquias';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { EventoJogo, GameState, ReliquiaId } from './types';

const meio = () => 0.5;
const nunca = () => 0.999;

/** Grupo completo contra um chefe que não cai. */
function com(...ids: ReliquiaId[]): GameState {
  const s = criarEstadoInicial(0);
  for (const h of Object.values(s.herois)) h.nivel = 50;
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = 60;
  s.metal.recorde = 60;
  s.combate.hp = s.combate.hpMax = 1e200;
  s.combate.chefeTempoRestante = 30;
  s.combate.golpeEm = 99;
  s.reliquias.achadas = [...ids];
  s.reliquias.usando = [...ids];
  s.refroes.estreia = false;
  s.refroes.recorde = 1e6;
  return s;
}

/** O mesmo grupo contra um monstro comum com esta vida. */
function comMonstro(hp: number, ...ids: ReliquiaId[]): GameState {
  const s = com(...ids);
  s.andarAtual = 61;
  s.andarMax = 61;
  s.combate.chefeTempoRestante = null;
  s.combate.hp = s.combate.hpMax = hp;
  return s;
}

describe('relíquias: a coleção', () => {
  it('são 24, com ids únicos, efeito, história e um lugar que existe', () => {
    expect(RELIQUIAS).toHaveLength(24);
    expect(new Set(RELIQUIAS.map((r) => r.id)).size).toBe(24);
    for (const r of RELIQUIAS) {
      expect(LUGARES.some((l) => l.id === r.lugar)).toBe(true);
      expect(r.efeito.length).toBeGreaterThan(20);
      expect(r.historia.length).toBeGreaterThan(40);
    }
  });

  it('a primeira é certa no primeiro chefe a partir do andar combinado, e antes dele não há nenhuma', () => {
    const s = criarEstadoInicial(0);
    s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = ANDAR_RELIQUIAS - 10;
    const ev: EventoJogo[] = [];
    reliquiaDoChefe(s, () => 0, ev);
    expect(ev).toHaveLength(0);
    s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = ANDAR_RELIQUIAS;
    reliquiaDoChefe(s, nunca, ev);
    expect(ev).toEqual([{ tipo: 'reliquiaAchada', id: 'caderneta' }]);
    expect(s.reliquias.usando).toEqual(['caderneta']);
  });

  it('cada chefe conta uma vez por subida, e a chance cresce até a relíquia vir', () => {
    const s = com('vela');
    const antes = chanceDaReliquia(s, 'regiao3');
    reliquiaDoChefe(s, nunca, []);
    const depois = chanceDaReliquia(s, 'regiao3');
    expect(depois).toBeCloseTo(antes * 2);
    reliquiaDoChefe(s, nunca, []);
    expect(chanceDaReliquia(s, 'regiao3')).toBe(depois);
    for (let i = 0; i < 40; i++) procurarReliquia(s, 'regiao3', nunca, []);
    expect(s.reliquias.achadas).toContain('brasa');
    expect(chanceDaReliquia(s, 'regiao3')).toBe(0);
  });

  it('com as três vagas cheias só entra no lugar de outra, e não se mexe na mochila em luta de chefe', () => {
    let s = comMonstro(1e200, 'vela', 'brasa', 'dado');
    s.reliquias.achadas.push('no');
    expect(levarReliquia(s, 'no')).toBe(s);
    s = levarReliquia(s, 'no', 'brasa');
    expect(s.reliquias.usando).toEqual(['vela', 'no', 'dado']);
    expect(levarReliquia(s, 'no').reliquias.usando).toEqual(['vela', 'dado']);
    s.combate.chefeTempoRestante = 10;
    expect(levarReliquia(s, 'brasa', 'no')).toBe(s);
    expect(levarReliquia(s, 'gude')).toBe(s); // ainda não achada
  });

  it('as que cobram alguma coisa em troca não entram sozinhas', () => {
    const s = com();
    acharReliquia(s, 'rolha', []);
    acharReliquia(s, 'brasa', []);
    expect(s.reliquias.usando).toEqual(['brasa']);
  });

  it('a mercadora vende uma por visita, e a seguinte custa mais', () => {
    let s = com();
    s.fragmentos = 1e6;
    chegarMercador(s, meio, []);
    expect(precoDaReliquia(s)).toBe(PRECO_RELIQUIA);
    s = comprarReliquia(s).estado;
    expect(s.fragmentos).toBe(1e6 - PRECO_RELIQUIA);
    expect(s.reliquias.achadas).toEqual(['porquinho']);
    expect(reliquiaNaBanca(s)).toBeNull();
    expect(comprarReliquia(s).estado).toBe(s);
    chegarMercador(s, meio, []);
    expect(reliquiaNaBanca(s)).toBe('musica');
    expect(precoDaReliquia(s)).toBe(PRECO_RELIQUIA * 2);
  });

  it('a coleção atravessa o Sino, e o que era da subida zera', () => {
    const s = com('porquinho');
    s.reliquias.porquinho = 500;
    s.reliquias.chefes = [10, 20];
    s.reliquias.azar = { regiao3: 2 };
    const d = prestigiar(s, 0, [], meio);
    expect(d.reliquias).toMatchObject({ achadas: ['porquinho'], usando: ['porquinho'], azar: { regiao3: 2 }, porquinho: 0, chefes: [] });
  });
});

describe('relíquias: o que cada uma muda', () => {
  it('Toco de vela: o relógio zera uma vez e volta', () => {
    let s = com('vela');
    s.combate.chefeTempoRestante = 0.5;
    s.recargas.bruna = 50;
    let r = tick(s, 0.5, meio);
    expect(r.eventos).toContainEqual({ tipo: 'reliquia', id: 'vela' });
    expect(r.estado.combate.chefeTempoRestante).toBeCloseTo(RELIQUIA_VELA_S);
    expect(r.estado.recargas.bruna).toBe(0);
    s = r.estado;
    r = tick(s, RELIQUIA_VELA_S, meio);
    expect(r.eventos.some((e) => e.tipo === 'chefeFalhou')).toBe(true);
  });

  it('Rolha de cera: mais dano, nenhuma habilidade', () => {
    const s = com('rolha');
    expect(dpsEfetivo(s)).toBeCloseTo(dpsEfetivo(com()) * RELIQUIA_ROLHA_MULT);
    expect(usarHabilidade(s, 'bruna', meio).estado).toBe(s);
  });

  it('Caderneta: vencer um inimigo adianta as habilidades', () => {
    const s = comMonstro(1, 'caderneta');
    s.recargas.tome = 20;
    expect(tocarInimigo(s, nunca).estado.recargas.tome).toBeCloseTo(20 - RELIQUIA_CADERNETA_S);
  });

  it('Brasa: cresce com a luta, tem teto e volta a zero no inimigo seguinte', () => {
    const s = com('brasa');
    s.combate.luta = 1000;
    expect(dpsEfetivo(s)).toBeCloseTo(dpsEfetivo(com()) * (1 + RELIQUIA_BRASA_MAX));
    const m = comMonstro(1, 'brasa');
    m.combate.luta = 50;
    expect(tocarInimigo(m, nunca).estado.combate.luta).toBe(0);
  });

  it('Vaga-lume: depois de um dourado, metade das vezes vem outro', () => {
    const s = comMonstro(1, 'vagalume');
    expect(tocarInimigo(s, () => 0.4).estado.combate.dourado).toBe(false);
    s.combate.dourado = true;
    expect(tocarInimigo(s, () => 0.4).estado.combate.dourado).toBe(true);
  });

  it('Ampulheta: o relógio para com o chefe atordoado, mas só até o teto da luta', () => {
    const s = com('ampulheta');
    s.combate.atordoado = 1000;
    s.combate.chefeTempoRestante = 30;
    const d = tick(s, RELIQUIA_AMPULHETA_S, meio).estado;
    expect(d.combate.chefeTempoRestante).toBeCloseTo(30);
    expect(tick(d, 10, meio).estado.combate.chefeTempoRestante).toBeCloseTo(20);
  });

  it('Concha: o chefe volta com parte do estrago, e a marca some quando ele cai', () => {
    const s = com('concha');
    s.andarAtual = s.andarMax = 60;
    const vida = hpInimigo(60);
    s.combate.hpMax = 1e200;
    s.combate.hp = 0.4e200;
    s.combate.chefeTempoRestante = 0.1;
    let d = tick(s, 0.1, meio).estado;
    expect(d.reliquias).toMatchObject({ feridaAndar: 60 });
    d = desafiarChefe(d);
    expect(d.combate.hp / vida).toBeCloseTo(1 - 0.6 * RELIQUIA_CONCHA, 2);
    d.combate.hp = 1;
    expect(tocarInimigo(d, nunca).estado.reliquias.feridaAndar).toBe(0);
  });

  it('Sapato: poucos monstros em boa parte da subida', () => {
    const s = com('sapato');
    s.andarAtual = 60 * RELIQUIA_SAPATO_ALCANCE;
    expect(monstrosPorAndar(s)).toBe(RELIQUIA_SAPATO_MONSTROS);
    s.andarAtual++;
    expect(monstrosPorAndar(s)).toBe(10);
  });

  it('Baqueta: a cada tantos toques comuns, um vale como acerto', () => {
    let s = com('baqueta');
    const ritmos: string[] = [];
    for (let i = 0; i < RELIQUIA_BAQUETA_TOQUES * 2; i++) {
      const r = tocarInimigo(s, nunca);
      ritmos.push(r.ritmo);
      s = r.estado;
    }
    expect(ritmos.filter((r) => r === 'perfeito')).toHaveLength(2);
    expect(ritmos[RELIQUIA_BAQUETA_TOQUES - 1]).toBe('perfeito');
  });

  it('Pedra de amolar: chefe deixa Épica ou melhor, monstro não deixa nada', () => {
    const s = com('pedra');
    s.combate.hp = 1;
    const drop = tocarInimigo(s, meio).eventos.find((e) => e.tipo === 'drop');
    expect(drop?.tipo === 'drop' && drop.item.raridade).toBe('epico');
    expect(tocarInimigo(comMonstro(1, 'pedra'), () => 0).eventos.some((e) => e.tipo === 'drop')).toBe(false);
  });

  it('Fivela e Apito: interromper fere o chefe e deixa o grupo mais forte', () => {
    const s = com('fivela', 'apito');
    s.combate.aviso = 2;
    const r = tocarInimigo(s, nunca, 'perfeito');
    expect(r.eventos.some((e) => e.tipo === 'golpeDeRefrao' && e.id === 'fivela' && e.dano > 0)).toBe(true);
    expect(r.estado.combate.provocado).toBe(1);
  });

  it('Nó cego: a sequência não acaba com o tempo, mas errar o anel ainda a desfaz', () => {
    const s = tocarInimigo(com('no'), nunca, 'perfeito').estado;
    const d = tick(s, 20, meio).estado;
    expect(d.combate.sequencia).toBe(1);
    expect(tocarInimigo(d, nunca, 'cedo').estado.combate.sequencia).toBe(0);
  });

  it('Dado: o crítico vale mais e, na média, compensa sair menos', () => {
    const s = com('dado');
    expect(multCritico(s)).toBe(RELIQUIA_DADO_MULT);
    expect(calcularDPS(s)).toBeGreaterThan(calcularDPS(com()));
  });

  it('Caco: com o Estilhaço no alvo, as habilidades dos outros ferem', () => {
    const s = com('caco');
    s.combate.estilhaco = 5;
    expect(usarHabilidade(s, 'bruna', meio).eventos.some((e) => e.tipo === 'golpeDeRefrao' && e.id === 'caco')).toBe(true);
    expect(usarHabilidade(s, 'lucia', meio).eventos.some((e) => e.tipo === 'golpeDeRefrao')).toBe(false);
  });

  it('Palheta: a Nota certeira dura a luta inteira do chefe e acaba com ele', () => {
    const s = com('palheta');
    s.combate.certeira = 1;
    const d = tick(s, 15, meio).estado;
    expect(d.combate.certeira).toBe(1);
    d.combate.hp = 1;
    expect(tocarInimigo(d, nunca).estado.combate.certeira).toBe(0);
  });

  it('Terço: guarda o Coro fora de chefe, com teto, e entrega ao que resistir', () => {
    let s = comMonstro(1e200, 'terco');
    for (let i = 0; i < 5; i++) {
      s.recargas.tome = 0;
      s = usarHabilidade(s, 'tome', meio).estado;
    }
    expect(s.reliquias.coro).toBe(RELIQUIA_TERCO_MAX_S);
    s.andarAtual = 199;
    s.andarMax = 199;
    s.monstrosNoAndar = 9;
    s.combate.hp = 1;
    const d = tocarInimigo(s, nunca).estado;
    expect(d.andarAtual).toBe(200);
    expect(d.reliquias.coro).toBe(0);
    expect(d.combate.chefeTempoRestante).toBeGreaterThan(30 + RELIQUIA_TERCO_MAX_S - 1);
  });

  it('Talabarte: durante o Rufar as outras habilidades voltam mais rápido', () => {
    const s = com('talabarte');
    s.combate.rufar = 100;
    s.recargas.icaro = s.recargas.bruna = 60;
    const d = tick(s, 10, meio).estado;
    expect(d.recargas.icaro).toBeCloseTo(60 - 10 * RELIQUIA_TALABARTE_MULT);
    expect(d.recargas.bruna).toBeCloseTo(50);
  });

  it('Luva: o Dedo leve alcança vários inimigos', () => {
    let s = usarHabilidade(comMonstro(1e200, 'luva'), 'kira', meio).estado;
    s.combate.hp = 1;
    let pagos = 0;
    for (let i = 0; i < RELIQUIA_LUVA_INIMIGOS + 3; i++) {
      if (s.combate.dedoLeve > 0) pagos++;
      s.andarAtual = 61;
      s.combate.chefeTempoRestante = null;
      s.combate.hp = 1;
      s.combate.espera = 0;
      s = tocarInimigo(s, nunca).estado;
    }
    expect(pagos).toBe(RELIQUIA_LUVA_INIMIGOS);
  });

  it('Bocal: a Alvorada cresce no fim do relógio, e o automático espera por isso', () => {
    const dano = (resta: number, ...ids: ReliquiaId[]) => {
      const s = com(...ids);
      s.combate.chefeTempoRestante = resta;
      const e = usarHabilidade(s, 'icaro', meio).eventos.find((x) => x.tipo === 'habilidade');
      return e?.tipo === 'habilidade' ? e.dano : 0;
    };
    expect(dano(5, 'bocal')).toBeCloseTo(dano(5) * RELIQUIA_BOCAL_MULT);
    expect(dano(25, 'bocal')).toBeCloseTo(dano(25));
    const s = com('bocal');
    s.configuracoes.habilidadesAuto = true;
    const usou = (t: number) => tick(s, t, meio).eventos.some((e) => e.tipo === 'habilidade' && e.id === 'icaro');
    expect(usou(5)).toBe(false);
    expect(usou(36)).toBe(true); // o Coro de Tomé estica o relógio antes
  });

  it('Porquinho: guarda metade do ouro e devolve multiplicado no chefe', () => {
    const s = comMonstro(1, 'porquinho');
    const d = tocarInimigo(s, nunca).estado;
    expect(d.reliquias.porquinho).toBeGreaterThan(0);
    expect(d.ouro - s.ouro).toBeCloseTo(d.reliquias.porquinho);
    d.andarAtual = 60;
    d.combate.chefeTempoRestante = 30;
    d.combate.espera = 0;
    d.combate.hp = 1;
    const r = tocarInimigo(d, nunca);
    expect(r.eventos).toContainEqual({ tipo: 'porquinho', ouro: d.reliquias.porquinho * RELIQUIA_PORQUINHO_MULT });
    expect(r.estado.reliquias.porquinho).toBe(0);
  });

  it('Caixa de música: toca sozinha sem gastar a recarga', () => {
    const s = com('musica');
    s.reliquias.musica = 0.5;
    for (const id in s.recargas) s.recargas[id as 'bruna'] = 40;
    const r = tick(s, 1, () => 0);
    expect(r.eventos.some((e) => e.tipo === 'habilidade' && e.id === 'bruna')).toBe(true);
    expect(r.estado.recargas.bruna).toBeCloseTo(39);
  });

  it('Mala vazia: cada viagem em andamento conta', () => {
    const s = com('mala');
    s.arvoreEcos.caravana = 1;
    const c = com();
    c.arvoreEcos.caravana = 1;
    s.expedicoes = c.expedicoes = [{ destino: 'rio', heroi: 'kira', resta: 10 }, { destino: 'vilas', heroi: 'tome', resta: 0 }];
    expect(calcularDPS(s)).toBeCloseTo(calcularDPS(c) * (1 + RELIQUIA_MALA_DANO));
  });

  it('Bola de gude: o que sobra derruba uma fila, sem passar inteiro para o chefe', () => {
    const s = comMonstro(1, 'gude');
    s.recargas.icaro = 0;
    s.monstrosNoAndar = 7;
    s.andarAtual = s.andarMax = 1;
    const r = usarHabilidade(s, 'icaro', nunca);
    expect(r.eventos.filter((e) => e.tipo === 'abate')).toHaveLength(10);
    const f = comMonstro(1, 'gude');
    f.monstrosNoAndar = 9;
    f.andarAtual = f.andarMax = 9;
    const d = usarHabilidade(f, 'icaro', nunca).estado;
    expect(d.andarAtual).toBe(10);
    expect(d.combate.hp / d.combate.hpMax).toBeCloseTo(1 - RELIQUIA_GUDE_CHEFE);
  });
});

describe('relíquias: save', () => {
  it('vão e voltam, e o que não existe é descartado', () => {
    const s = com('vela', 'brasa', 'dado');
    s.reliquias.azar = { regiao4: 3 };
    s.reliquias.novas = ['dado'];
    const r = desserializar(serializar(s), 0);
    expect(r.ok && r.estado.reliquias).toEqual(s.reliquias);
    const ruim = JSON.parse(serializar(s));
    ruim.reliquias = { achadas: ['vela', 'vela', 'xis', 3], usando: ['vela', 'brasa', 'no', 'dado'], azar: { regiao4: 'a', outro: 2 }, chefes: ['x', 10, -1], porquinho: null };
    const c = desserializar(JSON.stringify(ruim), 0);
    expect(c.ok && c.estado.reliquias).toMatchObject({ achadas: ['vela'], usando: ['vela'], azar: {}, chefes: [10], porquinho: 0 });
    expect(RELIQUIAS_NA_MOCHILA).toBe(3);
  });

  it('um save da versão 15 abre com a estante vazia e nada mais muda', () => {
    const s = com();
    const velho = JSON.parse(serializar(s));
    delete velho.reliquias;
    velho.versaoSave = 15;
    for (const k of ['luta', 'provocado', 'velaAcesa', 'sobra', 'areia', 'dedoLeveResta']) delete velho.combate[k];
    const r = desserializar(JSON.stringify(velho), 0);
    expect(r.ok && r.estado).toEqual({ ...s, cenas: [...s.cenas, 'abertura'] });
  });
});
