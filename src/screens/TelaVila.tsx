import { MUSICA_DA_MARGEM } from '../game/data/cenas-estrada';
import { useEffect, useRef, useState } from 'react';
import { arte } from '../arte';
import { chaveDaPauta, ensaiar, pautaDaChave } from '../audio/som';
import { BotaoCompra } from '../components/BotaoCompra';
import { Icone } from '../components/Icone';
import { SeletorCompra } from '../components/SeletorCompra';
import { useFormato } from '../components/useFormato';
import { calcularOuroPorSegundo, construcaoRevelada, custoConstrucao, ofertaConstrucao, producaoBase, proximoMarco } from '../game/acampamento';
import { BONUS_VILA, FRACAO_REVELAR_CONSTRUCAO, MARCOS_CONSTRUCAO } from '../game/config';
import { CONSTRUCAO_POR_ID, CONSTRUCOES } from '../game/data/construcoes';
import { NOME_MERCADORA } from '../game/data/mercadora';
import { expedicoesLiberadas } from '../game/expedicoes';
import { multOuroGlobal } from '../game/multiplicadores';
import { musicaToca } from '../game/pauta';
import { nivelVila, textoUtilidade } from '../game/vila';
import type { ConstrucaoId } from '../game/types';
import { useNoite } from '../store/noite';
import { useJogo } from '../store/jogo';
import { EntradaEstrada } from './Estrada';
import { EntradaPraca } from './Praca';

/** Onde cada construção pisa no desenho da vila (medidas de scripts/gerar-arte.cjs), de trás para a frente. */
const LUGARES: [ConstrucaoId, number, number][] = [
  ['biblioteca', 180, 472],
  ['mina', 604, 478],
  ['fogueira', 395, 628],
  ['ferraria', 150, 662],
  ['mercado', 632, 668],
  ['horta', 392, 824],
];
const L = 780;
const A = 900;
const FIGURA = { w: 320 * 0.86, h: 330 * 0.86, base: 292 * 0.86 };

/** Na Vila toca a música que a cidade adotou, menos durante um chefe ou com outra tela por cima. */
function useMusicaDaCidade(): boolean {
  const delas = useJogo((s) => s.estado.estrada.naPraca === 'delas');
  const chave = useJogo((s) => chaveDaPauta(delas ? MUSICA_DA_MARGEM : s.estado.musica.daCidade));
  const livre = useJogo((s) => musicaToca(s.estado) && s.estado.combate.chefeTempoRestante === null && s.painel === null && s.leitura === null);
  const viajando = useNoite((s) => s.noite !== null);
  const toca = livre && !viajando && chave !== '';
  useEffect(() => {
    if (!toca) return;
    ensaiar(pautaDaChave(chave), delas ? 'margem' : 'grupo');
    return () => ensaiar(null);
  }, [toca, chave, delas]);
  return chave !== '';
}

/** A construção muda de tamanho nos marcos de 25 e 50. */
const tamanho = (qtd: number) => (qtd >= 50 ? 3 : qtd >= 25 ? 2 : 1);

export function TelaVila() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const modo = useJogo((s) => s.modoCompra);
  const comprar = useJogo((s) => s.comprarConstrucao);
  const [escolhida, setEscolhida] = useState<ConstrucaoId>(() => {
    const cabe = CONSTRUCOES.filter((c) => ofertaConstrucao(estado, c.id, 1).podeComprar);
    return (cabe[cabe.length - 1] ?? CONSTRUCOES[0]).id;
  });
  const cena = useRef<HTMLDivElement>(null);
  // com o celular deitado o desenho não cabe inteiro: abre já na construção escolhida
  useEffect(() => {
    cena.current?.querySelector('.escolhido')?.scrollIntoView({ block: 'center' });
  }, []);
  const temMusica = useMusicaDaCidade();
  const lerDeNovo = useJogo((s) => s.ler);
  const abrirMercador = useJogo((s) => s.abrirMercador);
  const abrirPainel = useJogo((s) => s.abrirPainel);
  const voltaram = estado.expedicoes.filter((e) => e.resta <= 0).length;
  const mult = multOuroGlobal(estado);
  const total = calcularOuroPorSegundo(estado);
  const proximaOculta = CONSTRUCOES.find((c) => !construcaoRevelada(estado, c.id));

  const c = CONSTRUCAO_POR_ID[escolhida];
  const revelada = construcaoRevelada(estado, escolhida);
  const qtd = estado.construcoes[escolhida];
  const nivel = nivelVila(qtd);
  const o = ofertaConstrucao(estado, escolhida, modo);
  const marco = proximoMarco(qtd, MARCOS_CONSTRUCAO);
  const rende = producaoBase(escolhida, qtd) * mult;
  const ganho = producaoBase(escolhida, qtd + o.quantidade) * mult - rende;

  return (
    <section className="tela tela-vila">
      <div className="vila-janela">
        <div className="vila-topo">
          <h2 className="titulo-tela">Vila</h2>
          <span>
            <strong className="numero-forte">+{fmt(total)}</strong> por segundo
          </span>
        </div>
        <div className="vila-atalhos">
          <EntradaPraca classe="vila-expedicoes vila-praca" />
          <EntradaEstrada />
          {expedicoesLiberadas(estado) && (
            <button className={`vila-expedicoes ${voltaram > 0 ? 'voltou' : ''}`} onClick={() => abrirPainel('expedicoes')}>
              <Icone nome="bussola" tam={24} />
              <span>
                Expedições
                <small>{voltaram > 0 ? `${voltaram === 1 ? 'Alguém voltou' : `${voltaram} voltaram`}` : estado.expedicoes.length > 0 ? `${estado.expedicoes.length} em viagem` : 'Ninguém viajando'}</small>
              </span>
            </button>
          )}
          {estado.mercador.visita && (
            <button className="vila-expedicoes vila-banca" onClick={abrirMercador}>
              <Icone nome="presente" tam={24} />
              <span>
                {NOME_MERCADORA}
                <small>Mercadora na vila</small>
              </span>
            </button>
          )}
        </div>
        {temMusica && (
          <button className="vila-cancao" aria-label={estado.estrada.naPraca === 'delas' ? 'Ouvir a música de Outra Margem' : 'Ouvir a praça tocar a sua música'} onClick={() => lerDeNovo(estado.estrada.naPraca === 'delas' ? { tipo: 'margem', id: 'margem' } : { tipo: 'praca', id: 'praca' })}>
            <Icone nome="nota" tam={26} />
          </button>
        )}
        <div ref={cena} className="vila-cena" style={{ backgroundImage: `url(${arte('vila')})` }}>
          {LUGARES.map(([id, x, y]) => {
            const n = estado.construcoes[id];
            const vista = construcaoRevelada(estado, id);
            const cabe = vista && ofertaConstrucao(estado, id, modo).podeComprar;
            const figura = n > 0 ? `vila-${id}-${tamanho(n)}` : 'vila-lote';
            return (
              <button
                key={id}
                className={`predio ${escolhida === id ? 'escolhido' : ''} ${cabe ? 'cabe' : ''}`}
                style={{ left: `${((x - FIGURA.w / 2) / L) * 100}%`, top: `${((y - FIGURA.base) / A) * 100}%`, width: `${(FIGURA.w / L) * 100}%` }}
                onClick={() => setEscolhida(id)}
                aria-pressed={escolhida === id}
                aria-label={vista ? `${CONSTRUCAO_POR_ID[id].nome}, ${n}` : 'Terreno vazio'}
              >
                <img key={figura} src={arte(figura)} alt="" draggable={false} />
                <span className="predio-placa">{!vista ? '?' : n === 0 ? 'Construir' : n}</span>
              </button>
            );
          })}
          {estado.mercador.visita && (
            <button className={`vila-mercadora ${estado.mercador.visita.vista ? '' : 'nova'}`} onClick={abrirMercador}>
              <img src={arte('mercadora')} alt="" draggable={false} />
              <span>{NOME_MERCADORA}</span>
            </button>
          )}
        </div>
      </div>

      <div className="vila-ficha">
        {revelada ? (
          <>
            <div className="linha-entre">
              <h3>{c.nome}</h3>
              <span>
                {qtd > 0 ? (
                  <>
                    <strong>{fmt(rende)}</strong>/s <span className="texto-2">({total > 0 ? Math.round((rende / total) * 100) : 0}% da vila)</span>
                  </>
                ) : (
                  <span className="texto-2">Ainda não construída</span>
                )}
              </span>
            </div>
            <div className="vila-util">
              <Icone nome={c.icone} tam={18} /> {textoUtilidade(escolhida, Math.max(1, nivel))}
            </div>
            {qtd > 0 && marco !== null && (
              <div className="heroi-marco">
                <span className="barra-mini">
                  <span style={{ width: `${(qtd / marco) * 100}%` }} />
                </span>
                {qtd} de {marco} para {Math.round(BONUS_VILA[escolhida] * (nivel + 1) * 100)}% e render ×2
              </div>
            )}
            {estado.desafio === 'longe' && <p className="texto-2">Dia de folga: neste desafio ninguém constrói.</p>}
            <div className="vila-compra">
              <SeletorCompra />
              <BotaoCompra
                classe="cresce"
                rotulo={
                  <>
                    {qtd === 0 ? 'Construir' : `+${o.quantidade}`} <small>rende +{fmt(ganho)}/s</small>
                  </>
                }
                custo={o.custo}
                habilitado={o.podeComprar}
                aoComprar={() => comprar(escolhida)}
              />
            </div>
          </>
        ) : (
          <>
            <h3>Terreno vazio</h3>
            <p className="texto-2">
              {proximaOculta?.id === escolhida
                ? `Junte ${fmt(custoConstrucao(escolhida, 0) * FRACAO_REVELAR_CONSTRUCAO)} de ouro para descobrir o que cabe aqui.`
                : 'Primeiro descubra as construções mais simples.'}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
