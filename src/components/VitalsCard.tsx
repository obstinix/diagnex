import React from 'react';
import { IonIcon } from '@ionic/react';
import { heartOutline, waterOutline, thermometerOutline } from 'ionicons/icons';
import { LOOK, rate } from '../adapter';
import type { Readings } from '../engine/index.ts';

const WORDS = { self: 'usual range', soon: 'slightly outside', today: 'needs advice', emergency: 'needs help now', unknown: '' };
/** Shown in the unit it was typed in. */
export const degrees = (celsius: number, typed: string) => { const t = Number(typed.trim().replace(',', '.')); return t >= 86 ? `${t}°F` : `${celsius}°C`; };

const VitalsCard: React.FC<{ readings: Readings; typedTemperature: string }> = ({ readings: r, typedTemperature }) => {
  const vitals = [
    { kind: 'pulse', icon: heartOutline, value: r.pulse, show: `${r.pulse}`, unit: 'BPM' },
    { kind: 'oxygen', icon: waterOutline, value: r.oxygen, show: `${r.oxygen}%`, unit: 'SpO₂' },
    { kind: 'temperature', icon: thermometerOutline, value: r.temperature, show: r.temperature === undefined ? '' : degrees(r.temperature, typedTemperature), unit: 'Temp' },
  ] as const;
  return (
    <section className="card vitals" aria-label="Biometric readings">
      <div className="section-label plain">Biometric Readings</div>
      <div className="vitals-row">
        {vitals.map((v) => {
          const level = v.value === undefined ? 'unknown' : rate(v.kind, v.value);
          return (
            <div key={v.unit}>
              <IonIcon icon={v.icon} aria-hidden="true" style={{ color: LOOK[level].color, fontSize: '22px' }} />
              <div className={`vital-value ${level}`}>{v.value === undefined ? '—' : v.show}</div>
              <div className="vital-unit">{v.unit}{WORDS[level] && <span>{WORDS[level]}</span>}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default VitalsCard;
