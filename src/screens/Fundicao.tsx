import { useState } from 'react';
import { arte } from '../arte';
import { BaixarBackup } from '../components/Backup';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { useFormato } from '../components/useFormato';
import { ANDAR_REFUNDIR, BONUS_ECOS_BRONZE, BONUS_LIGA } from '../game/config';
import { METAIS, type MetalDef } from '../game/data/metal';
import { finalVisto } from '../game/desafios';
import { bronzeAoRefundir, bronzeNoAndar, custoMetal, metalNoMaximo, podeComprarMetal, proximoAndarComMaisBronze } from '../game/metal';
import { ecosAcumulados } from '../game/partitura';
import { podeRefundir } from '../game/refundir';
import { useJogo } from '../store/jogo';

const porcento = (v: number) => `${Math.round(v * 100)}%`;

/** Entrada na aba Sino, depois que a história termina. */
export function EntradaFundicao() {
  const estado = useJogo((s) => s.estado);
  const abrir = useJogo((s) => s.abrirPainel);
  if (!finalVisto(estado)) return null;
  const pronta = podeRefundir(estado);
  const { bronze, recorde } = estado.metal;
  return (
    <button className={`entrada-desafios entrada-fundicao ${pronta ? 'pronta' : ''}`} style={{ backgroundImage: `linear-gradient(90deg, rgba(26, 10, 14, 0.93) 44%, rgba(26, 10, 14, 0.15)), url(${arte('fundicao')})` }} onClick={() => abrir('metal')}>
      <Icone nome="bronze" tam={28} classe="bronze" />
      <span className="cresce">
        <strong>Refundir o Sino</strong>
        <small>{pronta ? `Rende ${bronzeAoRefundir(estado)} de Bronze agora` : `A fornalha acende no andar ${ANDAR_REFUNDIR}. Você chegou ao ${recorde}`}</small>
      </span>
      {bronze > 0 && (
        <span className="bronze-saldo">
          <Icone nome="bronze" tam={18} rotulo="Bronze" /> {bronze}
        </span>
      )}
      <Icone nome="direita" />
    </button>
  );
}

export function Fundicao({ aoFechar, aoVoltar }: { aoFechar: () => void; aoVoltar?: () => void }) {
  const estado = useJogo((s) => s.estado);
  const refundir = useJogo((s) => s.refundir);
  const [confirmando, setConfirmando] = useState(false);
  const pronta = podeRefundir(estado);
  const ganho = bronzeAoRefundir(estado);
  const rodape = confirmando ? (
    <>
      <button className="botao botao-sec" onClick={() => setConfirmando(false)}>
        Agora não
      </button>
      <button className="botao botao-bronze cresce" onClick={refundir}>
        <span>Refundir o Sino</span>
        <span className="preco">
          <Icone nome="bronze" tam={16} /> +{ganho}
        </span>
      </button>
    </>
  ) : pronta ? (
    <button className="botao botao-bronze cresce" onClick={() => setConfirmando(true)}>
      <span>Ver o que muda</span>
      <span className="preco">
        <Icone nome="bronze" tam={16} /> +{ganho}
      </span>
    </button>
  ) : (
    <div className="melhor cresce">
      <span className="melhor-progresso" style={{ transform: `scaleX(${Math.min(1, estado.metal.recorde / ANDAR_REFUNDIR)})` }} />
      <span className="melhor-texto">
        <small>A fornalha acende no andar {ANDAR_REFUNDIR}</small>
        Você chegou ao {estado.metal.recorde}
      </span>
    </div>
  );
  return (
    <Painel key={confirmando ? 'confirma' : 'oficina'} titulo={confirmando ? 'Refundir o Sino?' : 'Refundir o Sino'} aoFechar={confirmando ? () => setConfirmando(false) : aoFechar} aoVoltar={confirmando ? undefined : aoVoltar} classe="painel-metal" rodape={rodape}>
      {confirmando ? <Confirmacao /> : <Oficina />}
    </Painel>
  );
}

function Oficina() {
  const estado = useJogo((s) => s.estado);
  const { bronze, total, refundicoes } = estado.metal;
  const proximo = proximoAndarComMaisBronze(estado);
  return (
    <>
      <div className="fundicao-cena" style={{ backgroundImage: `url(${arte('fundicao')})` }}>
        <span className="fundicao-bolso">
          <Icone nome="bronze" tam={26} />
          <strong>{bronze}</strong> de Bronze
        </span>
      </div>
      <p>
        {refundicoes === 0
          ? 'A praça devolveu o que levou do Sino: o guizo, a panela, a fechadura. Com o metal inteiro, dá para derreter tudo e fundir um Sino melhor. Os Ecos viram Bronze, e o Bronze compra o que a partitura não alcança.'
          : `Este é o seu ${refundicoes + 1}º Sino. Cada badalada dele rende +${porcento(BONUS_ECOS_BRONZE * total)} de Ecos pelos ${total} de Bronze que você já ganhou, gastos ou não.`}
      </p>
      <h3 className="subtitulo">Para sempre</h3>
      <ul className="metal-lista">
        {METAIS.map((m) => (
          <Peca key={m.id} m={m} />
        ))}
      </ul>
      <p className="texto-2">
        Refundir no andar {ANDAR_REFUNDIR} rende {bronzeNoAndar(estado, ANDAR_REFUNDIR)} de Bronze, e cada 10 andares a mais rendem outro. {proximo > ANDAR_REFUNDIR && `O próximo vem no andar ${proximo}.`}
      </p>
    </>
  );
}

function Peca({ m }: { m: MetalDef }) {
  const estado = useJogo((s) => s.estado);
  const comprar = useJogo((s) => s.comprarMetal);
  const nivel = estado.metal.compras[m.id];
  const pronta = metalNoMaximo(estado, m.id);
  return (
    <li className={pronta ? 'pronta' : ''}>
      <span className="metal-selo">
        <Icone nome={m.icone} tam={26} />
      </span>
      <span className="cresce">
        <strong>{m.nome}</strong>
        <span className="texto-2">
          {m.texto}
          {m.max === null && nivel > 0 && ` Agora: +${porcento(BONUS_LIGA * nivel)}.`}
        </span>
      </span>
      {pronta ? (
        <span className="metal-feito">
          <Icone nome="ok" tam={20} /> Forjado
        </span>
      ) : (
        <button className="botao botao-bronze botao-compra" disabled={!podeComprarMetal(estado, m.id)} aria-label={`Forjar ${m.nome} por ${custoMetal(estado, m.id)} de Bronze`} onClick={() => comprar(m.id)}>
          <span>Forjar</span>
          <span className="preco">
            <Icone nome="bronze" tam={16} /> {custoMetal(estado, m.id)}
          </span>
        </button>
      )}
    </li>
  );
}

function Confirmacao() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const { total } = estado.metal;
  const ganho = bronzeAoRefundir(estado);
  return (
    <>
      <p>É um recomeço maior que a badalada: vocês voltam ao andar 1, sem nenhum Eco. Cada badalada dali em diante rende mais, e o caminho de volta é bem mais curto que o primeiro.</p>
      <div className="duas-colunas">
        <div>
          <h3 className="subtitulo">Volta ao fogo</h3>
          <p>{fmt(ecosAcumulados(estado))} Ecos, a partitura inteira, a velha guarda, as cartas e esta subida: ouro, andar, níveis e a vila</p>
        </div>
        <div>
          <h3 className="subtitulo positivo">Fica com você</h3>
          <p>Promoções, equipamentos, fragmentos, chaves, memórias, lembranças, desafios, cancioneiro, conquistas e o que você forjou</p>
        </div>
      </div>
      <ul className="metal-ganhos">
        <li>
          <Icone nome="bronze" classe="bronze" /> <span><strong>+{ganho} de Bronze</strong> para gastar na oficina</span>
        </li>
        <li>
          <Icone nome="eco" classe="eco" />
          <span>
            <strong>+{porcento(BONUS_ECOS_BRONZE * (total + ganho))} de Ecos</strong> em toda badalada{total > 0 && `, hoje +${porcento(BONUS_ECOS_BRONZE * total)}`}
          </span>
        </li>
      </ul>
      {estado.desafio !== '' && <p>O desafio em andamento termina aqui. As metas já cumpridas ficam com você.</p>}
      {estado.expedicoes.length > 0 && <p>Quem está em viagem volta antes, com os fragmentos que já juntou.</p>}
      <p className="texto-2">Não dá para desfazer. Guarde uma cópia antes, se quiser.</p>
      <BaixarBackup />
    </>
  );
}

/** O Sino volta ao fogo: a cena cobre a troca do estado. */
export function AnimacaoFundicao() {
  const bronze = useJogo((s) => s.fundindo);
  if (bronze === null) return null;
  return (
    <div className="animacao-fundicao" role="status">
      <img src={arte('fundicao')} alt="" />
      <i aria-hidden="true" />
      <div className="fundicao-fala">
        <strong>Um Sino novo</strong>
        <span>
          <Icone nome="bronze" tam={26} /> +{bronze} de Bronze
        </span>
      </div>
    </div>
  );
}
