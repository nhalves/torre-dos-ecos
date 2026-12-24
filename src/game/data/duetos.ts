import type { DuetoId, HeroiId } from '../types';
import type { NomeIcone } from './icones';

export interface DuetoDef {
  id: DuetoId;
  nome: string;
  par: [HeroiId, HeroiId];
  icone: NomeIcone;
  historia: string;
}

/** Cada herói aparece em dois duetos. Nunca trocar um id: eles vão no save. */
export const DUETOS: DuetoDef[] = [
  { id: 'avancar', nome: 'Toque de avançar', par: ['bruna', 'icaro'], icone: 'alvorada', historia: 'O toque de retirada, Ícaro nunca deu. Com Bruna marcando o passo, ele toca o de avançar.' },
  { id: 'roda', nome: 'Roda de viola', par: ['bruna', 'ravi'], icone: 'nota', historia: 'Ela bate o pé, ele responde na corda. Ninguém lembra quem começou.' },
  { id: 'vidro', nome: 'Chuva de vidro', par: ['ravi', 'lucia'], icone: 'estilhaco', historia: 'Lúcia deixa as notas paradas no ar. Ravi acerta uma por uma.' },
  { id: 'missa', nome: 'Missa de cristal', par: ['lucia', 'tome'], icone: 'relogio', historia: 'Ela não pode cantar, ele esqueceu a letra. Os dois sabem de cor onde respirar.' },
  { id: 'oferenda', nome: 'Oferenda', par: ['tome', 'kira'], icone: 'ouro', historia: 'Kira jura que a caixinha já estava vazia quando ela chegou.' },
  { id: 'porta', nome: 'Pela porta da frente', par: ['kira', 'icaro'], icone: 'rapido', historia: 'Ícaro anuncia a chegada. Enquanto todos olham para ele, Kira já entrou.' },
];

export const DUETO_POR_ID = Object.fromEntries(DUETOS.map((d) => [d.id, d])) as Record<DuetoId, DuetoDef>;
export const IDS_DUETOS = DUETOS.map((d) => d.id);
