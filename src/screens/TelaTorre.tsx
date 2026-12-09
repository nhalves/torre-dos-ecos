import { useRef, useState } from 'react';
import { useFormato } from '../components/useFormato';
import { calcularOuroPorSegundo } from '../game/acampamento';
import { MONSTROS_POR_ANDAR } from '../game/config';
import { formatarTempo } from '../game/format';
import { calcularDPS, tempoChefe } from '../game/herois';
import { aparenciaInimigo, ehAndarChefe, ouroInimigo, temaDoAndar } from '../game/monstros';
import { useJogo } from '../store/jogo';

interface Flutuante {
  id: number;
  texto: string;
  x: number;
  y: number;
  critico: boolean;
}

let proximoFlutuante = 1;

export function TelaTorre() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const tocar = useJogo((s) => s.tocar);
  const alternarAuto = useJogo((s) => s.alternarAutoSubir);
  const desafiar = useJogo((s) => s.desafiarChefe);
  const mudarAndar = useJogo((s) => s.mudarAndar);
  const [flutuantes, setFlutuantes] = useState<Flutuante[]>([]);
  const [tremendo, setTremendo] = useState(0);
  const area = useRef<HTMLDivElement>(null);

  const { andarAtual, andarMax, combate, monstrosNoAndar } = estado;
  const chefe = combate.chefeTempoRestante !== null;
  const inimigo = aparenciaInimigo(andarAtual, estado.estatisticas.monstrosDerrotados);
  const tema = temaDoAndar(andarAtual);
  const dps = calcularDPS(estado);
  const fracaoHp = combate.hpMax > 0 ? combate.hp / combate.hpMax : 0;
  const proximoEhChefe = ehAndarChefe(andarAtual + 1) && monstrosNoAndar >= MONSTROS_POR_ANDAR;
  const nivelTema = `tema-${tema.indice}`;

  const aoTocar = (e: React.PointerEvent) => {
    const r = tocar();
    if (r.dano <= 0) return;
    if (estado.configuracoes.vibracao) {
      try {
        navigator.vibrate?.(r.critico ? 25 : 8);
      } catch {
        /* sem suporte */
      }
    }
    setTremendo((t) => t + 1);
    if (!estado.configuracoes.numerosFlutuantes) return;
    const caixa = area.current?.getBoundingClientRect();
    const x = caixa ? e.clientX - caixa.left : 0;
    const y = caixa ? e.clientY - caixa.top : 0;
    const id = proximoFlutuante++;
    setFlutuantes((f) => [...f.slice(-10), { id, texto: fmt(r.dano), x, y, critico: r.critico }]);
    window.setTimeout(() => setFlutuantes((f) => f.filter((n) => n.id !== id)), 900);
  };

  return (
    <section className={`tela torre ${nivelTema}`}>
      <div className="cartao andar-cabecalho">
        <button className="seta" aria-label="Andar anterior" disabled={andarAtual <= 1} onPointerDown={() => mudarAndar(-1)}>
          ◀
        </button>
        <div className="andar-info">
          <div className="andar-numero">Andar {andarAtual}</div>
          <div className="texto-2">{tema.nome}</div>
        </div>
        <button className="seta" aria-label="Próximo andar" disabled={andarAtual >= andarMax} onPointerDown={() => mudarAndar(1)}>
          ▶
        </button>
      </div>

      <div className="arena" ref={area}>
        <div className="inimigo-nome">
          {chefe && <span className="selo-chefe">CHEFE</span>} {inimigo.nome}
        </div>
        <button
          key={`${tremendo}`}
          className={`inimigo ${chefe ? 'chefe' : ''} ${combate.espera > 0 ? 'surgindo' : ''} ${tremendo ? 'tremer' : ''}`}
          onPointerDown={aoTocar}
          aria-label={`Atacar ${inimigo.nome}`}
        >
          {inimigo.emoji}
        </button>
        {flutuantes.map((f) => (
          <span key={f.id} className={`flutuante ${f.critico ? 'critico' : ''}`} style={{ left: f.x, top: f.y }}>
            {f.critico ? `${f.texto}!` : f.texto}
          </span>
        ))}
        <div className="barra-hp" role="progressbar" aria-valuenow={Math.round(fracaoHp * 100)}>
          <div className="barra-hp-preench" style={{ width: `${fracaoHp * 100}%` }} />
          <span className="barra-hp-texto">
            {fmt(Math.ceil(combate.hp))} / {fmt(combate.hpMax)}
          </span>
        </div>
        {chefe ? (
          <div className="barra-chefe">
            <div style={{ width: `${((combate.chefeTempoRestante ?? 0) / tempoChefe(estado)) * 100}%` }} />
            <span>⏱️ {formatarTempo(Math.ceil(combate.chefeTempoRestante ?? 0))}</span>
          </div>
        ) : (
          <div className="progresso-andar" aria-label={`${monstrosNoAndar} de ${MONSTROS_POR_ANDAR} monstros`}>
            {Array.from({ length: MONSTROS_POR_ANDAR }, (_, i) => (
              <span key={i} className={i < monstrosNoAndar ? 'feito' : ''} />
            ))}
          </div>
        )}
        <div className="dica-toque">Toque no monstro para atacar</div>
      </div>

      <div className="estatisticas-torre">
        <div className="cartao mini">
          <div className="texto-2">Dano/s</div>
          <div className="nome">⚔️ {fmt(dps)}</div>
        </div>
        <div className="cartao mini">
          <div className="texto-2">Ouro/s</div>
          <div className="nome ouro">🪙 {fmt(calcularOuroPorSegundo(estado))}</div>
        </div>
        <div className="cartao mini">
          <div className="texto-2">Por monstro</div>
          <div className="nome ouro">🪙 {fmt(ouroInimigo(estado, andarAtual, chefe))}</div>
        </div>
      </div>

      <div className="linha">
        <button className={`botao botao-sec cresce ${combate.autoSubir ? 'ligado' : ''}`} onClick={alternarAuto}>
          {combate.autoSubir ? '⏫ Auto-subir: ligado' : '⏸️ Auto-subir: desligado'}
        </button>
        {!combate.autoSubir && (
          <button className="botao botao-perigo cresce" onClick={desafiar}>
            {proximoEhChefe || (chefe && andarAtual === andarMax) ? '👑 Desafiar chefe' : '⏫ Voltar a subir'}
          </button>
        )}
      </div>
    </section>
  );
}
