import { useFormato } from '../../components/useFormato';
import { calcularOuroPorSegundo } from '../../game/acampamento';
import { devAndar, devBronze, devChaves, devEcos, devFinal, devFragmentos, devItem, devMercador, devOuro, devPromocoes, devReliquias } from '../../game/dev';
import { calcularDPS } from '../../game/herois';
import { hpInimigo } from '../../game/monstros';
import { useJogo } from '../../store/jogo';

export function PainelDev() {
  const fmt = useFormato();
  const estado = useJogo((s) => s.estado);
  const aplicar = useJogo((s) => s.devAplicar);
  const velocidade = useJogo((s) => s.velocidade);
  const setVelocidade = useJogo((s) => s.setVelocidade);
  const voltar = useJogo((s) => s.voltarDeAusencia);
  const fechar = useJogo((s) => s.fecharPainel);

  return (
    <>
      <p className="texto-2">Ferramentas para testar e balancear. Use com moderação: elas mexem no seu save de verdade.</p>
      <div className="cartao texto-2">
        Dano/s {fmt(calcularDPS(estado))} · Ouro/s {fmt(calcularOuroPorSegundo(estado))} · HP do andar {fmt(hpInimigo(estado.andarAtual))}
      </div>

      <h3 className="subtitulo">Velocidade do tempo</h3>
      <div className="seletor">
        {[1, 10, 100].map((v) => (
          <button key={v} className={velocidade === v ? 'ativo' : ''} onClick={() => setVelocidade(v)}>
            ×{v}
          </button>
        ))}
      </div>

      <h3 className="subtitulo">Recursos</h3>
      <div className="grade-dev">
        <button className="botao botao-sec" onClick={() => aplicar((e) => devOuro(e, 10, 1_000))}>
          Ouro ×10
        </button>
        <button className="botao botao-sec" onClick={() => aplicar((e) => devOuro(e, 1, 1e6))}>
          +1M
        </button>
        <button className="botao botao-sec" onClick={() => aplicar((e) => devEcos(e, 10))}>
          +10 Ecos
        </button>
        <button className="botao botao-sec" onClick={() => aplicar((e) => devFragmentos(e, 500))}>
          +500 fragm.
        </button>
        <button className="botao botao-sec" onClick={() => aplicar((e) => devMercador(e, Math.random))}>
          Chamar mercadora
        </button>
        <button className="botao botao-sec" onClick={() => aplicar((e) => devChaves(e, 5))}>
          +5 chaves
        </button>
        <button className="botao botao-sec" onClick={() => aplicar(devPromocoes)}>
          Liberar promoções
        </button>
        <button className="botao botao-sec" onClick={() => aplicar(devFinal)}>
          Liberar fundição
        </button>
        <button className="botao botao-sec" onClick={() => aplicar(devReliquias)}>
          Todas as relíquias
        </button>
        <button className="botao botao-sec" onClick={() => aplicar((e) => devBronze(e, 5))}>
          +5 Bronze
        </button>
      </div>

      <h3 className="subtitulo">Andar</h3>
      <div className="grade-dev">
        <button className="botao botao-sec" onClick={() => aplicar((e) => devAndar(e, -1))}>
          −1 andar
        </button>
        <button className="botao botao-sec" onClick={() => aplicar((e) => devAndar(e, 1))}>
          +1 andar
        </button>
        <button className="botao botao-sec" onClick={() => aplicar((e) => devAndar(e, 10))}>
          +10 andares
        </button>
        <button className="botao botao-sec" onClick={() => aplicar((e) => devAndar(e, 30 - e.andarAtual))}>
          Ir ao andar 30
        </button>
      </div>

      <h3 className="subtitulo">Itens</h3>
      <div className="grade-dev">
        <button className="botao botao-sec" onClick={() => aplicar((e) => devItem(e, Math.random))}>
          Item de chefe
        </button>
        <button className="botao botao-sec" onClick={() => aplicar((e) => devItem(e, Math.random, 'lendario'))}>
          Item Lendário
        </button>
      </div>

      <h3 className="subtitulo">Offline</h3>
      <div className="grade-dev">
        <button
          className="botao botao-sec"
          onClick={() => {
            fechar();
            voltar(3600);
          }}
        >
          Simular 1 h fora
        </button>
        <button
          className="botao botao-sec"
          onClick={() => {
            fechar();
            voltar(10 * 3600);
          }}
        >
          Simular 10 h fora
        </button>
      </div>
    </>
  );
}
