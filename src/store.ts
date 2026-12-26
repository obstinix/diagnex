import type { Answers, Level } from './engine/index.ts';

export interface Profile { age: string; sex: '' | 'female' | 'male'; country: string; conditions: string; medicines: string; allergies: string }
export interface Saved { id: string; at: string; level: Level; symptoms: string[]; matches: string[]; summary: string }
export interface Draft { answers: Answers; text: string; days: string; temperature: string; pulse: string; oxygen: string }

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

const EMPTY: Profile = { age: '', sex: '', country: '', conditions: '', medicines: '', allergies: '' };
const object = (v: unknown) => typeof v === 'object' && v !== null && !Array.isArray(v);
export const store = {
  profile: (): Profile => { const p = { ...EMPTY, ...get<Partial<Profile>>('diagnex.profile', {}, object) }; for (const k of Object.keys(EMPTY) as (keyof Profile)[]) if (typeof p[k] !== 'string') (p as Record<string, string>)[k] = ''; return { ...p, country: p.country in COUNTRIES ? p.country : guess() }; },
  saveProfile: (p: Profile) => set('diagnex.profile', p),
  history: () => get<Saved[]>('diagnex.history', [], Array.isArray).filter((h) => object(h) && typeof h.summary === 'string' && Array.isArray(h.symptoms) && Array.isArray(h.matches)),
  saveHistory: (h: Saved[]) => set('diagnex.history', h.slice(0, 50)),
  clear: () => { try { for (const k of Object.keys(localStorage)) if (k.startsWith('diagnex')) localStorage.removeItem(k); } catch { /* nothing was stored */ } },
};
