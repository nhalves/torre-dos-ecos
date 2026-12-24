// Os seis reflexos (chefes do Avesso): a figura do herói em negativo, presa por uma costura e com o chão virado em espelho.
// `figura(k)` devolve o desenho do herói com a origem no meio da base, ~140 de altura.
const { p, l, e, brilho } = require('./arte-tracos.cjs');

const LUZ = { bruna: '#ff8f7a', ravi: '#c2ef8e', lucia: '#9deaf5', tome: '#ffe2a0', kira: '#ff9fd0', icaro: '#a9c9ff' };

/** Onde fica o rosto de cada um: x, y e tamanho. */
const ROSTO = { bruna: [-15, -92, 0.8], ravi: [6, -92, 1], lucia: [0, -72, 1.1], tome: [0, -93, 1], kira: [0, -90, 1], icaro: [9, -103, 0.95] };

/** Dobras do pano e a emenda que fecha cada um: x da emenda. */
const EMENDA = { bruna: -12, ravi: 0, lucia: -9, tome: 13, kira: -1, icaro: 21 };
const pano = (x) =>
  l(`M${x - 11}-56C${x - 9}-38 ${x - 14}-22 ${x - 12}-8M${x + 10}-60C${x + 9}-40 ${x + 13}-24 ${x + 11}-8`, '#8d7fb8', 1.6, 'opacity=".5"') +
  l(`M${x}-74C${x + 4}-52 ${x - 4}-34 ${x}-14`, '#c93f55', 1.3) +
  [-68, -60, -52, -44, -36, -28, -20].map((y, i) => l(`M${x + (i % 2 ? -1 : 0) - 2.6}${y - 1}L${x + (i % 2 ? -1 : 2) + 2.6}${y + 1.4}`, '#c93f55', 1.2)).join('');

/** Olhos fechados e a boca costurada: ele é o que ficou por dizer. */
const rosto = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s * 1.25})">${l('M-7-2C-5.6 .4-3.4 .4-2-2M2-2C3.4 .4 5.6 .4 7-2', '#2a1a3c', 1.5)}${l('M-5 6H5', '#c93f55', 1)}${l('M-3.6 4.4L-2.6 7.6M-.5 4.4L.5 7.6M2.6 4.4L3.6 7.6', '#c93f55', 1)}</g>`;

/** Pontos de costura em volta de um arco. */
const pontos = (cx, cy, rx, ry, a0, a1, n, c) =>
  Array.from({ length: n }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    return `<path d="M-9 0H9" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((a * 180) / Math.PI).toFixed(1)})" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
  }).join('');

module.exports = ({ figura }) => {
  const r = {};
  for (const k of Object.keys(LUZ)) {
    r[k] = () => {
      const c = LUZ[k];
      const corpo = figura(k);
      // tudo que era escuro vira papel, e o que era claro vira tinta
      const negativo = `<filter id="neg" x="-30%" y="-30%" width="160%" height="160%"><feColorMatrix type="matrix" values="-.82 0 0 0 .93  0 -.86 0 0 .9  0 0 -.72 0 .98  0 0 0 1 0" result="n"/><feOffset in="SourceAlpha" dx="-9" dy="-3" result="o"/><feGaussianBlur in="o" stdDeviation="3.4" result="ob"/><feComposite in="SourceAlpha" in2="ob" operator="out" result="s"/><feFlood flood-color="#5b4a86" flood-opacity=".95"/><feComposite in2="s" operator="in" result="sc"/><feMerge><feMergeNode in="n"/><feMergeNode in="sc"/></feMerge></filter><linearGradient id="veu" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></linearGradient>`;
      const vulto = `<filter id="vulto" x="-30%" y="-30%" width="160%" height="160%"><feColorMatrix type="matrix" values="0 0 0 0 .1  0 0 0 0 .06  0 0 0 0 .16  0 0 0 1 0"/><feMorphology operator="dilate" radius="2.4"/></filter>`;
      const aura = `<filter id="aura" x="-60%" y="-60%" width="220%" height="220%"><feMorphology operator="dilate" radius="3"/><feGaussianBlur stdDeviation="5"/></filter>`;
      const pe = `<g transform="scale(3.15)">`;
      return (
        `<defs>${negativo}${vulto}${aura}<linearGradient id="some" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="agua"><rect x="-360" y="0" width="720" height="64" fill="url(#some)"/></mask></defs>` +
        brilho(0, -250, 250, c, 0.34) +
        // o rasgo no pano por onde ele olha
        p('M-8-522C-120-520-214-392-206-226C-200-96-116-6 4-6C122-6 204-104 206-232C208-398 112-524-8-522Z', '#160d22', 'filter="url(#rough)" opacity=".94"') +
        p('M-6-500C-104-498-190-380-184-228C-178-106-104-22 4-22C108-22 182-112 184-234C186-384 100-502-6-500Z', c, 'filter="url(#rough)" opacity=".16"') +
        pontos(0, -264, 208, 262, -Math.PI * 0.98, -0.02 * Math.PI, 19, '#f1e3ee') +
        l('M150-444C206-520 246-540 318-560', '#d6455a', 4) +
        l('M-168-420C-230-470-262-540-300-604', '#d6455a', 4) +
        l('M-196-180C-262-150-286-86-326-60', '#d6455a', 4) +
        // o reflexo do reflexo, na água do chão
        `<g mask="url(#agua)"><g transform="scale(1 -1)">${pe}<g filter="url(#vulto)">${corpo}</g></g></g></g>` +
        `${pe}<g filter="url(#aura)" opacity=".5">${corpo}</g><g filter="url(#vulto)">${corpo}</g><g filter="url(#neg)">${corpo}</g>${pano(EMENDA[k])}${rosto(...ROSTO[k])}</g>` +
        l('M-250 2C-150-8 150-8 250 2', '#f1e3ee', 4, 'opacity=".55"') +
        e(0, 4, 214, 7, c, 'opacity=".28" filter="url(#b10)"')
      );
    };
  }
  return r;
};
