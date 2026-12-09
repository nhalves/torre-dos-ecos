import { useFormato } from '../../components/useFormato';
import { formatarTempo } from '../../game/format';
import { IDS_CONSTRUCOES } from '../../game/data/construcoes';
import { useJogo } from '../../store/jogo';

export function PainelEstatisticas() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const e = estado.estatisticas;
  const construcoes = IDS_CONSTRUCOES.reduce((t, id) => t + e.construcoesCompradas[id], 0);
  const linhas: [string, string][] = [
    ['⏳ Tempo jogado', formatarTempo(e.tempoJogadoS)],
    ['🕐 Duração desta run', formatarTempo((Date.now() - e.inicioRun) / 1000)],
    ['🗼 Maior andar (todas as runs)', fmt(e.andarMaxHistorico)],
    ['🗼 Maior andar (esta run)', fmt(estado.andarMax)],
    ['⚔️ Monstros derrotados', fmt(e.monstrosDerrotados)],
    ['👑 Chefes derrotados', fmt(e.chefesDerrotados)],
    ['⏱️ Chefes que escaparam', fmt(e.chefesFalhados)],
    ['👆 Toques', fmt(e.toques)],
    ['🪙 Ouro ganho (total)', fmt(e.ouroTotal)],
    ['🪙 Ouro ganho (esta run)', fmt(e.ouroNaRun)],
    ['📈 Níveis de heróis comprados', fmt(e.niveisComprados)],
    ['⛺ Construções compradas', fmt(construcoes)],
    ['🎒 Itens obtidos', fmt(e.itensObtidos)],
    ['🌟 Lendários obtidos', fmt(e.lendariosObtidos)],
    ['💠 Melhorias feitas', fmt(e.melhoriasFeitas)],
    ['📜 Missões concluídas', fmt(e.missoesConcluidas)],
    ['🌀 Prestígios', fmt(e.prestigios)],
    ['🌀 Ecos ganhos (total)', fmt(e.ecosTotais)],
    ['🏆 Conquistas', fmt(estado.conquistas.length)],
  ];
  return (
    <div className="tabela-stats">
      {linhas.map(([rotulo, valor]) => (
        <div key={rotulo} className="linha-entre linha-stat">
          <span>{rotulo}</span>
          <strong>{valor}</strong>
        </div>
      ))}
    </div>
  );
}
