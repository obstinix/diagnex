import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { check, type Outcome } from './adapter';
import { imply, read, reading, withReadings, type Answers, type Person, type Readings, type SymptomId } from './engine/index.ts';
import { store, type Draft, type Profile, type Saved } from './store';

export const EMPTY: Draft = { answers: {}, unsure: [], text: '', days: '', temperature: '', pulse: '', oxygen: '', pain: 1, severity: 'mild' };

/** Everything the screens need to know about one check, worked out from what was entered. */
export interface Case { draft: Draft; profile: Profile; heard: Answers; understood: boolean; answers: Answers; inputs: Record<keyof Readings, ReturnType<typeof reading>>; readings: Readings; person: Person; ageOk: boolean; outcome: Outcome }
export function work(draft: Draft, profile: Profile): Case {
  const age = Number(profile.age), ageOk = /^\d{1,3}$/.test(profile.age.trim()) && age <= 120;
  // Without an age, danger signs are still checked, as for an adult.
  const person: Person = { age: ageOk ? age : 40, ...(profile.sex ? { sex: profile.sex } : {}), ...(draft.days ? { days: Number(draft.days) } : {}) };
  const inputs = { temperature: reading('temperature', draft.temperature), pulse: reading('pulse', draft.pulse), oxygen: reading('oxygen', draft.oxygen) };
  const readings: Readings = Object.fromEntries(Object.entries(inputs).filter(([, v]) => v.value !== undefined).map(([k, v]) => [k, v.value]));
  let heard: Answers = {}, understood = false, answers: Answers = { ...draft.answers }, outcome: Outcome = { ok: false };
  try {
    ({ answers: heard, understood } = read(draft.text));
    answers = imply({ ...heard, ...draft.answers });
    outcome = check(answers, readings, person, draft);
  } catch { /* outcome stays an error, and the screens say so */ }
  return { draft, profile, heard, understood, answers, inputs, readings, person, ageOk, outcome };
}
export const known = (c: Case) => withReadings(c.answers, c.readings);

export interface Finished { draft: Draft; profile: Profile; at: Date }
interface Session {
  draft: Draft; change: (patch: Partial<Draft>) => void; mark: (id: SymptomId, value: boolean | undefined) => void; /** Taps a symptom on or off. */ flip: (id: SymptomId) => void;
  profile: Profile; setProfile: (p: Profile) => void;
  now: Case; finished: Finished | undefined; finish: () => void; answer: (id: SymptomId, value: boolean | undefined) => void; restart: () => void; open: (h: Saved) => void; tell: (answers: Answers) => void;
}
const Context = createContext<Session>(null!);
export const useSession = () => useContext(Context);

/** The check lives in memory only. Nothing is stored unless the person saves it. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState(EMPTY), [profile, setProfile] = useState(store.profile), [finished, setFinished] = useState<Finished>();
  const now = useMemo(() => work(draft, profile), [draft, profile]);
  const put = (d: Draft, id: SymptomId, value: boolean | undefined, unsure = false): Draft => { const answers = { ...d.answers }; if (value === undefined) delete answers[id]; else answers[id] = value; return { ...d, answers, unsure: unsure ? [...d.unsure.filter((x) => x !== id), id] : d.unsure.filter((x) => x !== id) }; };
  return <Context.Provider value={{
    draft, now, profile, setProfile, finished,
    change: (patch) => setDraft((d) => ({ ...d, ...patch })),
    mark: (id, value) => setDraft((d) => put(d, id, value)),
    flip: (id) => setDraft((d) => put(d, id, now.answers[id] === true ? (now.heard[id] ? false : undefined) : true)),
    answer: (id, value) => { setDraft((d) => put(d, id, value, value === undefined)); setFinished((f) => f && { ...f, draft: put(f.draft, id, value, value === undefined) }); },
    finish: () => setFinished({ draft, profile, at: new Date() }),
    // Opens a saved check with the age and sex it was made with.
    open: (h) => { if (h.draft) setFinished({ draft: { ...EMPTY, ...h.draft }, profile: { ...profile, ...h.person }, at: new Date(h.at) }); },
    // Symptoms told to the assistant. A "no" never replaces a "yes".
    tell: (heard) => { const next = { ...draft, answers: { ...draft.answers } }; for (const [id, v] of Object.entries(heard) as [SymptomId, boolean][]) if (v || next.answers[id] === undefined) next.answers[id] = v; setDraft(next); setFinished({ draft: next, profile, at: new Date() }); },
    restart: () => { setDraft(EMPTY); setFinished(undefined); },
  }}>{children}</Context.Provider>;
}
