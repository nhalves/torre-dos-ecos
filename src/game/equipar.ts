import { IDS_HEROIS } from './data/herois';
import { clonarEstado } from './estado';
import { calcularDPS, danoHeroi } from './herois';
import { efeitoItem, herdarMelhorias, multOuroAmuletos } from './itens';
import type { GameState, HeroiId, Item, Slot } from './types';

const SLOTS: Slot[] = ['arma', 'armadura', 'amuleto'];

/** Poder de dano de um herói sem contar os equipamentos dele. */
function danoSemEquipamento(s: GameState, id: HeroiId): number {
  return danoHeroi({ ...s, herois: { ...s.herois, [id]: { ...s.herois[id], equip: { arma: null, armadura: null, amuleto: null } } } }, id);
}

/**
 * Uma peça nova que ficaria melhor com o que já foi gasto na antiga recebe as melhorias dela (rascunho mutável).
 * Sem isto, uma Épica +30 deixaria toda Lendária nova na mochila.
 */
function passarMelhorias(s: GameState): boolean {
  let passou = false;
  for (const slot of SLOTS) {
    for (const id of IDS_HEROIS) {
      const antiga = s.herois[id].equip[slot];
      if (!antiga || antiga.melhoria === 0) continue;
      let melhor: { item: Item; melhoria: number; sobra: number; efeito: number } | null = null;
      for (const item of s.inventario) {
        if (item.slot !== slot) continue;
        const r = herdarMelhorias(antiga, item);
        const efeito = efeitoItem({ ...item, melhoria: r.melhoria });
        if (efeito > (melhor?.efeito ?? Math.max(efeitoItem(antiga), efeitoItem(item)))) melhor = { item, ...r, efeito };
      }
      if (!melhor) continue;
      melhor.item.melhoria = melhor.melhoria;
      antiga.melhoria = 0;
      s.fragmentos += melhor.sobra;
      passou = true;
    }
  }
  return passou;
}

/** O que o herói ganha com a peça, contando as melhorias que passariam da antiga para ela. */
export function ganhoComHeranca(s: GameState, item: Item, id: HeroiId): number {
  const antiga = s.herois[id].equip[item.slot];
  if (!antiga) return efeitoItem(item);
  return Math.max(efeitoItem(item), efeitoItem({ ...item, melhoria: herdarMelhorias(antiga, item).melhoria })) - efeitoItem(antiga);
}

/** Quanto o grupo inteiro ganha se este herói vestir a peça (0,2 = 20%): em dano ou, com amuleto, em ouro por monstro. */
export function ganhoDoGrupo(s: GameState, item: Item, id: HeroiId): number {
  const com: GameState = { ...s, herois: { ...s.herois, [id]: { ...s.herois[id], equip: { ...s.herois[id].equip, [item.slot]: item } } } };
  const conta = item.slot === 'amuleto' ? multOuroAmuletos : calcularDPS;
  const antes = conta(s);
  return antes > 0 ? conta(com) / antes - 1 : 0;
}

/** A peça da mochila que mais ajuda agora, ou null se ninguém ganha nada com elas. */
export function melhorPecaDaMochila(s: GameState): Item | null {
  let melhor: { item: Item; ganho: number } | null = null;
  for (const item of s.inventario)
    for (const id of IDS_HEROIS) {
      const ganho = s.herois[id].nivel > 0 ? ganhoComHeranca(s, item, id) : 0;
      if (ganho > (melhor?.ganho ?? 0)) melhor = { item, ganho };
    }
  return melhor?.item ?? null;
}

/** A peça melhora alguém do grupo. Conta também quem ainda não foi recrutado nesta subida, que guarda o que vestia. */
export const melhoraAlguem = (s: GameState, item: Item): boolean => IDS_HEROIS.some((id) => ganhoComHeranca(s, item, id) > 1e-9);

/**
 * Distribui os equipamentos: o melhor de cada tipo vai para o herói que mais bate.
 * Usa também o que ficou com heróis ainda não recrutados nesta subida. A mochila nunca passa do limite.
 */
export function equiparMelhores(estado: GameState): GameState {
  const recrutados = IDS_HEROIS.filter((id) => estado.herois[id].nivel > 0).sort((a, b) => danoSemEquipamento(estado, b) - danoSemEquipamento(estado, a));
  const parados = IDS_HEROIS.filter((id) => estado.herois[id].nivel <= 0);
  const s = clonarEstado(estado);
  let mudou = passarMelhorias(s);
  for (const slot of SLOTS) {
    const daMochila = s.inventario.filter((i) => i.slot === slot);
    const todos = [...IDS_HEROIS.flatMap((id) => s.herois[id].equip[slot] ?? []), ...daMochila];
    // empate fica com quem já estava equipado, para não trocar à toa
    const ordem = todos.map((item, i) => ({ item, i })).sort((a, b) => efeitoItem(b.item) - efeitoItem(a.item) || a.i - b.i);
    const sobra = ordem.map((o) => o.item);
    for (const id of recrutados) {
      // entre peças iguais, cada um fica com a que já usa
      const dele = sobra.findIndex((i) => i === s.herois[id].equip[slot]);
      const i = dele > 0 && efeitoItem(sobra[dele]) === efeitoItem(sobra[0]) ? dele : 0;
      s.herois[id].equip[slot] = sobra.splice(i, 1)[0] ?? null;
    }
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
