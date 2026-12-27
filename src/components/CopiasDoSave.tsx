import { useState } from 'react';
import { localDoIdioma } from '../idioma';
import { useJogo } from '../store/jogo';
import { lerCopias, type Copia } from '../store/persistencia';
import { useFormato } from './useFormato';

function quando(dia: Date | null): string {
  if (!dia) return 'Antes da última troca';
  const hoje = new Date();
  const dias = Math.round((new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime() - dia.getTime()) / 86_400_000);
  if (dias === 0) return 'Começo de hoje';
  if (dias === 1) return 'Começo de ontem';
  return dia.toLocaleDateString(localDoIdioma(), { day: 'numeric', month: 'long' });
}

/** As cópias que o jogo guarda sozinho, para voltar depois de um engano. O progresso de agora toma o lugar de "antes da última troca". */
export function CopiasDoSave() {
  const [copias] = useState(lerCopias);
  const [escolhida, setEscolhida] = useState<Copia | null>(null);
  const voltar = useJogo((s) => s.voltarACopia);
  const avisar = useJogo((s) => s.avisar);
  const fmt = useFormato();
  if (copias.length === 0) return null;
  return (
    <details className="cartao licoes-rever grupo-config">
      <summary>Cópias neste aparelho</summary>
      <p className="texto-2">O jogo guarda sozinho como você estava no começo dos últimos dias.</p>
      {copias.map((c) => (
        <div key={c.chave} style={{ marginTop: 8 }}>
          <div className="linha-entre">
            <div>
              <div className="nome">{quando(c.dia)}</div>
              <div className="texto-2">Recorde {c.estado.estatisticas.andarMaxHistorico}, {fmt(c.estado.ecos)} Ecos</div>
            </div>
            {escolhida !== c && (
              <button className="botao botao-sec" aria-label={`Voltar para: ${quando(c.dia)}`} onClick={() => setEscolhida(c)}>
                Voltar
              </button>
            )}
          </div>
          {escolhida === c && (
            <div className="linha" style={{ marginTop: 8 }}>
              <button className="botao botao-sec cresce" onClick={() => setEscolhida(null)}>
                Cancelar
              </button>
              <button
                className="botao botao-ouro cresce"
                onClick={() => {
                  voltar(c.estado);
                  avisar('Cópia de volta. O progresso de antes também ficou guardado.', 'bom');
                }}
              >
                Usar esta cópia
              </button>
            </div>
          )}
        </div>
      ))}
    </details>
  );
}
