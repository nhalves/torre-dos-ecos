import { CHAVE_SAVE, CHAVE_SAVE_ANTES_DE_IMPORTAR, CHAVE_SAVE_ANTIGO, CHAVE_SAVE_CORROMPIDO, CHAVE_SAVE_RESERVA, INTERVALO_RESERVA_MS, VERSAO_SAVE } from '../game/config';
import { criarEstadoInicial } from '../game/estado';
import { codificar, desserializar, serializar, versaoDoTexto } from '../game/save';
import { parado, parar, useGuarda } from './guarda';
import type { GameState } from '../game/types';

function ler(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravar(chave: string, texto: string): boolean {
  try {
    localStorage.setItem(chave, texto);
    return true;
  } catch {
    return false; // sem espaço ou sem permissão
  }
}

export interface SaveLido {
  estado: GameState;
  novo: boolean;
  /** true quando o save principal estava estragado e a cópia reserva foi usada. */
  recuperado: boolean;
}

export function lerSave(agora = Date.now()): SaveLido {
  const texto = ler(CHAVE_SAVE);
  const r = desserializar(texto, agora);
  if (r.ok) {
    const versao = versaoDoTexto(texto);
    // guarda o save antigo intacto antes de o jogo gravar no formato novo
    if (texto && versao !== null && versao < VERSAO_SAVE) gravar(`${CHAVE_SAVE_ANTIGO}${VERSAO_SAVE}`, texto);
    return { estado: r.estado, novo: false, recuperado: false };
  }
  if (r.motivo === 'versaoNova') {
    parar('versaoNova'); // o save fica onde está, para a versão certa abrir
    return { estado: criarEstadoInicial(agora), novo: true, recuperado: false };
  }
  if (texto) gravar(CHAVE_SAVE_CORROMPIDO, texto);
  if (r.motivo === 'corrompido') {
    const reserva = desserializar(ler(CHAVE_SAVE_RESERVA), agora);
    if (reserva.ok) return { estado: reserva.estado, novo: false, recuperado: true };
  }
  return { estado: criarEstadoInicial(agora), novo: true, recuperado: false };
}

/** Guarda o progresso que um código colado vai substituir. */
export function guardarAntesDeImportar(estado: GameState): boolean {
  return gravar(CHAVE_SAVE_ANTES_DE_IMPORTAR, serializar(estado));
}

/** O progresso de antes da última importação, ou null se não houver ou não der para ler. */
export function lerAntesDeImportar(): GameState | null {
  const r = desserializar(ler(CHAVE_SAVE_ANTES_DE_IMPORTAR));
  return r.ok ? r.estado : null;
}

export function esquecerAntesDeImportar(): void {
  try {
    localStorage.removeItem(CHAVE_SAVE_ANTES_DE_IMPORTAR);
  } catch {
    // sem armazenamento não há o que apagar
  }
}

let ultimaReserva = 0;

export function gravarSave(estado: GameState): boolean {
  if (parado()) return false;
  const agora = Date.now();
  if (agora - ultimaReserva >= INTERVALO_RESERVA_MS) {
    const atual = ler(CHAVE_SAVE);
    if (atual && desserializar(atual, agora).ok && gravar(CHAVE_SAVE_RESERVA, atual)) ultimaReserva = agora;
  }
  const gravou = gravar(CHAVE_SAVE, serializar(estado));
  if (gravou === useGuarda.getState().semGravar) useGuarda.setState({ semGravar: !gravou });
  return gravou;
}

export function baixarTexto(texto: string): void {
  const dia = new Date().toLocaleDateString('sv'); // aaaa-mm-dd, no fuso do aparelho
  const url = URL.createObjectURL(new Blob([texto], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `torre-dos-ecos-${dia}.txt`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** O save como está no navegador, sem passar pelo jogo: serve quando o jogo não abre. */
export function baixarSaveGuardado(): void {
  const texto = ler(CHAVE_SAVE);
  if (texto) baixarTexto(codificar(texto));
}
