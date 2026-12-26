import { useEffect, useMemo, useRef, useState } from 'react';
import { assess, imply, questions, read, reading, SYMPTOM_IDS, SYMPTOMS, withReadings, type Answers, type Readings, type SymptomId } from '../engine/index.ts';
import { store, type Draft } from '../store';
import { Results } from './Results';

const EMPTY: Draft = { answers: {}, text: '', days: '', temperature: '', pulse: '', oxygen: '' };
const COMMON: SymptomId[] = ['fever', 'cough', 'headache', 'soreThroat', 'runnyNose', 'tummyPain', 'nausea', 'diarrhoea', 'tired', 'backPain', 'rash', 'dizzySpin'];
const DURATION = [['1', 'Today or yesterday'], ['3', '2 to 3 days'], ['6', '4 to 7 days'], ['14', '1 to 3 weeks'], ['60', 'Longer']] as const;
type Step = 'say' | 'details' | 'ask' | 'result';
const STEPS: Step[] = ['say', 'details', 'ask'];

function Picker({ answers, toggle }: { answers: Answers; toggle: (id: SymptomId) => void }) {
  const [find, setFind] = useState('');
  const words = find.toLowerCase().trim(), hit = words ? read(find).answers : {};
  const shown = words ? SYMPTOM_IDS.filter((id) => id in hit || SYMPTOMS[id].label.toLowerCase().includes(words)) : [];
  const groups = [...new Set(SYMPTOM_IDS.map((id) => SYMPTOMS[id].group))];
  const chip = (id: SymptomId) => <button key={id} type="button" className="chip" aria-pressed={answers[id] === true} onClick={() => toggle(id)}>{SYMPTOMS[id].label}</button>;
  return (
    <details className="picker"><summary>Choose from the full list</summary>
      <label className="field">Find a symptom<input type="search" value={find} onChange={(e) => setFind(e.target.value)} /></label>
      {words ? <div className="chips">{shown.length ? shown.map(chip) : <p>No symptom matches "{find}". Try another word.</p>}</div>
        : groups.map((g) => <fieldset key={g}><legend>{g}</legend><div className="chips">{SYMPTOM_IDS.filter((id) => SYMPTOMS[id].group === g).map(chip)}</div></fieldset>)}
    </details>
  );
}

export function Check() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [profile, setProfile] = useState(store.profile);
  const [step, setStep] = useState<Step>('say');
  const [error, setError] = useState('');
  const [asked, setAsked] = useState<SymptomId[]>([]);
  const heading = useRef<HTMLHeadingElement>(null), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } scrollTo(0, 0); heading.current?.focus({ preventScroll: true }); setError(''); }, [step]);

  // What the text says, with everything the person ticked or corrected on top.
  const heard = useMemo(() => read(draft.text), [draft.text]);
  const answers = useMemo(() => imply({ ...heard.answers, ...draft.answers }), [heard, draft.answers]);
  const yes = SYMPTOM_IDS.filter((id) => answers[id] === true), no = SYMPTOM_IDS.filter((id) => answers[id] === false);
  const set = (patch: Partial<Draft>) => { setDraft((d) => ({ ...d, ...patch })); setError(''); };
  const mark = (id: SymptomId, value: boolean | undefined) => setDraft((d) => { const next = { ...d.answers }; if (value === undefined) delete next[id]; else next[id] = value; return { ...d, answers: next }; });
  const toggle = (id: SymptomId) => { setError(''); mark(id, answers[id] === true ? (heard.answers[id] ? false : undefined) : true); };

  const age = Number(profile.age), ageOk = /^\d{1,3}$/.test(profile.age.trim()) && age <= 120;
  const inputs = { temperature: reading('temperature', draft.temperature), pulse: reading('pulse', draft.pulse), oxygen: reading('oxygen', draft.oxygen) };
  const readings: Readings = Object.fromEntries(Object.entries(inputs).filter(([, v]) => v.value !== undefined).map(([k, v]) => [k, v.value]));
  const person = { age, ...(profile.sex ? { sex: profile.sex } : {}), ...(draft.days ? { days: Number(draft.days) } : {}) };
  const now = assess(answers, readings, ageOk ? person : { age: 40 });
  const urgent = now.level === 'emergency';

  const fromSay = () => yes.length ? setStep('details') : setError(draft.text.trim() ? 'No symptom was recognised. Try simpler words, such as "headache and sick", or choose from the list.' : 'Write what you feel, or choose at least one symptom.');
  const fromDetails = () => {
    if (!ageOk) return setError('Enter your age in years, as a number.');
    if (Object.values(inputs).some((i) => i.error)) return setError('Please correct the marked readings.');
    store.saveProfile(profile);
    if (age < 12) return setError('Diagnex is made for people aged 12 and over. For a child, please ask a doctor, and call for an ambulance if the child is floppy, hard to wake, struggling to breathe, blue or grey, or has a rash that does not fade.');
    const q = urgent ? [] : questions(withReadings(answers, readings), person); setAsked(q); setStep(q.length ? 'ask' : 'result');
  };
  if (step === 'result') return <Results draft={draft} result={assess(answers, readings, person)} answers={answers} readings={readings} profile={profile} person={person} heading={heading} back={() => setStep('details')} restart={() => { setDraft(EMPTY); setStep('say'); }} />;
  const at = STEPS.indexOf(step);
  return (
    <main id="main" tabIndex={-1} className="check">
      {step === 'say' && <><h1 ref={heading} tabIndex={-1}>How soon should you get this seen?</h1><p className="lede">Tell Diagnex what you feel. It looks for danger signs, asks a few questions, and says how soon to get help. Nothing leaves your device.</p></>}
      {urgent && <div className="alarm" role="alert"><h2>{now.crisis && !now.rules.length ? 'Please talk to someone now' : 'This may be an emergency'}</h2><p>{now.rules[0]?.why ?? now.reason}</p><button className="button" onClick={() => setStep('result')}>Show what to do</button></div>}
      <form noValidate onSubmit={(e) => { e.preventDefault(); if (step === 'say') fromSay(); else if (step === 'details') fromDetails(); else setStep('result'); }}>
        <p className="step" aria-live="polite">Step {at + 1} of 3</p>
        {step === 'say' && <>
          <label className="field big">What do you feel?<textarea rows={4} maxLength={2000} value={draft.text} onChange={(e) => set({ text: e.target.value })} placeholder="Sore throat since Tuesday, and I ache all over. No cough." /></label>
          <div className="heard" aria-live="polite">
            {yes.length > 0 && <><h2>You have</h2><ul className="chips">{yes.map((id) => <li key={id}><button type="button" className="chip on" onClick={() => mark(id, heard.answers[id] === undefined ? undefined : false)} aria-label={`${SYMPTOMS[id].label}, remove`}>{SYMPTOMS[id].label}</button></li>)}</ul></>}
            {no.length > 0 && <><h2>You do not have</h2><ul className="chips">{no.map((id) => <li key={id}><button type="button" className="chip off" onClick={() => mark(id, true)} aria-label={`${SYMPTOMS[id].label}, change to yes`}>{SYMPTOMS[id].label}</button></li>)}</ul></>}
            {!heard.understood && draft.text.trim().length > 12 && <p>Nothing recognised yet. Diagnex reads English and knows everyday words such as "tummy ache" or "can't sleep".</p>}
          </div>
          <fieldset><legend>Or tap what you have</legend><div className="chips">{COMMON.map((id) => <button key={id} type="button" className="chip" aria-pressed={answers[id] === true} onClick={() => toggle(id)}>{SYMPTOMS[id].label}</button>)}</div></fieldset>
          <Picker answers={answers} toggle={toggle} /></>}
        {step === 'details' && <>
          <h1 ref={heading} tabIndex={-1}>A little about you</h1>
          <div className="pair"><label className="field">Age<input inputMode="numeric" value={profile.age} onChange={(e) => { setProfile({ ...profile, age: e.target.value }); setError(''); }} aria-invalid={!!error && !ageOk} /></label>
            <label className="field">Sex at birth<select value={profile.sex} onChange={(e) => setProfile({ ...profile, sex: e.target.value as typeof profile.sex })}><option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option></select></label></div>
          <fieldset><legend>How long have you had this?</legend><div className="chips">{DURATION.map(([v, l]) => <label key={v} className="chip radio"><input type="radio" name="days" checked={draft.days === v} onChange={() => set({ days: v })} />{l}</label>)}</div></fieldset>
          <fieldset><legend>Readings, if you have them</legend><div className="triple">
            {([['temperature', 'Temperature', '\u00b0C or \u00b0F'], ['pulse', 'Resting pulse', 'beats per minute'], ['oxygen', 'Oxygen level', '%']] as const).map(([k, l, u]) => <div key={k} className="field"><label htmlFor={k}>{l}</label><input id={k} inputMode="decimal" value={draft[k]} onChange={(e) => set({ [k]: e.target.value })} aria-invalid={!!inputs[k].error} aria-describedby={`${k}-d`} /><p id={`${k}-d`} className={inputs[k].error ? 'error' : 'hint'}>{inputs[k].error ?? inputs[k].note ?? u}</p></div>)}
          </div></fieldset></>}
        {step === 'ask' && <>
          <h1 ref={heading} tabIndex={-1}>A few questions</h1><p>Leave out any you are not sure about.</p>
          <ol className="questions">{asked.map((id) => <li key={id}><fieldset><legend>{SYMPTOMS[id].ask}</legend><div className="yesno">{([[true, 'Yes'], [false, 'No']] as const).map(([v, l]) => <label key={l} className="chip radio"><input type="radio" name={id} checked={draft.answers[id] === v} onChange={() => mark(id, v)} />{l}</label>)}</div></fieldset></li>)}</ol></>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="buttons">{at > 0 && <button type="button" className="button quiet" onClick={() => setStep(STEPS[at - 1]!)}>Back</button>}<button className="button">{step === 'ask' ? 'See the result' : 'Continue'}</button></div>
      </form>
    </main>
  );
}
