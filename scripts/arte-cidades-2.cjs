// As três cidades do fim da estrada: Três Passos, Vira-Folha e Outra Margem. Mesmas medidas do outro arquivo.
const { G, p, l, e, brilho } = require('./arte-tracos.cjs');
const { poe, cabeca } = require('./arte-plateias.cjs').pecas;
const { PELES, roupa, cabelos, oculos } = require('./arte-cidades.cjs').pecas;

module.exports = ({ gd, grad, rr, fog, grain }) => {
  const W = 1200, H = 900;
  const ceu = (id, cores) => `<defs>${grad(id, cores)}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
  const estrelas = (n, y, k = '#fff') => Array.from({ length: n }, () => e(rr(0, W), rr(0, y), rr(1, 2.6), rr(1, 2.6), k, `opacity="${rr(0.3, 0.95)}"`)).join('');
  const luz = (x, y, w, h, k = '#ffd98a') => e(x, y, w * 1.1, h, k, 'opacity=".32" filter="url(#b10)"') + p(`M${x - w / 2} ${y + h / 2}V${y - h * 0.1}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h * 0.1}V${y + h / 2}Z`, k);
  const lanterna = (x, y, s, k) => poe(x, y, s, brilho(0, 26, 54, k, 0.8) + l('M0-22V0', '#f6e3b8', 4) + G(p('M-20 4C-32 20-32 38-20 54H20C32 38 32 20 20 4Z', k)) + p('M-14 0H14V7H-14ZM-14 52H14V59H-14Z', '#5d3f22') + p('M-8 10C-14 22-14 36-8 48', '#fff', 'opacity=".5"'));
  const pegada = (x, y, s, r, k) => poe(x, y, s, `<g transform="scale(1 .6)">${p('M-13 0C-18-26-14-44 0-46C14-44 18-26 13 0C8 8-8 8-13 0Z', k)}${p('M-11 14H11C12 30 6 36 0 36C-6 36-12 30-11 14Z', k)}</g>`, r);

  const lugares = {
    // a cidade cresceu em volta de um salão redondo, e as casas aprenderam a rodar
    trespassos: () => {
      const casa = (x, y, s, r, k, k2, teto) => poe(x, y, s, G(p('M-84 0V-190C-84-250 84-250 84-190V0Z', k) + p('M12 0V-236C60-232 84-220 84-190V0Z', k2) + p('M-104-196C-90-300-30-330 0-372C30-330 90-300 104-196C40-226-40-226-104-196Z', teto)) + luz(-38, -128, 38, 56) + luz(42, -128, 38, 56, '#ffb86a') + luz(0, -266, 28, 38, '#ffe6a8') + G(p('M-22 0V-54A22 22 0 0 1 22-54V0Z', '#0f2c26')), r);
      const pista = (rx, ry, k) => e(600, 772, rx, ry, k);
      return ceu('ct', [[0, '#0c2a33'], [0.45, '#1f6a5c'], [0.72, '#c9a45a'], [1, '#17352f']]) + estrelas(60, 330) + brilho(600, 470, 380, '#ffdf9a', 0.6) +
        casa(70, 640, 1.25, 7, '#2a6b5a', '#1c4f43', '#c4574a') + casa(290, 610, 0.95, -8, '#c98f4e', '#9a6532', '#7a2f3c') + casa(470, 594, 0.72, 6, '#2f7a68', '#1f5a4c', '#c4574a') + casa(730, 594, 0.72, -6, '#c98f4e', '#9a6532', '#7a2f3c') + casa(910, 610, 0.95, 8, '#2a6b5a', '#1c4f43', '#c4574a') + casa(1130, 640, 1.25, -7, '#c98f4e', '#9a6532', '#7a2f3c') +
        fog(W, 600, '#ffe9b0', 0.3) + l('M-20 190C200 330 420 330 600 230C780 330 1000 330 1220 190', '#f6e3b8', 5) +
        [[90, 246, '#ff9a6a'], [215, 288, '#ffe08a'], [345, 300, '#8fe0c0'], [478, 282, '#ff9a6a'], [600, 234, '#ffe08a'], [722, 282, '#8fe0c0'], [855, 300, '#ff9a6a'], [985, 288, '#ffe08a'], [1110, 246, '#8fe0c0']].map(([x, y, k]) => lanterna(x, y, 1.1, k)).join('') +
        G(p('M-20 660C240 630 460 640 620 634C860 632 1010 650 1220 640V920H-20Z', '#163a33')) + G(pista(560, 128, '#7a4a32') + pista(520, 112, '#c98f5a') + pista(360, 76, '#e6b878') + pista(170, 36, '#c4574a')) +
        // um, dois, três, em volta do meio
        Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return pegada(600 + Math.cos(a) * 440, 772 + Math.sin(a) * 94, i % 3 ? 0.62 : 0.96, (a * 180) / Math.PI + 180, i % 3 ? '#8a5a38' : '#5d2430'); }).join('') + grain(W, H);
    },
    // a cidade é uma estante aberta: casas de capa dura, telhado de página e escadas de rodapé
    virafolha: () => {
      const linhas = (x, y, w, n, k = '#8a7a64') => Array.from({ length: n }, (_, i) => l(`M${x} ${y + i * 24}H${x + w - (i % 3 === 2 ? w * 0.35 : 0)}`, k, 5, 'opacity=".6"')).join('');
      // livro em pé, entreaberto, com janelas na capa
      const livro = (x, y, w, h, r, k, k2) => poe(x, y, 1, G(p(`M${-w / 2} 0V${-h}L${w * 0.3} ${-h - 22}V-18Z`, k) + p(`M${w * 0.3} -18V${-h - 22}L${w / 2} ${-h + 4}V0Z`, '#f3e6c8') + p(`M${-w / 2} 0V${-h}H${-w / 2 + 20}V-3Z`, k2)) + l(`M${w * 0.37} -14V${-h - 10}M${w * 0.44} -8V${-h - 2}`, '#c9b48a', 4) + l(`M${-w * 0.28} ${-h + 24}L${w * 0.18} ${-h + 12}`, '#f0c878', 9) + Array.from({ length: Math.max(1, Math.floor((h - 70) / 84)) }, (_, i) => luz(-w * 0.2, -h + 84 + i * 84, 34, 44) + luz(w * 0.12, -h + 78 + i * 84, 34, 44, '#ffe9b0')).join(''), r);
      const folha = (x, y, s, r) => poe(x, y, s, G(p('M-40-52C-14-60 16-44 42-54L38 50C14 58-12 42-38 52Z', '#fffaf0')) + linhas(-26, -30, 52, 4), r);
      // telhado feito de um livro aberto de barriga para baixo
      const teto = (x, y, s, k) => poe(x, y, s, G(p('M-150 34L0-70L150 34L136 52L0-40L-136 52Z', k) + p('M-136 42L0-52L136 42L126 54L0-30L-126 54Z', '#f3e6c8')));
      return ceu('cw', [[0, '#24324f'], [0.4, '#5f7396'], [0.74, '#f0dcb4'], [1, '#6b4a3c']]) + estrelas(40, 260) + brilho(850, 250, 200, '#fff6dc', 0.7) + G(e(850, 250, 78, 78, '#fff8e6')) + linhas(806, 218, 88, 4, '#c9b48a') +
        livro(400, 640, 110, 250, 0, '#6f86ac', '#546a90') + livro(520, 640, 86, 310, 0, '#a8848c', '#84626c') + livro(640, 640, 120, 230, 0, '#7f9a94', '#5e7a74') + livro(770, 640, 90, 290, 0, '#a8848c', '#84626c') + fog(W, 610, '#fff0d0', 0.4) +
        livro(100, 730, 190, 400, -2, '#a03c44', '#742832') + livro(290, 724, 130, 300, 3, '#2f6a72', '#1f4c54') + livro(920, 724, 140, 320, -3, '#3a5a94', '#283f6c') + livro(1100, 730, 190, 420, 2, '#b5733a', '#875022') + teto(290, 404, 0.62, '#1f4c54') + teto(920, 384, 0.66, '#283f6c') +
        [[250, 190, 0.8, -18], [420, 120, 0.6, 14], [600, 230, 0.9, 8], [1010, 130, 0.7, 22], [690, 100, 0.5, -20]].map((a) => folha(...a)).join('') +
        // o chão é uma pauta em branco
        G(p('M-20 730C240 704 460 716 620 710C860 706 1010 718 1220 708V920H-20Z', '#8a5f48')) + G(p('M130 920C330 830 470 770 540 730H660C730 770 870 830 1070 920Z', '#f6ead0')) + [0, 1, 2, 3, 4].map((i) => l(`M${470 - i * i * 17 - i * 14} ${768 + i * 32}H${730 + i * i * 17 + i * 14}`, '#a08a6a', 4 + i, 'opacity=".75"')).join('') +
        folha(150, 850, 1.1, -30) + folha(1080, 840, 1, 24) + grain(W, H);
    },
    outramargem: () => margem(true) + grain(W, H),
  };

  /** A margem de lá. Apagada, serve de fundo para a cena em que as janelas acendem uma a uma. */
  function margem(acesa) {
    const casa = ([x, y, s, k, k2, t]) => poe(x, y, s, l('M-60 0V56M0 0V60M60 0V56', '#0b1626', 10) + G(p('M-80 0V-96H80V0Z', k) + p('M14 0V-96H80V0Z', k2) + p('M-104-90L-60-158H60L104-90Z', t)) + (acesa ? luz(-38, -46, 30, 42) + luz(38, -46, 30, 42, '#ffc87a') : p('M-53-25V-50A15 15 0 0 1-23-50V-25ZM23-25V-50A15 15 0 0 1 53-50V-25Z', '#0e1a2c')));
    const barco = (x, y, s, k) => poe(x, y, s, l('M0-10V-150', '#1a2436', 9) + G(p('M8-146C60-120 76-70 70-24H8Z', k)) + G(p('M-110-12H110C96 26 60 36 0 36C-60 36-96 26-110-12Z', '#3a2c3c') + p('M-110-12H110L106 2H-106Z', '#7a5a4c')));
    return ceu('cm' + (acesa ? 1 : 0), [[0, '#070d20'], [0.34, '#1a3158'], [0.52, '#5a7fa6'], [0.56, '#2c4c70'], [1, '#081424']]) + estrelas(110, 400) + brilho(230, 150, 130, '#dfeaff', 0.55) + G(e(230, 150, 50, 50, '#f4f7ff') + e(252, 140, 44, 44, '#16294c')) +
      G(p('M-20 470C120 380 260 420 380 380C540 330 700 400 840 372C1000 342 1120 400 1220 380V520H-20Z', '#14233e')) + fog(W, 440, '#a8c4e6', 0.3) + G(p('M-20 508C260 484 460 500 620 492C860 484 1010 498 1220 486V528H-20Z', '#101c30')) +
      CASAS.map(casa).join('') +
      // o reflexo desce pela água
      (acesa ? CASAS.map(([x, y, s]) => [0, 1, 2, 3].map((i) => l(`M${x - 34 * s + i * 5} ${y + 100 + i * 34}h${62 * s - i * 9}`, '#ffd58a', 6 - i, `opacity="${0.6 - i * 0.13}"`)).join('')).join('') : '') +
      Array.from({ length: 26 }, () => l(`M${rr(0, W)} ${rr(560, 780)}h${rr(30, 110)}`, '#9fc0e2', 3, `opacity="${rr(0.12, 0.4)}"`)).join('') + (acesa ? barco(820, 660, 0.9, '#c4574a') + barco(330, 640, 0.66, '#e6b45c') : '') +
      G(p('M-20 800C180 770 420 806 620 792C840 776 1010 800 1220 768V920H-20Z', '#0c1a26')) + G(p('M520 920V770H680V920Z', '#4a3a40') + p('M500 762H700V786H500Z', '#7a5f58')) + l('M524 762V700M676 762V700', '#4a3a40', 16) + (acesa ? brilho(676, 684, 60, '#ffd98a', 0.9) + G(p('M660 668H692V704H660Z', '#ffe6a8')) : '') +
      [40, 90, 130, 1060, 1110, 1170].map((x, i) => l(`M${x} 860C${x + 4} 800 ${x + (i % 2 ? 14 : -12)} 760 ${x + (i % 2 ? 26 : -20)} ${700 + (i % 3) * 20}`, '#1d3a3c', 9) + G(e(x + (i % 2 ? 26 : -20), 690 + (i % 3) * 20, 9, 26, '#6b4a3c'))).join('');
  }

  const plateias = {
    // quem não acha par dança com a vassoura
    trespassos: () => {
      const c = { b: '#e6b45c', lo: '#143a32', rim: '#fff3cc', glow: '#ffdf9a' };
      const braco = (d, k, x, y, pele) => l(d, k, 27) + e(x, y, 17, 17, pele);
      const saia = (k, k2) => G(p('M-44-236C-20-262 20-262 44-236L50-150C110-120 158-60 168-8C130 18 96-8 60 14C24-6-14 18-56 12C-96-6-134 16-168-6C-150-70-108-120-50-150Z', k) + p('M0-256C20-258 34-250 44-236L50-150C110-120 158-60 168-8C130 18 96-8 60 14C40 4 20 6 0 12Z', k2)) + l('M-70-126C-92-90-104-50-110-10M-20-142C-28-90-30-50-30-4M34-142C46-90 54-50 58-4M78-120C100-86 112-46 118-10', '#fff', 5, 'opacity=".32"');
      return gd(c) + brilho(0, -330, 290, c.glow, 0.5) +
        // com a vassoura
        poe(-214, 0, 0.96, braco('M56-190C100-180 108-210 104-244', '#2c4d86', 104, -254, PELES[4][0]) + roupa(238, 80, '#4a78b8', '#2c4d86') + l('M118-20L84-420', '#b98a4a', 12) + G(p('M58-400C40-450 44-490 56-520C80-500 108-506 126-530C132-486 124-440 108-404Z', '#e6c06a')) + l('M60-404L108-410', '#c4574a', 10) + braco('M-58-190C-60-130 20-120 92-140', '#4a78b8', 100, -142, PELES[4][0]) + poe(0, -304, 0.96, cabeca(...PELES[4], 'sono', 'sorriso') + cabelos.curto('#1a1016') + l('M-12 22C-4 28 4 28 12 22', '#1a1016', 9), 8), -5) +
        // rodopiando
        poe(196, 0, 0.98, saia('#e2574c', '#a8353c') + braco('M-46-214C-92-220-112-262-100-306', '#e2574c', -98, -316, PELES[0][0]) + braco('M46-214C96-214 126-250 122-296', '#a8353c', 122, -306, PELES[0][0]) + poe(0, -322, 0.96, cabeca(...PELES[0], 'abertos', 'aberta') + cabelos.coque('#7a4524') + G(p('M-24-134C-40-160-12-172 0-150C12-172 40-160 24-134Z', '#ffd98a'))), 5) +
        // conta os passos nos dedos
        poe(-10, 8, 1.08, roupa(246, 92, '#2f9a7a', '#1c6a54') + l('M-60-60H60', '#ffe6a8', 9, 'opacity=".8"') + l('M-70-34H70', '#ffe6a8', 9, 'opacity=".8"') + braco('M64-206C112-196 124-240 116-274', '#1c6a54', 116, -284, PELES[1][0]) + [-14, 0, 14].map((d) => l(`M${116 + d * 0.8}-292L${116 + d * 1.4}-318`, PELES[1][0], 11)).join('') + braco('M-64-206C-104-170-84-130-40-128', '#2f9a7a', -32, -128, PELES[1][0]) + poe(0, -318, 1, cabeca(...PELES[1], 'meio', 'aberta') + G(p('M-66-30C-70-110 70-110 66-30C30-52-30-52-66-30Z', '#ffe6a8') + p('M0-90C44-90 68-72 66-30C46-44 22-48 0-48Z', '#d8ab5a') + p('M-84-34C-40-14 40-14 84-34L78-14C36 4-36 4-78-14Z', '#c4574a')))) +
        // o par de sapatos que dança sozinho
        [[-104, 16, -12], [86, 18, 14]].map(([x, y, r]) => poe(x, y, 0.62, G(p('M-50 24V-46H-8C-6-10 20-4 48 4C60 10 62 24 58 30H-50Z', '#8d3440') + p('M-52 28H60V42H-52Z', '#2b1c22')) + l('M-34-28H-14M-34-10H-8', '#f6efdc', 6), r)).join('');
    },
    // bibliotecários do que só se ouve uma vez
    virafolha: () => {
      const c = { b: '#c9a878', lo: '#24324f', rim: '#fff8e6', glow: '#ffeec8' };
      const braco = (d, k, x, y, pele) => l(d, k, 27) + e(x, y, 17, 17, pele);
      const folha = (x, y, s, r) => poe(x, y, s, G(p('M-40-52C-14-60 16-44 42-54L38 50C14 58-12 42-38 52Z', '#fffaf0')) + l('M-24-26H24M-24-6H24M-24 14H8', '#a08a6a', 6), r);
      const livro = (x, y, w, k, r = 0) => poe(x, y, 1, G(p(`M${-w / 2}-15H${w / 2}V15H${-w / 2}Z`, k)) + p(`M${-w / 2 + 12}-9H${w / 2}V9H${-w / 2 + 12}Z`, '#f3e6c8') + l(`M${-w / 2 + 2}-15V15`, k, 6), r);
      return gd(c) + brilho(0, -330, 290, c.glow, 0.5) + folha(-262, -470, 0.8, -16) + folha(268, -500, 0.9, 18) + folha(150, -590, 0.6, -10) +
        // some atrás da pilha que carrega
        poe(-210, 0, 0.98, roupa(236, 84, '#8c5f86', '#653f62') + poe(0, -304, 0.96, cabeca(...PELES[3], 'abertos', 'nada') + cabelos.curto('#d9d4de') + oculos('#2b1c22')) + livro(0, -150, 150, '#a03c44', 2) + livro(6, -182, 134, '#2f6a72', -3) + livro(-4, -214, 142, '#b5733a', 2) + livro(4, -246, 120, '#3a5a94', -2) + braco('M-62-190C-108-150-96-116-62-118', '#8c5f86', -56, -120, PELES[3][0]) + braco('M62-190C108-150 96-116 62-118', '#653f62', 56, -120, PELES[3][0])) +
        // o carimbo já está no ar
        poe(212, 0, 0.98, roupa(238, 86, '#3a5a94', '#283f6c') + l('M-30-190V-60M30-190V-60', '#f0c878', 7) + braco('M62-196C116-186 132-240 124-280', '#283f6c', 124, -292, PELES[4][0]) + poe(124, -330, 0.9, G(p('M-12-34H12V6H-12Z', '#875022') + e(0, -40, 19, 17, '#b5733a') + p('M-34 4H34V26H-34Z', '#5d3f22')) + p('M-34 24H34V33H-34Z', '#c4574a')) + braco('M-62-196C-104-164-80-126-30-126', '#3a5a94', -22, -126, PELES[4][0]) + folha(-14, -106, 0.72, 6) + poe(0, -306, 0.96, cabeca(...PELES[4], 'bravos', 'reta') + cabelos.coque('#1a1016') + l('M-52-60L56-92', '#f0c878', 8))) +
        // vira a página com o dedo molhado
        poe(0, 6, 1.12, roupa(250, 98, '#c98f4e', '#9a6532') + G(p('M-96-120C-60-142-24-138 0-116C24-138 60-142 96-120V-196C60-216 24-212 0-190C-24-212-60-216-96-196Z', '#a03c44') + p('M-88-128C-56-146-24-142 0-124V-196C-24-216-56-216-88-202Z', '#fffaf0') + p('M88-128C56-146 24-142 0-124V-196C24-216 56-216 88-202Z', '#efe2c4')) + l('M-70-182C-50-190-34-188-16-180M-70-160C-50-168-34-166-16-158M70-182C50-190 34-188 16-180M70-160C50-168 34-166 16-158', '#a08a6a', 5) + braco('M-70-216C-126-186-128-146-98-146', '#c98f4e', -92, -146, PELES[2][0]) + braco('M70-216C118-206 100-250 48-272', '#9a6532', 40, -276, PELES[2][0]) + poe(0, -330, 1.02, cabeca(...PELES[2], 'meio', 'sorriso') + cabelos.longo('#4a2c22') + G(p('M-52-80L0-122L52-80L0-56Z', '#24324f') + p('M0-122L52-80L0-56Z', '#182238')) + l('M36-80C60-70 62-50 60-34', '#f0c878', 6))) +
        // a traça, de óculos
        poe(-104, -6, 0.66, G(p('M0-60C-70-130-110-60-40-30C-90-10-50 30 0-6C50 30 90-10 40-30C110-60 70-130 0-60Z', '#d9c8a4') + e(0, -34, 20, 46, '#8a7a64')) + l('M-8-78C-14-100-26-108-34-108M8-78C14-100 26-108 34-108', '#8a7a64', 6) + poe(0, -62, 0.5, oculos('#2b1c22') + e(-24, 0, 7, 8, '#1c1420') + e(24, 0, 7, 8, '#1c1420')));
    },
    // chegaram com a lanterna, para ver melhor quem é
    outramargem: () => {
      const c = { b: '#7fa6cc', lo: '#0c1a2c', rim: '#eaf4ff', glow: '#ffe2a0' };
      const braco = (d, k, x, y, pele) => l(d, k, 27) + e(x, y, 17, 17, pele);
      const lamp = (x, y, s) => poe(x, y, s, brilho(0, 34, 96, '#ffe2a0', 0.75) + l('M0-20V6', '#c9a45a', 6) + G(p('M-24 8H24V62H-24Z', '#fff0c0') + p('M-30 0H30L22 12H-22ZM-28 60H28V72H-28Z', '#6b4a3c')) + p('M0 22C12 36 8 50 0 52C-8 50-12 36 0 22Z', '#ff9a4a'));
      return gd(c) + brilho(0, -330, 280, c.glow, 0.4) +
        // de remo na mão
        poe(-212, 0, 0.98, l('M-104 0L-88-440', '#a9774a', 13) + G(p('M-104-430C-114-500-104-540-86-544C-66-540-60-500-72-430Z', '#c98f5a')) + roupa(238, 84, '#e0b23c', '#a87c20') + l('M-34-206C-44-140-46-80-46-10', '#fff', 5, 'opacity=".45"') + braco('M-60-194C-104-190-110-220-96-246', '#e0b23c', -95, -254, PELES[1][0]) + braco('M60-194C100-160 84-124 36-122', '#a87c20', 28, -122, PELES[1][0]) + poe(0, -304, 0.96, cabeca(...PELES[1], 'abertos', 'nada') + e(0, 36, 8, 8, '#5d1f2b') + G(p('M-62-8C-84-88-40-112 0-112C40-112 84-88 62-8C92 8 84 24 78 26C60-6 56-30 40-44C20-54-20-54-40-44C-56-30-60-6-78 26C-84 24-92 8-62-8Z', '#e0b23c') + p('M0-112C40-112 84-88 62-8C92 8 84 24 78 26C60-6 56-30 40-44C28-50 14-52 0-52Z', '#a87c20')))) +
        // a mão atrás da orelha
        poe(236, 0, 0.94, roupa(238, 86, '#5f8f8a', '#3f6864') + G(p('M-66-226C-30-190 30-190 66-226L74-190C30-150-30-150-74-190Z', '#d9e6ee')) + braco('M62-196C122-190 118-260 78-296', '#3f6864', 72, -302, PELES[3][0]) + braco('M-62-196C-100-160-80-122-32-122', '#5f8f8a', -24, -122, PELES[3][0]) + poe(0, -306, 0.96, cabeca(...PELES[3], 'meio', 'sorriso') + cabelos.coque('#e6e2ec') + l('M-34 22L-26 26M34 22L26 26', '#b08a68', 4), 7)) +
        // a primeira que respondeu
        poe(0, 6, 1.1, roupa(250, 96, '#3f5f94', '#2a4470') + l('M-52-244C-20-222 20-222 52-244', '#f6efdc', 13) + braco('M66-212C118-222 116-310 98-372', '#2a4470', 97, -382, PELES[4][0]) + lamp(97, -404, 0.9) + braco('M-66-212C-106-176-88-132-34-134', '#3f5f94', -26, -134, PELES[4][0]) + poe(0, -326, 1.02, cabeca(...PELES[4], 'abertos', 'sorriso') + cabelos.longo('#1a1420') + G(p('M-64-26C-50-60 50-60 64-26L60-44C40-78-40-78-60-44Z', '#c4574a')))) +
        // a criança com o barquinho
        poe(-104, 12, 0.64, roupa(136, 66, '#c4574a', '#8d3440') + poe(0, -196, 1, cabeca(...PELES[2], 'abertos', 'aberta') + cabelos.curto('#2b1c22')) + poe(0, -62, 0.9, l('M0 0V-52', '#3a2c3c', 6) + p('M4-50L36-10H4Z', '#fffaf0') + G(p('M-50 0H50C42 26 20 30 0 30C-20 30-42 26-50 0Z', '#a9774a'))));
    },
  };
  return { lugares, plateias, moradores: {}, cenas: { margem: () => margem(false) + grain(W, H) } };
};

/** x, y, tamanho e cores de cada casa da outra margem. A tela acende as janelas nas mesmas posições. */
const CASAS = [
  [110, 500, 0.8, '#2c3f62', '#1f2f4c', '#101a30'], [255, 494, 0.62, '#34486c', '#253654', '#141f38'], [385, 498, 0.86, '#2c3f62', '#1f2f4c', '#101a30'], [535, 490, 0.66, '#34486c', '#253654', '#141f38'],
  [670, 494, 0.9, '#2c3f62', '#1f2f4c', '#101a30'], [815, 490, 0.62, '#34486c', '#253654', '#141f38'], [950, 494, 0.84, '#2c3f62', '#1f2f4c', '#101a30'], [1095, 490, 0.72, '#34486c', '#253654', '#141f38'],
];
