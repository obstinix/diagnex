/**
 * Turns what the engine says into what the screens draw. It holds no medical knowledge of its own:
 * every level, danger rule and condition comes from src/engine.
 */
import { assess, imply, type Answers, type Level, type Match, type Person, type Readings, type Result, type SymptomId, SYMPTOMS } from './engine/index.ts';

export type Severity = 'mild' | 'moderate' | 'severe';
export interface Felt { pain: number; severity: Severity }

/** The four levels in the colours of the original design, and a neutral look for "not enough information". */
export const LOOK: Record<Level, { title: string; short: string; icon: string; tint: string; color: string }> = {
  self: { title: 'Monitor at Home', short: 'At home', icon: '✅', tint: '#D1FAE5', color: '#10B981' },
  soon: { title: 'See a Doctor Soon', short: 'Doctor soon', icon: '⚠️', tint: '#FEF3C7', color: '#F59E0B' },
  today: { title: 'Seek Care Today', short: 'Today', icon: '🔶', tint: '#FFE4CC', color: '#F97316' },
  emergency: { title: 'Get Emergency Help Now', short: 'Emergency', icon: '🚨', tint: '#FFD6D6', color: '#EF4444' },
  unknown: { title: 'Not Enough Information', short: 'Not known', icon: '💬', tint: '#F1EDEE', color: '#8A7B7F' },
};
export const LADDER = ['self', 'soon', 'today', 'emergency'] as const;

/** One bar: how much of a condition's typical pattern was described. It is not a chance of having it. */
export interface Fit { match: Match; words: 'Fits well' | 'Fits in part'; length: number; have: number; of: number }
export const STRONG = 0.8;
export function fit(match: Match): Fit {
  const signs = Object.entries(match.condition.signs) as [SymptomId, number][];
  const sum = (list: [SymptomId, number][]) => list.reduce((n, [, w]) => n + w, 0);
  const share = (sum(signs.filter(([id]) => match.present.includes(id))) - sum(signs.filter(([id]) => match.denied.includes(id))) * 0.8) / sum(signs.filter(([, w]) => w >= 2));
  // The engine decides what fits well. A bar never crosses that line on its own.
  const length = match.fit === 'strong' ? Math.min(1, Math.max(STRONG, share)) : Math.min(STRONG - 0.04, Math.max(0.08, share));
  return { match, words: match.fit === 'strong' ? 'Fits well' : 'Fits in part', length, have: match.present.length, of: signs.length };
}

export const SYSTEMS = ['Heart', 'Breathing', 'Nerves & mood', 'Digestion', 'Urinary & periods', 'Skin & eyes', 'Joints & muscles', 'General'] as const;
type System = typeof SYSTEMS[number];
const BY_GROUP: Record<string, System> = { General: 'General', 'Nose, throat and chest': 'Breathing', 'Head and nerves': 'Nerves & mood', Mood: 'Nerves & mood', 'Stomach and bowels': 'Digestion', 'Urine and periods': 'Urinary & periods', 'Skin and eyes': 'Skin & eyes', 'Back, joints and legs': 'Joints & muscles' };
const BY_ID: Partial<Record<SymptomId, System>> = { palpitations: 'Heart', faint: 'Heart', chestPain: 'Heart', chestSpread: 'Heart', chestPress: 'Heart', exertion: 'Heart', calf: 'Heart', aches: 'Joints & muscles' };
export const systemOf = (id: SymptomId): System => BY_ID[id] ?? BY_GROUP[SYMPTOMS[id].group] ?? 'General';
/** Counts symptoms per body system. "Throbbing headache" also sets "headache" in the engine, but is one symptom here. */
export function systems(ids: SymptomId[]): number[] {
  const general = new Set(ids.flatMap((id) => (Object.keys(imply({ [id]: true })) as SymptomId[]).filter((x) => x !== id)));
  const own = ids.filter((id) => !general.has(id));
  return SYSTEMS.map((s) => own.filter((id) => systemOf(id) === s).length);
}

export interface View { result: Result; level: Level; reason: string; raised: boolean; fits: Fit[]; systems: number[]; crisisOnly: boolean }
export type Outcome = { ok: true; view: View } | { ok: false };

/** Pain and self-rated severity can raise the advice by one step, up to "today". They never lower it. */
export function withCaution(level: Level, felt: Felt): Level {
  if (felt.pain < 8 && felt.severity !== 'severe') return level;
  return level === 'self' ? 'soon' : level === 'soon' ? 'today' : level;
}

/** If the engine fails, the answer is an error, never a level. */
export function check(answers: Answers, readings: Readings, person: Person, felt: Felt, engine: typeof assess = assess): Outcome {
  try {
    const result = engine(answers, readings, person);
    if (!result || !(result.level in LOOK)) return { ok: false };
    const level = withCaution(result.level, felt), raised = level !== result.level;
    const rated = [felt.pain >= 8 && `your pain ${felt.pain} out of 10`, felt.severity === 'severe' && 'your symptoms severe'].filter(Boolean).join(' and ');
    return { ok: true, view: { result, level, raised, reason: raised ? `You rated ${rated}. That is reason enough to be seen sooner than the symptoms alone suggest.` : result.reason, fits: result.matches.map(fit), systems: systems(result.symptoms), crisisOnly: result.crisis && !result.rules.length } };
  } catch { return { ok: false }; }
}

/** How a reading compares with the usual range. Limits are those of NEWS2, which the danger rules also use. */
export function rate(kind: keyof Readings, v: number): Level {
  if (kind === 'pulse') return v <= 40 || v >= 131 ? 'emergency' : v >= 111 ? 'today' : v <= 50 || v >= 91 ? 'soon' : 'self';
  if (kind === 'oxygen') return v <= 91 ? 'emergency' : v <= 94 ? 'today' : v === 95 ? 'soon' : 'self';
  return v <= 35 ? 'emergency' : v >= 39.1 ? 'today' : v <= 36 || v >= 38 ? 'soon' : 'self';
}

const SOONER = 'Get help at once if you have chest pain, trouble breathing, a sudden severe headache or tummy pain, confusion, weakness on one side, or a rash that does not fade under a glass.';
export function advice(level: Level): string[] {
  if (level === 'emergency') return ['Do not drive yourself.', 'Unlock the door, and keep your phone with you.'];
  if (level === 'today') return ['Call a doctor, an urgent care clinic or a medical advice line today.', 'Go to a hospital if you cannot reach one, or if it gets worse.'];
  if (level === 'soon') return ['Make an appointment with a doctor, and take this result with you.', SOONER, 'Get advice sooner if it becomes worse.'];
  if (level === 'self') return ['You can probably look after this at home.', SOONER, 'Get advice if it becomes worse or does not improve.'];
  return ['Describe what you feel in a few more words.', 'If you are worried, ask a doctor, whatever this page says.'];
}
