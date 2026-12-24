import { useState } from 'react';
import { arte } from '../arte';
import { FiguraItem } from '../components/FiguraItem';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { useFormato } from '../components/useFormato';
import { ANDAR_CAMARAS, CAMARA_FOLEGO } from '../game/config';
import { andarDaCamara, andarDaPeca, camarasAbertas, fragmentosDaCamara, nivelMaximo, nivelSugerido, podeEntrar, vitoriasAteGarantia } from '../game/camaras';
import { CAMARA_POR_PORTA, CAMARAS } from '../game/data/camaras';
import { HEROIS } from '../game/data/herois';
import { NOMES_RARIDADE, NOMES_SLOT } from '../game/data/itens';
import { acharItem, diferencaAoEquipar } from '../game/itens';
import type { GameState, Slot } from '../game/types';
import { useJogo } from '../store/jogo';
import { Diferenca, efeitoCurto } from './itemUi';

const NOMES_PORTA: Record<Slot, string> = { arma: 'Armas', armadura: 'Armaduras', amuleto: 'Amuletos' };

export function chavesEscritas(n: number): string {
  return n === 1 ? '1 chave' : `${n} chaves`;
}

/** Porta sugerida ao abrir: a que está mais atrás. */
function portaInicial(s: GameState): Slot {
  return CAMARAS.reduce((a, b) => (s.camaras.niveis[b.porta] < s.camaras.niveis[a.porta] ? b : a)).porta;
}

/** As três portas da torre e o guardião da que estiver escolhida. */
export function Camaras() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const escolhida = useJogo((s) => s.portaEscolhida);
  const escolher = useJogo((s) => s.escolherPorta);
  const entrar = useJogo((s) => s.entrarNaCamara);
  const repetir = useJogo((s) => s.repetirCamara);
  const [inicial] = useState(() => portaInicial(estado));
  const porta = escolhida ?? inicial;
  const { chaves, niveis } = estado.camaras;
  const def = CAMARA_POR_PORTA[porta];
  const vencido = niveis[porta];
  const maximo = nivelMaximo(estado, porta);
  const [pedido, pedir] = useState<number | null>(null);
  const nivel = Math.min(maximo, pedido ?? nivelSugerido(estado, porta));
  const jaVencido = nivel <= vencido;
  const faltam = vitoriasAteGarantia(estado);
  const emDesafio = estado.desafio !== '';

  if (!camarasAbertas(estado)) {
    return (
      <>
        <div className="portas trancadas" aria-hidden="true">
          {CAMARAS.map((c) => (
            <div key={c.porta} className="porta">
              <img src={arte(`porta-${c.porta}`)} alt="" />
            </div>
          ))}
        </div>
        <p className="centro">As três portas abrem quando o grupo chegar ao andar {ANDAR_CAMARAS}.</p>
      </>
    );
  }

  return (
    <>
      <div className="linha-entre camaras-topo">
        <span className="com-icone chaveiro">
          <Icone nome="chave" tam={24} classe="eco" /> <strong>{chavesEscritas(chaves)}</strong>
        </span>
        <span className="t-lendario">{faltam === 1 ? 'A próxima peça é Lendária' : `Lendário certo em ${faltam} vitórias`}</span>
      </div>

      <div className="portas" role="group" aria-label="Escolher a porta">
        {CAMARAS.map((c) => (
          <button key={c.porta} className={`porta ${porta === c.porta ? 'escolhida' : ''}`} aria-pressed={porta === c.porta}
            onClick={() => {
              escolher(c.porta);
              pedir(null);
            }}
          >
            <img src={arte(`porta-${c.porta}`)} alt="" />
            <strong>{NOMES_PORTA[c.porta]}</strong>
            <small>{niveis[c.porta] === 0 ? 'Nunca vencida' : `Nível ${niveis[c.porta]} vencido`}</small>
          </button>
        ))}
      </div>

      <section key={porta} className={`guardiao g-${porta}`} aria-label={def.nome}>
        <div className="guardiao-capa" style={{ backgroundImage: `url(${arte(`camara-${porta}-l`)})` }}>
          <img src={arte(def.arte)} alt="" />
          <div>
            <strong>{def.guardiao}</strong>
            <span>{def.regra}</span>
          </div>
        </div>
        <div className="escolha-nivel">
          <button className="seta" aria-label="Nível anterior" disabled={nivel <= 1} onClick={() => pedir(nivel - 1)}>
            <Icone nome="esquerda" tam={24} />
          </button>
          <div aria-live="polite">
            <strong>Nível {nivel}</strong>
            <span>{jaVencido ? 'Já vencido: a peça sai na hora' : `Forte como o chefe do andar ${andarDaCamara(nivel)}`}</span>
          </div>
          <button className="seta" aria-label="Próximo nível" disabled={nivel >= maximo} onClick={() => pedir(nivel + 1)}>
            <Icone nome="direita" tam={24} />
          </button>
        </div>
        {!jaVencido && <LegendaMarcas porta={porta} />}
        <dl className="premio-camara">
          <div>
            <dt>
              <Icone nome={porta} tam={20} /> 1 {def.premio} de nível {andarDaPeca(nivel)}
            </dt>
            <dd>{porta === 'amuleto' ? 'Raro, Épico ou Lendário' : 'Rara, Épica ou Lendária'}</dd>
          </div>
          <div>
            <dt>
              <Icone nome="fragmento" tam={20} classe="eco" /> {fmt(fragmentosDaCamara(estado, nivel))} fragmentos
            </dt>
          </div>
        </dl>
      </section>

      <div className="acao-camara">
        {emDesafio ? (
          <p className="aviso-camara">Durante um desafio da praça as portas ficam fechadas. Suas chaves esperam.</p>
        ) : chaves < 1 ? (
          <p className="aviso-camara">Sem chaves. Cada chefe vencido pela primeira vez deixa uma, e a viagem às Vilas mudas também traz.</p>
        ) : (
          <p className="texto-2">{jaVencido ? 'Gasta 1 chave.' : 'A chave só é gasta quando você vence.'}</p>
        )}
        <button className="botao botao-eco botao-largo" disabled={!podeEntrar(estado, porta, nivel)} onClick={() => (jaVencido ? repetir : entrar)(porta, nivel)}>
          {jaVencido ? 'Pegar a peça sem lutar' : `Enfrentar o nível ${nivel}`}
        </button>
      </div>
    </>
  );
}

/** O que cada marca da sequência pede. */
export function LegendaMarcas({ porta }: { porta: Slot }) {
  return (
    <ul className="legenda-marcas">
      <li>
        <i className="marca mq-golpe" aria-hidden="true" /> Golpe: toque quando o anel fechar
      </li>
      {porta === 'armadura' && (
        <li>
          <i className="marca mq-pausa" aria-hidden="true" /> Pausa: nada acontece
        </li>
      )}
      {porta === 'amuleto' && (
        <li>
          <i className="marca mq-finta" aria-hidden="true" /> Golpe falso: não toque
        </li>
      )}
    </ul>
  );
}

/** Entrada das câmaras no mapa. */
export function EntradaCamaras() {
  const chaves = useJogo((s) => s.estado.camaras.chaves);
  const abertas = useJogo((s) => camarasAbertas(s.estado));
  const abrir = useJogo((s) => s.abrirPainel);
  return (
    <button className="entrada-camaras" disabled={!abertas} onClick={() => abrir('camaras')}>
      <span className="entrada-portas" aria-hidden="true">
        {CAMARAS.map((c) => (
          <img key={c.porta} src={arte(`porta-${c.porta}`)} alt="" />
        ))}
      </span>
      <span className="cresce">
        <strong>Câmaras de equipamento</strong>
        <small>{abertas ? (chaves > 0 ? `${chavesEscritas(chaves)} para usar` : 'Sem chaves agora') : `Abrem no andar ${ANDAR_CAMARAS}`}</small>
      </span>
      <Icone nome={abertas ? 'direita' : 'cadeado'} tam={22} />
    </button>
  );
}

/** Como a visita terminou: a peça ganha, ou o que tentar da próxima vez. */
export function ResultadoCamara() {
  const r = useJogo((s) => s.resultadoCamara);
  const fechar = useJogo((s) => s.fecharResultado);
  if (!r) return null;
  const def = CAMARA_POR_PORTA[r.porta];
  if (r.tipo === 'camaraVencida') return <Vitoria key={r.item.id} r={r} aoFechar={fechar} />;
  return <Derrota r={r} nome={def.guardiao} aoFechar={fechar} />;
}

type Resultado = NonNullable<ReturnType<typeof useJogo.getState>['resultadoCamara']>;

function Vitoria({ r, aoFechar }: { r: Extract<Resultado, { tipo: 'camaraVencida' }>; aoFechar: () => void }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const equipar = useJogo((s) => s.equipar);
  const entrar = useJogo((s) => s.entrarNaCamara);
  const repetir = useJogo((s) => s.repetirCamara);
  const abrir = useJogo((s) => s.abrirPainel);
  const local = acharItem(estado, r.item.id);
  const melhor = HEROIS.filter((h) => estado.herois[h.id].nivel > 0)
    .map((h) => ({ h, dif: diferencaAoEquipar(estado, r.item, h.id) }))
    .sort((a, b) => b.dif - a.dif)[0];
  const usando = local?.heroi ?? null;
  const proximo = estado.camaras.niveis[r.porta] + 1;
  return (
    <Painel
      titulo={r.lutou ? `Nível ${r.nivel} vencido` : `Peça do nível ${r.nivel}`}
      aoFechar={aoFechar}
      classe="painel-resultado"
      rodape={
        <>
          <button className="botao botao-sec" onClick={aoFechar}>
            Voltar à torre
          </button>
          {podeEntrar(estado, r.porta, proximo) ? (
            r.lutou ? (
              <button className="botao botao-eco cresce" onClick={() => entrar(r.porta, proximo)}>
                Enfrentar o nível {proximo}
              </button>
            ) : (
              <button className="botao botao-eco cresce" onClick={() => repetir(r.porta, r.nivel)}>
                Pegar outra ({chavesEscritas(estado.camaras.chaves)})
              </button>
            )
          ) : (
            <button className="botao botao-sec cresce" onClick={() => abrir('camaras')}>
              Ver as portas
            </button>
          )}
        </>
      }
    >
      <div className={`peca-ganha r-${r.item.raridade}`}>
        <FiguraItem item={r.item} tam={132} />
        <strong>{r.item.nome}</strong>
        <span className="item-raridade">
          {NOMES_RARIDADE[r.item.raridade]}, {NOMES_SLOT[r.item.slot].toLowerCase()} de nível {r.item.andar}
        </span>
        <span className="item-efeito">{efeitoCurto(r.item)}</span>
      </div>
      <div className="linha-entre">
        <span className="com-icone">
          <Icone nome="fragmento" tam={20} classe="eco" /> +{fmt(r.fragmentos)} fragmentos
        </span>
      </div>
      {usando ? (
        <p className="com-icone eco">
          <Icone nome="ok" tam={20} /> {HEROIS.find((h) => h.id === usando)!.nome} já está usando
        </p>
      ) : !local ? null : melhor && melhor.dif > 0.0005 ? (
        <button className="linha-item" onClick={() => equipar(r.item.id, melhor.h.id)}>
          <img className="rosto pequeno" src={arte(`rosto-${melhor.h.id}`)} alt="" />
          <strong className="cresce">Equipar em {melhor.h.nome}</strong>
          <Diferenca valor={melhor.dif} />
        </button>
      ) : (
        <p className="texto-2">Foi para a mochila. O grupo já usa peças melhores: esta pode virar fragmentos.</p>
      )}
    </Painel>
  );
}

function Derrota({ r, nome, aoFechar }: { r: Extract<Resultado, { tipo: 'camaraPerdida' }>; nome: string; aoFechar: () => void }) {
  const entrar = useJogo((s) => s.entrarNaCamara);
  const def = CAMARA_POR_PORTA[r.porta];
  const porcento = Math.max(1, Math.ceil(r.restava * 100));
  return (
    <Painel
      titulo={r.motivo === 'folego' ? 'O grupo ficou sem fôlego' : 'O tempo acabou'}
      aoFechar={aoFechar}
      classe="painel-resultado"
      rodape={
        <>
          <button className="botao botao-sec" onClick={aoFechar}>
            Voltar à torre
          </button>
          <button className="botao botao-eco cresce" onClick={() => entrar(r.porta, r.nivel)}>
            Tentar de novo
          </button>
        </>
      }
    >
      <div className={`guardiao-capa g-${r.porta}`} style={{ backgroundImage: `url(${arte(`camara-${r.porta}-l`)})` }}>
        <img src={arte(def.arte)} alt="" />
        <div>
          <strong>{nome}</strong>
          <span>ficou com {porcento}% da vida</span>
        </div>
      </div>
      <p>{r.motivo === 'folego' ? `${def.conselho} Usar uma habilidade também segura o próximo golpe.` : 'Faltou força. Suba os heróis e volte, ou acerte mais toques no anel enquanto ele descansa.'}</p>
      <p className="com-icone texto-2">
        <Icone nome="chave" tam={18} /> A chave continua com você.
      </p>
    </Painel>
  );
}

/** Corações de fôlego, para o placar. */
export function Folego({ folego }: { folego: number }) {
  return (
    <div className="folego" role="img" aria-label={`Fôlego: ${folego} de ${CAMARA_FOLEGO}`}>
      {Array.from({ length: CAMARA_FOLEGO }, (_, i) => (
        <span key={i} className={i < folego ? '' : 'perdido'}>
          <Icone nome="folego" tam={19} />
        </span>
      ))}
    </div>
  );
}
