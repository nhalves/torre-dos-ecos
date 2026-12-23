import { arte } from '../arte';
import { BotaoCompra } from '../components/BotaoCompra';
import { SeletorCompra } from '../components/SeletorCompra';
import { useFormato } from '../components/useFormato';
import { proximoMarco } from '../game/acampamento';
import { MARCOS_HEROI } from '../game/config';
import { HEROIS } from '../game/data/herois';
import { calcularDPS, danoHeroi, multDanoGlobal, ofertaHeroi } from '../game/herois';
import { useJogo } from '../store/jogo';

export function TelaHerois() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const modo = useJogo((s) => s.modoCompra);
  const comprar = useJogo((s) => s.comprarHeroi);
  const mult = multDanoGlobal(estado);
  const proximoRecruta = HEROIS.find((h) => estado.herois[h.id].nivel === 0);

  return (
    <section className="tela">
      <div className="linha-entre">
        <h2 className="titulo-tela">Heróis</h2>
        <span className="nome">Dano/s {fmt(calcularDPS(estado))}</span>
      </div>
      <SeletorCompra />
      {HEROIS.map((h) => {
        const nivel = estado.herois[h.id].nivel;
        if (nivel === 0 && h.id !== proximoRecruta?.id) return null;
        const o = ofertaHeroi(estado, h.id, modo);
        const marco = proximoMarco(nivel, MARCOS_HEROI);
        return (
          <div key={h.id} className={`cartao heroi ${nivel === 0 ? 'nao-recrutado' : ''}`}>
            <div className="linha">
              <img className={`rosto ${nivel === 0 ? 'apagado' : ''}`} src={arte(`rosto-${h.id}`)} alt="" />
              <div className="cresce">
                <div className="linha-entre">
                  <span className="nome">
                    {h.nome}, {h.titulo}
                  </span>
                  {nivel > 0 && <span className="contador">Nv {nivel}</span>}
                </div>
                <div className="texto-2">
                  {nivel > 0 ? `Dano ${fmt(danoHeroi(estado, h.id) * mult)}/s` : `Dano base ${fmt(h.danoBase)}`} · {h.funcao}
                </div>
                {h.passiva !== '—' && <div className="passiva">{h.passiva}</div>}
                {nivel > 0 && marco !== null && (
                  <>
                    <div className="texto-2">Dano ×2 no nível {marco}</div>
                    <div className="barra-mini">
                      <div style={{ width: `${(nivel / marco) * 100}%` }} />
                    </div>
                  </>
                )}
              </div>
            </div>
            <BotaoCompra
              classe="botao-largo botao-heroi"
              rotulo={nivel === 0 ? 'Recrutar' : `Subir +${o.quantidade} nível${o.quantidade > 1 ? 'is' : ''}`}
              custo={o.custo}
              habilitado={o.podeComprar}
              aoComprar={() => comprar(h.id)}
            />
          </div>
        );
      })}
      {proximoRecruta && HEROIS.filter((h) => estado.herois[h.id].nivel === 0).length > 1 && (
        <p className="vazio">Mais heróis aguardam no alto da torre…</p>
      )}
    </section>
  );
}
