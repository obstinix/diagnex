/**
 * Checks the medical data against its sources: every condition's NHS page must exist and mention each sign the engine
 * gives it, and every page behind a safety rule must exist. Needs the network, so it is run by hand: npm run sources
 */
import { CONDITIONS, RULES, SYMPTOMS, type SymptomId } from '../src/engine/index.ts';

const pages = new Map<string, Promise<string>>();
const text = (url: string) => {
  if (!pages.has(url)) pages.set(url, (async () => {
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (source check)' } });
    if (!r.ok) throw new Error(`answered ${r.status}`);
    const html = await r.text(), main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html;
    return main.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\s+/g, ' ').toLowerCase();
  })());
  return pages.get(url)!;
};
let problems = 0;
const say = (m: string) => { problems++; console.log(m); };
for (const c of CONDITIONS) {
  try {
    const page = await text(c.nhs);
    for (const id of Object.keys(c.signs) as SymptomId[]) if (!new RegExp(SYMPTOMS[id].nhs).test(page)) say(`${c.name}: the page does not mention "${SYMPTOMS[id].label}"`);
  } catch (e) { say(`${c.name}: ${c.nhs} ${(e as Error).message}`); }
}
for (const url of new Set(RULES.map((r) => r.source))) await text(url).catch((e: Error) => say(`${url} ${e.message}`));
console.log(problems ? `${problems} to look at` : `${CONDITIONS.length} conditions and ${RULES.length} rules agree with their sources.`);
process.exitCode = problems ? 1 : 0;
