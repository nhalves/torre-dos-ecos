// Gente da estrada: quem segue o grupo de rua em rua e oferece ajuda entre uma e outra.
import { decimal } from '../format';
import { MORADOR_ALTURA, MORADOR_CACHORRO, MORADOR_CARTEIRO, MORADOR_CORO, MORADOR_PADEIRA, MORADOR_RELOJOEIRO, MORADOR_VIZINHA } from '../config';
import type { MoradorId } from '../types';

export interface MoradorDef {
  id: MoradorId;
  nome: string;
  fala: string;
  efeito: string;
}

const vezes = (v: number) => (v === 2 ? 'vale o dobro' : `vale ${decimal(v)} vezes`);

export const MORADORES: MoradorDef[] = [
  { id: 'padeira', nome: 'A padeira', fala: 'O primeiro pão é o que chama a rua.', efeito: `A primeira frase da volta ${vezes(MORADOR_PADEIRA)}.` },
  { id: 'carteiro', nome: 'O carteiro', fala: 'Eu passo antes e aviso que vocês vêm.', efeito: `As próximas ruas já começam com ${MORADOR_CARTEIRO * 100}% do aplauso.` },
  { id: 'vizinha', nome: 'A vizinha do 12', fala: 'Eu mando calar a boca. Uma vez só. Basta.', efeito: `A frase depois da primeira pausa da volta ${vezes(MORADOR_VIZINHA)}.` },
  { id: 'relojoeiro', nome: 'O relojoeiro', fala: 'Atrasei todos os relógios. Foi um acidente demorado.', efeito: `As próximas ruas duram ${MORADOR_RELOJOEIRO} compassos a mais.` },
  { id: 'menino', nome: 'O menino do tambor', fala: 'Minha mãe acha que eu estou dormindo.', efeito: `As frases de Tomé, Bruna e Ícaro ganham ${MORADOR_ALTURA * 100}% de força.` },
  { id: 'moca', nome: 'A moça da janela', fala: 'Se eu abrir as duas folhas, o som sobe.', efeito: `As frases de Ravi, Kira e Lúcia ganham ${MORADOR_ALTURA * 100}% de força.` },
  { id: 'coro', nome: 'O coro da farmácia', fala: 'A gente só sabe refrão. Mas sabe muitos.', efeito: `Cada frase diferente na pauta dá ${MORADOR_CORO * 100}% de força a todas.` },
  { id: 'sapateiro', nome: 'O sapateiro', fala: 'Sola nova na rua inteira. Agora o chão responde.', efeito: 'As palmas valem o dobro.' },
  { id: 'vendedora', nome: 'A vendedora de figurinhas', fala: 'Repetida também vale. Quem falou que não?', efeito: 'Repetir uma frase não tira mais a força dela.' },
  { id: 'cachorro', nome: 'O cachorro', fala: 'Au.', efeito: `Ele uiva junto no fim: o último compasso da volta ${vezes(MORADOR_CACHORRO)}.` },
];

export const MORADOR_POR_ID = Object.fromEntries(MORADORES.map((m) => [m.id, m])) as Record<MoradorId, MoradorDef>;
