import React, { useEffect, useState } from 'react';
import { LOOK, type Fit } from '../adapter';
import { SYMPTOMS, type SymptomId } from '../engine/index.ts';

const names = (ids: SymptomId[]) => ids.map((id) => SYMPTOMS[id].label.toLowerCase()).join(', ');

const ConditionCard: React.FC<{ fit: Fit }> = ({ fit }) => {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setWidth(fit.length * 100), 100);
    return () => clearTimeout(timer);
  }, [fit.length]);
  const { condition, present, missing, denied } = fit.match;
  return (
    <li className="card condition" data-tilt>
      <div className="condition-head"><h3>{condition.name}</h3><span>{fit.words}</span></div>
      <div className="condition-track" aria-hidden="true"><div style={{ background: LOOK[condition.care].color, width: `${width}%` }} /></div>
      <p>{condition.about}</p>
      <dl>
        <div><dt>You have</dt><dd>{names(present)} ({fit.have} of {fit.of} typical signs)</dd></div>
        {missing.length > 0 && <div><dt>Also typical</dt><dd>{names(missing)}</dd></div>}
        {denied.length > 0 && <div><dt>You said no to</dt><dd>{names(denied)}</dd></div>}
      </dl>
      <a href={condition.nhs} target="_blank" rel="noreferrer">{condition.name} on nhs.uk</a>
    </li>
  );
};

export default ConditionCard;
