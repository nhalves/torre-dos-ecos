import { describe, expect, it } from 'vitest';
import { iniciarInimigo } from './combate';
import { ANDAR_MANHA, SEMANA_ANDAR, SEMANA_CHAVES, SEMANA_NOVE_REGIOES, SEMANA_REFROES, SEMANA_TENTATIVA_S } from './config';
import { criarEstadoInicial } from './estado';
import { prepararOferta } from './refroes';
import { serializar, desserializar } from './save';
import { criarTentativa, fragmentosDaSemana, guardarTentativa, inicioDaSemana, semanaAtual, semanaDe, semanaLiberada, torreDaSemana } from './semana';
import { perguntasDaLuta, vidaDoTeatro } from './teatro';
import { tick } from './tick';
import type { EventoJogo, GameState } from './types';

const meio = () => 0.5;

function principal(recorde = 200): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = recorde;
  s.herois.icaro.nivel = 80;
  return s;
}

function terminadaEm(p: GameState, semana: number, andar: number): GameState {
  const t = criarTentativa(p, semana, 0);
  t.andarMax = t.andarAtual = andar;
  return t;
}

describe('a semana', () => {
  it('vira na segunda à meia-noite de Brasília', () => {
    const virada = Date.parse('2026-12-28T00:00:00-03:00');
    expect(semanaDe(virada)).toBe(semanaDe(virada - 1) + 1);
    expect(inicioDaSemana(semanaDe(virada))).toBe(virada);
  });

  it('abre no andar certo e não fecha depois de um novo começo', () => {
    expect(semanaLiberada(principal(SEMANA_ANDAR - 1))).toBe(false);
    const s = principal(SEMANA_ANDAR);
    s.andarMax = 1;
    expect(semanaLiberada(s)).toBe(true);
  });

  it('sorteia torres válidas e não repete a região dentro de seis semanas', () => {
    for (let bloco = 485; bloco < 495; bloco++) {
      const torres = Array.from({ length: 6 }, (_, i) => torreDaSemana(bloco * 6 + i));
      expect(new Set(torres.map((t) => t.regiao)).size).toBe(6);
      for (const t of torres) {
        expect(t.herois).toHaveLength(t.aperto === 'trio' ? 3 : 6);
        expect(new Set(t.reliquias).size).toBe(3);
        expect(t.metas[0]).toBeGreaterThan(t.andar);
        expect(t.metas[0] < t.metas[1] && t.metas[1] < t.metas[2]).toBe(true);
      }
    }
  });
});

it('duas semanas seguidas nunca têm a mesma região', () => {
  for (let w = 2940; w < 3240; w++) expect(torreDaSemana(w).regiao).not.toBe(torreDaSemana(w + 1).regiao);
});

describe('uma tentativa', () => {
  it('é igual para quem começou agora e para quem joga há meses', () => {
    const novo = criarTentativa(principal(80), 2970, 0);
    const antigo = principal(900);
    antigo.fragmentos = 1e9;
    antigo.reliquias.achadas = ['vela'];
    antigo.praca.junto = 'abcdef';
    expect(criarTentativa(antigo, 2970, 0)).toEqual(novo);
  });

  it('oferece os mesmos refrões em todos os aparelhos, qualquer que seja a sorte', () => {
    const oferta = (sorte: number) => {
      const s = criarTentativa(principal(), 2971, 0);
      s.andarAtual = s.andarMax = s.tentativa!.de + SEMANA_REFROES[1];
      prepararOferta(s, () => sorte, []);
      return s.refroes.oferta;
    };
    expect(oferta(0.05).length).toBeGreaterThan(0);
    expect(oferta(0.05)).toEqual(oferta(0.95));
  });

  it('acaba quando o relógio zera, uma vez só', () => {
    let s = criarTentativa(principal(), 2970, 0);
    const eventos: EventoJogo[] = [];
    for (let i = 0; i < SEMANA_TENTATIVA_S * 10 + 50; i++) {
      const r = tick(s, 0.1, meio);
      s = r.estado;
      eventos.push(...r.eventos);
    }
    expect(s.tentativa!.resta).toBe(0);
    expect(eventos.filter((e) => e.tipo === 'tentativaAcabou')).toHaveLength(1);
    expect(s.andarMax).toBeGreaterThan(s.tentativa!.de);
  });

  it('paga cada meta uma vez por semana e guarda o melhor andar', () => {
    const p = principal();
    const { metas } = torreDaSemana(2970);
    const um = guardarTentativa(p, terminadaEm(p, 2970, metas[1]), meio);
    expect(um.metasNovas).toBe(2);
    expect(um.estado.fragmentos).toBe(p.fragmentos + fragmentosDaSemana(p));
    expect(um.estado.camaras.chaves).toBe(p.camaras.chaves + SEMANA_CHAVES);

    const pior = guardarTentativa(um.estado, terminadaEm(p, 2970, metas[0]), meio);
    expect(pior.metasNovas).toBe(0);
    expect(pior.recorde).toBe(false);
    expect(pior.estado.fragmentos).toBe(um.estado.fragmentos);
    expect(semanaAtual(pior.estado, 2970)).toMatchObject({ melhor: metas[1], metas: 2, tentativas: 2 });

    const tres = guardarTentativa(pior.estado, terminadaEm(p, 2970, metas[2]), meio);
    expect(tres.metasNovas).toBe(1);
    expect(tres.eventos.length).toBeGreaterThan(0);
  });

  it('não leva mais nada para o jogo de verdade', () => {
    const p = principal();
    const t = terminadaEm(p, 2970, torreDaSemana(2970).andar + 1);
    t.ouro = 1e50;
    t.estatisticas.andarMaxHistorico = 999;
    const { estado } = guardarTentativa(p, t, meio);
    expect({ ...estado, praca: p.praca }).toEqual(p);
  });

  it('passa a semana antiga para o histórico', () => {
    const p = principal();
    const um = guardarTentativa(p, terminadaEm(p, 2970, 1), meio).estado;
    const dois = guardarTentativa(um, terminadaEm(p, 2971, 1), meio).estado;
    expect(dois.praca.semana.semana).toBe(2971);
    expect(dois.praca.historico.map((j) => j.semana)).toEqual([2970]);
  });

  it('nunca entra no save', () => {
    const r = desserializar(serializar(criarTentativa(principal(), 2970, 0)));
    expect(JSON.stringify(r)).not.toContain('"resta"');
  });
});

describe('o Dia Seguinte entra na semana', () => {
  it('as semanas de antes continuam com a mesma região', () => {
    // anotadas na versão 6.0: o histórico e os códigos dos amigos contam com elas
    expect(Array.from({ length: 13 }, (_, i) => torreDaSemana(2960 + i).regiao)).toEqual([3, 4, 2, 5, 3, 7, 2, 5, 6, 4, 3, 6, 2]);
  });

  it('estreia na primeira semana e depois cada bloco de sete passa por tudo', () => {
    expect(torreDaSemana(SEMANA_NOVE_REGIOES).regiao).toBe(8);
    expect(torreDaSemana(SEMANA_NOVE_REGIOES).andar).toBe(ANDAR_MANHA + 1);
    for (let b = 0; b < 12; b++) {
      const regioes = Array.from({ length: 7 }, (_, i) => torreDaSemana(SEMANA_NOVE_REGIOES + b * 7 + i).regiao);
      expect([...regioes].sort()).toEqual([2, 3, 4, 5, 6, 7, 8]);
    }
  });

  it('os chefes de lá fazem uma pergunta, e os outros da semana nenhuma', () => {
    const noChefe = (semana: number) => {
      const s = criarTentativa(principal(), semana, 0);
      s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = Math.ceil(s.andarMax / 10) * 10;
      iniciarInimigo(s, meio);
      return s;
    };
    const la = noChefe(SEMANA_NOVE_REGIOES);
    expect(perguntasDaLuta(la)).toEqual(['canto']);
    // a vida é a de um chefe comum da semana
    expect(vidaDoTeatro(la)).toBe(1);
    expect(perguntasDaLuta(noChefe(SEMANA_NOVE_REGIOES + 1))).toEqual([]);
  });
});
