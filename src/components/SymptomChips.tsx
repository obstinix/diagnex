import React, { useState } from 'react';
import { IonIcon } from '@ionic/react';
import { bodyOutline } from 'ionicons/icons';
import BodyMap, { AREAS, type Area } from './BodyMap';
import { read, SYMPTOM_IDS, SYMPTOMS, type Answers, type SymptomId } from '../engine/index.ts';

interface Props { answers: Answers; onToggle: (id: SymptomId) => void }

/** The original groups. Names are kept where the engine knows exactly that symptom, and made precise where it means something narrower. */
const SYMPTOM_CATEGORIES: { name: string; chips: [SymptomId, string][] }[] = [
  { name: 'Common', chips: [['fever', 'Fever'], ['headache', 'Headache'], ['tired', 'Fatigue'], ['nausea', 'Nausea'], ['cough', 'Cough'], ['soreThroat', 'Sore Throat'], ['chills', 'Chills'], ['sweats', 'Night Sweats']] },
  { name: 'Pain', chips: [['chestPain', 'Chest Pain'], ['backPain', 'Back Pain'], ['tummyPain', 'Stomach Pain'], ['jointPain', 'Joint Pain'], ['aches', 'Muscle Pain']] },
  { name: 'Cardiac', chips: [['palpitations', 'Racing Heartbeat'], ['faint', 'Fainting'], ['coldSweat', 'Sudden Sweating'], ['calf', 'One Swollen Leg']] },
  { name: 'Respiratory', chips: [['breathless', 'Shortness of Breath'], ['wheeze', 'Wheezing'], ['runnyNose', 'Runny Nose'], ['severeBreath', 'Too Breathless to Speak']] },
  { name: 'Digestive', chips: [['vomiting', 'Vomiting'], ['diarrhoea', 'Diarrhea'], ['bloating', 'Bloating'], ['heartburn', 'Heartburn'], ['noAppetite', 'Loss of Appetite']] },
  { name: 'Neuro', chips: [['dizzySpin', 'Dizziness'], ['confused', 'Confusion'], ['tingling', 'Numb Fingers'], ['vision', 'Vision Problems'], ['weakSide', 'Weak on One Side']] },
  { name: 'Skin', chips: [['rash', 'Rash'], ['jaundice', 'Yellow Skin'], ['pale', 'Pale Skin'], ['swelling', 'Swollen Lips or Tongue']] },
];

const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) => <button type="button" className={on ? 'symptom-chip-active' : 'symptom-chip-default'} aria-pressed={on} onClick={onClick}>{children}</button>;

const SymptomChips: React.FC<Props> = ({ answers, onToggle }) => {
  const [find, setFind] = useState(''), [area, setArea] = useState<Area>(), [mapOpen, setMapOpen] = useState(false);
  const words = find.toLowerCase().trim(), hit = words ? read(find).answers : {};
  const shown = words ? SYMPTOM_IDS.filter((id) => id in hit || SYMPTOMS[id].label.toLowerCase().includes(words)) : [];
  return (
    <div className={`symptom-pick ${mapOpen ? 'map-open' : ''}`}>
      <button type="button" className="map-toggle" aria-expanded={mapOpen} onClick={() => { setMapOpen(!mapOpen); if (mapOpen) setArea(undefined); }}><IonIcon icon={bodyOutline} aria-hidden="true" />{mapOpen ? 'Hide the body map' : 'Point to it on a body map'}</button>
      <BodyMap answers={answers} area={area} onArea={setArea} />
      <div className="symptom-groups">
      {area && <div role="group" aria-label={AREAS[area].name} className="area-chips" key={area}>
        <div className="section-label">{AREAS[area].name}</div>
        <div className="chip-row found">{AREAS[area].ids.map((id) => <Chip key={id} on={answers[id] === true} onClick={() => onToggle(id)}>{SYMPTOMS[id].label}</Chip>)}</div>
      </div>}
      {SYMPTOM_CATEGORIES.map((c) => (
        <div key={c.name} role="group" aria-label={c.name}>
          <div className="section-label">{c.name}</div>
          <div className="chip-row">{c.chips.map(([id, label]) => <Chip key={id} on={answers[id] === true} onClick={() => onToggle(id)}>{label}</Chip>)}</div>
        </div>
      ))}
      <div>
        <label className="section-label" htmlFor="find">Find a symptom</label>
        <input id="find" type="search" className="field-input" value={find} placeholder={`Search all ${SYMPTOM_IDS.length} symptoms`} onChange={(e) => setFind(e.target.value)} />
        {words && <div className="chip-row found">{shown.length ? shown.map((id) => <Chip key={id} on={answers[id] === true} onClick={() => onToggle(id)}>{SYMPTOMS[id].label}</Chip>) : <p>No symptom matches “{find}”. Try another word.</p>}</div>}
      </div>
      </div>
    </div>
  );
};

export default SymptomChips;
