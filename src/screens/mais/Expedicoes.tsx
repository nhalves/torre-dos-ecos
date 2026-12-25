import { useState } from 'react';
import { arte } from '../../arte';
import { Icone } from '../../components/Icone';
import { classeDe } from '../../game/classes';
import { useFormato } from '../../components/useFormato';
import { BONUS_LEMBRANCAS } from '../../game/config';
import { HEROIS, HEROI_POR_ID } from '../../game/data/herois';
import { DESTINOS, LEMBRANCAS, NOTICIAS, type DestinoDef } from '../../game/data/viagens';
import { finalVisto } from '../../game/desafios';
import { emExpedicao, expedicaoEm, fragmentosDaViagem, podeViajar, proximaDaViagem, proximaLembranca, trazChave } from '../../game/expedicoes';
import { formatarTempo } from '../../game/format';
import { chanceDaReliquia } from '../../game/reliquias';
import { velocidadeViagem } from '../../game/vila';
import type { HeroiId } from '../../game/types';
import { useJogo } from '../../store/jogo';
import { Figura, Rosto } from '../../components/Retrato';

export function Expedicoes() {
  const estado = useJogo((s) => s.estado);
  const ler = useJogo((s) => s.ler);
  const final = finalVisto(estado);
  return (
    <>
      <p className="texto-2">{estado.arvoreEcos.caravana > 0 ? 'Com a Caravana, quem viaja continua lutando. O' : 'Quem viaja não luta até voltar. O'} tempo passa também com o jogo fechado.</p>
      {DESTINOS.map((d) => (
        <Destino key={d.id} d={d} />
      ))}
      <h3 className="subtitulo">Lembranças</h3>
      <p className="texto-2">Cada herói tem duas para achar. Com as duas, ele causa {BONUS_LEMBRANCAS * 100}% mais dano, para sempre.{final && ' Quem já achou as duas ainda traz uma notícia de casa.'}</p>
      <div className="lembrancas">
        {HEROIS.map((h) => {
          const dele = [...LEMBRANCAS, ...(final && !proximaLembranca(estado, h.id) ? NOTICIAS : [])].filter((l) => l.heroi === h.id);
          return (
            <div key={h.id} className={`lembranca-heroi h-${h.id}`}>
              <Rosto heroi={h.id} />
              <div>
                <strong>
                  {h.nome}
                  {!proximaLembranca(estado, h.id) && <span className="eco"> +{BONUS_LEMBRANCAS * 100}% de dano</span>}
                </strong>
                {dele.map((l, i) =>
                  estado.lembrancas.includes(l.id) ? (
                    <button key={l.id} onClick={() => ler({ tipo: 'lembranca', id: l.id })}>
                      {l.titulo} <Icone nome="direita" tam={17} />
                    </button>
                  ) : (
                    <span key={l.id} className="texto-2">
                      {NOTICIAS.includes(l) ? 'Falta uma notícia de casa' : i === 0 && !classeDe(estado, h.id) ? 'A primeira libera a promoção' : 'Ainda não achou'}
                    </span>
                  ),
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Destino({ d }: { d: DestinoDef }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const enviar = useJogo((s) => s.enviarExpedicao);
  const receber = useJogo((s) => s.receberExpedicao);
  const [chamando, setChamando] = useState(false);
  const [escolhido, setEscolhido] = useState<HeroiId | null>(null);
  const e = expedicaoEm(estado, d.id);
  const voltou = e !== null && e.resta <= 0;
  const heroi = escolhido && podeViajar(estado, escolhido) ? escolhido : null;
  const total = d.horas * 3600;
  const velocidade = velocidadeViagem(estado);
  return (
    <section className={`destino ${voltou ? 'voltou' : ''}`}>
      <header style={{ backgroundImage: `url(${arte(`viagem-${d.id}`)})` }}>
        <div>
          <strong>{d.nome}</strong>
          <span>{finalVisto(estado) ? d.descricaoDepois : d.descricao}</span>
        </div>
        <b>{formatarTempo(total / velocidade)}</b>
        {e && <Figura className="destino-viajante" style={{ left: `${8 + 74 * (1 - e.resta / total)}%` }} heroi={e.heroi} />}
      </header>
      {e ? (
        <div className="destino-corpo linha-entre">
          <div className="cresce">
            <strong>{voltou ? `${HEROI_POR_ID[e.heroi].nome} voltou` : `${HEROI_POR_ID[e.heroi].nome} volta em ${formatarTempo(Math.max(60, e.resta / velocidade))}`}</strong>
            <div className="barra-mini grossa">
              <div style={{ width: `${(1 - e.resta / total) * 100}%` }} />
            </div>
          </div>
          {voltou ? (
            <button className="botao botao-eco" onClick={() => receber(d.id)}>
              Receber
            </button>
          ) : (
            <button
              className="botao botao-sec"
              onClick={() => {
                if (chamando) receber(d.id);
                setChamando(!chamando);
              }}
            >
              {chamando ? 'Chamar mesmo' : 'Chamar'}
            </button>
          )}
          {chamando && !voltou && <p className="texto-2 destino-aviso">Voltando agora, traz só {fmt(Math.floor(fragmentosDaViagem(estado, d.id, e.heroi) * (1 - e.resta / total)))} fragmentos e nenhuma lembrança.</p>}
        </div>
      ) : (
        <div className="destino-corpo">
          <div className="destino-herois" role="group" aria-label={`Quem vai para ${d.nome}`}>
            {HEROIS.filter((h) => estado.herois[h.id].nivel > 0).map((h) => (
              <button
                key={h.id}
                className={heroi === h.id ? 'escolhido' : ''}
                aria-pressed={heroi === h.id}
                aria-label={`${h.nome}${emExpedicao(estado, h.id) ? ', em viagem' : ''}`}
                disabled={!podeViajar(estado, h.id)}
                onClick={() => setEscolhido(h.id)}
              >
                <Rosto heroi={h.id} />
                {proximaDaViagem(estado, h.id) && <i aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className="linha-entre">
            <span className="destino-premio">
              <span className="com-icone">
                <Icone nome="fragmento" tam={17} classe="eco" /> {fmt(fragmentosDaViagem(estado, d.id, heroi ?? 'bruna'))}
              </span>
              {trazChave(estado, d.id) && (
                <span className="com-icone">
                  <Icone nome="chave" tam={17} classe="eco" /> 1 chave
                </span>
              )}
              {(heroi === null || proximaDaViagem(estado, heroi)) && (
                <span className="com-icone">
                  <Icone nome="presente" tam={17} classe="eco" /> {d.chanceLembranca * 100}% {heroi !== null && !proximaLembranca(estado, heroi) ? 'notícia' : 'lembrança'}
                </span>
              )}
              {chanceDaReliquia(estado, d.id) > 0 && (
                <span className="com-icone">
                  <Icone nome="cofre" tam={17} classe="eco" /> {Math.round(chanceDaReliquia(estado, d.id) * 100)}% relíquia
                </span>
              )}
            </span>
            <button className="botao botao-eco" disabled={!heroi} onClick={() => heroi && enviar(d.id, heroi)}>
              {heroi ? `Enviar ${HEROI_POR_ID[heroi].nome}` : 'Quem vai?'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
