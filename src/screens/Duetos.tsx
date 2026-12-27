import { useState } from 'react';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { AFINACAO_VEZES, ANDARES_DUETO, DEIXA_S, NIVEL_HABILIDADE } from '../game/config';
import { DUETO_POR_ID, DUETOS, type DuetoDef } from '../game/data/duetos';
import { HEROI_POR_ID } from '../game/data/herois';
import { afinacao, efeitoDueto, forcaDoDueto, podeEscolherDueto, proximaAfinacao, vagasDeDueto } from '../game/duetos';
import type { GameState } from '../game/types';
import { listar } from '../idioma';
import { useJogo } from '../store/jogo';
import { Rosto } from '../components/Retrato';

function Par({ d, tam }: { d: DuetoDef; tam?: 'grande' }) {
  return (
    <span className={`par ${tam ?? ''}`}>
      {d.par.map((h) => (
        <Rosto key={h} className={`h-${h}`} heroi={h} />
      ))}
    </span>
  );
}

/** O que falta ao par: gente pesa mais que nível, para os que já dá para tocar virem primeiro. */
const faltando = (s: GameState, d: DuetoDef) => d.par.reduce((n, h) => n + (s.herois[h].nivel === 0 ? 10 : s.herois[h].nivel < NIVEL_HABILIDADE ? 1 : 0), 0);

const nomes = (d: DuetoDef) => listar(d.par.map((h) => HEROI_POR_ID[h].nome));

/** Faixa na aba Heróis: os duetos escolhidos e a entrada para trocar. */
export function FaixaDuetos() {
  const estado = useJogo((s) => s.estado);
  const [aberto, setAberto] = useState(false);
  const vagas = vagasDeDueto(estado);
  if (vagas === 0) return null;
  const falta = podeEscolherDueto(estado);
  return (
    <>
      <button className={`faixa-duetos ${falta ? 'falta' : ''} ${estado.duetos.length > 2 ? 'tres' : ''}`} aria-label={estado.duetos.length > 0 ? `Trocar duetos. Escolhidos: ${listar(estado.duetos.map((id) => DUETO_POR_ID[id].nome))}` : undefined} onClick={() => setAberto(true)}>
        {estado.duetos.map((id) => (
          <span key={id} className="faixa-dueto">
            <Par d={DUETO_POR_ID[id]} />
            <strong>{DUETO_POR_ID[id].nome}</strong>
          </span>
        ))}
        {estado.duetos.length < Math.max(2, vagas) && (
          <span className="cresce">
            {estado.duetos.length === 0 && <strong>Duetos</strong>}
            <small>{falta ? (estado.duetos.length === 0 ? 'Escolha dois heróis para tocar juntos' : 'Há lugar para mais um') : estado.duetos.length === 0 ? 'Chame mais heróis para formar um par' : 'Toque para trocar'}</small>
          </span>
        )}
        <Icone nome="direita" />
      </button>
      {aberto && (
        <Painel titulo="Duetos" aoFechar={() => setAberto(false)}>
          <p>
            Use a habilidade de um herói e, em até {DEIXA_S} segundos, a do par dele. As duas viram um golpe a mais. No Auto, eles se combinam sozinhos.
          </p>
          <p className="texto-2">
            {vagas === 1 ? `Um dueto por vez. O segundo lugar abre no andar ${ANDARES_DUETO[1]}.` : `${vagas === 2 ? 'Dois' : 'Três'} duetos por vez, e cada herói toca em um só.`}
          </p>
          {[...DUETOS].sort((a, b) => faltando(estado, a) - faltando(estado, b)).map((d) => (
            <CartaoDueto key={d.id} d={d} />
          ))}
        </Painel>
      )}
    </>
  );
}

function CartaoDueto({ d }: { d: DuetoDef }) {
  const estado = useJogo((s) => s.estado);
  const alternar = useJogo((s) => s.alternarDueto);
  const escolhido = estado.duetos.includes(d.id);
  const ausentes = d.par.filter((h) => estado.herois[h].nivel === 0 && !escolhido);
  const nivel = afinacao(estado, d.id);
  const proxima = proximaAfinacao(estado, d.id);
  const tocado = estado.duetosTocados[d.id];
  const verdes = d.par.filter((h) => estado.herois[h].nivel > 0 && estado.herois[h].nivel < NIVEL_HABILIDADE);
  return (
    <section className={`dueto ${escolhido ? 'escolhido' : ''} ${ausentes.length > 0 ? 'ausente' : ''}`}>
      <div className="dueto-topo">
        <Par d={d} tam="grande" />
        <div className="cresce">
          <h3>{d.nome}</h3>
          <span className="texto-2">{nomes(d)}</span>
        </div>
        <button className={`botao ${escolhido ? 'botao-sec' : 'botao-eco'}`} disabled={ausentes.length > 0} aria-pressed={escolhido} aria-label={`${escolhido ? 'Tirar' : 'Escolher'} ${d.nome}`} onClick={() => alternar(d.id)}>
          {escolhido ? 'Tirar' : 'Escolher'}
        </button>
      </div>
      <p className="dueto-efeito">{efeitoDueto(d.id, forcaDoDueto(estado, d.id))}</p>
      <p className="texto-2">{d.historia}</p>
      {ausentes.length > 0 ? (
        <p className="texto-2">Falta chamar {listar(ausentes.map((h) => HEROI_POR_ID[h].nome))}.</p>
      ) : verdes.length > 0 ? (
        <p className="texto-2">{listar(verdes.map((h) => HEROI_POR_ID[h].nome))}: habilidade no nível {NIVEL_HABILIDADE}.</p>
      ) : (
        <div className="dueto-afinacao">
          <span className="afinacao-notas" aria-label={`Afinação ${nivel} de ${AFINACAO_VEZES.length}`} role="img">
            {AFINACAO_VEZES.map((v, i) => (
              <i key={v} className={i < nivel ? 'acesa' : ''} />
            ))}
          </span>
          <span className="texto-2">{proxima === null ? `Afinação completa, tocado ${tocado}×` : `Tocado ${tocado}×. Fica mais forte com ${proxima}`}</span>
        </div>
      )}
    </section>
  );
}
