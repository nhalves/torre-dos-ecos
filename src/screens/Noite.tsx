import { useEffect, useRef, useState } from 'react';
import { arte, prepararArte } from '../arte';
import { Icone } from '../components/Icone';
import { BotaoSom } from '../components/Som';
import { EscolhaDaFrase, TiraDaCidade, vezes } from '../components/PautaDaCidade';
import { Figura, Rosto } from '../components/Retrato';
import { useFocoPreso } from '../components/foco';
import { useVoltarFecha } from '../components/voltar';
import { COMPASSO_CIDADE_S, PAUTA_COMPASSOS, PREMIO_NOITE, RUAS_POR_NOITE } from '../game/config';
import { CIDADE_POR_ID, NOITES } from '../game/data/cidades';
import { FRASE_POR_ID } from '../game/data/frases';
import { HEROI_POR_ID } from '../game/data/herois';
import { MORADOR_POR_ID } from '../game/data/moradores';
import { compassoEscrito, compassoLido, compassoNaRua, pedeARua, lugarDaNoite, metaDaRua, ruaDe, valorNaRua, type Palma } from '../game/estrada';
import type { Noite } from '../game/types';
import { useJogo } from '../store/jogo';
import { posicaoAgora, useNoite } from '../store/noite';

const RESPOSTA: Record<Palma, string> = { perfeita: 'Na hora!', boa: 'Boa!', fora: 'Fora do tempo' };

/** A tela cheia de uma noite em outra cidade. */
export function NoiteNaCidade() {
  const noite = useNoite((s) => s.noite);
  return noite && <Palco n={noite} />;
}

function Palco({ n }: { n: Noite }) {
  const estado = useJogo((s) => s.estado);
  const { parada, pausar, escrever, palma } = useNoite();
  const [compasso, setCompasso] = useState<number | null>(null);
  const [saindo, setSaindo] = useState(false);
  const [resposta, setResposta] = useState<{ tipo: Palma; n: number } | null>(null);
  const ref = useFocoPreso<HTMLDivElement>();
  const def = CIDADE_POR_ID[n.cidade];
  const rua = ruaDe(n);
  const l = lugarDaNoite(estado, n);
  const meta = metaDaRua(n);
  const tocando = n.fase === 'toca' && !parada;
  const casa = n.tocando[compassoLido(n)];
  const heroi = tocando && casa !== '' ? FRASE_POR_ID[casa].heroi : null;
  // entre as ruas a pessoa escreve para a próxima, e é ela que a tira mostra
  const adiante = n.fase === 'oferta' ? lugarDaNoite(estado, { ...n, rua: n.rua + 1 }) : l;
  const agora = (1 + compassoNaRua(l, n.tocando, compassoLido(n), n.voltas).dano) * l.bagagem * (1 + n.palma);
  // até onde o aplauso chega se nada mudar
  const chega = Math.min(1, (n.aplauso + valorNaRua(l, n.escrita, n.voltas) * n.resta) / meta);
  const cheio = n.aplauso / meta;

  useEffect(() => prepararArte([`cidade-${n.cidade}`, `chefe-cidade-${n.cidade}`]), [n.cidade]);
  // a rua nova começa sem nada aberto
  useEffect(() => setCompasso(null), [n.rua, n.fase]);

  const pedirSaida = () => {
    if (n.fase === 'ganhou') return useNoite.getState().sair();
    pausar(true);
    setSaindo(true);
  };
  const ficar = () => {
    setSaindo(false);
    pausar(false);
  };
  useVoltarFecha(!saindo, pedirSaida);
  useVoltarFecha(saindo, ficar);

  const bater = () => {
    if (!tocando) return;
    const tipo = palma();
    setResposta((r) => ({ tipo, n: (r?.n ?? 0) + 1 }));
  };
  const acoes = useRef({ bater, pedirSaida, ficar, saindo, compasso });
  acoes.current = { bater, pedirSaida, ficar, saindo, compasso };
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      const a = acoes.current;
      if (e.code === 'Space' && !e.repeat && !(e.target as HTMLElement).closest('button')) {
        e.preventDefault();
        a.bater();
      } else if (e.key === 'Escape') {
        if (a.saindo) a.ficar();
        else if (a.compasso !== null) setCompasso(null);
        else a.pedirSaida();
      }
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, []);

  return (
    <div ref={ref} tabIndex={-1} className={`noite noite-${n.cidade} fase-${n.fase}`} role="dialog" aria-modal="true" aria-label={`Noite em ${def.nome}`}>
      <div className="noite-fundo" style={{ backgroundImage: `url(${arte(`cidade-${n.cidade}`)})` }} aria-hidden="true" />
      <header className="noite-topo">
        <div className="cresce">
          <h2>{rua.nome}</h2>
          <p>
            {n.amigo ? `${def.nome}, contra a música de ${n.amigo.nome}` : `${def.nome}, ${NOITES[n.qual].nome.toLowerCase()}. Rua ${n.rua + 1} de ${RUAS_POR_NOITE}`}
          </p>
        </div>
        <BotaoSom classe="na-barra" />
        {n.fase === 'toca' && (
          <button className="noite-botao" aria-label={parada ? 'Continuar' : 'Pausar'} onClick={() => pausar(!parada)}>
            <Icone nome={parada ? 'tocar' : 'pausa'} tam={24} />
          </button>
        )}
        <button className="noite-botao" aria-label="Sair da cidade" onClick={pedirSaida}>
          <Icone nome="fechar" tam={24} />
        </button>
      </header>
      <div className="noite-barras">
        <div className="linha-entre">
          <strong>Aplauso</strong>
          <strong className="eco">{Math.floor(cheio * 100)}%</strong>
        </div>
        <div className="barra-aplauso" role="progressbar" aria-label="Aplauso" aria-valuenow={Math.floor(cheio * 100)} aria-valuemin={0} aria-valuemax={100}>
          {n.fase === 'toca' && <i style={{ width: `${chega * 100}%` }} />}
          <span style={{ width: `${cheio * 100}%` }} />
        </div>
        {n.fase === 'toca' && (
          <p className={n.resta < PAUTA_COMPASSOS ? 'acabando' : ''}>
            <Icone nome="lua" tam={16} /> A rua dorme em {Math.ceil(n.resta * COMPASSO_CIDADE_S)} s. {chega >= 1 ? 'Neste ritmo, dá.' : `Neste ritmo, chega a ${Math.floor(chega * 100)}%.`}
          </p>
        )}
      </div>

      <div className="noite-cena" onPointerDown={bater} aria-hidden="true">
        <img key={`${n.cidade}-${n.rua}`} className={`noite-plateia ${cheio > 0.66 || n.fase === 'ganhou' || n.fase === 'oferta' ? 'animada' : ''} ${n.fase === 'perdeu' ? 'dormiu' : ''}`} src={arte(`chefe-cidade-${n.cidade}`)} alt="" draggable={false} />
        <div className="noite-grupo">
          {n.trio.map((h) => (
            <span key={h} className={h === heroi ? 'tocando' : ''}>
              {h === heroi && (
                <b key={`${n.compassos}-${n.palma}`} className={n.palma > 0 ? 'com-palma' : ''}>
                  {vezes(agora)}
                </b>
              )}
              <Figura heroi={h} draggable={false} />
            </span>
          ))}
        </div>
      </div>

      <div className="noite-baixo">
        <TiraDaCidade lugar={adiante} casas={n.escrita} escolhido={compasso} aceso={tocando ? compassoEscrito(n) : null} voltas={n.voltas} aoEscolher={(x) => setCompasso(x === compasso ? null : x)} />
        <div className="noite-vaga">
          {saindo ? (
            <Saida amigo={n.amigo !== null} aoFicar={ficar} />
          ) : compasso !== null && n.fase !== 'ganhou' ? (
            <>
              {n.fase === 'toca' && n.posicao > 0 && <p className="texto-2 aviso-volta">A mudança entra na próxima volta da música.</p>}
              <EscolhaDaFrase lugar={adiante} casas={n.escrita} trio={n.trio} i={compasso} voltas={n.voltas} aoTrocar={escrever} aoFechar={() => setCompasso(null)} />
            </>
          ) : n.fase === 'toca' ? (
            <Tocando n={n} parada={parada} resposta={resposta} aoBater={bater} />
          ) : n.fase === 'oferta' ? (
            <Oferta n={n} />
          ) : n.fase === 'perdeu' ? (
            <Dormiu n={n} />
          ) : (
            <Venceu n={n} />
          )}
        </div>
      </div>
    </div>
  );
}

function Tocando({ n, parada, resposta, aoBater }: { n: Noite; parada: boolean; resposta: { tipo: Palma; n: number } | null; aoBater: () => void }) {
  const anel = useRef<HTMLSpanElement>(null);
  const noite = useRef(n);
  noite.current = n;
  useEffect(() => {
    let raf = 0;
    const quadro = () => {
      const p = posicaoAgora(noite.current, COMPASSO_CIDADE_S);
      if (anel.current) anel.current.style.setProperty('--falta', String(1 - (p - Math.floor(p))));
      raf = requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, []);
  const { gosta } = ruaDe(n);
  return (
    <div className="noite-toca">
      <div className="noite-lado">
        {n.ajudas.length > 0 ? (
          <span className="ajudas" role="img" aria-label={`Ajudando: ${n.ajudas.map((m) => MORADOR_POR_ID[m].nome).join(', ')}`}>
            {n.ajudas.map((m) => (
              <img key={m} src={arte(`morador-${m}`)} alt="" title={MORADOR_POR_ID[m].efeito} />
            ))}
          </span>
        ) : (
          <p>Toque em um compasso para trocar a frase.</p>
        )}
      </div>
      <button className="palma" disabled={parada} aria-label="Bater palma" onPointerDown={aoBater} onKeyDown={(e) => (e.key === 'Enter' || e.code === 'Space') && !e.repeat && (e.preventDefault(), aoBater())}>
        <span ref={anel} className="palma-anel" aria-hidden="true" />
        <Icone nome="palma" tam={38} />
      </button>
      <div className="noite-lado">
        {resposta && !parada ? (
          <p key={resposta.n} className={`palma-resposta ${resposta.tipo}`}>
            {RESPOSTA[resposta.tipo]}
            {resposta.tipo !== 'fora' && n.palma > 0 && <small>+{Math.round(n.palma * 100)}%</small>}
          </p>
        ) : gosta ? (
          <p className="rua-gosta">
            <Rosto heroi={gosta} draggable={false} />
            <span>+50% para {HEROI_POR_ID[gosta].nome} aqui</span>
          </p>
        ) : (
          <p>Bata palma quando o anel fechar.</p>
        )}
      </div>
    </div>
  );
}

function Oferta({ n }: { n: Noite }) {
  const aceitar = useNoite((s) => s.aceitar);
  const estado = useJogo((s) => s.estado);
  const def = CIDADE_POR_ID[n.cidade];
  const prox = def.ruas[n.rua + 1];
  const rende = Math.round((valorNaRua(lugarDaNoite(estado, { ...n, rua: n.rua + 1 }), n.escrita, 1) / pedeARua(n.cidade, n.qual, n.rua + 1)) * 100);
  return (
    <>
      <h3>Quem ajuda daqui para a frente?</h3>
      <div className="ofertas">
        {n.oferta.map((id) => {
          const m = MORADOR_POR_ID[id];
          return (
            <button key={id} onClick={() => aceitar(id)}>
              <img src={arte(`morador-${id}`)} alt="" draggable={false} />
              <span>
                <strong>{m.nome}</strong>
                <span>{m.efeito}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="texto-2">
        A seguir: {prox.nome}.{prox.gosta && ` Lá preferem ${HEROI_POR_ID[prox.gosta].nome}.`} {def.escreve < 8 ? 'A resposta lá é outra. ' : ''}Sua música rende {rende}% do que ela pede, e dá para mudar antes de escolher.
      </p>
    </>
  );
}

function Dormiu({ n }: { n: Noite }) {
  const deNovo = useNoite((s) => s.tentarDeNovo);
  return (
    <div className="noite-fim">
      <h3>{n.amigo ? 'A praça dormiu primeiro' : 'A rua dormiu antes do fim'}</h3>
      <p>
        O aplauso chegou a {Math.floor((n.aplauso / metaDaRua(n)) * 100)}%{n.amigo ? ` do que a música de ${n.amigo.nome} juntou` : ''}. {CIDADE_POR_ID[n.cidade].dica} Toque em um compasso para mudar a música e tente de novo: nada se perdeu.
      </p>
      <button className="botao botao-eco botao-largo" onClick={deNovo}>
        {n.amigo ? 'Tocar na praça de novo' : 'Tocar nesta rua de novo'}
      </button>
    </div>
  );
}

function Venceu({ n }: { n: Noite }) {
  const ganho = useNoite((s) => s.ganho);
  const sair = useNoite((s) => s.sair);
  const def = CIDADE_POR_ID[n.cidade];
  if (n.amigo) {
    return (
      <div className="noite-fim">
        <h3>A praça ficou com a sua</h3>
        <p>A música de vocês juntou mais aplauso que a de {n.amigo.nome} em {def.nome}. Mande seu eco de volta e veja se vem resposta.</p>
        <button className="botao botao-eco botao-largo" onClick={sair}>
          Voltar para a Praça
        </button>
      </div>
    );
  }
  return (
    <div className="noite-fim">
      <h3>{def.nome} não quer ir dormir</h3>
      {ganho?.nova ? (
        <ul>
          <li>
            <Icone nome="espadas" tam={24} />
            <span>
              <strong>O grupo está {PREMIO_NOITE} vezes mais forte na torre</strong>, para sempre.
            </span>
          </li>
          {ganho.primeira && (
            <li>
              <Icone nome="presente" tam={24} />
              <span>
                <strong>{def.costume.nome}.</strong> {def.costume.texto}
              </span>
            </li>
          )}
          {n.qual + 1 < NOITES.length && (
            <li>
              <Icone nome="lua" tam={24} />
              <span>
                <strong>{NOITES[n.qual + 1].nome}</strong> já pode ser tocada.
              </span>
            </li>
          )}
        </ul>
      ) : (
        <p>Esta noite já era de vocês. Desta vez foi só pela música.</p>
      )}
      <button className="botao botao-eco botao-largo" onClick={sair}>
        Voltar para a estrada
      </button>
    </div>
  );
}

function Saida({ amigo, aoFicar }: { amigo: boolean; aoFicar: () => void }) {
  const sair = useNoite((s) => s.sair);
  return (
    <div className="noite-fim">
      <h3>Ir embora agora?</h3>
      <p>{amigo ? 'O desafio continua na Praça.' : 'As ruas desta noite recomeçam da primeira.'} A música que você escreveu fica guardada.</p>
      <div className="linha-botoes">
        <button className="botao botao-sec" onClick={sair}>
          Ir embora
        </button>
        <button className="botao botao-eco" onClick={aoFicar}>
          Continuar tocando
        </button>
      </div>
    </div>
  );
}
