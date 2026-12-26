import React, { useEffect, useRef, useState } from 'react';
import { IonPage, IonContent, IonButton, IonRange, IonButtons, IonIcon, IonSegment, IonSegmentButton, IonLabel, useIonRouter } from '@ionic/react';
import { settingsOutline, bodyOutline, listOutline, alertCircleOutline } from 'ionicons/icons';
import BodyPicker from '../components/BodyPicker';
import FollowUpFlow from '../components/FollowUpFlow';
import { Roll } from '../components/Roll';
import SymptomChips from '../components/SymptomChips';
import TopBar from '../components/TopBar';
import VitalsCard from '../components/VitalsCard';
import type { Severity } from '../adapter';
import { questions, SYMPTOM_IDS, SYMPTOMS, type SymptomId } from '../engine/index.ts';
import { known, useSession } from '../session';
import { store, type Profile } from '../store';

const DURATION = [['1', 'Today or yesterday'], ['3', '2 to 3 days'], ['6', '4 to 7 days'], ['14', '1 to 3 weeks'], ['60', 'Longer']] as const;
const VITALS = [['pulse', 'Heart Rate (BPM)', 'e.g. 72'], ['temperature', 'Temp (°F or °C)', 'e.g. 98.6'], ['oxygen', 'SpO₂ (%)', 'e.g. 98']] as const;

const Home: React.FC = () => {
  const { draft, change, mark, flip, answer, profile, setProfile, now, finish } = useSession();
  const router = useIonRouter(), box = useRef<HTMLDivElement>(null), form = useRef<HTMLFormElement>(null);
  const [error, setError] = useState(''), [asked, setAsked] = useState<SymptomId[]>(), [slide, setSlide] = useState<'list' | 'body'>('list');
  const { answers, heard, inputs } = now, view = now.outcome.ok ? now.outcome.view : undefined;
  const yes = SYMPTOM_IDS.filter((id) => answers[id] === true), no = SYMPTOM_IDS.filter((id) => answers[id] === false);
  const broken = Object.values(inputs).some((i) => i.error), about = (patch: Partial<Profile>) => { setProfile({ ...profile, ...patch }); setError(''); };
  const toggle = (id: SymptomId) => { setError(''); flip(id); };

  const shown = useRef(false);
  useEffect(() => { if (!asked && !shown.current) return; shown.current = true; box.current?.scrollIntoView({ block: 'start' }); box.current?.querySelector('h1')?.focus({ preventScroll: true }); }, [asked]);
  const fail = (message: string, field?: string) => { setError(message); if (field) form.current?.querySelector<HTMLElement>(field)?.focus(); };
  const show = () => { setAsked(undefined); shown.current = false; finish(); router.push('/results', 'forward', 'push'); };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!now.outcome.ok || view!.level === 'emergency') return show(); // Results explains an error, and danger never waits for a form.
    if (!yes.length) return fail(draft.text.trim() ? 'No symptom was recognised. Try simpler words, such as "headache and sick", or tap a symptom above.' : 'Write what you feel, or tap at least one symptom.', '#feel');
    if (!now.ageOk) return fail('Enter your age in years, as a number.', '#age');
    if (broken) return fail('Please correct the marked readings.', '[aria-invalid=true]');
    store.saveProfile(profile);
    if (now.person.age < 12) return fail('Diagnex is made for people aged 12 and over. For a child, please ask a doctor, and call for an ambulance if the child is floppy, hard to wake, struggling to breathe, blue or grey, or has a rash that does not fade.', '#age');
    const next = questions(known(now), now.person).filter((id) => !draft.unsure.includes(id));
    if (next.length) setAsked(next); else show();
  };

  return (
    <IonPage>
      <TopBar name="Check symptoms" warn
        end={<IonButtons slot="end"><IonButton routerLink="/profile" aria-label="Your profile"><IonIcon slot="icon-only" icon={settingsOutline} aria-hidden="true" /></IonButton></IonButtons>} />
      <IonContent className="home-content">
        <div className="home-glow" />
        <div className="wide" ref={box}>
          {asked ? (
            <div className="narrow">
              <FollowUpFlow heading="h1" title="A few questions first" questions={asked} answers={draft.answers} unsure={draft.unsure} onAnswer={answer}>
                <div className="follow-actions"><button type="button" className="outline-pill" onClick={() => setAsked(undefined)}>Back</button><button type="button" className="analyze-button" onClick={show}><Roll>See My Results</Roll></button></div>
              </FollowUpFlow>
            </div>
          ) : (
            <form className="animate-in symptom-card" noValidate onSubmit={handleAnalyze} ref={form}>
              <h1 className="underlined" tabIndex={-1}>What’s bothering you?</h1>
              <div className="home-columns">
                <div>
                  <div className="slide-switch" role="group" aria-label="How to choose symptoms">{([['list', 'Symptoms', listOutline], ['body', 'Body map', bodyOutline]] as const).map(([k, t, icon]) => <button key={k} type="button" aria-pressed={slide === k} onClick={() => setSlide(k)}><IonIcon icon={icon} aria-hidden="true" />{t}</button>)}</div>
                  <div className={`slide ${slide}`} key={slide}>{slide === 'list' ? <SymptomChips answers={answers} onToggle={toggle} /> : <BodyPicker answers={answers} onToggle={toggle} />}</div>
                </div>
                <div>
                  <div className="custom-textarea">
                    <label className="sr-only" htmlFor="feel">Describe your symptoms</label>
                    <textarea id="feel" rows={2} maxLength={2000} value={draft.text} placeholder="Describe your symptoms in detail…" onChange={(e) => { change({ text: e.target.value }); setError(''); }} />
                    <div aria-hidden="true">{draft.text.length} / 2000</div>
                  </div>
                  <div className="heard" aria-live="polite">
                    {yes.length > 0 && <><h2>You have</h2><ul>{yes.map((id) => <li key={id}><button type="button" className="heard-yes" aria-label={`${SYMPTOMS[id].label}, remove`} onClick={() => mark(id, heard[id] === undefined ? undefined : false)}>{SYMPTOMS[id].label}<span aria-hidden="true">×</span></button></li>)}</ul></>}
                    {no.length > 0 && <><h2>You do not have</h2><ul>{no.map((id) => <li key={id}><button type="button" className="heard-no" aria-label={`${SYMPTOMS[id].label}, change to yes`} onClick={() => mark(id, true)}>{SYMPTOMS[id].label}</button></li>)}</ul></>}
                    {!now.understood && draft.text.trim().length > 12 && <p>Nothing recognised yet. Diagnex reads English and knows everyday words such as “tummy ache” or “can’t sleep”.</p>}
                  </div>
                  <div className="section-label about">About you</div>
                  <div className="fields person">
                    <label>Age<input id="age" className="field-input mono" inputMode="numeric" maxLength={3} placeholder="e.g. 34" value={profile.age} aria-invalid={!!error && !now.ageOk} onChange={(e) => about({ age: e.target.value })} /></label>
                    <label>Sex at birth<select className="field-input" value={profile.sex} onChange={(e) => about({ sex: e.target.value as Profile['sex'] })}><option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option></select></label>
                    <label>Since when<select className="field-input" value={draft.days} onChange={(e) => change({ days: e.target.value })}><option value="">Not sure</option>{DURATION.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
                  </div>

                  <div className="pain"><span id="pain">Pain Level (1–10)</span><b aria-hidden="true">{draft.pain}</b></div>
                  <IonRange aria-label="Pain level, 1 to 10" min={1} max={10} snaps ticks pin value={draft.pain} onIonInput={(e) => change({ pain: e.detail.value as number })} />

                  <IonSegment aria-label="How bad is it?" selectOnFocus value={draft.severity} onIonChange={(e) => change({ severity: e.detail.value as Severity })}>
                    {(['mild', 'moderate', 'severe'] as const).map((s) => <IonSegmentButton key={s} value={s}><IonLabel>{s}</IonLabel></IonSegmentButton>)}
                  </IonSegment>

                  <div className="section-label">Biometrics (optional)</div>
                  <div className="fields">
                    {VITALS.map(([k, label, hint]) => <label key={k}>{label}<input className="field-input mono" inputMode="decimal" placeholder={hint} value={draft[k]} aria-invalid={!!inputs[k].error} aria-describedby={inputs[k].error ? `${k}-error` : undefined} onChange={(e) => { change({ [k]: e.target.value }); setError(''); }} /></label>)}
                  </div>
                  {VITALS.map(([k]) => (inputs[k].error ?? inputs[k].note) && <p key={k} id={`${k}-error`} className={inputs[k].error ? 'field-error' : 'field-note'}>{inputs[k].error ?? inputs[k].note}</p>)}
                  {Object.keys(now.readings).length > 0 && <VitalsCard readings={now.readings} typedTemperature={draft.temperature} />}

                  {error && <p className="field-error box" role="alert"><IonIcon icon={alertCircleOutline} aria-hidden="true" />{error}</p>}
                  <button className="analyze-button"><Roll>Analyze Symptoms</Roll></button>
                </div>
              </div>
            </form>
          )}
          <p className="not-doctor">Diagnex is not a substitute for professional medical advice.</p>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
