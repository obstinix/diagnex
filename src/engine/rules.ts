import type { SymptomId } from './symptoms.ts';

export type Level = 'emergency' | 'today' | 'soon' | 'self' | 'unknown';
export interface Readings { temperature?: number; pulse?: number; oxygen?: number }
export interface Person { age: number; sex?: 'female' | 'male'; days?: number }
export interface Known { has: (...ids: SymptomId[]) => boolean; any: (...ids: SymptomId[]) => boolean; readings: Readings; person: Person }
export interface Rule { id: string; level: 'emergency' | 'today'; why: string; source: string; when: (k: Known) => boolean }

const nhs = (path: string) => `https://www.nhs.uk/${path}/`;
/** Royal College of Physicians, National Early Warning Score 2. A reading that alone scores 3 calls for an urgent response. */
const NEWS2 = 'https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/';

const e = (id: string, why: string, source: string, when: Rule['when']): Rule => ({ id, level: 'emergency', why, source, when });
const t = (id: string, why: string, source: string, when: Rule['when']): Rule => ({ id, level: 'today', why, source, when });

/** Checked before anything else, whatever the likely cause. Wording and combinations follow the linked pages. */
export const RULES: Rule[] = [
  e('heart', 'Chest pain with sweating, sickness, faintness or breathlessness, or pain that spreads or feels like squeezing, can be a heart attack.', nhs('symptoms/chest-pain'), (k) => k.has('chestPress') || (k.has('chestPain') && k.any('chestSpread', 'coldSweat', 'nausea', 'vomiting', 'faint', 'breathless'))),
  e('stroke', 'A dropped face, weakness on one side, slurred speech or sudden loss of vision can be a stroke, even if it has stopped.', nhs('conditions/stroke/symptoms'), (k) => k.any('faceDroop', 'weakSide', 'speech')),
  e('breathing', 'Severe difficulty breathing needs help now.', nhs('symptoms/shortness-of-breath'), (k) => k.has('severeBreath') || (k.has('breathless') && k.any('confused', 'blueLips'))),
  e('blue', 'Blue, grey or very pale lips or skin mean the body may be short of oxygen.', nhs('conditions/sepsis'), (k) => k.has('blueLips')),
  e('allergy', 'Swelling of the lips, tongue or throat, or a rash with trouble breathing, can be a severe allergic reaction.', nhs('conditions/anaphylaxis'), (k) => k.has('swelling') || (k.any('hives') && k.any('breathless', 'wheeze', 'faint'))),
  e('meningitis', 'A rash that does not fade under a glass, or a stiff neck with a high temperature or headache, can be meningitis or sepsis.', nhs('conditions/meningitis'), (k) => k.has('purpleRash') || (k.has('stiffNeck') && k.any('fever', 'lightHurts', 'confused', 'vomiting') && k.any('fever', 'headache'))),
  e('confusion', 'New confusion or being very hard to wake needs help now.', nhs('conditions/sepsis'), (k) => k.has('confused')),
  e('seizure', 'A fit needs emergency care, unless it is known epilepsy with a care plan.', nhs('symptoms/headaches'), (k) => k.has('seizure')),
  e('headache', 'A sudden, extremely painful headache, or a headache with loss of vision or after a head injury, must be checked at once.', nhs('symptoms/headaches'), (k) => k.has('thunderclap') || (k.has('headache') && k.any('vision', 'headInjury'))),
  e('lungclot', 'Sudden breathlessness with a swollen, painful leg, fainting or a racing heart can be a blood clot in the lungs.', nhs('conditions/pulmonary-embolism'), (k) => (k.has('calf') && k.any('breathless', 'chestPain', 'coughBlood')) || (k.has('breathless') && k.any('faint')) || (k.has('chestPain') && k.any('palpitations', 'coughBlood'))),
  e('spine', 'Numbness around the genitals, loss of bladder or bowel control, or weakness in both legs can mean pressure on the nerves of the spine.', nhs('conditions/back-pain'), (k) => k.has('saddle') || (k.has('backPain') && k.any('bothLegs', 'chestPain', 'noPee'))),
  e('bleeding', 'Vomiting blood, or black and sticky poo, can mean bleeding inside.', nhs('symptoms/stomach-ache'), (k) => k.any('vomitBlood', 'blackPoo')),
  e('tummy', 'Sudden, severe tummy pain needs emergency care.', nhs('symptoms/stomach-ache'), (k) => k.has('severeTummy') || (k.has('tummyPain') && k.any('noPee', 'breathless'))),
  e('pregnancy', 'Tummy pain or bleeding with faintness or shoulder pain in pregnancy can be an ectopic pregnancy.', nhs('conditions/ectopic-pregnancy/symptoms'), (k) => k.has('pregnant') && k.any('tummyPain', 'vaginalBleed', 'severeTummy') && k.any('faint', 'severeTummy', 'dizzySpin')),
  e('heatstroke', 'A very high temperature, confusion, or fast breathing after heat can be heatstroke.', nhs('conditions/heat-exhaustion-heatstroke'), (k) => k.has('sunHeat') && (k.any('breathless', 'confused', 'seizure', 'faint') || (k.readings.temperature ?? 0) >= 40)),
  e('heartbeat', 'A racing or fluttering heart with chest pain, breathlessness or faintness needs emergency care.', nhs('symptoms/heart-palpitations'), (k) => k.has('palpitations') && k.any('chestPain', 'breathless', 'faint') && !k.has('panic')),
  e('oxygenlow', 'An oxygen level of 91% or less is dangerously low. If the reading looks wrong, warm your finger and measure again.', NEWS2, (k) => (k.readings.oxygen ?? 100) <= 91),
  e('pulse', 'A resting pulse of 131 or more, or 40 or less, needs an urgent check.', NEWS2, (k) => k.readings.pulse !== undefined && (k.readings.pulse >= 131 || k.readings.pulse <= 40)),
  e('cold', 'A body temperature of 35\u00b0C or less is hypothermia, or a sign of severe infection.', NEWS2, (k) => (k.readings.temperature ?? 37) <= 35),

  t('chest', 'New chest pain should be checked today, even when it is mild. If it does not go away, call an ambulance.', nhs('symptoms/chest-pain'), (k) => k.has('chestPain')),
  t('coughblood', 'Coughing up blood needs an urgent check.', nhs('symptoms/cough'), (k) => k.has('coughBlood')),
  t('breath', 'Being more short of breath than usual needs a check today.', nhs('symptoms/shortness-of-breath'), (k) => k.has('breathless')),
  t('leg', 'Pain and swelling in one leg can be a blood clot.', nhs('conditions/deep-vein-thrombosis-dvt'), (k) => k.has('calf')),
  t('headtoday', 'A headache with vomiting or eye problems needs a check today.', nhs('symptoms/headaches'), (k) => k.has('headache') && k.any('vomiting')),
  t('visionloss', 'Sudden changes in vision need a check today. If sight is suddenly lost, call an ambulance.', nhs('conditions/stroke/symptoms'), (k) => k.has('vision') && !k.any('thirst', 'oftenPee')),
  t('faintrule', 'Fainting without a clear reason needs a check.', nhs('symptoms/heart-palpitations'), (k) => k.has('faint') && !k.has('panic')),
  t('appendix', 'Tummy pain that moves to the lower right can be appendicitis. It gets worse quickly.', nhs('conditions/appendicitis'), (k) => k.has('lowerRight')),
  t('bloodpoo', 'Bloody diarrhoea, or blood in poo with tummy pain, needs a check today.', nhs('symptoms/diarrhoea-and-vomiting'), (k) => k.has('bloodPoo') && k.any('diarrhoea', 'tummyPain', 'fever')),
  t('fluids', 'If you cannot keep fluids down, you can become seriously dehydrated.', nhs('symptoms/diarrhoea-and-vomiting'), (k) => k.has('noFluids')),
  t('longvomit', 'Vomiting for more than 2 days, or diarrhoea for more than 7, needs a check.', nhs('symptoms/diarrhoea-and-vomiting'), (k) => (k.has('vomiting') && (k.person.days ?? 0) > 2) || (k.has('diarrhoea') && (k.person.days ?? 0) > 7)),
  t('yellow', 'Yellow skin or eyes needs a check today.', nhs('conditions/hepatitis'), (k) => k.has('jaundice')),
  t('kidney', 'Pain under the ribs at the side or back with a high temperature or shivering can be a kidney infection.', nhs('conditions/kidney-infection'), (k) => k.has('flankPain') && (k.any('fever', 'chills', 'bloodPee', 'vomiting') || k.has('pregnant'))),
  t('nopee', 'Not being able to pee needs a check today.', nhs('conditions/kidney-infection'), (k) => k.has('noPee')),
  t('pregnant', 'In pregnancy, tummy pain, bleeding, a high temperature or a urine infection should be checked today.', nhs('symptoms/stomach-ache'), (k) => k.has('pregnant') && k.any('tummyPain', 'vaginalBleed', 'fever', 'burningPee', 'headache')),
  t('tropics', 'A high temperature after travel to a tropical area must be tested for malaria the same day.', nhs('conditions/malaria'), (k) => k.has('travel') && k.any('fever', 'chills')),
  t('fevertoday', 'A high temperature that lasts more than 3 days, or is very high, needs advice.', nhs('symptoms/fever-in-adults'), (k) => (k.has('fever') && (k.person.days ?? 0) > 3) || (k.readings.temperature ?? 37) >= 39.1),
  t('eyepain', 'Red eyes with changes in vision or strong sensitivity to light need a check today.', nhs('conditions/conjunctivitis'), (k) => k.has('redEye') && k.any('vision', 'lightHurts') && !k.has('rash')),
  t('skin', 'Skin that is hot, painful and swollen can be a spreading infection.', nhs('conditions/cellulitis'), (k) => k.has('hotSkin')),
  t('shinglesrule', 'A painful rash on one side can be shingles. Medicine helps most in the first 3 days.', nhs('conditions/shingles'), (k) => k.has('bandRash')),
  t('oxygentoday', 'An oxygen level of 92 to 94% is lower than expected. Ask for advice today, unless a doctor has set you a lower target.', NEWS2, (k) => k.readings.oxygen !== undefined && k.readings.oxygen >= 92 && k.readings.oxygen <= 94),
  t('pulsetoday', 'A resting pulse of 111 to 130 is fast. Rest for 10 minutes and measure again. If it stays fast, get advice today.', NEWS2, (k) => k.readings.pulse !== undefined && k.readings.pulse >= 111 && k.readings.pulse <= 130),
];
