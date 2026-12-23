import { Icone } from '../../components/Icone';
import { useFormato } from '../../components/useFormato';
import { descricaoMissao, progressoMissao } from '../../game/progresso';
import { useJogo } from '../../store/jogo';

export function PainelMissoes() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  return (
    <>
      <p className="texto-2">Conclua metas para ganhar recompensas. Uma nova missão aparece assim que você termina outra.</p>
      {estado.missoes.map((m) => {
        const p = progressoMissao(estado, m);
        const alvoTexto = m.tipo === 'alcancarAndar' ? `andar ${estado.andarMax} / ${m.alvo}` : `${fmt(p)} / ${fmt(m.alvo)}`;
        return (
          <div key={m.id} className="cartao">
            <div className="linha-entre">
              <span className="nome">{descricaoMissao(m, fmt)}</span>
            </div>
            <div className="barra-mini grossa">
              <div style={{ width: `${(p / m.alvo) * 100}%` }} />
            </div>
            <div className="linha-entre texto-2">
              <span>{alvoTexto}</span>
              <span className={m.recompensa.tipo === 'ouro' ? 'ouro' : ''}>
                Recompensa: <Icone nome={m.recompensa.tipo === 'ouro' ? 'ouro' : 'fragmento'} tam={15} /> {fmt(m.recompensa.valor)}
              </span>
            </div>
          </div>
        );
      })}
      <p className="texto-2 centro">Missões concluídas: {fmt(estado.estatisticas.missoesConcluidas)}</p>
    </>
  );
}
