import type { Answers, Level, Readings, SymptomId } from './engine/index.ts';
import type { Severity } from './adapter.ts';

export interface Profile { name: string; age: string; sex: '' | 'female' | 'male'; country: string; bloodType: string; conditions: string; medicines: string; allergies: string; contact: string }
export interface Saved { id: string; at: string; level: Level; symptoms: string[]; matches: string[]; summary: string; readings?: Readings; draft?: Draft; person?: { age: string; sex: Profile['sex'] } }
export interface Draft { answers: Answers; unsure: SymptomId[]; text: string; days: string; temperature: string; pulse: string; oxygen: string; pain: number; severity: Severity }

function get<T>(key: string, fallback: T, ok: (v: unknown) => boolean): T {
  try { const v: unknown = JSON.parse(localStorage.getItem(key) ?? 'null'); return ok(v) ? v as T : fallback; } catch { return fallback; }
}
/** Returns false when the browser refuses to store, so the page can say so. */
function set(key: string, value: unknown): boolean { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }

export const COUNTRIES: Record<string, { name: string; emergency: string; crisis?: { name: string; number: string } }> = {
  IN: { name: 'India', emergency: '112', crisis: { name: 'Tele MANAS', number: '14416' } },
  GB: { name: 'United Kingdom', emergency: '999', crisis: { name: 'Samaritans', number: '116 123' } },
  US: { name: 'United States', emergency: '911', crisis: { name: '988 Lifeline', number: '988' } },
  EU: { name: 'European Union', emergency: '112' },
  XX: { name: 'Somewhere else', emergency: '' },
};
function guess() { const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''; return /Kolkata|Calcutta/.test(zone) ? 'IN' : zone === 'Europe/London' ? 'GB' : zone.startsWith('Europe/') ? 'EU' : /^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit)/.test(zone) ? 'US' : 'XX'; }

const EMPTY: Profile = { name: '', age: '', sex: '', country: '', bloodType: '', conditions: '', medicines: '', allergies: '', contact: '' };
const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown) => typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';

// --- Data from the first version (keys with an underscore) ----------------------------------

const OLD_LEVEL: Record<string, Level> = { low: 'self', medium: 'soon', high: 'today', critical: 'emergency' };

export function fromOldProfile(v: unknown): Partial<Profile> {
  if (!object(v)) return {};
  const sex = /^\s*(f|female|woman)\s*$/i.test(text(v.gender)) ? 'female' : /^\s*(m|male|man)\s*$/i.test(text(v.gender)) ? 'male' : '';
  return { name: text(v.name), age: text(v.age), sex, bloodType: text(v.bloodType), medicines: text(v.medications), allergies: text(v.allergies), contact: text(v.emergencyContact) };
}
/** The first version stored a check in two shapes: automatically as { symptoms, result }, and as a bare result with its + button. */
export function fromOldCheck(v: unknown): Saved | undefined {
  if (!object(v)) return;
  const r = object(v.result) ? v.result : v, when = new Date((v.timestamp ?? r.timestamp ?? r.analyzedAt) as string | number);
  const level = OLD_LEVEL[text(r.severity)];
  if (!level || Number.isNaN(when.getTime())) return;
  const symptoms = text(v.symptoms ?? r.symptomsText), matches = (Array.isArray(r.conditions) ? r.conditions : []).map((c) => object(c) ? text(c.name) : '').filter(Boolean);
  return { id: text(v.id) || when.toISOString(), at: when.toISOString(), level, symptoms: symptoms.split(',').map((s) => s.trim()).filter(Boolean), matches, summary: ['Check from an earlier version of Diagnex (not a diagnosis)', when.toLocaleString(), '', symptoms && `In their own words: ${symptoms}`, `Advice shown then: ${text(r.severityLabel)}`].filter(Boolean).join('\n') };
}

/** Checks saved by version 2 hold their readings only inside the text. */
export function readingsOf(h: Saved): Readings {
  if (h.readings) return h.readings;
  const n = (find: RegExp) => { const v = Number(h.summary.match(find)?.[1]); return Number.isFinite(v) ? v : undefined; };
  const temperature = n(/^Temperature: ([\d.]+)/m), pulse = n(/^Pulse: (\d+)/m), oxygen = n(/^Oxygen: (\d+)/m);
  return { ...(temperature === undefined ? {} : { temperature }), ...(pulse === undefined ? {} : { pulse }), ...(oxygen === undefined ? {} : { oxygen }) };
}
export function ago(iso: string, now = Date.now()): string {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000), say = (n: number, w: string) => `${Math.floor(n)} ${w}${Math.floor(n) === 1 ? '' : 's'} ago`;
  return s < 60 ? 'Just now' : s < 3600 ? say(s / 60, 'min') : s < 86400 ? say(s / 3600, 'hour') : s < 172800 ? 'Yesterday' : say(s / 86400, 'day');
}

const valid = (h: unknown): h is Saved => object(h) && typeof h.summary === 'string' && typeof h.at === 'string' && typeof h.level === 'string' && !Number.isNaN(Date.parse(h.at)) && Array.isArray(h.symptoms) && Array.isArray(h.matches);
export const store = {
  profile: (): Profile => {
    const p = { ...EMPTY, ...fromOldProfile(get('diagnex_profile', {}, object)), ...get<Partial<Profile>>('diagnex.profile', {}, object) };
    for (const k of Object.keys(EMPTY) as (keyof Profile)[]) if (typeof p[k] !== 'string') (p as Record<string, string>)[k] = '';
    return { ...p, country: p.country in COUNTRIES ? p.country : guess() };
  },
  saveProfile: (p: Profile) => set('diagnex.profile', p),
  history: (): Saved[] => {
    const now = get<unknown[]>('diagnex.history', [], Array.isArray).filter(valid), old = get<unknown[]>('diagnex_history', [], Array.isArray).map(fromOldCheck).filter((h) => h !== undefined);
    return [...now, ...old].sort((a, b) => b.at.localeCompare(a.at));
  },
  /** The list already holds the old checks, so the old copy goes once the new one is safely written. */
  saveHistory: (h: Saved[]) => { const ok = set('diagnex.history', h.slice(0, 50)); if (ok) try { localStorage.removeItem('diagnex_history'); } catch { /* it stays readable */ } return ok; },
  clear: () => { try { for (const k of Object.keys(localStorage)) if (k.startsWith('diagnex')) localStorage.removeItem(k); } catch { /* nothing was stored */ } },
};
