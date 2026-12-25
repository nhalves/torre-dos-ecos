import { describe, expect, it } from 'vitest';
import { ABERTURAS, abriram, afazeres, novidadeNaTela, proximaAbertura } from './agora';
import { alternarAutoSubir, esperandoChefe, mudarAndar } from './combate';
import { ANDAR_PRESTIGIO, EXPEDICAO_ANDAR, VOLTA_CHEFE_S } from './config';
import { IDS_HEROIS } from './data/herois';
import { criarEstadoInicial } from './estado';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { GameState } from './types';

const meio = () => 0.5;

/** O grupo perde do chefe do andar 10 e fica no 9. */
function derrotado(nivel = 1): GameState {
  let s = criarEstadoInicial(0);
  s.herois.bruna.nivel = nivel;
  s.andarAtual = s.andarMax = 10;
  s.combate.hp = s.combate.hpMax = 1e6;
  s.combate.chefeTempoRestante = 0.5;
  for (let i = 0; i < 10 && s.andarAtual === 10; i++) s = tick(s, 0.1, meio).estado;
  return s;
}
const passar = (s: GameState, segundos: number) => {
  for (let i = 0; i < segundos; i++) s = tick(s, 1, meio).estado;
  return s;
};

describe('novidades do começo', () => {
  it('chegam uma de cada vez, com pelo menos dois andares entre elas', () => {
    const cedo = ABERTURAS.filter((a) => a.andar <= 60).map((a) => a.andar);
    for (let i = 1; i < cedo.length; i++) expect(cedo[i] - cedo[i - 1]).toBeGreaterThanOrEqual(2);
  });

  it('ninguém viaja antes do primeiro Sino', () => {
    expect(EXPEDICAO_ANDAR).toBeGreaterThan(ANDAR_PRESTIGIO);
  });
});

describe('botão da novidade', () => {
  const em = (andar: number) => {
    const s = criarEstadoInicial(0);
    s.andarMax = s.estatisticas.andarMaxHistorico = andar;
    return s;
  };

  it('aparece quando algo abre e some quando a pessoa usa', () => {
    expect(novidadeNaTela(em(EXPEDICAO_ANDAR - 1))).toBeNull();
    const s = em(EXPEDICAO_ANDAR);
    expect(novidadeNaTela(s)?.id).toBe('expedicoes');
    s.expedicoes.push({ destino: 'rio', heroi: 'ravi', resta: 60 });
    expect(novidadeNaTela(s)).toBeNull();
  });

  it('não persegue quem já passou longe', () => {
    expect(novidadeNaTela(em(400))).toBeNull();
    // a primeira carta da estrada também vira botão, até o grupo vencer uma noite
    const carta = em(901);
    for (const id of IDS_HEROIS) carta.instrumentos.niveis[id] = 1;
    carta.musica.daCidade = ['marcha'];
    expect(novidadeNaTela(carta)?.id).toBe('estrada');
    carta.estrada.noites.falatorio = 1;
    expect(novidadeNaTela(carta)).toBeNull();
  });
});

describe('volta ao chefe', () => {
  it('espera um pouco e tenta de novo sozinho', () => {
    const s = derrotado();
    expect(esperandoChefe(s)).toBe(true);
    expect(passar(s, 20).andarAtual).toBe(9);
    expect(passar(s, VOLTA_CHEFE_S + 2).andarAtual).toBe(10);
  });

  it('volta na hora quando fica forte o bastante', () => {
    const s = derrotado();
    s.herois.bruna.nivel = 400;
    expect(passar(s, 1).andarAtual).toBeGreaterThanOrEqual(10);
  });

  it('respeita quem desligou, quem parou e quem desceu', () => {
    const s = derrotado();
    const desligado = structuredClone(s);
    desligado.configuracoes.voltarSozinho = false;
    expect(passar(desligado, VOLTA_CHEFE_S * 2).andarAtual).toBe(9);
    expect(passar(mudarAndar(s, -1), VOLTA_CHEFE_S * 2).andarAtual).toBe(8);
    const parado = alternarAutoSubir(alternarAutoSubir(s));
    expect(passar(parado, VOLTA_CHEFE_S * 2).andarAtual).toBe(9);
  });

  it('save antigo já vem com a volta ligada', () => {
    const v17 = JSON.parse(serializar(criarEstadoInicial(0)));
    v17.versaoSave = 17;
    delete v17.configuracoes.voltarSozinho;
    delete v17.combate.voltaDano;
    delete v17.combate.voltaEm;
    const r = desserializar(JSON.stringify(v17), 0);
    if (!r.ok) throw new Error('não carregou');
    expect(r.estado.configuracoes.voltarSozinho).toBe(true);
    expect(r.estado.combate.voltaDano).toBe(0);
  });
});

describe('agora', () => {
  it('não inventa tarefa em um jogo novo', () => {
    expect(afazeres(criarEstadoInicial(0), 0)).toEqual([]);
  });

  it('junta o que espera e deixa sugestões fora da conta', () => {
    const s = criarEstadoInicial(0);
    s.andarMax = s.estatisticas.andarMaxHistorico = 90;
    s.andarAtual = 89;
    s.refroes.estreia = false;
    s.refroes.recorde = 1e6;
    s.camaras.chaves = 4;
    s.expedicoes = [{ destino: 'rio', heroi: 'kira', resta: 0 } as GameState['expedicoes'][number]];
    s.combate.voltaDano = 5;
    const lista = afazeres(s, Date.UTC(2026, 11, 24));
    expect(lista.filter((a) => a.conta).map((a) => a.id)).toEqual(['viagem', 'chaves']);
    expect(lista.filter((a) => !a.conta).map((a) => a.id)).toEqual(['sino', 'semana']);
  });

  it('as aberturas estão em ordem e cada uma é anunciada uma vez', () => {
    expect(ABERTURAS.map((a) => a.andar)).toEqual([...ABERTURAS.map((a) => a.andar)].sort((a, b) => a - b));
    const s = criarEstadoInicial(0);
    s.andarMax = s.estatisticas.andarMaxHistorico = 79;
    expect(proximaAbertura(s)?.nome).toBe('Praça');
    const d = structuredClone(s);
    d.andarMax = d.estatisticas.andarMaxHistorico = 80;
    expect(abriram(s, d).map((a) => a.nome)).toEqual(['Praça']);
    // outra subida pelo mesmo andar
    const e = { ...d, andarMax: 79 };
    expect(abriram(e, d)).toEqual([]);
  });
});
