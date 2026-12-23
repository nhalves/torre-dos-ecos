import { Icone } from '../components/Icone';
import { BotaoCompra } from '../components/BotaoCompra';
import { SeletorCompra } from '../components/SeletorCompra';
import { useFormato } from '../components/useFormato';
import { calcularOuroPorSegundo, construcaoRevelada, ofertaConstrucao, producaoBase, proximoMarco } from '../game/acampamento';
import { MARCOS_CONSTRUCAO } from '../game/config';
import { CONSTRUCOES } from '../game/data/construcoes';
import { multOuroGlobal } from '../game/multiplicadores';
import { useJogo } from '../store/jogo';

export function TelaAcampamento() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const modo = useJogo((s) => s.modoCompra);
  const comprar = useJogo((s) => s.comprarConstrucao);
  const mult = multOuroGlobal(estado);
  let escondidaMostrada = false;

  return (
    <section className="tela">
      <div className="linha-entre">
        <h2 className="titulo-tela">Acampamento</h2>
        <span className="ouro nome">+{fmt(calcularOuroPorSegundo(estado))}/s</span>
      </div>
      <SeletorCompra />
      {CONSTRUCOES.map((c) => {
        const qtd = estado.construcoes[c.id];
        if (!construcaoRevelada(estado, c.id)) {
          if (escondidaMostrada) return null;
          escondidaMostrada = true;
          return (
            <div key={c.id} className="cartao linha escondida">
              <Icone nome="interroga" tam={30} classe="icone-grande" />
              <div className="cresce">
                <div className="nome">???</div>
                <div className="texto-2">Junte mais ouro para descobrir.</div>
              </div>
            </div>
          );
        }
        const o = ofertaConstrucao(estado, c.id, modo);
        const prod = producaoBase(c.id, qtd) * mult;
        const marco = proximoMarco(qtd, MARCOS_CONSTRUCAO);
        return (
          <div key={c.id} className="cartao linha">
            <Icone nome={c.icone} tam={30} classe="icone-grande" />
            <div className="cresce">
              <div className="linha-entre">
                <span className="nome">{c.nome}</span>
                <span className="contador">×{qtd}</span>
              </div>
              <div className="texto-2">
                {qtd > 0 ? `${fmt(prod)}/s` : `${fmt(c.ouroBase * mult)}/s cada`}
                {marco !== null && ` · ×2 em ${marco}`}
              </div>
              {marco !== null && (
                <div className="barra-mini">
                  <div style={{ width: `${(qtd / marco) * 100}%` }} />
                </div>
              )}
            </div>
            <BotaoCompra rotulo={`+${o.quantidade}`} custo={o.custo} habilitado={o.podeComprar} aoComprar={() => comprar(c.id)} />
          </div>
        );
      })}
    </section>
  );
}
