import { localDoIdioma } from '../idioma';
import { useEffect, useRef, useState } from 'react';
import { arte } from '../arte';
import { compassoDoEnsaio, ensaiar } from '../audio/som';
import { Icone } from '../components/Icone';
import { Tira } from '../components/Tira';
import { Painel } from '../components/Painel';
import { EditorDaCidade } from '../components/PautaDaCidade';
import { Rosto } from '../components/Retrato';
import { NOITES_POR_CIDADE, PREMIO_NOITE, RUAS_POR_NOITE, TRIO } from '../game/config';
import { multEstrada, noitesVencidas } from '../game/costumes';
import { CARTA_DA_ESTRADA } from '../game/data/cenas-estrada';
import { CIDADE_POR_ID, CIDADES, NOITES, type CidadeDef } from '../game/data/cidades';
import { HEROI_POR_ID, IDS_HEROIS } from '../game/data/herois';
import { andarDaCidade, aplausoDoAmigo, bagagem, cidadeAberta, cidadeEsperando, estradaAberta, lida, limpar, musicaDoTrio, naEscrita, noiteDaVez, pedeARua, tamanhoDaMusica, trioSugerido, valorNaRua, type Lugar } from '../game/estrada';
import type { Amigo, Casa, CidadeId, HeroiId } from '../game/types';
import { useEstado, useJogo } from '../store/jogo';
import { useNoite } from '../store/noite';

/** Porta da estrada, na Vila. */
export function EntradaEstrada() {
  const aberta = useEstado(estradaAberta);
  const espera = useEstado(cidadeEsperando);
  const noites = useEstado(noitesVencidas);
  const abrir = useJogo((s) => s.abrirPainel);
  if (!aberta) return null;
  return (
    <button className="vila-expedicoes vila-estrada" onClick={() => abrir('estrada')}>
      <Icone nome="estrada" tam={24} />
      <span>
        A estrada
        <small>{espera ? `Carta de ${espera.nome}` : `${noites} de ${CIDADES.length * NOITES_POR_CIDADE} noites`}</small>
      </span>
      {espera && <span className="bolinha" />}
    </button>
  );
}

export function Estrada({ aoFechar }: { aoFechar: () => void }) {
  const [cidade, setCidade] = useState<CidadeId | null>(null);
  const { desafio, desafiar } = useNoite();
  const amigo = useEstado((s) => s.praca.amigos.find((a) => a.id === desafio) ?? null);
  // fechar o painel também desiste do desafio
  useEffect(() => () => useNoite.setState({ desafio: null }), []);
  const vista = useEstado((s) => s.cenas.includes(CARTA_DA_ESTRADA));
  const verCena = useJogo((s) => s.verCena);
  useEffect(() => {
    if (!vista) verCena(CARTA_DA_ESTRADA);
  }, [vista, verCena]);
  if (amigo?.noite) return <Preparo key={amigo.id} def={CIDADE_POR_ID[amigo.noite.cidade]} amigo={amigo} aoVoltar={() => desafiar(null)} aoFechar={aoFechar} />;
  if (cidade) return <Preparo key={cidade} def={CIDADE_POR_ID[cidade]} aoVoltar={() => setCidade(null)} aoFechar={aoFechar} />;
  return (
    <Painel titulo="A estrada" aoFechar={aoFechar} classe="painel-estrada">
      <MapaDaEstrada aoEntrar={setCidade} />
    </Painel>
  );
}

function MapaDaEstrada({ aoEntrar }: { aoEntrar: (id: CidadeId) => void }) {
  const estado = useJogo((s) => s.estado);
  const venceu = noitesVencidas(estado);
  const espera = cidadeEsperando(estado);
  const ler = useJogo((s) => s.ler);
  const lista = useRef<HTMLOListElement>(null);
  // com seis paradas, abre já na que tem carta
  useEffect(() => {
    lista.current?.querySelector('.espera')?.scrollIntoView({ block: 'center' });
  }, []);
  const margem = estado.estrada.noites.outramargem > 0;
  return (
    <>
      {margem && (
        <button className="margem-convite" style={{ backgroundImage: `url(${arte('margem')})` }} onClick={() => ler({ tipo: 'margem', id: 'margem' })}>
          <Icone nome="som" tam={24} />
          <span>
            <strong>{estado.estrada.resposta ? 'Ouvir Outra Margem de novo' : 'Outra Margem quer tocar para vocês'}</strong>
          </span>
        </button>
      )}
      <p>Sua música chegou às cidades antes de vocês. Três heróis vão tocar lá, e os outros seguem na torre.</p>
      <p className="estrada-forca">
        <Icone nome="espadas" tam={22} />
        <span>
          {venceu === 0 ? `Cada noite vencida deixa o grupo ${PREMIO_NOITE} vezes mais forte na torre.` : <><strong>×{multEstrada(estado).toLocaleString(localDoIdioma())} de dano na torre</strong> por {venceu} {venceu === 1 ? 'noite vencida' : 'noites vencidas'}. Cada noite nova multiplica por {PREMIO_NOITE}.</>}
        </span>
      </p>
      <ol ref={lista} className="mapa-estrada">
        {CIDADES.map((c) => {
          const aberta = cidadeAberta(estado, c.id);
          const n = estado.estrada.noites[c.id];
          return (
            <li key={c.id}>
              <button className={`parada ${aberta ? '' : 'fechada'} ${espera?.id === c.id ? 'espera' : ''}`} disabled={!aberta} onClick={() => aoEntrar(c.id)}>
                <span className="parada-foto" style={{ backgroundImage: `url(${arte(`cidade-${c.id}`)})` }}>
                  {!aberta && <Icone nome="cadeado" tam={26} />}
                </span>
                <span className="parada-nome">
                  <strong>{c.nome}</strong>
                  <span>{aberta ? c.jeito : `Escreve quando seu recorde chegar ao andar ${andarDaCidade(c.id)}`}</span>
                  {aberta && <Luas n={n} />}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {venceu > 0 && (
        <section>
          <h3 className="titulo-secao">Costumes que vieram para casa</h3>
          <ul className="costumes">
            {CIDADES.filter((c) => estado.estrada.noites[c.id] > 0).map((c) => (
              <li key={c.id}>
                <strong>{c.costume.nome}</strong> {c.costume.texto}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** Uma lua por noite, acesa quando vencida. */
function Luas({ n }: { n: number }) {
  return (
    <span className="luas" role="img" aria-label={`${n} de ${NOITES_POR_CIDADE} noites vencidas`}>
      {NOITES.map((x, i) => (
        <Icone key={x.nome} nome="lua" tam={18} classe={i < n ? 'cheia' : ''} />
      ))}
    </span>
  );
}

function Preparo({ def, amigo, aoVoltar, aoFechar }: { def: CidadeDef; amigo?: Amigo; aoVoltar: () => void; aoFechar: () => void }) {
  const estado = useJogo((s) => s.estado);
  const guardar = useJogo((s) => s.prepararCidade);
  const comecar = useNoite((s) => s.comecar);
  const vencidas = estado.estrada.noites[def.id];
  const [qual, setQual] = useState(() => noiteDaVez(estado, def.id));
  const [trio, setTrio] = useState<HeroiId[]>(() => trioSugerido(estado, def.id));
  const [casas, setCasas] = useState<Casa[]>(() => {
    const antes = estado.estrada.musicas[def.id];
    return antes.length === tamanhoDaMusica(def.id) ? limpar(estado, def.id, trio, antes) : musicaDoTrio(estado, def.id, trio);
  });
  const praca = RUAS_POR_NOITE - 1;
  const [rua, setRua] = useState(amigo ? praca : 0);
  const [ouvindo, setOuvindo] = useState(false);
  const mudo = estado.configuracoes.volumeMusica <= 0;
  const chave = casas.join();
  const aceso = useCompassoLido(ouvindo, def);
  useEffect(() => {
    if (ouvindo) ensaiar(lida({ cidade: def.id, resposta: def.ruas[rua].resposta }, chave.split(',') as Casa[]));
  }, [ouvindo, chave, def, rua]);
  useEffect(() => (ouvindo ? () => ensaiar(null) : undefined), [ouvindo]);

  const lugarNa = (n: number): Lugar => ({ cidade: def.id, gosta: def.ruas[n].gosta, resposta: def.ruas[n].resposta, ajudas: [], bagagem: amigo ? 1 : bagagem(estado, trio) });
  const doAmigo = amigo?.noite ? aplausoDoAmigo(estado, amigo.noite) : 0;
  const rende = (n: number) => amigo ? aplausoDoAmigo(estado, { cidade: def.id, trio, musica: casas }) / doAmigo : valorNaRua(lugarNa(n), casas, 1) / pedeARua(def.id, qual, n);
  const mudar = (t: HeroiId[], c: Casa[]) => {
    setTrio(t);
    setCasas(c);
    guardar(def.id, t, c);
  };
  const trocarHeroi = (h: HeroiId) => {
    if (trio.includes(h)) return;
    const novo = [...trio.slice(1), h];
    mudar(novo, limpar(estado, def.id, novo, casas));
  };
  const aqui = rende(rua);
  const ocupado = estado.camaras.luta !== null || estado.tentativa !== null;
  return (
    <Painel
      titulo={
        <span className="titulo-cidade">
          <button className="painel-fechar" aria-label={amigo ? 'Voltar para a Praça' : 'Voltar para o mapa'} onClick={aoVoltar}>
            <Icone nome="voltar" tam={24} />
          </button>
          {def.nome}
        </span>
      }
      aoFechar={aoFechar}
      classe="painel-estrada painel-cidade"
      rodape={
        <>
          <button className="botao botao-sec" disabled={mudo} aria-pressed={ouvindo} aria-label={ouvindo ? 'Parar a música' : 'Ouvir como a cidade ouve'} onClick={() => setOuvindo(!ouvindo)}>
            <Icone nome={mudo ? 'mudo' : ouvindo ? 'pausa' : 'som'} tam={22} /> {ouvindo ? 'Parar' : 'Ouvir'}
          </button>
          <button className="botao botao-eco cresce" disabled={ocupado} onClick={() => comecar(def.id, qual, trio, casas)}>
            {ocupado ? 'Termine a câmara primeiro' : amigo ? `Tocar na ${def.ruas[praca].nome}` : 'Começar a noite'}
          </button>
        </>
      }
    >
      <div className="cidade-foto" style={{ backgroundImage: `url(${arte(`cidade-${def.id}`)})` }}>
        <img src={arte(`chefe-cidade-${def.id}`)} alt="" />
      </div>
      <p className="cidade-regra">
        <strong>{def.regra}</strong> {def.dica}
      </p>
      {amigo?.noite && (
        <section className="do-amigo">
          <h3 className="titulo-secao">A música de {amigo.nome}</h3>
          <Tira casas={def.escreve < 8 ? lida({ cidade: def.id }, amigo.noite.musica) : amigo.noite.musica} vez={null} />
          <p className="texto-2">Vocês tocam só na praça, sem classes nem relíquias. Para ficar com a noite, junte mais aplauso do que esta música juntou.</p>
        </section>
      )}
      {!amigo && vencidas === 0 && <blockquote className="cidade-carta">{def.carta}</blockquote>}

      {!amigo && (
        <>
          <div className="seletor seletor-noites" role="group" aria-label="Qual noite">
            {NOITES.map((n, i) => (
              <button key={n.nome} className={i === qual ? 'ativo' : ''} aria-pressed={i === qual} disabled={i > vencidas} onClick={() => setQual(i)}>
                <Icone nome={i < vencidas ? 'ok' : i > vencidas ? 'cadeado' : 'lua'} tam={18} /> {n.nome}
              </button>
            ))}
          </div>
          <p className="texto-2">
            {NOITES[qual].texto} {qual < vencidas ? 'Já vencida: tocar de novo é só por gosto.' : `Prêmio: o grupo fica ${PREMIO_NOITE} vezes mais forte na torre${vencidas === 0 ? ` e aprende um costume. ${def.costume.texto}` : '.'}`}
          </p>
        </>
      )}

      <h3 className="titulo-secao">Quem vai</h3>
      <div className="trio" role="group" aria-label={`Escolha ${TRIO} heróis`}>
        {IDS_HEROIS.map((h) => (
          <button key={h} className={trio.includes(h) ? 'vai' : ''} aria-pressed={trio.includes(h)} onClick={() => trocarHeroi(h)}>
            <Rosto heroi={h} draggable={false} />
            {HEROI_POR_ID[h].nome}
          </button>
        ))}
      </div>
      <p className="texto-2">Tocar em outro herói troca pelo que está há mais tempo no trio. {!amigo && <>Nível, equipamento e afinação ficam em casa. Classes e relíquias viajam: +{Math.round((bagagem(estado, trio) - 1) * 100)}% de aplauso.</>}</p>

      <div className="linha-entre">
        <h3 className="titulo-secao">A música da noite</h3>
        <button className="botao botao-sec" onClick={() => mudar(trio, musicaDoTrio(estado, def.id, trio))}>
          O grupo escreve
        </button>
      </div>
      {amigo ? (
        <p className="rua-detalhe">
          <strong>Sem palmas, a sua junta {Math.round(aqui * 100)}% do aplauso que a de {amigo.nome} juntou.</strong> {aqui >= 1 ? 'Já basta.' : 'As palmas ajudam: cada uma na hora vale +25%.'}
        </p>
      ) : (
        <>
          <div className="ruas" role="group" aria-label="As cinco ruas da noite">
            {def.ruas.map((r, i) => {
              const ok = rende(i) >= 1;
              return (
                <button key={r.nome} className={`${i === rua ? 'ativo' : ''} ${ok ? 'ok' : ''}`} aria-pressed={i === rua} aria-label={`${r.nome}. ${r.gosta ? `Prefere ${HEROI_POR_ID[r.gosta].nome}.` : 'Sem preferência.'} A música rende ${Math.round(rende(i) * 100)}% do que ela pede.`} onClick={() => setRua(i)}>
                  {r.gosta ? <Rosto heroi={r.gosta} draggable={false} /> : <Icone nome="bandeira" tam={26} />}
                  <b>{Math.round(rende(i) * 100)}%</b>
                </button>
              );
            })}
          </div>
          <p className="rua-detalhe">
            <strong>{def.ruas[rua].nome}.</strong> {def.ruas[rua].gosta ? `Aplaude 50% mais as frases de ${HEROI_POR_ID[def.ruas[rua].gosta].nome}.` : 'A praça ouve a noite inteira de uma vez.'} {aqui >= 1 ? 'A música já basta aqui.' : def.escreve < 8 && rua > 0 ? 'Aqui a resposta é outra: entre uma rua e a seguinte, reescreva os seus compassos.' : rua === 0 ? 'Ainda falta: as palmas ajudam, mas melhore a música antes de ir.' : 'O que falta pode vir das palmas e de quem oferecer ajuda no caminho.'}
          </p>
        </>
      )}
      <EditorDaCidade lugar={lugarNa(rua)} casas={casas} trio={trio} aceso={aceso} aoTrocar={(c) => mudar(trio, c)} />
    </Painel>
  );
}

/** Qual compasso escrito soa no ensaio. */
function useCompassoLido(ouvindo: boolean, def: CidadeDef): number | null {
  const [i, setI] = useState<number | null>(null);
  useEffect(() => {
    if (!ouvindo) return setI(null);
    const t = window.setInterval(() => {
      const n = compassoDoEnsaio();
      setI(n === null ? null : naEscrita(def.id, n));
    }, 80);
    return () => window.clearInterval(t);
  }, [ouvindo, def]);
  return i;
}
