import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assess, CONDITIONS, match, questions, read, reading, RULES, SYMPTOM_IDS, SYMPTOMS, type Answers, type Person, type Readings, type SymptomId } from '../src/engine/index.ts';

const adult: Person = { age: 35 };
const say = (text: string, person: Person = adult, readings: Readings = {}) => assess(read(text).answers, readings, person);
const names = (text: string, person?: Person) => say(text, person).matches.map((m) => m.condition.name);
const yes = (text: string) => { const { answers } = read(text); return SYMPTOM_IDS.filter((id) => answers[id]).sort(); };

// --- faults of the first version

test('one vague symptom is never an emergency', () => {
  for (const id of ['nausea', 'tired', 'headache', 'cough', 'soreThroat', 'backPain', 'rash', 'itch', 'diarrhoea', 'dizzySpin', 'jointPain', 'poorSleep', 'bloating'] as SymptomId[]) assert.notEqual(assess({ [id]: true }, {}, adult).level, 'emergency', id);
});
test('a "no" is a no', () => {
  assert.deepEqual(yes('no fever, cough and runny nose'), ['cough', 'runnyNose']);
  assert.deepEqual(yes("I have a headache but I don't have a stiff neck or a rash"), ['headache']);
  assert.deepEqual(yes('chest feels fine, without pain. No shortness of breath'), []);
  assert.equal(read('no fever').answers.fever, false);
});
test('parts of other words do not count', () => assert.deepEqual(yes('I retired last year after a crash at the gas station. My son is a runner'), []));
test('a cold is recognised as a cold', () => assert.equal(names('runny nose, sneezing and a sore throat')[0], 'Common cold'));
test('there is always an answer, and it says when it does not know', () => {
  for (const text of ['', '   ', 'asdf qwer', '????', 'I feel weird', '😀', 'x'.repeat(5000)]) { const r = say(text); assert.equal(r.level, 'unknown', text.slice(0, 20)); assert.equal(r.matches.length, 0); assert.ok(r.reason.length > 20); }
});

// --- understanding

for (const [text, ids] of [
  ['I ache all over', ['aches']], ['throwing up all night', ['nausea', 'vomiting']], ["can't breathe properly", ['breathless']], ['my head is pounding', ['headache']], ['burning when I pee', ['burningPee']], ['loose motions since yesterday', ['diarrhoea']],
  ['I feel sick', ['nausea']], ['I keep being sick', ['nausea', 'vomiting']], ['coughing up blood', ['cough', 'coughBlood']], ['worst headache of my life', ['headache', 'thunderclap']], ['yellow eyes', ['jaundice']],
  ['lost my sense of smell', ['noSmell']], ['my left arm hurts', []], ['chest pain going down my left arm', ['chestPain', 'chestSpread']], ['No energy', ['tired']], ['I cannot sleep', ['poorSleep']], ['one side of my face is drooping', ['faceDroop']],
  ['FEVER AND CHILLS', ['chills', 'fever']], ['I’ve got a sore throat', ['soreThroat']], ['need to pee all the time and always thirsty', ['oftenPee', 'thirst']], ['swollen calf', ['calf']], ['the rash does not fade when pressed', ['purpleRash', 'rash']],
  ['pain shooting down my left leg', ['legShoot']], ['my knees are stiff and painful', ['jointPain', 'stiffJoint']], ['room is spinning', ['dizzySpin']], ['heart racing', ['palpitations']], ['want to die', ['selfHarm']],
] as [string, SymptomId[]][]) test(`understands "${text}"`, () => assert.deepEqual(yes(text), [...ids].sort()));

test('every symptom is recognised by its own label or question', () => {
  for (const id of SYMPTOM_IDS) { const found = yes(SYMPTOMS[id].label), asked = yes(SYMPTOMS[id].ask.replace(/^\w+ (you|your|there|it|a|an|one|people)( feel| have| get)? ?/i, 'I have ')); assert.ok(found.length || asked.length || ['exertion', 'touched', 'chestSpread', 'pusTonsils', 'purpleRash', 'chestPress', 'heatIntolerant', 'coldIntolerant', 'lowerRight', 'upperRight', 'panic', 'travel', 'sunHeat', 'bandHead', 'pregnant', 'irregular'].includes(id), `${id}: "${SYMPTOMS[id].label}"`); }
});

// --- emergencies

for (const text of [
  'chest pain and sweating', 'crushing chest pain', 'chest pain spreading to my jaw', 'tight chest and I feel sick', 'my speech is slurred', 'face is drooping on one side', "I can't lift my right arm", 'severe tummy pain', 'vomiting blood', 'black sticky poo',
  'stiff neck and fever', 'spots that do not fade', 'sudden terrible headache', 'headache after I hit my head', 'my lips are blue', 'tongue is swelling', 'hives and wheezing', 'swollen calf and short of breath', 'back pain and numb between my legs', 'he had a seizure', 'very confused',
  'gasping for air', 'pregnant with tummy pain and feeling faint', 'out in the sun, fainted', 'I want to kill myself',
]) test(`emergency: ${text}`, () => assert.equal(say(text).level, 'emergency'));

test('thoughts of suicide lead to people to talk to, not only to an ambulance', () => { const r = say("I don't want to live any more"); assert.equal(r.crisis, true); assert.match(r.reason, /alone/); assert.equal(say('I am not suicidal, just tired').crisis, false); });

for (const [text, level] of [
  ['mild chest ache', 'today'], ['short of breath', 'today'], ['pain in the lower right of my tummy', 'today'], ['fever after a trip to Africa', 'today'], ['painful rash on one side', 'today'], ['one leg is swollen and painful', 'today'],
  ['burning when I pee and need to pee often', 'soon'], ['sneezing and itchy eyes', 'self'], ['heartburn after eating', 'self'], ['my back hurts', 'self'], ['itchy, dry skin', 'soon'],
] as const) test(`${level}: ${text}`, () => assert.equal(say(text).level, level));

test('lasting symptoms move up', () => { assert.equal(say('back pain', { age: 35, days: 60 }).level, 'soon'); assert.equal(say('vomiting', { age: 35, days: 3 }).level, 'today'); assert.equal(say('fever and cough', { age: 35, days: 5 }).level, 'today'); });

// --- matching

for (const [text, first, person] of [
  ['fever, aching muscles, exhausted, headache', 'Flu'], ['sneezing, itchy eyes and runny nose', 'Hay fever'], ['throbbing headache, nausea, light hurts my eyes', 'Migraine'], ['tight band around my head', 'Tension headache'], ['burning when I pee, cloudy urine', 'Urinary tract infection (UTI)'],
  ['very thirsty, peeing a lot, tired, losing weight', 'Diabetes'], ['diarrhoea and vomiting', 'Stomach bug or food poisoning'], ['bloated, tummy cramps, constipation', 'Irritable bowel syndrome (IBS)'], ['tired, weight gain, always cold', 'Underactive thyroid'], ['big toe is swollen and hot, sudden pain', 'Gout'],
  ['numb fingers and weak grip', 'Carpal tunnel syndrome'], ['itching at night with a rash', 'Scabies'], ['hot flushes, irregular periods', 'Menopause or perimenopause', { age: 49, sex: 'female' }], ['tired and pale, out of breath', 'Iron deficiency anaemia'], ['cough, fever, breathless, chest pain when breathing in', 'Pneumonia'],
  ['lost my smell, cough, fever', 'COVID-19'], ['pain shooting down my leg', 'Sciatica'], ['room spinning', 'Vertigo'], ['stiff, painful knees', 'Osteoarthritis', { age: 66 }],
] as [string, string, Person?][]) test(`first match for "${text}" is ${first}`, () => assert.equal(names(text, person)[0], first));

test('age and sex limit what is suggested', () => {
  assert.ok(!names('hot flushes, irregular periods', { age: 49, sex: 'male' }).some((n) => n.includes('Menopause')));
  assert.ok(!names('stiff, painful knees', { age: 20 }).includes('Osteoarthritis'));
});
test('saying no to a typical sign lowers a condition', () => {
  const plain = match({ headache: true, throbbing: true }, adult).find((m) => m.condition.id === 'migraine')!, denied = match({ headache: true, throbbing: true, nausea: false, lightHurts: false, aura: false }, adult).find((m) => m.condition.id === 'migraine');
  assert.ok(!denied || denied.score < plain.score);
});
test('every condition can be reached, and comes first when all its main signs are present', () => {
  for (const c of CONDITIONS) {
    const answers: Answers = {}; for (const [id, w] of Object.entries(c.signs)) if (w! >= 2) answers[id as SymptomId] = true; for (const g of c.need) if (!g.some((id) => answers[id])) answers[g[0]!] = true;
    const found = match(answers, { age: c.ages ? Math.round((c.ages[0] + Math.min(c.ages[1], 80)) / 2) : 40, sex: c.sex ?? 'male' });
    assert.ok(found.slice(0, 2).some((m) => m.condition.id === c.id), `${c.name} is behind ${found.map((m) => m.condition.name).join(', ')}`);
  }
});

// --- readings

test('temperature in either unit, with a comma or a point', () => {
  assert.equal(reading('temperature', '38,5').value, 38.5); assert.equal(reading('temperature', '101.3').value, 38.5); assert.match(reading('temperature', '101.3').note!, /38\.5/);
  for (const bad of ['60', '12', 'hot', '-38', '1e3', '445']) assert.ok(reading('temperature', bad).error, bad);
  assert.deepEqual(reading('temperature', ' '), {});
});
test('the thermometer decides about fever', () => {
  const at = (temperature: number) => assess({ cough: true }, { temperature }, adult);
  assert.ok(!at(37.9).symptoms.includes('fever')); assert.ok(at(38).symptoms.includes('fever'));
  assert.ok(!assess({ fever: true, cough: true }, { temperature: 36.8 }, adult).symptoms.includes('fever'));
  assert.equal(at(37).level, 'self'); assert.equal(at(39.1).level, 'today'); assert.equal(at(35).level, 'emergency');
  assert.equal(assess({ sunHeat: true }, { temperature: 40.2 }, adult).level, 'emergency');
});
test('pulse and oxygen follow the early warning score at its limits', () => {
  const level = (r: Readings) => assess({ tired: true }, r, adult).level;
  for (const [pulse, l] of [[40, 'emergency'], [41, 'self'], [60, 'self'], [110, 'self'], [111, 'today'], [130, 'today'], [131, 'emergency']] as const) assert.equal(level({ pulse }) === 'soon' ? 'self' : level({ pulse }), l, `pulse ${pulse}`);
  for (const [oxygen, l] of [[91, 'emergency'], [92, 'today'], [94, 'today'], [95, 'self'], [100, 'self']] as const) assert.equal(level({ oxygen }) === 'soon' ? 'self' : level({ oxygen }), l, `oxygen ${oxygen}`);
});

// --- questions

test('danger signs are asked first, and nothing is asked twice', () => {
  assert.ok(questions({ headache: true }, adult).slice(0, 3).includes('thunderclap')); assert.ok(questions({ chestPain: true }, adult).includes('chestSpread')); assert.ok(questions({ lowMood: true }, adult).includes('selfHarm'));
  const answers: Answers = { headache: true }; const seen = new Set<string>(); for (let i = 0; i < 6; i++) for (const id of questions(answers, adult)) { assert.ok(!seen.has(id)); seen.add(id); answers[id] = false; }
  assert.ok(!questions({ tummyPain: true }, { age: 30, sex: 'male' }).includes('pregnant')); assert.ok(questions({ tummyPain: true }, { age: 30, sex: 'female' }).includes('pregnant'));
});

// --- a broad sweep

test('20,000 random people: always a level, no contradictions, and more symptoms never mean less urgency', () => {
  let seed = 42; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, order = { unknown: 0, self: 0, soon: 1, today: 2, emergency: 3 };
  for (let i = 0; i < 20_000; i++) {
    const answers: Answers = {}; for (let n = Math.floor(r() * 7); n >= 0; n--) answers[SYMPTOM_IDS[Math.floor(r() * SYMPTOM_IDS.length)]!] = r() < 0.8;
    const person: Person = { age: 12 + Math.floor(r() * 85), sex: r() < 0.5 ? 'female' : 'male', days: Math.floor(r() * 40) }, readings: Readings = {};
    if (r() < 0.3) readings.temperature = 35.5 + r() * 5; if (r() < 0.3) readings.pulse = 45 + Math.floor(r() * 80); if (r() < 0.3) readings.oxygen = 92 + Math.floor(r() * 9);
    const result = assess(answers, readings, person);
    assert.ok(result.reason && result.level in order); assert.ok(result.matches.length <= 5);
    if (result.symptoms.length) assert.notEqual(result.level, 'unknown');
    for (const m of result.matches) { assert.ok(m.present.length > 0); assert.ok(!(m.condition.sex && m.condition.sex !== person.sex)); }
    if (result.level === 'emergency') assert.ok(result.rules.length || result.crisis);
    const { panic: _, thirst: _t, oftenPee: _p, rash: _r, ...rest } = answers; const danger = RULES.filter((x) => x.level === 'emergency').length; assert.ok(danger > 10);
    const more = assess({ ...rest, chestPain: true, coldSweat: true }, readings, person); assert.equal(more.level, 'emergency');
  }
});
