import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { assess, CONDITIONS, RULES, SYMPTOM_IDS } from '../src/engine/index.ts';

const text = readFileSync('README.md', 'utf8'), rows = text.split('\n').filter((l) => l.startsWith('| '));

test('the README states the real numbers', () => {
  for (const [n, what] of [[CONDITIONS.length, 'conditions'], [RULES.length, 'danger rules'], [SYMPTOM_IDS.length, 'symptoms']] as const) for (const m of text.matchAll(new RegExp(`(\\d+) (?:fixed )?${what}\\b`, 'g'))) assert.equal(Number(m[1]), n, m[0]);
});
test('every condition and danger rule is listed with its source and level', () => {
  const care = { self: 'At home', soon: 'See a doctor soon', today: 'Seek care today' } as Record<string, string>;
  for (const c of CONDITIONS) assert.ok(rows.some((r) => r.startsWith(`| **${c.name}** |`) && r.includes(`| ${care[c.care]} |`) && r.includes(c.nhs)), c.name);
  for (const r of RULES) assert.ok(rows.some((x) => x.startsWith(`| ${r.why} |`) && x.includes(r.source)), r.id);
});
test('links inside the README lead somewhere', () => {
  const ids = new Set([...text.matchAll(/^#{1,4} (.+)$/gm)].map((m) => m[1]!.toLowerCase().replace(/[^\w\s-]/g, '').replace(/ /g, '-')));
  for (const m of text.matchAll(/(?:\]\(|src=")([^)"]+)[)"]/g)) { const to = m[1]!; if (to.startsWith('#')) assert.ok(ids.has(to.slice(1)), to); else if (!to.startsWith('http')) assert.ok(existsSync(to), to); }
});
test('the exact versions in the README are the installed ones', () => {
  const { dependencies: d, devDependencies: v } = JSON.parse(readFileSync('package.json', 'utf8')) as Record<string, Record<string, string>>;
  for (const [name, label] of [['react', 'React'], ['typescript', 'TypeScript'], ['@ionic/react', 'Ionic'], ['vite', 'Vite'], ['chart.js', 'Chart.js'], ['jspdf', 'jsPDF'], ['leaflet', 'Leaflet'], ['@playwright/test', 'Playwright'], ['axe-core', 'axe-core']] as const) {
    const version = d![name] ?? v![name]!; assert.ok(text.includes(`[![${label} ${version}]`), `badge ${label}`); assert.ok(rows.some((r) => r.startsWith(`| [${label}`) && r.includes(`| ${version} |`)), `table ${label}`);
  }
});
test('the measured figures in the README match the engine', () => {
  const level = (...ids: string[]) => assess(Object.fromEntries(ids.map((i) => [i, true])), {}, { age: 40 }).level, count = (l: string[], x: string) => l.filter((y) => y === x).length, n = (x: number) => x.toLocaleString('en-US');
  const one = SYMPTOM_IDS.map((a) => level(a)), two = SYMPTOM_IDS.flatMap((a, i) => SYMPTOM_IDS.slice(i + 1).map((b) => level(a, b)));
  assert.ok(text.includes(`${count(one, 'emergency')} lead to an emergency, ${count(one, 'today')} to "today", ${count(one, 'soon')} to "soon", ${count(one, 'self')} to "at home", ${count(one, 'unknown')} to`));
  assert.ok(text.includes(`(${n(two.length)}) | ${n(count(two, 'emergency'))} emergency, ${n(count(two, 'today'))} today, ${n(count(two, 'soon'))} soon, ${n(count(two, 'self'))} at home`));
  const links = CONDITIONS.reduce((s, c) => s + Object.keys(c.signs).length, 0); assert.ok(text.includes(`${links} links between them`)); assert.ok(text.includes(`${(links / CONDITIONS.length).toFixed(1)} on average`));
});
