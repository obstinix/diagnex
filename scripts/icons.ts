/** Renders the PNG icons from assets/logo. Run it after changing the logo: node scripts/icons.ts */
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL }), page = await browser.newPage(), mark = readFileSync('assets/logo/diagnex-light.svg', 'utf8');
for (const size of [32, 180, 512]) {
  const pad = size > 32 ? '17%' : '0';
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>*{box-sizing:border-box;margin:0}body{padding:${pad};background:${size > 32 ? '#fff5f7' : 'transparent'}}svg{display:block;width:100%}</style>${mark}`);
  await page.screenshot({ path: `public/icon-${size}.png`, omitBackground: size === 32 });
}
await browser.close();
