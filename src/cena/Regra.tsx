import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icone } from '../components/Icone';
import { Rosto } from '../components/Retrato';
import { ACORDADO_S, CALOR_MAX, CALOR_PENALIDADE, HORA_DA_MANHA, MARE_FASE_S, MELODIA_ESPERA_S, SONO_MULT, TEMPO_FASE_S } from '../game/config';
import { HEROI_POR_ID, IDS_HEROIS } from '../game/data/herois';
import { REGRA_CURTA, TEMAS, type RegraId } from '../game/data/temas';
import { MANIA_POR_ID } from '../game/data/manias';
import { maniaViva } from '../game/manias';
import { memoriaAqui } from '../game/memorias';
import { naEncruzilhada, naPorta } from '../game/portas';
import { cochilando, mareCheia, naMare, nivelCalor, regrasDoAndar, temRegra, tempoArrasta, tempoCorre } from '../game/regras';
import { janelasAbertas } from '../game/manha';
import { horaDaManha, lugarDoAvesso, momentoDoDia } from '../game/monstros';
import type { HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';
import { TECLAS_SINO } from '../useAtalhos';

/** Ao entrar em outra região: o nome dela e a regra que vale ali. No Avesso, também quando o par de regras muda. */
export function AnuncioRegiao({ regiao, chefe }: { regiao: number; chefe: boolean }) {
  const regras = useJogo((s) => regrasDoAndar(s.estado.andarAtual).join(' '));
  const calado = useJogo((s) => naPorta(s.estado, 'poco') || naEncruzilhada(s.estado));
  const lendo = useJogo((s) => s.leitura !== null);
  const anunciar = useJogo((s) => s.anunciar);
  // no Avesso, cada lugar novo se apresenta pelo nome, com as regras embaixo
  const nome = useJogo((s) => lugarDoAvesso(s.estado.andarAtual)?.nome ?? '');
  const nomeDito = useRef(nome);
  const lugar = `${regiao} ${regras}`;
  const anterior = useRef(lugar);
  const [mostrar, setMostrar] = useState('');
  useEffect(() => {
    // no Poço das vozes as regras não valem, e na encruzilhada quem fala são as portas
    // com uma conversa aberta o nome espera, e aparece inteiro quando ela fecha
    if (calado || lendo || anterior.current === lugar) {
      setMostrar('');
      return;
    }
    // depois que o chefe terminar de cair, ou a plateia de aplaudir
    const espera = Math.max(0, useJogo.getState().estado.combate.espera) * 1000;
    anunciar(true);
    const entra = window.setTimeout(() => setMostrar(lugar), espera);
    const sai = window.setTimeout(() => {
      anterior.current = lugar;
      nomeDito.current = nome;
      setMostrar('');
      anunciar(false);
    }, espera + 5200);
    return () => {
      anunciar(false);
      window.clearTimeout(entra);
      window.clearTimeout(sai);
    };
  }, [lugar, nome, calado, lendo, anunciar]);
  if (!mostrar || chefe) return null;
  const [indice, ...ids] = mostrar.split(' ');
  const t = TEMAS[Number(indice)];
  const par = ids.length > 1 ? ids.map((id, i) => (i === 0 ? REGRA_CURTA[id as RegraId] : REGRA_CURTA[id as RegraId].charAt(0).toLowerCase() + REGRA_CURTA[id as RegraId].slice(1))).join(' e ') : '';
  const chegou = nome !== '' && nome !== nomeDito.current;
  return (
    <div className={`anuncio-regiao ${ids.length > 1 ? 'dupla' : ''}`} role="status">
      <strong>{chegou ? nome : par || t.nome}</strong>
      {t.regra && <span>{chegou && par ? par : t.regra.texto}</span>}
    </div>
  );
}

export const NOMES_SINO = ['Sino grave', 'Sino médio', 'Sino agudo'];

/** Os três sinos soltos do Céu Partido e a melodia pedida. */
export function Sinos() {
  const ativo = useJogo((s) => temRegra(s.estado, 'melodia'));
  const { melodia, melodiaFeitas, melodiaEspera } = useJogo((s) => s.estado.combate);
  const tocar = useJogo((s) => s.tocarSino);
  if (!ativo) return null;
  const esperando = melodiaEspera > 0;
  return (
    <div className={`sinos ${esperando ? 'esperando' : ''}`}>
      <div className="pauta" aria-hidden="true">
        {esperando ? (
          <span className="pauta-espera" style={{ transform: `scaleX(${1 - melodiaEspera / MELODIA_ESPERA_S})` }} />
        ) : (
          melodia.map((n, i) => <span key={i} className={`nota n${n} ${i < melodiaFeitas ? 'tocada' : ''} ${i === melodiaFeitas ? 'agora' : ''}`} />)
        )}
      </div>
      <div className="sinos-linha">
        {NOMES_SINO.map((nome, i) => (
          <button
            key={nome}
            className={`sino-solto n${i} ${!esperando && melodia[melodiaFeitas] === i ? 'proximo' : ''}`}
            aria-label={nome}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.currentTarget.firstElementChild?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(0)' }], { duration: 380, easing: 'ease-out' });
              tocar(i);
            }}
            onClick={(e) => {
              if (e.detail === 0) tocar(i);
            }}
          >
            <Icone nome="sino" tam={34 - i * 5} />
            <kbd>{TECLAS_SINO[i]}</kbd>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Fragmento de história brilhando no andar. */
export function BrilhoMemoria({ topo }: { topo: number }) {
  const memoria = useJogo((s) => memoriaAqui(s.estado)?.id ?? null);
  const recolher = useJogo((s) => s.recolherMemoria);
  // até a primeira ser lida, o pergaminho diz o que é
  const primeira = useJogo((s) => s.estado.memorias.length === 0);
  if (!memoria) return null;
  const lado = memoria.charCodeAt(memoria.length - 1) % 2 ? 'esq' : 'dir';
  return (
    <button className={`brilho-memoria ${lado}`} style={{ top: topo }} aria-label="Ler a memória que o grupo achou" data-dica="Um pedaço da história da torre. Completar uma região dá um bônus para sempre" onClick={recolher}>
      <Icone nome="pergaminho" tam={24} />
      <span>{primeira ? 'Ler a memória' : 'Memória'}</span>
    </button>
  );
}

/** Embaixo da vida, o que cada regra está fazendo agora: uma etiqueta por regra. */
export function SituacaoRegra() {
  const estado = useJogo((s) => s.estado);
  const c = estado.combate;
  if (c.aviso > 0 || c.atordoado > 0 || c.escudo > 0) return null;
  const mania = maniaViva(c);
  const etiquetas = [
    mania !== '' && (
      <Etiqueta key="mania" tom={`mania-${mania}`} passou={1 - c.maniaResta / c.maniaTotal}>
        <Icone nome={MANIA_POR_ID[mania].icone} tam={18} /> {MANIA_POR_ID[mania].nome}: {MANIA_POR_ID[mania].pede}
      </Etiqueta>
    ),
    c.sumido > 0 && <Etiqueta key="sumir" tom="ruim">Sumiu! Espere ele voltar</Etiqueta>,
    c.exposto > 0 && <Etiqueta key="sumir" tom="bom">Desprevenido: dano em dobro</Etiqueta>,
    temRegra(estado, 'tempo') && <Tempo key="tempo" corre={tempoCorre(estado)} passou={(c.tempo % TEMPO_FASE_S) / TEMPO_FASE_S} chefe={c.chefeTempoRestante !== null} />,
    temRegra(estado, 'mare') && <SituacaoMare key="mare" passou={(c.mare % MARE_FASE_S) / MARE_FASE_S} />,
    temRegra(estado, 'sono') &&
      (cochilando(estado) ? (
        <Etiqueta key="sono" tom="bom">
          <Icone nome="ampulheta" tam={18} /> Cochilando: dano ×{SONO_MULT}
        </Etiqueta>
      ) : (
        <Etiqueta key="sono" tom="ruim" passou={1 - c.acordado / ACORDADO_S}>
          Acordou! Toque só no anel
        </Etiqueta>
      )),
    nivelCalor(c) > 0 && <Calor key="calor" nivel={nivelCalor(c)} />,
  ].filter(Boolean);
  if (etiquetas.length === 0) return null;
  return <div className={`estados ${etiquetas.length > 1 ? 'juntos' : ''} ${temRegra(estado, 'melodia') ? 'ao-lado' : ''}`}>{etiquetas}</div>;
}

function Etiqueta({ tom, passou, children }: { tom: string; passou?: number; children: ReactNode }) {
  return (
    <div className={`estado-regra ${tom}`}>
      {children}
      {passou !== undefined && <i className="fase" style={{ transform: `scaleX(${1 - passou})` }} />}
    </div>
  );
}

function Tempo({ corre, passou, chefe }: { corre: boolean; passou: number; chefe: boolean }) {
  return (
    <Etiqueta tom={corre ? 'corre' : 'arrasta'} passou={passou}>
      <Icone nome={corre ? 'rapido' : 'ampulheta'} tam={18} /> {corre ? 'Corre: +50% de dano' : chefe ? 'Arrasta: relógio lento' : 'O tempo se arrasta'}
    </Etiqueta>
  );
}

function SituacaoMare({ passou }: { passou: number }) {
  const cheia = useJogo((s) => mareCheia(s.estado));
  const daVez = useJogo((s) => IDS_HEROIS.filter((id) => naMare(s.estado, id) && s.estado.herois[id].nivel > 0).join(' '));
  return (
    <Etiqueta tom="da-mare" passou={passou}>
      {cheia ? 'Cheia' : 'Vazante'}
      <span className="mare-rostos" aria-label={`${daVez.split(' ').map((id) => HEROI_POR_ID[id as HeroiId]?.nome).join(', ')} em dobro`}>
        {daVez && daVez.split(' ').map((id) => <Rosto key={id} heroi={id as HeroiId} />)}
      </span>
      ×2
    </Etiqueta>
  );
}

function Calor({ nivel }: { nivel: number }) {
  return (
    <Etiqueta tom="calor">
      <span className="calor-pontos" aria-hidden="true">
        {Array.from({ length: CALOR_MAX }, (_, i) => (
          <i key={i} className={i < nivel ? 'aceso' : ''} />
        ))}
      </span>
      Calor: -{Math.round(nivel * CALOR_PENALIDADE * 100)}%
    </Etiqueta>
  );
}

/** A água do Mar de Dentro, na frente do grupo: sobe até o peito na cheia e desce aos pés na vazante. */
export function Mare() {
  const ha = useJogo((s) => temRegra(s.estado, 'mare'));
  const cheia = useJogo((s) => mareCheia(s.estado));
  if (!ha) return null;
  return (
    <div className={`mare ${cheia ? 'cheia' : ''}`} aria-hidden="true">
      <i />
      <i />
    </div>
  );
}

/** Luz e névoa próprias da região, entre o fundo e o monstro. */
export function Clima({ regiao }: { regiao: number }) {
  const calor = useJogo((s) => (temRegra(s.estado, 'calor') ? nivelCalor(s.estado.combate) : 0));
  const tempo = useJogo((s) => (tempoCorre(s.estado) ? 'corre' : tempoArrasta(s.estado) ? 'arrasta' : ''));
  return (
    <div className={`clima r${regiao}`} aria-hidden="true">
      <i />
      <i />
      {calor > 0 && <b className="fornalha" style={{ opacity: calor / CALOR_MAX }} />}
      {regiao === 8 && <Rua />}
      {tempo && <b className={`ponteiro ${tempo}`} />}
    </div>
  );
}

/** A ordem em que as janelas abrem, alternando os dois prédios. */
const ORDEM_JANELAS = [4, 15, 1, 12, 8, 11, 7, 18, 0, 13, 3, 16, 6, 19, 9, 10, 2, 17, 5, 14];

/** O Dia Seguinte: a cada hora o céu clareia, e cada chefe vencido abre uma janela da rua. */
function Rua() {
  const abertas = useJogo((s) => janelasAbertas(s.estado.estatisticas.andarMaxHistorico));
  const hora = useJogo((s) => horaDaManha(s.estado.andarAtual));
  const momento = momentoDoDia(hora);
  // quando a rua inteira acordou, a próxima começa
  const total = ORDEM_JANELAS.length;
  const nesta = abertas === 0 ? 0 : ((abertas - 1) % total) + 1;
  const janela = (n: number) => {
    const vez = ORDEM_JANELAS.indexOf(n);
    return <u key={n} className={`janela ${vez < nesta ? 'aberta' : ''} ${vez === nesta - 1 ? 'nova' : ''}`} />;
  };
  return (
    <>
      <b className={`claridade ceu-${momento}`} style={{ opacity: momento === 'manha' ? Math.min(1, ((hora % 24) - HORA_DA_MANHA) / 5) : 1 }} />
      {momento === 'noite' && <b className="lua-da-rua" />}
      {['esq', 'dir'].map((lado, l) => (
        <span key={lado} className={`rua-predio ${lado} luz-${momento}`}>
          {Array.from({ length: total / 2 }, (_, i) => janela(l * 10 + i))}
        </span>
      ))}
    </>
  );
}
