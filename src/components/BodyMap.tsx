import React, { useState } from 'react';
import type { Answers, SymptomId } from '../engine/index.ts';

export type Area = 'head' | 'eyes' | 'throat' | 'chest' | 'belly' | 'hips' | 'arms' | 'legs' | 'back' | 'lowback' | 'skin' | 'whole';
export const AREAS: Record<Area, { name: string; ids: SymptomId[] }> = {
  head: { name: 'Head and mind', ids: ['headache', 'thunderclap', 'throbbing', 'bandHead', 'dizzySpin', 'aura', 'headInjury', 'confused', 'seizure', 'speech', 'faceDroop', 'poorSleep', 'lowMood', 'worry', 'panic', 'selfHarm', 'hairLoss'] },
  eyes: { name: 'Eyes and ears', ids: ['vision', 'redEye', 'itchyEyes', 'lightHurts', 'eyeOneSide', 'earPain', 'hearing'] },
  throat: { name: 'Nose, mouth and throat', ids: ['soreThroat', 'runnyNose', 'sneezing', 'cough', 'hoarse', 'pusTonsils', 'noSmell', 'facePain', 'glands', 'stiffNeck', 'swelling', 'blueLips'] },
  chest: { name: 'Chest', ids: ['chestPain', 'chestPress', 'chestSpread', 'sharpBreath', 'exertion', 'breathless', 'severeBreath', 'wheeze', 'palpitations', 'cough', 'phlegm', 'coughBlood', 'heartburn'] },
  belly: { name: 'Tummy', ids: ['tummyPain', 'severeTummy', 'lowerRight', 'upperRight', 'nausea', 'vomiting', 'vomitBlood', 'noFluids', 'diarrhoea', 'constipation', 'bloating', 'afterFood', 'noAppetite', 'bloodPoo', 'blackPoo'] },
  hips: { name: 'Lower tummy and pelvis', ids: ['burningPee', 'oftenPee', 'bloodPee', 'noPee', 'darkPee', 'periodPain', 'heavyPeriod', 'irregular', 'vaginalBleed', 'pregnant', 'itchyBottom', 'saddle'] },
  arms: { name: 'Arms and hands', ids: ['tingling', 'weakHand', 'tremor', 'weakSide', 'jointPain', 'hotJoint', 'stiffJoint', 'chestSpread'] },
  legs: { name: 'Legs and feet', ids: ['calf', 'legShoot', 'bothLegs', 'weakSide', 'jointPain', 'hotJoint', 'stiffJoint', 'bigToe'] },
  back: { name: 'Neck and upper back', ids: ['backPain', 'stiffNeck', 'chestSpread', 'flankPain'] },
  lowback: { name: 'Lower back', ids: ['backPain', 'legShoot', 'saddle', 'bothLegs', 'flankPain', 'itchyBottom'] },
  skin: { name: 'Skin', ids: ['rash', 'purpleRash', 'bandRash', 'itch', 'itchNight', 'hives', 'blisters', 'drySkin', 'scaly', 'hotSkin', 'touched', 'jaundice', 'pale'] },
  whole: { name: 'Whole body', ids: ['fever', 'chills', 'sweats', 'coldSweat', 'tired', 'aches', 'faint', 'weightLoss', 'weightGain', 'thirst', 'coldIntolerant', 'heatIntolerant', 'hotFlush', 'sunHeat', 'travel'] },
};

/* The figure: one neutral body on a 200 x 440 grid. Limbs are drawn once and mirrored. */
const HEAD = 'M100 10c-17 0-28 12-28 30 0 6 1 11 3 16h50c2-5 3-10 3-16 0-18-11-30-28-30z';
const FACE = 'M75.500 59c3 8 8 14.500 14 18v9c0 3-2 5-5 6.500h31c-3-1.500-5-3.500-5-6.500v-9c6-3.500 11-10 14-18z';
const CHEST = 'M83 95.500c-10 3-21 5-27 10-3 2.600-4 6-3.500 10 2 14 6 27 7.500 41h80c1.500-14 5.500-27 7.500-41 .5-4-.5-7.400-3.500-10-6-5-17-7-27-10z';
const BELLY = 'M60.300 159.500c.4 11 .2 22-2.300 34.500h84c-2.500-12.500-2.700-23.500-2.300-34.500z';
const HIPS = 'M57.300 197c-2.300 10-4.300 19-4.600 29 15 7 30 13 44 21h6.600c14-8 29-14 44-21-.3-10-2.300-19-4.600-29z';
const ARM = 'M50 107c-9 4-14 12-15.500 23-2 15-4 29-7.500 43-3 12-7 25-9 38-.8 5-3 9-4 14-1.200 6 .5 13 4.500 15.500 3 1.800 7.500.5 9.500-3 3-5 3.500-11 4-17 .5-5 2.500-9 4.500-14 6-15 11-30 13.500-46 1.500-10 3.500-19 5-28 .4-9-3.500-18-5-25.500z';
const LEG = 'M52.500 229.500c-1 20 1 39 5 58 2 10 2.500 20 1.500 30-1 14 1 28 4.500 42 2.500 10 4 20 3.500 30-.2 5-3 9-7 13-3.500 3.500-3 8 2 9.500 7 2 16 2 21 0 3.500-1.500 4.500-5 4-10-1-10-.5-21 1-32 2-15 3.500-30 2.500-45-.7-9 0-18 1.500-27 3-17 5-33 4.300-48.500-14-7.500-29-13-43.800-20z';
const mirror = 'translate(200 0) scale(-1 1)';

type Shape = [Area, string[]];
const FRONT: Shape[] = [['head', [HEAD]], ['throat', [FACE]], ['chest', [CHEST]], ['belly', [BELLY]], ['hips', [HIPS]], ['arms', [ARM]], ['legs', [LEG]]];
const BACK: Shape[] = [['head', [HEAD]], ['back', [FACE, CHEST]], ['lowback', [BELLY, HIPS]], ['arms', [ARM]], ['legs', [LEG]]];

const BodyMap: React.FC<{ answers: Answers; area: Area | undefined; onArea: (a: Area | undefined) => void }> = ({ answers, area, onArea }) => {
  const [side, setSide] = useState<'front' | 'back'>('front');
  const count = (a: Area) => AREAS[a].ids.filter((id) => answers[id] === true).length;
  const props = (a: Area) => ({ role: 'button', tabIndex: 0, 'aria-pressed': area === a, 'aria-label': `${AREAS[a].name}${count(a) ? `, ${count(a)} chosen` : ''}`, className: `part ${area === a ? 'on' : ''} ${count(a) ? 'has' : ''}`, onClick: () => onArea(area === a ? undefined : a), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onArea(area === a ? undefined : a); } } });
  return (
    <div className="body-map" role="group" aria-label="Body map">
      <div className="section-label">Where is it?</div>
      <div className="side-switch" role="group" aria-label="Side">{(['front', 'back'] as const).map((s) => <button key={s} type="button" aria-pressed={side === s} onClick={() => { setSide(s); onArea(undefined); }}>{s === 'front' ? 'Front' : 'Back'}</button>)}</div>
      <svg viewBox="0 0 200 422" aria-label={`A body seen from the ${side}`} role="group">
        {(side === 'front' ? FRONT : BACK).map(([a, d]) => <g key={a} {...props(a)}><title>{AREAS[a].name}</title>{d.map((x) => <path key={x} d={x} />)}{(a === 'arms' || a === 'legs') && <path d={d[0]} transform={mirror} />}</g>)}
        {side === 'front' && <g {...props('eyes')}><title>Eyes and ears</title><path className="reach" d="M64 36h72v13H64z" /><g className="eye"><ellipse cx="69.500" cy="43" rx="3.200" ry="7" /><ellipse cx="130.500" cy="43" rx="3.200" ry="7" /><ellipse cx="89" cy="41" rx="5" ry="3" /><ellipse cx="111" cy="41" rx="5" ry="3" /></g></g>}
      </svg>
      <div className="body-more">{(['eyes', 'skin', 'whole'] as const).map((a) => <button key={a} type="button" className={area === a ? 'on' : ''} aria-pressed={area === a} onClick={() => onArea(area === a ? undefined : a)}>{AREAS[a].name}{count(a) > 0 && <b>{count(a)}</b>}</button>)}</div>
    </div>
  );
};

export default BodyMap;
