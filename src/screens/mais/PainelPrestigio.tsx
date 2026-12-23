import { Icone } from '../../components/Icone';
import { useState } from 'react';
import { useFormato } from '../../components/useFormato';
import { ANDAR_PRESTIGIO } from '../../game/config';
import { NOS_ECO } from '../../game/data/arvore';
import { formatarPercentual } from '../../game/format';
import {
  andarInicialRun,
  bonusEcosNaoGastos,
  custoNo,
  ecosAoPrestigiar,
  noNoMaximo,
  ouroInicialRun,
  podeComprarNo,
  prestigioLiberado,
  proximoAndarComMaisEcos,
} from '../../game/prestigio';
import { useJogo } from '../../store/jogo';

export function PainelPrestigio() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const prestigiar = useJogo((s) => s.prestigiar);
  const comprarNo = useJogo((s) => s.comprarNo);
  const [confirmando, setConfirmando] = useState(false);
  const liberado = prestigioLiberado(estado);
  const ganho = ecosAoPrestigiar(estado);

  const aoPrestigiar = () => {
    if (estado.configuracoes.confirmarPrestigio && !confirmando) {
      setConfirmando(true);
      return;
    }
    prestigiar();
  };

  return (
    <>
      <div className="cartao centro">
        <div className="eco grande-numero"><Icone nome="eco" tam={28} /> {fmt(estado.ecos)} Ecos</div>
        <div className="texto-2">Cada Eco não gasto dá +5% de dano e de ouro: agora +{formatarPercentual(bonusEcosNaoGastos(estado))}</div>
      </div>

      <div className="cartao">
        {liberado ? (
          <>
            <div className="nome">
              Tocar agora: +{fmt(ganho)} Eco{ganho === 1 ? '' : 's'}
            </div>
            <div className="texto-2">
              Andar máximo desta subida: {estado.andarMax}. Chegue ao andar {proximoAndarComMaisEcos(estado)} para ganhar mais.
            </div>
          </>
        ) : (
          <>
            <div className="nome">Ainda não disponível</div>
            <div className="texto-2">
              Alcance o andar {ANDAR_PRESTIGIO} (máximo atual: {estado.andarMax}).
            </div>
            <div className="barra-mini">
              <div style={{ width: `${Math.min(100, (estado.andarMax / ANDAR_PRESTIGIO) * 100)}%` }} />
            </div>
          </>
        )}
        <div className="duas-colunas">
          <div>
            <div className="negativo nome">Reseta</div>
            <div className="texto-2">Ouro, andar, níveis dos heróis (volta só a Bruna no nível 1) e acampamento</div>
          </div>
          <div>
            <div className="positivo nome">Fica</div>
            <div className="texto-2">Ecos, árvore, equipamentos, fragmentos, conquistas, missões e estatísticas</div>
          </div>
        </div>
        <div className="texto-2">
          A próxima subida começa no andar {andarInicialRun(estado)} com <Icone nome="ouro" tam={15} /> {fmt(ouroInicialRun(estado))}.
        </div>
        <button className={`botao botao-largo ${confirmando ? 'botao-perigo' : ''}`} disabled={!liberado} onClick={aoPrestigiar}>
          {confirmando ? `Confirmar: tocar e ganhar ${fmt(ganho)} Ecos` : 'Tocar o Sino'}
        </button>
        {confirmando && (
          <button className="botao botao-sec botao-largo" onClick={() => setConfirmando(false)}>
            Cancelar
          </button>
        )}
      </div>

      <h3 className="subtitulo">Árvore de Ecos</h3>
      <p className="texto-2">Gastar Ecos dá bônus permanentes, mas o Eco gasto deixa de dar os +5%.</p>
      {NOS_ECO.map((n) => {
        const nivel = estado.arvoreEcos[n.id];
        const max = noNoMaximo(estado, n.id);
        return (
          <div key={n.id} className="cartao linha">
            <Icone nome={n.icone} tam={30} classe="icone-grande" />
            <div className="cresce">
              <div className="linha-entre">
                <span className="nome">{n.nome}</span>
                <span className="contador">
                  Nv {nivel}
                  {n.max !== null && `/${n.max}`}
                </span>
              </div>
              <div className="texto-2">{n.descricao}</div>
            </div>
            <button className="botao botao-compra" disabled={!podeComprarNo(estado, n.id)} onClick={() => comprarNo(n.id)}>
              {max ? (
                'Máximo'
              ) : (
                <>
                  <span>Comprar</span>
                  <span className="preco"><Icone nome="eco" tam={16} /> {fmt(custoNo(nivel))}</span>
                </>
              )}
            </button>
          </div>
        );
      })}
    </>
  );
}
