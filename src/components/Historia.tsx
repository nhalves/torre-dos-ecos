import { useEffect, useRef, useState } from 'react';
import { arte } from '../arte';
import { COLECOES, MEMORIA_POR_ID } from '../game/data/memorias';
import { CENAS_DA_ESTRADA } from '../game/data/cenas-estrada';
import { CENAS_DA_MANHA } from '../game/data/manha';
import { CENAS_DO_TEATRO } from '../game/data/teatro';
import { CENAS_DO_AVESSO, CENAS_DOS_CONCERTOS } from '../game/data/minuto';
import { VOZ_POR_HEROI, VOZES, type Fala } from '../game/data/regente';
import type { FraseId, HeroiId, ReliquiaId } from '../game/types';
import { HEROI_POR_ID } from '../game/data/herois';
import { LEMBRANCA_POR_ID, NOTICIAS } from '../game/data/viagens';
import { BONUS_LEMBRANCAS, BONUS_POR_VOZ } from '../game/config';
import { proximaLembranca } from '../game/expedicoes';
import { TEMAS } from '../game/data/temas';
import { achadasNaRegiao, CENA_POR_ID, regiaoCompleta } from '../game/memorias';
import { useJogo } from '../store/jogo';
import { ReliquiaAchada } from '../screens/Reliquias';
import { Final } from './Final';
import { Icone } from './Icone';
import { BotaoSom } from './Som';
import { ConcertoGanho, SegundaFrase } from '../screens/Pauta';
import { InstrumentoGanho } from './Instrumento';
import { Minuto } from './Minuto';
import { PracaToca } from './PracaToca';
import { efeitoDoReflexo, REFLEXO_POR_HEROI } from '../game/data/reflexos';
import { minutoLiberado } from '../game/reflexos';
import { Abertura } from './Abertura';
import { MargemResponde } from './MargemResponde';
import { useVoltarFecha } from './voltar';
import { Figura, Rosto } from './Retrato';

/** Memória recolhida ou conversa com a Regente, por cima do jogo. A luta continua atrás. */
export function Historia() {
  const leitura = useJogo((s) => s.leitura);
  const livre = useJogo((s) => !s.ganhosOffline && !s.animandoPrestigio && s.fundindo === null);
  if (!leitura || !livre) return null;
  if (leitura.tipo === 'lembranca') return <Lembranca key={leitura.id} id={leitura.id} />;
  if (leitura.tipo === 'abertura') return <Abertura />;
  if (leitura.tipo === 'final') return <Final />;
  if (leitura.tipo === 'minuto') return <Minuto />;
  if (leitura.tipo === 'praca') return <PracaToca />;
  if (leitura.tipo === 'margem') return <MargemResponde />;
  if (leitura.tipo === 'reliquia') return <Achado key={leitura.id} id={leitura.id as ReliquiaId} />;
  if (leitura.tipo === 'concerto') return <ConcertoGanho key={leitura.id} andar={Number(leitura.id)} />;
  if (leitura.tipo === 'segundaFrase') return <SegundaFrase key={leitura.id} id={leitura.id as FraseId} />;
  if (leitura.tipo === 'instrumento') return <InstrumentoGanho key={leitura.id} id={leitura.id as HeroiId} />;
  return leitura.tipo === 'memoria' ? <Memoria key={leitura.id} id={leitura.id} /> : <Conversa key={leitura.tipo + leitura.id} id={leitura.id} tipo={leitura.tipo} />;
}

function useFocoInicial() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}

function Achado({ id }: { id: ReliquiaId }) {
  const fechar = useJogo((s) => s.fecharLeitura);
  useVoltarFecha(true, fechar);
  return <ReliquiaAchada id={id} aoFechar={fechar} />;
}

function Memoria({ id }: { id: string }) {
  const fechar = useJogo((s) => s.fecharLeitura);
  const estado = useJogo((s) => s.estado);
  const foco = useFocoInicial();
  useVoltarFecha(true, fechar);
  const m = MEMORIA_POR_ID[id];
  const regiao = COLECOES.findIndex((c) => c.memorias.includes(m));
  if (regiao < 0) return null;
  const c = COLECOES[regiao];
  const achadas = achadasNaRegiao(estado, regiao);
  const completa = regiaoCompleta(estado, regiao);
  return (
    <div className="modal-fundo" onClick={fechar}>
      <div className="memoria-carta" role="dialog" aria-modal="true" aria-labelledby="memoria-titulo" onClick={(e) => e.stopPropagation()}>
        <div className="memoria-imagem" style={{ backgroundImage: `url(${arte(`fundo${regiao}l`)})` }}>
          <span>
            {TEMAS[regiao].nome}, andar {m.andar}
          </span>
        </div>
        <div className="memoria-corpo">
          <h2 id="memoria-titulo">{m.titulo}</h2>
          <p className="memoria-texto">{m.texto}</p>
          <div className={`memoria-progresso ${completa ? 'completa' : ''}`}>
            <span className="memoria-pontos" aria-hidden="true">
              {c.memorias.map((x) => (
                <i key={x.id} className={estado.memorias.includes(x.id) ? 'achada' : ''} />
              ))}
            </span>
            <span>{completa ? `Região completa: ${c.bonus}, para sempre` : `${achadas} de ${c.memorias.length}. Completar dá ${c.bonus.charAt(0).toLowerCase() + c.bonus.slice(1)}`}</span>
          </div>
          <button ref={foco} className="botao botao-eco botao-largo" onClick={fechar}>
            Guardar no diário
          </button>
        </div>
      </div>
    </div>
  );
}

function Lembranca({ id }: { id: string }) {
  const fechar = useJogo((s) => s.fecharLeitura);
  const completa = useJogo((s) => !proximaLembranca(s.estado, LEMBRANCA_POR_ID[id].heroi));
  const foco = useFocoInicial();
  useVoltarFecha(true, fechar);
  const l = LEMBRANCA_POR_ID[id];
  const nome = HEROI_POR_ID[l.heroi].nome;
  const noticia = NOTICIAS.some((n) => n.id === id);
  return (
    <div className="modal-fundo" onClick={fechar}>
      <div className="memoria-carta" role="dialog" aria-modal="true" aria-labelledby="memoria-titulo" onClick={(e) => e.stopPropagation()}>
        <div className="memoria-imagem lembranca" style={{ backgroundImage: `url(${arte('viagem-vilas')})` }}>
          <span>{noticia ? `Notícia de ${nome}` : `Lembrança de ${nome}`}</span>
          <Figura heroi={l.heroi} />
        </div>
        <div className="memoria-corpo">
          <h2 id="memoria-titulo">{l.titulo}</h2>
          <p className="memoria-texto">{l.texto}</p>
          {!noticia && <div className={`memoria-progresso ${completa ? 'completa' : ''}`}>
            {completa ? `${nome} agora causa ${BONUS_LEMBRANCAS * 100}% mais dano, para sempre` : `Falta uma lembrança para ${nome} lutar melhor`}
          </div>}
          <button ref={foco} className="botao botao-eco botao-largo" onClick={fechar}>
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

/** Os seis rostos, acesos conforme a voz de cada um voltou. */
export function Vozes({ ate }: { ate: number }) {
  return (
    <span className="vozes" role="img" aria-label={`${ate} de ${VOZES.length} vozes devolvidas`}>
      {VOZES.map((v, i) => (
        <Rosto key={v.heroi} className={i < ate ? 'voltou' : ''} heroi={v.heroi} />
      ))}
    </span>
  );
}

const DE_FORA = { regente: 'A Regente', silencio: 'O Silêncio', replica: 'Dona Réplica', lanterninha: 'O Lanterninha', ponto: 'O Ponto', galo: 'Galo Atrasado', chaleira: 'Dona Chaleira', vizinha: 'Vizinha do Corredor', carteiro: 'Carteiro Adiantado' };
const ARTE_DE_FORA: Partial<Record<Fala['quem'], string>> = { silencio: 'chefe-silencio', replica: 'chefe-teatro-replica', lanterninha: 'chefe-teatro-lanterninha', ponto: 'chefe-teatro-ponto', galo: 'chefe-manha-galo', chaleira: 'chefe-manha-chaleira', vizinha: 'chefe-manha-vizinha', carteiro: 'chefe-manha-carteiro' };

function Conversa({ id, tipo }: { id: string; tipo: 'cena' | 'voz' | 'reflexo' }) {
  const heroi = id as HeroiId;
  const def = tipo === 'voz' ? VOZ_POR_HEROI[heroi] : tipo === 'reflexo' ? REFLEXO_POR_HEROI[heroi] : CENA_POR_ID[id];
  const fechar = useJogo((s) => s.fecharLeitura);
  const ler = useJogo((s) => s.ler);
  const herois = useJogo((s) => s.estado.herois);
  const chamaMinuto = useJogo((s) => id === 'combinado' && minutoLiberado(s.estado));
  const ehHeroi = (q: Fala['quem']): q is HeroiId => q in HEROI_POR_ID;
  // o elenco é o de quando a conversa começou
  const [falas] = useState<Fala[]>(() => def.falas.filter((f) => tipo !== 'cena' || !ehHeroi(f.quem) || herois[f.quem].nivel > 0));
  const [i, setI] = useState(0);
  const foco = useFocoInicial();
  useVoltarFecha(true, fechar);
  const fala = falas[i];
  const { quem } = fala;
  const ultima = i >= falas.length - 1;
  const avancar = () => {
    if (!ultima) return setI(i + 1);
    fechar();
    if (chamaMinuto) ler({ tipo: 'minuto', id: 'minuto' });
  };
  // quem não é do grupo aparece grande: o último que falou, ou o primeiro que vai falar
  const deFora = falas.slice(0, i + 1).findLast((f) => !ehHeroi(f.quem)) ?? falas.find((f) => !ehHeroi(f.quem));
  const figura = tipo === 'reflexo' ? REFLEXO_POR_HEROI[heroi].chefe.arte : deFora && ARTE_DE_FORA[deFora.quem] ? ARTE_DE_FORA[deFora.quem]! : [...CENAS_DA_ESTRADA, ...CENAS_DO_TEATRO, ...CENAS_DA_MANHA].some((c) => c.id === id) ? 'regente-sem-coroa' : 'chefe-regente';
  const revelada = tipo !== 'cena' || id === 'verdade' || def.falas.some((f) => ARTE_DE_FORA[f.quem]) || (tipo === 'cena' && [...CENAS_DO_AVESSO, ...CENAS_DOS_CONCERTOS].some((c) => c.id === id));
  return (
    <div className={`modal-fundo conversa ${figura.includes('regente') ? '' : 'do-avesso'}`} role="dialog" aria-modal="true" aria-label={def.titulo}>
      <BotaoSom />
      <h2 className="conversa-titulo">{def.titulo}</h2>
      {tipo === 'voz' && (
        <p className="conversa-voz">
          A voz de {HEROI_POR_ID[heroi].nome} voltou. <span className="eco">+{BONUS_POR_VOZ * 100}% de dano</span>
          <Vozes ate={VOZES.findIndex((v) => v.heroi === id) + 1} />
        </p>
      )}
      {tipo === 'reflexo' && (
        <p className="conversa-voz conversa-reflexo">
          <strong>O reflexo agora sobe junto.</strong> {efeitoDoReflexo(heroi)}
        </p>
      )}
      <img key={figura} className={`conversa-regente ${ehHeroi(quem) ? '' : 'falando'} ${revelada ? 'revelada' : ''}`} src={arte(figura)} alt="" />
      <button ref={foco} className={`conversa-caixa ${quem === 'silencio' ? 'cartao' : ''}`} onClick={avancar}>
        <span key={i} className={`fala ${quem === 'regente' ? 'dela' : ''} ${quem === 'reflexo' ? 'do-reflexo' : ''}`} aria-live="polite">
          {ehHeroi(quem) && <Rosto heroi={quem} />}
          <span>
            <strong>{ehHeroi(quem) ? HEROI_POR_ID[quem].nome : quem === 'reflexo' ? REFLEXO_POR_HEROI[heroi].chefe.nome : DE_FORA[quem]}</strong>
            {fala.texto}
          </span>
        </span>
        <span className="conversa-seguir">
          {!ultima ? 'Continuar' : chamaMinuto ? 'Sentar com ele' : 'Voltar para a luta'} <Icone nome={!ultima ? 'direita' : chamaMinuto ? 'lua' : 'espadas'} tam={18} />
        </span>
      </button>
      {(!ultima || chamaMinuto) && (
        <button className="conversa-pular" onClick={fechar}>
          {ultima ? 'Agora não' : 'Pular'}
        </button>
      )}
    </div>
  );
}
