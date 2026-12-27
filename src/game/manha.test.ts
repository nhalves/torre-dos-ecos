import { describe, expect, it } from 'vitest';
import { iniciarInimigo, tocarInimigo, tocarSino } from './combate';
import { ACORDADO_S, ANDAR_MANHA, CANTO_NOTA_S, JANELA_DANO, MEMORIA_BONUS_ENTRADA, PERGUNTA_ERRO_S, SONO_MULT } from './config';
import { IDS_HEROIS } from './data/herois';
import { CENAS_DA_MANHA, VIZINHANCA } from './data/manha';
import { COLECOES } from './data/memorias';
import { CENAS_DO_AVESSO, CENAS_DOS_CONCERTOS } from './data/minuto';
import { CENAS, VOZES } from './data/regente';
import { CENAS_DO_TEATRO } from './data/teatro';
import { TEMAS } from './data/temas';
import { criarEstadoInicial } from './estado';
import { multDanoGlobal } from './herois';
import { janelasAbertas, multJanelas } from './manha';
import { proximaCena } from './memorias';
import { chefeDoAndar, horaDaManha, momentoDoDia, temaDoAndar } from './monstros';
import { andarDaEntrada } from './pauta';
import { cochilando, multSono, regrasDeAgora, regrasDoAndar } from './regras';
import { desserializar, serializar } from './save';
import { cantando, figuraDoAndar, notaCantada, perguntaAgora, perguntasDoAndar, prazoDaPergunta } from './teatro';
import { tick } from './tick';
import type { GameState } from './types';

const meio = () => 0.5;

function em(andar: number, forca = 700): GameState {
  const s = criarEstadoInicial(0);
  for (const id of IDS_HEROIS) s.herois[id].nivel = forca;
  s.ecos = 1e6;
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  s.configuracoes.habilidadesAuto = false;
  s.portas.caminho = Array.from({ length: 200 }, () => ({ porta: '' as const, premio: false }));
  iniciarInimigo(s, meio);
  s.combate.hp = s.combate.hpMax = 1;
  return s;
}

function anda(s: GameState, ate: (s: GameState) => boolean, limite = 60): GameState {
  for (let i = 0; i < limite * 10 && !ate(s); i++) s = tick(s, 0.1, meio).estado;
  return s;
}

describe('a região', () => {
  it('começa no 1301, mostra a hora e vira o dia', () => {
    expect(temaDoAndar(1300).nome).toMatch(/^O Avesso/);
    expect(temaDoAndar(1301).nome).toBe('O Dia Seguinte, 5 h');
    expect(temaDoAndar(1401).nome).toBe('O Dia Seguinte, 6 h');
    expect(temaDoAndar(1701).nome).toBe('O Dia Seguinte, 9 h');
    expect(temaDoAndar(1806).nome).toBe('O Dia Seguinte, 12 h');
    expect(temaDoAndar(2225).nome).toBe('O Dia Seguinte, 23 h');
    expect(temaDoAndar(2226).nome).toBe('O Dia Seguinte, 0 h');
    expect([1301, 1806, 1911, 2016, 2086, 2226, 2401].map((a) => momentoDoDia(horaDaManha(a)))).toEqual(['manha', 'dia', 'tarde', 'poente', 'noite', 'noite', 'manha']);
    expect(regrasDoAndar(1301)).toEqual(['sono']);
    expect(COLECOES).toHaveLength(TEMAS.length);
  });

  it('a vizinhança guarda os andares e deixa os múltiplos de 50 para quem já era dono', () => {
    expect([1310, 1320, 1330, 1340, 1360, 1370].map((a) => figuraDoAndar(a)?.chefe.nome)).toEqual([0, 1, 2, 3, 0, 1].map((i) => VIZINHANCA[i].chefe.nome));
    expect(figuraDoAndar(1350)).toBeNull();
    expect(figuraDoAndar(1290)?.pergunta).not.toBe('canto');
    expect(chefeDoAndar(1310).nome).toBe('Galo Atrasado');
    expect(new Set(perguntasDoAndar(1310)).size).toBe(4);
    // antes de haver chefe lá em cima, a conta continua valendo
    expect(() => figuraDoAndar(ANDAR_MANHA + 1)).not.toThrow();
  });
});

describe('dormem em pé', () => {
  it('quem cochila leva dano em dobro até um toque fora do anel', () => {
    let s = em(1303);
    s.combate.hp = s.combate.hpMax = 1e300;
    expect(cochilando(s)).toBe(true);
    expect(multSono(s)).toBe(SONO_MULT);
    s = tocarInimigo(s, meio, 'perfeito').estado;
    expect(cochilando(s)).toBe(true);
    const r = tocarInimigo(s, meio, 'normal');
    expect(cochilando(r.estado)).toBe(false);
    expect(r.eventos).toContainEqual({ tipo: 'acordou' });
    s = anda(r.estado, cochilando, ACORDADO_S + 1);
    expect(cochilando(s)).toBe(true);
  });

  it('nas outras regiões ninguém cochila', () => {
    const s = em(1203);
    expect(multSono(s)).toBe(1);
    expect(tocarInimigo(s, meio, 'normal').eventos).not.toContainEqual({ tipo: 'acordou' });
  });
});

describe('o canto do Galo', () => {
  const cantou = () => anda(em(1310), (s) => perguntaAgora(s) === 'canto');

  it('primeiro canta, depois espera a mesma ordem', () => {
    let s = cantou();
    expect(s.combate.teatro.canto).toHaveLength(3);
    expect(regrasDeAgora(s)).toEqual([]);
    expect(cantando(s)).toBe(true);
    expect(notaCantada(s)).toBe(0);
    // e o relógio da luta espera ele terminar
    expect(tick(s, 0.5, meio).estado.combate.chefeTempoRestante).toBeCloseTo(s.combate.chefeTempoRestante!);
    // tocar antes da hora não conta nem castiga
    expect(tocarSino(s, 0, meio).estado.combate.teatro).toEqual(s.combate.teatro);
    s = anda(s, (x) => notaCantada(x) === 2, 3);
    expect(notaCantada(s)).toBe(2);
    s = anda(s, (x) => !cantando(x), 3);
    const { canto } = s.combate.teatro;
    for (const n of canto) s = tocarSino(s, n, meio).estado;
    expect(perguntaAgora(s)).toBe('');
  });

  it('errar custa tempo de luta e ele canta de novo', () => {
    let s = anda(cantou(), (x) => !cantando(x), 5);
    const tempo = s.combate.chefeTempoRestante!;
    const { canto } = s.combate.teatro;
    const r = tocarSino(s, (canto[0] + 1) % 3, meio);
    s = r.estado;
    expect(r.eventos).toContainEqual({ tipo: 'respostaErrada' });
    expect(s.combate.chefeTempoRestante).toBeCloseTo(tempo - PERGUNTA_ERRO_S);
    expect(s.combate.teatro.canto).toEqual(canto);
    expect(cantando(s)).toBe(true);
  });

  it('fica mais comprido lá em cima, e o prazo acompanha', () => {
    const tam = [1310, 1510, 1810].map((a) => anda(em(a, 1500), (s) => perguntaAgora(s) === 'canto', 200));
    expect(tam.map((s) => s.combate.teatro.canto.length)).toEqual([3, 4, 5]);
    expect(prazoDaPergunta(tam[2]) - prazoDaPergunta(tam[0])).toBeCloseTo(2 * CANTO_NOTA_S);
  });

  it('sem ninguém tocar, o grupo responde sozinho', () => {
    const s = anda(cantou(), (x) => perguntaAgora(x) !== 'canto', 30);
    expect(perguntaAgora(s)).not.toBe('canto');
  });

  it('volta igual depois de fechar o jogo, e um canto estragado é esquecido', () => {
    const s = cantou();
    const abrir = (x: GameState) => {
      const r = desserializar(serializar(x));
      if (!r.ok) throw new Error('não abriu');
      return r.estado;
    };
    expect(abrir(s).combate.teatro.canto).toEqual(s.combate.teatro.canto);
    s.combate.teatro.canto = [7];
    expect(abrir(s).combate.teatro.pergunta).toBe('');
  });
});

describe('as janelas', () => {
  it('uma por chefe vencido acima do 1300, e cada uma aumenta o dano', () => {
    expect([1300, 1301, 1310, 1311, 1320, 1321, 1401].map(janelasAbertas)).toEqual([0, 0, 0, 1, 1, 2, 10]);
    const s = em(1310);
    const antes = multDanoGlobal(s);
    s.estatisticas.andarMaxHistorico = 1311;
    expect(multJanelas(s)).toBeCloseTo(JANELA_DANO);
    expect(multDanoGlobal(s) / antes).toBeCloseTo(JANELA_DANO);
  });

  it('vencer o chefe avisa que abriu, só na primeira vez', () => {
    let s = em(1310);
    s.combate.chefeTempoRestante = 300;
    const avisos: number[] = [];
    for (let i = 0; i < 1500 && s.andarAtual === 1310; i++) {
      const r = tick(s, 0.1, meio);
      s = r.estado;
      for (const e of r.eventos) if (e.tipo === 'janela') avisos.push(e.total);
    }
    expect(avisos).toEqual([1]);
  });
});

describe('história e memórias', () => {
  it('quem mora na manhã fala antes do pessoal do teatro que sobrou', () => {
    const s = em(1310);
    s.vozes = VOZES.length;
    s.cenas = [...CENAS, ...CENAS_DO_AVESSO, ...CENAS_DOS_CONCERTOS].map((c) => c.id);
    expect(proximaCena(s, 1310)?.id).toBe('manha-galo');
    s.cenas.push(...CENAS_DA_MANHA.map((c) => c.id));
    expect(proximaCena(s, 1310)?.id).toBe(CENAS_DO_TEATRO[0].id);
  });

  it('a coleção aproxima a entrada direta do recorde', () => {
    const s = em(1500);
    s.vozes = VOZES.length;
    const antes = andarDaEntrada(s)!;
    s.memorias.push(...COLECOES[8].memorias.map((m) => m.id));
    expect(andarDaEntrada(s)! - antes).toBe(MEMORIA_BONUS_ENTRADA);
    expect(temaDoAndar(COLECOES[8].memorias[0].andar).indice).toBe(8);
  });
});
