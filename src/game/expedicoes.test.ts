import { describe, expect, it } from 'vitest';
import { EXPEDICAO_ANDAR } from './config';
import { DESTINOS, LEMBRANCAS } from './data/viagens';
import { IDS_HEROIS } from './data/herois';
import { criarEstadoInicial } from './estado';
import { emExpedicao, enviarExpedicao, expedicoesLiberadas, fragmentosDaViagem, multLembrancas, passarExpedicoes, podeViajar, receberExpedicao } from './expedicoes';
import { calcularDPS } from './herois';
import { aplicarGanhosOffline, calcularGanhosOffline } from './offline';
import { prestigiar } from './prestigio';
import { desserializar, serializar } from './save';
import type { EventoJogo, GameState } from './types';

function pronto(): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = EXPEDICAO_ANDAR;
  for (const id of IDS_HEROIS) s.herois[id].nivel = 20;
  return s;
}

describe('expedições', () => {
  it('abrem no andar certo e sempre deixam alguém lutando', () => {
    const novo = criarEstadoInicial(0);
    expect(expedicoesLiberadas(novo)).toBe(false);
    expect(enviarExpedicao(novo, 'rio', 'bruna')).toBe(novo);
    const s = pronto();
    for (const id of IDS_HEROIS) s.herois[id].nivel = id === 'bruna' || id === 'ravi' ? 20 : 0;
    const um = enviarExpedicao(s, 'rio', 'ravi');
    expect(emExpedicao(um, 'ravi')).toBe(true);
    expect(podeViajar(um, 'bruna')).toBe(false);
    expect(podeViajar(um, 'icaro')).toBe(false);
  });

  it('um herói por destino, e quem viaja não causa dano', () => {
    const s = pronto();
    const um = enviarExpedicao(s, 'estrada', 'lucia');
    expect(calcularDPS(um)).toBeLessThan(calcularDPS(s));
    expect(enviarExpedicao(um, 'estrada', 'ravi')).toBe(um);
    expect(enviarExpedicao(um, 'vilas', 'lucia')).toBe(um);
  });

  it('avisa uma vez quando volta e entrega fragmentos e lembrança', () => {
    const s = enviarExpedicao(pronto(), 'vilas', 'tome');
    const ev: EventoJogo[] = [];
    passarExpedicoes(s, 8 * 3600, ev);
    passarExpedicoes(s, 100, ev);
    expect(ev).toEqual([{ tipo: 'expedicaoVoltou', heroi: 'tome', destino: 'vilas' }]);
    const r = receberExpedicao(s, 'vilas', () => 0.99);
    expect(r.estado.fragmentos - s.fragmentos).toBe(fragmentosDaViagem(s, 'vilas', 'tome'));
    expect(r.estado.lembrancas).toHaveLength(1);
    expect(r.estado.estatisticas.expedicoes).toBe(1);
    expect(emExpedicao(r.estado, 'tome')).toBe(false);
    expect(receberExpedicao(r.estado, 'vilas').estado).toBe(r.estado);
  });

  it('chamado antes da hora traz só a parte que juntou', () => {
    const s = enviarExpedicao(pronto(), 'estrada', 'kira');
    passarExpedicoes(s, 2 * 3600, []);
    const r = receberExpedicao(s, 'estrada', () => 0);
    expect(r.estado.fragmentos).toBe(Math.floor(fragmentosDaViagem(s, 'estrada', 'kira') / 2));
    expect(r.estado.lembrancas).toEqual([]);
    expect(r.estado.estatisticas.expedicoes).toBe(0);
  });

  it('o tempo conta com o jogo fechado, além do limite dos ganhos', () => {
    const s = enviarExpedicao(pronto(), 'vilas', 'bruna');
    const depois = aplicarGanhosOffline(s, calcularGanhosOffline(s, 9 * 3600));
    expect(depois.expedicoes[0].resta).toBe(0);
  });

  it('as duas lembranças deixam o herói mais forte', () => {
    const s = pronto();
    expect(multLembrancas(s, 'ravi')).toBe(1);
    s.lembrancas = LEMBRANCAS.filter((l) => l.heroi === 'ravi').map((l) => l.id);
    expect(multLembrancas(s, 'ravi')).toBe(1.25);
  });

  it('quem está longe segue viagem depois do Sino, e alguém sempre fica para lutar', () => {
    const s = enviarExpedicao(pronto(), 'rio', 'bruna');
    passarExpedicoes(s, 1800, []);
    const n = prestigiar(s, 0);
    expect(n.expedicoes).toEqual(s.expedicoes);
    expect(calcularDPS(n)).toBeGreaterThan(0);
    // a segunda metade passa na subida nova, e a viagem termina inteira
    passarExpedicoes(n, 1800, []);
    const r = receberExpedicao(n, 'rio', () => 0).estado;
    expect(r.lembrancas).toHaveLength(1);
    expect(r.estatisticas.expedicoes).toBe(1);
  });

  it('quem já voltou é recebido na hora do Sino, e as lembranças ficam', () => {
    const s = enviarExpedicao(pronto(), 'rio', 'ravi');
    s.lembrancas = ['bruna1'];
    passarExpedicoes(s, 3600, []);
    const ev: EventoJogo[] = [];
    const n = prestigiar(s, 0, ev, () => 0.999);
    expect(n.expedicoes).toEqual([]);
    expect(n.lembrancas).toEqual(['bruna1']);
    expect(n.fragmentos).toBeGreaterThan(s.fragmentos);
    expect(ev.some((e) => e.tipo === 'expedicaoRecebida')).toBe(true);
  });

  it('sobrevivem ao save, e entradas estragadas são descartadas', () => {
    const s = enviarExpedicao(pronto(), 'rio', 'ravi');
    const r = desserializar(serializar(s), 0);
    expect(r.ok && r.estado.expedicoes).toEqual(s.expedicoes);
    const ruim = JSON.parse(serializar(s));
    ruim.expedicoes = [{ destino: 'lua', heroi: 'ravi', resta: 5 }, { destino: 'rio', heroi: 'ravi', resta: 1e99 }, { destino: 'vilas', heroi: 'ravi', resta: 3 }, null];
    ruim.lembrancas = ['bruna1', 'bruna1', 'nada', 4];
    const c = desserializar(JSON.stringify(ruim), 0);
    if (!c.ok) throw new Error('não carregou');
    expect(c.estado.expedicoes.length).toBeLessThanOrEqual(1);
    for (const e of c.estado.expedicoes) expect(e.resta).toBeLessThanOrEqual(DESTINOS[0].horas * 3600);
    expect(c.estado.lembrancas).toEqual(['bruna1']);
  });
});
