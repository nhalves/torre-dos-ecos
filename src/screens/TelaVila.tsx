import { MUSICA_DA_MARGEM } from '../game/data/cenas-estrada';
import { useEffect, useRef, useState } from 'react';
import { arte } from '../arte';
import { chaveDaPauta, ensaiar, pautaDaChave } from '../audio/som';
import { BotaoCompra } from '../components/BotaoCompra';
import { Icone } from '../components/Icone';
import { useFormato } from '../components/useFormato';
import { calcularOuroPorSegundo, construcaoRevelada, custoConstrucao, ofertaConstrucao } from '../game/acampamento';
import { FRACAO_REVELAR_CONSTRUCAO } from '../game/config';
import { CONSTRUCAO_POR_ID, CONSTRUCOES } from '../game/data/construcoes';
import { NOME_MERCADORA } from '../game/data/mercadora';
import { expedicoesLiberadas } from '../game/expedicoes';
import { musicaToca } from '../game/pauta';
import { textoUtilidade } from '../game/vila';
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

/** A construção cresce no desenho nos níveis 5 e 12. */
const tamanho = (nivel: number) => (nivel >= 12 ? 3 : nivel >= 5 ? 2 : 1);

export function TelaVila() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const comprar = useJogo((s) => s.comprarConstrucao);
  const [escolhida, setEscolhida] = useState<ConstrucaoId>(() => {
    const cabe = CONSTRUCOES.filter((c) => ofertaConstrucao(estado, c.id).podeComprar);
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
  const total = calcularOuroPorSegundo(estado);
  const proximaOculta = CONSTRUCOES.find((c) => !construcaoRevelada(estado, c.id));

  const c = CONSTRUCAO_POR_ID[escolhida];
  const revelada = construcaoRevelada(estado, escolhida);
  const nivel = estado.construcoes[escolhida];
  const o = ofertaConstrucao(estado, escolhida);
  const comMais = calcularOuroPorSegundo({ ...estado, construcoes: { ...estado.construcoes, fogueira: estado.construcoes.fogueira + 1 } });
  // a Fogueira se mede em ouro; as outras, no que fazem pelo grupo
  const efeito = (n: number) => (escolhida === 'fogueira' ? `${fmt(n > estado.construcoes.fogueira ? comMais : total)} de ouro por segundo` : textoUtilidade(escolhida, n));

  return (
    <section className="tela tela-vila">
      <div className="vila-janela">
        <div className="vila-topo">
          <h2 className="titulo-tela">Vila</h2>
          <span>
            Fogueira: <strong className="numero-forte">+{fmt(total)}</strong> de ouro por segundo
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
            const cabe = vista && ofertaConstrucao(estado, id).podeComprar;
            const figura = n > 0 ? `vila-${id}-${tamanho(n)}` : 'vila-lote';
            return (
              <button
                key={id}
                className={`predio ${escolhida === id ? 'escolhido' : ''} ${cabe ? 'cabe' : ''}`}
                style={{ left: `${((x - FIGURA.w / 2) / L) * 100}%`, top: `${((y - FIGURA.base) / A) * 100}%`, width: `${(FIGURA.w / L) * 100}%` }}
                onClick={() => setEscolhida(id)}
                aria-pressed={escolhida === id}
                aria-label={vista ? `${CONSTRUCAO_POR_ID[id].nome}, nível ${n}` : 'Terreno vazio'}
              >
                <img key={figura} src={arte(figura)} alt="" draggable={false} />
                <span className="predio-placa">
                  {!vista ? '?' : n === 0 ? 'Construir' : (
                    <>
                      {CONSTRUCAO_POR_ID[id].nome} <b>{n}</b>
                    </>
                  )}
                </span>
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
              <span className="texto-2">{nivel > 0 ? `Nível ${nivel}` : 'Ainda não construída'}</span>
            </div>
            <div className="vila-efeito">
              <Icone nome={c.icone} tam={22} />
              <span className="cresce">
                {nivel > 0 && <span>{efeito(nivel)}</span>}
                {o.quantidade > 0 && <strong>{nivel > 0 ? 'Próximo: ' : ''}{efeito(nivel + 1)}</strong>}
              </span>
            </div>
            {estado.desafio === 'longe' && <p className="texto-2">Dia de folga: neste desafio ninguém constrói.</p>}
            <div className="vila-compra">
              <BotaoCompra
                classe="cresce"
                rotulo={o.quantidade === 0 ? 'Nível máximo' : nivel === 0 ? 'Construir' : `Subir para o nível ${nivel + 1}`}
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
