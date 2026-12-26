import { useState } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import TopBar from '../components/TopBar';
import { useSession } from '../session';
import { CareError, directions, findPlace, here, near, type Place, type Spot } from '../care';
import { COUNTRIES } from '../store';

const TYPES = ['Hospital', 'Clinic', 'Doctor', 'Pharmacy'];
export function Care() {
  const [place, setPlace] = useState('');
  const [state, setState] = useState<{ busy?: string; error?: string; spot?: Spot; list?: Place[]; km?: number }>({});
  const [type, setType] = useState('Hospital');
  const emergency = COUNTRIES[useSession().profile.country]!.emergency;
  const search = async (find: () => Promise<Spot>, what: string) => {
    setState({ busy: what });
    try {
      const spot = await find(); setState({ busy: `Looking for care near ${spot.label}` });
      let list: Place[] = [], km = 0;
      for (km of [5, 15, 40]) { list = await near(spot, km); if (list.some((p) => p.kind === 'Hospital') && list.length > 4) break; }
      setState({ spot, list, km }); setType(list.some((p) => p.kind === 'Hospital') ? 'Hospital' : list[0]?.kind ?? 'Hospital');
    } catch (e) { setState({ error: e instanceof CareError ? e.message : 'Something went wrong. Please try again.' }); }
  };
  const shown = state.list?.filter((p) => p.kind === type).slice(0, 15) ?? [];
  return (
    <div className="care">
      <h1>Find care near you</h1>
      <p className="lede">Hospitals, clinics, doctors and pharmacies from OpenStreetMap. {emergency ? <>In an emergency, call <a href={`tel:${emergency}`}>{emergency}</a> instead.</> : 'In an emergency, call your local emergency number instead.'}</p>
      <div className="finder"><div><button className="button" disabled={!!state.busy} onClick={() => void search(here, 'Finding where you are')}>Use my location</button><p className="hint">Sends your position, rounded to about 1 km, to overpass-api.de.</p></div>
        <form onSubmit={(e) => { e.preventDefault(); const text = place.trim(); if (text.length > 1) void search(() => findPlace(text), `Looking up ${text}`); else setState({ error: 'Enter a town, an area or a postcode.' }); }}><label className="field">Or enter a place<input value={place} maxLength={100} onChange={(e) => setPlace(e.target.value)} placeholder="Kothrud, Pune" /></label><button className="button quiet" disabled={!!state.busy}>Search</button><p className="hint">Sends these words to nominatim.openstreetmap.org.</p></form></div>
      {state.busy && <p role="status">{state.busy}</p>}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.list && <section aria-labelledby="found"><h2 id="found">Near {state.spot!.label}</h2>
        {state.list.length === 0 ? <p>OpenStreetMap has nothing within {state.km} km. That does not mean there is nothing. Try a larger town, or <a href={`https://www.google.com/maps/search/hospital/@${state.spot!.lat},${state.spot!.lon},12z`}>search on Google Maps</a>.</p> : <>
          <div className="chips" role="group" aria-label="Type">{TYPES.map((t) => { const n = state.list!.filter((p) => p.kind === t).length; return <button key={t} className="chip" aria-pressed={t === type} disabled={!n} onClick={() => setType(t)}>{t === 'Pharmacy' ? 'Pharmacies' : `${t}s`} {n}</button>; })}</div>
          <ul className="places">{shown.map((p) => <li key={p.id}><div><h3>{p.name}</h3><p>{p.km < 1 ? 'Less than 1 km' : `About ${Math.round(p.km)} km`}{p.address && `, ${p.address}`}</p>{p.emergency && <p>Marked as having an emergency department</p>}{p.hours && <p>Hours: {p.hours}</p>}</div><div className="buttons">{p.phone && <a className="button quiet" href={`tel:${p.phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${p.name}`}>Call</a>}<a className="button quiet" href={directions(p)} target="_blank" rel="noreferrer" aria-label={`Directions to ${p.name}`}>Directions</a></div></li>)}</ul>
          <p className="hint">Within {state.km} km. Volunteers keep this map, so call ahead to check that a place is open and can help. Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</p></>}</section>}
    </div>
  );
}

export default function DoctorFinder() { return <IonPage><TopBar name="Find care" title="Find Care" /><IonContent className="plain-content"><div className="interim"><Care /></div></IonContent></IonPage>; }
