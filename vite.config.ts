import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { idiomas } from './idiomas/vite.mjs';

export default defineConfig(({ command, isPreview }) => ({
  // No GitHub Pages o jogo fica em /<nome-do-repositório>/ (o workflow passa BASE_PATH).
  base: command === 'build' || isPreview ? (process.env.BASE_PATH ?? '/torre-dos-ecos/') : '/',
  json: { namedExports: false, stringify: true }, // os dicionários entram inteiros, sem uma variável por texto
  plugins: [
    // nos testes o jogo fica em português, como está no código
    !process.env.VITEST && idiomas(),
    react(),
    VitePWA({
      disable: process.env.VITE_ARQUIVO_UNICO === '1',
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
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
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,webmanifest}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
  // versão em um arquivo só: imagens e fontes vão embutidas
  build: process.env.VITE_ARQUIVO_UNICO === '1' ? { outDir: 'dist-unico', assetsInlineLimit: 100_000_000, cssCodeSplit: false } : {},
  test: {
    include: ['src/**/*.test.ts'],
  },
}));
