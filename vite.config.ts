import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  resolve: { alias: Object.fromEntries(['html2canvas', 'dompurify', 'canvg'].map((m) => [m, fileURLToPath(new URL('./src/report/none.ts', import.meta.url))])) },
  build: {
    // Ionic does not say that its components can be left out when nothing uses them, so all 90 would be shipped.
    // They only register themselves when a React component asks for them, which makes this safe. The e2e tests cover every one in use.
    rolldownOptions: { treeshake: { moduleSideEffects: (id) => !/@ionic[\\/](core|react)[\\/]/.test(id) || id.endsWith('.css') } },
  },
  plugins: [{
    // The first screen needs these two fonts at once. Without this, the browser finds them only after the styles have loaded.
    name: 'preload-fonts', apply: 'build',
    transformIndexHtml: { order: 'post', handler: (_html, { bundle }) => Object.keys(bundle ?? {}).filter((f) => /(cormorant-garamond-latin-700-normal|plus-jakarta-sans-latin-wght-normal)-.*woff2$/.test(f)).map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${f}`, crossorigin: true }, injectTo: 'head-prepend' as const })) },
  }, {
    // Lists the built files in the service worker, so the app opens without a connection after the first visit.
    name: 'offline', apply: 'build',
    closeBundle() {
      const files = readdirSync('dist', { recursive: true, encoding: 'utf8' }).map((f) => f.replaceAll('\\', '/')).filter((f) => /\.(html|js|css|woff2|ttf|svg|png|webmanifest)$/.test(f) && !['sw.js', 'index.html', '404.html', 'og.png'].includes(f));
      const version = createHash('sha256').update(files.map((f) => readFileSync(`dist/${f}`)).join()).digest('hex').slice(0, 12);
      writeFileSync('dist/sw.js', readFileSync('src/sw.js', 'utf8').replace('__VERSION__', version).replace('["__FILES__"]', JSON.stringify(['/', ...files.map((f) => `/${f}`)])));
    },
  }],
});
