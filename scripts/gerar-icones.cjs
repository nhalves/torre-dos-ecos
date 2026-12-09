// Gera os ícones PNG do PWA a partir dos SVGs em public/ (rodar: node scripts/gerar-icones.cjs).
// Usa o Chromium do Playwright, se estiver instalado.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const pub = path.join(__dirname, '..', 'public');
const alvos = [
  { svg: 'icon.svg', png: 'icon-192.png', tam: 192 },
  { svg: 'icon.svg', png: 'icon-512.png', tam: 512 },
  { svg: 'icon-maskable.svg', png: 'icon-maskable-512.png', tam: 512 },
  { svg: 'icon-maskable.svg', png: 'apple-touch-icon.png', tam: 180 },
];

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  for (const a of alvos) {
    const svg = fs.readFileSync(path.join(pub, a.svg), 'utf8');
    await pagina.setViewportSize({ width: a.tam, height: a.tam });
    await pagina.setContent(
      `<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${a.tam}" height="${a.tam}" `)}</body></html>`,
    );
    await pagina.screenshot({ path: path.join(pub, a.png), omitBackground: true, clip: { x: 0, y: 0, width: a.tam, height: a.tam } });
    console.log('gerado', a.png);
  }
  await navegador.close();
})();
