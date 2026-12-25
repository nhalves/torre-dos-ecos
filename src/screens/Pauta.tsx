import { decimal } from '../game/format';
import { useEffect, useState } from 'react';
import { arte } from '../arte';
import { compassoDoEnsaio, ensaiar } from '../audio/som';
import { COR_HEROI } from '../cena/coreografia';
import { Icone } from '../components/Icone';
import { Afinacao } from '../components/Instrumento';
import { Figura, Rosto } from '../components/Retrato';
import { useVoltarFecha } from '../components/voltar';
import { CONCERTO_VIDA, FRASE_NIVEL_MAX, FRASE_REPETIDA_TINIDO, FRASE_RUFO, PAUTAS_GUARDADAS } from '../game/config';
import { DO_GRAVE_AO_AGUDO, FRASE_POR_ID, FRASES, type FraseDef } from '../game/data/frases';
import { HEROI_POR_ID } from '../game/data/herois';
import { PLATEIAS, type PlateiaDef } from '../game/data/plateias';
import { temCostume } from '../game/costumes';
import { andarDaFrase, concertoAtual, compassoDaVez, efeitoNaTorre, forcaDaFrase, musicaToca, pautaDoGrupo, plateiaDoAndar, temPausaAntes, proximoConcerto, valorNaTorre } from '../game/pauta';
import type { Casa, FraseId, GameState } from '../game/types';
import { useJogo } from '../store/jogo';
import './pauta.css';

const vezes = (v: number) => `×${v >= 10 ? Math.round(v) : decimal(v.toFixed(1))}`;

/** A pauta que está na tela: a escolhida, ou a que o grupo escreveria para o próximo concerto. */
function pautaNaTela(s: GameState): readonly Casa[] {
  const { sozinha, pautas, ativa } = s.musica;
  return sozinha ? pautaDoGrupo(s, concertoAtual(s)) : pautas[ativa];
}

/** Os pedidos da plateia, cada um atendido ou não por esta pauta. */
function Pedidos({ plateia, casas }: { plateia: PlateiaDef; casas: readonly Casa[] }) {
  return (
    <ul className="pedidos">
      {plateia.pedidos.map((p) => {
        const ok = p.cumpre(casas);
        return (
          <li key={p.texto} className={ok ? 'ok' : ''} aria-label={`${p.texto}: ${ok ? 'atendido' : 'falta'}`}>
            <Icone nome={ok ? 'ok' : 'fechar'} tam={17} />
            {p.texto}
          </li>
        );
      })}
    </ul>
  );
}

function Concerto({ casas }: { casas: readonly Casa[] }) {
  const agora = useJogo((s) => concertoAtual(s.estado));
  const andar = useJogo((s) => (concertoAtual(s.estado) ? s.estado.andarAtual : proximoConcerto(s.estado).andar));
  const plateia = useJogo((s) => concertoAtual(s.estado) ?? proximoConcerto(s.estado).plateia);
  const sozinha = useJogo((s) => s.estado.musica.sozinha);
  const adaptar = useJogo((s) => s.adaptarPauta);
  const desfazer = useJogo((s) => s.desfazerPauta);
  const temAntes = useJogo((s) => s.pautaAntes !== null);
  const falta = !sozinha && plateia.pedidos.some((p) => !p.cumpre(casas));
  return (
    <section className="proximo-concerto">
      <img src={arte(plateia.chefe.arte)} alt="" />
      <div className="cresce">
        <h3>
          {plateia.nome} <small>{agora ? 'ouvindo agora' : `andar ${andar}`}</small>
        </h3>
        {sozinha ? <p className="texto-2">O grupo muda a música sozinho para agradar.</p> : <Pedidos plateia={plateia} casas={casas} />}
      </div>
      {(falta || temAntes) && (
        <div className="concerto-ajuste">
          <p className="texto-2">{falta ? `Sem atender o pedido, o aplauso cresce ${CONCERTO_VIDA} vezes mais devagar.` : 'Pauta adaptada ao pedido.'}</p>
          <button className="botao botao-sec" onClick={falta ? adaptar : desfazer}>
            {falta ? 'Adaptar' : 'Desfazer'}
          </button>
        </div>
      )}
    </section>
  );
}

function Compasso({ c, i, escolhido, tocando, aoEscolher }: { c: Casa; i: number; escolhido: boolean; tocando: boolean; aoEscolher: () => void }) {
  const def = c === '' ? null : FRASE_POR_ID[c];
  return (
    <button
      className={`casa-pauta ${escolhido ? 'escolhido' : ''} ${tocando ? 'tocando' : ''} ${def ? '' : 'pausa'}`}
      // a nota sobe na pauta com a altura do instrumento
      style={{ '--altura': def ? DO_GRAVE_AO_AGUDO.indexOf(def.heroi) : 2.5, '--cor': def ? COR_HEROI[def.heroi] : undefined } as React.CSSProperties}
      aria-pressed={escolhido}
      aria-label={`Compasso ${i + 1}: ${def ? `${def.nome}, de ${HEROI_POR_ID[def.heroi].nome}` : 'pausa'}`}
      onClick={aoEscolher}
    >
      <span className="nota">{def && <Rosto heroi={def.heroi} draggable={false} />}</span>
      <span className="compasso-nome">{def ? def.nome : 'Pausa'}</span>
    </button>
  );
}

/** O que o compasso escolhido faz, com a força que ele tem ali. */
function Detalhe({ casas, i }: { casas: readonly Casa[]; i: number }) {
  const estado = useJogo((s) => s.estado);
  const niveis = estado.musica.frases;
  const id = casas[i];
  const { dano } = efeitoNaTorre(estado, casas, i);
  if (id === '') {
    const seguinte = casas[(i + 1) % casas.length];
    return (
      <div className="frase-detalhe">
        <h3>
          Pausa <small>compasso {i + 1}</small>
        </h3>
        <p>{temCostume(estado, 'outramargem') ? `Alguém de Outra Margem responde: ${vezes(1 + dano)} de dano aqui dentro.` : dano > 0 ? `O vidro ainda soa: ${vezes(1 + dano)} de dano aqui dentro.` : 'Ninguém toca, e o grupo luta com a força normal.'}</p>
        <p className="texto-2">{seguinte === '' ? 'A frase que vier depois do silêncio vale o dobro.' : `${FRASE_POR_ID[seguinte].nome}, logo depois, vale ${seguinte === 'marcha' ? 'o triplo' : 'o dobro'}.`}</p>
      </div>
    );
  }
  const def = FRASE_POR_ID[id];
  const depoisDePausa = temPausaAntes(casas, i);
  const depoisDoRufo = casas[(i + casas.length - 1) % casas.length] === 'rufo';
  const repetida = casas.filter((c) => c === id).length > 1;
  return (
    <div className="frase-detalhe">
      <h3>
        {def.nome} <small>compasso {i + 1}</small>
        <span className="frase-dano">{vezes(1 + dano)} de dano</span>
      </h3>
      <p>{def.efeito(forcaDaFrase(casas, i, niveis))}</p>
      <p className="texto-2">{def.lugar}</p>
      {(depoisDePausa || depoisDoRufo || repetida) && (
        <p className="frase-ajustes">
          {depoisDePausa && <span className="positivo">Veio depois de uma pausa: {id === 'marcha' ? 'triplo' : 'dobro'} da força</span>}
          {depoisDoRufo && <span className="positivo">Veio depois do Rufo: +{Math.round(FRASE_RUFO * 100)}% de força</span>}
          {repetida && <span className="negativo">Repetida na pauta: {casas.includes('tinido') ? `${Math.round(FRASE_REPETIDA_TINIDO * 100)}%` : 'metade'} da força</span>}
        </p>
      )}
    </div>
  );
}

function Frase({ def, nivel, atual, parada, aoEscolher }: { def: FraseDef; nivel: number; atual: boolean; parada: boolean; aoEscolher: () => void }) {
  if (nivel === 0) {
    return (
      <div className="frase falta">
        <Rosto heroi={def.heroi} />
        <span>
          <strong>{def.nome}</strong>
          <small>
            <Icone nome="cadeado" tam={14} /> Andar {andarDaFrase(def.id)}
          </small>
        </span>
      </div>
    );
  }
  return (
    <button className={`frase ${atual ? 'atual' : ''}`} style={{ '--cor': COR_HEROI[def.heroi] } as React.CSSProperties} aria-pressed={atual} disabled={parada} onClick={aoEscolher}>
      <Rosto heroi={def.heroi} />
      <span>
        <strong>{def.nome}</strong>
        <small>{def.resumo}</small>
        <Afinacao nivel={nivel} />
      </span>
    </button>
  );
}

/** Qual compasso acende: o do ensaio, ou o da luta se for esta mesma música. */
function useCompassoAceso(casas: readonly Casa[]): number | null {
  const daLuta = useJogo((s) => (musicaToca(s.estado) && casas.every((c, i) => c === s.estado.musica.tocando[i]) ? compassoDaVez(s.estado) : null));
  const [ensaio, setEnsaio] = useState<number | null>(null);
  useEffect(() => {
    const t = window.setInterval(() => setEnsaio(compassoDoEnsaio()), 80);
    return () => window.clearInterval(t);
  }, []);
  return ensaio ?? daLuta;
}

export function Pauta() {
  const estado = useJogo((s) => s.estado);
  const escrever = useJogo((s) => s.escreverPauta);
  const escolher = useJogo((s) => s.escolherPauta);
  const [i, setI] = useState(0);
  const { musica } = estado;
  const casas = pautaNaTela(estado);
  const aceso = useCompassoAceso(casas);
  const trocar = (c: Casa) => {
    if (casas[i] !== c) escrever(musica.ativa, casas.map((x, j) => (j === i ? c : x)));
  };
  return (
    <>
      <div className="seletor" role="group" aria-label="Qual pauta toca">
        {Array.from({ length: PAUTAS_GUARDADAS }, (_, n) => (
          <button key={n} className={!musica.sozinha && musica.ativa === n ? 'ativo' : ''} aria-pressed={!musica.sozinha && musica.ativa === n} aria-label={`Pauta ${n + 1}`} onClick={() => escolher(n)}>
            {n === 0 ? 'Pauta 1' : n + 1}
          </button>
        ))}
        <button className={`do-grupo ${musica.sozinha ? 'ativo' : ''}`} aria-pressed={musica.sozinha} onClick={() => escolher('grupo')}>
          O grupo escreve
        </button>
      </div>
      <Concerto casas={casas} />
      <div className="pergaminho" role="group" aria-label="Os oito compassos">
        {casas.map((c, n) => (
          <Compasso key={n} c={c} i={n} escolhido={n === i} tocando={n === aceso} aoEscolher={() => setI(n)} />
        ))}
      </div>
      <div className="pauta-lado">
        <Detalhe casas={casas} i={i} />
        {musica.sozinha && <p className="pauta-aviso">Para escrever a sua, escolha uma das três pautas ali em cima.</p>}
        <div className="frases" role="group" aria-label={`Trocar o compasso ${i + 1}`}>
          <button className={`frase silencio ${casas[i] === '' ? 'atual' : ''}`} aria-pressed={casas[i] === ''} disabled={musica.sozinha} onClick={() => trocar('')}>
            <i aria-hidden="true" />
            <span>
              <strong>Pausa</strong>
              <small>Dobra a frase seguinte</small>
            </span>
          </button>
          {/* as que faltam ficam no fim, na ordem em que as plateias ensinam */}
          {[...FRASES.filter((f) => musica.frases[f.id] > 0), ...FRASES.filter((f) => musica.frases[f.id] === 0).sort((a, b) => andarDaFrase(a.id) - andarDaFrase(b.id))].map((f) => (
            <Frase key={f.id} def={f} nivel={musica.frases[f.id]} atual={casas[i] === f.id} parada={musica.sozinha} aoEscolher={() => trocar(f.id)} />
          ))}
        </div>
        <p className="texto-2">Cada concerto vencido de novo afina {musica.daCidade.length > 0 ? 'duas frases' : 'uma frase'} da pauta, até {FRASE_NIVEL_MAX}. Quem mexe na música ouve a mudança na volta seguinte.</p>
      </div>
    </>
  );
}

export function RodapePauta() {
  const estado = useJogo((s) => s.estado);
  const [ouvindo, setOuvindo] = useState(false);
  const casas = pautaNaTela(estado);
  const chave = casas.join();
  const mudo = estado.configuracoes.volumeMusica <= 0;
  useEffect(() => {
    if (ouvindo) ensaiar(chave.split(',') as Casa[]);
  }, [ouvindo, chave]);
  useEffect(() => (ouvindo ? () => ensaiar(null) : undefined), [ouvindo]);
  return (
    <>
      <div className="pauta-media">
        <strong>{vezes(valorNaTorre(estado, casas))}</strong> de dano, na média
      </div>
      <button
        className="botao botao-eco cresce"
        disabled={mudo}
        aria-pressed={ouvindo}
        onClick={() => setOuvindo(!ouvindo)}
      >
        <Icone nome={mudo ? 'mudo' : ouvindo ? 'pausa' : 'som'} tam={20} /> {mudo ? 'Música desligada' : ouvindo ? 'Parar' : 'Ouvir a música'}
      </button>
    </>
  );
}

/** O primeiro concerto para cada plateia: ela ensina uma frase, e a outra vem depois. */
export function ConcertoGanho({ andar }: { andar: number }) {
  const plateia = plateiaDoAndar(andar);
  const falta = useJogo((s) => plateia?.ensina[1] !== undefined && s.estado.musica.frases[plateia.ensina[1]] === 0);
  if (!plateia) return null;
  return <FraseNova plateia={plateia} id={plateia.ensina[0]} titulo="De pé!" texto="Uma frase nova, presente da plateia" depois={falta ? `Alguém daqui ainda alcança vocês no andar ${andarDaFrase(plateia.ensina[1])}, com mais uma.` : ''} />;
}

/** Alguém da plateia veio atrás do grupo com a frase que faltava. */
export function SegundaFrase({ id }: { id: FraseId }) {
  const plateia = PLATEIAS.find((p) => p.ensina.includes(id));
  if (!plateia) return null;
  return <FraseNova plateia={plateia} id={id} titulo="Esperem!" texto={`${plateia.nome}: faltou ensinar esta`} depois="" />;
}

function FraseNova({ plateia, id, titulo, texto, depois }: { plateia: PlateiaDef; id: FraseId; titulo: string; texto: string; depois: string }) {
  const fechar = useJogo((s) => s.fecharLeitura);
  const abrir = useJogo((s) => s.abrirPainel);
  useVoltarFecha(true, fechar);
  const def = FRASE_POR_ID[id];
  return (
    <div className="modal-fundo achado" onClick={fechar}>
      <div className="achado-carta concerto-carta" role="dialog" aria-modal="true" aria-labelledby="concerto-titulo" onClick={(e) => e.stopPropagation()}>
        <span className="achado-luz" aria-hidden="true" />
        <img className="concerto-plateia" src={arte(plateia.chefe.arte)} alt="" />
        <h2 id="concerto-titulo">{titulo}</h2>
        <p className="instrumento-dono">{texto}</p>
        <div className="concerto-frases">
          <div style={{ '--cor': COR_HEROI[def.heroi] } as React.CSSProperties}>
            <Figura heroi={def.heroi} />
            <div>
              <strong>{def.nome}</strong>
              <p>{def.efeito(1)}</p>
            </div>
          </div>
        </div>
        {depois && <p className="texto-2">{depois}</p>}
        <div className="achado-acoes">
          <button className="botao botao-sec" onClick={fechar}>
            Depois
          </button>
          <button
            autoFocus
            className="botao botao-eco cresce"
            onClick={() => {
              fechar();
              abrir('pauta');
            }}
          >
            Escrever na pauta
          </button>
        </div>
      </div>
    </div>
  );
}
