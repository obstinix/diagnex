import type { ReactNode } from 'react';
import { IonHeader, IonTitle, IonToolbar } from '@ionic/react';
import { useIonRouter, useIonViewWillEnter } from '@ionic/react';
import { useSession } from '../session';

/** The coral header. On the check it also carries the danger warning, so the warning is on screen wherever the page is scrolled. */
export default function TopBar({ name, title, start, end, warn = false }: { name: string; title: ReactNode; start?: ReactNode; end?: ReactNode; warn?: boolean }) {
  useIonViewWillEnter(() => { document.title = `${name} - Diagnex`; }, [name]);
  return (
    <IonHeader className="ion-no-border">
      <IonToolbar className="topbar">{start}<IonTitle>{title}</IonTitle>{end}</IonToolbar>
      {warn && <Alarm />}
    </IonHeader>
  );
}

function Alarm() {
  const { now, finish } = useSession(), router = useIonRouter();
  if (!now.outcome.ok || now.outcome.view.level !== 'emergency') return null;
  const { crisisOnly, result } = now.outcome.view;
  return (
    <div className="alarm" role="alert">
      <div><h2>{crisisOnly ? 'Please talk to someone now' : 'This may be an emergency'}</h2><p>{result.rules[0]?.why ?? result.reason}</p></div>
      <button type="button" onClick={() => { finish(); router.push('/results', 'none', 'push'); }}>Show what to do</button>
    </div>
  );
}
