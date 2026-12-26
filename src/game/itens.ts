import {
  BONUS_POR_MELHORIA,
  BONUS_RARIDADE,
  BONUS_SORTE,
  CHANCE_DROP_CHEFE,
  CHANCE_DROP_NORMAL,
  CHANCES_RARIDADE_CHEFE,
  CHANCES_RARIDADE_NORMAL,
  DIVISOR_ANDAR_ITEM,
  FATOR_CUSTO_MELHORIA,
  FRACAO_AMULETO,
  FRACAO_ARMADURA,
  FRAGMENTOS_DESMONTAR,
  INVENTARIO_MAX,
  MELHORIA_MAX,
  PREMIO_MAOS,
  RARIDADES,
} from './config';
import { BASES_ITEM, SUFIXOS_ITEM } from './data/itens';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado } from './estado';
import { desperta, temReliquia } from './reliquias';
import { guardarTimbre } from './timbres';
import { bonusVila, multFragmentos } from './vila';
import type { EventoJogo, GameState, HeroiEstado, HeroiId, Item, Raridade, Slot } from './types';

export type Rng = () => number;

const SLOTS: Slot[] = ['arma', 'armadura', 'amuleto'];

function escolher<T>(lista: readonly T[], rng: Rng): T {
  return lista[Math.min(lista.length - 1, Math.floor(rng() * lista.length))];
}

/** Bônus bruto do item: raridade × (1 + andar/100) × (1 + 10% por melhoria). */
export function bonusItem(item: Item): number {
  const r = BONUS_RARIDADE[item.raridade] * (1 + item.andar / DIVISOR_ANDAR_ITEM) * (1 + BONUS_POR_MELHORIA * item.melhoria);
  return Number.isFinite(r) && r > 0 ? r : 0;
}

/** Efeito real do item no slot dele (arma inteira, armadura e amuleto pela metade). */
export function efeitoItem(item: Item): number {
  const b = bonusItem(item);
  if (item.slot === 'armadura') return b * FRACAO_ARMADURA;
  if (item.slot === 'amuleto') return b * FRACAO_AMULETO;
  return b;
}

/** Quanto a Ferraria e o desafio Mãos vazias reforçam os equipamentos. */
export function reforcoItens(s: GameState): number {
  return bonusVila(s, 'ferraria') + PREMIO_MAOS * s.desafiosFeitos.maos;
}

/** Multiplicador de dano do herói vindo da arma e da armadura, com o reforço de `reforcoItens`. */
export function multDanoEquipamento(h: HeroiEstado, reforco = 0): number {
  let m = 0;
  if (h.equip.arma) m += efeitoItem(h.equip.arma);
  if (h.equip.armadura) m += efeitoItem(h.equip.armadura);
  return 1 + m * (1 + reforco);
}

/** Multiplicador de ouro por monstro vindo dos amuletos de heróis recrutados. */
export function multOuroAmuletos(s: GameState): number {
  if (s.desafio === 'maos') return 1;
  let m = 0;
  for (const id of IDS_HEROIS) {
    const h = s.herois[id];
    if (h.nivel > 0 && h.equip.amuleto) m += efeitoItem(h.equip.amuleto);
  }
  return 1 + m * (1 + reforcoItens(s));
}

export function chanceDrop(s: GameState, chefe: boolean): number {
  if (chefe) return CHANCE_DROP_CHEFE;
  if (temReliquia(s, 'pedra')) return 0;
  return Math.min(1, CHANCE_DROP_NORMAL + BONUS_SORTE * s.arvoreEcos.sorte);
}

export function sortearRaridade(chefe: boolean, rng: Rng): Raridade {
  return sortearNaTabela(chefe ? CHANCES_RARIDADE_CHEFE : CHANCES_RARIDADE_NORMAL, rng);
}

export function sortearNaTabela(tabela: Record<Raridade, number>, rng: Rng): Raridade {
  const total = RARIDADES.reduce((t, r) => t + tabela[r], 0);
  let x = rng() * total;
  for (const r of RARIDADES) {
    if (x < tabela[r]) return r;
    x -= tabela[r];
  }
  return 'comum';
}

export function gerarItem(s: GameState, andar: number, chefe: boolean, rng: Rng, raridade?: Raridade, tipo?: Slot): Item {
  const r = raridade ?? sortearRaridade(chefe, rng);
  const slot = tipo ?? escolher(SLOTS, rng);
  const nome = `${escolher(BASES_ITEM[slot], rng)} ${escolher(SUFIXOS_ITEM[r], rng)}`;
  const id = `i${s.proximoId++}`;
  return { id, nome, slot, raridade: r, andar: Math.max(1, Math.floor(andar)), melhoria: 0, novo: true };
}

const RARAS: Raridade[] = ['epico', 'lendario'];

/** A peça é das que o jogador mandou desmontar e não melhora ninguém do grupo. */
function descartavel(s: GameState, item: Item): boolean {
  const ate = s.configuracoes.desmontarAuto;
  if (ate === 'nao' || RARIDADES.indexOf(item.raridade) > RARIDADES.indexOf(ate)) return false;
  return !IDS_HEROIS.some((id) => s.herois[id].nivel > 0 && diferencaAoEquipar(s, item, id) > 0);
}

/** Tira da mochila a peça mais fraca que não seja Épica nem Lendária. */
function tirarMaisFraca(s: GameState): void {
  const [pior] = s.inventario
    .filter((i) => !RARAS.includes(i.raridade))
    .sort((a, b) => RARIDADES.indexOf(a.raridade) - RARIDADES.indexOf(b.raridade) || efeitoItem(a) - efeitoItem(b));
  if (!pior) return;
  s.inventario.splice(s.inventario.indexOf(pior), 1);
  virarFragmentos(s, pior);
}

/**
 * Coloca o item na mochila. Com ela cheia, as peças comuns, incomuns e raras são desmontadas na hora;
 * Épico e Lendário (e as peças com `guardar`) sempre entram, no lugar da peça mais fraca (ou além do limite, se só houver peças assim).
 */
export function receberItem(s: GameState, item: Item, eventos: EventoJogo[], guardar = false): void {
  s.estatisticas.itensObtidos++;
  if (item.raridade === 'lendario') s.estatisticas.lendariosObtidos++;
  const cheia = s.inventario.length >= INVENTARIO_MAX;
  if (cheia && (guardar || RARAS.includes(item.raridade))) {
    tirarMaisFraca(s);
    s.inventario.push(item);
    eventos.push({ tipo: 'drop', item, desmontadoAuto: false });
  } else if (cheia || (!guardar && descartavel(s, item))) {
    virarFragmentos(s, item);
    eventos.push({ tipo: 'drop', item, desmontadoAuto: true });
  } else {
    s.inventario.push(item);
    eventos.push({ tipo: 'drop', item, desmontadoAuto: false });
  }
}

export function tentarDrop(s: GameState, chefe: boolean, rng: Rng, eventos: EventoJogo[]): void {
  if (rng() >= chanceDrop(s, chefe)) return;
  const raridade = sortearRaridade(chefe, rng);
  receberItem(s, gerarItem(s, chefe && desperta(s, 'pedra') ? Math.max(s.andarAtual, s.estatisticas.andarMaxHistorico) : s.andarAtual, chefe, rng, chefe && temReliquia(s, 'pedra') && raridade !== 'lendario' ? 'epico' : raridade), eventos);
}

// ---------- Ações da mochila ----------

export interface LocalItem {
  item: Item;
  heroi: HeroiId | null; // null = na mochila
}

export function acharItem(s: GameState, itemId: string): LocalItem | null {
  const i = s.inventario.find((x) => x.id === itemId);
  if (i) return { item: i, heroi: null };
  for (const id of IDS_HEROIS) {
    for (const slot of SLOTS) {
      const e = s.herois[id].equip[slot];
      if (e && e.id === itemId) return { item: e, heroi: id };
    }
  }
  return null;
}

export function equipar(estado: GameState, itemId: string, heroiId: HeroiId): GameState {
  const idx = estado.inventario.findIndex((x) => x.id === itemId);
  if (idx < 0 || estado.herois[heroiId].nivel <= 0) return estado;
  const s = clonarEstado(estado);
  const [item] = s.inventario.splice(idx, 1);
  item.novo = false;
  const antigo = s.herois[heroiId].equip[item.slot];
  s.herois[heroiId].equip[item.slot] = item;
  if (antigo) s.inventario.splice(idx, 0, antigo);
  return s;
}

export function desequipar(estado: GameState, heroiId: HeroiId, slot: Slot): GameState {
  const item = estado.herois[heroiId].equip[slot];
  if (!item || estado.inventario.length >= INVENTARIO_MAX) return estado;
  const s = clonarEstado(estado);
  s.herois[heroiId].equip[slot] = null;
  s.inventario.unshift(item);
  return s;
}

/** O que a peça rende desmontada. Cresce com o andar dela, como a força. */
export function fragmentosDoItem(s: GameState, item: Item): number {
  // devolve também metade dos fragmentos gastos em melhorias (essa parte sem bônus, senão daria lucro melhorar e desmontar)
  return Math.round(FRAGMENTOS_DESMONTAR[item.raridade] * (1 + item.andar / DIVISOR_ANDAR_ITEM) * multFragmentos(s)) + Math.floor(investido(item) / 2);
}

/** A peça vai embora: ficam os fragmentos e o timbre (rascunho mutável). */
function virarFragmentos(s: GameState, item: Item): void {
  s.fragmentos += fragmentosDoItem(s, item);
  guardarTimbre(s, item);
}

export function desmontar(estado: GameState, itemId: string): GameState {
  const idx = estado.inventario.findIndex((x) => x.id === itemId);
  if (idx < 0) return estado;
  const s = clonarEstado(estado);
  const [item] = s.inventario.splice(idx, 1);
  virarFragmentos(s, item);
  return s;
}

export function desmontarRaridade(estado: GameState, raridade: Raridade): GameState {
  if (!estado.inventario.some((i) => i.raridade === raridade)) return estado;
  const s = clonarEstado(estado);
  for (const i of s.inventario) if (i.raridade === raridade) virarFragmentos(s, i);
  s.inventario = s.inventario.filter((i) => i.raridade !== raridade);
  return s;
}

function custoMelhoriaNivel(raridade: Raridade, melhoriaAtual: number): number {
  return FRAGMENTOS_DESMONTAR[raridade] * FATOR_CUSTO_MELHORIA * (melhoriaAtual + 1);
}

/** Custo em fragmentos da próxima melhoria (null se já está no máximo). */
export function custoMelhoria(item: Item): number | null {
  if (item.melhoria >= MELHORIA_MAX) return null;
  return custoMelhoriaNivel(item.raridade, item.melhoria);
}

/** Até onde os fragmentos levam esta peça agora, e quanto isso custa. */
export function melhoriaPossivel(s: GameState, item: Item): { ate: number; custo: number } {
  let ate = item.melhoria;
  let custo = 0;
  while (ate < MELHORIA_MAX) {
    const proximo = custo + custoMelhoriaNivel(item.raridade, ate);
    if (proximo > s.fragmentos) break;
    custo = proximo;
    ate++;
  }
  return { ate, custo };
}

/** Fragmentos já gastos em melhorias nesta peça. */
const investido = (item: Item): number => {
  let gastos = 0;
  for (let m = 0; m < item.melhoria; m++) gastos += custoMelhoriaNivel(item.raridade, m);
  return gastos;
};

/** As melhorias de `de` passam para `para`: até onde os mesmos fragmentos levam, e quanto sobra. Nada se perde. */
export function herdarMelhorias(de: Item, para: Item): { melhoria: number; sobra: number } {
  let melhoria = 0;
  let sobra = investido(de) + investido(para);
  while (melhoria < MELHORIA_MAX && custoMelhoriaNivel(para.raridade, melhoria) <= sobra) sobra -= custoMelhoriaNivel(para.raridade, melhoria++);
  return { melhoria, sobra };
}

/** Melhora a peça uma vez ou, com `tudo`, até onde os fragmentos derem. */
export function melhorar(estado: GameState, itemId: string, tudo = false): GameState {
  const local = acharItem(estado, itemId);
  if (!local) return estado;
  const possivel = melhoriaPossivel(estado, local.item);
  if (possivel.ate === local.item.melhoria) return estado;
  const { ate, custo } = tudo ? possivel : { ate: local.item.melhoria + 1, custo: custoMelhoriaNivel(local.item.raridade, local.item.melhoria) };
  const s = clonarEstado(estado);
  const alvo = acharItem(s, itemId)!.item;
  s.estatisticas.melhoriasFeitas += ate - alvo.melhoria;
  alvo.melhoria = ate;
  s.fragmentos -= custo;
  return s;
}

export function marcarItensVistos(estado: GameState): GameState {
  if (!estado.inventario.some((i) => i.novo)) return estado;
  const s = clonarEstado(estado);
  for (const i of s.inventario) i.novo = false;
  return s;
}

/** Diferença de efeito se o item fosse equipado no herói (para comparar). */
export function diferencaAoEquipar(s: GameState, item: Item, heroiId: HeroiId): number {
  const atual = s.herois[heroiId].equip[item.slot];
  return efeitoItem(item) - (atual ? efeitoItem(atual) : 0);
}
