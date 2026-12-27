import { useState } from 'react';
import { createPortal } from 'react-dom';
import { FiguraItem } from '../components/FiguraItem';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { useFormato } from '../components/useFormato';
import { MELHORIA_MAX } from '../game/config';
import { HEROI_POR_ID, HEROIS } from '../game/data/herois';
import { NOMES_RARIDADE, NOMES_SLOT, nomeDaPeca } from '../game/data/itens';
import { equiparMelhores, ganhoComHeranca, ganhoDoGrupo } from '../game/equipar';
import { formatarPercentual } from '../game/format';
import { acharItem, custoMelhoria, efeitoItem, fragmentosDoItem, melhoriaPossivel } from '../game/itens';
import type { GameState, Item, Slot } from '../game/types';
import { useJogo } from '../store/jogo';
import { Rosto } from '../components/Retrato';

export const SLOTS: Slot[] = ['arma', 'armadura', 'amuleto'];

export function efeitoCurto(item: Item): string {
  return `+${formatarPercentual(efeitoItem(item))} ${item.slot === 'amuleto' ? 'ouro' : 'dano'}`;
}

/** Diferença ao trocar, com seta e cor. */
export function Diferenca({ valor }: { valor: number }) {
  if (Math.abs(valor) < 0.0005) return <span className="diferenca texto-2">igual</span>;
  return (
    <span className={`diferenca ${valor > 0 ? 'positivo' : 'negativo'}`}>
      {valor > 0 ? '▲' : '▼'} {formatarPercentual(Math.abs(valor))}
    </span>
  );
}

/** O maior ganho entre os heróis recrutados, com as melhorias passando para a peça nova. */
export const ganhoNoGrupo = (estado: GameState, item: Item): number => Math.max(0, ...HEROIS.filter((h) => estado.herois[h.id].nivel > 0).map((h) => ganhoComHeranca(estado, item, h.id)));

/** Depois de ganhar ou comprar uma peça: quem mais aproveita, num toque só. */
export function QuemEquipa({ item }: { item: Item }) {
  const estado = useJogo((s) => s.estado);
  const equipar = useJogo((s) => s.equipar);
  const vestir = useJogo((s) => s.equiparMelhores);
  const local = acharItem(estado, item.id);
  const melhor = HEROIS.filter((h) => estado.herois[h.id].nivel > 0)
    .map((h) => ({ h, dif: ganhoDoGrupo(estado, item, h.id) }))
    .sort((a, b) => b.dif - a.dif)[0];
  if (!local) return null;
  if (local.heroi) {
    return (
      <p className="com-icone eco">
        <Icone nome="ok" tam={20} /> {HEROI_POR_ID[local.heroi].nome} já está usando
      </p>
    );
  }
  // a peça só passa à frente com as melhorias da antiga: quem faz essa passagem é o Equipar melhores
  if ((!melhor || melhor.dif <= 0.0005) && ganhoNoGrupo(estado, item) > 0.0005 && equiparMelhores(estado) !== estado)
    return (
      <button className="linha-item" onClick={vestir}>
        <Icone nome="espadas" tam={26} classe="eco" />
        <span className="cresce">
          <strong>Equipar melhores</strong>
          <br />
          <span className="texto-2">As melhorias da peça antiga passam para esta</span>
        </span>
        <Diferenca valor={ganhoNoGrupo(estado, item)} />
      </button>
    );
  if (!melhor || melhor.dif <= 0.0005) return <p className="texto-2">Foi para a mochila. O grupo já usa peças melhores: esta pode virar fragmentos.</p>;
  return (
    <button className="linha-item" onClick={() => equipar(item.id, melhor.h.id)}>
      <Rosto className="rosto pequeno" heroi={melhor.h.id} />
      <strong className="cresce">Equipar em {melhor.h.nome}</strong>
      <Diferenca valor={melhor.dif} />
    </button>
  );
}

export function PainelItem({ itemId, aoFechar }: { itemId: string; aoFechar: () => void }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const equipar = useJogo((s) => s.equipar);
  const desequipar = useJogo((s) => s.desequipar);
  const desmontar = useJogo((s) => s.desmontar);
  const melhorar = useJogo((s) => s.melhorar);
  const [certeza, setCerteza] = useState(false);
  const local = acharItem(estado, itemId);
  if (!local) return null;
  const { item, heroi } = local;
  const custo = custoMelhoria(item);
  const possivel = melhoriaPossivel(estado, item);
  const depois = efeitoItem({ ...item, melhoria: item.melhoria + 1 });
  const herois = HEROIS.filter((h) => estado.herois[h.id].nivel > 0)
    .map((h) => ({ h, dif: ganhoDoGrupo(estado, item, h.id) }))
    .sort((a, b) => b.dif - a.dif);

  // fora do painel de origem, para abrir por cima dele
  return createPortal(
    <Painel
      titulo={nomeDaPeca(item.nome)}
      aoFechar={aoFechar}
      rodape={
        <>
          {heroi ? (
            <button className="botao botao-sec" onClick={() => desequipar(heroi, item.slot)}>
              Tirar de {HEROI_POR_ID[heroi].nome}
            </button>
          ) : (
            <button
              className="botao botao-sec"
              onBlur={() => setCerteza(false)}
              onClick={() => {
                // Épica, Lendária e melhorada custam a voltar: a primeira vez só pergunta
                if (!certeza && (item.raridade === 'epico' || item.raridade === 'lendario' || item.melhoria > 0)) return setCerteza(true);
                desmontar(item.id);
                aoFechar();
              }}
            >
              <span>{certeza ? 'Desmontar mesmo' : 'Desmontar'}</span>
              <span className="preco">
                <Icone nome="fragmento" tam={16} /> +{fmt(fragmentosDoItem(estado, item))}
              </span>
            </button>
          )}
          <button className="botao cresce" disabled={custo === null || estado.fragmentos < custo} onClick={() => melhorar(item.id)}>
            <span>{custo === null ? 'Melhoria máxima' : `Melhorar para +${item.melhoria + 1}`}</span>
            {custo !== null && (
              <span className="preco">
                <Icone nome="fragmento" tam={16} /> {fmt(custo)} de {fmt(estado.fragmentos)}
              </span>
            )}
          </button>
        </>
      }
    >
      <div className={`item-destaque r-${item.raridade}`}>
        <FiguraItem item={item} tam={84} />
        <div>
          <div className="item-raridade">
            {NOMES_RARIDADE[item.raridade]}, {NOMES_SLOT[item.slot].toLowerCase()} de nível {item.andar}
          </div>
          <div className="item-efeito">{efeitoCurto(item)}</div>
          <div className="texto-2">
            {item.slot === 'amuleto' ? 'por monstro vencido, para o grupo' : 'para quem usar'}
            {custo !== null && `. Com +${item.melhoria + 1}: ${formatarPercentual(depois)}`}
          </div>
          <div className="barra-mini grossa" role="img" aria-label={`Melhoria ${item.melhoria} de ${MELHORIA_MAX}`}>
            <div style={{ width: `${(item.melhoria / MELHORIA_MAX) * 100}%` }} />
          </div>
        </div>
      </div>


      {possivel.ate > item.melhoria + 1 && (
        <button className="botao botao-sec melhorar-tudo" onClick={() => melhorar(item.id, true)}>
          <span>
            Melhorar até +{possivel.ate}, chegando a {formatarPercentual(efeitoItem({ ...item, melhoria: possivel.ate }))}
          </span>
          <span className="preco">
            <Icone nome="fragmento" tam={16} /> {fmt(possivel.custo)}
          </span>
        </button>
      )}

      {!heroi && (
        <>
          <h3 className="subtitulo">Quem vai usar?</h3>
          <p className="texto-2">{item.slot === 'amuleto' ? 'O ouro que o grupo ganha a mais com cada um.' : 'O dano que o grupo inteiro ganha com cada um.'}</p>
          {herois.map(({ h, dif }) => {
            const atual = estado.herois[h.id].equip[item.slot];
            return (
              <button
                key={h.id}
                className="linha-item"
                onClick={() => {
                  equipar(item.id, h.id);
                  aoFechar();
                }}
              >
                <Rosto className="rosto pequeno" heroi={h.id} />
                <span className="cresce">
                  <strong>{h.nome}</strong>
                  <br />
                  <span className="texto-2">{atual ? `Troca ${nomeDaPeca(atual.nome)} (${efeitoCurto(atual)})` : 'Espaço vazio'}</span>
                </span>
                <Diferenca valor={dif} />
              </button>
            );
          })}
        </>
      )}
    </Painel>,
    document.body,
  );
}
