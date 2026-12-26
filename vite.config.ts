import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  resolve: { alias: Object.fromEntries(['html2canvas', 'dompurify', 'canvg'].map((m) => [m, fileURLToPath(new URL('./src/report/none.ts', import.meta.url))])) },
  plugins: [{
    // Lists the built files in the service worker, so the app opens without a connection after the first visit.
    name: 'offline', apply: 'build',
    closeBundle() {
      const files = readdirSync('dist', { recursive: true, encoding: 'utf8' }).map((f) => f.replaceAll('\\', '/')).filter((f) => /\.(html|js|css|woff2|ttf|svg|png|webmanifest)$/.test(f) && !['sw.js', 'index.html', '404.html', 'og.png'].includes(f));
      const version = createHash('sha256').update(files.map((f) => readFileSync(`dist/${f}`)).join()).digest('hex').slice(0, 12);
      writeFileSync('dist/sw.js', readFileSync('src/sw.js', 'utf8').replace('__VERSION__', version).replace('["__FILES__"]', JSON.stringify(['/', ...files.map((f) => `/${f}`)])));
    },
  }],
});
