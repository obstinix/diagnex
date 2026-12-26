import React, { useEffect, useRef, useState } from 'react';
import { calm } from '../motion';
import { IonIcon } from '@ionic/react';
import { bodyOutline } from 'ionicons/icons';
import { SYMPTOMS, type Answers, type SymptomId } from '../engine/index.ts';
import BodyMap, { AREAS, type Area } from './BodyMap';
import { Chip } from './SymptomChips';

/** The body map with room to breathe: the figure on one side, the symptoms of the chosen area on the other. */
const BodyPicker: React.FC<{ answers: Answers; onToggle: (id: SymptomId) => void; children?: React.ReactNode }> = ({ answers, onToggle, children }) => {
  const [area, setArea] = useState<Area>(), side = useRef<HTMLDivElement>(null);
  // On a phone the symptoms open below the figure, so the page moves just far enough to show them.
  useEffect(() => { if (area && matchMedia('(max-width: 699px)').matches) side.current?.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); }, [area]);
  return (
    <div className="body-picker">
      <BodyMap answers={answers} area={area} onArea={setArea} />
      <div className="body-side" ref={side}>
        {area ? <div role="group" aria-label={AREAS[area].name} className="area-chips" key={area}>
          <div className="section-label">{AREAS[area].name}</div>
          <div className="chip-row found">{AREAS[area].ids.map((id) => <Chip key={id} on={answers[id] === true} onClick={() => onToggle(id)}>{SYMPTOMS[id].label}</Chip>)}</div>
        </div> : <div className="area-empty"><IonIcon icon={bodyOutline} aria-hidden="true" /><p>Tap a part of the body to see its symptoms.</p></div>}
        {children}
      </div>
    </div>
  );
};

export default BodyPicker;
