import React, { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { IonContent, IonIcon, IonPage, IonSpinner } from '@ionic/react';
import { businessOutline, callOutline, locationOutline, medkitOutline, navigateOutline, personOutline, pulseOutline, timeOutline } from 'ionicons/icons';
import { CareError, directions, findPlace, here, near, type Place, type Spot } from '../care';
import { Guard } from '../components/Guard';
import TopBar from '../components/TopBar';
import { useSession } from '../session';
import { COUNTRIES } from '../store';

const CareMap = lazy(() => import('../components/CareMap'));
const TYPES = [['Hospital', 'Hospitals', businessOutline], ['Clinic', 'Clinics', pulseOutline], ['Doctor', 'Doctors', personOutline], ['Pharmacy', 'Pharmacies', medkitOutline]] as const;
const DAYS: Record<string, string> = { Mo: 'Mon', Tu: 'Tue', We: 'Wed', Th: 'Thu', Fr: 'Fri', Sa: 'Sat', Su: 'Sun', PH: 'public holidays', off: 'closed' };
/** "Mo-Sa 09:00-21:00; Su off" in words. Anything unusual is shown as it was written. */
const hours = (h: string) => h.trim() === '24/7' ? ['Open 24 hours'] : h.split(';').map((p) => p.trim().replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|off)\b/g, (d) => DAYS[d]!)).filter(Boolean);

const DoctorFinder: React.FC = () => {
  const { profile } = useSession(), emergency = COUNTRIES[profile.country]!.emergency;
  const [place, setPlace] = useState(''), [type, setType] = useState<string>('Hospital'), [active, setActive] = useState('');
  const [state, setState] = useState<{ busy?: string; error?: string; spot?: Spot; list?: Place[]; km?: number }>({});
  const cards = useRef<HTMLUListElement>(null);
  const search = async (find: () => Promise<Spot>, what: string) => {
    setState({ busy: what }); setActive('');
    try {
      const spot = await find(); setState({ busy: `Looking for care near ${spot.label}` });
      let list: Place[] = [], km = 0;
      for (km of [5, 15, 40]) { list = await near(spot, km); if (list.some((p) => p.kind === 'Hospital') && list.length > 4) break; }
      setState({ spot, list, km }); setType(list.some((p) => p.kind === 'Hospital') ? 'Hospital' : list[0]?.kind ?? 'Hospital');
    } catch (e) { setState({ error: e instanceof CareError ? e.message : 'Something went wrong. Please try again.' }); }
  };
  const shown = useMemo(() => state.list?.filter((p) => p.kind === type).slice(0, 15) ?? [], [state.list, type]);
  const fromMap = (id: string) => { setActive(id); cards.current?.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

  return (
    <IonPage>
      <TopBar name="Find care" title="Find Care" />
      <IonContent className="plain-content">
        <div className="wide care">
          <div className="care-top">
            <section className="find-card animate-in">
              <IonIcon icon={locationOutline} aria-hidden="true" className="find-pin" />
              <h1>Find Care Near You</h1>
              <p>Hospitals, clinics, doctors and pharmacies from OpenStreetMap.</p>
              <button type="button" className="green-pill" disabled={!!state.busy} onClick={() => void search(here, 'Finding where you are')}>Use my location</button>
              <form onSubmit={(e) => { e.preventDefault(); const text = place.trim(); if (text.length > 1) void search(() => findPlace(text), `Looking up ${text}`); else setState({ error: 'Enter a town, an area or a postcode.' }); }}>
                <label>Or enter a place<input className="field-input" value={place} maxLength={100} onChange={(e) => setPlace(e.target.value)} placeholder="Kothrud, Pune" /></label><button className="outline-pill" disabled={!!state.busy}>Search</button>
              </form>
            </section>
            <div>
              <section className="emergency-card animate-in" aria-label="Emergency"><IonIcon icon={callOutline} aria-hidden="true" /><div><h2>Emergency</h2><p>{emergency ? 'If it cannot wait, call instead of searching.' : 'If it cannot wait, call your local emergency number.'}</p></div>{emergency && <a href={`tel:${emergency}`}>Call {emergency}</a>}</section>
              <section className="card privacy animate-in" aria-labelledby="sent"><h2 id="sent">What is sent, and only when you search</h2>
                <ul><li>Your position, <b>rounded to about 1 km</b>, goes to overpass-api.de to find places. If that service is busy, it goes to overpass.private.coffee.</li><li>A place you type goes to nominatim.openstreetmap.org.</li><li>The map then loads pictures of that area from openstreetmap.org.</li></ul><p>These services also see your internet address, as any website does. Your symptoms are never sent.</p></section>
            </div>
          </div>

          {state.busy && <p className="care-status" role="status"><IonSpinner name="crescent" aria-hidden="true" />{state.busy}</p>}
          {state.error && <p className="field-error box" role="alert">{state.error}</p>}
          {state.list && state.spot && <section aria-labelledby="found"><h2 id="found" className="section-title">Near {state.spot.label}</h2>
            {state.list.length === 0 ? <p>OpenStreetMap has nothing within {state.km} km. That does not mean there is nothing. Try a larger town, or <a href={`https://www.google.com/maps/search/hospital/@${state.spot.lat},${state.spot.lon},12z`}>search on Google Maps</a>.</p> : <>
              <div className="care-types" role="group" aria-label="Type">{TYPES.map(([t, many, icon]) => { const n = state.list!.filter((p) => p.kind === t).length; return <button key={t} type="button" className={t === type ? 'symptom-chip-active' : 'symptom-chip-default'} aria-pressed={t === type} disabled={!n} onClick={() => { setType(t); setActive(''); }}><IonIcon icon={icon} aria-hidden="true" />{many} {n}</button>; })}</div>
              <div className="care-found">
                <Guard fallback={<p className="card">The map could not be loaded. The list has the same places.</p>}><Suspense fallback={<div className="care-map" />}><CareMap spot={state.spot} places={shown} active={active} onPick={fromMap} /></Suspense></Guard>
                <ul className="places" ref={cards}>{shown.map((p) => <li key={p.id} data-id={p.id} className={`card ${active === p.id ? 'on' : ''}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(p.id); }} onFocus={() => setActive(p.id)}>
                  <div className="place-head"><h3>{p.name}</h3><span>{p.km < 1 ? 'Less than 1 km' : `About ${Math.round(p.km)} km`}</span></div>
                  {p.address && <p>{p.address}</p>}
                  {p.emergency && <p className="er">Marked as having an emergency department</p>}
                  <p className="place-hours"><IonIcon icon={timeOutline} aria-hidden="true" /><span>{p.hours ? <><span className="sr-only">Hours: </span>{hours(p.hours).map((h) => <span key={h}>{h}</span>)}</> : 'Opening hours not listed'}</span></p>
                  <div className="row">{p.phone ? <a className="outline-pill" href={`tel:${p.phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${p.name}, ${p.phone}`}><IonIcon icon={callOutline} aria-hidden="true" />{p.phone}</a> : <span className="no-phone">No phone listed</span>}<a className="outline-pill" href={directions(p)} target="_blank" rel="noreferrer" aria-label={`Directions to ${p.name}`}><IonIcon icon={navigateOutline} aria-hidden="true" />Directions</a></div>
                </li>)}</ul>
              </div>
              <p className="chart-note">Within {state.km} km. Volunteers keep this map, so call ahead to check that a place is open and can help. Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. <a href="https://www.openstreetmap.org/fixthemap">Report a map mistake</a>.</p></>}</section>}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default DoctorFinder;
