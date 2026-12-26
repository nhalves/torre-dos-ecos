import { Icone } from '../components/Icone';
import { useFormato } from '../components/useFormato';
import { gastarLiberado } from '../game/automatico';
import { BONUS_RONDA, VOLTA_CHEFE_S } from '../game/config';
import { CONSTRUCAO_POR_ID } from '../game/data/construcoes';
import { HEROIS, HEROI_POR_ID } from '../game/data/herois';
import { foraDoDesafio } from '../game/desafios';
import { habilidadeAprendida } from '../game/habilidades';
import { esperandoChefe } from '../game/combate';
import { dpsDoEco } from '../game/ecoAnterior';
import { emExpedicao } from '../game/expedicoes';
import { calcularDPS, lutando, ofertaHeroi } from '../game/herois';
import { rondando } from '../game/partitura';
import { melhorCompra } from '../game/sugestao';
import type { ModoCompra } from '../game/types';
import { useJogo } from '../store/jogo';
import { Rosto } from '../components/Retrato';

const PROXIMO_MODO: Record<string, ModoCompra> = { '1': 10, '10': 'max', max: 1 };

/** Só reage ao botão principal do mouse ou ao toque; Enter e espaço chegam pelo onClick sem ponteiro. */
function aoAcionar(fn: () => void) {
  return {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button === 0) fn();
    },
    onClick: (e: React.MouseEvent) => {
      if (e.detail === 0) fn();
    },
  };
}

export function PainelLuta() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const modo = useJogo((s) => s.modoCompra);
  const setModo = useJogo((s) => s.setModoCompra);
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
  const sug = melhorCompra(estado, gastando ? 1 : modo);

  let acaoSug = '';
  if (sug?.tipo === 'heroi') {
    const nome = HEROI_POR_ID[sug.id].nome;
    acaoSug = estado.herois[sug.id].nivel === 0 ? `Recrutar ${nome}` : `${nome} +${sug.quantidade}`;
  } else if (sug) acaoSug = `${CONSTRUCAO_POR_ID[sug.id].nome} +${sug.quantidade}`;

  return (
    <div className="painel-luta">
      <div className="luta-linha">
        <div className="luta-dano">
          <strong>{fmt(calcularDPS(estado))}</strong> <span className="texto-2">dano/s</span>
          {dpsDoEco(estado) > 0 && <span className="luta-eco">+{fmt(dpsDoEco(estado))} eco</span>}
          {rondando(estado) && <span className="luta-eco">Ronda +{BONUS_RONDA * 100}%</span>}
        </div>
        {estado.desafio !== 'silencio' && HEROIS.some((h) => habilidadeAprendida(estado, h.id)) && (
          <button
            className={`ficha ${automatico ? 'ligada' : ''}`}
            aria-pressed={automatico}
            aria-label="Habilidades automáticas, um pouco mais fracas"
            {...aoAcionar(() => setConfig({ habilidadesAuto: !automatico }))}
          >
            <Icone nome="auto" tam={18} /> Auto
          </button>
        )}
        <button className="ficha" aria-label={`Quantidade por compra: ${modo === 'max' ? 'máximo' : modo}`} {...aoAcionar(() => setModo(PROXIMO_MODO[String(modo)]))}>
          {modo === 'max' ? 'Máx' : `×${modo}`}
        </button>
        {chefeEspera ? (
          <button className="ficha desafio" aria-label={volta ? `Desafiar chefe. O grupo volta sozinho em até ${Math.ceil(combate.voltaEm)} segundos` : 'Desafiar chefe'} {...aoAcionar(desafiar)}>
            {volta && <span className="desafio-volta" style={{ transform: `scaleX(${Math.min(1, Math.max(1 - combate.voltaEm / VOLTA_CHEFE_S, calcularDPS(estado) / combate.voltaDano))})` }} />}
            <Icone nome="coroa" tam={18} /> Desafiar
          </button>
        ) : (
          <button className={`ficha ${combate.autoSubir ? 'ligada' : ''}`} aria-pressed={combate.autoSubir} {...aoAcionar(combate.autoSubir ? alternarAuto : desafiar)}>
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
            <button
              key={h.id}
              data-heroi={h.id}
              className={`retrato ${o.podeComprar ? 'pode' : ''} ${nivel === 0 ? 'novo' : ''} ${nivel > 0 && !lutando(estado, h.id) ? 'viajando' : ''}`}
              aria-label={`${nivel === 0 ? 'Recrutar' : 'Subir'} ${h.nome} por ${fmt(o.custo)} de ouro`}
              aria-disabled={!o.podeComprar}
              {...aoAcionar(() => o.podeComprar && comprarHeroi(h.id))}
            >
              <span className="retrato-foto">
                <Rosto heroi={h.id} draggable={false} />
                {emExpedicao(estado, h.id) && <Icone nome="bussola" tam={26} classe="retrato-viagem" />}
                <span className="retrato-nivel">{nivel === 0 ? '+' : nivel}</span>
              </span>
              <span className="retrato-custo">{fmt(o.custo)}</span>
            </button>
          );
        })}
      </div>

      {sug && (
        <div className="melhor-linha">
          {/* com o grupo comprando, o botão fica quieto: piscar dourado a cada compra cansaria */}
          <button className={`melhor ${sug.podeComprar && !gastando ? 'pode' : ''}`} aria-disabled={!sug.podeComprar} {...aoAcionar(comprarMelhor)}>
            {!sug.podeComprar && <span className="melhor-progresso" style={{ transform: `scaleX(${Math.min(1, estado.ouro / sug.custo)})` }} />}
            <span className="melhor-texto">
              <small>{gastando ? 'No automático' : sug.podeComprar ? 'Melhor compra' : 'Juntando para'}</small>
              {acaoSug}
            </span>
            <span className="melhor-custo">
              <Icone nome="ouro" /> {fmt(sug.custo)}
            </span>
          </button>
          {gastarLiberado(estado) && (
            <button className={`ficha gastar ${gastando ? 'ligada' : ''}`} aria-pressed={gastando} aria-label="Gastar ouro sozinho" {...aoAcionar(() => setConfig({ gastarSozinho: !gastando }))}>
              <Icone nome="auto" tam={20} />
              <small>Gastar</small>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
