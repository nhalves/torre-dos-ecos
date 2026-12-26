import { useEffect, useState } from 'react';
import { arte } from '../arte';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { useFormato } from '../components/useFormato';
import { ANDAR_RELIQUIAS, BONUS_ESTANTE, DESPERTA_APITO_MAX, DESPERTA_BAQUETA_TOQUES, DESPERTA_MALA_DANO, DESPERTA_TERCO_MAX_S, RELIQUIA_APITO_DANO, RELIQUIA_APITO_MAX, RELIQUIA_BAQUETA_TOQUES, RELIQUIA_MALA_DANO, RELIQUIA_TERCO_MAX_S, RELIQUIAS_NA_MOCHILA } from '../game/config';
import { ACORDE_POR_ID, ACORDES } from '../game/data/acordes';
import { LUGAR_POR_ID, RELIQUIA_POR_ID, RELIQUIAS, type LugarId } from '../game/data/reliquias';
import { formatarTempo } from '../game/format';
import { acordeAtual, chanceDaReliquia, feitoDe, naEstanteViva, podeTrocarReliquias, precoDeDespertar, prontaParaDespertar, reliquiasAbertas } from '../game/reliquias';
import type { GameState, ReliquiaId } from '../game/types';
import { useJogo } from '../store/jogo';

export function FiguraReliquia({ id, tam, sombra = false }: { id: ReliquiaId; tam: number; sombra?: boolean }) {
  return <img className={`figura-reliquia ${sombra ? 'sombra' : ''}`} src={arte(`reliquia-${id}`)} width={tam} height={tam} alt="" draggable={false} />;
}

/** As três que o grupo leva, com as vagas vazias à mostra. */
function Vagas({ tam, aoTocar }: { tam: number; aoTocar?: (id: ReliquiaId) => void }) {
  const usando = useJogo((s) => s.estado.reliquias.usando);
  return (
    <>
      {Array.from({ length: RELIQUIAS_NA_MOCHILA }, (_, i) => {
        const id = usando[i];
        if (!id) return <span key={i} className="vaga vazia" />;
        const figura = <FiguraReliquia id={id} tam={tam} />;
        return aoTocar ? (
          <button key={id} className="vaga" onClick={() => aoTocar(id)}>
            {figura}
            <span>{RELIQUIA_POR_ID[id].nome}</span>
          </button>
        ) : (
          <span key={id} className="vaga">
            {figura}
          </span>
        );
      })}
    </>
  );
}

/** Entrada na Mochila. */
export function EntradaReliquias() {
  const estado = useJogo((s) => s.estado);
  const abrir = useJogo((s) => s.olharReliquia);
  if (!reliquiasAbertas(estado)) return null;
  const { achadas, usando, novas } = estado.reliquias;
  const prontas = achadas.filter((id) => prontaParaDespertar(estado, id));
  const nomes = usando.map((id) => RELIQUIA_POR_ID[id].nome).join(', ');
  return (
    <button className="entrada-reliquias" aria-label={`Relíquias: ${achadas.length} de ${RELIQUIAS.length}. ${nomes ? `O grupo leva ${nomes}` : 'O grupo não leva nenhuma'}`} onClick={() => abrir(null)}>
      <span className="cresce">
        <strong>Relíquias</strong>
        <small>{achadas.length === 0 ? 'O próximo chefe deixa a primeira' : novas.length > 0 ? `${novas.length === 1 ? 'Uma nova' : `${novas.length} novas`} na estante` : prontas.length > 0 ? (prontas.length === 1 ? 'Uma pode despertar' : `${prontas.length} podem despertar`) : `${achadas.length} de ${RELIQUIAS.length} achadas`}</small>
      </span>
      <Vagas tam={52} />
      <Icone nome="direita" />
    </button>
  );
}

const PRATELEIRAS: { titulo: string; lugares: (l: LugarId) => boolean; colunas: 3 | 4 }[] = [
  { titulo: 'Deixadas pelos chefes', lugares: (l) => l.startsWith('regiao'), colunas: 4 },
  { titulo: 'Guardadas nas câmaras', lugares: (l) => l === 'arma' || l === 'armadura' || l === 'amuleto', colunas: 3 },
  { titulo: 'Trazidas de viagem', lugares: (l) => l === 'rio' || l === 'estrada' || l === 'vilas', colunas: 3 },
  { titulo: 'Vendidas pela Quitéria', lugares: (l) => l === 'mercadora', colunas: 4 },
];

/** Nas prateleiras de três, a coluna é o lugar: as duas de cada porta ou destino ficam uma sobre a outra. */
function naOrdem(lugares: (l: LugarId) => boolean, colunas: number): ReliquiaId[] {
  const todas = RELIQUIAS.filter((r) => lugares(r.lugar)).map((r) => r.id);
  return colunas === 4 ? todas : [...todas.filter((_, i) => i % 2 === 0), ...todas.filter((_, i) => i % 2 === 1)];
}

export function Reliquias({ aoFechar }: { aoFechar: () => void }) {
  const aberta = useJogo((s) => s.reliquiaAberta);
  const olhar = useJogo((s) => s.olharReliquia);
  return aberta ? <Ficha key={aberta} id={aberta} aoVoltar={() => olhar(null)} /> : <Estante aoFechar={aoFechar} />;
}

function Estante({ aoFechar }: { aoFechar: () => void }) {
  const estado = useJogo((s) => s.estado);
  const { achadas, novas, usando, despertas } = estado.reliquias;
  const emCasa = naEstanteViva(estado);
  const abertas = useJogo((s) => reliquiasAbertas(s.estado));
  const olhar = useJogo((s) => s.olharReliquia);
  return (
    <Painel titulo="Relíquias" aoFechar={aoFechar} classe="painel-reliquias">
      <p>{abertas ? 'Cada objeto muda uma regra do jogo. O grupo leva três por vez, e a coleção não se perde nem no Sino nem na fornalha.' : `Os chefes começam a deixar relíquias no andar ${ANDAR_RELIQUIAS}.`}</p>
      <div className="levando" role="group" aria-label="O grupo leva">
        <Vagas tam={84} aoTocar={olhar} />
      </div>
      <AcordeDeAgora />
      {usando.length === 0 && achadas.length > 0 && <p className="texto-2">Toque em uma da estante para levar.</p>}
      <div className="estante">
        {PRATELEIRAS.map((p) => {
          const ids = naOrdem(p.lugares, p.colunas);
          return (
            <section key={p.titulo} aria-label={p.titulo}>
              <h3>
                {p.titulo} <small>{`${ids.filter((id) => achadas.includes(id)).length} de ${ids.length}`}</small>
              </h3>
              <div className={`prateleira de-${p.colunas}`}>
                {ids.map((id) => {
                  const tem = achadas.includes(id);
                  const r = RELIQUIA_POR_ID[id];
                  return (
                    <button key={id} className={`peca-estante ${tem ? '' : 'falta'} ${usando.includes(id) ? 'levada' : ''} ${despertas.includes(id) ? 'acordada' : ''}`} aria-label={tem ? `${r.nome}${usando.includes(id) ? ', o grupo leva' : ''}${despertas.includes(id) ? ', desperta' : ''}` : `Ainda não achada. ${LUGAR_POR_ID[r.lugar].nome}`} onClick={() => olhar(id)}>
                      <FiguraReliquia id={id} tam={64} sombra={!tem} />
                      <span>{tem ? r.nome : LUGAR_POR_ID[r.lugar].curto}</span>
                      {novas.includes(id) ? <i className="peca-nova">nova</i> : prontaParaDespertar(estado, id) && <i className="peca-nova">pronta</i>}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      {emCasa > 0 && <p className="estante-viva">{emCasa === 1 ? `Uma relíquia desperta ficou na estante: o grupo causa ${Math.round(BONUS_ESTANTE * 100)}% mais dano.` : `${emCasa} relíquias despertas ficaram na estante: o grupo causa ${Math.round(BONUS_ESTANTE * emCasa * 100)}% mais dano.`}</p>}
      {achadas.length >= RELIQUIAS_NA_MOCHILA && <Acordes />}
    </Painel>
  );
}

/** O nome do trio que está na mochila, se ele soa. */
function AcordeDeAgora() {
  const id = useJogo((s) => acordeAtual(s.estado));
  if (!id) return null;
  const a = ACORDE_POR_ID[id];
  return (
    <p className="acorde-agora" aria-live="polite">
      <Icone nome="nota" tam={22} />
      <span>
        <strong>{a.nome}</strong> {a.efeito}
      </span>
    </p>
  );
}

/** Os oito trios: os descobertos com nome e efeito, os outros só com a pista. */
function Acordes() {
  const estado = useJogo((s) => s.estado);
  const levar = useJogo((s) => s.levarAcorde);
  const { acordes } = estado.reliquias;
  const soando = acordeAtual(estado);
  return (
    <section className="acordes">
      <h3 className="subtitulo">{`Acordes: ${acordes.length} de ${ACORDES.length}`}</h3>
      <p className="texto-2">Certos trios de relíquias soam juntos e dão um bônus só deles. Leve as três para descobrir.</p>
      {ACORDES.map((a) =>
        acordes.includes(a.id) ? (
          <div key={a.id} className="acorde">
            <span className="acorde-trio" aria-hidden="true">
              {a.trio.map((r) => (
                <FiguraReliquia key={r} id={r} tam={38} />
              ))}
            </span>
            <span className="cresce">
              <strong>{a.nome}</strong>
              <small>{a.efeito}</small>
            </span>
            {soando === a.id ? (
              <Icone nome="ok" tam={24} classe="eco" />
            ) : (
              <button className="botao botao-sec" disabled={!podeTrocarReliquias(estado)} aria-label={`Levar o trio ${a.nome}`} onClick={() => levar(a.id)}>
                Levar
              </button>
            )}
          </div>
        ) : (
          <p key={a.id} className="acorde-pista">
            {a.pista}
          </p>
        ),
      )}
    </section>
  );
}

/** A proeza da relíquia e, depois de cumprida, o preço de despertá-la. */
function Despertar({ id }: { id: ReliquiaId }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const despertar = useJogo((s) => s.despertarReliquia);
  const r = RELIQUIA_POR_ID[id];
  if (estado.reliquias.despertas.includes(id))
    return (
      <section className="despertar feita">
        <h3>Desperta</h3>
        <p>{r.desperta}</p>
        <p className="texto-2">{`Quando fica na estante, soma ${Math.round(BONUS_ESTANTE * 100)}% ao dano do grupo.`}</p>
      </section>
    );
  const feito = feitoDe(estado, id);
  const preco = precoDeDespertar(estado);
  const pronta = prontaParaDespertar(estado, id);
  return (
    <section className="despertar">
      <h3>Para despertar</h3>
      <p>{r.proeza}</p>
      {!pronta && (
        <>
          <div className="barra-mini grossa" role="img" aria-label={`${feito} de ${r.alvo}`}>
            <div style={{ width: `${(feito / r.alvo) * 100}%` }} />
          </div>
          <p className="texto-2">{`${fmt(feito)} de ${fmt(r.alvo)}, com o grupo levando`}</p>
        </>
      )}
      <p>
        <strong>Quando despertar:</strong> {r.desperta}
      </p>
      {pronta && (
        <button className="botao botao-eco botao-largo" disabled={estado.fragmentos < preco} onClick={() => despertar(id)}>
          <span>Despertar</span>
          <span className="preco">
            <Icone nome="fragmento" tam={17} /> {fmt(preco)} de {fmt(estado.fragmentos)}
          </span>
        </button>
      )}
    </section>
  );
}

/** O que a relíquia tem guardado ou contado agora. */
function agora(s: GameState, id: ReliquiaId, fmt: (n: number) => string): string | null {
  const { reliquias: r, combate: c } = s;
  const viva = r.despertas.includes(id);
  if (!r.usando.includes(id)) return null;
  switch (id) {
    case 'porquinho':
      return `${fmt(r.porquinho)} de ouro guardados`;
    case 'terco':
      return `${Math.round(r.coro)} de ${viva ? DESPERTA_TERCO_MAX_S : RELIQUIA_TERCO_MAX_S} s guardados`;
    case 'baqueta':
      return `${r.toques} de ${viva ? DESPERTA_BAQUETA_TOQUES : RELIQUIA_BAQUETA_TOQUES} toques`;
    case 'mala': {
      const n = s.expedicoes.filter((e) => e.resta > 0).length;
      return n === 0 ? 'Ninguém em viagem' : `+${Math.round((viva ? DESPERTA_MALA_DANO : RELIQUIA_MALA_DANO) * n * 100)}% de dano, com ${n} em viagem`;
    }
    case 'concha':
      return r.feridaAndar > 0 ? `O chefe do andar ${r.feridaAndar} volta com ${Math.round((1 - r.ferida) * 100)}% da vida` : 'Nenhum chefe ferido';
    case 'apito':
      return c.provocado > 0 ? `+${Math.round(RELIQUIA_APITO_DANO * Math.min(viva ? DESPERTA_APITO_MAX : RELIQUIA_APITO_MAX, c.provocado) * 100)}% de dano nesta luta` : null;
    default:
      return null;
  }
}

function Ficha({ id, aoVoltar }: { id: ReliquiaId; aoVoltar: () => void }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const ver = useJogo((s) => s.verReliquia);
  const levar = useJogo((s) => s.levarReliquia);
  const [trocando, setTrocando] = useState(false);
  const r = RELIQUIA_POR_ID[id];
  const { achadas, usando } = estado.reliquias;
  const tem = achadas.includes(id);
  useEffect(() => {
    if (tem) ver(id);
  }, [id, tem, ver]);
  if (!tem) return <FichaVazia id={id} aoVoltar={aoVoltar} />;
  const leva = usando.includes(id);
  const cheio = !leva && usando.length >= RELIQUIAS_NA_MOCHILA;
  const livre = podeTrocarReliquias(estado);
  const situacao = agora(estado, id, fmt);
  const rodape = !livre ? (
    <p className="reliquia-presa">
      <Icone nome="relogio" tam={20} /> {estado.camaras.luta ? 'Termine a câmara para trocar.' : `O chefe está na sua frente. Dá para trocar em ${formatarTempo(Math.ceil(estado.combate.chefeTempoRestante ?? 0))} ou menos.`}
    </p>
  ) : trocando && cheio ? (
    <div className="reliquia-troca">
      <span>Qual fica na estante?</span>
      {usando.map((u) => (
        <button key={u} aria-label={`Deixar ${RELIQUIA_POR_ID[u].nome} na estante`} onClick={() => levar(id, u)}>
          <FiguraReliquia id={u} tam={56} />
          <small>{RELIQUIA_POR_ID[u].nome}</small>
        </button>
      ))}
    </div>
  ) : (
    <button className={`botao cresce ${leva ? 'botao-sec' : 'botao-eco'}`} onClick={() => (cheio ? setTrocando(true) : levar(id))}>
      {leva ? 'Deixar na estante' : cheio ? 'Levar no lugar de outra' : 'Levar'}
    </button>
  );
  return (
    <Painel titulo={r.nome} aoFechar={aoVoltar} classe="painel-reliquias" rodape={rodape}>
      <div className={`reliquia-vitrine ${estado.reliquias.despertas.includes(id) ? 'acordada' : ''}`}>
        <FiguraReliquia id={id} tam={190} />
        {leva && (
          <span className="reliquia-leva">
            <Icone nome="mochila" tam={18} /> O grupo leva
          </span>
        )}
      </div>
      <p className="reliquia-efeito">{r.efeito}</p>
      {situacao && <p className="reliquia-agora">{situacao}</p>}
      <Despertar id={id} />
      <p>
        <strong>Combina com</strong> {r.combina}.
      </p>
      <p className="reliquia-historia">{r.historia}</p>
      <p className="texto-2">{LUGAR_POR_ID[r.lugar].nome}</p>
    </Painel>
  );
}

function comoAchar(s: GameState, lugar: LugarId): string {
  if (lugar === 'mercadora') return 'Ela traz uma relíquia por visita, sempre a próxima que falta. Paga em fragmentos.';
  const chance = Math.round(chanceDaReliquia(s, lugar) * 100);
  if (chance === 0) return `Os chefes começam a deixar relíquias no andar ${ANDAR_RELIQUIAS}.`;
  const vez = lugar.startsWith('regiao') ? 'no próximo chefe daqui' : lugar === 'rio' || lugar === 'estrada' || lugar === 'vilas' ? 'na próxima viagem completa' : 'na próxima vitória aqui';
  if (s.reliquias.achadas.length === 0 && lugar.startsWith('regiao')) return 'A primeira é certa: qualquer chefe da torre deixa uma, da região dele.';
  return `${chance < 100 ? `Chance de ${chance}% ${vez}. Ela cresce a cada vez que não vem.` : `Certa ${vez}.`}${lugar.startsWith('regiao') ? ' Cada chefe conta uma vez por subida.' : ''}`;
}

function FichaVazia({ id, aoVoltar }: { id: ReliquiaId; aoVoltar: () => void }) {
  const estado = useJogo((s) => s.estado);
  const { lugar } = RELIQUIA_POR_ID[id];
  return (
    <Painel titulo="Ainda não achada" aoFechar={aoVoltar} classe="painel-reliquias">
      <div className="reliquia-vitrine">
        <FiguraReliquia id={id} tam={190} sombra />
      </div>
      <p className="reliquia-efeito">{LUGAR_POR_ID[lugar].nome}</p>
      <p>{comoAchar(estado, lugar)}</p>
    </Painel>
  );
}

/** A relíquia que acabou de aparecer, por cima do jogo. */
export function ReliquiaAchada({ id, aoFechar }: { id: ReliquiaId; aoFechar: () => void }) {
  const leva = useJogo((s) => s.estado.reliquias.usando.includes(id));
  const total = useJogo((s) => s.estado.reliquias.achadas.length);
  const olhar = useJogo((s) => s.olharReliquia);
  const r = RELIQUIA_POR_ID[id];
  return (
    <div className="modal-fundo achado" onClick={aoFechar}>
      <div className="achado-carta" role="dialog" aria-modal="true" aria-labelledby="achado-nome" onClick={(e) => e.stopPropagation()}>
        <span className="achado-luz" aria-hidden="true" />
        <FiguraReliquia id={id} tam={210} />
        <h2 id="achado-nome">{r.nome}</h2>
        <p className="reliquia-efeito">{r.efeito}</p>
        <p className="texto-2">{leva ? 'O grupo já está levando.' : 'Está na estante, na aba Mochila.'} {total === 1 ? 'É a primeira de 24.' : `${total} de ${RELIQUIAS.length}.`}</p>
        <div className="achado-acoes">
          <button
            className="botao botao-sec"
            onClick={() => {
              aoFechar();
              olhar(id);
            }}
          >
            {leva ? 'Ver na estante' : 'Ver e levar'}
          </button>
          <button autoFocus className="botao botao-eco cresce" onClick={aoFechar}>
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}
