import { useState } from 'react';
import { IonContent, IonPage, useIonViewWillEnter } from '@ionic/react';
import { LOOK } from '../adapter';
import TopBar from '../components/TopBar';
import { store } from '../store';

export default function History() {
  const [history, setHistory] = useState(store.history);
  useIonViewWillEnter(() => setHistory(store.history()));
  return (
    <IonPage>
      <TopBar name="History" title="History" />
      <IonContent className="plain-content"><div className="interim">
      <section aria-labelledby="saved"><h1 id="saved">Saved checks</h1>
        {!history.length && <p>Nothing saved. After a check, use the + button to save it.</p>}
        <ul className="history">{history.map((h) => <li key={h.id}><details><summary><b>{new Date(h.at).toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' })}</b> {LOOK[h.level]?.title}: {h.symptoms.slice(0, 4).join(', ').toLowerCase()}</summary><pre>{h.summary}</pre><button className="button quiet" onClick={() => { const next = history.filter((x) => x.id !== h.id); store.saveHistory(next); setHistory(next); }}>Delete this check</button></details></li>)}</ul></section>
      </div></IonContent>
    </IonPage>
  );
}
