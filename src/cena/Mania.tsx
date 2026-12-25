import { MANIA_POR_ID } from '../game/data/manias';
import { maniaViva } from '../game/manias';
import { useJogo } from '../store/jogo';
import './mania.css';

/** O que se vê no monstro enquanto a mania dele vale: a casca, o saco de ouro, as ondas do ouvido ou o sininho. */
export function Mania() {
  const id = useJogo((s) => maniaViva(s.estado.combate));
  if (id === '') return null;
  return (
    <svg className={`mania m-${id}`} viewBox="0 0 200 200" aria-hidden="true">
      {id === 'casca' && <Casca />}
      {id === 'fujao' && <Saco />}
      {id === 'ouvido' && <Ondas />}
      {id === 'alarme' && <Sininho />}
    </svg>
  );
}

/** Placas de pedra, de baixo para cima: cada fileira cobre a de trás. */
const PLACAS: [number, number, number][] = [
  [100, 58, 1.05], [66, 72, 0.95], [134, 72, 0.95],
  [46, 100, 1], [83, 98, 1.08], [120, 98, 1.08], [156, 100, 1],
  [62, 130, 1.08], [100, 130, 1.15], [139, 130, 1.08],
];

function Casca() {
  return (
    <>
      <defs>
        <linearGradient id="mania-pedra" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#c3cfc4" />
          <stop offset="0.35" stopColor="#7c8f89" />
          <stop offset="1" stopColor="#2c3f42" />
        </linearGradient>
      </defs>
      {PLACAS.map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M-22-17Q0-29 22-17L25 5Q17 25 0 33Q-17 25-25 5Z" fill="url(#mania-pedra)" stroke="#0d1c1f" strokeWidth="3" strokeLinejoin="round" />
          <path d="M-17-13Q0-22 17-13" fill="none" stroke="#eef3e2" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
          <path d={i % 2 ? 'M-7-4L1 5L-3 13L4 21' : 'M9-5L3 4L8 11'} fill="none" stroke="#1a2c2f" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
        </g>
      ))}
    </>
  );
}

function Saco() {
  return (
    <g transform="translate(146 128)">
      <path d="M-15-24Q-36 0-33 22Q-28 40 0 40Q28 40 33 22Q36 0 15-24Z" fill="#8a5a2c" stroke="#1d1209" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M-26 6Q-29 28-10 34" fill="none" stroke="#c48d4e" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
      <path d="M-19-37Q-9-29 0-36Q9-29 19-37L14-23H-14Z" fill="#a8713a" stroke="#1d1209" strokeWidth="3" strokeLinejoin="round" />
      <path d="M-16-22Q0-15 16-22" fill="none" stroke="#e2bd6c" strokeWidth="5" strokeLinecap="round" />
      <circle cy="13" r="12" fill="#ffd27a" stroke="#7a4a12" strokeWidth="3" />
      <path d="M0 6V20M-5 10Q0 5 5 10M-5 16Q0 21 5 16" fill="none" stroke="#7a4a12" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

function Ondas() {
  return (
    <g fill="none" strokeLinecap="round">
      {[0, 1, 2].map((i) => (
        <g key={i} className={`onda o${i}`}>
          <path d={`M${44 - i * 15} ${66 - i * 12}Q${28 - i * 18} 90 ${44 - i * 15} ${114 + i * 12}`} />
          <path d={`M${156 + i * 15} ${66 - i * 12}Q${172 + i * 18} 90 ${156 + i * 15} ${114 + i * 12}`} />
        </g>
      ))}
    </g>
  );
}

function Sininho() {
  return (
    <g transform="translate(146 62)">
      <g className="sininho">
        <path d="M-5-36H5V-20H-5Z" fill="#6b3f22" stroke="#1d1209" strokeWidth="3" strokeLinejoin="round" />
        <path d="M0-24C17-24 17-2 21 10L27 18H-27L-21 10C-17-2-17-24 0-24Z" fill="#d9713f" stroke="#1d1209" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M-10-12C-13-2-13 4-16 11" fill="none" stroke="#ffd0a0" strokeWidth="4" strokeLinecap="round" />
        <circle cy="23" r="6" fill="#ffd27a" stroke="#1d1209" strokeWidth="3" />
      </g>
      <path className="toque-esq" d="M-34-14Q-44 0-36 16" />
      <path className="toque-dir" d="M34-14Q44 0 36 16" />
    </g>
  );
}

/** A frase das primeiras vezes, no lugar das dicas. */
export function useLicaoDaMania(): string {
  return useJogo((s) => {
    const id = maniaViva(s.estado.combate);
    return id !== '' && s.estado.manias[id] <= 2 ? MANIA_POR_ID[id].licao : '';
  });
}
