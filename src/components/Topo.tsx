import { ouroPorSegundoTotal } from '../game/sugestao';
import { useEstado, useJogo } from '../store/jogo';
import { useAfazeres } from '../screens/mais/Agora';
import { BotaoAjuda } from './Dicas';
import { Icone } from './Icone';
import { useFormato } from './useFormato';

/** `sobreposto`: fica por cima do cenário da luta, sem faixa de fundo. */
export function Topo({ sobreposto }: { sobreposto: boolean }) {
  const fmt = useFormato();
  const ouro = useEstado((s) => s.ouro);
  const ecos = useEstado((s) => s.ecos);
  const ouroPorSegundo = useEstado(ouroPorSegundoTotal);
  const esperando = useAfazeres().filter((a) => a.conta).length;
  const resta = useEstado((s) => (s.tentativa ? Math.ceil(s.tentativa.resta) : null));
  const velocidade = useJogo((s) => s.velocidade);
  const novidades = useJogo((s) => s.novidadesDiario);
  const abrirPainel = useJogo((s) => s.abrirPainel);
  return (
    <header className={`topo ${sobreposto ? 'sobreposto' : ''}`}>
      <div className="topo-item" id="contador-ouro" data-dica="Seu ouro e quanto entra por segundo, somando os monstros e a Fogueira da Vila">
        <Icone nome="ouro" tam={26} classe="ouro" />
        <div>
          <div className="topo-valor">{fmt(ouro)}</div>
          <div className="topo-rotulo">{resta === null ? `+${fmt(ouroPorSegundo)}/s` : 'Ouro'}</div>
        </div>
      </div>
      {resta === null ? (
        <div className="topo-item" data-dica="Ecos: você ganha ao tocar o Sino e gasta na aba Sino. Cada um já ganho deixa o grupo 5% mais forte, para sempre">
          <Icone nome="eco" tam={26} classe="eco" />
          <div>
            <div className="topo-valor">{fmt(ecos)}</div>
            <div className="topo-rotulo">{ecos === 1 ? 'Eco' : 'Ecos'}</div>
          </div>
        </div>
      ) : (
        <div className={`topo-item topo-relogio ${resta <= 30 ? 'acabando' : ''}`} role="timer">
          <Icone nome="relogio" tam={26} classe="eco" />
          <div>
            <div className="topo-valor">
              {Math.floor(resta / 60)}:{String(resta % 60).padStart(2, '0')}
            </div>
            <div className="topo-rotulo">Torre da semana</div>
          </div>
        </div>
      )}
      <div className="topo-botoes">
        <BotaoAjuda />
        {velocidade !== 1 && <span className="selo-velocidade">×{velocidade}</span>}
        {resta === null && <button data-dica="Diário: o que espera por você, missões, memórias e conquistas" aria-label={esperando > 0 ? `Diário: ${esperando} ${esperando === 1 ? 'coisa espera' : 'coisas esperam'} por você` : novidades ? 'Diário: há novidades' : 'Diário: missões e conquistas'} onClick={() => abrirPainel('diario')}>
          <Icone nome="pergaminho" tam={25} />
          {esperando > 0 ? <span className="topo-numero">{esperando}</span> : novidades && <span className="bolinha" />}
        </button>}
        <button data-dica="Som, idioma, cópia do progresso e outras opções" aria-label="Configurações" onClick={() => abrirPainel('configuracoes')}>
          <Icone nome="engrenagem" tam={25} />
        </button>
      </div>
    </header>
  );
}
