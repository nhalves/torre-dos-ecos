import { julgarToque } from '../game/compasso';
import type { Ritmo } from '../game/types';

// Relógio do anel do compasso. A trilha acerta este relógio enquanto toca;
// sem som, ele segue sozinho no mesmo andamento. Tudo em segundos de performance.now().
let ancora = 0; // um instante em que o anel fechou
let periodo = 1.54;
let ultimaTentativa = -9;
let ultimoRitmo: Ritmo = 'normal';

export const agoraS = () => performance.now() / 1000;

/** A trilha informa quando o anel fecha e de quanto em quanto tempo. */
export function sincronizar(fechamento: number, novoPeriodo: number): void {
  const mudou = Math.abs(novoPeriodo - periodo) > 0.001;
  periodo = novoPeriodo;
  const erro = desvioDoAnel(fechamento);
  // diferenças pequenas são imprecisão do relógio do áudio: corrige aos poucos, sem o anel tremer
  ancora = mudou || Math.abs(erro) > 0.1 ? fechamento : ancora + erro * 0.15;
}

/** Sem música: muda o andamento sem o anel dar um salto. */
export function mudarPeriodo(novoPeriodo: number): void {
  if (Math.abs(novoPeriodo - periodo) < 0.001) return;
  const t = agoraS();
  const p = progressoDoAnel(t);
  periodo = novoPeriodo;
  ancora = t - p * periodo;
}

/** Segundos até o fechamento mais próximo: negativo antes, positivo depois. */
export function desvioDoAnel(t: number): number {
  const d = (t - ancora) / periodo;
  return (d - Math.round(d)) * periodo;
}

/** 0 = o anel acabou de abrir, 1 = está fechando. */
export function progressoDoAnel(t: number): number {
  const d = (t - ancora) / periodo;
  return d - Math.floor(d);
}

/** Quando o anel que está na tela começou a fechar. */
export const aberturaDoAnel = (t: number): number => t - progressoDoAnel(t) * periodo;

/** Quantas vezes o anel já fechou até o instante `t` (só a mudança do número importa). */
export function numeroDoAnel(t: number): number {
  return Math.floor((t - ancora) / periodo);
}

export const periodoDoAnel = () => periodo;

/** Cada anel aceita uma tentativa: quem bate sem parar não acerta por sorte. */
export function tentar(t: number, janela?: number): Ritmo {
  if (Math.abs(t - ultimaTentativa) < periodo / 2) return 'normal';
  const r = julgarToque(desvioDoAnel(t), janela);
  if (r !== 'normal') {
    ultimaTentativa = t;
    ultimoRitmo = r;
  }
  return r;
}

/** O que aconteceu com o anel que está na tela. */
export function anelUsado(t: number): Ritmo {
  return t - ultimaTentativa < periodo / 2 ? ultimoRitmo : 'normal';
}
