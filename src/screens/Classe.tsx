import { useState } from 'react';
import { Icone } from '../components/Icone';
import { useFocoPreso } from '../components/foco';
import { Figura } from '../components/Retrato';
import { useFormato } from '../components/useFormato';
import { useVoltarFecha } from '../components/voltar';
import { classeDe, podePromover, podeTrocarCaminho, requisitosDaPromocao } from '../game/classes';
import { ANDAR_MOSTRAR_CLASSES } from '../game/config';
import { CLASSE_POR_ID, caminhosDe, NOME_ESTILO } from '../game/data/classes';
import { HEROI_POR_ID } from '../game/data/herois';
import type { ClasseId, GameState, HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';

export function mostraClasses(s: GameState, id: HeroiId): boolean {
  return classeDe(s, id) !== null || (s.herois[id].nivel > 0 && Math.max(s.andarMax, s.estatisticas.andarMaxHistorico) >= ANDAR_MOSTRAR_CLASSES);
}

function Requisito({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className={ok ? 'cumprido' : ''}>
      <Icone nome={ok ? 'ok' : 'cadeado'} tam={20} />
      <span>{children}</span>
    </li>
  );
}

/** Os dois caminhos do herói: escolher na promoção e trocar depois. */
export function CaminhosDoHeroi({ id }: { id: HeroiId }) {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const promover = useJogo((s) => s.promover);
  const trocar = useJogo((s) => s.trocarCaminho);
  const [marcada, setMarcada] = useState<ClasseId | null>(null);
  const atual = classeDe(estado, id);
  const caminhos = caminhosDe(id);
  const r = requisitosDaPromocao(estado, id);
  const pronto = podePromover(estado, id);
  const livre = podeTrocarCaminho(estado, id);
  const nome = HEROI_POR_ID[id].nome;
  const alvo = marcada && marcada !== atual ? CLASSE_POR_ID[marcada] : null;
  const escolhivel = atual ? livre : pronto;

  return (
    <section className={`classe h-${id}`} aria-labelledby="titulo-classe">
      <h3 className="subtitulo" id="titulo-classe">
        {atual ? 'Classe' : 'Promoção'}
      </h3>
      {!atual && <p className="texto-2">A promoção de {nome} vale para sempre. O caminho, dá para trocar de graça uma vez por subida.</p>}
      <div className="caminhos">
        {caminhos.map((c) => {
          const nela = c.id === atual;
          return (
            <button
              key={c.id}
              className={`caminho ${nela ? 'atual' : ''} ${marcada === c.id && escolhivel && !nela ? 'marcado' : ''}`}
              aria-pressed={nela || marcada === c.id}
              disabled={!escolhivel && !nela}
              onClick={() => setMarcada(c.id)}
            >
              <span className="caminho-figura">
                <Figura heroi={id} classe={c.id} />
              </span>
              <strong>{c.nome}</strong>
              <small>{nela ? 'Caminho atual' : NOME_ESTILO[c.estilo]}</small>
              <span className="caminho-efeito">{c.efeito}</span>
            </button>
          );
        })}
      </div>
      {!atual && (
        <>
          <ul className="requisitos">
            <Requisito ok={r.lembrancas.tem >= r.lembrancas.precisa}>
              Lembranças de {nome}: {r.lembrancas.tem} de {r.lembrancas.precisa}
              {r.lembrancas.tem < r.lembrancas.precisa && <small>Mande {nome} em expedições, na Vila</small>}
            </Requisito>
            <Requisito ok={r.andar.tem >= r.andar.precisa}>
              Recorde no andar {r.andar.precisa}
              {r.andar.tem < r.andar.precisa && <small>Seu recorde é {r.andar.tem}</small>}
            </Requisito>
            <Requisito ok={r.fragmentos.tem >= r.fragmentos.precisa}>
              {fmt(r.fragmentos.precisa)} fragmentos
              <small>{r.fragmentos.tem >= r.fragmentos.precisa ? 'Gastos na promoção. ' : ''}Você tem {fmt(r.fragmentos.tem)}</small>
            </Requisito>
          </ul>
          {pronto && (
            <button className="botao botao-eco botao-largo" disabled={!alvo} onClick={() => alvo && promover(alvo.id)}>
              {alvo ? (
                <>
                  <span>Promover a {alvo.nome}</span>
                  <span className="preco">
                    <Icone nome="fragmento" tam={17} /> {fmt(r.fragmentos.precisa)}
                  </span>
                </>
              ) : (
                'Escolha um dos caminhos'
              )}
            </button>
          )}
        </>
      )}
      {atual && livre && alvo && (
        <button className="botao botao-eco botao-largo" onClick={() => trocar(alvo.id)}>
          Virar {alvo.nome}, de graça
        </button>
      )}
      {atual && !(livre && alvo) && <p className="texto-2">{livre ? 'Toque no outro caminho para trocar. Vale uma troca por subida.' : 'Você já trocou nesta subida. Depois do Sino dá para trocar de novo.'}</p>}
    </section>
  );
}

/** A cerimônia: a roupa antiga some na luz e a nova aparece. */
export function Promocao({ classe, aoFechar }: { classe: ClasseId; aoFechar: () => void }) {
  useVoltarFecha(true, aoFechar);
  const ref = useFocoPreso<HTMLDivElement>();
  const c = CLASSE_POR_ID[classe];
  return (
    <div className="modal-fundo promocao-fundo" onClick={(e) => e.stopPropagation()}>
      <div ref={ref} tabIndex={-1} className={`promocao h-${c.heroi}`} role="dialog" aria-modal="true" aria-labelledby="promocao-nome">
        <div className="promocao-cena" aria-hidden="true">
          <span className="promocao-raios" />
          <Figura className="promocao-antes" heroi={c.heroi} classe="" />
          <Figura className="promocao-depois" heroi={c.heroi} classe={classe} />
        </div>
        <h2 id="promocao-nome">
          {HEROI_POR_ID[c.heroi].nome}
          <small>{c.nome}</small>
        </h2>
        <p>{c.lema}</p>
        <p className="promocao-efeito">{c.efeito}.</p>
        <button className="botao botao-eco botao-largo" onClick={aoFechar}>
          Continuar
        </button>
      </div>
    </div>
  );
}
