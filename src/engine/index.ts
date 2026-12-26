import { CONDITIONS, type Condition } from './conditions.ts';
import { RULES, type Known, type Level, type Person, type Readings, type Rule } from './rules.ts';
import { SYMPTOM_IDS, SYMPTOMS, type SymptomId } from './symptoms.ts';

export { CONDITIONS, RULES, SYMPTOMS, SYMPTOM_IDS };
export type { Condition, Level, Person, Readings, Rule, SymptomId };
export type Answers = Partial<Record<SymptomId, boolean>>;

// --- Reading text -------------------------------------------------------------

const PATTERNS = SYMPTOM_IDS.map((id) => ({ id, find: new RegExp(`(?<![\\w-])(?:${SYMPTOMS[id].words.join('|')})(?![\\w-])`, 'gi') }));
/** "no fever or cough", "I don't have a rash", "without pain". "No energy" and "cannot sleep" are symptoms, so they are matched first. */
const NEGATION = /(?<![\w-])(no|not|without|never|deny|denies|isn'?t|aren'?t|don'?t (?:have|feel|get)|do not (?:have|feel|get)|doesn'?t (?:have|feel)|haven'?t (?:had|got|been)?|have not (?:had|got|been)?|neither|nor|free of|negative for)(?![\w-])/gi;
/** A thought ends at a full stop, "but" or similar. A comma or "and" ends the reach of a "no". */
const BREAK = /[.;!?\n,]|(?<![\w-])(?:but|and|though|however|except|yet|although|just|only)(?![\w-])/gi;

export interface Reading { answers: Answers; understood: boolean }

/** Finds symptoms in free text, with a yes or a no for each. When a text says both, yes wins, because missing a symptom is worse. */
export function read(text: string): Reading {
  const clean = text.normalize('NFKC').replace(/[\u2018\u2019]/g, "'");
  const hits: { id: SymptomId; at: number }[] = [];
  for (const { id, find } of PATTERNS) for (const m of clean.matchAll(find)) hits.push({ id, at: m.index });
  const answers: Answers = {};
  for (const h of hits) {
    let from = 0, denied = false;
    for (const b of clean.matchAll(BREAK)) { if (b.index >= h.at) break; from = b.index + b[0].length; }
    for (const n of clean.slice(from, h.at).matchAll(NEGATION)) { const gap = clean.slice(from + n.index + n[0].length, h.at); if (gap.trim().split(/\s+/).length <= 7) denied = true; }
    if (!denied) answers[h.id] = true; else answers[h.id] ??= false;
  }
  imply(answers);
  return { answers, understood: hits.length > 0 };
}

/** A specific symptom includes the general one, so nobody has to tick both. */
const IMPLIES: [SymptomId, SymptomId][] = [['thunderclap', 'headache'], ['throbbing', 'headache'], ['bandHead', 'headache'], ['chestPress', 'chestPain'], ['chestSpread', 'chestPain'], ['severeBreath', 'breathless'], ['coughBlood', 'cough'], ['phlegm', 'cough'], ['vomitBlood', 'vomiting'], ['noFluids', 'nausea'], ['vomiting', 'nausea'], ['severeTummy', 'tummyPain'], ['lowerRight', 'tummyPain'], ['upperRight', 'tummyPain'], ['periodPain', 'tummyPain'], ['purpleRash', 'rash'], ['bandRash', 'rash'], ['scaly', 'rash'], ['itchNight', 'itch'], ['bigToe', 'jointPain'], ['hotJoint', 'jointPain'], ['pusTonsils', 'soreThroat']];
/** An arm that hurts after gardening is not chest pain, so spreading pain counts only next to chest pain. */
export function imply(answers: Answers): Answers {
  if (answers.chestSpread && !answers.chestPain && !answers.chestPress) delete answers.chestSpread;
  for (const [a, b] of IMPLIES) if (answers[a] === true && answers[b] !== true) answers[b] = true;
  return answers;
}

// --- Readings -------------------------------------------------------------------

const LIMITS = { temperature: [30, 43], pulse: [20, 250], oxygen: [50, 100] } as const;
/** Accepts "38,5", "38.5" and Fahrenheit. Returns the value in the unit the rules use, or a sentence that says what is wrong. */
export function reading(kind: keyof Readings, raw: string): { value?: number; note?: string; error?: string } {
  const text = raw.trim().replace(',', '.');
  if (!text) return {};
  if (!/^\d+(\.\d+)?$/.test(text)) return { error: 'Enter a number.' };
  let value = Number(text), note: string | undefined;
  if (kind === 'temperature' && value >= 86 && value <= 110) { note = `${value}\u00b0F is ${((value - 32) / 1.8).toFixed(1)}\u00b0C.`; value = Math.round((value - 32) / 1.8 * 10) / 10; }
  const [low, high] = LIMITS[kind];
  if (value < low || value > high) return { error: { temperature: 'A body temperature lies between 30 and 43\u00b0C (86 and 109\u00b0F). Please check the number.', pulse: 'A pulse lies between 20 and 250 beats per minute. Please check the number.', oxygen: 'An oxygen level lies between 50 and 100%. Please check the number.' }[kind] };
  return note ? { value, note } : { value };
}

// --- Reasoning --------------------------------------------------------------------

export interface Match { condition: Condition; fit: 'strong' | 'some'; present: SymptomId[]; missing: SymptomId[]; denied: SymptomId[]; score: number }
export interface Result { level: Level; rules: Rule[]; crisis: boolean; matches: Match[]; symptoms: SymptomId[]; reason: string }

function known(answers: Answers, readings: Readings, person: Person): Known {
  const yes = (id: SymptomId) => answers[id] === true;
  return { has: (...ids) => ids.every(yes), any: (...ids) => ids.some(yes), readings, person };
}

/** Readings speak for themselves: a thermometer beats a feeling, in both directions. */
export function withReadings(answers: Answers, r: Readings): Answers {
  const out = { ...answers };
  if (r.temperature !== undefined) out.fever = r.temperature >= 38;
  if (r.pulse !== undefined && r.pulse > 110) out.palpitations = true;
  return imply(out);
}

export function match(answers: Answers, person: Person): Match[] {
  const out: Match[] = [];
  for (const condition of CONDITIONS) {
    if (condition.sex && person.sex && condition.sex !== person.sex) continue;
    if (condition.ages && (person.age < condition.ages[0] || person.age > condition.ages[1])) continue;
    if (!condition.need.every((group) => group.some((id) => answers[id] === true))) continue;
    const signs = Object.entries(condition.signs) as [SymptomId, number][];
    const present = signs.filter(([id]) => answers[id] === true), denied = signs.filter(([id, w]) => w >= 2 && answers[id] === false);
    const sum = (list: [SymptomId, number][]) => list.reduce((n, [, w]) => n + w, 0);
    const got = sum(present), lost = sum(denied), score = got - lost * 0.8, share = score / sum(signs.filter(([, w]) => w >= 2));
    if (score < 2.5 || share < 0.4) continue;
    // What the person told us and this condition does not explain also counts against it.
    const unexplained = SYMPTOM_IDS.filter((id) => answers[id] === true && !(id in condition.signs) && !IMPLIES.some(([a, b]) => b === id && answers[a])).length;
    const final = score - unexplained * 0.6;
    out.push({ condition, fit: share >= 0.8 && got >= 5 && unexplained <= 1 ? 'strong' : 'some', present: present.map(([id]) => id), denied: denied.map(([id]) => id), missing: signs.filter(([id, w]) => w >= 2 && answers[id] === undefined).map(([id]) => id), score: final });
  }
  out.sort((a, b) => Number(b.fit === 'strong') - Number(a.fit === 'strong') || b.score - a.score);
  return out.filter((m) => m.score >= (out[0]?.score ?? 0) * 0.45).slice(0, 5);
}

export function assess(given: Answers, readings: Readings, person: Person): Result {
  const answers = withReadings(given, readings), k = known(answers, readings, person);
  const symptoms = SYMPTOM_IDS.filter((id) => answers[id] === true);
  const crisis = answers.selfHarm === true;
  const fired = RULES.filter((r) => r.when(k)), emergency = fired.filter((r) => r.level === 'emergency');
  const matches = match(answers, person), order = { self: 0, soon: 1, today: 2 } as const;
  const base = { crisis, matches, symptoms };
  if (emergency.length) return { ...base, level: 'emergency', rules: emergency, reason: 'What you describe can be life-threatening. This does not mean it is, but it must be checked now.' };
  if (crisis) return { ...base, level: 'emergency', rules: [], reason: 'You do not have to go through this alone. Please talk to someone now.' };
  if (fired.length) return { ...base, level: 'today', rules: fired, reason: 'Something you describe should be checked by a professional today.' };
  if (!symptoms.length) return { ...base, level: 'unknown', rules: [], reason: Object.values(readings).some((v) => v !== undefined) ? 'Your readings are in the usual range, but no symptoms were given.' : 'There is not enough information to say anything useful.' };
  const long = (person.days ?? 0) > 21, worst = matches.filter((m) => m.fit === 'strong' || m === matches[0]).map((m) => m.condition.care).sort((a, b) => order[b] - order[a])[0];
  if (!worst) return { ...base, level: 'soon', rules: [], reason: 'These symptoms do not point to anything in particular. If they last or bother you, a doctor can look into it.' };
  if (worst === 'today') return { ...base, level: 'today', rules: [], reason: `${matches.find((m) => m.condition.care === 'today')!.condition.name} is possible, and it needs treatment soon.` };
  if (worst === 'soon' || long || symptoms.includes('weightLoss')) return { ...base, level: 'soon', rules: [], reason: worst === 'soon' ? 'This is not an emergency, but a doctor can test for it and treat it.' : 'This has lasted a while, so it is worth asking a doctor.' };
  return { ...base, level: 'self', rules: [], reason: 'This usually gets better by itself.' };
}

// --- Questions ----------------------------------------------------------------------

/** Danger signs to ask about, by what the person has mentioned. */
const DANGER: [SymptomId[], SymptomId[]][] = [
  [['chestPain', 'heartburn'], ['chestPress', 'chestSpread', 'breathless', 'coldSweat']],
  [['headache'], ['thunderclap', 'stiffNeck', 'weakSide', 'headInjury', 'vision']],
  [['breathless', 'cough', 'wheeze'], ['severeBreath', 'chestPain', 'coughBlood']],
  [['tummyPain', 'vomiting', 'nausea', 'diarrhoea'], ['severeTummy', 'blackPoo', 'noFluids', 'lowerRight']],
  [['backPain', 'legShoot'], ['saddle', 'bothLegs']],
  [['rash', 'fever'], ['purpleRash', 'stiffNeck', 'confused']],
  [['hives', 'itch'], ['swelling']],
  [['calf'], ['breathless', 'chestPain']],
  [['palpitations', 'dizzySpin', 'faint'], ['chestPain', 'breathless', 'faint']],
  [['lowMood', 'worry', 'panic'], ['selfHarm']],
  [['fever'], ['travel']],
  [['flankPain', 'burningPee', 'oftenPee'], ['fever', 'flankPain', 'bloodPee']],
];

/** The next questions worth asking: danger signs first, then what best separates the likely causes. */
export function questions(answers: Answers, person: Person, limit = 6): SymptomId[] {
  const open = (id: SymptomId) => answers[id] === undefined && !(person.sex === 'male' && ['pregnant', 'periodPain', 'heavyPeriod', 'irregular', 'vaginalBleed', 'hotFlush'].includes(id));
  const asked: SymptomId[] = [];
  for (const [mentioned, danger] of DANGER) if (mentioned.some((id) => answers[id] === true)) for (const id of danger) if (open(id) && !asked.includes(id)) asked.push(id);
  if (person.sex === 'female' && person.age < 56 && ['tummyPain', 'vomiting', 'fever', 'burningPee'].some((id) => answers[id as SymptomId]) && open('pregnant')) asked.unshift('pregnant');
  const first = asked.slice(0, Math.ceil(limit * 0.67)), value = new Map<SymptomId, number>();
  // Any condition that shares a defining sign may still turn out to fit, even if its other needs are open.
  for (const c of CONDITIONS) {
    if ((c.sex && c.sex !== person.sex) || (c.ages && (person.age < c.ages[0] || person.age > c.ages[1]))) continue;
    const signs = Object.entries(c.signs) as [SymptomId, number][], got = signs.filter(([id]) => answers[id] === true).reduce((n, [, w]) => n + w, 0);
    if (got < 2 || c.need.some((g) => g.every((id) => answers[id] === false))) continue;
    for (const [id, w] of signs) if (w >= 2 && open(id) && !first.includes(id)) value.set(id, (value.get(id) ?? 0) + w * got);
  }
  return [...first, ...[...value].sort((a, b) => b[1] - a[1]).map(([id]) => id)].slice(0, limit);
}
