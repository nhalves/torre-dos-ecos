import { useState } from 'react';
import { Icone } from '../components/Icone';
import { Rosto } from '../components/Retrato';
import { Segmentos } from '../components/Segmentos';
import { useFormato } from '../components/useFormato';
import { TIMBRE_COPIAS } from '../game/config';
import { HEROIS } from '../game/data/herois';
import { TIMBRE_POR_ID, timbresDo } from '../game/data/timbres';
import { grauDoTimbre, precoDeGravar, proximoGrau, timbreDaPeca, timbreDoHeroi, timbreGuardado } from '../game/timbres';
import type { GameState, Item, Slot, TimbreId } from '../game/types';
import { useJogo } from '../store/jogo';
import './timbres.css';

const TIPOS: { valor: Slot; rotulo: string }[] = [
  { valor: 'arma', rotulo: 'Arma' },
  { valor: 'armadura', rotulo: 'Armadura' },
  { valor: 'amuleto', rotulo: 'Amuleto' },
];

const efeitoAgora = (s: GameState, id: TimbreId): string => TIMBRE_POR_ID[id].efeito(TIMBRE_POR_ID[id].forca[grauDoTimbre(s, id) - 1]);

/** Cinco riscos, um por grau. */
const Graus = ({ grau }: { grau: number }) => (
  <span className="timbre-graus" role="img" aria-label={`Grau ${grau} de ${TIMBRE_COPIAS.length}`}>
    {TIMBRE_COPIAS.map((n, i) => (
      <i key={n} className={i < grau ? 'cheio' : ''} />
    ))}
  </span>
);

/** Na ficha da peça: o que ela traz e, se for o caso, o que está gravado por cima. */
export function TimbreDaPeca({ item, soa }: { item: Item; soa?: TimbreId | null }) {
  const estado = useJogo((s) => s.estado);
  const dela = timbreDaPeca(item);
  if (!dela) return null;
  const id = soa ?? dela;
  return (
    <section className="timbre-da-peca">
      <h3>
        <Icone nome="nota" tam={20} /> {TIMBRE_POR_ID[id].nome} <Graus grau={grauDoTimbre(estado, id)} />
      </h3>
      <p>{efeitoAgora(estado, id)}</p>
      <p className="texto-2">{id === dela ? 'Ao desmontar ou fundir, o timbre fica guardado na Bancada.' : `Gravado por cima. A peça traz ${TIMBRE_POR_ID[dela].nome}.`}</p>
    </section>
  );
}

export function Timbres() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const gravar = useJogo((s) => s.gravarTimbre);
  const [slot, setSlot] = useState<Slot>('arma');
  const [escolhido, setEscolhido] = useState<TimbreId | null>(null);
  const lista = timbresDo(slot);
  const atual = escolhido && TIMBRE_POR_ID[escolhido].slot === slot ? escolhido : null;
  const preco = precoDeGravar(estado);
  return (
    <>
      <p className="texto-2">Peças Épicas e Lendárias têm um timbre. Ao desmontar ou fundir uma, ele fica guardado aqui: junte cópias para subir o grau e grave o que quiser em cada herói.</p>
      <Segmentos rotulo="Tipo de peça" opcoes={TIPOS} valor={slot} aoMudar={setSlot} />
      <div className="timbre-lista">
        {lista.map((x) => {
          const tem = timbreGuardado(estado, x.id);
          const prox = proximoGrau(estado, x.id);
          const copias = estado.timbres[x.id];
          return (
            <button key={x.id} className={`timbre-carta ${atual === x.id ? 'escolhida' : ''}`} aria-pressed={atual === x.id} disabled={!tem} onClick={() => setEscolhido(atual === x.id ? null : x.id)}>
              <span className="timbre-topo">
                <strong>{x.nome}</strong>
                {tem && <Graus grau={grauDoTimbre(estado, x.id)} />}
              </span>
              <span>{efeitoAgora(estado, x.id)}</span>
              <small>{!tem ? 'Desmonte ou funda uma peça com este timbre' : prox === null ? 'Grau máximo' : `${fmt(copias)} de ${prox} cópias para o próximo grau`}</small>
            </button>
          );
        })}
      </div>
      <h3 className="subtitulo">{atual ? `Gravar ${TIMBRE_POR_ID[atual].nome} em quem?` : 'Escolha um timbre para gravar. O que soa agora:'}</h3>
      {HEROIS.filter((h) => estado.herois[h.id].nivel > 0).map((h) => {
        const soa = timbreDoHeroi(estado, h.id, slot);
        const gravado = estado.herois[h.id].gravados[slot];
        return (
          <div key={h.id} className="timbre-heroi">
            <Rosto className="rosto pequeno" heroi={h.id} />
            <span className="cresce">
              <strong>{h.nome}</strong>
              <small>{soa ? (soa === gravado ? `${TIMBRE_POR_ID[soa].nome}, gravado` : `${TIMBRE_POR_ID[soa].nome}, da peça`) : 'Precisa de uma peça Épica ou Lendária'}</small>
            </span>
            {atual && soa && (gravado === atual ? (
              <Icone nome="ok" tam={24} classe="eco" />
            ) : (
              <button className="botao botao-eco" disabled={estado.fragmentos < preco} aria-label={`Gravar ${TIMBRE_POR_ID[atual].nome} em ${h.nome}`} onClick={() => gravar(h.id, atual)}>
                <span>Gravar</span>
                <span className="preco">
                  <Icone nome="fragmento" tam={16} /> {fmt(preco)}
                </span>
              </button>
            ))}
          </div>
        );
      })}
      <p className="texto-2">O timbre gravado fica com o herói, mesmo quando ele troca de peça.</p>
    </>
  );
}
