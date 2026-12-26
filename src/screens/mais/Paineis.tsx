import { Painel } from '../../components/Painel';
import { useJogo, type PainelAberto } from '../../store/jogo';
import { Camaras, EntradaCamaras } from '../Camaras';
import { Bancada } from '../Bancada';
import { Mercador } from '../Mercador';
import { Desafios } from '../Desafios';
import { Encruzilhadas, EntradaEncruzilhadas } from '../Encruzilhadas';
import { Estrada } from '../Estrada';
import { Fundicao } from '../Fundicao';
import { Pauta, RodapePauta } from '../Pauta';
import { Praca, RodapePraca } from '../Praca';
import { Refroes } from '../Refroes';
import { Toadas } from '../Toadas';
import { Reliquias } from '../Reliquias';
import { Expedicoes } from './Expedicoes';
import { Mapa, Viagem } from './Mapa';
import { PainelConfiguracoes } from './PainelConfiguracoes';
import { PainelDev } from './PainelDev';
import { PainelDiario } from './PainelDiario';

const TITULOS: Record<Exclude<PainelAberto, 'metal' | 'reliquias' | 'estrada'>, string> = { praca: 'Praça', bancada: 'Bancada', camaras: 'Câmaras de equipamento', mercador: 'Mercadora', desafios: 'Desafios da praça', refroes: 'Refrões', toadas: 'Toadas', encruzilhadas: 'Encruzilhadas', expedicoes: 'Expedições', diario: 'Diário', mapa: 'A torre', pauta: 'Sua música', configuracoes: 'Configurações', dev: 'Painel dev' };

/** Painéis que abrem de qualquer tela. */
export function Paineis() {
  const painel = useJogo((s) => s.painel);
  const fechar = useJogo((s) => s.fecharPainel);
  const naSemana = useJogo((s) => s.abaPraca === 'semana');
  if (!painel) return null;
  if (painel === 'metal') return <Fundicao aoFechar={fechar} />;
  if (painel === 'estrada') return <Estrada aoFechar={fechar} />;
  if (painel === 'reliquias') return <Reliquias aoFechar={fechar} />;
  return (
    <Painel key={painel} titulo={TITULOS[painel]} aoFechar={fechar} classe={`painel-${painel}`} rodape={painel === 'mapa' ? (
        <div className="rodape-mapa">
          <EntradaEncruzilhadas />
          <EntradaCamaras />
          <Viagem aoViajar={fechar} />
        </div>
      ) : painel === 'praca' && naSemana ? <RodapePraca /> : painel === 'pauta' ? <RodapePauta /> : undefined}>
      {painel === 'camaras' && <Camaras />}
      {painel === 'mercador' && <Mercador />}
      {painel === 'bancada' && <Bancada />}
      {painel === 'desafios' && <Desafios />}
      {painel === 'refroes' && <Refroes />}
      {painel === 'toadas' && <Toadas />}
      {painel === 'encruzilhadas' && <Encruzilhadas />}
      {painel === 'pauta' && <Pauta />}
      {painel === 'praca' && <Praca />}
      {painel === 'expedicoes' && <Expedicoes />}
      {painel === 'diario' && <PainelDiario />}
      {painel === 'mapa' && <Mapa aoViajar={fechar} />}
      {painel === 'configuracoes' && <PainelConfiguracoes />}
      {painel === 'dev' && <PainelDev />}
    </Painel>
  );
}
