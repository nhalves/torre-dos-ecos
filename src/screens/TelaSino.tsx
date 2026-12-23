import { useState } from 'react';
import { arte } from '../arte';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { useFormato } from '../components/useFormato';
import { ANDAR_PRESTIGIO, ECO_ALCANCE } from '../game/config';
import { NOS_ECO } from '../game/data/arvore';
import { formatarPercentual } from '../game/format';
import {
  andarInicialRun,
  bonusEcosNaoGastos,
  custoNo,
  ecosAoPrestigiar,
  efeitoNo,
  noNoMaximo,
  ouroInicialRun,
  podeComprarNo,
  prestigioLiberado,
  proximoAndarComMaisEcos,
} from '../game/prestigio';
import type { NoEcoId } from '../game/types';
import { useJogo } from '../store/jogo';

/** Posição dos bônus nas duas ondas que saem do sino (em % da caixa). */
const LUGARES: Record<NoEcoId, [number, number]> = {
  ganancia: [16, 36],
  furia: [50, 47],
  paciencia: [84, 36],
  heranca: [16, 74],
  salto: [50, 82],
  sorte: [84, 74],
};

export function TelaSino() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const prestigiar = useJogo((s) => s.prestigiar);
  const comprarNo = useJogo((s) => s.comprarNo);
  const [escolhido, setEscolhido] = useState<NoEcoId>(() => NOS_ECO.find((n) => podeComprarNo(estado, n.id))?.id ?? 'ganancia');
  const [confirmando, setConfirmando] = useState(false);
  const liberado = prestigioLiberado(estado);
  const ganho = ecosAoPrestigiar(estado);
  const no = NOS_ECO.find((n) => n.id === escolhido)!;
  const nivel = estado.arvoreEcos[escolhido];
  const cheio = noNoMaximo(estado, escolhido);

  return (
    <section className="tela tela-sino">
      <div className="linha-entre">
        <h2 className="titulo-tela">O Grande Sino</h2>
        <span className="texto-2">{estado.estatisticas.prestigios === 0 ? 'Nunca tocado' : `Tocado ${fmt(estado.estatisticas.prestigios)}×`}</span>
      </div>

      <div className="sino-ondas">
        <span className="onda o1" />
        <span className="onda o2" />
        <span className="onda o3" />
        <img className="sino-parado" src={arte('sino')} alt="" />
        {NOS_ECO.map((n) => {
          const [x, y] = LUGARES[n.id];
          const nv = estado.arvoreEcos[n.id];
          return (
            <button
              key={n.id}
              className={`no ${nv > 0 ? 'aceso' : ''} ${podeComprarNo(estado, n.id) ? 'cabe' : ''} ${escolhido === n.id ? 'escolhido' : ''}`}
              style={{ left: `${x}%`, top: `${y}%` }}
              aria-pressed={escolhido === n.id}
              onClick={() => setEscolhido(n.id)}
            >
              <span className="no-bola">
                <Icone nome={n.icone} tam={28} />
                {nv > 0 && <span className="no-nivel">{nv}</span>}
              </span>
              {n.nome}
            </button>
          );
        })}
      </div>

      <div className="no-ficha">
        <div className="cresce">
          <strong>{no.nome}</strong>
          <div className="texto-2">
            {nivel > 0 ? `Agora: ${efeitoNo(no.id, nivel, fmt)}` : no.descricao}
            {!cheio && (
              <>
                <br />
                <span className="positivo">Nível {nivel + 1}: {efeitoNo(no.id, nivel + 1, fmt)}</span>
              </>
            )}
          </div>
        </div>
        <button className="botao botao-compra" disabled={!podeComprarNo(estado, no.id)} onClick={() => comprarNo(no.id)}>
          {cheio ? (
            'Completo'
          ) : (
            <>
              <span>Despertar</span>
              <span className="preco">
                <Icone nome="eco" tam={16} /> {fmt(custoNo(nivel))}
              </span>
            </>
          )}
        </button>
      </div>
      <p className="texto-2 sino-nota">
        {estado.ecos > 0
          ? `Seus ${fmt(estado.ecos)} Ecos guardados já dão +${formatarPercentual(bonusEcosNaoGastos(estado))} de dano e ouro. Ao gastar, esse bônus diminui.`
          : 'Cada Eco guardado aumenta dano e ouro em 5%, um por cima do outro. Gastos aqui, viram bônus permanentes.'}
      </p>

      <div className="sino-pe">
        {liberado ? (
          <button className="melhor pode" onClick={() => (estado.configuracoes.confirmarPrestigio ? setConfirmando(true) : prestigiar())}>
            <span className="melhor-texto">
              <small>Recomeçar mais forte</small>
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
              <button className="botao cresce" onClick={prestigiar}>
                <span>Tocar o Sino</span>
                <span className="preco">
                  <Icone nome="eco" tam={16} /> +{fmt(ganho)}
                </span>
              </button>
            </>
          }
        >
          <p>A badalada faz a torre esquecer esta subida. Vocês voltam ao pé da escada, e o som volta como Ecos.</p>
          <div className="duas-colunas">
            <div>
              <h3 className="subtitulo">Volta ao começo</h3>
              <p>Ouro, andar, níveis dos heróis e a vila</p>
            </div>
            <div>
              <h3 className="subtitulo positivo">Fica com você</h3>
              <p>Ecos, bônus do Sino, equipamentos, fragmentos, memórias, lembranças e conquistas</p>
            </div>
          </div>
          <p>O grupo de agora vira um eco e luta com vocês até perto do andar {Math.floor(estado.andarMax * ECO_ALCANCE)}.</p>
          {estado.expedicoes.length > 0 && <p>Quem está em viagem volta antes da badalada, com os fragmentos que já juntou.</p>}
          <p className="texto-2">
            A próxima subida começa no andar {andarInicialRun(estado)} com {fmt(ouroInicialRun(estado))} de ouro. Se chegar antes ao andar {proximoAndarComMaisEcos(estado)}, o Sino rende mais.
          </p>
        </Painel>
      )}
    </section>
  );
}
