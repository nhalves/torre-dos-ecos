import { Icone } from '../components/Icone';
import { DEIXA_S, NIVEL_HABILIDADE } from '../game/config';
import { HABILIDADES } from '../game/data/habilidades';
import { HEROI_POR_ID, IDS_HEROIS } from '../game/data/herois';
import { marcaAtual } from '../game/camaras';
import { deixaPara } from '../game/duetos';
import { lutando } from '../game/herois';
import { descricaoDaHabilidade, habilidadeAprendida, podeUsarHabilidade, recargaDaHabilidade, semHabilidades } from '../game/habilidades';
import { pedeSilencio } from '../game/regras';
import type { GameState, HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';
import { TECLAS_HABILIDADE } from '../useAtalhos';

function emUso(s: GameState, id: HeroiId): boolean {
  const c = s.combate;
  return (id === 'bruna' && c.rufar > 0) || (id === 'ravi' && c.certeira > 0) || (id === 'lucia' && c.estilhaco > 0) || (id === 'kira' && c.dedoLeve > 0);
}

/** Um botão por herói que está na luta: em fila, cada um em cima do retrato dele, ou em duas colunas dentro da cena. */
export function Habilidades({ colunas = false }: { colunas?: boolean }) {
  const estado = useJogo((s) => s.estado);
  const usar = useJogo((s) => s.usarHabilidade);
  const chamado = estado.combate.teatro.heroi;
  const calados = semHabilidades(estado);
  const urgente = (estado.combate.aviso > 0 && !pedeSilencio(estado)) || (marcaAtual(estado.camaras.luta) === 'golpe' && !estado.camaras.luta!.guarda && !estado.camaras.luta!.respondida);
  const botao = (id: HeroiId) => {
    if (!lutando(estado, id)) return colunas ? null : <span key={id} />;
    const def = HABILIDADES[id];
    const sabe = habilidadeAprendida(estado, id);
    const falta = estado.recargas[id];
    const pronta = podeUsarHabilidade(estado, id);
    // entre um monstro e outro ela segue acesa: apagar por meio segundo parece defeito
    const acesa = pronta || (sabe && falta <= 0 && !def.soChefe && estado.combate.espera > 0);
    const par = pronta ? deixaPara(estado, id) : null;
    const deixa = par?.resta ?? 0;
    const situacao = par ? `pronta para ${par.dueto ? `completar ${par.dueto.nome}` : `improvisar com ${HEROI_POR_ID[par.de].nome}`}` : !sabe ? `aprende no nível ${NIVEL_HABILIDADE}` : falta > 0 ? `volta em ${Math.ceil(falta)} segundos`  : def.soChefe && !pronta ? 'só contra chefes' : 'pronta';
    return (
      <button
        key={id}
        className={`habilidade h-${id} ${acesa ? 'pronta' : ''} ${pronta && urgente ? 'urgente' : ''} ${emUso(estado, id) ? 'em-uso' : ''} ${sabe ? '' : 'nao-sabe'} ${deixa > 0 ? 'com-deixa' : ''} ${chamado === id ? 'chamada' : ''} ${chamado !== '' && chamado !== id ? 'de-fora' : ''}`}
        aria-label={`${def.nome}, de ${HEROI_POR_ID[id].nome}: ${descricaoDaHabilidade(estado, id)}. ${situacao}`}
        aria-disabled={!pronta}
        data-dica={`${def.nome}: ${descricaoDaHabilidade(estado, id)}`}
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
  if (calados || !IDS_HEROIS.some((id) => lutando(estado, id))) return null;
  if (!colunas) return <div className="habilidades-faixa">{IDS_HEROIS.map(botao)}</div>;
  return (
    <>
      <div className="habilidades esq">{IDS_HEROIS.slice(0, 3).map(botao)}</div>
      <div className="habilidades dir">{IDS_HEROIS.slice(3).map(botao)}</div>
    </>
  );
}
