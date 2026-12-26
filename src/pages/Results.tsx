import { useState, type RefObject } from 'react';
import { SYMPTOMS, type Answers, type Level, type Person, type Readings, type Result, type SymptomId } from '../engine/index.ts';
import { COUNTRIES, store, type Draft, type Profile } from '../store';

export const LEVELS: Record<Level, { title: string; short: string }> = {
  emergency: { title: 'Get emergency help now', short: 'Emergency' }, today: { title: 'Get medical advice today', short: 'Today' }, soon: { title: 'Make an appointment with a doctor', short: 'Doctor\u2019s appointment' },
  self: { title: 'You can probably look after this at home', short: 'At home' }, unknown: { title: 'There is not enough to go on', short: 'Not enough information' },
};
const LADDER: Level[] = ['self', 'soon', 'today', 'emergency'];
const names = (ids: SymptomId[]) => ids.map((id) => SYMPTOMS[id].label.toLowerCase()).join(', ');

function summarise(p: { result: Result; answers: Answers; readings: Readings; profile: Profile; person: Person; draft: Draft; at: string }) {
  const { result, answers, readings, profile, person } = p, no = (Object.keys(answers) as SymptomId[]).filter((id) => answers[id] === false);
  const line = (l: string, v: string | number | undefined) => v ? `${l}: ${v}` : '';
  return ['Symptom summary from Diagnex (not a diagnosis)', p.at, '', line('Age', String(person.age)), line('Sex at birth', person.sex), line('Has', names(result.symptoms)), line('Does not have', names(no)),
    line('For', { 1: 'up to 2 days', 3: '2 to 3 days', 6: '4 to 7 days', 14: '1 to 3 weeks', 60: 'more than 3 weeks' }[person.days ?? 0]), line('Temperature', readings.temperature && `${readings.temperature} \u00b0C`), line('Pulse', readings.pulse && `${readings.pulse} per minute`), line('Oxygen', readings.oxygen && `${readings.oxygen}%`),
    line('In their own words', p.draft.text.trim()), line('Long-term conditions', profile.conditions), line('Medicines', profile.medicines), line('Allergies', profile.allergies), '', `Advice shown: ${LEVELS[result.level].title}`].filter((l, i, a) => l || a[i - 1]).join('\n');
}

export function Results({ result, answers, readings, profile, person, draft, heading, back, restart }: { result: Result; answers: Answers; readings: Readings; profile: Profile; person: Person; draft: Draft; heading: RefObject<HTMLHeadingElement | null>; back: () => void; restart: () => void }) {
  const [at] = useState(() => new Date());
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const country = COUNTRIES[profile.country]!, { level, matches, rules, crisis } = result;
  const summary = summarise({ result, answers, readings, profile, person, draft, at: at.toLocaleString() });
  const save = () => { const ok = store.saveHistory([{ id: at.toISOString(), at: at.toISOString(), level, symptoms: result.symptoms.map((id) => SYMPTOMS[id].label), matches: matches.map((m) => m.condition.name), summary }, ...store.history()]); setSaved(ok); setNote(ok ? 'Saved on this device. You find it under You.' : 'This browser does not allow saving.'); };
  const copy = async () => { try { await navigator.clipboard.writeText(summary); setNote('Copied.'); } catch { setNote('Copying is blocked. Open the summary below and select the text.'); } };
  return (
    <main id="main" tabIndex={-1} className={`result ${level}`}>
      <section className="verdict">
        <h1 ref={heading} tabIndex={-1}>{crisis && !rules.length ? 'Please talk to someone now' : LEVELS[level].title}</h1>
        <p className="lede">{result.reason}</p>
        {level !== 'unknown' && <ol className="ladder" aria-label="How soon">{LADDER.map((l) => <li key={l} aria-current={l === level ? 'step' : undefined}>{LEVELS[l].short}</li>)}</ol>}
        {crisis && <div className="act"><p><b>If you might act on these thoughts, or have already hurt yourself, call {country.emergency || 'your local emergency number'}.</b> Otherwise, trained people will listen at any hour:</p><p className="calls">{country.crisis && <a className="button" href={`tel:${country.crisis.number.replace(/ /g, '')}`}>Call {country.crisis.name}, {country.crisis.number}</a>}<a className="button quiet" href="https://findahelpline.com">Helplines in other countries</a></p><p>Tell somebody near you, and do not stay alone if you can avoid it.</p></div>}
        {level === 'emergency' && rules.length > 0 && <div className="act"><p className="calls">{country.emergency ? <a className="button" href={`tel:${country.emergency}`}>Call {country.emergency}</a> : <b>Call your local emergency number.</b>}<a className="button quiet" href="#/care">Find a hospital</a></p><p>Do not drive yourself. Unlock the door, and keep your phone with you.</p></div>}
        {level === 'today' && <div className="act"><p>Call a doctor, an urgent care clinic or a medical advice line today. Go to a hospital if you cannot reach one, or if it gets worse.</p><p className="calls"><a className="button" href="#/care">Find care near you</a></p></div>}
        {level === 'unknown' && <div className="act"><p>Describe what you feel in a few more words. If you are worried, ask a doctor, whatever this page says.</p></div>}
      </section>
      {rules.length > 0 && <section aria-labelledby="why"><h2 id="why">Why</h2><ul className="why">{rules.map((r) => <li key={r.id}><p>{r.why}</p><a href={r.source}>Read the source</a></li>)}</ul></section>}
      {matches.length > 0 && !(crisis && !rules.length) && <section aria-labelledby="fit"><h2 id="fit">{level === 'emergency' ? 'Less urgent things that share these symptoms' : 'What it could be'}</h2>
        <p>{level === 'emergency' ? 'Do not let this list delay you.' : 'These conditions share your symptoms. It may be one of them, or something else.'}</p>
        <ul className="matches">{matches.map((m) => <li key={m.condition.id}><div><h3>{m.condition.name}</h3><span className={`fit ${m.fit}`}>{m.fit === 'strong' ? 'Fits well' : 'Fits in part'}</span></div><p>{m.condition.about}</p>
          <dl><div><dt>You have</dt><dd>{names(m.present)}</dd></div>{m.missing.length > 0 && <div><dt>Also typical, not mentioned</dt><dd>{names(m.missing)}</dd></div>}{m.denied.length > 0 && <div><dt>Typical, but you said no</dt><dd>{names(m.denied)}</dd></div>}</dl><a href={m.condition.nhs}>{m.condition.name} on nhs.uk</a></li>)}</ul></section>}
      {(level === 'self' || level === 'soon') && <section aria-labelledby="worse"><h2 id="worse">When to act sooner</h2><p>Get help at once if you have chest pain, trouble breathing, a sudden severe headache or tummy pain, confusion, weakness on one side, or a rash that does not fade under a glass. Get advice if it becomes worse or does not improve.</p></section>}
      <section aria-labelledby="take"><h2 id="take">Take it with you</h2><p>A summary for a doctor, with your readings and the details you entered.</p>
        <div className="buttons no-print"><button className="button quiet" onClick={() => void copy()}>Copy</button><button className="button quiet" onClick={() => print()}>Print or save as PDF</button><button className="button quiet" onClick={save} disabled={saved}>Save on this device</button></div><p role="status">{note}</p>
        <details><summary>Read the summary</summary><pre>{summary}</pre></details></section>
      <div className="buttons no-print"><button className="button quiet" onClick={back}>Change my answers</button><button className="button quiet" onClick={restart}>Start again</button></div>
    </main>
  );
}
