import { useState } from 'react';
import { Icone } from '../../components/Icone';
import { Palavras } from '../../components/Palavras';
import { Segmentos } from '../../components/Segmentos';
import { useFormato } from '../../components/useFormato';
import { CONQUISTAS } from '../../game/data/conquistas';
import { IDS_CONSTRUCOES } from '../../game/data/construcoes';
import { formatarTempo } from '../../game/format';
import { descricaoMissao, progressoMissao } from '../../game/progresso';
import { BONUS_PROEZA } from '../../game/config';
import { proximaProeza } from '../../game/proezas';
import { useEstado, useJogo } from '../../store/jogo';
import { Agora, ProximaAbertura } from './Agora';
import { Memorias } from './Memorias';

type Parte = 'missoes' | 'memorias' | 'conquistas' | 'numeros';

export function PainelDiario() {
  const [parte, setParte] = useState<Parte>('missoes');
  return (
    <>
      <Segmentos
        rotulo="Parte do diário"
        opcoes={[
          { valor: 'missoes', rotulo: 'Agora' },
          { valor: 'memorias', rotulo: 'Memórias' },
          { valor: 'conquistas', rotulo: 'Conquistas' },
          { valor: 'numeros', rotulo: 'Números' },
        ]}
        valor={parte}
        aoMudar={setParte}
      />
      {parte === 'missoes' && (
        <>
          <Agora />
          <ProximaAbertura />
          <Proezas />
          <h3 className="subtitulo">Missões</h3>
          <Missoes />
          <p className="texto-2">A recompensa chega sozinha, e uma missão nova entra no lugar.</p>
          <Palavras />
        </>
      )}
      {parte === 'memorias' && <Memorias />}
      {parte === 'conquistas' && <Conquistas />}
      {parte === 'numeros' && <Numeros />}
    </>
  );
}

/** Quantas já saíram e onde está a próxima. As que passaram não aparecem: nada fica faltando. */
function Proezas() {
  const feitas = useJogo((s) => s.estado.proezasFeitas.length);
  const proxima = useEstado(proximaProeza);
  if (feitas === 0 && !proxima) return null;
  return (
    <div className="abertura">
      <span className="agora-icone">
        <Icone nome="medalha" tam={24} />
      </span>
      <div className="cresce">
        <div className="linha-entre">
          <strong>Proezas: {feitas}</strong>
          <span className="texto-2">+{Math.round(feitas * BONUS_PROEZA * 100)}% de dano</span>
        </div>
        <small>{proxima ? `Andar ${proxima.andar}: ${proxima.texto}` : 'Você passou por todas.'}</small>
      </div>
    </div>
  );
}

export function Missoes() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  return (
    <div className="missoes">
      {estado.missoes.map((m) => {
        const p = progressoMissao(estado, m);
        const andar = m.tipo === 'alcancarAndar';
        return (
          <div key={m.id} className="missao">
            <div className="linha-entre">
              <strong>{descricaoMissao(m, fmt)}</strong>
              <span className="com-icone missao-premio">
                <Icone nome={m.recompensa.tipo === 'ouro' ? 'ouro' : 'fragmento'} tam={16} classe={m.recompensa.tipo === 'ouro' ? 'ouro' : 'eco'} /> {fmt(m.recompensa.valor)}
              </span>
            </div>
            <div className="barra-mini grossa">
              <div style={{ width: `${(p / m.alvo) * 100}%` }} />
            </div>
            <span className="texto-2">{andar ? `Você está no andar ${estado.andarMax}` : `${fmt(p)} de ${fmt(m.alvo)}`}</span>
          </div>
        );
      })}
    </div>
  );
}

function Conquistas() {
  const feitas = useJogo((s) => s.estado.conquistas);
  const lista = [...CONQUISTAS].sort((a, b) => Number(feitas.includes(b.id)) - Number(feitas.includes(a.id)));
  return (
    <>
      <p>
        <strong className="numero-forte">
          {feitas.length} de {CONQUISTAS.length}
        </strong>{' '}
        <span className="texto-2">e cada uma dá +1% de dano</span>
      </p>
      <div className="medalhas">
        {lista.map((c) => {
          const ok = feitas.includes(c.id);
          return (
            <div key={c.id} className={`medalha ${ok ? 'feita' : ''}`}>
              <span className="medalha-disco">
                <Icone nome={ok ? c.icone : 'cadeado'} tam={26} />
              </span>
              <strong>{c.nome}</strong>
              <span className="texto-2">{c.descricao}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Numeros() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const e = estado.estatisticas;
  const construcoes = IDS_CONSTRUCOES.reduce((t, id) => t + e.construcoesCompradas[id], 0);
  const grupos: [string, [string, string][]][] = [
    [
      'Esta subida',
      [
        ['Andar mais alto', fmt(estado.andarMax)],
        ['Ouro ganho', fmt(e.ouroNaRun)],
        ['Duração', formatarTempo((Date.now() - e.inicioRun) / 1000)],
      ],
    ],
    [
      'Desde o começo',
      [
        ['Andar mais alto', fmt(e.andarMaxHistorico)],
        ['Ouro ganho', fmt(e.ouroTotal)],
        ['Tempo jogado', formatarTempo(e.tempoJogadoS)],
        ['Vezes que o Sino tocou', fmt(e.prestigios)],
        ['Ecos ganhos', fmt(e.ecosTotais)],
        ['Expedições completas', fmt(e.expedicoes)],
        ['Câmaras vencidas', fmt(e.camaras)],
        ['Negócios com a mercadora', fmt(e.comprasMercador)],
        ['Missões concluídas', fmt(e.missoesConcluidas)],
      ],
    ],
    [
      'Na luta',
      [
        ['Monstros vencidos', fmt(e.monstrosDerrotados)],
        ['Chefes vencidos', fmt(e.chefesDerrotados)],
        ['Chefes que resistiram', fmt(e.chefesFalhados)],
        ['Toques', fmt(e.toques)],
        ['Acertos no compasso', fmt(e.perfeitos)],
        ['Maior sequência', fmt(e.melhorSequencia)],
        ['Habilidades usadas', fmt(e.habilidadesUsadas)],
        ['Golpes interrompidos', fmt(e.golpesInterrompidos)],
        ['Melodias completas', fmt(e.melodias)],
      ],
    ],
    [
      'Grupo e vila',
      [
        ['Níveis de heróis comprados', fmt(e.niveisComprados)],
        ['Construções compradas', fmt(construcoes)],
        ['Peças encontradas', fmt(e.itensObtidos)],
        ['Peças lendárias', fmt(e.lendariosObtidos)],
        ['Melhorias feitas', fmt(e.melhoriasFeitas)],
      ],
    ],
  ];
  return (
    <>
      {grupos.map(([titulo, linhas]) => (
        <section key={titulo}>
          <h3 className="subtitulo">{titulo}</h3>
          {linhas.map(([rotulo, valor]) => (
            <div key={rotulo} className="linha-entre linha-stat">
              <span>{rotulo}</span>
              <strong>{valor}</strong>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
