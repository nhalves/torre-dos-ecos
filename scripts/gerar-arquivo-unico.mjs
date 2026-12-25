// Gera o jogo inteiro em um único HTML, para testar por link sem publicar.
// Uso: node scripts/gerar-arquivo-unico.mjs <saida.html>
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const saida = process.argv[2] ?? 'dist-unico/torre-dos-ecos.html';
execSync('npx vite build', { stdio: 'inherit', env: { ...process.env, VITE_ARQUIVO_UNICO: '1', BASE_PATH: './' } });

const pasta = 'dist-unico/assets/';
const arquivos = readdirSync(pasta);
const juntar = (ext) => arquivos.filter((a) => a.endsWith(ext)).map((a) => readFileSync(pasta + a, 'utf8')).join('\n');
const js = juntar('.js').replaceAll('</script', '<\\/script');
const html = readFileSync('dist-unico/index.html', 'utf8')
  .replace(/\s*<link[^>]*rel="(icon|apple-touch-icon|manifest|stylesheet)"[^>]*>/g, '')
  .replace(/\s*<script[^>]*src=[^>]*><\/script>/g, '')
  .replace('</title>', '</title>\n    <meta name=\"claude:search\" content=\"Torre dos Ecos, jogo idle (incremental) em português, inglês e espanhol: um grupo de heróis sobe uma torre, luta sozinho contra monstros e chefes, e a pessoa toca para ajudar, compra níveis e recomeça mais forte. Cenário subterrâneo verde e escuro com um Rei Sapo gigante. Versão de teste, com câmaras de equipamento guardadas por três guardiões, monstros com manias, proezas de andar, uma mercadora que visita a vila, doze classes para os heróis, refrões, cartas que mudam as regras de cada subida, nove regiões, a fundição do Sino, vinte e quatro relíquias para colecionar e a praça, com torre da semana, ecos de amigos e cartão da subida. Encruzilhadas com portas que mudam as regras e instrumentos guardados por chefes. Uma pauta em que a pessoa escreve a música da luta, e concertos com plateia.\">')
  .replace('</head>', () => `<style>${juntar('.css')}</style></head>`)
  .replace('</body>', () => `<script type="module">${js}</script></body>`);
writeFileSync(saida, html);
console.log(`${saida}: ${(html.length / 1e6).toFixed(1)} MB`);
