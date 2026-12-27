import { describe, expect, it } from 'vitest';
import { afazeres, ABERTURAS } from './agora';
import { passoCombate, tocarInimigo, usarHabilidade } from './combate';
import { ANDAR_CENA_SEM_FINAL, AVISO_GOLPE_S, MINUTO_HORAS, PRIMEIRO_GOLPE_S, REFLEXO_ESPERA_S } from './config';
import { CENAS_DO_AVESSO } from './data/minuto';
import { IDS_HEROIS } from './data/herois';
import { REFLEXOS } from './data/reflexos';
import { CENAS, VOZES } from './data/regente';
import { criarEstadoInicial } from './estado';
import { escolherAutomatica } from './habilidades';
import { instrumentoDoAndar } from './instrumentos';
import { CENAS_DO_TEATRO } from './data/teatro';
import { CENA_POR_ID, proximaCena } from './memorias';
import { chefeDoAndar, ehAndarChefe, hpInimigo } from './monstros';
import { limiteOfflineS } from './offline';
import { prestigiar } from './prestigio';
import { ganharReflexo, guardarMinuto, minutoGuardado, minutoLiberado, proximoReflexo } from './reflexos';
import { golpeAtual, pedeSilencio } from './regras';
import { exportarBase64, importarBase64 } from './save';
import { criarTentativa } from './semana';
import type { EventoJogo, GameState } from './types';

const meio = () => 0.5;

/** Diante do reflexo de Bruna, com vida de sobra para a luta durar. */
function no(andar = 320): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  for (const id of IDS_HEROIS) s.herois[id].nivel = 400;
  s.vozes = VOZES.length;
  s.portas.caminho = Array.from({ length: 12 }, () => ({ porta: 'poco' as const, premio: false }));
  s.combate.hp = s.combate.hpMax = hpInimigo(andar) * 1e9;
  s.combate.chefeTempoRestante = 60;
  s.combate.golpeEm = PRIMEIRO_GOLPE_S;
  return s;
}

function passar(s: GameState, segundos: number): EventoJogo[] {
  const ev: EventoJogo[] = [];
  for (let t = 0; t < segundos - 1e-9; t += 0.1) passoCombate(s, 0.1, meio, ev);
  return ev;
}

const comFinal = (s: GameState) => {
  s.cenas = [...CENAS.map((c) => c.id), 'final'];
  s.vozes = VOZES.length;
  return s;
};

describe('reflexos', () => {
  it('cada um guarda um andar de chefe só dele', () => {
    for (const r of REFLEXOS) {
      expect(ehAndarChefe(r.andar)).toBe(true);
      expect(instrumentoDoAndar(r.andar)).toBeNull();
      expect(chefeDoAndar(r.andar, true)).toBe(r.chefe);
      expect(chefeDoAndar(r.andar).arte).not.toContain('reflexo');
      expect(r.chefe.golpes![1]).toMatchObject({ golpe: r.chefe.golpe, quieto: true });
    }
    expect(new Set(REFLEXOS.map((r) => r.heroi)).size).toBe(IDS_HEROIS.length);
    expect(chefeDoAndar(440, true).arte).not.toContain('reflexo');
  });

  it('antes do final da Regente o andar tem um chefe comum e ninguém ganha reflexo', () => {
    const s = no();
    s.vozes = 4;
    ganharReflexo(s, 320, []);
    expect(s.reflexos).toEqual([]);
    expect(proximoReflexo(s)).toBeNull();
    s.combate.aviso = 1;
    s.combate.golpesDados = 1;
    expect(pedeSilencio(s)).toBe(false);
  });

  it('o golpe que pede silêncio falha quando ninguém toca em nada', () => {
    const s = no();
    passar(s, PRIMEIRO_GOLPE_S + 0.1);
    expect(pedeSilencio(s)).toBe(true);
    const ev = passar(s, AVISO_GOLPE_S);
    expect(ev).toContainEqual({ tipo: 'golpeInterrompido', porque: 'quieto' });
    expect(ev.some((e) => e.tipo === 'golpeAcertou')).toBe(false);
    expect(s.combate.atordoado).toBeGreaterThan(0);
  });

  it('um toque, mesmo no anel, ou uma habilidade fazem o golpe sair na hora', () => {
    for (const agir of [
      (s: GameState) => tocarInimigo(s, meio, 'perfeito').estado,
      (s: GameState) => tocarInimigo(s, meio).estado,
      (s: GameState) => usarHabilidade(s, 'ravi', meio).estado,
    ]) {
      let s = no();
      passar(s, PRIMEIRO_GOLPE_S + 1.2);
      s = agir(s);
      const ev = passar(s, 0.2);
      expect(ev).toContainEqual({ tipo: 'golpeAcertou', golpe: 'marcha' });
      expect(s.combate.feitico).toBeGreaterThan(0);
      expect(s.combate.barulho).toBe(false);
    }
  });

  it('um toque que já vinha a caminho não conta como barulho', () => {
    let s = no();
    passar(s, PRIMEIRO_GOLPE_S + 0.2);
    s = tocarInimigo(s, meio, 'perfeito').estado;
    expect(pedeSilencio(s)).toBe(true);
    expect(passar(s, AVISO_GOLPE_S)).toContainEqual({ tipo: 'golpeInterrompido', porque: 'quieto' });
  });

  it('o modo automático respeita o silêncio e corta o golpe seguinte', () => {
    const s = no();
    s.configuracoes.habilidadesAuto = true;
    s.combate.golpeEm = 0.05;
    passar(s, 0.2);
    expect(pedeSilencio(s)).toBe(true);
    expect(escolherAutomatica(s)).toBeNull();
    s.combate.golpesDados = 2;
    expect(golpeAtual(s).quieto).toBe(false);
  });

  it('vencido, o reflexo fica para sempre e só vem uma vez', () => {
    let s = no();
    s.combate.hp = 1;
    const ev = passar(s, 0.2);
    expect(ev).toContainEqual({ tipo: 'reflexo', id: 'bruna' });
    expect(s.reflexos).toEqual(['bruna']);
    ganharReflexo(s, 320, ev);
    expect(s.reflexos).toHaveLength(1);
    expect(proximoReflexo(s)?.heroi).toBe('ravi');
    s = prestigiar(s, 0);
    expect(s.reflexos).toEqual(['bruna']);
    const volta = importarBase64(exportarBase64(s), 0);
    expect(volta.ok && volta.estado.reflexos).toEqual(['bruna']);
  });

  it('repete a habilidade do herói, mais fraca e sem gastar a recarga', () => {
    let s = no(311);
    s.combate.golpeEm = 1e9; // sem golpe no meio
    s.reflexos = ['icaro'];
    const r = usarHabilidade(s, 'icaro', meio);
    s = r.estado;
    const primeira = r.eventos.find((e) => e.tipo === 'habilidade')!;
    const recarga = s.recargas.icaro;
    expect(passar(s, REFLEXO_ESPERA_S - 0.3).some((e) => e.tipo === 'habilidade')).toBe(false);
    const ev = passar(s, 0.6).filter((e) => e.tipo === 'habilidade');
    expect(ev).toHaveLength(1);
    expect(ev[0]).toMatchObject({ id: 'icaro', reflexo: true });
    expect((ev[0] as { dano: number }).dano).toBeLessThan((primeira as { dano: number }).dano * 0.5);
    expect(s.recargas.icaro).toBeLessThan(recarga);
    // o reflexo não tem reflexo
    expect(passar(s, REFLEXO_ESPERA_S + 1).some((e) => e.tipo === 'habilidade')).toBe(false);
  });

  it('espera o golpe que pede silêncio passar', () => {
    const s = no();
    s.reflexos = ['ravi'];
    s.combate.golpeEm = 0.05;
    s.combate.reflexos.ravi = 0.5;
    const ev = passar(s, AVISO_GOLPE_S);
    expect(ev.some((e) => e.tipo === 'golpeAcertou' || e.tipo === 'habilidade')).toBe(false);
    expect(passar(s, 0.6)).toContainEqual(expect.objectContaining({ tipo: 'habilidade', id: 'ravi', reflexo: true }));
  });

  it('não vai para a torre da semana', () => {
    const s = no();
    s.reflexos = [...IDS_HEROIS];
    expect(criarTentativa(s, 100).reflexos).toEqual([]);
  });
});

describe('o minuto de silêncio', () => {
  it('as conversas do Avesso só começam depois do final e vêm em ordem', () => {
    const s = no();
    s.cenas = CENAS.map((c) => c.id);
    s.vozes = 5;
    expect(proximaCena(s, 230)).toBeNull();
    // só a apresentação do teatro vem antes do final
    s.cenas.push(...CENAS_DO_TEATRO.filter((c) => c.andar < ANDAR_CENA_SEM_FINAL).map((c) => c.id));
    expect(proximaCena(s, 500)).toBeNull();
    comFinal(s);
    s.cenas.push(...CENAS_DO_TEATRO.filter((c) => c.andar < ANDAR_CENA_SEM_FINAL).map((c) => c.id));
    expect(proximaCena(s, 300)).toBeNull();
    for (const c of CENAS_DO_AVESSO) {
      expect(proximaCena(s, 500)?.id).toBe(c.id);
      expect(CENA_POR_ID[c.id]).toBe(c);
      s.cenas.push(c.id);
    }
    // daqui em diante é a vez do pessoal do teatro
    expect(proximaCena(s, 999)?.id).toBe('teatro-papel');
  });

  it('pede as conversas e os seis reflexos, e aparece no Diário', () => {
    const s = comFinal(no());
    s.cenas.push(...CENAS_DO_AVESSO.map((c) => c.id));
    s.reflexos = IDS_HEROIS.slice(1);
    expect(minutoLiberado(s)).toBe(false);
    expect(guardarMinuto(s)).toBe(s);
    s.reflexos = [...IDS_HEROIS];
    expect(minutoLiberado(s)).toBe(true);
    expect(afazeres(s, 0)[0].id).toBe('minuto');
    const depois = guardarMinuto(s);
    expect(minutoGuardado(depois)).toBe(true);
    expect(minutoLiberado(depois)).toBe(false);
    expect(limiteOfflineS(depois) - limiteOfflineS(s)).toBe(MINUTO_HORAS * 3600);
  });

  it('depois dele, o primeiro golpe de cada chefe não sai', () => {
    const s = no(310);
    s.cenas = ['minuto'];
    const ev = passar(s, PRIMEIRO_GOLPE_S + 0.2);
    expect(ev).toContainEqual({ tipo: 'golpeInterrompido', porque: 'silencio' });
    expect(ev.some((e) => e.tipo === 'golpeAnunciado')).toBe(false);
    expect(passar(s, 11).some((e) => e.tipo === 'golpeAnunciado')).toBe(true);
  });

  it('a lista de novidades segue em ordem de andar', () => {
    const andares = ABERTURAS.map((a) => a.andar);
    expect(andares).toEqual([...andares].sort((a, b) => a - b));
  });
});
