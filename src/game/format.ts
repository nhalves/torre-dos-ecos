import { idiomaAtual } from '../idioma';
import type { Notacao } from './types';

const SUFIXOS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

/** Vírgula ou ponto, conforme o idioma. */
export function decimal(valor: number | string): string {
  return idiomaAtual() === 'en' ? String(valor) : String(valor).replace('.', ',');
}

function milhar(n: number): string {
  const inteiro = Math.floor(n).toString();
  return inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, idiomaAtual() === 'en' ? ',' : '.');
}

function cientifica(n: number): string {
  const [mantissa, exp] = n.toExponential(2).split('e');
  return `${decimal(mantissa)}e${exp.replace('+', '')}`;
}

/** Formata números grandes com a pontuação do idioma (GDD §12). */
export function formatarNumero(valor: number, notacao: Notacao = 'sufixos'): string {
  if (!Number.isFinite(valor)) return valor > 0 ? '∞' : '0';
  const negativo = valor < 0;
  const n = Math.abs(valor);
  let texto: string;
  if (n < 10 && n % 1 !== 0) {
    texto = decimal((Math.floor(n * 10) / 10).toFixed(1)).replace(/[.,]0$/, '');
  } else if (n < 1_000_000) {
    texto = milhar(n);
  } else if (notacao === 'cientifica') {
    texto = cientifica(n);
  } else {
    let grupo = Math.floor(Math.log10(n) / 3);
    let m = n / 10 ** (grupo * 3);
    if (m >= 1000) {
      grupo++;
      m /= 1000;
    }
    if (grupo >= SUFIXOS.length) {
      texto = cientifica(n);
    } else {
      const casas = m >= 100 ? 0 : m >= 10 ? 1 : 2;
      // trunca (não arredonda) para nunca mostrar "1000M"
      const fator = 10 ** casas;
      m = Math.floor(m * fator + 1e-9) / fator;
      texto = decimal(m.toFixed(casas)) + SUFIXOS[grupo];
    }
  }
  return negativo ? `-${texto}` : texto;
}

/** Formata segundos como "2 h 5 min", "3 min 10 s", "12 s". */
export function formatarTempo(segundos: number): string {
  const s = Math.max(0, Math.floor(Number.isFinite(segundos) ? segundos : 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return m > 0 ? `${h} h ${m} min` : `${h} h`;
  if (m > 0) return r > 0 ? `${m} min ${r} s` : `${m} min`;
  return `${r} s`;
}

export function formatarPercentual(fracao: number): string {
  const p = fracao * 100;
  const casas = p >= 100 || p % 1 === 0 ? 0 : 1;
  return `${decimal(p.toFixed(casas))}%`;
}

/** "×2,4", sem arredondar para cima. */
export const formatarVezes = (v: number): string => `×${decimal((Math.floor(v * 10 + 1e-9) / 10).toFixed(1)).replace(/[.,]0$/, '')}`;
