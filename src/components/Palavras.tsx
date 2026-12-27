import { recordeDe } from '../game/agora';
import { palavrasConhecidas } from '../game/data/palavras';
import { useEstado } from '../store/jogo';
import { Dobra } from './Dobra';
import { Icone } from './Icone';

/** O que cada palavra quer dizer, só das que a pessoa já encontrou. */
export function Palavras() {
  const recorde = useEstado(recordeDe);
  return (
    <Dobra icone="livro" titulo="Palavras da torre">
      <ul className="palavras">
        {palavrasConhecidas(recorde).map((p) => (
          <li key={p.nome}>
            <Icone nome={p.icone} tam={24} classe="eco" />
            <span>
              <strong>{p.nome}</strong>
              <span className="texto-2">{p.texto}</span>
            </span>
          </li>
        ))}
      </ul>
    </Dobra>
  );
}
