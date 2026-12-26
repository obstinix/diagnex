import React, { useEffect, useRef, useState } from 'react';
import { calm } from '../motion';
import { IonButton, IonContent, IonIcon, IonPage, useIonAlert, useIonRouter, useIonViewWillEnter } from '@ionic/react';
import { chevronDownOutline, timeOutline } from 'ionicons/icons';
import { LADDER, LOOK } from '../adapter';
import TopBar from '../components/TopBar';
import Trends from '../components/Trends';
import type { Level } from '../engine/index.ts';
import { useSession } from '../session';
import { ago, readingsOf, store, type Saved } from '../store';

const look = (l: Level) => LOOK[l] ?? LOOK.unknown;
const when = (h: Saved) => new Date(h.at).toLocaleString([], { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** What changed from the earlier check to the later one. */
const Compare: React.FC<{ a: Saved; b: Saved }> = ({ a, b }) => {
  const [old, now] = a.at < b.at ? [a, b] : [b, a], ra = readingsOf(old), rb = readingsOf(now);
  const step = LADDER.indexOf(now.level as typeof LADDER[number]) - LADDER.indexOf(old.level as typeof LADDER[number]), known = old.level !== 'unknown' && now.level !== 'unknown';
  const lists: [string, string[], string][] = [['New', now.symptoms.filter((s) => !old.symptoms.some((o) => same(o, s))), 'new'], ['Gone', old.symptoms.filter((s) => !now.symptoms.some((o) => same(o, s))), 'gone'], ['Still there', now.symptoms.filter((s) => old.symptoms.some((o) => same(o, s))), 'still']];
  const change = (x?: number, y?: number, unit = '') => x === undefined && y === undefined ? null : <>{x === undefined ? 'not measured' : `${x}${unit}`} <span aria-hidden="true">→</span><span className="sr-only"> to </span> <b>{y === undefined ? 'not measured' : `${y}${unit}`}</b></>;
  const readings = [['Temperature', change(ra.temperature, rb.temperature, ' °C')], ['Pulse', change(ra.pulse, rb.pulse, ' BPM')], ['Oxygen', change(ra.oxygen, rb.oxygen, '%')]] as const;
  // The boxes that open this may be further down the page.
  const box = useRef<HTMLElement>(null); useEffect(() => { box.current?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }, [a.id, b.id]);
  return (
    <section ref={box} className="card compare" aria-labelledby="compare" role="region">
      <h2 id="compare">{!known ? 'Two checks compared' : step > 0 ? 'More urgent than before' : step < 0 ? 'Less urgent than before' : 'The same urgency as before'}</h2>
      <div className="compare-levels">{[old, now].map((h, i) => <div key={h.id} style={{ background: look(h.level).tint, borderColor: look(h.level).color }}><small>{i ? 'Later' : 'Earlier'}, {when(h)}</small><b>{look(h.level).title}</b></div>)}</div>
      <div className="compare-lists">{lists.map(([t, l, c]) => <div key={t}><h3>{t}</h3>{l.length ? <ul>{l.map((s) => <li key={s} className={c}>{s}</li>)}</ul> : <p>None</p>}</div>)}</div>
      {readings.some(([, v]) => v) && <dl>{readings.map(([k, v]) => v && <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      <p className="chart-note">This compares what you entered. Feeling better or worse matters more than this list: if you are worried, ask a doctor.</p>
    </section>
  );
};

const History: React.FC = () => {
  const [entries, setEntries] = useState(store.history), [open, setOpen] = useState(''), [picked, setPicked] = useState<string[]>([]);
  const { open: show } = useSession(), router = useIonRouter(), [presentAlert] = useIonAlert();
  useIonViewWillEnter(() => { const h = store.history(); setEntries(h); setPicked((p) => p.filter((id) => h.some((x) => x.id === id))); });
  const keep = (list: Saved[]) => { store.saveHistory(list); setEntries(list); setPicked((p) => p.filter((id) => list.some((h) => h.id === id))); };
  const pick = (id: string) => setPicked((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id].slice(-2));
  const pair = picked.map((id) => entries.find((h) => h.id === id)).filter((h) => h !== undefined);
  const clear = () => void presentAlert({ header: 'Clear history', message: 'Delete all saved checks from this device?', buttons: [{ text: 'Cancel', role: 'cancel' }, { text: 'Delete all', role: 'destructive', handler: () => keep([]) }] });

  return (
    <IonPage>
      <TopBar name="History" title="History" end={entries.length > 0 && <button slot="end" type="button" className="bar-button" onClick={clear}>Clear All</button>} />
      <IonContent className="plain-content">
        {!entries.length ? (
          <div className="wide empty animate-in"><IonIcon icon={timeOutline} aria-hidden="true" /><h1>No analyses yet</h1><p>After a check, tap the + button on Results to save it here. Nothing is saved unless you ask.</p><IonButton className="big-pill" expand="block" routerLink="/home">Analyze Symptoms</IonButton></div>
        ) : (
          <div className="wide history">
            <h1 className="sr-only">Saved checks</h1>
            <div className="history-side">
              {pair.length === 2 ? <Compare a={pair[0]!} b={pair[1]!} /> : entries.length > 1 && <p className="hint-card" role="status">{pair.length ? 'Now choose a second check to compare.' : 'Choose “Compare” on two checks to see what changed.'}</p>}
              <Trends history={entries} />
            </div>
            <ol className="timeline">
              {entries.map((h) => {
                const l = look(h.level), on = open === h.id;
                return (
                  <li key={h.id} className="animate-in">
                    <i className="node" style={{ background: l.color }} />
                    <article className="card entry">
                      <button type="button" className="entry-main" aria-expanded={on} onClick={() => setOpen(on ? '' : h.id)}>
                        <span className="entry-top"><b>{h.matches[0] ?? 'No clear match'}</b><time dateTime={h.at}>{ago(h.at)}</time></span>
                        <span className="entry-text">{h.symptoms.join(', ') || 'No symptoms'}</span>
                        <span className={`entry-level ${h.level}`} style={{ background: l.tint }}>{l.title}</span>
                        <IonIcon icon={chevronDownOutline} aria-hidden="true" />
                      </button>
                      <label className="entry-pick"><input type="checkbox" checked={picked.includes(h.id)} onChange={() => pick(h.id)} aria-label={`Compare the check of ${when(h)}`} />Compare</label>
                      {on && <div className="entry-more"><pre>{h.summary}</pre><div className="row">{h.draft && <button type="button" className="outline-pill" onClick={() => { show(h); router.push('/results'); }}>Open full results</button>}<button type="button" className="outline-pill danger" onClick={() => keep(entries.filter((x) => x.id !== h.id))}>Delete</button></div></div>}
                    </article>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default History;
