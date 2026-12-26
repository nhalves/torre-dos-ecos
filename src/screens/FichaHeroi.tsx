import { useState } from 'react';
import { BotaoCompra } from '../components/BotaoCompra';
import { FiguraItem } from '../components/FiguraItem';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { useFormato } from '../components/useFormato';
import { proximoMarco } from '../game/acampamento';
import { ANDAR_PORTAS, MARCOS_HEROI, NIVEL_HABILIDADE } from '../game/config';
import { HABILIDADES } from '../game/data/habilidades';
import { HEROI_POR_ID, HEROIS } from '../game/data/herois';
import { ICONE_SLOT, NOMES_SLOT, nomeDaPeca } from '../game/data/itens';
import { danoHeroi, multDanoGlobal, ofertaHeroi } from '../game/herois';
import { classeDe } from '../game/classes';
import { CLASSE_POR_ID } from '../game/data/classes';
import { descricaoDaHabilidade, recargaDaHabilidade } from '../game/habilidades';
import { diferencaAoEquipar, efeitoItem } from '../game/itens';
import type { HeroiId, Slot } from '../game/types';
import { useJogo } from '../store/jogo';
import { CaminhosDoHeroi, mostraClasses, Promocao } from './Classe';
import { Diferenca, efeitoCurto, PainelItem, SLOTS } from './itemUi';
import { InstrumentoDaFicha } from '../components/Instrumento';
import { ReflexoDaFicha } from '../components/Reflexo';
import { recordeDe } from '../game/agora';
import { Figura } from '../components/Retrato';

interface Props {
  id: HeroiId;
  aoFechar: () => void;
  aoTrocar: (id: HeroiId) => void;
}

export function FichaHeroi({ id, aoFechar, aoTrocar }: Props) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const modo = useJogo((s) => s.modoCompra);
  const comprar = useJogo((s) => s.comprarHeroi);
  const equipar = useJogo((s) => s.equipar);
  const promovido = useJogo((s) => s.promovido);
  const fecharPromocao = useJogo((s) => s.fecharPromocao);
  const [escolhendo, setEscolhendo] = useState<Slot | null>(null);
  const [itemAberto, setItemAberto] = useState<string | null>(null);

  const h = HEROI_POR_ID[id];
  const classe = classeDe(estado, id);
  const { nivel, equip } = estado.herois[id];
  const visiveis = HEROIS.filter((x, i) => estado.herois[x.id].nivel > 0 || i === HEROIS.findIndex((y) => estado.herois[y.id].nivel === 0));
  const pos = visiveis.findIndex((x) => x.id === id);
  const vizinho = (d: number) => visiveis[(pos + d + visiveis.length) % visiveis.length].id;
  const o = ofertaHeroi(estado, id, modo);
  const marco = proximoMarco(nivel, MARCOS_HEROI);
  const dano = danoHeroi(estado, id) * multDanoGlobal(estado);
  const comNivel = danoHeroi({ ...estado, herois: { ...estado.herois, [id]: { nivel: nivel + o.quantidade, equip } } }, id) * multDanoGlobal(estado);

  const trocar = (d: number) => {
    setEscolhendo(null);
    aoTrocar(vizinho(d));
  };
  const opcoes = escolhendo ? estado.inventario.filter((i) => i.slot === escolhendo).sort((a, b) => efeitoItem(b) - efeitoItem(a)) : [];

  return (
    <Painel
      titulo={null}
      classe="ficha-heroi"
      aoFechar={aoFechar}
      rodape={
        <BotaoCompra
          classe="botao-largo botao-heroi"
          rotulo={nivel === 0 ? `Recrutar ${h.nome}` : `Subir ${o.quantidade} ${o.quantidade === 1 ? 'nível' : 'níveis'}`}
          custo={o.custo}
          habilitado={o.podeComprar}
          aoComprar={() => comprar(id)}
        />
      }
    >
      <div className={`ficha-capa h-${id}`}>
        <Figura key={`${id}${classe}`} className="ficha-figura" heroi={id} />
        <div className="ficha-titulo">
          <h2>{h.nome}</h2>
          <span>{classe ? CLASSE_POR_ID[classe].nome : h.titulo}</span>
        </div>
        {visiveis.length > 1 && (
          <>
            <button className="seta ficha-antes" aria-label="Herói anterior" onClick={() => trocar(-1)}>
              <Icone nome="esquerda" tam={26} />
            </button>
            <button className="seta ficha-depois" aria-label="Próximo herói" onClick={() => trocar(1)}>
              <Icone nome="direita" tam={26} />
            </button>
          </>
        )}
      </div>

      <p className="ficha-historia">
        Toca {h.instrumento.toLowerCase()}. Procura {h.procura}.
      </p>

      <dl className="ficha-numeros">
        <div>
          <dt>Nível</dt>
          <dd>{nivel}</dd>
        </div>
        <div>
          <dt>Dano por segundo</dt>
          <dd>{fmt(dano)}</dd>
        </div>
        <div>
          <dt>{nivel === 0 ? 'Ao recrutar' : 'Depois da compra'}</dt>
          <dd className="positivo">{fmt(comNivel)}</dd>
        </div>
      </dl>
      {marco !== null && nivel > 0 && (
        <div className="heroi-marco">
          <span className="barra-mini">
            <span style={{ width: `${(nivel / marco) * 100}%` }} />
          </span>
          Dano ×2 no nível {marco}
        </div>
      )}
      <div className={`ficha-habilidade ${nivel >= NIVEL_HABILIDADE ? '' : 'nao-sabe'}`}>
        <Icone nome={HABILIDADES[id].icone} tam={30} />
        <div>
          <strong>{HABILIDADES[id].nome}</strong>
          <span className="texto-2">{nivel >= NIVEL_HABILIDADE ? `Volta em ${Math.round(recargaDaHabilidade(estado, id))} s` : `Aprende no nível ${NIVEL_HABILIDADE}`}</span>
          <p>{descricaoDaHabilidade(estado, id)}</p>
        </div>
      </div>
      {h.passiva && (
        <p className="ficha-passiva">
          <Icone nome="brilho" /> {(classe && CLASSE_POR_ID[classe].passiva) || h.passiva}
        </p>
      )}

      {recordeDe(estado) > ANDAR_PORTAS && <InstrumentoDaFicha id={id} />}
      {recordeDe(estado) > ANDAR_PORTAS && <ReflexoDaFicha id={id} />}

      {mostraClasses(estado, id) && <CaminhosDoHeroi key={id} id={id} />}

      {nivel > 0 && (
        <>
          <h3 className="subtitulo">Equipamento</h3>
          <div className="ficha-slots">
            {SLOTS.map((slot) => {
              const it = equip[slot];
              const ha = estado.inventario.some((i) => i.slot === slot && diferencaAoEquipar(estado, i, id) > 0);
              return (
                <button key={slot} className={`slot ${escolhendo === slot ? 'ativo' : ''}`} aria-expanded={escolhendo === slot} onClick={() => setEscolhendo(escolhendo === slot ? null : slot)}>
                  {it ? <FiguraItem item={it} /> : <Icone nome={ICONE_SLOT[slot]} tam={30} />}
                  <span>{it ? efeitoCurto(it) : NOMES_SLOT[slot]}</span>
                  {ha && <span className="selo-melhor" aria-label="Há uma peça melhor na mochila"><Icone nome="subir" tam={14} /></span>}
                </button>
              );
            })}
          </div>
          {escolhendo && (
            <div className="ficha-escolha">
              {equip[escolhendo] && (
                <button className="linha-item" onClick={() => setItemAberto(equip[escolhendo]!.id)}>
                  <FiguraItem item={equip[escolhendo]!} tam={30} />
                  <span className="cresce">
                    <strong>{nomeDaPeca(equip[escolhendo]!.nome)}</strong>
                    <br />
                    <span className="texto-2">Em uso. Toque para melhorar ou tirar</span>
                  </span>
                  <Icone nome="direita" />
                </button>
              )}
              {opcoes.length === 0 && <p className="texto-2">Nenhuma outra peça deste tipo na mochila. Chefes sempre deixam uma.</p>}
              {opcoes.slice(0, 6).map((i) => (
                <button key={i.id} className="linha-item" onClick={() => equipar(i.id, id)}>
                  <FiguraItem item={i} tam={30} />
                  <span className="cresce">
                    <strong>{nomeDaPeca(i.nome)}</strong>
                    <br />
                    <span className="texto-2">{efeitoCurto(i)}</span>
                  </span>
                  <Diferenca valor={diferencaAoEquipar(estado, i, id)} />
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {promovido && <Promocao classe={promovido} aoFechar={fecharPromocao} />}
      {itemAberto && <PainelItem itemId={itemAberto} aoFechar={() => setItemAberto(null)} />}
    </Painel>
  );
}
