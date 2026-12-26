import { useState } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import TopBar from '../components/TopBar';
import { useSession } from '../session';
import { COUNTRIES, store } from '../store';

export default function Profile() {
  const { profile, setProfile } = useSession();
  const [note, setNote] = useState('');
  const [sure, setSure] = useState(false);
  const change = (patch: Partial<typeof profile>) => { const next = { ...profile, ...patch }; setProfile(next); setNote(store.saveProfile(next) ? 'Saved on this device' : 'This browser does not allow saving'); };
  const text = (key: 'conditions' | 'medicines' | 'allergies', label: string, hint: string) => <label className="field">{label}<input value={profile[key]} maxLength={300} placeholder={hint} onChange={(e) => change({ [key]: e.target.value })} /></label>;
  return (
    <IonPage>
      <TopBar name="Profile" title="Profile" />
      <IonContent className="plain-content"><div className="interim">
      <section aria-labelledby="about"><h1 id="about">About you</h1><p>These details fill in the check and the summary for your doctor. They stay on this device.</p>
        <div className="pair"><label className="field">Age<input inputMode="numeric" maxLength={3} value={profile.age} onChange={(e) => change({ age: e.target.value })} /></label>
          <label className="field">Sex at birth<select value={profile.sex} onChange={(e) => change({ sex: e.target.value as typeof profile.sex })}><option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option></select></label></div>
        <label className="field">Where you live, for emergency numbers<select value={profile.country} onChange={(e) => change({ country: e.target.value })}>{Object.entries(COUNTRIES).map(([k, c]) => <option key={k} value={k}>{c.name}{c.emergency && `, ${c.emergency}`}</option>)}</select></label>
        {text('conditions', 'Long-term conditions', 'High blood pressure')}{text('medicines', 'Medicines', 'Amlodipine 5 mg, once a day')}{text('allergies', 'Allergies', 'Penicillin')}<p role="status">{note}</p></section>
      <section aria-labelledby="erase"><h2 id="erase">Erase everything</h2><p>Removes your details and all saved checks from this device.</p>
        {sure ? <div className="buttons"><button className="button" onClick={() => { store.clear(); setProfile(store.profile()); setSure(false); setNote('Everything was erased'); }}>Erase it all</button><button className="button quiet" onClick={() => setSure(false)}>Keep it</button></div> : <button className="button quiet" onClick={() => setSure(true)}>Erase</button>}</section>
      </div></IonContent>
    </IonPage>
  );
}
