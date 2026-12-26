import { useEffect, useMemo, useState } from 'react';
import { arte } from '../arte';
import { AUSENCIA_POR_ID, type AusenciaDef } from '../game/data/ausencias';
import { NOME_MERCADORA } from '../game/data/mercadora';
import { NO_POR_ID } from '../game/data/arvore';
import { HEROI_POR_ID, IDS_HEROIS } from '../game/data/herois';
import { DESTINO_POR_ID } from '../game/data/viagens';
import { emExpedicao } from '../game/expedicoes';
import { ultimoMarco, VOLTA_COM_HISTORIA_S } from '../game/historia';
import { formatarTempo } from '../game/format';
import { temaDoAndar } from '../game/monstros';
import { chegaramNaVolta, mercadorNaVolta, type GanhosOffline } from '../game/offline';
import { noNoMaximo } from '../game/partitura';
import { useJogo } from '../store/jogo';
import { useFocoPreso } from './foco';
import { Icone } from './Icone';
import { useFormato } from './useFormato';
import { useVoltarFecha } from './voltar';
import { Figura, Rosto } from './Retrato';

export function BemVindo() {
  const g = useJogo((s) => s.ganhosOffline);
  const coletar = useJogo((s) => s.coletarOffline);
  useVoltarFecha(g !== null, () => coletar());
  if (!g) return null;
  return <Volta key={g.segundosFora} g={g} coletar={coletar} />;
}

const semAnimacao = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Conta de 0 até o valor em pouco mais de um segundo. */
function useContagem(valor: number): number {
  const [parte, setParte] = useState(() => (semAnimacao() ? 1 : 0));
  useEffect(() => {
    if (semAnimacao()) return;
    let raf = 0;
    let inicio = 0;
    const quadro = (t: number) => {
      inicio ||= t;
      const p = Math.min(1, (t - inicio) / 1200);
      setParte(1 - (1 - p) ** 3);
      if (p < 1) raf = requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, []);
  return parte >= 1 ? valor : Math.floor(valor * parte);
}

function Volta({ g, coletar }: { g: GanhosOffline; coletar: (reenviar?: boolean) => void }) {
  const fmt = useFormato();
  const ref = useFocoPreso<HTMLDivElement>();
  // a foto da volta: a luta continua atrás, mas a janela não muda
  const [estado] = useState(() => useJogo.getState().estado);
  const chegaram = useMemo(() => chegaramNaVolta(estado, g), [estado, g]);
  const mercadora = mercadorNaVolta(estado, g);
  const naTorre = IDS_HEROIS.filter((id) => estado.herois[id].nivel > 0 && !emExpedicao(estado, id));
  const metade = Math.ceil(naTorre.length / 2);
  const ouro = useContagem(g.total);
  const limitado = g.segundosFora > g.limiteS;
  const parou = g.segundosFora >= VOLTA_COM_HISTORIA_S ? ultimoMarco(estado) : null;
  const tema = temaDoAndar(estado.andarAtual);
  return (
    <div className="modal-fundo">
      <div ref={ref} tabIndex={-1} className="volta" role="dialog" aria-modal="true" aria-labelledby="volta-titulo">
        <div className="volta-cena" style={{ backgroundImage: `url(${arte(`fundo${tema.indice}l`)})` }}>
          <div className="volta-roda" aria-hidden="true">
            {naTorre.slice(0, metade).map((id) => (
              <Figura key={id} heroi={id} />
            ))}
            <img className="volta-fogo" src={arte('vila-fogueira-2')} alt="" />
            {naTorre.slice(metade).map((id) => (
              <Figura key={id} heroi={id} />
            ))}
          </div>
          <h2 id="volta-titulo">
            Enquanto você esteve fora
            <small>
              {formatarTempo(g.segundosFora)} no andar {estado.andarAtual}, {tema.nome}
            </small>
          </h2>
        </div>

        <div className="volta-corpo">
          <div className="volta-ouro">
            <span className="volta-total" aria-label={`${fmt(g.total)} de ouro`}>
              <Icone nome="ouro" tam={30} classe="ouro" /> +{fmt(ouro)}
            </span>
            <span className="texto-2">
              {fmt(g.ouroAcampamento)} da vila e {fmt(g.ouroCombate)} de {fmt(g.abates)} {g.abates === 1 ? 'monstro' : 'monstros'}
            </span>
            {g.andares > 0 && (
              <span className="volta-limite">
                <Icone nome="escada" tam={18} /> O eco ajudou o grupo a subir até o andar {g.andar}. Do caminho vieram {fmt(g.ouroSubida)} de ouro, já nesta conta.
              </span>
            )}
            {limitado && (
              <span className="volta-limite">
                <Icone nome="ampulheta" tam={18} /> O ouro parou de juntar depois de {formatarTempo(g.limiteS)}.{!noNoMaximo(estado, 'paciencia') && ` No Sino, a nota ${NO_POR_ID.paciencia.nome} aumenta isso.`}
              </span>
            )}
          </div>

          {(chegaram.length > 0 || mercadora) && (
            <div className="volta-chegadas">
              {chegaram.map((e) => (
                <div key={e.destino}>
                  <Rosto heroi={e.heroi} />
                  <span>
                    <strong>{HEROI_POR_ID[e.heroi].nome} voltou</strong>
                    <small>{DESTINO_POR_ID[e.destino].nome}</small>
                  </span>
                </div>
              ))}
              {mercadora && (
                <div>
                  <i className="rosto-mercadora" style={{ backgroundImage: `url(${arte('mercadora')})` }} />
                  <span>
                    <strong>{NOME_MERCADORA} chegou</strong>
                    <small>A mercadora está na Vila</small>
                  </span>
                </div>
              )}
            </div>
          )}

          {g.historias.length > 0 && (
            <ul className="historias">
              {g.historias.map((id) => (
                <HistoriaDaVolta key={id} a={AUSENCIA_POR_ID[id]} nova={!estado.historias.includes(id)} />
              ))}
            </ul>
          )}
          {parou && (
            <p className="volta-parou">
              <strong>Onde a história parou</strong>
              {parou.texto}
            </p>
          )}
        </div>

        <div className="volta-pe">
          <button className="botao botao-ouro botao-largo" onClick={() => coletar()}>
            {chegaram.length > 0 ? 'Receber tudo' : 'Coletar'}
          </button>
          {chegaram.length > 0 && (
            <button className="botao botao-sec botao-largo" onClick={() => coletar(true)}>
              Receber e mandar de novo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function HistoriaDaVolta({ a, nova }: { a: AusenciaDef; nova?: boolean }) {
  return (
    <li>
      {a.quem === 'regente' ? <img className="da-regente" src={arte('regente-sem-coroa')} alt="" /> : <Rosto heroi={a.quem} />}
      <span>
        {a.texto} {nova && <em>nova</em>}
      </span>
    </li>
  );
}
