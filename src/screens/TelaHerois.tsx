import { useState } from 'react';
import { BotaoCompra } from '../components/BotaoCompra';
import { SeletorCompra } from '../components/SeletorCompra';
import { useFormato } from '../components/useFormato';
import { Icone } from '../components/Icone';
import { classeDe, podePromover } from '../game/classes';
import { CLASSE_POR_ID } from '../game/data/classes';
import { proximoMarco } from '../game/acampamento';
import { MARCOS_HEROI } from '../game/config';
import { HEROIS } from '../game/data/herois';
import { calcularDPS, danoHeroi, lutando, multDanoGlobal, ofertaHeroi } from '../game/herois';
import { foraDoDesafio } from '../game/desafios';
import { formatarTempo } from '../game/format';
import { velocidadeViagem } from '../game/vila';
import type { HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';
import { FaixaDuetos } from './Duetos';
import { FichaHeroi } from './FichaHeroi';
import { Figura } from '../components/Retrato';

/** Só horas ou só minutos, para caber na linha do herói; o tempo exato está nas Expedições. */
const tempoCurto = (segundos: number) => formatarTempo(segundos > 5400 ? Math.round(segundos / 3600) * 3600 : Math.ceil(Math.max(1, segundos) / 60) * 60);

export function TelaHerois() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const modo = useJogo((s) => s.modoCompra);
  const comprar = useJogo((s) => s.comprarHeroi);
  const [ficha, setFicha] = useState<HeroiId | null>(null);
  const mult = multDanoGlobal(estado);
  const proximoRecruta = HEROIS.find((h) => estado.herois[h.id].nivel === 0 && !foraDoDesafio(estado, h.id));
  const somaDano = HEROIS.reduce((t, h) => t + (lutando(estado, h.id) ? danoHeroi(estado, h.id) : 0), 0);

  return (
    <section className="tela">
      <div className="linha-entre">
        <h2 className="titulo-tela">Heróis</h2>
        <span>
          <strong className="numero-forte">{fmt(calcularDPS(estado))}</strong> <span className="texto-2">de dano/s</span>
        </span>
      </div>
      <FaixaDuetos />
      <SeletorCompra />
      <div className="lista-herois">
        {HEROIS.map((h) => {
          const nivel = estado.herois[h.id].nivel;
          if (nivel === 0 && h.id !== proximoRecruta?.id) {
            return (
              <div key={h.id} className="heroi-linha h-distante">
                <span className="heroi-figura">
                  <Figura heroi={h.id} />
                </span>
                <span className="texto-2">{foraDoDesafio(estado, h.id) ? 'Ficou na praça, ouvindo' : 'Ainda perdido na torre'}</span>
              </div>
            );
          }
          const o = ofertaHeroi(estado, h.id, modo);
          const marco = proximoMarco(nivel, MARCOS_HEROI);
          const classe = classeDe(estado, h.id);
          const viagem = estado.expedicoes.find((e) => e.heroi === h.id);
          const parte = somaDano > 0 ? danoHeroi(estado, h.id) / somaDano : 0;
          return (
            <div key={h.id} className={`heroi-linha h-${h.id} ${nivel === 0 ? 'h-novo' : ''}`}>
              <button className="heroi-abrir" onClick={() => setFicha(h.id)} aria-label={`Ver ficha de ${h.nome}`}>
                <span className="heroi-figura">
                  <Figura heroi={h.id} />
                </span>
                <span className="heroi-dados">
                  <span className="heroi-nome">
                    {h.nome} {nivel > 0 && <small>{nivel}</small>}
                  </span>
                  {classe && <span className="heroi-classe">{CLASSE_POR_ID[classe].nome}</span>}
                  <span className="heroi-dano">
                    {nivel > 0 ? (
                      <>
                        {fmt(danoHeroi(estado, h.id) * mult)}/s <em>{Math.round(parte * 100)}%</em>
                        {viagem && (
                          <span className="eco">
                            {' '}
                            <Icone nome="bussola" tam={15} rotulo="Em viagem" /> {viagem.resta > 0 ? tempoCurto(viagem.resta / velocidadeViagem(estado)) : 'Voltou'}
                          </span>
                        )}
                      </>
                    ) : (
                      h.passiva
                    )}
                  </span>
                  {podePromover(estado, h.id) ? (
                    <span className="heroi-promove">
                      <Icone nome="medalha" tam={18} /> Promoção liberada
                    </span>
                  ) : nivel > 0 && marco !== null && (
                    <span className="heroi-marco">
                      <span className="barra-mini">
                        <span style={{ width: `${(nivel / marco) * 100}%` }} />
                      </span>
                      ×2 no {marco}
                    </span>
                  )}
                </span>
              </button>
              <BotaoCompra rotulo={nivel === 0 ? 'Chamar' : `+${o.quantidade}`} custo={o.custo} habilitado={o.podeComprar} aoComprar={() => comprar(h.id)} naLista />
            </div>
          );
        })}
      </div>
      {ficha && <FichaHeroi id={ficha} aoFechar={() => setFicha(null)} aoTrocar={setFicha} />}
    </section>
  );
}
