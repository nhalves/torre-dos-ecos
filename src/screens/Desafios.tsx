import { useState } from 'react';
import { arte } from '../arte';
import { Vozes } from '../components/Historia';
import { Icone } from '../components/Icone';
import { useFormato } from '../components/useFormato';
import { ANDAR_PRESTIGIO } from '../game/config';
import { DESAFIO_POR_ID, DESAFIOS } from '../game/data/desafios';
import { VOZES } from '../game/data/regente';
import { finalVisto, metasDoDesafio, proximaMeta } from '../game/desafios';
import { ecosAoPrestigiar, prestigioLiberado } from '../game/prestigio';
import { useJogo } from '../store/jogo';

const TOTAL_METAS = DESAFIOS.reduce((t, d) => t + d.metas.length, 0);

/** Na tela do Sino: quantas vozes faltam para o final e, depois dele, a porta dos desafios. */
export function EntradaDesafios() {
  const estado = useJogo((s) => s.estado);
  const abrir = useJogo((s) => s.abrirPainel);
  if (!estado.cenas.includes('verdade')) return null;
  if (!finalVisto(estado)) {
    const faltam = VOZES.length - estado.vozes;
    return (
      <div className="entrada-desafios">
        <Vozes ate={estado.vozes} />
        <span className="cresce">
          <strong>{estado.vozes} de {VOZES.length} vozes</strong>
          <small>{faltam === 1 ? 'Falta uma. Vença a Regente de novo.' : 'A Regente devolve uma sempre que perde.'}</small>
        </span>
      </div>
    );
  }
  const d = estado.desafio === '' ? null : DESAFIO_POR_ID[estado.desafio];
  const meta = d && proximaMeta(estado, d.id);
  const feitas = DESAFIOS.reduce((t, x) => t + estado.desafiosFeitos[x.id], 0);
  return (
    <button className={`entrada-desafios praca ${d ? 'valendo' : ''}`} style={{ backgroundImage: `linear-gradient(90deg, rgba(10, 26, 29, 0.93) 40%, rgba(10, 26, 29, 0.25)), url(${arte('praca')})` }} onClick={() => abrir('desafios')}>
      <Icone nome={d?.icone ?? 'som'} tam={28} classe="eco" />
      <span className="cresce">
        <strong>{d ? d.nome : 'Desafios da praça'}</strong>
        <small>{d ? (meta === null ? 'Todas as metas cumpridas' : `Valendo agora. Meta: andar ${meta}`) : `${feitas} de ${TOTAL_METAS} metas cumpridas`}</small>
      </span>
      <Icone nome="direita" />
    </button>
  );
}

export function Desafios() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const prestigiar = useJogo((s) => s.prestigiar);
  const desistir = useJogo((s) => s.desistirDoDesafio);
  const [certeza, setCerteza] = useState('');
  const liberado = prestigioLiberado(estado);
  const atual = estado.desafio;
  return (
    <>
      <p>Subidas com uma regra a mais. Cada meta cumprida dá um prêmio que fica para sempre, e o eco da subida anterior não entra.</p>
      <p className="texto-2">
        {liberado ? `Começar um desafio toca o Sino: a subida de agora termina e rende +${fmt(ecosAoPrestigiar(estado))} Ecos.` : `Chegue ao andar ${ANDAR_PRESTIGIO} para tocar o Sino e trocar de desafio.`}
      </p>
      {DESAFIOS.map((d) => {
        const feitas = estado.desafiosFeitos[d.id];
        const meta = proximaMeta(estado, d.id);
        const valendo = atual === d.id;
        const confirma = certeza === d.id;
        return (
          <section key={d.id} className={`dueto desafio-carta ${valendo ? 'escolhido' : ''}`}>
            <div className="dueto-topo">
              <span className="desafio-icone">
                <Icone nome={d.icone} tam={26} />
              </span>
              <div className="cresce">
                <h3>{d.nome}</h3>
                <span>{d.regra}</span>
              </div>
            </div>
            <p className="texto-2">{d.pedido}</p>
            <Metas metas={metasDoDesafio(estado, d.id)} feitas={feitas} />
            {feitas > 0 && <p className="eco">Você já tem: {d.premio(feitas)}</p>}
            {meta !== null && (
              <div className="desafio-acao">
                <span className="cresce">
                  {valendo ? 'Falta chegar' : 'Chegue'} ao andar <strong>{meta}</strong>: {feitas > 0 ? 'sobe para ' : ''}
                  <strong>{d.premio(feitas + 1)}</strong>
                </span>
                <button
                  className={`botao ${valendo ? 'botao-sec' : 'botao-eco'}`}
                  disabled={!valendo && !liberado}
                  aria-label={`${valendo ? 'Desistir de' : confirma ? 'Tocar o Sino e começar' : 'Começar'} ${d.nome}`}
                  onBlur={() => setCerteza('')}
                  onClick={() => {
                    if (!confirma) return setCerteza(d.id);
                    setCerteza('');
                    if (valendo) desistir();
                    else prestigiar(d.id);
                  }}
                >
                  {valendo ? (confirma ? 'Desistir mesmo' : 'Desistir') : confirma ? 'Tocar o Sino' : 'Começar'}
                </button>
              </div>
            )}
            {valendo && confirma && <p className="texto-2">A regra sai e a subida continua. As metas que faltam ficam para outra vez.</p>}
          </section>
        );
      })}
    </>
  );
}

function Metas({ metas, feitas }: { metas: number[]; feitas: number }) {
  return (
    <ol className="desafio-metas" aria-label={`${feitas} de ${metas.length} metas cumpridas`}>
      {metas.map((m, i) => (
        <li key={i} className={i < feitas ? 'feita' : i === feitas ? 'proxima' : ''}>
          {i < feitas && <Icone nome="ok" tam={16} />} {m}
        </li>
      ))}
    </ol>
  );
}
