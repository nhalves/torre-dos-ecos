import { useEffect, useState } from 'react';
import { Alternar } from '../components/Alternar';
import { Icone } from '../components/Icone';
import { BATIDAS } from '../audio/batidas';
import { provarToada } from '../audio/som';
import { TOADA_POR_ID, type ToadaDef } from '../game/data/toadas';
import { toadasAbertas } from '../game/toadas';
import type { ToadaId } from '../game/types';
import { useJogo } from '../store/jogo';
import './toadas.css';

/** A batida como ela é: cada marca é um golpe do tambor, no lugar e no peso em que soa. */
function Desenho({ id, soando }: { id: ToadaId; soando: boolean }) {
  const { compasso, tambor, anel } = BATIDAS[id];
  return (
    <span className={`toada-batida ${soando ? 'soando' : ''}`} style={{ '--n': compasso } as React.CSSProperties} aria-hidden="true">
      {Array.from({ length: compasso }, (_, i) => {
        const golpe = tambor[i];
        return <i key={i} className={i % (compasso === 12 ? 4 : anel / 2) === 0 ? 'tempo' : ''} style={{ '--i': i, '--f': golpe ? Math.min(1, golpe[0]) : 0 } as React.CSSProperties} />;
      })}
    </span>
  );
}

function Regras({ t }: { t: ToadaDef }) {
  return (
    <>
      <p className="toada-ganha">{t.ganha}.</p>
      <p className="toada-custa">{t.custa}.</p>
    </>
  );
}

function Carta({ t, ouvindo, aoOuvir, aoEscolher }: { t: ToadaDef; ouvindo: boolean; aoOuvir: () => void; aoEscolher: () => void }) {
  return (
    <article className={`toada-carta t-${t.id}`}>
      <div className="linha-entre">
        <h3>{t.nome}</h3>
      </div>
      <Desenho id={t.id} soando={ouvindo} />
      <p className="texto-2">{t.jeito}</p>
      <Regras t={t} />
      <div className="toada-acoes">
        <button className="botao botao-sec" aria-pressed={ouvindo} onClick={aoOuvir}>
          <Icone nome={ouvindo ? 'pausa' : 'som'} tam={20} /> {ouvindo ? 'Parar' : 'Ouvir'}
        </button>
        <button className="toada-subir" onClick={aoEscolher}>
          Subir com {t.nome}
        </button>
      </div>
    </article>
  );
}

export function Toadas() {
  const { mesa, atual, sozinho } = useJogo((s) => s.estado.toada);
  const desafio = useJogo((s) => s.estado.desafio !== '');
  const escolher = useJogo((s) => s.escolherToada);
  const mudarSozinha = useJogo((s) => s.toadaSozinha);
  const [ouvindo, setOuvindo] = useState<ToadaId | null>(null);
  useEffect(() => {
    provarToada(ouvindo);
    return () => provarToada(null);
  }, [ouvindo]);
  const minha = atual === '' ? null : TOADA_POR_ID[atual];
  const naMesa = mesa.map((id) => TOADA_POR_ID[id]);
  return (
    <>
      {desafio ? (
        <p>Os desafios têm as próprias regras: nesta subida não há toada.</p>
      ) : minha ? (
        <section className={`toada-carta t-${minha.id}`}>
          <div className="linha-entre">
            <h3>{minha.nome}</h3>
          </div>
          <Desenho id={minha.id} soando />
          <p className="texto-2">{minha.jeito}</p>
          <Regras t={minha} />
        </section>
      ) : (
        <>
          <p>Escolha o ritmo desta subida. Ele muda a música e uma regra da luta, até o próximo Sino.</p>
          {naMesa.map((t) => (
            <Carta key={t.id} t={t} ouvindo={ouvindo === t.id} aoOuvir={() => setOuvindo(ouvindo === t.id ? null : t.id)} aoEscolher={() => escolher(t.id)} />
          ))}
        </>
      )}
      <Alternar rotulo="O grupo escolhe sozinho" descricao="Pega uma das três" ligado={sozinho} aoMudar={() => mudarSozinha(!sozinho)} />
    </>
  );
}

/** Entrada das toadas na tela do Sino. */
export function EntradaToadas() {
  const aberta = useJogo((s) => toadasAbertas(s.estado));
  const { atual, mesa } = useJogo((s) => s.estado.toada);
  const abrir = useJogo((s) => s.abrirPainel);
  if (!aberta) return null;
  return (
    <button className={`entrada-desafios ${atual !== '' ? `valendo t-${atual}` : ''}`} onClick={() => abrir('toadas')}>
      <Icone nome="tambor" tam={28} classe="eco" />
      <span className="cresce">
        <strong>{atual !== '' ? `${TOADA_POR_ID[atual].nome} nesta subida` : 'Toadas'}</strong>
        <small>{atual === '' && mesa.length > 0 ? 'Três ritmos esperam a sua escolha' : 'O ritmo muda a cada subida'}</small>
      </span>
      <Icone nome="direita" tam={20} />
    </button>
  );
}
