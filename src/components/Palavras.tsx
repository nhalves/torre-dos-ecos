import { recordeDe } from '../game/agora';
import { palavrasConhecidas } from '../game/data/palavras';
import { useEstado } from '../store/jogo';
import { Icone } from './Icone';

/** O que cada palavra quer dizer, só das que a pessoa já encontrou. */
export function Palavras() {
  const recorde = useEstado(recordeDe);
  return (
    <details className="cartao licoes-rever grupo-config">
      <summary>Palavras da torre</summary>
      <ul className="palavras">
        {palavrasConhecidas(recorde).map((p) => (
          <li key={p.nome}>
            <Icone nome={p.icone} tam={24} classe="ouro" />
            <span>
              <strong>{p.nome}</strong>
              <span className="texto-2">{p.texto}</span>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
