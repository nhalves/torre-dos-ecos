// As plateias dos concertos, do 650 ao 900, e as duplas que vêm depois. Origem no meio da base, ~540 de altura.
const { G, p, l, e, BD, brilho } = require('./arte-tracos.cjs');
const poe = (x, y, s, f, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${f}</g>`;
const OLHO = '#1c1420';
const olhos = { abertos: (y = 0) => e(-24, y, 9, 12, OLHO) + e(24, y, 9, 12, OLHO) + e(-21, y - 4, 3, 4, '#fff') + e(27, y - 4, 3, 4, '#fff'), sono: (y = 0) => l(`M-36 ${y}C-30 ${y + 9}-18 ${y + 9}-12 ${y}M12 ${y}C18 ${y + 9} 30 ${y + 9} 36 ${y}`, OLHO, 6), meio: (y = 0) => e(-24, y + 3, 10, 8, OLHO) + e(24, y + 3, 10, 8, OLHO) + l(`M-38 ${y - 3}H-10M10 ${y - 3}H38`, OLHO, 6), bravos: (y = 0) => e(-24, y, 8, 9, OLHO) + e(24, y, 8, 9, OLHO) + l(`M-42 ${y - 20}L-10 ${y - 12}M10 ${y - 12}L42 ${y - 20}`, OLHO, 9) };
const boca = { sorriso: l('M-18 32C-8 44 8 44 18 32', OLHO, 6), aberta: p('M-22 26H22C22 58-22 58-22 26Z', '#5d1f2b') + p('M-16 26H16V34H-16Z', '#fff'), bocejo: e(0, 38, 14, 19, '#5d1f2b') + e(0, 46, 9, 9, '#c9656b'), reta: l('M-14 38H14', OLHO, 6), nada: '' };
// cabeça de 120 de altura, centrada no rosto
const cabeca = (pele, sombra, o, b, y = 0) => G(p('M-58 0C-60-50-36-70 0-70C36-70 60-50 58 0C56 44 30 68 0 70C-30 68-56 44-58 0Z', pele) + p('M0-70C36-70 60-50 58 0C56 44 30 68 0 70Z', sombra)) + olhos[o](y) + boca[b];
const manto = (h, w, c) => p(`M-${w * 0.5}-${h}C-${w * 0.2}-${h + 34} ${w * 0.2}-${h + 34} ${w * 0.5}-${h}C${w * 0.86}-${h * 0.7} ${w} -30 ${w} 0C${w * 0.4} 14-${w * 0.4} 14-${w} 0C-${w}-30-${w * 0.86}-${h * 0.7}-${w * 0.5}-${h}Z`, c);
const touca = (c, c2, lado = 1) => `<g transform="scale(${lado} 1)">${p('M-64-34C-62-90-20-116 24-104C78-90 118-44 122 12C104-22 86-34 62-32C20-46-26-46-64-34Z', c)}${p('M24-104C78-90 118-44 122 12C104-22 86-34 62-32C60-60 46-84 24-104Z', c2)}${p('M-70-40C-28-58 28-58 70-40L68-22C28-40-28-40-68-22Z', '#f6efdc')}${e(122, 20, 15, 15, '#f6efdc')}</g>`;
const vela = (x, y) => brilho(x, y - 46, 46, '#ffd27a', 0.9) + G(p(`M${x - 24} ${y}H${x + 24}L${x + 16} ${y + 12}H${x - 16}Z`, '#b98a4a') + p(`M${x - 9} ${y}V${y - 30}H${x + 9}V${y}Z`, '#fff3d6')) + p(`M${x} ${y - 66}C${x + 12} ${y - 48} ${x + 8} ${y - 34} ${x} ${y - 33}C${x - 8} ${y - 34} ${x - 12} ${y - 48} ${x} ${y - 66}Z`, '#fff0b0');
const sino = (x, y, s) => poe(x, y, s, l('M0-70V-52', '#5d3f22', 12) + G(p('M-52 26C-34 8-40-52 0-56C40-52 34 8 52 26Z', '#d9a54d') + p('M0-56C40-52 34 8 52 26H0Z', '#9a6424') + p('M-58 22H58V36H-58Z', '#fbe3a2')) + e(0, 46, 12, 12, '#6b431c'));

const sozinhas = ({ gd }) => ({
  // a rua de pijama: a avó na colcha de retalhos, o vizinho com a vela, a mãe com o bebê e o gato
  madrugada: () => { const c = { b: '#5a74b8', lo: '#1a2450', rim: '#dfe8ff', glow: '#a9c0ff' };
    const retalho = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r})">${p('M-34-30H34V30H-34Z', k)}${l('M-34-30H34V30H-34Z', '#f6efdc', 3, 'stroke-dasharray="9 8"')}</g>`;
    return gd(c) + brilho(0, -330, 270, c.glow, .45) + p('M-150-560A104 104 0 1 0-60-400A84 84 0 1 1-150-560Z', '#fff6d6', 'opacity=".92"') +
      // vizinho
      poe(-212, 0, .96, G(manto(236, 78, '#3f7f86') + p('M0-262C20-262 40-250 39-236C66-160 78-30 78 0C40 10 10 12 0 12Z', '#265a66')) + l('M-46-190C-86-160-92-140-84-112', '#265a66', 30) + poe(4, -300, .92, cabeca('#c98f68', '#a26d4e', 'sono', 'reta') + touca('#c4574a', '#8d3440', -1), 7)) + vela(-292, -108) +
      // mãe com o bebê
      poe(216, 0, .94, G(manto(240, 86, '#8b5a94') + p('M0-268C24-268 44-254 43-240C74-160 86-30 86 0C44 10 12 12 0 12Z', '#5e3a6c')) + poe(0, -304, .92, cabeca('#e9c09c', '#c99a78', 'sono', 'sorriso') + G(p('M-66-6C-78-86-34-104 0-102C34-104 78-86 66-6C50-50 20-60 0-60C-20-60-50-50-66-6Z', '#5b2f22') + e(4, -112, 34, 26, '#5b2f22')), -6) + poe(-14, -142, .52, G(e(20, 26, 110, 62, '#f6efdc') + e(34, 40, 92, 46, '#d6cdb8')) + poe(-54, 4, .74, cabeca('#e9c09c', '#d6a685', 'sono', 'nada')), -14) + l('M44-168C70-128 44-88-20-86', '#5e3a6c', 28)) +
      // avó na colcha, bocejando
      G(manto(336, 168, BD)) + retalho(-86, -214, -9, '#c4574a') + retalho(-14, -224, 3, '#e6b45c') + retalho(66, -208, 9, '#5b9a78') + retalho(-104, -132, -7, '#e6b45c') + retalho(-28, -142, 2, '#7f9be0') + retalho(52, -134, 6, '#c4574a') + retalho(120, -118, 12, '#8b5a94') + retalho(-128, -50, -8, '#5b9a78') + retalho(-48, -58, 0, '#c4574a') + retalho(34, -56, 4, '#e6b45c') + retalho(114, -42, 9, '#7f9be0') +
      poe(0, -408, 1.24, cabeca('#e8c9a6', '#caa27f', 'meio', 'bocejo') + G(p('M-64-20C-88-16-86 20-66 26C-52 10-54-8-64-20ZM64-20C88-16 86 20 66 26C52 10 54-8 64-20Z', '#f4f1e2')) + touca('#6f88cc', '#435a9c')) +
      // o gato, que veio porque a cama esfriou
      poe(-104, 6, .8, G(p('M-44 0C-54-60-34-96 0-98C34-96 54-60 44 0Z', '#2b2436') + p('M-38-96L-44-152L-12-128H14L44-152L38-96C30-72-30-72-38-96Z', '#2b2436')) + l('M44-6C90-6 92-50 72-70', '#2b2436', 16) + e(-15, -108, 8, 9, '#ffe08a') + e(15, -108, 8, 9, '#ffe08a') + e(-15, -108, 2.5, 8, '#111') + e(15, -108, 2.5, 8, '#111')); },
  // uma pilha de crianças: a de cima enxerga tudo
  criancas: () => { const c = { b: '#e08a4a', lo: '#5a2438', rim: '#ffe9b0', glow: '#ffcf7a' };
    const papel = (k, k2) => G(p('M-72-40L0-128L72-40Z', k) + p('M0-128L72-40H0Z', k2) + p('M-80-46C-30-28 30-28 80-46L76-24C30-10-30-10-76-24Z', k));
    const cabelo = (k) => G(p('M-64 2C-74-74-34-92 0-90C36-92 74-72 64 2C54-34 34-46 0-44C-34-46-54-34-64 2Z', k));
    const camisa = (k, k2, h = 190, w = 74) => G(manto(h, w, k) + p(`M0-${h + 26}C${w * .26}-${h + 26} ${w * .5}-${h + 12} ${w * .5}-${h}C${w * .86}-${h * .7} ${w}-30 ${w} 0C${w * .5} 10 12 12 0 12Z`, k2));
    const braco = (d, k, x, y, pele) => l(d, k, 27) + e(x, y, 17, 17, pele);
    return gd(c) + brilho(0, -300, 280, c.glow, .5) +
      // balões
      l('M-226-290C-240-380-232-420-238-470M-226-290C-196-380-190-400-182-440', '#f6efdc', 3) + G(e(-242, -520, 40, 50, '#e2574c') + e(-230, -520, 28, 48, '#a8353c') + e(-176, -486, 36, 45, '#5fa9d8') + e(-165, -486, 25, 43, '#36719f')) + e(-256, -540, 9, 13, '#ffc0b4') + e(-190, -504, 8, 12, '#cfeaff') +
      // as de trás
      poe(-206, 0, 1, braco('M-34-170C-56-210-40-240-22-282', '#a8353c', -20, -290, '#8a5a3c') + camisa('#e2574c', '#a8353c', 178, 70) + poe(0, -238, .96, cabeca('#8a5a3c', '#6b4230', 'abertos', 'aberta') + cabelo('#22151c') + G(e(-66, -56, 30, 30, '#22151c') + e(66, -56, 30, 30, '#22151c')), -6)) +
      poe(208, 0, 1, braco('M36-168C76-210 78-250 70-290', '#2f6d52', 70, -300, '#edc6a2') + camisa('#5fb384', '#2f6d52', 184, 72) + poe(0, -244, .96, cabeca('#edc6a2', '#d0a07c', 'abertos', 'aberta') + cabelo('#c8642e') + e(-40, 16, 9, 6, '#e08a6a', 'opacity=".7"') + e(40, 16, 9, 6, '#e08a6a', 'opacity=".7"'), 7) + l('M70-300L92-372', '#f6efdc', 7) + G(e(96, -392, 30, 30, '#cf95ff')) + l('M96-392m-16 0a16 16 0 1 1 16 16a9 9 0 1 1-9-9', '#fff', 5)) +
      // a de baixo e a dos ombros
      poe(0, 0, 1.12, camisa('#4a78b8', '#2c4d86', 196, 84) + l('M-50-196L-34-4M50-196L34-4', '#f0c060', 13) + poe(0, -254, 1, cabeca('#e2b088', '#bf8a66', 'meio', 'reta') + cabelo('#3a2218'), 3)) +
      poe(0, -346, .9, braco('M-36-118C-92-140-116-176-128-216', '#a9772c', -132, -226, '#f2d0b0') + braco('M36-118C92-140 116-176 128-216', '#7d5420', 132, -226, '#f2d0b0') + G(manto(134, 62, '#f0c060') + p('M0-160C16-160 31-148 31-134C54-90 62-20 62 0C30 8 8 10 0 10Z', '#c08a34')) + l('M-40-6C-74 22-78 70-72 108M40-6C74 22 78 70 72 108', '#7a4524', 28) + e(-72, 124, 20, 13, '#3a2218') + e(72, 124, 20, 13, '#3a2218') + poe(0, -194, 1.04, cabeca('#f2d0b0', '#d6ab88', 'abertos', 'aberta') + papel('#f6efdc', '#cfc4a4'))) +
      // o pequeno da frente, na ponta dos pés
      poe(-104, 6, .74, camisa('#cf95ff', '#8d5cc0', 130, 66) + poe(0, -186, 1, cabeca('#c98f68', '#a26d4e', 'abertos', 'sorriso') + papel('#9ff0c8', '#5cb594'))) +
      poe(112, 6, .7, camisa('#ffb35c', '#c4703a', 128, 66) + poe(0, -184, 1, cabeca('#e9c09c', '#c99a78', 'abertos', 'aberta') + cabelo('#e6b45c') + l('M-70 0C-92 30-90 60-78 84M70 0C92 30 90 60 78 84', '#e6b45c', 24))); },
  // três oficiais do ofício, cada um debaixo do sino que toca
  sineiros: () => { const c = { b: '#7a8a8e', lo: '#1c272c', rim: '#f0f6ee', glow: '#ffe3a0' };
    const homem = (k, k2, pele, sombra, extra, o = 'bravos') => G(manto(262, 92, k) + p('M0-296C28-296 46-280 46-262C79-180 92-30 92 0C46 12 12 14 0 14Z', k2) + p('M-20-282L0-196L20-282Z', '#efe6d0')) + [-150, -104, -58].map((y) => e(0, y, 8, 8, '#e8bd68')).join('') +
      // braços cruzados
      l('M-62-226C-98-180-62-146 34-154', k2, 42) + l('M62-226C98-180 62-150-34-170', k, 40) + l('M60-208C82-176 52-160-26-184', '#fff', 3, 'opacity=".18"') + e(44, -154, 20, 18, pele) + e(-46, -170, 20, 18, sombra) + poe(0, -330, 1, cabeca(pele, sombra, o, 'reta') + extra);
    const bigode = (k) => G(p('M0 14C-20 8-52 14-62 40C-40 46-14 42 0 28C14 42 40 46 62 40C52 14 20 8 0 14Z', k));
    const chapeu = (k, fita, h = 78) => G(p(`M-54-46C-52-${h + 40}-40-${h + 50} 0-${h + 50}C40-${h + 50} 52-${h + 40} 54-46Z`, k) + p('M-98-50C-40-70 40-70 98-50C60-28-60-28-98-50Z', k) + p('M-54-68C-20-78 20-78 54-68V-50C20-60-20-60-54-50Z', fita));
    return gd(c) + brilho(0, -330, 280, c.glow, .42) + G(p('M-306-566H306V-534H-306Z', '#6b4424') + p('M-306-540H306V-530H-306Z', '#3c2413')) + sino(-206, -454, 1.24) + sino(0, -474, .94) + sino(206, -492, .68) +
      l('M-150-540C-138-420-140-300-150-190M44-540C70-470 78-380 76-300M236-540C262-420 262-300 254-190', '#d8c79a', 7) +
      poe(-206, 0, .98, homem('#54666e', '#33434b', '#c98f68', '#a26d4e', bigode('#f4f1e2') + chapeu('#2a363c', '#b04a34', 56))) + poe(208, 0, .9, homem('#6a5a78', '#443852', '#e9c09c', '#c99a78', G(p('M-66 6C-80-80-40-104 0-102C40-104 80-80 66 6C56-34 30-52 0-52C-30-52-56-34-66 6Z', '#8e9aa0') + e(0, -108, 30, 24, '#8e9aa0')) + l('M-40 0A17 17 0 1 0-7 0A17 17 0 1 0-40 0M7 0A17 17 0 1 0 40 0A17 17 0 1 0 7 0M-7 0H7', '#e8bd68', 5))) +
      poe(0, 4, 1.06, homem('#8a4a3a', '#5c2c28', '#8a5a3c', '#6b4230', G(p('M-60 2C-66 70-34 112 0 116C34 112 66 70 60 2C48 26 20 22 0 20C-20 22-48 26-60 2Z', '#2b1f1c')) + l('M-14 46H14', '#c9886a', 7) + chapeu('#3a2320', '#e8bd68', 64))); },
  // a companhia: três dos quarenta, de barretina, com o tambor no peito
  companhia: () => { const c = { b: '#b8443c', lo: '#2c1024', rim: '#ffe6bd', glow: '#ffbf80' };
    const barretina = (k, k2, pena) => G(p('M-56-34C-62-96-58-150-50-168H50C58-150 62-96 56-34C30-48-30-48-56-34Z', k) + p('M0-168H50C58-150 62-96 56-34C40-42 20-45 0-45Z', k2) + p('M-60-46C-30-62 30-62 60-46L62-24C30-40-30-40-62-24Z', '#e8bd68')) + e(0, -104, 22, 24, '#e8bd68') + e(0, -104, 11, 13, '#9a6424') + G(p('M-10-164C-34-204-20-250 6-262C28-236 28-196 10-164Z', pena));
    const caixa = (x, y, s) => poe(x, y, s, G(p('M-74-40V36C-40 58 40 58 74 36V-40Z', '#c4574a') + p('M0-28V52C30 52 58 46 74 36V-40Z', '#8d2f33')) + l('M-74-30L-44 44L-14-20L16 50L46-22L74 34', '#f6efdc', 6) + G(e(0, -40, 76, 22, '#e8bd68') + e(0, -44, 68, 17, '#fff6e0')));
    const soldado = (k, k2, pele, sombra, o, b, pena, extra = '') => G(manto(236, 80, k) + p('M0-268C24-268 41-254 40-236C68-160 80-30 80 0C40 10 12 12 0 12Z', k2)) + l('M-44-226L34-120M44-226L-34-120', '#f6efdc', 14) + [-176, -140].map((y) => e(-34, y, 6, 6, '#e8bd68') + e(34, y, 6, 6, '#e8bd68')).join('') + poe(0, -304, .94, cabeca(pele, sombra, o, b) + extra + barretina('#2b2436', '#191320', pena)) + caixa(0, -92, .92) + l('M-62-196C-104-168-96-124-50-116', k2, 28) + l('M62-196C104-168 96-124 50-116', k, 28) + l('M-50-116L-4-146M50-116L10-158', '#d8a45c', 9) + e(-52, -114, 15, 15, pele) + e(52, -114, 15, 15, pele);
    return gd(c) + brilho(0, -320, 290, c.glow, .45) +
      // os outros, em fila, até sumir
      [-300, -236, 236, 300].map((x, i) => poe(x, -44, .5, `<g opacity=".7">${soldado('#7a2c34', '#51192a', '#a26d4e', '#80503a', 'meio', 'reta', i % 2 ? '#d8c79a' : '#c4574a')}</g>`)).join('') +
      // a bandeira do quarenta, remendada
      l('M118-20V-560', '#6b4424', 11) + G(p('M118-556C176-586 214-528 286-552L276-424C214-404 180-456 118-430Z', '#e8bd68') + p('M200-560C226-552 254-540 286-552L276-424C246-414 224-420 200-432Z', '#b98435')) + `<text x="244" y="-478" font-size="52" font-weight="800" text-anchor="middle" fill="#7a2c34" font-family="Georgia,serif" transform="rotate(5 244 -478)">40</text>` +
      poe(-186, 0, .94, soldado('#c4473f', '#8d2f33', '#8a5a3c', '#6b4230', 'abertos', 'sorriso', '#f6efdc')) + poe(190, 0, .9, soldado('#c4473f', '#8d2f33', '#edc6a2', '#d0a07c', 'abertos', 'aberta', '#f6efdc')) +
      poe(0, 6, 1.1, soldado('#d4564a', '#98343a', '#c98f68', '#a26d4e', 'meio', 'reta', '#e8bd68', l('M-30 24C-16 14 16 14 30 24', '#3a2218', 11))); },
  // os vizinhos de baixo: a de bobes com a vassoura, o do travesseiro na cabeça e a que já veio com a carta escrita
  vizinhos: () => { const c = { b: '#6a9a78', lo: '#152a2c', rim: '#eaf6df', glow: '#ffe3a0' };
    const bobes = (k, k2) => G(p('M-64 0C-80-70-44-100 0-98C44-100 80-70 64 0C54-34 34-48 0-48C-34-48-54-34-64 0Z', '#5b3a2a')) + [[-52, -44], [-26, -78], [10, -88], [44, -66], [62, -28]].map(([x, y]) => G(e(x, y, 21, 17, k) + e(x + 5, y, 12, 15, k2))).join('');
    return gd(c) + brilho(0, -330, 280, c.glow, .42) +
      // a janela deles, ainda acesa
      G(p('M-120-590H120V-392H-120Z', '#4a3040') + p('M-104-576H104V-404H-104Z', '#ffd98a')) + l('M0-576V-404M-104-490H104', '#4a3040', 10) + G(p('M-136-396H136V-376H-136Z', '#6b4a52')) +
      // o do travesseiro
      poe(-206, 0, .98, G(manto(236, 82, '#7f9be0') + p('M0-268C24-268 42-254 41-236C70-160 82-30 82 0C42 10 12 12 0 12Z', '#5470ae')) + [-190, -140, -90, -40].map((y) => l(`M-${56 - y / 12} ${y}C-20 ${y + 10} 20 ${y + 10} ${56 - y / 12} ${y}`, '#dfe8ff', 5, 'opacity=".5"')).join('') + poe(0, -300, .94, cabeca('#edc6a2', '#d0a07c', 'bravos', 'reta')) + G(p('M-96-250C-122-330-96-410-52-424C-20-440 20-440 52-424C96-410 122-330 96-250C74-262 66-300 60-330C40-368-40-368-60-330C-66-300-74-262-96-250Z', '#f6efdc') + p('M20-434C76-436 120-340 96-250C74-262 66-300 60-330C50-352 34-360 10-362Z', '#d6cdb8')) + l('M-60-196C-108-210-116-250-92-290', '#5470ae', 28) + l('M60-196C108-210 116-250 92-290', '#7f9be0', 28) + e(-92, -294, 17, 17, '#edc6a2') + e(92, -294, 17, 17, '#edc6a2')) +
      // a da carta de reclamação
      poe(212, 0, .92, G(manto(232, 80, '#c98a4a') + p('M0-264C24-264 41-250 40-232C68-158 80-30 80 0C40 10 12 12 0 12Z', '#935c2e')) + poe(0, -298, .94, cabeca('#8a5a3c', '#6b4230', 'meio', 'reta') + G(p('M-64 4C-78-74-40-104 0-102C40-104 78-74 64 4C54-36 32-52 0-52C-32-52-54-36-64 4Z', '#2b1c22') + e(0, -112, 36, 26, '#2b1c22')) + l('M-42 0A18 18 0 1 0-6 0A18 18 0 1 0-42 0M6 0A18 18 0 1 0 42 0A18 18 0 1 0 6 0M-6 0H6', '#e8bd68', 5)) + l('M-58-190C-90-150-70-124-30-124', '#935c2e', 28) + l('M58-190C92-150 70-124 34-124', '#c98a4a', 28) + G(p('M-52-182L56-170L46-70L-60-84Z', '#fff6e0')) + [-158, -138, -118, -98].map((y, i) => l(`M-38 ${y}L${i === 3 ? 4 : 36} ${y + 9}`, '#7a6a6a', 5)).join('') + e(-54, -126, 14, 14, '#8a5a3c') + e(50, -118, 14, 14, '#8a5a3c')) +
      // a da vassoura, no meio e à frente
      `<g transform="translate(0 86)">${l('M126-84L168-520', '#b98a4a', 15) + G(p('M128-520L214-512L236-640C200-664 156-668 122-652Z', '#e6b45c') + p('M172-516L214-512L236-640C216-654 198-658 180-660Z', '#b98435')) + l('M132-538L212-530', '#c4574a', 9)}</g>` +
      poe(0, 4, 1.12, G(manto(250, 98, '#d983a6') + p('M0-284C28-284 50-268 49-250C84-168 98-30 98 0C50 12 14 14 0 14Z', '#a5537c')) + l('M0-262V6', '#f6efdc', 9) + [[-46, -120], [48, -96], [-58, -48], [30, -190], [58, -30]].map(([x, y]) => e(x, y, 8, 8, '#f6d5e2')).join('') + l('M-66-214C-104-160-84-120-44-122', '#a5537c', 32) + e(-42, -122, 18, 18, '#c98f68') + l('M66-214C120-206 132-224 122-254', '#d983a6', 32) + e(121, -262, 19, 19, '#c98f68') + poe(0, -318, 1.02, cabeca('#c98f68', '#a26d4e', 'bravos', 'aberta') + bobes('#7fd6c0', '#4a9c8c')) ) +
      // pantufas
      G(e(-34, 4, 34, 15, '#7fd6c0') + e(38, 4, 34, 15, '#7fd6c0')); },
  // a cidade inteira, em degraus, com lanternas; na frente quem faltou uma vez e desta vez veio
  cidade: () => { const c = { b: '#8d78c4', lo: '#151538', rim: '#fff0cc', glow: '#ffd68a' };
    const PELES = [['#edc6a2', '#d0a07c'], ['#8a5a3c', '#6b4230'], ['#c98f68', '#a26d4e'], ['#e8c9a6', '#caa27f'], ['#6b4230', '#523021']];
    const ROUPAS = [['#c4574a', '#8d3440'], ['#5fa9d8', '#36719f'], ['#e6b45c', '#b07a30'], ['#5fb384', '#2f6d52'], ['#cf95ff', '#8d5cc0'], ['#d983a6', '#a5537c'], ['#7f9be0', '#5470ae']];
    const cabelo = (k, i) => [G(p('M-64 2C-74-74-34-92 0-90C36-92 74-72 64 2C54-34 34-46 0-44C-34-46-54-34-64 2Z', k)), G(p('M-66 6C-80-80-40-104 0-102C40-104 80-80 66 6C56-34 30-52 0-52C-30-52-56-34-66 6Z', k) + e(0, -108, 30, 24, k)), G(p('M-54-46C-52-112-36-120 0-120C36-120 52-112 54-46Z', k) + p('M-92-48C-40-68 40-68 92-48C60-26-60-26-92-48Z', k)), G(p('M-62-10C-70-70-34-86 0-86C34-86 70-70 62-10C40-52-40-52-62-10Z', k) + e(-62, 10, 18, 40, k) + e(62, 10, 18, 40, k))][i % 4];
    const gente = (i, o, b) => { const [pele, sombra] = PELES[i % 5], [k, k2] = ROUPAS[(i * 3) % 7]; return G(manto(190, 74, k) + p('M0-216C20-216 38-204 37-190C64-130 74-30 74 0C36 10 12 12 0 12Z', k2)) + poe(0, -250, .96, cabeca(pele, sombra, o, b) + cabelo(['#22151c', '#c8642e', '#8e9aa0', '#5b2f22', '#e6b45c'][(i * 2) % 5], i)); };
    const lanterna = (x, y, k) => l(`M${x} ${y - 40}V${y - 24}`, '#6b4424', 5) + brilho(x, y, 44, k, .8) + G(e(x, y, 22, 26, k)) + e(x, y, 10, 17, '#fff6d6');
    const fila = (n, y, s, passo, de, escuro) => Array.from({ length: n }, (_, i) => poe((i - (n - 1) / 2) * passo, y + (i % 2 ? 6 : 0), s, gente(i + de, ['abertos', 'abertos', 'meio', 'sono'][(i + de) % 4], ['sorriso', 'aberta', 'aberta', 'sorriso'][(i + de) % 4]))).join('') + (escuro ? '' : '');
    return gd(c) + brilho(0, -290, 260, c.glow, .5) +
      // cordão de lanternas
      l('M-330-560C-200-470 200-470 330-560', '#d8c79a', 5) + [[-262, -496], [-160, -466], [-54, -452], [54, -452], [160, -466], [262, -496]].map(([x, y], i) => lanterna(x, y + 26, ['#ffb35c', '#ff8f7a', '#9ff0c8'][i % 3])).join('') +
      `<g opacity=".78">${fila(7, -190, .56, 92, 0)}</g>` + `<g opacity=".92">${fila(6, -98, .7, 108, 3)}</g>` + fila(5, 4, .88, 128, 6) +
      // o menino que ouviu a panela cair, no colo de ninguém, com a panela
      poe(62, 10, .62, G(manto(130, 62, '#f6efdc') + p('M0-156C16-156 32-144 31-130C54-90 62-20 62 0C30 8 8 10 0 10Z', '#cfc4a4')) + poe(0, -188, 1, cabeca('#c98f68', '#a26d4e', 'abertos', 'aberta') + G(p('M-70-34C-70-104-40-116 0-116C40-116 70-104 70-34Z', '#9aa8b0') + p('M0-116C40-116 70-104 70-34H0Z', '#66767e') + p('M-82-40H82V-24H-82Z', '#c6d2d8') + p('M80-44H150V-28H80Z', '#51606a'))) + l('M46-110C80-120 92-150 96-176', '#f6efdc', 22) + l('M98-180L70-246', '#b98a4a', 10) + G(e(66, -258, 14, 20, '#b98a4a'))); },
});

/** Duas plateias dividindo o mesmo palco: a primeira à esquerda. Cada uma guarda as próprias cores. */
module.exports = (x) => {
  const uma = sozinhas(x);
  const soUma = (id, n) => uma[id]().replaceAll('id="bd"', `id="bd${n}"`).replaceAll('url(#bd)', `url(#bd${n})`);
  const DUPLAS = [
    ['madrugada', 'vizinhos'], ['criancas', 'sineiros'], ['madrugada', 'companhia'], ['sineiros', 'cidade'], ['companhia', 'vizinhos'], ['madrugada', 'criancas'],
    ['sineiros', 'vizinhos'], ['madrugada', 'cidade'], ['companhia', 'criancas'], ['madrugada', 'sineiros'], ['criancas', 'vizinhos'], ['companhia', 'sineiros'], ['criancas', 'cidade'],
  ];
  return { ...uma, ...Object.fromEntries(DUPLAS.map(([a, b]) => [`${a}-${b}`, () => poe(168, -10, .64, soUma(b, 2)) + poe(-168, 6, .64, soUma(a, 1))])) };
};
module.exports.pecas = { poe, olhos, cabeca, manto, touca, vela, sino };
