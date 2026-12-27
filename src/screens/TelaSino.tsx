import { useState } from 'react';
import { Alternar } from '../components/Alternar';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { Sino } from '../components/Sino';
import { useFormato } from '../components/useFormato';
import { ANDAR_PRESTIGIO, ECO_ALCANCE, ESPERA_MAX, NIVEIS_PARA_SOLO } from '../game/config';
import { CAMINHOS, NO_POR_ID, NOS_ECO, type CaminhoDef } from '../game/data/arvore';
import { DESAFIO_POR_ID } from '../game/data/desafios';
import { ESTILOS } from '../game/data/refroes';
import { formatarGanho, formatarPercentual, formatarVezes, decimal } from '../game/format';
import { multEcos } from '../game/multiplicadores';
import { custoNo, ecosAcumulados, ecosGastos, efeitoNo, noNoMaximo, podeComprarNo, podeRefazer, travaDoNo, type Trava } from '../game/partitura';
import { andarDaEntrada } from '../game/pauta';
import { horaDoSino, type HoraDoSino } from '../game/horaDoSino';
import { andarInicialRun, ecosAoPrestigiar, forcaDoSino, prestigioLiberado, proximoAndarComMaisEcos } from '../game/prestigio';
import { ecosDasTarefas, ecosDoEstilo } from '../game/refroes';
import { EntradaDesafios } from './Desafios';
import { EntradaFundicao } from './Fundicao';
import { EntradaToadas } from './Toadas';
import type { NoEcoId } from '../game/types';
import { listar } from '../idioma';
import { useJogo } from '../store/jogo';

const vezesEcos = (v: number, fmt: (n: number) => string) => (v < 10 ? decimal(v.toFixed(2)) : fmt(v));

function textoTrava(t: Trava): string {
  if (t.tipo === 'outroSolo') {
    const nomes = listar(t.ids.map((id) => NO_POR_ID[id].nome));
    return `${t.ids.length > 1 ? `Só dois solos soam por vez. Hoje são ${nomes}` : `Só um solo soa por vez. Hoje é ${nomes}`}: refaça a partitura para trocar.`;
  }
  return `Abre com ${NIVEIS_PARA_SOLO} níveis neste caminho. ${t.faltam === 1 ? 'Falta 1.' : `Faltam ${t.faltam}.`}`;
}

export function TelaSino() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const prestigiar = useJogo((s) => s.prestigiar);
  const [confirmando, setConfirmando] = useState(false);
  const [escolhido, setEscolhido] = useState<NoEcoId>(() => NOS_ECO.find((n) => podeComprarNo(estado, n.id))?.id ?? 'furia');
  const entrada = andarDaEntrada(estado);
  const preferir = useJogo((s) => s.preferirEntrada);
  const liberado = prestigioLiberado(estado);
  const ganho = ecosAoPrestigiar(estado);
  const hora = horaDoSino(estado);
  const temEcos = ecosAcumulados(estado) > 0;
  // com os primeiros Ecos na mão, dezesseis notas de uma vez assustam: primeiro só uma de cada caminho
  const estreando = temEcos && ecosGastos(estado) === 0 && estado.estatisticas.prestigios <= 2;

  return (
    <section className="tela tela-sino">
      <header className="sino-cabeca">
        {temEcos && <Sino classe="sino-parado" />}
        <div className="cresce">
          <div className="linha-entre">
            <h2 className="titulo-tela">O Grande Sino</h2>
            <span className="texto-2">{estado.estatisticas.prestigios === 0 ? 'Nunca tocado' : `Tocado ${fmt(estado.estatisticas.prestigios)}×`}</span>
          </div>
          {temEcos && (
            <p>
              {estado.desafio === 'primeira' && 'Neste desafio, os Ecos não ajudam. '}Dano e ouro <strong className="eco">×{vezesEcos(multEcos({ ...estado, desafio: '' }), fmt)}</strong> pelos {fmt(ecosAcumulados(estado))} Ecos que você já ganhou, gastos ou não.
            </p>
          )}
        </div>
      </header>

      {temEcos ? (
        <>
          <EntradaToadas />
          <EntradaDesafios />
          <EntradaFundicao />
          {estreando ? (
            <PrimeirasNotas />
          ) : (
            <>
              {CAMINHOS.map((c) => (
                <Pauta key={c.id} c={c} escolhido={escolhido} aoEscolher={setEscolhido} />
              ))}
              <Refazer />
            </>
          )}
        </>
      ) : (
        <div className="sino-estreia">
          <Sino classe="sino-parado" />
          {estado.metal.refundicoes > 0 ? (
            <p>O Sino novo ainda não tocou. A primeira badalada dele abre a partitura em branco.</p>
          ) : (
            <>
              <p>Tocar o Sino recomeça a subida no andar 1, com todo mundo mais forte para sempre.</p>
              <p>Daqui para cima cada chefe é bem mais duro. Recomeçar é o jeito de ir mais longe.</p>
            </>
          )}
          <EntradaFundicao />
        </div>
      )}

      <div className="sino-pe">
        {temEcos && !estreando && <FichaNota id={escolhido} />}
        {hora && <LinhaDaHora hora={hora} />}
        {liberado && <EcosDasCartas />}
        {liberado ? (
          <button className={`melhor ${hora && hora.fase !== 'boa' ? 'calmo' : 'pode'}`} onClick={() => (estado.configuracoes.confirmarPrestigio ? setConfirmando(true) : prestigiar())}>
            <span className="melhor-texto">
              <small>{hora?.fase === 'boa' ? (hora.vezes >= 1.1 ? `Boa hora: Ecos ${formatarVezes(hora.vezes)}` : 'Boa hora para recomeçar') : 'Recomeçar mais forte'}</small>
              Tocar o Sino
              <small className="melhor-rende">Dano e ouro {formatarGanho(forcaDoSino(estado))}, para sempre</small>
            </span>
            <span className="melhor-custo">
              <Icone nome="eco" /> +{fmt(ganho)}
            </span>
          </button>
        ) : (
          <div className="melhor">
            <span className="melhor-progresso" style={{ transform: `scaleX(${Math.min(1, estado.andarMax / ANDAR_PRESTIGIO)})` }} />
            <span className="melhor-texto">
              <small>O Sino toca a partir do andar {ANDAR_PRESTIGIO}</small>
              Você chegou ao {estado.andarMax}
            </span>
          </div>
        )}
      </div>

      {confirmando && (
        <Painel
          titulo="Tocar o Sino?"
          aoFechar={() => setConfirmando(false)}
          rodape={
            <>
              <button className="botao botao-sec" onClick={() => setConfirmando(false)}>
                Agora não
              </button>
              <button className="botao botao-ouro cresce" onClick={() => prestigiar()}>
                <span>Tocar o Sino</span>
                <span className="preco">
                  <Icone nome="eco" tam={16} /> +{fmt(ganho)}
                </span>
              </button>
            </>
          }
        >
          <p className="sino-promessa">
            <Icone nome="eco" tam={24} />
            <span>
              +{fmt(ganho)} {ganho === 1 ? 'Eco' : 'Ecos'}: dano e ouro <strong className="positivo">{formatarGanho(forcaDoSino(estado))}</strong>, para sempre
            </span>
          </p>
          <p>
            <strong>Volta ao começo:</strong> {estado.refroes.meus.length > 0 ? 'andar, ouro, níveis, Vila e cartas' : 'andar, ouro, níveis e Vila'}.
          </p>
          <p>
            <strong>Fica:</strong> equipamentos, Ecos e todo o resto.
          </p>
          {estado.desafio === '' ? <p>O grupo de agora vira a velha guarda e luta com vocês até perto do andar {Math.floor(estado.andarMax * ECO_ALCANCE)}.</p> : <p>O desafio {DESAFIO_POR_ID[estado.desafio].nome} termina aqui. As metas cumpridas ficam.</p>}
          {!hora && <p className="texto-2">No andar {proximoAndarComMaisEcos(estado)} o Sino rende mais.</p>}
          {entrada !== null && entrada > andarInicialRun(estado) && (
            <Alternar rotulo={`Entrar direto pelo andar ${entrada}`} descricao="O ouro e as cartas dos andares pulados vêm junto." ligado={estado.musica.direto} aoMudar={() => preferir(!estado.musica.direto)} />
          )}
        </Painel>
      )}
    </section>
  );
}

/** Diz se já vale recomeçar. Sem isto, esperar por mais Ecos parece sempre a melhor escolha. */
function LinhaDaHora({ hora }: { hora: HoraDoSino }) {
  const boa = hora.fase === 'boa';
  const recorde = useJogo((s) => s.estado.refroes.recorde);
  const espera = boa && recorde >= ANDAR_PRESTIGIO;
  return (
    <div className={`sino-hora ${boa ? 'boa' : ''}`}>
      <Icone nome={boa ? 'sino' : 'escada'} tam={20} />
      <div className="cresce">
        {hora.fase === 'boa' && hora.preso > 0 && `O chefe do andar ${hora.preso} não cede. Recomeçar é o jeito mais rápido de passar por ele.`}
        {hora.fase === 'boa' && hora.preso === 0 && !espera && 'Boa hora: recomeçar agora leva mais longe do que esperar.'}
        {hora.fase === 'boa' && hora.preso === 0 && espera && (
          <>
            {hora.cheio ? `O Sino está no ponto: os Ecos desta subida valem ${formatarVezes(ESPERA_MAX)}.` : `Boa hora para tocar. Se seguirem subindo, os Ecos rendem até ${formatarVezes(ESPERA_MAX)}.`}
            <span className="sino-espera" role="img" aria-label={`Ecos ${formatarVezes(hora.vezes)} pela espera`}>
              <i>
                <b style={{ transform: `scaleX(${(hora.vezes - 1) / (ESPERA_MAX - 1)})` }} />
              </i>
              <strong>{formatarVezes(hora.vezes)}</strong>
            </span>
          </>
        )}
        {hora.fase === 'quase' && `Vocês passaram do recorde. Subam mais uns ${Math.ceil(hora.faltaS / 60)} min antes de tocar.`}
        {hora.fase === 'cedo' && recorde < ANDAR_PRESTIGIO && `Tentem primeiro o chefe do andar ${hora.recorde}.`}
        {hora.fase === 'cedo' && recorde >= ANDAR_PRESTIGIO && `Ainda é cedo: passe antes do andar ${hora.recorde}, o recorde.`}
      </div>
    </div>
  );
}

/** Quanto as cartas da subida já somam aos Ecos. A conta de cada tarefa fica na janela das cartas. */
function EcosDasCartas() {
  const abrir = useJogo((s) => s.abrirPainel);
  const agora = useJogo((s) => ecosDasTarefas(s.estado));
  const inteiro = useJogo((s) => ESTILOS.reduce((t, e) => t + ecosDoEstilo(s.estado, e.id), 0));
  if (inteiro === 0) return null;
  return (
    <button className="sino-cartas" onClick={() => abrir('refroes')}>
      <Icone nome="carta" tam={20} />
      <span className="cresce">{agora >= inteiro ? `As cartas somam ${formatarPercentual(agora)} de Ecos` : `As cartas somam ${formatarPercentual(agora)} de Ecos, e podem chegar a ${formatarPercentual(inteiro)}`}</span>
      <Icone nome="direita" tam={18} />
    </button>
  );
}

/** A primeira compra com Ecos: uma nota de cada caminho, com o que ela dá escrito embaixo. */
function PrimeirasNotas() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const comprar = useJogo((s) => s.comprarNo);
  const primeiras = CAMINHOS.map((c) => NOS_ECO.find((n) => n.caminho === c.id)!);
  return (
    <section className="primeiras-notas">
      <h3>Escolha sua primeira melhoria</h3>
      <p className="texto-2">Ela fica para sempre. Depois desta, abrem todas as outras.</p>
      {primeiras.map((n) => (
        <div key={n.id} className="no-ficha">
          <Icone nome={n.icone} tam={28} classe="eco" />
          <div className="cresce">
            <strong>{n.nome}</strong>
            <div className="positivo">{efeitoNo(n.id, 1, fmt)}</div>
          </div>
          <button className="botao botao-compra" disabled={!podeComprarNo(estado, n.id)} onClick={() => comprar(n.id)}>
            <span>Comprar</span>
            <span className="preco">
              <Icone nome="eco" tam={16} /> {fmt(custoNo(n.id, 0))}
            </span>
          </button>
        </div>
      ))}
    </section>
  );
}

/** Um caminho da partitura: quatro notas em uma pauta, a última é o solo. */
function Pauta({ c, escolhido, aoEscolher }: { c: CaminhoDef; escolhido: NoEcoId; aoEscolher: (id: NoEcoId) => void }) {
  const estado = useJogo((s) => s.estado);
  return (
    <section className="caminho" aria-label={c.nome}>
      <h3>
        {c.nome} <small>{c.descricao}</small>
      </h3>
      <div className="caminho-notas">
        {NOS_ECO.filter((n) => n.caminho === c.id).map((n) => {
          const nivel = estado.arvoreEcos[n.id];
          const trancado = travaDoNo(estado, n.id) !== null;
          const estados = [nivel > 0 && 'aceso', podeComprarNo(estado, n.id) && 'cabe', n.solo && 'solo', trancado && 'trancado', escolhido === n.id && 'escolhido'];
          return (
            <button
              key={n.id}
              className={`no ${estados.filter(Boolean).join(' ')}`}
              aria-pressed={escolhido === n.id}
              aria-label={`${n.nome}, ${n.solo ? 'solo, ' : ''}${nivel > 0 ? `nível ${nivel}` : trancado ? 'fechado' : 'ainda não escrita'}`}
              onClick={() => aoEscolher(n.id)}
            >
              <span className="no-bola">
                <Icone nome={trancado ? 'cadeado' : n.icone} tam={24} />
                {nivel > 0 && !n.solo && <span className={`no-nivel ${noNoMaximo(estado, n.id) ? 'cheio' : ''}`}>{nivel}</span>}
              </span>
              {n.nome}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function FichaNota({ id }: { id: NoEcoId }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const comprar = useJogo((s) => s.comprarNo);
  const no = NO_POR_ID[id];
  const nivel = estado.arvoreEcos[id];
  const cheio = noNoMaximo(estado, id);
  const trava = travaDoNo(estado, id);
  return (
    <div className="no-ficha" aria-live="polite">
      <div className="cresce">
        <strong>
          {no.nome}{' '}
          {no.solo ? <small>solo</small> : nivel > 0 && <small>nível {nivel}{no.max ? ` de ${no.max}` : ''}</small>}
        </strong>
        {!no.solo && nivel > 0 && <div className="texto-2">Agora: {efeitoNo(id, nivel, fmt)}</div>}
        {(!cheio || no.solo) && (
          <div className={`no-ganho ${trava ? '' : 'positivo'}`}>
            {no.solo ? '' : nivel > 0 ? 'Depois: ' : 'Dá: '}
            {efeitoNo(id, cheio ? nivel : nivel + 1, fmt)}
          </div>
        )}
        {trava && <div className="texto-2">{textoTrava(trava)}</div>}
      </div>
      <button className="botao botao-compra" disabled={!podeComprarNo(estado, id)} onClick={() => comprar(id)}>
        {cheio ? (
          no.solo ? 'Soando' : 'Completo'
        ) : (
          <>
            <span>Comprar</span>
            <span className="preco">
              <Icone nome="eco" tam={16} /> {fmt(custoNo(id, nivel))}
            </span>
          </>
        )}
      </button>
    </div>
  );
}

/** Devolve os Ecos para escolher de novo, uma vez por subida. */
function Refazer() {
  const estado = useJogo((s) => s.estado);
  const refazer = useJogo((s) => s.refazerPartitura);
  const [certeza, setCerteza] = useState(false);
  const gastos = ecosGastos(estado);
  if (gastos === 0) return null;
  const pode = podeRefazer(estado);
  return (
    <div className="linha-entre sino-refazer">
      <span className="texto-2">{pode ? 'Devolve os Ecos gastos para escolher de novo. Vale uma vez por subida.' : 'Você já refez a partitura nesta subida. Volta a valer na próxima badalada.'}</span>
      {pode && (
        <button
          className="botao botao-sec"
          onClick={() => {
            if (certeza) refazer();
            setCerteza(!certeza);
          }}
          onBlur={() => setCerteza(false)}
        >
          {certeza ? 'Refazer mesmo' : 'Refazer'}
        </button>
      )}
    </div>
  );
}
