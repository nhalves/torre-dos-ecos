import { Icone } from '../components/Icone';
import { DEIXA_S, NIVEL_HABILIDADE } from '../game/config';
import { HABILIDADES } from '../game/data/habilidades';
import { HEROI_POR_ID, IDS_HEROIS } from '../game/data/herois';
import { marcaAtual } from '../game/camaras';
import { duetoDoHeroi } from '../game/duetos';
import { lutando } from '../game/herois';
import { descricaoDaHabilidade, habilidadeAprendida, podeUsarHabilidade, recargaDaHabilidade } from '../game/habilidades';
import type { GameState, HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';
import { TECLAS_HABILIDADE } from '../useAtalhos';

function emUso(s: GameState, id: HeroiId): boolean {
  const c = s.combate;
  return (id === 'bruna' && c.rufar > 0) || (id === 'ravi' && c.certeira > 0) || (id === 'lucia' && c.estilhaco > 0) || (id === 'kira' && c.dedoLeve > 0);
}

/** Um botão por herói recrutado, três de cada lado do monstro. */
export function Habilidades() {
  const estado = useJogo((s) => s.estado);
  const usar = useJogo((s) => s.usarHabilidade);
  const calados = estado.desafio === 'silencio';
  const urgente = estado.combate.aviso > 0 || (marcaAtual(estado.camaras.luta) === 'golpe' && !estado.camaras.luta!.guarda && !estado.camaras.luta!.respondida);
  const botao = (id: HeroiId) => {
    if (!lutando(estado, id)) return null;
    const def = HABILIDADES[id];
    const sabe = habilidadeAprendida(estado, id);
    const falta = estado.recargas[id];
    const pronta = podeUsarHabilidade(estado, id);
    const dueto = duetoDoHeroi(estado, id);
    const deixa = dueto && pronta ? estado.combate.deixas[dueto.parceiro] : 0;
    const situacao = deixa > 0 ? `pronta para completar ${dueto!.dueto.nome}` : !sabe ? `aprende no nível ${NIVEL_HABILIDADE}` : falta > 0 ? `volta em ${Math.ceil(falta)} segundos` : def.soChefe ? 'só contra chefes' : 'pronta';
    return (
      <button
        key={id}
        className={`habilidade h-${id} ${pronta ? 'pronta' : ''} ${pronta && urgente ? 'urgente' : ''} ${emUso(estado, id) ? 'em-uso' : ''} ${sabe ? '' : 'nao-sabe'} ${deixa > 0 ? 'com-deixa' : ''}`}
        aria-label={`${def.nome}, de ${HEROI_POR_ID[id].nome}: ${descricaoDaHabilidade(estado, id)}. ${situacao}`}
        aria-disabled={!pronta}
        onPointerDown={(e) => {
          if (e.button === 0) usar(id);
        }}
        onClick={(e) => {
          if (e.detail === 0) usar(id);
        }}
      >
        {deixa > 0 && <span className="deixa" style={{ '--resta': `${(deixa / DEIXA_S) * 360}deg` } as React.CSSProperties} />}
        <Icone nome={def.icone} tam={26} />
        {sabe && falta > 0 && (
          <span className="habilidade-recarga" style={{ '--falta': `${Math.min(1, falta / recargaDaHabilidade(estado, id)) * 360}deg` } as React.CSSProperties}>
            {Math.ceil(falta)}
          </span>
        )}
        {!sabe && <span className="habilidade-nivel">nv {NIVEL_HABILIDADE}</span>}
        <kbd>{TECLAS_HABILIDADE[id]}</kbd>
      </button>
    );
  };
  if (calados) return null;
  return (
    <>
      <div className="habilidades esq">{IDS_HEROIS.slice(0, 3).map(botao)}</div>
      <div className="habilidades dir">{IDS_HEROIS.slice(3).map(botao)}</div>
    </>
  );
}
