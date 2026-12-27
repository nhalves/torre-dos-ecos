import { OURO_FOLGA_CASAS, OURO_FOLGA_PASSO } from './config';
import { comFolga } from './folga';
import type { ModoCompra } from './types';

function seguro(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Soma geométrica fechada, sem folga. */
function soma(base: number, fator: number, atual: number, n: number): number {
  if (n <= 0) return 0;
  const primeiro = base * fator ** atual;
  const total = n === 1 ? primeiro : fator === 1 ? primeiro * n : (primeiro * (fator ** n - 1)) / (fator - 1);
  return Number.isFinite(total) ? Math.max(0, total) : Number.MAX_VALUE;
}

/** A primeira unidade cujo preço passa do ponto em que a folga começa. */
const comecoDaFolga = (base: number, fator: number): number => (fator > 1 && base > 0 ? Math.max(0, Math.ceil((OURO_FOLGA_CASAS - Math.log10(base)) / Math.log10(fator))) : Infinity);
/** Acima da folga os preços continuam em progressão geométrica, só que mais suave. */
const precoNaFolga = (base: number, fator: number, unidade: number): number => Math.min(Number.MAX_VALUE, 10 ** comFolga(Math.log10(base) + unidade * Math.log10(fator)));

/** Custo de comprar `n` unidades a partir de `atual`. */
export function custoN(base: number, fator: number, atual: number, n: number): number {
  const vira = comecoDaFolga(base, fator);
  if (atual + n <= vira) return soma(base, fator, atual, n);
  const de = Math.max(atual, vira);
  const total = soma(base, fator, atual, de - atual) + soma(precoNaFolga(base, fator, de), fator ** (1 / OURO_FOLGA_PASSO), 0, atual + n - de);
  return Math.min(Number.MAX_VALUE, total);
}

/** Quantas unidades dá para comprar com `ouro`. */
export function maxCompravel(base: number, fator: number, atual: number, ouro: number): number {
  const vira = comecoDaFolga(base, fator);
  if (atual >= vira) return cabem(precoNaFolga(base, fator, atual), fator ** (1 / OURO_FOLGA_PASSO), 0, ouro);
  const n = cabem(base, fator, atual, ouro);
  if (atual + n < vira) return n;
  return vira - atual + maxCompravel(base, fator, vira, ouro - soma(base, fator, atual, vira - atual));
}

function cabem(base: number, fator: number, atual: number, ouro: number): number {
  const o = seguro(ouro);
  const primeiro = base * fator ** atual;
  if (!(primeiro > 0) || !Number.isFinite(primeiro) || o < primeiro) return 0;
  let n = Math.floor(Math.log((o * (fator - 1)) / primeiro + 1) / Math.log(fator));
  if (!Number.isFinite(n) || n < 0) n = 0;
  // corrige erros de ponto flutuante
  while (n > 0 && soma(base, fator, atual, n) > o) n--;
  while (soma(base, fator, atual, n + 1) <= o) n++;
  return n;
}

export interface Oferta {
  quantidade: number; // unidades que o botão compra (≥ 1)
  custo: number;
  podeComprar: boolean;
}

/** Resolve o que um botão ×1 / ×10 / ×Máx compraria agora. */
export function oferta(modo: Exclude<ModoCompra, 'marco'>, base: number, fator: number, atual: number, ouro: number, limite = Infinity): Oferta {
  const restante = Math.max(0, limite - atual);
  let quantidade: number;
  if (modo === 'max') quantidade = Math.max(1, maxCompravel(base, fator, atual, ouro));
  else quantidade = modo;
  quantidade = Math.min(quantidade, Math.max(restante, 0));
  if (quantidade <= 0) return { quantidade: 0, custo: 0, podeComprar: false };
  const custo = custoN(base, fator, atual, quantidade);
  return { quantidade, custo, podeComprar: custo <= ouro };
}
