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
 * The fonts for that language's letters start with it.
 */
const EARLY_FONTS = { en: ['rubik-latin', 'varela-round-latin'], he: ['rubik-hebrew', 'varela-round-hebrew'], ar: ['rubik-arabic'], ru: ['rubik-cyrillic'] };
const earlyLanguage = (): Plugin => ({
  name: 'brainwave-early-language',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      if (!bundle) return html;
      const files: Record<string, string> = {};
      const fonts = Object.fromEntries(Object.entries(EARLY_FONTS).map(([locale, names]) => [locale, names.map((name) => {
        const file = Object.keys(bundle).find((f) => new RegExp(`/${name}-(wght|400)-normal-[^/]+\\.woff2$`).test(f));
        if (!file) throw new Error(`Font not found: ${name}`);
        return `/${file}`;
      })]));
      for (const chunk of Object.values(bundle)) {
        const locale = chunk.type === 'chunk' && chunk.facadeModuleId?.match(/src[\\/]i18n[\\/](en|he|ar|ru)\.ts$/)?.[1];
        if (locale) files[locale] = `/${chunk.fileName}`;
      }
      if (Object.keys(files).length !== 4) throw new Error('Each language should be its own file (src/i18n).');
      const script = `(function(){var h=document.head,l=document.documentElement.lang;function add(rel,href,as){var e=document.createElement('link');e.rel=rel;if(as){e.as=as;e.type='font/woff2';e.crossOrigin=''}e.href=href;h.appendChild(e)}`
        + `var words=${JSON.stringify(files)},fonts=${JSON.stringify(fonts)};add('modulepreload',words[l]);fonts[l].forEach(function(f){add('preload',f,'font')})})()`;
      return html.replace('</head>', () => `  <script>${script}</script>\n  </head>`);
    },
  },
});

/**
 * app-files.json, for the service worker (public/sw.js): which files this version has, which ones the
 * page itself names, and which make the main pages work without internet (they're downloaded quietly
 * after the first visit). Formulas, graphs and other heavy tools are stored when they're first used.
 */
const OFFLINE_PAGES = ['home/HomePage', 'home/WarmUp', 'lectures/LecturesPage', 'lectures/LecturePage', 'lectures/ReviewPage', 'game/GamesPage', 'game/NumbersPage', 'game/DivePage'];
const appFiles = (): Plugin => ({
  name: 'brainwave-app-files',
  generateBundle: {
    order: 'post',
    handler(_options, bundle) {
      const chunks = Object.values(bundle).filter((f) => f.type === 'chunk');
      const entry = chunks.find((c) => c.isEntry);
      if (!entry) return;
      const offline = new Set<string>();
      const add = (file: string) => {
        if (offline.has(file)) return;
        offline.add(file);
        const chunk = bundle[file];
        if (chunk?.type !== 'chunk') return;
        chunk.viteMetadata?.importedCss.forEach((css) => offline.add(css));
        chunk.imports.forEach(add);
      };
      add(entry.fileName);
      const page = [entry.fileName];
      for (const name of OFFLINE_PAGES) {
        // By its contents: a page that also holds code another file uses has no "facade" module.
        const chunk = chunks.find((c) => c.moduleIds.some((id) => id.replace(/\\/g, '/').endsWith(`/src/features/${name}.tsx`)));
        if (!chunk) throw new Error(`Page not found for offline use: ${name}`);
        add(chunk.fileName);
      }
      const url = (f: string) => `/${f}`;
      this.emitFile({ type: 'asset', fileName: 'app-files.json', source: JSON.stringify({
        page: page.map(url), offline: [...offline].map(url), all: Object.keys(bundle).filter((f) => f.startsWith('assets/')).map(url),
      }) });
    },
  },
});

export default defineConfig({
  plugins: [react(), tailwindcss(), phosphorWeights(), earlyLanguage(), appFiles()],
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
