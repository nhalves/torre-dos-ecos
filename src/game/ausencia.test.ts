import { describe, expect, it } from 'vitest';
import { quantasHistorias, sortearHistorias } from './ausencia';
import { AUSENCIA_POR_ID, AUSENCIAS } from './data/ausencias';
import { VOZES } from './data/regente';
import { criarEstadoInicial } from './estado';
import { aplicarGanhosOffline, calcularGanhosOffline, chegaramNaVolta } from './offline';
import { desserializar, serializar } from './save';
import type { GameState, HeroiId } from './types';

const H = 3600;
function grupo(andar = 60): GameState {
  const s = criarEstadoInicial(0);
  for (const id of Object.keys(s.herois) as HeroiId[]) s.herois[id].nivel = 20;
  s.andarAtual = s.andarMax = andar;
  return s;
}
/** Tudo o que pode ser contado neste estado, por força bruta. */
function possiveis(s: GameState, segundos: number): Set<string> {
  const r = new Set<string>();
  for (let i = 0; i < 400; i++) for (const id of sortearHistorias(s, segundos, Math.random)) r.add(id);
  return r;
}

describe('histórias da volta', () => {
  it('quanto mais tempo fora, mais histórias', () => {
    expect([60, 15 * 60, 3 * H, 9 * H].map(quantasHistorias)).toEqual([0, 1, 2, 3]);
    expect(sortearHistorias(grupo(), 9 * H, Math.random)).toHaveLength(3);
  });

  it('só fala de quem está na torre, da região certa e do tempo certo', () => {
    const s = criarEstadoInicial(0);
    expect([...possiveis(s, H)]).toEqual(['porao-bruna']);
    for (const id of possiveis(grupo(), H)) {
      const a = AUSENCIA_POR_ID[id];
      expect(a.regiao === undefined || a.regiao === 3).toBe(true);
      expect(a.horasMin).toBeUndefined();
      expect(a.viajando).toBeUndefined();
      expect(a.final).toBeUndefined();
    }
  });

  it('quem viaja só manda recado', () => {
    const s = grupo();
    s.expedicoes = [{ destino: 'vilas', heroi: 'kira', resta: 5 * H }];
    const p = [...possiveis(s, H)].map((id) => AUSENCIA_POR_ID[id]);
    expect(p.some((a) => a.id === 'recado-kira')).toBe(true);
    expect(possiveis(s, 9 * H).has('recado-kira')).toBe(false); // já voltou
    expect(p.filter((a) => (a.quem === 'kira' || a.com === 'kira') && !a.viajando)).toEqual([]);
  });

  it('as do final só depois dele', () => {
    const s = grupo();
    s.vozes = VOZES.length;
    expect(possiveis(s, H).has('depois-regente')).toBe(true);
  });

  it('conta primeiro as novas, sem repetir herói', () => {
    const s = grupo();
    const todas = [...possiveis(s, H)];
    s.historias = todas.slice(1);
    for (let i = 0; i < 30; i++) expect(sortearHistorias(s, H, Math.random)[0]).toBe(todas[0]);
    for (let i = 0; i < 30; i++) {
      const quem = sortearHistorias(grupo(), 9 * H, Math.random).map((id) => AUSENCIA_POR_ID[id].quem);
      expect(new Set(quem).size).toBe(quem.length);
    }
  });

  it('ids únicos, e as contadas ficam no save sem lixo', () => {
    expect(new Set(AUSENCIAS.map((a) => a.id)).size).toBe(AUSENCIAS.length);
    const s = grupo();
    const d = aplicarGanhosOffline(s, calcularGanhosOffline(s, 9 * H));
    expect(d.historias).toHaveLength(3);
    const r = desserializar(serializar({ ...d, historias: [...d.historias, 'xyz'] }), 0);
    expect(r.ok && [...r.estado.historias].sort()).toEqual([...d.historias].sort());
  });

  it('mostra quem termina a viagem durante a ausência, sem mexer no estado', () => {
    const s = grupo();
    s.expedicoes = [{ destino: 'rio', heroi: 'ravi', resta: H }, { destino: 'vilas', heroi: 'kira', resta: 8 * H }];
    expect(chegaramNaVolta(s, calcularGanhosOffline(s, 2 * H)).map((e) => e.heroi)).toEqual(['ravi']);
    expect(s.expedicoes[0].resta).toBe(H);
  });
});
