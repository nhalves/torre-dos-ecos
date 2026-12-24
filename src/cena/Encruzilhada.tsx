import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { arte } from '../arte';
import { Icone } from '../components/Icone';
import { useFormato } from '../components/useFormato';
import { PORTA_ESPERA_S } from '../game/config';
import { PORTA_POR_ID, TIPO_POR_ID } from '../game/data/portas';
import { naEncruzilhada, portaPreferida, trechoDoAndar } from '../game/portas';
import { ICONE_PREMIO, textoDoPremio } from '../game/premios';
import type { PortaId } from '../game/types';
import { useJogo } from '../store/jogo';

/** Tempo em que as portas recém-chegadas ainda não aceitam toque: quem estava batendo no monstro não entra sem querer. */
const PORTAS_CHEGANDO_MS = 700;

/** As duas portas no lugar do monstro. A luta espera; sem escolha, o grupo entra sozinho. */
export function Encruzilhada() {
  const aberta = useJogo((s) => naEncruzilhada(s.estado));
  const trecho = useJogo((s) => trechoDoAndar(s.estado.andarAtual));
  return aberta ? <DuasPortas key={trecho} /> : null;
}

function DuasPortas() {
  const estado = useJogo((s) => s.estado);
  const atravessar = useJogo((s) => s.atravessar);
  const caixa = useRef<HTMLElement>(null);
  const [chegando, setChegando] = useState(true);
  // logo abaixo do andar, onde quer que ele esteja nesta tela
  useLayoutEffect(() => {
    const linha = caixa.current!.closest('.cena')!.querySelector('.andar-linha')!;
    const ajustar = () => (caixa.current!.style.top = `${linha.getBoundingClientRect().bottom - caixa.current!.closest('.cena')!.getBoundingClientRect().top + 4}px`);
    ajustar();
    window.addEventListener('resize', ajustar);
    return () => window.removeEventListener('resize', ajustar);
  }, []);
  useEffect(() => {
    const t = window.setTimeout(() => setChegando(false), PORTAS_CHEGANDO_MS);
    return () => window.clearTimeout(t);
  }, []);
  const { oferta, espera, conhecidas } = estado.portas;
  const preferida = portaPreferida(estado);
  return (
    <section ref={caixa} className="encruzilhada" aria-label="Encruzilhada: escolha uma porta">
      <div className="encruzilhada-portas">
        {oferta.map((id) => (
          <Porta key={id} id={id} nova={!conhecidas.includes(id)} chegando={chegando} aoEntrar={() => atravessar(id)} />
        ))}
      </div>
      <p className="encruzilhada-espera">
        <span>
          Em {Math.max(1, Math.ceil(espera))} s o grupo entra em {PORTA_POR_ID[preferida].nome}
        </span>
        <i style={{ transform: `scaleX(${Math.min(1, espera / PORTA_ESPERA_S)})` }} />
      </p>
    </section>
  );
}

function Porta({ id, nova, chegando, aoEntrar }: { id: PortaId; nova: boolean; chegando: boolean; aoEntrar: () => void }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const p = PORTA_POR_ID[id];
  return (
    <button className={`encruzilhada-porta p-${p.tipo}`} disabled={chegando} onClick={aoEntrar}>
      <span className="porta-figura">
        <img src={arte(`porta-${id}`)} alt="" draggable={false} />
        {nova && <em>Nova</em>}
      </span>
      <span className="porta-texto">
        <small>
          <Icone nome={TIPO_POR_ID[p.tipo].icone} tam={16} /> {TIPO_POR_ID[p.tipo].nome}
        </small>
        <strong>{p.nome}</strong>
        <span className="porta-regra">{p.regra}</span>
        <span className="porta-curta">{p.curta}</span>
        <span className="porta-premio">
          <Icone nome={ICONE_PREMIO[p.premio.tipo]} tam={18} /> {textoDoPremio(estado, id, fmt)}
        </span>
      </span>
    </button>
  );
}
