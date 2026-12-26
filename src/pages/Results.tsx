import React, { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { IonPage, IonContent, IonFab, IonFabButton, IonFabList, IonIcon, useIonToast, IonBackButton, IonButtons, IonButton, IonRouterLink, IonSpinner, useIonRouter, useIonViewDidEnter } from '@ionic/react';
import { shareSocial, copyOutline, bookmarkOutline, addOutline, checkmarkCircle, downloadOutline } from 'ionicons/icons';
import { advice, LOOK } from '../adapter';
import ConditionCard from '../components/ConditionCard';
import { Guard } from '../components/Guard';
import FollowUpFlow from '../components/FollowUpFlow';
import { Roll, useSeen } from '../components/Roll';
import TopBar from '../components/TopBar';
import VitalsCard from '../components/VitalsCard';
import { questions, SYMPTOMS } from '../engine/index.ts';
import { known, useSession, work } from '../session';
import { COUNTRIES, store } from '../store';
import { summarise } from '../summary';

const Charts = lazy(() => import('../components/Charts'));

const Results: React.FC = () => {
  const { finished, answer, restart } = useSession(), router = useIonRouter(), [presentToast] = useIonToast();
  const heading = useRef<HTMLHeadingElement>(null), content = useRef<HTMLIonContentElement>(null);
  const [savedAt, setSavedAt] = useState<Date>(), [making, setMaking] = useState(false);
  const done = useMemo(() => finished && work(finished.draft, finished.profile), [finished]);
  useIonViewDidEnter(() => { void content.current?.scrollToTop(0); heading.current?.focus({ preventScroll: true }); });
  // Charts load and draw when they come into view. The advice is never held up by them.
  const [chartBox, charts] = useSeen<HTMLDivElement>(.05);

  const bar = (title: string) => <TopBar name="Results" title={title} start={<IonButtons slot="start"><IonBackButton defaultHref="/home" /></IonButtons>} />;
  if (!finished || !done) return (
    <IonPage>{bar('Results')}
      <IonContent className="plain-content"><div className="wide empty"><h1 ref={heading} tabIndex={-1}>No analysis yet</h1><p>Start a symptom check to see results here. Your last check is not kept unless you save it.</p><IonButton className="big-pill" expand="block" routerLink="/home">Analyze Symptoms</IonButton></div></IonContent>
    </IonPage>
  );

  const country = COUNTRIES[finished.profile.country]!;
  if (!done.outcome.ok) return (
    <IonPage>{bar('Analysis')}
      <IonContent className="plain-content"><div className="wide"><section className="banner error" role="alert">
        <h1 ref={heading} tabIndex={-1}>The check could not be completed</h1>
        <h2>Something went wrong inside Diagnex, so it cannot tell you how urgent this is.</h2>
        <p>Do not take this as good news. If you feel very unwell or are worried, {country.emergency ? <>call <a href={`tel:${country.emergency}`}>{country.emergency}</a></> : 'call your local emergency number'} or ask a doctor now.</p>
      </section><button type="button" className="outline-pill full" onClick={() => router.push('/home', 'back', 'pop')}>Go Back and Try Again</button></div></IonContent>
    </IonPage>
  );

  const { view } = done.outcome, { level, result, crisisOnly } = view, look = LOOK[level], emergency = level === 'emergency';
  const open = emergency ? [] : questions(known(done), done.person, 2).filter((id) => !finished.draft.unsure.includes(id));
  const summary = summarise(done, finished.at), saved = savedAt === finished.at || store.history().some((h) => h.id === finished.at.toISOString() && h.summary === summary);
  const toast = (message: string, color?: string) => void presentToast({ message, duration: 2500, ...(color ? { color } : {}) });

  const handleSave = () => {
    if (saved) return toast('This check is already saved');
    const id = finished.at.toISOString();
    const ok = store.saveHistory([{ id, at: id, level, symptoms: result.symptoms.map((s) => SYMPTOMS[s].label), matches: result.matches.map((m) => m.condition.name), summary, readings: done.readings, draft: finished.draft, person: { age: finished.profile.age, sex: finished.profile.sex } }, ...store.history().filter((h) => h.id !== id)]);
    if (ok) setSavedAt(finished.at);
    toast(ok ? 'Analysis saved to history, on this device only' : 'This browser does not allow saving', ok ? 'success' : 'danger');
  };
  const handleCopy = async () => { try { await navigator.clipboard.writeText(summary); toast('Copied to clipboard'); } catch { toast('This browser blocks copying', 'danger'); } };
  const handleReport = async () => {
    setMaking(true);
    try { await (await import('../report/report')).downloadReport(done, finished.at); toast('Your report was saved to your downloads', 'success'); } catch { toast('The report could not be made. Copy the summary with the + button instead.', 'danger'); } finally { setMaking(false); }
  };
  const handleShare = async () => {
    if (!navigator.share) return toast('Sharing is not supported on this device');
    try { await navigator.share({ title: 'Diagnex summary', text: summary }); } catch { /* the person closed the share sheet */ }
  };

  return (
    <IonPage>
      {bar('Analysis')}
      <IonContent className="plain-content" ref={content}>
        <div className="wide results">
          <section className={`banner ${level}`} style={{ background: look.tint, borderLeftColor: look.color }}>
            <div className="banner-title"><span aria-hidden="true">{look.icon}</span><h1 ref={heading} tabIndex={-1}>{crisisOnly ? 'Please Talk to Someone Now' : look.title}</h1></div>
            <h2>{view.reason}</h2>
            {result.crisis && <div className="act"><p><b>If you might act on these thoughts, or have already hurt yourself, call {country.emergency || 'your local emergency number'}.</b> Otherwise, trained people will listen at any hour:</p>
              <p className="calls">{country.crisis && <a className="call" href={`tel:${country.crisis.number.replace(/ /g, '')}`}>Call {country.crisis.name}, {country.crisis.number}</a>}<a className="call quiet" href="https://findahelpline.com">Helplines in other countries</a></p>
              <p>Tell somebody near you, and do not stay alone if you can avoid it.</p></div>}
            {emergency && !crisisOnly && <div className="act"><p className="calls">{country.emergency ? <a className="call" href={`tel:${country.emergency}`}>Call {country.emergency}</a> : <b>Call your local emergency number.</b>}<IonRouterLink className="call quiet" routerLink="/doctors">Find a hospital</IonRouterLink></p></div>}
            {level === 'today' && <div className="act"><p className="calls"><IonRouterLink className="call quiet" routerLink="/doctors">Find care near you</IonRouterLink></p></div>}
            <p className="small">This is not a medical diagnosis. {emergency ? '' : 'If you are worried, ask a doctor, whatever this page says.'}</p>
          </section>

          {result.rules.length > 0 && <section aria-labelledby="why"><h2 id="why" className="section-title">Why</h2>
            <ul className="card ticks">{result.rules.map((r) => <li key={r.id}><i className="dot" style={{ background: look.color }} /><p>{r.why} <a href={r.source} target="_blank" rel="noreferrer">Read the source</a></p></li>)}</ul></section>}

          {Object.keys(done.readings).length > 0 && <VitalsCard readings={done.readings} typedTemperature={finished.draft.temperature} />}

          {crisisOnly ? null : <>
            {result.symptoms.length > 0 && <section aria-labelledby="visual"><h2 id="visual" className="section-title">Visual Insights</h2>
              <div ref={chartBox}>{charts ? <Guard fallback={<p className="card">The charts could not be loaded. Everything they show is also written on this page.</p>}><Suspense fallback={<div className="chart-wait" />}><Charts view={view} /></Suspense></Guard> : <div className="chart-wait" />}</div></section>}

            {view.fits.length > 0 && <section aria-labelledby="fit"><h2 id="fit" className="section-title">{emergency ? 'Less Urgent Things That Share These Symptoms' : 'Possible Conditions'}</h2>
              <p className="under-title">{emergency ? 'Do not let this list delay you.' : 'These conditions share your symptoms. It may be one of them, or something else.'}</p>
              <ul className="conditions">{view.fits.map((f) => <ConditionCard key={f.match.condition.id} fit={f} />)}</ul></section>}

            <section aria-labelledby="advice"><h2 id="advice" className="section-title">Recommendations</h2>
              <ul className="card ticks">{advice(level).map((a) => <li key={a}><IonIcon icon={checkmarkCircle} aria-hidden="true" /><p>{a}</p></li>)}</ul></section>

            <IonButton className="big-pill" expand="block" disabled={making} onClick={() => void handleReport()}>{making ? <IonSpinner slot="start" name="crescent" aria-hidden="true" /> : <IonIcon slot="start" icon={downloadOutline} aria-hidden="true" />}{making ? 'Making Your Report…' : 'Download Full Report (PDF)'}</IonButton>
          </>}

          {/* Whatever is still worth asking. Each answer updates the page at once. */}
          {open.length > 0 && !crisisOnly && <FollowUpFlow title="Follow-up Questions" questions={open} answers={done.answers} unsure={[]} onAnswer={answer} />}

          <button type="button" className="outline-pill full" onClick={() => { restart(); router.push('/home', 'back', 'pop'); }}><Roll>Start New Analysis</Roll></button>
        </div>

        <IonFab vertical="bottom" horizontal="start" slot="fixed">
          <IonFabButton aria-label="Save, copy or share"><IonIcon icon={addOutline} aria-hidden="true" /></IonFabButton>
          <IonFabList side="top">
            <IonFabButton aria-label="Save on this device" onClick={handleSave} className="fab-save"><IonIcon icon={bookmarkOutline} aria-hidden="true" /></IonFabButton>
            <IonFabButton aria-label="Copy the summary" onClick={() => void handleCopy()} className="fab-copy"><IonIcon icon={copyOutline} aria-hidden="true" /></IonFabButton>
            <IonFabButton aria-label="Share the summary" onClick={() => void handleShare()} className="fab-share"><IonIcon icon={shareSocial} aria-hidden="true" /></IonFabButton>
          </IonFabList>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default Results;
