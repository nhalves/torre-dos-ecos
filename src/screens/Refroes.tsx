import { useEffect, useState } from 'react';
import { Icone } from '../components/Icone';
import { REFROES_PARA_DESPERTAR } from '../game/config';
import { ESTILOS, ESTILO_POR_ID, REFROES, REFRAO_POR_ID } from '../game/data/refroes';
import { andaresDosRefroes, despertou, escolhasPendentes, quantosDoEstilo } from '../game/refroes';
import type { EstiloId, RefraoId } from '../game/types';
import { useJogo } from '../store/jogo';

/** Tempo em que as cartas recém-chegadas ainda não aceitam toque: um toque duplo não escolhe a seguinte sem querer. */
const CARTAS_CHEGANDO_MS = 450;

function Carta({ id, chegando, aoEscolher }: { id: RefraoId; chegando: boolean; aoEscolher: () => void }) {
  const estado = useJogo((s) => s.estado);
  const r = REFRAO_POR_ID[id];
  const estilo = ESTILO_POR_ID[r.estilo];
  const ja = quantosDoEstilo(estado, r.estilo);
  const com = Math.min(REFROES_PARA_DESPERTAR, ja + 1);
  return (
    <button className={`refrao-carta e-${r.estilo}`} disabled={chegando} onClick={aoEscolher}>
      <span className="refrao-selo">
        <Icone nome={r.icone} tam={30} />
      </span>
      <span className="refrao-texto">
        <strong>{r.nome}</strong>
        <span>{r.efeito}</span>
        <span className="refrao-rumo">
          <i aria-hidden="true">
            {Array.from({ length: REFROES_PARA_DESPERTAR }, (_, i) => (
              <b key={i} className={i < ja ? 'tem' : i < com ? 'viria' : ''} />
            ))}
          </i>
          {ja >= REFROES_PARA_DESPERTAR ? `${estilo.nome}: ${estilo.desperto} já despertou` : com === REFROES_PARA_DESPERTAR ? `${estilo.nome}: desperta ${estilo.desperto}` : `${estilo.nome}: ${com} de ${REFROES_PARA_DESPERTAR} para ${estilo.desperto}`}
        </span>
      </span>
    </button>
  );
}

function Oferta() {
  const { oferta, trocou } = useJogo((s) => s.estado.refroes);
  const pendentes = useJogo((s) => escolhasPendentes(s.estado));
  const escolher = useJogo((s) => s.escolherRefrao);
  const trocar = useJogo((s) => s.trocarOferta);
  const mao = oferta.join(' ');
  const [vista, setVista] = useState('');
  useEffect(() => {
    const t = window.setTimeout(() => setVista(mao), CARTAS_CHEGANDO_MS);
    return () => window.clearTimeout(t);
  }, [mao]);
  if (oferta.length === 0) return null;
  return (
    <section className="refrao-oferta" aria-label="Escolha um refrão">
      <h3>{pendentes > 1 ? `Escolha um refrão (faltam ${pendentes})` : 'Escolha um refrão'}</h3>
      <div key={mao} className="refrao-cartas">
        {oferta.map((id) => (
          <Carta key={id} id={id} chegando={vista !== mao} aoEscolher={() => escolher(id)} />
        ))}
      </div>
      <button className="botao botao-sec" disabled={trocou} onClick={trocar}>
        {trocou ? 'Você já trocou nesta subida' : 'Trocar as três (uma vez por subida)'}
      </button>
    </section>
  );
}

/** As escolhas da subida como notas em uma pauta: cada estilo tem a sua altura e a sua cor. */
function Pauta() {
  const estado = useJogo((s) => s.estado);
  // os ganhos na Sala sem eco entram no fim da pauta
  const andares: (number | null)[] = [...andaresDosRefroes(estado), ...Array<null>(estado.portas.refroes).fill(null)];
  const { meus } = estado.refroes;
  const altura = (e: EstiloId) => 58 - ESTILOS.findIndex((x) => x.id === e) * 12;
  return (
    <div className="refrao-pauta" role="img" aria-label={`${meus.length} de ${andares.length} refrões nesta subida`}>
      <svg viewBox="0 -14 340 112" aria-hidden="true">
        {[16, 28, 40, 52, 64].map((y) => (
          <path key={y} d={`M4 ${y}H336`} className="linha" />
        ))}
        {andares.map((andar, i) => {
          const x = 34 + (i * 272) / (andares.length - 1);
          const id = meus[i];
          const e = id && REFRAO_POR_ID[id].estilo;
          const y = e ? altura(e) : 40;
          return (
            <g key={i} className={e ? `e-${e}` : 'vazia'}>
              {e && <path d={`M${x + 8.5} ${y - 2}V${y - 32}q9 5 7 16`} className="haste" />}
              <ellipse cx={x} cy={y} rx="9.5" ry="7" transform={`rotate(-20 ${x} ${y})`} />
              <text x={x} y="92">{i === meus.length && estado.andarMax >= (andar ?? 0) ? 'agora' : andar ?? 'a mais'}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function MinhaSubida() {
  const estado = useJogo((s) => s.estado);
  const { meus } = estado.refroes;
  return (
    <section>
      <h3>Esta subida</h3>
      <Pauta />
      {meus.length === 0 ? (
        <p className="texto-2">Os números são os andares que trazem uma escolha.</p>
      ) : (
        <>
          <div className="refrao-despertares">
            {ESTILOS.filter((e) => quantosDoEstilo(estado, e.id) > 0).map((e) => {
              const acordado = despertou(estado, e.id);
              return (
                <p key={e.id} className={`e-${e.id} ${acordado ? 'acordado' : ''}`}>
                  <strong>{e.desperto}</strong> {acordado ? e.efeito : `${quantosDoEstilo(estado, e.id)} de ${REFROES_PARA_DESPERTAR} em ${e.nome}`}
                </p>
              );
            })}
          </div>
          <ul className="refrao-lista">
            {meus.map((id) => (
              <li key={id} className={`e-${REFRAO_POR_ID[id].estilo}`}>
                <Icone nome={REFRAO_POR_ID[id].icone} tam={24} />
                <span>
                  <strong>{REFRAO_POR_ID[id].nome}</strong> {REFRAO_POR_ID[id].efeito}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Sozinho() {
  const sozinho = useJogo((s) => s.estado.refroes.sozinho);
  const mudar = useJogo((s) => s.escolherSozinho);
  const opcoes: { id: EstiloId | ''; nome: string }[] = [{ id: '', nome: 'Eu escolho' }, ...ESTILOS];
  return (
    <section>
      <h3>Quem escolhe</h3>
      <div className="refrao-sozinho" role="radiogroup" aria-label="Quem escolhe os refrões">
        {opcoes.map((o) => (
          <button key={o.id} role="radio" aria-checked={sozinho === o.id} className={o.id && `e-${o.id}`} onClick={() => mudar(o.id)}>
            {o.nome}
          </button>
        ))}
      </div>
      <p className="texto-2">{sozinho === '' ? 'As cartas esperam por você, e a luta continua. Marque um estilo para o grupo escolher sozinho.' : `O grupo escolhe na hora e prefere ${ESTILO_POR_ID[sozinho].nome}, ${ESTILO_POR_ID[sozinho].resumo}.`}</p>
    </section>
  );
}

function Cancioneiro() {
  const { conhecidos } = useJogo((s) => s.estado.refroes);
  return (
    <section>
      <h3>
        Cancioneiro: {conhecidos.length} de {REFROES.length}
      </h3>
      <p className="texto-2">Cada refrão que você leva em uma subida fica anotado aqui.</p>
      {ESTILOS.map((e) => {
        const cartas = REFROES.filter((r) => r.estilo === e.id);
        return (
          <details key={e.id} className={`refrao-estilo e-${e.id}`}>
            <summary>
              <Icone nome={e.icone} tam={24} />
              <span>
                <strong>{e.nome}</strong> {e.resumo}
              </span>
              <b>
                {cartas.filter((r) => conhecidos.includes(r.id)).length}/{cartas.length}
              </b>
            </summary>
            <p className="refrao-desperto">
              <strong>Com três, desperta {e.desperto}.</strong> {e.efeito}
            </p>
            <ul className="refrao-lista">
              {cartas.map((r) => {
                const sabe = conhecidos.includes(r.id);
                return (
                  <li key={r.id} className={sabe ? '' : 'falta'}>
                    <Icone nome={sabe ? r.icone : 'interroga'} tam={24} />
                    <span>{sabe ? <><strong>{r.nome}</strong> {r.efeito}</> : 'Ainda não levado em uma subida'}</span>
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
    </section>
  );
}

export function Refroes() {
  return (
    <>
      <p>Cada refrão muda uma regra desta subida. No próximo Sino eles somem, e a torre oferece outros.</p>
      <Oferta />
      <MinhaSubida />
      <Sozinho />
      <Cancioneiro />
    </>
  );
}
