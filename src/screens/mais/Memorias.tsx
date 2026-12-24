import { arte } from '../../arte';
import { Icone } from '../../components/Icone';
import { COLECOES, MEMORIAS } from '../../game/data/memorias';
import { HistoriaDaVolta } from '../../components/BemVindo';
import { AUSENCIAS } from '../../game/data/ausencias';
import { CENAS, VOZES } from '../../game/data/regente';
import { Vozes } from '../../components/Historia';
import { TEMAS } from '../../game/data/temas';
import { achadasNaRegiao, regiaoCompleta } from '../../game/memorias';
import { useJogo } from '../../store/jogo';

/** Tudo o que já se sabe da história, para reler e para saber o que falta. */
export function Memorias() {
  const estado = useJogo((s) => s.estado);
  const ler = useJogo((s) => s.ler);
  const ir = useJogo((s) => s.irParaAndar);
  const fechar = useJogo((s) => s.fecharPainel);
  const recorde = Math.max(estado.andarMax, estado.estatisticas.andarMaxHistorico);
  const contadas = AUSENCIAS.filter((a) => estado.historias.includes(a.id));
  const vozes = VOZES.slice(0, estado.vozes);
  const final = estado.cenas.includes('final');
  const vistas = CENAS.filter((c) => estado.cenas.includes(c.id));
  return (
    <>
      <p>
        <strong className="numero-forte">
          {estado.memorias.length} de {MEMORIAS.length}
        </strong>{' '}
        <span className="texto-2">memórias. Elas brilham em alguns andares da torre.</span>
      </p>
      {COLECOES.map((c, i) => {
        const chegou = recorde > (i === 0 ? 0 : TEMAS[i - 1].ate);
        const completa = regiaoCompleta(estado, i);
        return (
          <section key={TEMAS[i].nome} className={`colecao ${chegou ? '' : 'longe'}`}>
            <header style={{ backgroundImage: `url(${arte(`fundo${i}l`)})` }}>
              <div>
                <strong>{chegou ? TEMAS[i].nome : 'Região desconhecida'}</strong>
                <span className={completa ? 'eco' : ''}>
                  <Icone nome={completa ? 'ok' : c.icone} tam={17} /> {c.bonus}
                </span>
              </div>
              <b>
                {achadasNaRegiao(estado, i)}/{c.memorias.length}
              </b>
            </header>
            {chegou && (
              <ul>
                {c.memorias.map((m) => {
                  const achada = estado.memorias.includes(m.id);
                  const alcance = m.andar <= estado.andarMax;
                  if (achada) {
                    return (
                      <li key={m.id}>
                        <button onClick={() => ler({ tipo: 'memoria', id: m.id })}>
                          <Icone nome="pergaminho" tam={22} classe="eco" /> {m.titulo}
                          <Icone nome="direita" tam={18} />
                        </button>
                      </li>
                    );
                  }
                  return (
                    <li key={m.id}>
                      <button
                        className="falta"
                        disabled={!alcance}
                        onClick={() => {
                          ir(m.andar);
                          fechar();
                        }}
                      >
                        <Icone nome={alcance ? 'brilho' : 'cadeado'} tam={22} /> {m.andar <= recorde ? `Algo brilha no andar ${m.andar}` : 'Mais acima'}
                        {alcance && <span className="ir">Ir</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
      <section className="colecao">
        <header className="colecao-regente">
          <div>
            <strong>{vistas.length === 0 ? 'Alguém nos andares altos' : 'A Regente'}</strong>
            <span>{vistas.length === 0 ? 'Vença chefes para ouvir quem é' : 'Conversas que vocês já tiveram'}</span>
          </div>
          <b>
            {vistas.length}/{CENAS.length}
          </b>
        </header>
        {vistas.length > 0 && (
          <ul>
            {vistas.map((c) => (
              <li key={c.id}>
                <button onClick={() => ler({ tipo: 'cena', id: c.id })}>
                  <Icone nome="coroa" tam={22} classe="eco" /> {c.titulo}
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      {vozes.length > 0 && (
        <section className="colecao">
          <header className="colecao-regente">
            <div>
              <strong>As seis vozes</strong>
              <span>{final ? 'Todas de volta à praça' : 'A Regente devolve uma a cada derrota'}</span>
            </div>
            <Vozes ate={vozes.length} />
          </header>
          <ul>
            {vozes.map((v) => (
              <li key={v.heroi}>
                <button onClick={() => ler({ tipo: 'voz', id: v.heroi })}>
                  <Icone nome="som" tam={22} classe="eco" /> {v.titulo}
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            ))}
            {final && (
              <li>
                <button onClick={() => ler({ tipo: 'final', id: 'final' })}>
                  <Icone nome="sino" tam={22} classe="ouro" /> Ver o final de novo
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            )}
          </ul>
        </section>
      )}
      {contadas.length > 0 && (
        <section className="colecao">
          <header className="colecao-fogueira" style={{ backgroundImage: `url(${arte('viagem-vilas')})` }}>
            <div>
              <strong>Em volta da fogueira</strong>
              <span>O que o grupo conta quando você volta</span>
            </div>
            <b>
              {contadas.length}/{AUSENCIAS.length}
            </b>
          </header>
          <ul className="historias">
            {contadas.map((a) => (
              <HistoriaDaVolta key={a.id} a={a} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
