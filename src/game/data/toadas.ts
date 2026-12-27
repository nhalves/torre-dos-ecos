import type { ToadaId } from '../types';
import type { NomeIcone } from './icones';

export interface ToadaDef {
  id: ToadaId;
  nome: string;
  icone: NomeIcone;
  /** Como ela soa. */
  jeito: string;
  /** O que dá. */
  ganha: string;
  /** O que cobra. */
  custa: string;
}

/** Seis ritmos para a subida. Cada um muda a trilha inteira e uma regra da luta. */
export const TOADAS: ToadaDef[] = [
  { id: 'valsa', nome: 'Valsa', icone: 'infinito', jeito: 'Um, dois, três. O anel fecha a cada tempo.', ganha: 'A cada 3 acertos seguidos no anel, um golpe do grupo inteiro', custa: 'O grupo causa 10% menos dano' },
  { id: 'frevo', nome: 'Frevo', icone: 'rapido', jeito: 'Ligeira, de sombrinha na mão.', ganha: 'O grupo causa o dobro de dano em monstros comuns', custa: 'O relógio dos chefes tem 6 s a menos' },
  { id: 'maracatu', nome: 'Maracatu', icone: 'tambor', jeito: 'Tambor pesado, que treme o chão.', ganha: 'Cada habilidade atordoa o inimigo e dá um golpe do grupo', custa: 'As habilidades demoram 25% mais para voltar' },
  { id: 'ciranda', nome: 'Ciranda', icone: 'amigos', jeito: 'Mansa como o mar. Todo mundo de mãos dadas.', ganha: 'Com 5 s sem você tocar no monstro, o grupo causa 75% mais dano', custa: 'Seus toques causam metade do dano' },
  { id: 'baiao', nome: 'Baião', icone: 'ouro', jeito: 'Zabumba e triângulo, sem deixar ninguém parado.', ganha: 'De 4 em 4 monstros, um vem dourado e paga muito mais', custa: 'O grupo causa 10% menos dano' },
  { id: 'choro', nome: 'Choro', icone: 'nota', jeito: 'Cordas ligeiras, conversa de quintal.', ganha: 'As canjas vêm duas vezes mais e rendem o dobro', custa: 'Não ajuda quem deixa a canja passar' },
];

export const TOADA_POR_ID = Object.fromEntries(TOADAS.map((t) => [t.id, t])) as Record<ToadaId, ToadaDef>;
