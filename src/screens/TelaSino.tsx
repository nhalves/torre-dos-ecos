import { useState } from 'react';
import { BaixarBackup } from '../components/Backup';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { Sino } from '../components/Sino';
import { useFormato } from '../components/useFormato';
import { ANDAR_PRESTIGIO, ANEL_ACERTOS, ECO_ALCANCE, ESPERA_MAX, NIVEIS_PARA_SOLO } from '../game/config';
import { CAMINHOS, NO_POR_ID, NOS_ECO, type CaminhoDef } from '../game/data/arvore';
import { DESAFIO_POR_ID } from '../game/data/desafios';
import { formatarPercentual, formatarVezes, decimal } from '../game/format';
import { multEcos } from '../game/multiplicadores';
import { custoNo, ecosAcumulados, ecosGastos, efeitoNo, noNoMaximo, podeComprarNo, podeRefazer, travaDoNo, type Trava } from '../game/partitura';
import { andarDaEntrada } from '../game/pauta';
import { horaDoSino, type HoraDoSino } from '../game/horaDoSino';
import { alcanceDaAusencia } from '../game/entrada';
import { andarInicialRun, bonusDoAnel, ecosAoPrestigiar, ouroInicialRun, prestigioLiberado, proximoAndarComMaisEcos } from '../game/prestigio';
import { gastarLiberado } from '../game/automatico';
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
  const direto = estado.musica.direto && entrada !== null && entrada > andarInicialRun(estado) ? entrada : null;
  const preferir = useJogo((s) => s.preferirEntrada);
  const liberado = prestigioLiberado(estado);
  const ganho = ecosAoPrestigiar(estado);
  const hora = horaDoSino(estado);
  const temEcos = ecosAcumulados(estado) > 0;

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
          {CAMINHOS.map((c) => (
            <Pauta key={c.id} c={c} escolhido={escolhido} aoEscolher={setEscolhido} />
          ))}
          <Refazer />
        </>
      ) : (
        <div className="sino-estreia">
          <Sino classe="sino-parado" />
          {estado.metal.refundicoes > 0 ? (
            <p>O Sino novo ainda não tocou. A primeira badalada dele abre a partitura em branco.</p>
          ) : (
            <>
              <p>Tocar o Sino recomeça a subida e traz Ecos, que deixam o grupo mais forte para sempre.</p>
              <p>A primeira badalada traz um prêmio: o grupo aprende a gastar o ouro sozinho, quando você quiser.</p>
              <p className="texto-2">Com os primeiros Ecos você também começa a escrever a partitura: bônus permanentes em quatro caminhos, do seu jeito de jogar.</p>
            </>
          )}
          <EntradaFundicao />
        </div>
      )}

      <div className="sino-pe">
        {temEcos && <FichaNota id={escolhido} />}
        {hora && <LinhaDaHora hora={hora} />}
        {liberado && <LinhaDoAnel />}
        {liberado ? (
          <button className="melhor pode" onClick={() => (estado.configuracoes.confirmarPrestigio ? setConfirmando(true) : prestigiar())}>
            <span className="melhor-texto">
              <small>{hora?.fase === 'boa' ? (hora.vezes >= 1.1 ? `Boa hora: Ecos ${formatarVezes(hora.vezes)}` : 'Boa hora para recomeçar') : 'Recomeçar mais forte'}</small>
              Tocar o Sino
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
              <button className="botao cresce" onClick={() => prestigiar()}>
                <span>Tocar o Sino</span>
                <span className="preco">
                  <Icone nome="eco" tam={16} /> +{fmt(ganho)}
                </span>
              </button>
            </>
          }
        >
          {hora ? <LinhaDaHora hora={hora} /> : <p>Se chegar antes ao andar {proximoAndarComMaisEcos(estado)}, o Sino rende mais.</p>}
          <LinhaDoAnel />
          <p>A badalada faz a torre esquecer esta subida. Vocês voltam ao pé da escada, e o som volta como Ecos.</p>
          <div className="duas-colunas">
            <div>
              <h3 className="subtitulo">Volta ao começo</h3>
              <p>{estado.refroes.meus.length > 0 ? 'Ouro, andar, níveis dos heróis, a vila e os refrões' : 'Ouro, andar, níveis dos heróis e a vila'}</p>
            </div>
            <div>
              <h3 className="subtitulo positivo">Fica com você</h3>
              <p>Ecos, partitura, equipamentos, fragmentos, memórias, lembranças e conquistas</p>
            </div>
          </div>
          {estado.desafio === '' ? (
            <>
              <p>O grupo de agora vira um eco e luta com vocês até perto do andar {Math.floor(estado.andarMax * ECO_ALCANCE)}.</p>
              <p>Com o jogo fechado por 10 minutos ou mais, a subida continua com esse eco até perto do andar {alcanceDaAusencia(estado, estado.andarMax)}.</p>
            </>
          ) : (
            <p>O desafio {DESAFIO_POR_ID[estado.desafio].nome} termina aqui. As metas já cumpridas ficam com você.</p>
          )}
          {!gastarLiberado(estado) && <p>Prêmio da primeira badalada: o grupo aprende a gastar o ouro sozinho. Você liga e desliga na luta.</p>}
          {entrada !== null && entrada > andarInicialRun(estado) && (
            <label className="porta-direto">
              <input type="checkbox" checked={estado.musica.direto} onChange={(e) => preferir(e.target.checked)} />
              <span>
                <strong>Entrar direto pelo andar {entrada}</strong>
                <small>Pula o começo da subida. O ouro{estado.musica.concertos.length > 0 ? ', os refrões e os bis' : ' e os refrões'} dos andares pulados vêm junto.</small>
              </span>
            </label>
          )}
          {estado.expedicoes.some((e) => e.resta > 0) && <p>Quem está em viagem segue na estrada e só luta quando voltar.</p>}
          <p className="texto-2">
            A próxima subida começa no andar {direto ?? andarInicialRun(estado)} com {fmt(ouroInicialRun(estado))} de ouro{direto !== null && ', mais o do trecho pulado'}.
          </p>
          <BaixarBackup />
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
        {hora.fase === 'boa' && !espera && 'Boa hora: recomeçar agora leva mais longe do que esperar.'}
        {hora.fase === 'boa' && espera && (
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
        {hora.fase === 'cedo' && `Ainda é cedo: passe antes do andar ${hora.recorde}, o recorde.`}
      </div>
    </div>
  );
}

/** Quanto os acertos no anel já somaram aos Ecos desta subida. */
function LinhaDoAnel() {
  const estado = useJogo((s) => s.estado);
  const acertos = Math.min(ANEL_ACERTOS, estado.acertosNaSubida);
  return (
    <div className="sino-hora">
      <Icone nome="alvo" tam={20} />
      <div className="cresce">
        Acertos no anel: +{formatarPercentual(bonusDoAnel(estado))} de Ecos ({acertos} de {ANEL_ACERTOS})
      </div>
    </div>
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
            <span>Escrever</span>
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
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const refazer = useJogo((s) => s.refazerPartitura);
  const [certeza, setCerteza] = useState(false);
  const gastos = ecosGastos(estado);
  if (gastos === 0) return null;
  const pode = podeRefazer(estado);
  return (
    <div className="linha-entre sino-refazer">
      <span className="texto-2">{pode ? `Devolve ${fmt(gastos)} Ecos para escolher de novo. Vale uma vez por subida.` : 'Você já refez a partitura nesta subida. Volta a valer na próxima badalada.'}</span>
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
