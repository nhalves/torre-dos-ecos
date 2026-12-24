// O que cada porta das encruzilhadas entrega na saída.
import { PORTA_BAU, PORTA_CHANCE_LENDARIO, PORTA_CHANCE_RELIQUIA, PORTA_REFROES_MAX } from './config';
import type { NomeIcone } from './data/icones';
import { PORTA_POR_ID, type PremioDaPorta } from './data/portas';
import { LUGARES } from './data/reliquias';
import { gerarItem, receberItem } from './itens';
import { ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import { inicioDoTrecho, trechoDoAndar } from './portas';
import { acharReliquia, faltamEm } from './reliquias';
import type { EventoJogo, GameState, PortaId } from './types';

export const ICONE_PREMIO: Record<PremioDaPorta['tipo'], NomeIcone> = { fragmentos: 'fragmento', chave: 'chave', ouro: 'ouro', peca: 'estrela', refrao: 'nota' };

/** O prêmio como a pessoa lê antes de entrar. */
export function textoDoPremio(s: GameState, id: PortaId, fmt: (n: number) => string): string {
  const { premio } = PORTA_POR_ID[id];
  switch (premio.tipo) {
    case 'fragmentos':
      return `${fmt(premio.valor)} fragmentos`;
    case 'chave':
      return 'Uma chave das câmaras';
    case 'refrao':
      return 'Um refrão a mais nesta subida';
    case 'ouro':
      return `Baú com ${fmt(ouroInimigo(s, Math.max(s.andarMax, s.andarAtual), false) * PORTA_BAU)} de ouro`;
    case 'peca':
      return 'Peça épica ou lendária';
  }
}

/** O grupo acabou de sair de um trecho pela primeira vez nesta subida (rascunho mutável). */
export function pagarPorta(s: GameState, rng: () => number, eventos: EventoJogo[]): void {
  const trecho = trechoDoAndar(s.andarMax) - 1;
  const t = s.portas.caminho[trecho];
  if (s.tentativa || !t || s.andarMax !== inicioDoTrecho(trecho + 1)) return;
  const dobrado = s.portas.dobro;
  s.portas.dobro = false;
  if (!t.porta || !t.premio) return;
  const { premio } = PORTA_POR_ID[t.porta];
  const vezes = dobrado ? 2 : 1;
  let valor = vezes;
  switch (premio.tipo) {
    case 'fragmentos':
      valor = premio.valor * vezes;
      s.fragmentos += valor;
      break;
    case 'chave':
      s.camaras.chaves += valor;
      break;
    case 'refrao':
      valor = Math.min(valor, PORTA_REFROES_MAX - s.portas.refroes);
      s.portas.refroes += valor;
      break;
    case 'ouro':
      valor = ouroInimigo(s, s.andarMax, false) * PORTA_BAU * vezes;
      ganharOuro(s, valor);
      break;
    case 'peca':
      for (let i = 0; i < vezes; i++) {
        receberItem(s, gerarItem(s, s.andarMax, true, rng, rng() < PORTA_CHANCE_LENDARIO ? 'lendario' : 'epico'), eventos, true);
        const faltam = LUGARES.flatMap((l) => faltamEm(s, l.id));
        if (faltam.length > 0 && rng() < PORTA_CHANCE_RELIQUIA) acharReliquia(s, faltam[Math.min(faltam.length - 1, Math.floor(rng() * faltam.length))], eventos);
      }
      break;
  }
  eventos.push({ tipo: 'premioDaPorta', porta: t.porta, valor, dobrado });
}
