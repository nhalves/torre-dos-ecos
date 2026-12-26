import { MARCOS, type MarcoDef } from './data/marcos';
import type { GameState } from './types';

/** Fora por tanto tempo, a pessoa pode ter esquecido em que parte estava. */
export const VOLTA_COM_HISTORIA_S = 8 * 3600;

/** O resumo da história, na ordem dela, só com o que já foi visto. */
export const historiaAteAqui = (s: GameState): MarcoDef[] => MARCOS.filter((m) => m.id === 'abertura' || s.cenas.includes(m.id));

/** O ponto mais avançado da história. Não dá para usar a ordem de `cenas`: saves antigos guardaram algumas fora de ordem. */
export function ultimoMarco(s: GameState): MarcoDef | null {
  const vistos = historiaAteAqui(s);
  return vistos.length > 1 ? vistos[vistos.length - 1] : null;
}
