import { useState } from 'react';
import { arte } from '../arte';
import { Icone } from '../components/Icone';
import { useFormato } from '../components/useFormato';
import { ANDAR_PORTAS, ANDARES_POR_PORTA, PORTA_ESPERA_S } from '../game/config';
import { PORTA_POR_ID, PORTAS, TIPO_POR_ID, TIPOS_PORTA } from '../game/data/portas';
import { fimDoTrecho, inicioDoTrecho, naEncruzilhada, portaAtual, portasAbertas, proximaEncruzilhada, trechoDoAndar } from '../game/portas';
import { ICONE_PREMIO, textoDoPremio } from '../game/premios';
import type { PortaId, TipoPorta } from '../game/types';
import { useJogo } from '../store/jogo';
import './encruzilhadas.css';

/** Entrada pelo mapa. */
export function EntradaEncruzilhadas() {
  const abertas = useJogo((s) => portasAbertas(s.estado));
  const quantas = useJogo((s) => s.estado.portas.conhecidas.length);
  const abrir = useJogo((s) => s.abrirPainel);
  if (!abertas) return null;
  return (
    <button className="entrada-camaras" onClick={() => abrir('encruzilhadas')}>
      <span className="entrada-portas" aria-hidden="true">
        {(['rivais', 'cofre', 'poco'] as const).map((id) => (
          <img key={id} src={arte(`porta-${id}`)} alt="" />
        ))}
      </span>
      <span className="cresce">
        <strong>Encruzilhadas</strong>
        <small>
          {quantas} de {PORTAS.length} portas conhecidas
        </small>
      </span>
      <Icone nome="direita" tam={22} />
    </button>
  );
}

function Agora() {
  const estado = useJogo((s) => s.estado);
  const fmt = useFormato();
  const id = portaAtual(estado);
  const trecho = trechoDoAndar(estado.andarAtual);
  if (!id) return <p>{naEncruzilhada(estado) ? 'O grupo está parado diante de duas portas. Volte à luta para escolher.' : `A próxima encruzilhada desta subida vem depois do andar ${proximaEncruzilhada(estado)}.`}</p>;
  const p = PORTA_POR_ID[id];
  const paga = estado.portas.caminho[trecho].premio;
  return (
    <div className={`porta-agora p-${p.tipo}`}>
      <img src={arte(`porta-${id}`)} alt="" />
      <div>
        <h3>{p.nome}</h3>
        <p>{p.regra}</p>
        <p className="porta-premio">
          <Icone nome={ICONE_PREMIO[p.premio.tipo]} tam={18} />
          {!paga ? 'Sem prêmio: o grupo passou correndo por aqui' : estado.andarMax > fimDoTrecho(trecho) ? 'O prêmio desta porta já saiu' : `Depois do andar ${fimDoTrecho(trecho)}: ${textoDoPremio(estado, id, fmt).toLowerCase()}`}
        </p>
      </div>
    </div>
  );
}

function Caminho() {
  const caminho = useJogo((s) => s.estado.portas.caminho);
  const trecho = useJogo((s) => trechoDoAndar(s.estado.andarAtual));
  if (caminho.length === 0) return null;
  return (
    <section>
      <h3>Caminho desta subida</h3>
      <ol className="porta-caminho">
        {caminho.map((t, i) => (
          <li key={i} className={`${i === trecho ? 'aqui' : ''} ${t.porta ? `p-${PORTA_POR_ID[t.porta].tipo}` : 'sem'}`}>
            {t.porta ? <img src={arte(`porta-${t.porta}`)} alt={PORTA_POR_ID[t.porta].nome} /> : <span className="porta-vaga" />}
            <span>{inicioDoTrecho(i)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Preferencia() {
  const { sozinho, direto } = useJogo((s) => s.estado.portas);
  const mudar = useJogo((s) => s.preferirPorta);
  const opcoes: { id: TipoPorta | ''; nome: string }[] = [{ id: '', nome: 'Tanto faz' }, ...TIPOS_PORTA];
  return (
    <section>
      <h3>Quando você não escolhe</h3>
      <div className="refrao-sozinho portas" role="radiogroup" aria-label="Tipo de porta preferido">
        {opcoes.map((o) => (
          <button key={o.id} role="radio" aria-checked={sozinho === o.id} className={o.id && `p-${o.id}`} onClick={() => mudar(o.id, direto)}>
            {o.nome}
          </button>
        ))}
      </div>
      <p className="texto-2">
        {sozinho === '' ? `O grupo espera ${PORTA_ESPERA_S} segundos e entra em uma das duas.` : `Uma das duas portas será sempre de ${TIPO_POR_ID[sozinho].nome}, ${TIPO_POR_ID[sozinho].resumo}. Se você não escolher, o grupo entra nela.`}
      </p>
      <label className="porta-direto">
        <input type="checkbox" checked={direto} onChange={(e) => mudar(sozinho, e.target.checked)} />
        <span>
          <strong>Entrar sem esperar</strong>
          <small>O grupo não para mais nas encruzilhadas.</small>
        </span>
      </label>
    </section>
  );
}

function Colecao() {
  const estado = useJogo((s) => s.estado);
  const fmt = useFormato();
  const { conhecidas } = estado.portas;
  const [vista, setVista] = useState<PortaId | null>(null);
  return (
    <section>
      <h3>
        Portas conhecidas: {conhecidas.length} de {PORTAS.length}
      </h3>
      <div className="porta-colecao">
        {TIPOS_PORTA.map((t) => (
          <div key={t.id} className={`p-${t.id}`}>
            <h4>
              <Icone nome={t.icone} tam={20} /> {t.nome} <small>{t.resumo}</small>
            </h4>
            <div className="porta-trio">
              {PORTAS.filter((p) => p.tipo === t.id).map((p) => {
                const sabe = conhecidas.includes(p.id);
                return (
                  <button key={p.id} className={sabe ? '' : 'falta'} disabled={!sabe} aria-expanded={vista === p.id} onClick={() => setVista(vista === p.id ? null : p.id)}>
                    <img src={arte(`porta-${p.id}`)} alt="" />
                    <span>{sabe ? p.nome : 'Ainda fechada'}</span>
                  </button>
                );
              })}
            </div>
            {vista && PORTA_POR_ID[vista].tipo === t.id && (
              <div className="porta-detalhe">
                <p>{PORTA_POR_ID[vista].regra}</p>
                <p className="porta-premio">
                  <Icone nome={ICONE_PREMIO[PORTA_POR_ID[vista].premio.tipo]} tam={18} /> {textoDoPremio(estado, vista, fmt)}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Encruzilhadas() {
  return (
    <>
      <p>
        Depois do andar {ANDAR_PORTAS}, a cada {ANDARES_POR_PORTA} andares o grupo escolhe uma de duas portas. A regra dela vale até a próxima, e o prêmio sai no fim do trecho.
      </p>
      <Agora />
      <Caminho />
      <Preferencia />
      <Colecao />
    </>
  );
}
