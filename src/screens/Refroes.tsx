import { useEffect, useState } from 'react';
import { FiguraReliquia } from './Reliquias';
import { Icone } from '../components/Icone';
import { REFROES_PARA_DESPERTAR, REFROES_PARA_DOMINAR, TAREFA_ECOS_POR_CARTA } from '../game/config';
import { ESTILOS, ESTILO_POR_ID, REFROES, REFRAO_POR_ID, type EstiloDef } from '../game/data/refroes';
import { RELIQUIA_POR_ID } from '../game/data/reliquias';
import { formatarPercentual, formatarTempo } from '../game/format';
import { andaresDosRefroes, contaDaTarefa, despertou, domina, ecosDoEstilo, escolhasPendentes, forcaDoEstilo, quantosDoEstilo, tarefaFeita } from '../game/refroes';
import type { EstiloId, GameState, RefraoId } from '../game/types';
import { useJogo } from '../store/jogo';

/** Tempo em que as cartas recém-chegadas ainda não aceitam toque: um toque duplo não escolhe a seguinte sem querer. */
const CARTAS_CHEGANDO_MS = 450;

/** O caminho do estilo em quatro notas: na segunda acorda o efeito maior, na quarta vem o último. */
function Rumo({ tem, viria = tem }: { tem: number; viria?: number }) {
  return (
    <i aria-hidden="true">
      {Array.from({ length: REFROES_PARA_DOMINAR }, (_, i) => (
        <b key={i} className={`${i < tem ? 'tem' : i < viria ? 'viria' : ''} ${i + 1 === REFROES_PARA_DESPERTAR || i + 1 === REFROES_PARA_DOMINAR ? 'marco' : ''}`} />
      ))}
    </i>
  );
}

/** Quantas cartas do estilo o grupo teria com mais esta, contando a relíquia. */
const forcaCom = (s: GameState, id: RefraoId): number => forcaDoEstilo({ ...s, refroes: { ...s.refroes, meus: [...s.refroes.meus, id] } }, REFRAO_POR_ID[id].estilo);

function Carta({ id, chegando, aoEscolher }: { id: RefraoId; chegando: boolean; aoEscolher: () => void }) {
  const estado = useJogo((s) => s.estado);
  const r = REFRAO_POR_ID[id];
  const estilo = ESTILO_POR_ID[r.estilo];
  const ja = forcaDoEstilo(estado, r.estilo);
  const com = Math.min(REFROES_PARA_DOMINAR, forcaCom(estado, id));
  const rumo =
    ja >= REFROES_PARA_DOMINAR
      ? `${estilo.nome}: ${estilo.dominio} já é do grupo`
      : com === REFROES_PARA_DOMINAR
        ? `${estilo.nome}: libera ${estilo.dominio}`
        : ja >= REFROES_PARA_DESPERTAR
          ? `${estilo.nome}: ${com} de ${REFROES_PARA_DOMINAR} para ${estilo.dominio}`
          : com >= REFROES_PARA_DESPERTAR
            ? `${estilo.nome}: desperta ${estilo.desperto}`
            : `${estilo.nome}: ${com} de ${REFROES_PARA_DESPERTAR} para ${estilo.desperto}`;
  return (
    <button className={`refrao-carta e-${r.estilo}`} disabled={chegando} onClick={aoEscolher}>
      <span className="refrao-selo">
        <Icone nome={r.icone} tam={30} />
      </span>
      <span className="refrao-texto">
        <strong>{r.nome}</strong>
        <span>{r.efeito}</span>
        <span className="refrao-rumo">
          <Rumo tem={ja} viria={com} />
          {rumo}
        </span>
      </span>
    </button>
  );
}

/** A tarefa de um estilo desperto: o que fazer, quanto já foi e os Ecos que rende. */
function TarefaDoEstilo({ id }: { id: EstiloId }) {
  const estado = useJogo((s) => s.estado);
  const { tarefa } = ESTILO_POR_ID[id];
  const feita = tarefaFeita(estado, id);
  const inteira = ecosDoEstilo(estado, id);
  const conta = contaDaTarefa(estado, id);
  return (
    <div className={`tarefa e-${id}`}>
      <Icone nome="eco" tam={20} />
      <div className="cresce">
        <span>
          {tarefa} <small>{feita >= 1 ? 'Feito' : id === 'coro' ? `Já foram ${formatarTempo(Math.floor(conta))}` : `Já foram ${Math.floor(conta)}`}</small>
        </span>
        <i aria-hidden="true">
          <b style={{ transform: `scaleX(${feita})` }} />
        </i>
      </div>
      <strong>
        +{formatarPercentual(inteira * feita)}
        <small>{feita >= 1 ? 'de Ecos' : `de ${formatarPercentual(inteira)} de Ecos`}</small>
      </strong>
    </div>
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
    <section className="refrao-oferta" aria-label="Escolha uma carta">
      <h3>{pendentes > 1 ? `Escolha uma carta (faltam ${pendentes})` : 'Escolha uma carta'}</h3>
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
    <div className="refrao-pauta" role="img" aria-label={`${meus.length} de ${andares.length} cartas nesta subida`}>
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

/** Onde a subida está neste estilo: o que já acordou, o que falta e a tarefa que rende Ecos. */
function EstiloDaSubida({ estilo: e }: { estilo: EstiloDef }) {
  const estado = useJogo((s) => s.estado);
  const forca = forcaDoEstilo(estado, e.id);
  const acordado = despertou(estado, e.id);
  const reliquia = estado.reliquias.usando.find((id) => RELIQUIA_POR_ID[id].estilo === e.id);
  return (
    <div className={`e-${e.id} ${acordado ? 'acordado' : ''}`}>
      <p className="refrao-rumo">
        <Rumo tem={forca} /> {e.nome}
      </p>
      <p>
        <strong>{e.desperto}</strong> {acordado ? e.efeito : `${forca} de ${REFROES_PARA_DESPERTAR} em ${e.nome}`}
      </p>
      {acordado && (
        <p>
          <strong>{e.dominio}</strong> {domina(estado, e.id) ? e.efeitoDominio : `${forca} de ${REFROES_PARA_DOMINAR} em ${e.nome}`}
        </p>
      )}
      {reliquia && (
        <p className="refrao-reliquia">
          <FiguraReliquia id={reliquia} tam={34} /> {`${RELIQUIA_POR_ID[reliquia].nome} conta como uma carta.`}
        </p>
      )}
      {acordado && <TarefaDoEstilo id={e.id} />}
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
            {ESTILOS.filter((e) => quantosDoEstilo(estado, e.id) > 0).map((e) => (
              <EstiloDaSubida key={e.id} estilo={e} />
            ))}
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
      <div className="refrao-sozinho" role="radiogroup" aria-label="Quem escolhe as cartas">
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
      <p className="texto-2">Cada carta que você já levou fica anotada aqui.</p>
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
              <strong>Com duas, desperta {e.desperto}.</strong> {e.efeito}
            </p>
            <p className="refrao-desperto">
              <strong>Com quatro, vem {e.dominio}.</strong> {e.efeitoDominio}
            </p>
            <p className="refrao-desperto">
              <strong>{e.tarefa}</strong> depois de despertar e o Sino rende até {formatarPercentual(TAREFA_ECOS_POR_CARTA)} mais Ecos por carta.
            </p>
            <ul className="refrao-lista">
              {cartas.map((r) => {
                const sabe = conhecidos.includes(r.id);
                return (
                  <li key={r.id} className={sabe ? '' : 'falta'}>
                    <Icone nome={sabe ? r.icone : 'interroga'} tam={24} />
                    <span>{sabe ? <><strong>{r.nome}</strong> {r.efeito}</> : 'Ainda não levada em uma subida'}</span>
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
      <p>Cada carta muda uma regra até o próximo Sino. Duas do mesmo estilo despertam um efeito maior, e quatro liberam o último. Uma relíquia do mesmo estilo na mochila vale por uma carta.</p>
      <Oferta />
      <MinhaSubida />
      <Sozinho />
      <Cancioneiro />
    </>
  );
}
