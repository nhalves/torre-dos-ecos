import { Rosto } from '../../components/Retrato';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { arte } from '../../arte';
import { Sino } from '../../components/Sino';
import { Icone } from '../../components/Icone';
import { TEMAS } from '../../game/data/temas';
import { COLECOES } from '../../game/data/memorias';
import { achadasNaRegiao, memoriaPendente } from '../../game/memorias';
import { useFormato } from '../../components/useFormato';
import { janelasAbertas } from '../../game/manha';
import { ANDAR_PORTAS, JANELA_DANO } from '../../game/config';
import { instrumentoDoAndar, proximoInstrumento } from '../../game/instrumentos';
import { pautaAberta, plateiaDoAndar, proximoConcerto } from '../../game/pauta';
import { proximoReflexo, reflexoDoAndar, reflexosSoltos } from '../../game/reflexos';
import { haChefe, temaDoAndar } from '../../game/monstros';
import { useJogo } from '../../store/jogo';

/** A torre inteira, de cima para baixo. No modo `resumo` só mostra onde o grupo está. */
export function Mapa({ resumo = false, aoViajar }: { resumo?: boolean; aoViajar?: () => void }) {
  const andar = useJogo((s) => s.estado.andarAtual);
  const max = useJogo((s) => s.estado.andarMax);
  const recorde = useJogo((s) => Math.max(s.estado.estatisticas.andarMaxHistorico, s.estado.andarMax));
  const ir = useJogo((s) => s.irParaAndar);
  const memorias = useJogo((s) => s.estado.memorias);
  const amigos = useJogo((s) => s.estado.praca.amigos);
  const proximo = proximoInstrumento(useJogo.getState().estado);
  const comMusica = useJogo((s) => pautaAberta(s.estado));
  const concerto = comMusica ? proximoConcerto(useJogo.getState().estado) : null;
  const reflexo = proximoReflexo(useJogo.getState().estado);
  const janelas = janelasAbertas(recorde);
  const fmt = useFormato();
  const aqui = useRef<HTMLDivElement>(null);
  const atual = temaDoAndar(andar).indice;

  useEffect(() => {
    // rola só a lista do mapa, nunca a página
    const faixa = aqui.current;
    const lista = faixa?.closest<HTMLElement>('.painel-corpo, .coluna-mapa');
    if (faixa && lista) lista.scrollTop += faixa.getBoundingClientRect().top - lista.getBoundingClientRect().top - lista.clientHeight / 2 + faixa.clientHeight / 2;
  }, [atual]);

  const faixas = TEMAS.map((t, i) => {
    const de = i === 0 ? 1 : TEMAS[i - 1].ate + 1;
    const ate = Number.isFinite(t.ate) ? t.ate : Math.max(de + 59, Math.ceil(recorde / 10) * 10 + 10);
    const chefes: number[] = [];
    for (let a = Math.ceil(de / 10) * 10; a <= ate; a += 10) chefes.push(a);
    // seis chefes em volta de onde o grupo chegou
    const proximo = chefes.findIndex((c) => c >= max);
    const inicio = Math.max(0, Math.min(chefes.length - 6, proximo < 0 ? chefes.length : proximo - 3));
    return { t, i, de, ate, chefes: chefes.slice(inicio, inicio + 6) };
  }).reverse();

  return (
    <div className={`mapa ${resumo ? 'resumo' : ''}`}>
      <Sino classe="mapa-sino" />
      {faixas.map(({ t, i, de, ate, chefes }) => {
        const chegou = max >= de;
        const pendente = !resumo && memorias ? memoriaPendente(useJogo.getState().estado, i) : null;
        return (
          <div key={t.nome} ref={i === atual ? aqui : undefined} className={`faixa ${chegou ? '' : 'escura'} ${i === atual ? 'atual' : ''}`} style={{ marginInline: `${i * 1.7}%`, backgroundImage: `url(${arte(`fundo${i}l`)})` }}>
            <div className="faixa-nome">
              <strong>{t.nome}</strong>
              <span>{Number.isFinite(t.ate) ? `Andares ${de} a ${ate}` : `Do andar ${de} em diante`}</span>
              {!resumo && recorde >= de && t.regra && <em>{t.regra.nome}</em>}
              {!resumo && proximo && proximo.andar >= de && proximo.andar <= t.ate && recorde >= ANDAR_PORTAS && (
                <span className="faixa-instrumento">
                  <img src={arte(`instrumento-${proximo.def.heroi}`)} alt="" /> {proximo.def.nome}, andar {proximo.andar}
                </span>
              )}
              {!resumo && reflexo && reflexo.andar >= de && reflexo.andar <= t.ate && recorde >= ANDAR_PORTAS && (
                <span className="faixa-instrumento">
                  <img src={arte(reflexo.chefe.arte)} alt="" /> {reflexo.chefe.nome}, andar {reflexo.andar}
                </span>
              )}
              {!resumo && janelas > 0 && !Number.isFinite(t.ate) && (
                <span className="faixa-instrumento">
                  <Icone nome="alvorada" tam={22} /> {janelas === 1 ? '1 janela aberta' : `${janelas} janelas abertas`}: dano ×{fmt(JANELA_DANO ** janelas)}
                </span>
              )}
              {!resumo && concerto && concerto.andar >= de && concerto.andar <= t.ate && (
                <span className="faixa-instrumento">
                  <img src={arte(concerto.plateia.chefe.arte)} alt="" /> Concerto: {concerto.plateia.nome}, andar {concerto.andar}
                </span>
              )}
            </div>
            {!resumo && recorde >= de && (
              <div className="faixa-memorias">
                <Icone nome="pergaminho" tam={18} /> {achadasNaRegiao(useJogo.getState().estado, i)} de {COLECOES[i].memorias.length}
              </div>
            )}
            {amigos.some((a) => a.andar >= de && (a.andar <= t.ate)) && !resumo && (
              <div className="faixa-amigos">
                {amigos.filter((a) => a.andar >= de && a.andar <= t.ate).map((a) => (
                  <span key={a.id}>
                    {a.nome}, andar {a.andar}
                  </span>
                ))}
              </div>
            )}
            {i === atual && (
              <div className="faixa-aqui">
                <Rosto heroi="bruna" />
                Andar {andar}
              </div>
            )}
            {!resumo && (
              <div className="faixa-chefes">
                {pendente && (
                  <button
                    className="chefe-no memoria-no"
                    aria-label={`Ir ao andar ${pendente.andar}, onde brilha uma memória`}
                    onClick={() => {
                      ir(pendente.andar);
                      aoViajar?.();
                    }}
                  >
                    <Icone nome="brilho" tam={18} />
                    {pendente.andar}
                  </button>
                )}
                {chefes.map((c) => (
                  <button
                    key={c}
                    className={`chefe-no ${c < max ? 'vencido' : ''} ${c === andar ? 'aqui' : ''}`}
                    disabled={c > max}
                    aria-label={`Chefe do andar ${c}${instrumentoDoAndar(c) ? `, que guarda ${instrumentoDoAndar(c)!.oNome}` : ''}${comMusica && plateiaDoAndar(c) ? `, concerto para: ${plateiaDoAndar(c)!.nome}` : ''}${reflexosSoltos(useJogo.getState().estado) && reflexoDoAndar(c) ? `, ${reflexoDoAndar(c)!.chefe.nome}` : ''}${c < max ? ', vencido' : c > max ? ', ainda não alcançado' : ''}`}
                    onClick={() => {
                      ir(c);
                      aoViajar?.();
                    }}
                  >
                    {instrumentoDoAndar(c) && c >= max ? <img src={arte(`instrumento-${instrumentoDoAndar(c)!.heroi}`)} alt="" /> : <Icone nome={comMusica && plateiaDoAndar(c) && c >= max ? 'nota' : c < max ? 'ok' : c > max ? 'cadeado' : 'coroa'} tam={18} />}
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
      {recorde > max && <p className="texto-2 centro">Recorde de todas as subidas: andar {recorde}</p>}
    </div>
  );
}

/** Escolha de qualquer andar já alcançado. */
export function Viagem({ aoViajar }: { aoViajar: () => void }) {
  const andar = useJogo((s) => s.estado.andarAtual);
  const max = useJogo((s) => s.estado.andarMax);
  const ir = useJogo((s) => s.irParaAndar);
  const [alvo, setAlvo] = useState(andar);
  if (max < 2) return <p className="texto-2">Vença os monstros deste andar para abrir o próximo.</p>;
  return (
    <div className="viagem">
      <label>
        <span>
          Andar {alvo}
          {haChefe(useJogo.getState().estado, alvo) && <span className="negativo"> (chefe)</span>}
        </span>
        <input type="range" min={1} max={max} value={Math.min(alvo, max)} style={{ '--v': `${((Math.min(alvo, max) - 1) / (max - 1)) * 100}%` } as CSSProperties} onChange={(e) => setAlvo(Number(e.target.value))} aria-label="Escolher andar" />
      </label>
      <button
        className="botao botao-eco"
        disabled={alvo === andar}
        onClick={() => {
          ir(alvo);
          aoViajar();
        }}
      >
        {alvo === andar ? 'Você está aqui' : 'Viajar'}
      </button>
    </div>
  );
}
