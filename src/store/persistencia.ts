import { CHAVE_SAVE, CHAVE_SAVE_CORROMPIDO } from '../game/config';
import { criarEstadoInicial } from '../game/estado';
import { desserializar, serializar } from '../game/save';
import type { GameState } from '../game/types';

export function lerSave(agora = Date.now()): { estado: GameState; novo: boolean } {
  let texto: string | null = null;
  try {
    texto = localStorage.getItem(CHAVE_SAVE);
  } catch {
    texto = null;
  }
  const r = desserializar(texto, agora);
  if (r.ok) return { estado: r.estado, novo: false };
  if (r.motivo === 'corrompido' && texto) {
    try {
      localStorage.setItem(CHAVE_SAVE_CORROMPIDO, texto);
    } catch {
      /* sem espaço: ignora */
    }
  }
  return { estado: criarEstadoInicial(agora), novo: true };
}

export function gravarSave(estado: GameState): boolean {
  try {
    localStorage.setItem(CHAVE_SAVE, serializar(estado));
    return true;
  } catch {
    return false;
  }
}

export function apagarSave(): void {
  try {
    localStorage.removeItem(CHAVE_SAVE);
  } catch {
    /* ignora */
  }
}
