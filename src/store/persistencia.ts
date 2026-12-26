import { CHAVE_SAVE, CHAVE_SAVE_ANTES_DE_IMPORTAR, CHAVE_SAVE_ANTIGO, CHAVE_SAVE_CORROMPIDO, CHAVE_SAVE_DIA, CHAVE_SAVE_RESERVA, COPIAS_DE_DIA, COPIAS_DE_VERSAO, INTERVALO_RESERVA_MS, VERSAO_SAVE } from '../game/config';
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

function apagar(chave: string): void {
  try {
    localStorage.removeItem(chave);
  } catch {
    // sem armazenamento não há o que apagar
  }
}

/** Chaves que começam assim, da cópia mais nova para a mais velha. */
function copiasDe(prefixo: string): string[] {
  try {
    const numero = (c: string) => Number(c.slice(prefixo.length).replaceAll('-', ''));
    return Object.keys(localStorage)
      .filter((c) => c.startsWith(prefixo) && Number.isFinite(numero(c)))
      .sort((a, b) => numero(b) - numero(a));
  } catch {
    return [];
  }
}

function guardarSoAsNovas(prefixo: string, quantas: number): void {
  for (const c of copiasDe(prefixo).slice(quantas)) apagar(c);
}

/** O progresso de agora vale mais que qualquer cópia: sem espaço, saem as mais velhas, uma por vez, até caber. */
function gravarAbrindoEspaco(chave: string, texto: string): boolean {
  if (gravar(chave, texto)) return true;
  const podemSair = [...copiasDe(CHAVE_SAVE_ANTIGO).reverse(), ...copiasDe(CHAVE_SAVE_DIA).reverse(), CHAVE_SAVE_CORROMPIDO];
  for (const c of podemSair) {
    if (ler(c) === null) continue;
    apagar(c);
    if (gravar(chave, texto)) return true;
  }
  return false;
}

const diaDe = (agora: number): string => new Date(agora).toLocaleDateString('sv'); // aaaa-mm-dd, no fuso do aparelho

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
    if (texto && versao !== null && versao < VERSAO_SAVE) {
      gravar(`${CHAVE_SAVE_ANTIGO}${VERSAO_SAVE}`, texto);
      guardarSoAsNovas(CHAVE_SAVE_ANTIGO, COPIAS_DE_VERSAO);
    }
    return { estado: r.estado, novo: false, recuperado: false };
  }
  if (r.motivo === 'versaoNova') {
    parar('versaoNova'); // o save fica onde está, para a versão certa abrir
    return { estado: criarEstadoInicial(agora), novo: true, recuperado: false };
  }
  if (texto) gravar(CHAVE_SAVE_CORROMPIDO, texto);
  // estragado ou sumido: vale a cópia mais nova que abrir
  for (const chave of [CHAVE_SAVE_RESERVA, ...copiasDe(CHAVE_SAVE_DIA)]) {
    const copia = desserializar(ler(chave), agora);
    if (copia.ok) return { estado: copia.estado, novo: false, recuperado: true };
  }
  return { estado: criarEstadoInicial(agora), novo: true, recuperado: false };
}

/** Guarda o progresso que um código colado, uma cópia ou um recomeço vai substituir. */
export function guardarAntesDeImportar(estado: GameState): boolean {
  return gravarAbrindoEspaco(CHAVE_SAVE_ANTES_DE_IMPORTAR, serializar(estado));
}

export interface Copia {
  chave: string;
  /** Começo do dia da cópia, ou null para o progresso que a última troca substituiu. */
  dia: Date | null;
  estado: GameState;
}

/** As cópias que o jogo guardou sozinho neste aparelho e que ainda abrem. */
export function lerCopias(): Copia[] {
  const copias: Copia[] = [];
  for (const chave of [CHAVE_SAVE_ANTES_DE_IMPORTAR, ...copiasDe(CHAVE_SAVE_DIA)]) {
    const r = desserializar(ler(chave));
    if (r.ok) copias.push({ chave, dia: chave === CHAVE_SAVE_ANTES_DE_IMPORTAR ? null : new Date(`${chave.slice(CHAVE_SAVE_DIA.length)}T00:00`), estado: r.estado });
  }
  return copias;
}

/** Para a tela de erro: põe a cópia mais nova no lugar do save, sem passar pelo jogo. O save que quebrou fica guardado. */
export function voltarACopia(): boolean {
  const atual = ler(CHAVE_SAVE);
  const chave = copiasDe(CHAVE_SAVE_DIA).find((c) => ler(c) !== atual && desserializar(ler(c)).ok);
  if (!chave || parado()) return false;
  if (atual) gravar(CHAVE_SAVE_CORROMPIDO, atual);
  return gravar(CHAVE_SAVE, ler(chave)!);
}

let ultimaReserva = 0;

export function gravarSave(estado: GameState): boolean {
  if (parado()) return false;
  const agora = Date.now();
  if (agora - ultimaReserva >= INTERVALO_RESERVA_MS) {
    const atual = ler(CHAVE_SAVE);
    if (atual && desserializar(atual, agora).ok) {
      const hoje = `${CHAVE_SAVE_DIA}${diaDe(agora)}`;
      if (ler(hoje) === null && gravar(hoje, atual)) guardarSoAsNovas(CHAVE_SAVE_DIA, COPIAS_DE_DIA);
      if (gravar(CHAVE_SAVE_RESERVA, atual)) ultimaReserva = agora;
    }
  }
  const gravou = gravarAbrindoEspaco(CHAVE_SAVE, serializar(estado));
  if (gravou === useGuarda.getState().semGravar) useGuarda.setState({ semGravar: !gravou });
  return gravou;
}

export function baixarTexto(texto: string): void {
  const url = URL.createObjectURL(new Blob([texto], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `torre-dos-ecos-${diaDe(Date.now())}.txt`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** O save como está no navegador, sem passar pelo jogo: serve quando o jogo não abre. */
export function baixarSaveGuardado(): void {
  const texto = ler(CHAVE_SAVE);
  if (texto) baixarTexto(codificar(texto));
}
