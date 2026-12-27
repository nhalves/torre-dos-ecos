import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA, type ManifestOptions } from 'vite-plugin-pwa';
import { idiomas } from './idiomas/vite.mjs';
import { IDIOMAS } from './src/idioma';

/** O que a página publicada pode carregar: só o que vem do próprio endereço. O GitHub Pages não deixa mandar cabeçalhos, então vai em <meta>. */
const POLITICA = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'", // estilos no próprio elemento, usados em toda a interface
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const politica = (): Plugin => ({
  name: 'politica-de-seguranca',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: POLITICA }, injectTo: 'head-prepend' }],
  },
});

const MANIFESTO: Partial<ManifestOptions> = {
  name: 'Torre dos Ecos',
  short_name: 'Torre dos Ecos',
  description: 'Jogo idle de fantasia: suba a torre, reúna o grupo e toque o Grande Sino.',
  lang: 'pt-BR',
  start_url: '.',
  scope: '.',
  display: 'standalone',
  orientation: 'any',
  background_color: '#0a1a1d',
  theme_color: '#0a1a1d',
  categories: ['games'],
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
  ],
};

/** O navegador só descobriria o jogo depois de rodar a escolha do idioma. Avisado na página, ele baixa tudo junto, até com a pergunta do idioma na tela. */
const adiantarJogo = (): Plugin => ({
  name: 'adiantar-jogo',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (_html, { bundle }) => {
      const jogo = Object.values(bundle ?? {}).find((a) => a.type === 'chunk' && a.facadeModuleId?.endsWith('/src/main.tsx'));
      if (jogo?.type !== 'chunk') return [];
      const base = process.env.BASE_PATH ?? '/torre-dos-ecos/';
      const estilos = [...(jogo.viteMetadata?.importedCss ?? [])];
      return [
        { tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: base + jogo.fileName }, injectTo: 'head' },
        ...estilos.map((e) => ({ tag: 'link', attrs: { rel: 'preload', as: 'style', crossorigin: true, href: base + e }, injectTo: 'head' as const })),
      ];
    },
  },
});

/** Entra antes de tudo na página: é quem percebe quando nem o arquivo de entrada carrega. */
const reabrirSozinho = (): Plugin => ({
  name: 'reabrir-sozinho',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: () => [{ tag: 'script', attrs: { src: (process.env.BASE_PATH ?? '/torre-dos-ecos/') + 'reabrir.js' }, injectTo: 'head-prepend' }],
  },
});

/** O app instalado leva o nome da língua: a página troca o manifesto por um destes (ver vestirPagina em src/idioma.ts). */
const manifestosTraduzidos = (): Plugin => ({
  name: 'manifestos-traduzidos',
  apply: 'build',
  generateBundle() {
    const textos = {
      en: { lang: 'en-US', description: 'An idle RPG where music is the weapon: climb the tower, gather your party and ring the Great Bell.' },
      es: { lang: 'es-419', description: 'Un RPG idle donde la música es el arma: sube la torre, reúne al grupo y toca la Gran Campana.' },
    };
    for (const { id, jogo } of IDIOMAS) {
      if (id === 'pt') continue;
      this.emitFile({ type: 'asset', fileName: `${id}.webmanifest`, source: JSON.stringify({ ...MANIFESTO, ...textos[id], name: jogo, short_name: jogo }) });
    }
  },
});

export default defineConfig(({ command, isPreview }) => ({
  // No GitHub Pages o jogo fica em /<nome-do-repositório>/ (o workflow passa BASE_PATH).
  base: command === 'build' || isPreview ? (process.env.BASE_PATH ?? '/torre-dos-ecos/') : '/',
  json: { namedExports: false, stringify: true }, // os dicionários entram inteiros, sem uma variável por texto
  plugins: [
    // nos testes o jogo fica em português, como está no código
    !process.env.VITEST && idiomas(),
    react(),
    process.env.VITE_ARQUIVO_UNICO !== '1' && reabrirSozinho(),
    process.env.VITE_ARQUIVO_UNICO !== '1' && politica(), // no arquivo único o código vai dentro da página
    process.env.VITE_ARQUIVO_UNICO !== '1' && adiantarJogo(),
    process.env.VITE_ARQUIVO_UNICO !== '1' && process.env.VITE_ITCH !== '1' && manifestosTraduzidos(),
    VitePWA({
      disable: process.env.VITE_ARQUIVO_UNICO === '1' || process.env.VITE_ITCH === '1',
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: MANIFESTO,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        clientsClaim: true, // já na primeira visita a arte passa a ser guardada
        // a arte (10 MB) fica guardada conforme aparece, para a primeira visita não gastar os dados do celular
        runtimeCaching: [
          {
            // só chega aqui o que não é desta versão: uma página antiga, aberta bem na troca, pedindo o jogo que já saiu do servidor
            urlPattern: /\/assets\/(index|main)-[^/]*\.js$/,
            handler: async ({ request }) => {
              const r = await fetch(request);
              if (r.status !== 404) return r;
              const reabre = "const u=new URL(location.href);if(!u.searchParams.has('de-novo')){u.searchParams.set('de-novo','1');location.replace(u)}";
              return new Response(reabre, { headers: { 'Content-Type': 'text/javascript' } });
            },
          },
          { urlPattern: /\/assets\/.*\.webp$/, handler: 'CacheFirst', options: { cacheName: 'arte', expiration: { maxEntries: 600 }, cacheableResponse: { statuses: [200] } } },
        ],
      },
    }),
  ],
  // versão em um arquivo só: imagens e fontes vão embutidas
  build: process.env.VITE_ARQUIVO_UNICO === '1' ? { outDir: 'dist-unico', assetsInlineLimit: 100_000_000, cssCodeSplit: false } : {},
  test: {
    include: ['src/**/*.test.ts'],
  },
}));
