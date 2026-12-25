import { decimal } from '../game/format';
import { useEffect, useState } from 'react';
import '../screens/estrada.css';
import { COR_HEROI } from '../cena/coreografia';
import { PAUTA_COMPASSOS } from '../game/config';
import { FRASE_POR_ID, FRASES } from '../game/data/frases';
import { CIDADE_POR_ID } from '../game/data/cidades';
import { HEROI_POR_ID } from '../game/data/herois';
import { aplausoPorCompasso, frasesDoTrio, lida, valorNaRua, type Lugar } from '../game/estrada';
import type { NomeIcone } from '../game/data/icones';
import type { Casa, CidadeId, HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';
import { Icone } from './Icone';
import { Rosto } from './Retrato';

export const vezes = (v: number) => `×${v >= 10 ? Math.round(v) : decimal(v.toFixed(1))}`;

interface TiraProps {
  lugar: Lugar;
  casas: readonly Casa[];
  escolhido: number | null;
  /** Compasso escrito que está soando. */
  aceso: number | null;
  voltas?: number;
  aoEscolher: (i: number) => void;
}

const FOLHAS = ['Frente', 'Verso'];

/** Oito compassos em uma linha, cada um com o que rende nesta rua. Com duas páginas, mostra a que soa ou a escolhida. */
export function TiraDaCidade({ lugar, casas, escolhido, aceso, voltas = 0, aoEscolher }: TiraProps) {
  const { aoContrario, paginas, escreve } = CIDADE_POR_ID[lugar.cidade];
  const [olhando, setOlhando] = useState<number | null>(null);
  const soa = aceso === null ? null : Math.floor(aceso / PAUTA_COMPASSOS);
  // quem espiou a outra folha volta a acompanhar a música quando ela chega lá
  useEffect(() => setOlhando(null), [soa]);
  const folha = escolhido !== null ? Math.floor(escolhido / PAUTA_COMPASSOS) : (olhando ?? soa ?? 0);
  const valores = aplausoPorCompasso(lugar, casas, voltas);
  const maior = Math.max(...valores);
  const toda = lida({ cidade: lugar.cidade, resposta: lugar.resposta }, casas);
  const inicio = folha * PAUTA_COMPASSOS;
  const outra = paginas > 1 ? casas.slice(((folha + 1) % paginas) * PAUTA_COMPASSOS, ((folha + 1) % paginas) * PAUTA_COMPASSOS + PAUTA_COMPASSOS) : [];
  return (
    <div className={`tira-toda ${paginas > 1 ? 'com-folhas' : ''}`}>
      {paginas > 1 && (
        <div className="folhas" role="group" aria-label="As duas folhas da música">
          {FOLHAS.map((nome, n) => (
            <button key={nome} className={`${n === folha ? 'aberta' : ''} ${n === soa ? 'soa' : ''}`} aria-pressed={n === folha} onClick={() => (escolhido === null ? setOlhando(n) : aoEscolher(n * PAUTA_COMPASSOS + (escolhido % PAUTA_COMPASSOS)))}>
              {nome}
              {n === soa && <Icone nome="nota" tam={18} />}
            </button>
          ))}
        </div>
      )}
      <div className={`tira-cidade em-${lugar.cidade} ${aoContrario ? 'contra' : ''}`} role="group" aria-label={aoContrario ? 'Os oito compassos. Esta cidade lê da direita para a esquerda.' : paginas > 1 ? `Os oito compassos: ${FOLHAS[folha].toLowerCase()}` : 'Os oito compassos'}>
        {Array.from({ length: PAUTA_COMPASSOS }, (_, k) => {
          const i = inicio + k;
          const delas = k >= escreve;
          const c = delas ? toda[i] : casas[i];
          const def = c === '' ? null : FRASE_POR_ID[c];
          const repete = c !== '' && outra.includes(c);
          return (
            <button
              key={k}
              className={`${i === escolhido ? 'escolhido' : ''} ${i === aceso ? 'tocando' : ''} ${def ? '' : 'pausa'} ${delas ? 'delas' : ''} ${repete ? 'repete' : ''}`}
              style={{ '--cor': def ? COR_HEROI[def.heroi] : undefined, '--rende': valores[i] / maior } as React.CSSProperties}
              disabled={delas}
              aria-pressed={delas ? undefined : i === escolhido}
              aria-label={`Compasso ${k + 1}${delas ? ', da cidade' : ''}: ${def ? `${def.nome}, de ${HEROI_POR_ID[def.heroi].nome}` : 'pausa'}. Rende ${vezes(valores[i])}${repete ? '. Repetida na outra folha' : ''}`}
              onClick={() => aoEscolher(i)}
            >
              <span className="tira-nota">{def && <Rosto heroi={def.heroi} draggable={false} />}</span>
              <b>{vezes(valores[i])}</b>
            </button>
          );
        })}
      </div>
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
            {def ? def.nome : 'Pausa'} <small>
              compasso {(i % PAUTA_COMPASSOS) + 1}
              {CIDADE_POR_ID[lugar.cidade].paginas > 1 && `, ${FOLHAS[Math.floor(i / PAUTA_COMPASSOS)].toLowerCase()}`}
            </small>
          </h3>
          <p className="texto-2">{def ? `${def.efeito(1)} ${def.lugar}` : (CIDADE_POR_ID[lugar.cidade].pausa ?? 'Ninguém toca. A frase que vier depois vale o dobro.')}</p>
        </div>
        {aoFechar && (
          <button className="painel-fechar" aria-label="Fechar as frases" onClick={aoFechar}>
            <Icone nome="fechar" tam={24} />
          </button>
        )}
      </div>
      <div className="frases-cidade" role="group" aria-label={`Trocar o compasso ${(i % PAUTA_COMPASSOS) + 1}`}>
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

/** Uma linha para ler a tira, nas cidades em que ela não é a de sempre. */
const NOTA_DA_TIRA: Partial<Record<CidadeId, { icone: NomeIcone; texto: string }>> = {
  contramao: { icone: 'voltar', texto: 'Eles leem da direita para a esquerda.' },
  trespassos: { icone: 'nota', texto: 'Os compassos marcados caem no passo forte.' },
  virafolha: { icone: 'pergaminho', texto: 'Canto vermelho: a frase está nas duas folhas.' },
  outramargem: { icone: 'amigos', texto: 'Os quatro últimos são a resposta da rua.' },
};

/** Tira e escolha juntas, para escrever com calma. */
export function EditorDaCidade({ lugar, casas, trio, aceso, aoTrocar }: { lugar: Lugar; casas: readonly Casa[]; trio: readonly HeroiId[]; aceso: number | null; aoTrocar: (casas: Casa[]) => void }) {
  const [i, setI] = useState(0);
  return (
    <>
      <TiraDaCidade lugar={lugar} casas={casas} escolhido={i} aceso={aceso} aoEscolher={setI} />
      {NOTA_DA_TIRA[lugar.cidade] && (
        <p className="texto-2 nota-contra">
          <Icone nome={NOTA_DA_TIRA[lugar.cidade]!.icone} tam={18} /> {NOTA_DA_TIRA[lugar.cidade]!.texto}
        </p>
      )}
      <EscolhaDaFrase lugar={lugar} casas={casas} trio={trio} i={i} aoTrocar={aoTrocar} />
    </>
  );
}
