/** Writes every logo file from the two petals: node scripts/icons.ts (set PW_CHANNEL=chrome to use an installed Chrome) */
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const source = readFileSync('src/components/Logo.tsx', 'utf8'), path = (name: string) => source.match(new RegExp(`${name}: '([^']+)'`))![1]!;
const LARGE = path('large'), SMALL = path('small');
/** At favicon size the gap needs more room, or it closes up. */
const SMALL_16 = 'M22.04 53.5C10.24 44.65 4 35.66 4 25.5C4 15 11.5 8 20.5 8C24.2 8 27.38 9.14 29.87 11.1C20.86 22.35 20.55 39.8 22.05 53.5z';
const LIGHT = ['#F2A3A6', '#E85A5A'], DARK = ['#FADADD', '#FF8A80'], WHITE = ['#FADADD', '#FFFFFF'];
const mark = ([a, b]: string[], small = SMALL) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 66"><path fill="${a}" d="${small}"/><path fill="${b}" d="${LARGE}"/></svg>`;

mkdirSync('assets/logo', { recursive: true });
writeFileSync('assets/logo/diagnex-light.svg', mark(LIGHT)); writeFileSync('assets/logo/diagnex-dark.svg', mark(DARK)); writeFileSync('assets/logo/diagnex-white.svg', mark(WHITE));
writeFileSync('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 66"><style>.a{fill:${LIGHT[0]}}.b{fill:${LIGHT[1]}}@media(prefers-color-scheme:dark){.a{fill:${DARK[0]}}.b{fill:${DARK[1]}}}</style><path class="a" d="${SMALL_16}"/><path class="b" d="${LARGE}"/></svg>`);

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL }), page = await browser.newPage();
const font = (f: string) => `data:font/woff2;base64,${readFileSync(`node_modules/${f}`).toString('base64')}`;
async function shot(name: string, width: number, height: number, html: string, clear = false) {
  await page.setViewportSize({ width, height }); await page.setContent(`<style>*{box-sizing:border-box;margin:0}svg{display:block;width:100%}</style>${html}`); await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/${name}.png`, omitBackground: clear });
}
await shot('icon-32', 32, 32, mark(LIGHT, SMALL_16), true);
for (const size of [180, 192, 512]) await shot(`icon-${size}`, size, size, `<div style="padding:${size * .17}px;height:100vh;background:#FFF5F7">${mark(LIGHT)}</div>`);
// Android crops this one to a circle, so the mark stays inside the safe middle.
await shot('icon-maskable-512', 512, 512, `<div style="padding:136px;height:100vh;background:#E85A5A">${mark(WHITE)}</div>`);
await shot('og', 1200, 630, `<style>@font-face{font-family:C;src:url(${font('@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2')})}@font-face{font-family:J;src:url(${font('@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2')});font-weight:200 800}</style>
  <div style="position:relative;height:630px;padding:76px 84px;overflow:hidden;background:linear-gradient(135deg,#FFF0F3,#FFF8F0 50%,#F0F4FF);font-family:J;color:#1A1A1A">
  <div style="position:absolute;right:-120px;top:-160px;width:760px;height:760px;background:radial-gradient(circle,#FADADD,transparent 70%);opacity:.7"></div>
  <div style="position:absolute;right:104px;top:138px;width:340px">${mark(LIGHT)}</div>
  <div style="display:flex;align-items:center;gap:16px;font:700 48px C;position:relative"><div style="width:52px">${mark(LIGHT)}</div>Diagnex</div>
  <div style="position:relative;margin-top:58px;font:700 88px/1.08 C">Know what your<br><span style="padding-left:34px">body is</span><br><span style="padding-left:68px">telling you.</span></div>
  <div style="position:relative;margin-top:36px;font-size:25px;color:#5E5558">A private symptom checker. Your check stays on your device.</div></div>`);
await browser.close();
