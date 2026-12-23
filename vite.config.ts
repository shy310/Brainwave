/// <reference types="vitest/config" />
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Phosphor ships every icon with all six weights; BrainWave uses three (bold,
 * fill, duotone; see src/ui/icons.tsx). Drop the others from each icon's
 * definition so the bundle carries only what can render.
 */
const ICON_WEIGHTS = new Set(['bold', 'fill', 'duotone']);
const phosphorWeights = (): Plugin => ({
  name: 'brainwave-phosphor-weights',
  enforce: 'pre',
  transform(code, id) {
    if (!/@phosphor-icons[\\/]react[\\/]dist[\\/]defs[\\/]/.test(id)) return null;
    const start = code.indexOf('new Map([');
    const end = code.lastIndexOf(']);');
    if (start < 0 || end < 0) return null;
    const open = start + 'new Map(['.length;
    const kept = code.slice(open, end).split(/,(?=\n {2}\[\n {4}")/)
      .filter((entry) => { const m = entry.match(/^\n {2}\[\n {4}"(\w+)"/); return !m || ICON_WEIGHTS.has(m[1]); });
    return { code: code.slice(0, open) + kept.join(',') + code.slice(end), map: null };
  },
});

/**
 * The app's words are one file per language, and which one is needed is only
 * known in the browser. A line in the page's head starts that download at once
 * (with the app's code, not after it), so a second round trip isn't needed.
 */
const earlyLanguage = (): Plugin => ({
  name: 'brainwave-early-language',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      if (!bundle) return html;
      const files: Record<string, string> = {};
      for (const chunk of Object.values(bundle)) {
        const locale = chunk.type === 'chunk' && chunk.facadeModuleId?.match(/src[\\/]i18n[\\/](en|he|ar|ru)\.ts$/)?.[1];
        if (locale) files[locale] = `/${chunk.fileName}`;
      }
      if (Object.keys(files).length !== 4) throw new Error('Each language should be its own file (src/i18n).');
      const script = `(function(){var l=document.createElement('link');l.rel='modulepreload';l.href=${JSON.stringify(files)}[document.documentElement.lang];document.head.appendChild(l)})()`;
      return html.replace('</head>', () => `  <script>${script}</script>\n  </head>`);
    },
  },
});

export default defineConfig({
  plugins: [react(), tailwindcss(), phosphorWeights(), earlyLanguage()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@shared': path.resolve(__dirname, 'shared'),
    },
  },
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3000' },
  },
  build: {
    // mathjs (~650 kB) is only loaded when a typed answer is checked.
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      // Files in shared/ only define things, so a page that needs one constant from
      // them (re-exported from shared/limits.ts) doesn't also carry their zod schemas.
      treeshake: { moduleSideEffects: (id, external) => external || !/[\\/]shared[\\/]/.test(id) },
      output: {
        // Framework code changes rarely: kept apart, it stays in the browser's cache when the app is updated.
        manualChunks: { react: ['react', 'react-dom', 'react-dom/client', 'react-router', 'scheduler'], supabase: ['@supabase/supabase-js'] },
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
