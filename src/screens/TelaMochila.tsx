import { memo, useMemo, useState } from 'react';
import { Alternar } from '../components/Alternar';
import { FiguraItem } from '../components/FiguraItem';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { Segmentos } from '../components/Segmentos';
import { useFormato } from '../components/useFormato';
import { INVENTARIO_MAX, RARIDADES } from '../game/config';
import { HEROIS } from '../game/data/herois';
import { NOMES_RARIDADE, nomeDaPeca } from '../game/data/itens';
import { equiparMelhores } from '../game/equipar';
import { formatarPercentual } from '../game/format';
import { calcularDPS } from '../game/herois';
import { diferencaAoEquipar, efeitoItem, fragmentosDoItem, multOuroAmuletos } from '../game/itens';
import type { DesmontarAuto, Item, Slot } from '../game/types';
import { useJogo } from '../store/jogo';
import { efeitoCurto, PainelItem } from './itemUi';
import { EntradaBancada } from './Bancada';
import { EntradaReliquias } from './Reliquias';

type Filtro = 'todos' | Slot;
const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'arma', rotulo: 'Armas' },
  { valor: 'armadura', rotulo: 'Armaduras' },
  { valor: 'amuleto', rotulo: 'Amuletos' },
];

const AUTO: { valor: DesmontarAuto; rotulo: string }[] = [
  { valor: 'nao', rotulo: 'Não' },
  { valor: 'comum', rotulo: 'Comuns' },
  { valor: 'incomum', rotulo: 'Até Incomuns' },
];

/** O estado é refeito dez vezes por segundo, e a mochila pode ter centenas de peças: só se redesenha a que mudou. */
const Peca = memo(
  function Peca({ i, melhora, abrir }: { i: Item; melhora: boolean; abrir: (id: string) => void }) {
    return (
      <button className={`item r-${i.raridade}`} onClick={() => abrir(i.id)} aria-label={`${nomeDaPeca(i.nome)}, ${NOMES_RARIDADE[i.raridade]}, ${efeitoCurto(i)}`}>
        <FiguraItem item={i} />
        <span className="item-valor">+{formatarPercentual(efeitoItem(i))}</span>
        {i.melhoria > 0 && <span className="item-melhoria">+{i.melhoria}</span>}
        {i.novo ? <span className="item-novo">novo</span> : melhora && <span className="selo-melhor"><Icone nome="subir" tam={14} rotulo="Melhora alguém do grupo" /></span>}
      </button>
    );
  },
  (a, b) => a.melhora === b.melhora && a.i.id === b.i.id && a.i.melhoria === b.i.melhoria && a.i.novo === b.i.novo,
);

export function TelaMochila() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const aplicarMelhores = useJogo((s) => s.equiparMelhores);
  const desmontarRaridade = useJogo((s) => s.desmontarRaridade);
  const setConfig = useJogo((s) => s.setConfig);
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [aberto, setAberto] = useState<string | null>(null);
  const [certeza, setCerteza] = useState(false);
  const [limpando, setLimpando] = useState(false);
  const { inventario, herois, conquistas, ecos } = estado;

  // só refaz a conta quando algo que muda o resultado mudou, não a cada atualização da tela
  const ganho = useMemo(() => {
    const novo = equiparMelhores(estado);
    if (novo === estado) return null;
    return { dano: calcularDPS(novo) / Math.max(1e-9, calcularDPS(estado)) - 1, ouro: multOuroAmuletos(novo) / multOuroAmuletos(estado) - 1 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inventario.length, JSON.stringify(herois), conquistas.length, ecos]);

  const usaveis = HEROIS.filter((h) => herois[h.id].nivel > 0);
  const itens = inventario
    .filter((i) => filtro === 'todos' || i.slot === filtro)
    .sort((a, b) => RARIDADES.indexOf(b.raridade) - RARIDADES.indexOf(a.raridade) || efeitoItem(b) - efeitoItem(a));

  return (
    <section className="tela">
      <div className="linha-entre">
        <h2 className="titulo-tela">Mochila</h2>
        <span className="com-icone">
          <Icone nome="fragmento" classe="eco" /> <strong className="numero-forte">{fmt(estado.fragmentos)}</strong> <span className="texto-2">fragmentos</span>
        </span>
      </div>

      <EntradaReliquias />
      <EntradaBancada />

      <button className="melhor-equipar" disabled={!ganho} onClick={aplicarMelhores}>
        <Icone nome="espadas" tam={26} />
        <span className="cresce">
          {ganho ? 'Equipar melhores' : 'O grupo já usa o melhor que tem'}
          {ganho && (
            <small>
              {[ganho.dano > 0.0005 && `+${formatarPercentual(ganho.dano)} de dano`, ganho.ouro > 0.0005 && `+${formatarPercentual(ganho.ouro)} de ouro por monstro`].filter(Boolean).join(' e ') || 'Reorganiza as peças do grupo'}. As melhorias vão junto.
            </small>
          )}
        </span>
      </button>

      <Alternar
        rotulo="Equipar sozinho"
        descricao="O grupo veste a peça melhor assim que ela aparece, sem desmontar nada"
        ligado={estado.configuracoes.equiparSozinho}
        aoMudar={() => setConfig({ equiparSozinho: !estado.configuracoes.equiparSozinho })}
      />

      <Segmentos rotulo="Filtrar por tipo" opcoes={FILTROS} valor={filtro} aoMudar={setFiltro} />

      {itens.length === 0 ? (
        <p className="vazio">{inventario.length === 0 ? 'Mochila vazia. Monstros deixam peças de vez em quando, e chefes sempre deixam uma.' : 'Nada deste tipo por enquanto.'}</p>
      ) : (
        <div className="grade-itens">
          {itens.map((i) => (
            <Peca key={i.id} i={i} melhora={usaveis.some((h) => diferencaAoEquipar(estado, i, h.id) > 0.0005)} abrir={setAberto} />
          ))}
        </div>
      )}

      <div className="linha-entre mochila-pe">
        <span className="texto-2">
          {inventario.length} de {INVENTARIO_MAX} espaços
        </span>
        <button className="botao botao-sec" onClick={() => setLimpando(true)}>
          Desmontar
        </button>
      </div>

      {aberto && <PainelItem itemId={aberto} aoFechar={() => setAberto(null)} />}
      {limpando && (
        <Painel titulo="Desmontar" aoFechar={() => setLimpando(false)}>
          <p className="texto-2">As peças da mochila viram fragmentos, que servem para melhorar as outras. O que os heróis usam não é afetado.</p>
          {RARIDADES.slice(0, 3).map((r) => {
            const lista = inventario.filter((i) => i.raridade === r);
            const total = lista.reduce((t, i) => t + fragmentosDoItem(estado, i), 0);
            return (
              <button key={r} className="linha-item" disabled={lista.length === 0}
                onBlur={() => setCerteza(false)}
                onClick={() => {
                  // Raras custam a aparecer: a primeira vez só pergunta
                  if (r === 'raro' && !certeza) return setCerteza(true);
                  setCerteza(false);
                  desmontarRaridade(r);
                }}
              >
                <span className={`cresce t-${r}`}>
                  <strong>
                    {r === 'raro' && certeza ? `Desmontar mesmo ${lista.length}?` : `${NOMES_RARIDADE[r]} (${lista.length})`}
                  </strong>
                </span>
                <span className="com-icone">
                  <Icone nome="fragmento" tam={16} /> +{fmt(total)}
                </span>
              </button>
            );
          })}
          <h3 className="subtitulo">Desmontar sozinho</h3>
          <Segmentos rotulo="Desmontar sozinho" opcoes={AUTO} valor={estado.configuracoes.desmontarAuto} aoMudar={(desmontarAuto) => setConfig({ desmontarAuto })} />
          <p className="texto-2">Vale para as próximas peças que não melhoram ninguém do grupo. Épico e Lendário nunca são desmontados sozinhos.</p>
        </Painel>
      )}
    </section>
  );
}
