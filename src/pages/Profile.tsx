import React, { useState } from 'react';
import { IonContent, IonIcon, IonPage } from '@ionic/react';
import { checkmarkCircle, informationCircleOutline } from 'ionicons/icons';
import EmergencyCard from '../components/EmergencyCard';
import TopBar from '../components/TopBar';
import { useSession } from '../session';
import { COUNTRIES, store, type Profile as Details } from '../store';

const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const Profile: React.FC = () => {
  const { profile, setProfile, restart } = useSession();
  const [note, setNote] = useState(''), [sure, setSure] = useState(false);
  const change = (patch: Partial<Details>) => { const next = { ...profile, ...patch }; setProfile(next); setNote(store.saveProfile(next) ? 'Saved on this device' : 'This browser does not allow saving'); };
  const text = (key: keyof Details, label: string, hint: string, rows = 0) => <label className="profile-input">{label}{rows ? <textarea rows={rows} maxLength={300} value={profile[key]} placeholder={hint} onChange={(e) => change({ [key]: e.target.value })} /> : <input value={profile[key]} maxLength={120} placeholder={hint} onChange={(e) => change({ [key]: e.target.value })} />}</label>;
  return (
    <IonPage>
      <TopBar name="Profile" title="Profile" />
      <IonContent className="plain-content">
        <div className="wide profile animate-in">
          <div className="profile-form">
            <div className="avatar" aria-hidden="true">{profile.name.trim() ? [...profile.name.trim()][0]!.toUpperCase() : '?'}</div>
            <h1 className="profile-name">{profile.name.trim() || 'Your profile'}</h1>
            <p className="saved-note" role="status">{note && <><IonIcon icon={checkmarkCircle} aria-hidden="true" />{note}</>}</p>

            <h2 className="section-label">Basic information</h2>
            {text('name', 'Full name', 'e.g. Asha Rao')}
            <div className="profile-pair">
              <label className="profile-input">Age<input inputMode="numeric" maxLength={3} value={profile.age} placeholder="e.g. 34" onChange={(e) => change({ age: e.target.value })} /></label>
              <label className="profile-input">Sex at birth<select value={profile.sex} onChange={(e) => change({ sex: e.target.value as Details['sex'] })}><option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option></select></label>
              <label className="profile-input">Blood type<select value={profile.bloodType} onChange={(e) => change({ bloodType: e.target.value })}><option value="">Not known</option>{[...new Set([...BLOOD, ...(profile.bloodType ? [profile.bloodType] : [])])].map((b) => <option key={b}>{b}</option>)}</select></label>
            </div>

            <h2 className="section-label">Medical details</h2>
            {text('allergies', 'Known allergies', 'e.g. Penicillin', 2)}
            {text('medicines', 'Current medicines', 'e.g. Amlodipine 5 mg, once a day', 2)}
            {text('conditions', 'Long-term conditions', 'e.g. High blood pressure', 2)}

            <h2 className="section-label">Emergency</h2>
            {text('contact', 'Emergency contact', 'Name and phone number')}
            <label className="profile-input">Where you live, for emergency numbers<select value={profile.country} onChange={(e) => change({ country: e.target.value })}>{Object.entries(COUNTRIES).map(([k, c]) => <option key={k} value={k}>{c.name}{c.emergency && `, ${c.emergency}`}</option>)}</select></label>
          </div>
          <div className="profile-side">
            <EmergencyCard profile={profile} />
            <div className="info-card"><IonIcon icon={informationCircleOutline} aria-hidden="true" /><p>These details fill in the check, the report and your emergency card. They stay on this device.</p></div>
            <section className="card erase" aria-labelledby="erase"><h2 id="erase">Erase everything</h2><p>Removes your details and all saved checks from this device.</p>
              {sure ? <div className="row"><button type="button" className="outline-pill danger" onClick={() => { store.clear(); setProfile(store.profile()); restart(); setSure(false); setNote('Everything was erased'); }}>Erase it all</button><button type="button" className="outline-pill" onClick={() => setSure(false)}>Keep it</button></div> : <button type="button" className="outline-pill" onClick={() => setSure(true)}>Erase</button>}</section>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Profile;
