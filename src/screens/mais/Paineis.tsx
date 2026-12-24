import { Painel } from '../../components/Painel';
import { useJogo, type PainelAberto } from '../../store/jogo';
import { Desafios } from '../Desafios';
import { Expedicoes } from './Expedicoes';
import { Mapa, Viagem } from './Mapa';
import { PainelConfiguracoes } from './PainelConfiguracoes';
import { PainelDev } from './PainelDev';
import { PainelDiario } from './PainelDiario';

const TITULOS: Record<PainelAberto, string> = { desafios: 'Desafios da praça', expedicoes: 'Expedições', diario: 'Diário', mapa: 'A torre', configuracoes: 'Configurações', dev: 'Painel dev' };

/** Painéis que abrem de qualquer tela. */
export function Paineis() {
  const painel = useJogo((s) => s.painel);
  const fechar = useJogo((s) => s.fecharPainel);
  if (!painel) return null;
  return (
    <Painel key={painel} titulo={TITULOS[painel]} aoFechar={fechar} classe={`painel-${painel}`} rodape={painel === 'mapa' ? <Viagem aoViajar={fechar} /> : undefined}>
      {painel === 'desafios' && <Desafios />}
      {painel === 'expedicoes' && <Expedicoes />}
      {painel === 'diario' && <PainelDiario />}
      {painel === 'mapa' && <Mapa aoViajar={fechar} />}
      {painel === 'configuracoes' && <PainelConfiguracoes />}
      {painel === 'dev' && <PainelDev />}
    </Painel>
  );
}
