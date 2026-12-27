import { describe, expect, it } from 'vitest';
import { afazeres } from './agora';
import { ANDAR_PRESTIGIO, ESPERA_MAX, ESPERA_POR_HORA, SINO_BOA_HORA_S } from './config';
import { criarEstadoInicial } from './estado';
import { boaHoraDoSino, horaDoSino } from './horaDoSino';
import { ecosAoPrestigiar, multDaEspera, prestigiar } from './prestigio';
import { desserializar, serializar } from './save';
import { tick } from './tick';
import type { EventoJogo, GameState } from './types';

const meio = () => 0.5;

/** Uma subida parada no andar dado, com o recorde de quando ela começou. */
function subida(andar: number, recorde: number): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = andar;
  s.estatisticas.andarMaxHistorico = s.metal.recorde = Math.max(andar, recorde);
  s.refroes.recorde = recorde;
  s.estatisticas.prestigios = recorde > 1 ? 1 : 0;
  s.combate.hp = s.combate.hpMax = 1e30;
  return s;
}
function lutar(s: GameState, segundos: number) {
  const eventos: EventoJogo[] = [];
  for (let i = 0; i < segundos; i += 10) {
    const r = tick(s, 10, meio);
    s = r.estado;
    eventos.push(...r.eventos);
  }
  return { s, avisos: eventos.filter((e) => e.tipo === 'boaHoraDoSino').length };
}

describe('boa hora do Sino', () => {
  it('na primeira subida, e depois da fornalha, vem depois do chefe do andar do Sino, vencido ou não', () => {
    expect(horaDoSino(subida(ANDAR_PRESTIGIO - 1, 1))).toBeNull();
    expect(horaDoSino(subida(ANDAR_PRESTIGIO, 1))).toEqual({ fase: 'cedo', recorde: ANDAR_PRESTIGIO });
    expect(boaHoraDoSino(subida(ANDAR_PRESTIGIO + 1, 1))).toBe(true);
    const barrado = subida(ANDAR_PRESTIGIO, 1);
    barrado.combate.quedas = 2;
    barrado.combate.quedaAndar = ANDAR_PRESTIGIO;
    expect(boaHoraDoSino(barrado)).toBe(true);
  });
  it('antes do recorde ainda é cedo, por mais que demore', () => {
    const { s, avisos } = lutar(subida(85, 91), SINO_BOA_HORA_S * 2);
    expect(horaDoSino(s)).toEqual({ fase: 'cedo', recorde: 91 });
    expect(avisos).toBe(0);
    expect(afazeres(s).some((a) => a.id === 'sino')).toBe(false);
  });
  it('depois do recorde conta o tempo de luta e avisa uma vez só', () => {
    const meioCaminho = lutar(subida(95, 91), SINO_BOA_HORA_S / 2);
    expect(horaDoSino(meioCaminho.s)).toMatchObject({ fase: 'quase' });
    expect(meioCaminho.avisos).toBe(0);
    const fim = lutar(meioCaminho.s, SINO_BOA_HORA_S);
    expect(fim.avisos).toBe(1);
    expect(afazeres(fim.s).find((a) => a.id === 'sino')?.conta).toBe(true);
  });
  it('tocar o Sino recomeça a conta com o recorde novo', () => {
    const s = prestigiar(lutar(subida(95, 91), SINO_BOA_HORA_S * 2).s, 0, [], meio);
    expect(s.alemDoRecordeS).toBe(0);
    expect(s.refroes.recorde).toBe(95);
    expect(boaHoraDoSino(s)).toBe(false);
  });
  it('fica quieta em desafio', () => {
    expect(horaDoSino({ ...subida(95, 1), desafio: 'tres' })).toBeNull();
  });
  it('quem segue subindo leva mais Ecos, até o limite, e o jogo avisa quando chega lá', () => {
    const base = subida(95, 91);
    const cheioS = SINO_BOA_HORA_S + ((ESPERA_MAX - 1) / ESPERA_POR_HORA) * 3600;
    expect(multDaEspera({ ...base, alemDoRecordeS: SINO_BOA_HORA_S })).toBe(1);
    expect(multDaEspera({ ...base, alemDoRecordeS: SINO_BOA_HORA_S + 1200 })).toBeCloseTo(1 + ESPERA_POR_HORA / 3);
    expect(multDaEspera({ ...base, alemDoRecordeS: cheioS * 9 })).toBe(ESPERA_MAX);
    expect(ecosAoPrestigiar({ ...base, alemDoRecordeS: cheioS })).toBeGreaterThanOrEqual(ecosAoPrestigiar(base) * ESPERA_MAX);
    const r = lutar({ ...base, alemDoRecordeS: cheioS - 30 }, 60);
    expect(r.avisos).toBe(1);
    expect(horaDoSino(r.s)).toMatchObject({ cheio: true });
    expect(lutar(r.s, 60).avisos).toBe(0);
  });
  it('a espera não vale antes do primeiro Sino nem em desafio', () => {
    expect(multDaEspera({ ...subida(95, 1), alemDoRecordeS: 1e6 })).toBe(1);
    expect(multDaEspera({ ...subida(95, 91), alemDoRecordeS: 1e6, desafio: 'tres' })).toBe(1);
  });
  it('a luta parada não conta', () => {
    expect(tick(subida(95, 91), 60, meio, true).estado.alemDoRecordeS).toBe(0);
  });
  it('um save da 5.1 abre com a conta zerada', () => {
    const velho = JSON.parse(serializar(subida(95, 91))) as Record<string, unknown>;
    delete velho.alemDoRecordeS;
    velho.versaoSave = 25;
    const r = desserializar(JSON.stringify(velho), 0);
    expect(r.ok && r.estado.alemDoRecordeS).toBe(0);
    expect(r.ok && r.estado.andarMax).toBe(95);
  });
});
