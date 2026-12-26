import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CONDITIONS, RULES, SYMPTOM_IDS } from '../src/engine/index.ts';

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
