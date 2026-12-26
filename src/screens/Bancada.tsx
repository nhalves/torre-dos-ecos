import { useMemo, useState } from 'react';
import { FiguraItem } from '../components/FiguraItem';
import { Icone } from '../components/Icone';
import { Segmentos } from '../components/Segmentos';
import { useFormato } from '../components/useFormato';
import { bancadaAberta, custoDaFusao, FUNDIVEIS, fundir, pecasParadas, raridadeSeguinte, tipoQueFalta, type RaridadeFundivel } from '../game/bancada';
import { PECAS_NA_FUSAO, RARIDADES } from '../game/config';
import { NOMES_RARIDADE, NOMES_SLOT, nomeDaPeca } from '../game/data/itens';
import { bonusItem } from '../game/itens';
import { timbresAbertos } from '../game/timbres';
import type { GameState, Item, Slot } from '../game/types';
import { useJogo } from '../store/jogo';
import { efeitoCurto, PainelItem, QuemEquipa } from './itemUi';
import { Timbres } from './Timbres';
import './bancada.css';

const TIPOS: { valor: Slot | ''; rotulo: string }[] = [
  { valor: '', rotulo: 'O que falta' },
  { valor: 'arma', rotulo: 'Arma' },
  { valor: 'armadura', rotulo: 'Armadura' },
  { valor: 'amuleto', rotulo: 'Amuleto' },
];

/** O estado é refeito dez vezes por segundo: só refaz a conta quando alguma peça mudou de lugar. */
function useParadas(estado: GameState): Item[] {
  const chave = `${estado.inventario.map((i) => i.id + i.melhoria).join()}|${Object.values(estado.herois).map((h) => Object.values(h.equip).map((i) => (i ? i.id + i.melhoria : '')).join()).join()}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => pecasParadas(estado), [chave]);
}

export function EntradaBancada() {
  const estado = useJogo((s) => s.estado);
  const abrir = useJogo((s) => s.abrirBancada);
  const paradas = useParadas(estado);
  if (!bancadaAberta(estado)) return null;
  const prontas = FUNDIVEIS.reduce((n, r) => n + Math.floor(paradas.filter((i) => i.raridade === r).length / PECAS_NA_FUSAO), 0);
  return (
    <button className="entrada-bancada" onClick={abrir}>
      <span className="cresce">
        <strong>Bancada</strong>
        <small>{prontas > 0 ? (prontas === 1 ? 'Dá para fundir uma peça nova' : `Dá para fundir ${prontas} peças novas`) : 'Cinco peças paradas viram uma melhor'}</small>
      </span>
      <Icone nome="direita" />
    </button>
  );
}

/** Cinco lugares que escorrem para a peça que vai nascer. */
function Receita({ r, paradas, aoFundir }: { r: RaridadeFundivel; paradas: Item[]; aoFundir: () => void }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const lista = paradas.filter((i) => i.raridade === r);
  const custo = custoDaFusao(estado, r);
  const sai = raridadeSeguinte(r);
  const falta = PECAS_NA_FUSAO - lista.length;
  return (
    <section className={`receita ${falta > 0 ? 'incompleta' : ''}`}>
      <div className="receita-pecas" aria-hidden="true">
        {Array.from({ length: PECAS_NA_FUSAO }, (_, i) => (
          <span key={i} className={`receita-vaga r-${r} ${lista[i] ? 'cheia' : ''}`}>
            {lista[i] && <FiguraItem item={lista[i]} tam={26} />}
          </span>
        ))}
        <Icone nome="direita" tam={20} />
        <span className={`receita-sai r-${sai}`} />
      </div>
      <div className="receita-pe">
        <span className="cresce">
          <strong className={`t-${sai}`}>{NOMES_RARIDADE[sai]}</strong>
          <small>{falta > 0 ? (falta === 1 ? `Falta 1 peça de raridade ${NOMES_RARIDADE[r]}` : `Faltam ${falta} peças de raridade ${NOMES_RARIDADE[r]}`) : `${NOMES_RARIDADE[r]}: ${lista.length} paradas`}</small>
        </span>
        <button className="botao botao-eco" disabled={falta > 0 || estado.fragmentos < custo} onClick={aoFundir} aria-label={`Fundir ${PECAS_NA_FUSAO} peças de raridade ${NOMES_RARIDADE[r]}`}>
          <span>Fundir</span>
          {custo > 0 && (
            <span className="preco">
              <Icone nome="fragmento" tam={16} /> {fmt(custo)}
            </span>
          )}
        </button>
      </div>
    </section>
  );
}

function Resultado({ aoAbrir }: { aoAbrir: (id: string) => void }) {
  const fusao = useJogo((s) => s.fusao);
  if (!fusao) return null;
  const itens = [...fusao.itens].sort((a, b) => RARIDADES.indexOf(b.raridade) - RARIDADES.indexOf(a.raridade) || bonusItem(b) - bonusItem(a));
  const [melhor, ...resto] = itens;
  if (!melhor) return null;
  return (
    <section key={melhor.id} className={`fundida r-${melhor.raridade}`} aria-live="polite">
      <div className="oferta-peca">
        <FiguraItem item={melhor} tam={64} />
        <div>
          <strong>{nomeDaPeca(melhor.nome)}</strong>
          <span className="item-raridade">
            {NOMES_RARIDADE[melhor.raridade]}, {efeitoCurto(melhor)}
          </span>
        </div>
      </div>
      <QuemEquipa item={melhor} />
      {resto.length > 0 && (
        <>
          <p className="texto-2">{resto.length === 1 ? 'E mais uma:' : `E mais ${resto.length}:`}</p>
          <div className="fundida-resto">
            {resto.map((i) => (
              <button key={i.id} className={`r-${i.raridade}`} aria-label={`${nomeDaPeca(i.nome)}, ${NOMES_RARIDADE[i.raridade]}, ${efeitoCurto(i)}`} onClick={() => aoAbrir(i.id)}>
                <FiguraItem item={i} tam={30} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

const ABAS: { valor: 'fundir' | 'timbres'; rotulo: string }[] = [
  { valor: 'fundir', rotulo: 'Fundir' },
  { valor: 'timbres', rotulo: 'Timbres' },
];

export function Bancada() {
  const comTimbres = useJogo((s) => timbresAbertos(s.estado));
  const [aba, setAba] = useState<'fundir' | 'timbres'>('fundir');
  if (!comTimbres) return <Fundir />;
  return (
    <>
      <Segmentos rotulo="O que fazer na Bancada" opcoes={ABAS} valor={aba} aoMudar={setAba} />
      {aba === 'fundir' ? <Fundir /> : <Timbres />}
    </>
  );
}

function Fundir() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const aplicar = useJogo((s) => s.fundir);
  const [tipo, setTipo] = useState<Slot | ''>('');
  const [aberto, setAberto] = useState<string | null>(null);
  const paradas = useParadas(estado);
  // um ensaio, para o botão dizer o que vai para o fogo antes do toque
  const ensaio = useMemo(() => {
    const f = fundir(estado, 'tudo', tipo, () => 0.5);
    return { usadas: f.usadas, saem: f.itens.length, custo: estado.fragmentos - f.estado.fragmentos };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paradas, tipo, estado.fragmentos]);
  return (
    <>
      <p className="texto-2">Cinco peças paradas da mesma raridade viram uma da seguinte, na força do seu recorde. O que os heróis usam, o que já foi melhorado e as melhores da mochila ficam de fora.</p>

      <Segmentos rotulo="O que sai da bancada" opcoes={TIPOS} valor={tipo} aoMudar={setTipo} />
      {tipo === '' && <p className="texto-2">Agora falta: {NOMES_SLOT[tipoQueFalta(estado)].toLowerCase()}.</p>}

      <Resultado aoAbrir={setAberto} />

      {ensaio.usadas > 0 && (
        <button className="botao botao-eco botao-largo" onClick={() => aplicar('tudo', tipo)}>
          <span>
            Fundir tudo: {ensaio.usadas} viram {ensaio.saem}
          </span>
          {ensaio.custo > 0 && (
            <span className="preco">
              <Icone nome="fragmento" tam={17} /> {fmt(ensaio.custo)} de {fmt(estado.fragmentos)}
            </span>
          )}
        </button>
      )}

      {[...FUNDIVEIS].reverse().map((r) => (
        <Receita key={r} r={r} paradas={paradas} aoFundir={() => aplicar(r, tipo)} />
      ))}
      {aberto && <PainelItem itemId={aberto} aoFechar={() => setAberto(null)} />}
    </>
  );
}
