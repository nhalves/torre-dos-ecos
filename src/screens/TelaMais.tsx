import { Icone } from '../components/Icone';
import type { NomeIcone } from '../game/data/icones';
import { Painel } from '../components/Painel';
import { prestigioLiberado } from '../game/prestigio';
import { useJogo, type PainelMais } from '../store/jogo';
import { PainelConfiguracoes, SecaoInstalar } from './mais/PainelConfiguracoes';
import { jaInstalado, PODE_VIRAR_APP } from '../pwa';
import { PainelConquistas } from './mais/PainelConquistas';
import { PainelDev } from './mais/PainelDev';
import { PainelEstatisticas } from './mais/PainelEstatisticas';
import { PainelMissoes } from './mais/PainelMissoes';
import { PainelPrestigio } from './mais/PainelPrestigio';

interface Entrada {
  id: PainelMais;
  icone: NomeIcone;
  titulo: string;
  descricao: string;
}

const TITULOS: Record<PainelMais, string> = {
  prestigio: 'Tocar o Sino',
  missoes: 'Missões',
  conquistas: 'Conquistas',
  estatisticas: 'Estatísticas',
  configuracoes: 'Configurações',
  dev: 'Painel dev',
};

export function TelaMais() {
  const estado = useJogo((s) => s.estado);
  const painel = useJogo((s) => s.painel);
  const abrir = useJogo((s) => s.abrirPainel);
  const fechar = useJogo((s) => s.fecharPainel);
  const liberado = prestigioLiberado(estado);

  const entradas: Entrada[] = [
    {
      id: 'prestigio',
      icone: 'sino',
      titulo: 'Tocar o Sino (prestígio)',
      descricao: liberado ? 'Disponível! Recomece mais forte.' : `Libera no andar 30 (máx. atual: ${estado.andarMax})`,
    },
    { id: 'missoes', icone: 'pergaminho', titulo: 'Missões', descricao: 'Metas com recompensas' },
    { id: 'conquistas', icone: 'trofeu', titulo: 'Conquistas', descricao: `${estado.conquistas.length} desbloqueadas · +1% de dano cada` },
    { id: 'estatisticas', icone: 'grafico', titulo: 'Estatísticas', descricao: 'Seus números na torre' },
    { id: 'configuracoes', icone: 'engrenagem', titulo: 'Configurações', descricao: 'Som, efeitos, save e mais' },
  ];

  return (
    <section className="tela">
      <h2 className="titulo-tela">Mais</h2>
      {entradas.map((e) => (
        <button key={e.id} className={`cartao linha entrada-menu ${e.id === 'prestigio' && liberado ? 'destaque' : ''}`} onClick={() => abrir(e.id)}>
          <Icone nome={e.icone} tam={30} classe="icone-grande" />
          <span className="cresce">
            <span className="nome">{e.titulo}</span>
            <br />
            <span className="texto-2">{e.descricao}</span>
          </span>
          <Icone nome="direita" />
        </button>
      ))}
      {PODE_VIRAR_APP && !jaInstalado() && (
        <div className="cartao">
          <div className="texto-2" style={{ marginBottom: 8 }}>
            Instale para abrir em tela cheia, direto da tela inicial, mesmo sem internet.
          </div>
          <SecaoInstalar />
        </div>
      )}
      {painel && (
        <Painel key={painel} titulo={TITULOS[painel]} aoFechar={fechar}>
          {painel === 'prestigio' && <PainelPrestigio />}
          {painel === 'missoes' && <PainelMissoes />}
          {painel === 'conquistas' && <PainelConquistas />}
          {painel === 'estatisticas' && <PainelEstatisticas />}
          {painel === 'configuracoes' && <PainelConfiguracoes />}
          {painel === 'dev' && <PainelDev />}
        </Painel>
      )}
    </section>
  );
}
