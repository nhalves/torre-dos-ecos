// O último final: a festa que ficou pela metade, com doze pares de mãos na corda.
import { formatarNumero, formatarTempo } from '../format';
import { janelasAbertas } from '../manha';
import { minutoGuardado } from '../reflexos';
import type { GameState, Notacao } from '../types';
import type { Fala } from './regente';

/** A conversa que chama a festa. */
export const CENA_DA_FESTA = 'dia-festa';

export interface Badalada {
  quem: Exclude<Fala['quem'], 'reflexo' | 'replica' | 'lanterninha' | 'ponto'>;
  fala: string;
  /** Um pedaço da jornada da pessoa, dito a cada badalada. */
  rotulo: string;
  valor: (s: GameState, n: Notacao) => string;
}

export const BADALADAS: Badalada[] = [
  { quem: 'bruna', fala: 'Desta vez com o pé direito.', rotulo: 'chefes vencidos', valor: (s, n) => formatarNumero(s.estatisticas.chefesDerrotados, n) },
  { quem: 'ravi', fala: 'Nem ensaiei.', rotulo: 'toques no compasso', valor: (s, n) => formatarNumero(s.estatisticas.perfeitos, n) },
  { quem: 'lucia', fala: 'Esta nota eu não perco.', rotulo: 'habilidades usadas', valor: (s, n) => formatarNumero(s.estatisticas.habilidadesUsadas, n) },
  { quem: 'galo', fala: 'Eu só sabia fazer isto de manhã.', rotulo: 'janelas abertas', valor: (s, n) => formatarNumero(janelasAbertas(s.estatisticas.andarMaxHistorico), n) },
  { quem: 'kira', fala: 'Depois eu devolvo a corda. Palavra.', rotulo: 'peças encontradas', valor: (s, n) => formatarNumero(s.estatisticas.itensObtidos, n) },
  { quem: 'chaleira', fala: 'No fim tem café.', rotulo: 'de torre', valor: (s) => formatarTempo(s.estatisticas.tempoJogadoS) },
  { quem: 'icaro', fala: 'Posso puxar mais alto?', rotulo: 'golpes interrompidos', valor: (s, n) => formatarNumero(s.estatisticas.golpesInterrompidos, n) },
  { quem: 'vizinha', fala: 'Hoje pode acordar as crianças.', rotulo: 'ecos soltos', valor: (s, n) => formatarNumero(s.estatisticas.monstrosDerrotados, n) },
  { quem: 'tome', fala: 'Uma por uma, sem pressa.', rotulo: 'voltas ao começo', valor: (s, n) => formatarNumero(s.estatisticas.prestigios, n) },
  { quem: 'carteiro', fala: 'Entregue em mãos.', rotulo: 'memórias recolhidas', valor: (s, n) => formatarNumero(s.memorias.length, n) },
  { quem: 'silencio', fala: 'Eu seguro a corda. O barulho é de vocês.', rotulo: 'minuto de silêncio', valor: (s) => (minutoGuardado(s) ? '1' : '0') },
  { quem: 'regente', fala: 'Esta eu não sei como acaba.', rotulo: 'andares, todos juntos', valor: (s, n) => formatarNumero(s.estatisticas.andarMaxHistorico, n) },
];

export const festaChamada = (s: GameState): boolean => s.cenas.includes(CENA_DA_FESTA);

/** As doze badaladas soaram. */
export const festejar = (s: GameState): GameState => (festaChamada(s) && !s.cenas.includes('festa') ? { ...s, cenas: [...s.cenas, 'festa'] } : s);
