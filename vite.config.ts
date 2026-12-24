/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, transformWithEsbuild, type Plugin } from 'vite';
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
 * The first download, in the right order. Which language and which page a visitor needs is only known in
 * the browser, so a line in the page's head starts those downloads at once, with the app's code and not
 * after it: the language's words and letters, and the first page (sign-in for a new visitor, Home for a
 * student who opens the app). It stands before the stylesheet, because a script waits for the stylesheets
 * above it. The stylesheet itself moves below the start screen (#boot, which has its own few styles), so
 * Wave is there while everything else is on its way; the app's code still waits for it.
 */
const EARLY_FONTS = { en: ['rubik-latin', 'varela-round-latin'], he: ['rubik-hebrew', 'varela-round-hebrew'], ar: ['rubik-arabic'], ru: ['rubik-cyrillic'] };
const FIRST_PAGES = { signin: 'auth/SignInPage', home: 'home/HomePage' };
const firstDownload = (): Plugin => ({
  name: 'brainwave-first-download',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      if (!bundle) return html;
      const chunks = Object.values(bundle).filter((f) => f.type === 'chunk');
      const files: Record<string, string> = {};
      const fonts = Object.fromEntries(Object.entries(EARLY_FONTS).map(([locale, names]) => [locale, names.map((name) => {
        const file = Object.keys(bundle).find((f) => new RegExp(`/${name}-(wght|400)-normal-[^/]+\\.woff2$`).test(f));
        if (!file) throw new Error(`Font not found: ${name}`);
        return `/${file}`;
      })]));
      for (const chunk of chunks) {
        const locale = chunk.facadeModuleId?.match(/src[\\/]i18n[\\/](en|he|ar|ru)\.ts$/)?.[1];
        if (locale) files[locale] = `/${chunk.fileName}`;
      }
      if (Object.keys(files).length !== 4) throw new Error('Each language should be its own file (src/i18n).');
      const withImports = (file: string, found = new Set<string>()) => {
        if (found.has(file)) return found;
        found.add(file);
        const chunk = bundle[file];
        if (chunk?.type === 'chunk') chunk.imports.forEach((f) => withImports(f, found));
        return found;
      };
      const entry = chunks.find((c) => c.isEntry);
      if (!entry) throw new Error('The app\'s own code was not found.');
      const already = withImports(entry.fileName);
      const pages = Object.fromEntries(Object.entries(FIRST_PAGES).map(([key, name]) => {
        const chunk = chunks.find((c) => c.moduleIds.some((id) => id.replace(/\\/g, '/').endsWith(`/src/features/${name}.tsx`)));
        if (!chunk) throw new Error(`Page not found: ${name}`);
        return [key, [...withImports(chunk.fileName)].filter((f) => !already.has(f)).map((f) => `/${f}`)];
      }));
      // Who is new here: the same rule as src/features/auth/returnTo.ts. If this guesses wrong, only a small download was in vain.
      const script = `(function(){var h=document.head,l=document.documentElement.lang,p=location.pathname,known=true;`
        + `function add(rel,href,as){var e=document.createElement('link');e.rel=rel;if(as){e.as=as;e.type='font/woff2';e.crossOrigin='';e.fetchPriority='low'}e.href=href;h.appendChild(e)}`
        + `var words=${JSON.stringify(files)},fonts=${JSON.stringify(fonts)},pages=${JSON.stringify(pages)};`
        + `try{known=Object.keys(localStorage).some(function(k){return /^(sb-.*-auth-token|bw\\.(demoUser|account)$)/.test(k)})}catch(e){}`
        + `add('modulepreload',words[l]);`
        + `(!known&&!/^\\/(privacy|delete-account|s\\/)/.test(p)?pages.signin:known&&p==='/'?pages.home:[]).forEach(function(f){add('modulepreload',f)});`
        + `fonts[l].forEach(function(f){add('preload',f,'font')})})()`;
      const styles: string[] = [];
      const head = html.replace(/\n\s*<link rel="stylesheet"[^>]*>/g, (tag) => { styles.push(tag.trim()); return ''; });
      const app = /<script type="module"[^>]*src="[^"]+"><\/script>/;
      if (!styles.length || !app.test(head) || !head.includes('</noscript>')) throw new Error('index.html looks different than expected.');
      return head
        // The app's code can fail to arrive: then the start screen says so (index.html).
        .replace(app, (tag) => `<script>${script}</script>\n    ${tag.replace('<script ', '<script onerror="bootFailed()" ')}`)
        .replace('</noscript>', () => `</noscript>\n    ${styles.join('\n    ')}`);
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

/** Heights that follow a phone's moving address bar (dvh) came with Chrome 108. Older ones get the plain height, written before it. */
const olderHeights = (): Plugin => ({
  name: 'brainwave-older-heights',
  apply: 'build',
  enforce: 'pre',
  transform: (code, id) => (/\.css$/.test(id) && code.includes('dvh')
    ? { code: code.replace(/([a-z-]+)(:\s*)([^;{}]*\ddvh[^;{}]*)/g, (whole, name: string, colon: string, value: string) => `${name}${colon}${value.replace(/dvh/g, 'vh')};${whole}`), map: null } : null),
});

/**
 * Reading a PDF happens in a file that is copied as it is, so it still has words that iOS 15 doesn't know (static blocks),
 * and it runs apart from the page, so it needs its own copy of shared/oldEngine.ts.
 */
const OLDEST = ['chrome99', 'edge99', 'firefox97', 'safari15.4'];
const pdfWorker = (): Plugin => ({
  name: 'brainwave-pdf-worker',
  apply: 'build',
  enforce: 'pre',
  async load(id) {
    if (!id.endsWith('pdf.worker.min.mjs?url')) return null;
    const helper = (await transformWithEsbuild(readFileSync(path.resolve(__dirname, 'shared/oldEngine.ts'), 'utf8').replace('export const fillIn', 'const fillIn'), 'oldEngine.ts')).code;
    const { code } = await transformWithEsbuild(`{\n${helper}\nfillIn();\n}\n${readFileSync(id.slice(0, -4), 'utf8')}`, 'worker.js', { target: OLDEST, minify: true, legalComments: 'inline', sourcemap: false });
    return `export default import.meta.ROLLUP_FILE_URL_${this.emitFile({ type: 'asset', name: 'pdf.worker.min.mjs', source: code })}`;
  },
});

export default defineConfig({
  plugins: [react(), tailwindcss(), olderHeights(), phosphorWeights(), firstDownload(), pdfWorker(), appFiles()],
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
    // As far back as phones and tablets that schools still use: iOS 15 (iPhone 7, iPad Air 2), Chrome 99.
    target: OLDEST,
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
