import { describe, expect, it } from 'vitest';
import { classeDe, podePromover, podeTrocarCaminho, promover, requisitosDaPromocao, trocarCaminho } from './classes';
import { iniciarInimigo, tocarInimigo, usarHabilidade } from './combate';
import { ANDAR_PROMOCAO, ARAUTO_MULT, CAPITA_POR_ACERTO_S, ESTANDARTE_TEMPO_CHEFE, FRAGMENTOS_PROMOCAO, MESTRE_ATORDOA_S, PASSIVA_ICARO_TEMPO_CHEFE, SENTINELA_RUFAR_S } from './config';
import { CLASSES, caminhosDe } from './data/classes';
import { HABILIDADES } from './data/habilidades';
import { IDS_HEROIS } from './data/herois';
import { LEMBRANCAS } from './data/viagens';
import { criarEstadoInicial } from './estado';
import { calcularDPS, chanceCritico, multDanoGlobal, tempoChefe } from './herois';
import { chegarMercador, comprarPeca, pecaReservada } from './mercador';
import { multOuroMonstro } from './monstros';
import { prestigiar } from './prestigio';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { ClasseId, EventoJogo, GameState } from './types';

/** Todos no nível 100, com tudo que a promoção pede. */
function grupo(...classes: ClasseId[]): GameState {
  const s = criarEstadoInicial(0);
  for (const id of IDS_HEROIS) s.herois[id].nivel = 100;
  s.lembrancas = LEMBRANCAS.map((l) => l.id);
  s.fragmentos = FRAGMENTOS_PROMOCAO * 6;
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = ANDAR_PROMOCAO;
  iniciarInimigo(s);
  s.combate.hp = s.combate.hpMax = 1e30;
  return classes.reduce(promover, s);
}

/** Leva a luta para um inimigo comum quase vencido. */
function comum(s: GameState): GameState {
  s.andarAtual = 41;
  s.monstrosNoAndar = 0;
  iniciarInimigo(s);
  s.combate.hp = 1;
  return s;
}

describe('promoção', () => {
  it('cada herói tem um caminho de toque e um solto', () => {
    for (const id of IDS_HEROIS) expect(caminhosDe(id).map((c) => c.estilo)).toEqual(['toque', 'solto']);
    expect(new Set(CLASSES.map((c) => c.id)).size).toBe(12);
  });

  it('pede as lembranças, o recorde e os fragmentos', () => {
    const s = grupo();
    expect(podePromover(s, 'bruna')).toBe(true);
    expect(podePromover({ ...s, fragmentos: FRAGMENTOS_PROMOCAO - 1 }, 'bruna')).toBe(false);
    expect(podePromover({ ...s, lembrancas: ['bruna1'] }, 'bruna')).toBe(true);
    expect(podePromover({ ...s, lembrancas: ['ravi1'] }, 'bruna')).toBe(false);
    expect(requisitosDaPromocao({ ...s, lembrancas: ['bruna1'] }, 'bruna').lembrancas).toEqual({ tem: 1, precisa: 1 });
    const baixo = structuredClone(s);
    baixo.andarMax = baixo.estatisticas.andarMaxHistorico = ANDAR_PROMOCAO - 1;
    expect(promover(baixo, 'capita')).toBe(baixo);
  });

  it('cobra uma vez, e trocar de caminho é de graça uma vez por subida', () => {
    let s = promover(grupo(), 'capita');
    expect(s.fragmentos).toBe(FRAGMENTOS_PROMOCAO * 5);
    expect(promover(s, 'sentinela')).toBe(s);
    s = trocarCaminho(s, 'sentinela');
    expect(classeDe(s, 'bruna')).toBe('sentinela');
    expect(s.fragmentos).toBe(FRAGMENTOS_PROMOCAO * 5);
    expect(trocarCaminho(s, 'capita')).toBe(s);
    s = prestigiar(s, 0);
    expect(classeDe(s, 'bruna')).toBe('sentinela');
    expect(podeTrocarCaminho(s, 'bruna')).toBe(true);
  });

  it('vai no save, e um caminho estranho é ignorado', () => {
    const s = grupo('mestre');
    const r = desserializar(serializar(s), 0);
    expect(r.ok && r.estado.classes).toEqual(s.classes);
    const torto = JSON.parse(serializar(s));
    torto.classes.caminho.tome = 'capita';
    const t = desserializar(JSON.stringify(torto), 0);
    expect(t.ok && t.estado.classes.caminho.tome).toBe('');
  });

  it('save da 2.7 abre sem ninguém promovido', () => {
    const antigo = JSON.parse(serializar(grupo()));
    delete antigo.classes;
    antigo.versaoSave = 12;
    const r = desserializar(JSON.stringify(antigo), 0);
    expect(r.ok && Object.values(r.estado.classes.caminho).every((c) => c === '')).toBe(true);
  });
});

describe('o que cada caminho faz', () => {
  it('Capitã e Solista: acertos esticam a habilidade', () => {
    for (const [classe, heroi, campo] of [['capita', 'bruna', 'rufar'], ['solista', 'ravi', 'certeira']] as const) {
      const com = usarHabilidade(grupo(classe), heroi).estado;
      const antes = com.combate[campo];
      expect(tocarInimigo(com, () => 0.9, 'perfeito').estado.combate[campo]).toBe(antes + CAPITA_POR_ACERTO_S);
      expect(tocarInimigo(com, () => 0.9).estado.combate[campo]).toBe(antes);
      expect(tocarInimigo(grupo(classe), () => 0.9, 'perfeito').estado.combate[campo]).toBe(0);
    }
  });

  it('Sentinela: o Rufar entra com o chefe, soma com o da mão e não gasta a recarga', () => {
    const s = grupo('sentinela');
    const eventos: EventoJogo[] = [];
    iniciarInimigo(s, Math.random, eventos);
    expect(s.combate.rufar).toBe(SENTINELA_RUFAR_S);
    expect(s.recargas.bruna).toBe(0);
    expect(eventos).toContainEqual({ tipo: 'classe', id: 'sentinela' });
    expect(usarHabilidade(s, 'bruna').estado.combate.rufar).toBe(SENTINELA_RUFAR_S + HABILIDADES.bruna.duracaoS);
    s.combate.rufar = 0;
    expect(comum(s).combate.rufar).toBe(0);
  });

  it('Vidreira: o Estilhaço passa inteiro para o próximo', () => {
    for (const [classe, espera] of [['vidreira', true], ['arcanista', false]] as const) {
      const s = comum(grupo(classe));
      s.combate.estilhaco = 2;
      const d = tocarInimigo(s, () => 0.9).estado;
      expect(d.estatisticas.monstrosDerrotados).toBe(1);
      expect(d.combate.estilhaco === HABILIDADES.lucia.duracaoS).toBe(espera);
    }
  });

  it('Mestre de coro: atordoa o chefe, e interromper um golpe não encurta', () => {
    const s = grupo('mestre');
    s.combate.aviso = 1;
    const d = usarHabilidade(s, 'tome').estado;
    expect(d.combate.atordoado).toBe(MESTRE_ATORDOA_S);
    d.combate.aviso = 1;
    expect(tocarInimigo(d, () => 0.9, 'perfeito').estado.combate.atordoado).toBe(MESTRE_ATORDOA_S);
  });

  it('Gatuna: rouba uma peça do chefe, nunca de monstro comum', () => {
    const s = usarHabilidade(grupo('gatuna'), 'kira').estado;
    const normal = grupo();
    s.combate.hp = normal.combate.hp = 1;
    expect(tocarInimigo(s, () => 0.5).estado.estatisticas.itensObtidos).toBe(tocarInimigo(normal, () => 0.5).estado.estatisticas.itensObtidos + 1);
    const c = comum(grupo('gatuna'));
    c.combate.dedoLeve = 10;
    expect(tocarInimigo(c, () => 0.99).eventos.some((e) => e.tipo === 'classe')).toBe(false);
  });

  it('Arauto: a Alvorada só cresce no compasso', () => {
    const dano = (noCompasso: boolean, classe: ClasseId) => {
      const e = usarHabilidade(grupo(classe), 'icaro', Math.random, noCompasso).eventos.find((x) => x.tipo === 'habilidade');
      return e?.tipo === 'habilidade' ? e.dano : 0;
    };
    expect(dano(true, 'arauto') / dano(false, 'arauto')).toBeCloseTo(ARAUTO_MULT);
    expect(dano(true, 'estandarte')).toBeCloseTo(dano(false, 'estandarte'));
  });

  it('caminhos soltos aumentam a força de sempre', () => {
    const s = grupo();
    expect(chanceCritico(grupo('batedor'))).toBeGreaterThan(chanceCritico(s));
    expect(multDanoGlobal(grupo('capelao'))).toBeGreaterThan(multDanoGlobal(s));
    expect(calcularDPS(grupo('arcanista'), true)).toBeGreaterThan(calcularDPS(s, true));
    expect(calcularDPS(grupo('arcanista'))).toBe(calcularDPS(s));
    expect(tempoChefe(grupo('estandarte')) - tempoChefe(s)).toBe(ESTANDARTE_TEMPO_CHEFE - PASSIVA_ICARO_TEMPO_CHEFE);
    expect(multOuroMonstro(grupo('negociante'))).toBeGreaterThan(multOuroMonstro(s));
  });

  it('sem o herói no grupo, a classe espera', () => {
    const s = grupo('capelao');
    s.herois.tome.nivel = 0;
    expect(multDanoGlobal(s)).toBeLessThan(multDanoGlobal(grupo()));
  });

  it('Negociante: a peça reservada só aparece para a sócia e vende uma vez', () => {
    const s = grupo();
    s.fragmentos = 1e6;
    chegarMercador(s, () => 0.5, []);
    expect(pecaReservada(s)).toBeNull();
    expect(comprarPeca(s, true).estado).toBe(s);
    const n = promover(s, 'negociante');
    const v = comprarPeca(n, true);
    expect(v.item?.id).toBe(n.mercador.visita!.reserva!.id);
    expect(pecaReservada(v.estado)).toBeNull();
    expect(v.estado.mercador.visita!.pecaVendida).toBe(false);
  });

  it('com as seis classes o jogo segue rodando sem números estranhos', () => {
    for (const estilo of ['toque', 'solto'] as const) {
      let s = grupo(...CLASSES.filter((c) => c.estilo === estilo).map((c) => c.id));
      s.configuracoes.habilidadesAuto = true;
      s.combate.hp = s.combate.hpMax = 1e6;
      for (let i = 0; i < 60; i++) s = tocarInimigo(tick(s, 1, () => 0.5).estado, () => 0.5, 'perfeito').estado;
      expect(Number.isFinite(s.ouro) && Number.isFinite(s.combate.hp)).toBe(true);
    }
  });
});
