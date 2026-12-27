import { Icone } from '../components/Icone';
import { BotaoModo } from '../components/SeletorCompra';
import { aoAcionar, useSegurar } from '../components/segurar';
import { useFormato } from '../components/useFormato';
import { formatarGanho, formatarPercentual } from '../game/format';
import { forcaDoSino, prestigioLiberado } from '../game/prestigio';
import { textoUtilidade } from '../game/vila';
import { gastarLiberado } from '../game/automatico';
import { BONUS_RONDA, QUEDAS_PARA_O_SINO, VOLTA_CHEFE_S } from '../game/config';
import { CONSTRUCAO_POR_ID } from '../game/data/construcoes';
import { HABILIDADES } from '../game/data/habilidades';
import { HEROIS, HEROI_POR_ID } from '../game/data/herois';
import { foraDoDesafio } from '../game/desafios';
import { habilidadeAprendida } from '../game/habilidades';
import { esperandoChefe } from '../game/combate';
import { dpsDoEco } from '../game/ecoAnterior';
import { emExpedicao } from '../game/expedicoes';
import { calcularDPS, lutando, ofertaHeroi } from '../game/herois';
import { rondando } from '../game/partitura';
import { ganhoDeDano, ganhoDeOuro, melhorCompra, ouroPorSegundoTotal } from '../game/sugestao';
import { useJogo } from '../store/jogo';
import { Rosto } from '../components/Retrato';

/** Um toque compra uma vez; segurar continua. */
function BotaoSegurar({ fazer, ...resto }: { fazer: () => void } & React.ComponentProps<'button'>) {
  return <button {...resto} {...useSegurar(fazer)} />;
}

export function PainelLuta() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const modo = useJogo((s) => s.modoCompra);
  const comprarHeroi = useJogo((s) => s.comprarHeroi);
  const comprarMelhor = useJogo((s) => s.comprarMelhor);
  const alternarAuto = useJogo((s) => s.alternarAutoSubir);
  const desafiar = useJogo((s) => s.desafiarChefe);

  const setConfig = useJogo((s) => s.setConfig);
  const automatico = estado.configuracoes.habilidadesAuto;

  const { combate } = estado;
  const chefeEspera = esperandoChefe(estado);
  const volta = chefeEspera && combate.voltaDano > 0 && estado.configuracoes.voltarSozinho;
  const proximoRecruta = HEROIS.find((h) => estado.herois[h.id].nivel === 0 && !foraDoDesafio(estado, h.id));
  const gastando = estado.configuracoes.gastarSozinho && gastarLiberado(estado);
  const sug = melhorCompra(estado);

  let acaoSug = '';
  if (sug?.tipo === 'heroi') {
    const nome = HEROI_POR_ID[sug.id].nome;
    acaoSug = estado.herois[sug.id].nivel === 0 ? `Chamar ${nome}` : `${nome} +${sug.quantidade}`;
  } else if (sug) {
    const { nome } = CONSTRUCAO_POR_ID[sug.id];
    acaoSug = estado.construcoes[sug.id] === 0 ? `Construir ${nome}` : `${nome} +1`;
  }
  // o que a compra faz, sem depender de passar o mouse por cima
  const maisDano = sug ? ganhoDeDano(estado, sug) : 0;
  const rende = !sug
    ? ''
    : sug.tipo === 'construcao'
      ? sug.id === 'fogueira'
        ? `Rende +${fmt(ganhoDeOuro(estado, sug))} de ouro/s`
        : textoUtilidade(sug.id, 1)
      : maisDano >= 0.001
        ? `${formatarGanho(1 + maisDano)} de dano`
        : estado.herois[sug.id].nivel > 0
          ? `${HEROI_POR_ID[sug.id].nome} bate o dobro`
          : 'Entra no grupo';
  const aprende = sug?.tipo === 'heroi' && sug.aprende ? HABILIDADES[sug.id].nome : '';
  const espera = sug && !sug.podeComprar ? Math.ceil((sug.custo - estado.ouro) / Math.max(1e-9, ouroPorSegundoTotal(estado))) : 0;

  return (
    <div className="painel-luta">
      {chefeEspera && combate.voltaDano > 0 && <Parede />}
      <div className="luta-linha">
        <div className="luta-dano" data-dica={dpsDoEco(estado) > 0 ? 'O dano que o grupo causa sozinho, por segundo. O número ao lado é a velha guarda, o grupo da última subida, que ajuda nos primeiros andares' : 'O dano que o grupo causa sozinho, por segundo, sem contar os seus toques'}>
          <strong>{fmt(calcularDPS(estado))}</strong> <span className="texto-2">dano/s</span>
          {dpsDoEco(estado) > 0 && <span className="luta-eco"><Icone nome="amigos" tam={15} rotulo="Velha guarda" /> +{fmt(dpsDoEco(estado))}</span>}
          {rondando(estado) && <span className="luta-eco">Ronda +{BONUS_RONDA * 100}%</span>}
        </div>
        {estado.desafio !== 'silencio' && HEROIS.some((h) => habilidadeAprendida(estado, h.id)) && (
          <button
            className={`ficha ${automatico ? 'ligada' : ''}`}
            aria-pressed={automatico}
            aria-label="Habilidades automáticas, um pouco mais fracas"
            data-dica="O grupo usa as habilidades sozinho, um pouco mais fracas do que pela sua mão"
            {...aoAcionar(() => setConfig({ habilidadesAuto: !automatico }))}
          >
            <Icone nome="auto" tam={18} /> Auto
          </button>
        )}
        <BotaoModo />
        {chefeEspera ? (
          <button className="ficha desafio" data-dica="Tenta o chefe de novo. O grupo também volta sozinho quando estiver mais forte" aria-label={volta ? `Desafiar chefe. O grupo volta sozinho em até ${Math.ceil(combate.voltaEm)} segundos` : 'Desafiar chefe'} {...aoAcionar(desafiar)}>
            {volta && <span className="desafio-volta" style={{ transform: `scaleX(${Math.min(1, Math.max(1 - combate.voltaEm / VOLTA_CHEFE_S, calcularDPS(estado) / combate.voltaDano))})` }} />}
            <Icone nome="coroa" tam={18} /> Desafiar
          </button>
        ) : (
          <button data-dica="Subindo: o grupo passa para o próximo andar sozinho. Parado: fica neste, juntando ouro" className={`ficha ${combate.autoSubir ? 'ligada' : ''}`} aria-pressed={combate.autoSubir} {...aoAcionar(combate.autoSubir ? alternarAuto : desafiar)}>
            <Icone nome={combate.autoSubir ? 'subir' : 'pausa'} tam={18} /> {combate.autoSubir ? 'Subindo' : 'Parado'}
          </button>
        )}
      </div>

      <div className="luta-herois">
        {HEROIS.map((h) => {
          const nivel = estado.herois[h.id].nivel;
          if (nivel === 0 && h.id !== proximoRecruta?.id) {
            return (
              <div key={h.id} className="retrato trancado" aria-label="Herói ainda não encontrado">
                <span className="retrato-foto">
                  <Icone nome="cadeado" />
                </span>
              </div>
            );
          }
          const o = ofertaHeroi(estado, h.id, modo);
          return (
            <BotaoSegurar
              key={h.id}
              data-heroi={h.id}
              data-dica={`${h.nome}${h.passiva ? `: ${h.passiva}` : ''}. ${nivel === 0 ? `Entra no grupo por ${fmt(o.custo)} de ouro` : `Toque para subir de nível; segure para continuar. Nos níveis 25, 50, 100 e depois a cada 25, o dano dobra`}`}
              className={`retrato ${o.podeComprar ? 'pode' : ''} ${nivel === 0 ? 'novo' : ''} ${nivel > 0 && !lutando(estado, h.id) ? 'viajando' : ''}`}
              aria-label={`${nivel === 0 ? 'Chamar' : 'Subir'} ${h.nome} por ${fmt(o.custo)} de ouro`}
              aria-disabled={!o.podeComprar}
              fazer={() => comprarHeroi(h.id)}
            >
              <span className="retrato-foto">
                <Rosto heroi={h.id} draggable={false} />
                {emExpedicao(estado, h.id) && <Icone nome="bussola" tam={26} classe="retrato-viagem" />}
                <span className="retrato-nivel">{nivel === 0 ? '+' : nivel}</span>
              </span>
              <span className="retrato-custo">{fmt(o.custo)}</span>
            </BotaoSegurar>
          );
        })}
      </div>

      {sug && (
        <div className="melhor-linha">
          {/* com o grupo comprando, o botão fica quieto: piscar dourado a cada compra cansaria */}
          <BotaoSegurar data-dica="A compra que mais ajuda agora, entre os heróis e a Vila. Segure para comprar várias" className={`melhor ${sug.podeComprar && !gastando ? 'pode' : ''}`} aria-disabled={!sug.podeComprar} fazer={comprarMelhor}>
            {!sug.podeComprar && <span className="melhor-progresso" style={{ transform: `scaleX(${Math.min(1, estado.ouro / sug.custo)})` }} />}
            <span className="melhor-texto">
              <small>{gastando ? 'No automático' : sug.podeComprar ? 'Melhor compra' : espera <= 90 ? `Juntando: ${espera} s` : 'Juntando para'}</small>
              {acaoSug}
              {rende && <small className="melhor-rende">{aprende ? `Aprende ${aprende}` : rende}</small>}
            </span>
            <span className="melhor-custo">
              <Icone nome="ouro" /> {fmt(sug.custo)}
            </span>
          </BotaoSegurar>
          {gastarLiberado(estado) && (
            <button data-dica="O grupo faz a melhor compra sozinho, sempre que o ouro dá" className={`ficha gastar ${gastando ? 'ligada' : ''}`} aria-pressed={gastando} aria-label="Gastar ouro sozinho" {...aoAcionar(() => setConfig({ gastarSozinho: !gastando }))}>
              <Icone nome="auto" tam={20} />
              <small>Gastar</small>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Depois de perder para um chefe: quanto faltou, o que resolve e, se ele não cede, o Sino. */
function Parede() {
  const estado = useJogo((s) => s.estado);
  const setAba = useJogo((s) => s.setAba);
  const { quedaResta, quedas } = estado.combate;
  const falta = Math.max(0.01, quedaResta);
  const sino = quedas >= QUEDAS_PARA_O_SINO && prestigioLiberado(estado) && estado.desafio === '';
  return (
    <div className="parede" role="status">
      <span className="cresce">
        <strong>Faltaram {formatarPercentual(falta)} da vida do chefe</strong>
        <small>{sino ? `Ele segurou vocês ${quedas} vezes. O Sino deixa o grupo ${formatarGanho(forcaDoSino(estado))} mais forte` : falta >= 0.98 ? 'Ele ainda é forte demais: juntem ouro nos andares de baixo' : `Com ${formatarGanho(1 / (1 - falta))} de dano ele cai`}</small>
      </span>
      {sino && (
        <button className="ficha desafio" {...aoAcionar(() => setAba('sino'))}>
          <Icone nome="sino" tam={18} /> Sino
        </button>
      )}
    </div>
  );
}
