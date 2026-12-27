// Acima de 1e250 o ouro cresce mais devagar, igual para o que entra e para o que se paga. Sem isso o número passaria do maior que existe.
import { OURO_FOLGA_CASAS, OURO_FOLGA_PASSO } from './config';

/** O tamanho do número (log10) depois da folga. */
export const comFolga = (casas: number): number => (casas <= OURO_FOLGA_CASAS ? casas : OURO_FOLGA_CASAS + (casas - OURO_FOLGA_CASAS) / OURO_FOLGA_PASSO);

const LIMITE = 10 ** OURO_FOLGA_CASAS;

/** Produto de duas partes, com a folga. As partes chegam separadas porque juntas podem não caber em um número. */
export function valorComFolga(a: number, b = 1): number {
  const direto = a * b;
  if (direto <= LIMITE) return direto;
  return Math.min(Number.MAX_VALUE, 10 ** comFolga(Math.log10(a) + Math.log10(b)));
}
