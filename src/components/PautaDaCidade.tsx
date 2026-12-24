import { useState } from 'react';
import '../screens/estrada.css';
import { COR_HEROI } from '../cena/coreografia';
import { FRASE_POR_ID, FRASES } from '../game/data/frases';
import { CIDADE_POR_ID } from '../game/data/cidades';
import { HEROI_POR_ID } from '../game/data/herois';
import { aplausoPorCompasso, frasesDoTrio, valorNaRua, type Lugar } from '../game/estrada';
import type { Casa, HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';
import { Icone } from './Icone';
import { Rosto } from './Retrato';

export const vezes = (v: number) => `×${v >= 10 ? Math.round(v) : v.toFixed(1).replace('.', ',')}`;

interface TiraProps {
  lugar: Lugar;
  casas: readonly Casa[];
  escolhido: number | null;
  /** Compasso escrito que está soando. */
  aceso: number | null;
  voltas?: number;
  aoEscolher: (i: number) => void;
}

/** Os oito compassos em uma linha, cada um com o que rende nesta rua. */
export function TiraDaCidade({ lugar, casas, escolhido, aceso, voltas = 0, aoEscolher }: TiraProps) {
  const valores = aplausoPorCompasso(lugar, casas, voltas);
  const maior = Math.max(...valores);
  const contra = lugar.cidade === 'contramao';
  return (
    <div className={`tira-cidade ${contra ? 'contra' : ''}`} role="group" aria-label={contra ? 'Os oito compassos. Esta cidade lê da direita para a esquerda.' : 'Os oito compassos'}>
      {casas.map((c, i) => {
        const def = c === '' ? null : FRASE_POR_ID[c];
        return (
          <button
            key={i}
            className={`${i === escolhido ? 'escolhido' : ''} ${i === aceso ? 'tocando' : ''} ${def ? '' : 'pausa'}`}
            style={{ '--cor': def ? COR_HEROI[def.heroi] : undefined, '--rende': valores[i] / maior } as React.CSSProperties}
            aria-pressed={i === escolhido}
            aria-label={`Compasso ${i + 1}: ${def ? `${def.nome}, de ${HEROI_POR_ID[def.heroi].nome}` : 'pausa'}. Rende ${vezes(valores[i])}`}
            onClick={() => aoEscolher(i)}
          >
            <span className="tira-nota">{def && <Rosto heroi={def.heroi} draggable={false} />}</span>
            <b>{vezes(valores[i])}</b>
          </button>
        );
      })}
    </div>
  );
}

interface EscolhaProps {
  lugar: Lugar;
  casas: readonly Casa[];
  trio: readonly HeroiId[];
  i: number;
  voltas?: number;
  aoTrocar: (casas: Casa[]) => void;
  aoFechar?: () => void;
}

/** O que cabe no compasso escolhido, com quanto a música inteira ganha ou perde na troca. */
export function EscolhaDaFrase({ lugar, casas, trio, i, voltas = 0, aoTrocar, aoFechar }: EscolhaProps) {
  const estado = useJogo((s) => s.estado);
  const sabe = frasesDoTrio(estado, trio);
  const atual = casas[i];
  const com = (c: Casa) => casas.map((x, j) => (j === i ? c : x));
  const inteira = valorNaRua(lugar, casas, voltas);
  // quanto a música inteira muda, porque uma frase também mexe com as vizinhas
  const muda = (c: Casa) => Math.round((valorNaRua(lugar, com(c), voltas) / inteira - 1) * 100);
  const def = atual === '' ? null : FRASE_POR_ID[atual];
  const opcoes = FRASES.filter((f) => sabe.includes(f.id)).sort((a, b) => trio.indexOf(a.heroi) - trio.indexOf(b.heroi));
  return (
    <div className="escolha-frase">
      <div className="escolha-topo">
        <div className="cresce">
          <h3>
            {def ? def.nome : 'Pausa'} <small>compasso {i + 1}</small>
          </h3>
          <p className="texto-2">{def ? `${def.efeito(1)} ${def.lugar}` : lugar.cidade === 'falatorio' ? 'Aqui ninguém espera: a frase que vem depois perde metade da força.' : 'Ninguém toca. A frase que vier depois vale o dobro.'}</p>
        </div>
        {aoFechar && (
          <button className="painel-fechar" aria-label="Fechar as frases" onClick={aoFechar}>
            <Icone nome="fechar" tam={24} />
          </button>
        )}
      </div>
      <div className="frases-cidade" role="group" aria-label={`Trocar o compasso ${i + 1}`}>
        {(['', ...opcoes.map((f) => f.id)] as Casa[]).map((c) => {
          const f = c === '' ? null : FRASE_POR_ID[c];
          const m = muda(c);
          return (
            <button key={c} className={c === atual ? 'atual' : ''} style={{ '--cor': f ? COR_HEROI[f.heroi] : undefined } as React.CSSProperties} aria-pressed={c === atual} onClick={() => c !== atual && aoTrocar(com(c))}>
              {f ? <Rosto heroi={f.heroi} draggable={false} /> : <i aria-hidden="true" />}
              <span>
                <strong>{f ? f.nome : 'Pausa'}</strong>
                <small>{f ? f.resumo : 'Silêncio'}</small>
              </span>
              {c === atual ? <Icone nome="ok" tam={20} /> : <b className={m > 0 ? 'sobe' : ''}>{m > 0 ? `+${m}` : m < 0 ? `−${-m}` : 0}%</b>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Tira e escolha juntas, para escrever com calma. */
export function EditorDaCidade({ lugar, casas, trio, aceso, aoTrocar }: { lugar: Lugar; casas: readonly Casa[]; trio: readonly HeroiId[]; aceso: number | null; aoTrocar: (casas: Casa[]) => void }) {
  const [i, setI] = useState(0);
  return (
    <>
      <TiraDaCidade lugar={lugar} casas={casas} escolhido={i} aceso={aceso} aoEscolher={setI} />
      {CIDADE_POR_ID[lugar.cidade].id === 'contramao' && (
        <p className="texto-2 nota-contra">
          <Icone nome="voltar" tam={18} /> Eles leem da direita para a esquerda.
        </p>
      )}
      <EscolhaDaFrase lugar={lugar} casas={casas} trio={trio} i={i} aoTrocar={aoTrocar} />
    </>
  );
}
