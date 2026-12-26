import { useState } from 'react';
import { arte } from '../arte';
import { FiguraItem } from '../components/FiguraItem';
import { Icone } from '../components/Icone';
import { Segmentos } from '../components/Segmentos';
import { useFormato } from '../components/useFormato';
import { CHANCE_LENDARIA_TROCA, EPICAS_NA_TROCA } from '../game/config';
import { NOMES_RARIDADE, NOMES_SLOT, nomeDaPeca } from '../game/data/itens';
import { falaDaVisita, NOME_MERCADORA } from '../game/data/mercadora';
import { formatarTempo } from '../game/format';
import { finalVisto } from '../game/desafios';
import { minutoGuardado } from '../game/reflexos';
import { epicasParaTroca, pecaReservada, precoDaChamada, precoDaChave, precoDaChaveEmFragmentos, precoDaPeca, precoDaReliquia, precoDaTroca, reliquiaNaBanca } from '../game/mercador';
import { RELIQUIA_POR_ID } from '../game/data/reliquias';
import type { Item, ReliquiaId, Slot } from '../game/types';
import { useJogo } from '../store/jogo';
import { FiguraReliquia } from './Reliquias';
import { Diferenca, efeitoCurto, ganhoNoGrupo, QuemEquipa, SLOTS } from './itemUi';

/** Uma peça à vista, paga em fragmentos. */
function PecaAVenda({ peca, reservada = false, aoComprar, aoTrocar }: { peca: Item; reservada?: boolean; aoComprar: () => void; aoTrocar?: () => void }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const preco = precoDaPeca(estado, peca);
  const ganho = ganhoNoGrupo(estado, peca);
  return (
    <section className={`oferta r-${peca.raridade}`}>
      {reservada && <strong className="oferta-reserva">Reservada para a sócia</strong>}
      <div className="oferta-peca">
        <FiguraItem item={peca} tam={56} />
        <div>
          <strong>{nomeDaPeca(peca.nome)}</strong>
          <span className="item-raridade">
            {NOMES_RARIDADE[peca.raridade]}, {NOMES_SLOT[peca.slot].toLowerCase()} de nível {peca.andar}
          </span>
          <span className="oferta-efeito">
            {efeitoCurto(peca)} {ganho > 0 ? <Diferenca valor={ganho} /> : <small className="texto-2">o grupo já usa melhores</small>}
          </span>
        </div>
      </div>
      <button className="botao botao-eco botao-largo" disabled={estado.fragmentos < preco} onClick={aoComprar}>
        <span>Comprar</span>
        <span className="preco">
          <Icone nome="fragmento" tam={17} /> {fmt(preco)} de {fmt(estado.fragmentos)}
        </span>
      </button>
      {aoTrocar && (
        <button className="botao botao-sec botao-largo" disabled={estado.fragmentos < precoDaTroca(estado)} onClick={aoTrocar}>
          <span>Ver outra peça</span>
          <span className="preco">
            <Icone nome="fragmento" tam={17} /> {fmt(precoDaTroca(estado))}
          </span>
        </button>
      )}
    </section>
  );
}

/** Uma relíquia por visita, com o efeito à mostra: aqui ninguém compra no escuro. */
function ReliquiaAVenda({ id, aoComprar }: { id: ReliquiaId; aoComprar: () => void }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const preco = precoDaReliquia(estado);
  return (
    <section className="oferta oferta-reliquia">
      <div className="oferta-peca">
        <FiguraReliquia id={id} tam={84} />
        <div>
          <strong>{RELIQUIA_POR_ID[id].nome}</strong>
          <span>{RELIQUIA_POR_ID[id].efeito}</span>
        </div>
      </div>
      <button className="botao botao-eco botao-largo" disabled={estado.fragmentos < preco} onClick={aoComprar}>
        <span>Comprar a relíquia</span>
        <span className="preco">
          <Icone nome="fragmento" tam={17} /> {fmt(preco)} de {fmt(estado.fragmentos)}
        </span>
      </button>
    </section>
  );
}

const PEDIDOS: { valor: Slot | ''; rotulo: string }[] = [
  { valor: '', rotulo: 'Qualquer' },
  { valor: 'arma', rotulo: 'Arma' },
  { valor: 'armadura', rotulo: 'Armadura' },
  { valor: 'amuleto', rotulo: 'Amuleto' },
];

/** O que ela procura para a próxima visita, e a visita que não espera. */
function Encomenda() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const encomendar = useJogo((s) => s.encomendar);
  const chamar = useJogo((s) => s.chamarMercador);
  const { encomenda, chamadas, volta } = estado.mercador;
  const preco = precoDaChamada(estado);
  return (
    <section className="oferta encomenda">
      <div>
        <strong className="oferta-titulo">Encomenda</strong>
        <span className="texto-2">O que ela deve trazer na próxima? A peça dela sempre melhora alguém do grupo.</span>
      </div>
      <Segmentos rotulo="Tipo da encomenda" opcoes={PEDIDOS} valor={encomenda} aoMudar={encomendar} />
      <button className="botao botao-eco botao-largo" disabled={estado.fragmentos < preco} onClick={chamar}>
        <span>Trazer agora</span>
        <span className="preco">
          <Icone nome="fragmento" tam={17} /> {fmt(preco)} de {fmt(estado.fragmentos)}
        </span>
      </button>
      <p className="texto-2">
        Troca a banca inteira.{' '}
        {chamadas > 0 ? `O preço volta ao normal em ${formatarTempo(Math.max(60, volta))}.` : 'Cada vez custa o dobro, até a próxima visita normal.'}
      </p>
    </section>
  );
}

/** A banca da mercadora: três negócios por visita, ou quatro para a sócia, sem pressa. */
export function Mercador() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const comprar = useJogo((s) => s.comprarDoMercador);
  const comprada = useJogo((s) => s.pecaComprada);
  const [slot, setSlot] = useState<Slot>('arma');
  const { visita, visitas, volta } = estado.mercador;
  if (!visita) return null;
  const { peca } = visita;
  const chave = precoDaChave(estado);
  const chaveFrag = precoDaChaveEmFragmentos(estado);
  const epicas = epicasParaTroca(estado);
  const reservada = pecaReservada(estado);
  const reliquia = reliquiaNaBanca(estado);
  const acabou = !reservada && !reliquia && visita.pecaVendida && visita.trocaFeita && visita.chaveVendida;
  return (
    <>
      <div className="banca-cena" style={{ backgroundImage: `url(${arte('viagem-estrada')})` }}>
        <img src={arte('mercadora')} alt="" />
        <p>
          <strong>{NOME_MERCADORA}</strong>
          {acabou ? 'Bom negócio. Levo as três coisas mais leves do mundo: a carroça vazia.' : falaDaVisita(visitas, minutoGuardado(estado) ? 'minuto' : finalVisto(estado) ? 'final' : '')}
        </p>
      </div>
      <p className="texto-2 banca-volta">Cada oferta vale uma vez. Ela troca a banca em {formatarTempo(Math.max(60, volta))}.</p>

      {comprada && (
        <section className={`oferta comprada r-${comprada.raridade}`} aria-live="polite">
          <div className="oferta-peca">
            <FiguraItem item={comprada} tam={56} />
            <div>
              <strong>{nomeDaPeca(comprada.nome)}</strong>
              <span className="item-raridade">
                {NOMES_RARIDADE[comprada.raridade]}, {efeitoCurto(comprada)}
              </span>
            </div>
          </div>
          <QuemEquipa item={comprada} />
        </section>
      )}

      {reliquia && <ReliquiaAVenda id={reliquia} aoComprar={() => comprar('reliquia')} />}
      {!visita.pecaVendida && <PecaAVenda peca={peca} aoComprar={() => comprar('peca')} aoTrocar={() => comprar('outra')} />}
      {reservada && <PecaAVenda peca={reservada} reservada aoComprar={() => comprar('reserva')} />}

      {!visita.trocaFeita && (
        <section className="oferta">
          <div>
            <strong className="oferta-titulo">Troque {EPICAS_NA_TROCA} Épicas por uma peça</strong>
            <span className="texto-2">Você escolhe o tipo. Sai Épica, com {CHANCE_LENDARIA_TROCA * 100}% de chance de Lendária.</span>
          </div>
          <div className="troca">
            {Array.from({ length: EPICAS_NA_TROCA }, (_, i) =>
              epicas[i] ? (
                <span key={epicas[i].id} className="troca-peca">
                  <FiguraItem item={epicas[i]} tam={34} />
                  <small>{efeitoCurto(epicas[i])}</small>
                </span>
              ) : (
                <span key={i} className="troca-peca vazia">
                  <Icone nome="mochila" tam={24} />
                  <small>falta</small>
                </span>
              ),
            )}
          </div>
          {epicas.length < EPICAS_NA_TROCA ? (
            <p className="texto-2">Valem as Épicas da mochila que ainda não foram melhoradas.</p>
          ) : (
            <>
              <div className="troca-tipos" role="group" aria-label="Tipo da peça nova">
                {SLOTS.map((t) => (
                  <button key={t} className={slot === t ? 'escolhido' : ''} aria-pressed={slot === t} onClick={() => setSlot(t)}>
                    <Icone nome={t} tam={20} /> {NOMES_SLOT[t]}
                  </button>
                ))}
              </div>
              <button className="botao botao-eco botao-largo" onClick={() => comprar(slot)}>
                Trocar as três
              </button>
            </>
          )}
        </section>
      )}

      {!visita.chaveVendida && (
        <section className="oferta">
          <div className="oferta-peca">
            <span className="oferta-chave">
              <Icone nome="chave" tam={40} />
            </span>
            <div>
              <strong>Chave das câmaras</strong>
              <span className="texto-2">Você tem {estado.camaras.chaves}. Custa uns 10 minutos do seu ouro.</span>
            </div>
          </div>
          <button className="botao botao-ouro botao-largo" disabled={estado.ouro < chave} onClick={() => comprar('chave')}>
            <span>Comprar</span>
            <span className="preco">
              <Icone nome="ouro" tam={17} /> {fmt(chave)} de {fmt(estado.ouro)}
            </span>
          </button>
          <button className="botao botao-eco botao-largo" disabled={estado.fragmentos < chaveFrag} onClick={() => comprar('chaveFragmentos')}>
            <span>Comprar</span>
            <span className="preco">
              <Icone nome="fragmento" tam={17} /> {fmt(chaveFrag)} de {fmt(estado.fragmentos)}
            </span>
          </button>
        </section>
      )}

      <Encomenda />
    </>
  );
}
