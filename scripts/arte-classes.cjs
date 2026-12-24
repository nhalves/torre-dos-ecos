// Roupas das doze classes: silhuetas de costas, ~120 de altura, origem no pé, como os heróis de base.
// c = cor do herói. Cada entrada: [x do pé na figura, x do pé no rosto, desenho].
const OURO = '#e8bd68', OURO2 = '#fbe3a2', ACO = '#dfeae4', PRETO = '#0c1414', SOMBRA = '#17282a', PAU = '#8a6a3a';
const estrela = (x, y, r, f) => `<path d="M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z" fill="${f}"/>`;
const caco = (x, y, w, h, a, f) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 ${-h}L${w} ${-h * 0.2}L${w * 0.3} ${h}L${-w} ${h * 0.1}Z" fill="${f}"/>`;
const sino = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-13 14C-13-6-8-13 0-13C8-13 13-6 13 14L18 20H-18Z" fill="${OURO}"/><path d="M-13 14C-13-6-8-13 0-13C-4-6-6 4-6 14Z" fill="${OURO2}"/><circle cy="23" r="4.5" fill="#6b4717"/></g>`;

module.exports = {
  // capa curta, dragonas e o quepe de quem puxa a marcha
  capita: [126, 80, (c) => `<path d="M-24 0C-30-40-26-66-18-80C-8-90 8-90 18-80C28-62 32-34 27 0L12 3L4-8L-6 3Z" fill="${PRETO}"/>
<path d="M-18-82C-30-56-40-34-44-14L-30-18L-24-8L-10-15L0-6L12-15L24-8L30-20L40-14C38-36 30-58 18-82C6-76-6-76-18-82Z" fill="${c}"/><path d="M-4-78C-8-52-10-32-10-15L0-6L12-15C10-34 8-54 4-78Z" fill="#b8452f"/>
<path d="M-44-14L-30-18L-24-8L-10-15L0-6L12-15L24-8L30-20L40-14" fill="none" stroke="${OURO}" stroke-width="3"/>
<path d="M-32-70C-32-82-20-86-12-82L-14-70Z M32-70C32-82 20-86 12-82L14-70Z" fill="${OURO}"/><path d="M-32-70V-61M-27-70V-60M-22-70V-60M-17-70V-61M32-70V-61M27-70V-60M22-70V-60M17-70V-61" stroke="${OURO2}" stroke-width="2.4"/>
<path d="M-9-96C-16-84-12-72-4-66C-6-76 2-84 6-94Z" fill="${c}"/><circle cy="-94" r="12" fill="${PRETO}"/><path d="M-13-97L-15-118C-6-124 6-124 15-118L13-97C6-93-6-93-13-97Z" fill="#8f2f22"/><path d="M-14-103C-6-99 6-99 14-103L13-97C6-93-6-93-13-97Z" fill="${OURO}"/>
<path d="M4-120C0-136 12-146 22-140C16-136 14-128 12-118Z" fill="${OURO2}"/>
<path d="M38-10L64-106L72-122L73-102L46-7Z" fill="${ACO}"/><path d="M33-25L54-18" stroke="${OURO}" stroke-width="6"/><path d="M41-14C50-10 48-2 58-1C50 5 40 2 38-6Z" fill="${c}"/>`],
  // escudo redondo de tambor nas costas, elmo e lança
  sentinela: [146, 98, (c) => `<path d="M-28 0C-34-40-30-68-20-82C-8-92 8-92 20-82C30-64 36-34 31 0L14 3L4-8L-8 3Z" fill="${PRETO}"/>
<path d="M-24-78C-40-72-38-50-30-44L-14-62Z M24-78C40-72 38-50 30-44L14-62Z" fill="#33474a"/><path d="M-24-78C-40-72-38-50-30-44L-27-49C-32-56-32-68-22-74Z M24-78C40-72 38-50 30-44L27-49C32-56 32-68 22-74Z" fill="${ACO}" opacity=".7"/>
<circle cy="-46" r="32" fill="#6b2a1e"/><circle cy="-46" r="32" fill="none" stroke="${OURO}" stroke-width="4"/><circle cy="-46" r="22" fill="#f3dcc0"/><circle cy="-46" r="22" fill="none" stroke="${c}" stroke-width="4"/>
<path d="M0-78V-68M23-69L16-62M32-46H22M23-23L16-30M0-14V-24M-23-23L-16-30M-32-46H-22M-23-69L-16-62" stroke="${OURO2}" stroke-width="3"/><path d="M0-58L10-46L0-34L-10-46Z" fill="${c}"/>
<path d="M-14-90C-16-114-6-120 0-120C6-120 16-114 14-90C6-84-6-84-14-90Z" fill="#5d7376"/><path d="M-14-90C-16-114-6-120 0-120C-6-112-8-100-7-86Z" fill="${ACO}"/><path d="M-3-126C6-130 10-118 7-104C8-94 6-84 2-76C4-90-2-108-3-126Z" fill="${c}"/>
<path d="M52 2V-122" stroke="${PAU}" stroke-width="4.500"/><path d="M52-146L60-124L52-114L44-124Z" fill="${ACO}"/><path d="M52-112C64-108 62-98 72-96C62-90 54-96 52-102Z" fill="${c}"/>`],
  // chapéu de pena, capa de palco e o arco de cinco cordas
  solista: [162, 110, (c) => `<path d="M-20 0C-24-40-20-70-14-80C-4-88 6-88 14-80C22-60 24-30 20 0L6 2L0-10L-8 2Z" fill="${PRETO}"/>
<path d="M-15-82C-26-56-32-30-34-6C-18 2-10-6 0-2C10-8 20 2 32-6C30-32 24-58 15-82C6-76-6-76-15-82Z" fill="#3f6b38"/><path d="M-15-82C-26-56-32-30-34-6C-27-3-22-3-17-4C-14-30-12-56-6-78Z" fill="${c}"/><path d="M-34-6C-18 2-10-6 0-2C10-8 20 2 32-6" fill="none" stroke="${OURO}" stroke-width="3"/>
<circle cy="-92" r="11" fill="${PRETO}"/><path d="M-32-98C-18-108 18-108 34-96C20-90-18-88-32-98Z" fill="${c}"/><path d="M-15-101C-14-118-4-122 4-118C12-116 15-108 15-100C6-96-8-96-15-101Z" fill="${c}"/><path d="M-15-101C-6-97 8-97 15-100L15-105C6-101-6-101-15-106Z" fill="${OURO}"/>
<path d="M10-104C20-122 34-134 50-134C46-122 34-108 14-101Z" fill="#f6f1d8"/><path d="M11-102C22-116 34-126 48-133" stroke="${c}" stroke-width="1.6" fill="none"/>
<path d="M-36-6C-74-40-72-86-32-122" fill="none" stroke="${OURO}" stroke-width="7"/><path d="M-36-6C-70-40-68-86-32-122" fill="none" stroke="${OURO2}" stroke-width="2"/><path d="M-36-8L-32-120M-44-15L-41-111M-52-26L-49-101M-58-40L-56-88" stroke="#f2fbf4" stroke-width="1.5"/><circle cx="-32" cy="-123" r="5" fill="${OURO2}"/><circle cx="-36" cy="-5" r="5" fill="${OURO2}"/>`],
  // manto rasgado de folhas, aljava cheia e o arco preso nas costas
  batedor: [146, 98, (c) => `<path d="M-20 0C-24-40-20-70-14-80C-4-88 6-88 14-80C22-60 24-30 20 0L6 2L0-10L-8 2Z" fill="${PRETO}"/>
<path d="M-17-84C-32-60-38-34-44-2L-34-10L-28 4L-18-8L-8 5L0-7L9 5L18-8L28 4L34-10L44-4C38-36 30-62 17-84Z" fill="#2c4a2b"/>
<path d="M-17-84C-32-60-38-34-44-2L-34-10L-28 4C-26-28-20-56-8-80Z" fill="#4f7a40"/><path d="M-30-40L-20-34L-26-24Z M-4-30L6-24L-2-14Z M16-44L26-36L18-28Z M4-60L13-55L6-47Z M-18-62L-9-57L-16-49Z" fill="${c}"/>
<path d="M12-66L34-104M18-62L42-98M6-70L25-110M22-56L48-90" stroke="#b9cfc6" stroke-width="2.6"/><path d="M34-104L30-114L40-110Z M42-98L40-109L50-104Z M25-110L20-120L31-117Z M48-90L48-101L57-94Z" fill="#f3f7ee"/>
<path d="M4-74L24-52L8-22L-10-44Z" fill="#6d4a26"/><path d="M4-74L24-52L20-45L0-67Z" fill="${OURO}"/>
<path d="M-19-82C-24-116-4-132 4-132C18-122 24-98 18-80C6-72-10-72-19-82Z" fill="${c}"/><path d="M-19-82C-24-116-4-132 4-132C-6-116-8-96-6-76C-12-76-16-78-19-82Z" fill="#c2e39a"/>
<path d="M-48-104C-64-66-52-24-14-2" fill="none" stroke="#a87a3c" stroke-width="5"/><path d="M-48-104L-14-2" stroke="#e8f3ee" stroke-width="1.5"/>`],
  // chapéu de vidro lapidado e cacos que giram em volta
  vidreira: [142, 94, (c) => `<path d="M-30 2C-26-40-20-68-12-82C-4-88 6-88 12-82C22-62 28-34 34 2C10 8-10 8-30 2Z" fill="#101a1f"/>
<path d="M-30 2L-20-34L-8 4Z M34 2L22-34L10 5Z M-8 4L2-46L10 5Z" fill="#2f7f95"/><path d="M-30 2L-20-34L-18 3Z M-8 4L2-46L1 5Z M34 2L22-34L23 4Z" fill="${c}"/>
<path d="M-34-88L-8-98L10-97L32-88L8-83L-10-83Z" fill="#3f97ad"/><path d="M-34-88L-8-98L-10-83Z" fill="#d8f7fb"/><path d="M-13-96L-6-122L14-146L12-122L15-95L2-90Z" fill="${c}"/><path d="M-13-96L-6-122L2-90Z" fill="#e6fbfd"/><path d="M-6-122L14-146L4-116L2-90Z" fill="#9fe2ee"/><path d="M12-122L15-95L2-90L4-116Z" fill="#3f97ad"/>
<path d="M44 2L42-92" stroke="#6f8f9a" stroke-width="5"/><circle cx="42" cy="-114" r="24" fill="${c}" opacity=".5" filter="url(#b10)"/><path d="M42-140L56-118L48-92L36-92L28-116Z" fill="${c}"/><path d="M42-140L28-116L42-112Z" fill="#fff"/><path d="M42-112L36-92L28-116Z" fill="#bdeff6"/><path d="M42-140L56-118L42-112Z" fill="#dcf9fc"/>
${caco(-50, -58, 7, 15, 18, '#d8f7fb')}${caco(-60, -92, 5, 11, -24, c)}${caco(-44, -118, 5, 10, 34, '#d8f7fb')}${caco(-56, -24, 5, 11, 50, c)}${caco(66, -56, 5, 12, -18, '#d8f7fb')}${caco(62, -22, 4, 9, 30, c)}`],
  // chapéu alto de estrelas, manto de constelação e a lua no cajado
  arcanista: [142, 94, (c) => `<path d="M-34 3C-30-42-22-70-13-84C-4-90 6-90 13-84C24-64 32-36 38 3C12 10-10 10-34 3Z" fill="#16243f"/><path d="M-13-84C-22-70-30-42-34 3C-28 5-24 6-19 6C-18-28-12-58-4-86Z" fill="#2c4a7c"/>
<path d="M-18-12L-8-38L8-30L18-54L4-66" fill="none" stroke="${c}" stroke-width="1.6"/>${estrela(-18, -12, 6, '#fff')}${estrela(-8, -38, 5, c)}${estrela(8, -30, 7, '#fff')}${estrela(18, -54, 5, c)}${estrela(4, -66, 5, '#fff')}${estrela(22, -10, 4, c)}
<path d="M-34 3C-10 10 12 10 38 3" fill="none" stroke="${OURO}" stroke-width="3.500"/>
<path d="M-36-86C-12-98 14-98 36-86C20-80-18-80-36-86Z" fill="#2c4a7c"/><path d="M-16-91C-14-112-10-128 0-136C8-143 20-142 27-130C20-131 15-127 14-119C14-108 15-100 16-91C6-86-8-86-16-91Z" fill="${c}"/><path d="M-16-91C-14-112-10-128 0-136C4-139 8-140 12-140C0-128-4-108-4-88C-9-88-13-89-16-91Z" fill="#c9f3fa"/><path d="M-16-91C-6-86 8-86 16-91L16-97C8-92-6-92-15-97Z" fill="${OURO}"/>${estrela(6, -108, 6, '#fff')}
<path d="M48 2V-96" stroke="${PAU}" stroke-width="5"/><circle cx="50" cy="-114" r="24" fill="${c}" opacity=".5" filter="url(#b10)"/><path d="M58-134A22 22 0 1 0 66-102A17 17 0 1 1 58-134Z" fill="${OURO2}"/>${estrela(60, -117, 8, '#fff')}
<g transform="translate(-50 -62) rotate(-10)"><path d="M0-12C-8-18-16-18-22-15V11C-16 8-8 8 0 14C8 8 14 8 20 11V-15C14-18 8-18 0-12Z" fill="#f4ead0"/><path d="M0-12V14" stroke="${PAU}" stroke-width="2"/><path d="M-17-8H-6M-17-2H-6M6-8H15M6-2H15" stroke="#7a8fae" stroke-width="2"/></g>`],
  // tubos de órgão nas costas e a batuta erguida
  mestre: [150, 100, (c) => `<path d="M-30 2C-32-44-26-70-18-80C-6-88 8-88 18-80C28-64 34-40 30 2C10 7-10 7-30 2Z" fill="#141c1c"/>
${[[-36, -96, 9], [-25, -112, 10], [-13, -126, 11], [13, -126, 11], [25, -112, 10], [36, -96, 9]].map(([x, y, w]) => `<path d="M${x - w / 2}-26V${y}H${x + w / 2}V-26L${x}-18Z" fill="#b98a3c"/><path d="M${x - w / 2}-26V${y}H${x - w / 2 + 4}V-22Z" fill="${OURO2}"/><path d="M${x - w / 2} ${y + 13}H${x + w / 2}L${x} ${y + 20}Z" fill="#3a2812"/>`).join('')}
<path d="M-42-44C-20-36 20-36 42-44V-34C20-26-20-26-42-34Z" fill="#7a4a1e"/><path d="M-42-44C-20-36 20-36 42-44" fill="none" stroke="${OURO2}" stroke-width="2.500"/>
<path d="M-7-84H7V3H-7Z" fill="${c}"/><path d="M-7-26H7M-7-20H7M-7-14H7M-7-8H7" stroke="#8a5f22" stroke-width="1.300"/><circle cx="-2" cy="-17" r="3" fill="#5a3a12"/><circle cx="3" cy="-11" r="3" fill="#5a3a12"/>
<circle cy="-94" r="13" fill="#17201f"/><path d="M-13-96C-14-112 14-112 13-96C6-101-6-101-13-96Z" fill="#cfc7b4"/>
<path d="M28-66C42-70 50-84 54-96L60-93C56-76 46-60 32-54Z" fill="#141c1c"/><path d="M55-90L74-132" stroke="#fff" stroke-width="3.500"/><circle cx="56" cy="-92" r="5" fill="${OURO}"/>`],
  // capuz, auréola grande e o cajado de três sinos
  capelao: [162, 110, (c) => `<circle cy="-98" r="32" fill="${c}" opacity=".35" filter="url(#b10)"/><circle cy="-98" r="30" fill="none" stroke="${c}" stroke-width="3.500"/>${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${(34 * Math.cos(a)).toFixed(1)} ${(-98 + 34 * Math.sin(a)).toFixed(1)}L${((i % 2 ? 39 : 44) * Math.cos(a)).toFixed(1)} ${(-98 + (i % 2 ? 39 : 44) * Math.sin(a)).toFixed(1)}" stroke="${OURO2}" stroke-width="2.600"/>`; }).join('')}
<path d="M-36 3C-38-44-30-72-19-83C-6-90 8-90 19-83C30-66 40-40 36 3C12 9-12 9-36 3Z" fill="#efe3c6"/><path d="M8-86C14-60 16-30 14 6C22 6 30 5 36 3C40-40 30-66 19-83Z" fill="#b9a47c"/><path d="M-9-84H9V6H-9Z" fill="#8a5f22"/><path d="M-6-84H6V6H-6Z" fill="${OURO}"/>${sino(0, -46, 0.42)}
<path d="M-36 3C-12 9 12 9 36 3" fill="none" stroke="${OURO}" stroke-width="4"/>
<path d="M-20-80C-24-108-8-120 0-120C10-120 24-106 20-80C8-72-8-72-20-80Z" fill="#e0d0a8"/><path d="M-20-80C-24-108-8-120 0-120C-8-108-10-92-8-75C-13-76-17-78-20-80Z" fill="#fff6dd"/>
<path d="M-52 2V-124" stroke="${PAU}" stroke-width="5"/><path d="M-74-112C-66-128-38-128-30-112" fill="none" stroke="${OURO}" stroke-width="4"/>${sino(-52, -122, 0.72)}${sino(-73, -98, 0.6)}${sino(-31, -98, 0.6)}`],
  // capuz de gato, cachecol de duas pontas e leque de adagas
  gatuna: [140, 94, (c) => `<path d="M-20 0C-30-30-24-60-16-72C-6-80 8-80 16-72C24-56 26-26 18 0L8 2L0-14L-10 2Z" fill="#0b1213"/><path d="M-23-34C-8-28 8-28 23-34V-26C8-20-8-20-23-26Z" fill="${OURO}"/><path d="M10-28C20-24 24-14 20-6C12-4 6-12 6-22Z" fill="#7a4a1e"/>
<path d="M-16-76C-20-92-18-100-15-106L-17-126L-5-114C-2-115 4-115 7-114L19-126L17-104C20-96 20-86 16-76C4-69-6-69-16-76Z" fill="#23323a"/><path d="M-15-106L-17-126L-5-114C-9-112-13-109-15-106Z M7-114L19-126L17-104C14-109 11-112 7-114Z" fill="${c}"/>
<path d="M-15-74C0-63 13-65 17-76C38-74 50-92 72-84C58-78 52-58 30-60C20-60 12-58 6-60Z" fill="${c}"/><path d="M8-62C30-58 40-44 66-46C52-34 34-36 18-46Z" fill="#a84a7c"/>
<path d="M-20-34L-34-50L-30-54L-16-40Z" fill="#0b1213"/><path d="M-32-50L-68-66L-36-44Z M-33-53L-58-88L-28-56Z M-29-55L-38-98L-24-54Z" fill="#eef7f3"/><path d="M-38-50L-24-60" stroke="${OURO}" stroke-width="4"/>
<path d="M22-30L36-24L34-19L20-22Z" fill="#0b1213"/><path d="M35-24L66-14L34-18Z" fill="#eef7f3"/><path d="M36-28L33-14" stroke="${OURO}" stroke-width="4"/>`],
  // casaco comprido, chapéu de aba e a mochila que tilinta
  negociante: [146, 98, (c) => `<path d="M-20 0C-30-30-24-60-16-72C-6-80 8-80 16-72C24-56 26-26 18 0L8 2L0-14L-10 2Z" fill="#0b1213"/>
<path d="M-17-78C-30-54-34-28-38 0L-6 4L0-16L6 4L38 0C34-30 30-56 17-78C6-72-6-72-17-78Z" fill="#7d2f5c"/><path d="M-17-78C-30-54-34-28-38 0L-20 2C-20-26-16-54-7-75Z" fill="${c}"/><path d="M-38 0L-6 4L0-16L6 4L38 0" fill="none" stroke="${OURO}" stroke-width="3.500"/>
<path d="M-24-68C-28-44-28-30-24-20C-8-14 8-14 24-20C28-30 28-44 24-68C8-74-8-74-24-68Z" fill="#7a4a1e"/><path d="M-24-68C-28-44-28-30-24-20C-19-18-16-17-12-17C-15-34-15-52-12-71Z" fill="#a86d30"/><path d="M-26-48C-8-42 8-42 26-48V-41C8-35-8-35-26-41Z" fill="#3f240e"/><circle cy="-42" r="6" fill="${OURO2}"/>
<path d="M-27-80C-27-88 27-88 27-80C27-72-27-72-27-80Z" fill="#e8d3b0"/><path d="M-27-80C-27-86-19-86-19-80C-19-74-27-74-27-80Z" fill="${c}"/>
<circle cy="-97" r="11" fill="#0b1213"/><path d="M-31-101C-16-110 16-110 31-101C16-94-16-94-31-101Z" fill="#4a1d38"/><path d="M-14-104L-12-126C-4-130 6-130 13-126L14-104C6-100-6-100-14-104Z" fill="#7d2f5c"/><path d="M-14-104C-6-100 6-100 14-104L14-111C6-107-6-107-13-111Z" fill="${OURO}"/>
<path d="M48 2V-88" stroke="${PAU}" stroke-width="4.500"/><path d="M28-92C40-100 56-100 68-92" fill="none" stroke="${OURO}" stroke-width="3.500"/><circle cx="48" cy="-99" r="5" fill="${OURO2}"/><path d="M29-92L20-68M29-92L38-68M67-92L58-74M67-92L76-74" stroke="${OURO2}" stroke-width="1.500"/><path d="M18-68H40C38-58 20-58 18-68Z M56-74H78C76-64 58-64 56-74Z" fill="${OURO}"/><circle cx="25" cy="-71" r="4" fill="${OURO2}"/><circle cx="32" cy="-72" r="4" fill="${OURO2}"/>`],
  // trombeta comprida com flâmula, elmo de asas e capa aberta
  arauto: [128, 80, (c) => `<path d="M-28 0C-34-44-30-76-20-90C-6-98 8-98 20-90C30-72 34-40 28 0L10 3L2-10L-10 3Z" fill="#131b1e"/>
<path d="M-18-88C-34-60-44-30-46-2L-30-10L-20 2L-4-40L14 2L26-10L42-2C40-30 32-62 18-88C6-82-6-82-18-88Z" fill="${c}"/><path d="M-18-88C-34-60-44-30-46-2L-30-10C-28-36-20-64-8-84Z" fill="#bcd3e8"/><path d="M-46-2L-30-10L-20 2L-4-40L14 2L26-10L42-2" fill="none" stroke="${OURO}" stroke-width="3"/>
<circle cy="-104" r="13" fill="#d9e2dc"/><path d="M-13-106C-6-101 6-101 13-106V-99C6-94-6-94-13-99Z" fill="${OURO}"/><path d="M-11-108C-26-112-34-126-32-140C-24-130-14-130-9-118Z M11-108C26-112 34-126 32-140C24-130 14-130 9-118Z" fill="#fff"/><path d="M-11-108C-20-112-26-118-29-128C-22-122-14-122-10-114Z M11-108C20-112 26-118 29-128C22-122 14-122 10-114Z" fill="#a9bfce"/>
<path d="M22-78C34-78 40-84 44-92L50-88C46-74 36-66 24-66Z" fill="#131b1e"/><path d="M36-78L74-124" stroke="${OURO}" stroke-width="5.500"/><path d="M70-114L68-136L90-128L80-112Z" fill="${OURO}"/><path d="M68-136C76-140 88-136 90-128" fill="none" stroke="${OURO2}" stroke-width="4"/>
<path d="M44-87L66-114L74-72L64-76L56-58Z" fill="${c}"/><path d="M44-87L66-114L68-104L50-78Z" fill="${OURO2}"/>`],
  // a bandeira do grupo, coroa de aço e o escudo nas costas
  estandarte: [122, 78, (c) => `<path d="M46 4V-142" stroke="${PAU}" stroke-width="5.500"/><path d="M46-138C62-146 74-126 92-134V-58C76-50 64-70 46-62Z" fill="${c}"/><path d="M46-138C54-142 60-139 66-135V-60C60-64 54-66 46-62Z" fill="#a9c6e2"/><path d="M46-62C64-70 76-50 92-58" fill="none" stroke="${OURO}" stroke-width="4"/>${`<g transform="translate(70 -98)">${sino(0, -2, 0.85)}</g>`}<path d="M46-156L52-144L46-136L40-144Z" fill="${OURO2}"/>
<path d="M-28 0C-34-44-30-76-20-90C-6-98 8-98 20-90C30-72 34-40 28 0L10 3L2-10L-10 3Z" fill="#131b1e"/><path d="M-20-90C-36-60-44-26-42 3C-14 9 14 9 38 3C40-26 34-62 20-90C6-84-6-84-20-90Z" fill="#4f7396"/><path d="M-20-90C-36-60-44-26-42 3C-36 5-31 6-26 6C-26-28-20-60-8-86Z" fill="${c}"/><path d="M-42 3C-14 9 14 9 38 3" fill="none" stroke="${OURO}" stroke-width="4"/>
<path d="M-30-88C-38-80-36-68-28-64L-12-76Z M30-88C38-80 36-68 28-64L12-76Z" fill="#d9e2dc"/>
<path d="M-24-72C-14-68-6-72 0-78C6-72 14-68 24-72C24-42 14-24 0-16C-14-24-24-42-24-72Z" fill="#c99a4b"/><path d="M-17-65C-10-63-4-66 0-70V-25C-10-32-17-44-17-65Z" fill="${OURO2}"/>
<circle cy="-105" r="13" fill="#d9e2dc"/><path d="M-15-106L-17-126L-8-117L0-130L8-117L17-126L15-106C6-101-6-101-15-106Z" fill="${OURO}"/><path d="M-15-106L-17-126L-8-117L-6-103C-9-104-12-105-15-106Z" fill="${OURO2}"/>
<path d="M26-70C38-66 44-66 50-72L52-64C44-56 34-54 26-58Z" fill="#131b1e"/>`],
};
