import { useEffect, useRef, useState } from 'react';
import { arte } from '../arte';
import { COLECOES, MEMORIA_POR_ID } from '../game/data/memorias';
import { CENA_POR_ID, VOZ_POR_HEROI, VOZES, type Fala } from '../game/data/regente';
import type { HeroiId, ReliquiaId } from '../game/types';
import { HEROI_POR_ID } from '../game/data/herois';
import { LEMBRANCA_POR_ID } from '../game/data/viagens';
import { BONUS_LEMBRANCAS, BONUS_POR_VOZ } from '../game/config';
import { proximaLembranca } from '../game/expedicoes';
import { TEMAS } from '../game/data/temas';
import { achadasNaRegiao, regiaoCompleta } from '../game/memorias';
import { useJogo } from '../store/jogo';
import { ReliquiaAchada } from '../screens/Reliquias';
import { Final } from './Final';
import { Icone } from './Icone';
import { InstrumentoGanho } from './Instrumento';
import { useVoltarFecha } from './voltar';
import { Figura, Rosto } from './Retrato';

/** Memória recolhida ou conversa com a Regente, por cima do jogo. A luta continua atrás. */
export function Historia() {
  const leitura = useJogo((s) => s.leitura);
  const livre = useJogo((s) => !s.ganhosOffline && !s.animandoPrestigio && s.fundindo === null);
  if (!leitura || !livre) return null;
  if (leitura.tipo === 'lembranca') return <Lembranca key={leitura.id} id={leitura.id} />;
  if (leitura.tipo === 'final') return <Final />;
  if (leitura.tipo === 'reliquia') return <Achado key={leitura.id} id={leitura.id as ReliquiaId} />;
  if (leitura.tipo === 'instrumento') return <InstrumentoGanho key={leitura.id} id={leitura.id as HeroiId} />;
  return leitura.tipo === 'memoria' ? <Memoria key={leitura.id} id={leitura.id} /> : <Conversa key={leitura.tipo + leitura.id} id={leitura.id} voz={leitura.tipo === 'voz'} />;
}

function useFocoInicial() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}

function Achado({ id }: { id: ReliquiaId }) {
  const fechar = useJogo((s) => s.fecharLeitura);
  useVoltarFecha(true, fechar);
  return <ReliquiaAchada id={id} aoFechar={fechar} />;
}

function Memoria({ id }: { id: string }) {
  const fechar = useJogo((s) => s.fecharLeitura);
  const estado = useJogo((s) => s.estado);
  const foco = useFocoInicial();
  useVoltarFecha(true, fechar);
  const m = MEMORIA_POR_ID[id];
  const regiao = COLECOES.findIndex((c) => c.memorias.includes(m));
  if (regiao < 0) return null;
  const c = COLECOES[regiao];
  const achadas = achadasNaRegiao(estado, regiao);
  const completa = regiaoCompleta(estado, regiao);
  return (
    <div className="modal-fundo" onClick={fechar}>
      <div className="memoria-carta" role="dialog" aria-modal="true" aria-labelledby="memoria-titulo" onClick={(e) => e.stopPropagation()}>
        <div className="memoria-imagem" style={{ backgroundImage: `url(${arte(`fundo${regiao}l`)})` }}>
          <span>
            {TEMAS[regiao].nome}, andar {m.andar}
          </span>
        </div>
        <div className="memoria-corpo">
          <h2 id="memoria-titulo">{m.titulo}</h2>
          <p className="memoria-texto">{m.texto}</p>
          <div className={`memoria-progresso ${completa ? 'completa' : ''}`}>
            <span className="memoria-pontos" aria-hidden="true">
              {c.memorias.map((x) => (
                <i key={x.id} className={estado.memorias.includes(x.id) ? 'achada' : ''} />
              ))}
            </span>
            <span>{completa ? `Região completa: ${c.bonus}, para sempre` : `${achadas} de ${c.memorias.length}. Completar dá ${c.bonus.charAt(0).toLowerCase() + c.bonus.slice(1)}`}</span>
          </div>
          <button ref={foco} className="botao botao-eco botao-largo" onClick={fechar}>
            Guardar no diário
          </button>
        </div>
      </div>
    </div>
  );
}

function Lembranca({ id }: { id: string }) {
  const fechar = useJogo((s) => s.fecharLeitura);
  const completa = useJogo((s) => !proximaLembranca(s.estado, LEMBRANCA_POR_ID[id].heroi));
  const foco = useFocoInicial();
  useVoltarFecha(true, fechar);
  const l = LEMBRANCA_POR_ID[id];
  const nome = HEROI_POR_ID[l.heroi].nome;
  return (
    <div className="modal-fundo" onClick={fechar}>
      <div className="memoria-carta" role="dialog" aria-modal="true" aria-labelledby="memoria-titulo" onClick={(e) => e.stopPropagation()}>
        <div className="memoria-imagem lembranca" style={{ backgroundImage: `url(${arte('viagem-vilas')})` }}>
          <span>Lembrança de {nome}</span>
          <Figura heroi={l.heroi} />
        </div>
        <div className="memoria-corpo">
          <h2 id="memoria-titulo">{l.titulo}</h2>
          <p className="memoria-texto">{l.texto}</p>
          <div className={`memoria-progresso ${completa ? 'completa' : ''}`}>
            {completa ? `${nome} agora causa ${BONUS_LEMBRANCAS * 100}% mais dano, para sempre` : `Falta uma lembrança para ${nome} lutar melhor`}
          </div>
          <button ref={foco} className="botao botao-eco botao-largo" onClick={fechar}>
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

/** Os seis rostos, acesos conforme a voz de cada um voltou. */
export function Vozes({ ate }: { ate: number }) {
  return (
    <span className="vozes" role="img" aria-label={`${ate} de ${VOZES.length} vozes devolvidas`}>
      {VOZES.map((v, i) => (
        <Rosto key={v.heroi} className={i < ate ? 'voltou' : ''} heroi={v.heroi} />
      ))}
    </span>
  );
}

function Conversa({ id, voz }: { id: string; voz: boolean }) {
  const def = voz ? VOZ_POR_HEROI[id as HeroiId] : CENA_POR_ID[id];
  const fechar = useJogo((s) => s.fecharLeitura);
  const herois = useJogo((s) => s.estado.herois);
  // o elenco é o de quando a conversa começou
  const [falas] = useState<Fala[]>(() => def.falas.filter((f) => voz || f.quem === 'regente' || herois[f.quem].nivel > 0));
  const [i, setI] = useState(0);
  const foco = useFocoInicial();
  useVoltarFecha(true, fechar);
  const fala = falas[i];
  const ultima = i >= falas.length - 1;
  const avancar = () => (ultima ? fechar() : setI(i + 1));
  const dela = fala.quem === 'regente';
  return (
    <div className="modal-fundo conversa" role="dialog" aria-modal="true" aria-label={def.titulo}>
      <h2 className="conversa-titulo">{def.titulo}</h2>
      {voz && (
        <p className="conversa-voz">
          A voz de {HEROI_POR_ID[id as HeroiId].nome} voltou. <span className="eco">+{BONUS_POR_VOZ * 100}% de dano</span>
          <Vozes ate={VOZES.findIndex((v) => v.heroi === id) + 1} />
        </p>
      )}
      <img className={`conversa-regente ${dela ? 'falando' : ''} ${voz || id === 'verdade' ? 'revelada' : ''}`} src={arte('chefe-regente')} alt="" />
      <button ref={foco} className="conversa-caixa" onClick={avancar}>
        <span key={i} className={`fala ${dela ? 'dela' : ''}`} aria-live="polite">
          {fala.quem !== 'regente' && <Rosto heroi={fala.quem} />}
          <span>
            <strong>{fala.quem === 'regente' ? 'A Regente' : HEROI_POR_ID[fala.quem].nome}</strong>
            {fala.texto}
          </span>
        </span>
        <span className="conversa-seguir">
          {ultima ? 'Voltar para a luta' : 'Continuar'} <Icone nome={ultima ? 'espadas' : 'direita'} tam={18} />
        </span>
      </button>
      {!ultima && (
        <button className="conversa-pular" onClick={fechar}>
          Pular
        </button>
      )}
    </div>
  );
}
