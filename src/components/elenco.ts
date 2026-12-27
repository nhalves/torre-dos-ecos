// Quem fala nas conversas e não é do grupo.
import type { Fala } from '../game/data/regente';

export const DE_FORA = { regente: 'A Regente', silencio: 'O Silêncio', replica: 'Dona Réplica', lanterninha: 'O Lanterninha', ponto: 'O Ponto', galo: 'Galo Atrasado', chaleira: 'Dona Chaleira', vizinha: 'Vizinha do Corredor', carteiro: 'Carteiro Adiantado' };
export const ARTE_DE_FORA: Partial<Record<Fala['quem'], string>> = { silencio: 'chefe-silencio', replica: 'chefe-teatro-replica', lanterninha: 'chefe-teatro-lanterninha', ponto: 'chefe-teatro-ponto', galo: 'chefe-manha-galo', chaleira: 'chefe-manha-chaleira', vizinha: 'chefe-manha-vizinha', carteiro: 'chefe-manha-carteiro' };
