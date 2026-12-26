// Gera o pacote do itch.io: o mesmo jogo, com caminhos relativos e sem a parte de instalar.
// Uso: node scripts/gerar-itch.mjs [saida.zip]
// Para o CrazyGames, sem links para fora: VITE_SEM_LINKS=1 node scripts/gerar-itch.mjs [saida.zip]
import { execFileSync, execSync } from 'node:child_process';
import { readdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const pasta = 'dist-itch';
const saida = resolve(process.argv[2] ?? 'torre-dos-ecos-itch.zip');
execSync(`npx vite build --outDir ${pasta} --emptyOutDir`, { stdio: 'inherit', env: { ...process.env, VITE_ITCH: '1', BASE_PATH: './' } });

const arquivos = readdirSync(pasta, { recursive: true, withFileTypes: true }).filter((a) => a.isFile()).length;
if (arquivos > 1000) throw new Error(`O itch.io aceita até 1.000 arquivos, e o pacote tem ${arquivos}.`);
rmSync(saida, { force: true });
execFileSync('zip', ['-qr', saida, '.'], { cwd: pasta });
console.log(`${saida}: ${arquivos} arquivos`);
