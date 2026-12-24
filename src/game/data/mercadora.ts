/** Quem vende e compra na Vila. */
export const NOME_MERCADORA = 'Quitéria';

/** O que ela conta em cada visita, em ordem. Depois da última, volta à segunda. */
export const FALAS_MERCADORA = [
  'Vendo coisas que ainda fazem barulho. Fora desta torre quase não sobrou nenhuma.',
  'Na estrada, minha carroça é o único som. Já reconheço cada parafuso.',
  'Trouxe isto de uma cidade onde as pessoas batem palmas sem ouvir. Batem mesmo assim.',
  'Um menino me pagou com um apito quebrado. Guardei. Um dia ele vai querer de volta.',
  'Essas peças rangem. Antes era defeito, agora cobro mais caro por isso.',
  'Dizem que lá em cima alguém guarda as vozes. Se achar a minha risada, traga.',
  'Passei pelas Vilas mudas. Já ouviram o sino de vocês, bem baixinho.',
  'Não conto o tempo que falta para voltar. Conto as voltas da roda.',
];

/** Com o som de volta, ela mudou de ramo. */
export const FALAS_DEPOIS_DO_FINAL = [
  'O som voltou e meu estoque encalhou. Agora vendo por beleza.',
  'Devolvi o apito ao menino. Arrependi antes de chegar na esquina.',
  'Achei a minha risada. Estava na praça, rindo de outra pessoa.',
  'A carroça continua rangendo. Agora reclamam, antes me agradeciam.',
  'As Vilas mudas não vão trocar de nome. Disseram que assim o visitante leva um susto.',
];

/** Depois do minuto, com a cidade dormindo de novo. */
export const FALAS_DEPOIS_DO_MINUTO = [
  'Vendi três travesseiros hoje. Em nove noites não tinha vendido nenhum.',
  'Um freguês de capuz me pagou com um cartão escrito "obrigado". Aceitei.',
  'Pus graxa na roda da carroça. À noite, pelo menos, dá para passar.',
];

export function falaDaVisita(visita: number, historia: '' | 'final' | 'minuto' = ''): string {
  if (historia !== '') {
    const falas = historia === 'final' ? FALAS_DEPOIS_DO_FINAL : [...FALAS_DEPOIS_DO_MINUTO, ...FALAS_DEPOIS_DO_FINAL];
    return falas[Math.max(0, Math.floor(visita) - 1) % falas.length];
  }
  const n = Math.max(1, Math.floor(visita)) - 1;
  return n < FALAS_MERCADORA.length ? FALAS_MERCADORA[n] : FALAS_MERCADORA[1 + ((n - 1) % (FALAS_MERCADORA.length - 1))];
}
