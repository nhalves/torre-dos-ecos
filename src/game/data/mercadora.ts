/** Quem vende e compra na Vila. */
export const NOME_MERCADORA = 'Quitéria';

/** O que ela conta em cada visita, em ordem. Depois da última, volta à segunda. */
export const FALAS_MERCADORA = [
  'Vendo coisas que ainda fazem barulho. Achei que por aqui iam querer.',
  'Na estrada, minha carroça é o único som. Já reconheço cada parafuso.',
  'Trouxe isto de uma cidade onde as pessoas batem palmas sem ouvir. Batem mesmo assim.',
  'Um menino me pagou com um apito quebrado. Guardei. Um dia ele vai querer de volta.',
  'Essas peças rangem. Antes era defeito, agora cobro mais caro por isso.',
  'Dizem que lá em cima alguém guarda as vozes. Se achar a minha risada, traga.',
  'Passei pelas Vilas mudas. Já ouviram o sino de vocês, bem baixinho.',
  'Não conto o tempo que falta para voltar. Conto as voltas da roda.',
];

export function falaDaVisita(visita: number): string {
  const n = Math.max(1, Math.floor(visita)) - 1;
  return n < FALAS_MERCADORA.length ? FALAS_MERCADORA[n] : FALAS_MERCADORA[1 + ((n - 1) % (FALAS_MERCADORA.length - 1))];
}
