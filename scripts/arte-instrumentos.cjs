// Os seis instrumentos definitivos. Origem no meio, ~120 de altura: servem soltos (ficha, cerimônia) e nas costas do herói.
const { p, l, e } = require('./arte-tracos.cjs');
const O = '#e8bd68', O2 = '#fbe3a2', O3 = '#9a6424', PAU = '#7a4524', PAU2 = '#4a2612', CREME = '#f7e9cf';
module.exports = {
  // tambor com nomes riscados, cordas em V e as duas baquetas
  bruna: () => p('M-54-26V30C-54 54 54 54 54 30V-26Z', '#b5402c') + p('M-54-26V30C-54 40-40 46-24 48V-20Z', '#e2694a') +
    l('M-52-12L-34 42L-16-4L2 48L20-4L38 42L52-12', CREME, 4) + p('M-57-34H57V-20C57 0-57 0-57-20Z', O3) + p('M-57 26C-57 48 57 48 57 26V38C57 60-57 60-57 38Z', O) +
    e(0, -34, 57, 20, O) + e(0, -35, 48, 15, CREME) + l('M-26-38H-8M-20-31H6M10-40H26M14-32H30', '#b58d64', 2.6) +
    l('M-40-70L12-34M44-72L-6-38', PAU, 6) + e(-42, -71, 7, 7, O2) + e(46, -73, 7, 7, O2),
  // harpa de pé, com o arco de Ravi formando a curva da frente
  ravi: () => p('M-36 58L34 58L40 44L-24 44Z', PAU2) + l('M-30 48V-62', O, 10) + l('M-33 48V-62', O2, 3) + l('M-30-62C-10-84 10-50 46-66', O, 11) + l('M-30-64C-10-86 10-52 46-68', O2, 3) +
    l('M46-66C52-14 36 28 14 46', '#5c9a4a', 12) + l('M42-62C48-14 32 24 10 42', '#a8e07c', 4) + [-18, -6, 6, 18, 30].map((x, i) => l(`M${x} ${-66 + [2, 8, 8, 4, 1][i]}V${[42, 42, 40, 32, 14][i]}`, '#f4fff0', 2.2)).join('') +
    e(-30, -68, 9, 9, O2) + e(48, -68, 8, 8, '#a8e07c') + p('M-30 6C-46-4-46-22-30-28C-16-20-16-4-30 6Z', '#5c9a4a'),
  // taças de vidro encaixadas num eixo, do grave ao agudo, com água brilhando
  lucia: () => p('M-60 36H60L52 54H-52Z', PAU) + p('M-60 36H60L58 42H-58Z', O) + l('M-62 0H62', O, 6) +
    [[-42, 34], [-22, 29], [-4, 24], [12, 20], [26, 16], [38, 12]].map(([x, r], i) => e(x, 0, r * .44, r, ['#2f86a5', '#3b9bb8', '#4db3cb', '#69c7da', '#8edbe7', '#b6edf3'][i]) + e(x - r * .12, -r * .16, r * .26, r * .74, '#e4fbff', 'opacity=".75"')).join('') +
    l('M-56 34V4M56 34V4', O, 6) + e(64, 0, 8, 8, O2) + l('M64 0V22', O, 5) + e(64, 26, 6, 6, '#e2694a') + p('M-10-44L-4-58L2-44L16-38L2-32L-4-18L-10-32L-24-38Z', '#fff', 'opacity=".95"'),
  // órgão portátil: tubos em leque, caixa e teclado
  tome: () => [[-42, -34, 12], [-28, -52, 13], [-13, -66, 14], [4, -74, 15], [21, -62, 14], [36, -46, 13]].map(([x, y, w]) => p(`M${x - w / 2} 24V${y}H${x + w / 2}V24Z`, O) + p(`M${x - w / 2} 24V${y}H${x - w / 2 + w * .36}V24Z`, O2) + e(x, y, w / 2, 3.4, O3) + p(`M${x - w / 2} 2H${x + w / 2}L${x} 14Z`, PAU2)).join('') +
    p('M-54 18H50V56H-54Z', PAU) + p('M-54 18H50V26H-54Z', '#a86d30') + p('M-46 34H42V48H-46Z', CREME) + l('M-35 34V48M-24 34V48M-13 34V48M-2 34V48M9 34V48M20 34V48M31 34V48', '#8a6a4a', 1.8) + p('M-38 34H-32V42H-38ZM-27 34H-21V42H-27ZM-5 34H1V42H-5ZM6 34H12V42H6ZM28 34H34V42H28Z', '#1a1210') +
    p('M50 24L64 16V60L50 52Z', '#8f2f22') + l('M54 24V52M59 20V56', '#5a1a14', 2.4),
  // trombeta com o sol nascendo na campana e flâmula azul
  icaro: () => `<g transform="rotate(-28)">${p('M-34 6L-34 52L-20 42L-6 54L8 42L20 52V6Z', '#5f86aa') + p('M-34 6L-34 52L-20 42V6Z', '#bcd6ec') + e(-4, 24, 9, 9, O2) + l('M-62 0H34', O, 9) + l('M-62-2H34', O2, 3) + l('M-34 0C-46-22 12-24 6 0', O, 6) +
    p('M26-7C46-9 58-20 70-34V34C58 20 46 9 26 7Z', O) + p('M26-7C46-9 58-20 70-34V-8C52-4 40-3 26-2Z', O2) + e(70, 0, 11, 34, O3) + e(71, 0, 7, 25, '#ffd98a') + e(-64, 0, 6, 9, O2)}</g>` +
    l('M74-52L84-64M84-34L98-40M58-62L60-78', O2, 5),
  // caixa de música com manivela, rolo furado e correia rosa
  kira: () => l('M-46-26C-40-84 40-84 46-26', '#d879a8', 7) + p('M-52-30H52V38H-52Z', '#6d2f52') + p('M-52-30H-8V38H-52Z', '#a84a7c') + p('M-58-40H58V-28H-58Z', O) + p('M-58-40H0V-34H-58Z', O2) + p('M-56 38H56V50H-56Z', O3) +
    p('M-36-18H36V14H-36Z', CREME) + [[-28, -12], [-16, -4], [-6, -12], [4, 2], [14, -8], [24, 4], [-22, 6], [-4, 8], [28, -12]].map(([x, y]) => p(`M${x - 3} ${y - 2}H${x + 5}V${y + 2}H${x - 3}Z`, '#6d2f52')).join('') +
    l('M-32 26H32', O, 4) + e(-20, 26, 4, 4, O2) + e(0, 26, 4, 4, O2) + e(20, 26, 4, 4, O2) + l('M52 0H72V24', O, 6) + e(72, 28, 7, 7, '#e2694a') + l('M-36 50V64M36 50V64', PAU2, 8),
};
