/** Measures the engine and prints the figures used in the README: npm run stats */
import { assess, CONDITIONS, questions, read, RULES, SYMPTOM_IDS, SYMPTOMS, type Answers, type SymptomId } from '../src/engine/index.ts';

const count = <T extends string>(list: T[]) => Object.entries(list.reduce<Record<string, number>>((n, x) => ({ ...n, [x]: (n[x] ?? 0) + 1 }), {})).map(([k, v]) => `${k} ${v}`).join(', ');
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length, middle = (l: number[], q = .5) => [...l].sort((a, b) => a - b)[Math.floor(l.length * q)]!;
const signs = CONDITIONS.map((c) => Object.keys(c.signs).length), strengths = CONDITIONS.flatMap((c) => Object.values(c.signs) as number[]);
const used = new Set(CONDITIONS.flatMap((c) => Object.keys(c.signs))), asked = new Set(SYMPTOM_IDS.filter((id) => RULES.some((r) => String(r.when).includes(`'${id}'`))));

console.log(`Symptoms: ${SYMPTOM_IDS.length} in ${new Set(SYMPTOM_IDS.map((id) => SYMPTOMS[id].group)).size} groups, ${SYMPTOM_IDS.reduce((n, id) => n + SYMPTOMS[id].words.length, 0)} word patterns`);
console.log(`Conditions: ${CONDITIONS.length} (${count(CONDITIONS.map((c) => c.care))})`);
console.log(`Danger rules: ${RULES.length} (${count(RULES.map((r) => r.level))}), ${new Set(RULES.map((r) => r.source)).size} different source pages`);
console.log(`Links from conditions to signs: ${strengths.length}, ${mean(signs).toFixed(1)} per condition (${Math.min(...signs)} to ${Math.max(...signs)})`);
console.log(`Sign strengths: ${count(strengths.map(String))}`);
console.log(`Symptoms used by conditions: ${used.size}, by danger rules: ${asked.size}, by either: ${new Set([...used, ...asked]).size}`);

// How single symptoms and pairs are triaged for an adult without readings.
const level = (a: Answers) => assess(a, {}, { age: 40 }).level, one = SYMPTOM_IDS.map((id) => level({ [id]: true })), two: string[] = [];
SYMPTOM_IDS.forEach((a, i) => SYMPTOM_IDS.slice(i + 1).forEach((b) => two.push(level({ [a]: true, [b]: true }))));
console.log(`One symptom: ${count(one)}`); console.log(`Every pair (${two.length}): ${count(two)}`);

// Speed: a sentence is read, assessed, and the next questions chosen.
const texts = ['Throbbing headache and I feel sick. No fever.', 'chest pain and sweating, short of breath', 'cough with phlegm, fever, chills, tired, aching all over, sore throat, no rash', 'burning when I pee, need to pee more often, pain in my side'], times: number[] = [];
for (let i = 0; i < 4000; i++) { const t = performance.now(), { answers } = read(texts[i % 4]!); assess(answers, { temperature: 38.2 }, { age: 40 }); questions(answers as Partial<Record<SymptomId, boolean>>, { age: 40 }); if (i > 400) times.push(performance.now() - t); }
console.log(`Time for one check: median ${middle(times).toFixed(2)} ms, 95th percentile ${middle(times, .95).toFixed(2)} ms (Node.js ${process.versions.node})`);
