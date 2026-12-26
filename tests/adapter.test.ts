import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, fit, LOOK, rate, STRONG, systems, SYSTEMS, withCaution, type Felt } from '../src/adapter.ts';
import { assess, CONDITIONS, read, RULES, SYMPTOM_IDS, SYMPTOMS, type Answers, type Level } from '../src/engine/index.ts';
import { fromOldCheck, fromOldProfile } from '../src/store.ts';

const ORDER: Level[] = ['self', 'soon', 'today', 'emergency'], calm: Felt = { pain: 1, severity: 'mild' };
const run = (text: string, felt = calm) => { const o = check(read(text).answers, {}, { age: 34 }, felt); assert.ok(o.ok); return o.view; };

test('pain and severity never lower a level, whatever the symptoms', () => {
  for (const id of SYMPTOM_IDS) for (const pain of [1, 5, 8, 10]) for (const severity of ['mild', 'moderate', 'severe'] as const) {
    const answers: Answers = { [id]: true }, engine = assess(answers, {}, { age: 34 }).level, o = check(answers, {}, { age: 34 }, { pain, severity });
    assert.ok(o.ok); assert.ok(ORDER.indexOf(o.view.level) >= ORDER.indexOf(engine), `${id} ${pain} ${severity}`);
  }
  assert.equal(withCaution('unknown', { pain: 10, severity: 'severe' }), 'unknown');
  assert.equal(withCaution('today', { pain: 10, severity: 'severe' }), 'today');
});
test('a raised level says why, and does not repeat "gets better by itself"', () => {
  const v = run('runny nose and sneezing', { pain: 9, severity: 'severe' });
  assert.equal(v.level, 'soon'); assert.match(v.reason, /pain 9 out of 10 and your symptoms severe/);
});
test('a broken engine gives an error, never a level', () => {
  assert.deepEqual(check({ fever: true }, {}, { age: 34 }, calm, () => { throw new Error('x'); }), { ok: false });
  assert.deepEqual(check({ fever: true }, {}, { age: 34 }, calm, (() => undefined) as never), { ok: false });
});
test('bars follow the engine: fits well is always longer than fits in part', () => {
  for (const c of CONDITIONS) {
    const o = check(Object.fromEntries(Object.keys(c.signs).map((id) => [id, true])), {}, { age: 40, ...(c.sex ? { sex: c.sex } : {}) }, calm);
    assert.ok(o.ok);
    for (const f of o.view.fits) { assert.ok(f.length > 0 && f.length <= 1); assert.equal(f.length >= STRONG, f.match.fit === 'strong'); assert.ok(f.have <= f.of); }
  }
});
test('the radar counts entered symptoms, once each', () => {
  assert.equal(systems(['throbbing', 'headache']).reduce((a, b) => a + b), 1);
  assert.equal(systems(['chestPain', 'cough'])[SYSTEMS.indexOf('Heart')], 1);
  assert.deepEqual(systems([]), SYSTEMS.map(() => 0));
});
test('readings are coloured by the same limits as the danger rules', () => {
  assert.deepEqual([40, 45, 72, 95, 111, 131].map((v) => rate('pulse', v)), ['emergency', 'soon', 'self', 'soon', 'today', 'emergency']);
  assert.deepEqual([91, 94, 95, 98].map((v) => rate('oxygen', v)), ['emergency', 'today', 'soon', 'self']);
  assert.deepEqual([35, 36.6, 38, 39.1].map((v) => rate('temperature', v)), ['emergency', 'self', 'soon', 'today']);
  for (let v = 20; v <= 250; v++) { const l = assess({}, { pulse: v }, { age: 34 }).level, r = rate('pulse', v); if (l === 'emergency' || l === 'today') assert.equal(r, l, `pulse ${v}`); }
});
test('the facts and the sample on the landing page are true', () => {
  assert.equal(CONDITIONS.length, 62); assert.equal(RULES.length, 41); assert.equal(Object.keys(SYMPTOMS).length, 116);
  const v = run('runny nose, sneezing, sore throat, cough');
  assert.equal(v.level, 'self'); assert.equal(v.fits[0]!.match.condition.name, 'Common cold'); assert.equal(fit(v.result.matches[0]!).words, 'Fits well');
  assert.ok(Object.values(LOOK).every((l) => l.title));
});
test('profiles and both kinds of saved check from the first version still open', () => {
  assert.deepEqual(fromOldProfile({ name: 'A', age: 34, gender: 'Female', medications: 'x', emergencyContact: 'B 123' }), { name: 'A', age: '34', sex: 'female', bloodType: '', medicines: 'x', allergies: '', contact: 'B 123' });
  const result = { severity: 'high', severityLabel: 'Seek Care Today', conditions: [{ name: 'Flu', likelihood: 40 }] };
  const a = fromOldCheck({ id: '1', timestamp: '2026-06-01T10:00:00.000Z', symptoms: 'Fever, Cough', result }), b = fromOldCheck({ ...result, id: 'x', timestamp: 1780000000000 });
  assert.equal(a?.level, 'today'); assert.deepEqual(a?.symptoms, ['Fever', 'Cough']); assert.deepEqual(a?.matches, ['Flu']); assert.equal(b?.level, 'today');
  for (const bad of [null, 1, {}, { result: 3 }, { severity: 'low' }]) assert.equal(fromOldCheck(bad), undefined);
});
