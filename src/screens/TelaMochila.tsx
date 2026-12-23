import { Icone } from '../components/Icone';
import { arte } from '../arte';
import { useState } from 'react';
import { Painel } from '../components/Painel';
import { useFormato } from '../components/useFormato';
import { INVENTARIO_MAX } from '../game/config';
import { HEROI_POR_ID, HEROIS } from '../game/data/herois';
import { ICONE_SLOT, NOMES_RARIDADE, NOMES_SLOT } from '../game/data/itens';
import { formatarPercentual } from '../game/format';
import { acharItem, custoMelhoria, diferencaAoEquipar, efeitoItem, fragmentosDoItem } from '../game/itens';
import type { Item, Raridade, Slot } from '../game/types';
import { useJogo } from '../store/jogo';

const SLOTS: Slot[] = ['arma', 'armadura', 'amuleto'];
const ORDEM: Record<Raridade, number> = { lendario: 0, epico: 1, raro: 2, incomum: 3, comum: 4 };

export function descricaoEfeito(item: Item): string {
  const p = formatarPercentual(efeitoItem(item));
  return item.slot === 'amuleto' ? `+${p} ouro por monstro (grupo)` : `+${p} dano do herói`;
}

function CartaoItem({ item, aoTocar }: { item: Item; aoTocar: () => void }) {
  return (
    <button className={`item r-${item.raridade}`} onClick={aoTocar}>
      {item.novo && <span className="item-novo">novo</span>}
      <Icone nome={ICONE_SLOT[item.slot]} tam={28} />
      <span className="item-nivel">
        Nv {item.andar}
        {item.melhoria > 0 && ` +${item.melhoria}`}
      </span>
    </button>
  );
}

export function TelaMochila() {
  const estado = useJogo((s) => s.estado);
  const desmontarRaridade = useJogo((s) => s.desmontarRaridade);
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [confirmarComuns, setConfirmarComuns] = useState(false);

  const recrutados = HEROIS.filter((h) => estado.herois[h.id].nivel > 0 || SLOTS.some((s) => estado.herois[h.id].equip[s]));
  const itens = [...estado.inventario].sort((a, b) => ORDEM[a.raridade] - ORDEM[b.raridade] || efeitoItem(b) - efeitoItem(a));
  const comuns = estado.inventario.filter((i) => i.raridade === 'comum').length;

  return (
    <section className="tela">
      <div className="linha-entre">
        <h2 className="titulo-tela">Mochila</h2>
        <span className="nome com-icone"><Icone nome="fragmento" tam={16} /> {estado.fragmentos} fragmentos</span>
      </div>

      <h3 className="subtitulo">Equipados</h3>
      {recrutados.map((h) => (
        <div key={h.id} className="cartao linha equipados">
          <img className="rosto pequeno" src={arte(`rosto-${h.id}`)} alt={h.nome} />
          <div className="slots">
            {SLOTS.map((slot) => {
              const it = estado.herois[h.id].equip[slot];
              return it ? (
                <CartaoItem key={slot} item={it} aoTocar={() => setSelecionado(it.id)} />
              ) : (
                <div key={slot} className="item vazio-slot" title={NOMES_SLOT[slot]}>
                  <Icone nome={ICONE_SLOT[slot]} tam={26} />
                  <span className="item-nivel">{NOMES_SLOT[slot]}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="linha-entre">
        <h3 className="subtitulo">
          Itens ({estado.inventario.length}/{INVENTARIO_MAX})
        </h3>
        <button className="botao botao-sec" disabled={comuns === 0} onClick={() => setConfirmarComuns(true)}>
          Desmontar Comuns ({comuns})
        </button>
      </div>
      {itens.length === 0 ? (
        <p className="vazio">Nenhum item ainda. Monstros têm 3% de chance de deixar equipamento e chefes sempre deixam.</p>
      ) : (
        <div className="grade-itens">
          {itens.map((i) => (
            <CartaoItem key={i.id} item={i} aoTocar={() => setSelecionado(i.id)} />
          ))}
        </div>
      )}

      {selecionado && <PainelItem itemId={selecionado} aoFechar={() => setSelecionado(null)} />}
      {confirmarComuns && (
        <Painel titulo="Desmontar todos os Comuns?" aoFechar={() => setConfirmarComuns(false)}>
          <p>
            {comuns} {comuns === 1 ? 'item Comum vira' : 'itens Comuns viram'} fragmentos. Itens equipados não são afetados.
          </p>
          <button
            className="botao botao-perigo botao-largo"
            onClick={() => {
              desmontarRaridade('comum');
              setConfirmarComuns(false);
            }}
          >
            Desmontar
          </button>
        </Painel>
      )}
    </section>
  );
}

function PainelItem({ itemId, aoFechar }: { itemId: string; aoFechar: () => void }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const equipar = useJogo((s) => s.equipar);
  const desequipar = useJogo((s) => s.desequipar);
  const desmontar = useJogo((s) => s.desmontar);
  const melhorar = useJogo((s) => s.melhorar);
  const local = acharItem(estado, itemId);
  if (!local) return null;
  const { item, heroi } = local;
  const custo = custoMelhoria(item);
  const herois = HEROIS.filter((h) => estado.herois[h.id].nivel > 0);

  return (
    <Painel titulo={<span className={`t-${item.raridade}`}>{item.nome}</span>} aoFechar={aoFechar}>
      <div className="linha">
        <div className={`item grande r-${item.raridade}`}>
          <Icone nome={ICONE_SLOT[item.slot]} tam={28} />
        </div>
        <div className="cresce">
          <div className={`nome t-${item.raridade}`}>
            {NOMES_RARIDADE[item.raridade]} · {NOMES_SLOT[item.slot]}
          </div>
          <div className="texto-2">
            Nível {item.andar} · Melhoria +{item.melhoria}
          </div>
          <div className="efeito">{descricaoEfeito(item)}</div>
          {heroi && <div className="texto-2">Equipado em {HEROI_POR_ID[heroi].nome}</div>}
        </div>
      </div>

      {!heroi && (
        <>
          <h3 className="subtitulo">Equipar em</h3>
          {herois.map((h) => {
            const dif = diferencaAoEquipar(estado, item, h.id);
            const atual = estado.herois[h.id].equip[item.slot];
            return (
              <button
                key={h.id}
                className="botao botao-sec botao-largo botao-equipar"
                onClick={() => {
                  equipar(item.id, h.id);
                  aoFechar();
                }}
              >
                <span>
                  {h.nome}
                  <span className="texto-2"> {atual ? `(troca ${atual.nome})` : '(vazio)'}</span>
                </span>
                <span className={dif >= 0 ? 'positivo' : 'negativo'}>
                  {dif >= 0 ? '+' : ''}
                  {formatarPercentual(dif)}
                </span>
              </button>
            );
          })}
        </>
      )}

      <div className="linha acoes-item">
        <button className="botao cresce" disabled={custo === null || estado.fragmentos < custo} onClick={() => melhorar(item.id)}>
          <span>{custo === null ? 'Melhoria máxima' : `Melhorar para +${item.melhoria + 1}`}</span>
          {custo !== null && <span className="preco"><Icone nome="fragmento" tam={16} /> {fmt(custo)}</span>}
        </button>
        {heroi ? (
          <button className="botao botao-sec cresce" onClick={() => desequipar(heroi, item.slot)}>
            Desequipar
          </button>
        ) : (
          <button
            className="botao botao-perigo cresce"
            onClick={() => {
              desmontar(item.id);
              aoFechar();
            }}
          >
            <span>Desmontar</span>
            <span className="preco"><Icone nome="fragmento" tam={16} /> +{fragmentosDoItem(item)}</span>
          </button>
        )}
      </div>
    </Painel>
  );
}
