import { describe, expect, it } from 'vitest';
import { comprarConstrucao } from './acampamento';
import { CONQUISTAS } from './data/conquistas';
import { criarEstadoInicial } from './estado';
import { multDanoGlobal } from './herois';
import { arredondarBonito, atualizarProgresso, gerarMissao, missaoQuase, premioMissao, progressoMissao } from './progresso';
import { tick } from './tick';

const rng = () => 0.5;

describe('conquistas', () => {
  it('tem pelo menos 20 conquistas com ids únicos', () => {
    expect(CONQUISTAS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(CONQUISTAS.map((c) => c.id)).size).toBe(CONQUISTAS.length);
  });
  it('desbloqueia e cada uma dá +1% de dano', () => {
    const s = criarEstadoInicial(0);
    s.estatisticas.andarMaxHistorico = 25;
    s.estatisticas.monstrosDerrotados = 1500;
    const r = atualizarProgresso(s, rng);
    expect(r.estado.conquistas).toEqual(expect.arrayContaining(['andar10', 'andar25', 'monstros1k']));
    expect(r.eventos.filter((e) => e.tipo === 'conquista').length).toBe(3);
    expect(multDanoGlobal(r.estado)).toBeCloseTo(1.03);
    // não repete
    expect(atualizarProgresso(r.estado, rng).eventos.length).toBe(0);
  });
});

describe('missões', () => {
  it('mostra na luta a que está mais perto do fim, só até o primeiro Sino', () => {
    const s = criarEstadoInicial(0);
    s.missoes = [
      { id: '1', tipo: 'derrotarMonstros', alvo: 10, inicio: 0, recompensa: { tipo: 'ouro', valor: 1 } },
      { id: '2', tipo: 'tocar', alvo: 10, inicio: 0, recompensa: { tipo: 'ouro', valor: 1 } },
    ];
    expect(missaoQuase(s)).toBeNull();
    s.estatisticas.monstrosDerrotados = 6;
    s.estatisticas.toques = 8;
    expect(missaoQuase(s)?.tipo).toBe('tocar');
    s.estatisticas.prestigios = 1;
    expect(missaoQuase(s)).toBeNull();
  });
  it('arredonda metas', () => {
    expect(arredondarBonito(1234)).toBe(1200);
    expect(arredondarBonito(7.4)).toBe(7);
    expect(arredondarBonito(NaN)).toBe(1);
  });
  it('sempre há 3 missões ativas de tipos diferentes', () => {
    const r = atualizarProgresso(criarEstadoInicial(0), Math.random);
    expect(r.estado.missoes.length).toBe(3);
    expect(new Set(r.estado.missoes.map((m) => m.tipo)).size).toBe(3);
  });
  it('concluir paga a recompensa e sorteia outra', () => {
    let s = criarEstadoInicial(0);
    s.missoes = [{ id: 'mx', tipo: 'comprarConstrucao', construcao: 'fogueira', alvo: 1, inicio: 0, recompensa: { tipo: 'fragmentos', valor: 9 } }];
    s = comprarConstrucao(s, 'fogueira');
    expect(progressoMissao(s, s.missoes[0])).toBe(1);
    const r = atualizarProgresso(s, rng);
    expect(r.estado.fragmentos).toBe(9);
    expect(r.estado.estatisticas.missoesConcluidas).toBe(1);
    expect(r.estado.missoes.some((m) => m.id === 'mx')).toBe(false);
    expect(r.estado.missoes.length).toBe(3);
    expect(r.eventos.some((e) => e.tipo === 'missao')).toBe(true);
  });
  it('metas escalam com o progresso', () => {
    const cedo = criarEstadoInicial(0);
    const tarde = criarEstadoInicial(0);
    tarde.estatisticas.andarMaxHistorico = 100;
    tarde.andarMax = 100;
    const sempre = (tipo: number) => () => tipo;
    const a = gerarMissao(cedo, sempre(0));
    const b = gerarMissao(tarde, sempre(0));
    expect(a.tipo).toBe(b.tipo);
    expect(b.alvo).toBeGreaterThan(a.alvo);
  });
  it('o tick também confere o progresso', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 500;
    const r = tick(s, 30, rng);
    expect(r.estado.missoes.length).toBe(3);
    expect(r.estado.conquistas).toContain('andar10');
  });
});

describe('prêmio em ouro', () => {
  it('acompanha o andar, e a missão paga o que está escrito', () => {
    const s = criarEstadoInicial(0);
    const m = { id: 'mx', tipo: 'comprarConstrucao' as const, construcao: 'fogueira' as const, alvo: 1, inicio: 0, recompensa: { tipo: 'ouro' as const, valor: 5 } };
    s.missoes = [m];
    const cedo = premioMissao(s, m);
    s.andarMax = 29;
    const tarde = premioMissao(s, m);
    expect(tarde).toBeGreaterThan(cedo * 100);
    s.estatisticas.construcoesCompradas.fogueira = 1;
    const r = atualizarProgresso(s, () => 0.5);
    expect(r.estado.ouro - s.ouro).toBeCloseTo(tarde, 0);
    expect(r.eventos.find((e) => e.tipo === 'missao')).toMatchObject({ missao: { recompensa: { valor: tarde } } });
  });
});
