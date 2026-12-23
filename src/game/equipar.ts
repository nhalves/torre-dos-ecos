import { IDS_HEROIS } from './data/herois';
import { clonarEstado } from './estado';
import { danoHeroi } from './herois';
import { efeitoItem } from './itens';
import type { GameState, HeroiId, Slot } from './types';

const SLOTS: Slot[] = ['arma', 'armadura', 'amuleto'];

/** Poder de dano de um herói sem contar os equipamentos dele. */
function danoSemEquipamento(s: GameState, id: HeroiId): number {
  return danoHeroi({ ...s, herois: { ...s.herois, [id]: { ...s.herois[id], equip: { arma: null, armadura: null, amuleto: null } } } }, id);
}

/**
 * Distribui os equipamentos: o melhor de cada tipo vai para o herói que mais bate.
 * Usa também o que ficou com heróis ainda não recrutados nesta subida. A mochila nunca passa do limite.
 */
export function equiparMelhores(estado: GameState): GameState {
  const recrutados = IDS_HEROIS.filter((id) => estado.herois[id].nivel > 0).sort((a, b) => danoSemEquipamento(estado, b) - danoSemEquipamento(estado, a));
  const parados = IDS_HEROIS.filter((id) => estado.herois[id].nivel <= 0);
  const s = clonarEstado(estado);
  let mudou = false;
  for (const slot of SLOTS) {
    const daMochila = s.inventario.filter((i) => i.slot === slot);
    const todos = [...IDS_HEROIS.flatMap((id) => s.herois[id].equip[slot] ?? []), ...daMochila];
    // empate fica com quem já estava equipado, para não trocar à toa
    const ordem = todos.map((item, i) => ({ item, i })).sort((a, b) => efeitoItem(b.item) - efeitoItem(a.item) || a.i - b.i);
    const sobra = ordem.map((o) => o.item);
    for (const id of recrutados) s.herois[id].equip[slot] = sobra.shift() ?? null;
    // quem está parado guarda o que era dele; se foi levado, recebe algo que sobrou no lugar
    for (const id of parados) {
      const antes = s.herois[id].equip[slot];
      if (!antes) continue;
      const i = sobra.indexOf(antes);
      s.herois[id].equip[slot] = i >= 0 ? sobra.splice(i, 1)[0] : null;
    }
    for (const id of parados) {
      if (estado.herois[id].equip[slot] && !s.herois[id].equip[slot]) s.herois[id].equip[slot] = sobra.shift() ?? null;
    }
    const ficam = new Set(sobra);
    s.inventario = [...s.inventario.filter((i) => i.slot !== slot || ficam.has(i)), ...sobra.filter((i) => !daMochila.includes(i))];
    mudou ||= IDS_HEROIS.some((id) => estado.herois[id].equip[slot]?.id !== s.herois[id].equip[slot]?.id);
  }
  if (!mudou) return estado;
  for (const id of recrutados) for (const slot of SLOTS) if (s.herois[id].equip[slot]) s.herois[id].equip[slot]!.novo = false;
  return s;
}
