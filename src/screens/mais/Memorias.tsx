import { arte } from '../../arte';
import { Icone } from '../../components/Icone';
import { COLECOES, MEMORIAS } from '../../game/data/memorias';
import { HistoriaDaVolta } from '../../components/BemVindo';
import { ANDAR_PORTAS } from '../../game/config';
import { AUSENCIAS } from '../../game/data/ausencias';
import { CENAS, VOZES } from '../../game/data/regente';
import { Vozes } from '../../components/Historia';
import { SINO_FALAS } from '../../game/data/sinos';
import { CENAS_DO_AVESSO, CENAS_DOS_CONCERTOS } from '../../game/data/minuto';
import { festaChamada } from '../../game/data/festa';
import { CENAS_DA_MANHA } from '../../game/data/manha';
import { CENAS_DO_TEATRO } from '../../game/data/teatro';
import { CENAS_DA_ESTRADA } from '../../game/data/cenas-estrada';
import { REFLEXOS } from '../../game/data/reflexos';
import { pautaAberta } from '../../game/pauta';
import { minutoGuardado, minutoLiberado } from '../../game/reflexos';
import { TEMAS } from '../../game/data/temas';
import { historiaAteAqui } from '../../game/historia';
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
  const ditas = SINO_FALAS.filter((f) => estado.falasDoSino.includes(f.id));
  const vozes = VOZES.slice(0, estado.vozes);
  const ateAqui = historiaAteAqui(estado);
  const final = estado.cenas.includes('final');
  const comMusica = pautaAberta(estado);
  const dosConcertos = CENAS_DOS_CONCERTOS.filter((c) => estado.cenas.includes(c.id));
  const abrirPainel = useJogo((s) => s.abrirPainel);
  const naEstrada = CENAS_DA_ESTRADA.filter((c) => estado.cenas.includes(c.id));
  const noTeatro = CENAS_DO_TEATRO.filter((c) => estado.cenas.includes(c.id));
  const naManha = CENAS_DA_MANHA.filter((c) => estado.cenas.includes(c.id));
  const noAvesso = CENAS_DO_AVESSO.filter((c) => estado.cenas.includes(c.id));
  const guardado = minutoGuardado(estado);
  const vistas = CENAS.filter((c) => estado.cenas.includes(c.id));
  return (
    <>
      <p>
        <strong className="numero-forte">
          {estado.memorias.length} de {MEMORIAS.length}
        </strong>{' '}
        <span className="texto-2">memórias. Elas brilham em alguns andares da torre.</span>
      </p>
      {ateAqui.length > 1 && (
        <section className="colecao">
          <header className="colecao-regente">
            <div>
              <strong>A história até aqui</strong>
              <span>Só o que vocês já viveram</span>
            </div>
          </header>
          <ol className="ate-aqui">
            {ateAqui.map((m) => (
              <li key={m.id}>{m.texto}</li>
            ))}
            {estado.vozes > 0 && !final && <li>Vozes devolvidas até agora: {estado.vozes} de {VOZES.length}.</li>}
          </ol>
        </section>
      )}
      <section className="colecao">
        <header style={{ backgroundImage: `url(${arte('praca-festa')})` }}>
          <div>
            <strong>Antes da torre</strong>
            <span>Como tudo começou</span>
          </div>
        </header>
        <ul>
          <li>
            <button onClick={() => ler({ tipo: 'abertura', id: 'abertura' })}>
              <Icone nome="sino" tam={22} classe="ouro" /> A noite em que o Sino rachou
              <Icone nome="direita" tam={18} />
            </button>
          </li>
        </ul>
      </section>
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
      {ditas.length > 0 && (
        <section className="colecao">
          <header className="colecao-regente">
            <div>
              <strong>O que ela diz no Sino</strong>
              <span>Uma fala a cada toque, conforme a história</span>
            </div>
            <b>{ditas.length}</b>
          </header>
          <ul className="falas-do-sino">
            {ditas.map((f) => (
              <li key={f.id}>{f.texto}</li>
            ))}
          </ul>
        </section>
      )}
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
      {comMusica && (
        <section className="colecao">
          <header className="colecao-avesso" style={{ backgroundImage: `url(${arte('praca-festa')})` }}>
            <div>
              <strong>Os concertos</strong>
              <span>{dosConcertos.length < CENAS_DOS_CONCERTOS.length ? `A conversa segue no chefe do andar ${CENAS_DOS_CONCERTOS[dosConcertos.length].andar}` : 'A cidade inteira já ouviu vocês'}</span>
            </div>
            <b>
              {dosConcertos.length}/{CENAS_DOS_CONCERTOS.length}
            </b>
          </header>
          <ul>
            <li>
              <button onClick={() => abrirPainel('pauta')}>
                <Icone nome="nota" tam={22} classe="ouro" /> Abrir sua música
                <Icone nome="direita" tam={18} />
              </button>
            </li>
            {estado.musica.daCidade.length > 0 && (
              <li>
                <button onClick={() => ler({ tipo: 'praca', id: 'praca' })}>
                  <Icone nome="som" tam={22} classe="ouro" /> Ouvir a música da cidade
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            )}
            {dosConcertos.map((c) => (
              <li key={c.id}>
                <button onClick={() => ler({ tipo: 'cena', id: c.id })}>
                  <Icone nome="pergaminho" tam={22} classe="eco" /> {c.titulo}
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {naManha.length > 0 && (
        <section className="colecao">
          <header className="colecao-avesso" style={{ backgroundImage: `url(${arte('fundo8l')})` }}>
            <div>
              <strong>O Dia Seguinte</strong>
              <span>{naManha.length < CENAS_DA_MANHA.length ? `Continua em um chefe novo, do andar ${CENAS_DA_MANHA[naManha.length].andar} em diante` : 'O dia inteiro, de manhã até a festa'}</span>
            </div>
            <b>
              {naManha.length}/{CENAS_DA_MANHA.length}
            </b>
          </header>
          <ul>
            {festaChamada(estado) && (
              <li>
                <button onClick={() => ler({ tipo: 'festa', id: 'festa' })}>
                  <Icone nome="sino" tam={22} classe="ouro" /> {estado.cenas.includes('festa') ? 'Ver a festa de novo' : 'Ir para a festa'}
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            )}
            {naManha.map((c) => (
              <li key={c.id}>
                <button onClick={() => ler({ tipo: 'cena', id: c.id })}>
                  <Icone nome="pergaminho" tam={22} classe="eco" /> {c.titulo}
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {noTeatro.length > 0 && (
        <section className="colecao">
          <header className="colecao-avesso" style={{ backgroundImage: `url(${arte('chefe-teatro-ponto')})` }}>
            <div>
              <strong>O pessoal do teatro</strong>
              <span>{noTeatro.length < CENAS_DO_TEATRO.length ? `Continua em um chefe novo, do andar ${CENAS_DO_TEATRO[noTeatro.length].andar} em diante` : 'A peça estreou'}</span>
            </div>
            <b>
              {noTeatro.length}/{CENAS_DO_TEATRO.length}
            </b>
          </header>
          <ul>
            {noTeatro.map((c) => (
              <li key={c.id}>
                <button onClick={() => ler({ tipo: 'cena', id: c.id })}>
                  <Icone nome="pergaminho" tam={22} classe="eco" /> {c.titulo}
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {naEstrada.length > 0 && (
        <section className="colecao">
          <header className="colecao-avesso" style={{ backgroundImage: `url(${arte('cidade-falatorio')})` }}>
            <div>
              <strong>Na estrada</strong>
              <span>{naEstrada.length < CENAS_DA_ESTRADA.length ? 'A primeira noite vencida em cada cidade traz uma conversa' : 'As seis cidades já sabem quem vocês são'}</span>
            </div>
            <b>
              {naEstrada.length}/{CENAS_DA_ESTRADA.length}
            </b>
          </header>
          <ul>
            <li>
              <button onClick={() => abrirPainel('estrada')}>
                <Icone nome="estrada" tam={22} classe="ouro" /> Abrir a estrada
                <Icone nome="direita" tam={18} />
              </button>
            </li>
            {estado.estrada.resposta && (
              <li>
                <button onClick={() => ler({ tipo: 'margem', id: 'margem' })}>
                  <Icone nome="som" tam={22} classe="ouro" /> Ouvir Outra Margem de novo
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            )}
            {naEstrada.map((c) => (
              <li key={c.id}>
                <button onClick={() => ler({ tipo: 'cena', id: c.id })}>
                  <Icone nome="pergaminho" tam={22} classe="eco" /> {c.titulo}
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {recorde > ANDAR_PORTAS && (
        <section className="colecao">
          <header className="colecao-avesso" style={{ backgroundImage: `url(${arte('praca-noite')})` }}>
            <div>
              <strong>O minuto de silêncio</strong>
              <span>{guardado ? 'A cidade dorme de novo' : !final ? 'Começa depois do final da Regente' : noAvesso.length < CENAS_DO_AVESSO.length ? `A conversa segue no chefe do andar ${CENAS_DO_AVESSO[noAvesso.length].andar}` : minutoLiberado(estado) ? 'O Silêncio espera por vocês' : 'Faltam reflexos para sentar com ele'}</span>
            </div>
            <b>
              {noAvesso.length + estado.reflexos.length}/{CENAS_DO_AVESSO.length + REFLEXOS.length}
            </b>
          </header>
          <ul>
            {(guardado || minutoLiberado(estado)) && (
              <li>
                <button onClick={() => ler({ tipo: 'minuto', id: 'minuto' })}>
                  <Icone nome="lua" tam={22} classe="ouro" /> {guardado ? 'Guardar o minuto de novo' : 'Guardar o minuto'}
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            )}
            {noAvesso.map((c) => (
              <li key={c.id}>
                <button onClick={() => ler({ tipo: 'cena', id: c.id })}>
                  <Icone nome="pergaminho" tam={22} classe="eco" /> {c.titulo}
                  <Icone nome="direita" tam={18} />
                </button>
              </li>
            ))}
            {REFLEXOS.map((r) =>
              estado.reflexos.includes(r.heroi) ? (
                <li key={r.heroi}>
                  <button onClick={() => ler({ tipo: 'reflexo', id: r.heroi })}>
                    <Icone nome="eco" tam={22} classe="eco" /> {r.titulo}
                    <Icone nome="direita" tam={18} />
                  </button>
                </li>
              ) : (
                <li key={r.heroi}>
                  <button
                    className="falta"
                    disabled={!final || r.andar > estado.andarMax}
                    onClick={() => {
                      ir(r.andar);
                      fechar();
                    }}
                  >
                    <Icone nome={!final || r.andar > estado.andarMax ? 'cadeado' : 'brilho'} tam={22} /> {r.chefe.nome}, andar {r.andar}
                    {final && r.andar <= estado.andarMax && <span className="ir">Ir</span>}
                  </button>
                </li>
              ),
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
