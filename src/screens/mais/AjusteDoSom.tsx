import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { atrasoDoSom, guardarAtraso, medirAtraso, TOQUES_PARA_MEDIR } from '../../audio/atraso';
import { baterParaMedir, calar } from '../../audio/som';
import { Icone } from '../../components/Icone';
import { Painel } from '../../components/Painel';
import { useJogo } from '../../store/jogo';

const INTERVALO_S = 0.75;

type Etapa = 'pronto' | 'medindo' | 'feito' | 'espalhado' | 'semSom';

/** Fone sem fio atrasa o som: a pessoa toca junto com o que ouve, e o anel passa a fechar nessa hora. */
export function AjusteDoSom() {
  const [aberto, setAberto] = useState(false);
  const ms = Math.round(atrasoDoSom() * 1000);
  return (
    <>
      <button className="config-ir" onClick={() => setAberto(true)}>
        <span className="cresce">
          <span className="nome">Ajustar para fone sem fio</span>
          <span className="texto-2">{ms > 0 ? `Ajustado em ${ms} ms` : 'Acerta o anel com o som que chega atrasado'}</span>
        </span>
        <Icone nome="direita" tam={20} />
      </button>
      {aberto && createPortal(<Medida aoFechar={() => setAberto(false)} />, document.body)}
    </>
  );
}

function Medida({ aoFechar }: { aoFechar: () => void }) {
  const [etapa, setEtapa] = useState<Etapa>('pronto');
  const [feitos, setFeitos] = useState(0);
  const toques = useRef<number[]>([]);
  const primeira = useRef(0);
  const ligado = useJogo((s) => s.estado.configuracoes.volumeMusica > 0 || s.estado.configuracoes.volumeEfeitos > 0);
  const ms = Math.round(atrasoDoSom() * 1000);

  // a música para enquanto se mede, e volta ao sair
  useEffect(() => {
    if (etapa !== 'medindo') return;
    calar(true);
    return () => calar(false);
  }, [etapa]);

  // ninguém tocou até o fim das batidas
  useEffect(() => {
    if (etapa !== 'medindo') return;
    const id = window.setTimeout(() => setEtapa('espalhado'), (1.5 + (TOQUES_PARA_MEDIR + 5) * INTERVALO_S) * 1000);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const comecar = () => {
    const hora = ligado ? baterParaMedir(TOQUES_PARA_MEDIR + 4, INTERVALO_S) : null;
    if (hora === null) return setEtapa('semSom');
    toques.current = [];
    primeira.current = hora;
    setFeitos(0);
    setEtapa('medindo');
  };

  const tocar = (t: number) => {
    // antes da primeira batida ainda não há o que acompanhar
    if (t < primeira.current - 0.1) return;
    toques.current.push(t);
    setFeitos(toques.current.length);
    if (toques.current.length < TOQUES_PARA_MEDIR) return;
    const atraso = medirAtraso(toques.current, primeira.current, INTERVALO_S);
    if (atraso !== null) guardarAtraso(atraso);
    setEtapa(atraso === null ? 'espalhado' : 'feito');
  };

  return (
    <Painel
      titulo="Fone sem fio"
      aoFechar={aoFechar}
      rodape={
        etapa !== 'medindo' && (
          <>
            {ms > 0 && (
              <button
                className="botao botao-sec"
                onClick={() => {
                  guardarAtraso(0);
                  aoFechar();
                }}
              >
                Tirar o ajuste
              </button>
            )}
            <button className="botao cresce" onClick={etapa === 'feito' ? aoFechar : comecar}>
              {etapa === 'feito' ? 'Pronto' : etapa === 'pronto' ? 'Começar' : 'Tentar de novo'}
            </button>
          </>
        )
      }
    >
      {etapa === 'medindo' ? (
        <button
          className="toque-do-ajuste"
          onPointerDown={(e) => {
            if (e.button === 0) tocar(e.timeStamp / 1000);
          }}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              tocar(e.timeStamp / 1000);
            }
          }}
        >
          <strong>Toque aqui a cada batida</strong>
          <span>
            {feitos} de {TOQUES_PARA_MEDIR}
          </span>
        </button>
      ) : (
        <p role="status">
          {etapa === 'pronto' && 'O som do fone sem fio chega atrasado, e o anel parece fechar antes da música. Toque junto com cada batida que você ouvir, e o jogo acerta a diferença.'}
          {etapa === 'feito' && (ms > 0 ? `Seu som chega ${ms} ms depois. Agora o anel fecha junto com o que você ouve.` : 'Seu som já chega na hora certa. Nada a ajustar.')}
          {etapa === 'espalhado' && 'Não deu para medir: os toques não seguiram as batidas. Escute as primeiras e toque só depois.'}
          {etapa === 'semSom' && 'Para medir, ligue o volume da música ou dos efeitos.'}
        </p>
      )}
      <p className="texto-2">O ajuste vale só para este aparelho. Se trocar de fone, meça de novo.</p>
    </Painel>
  );
}
