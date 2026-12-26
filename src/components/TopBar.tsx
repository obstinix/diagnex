import type { ReactNode } from 'react';
import { IonHeader, IonTitle, IonToolbar } from '@ionic/react';
import { useIonRouter, useIonViewWillEnter } from '@ionic/react';
import { useRef } from 'react';
import { calm } from '../motion';
import Logo from './Logo';
import PageLink from './PageLink';
import { useSession } from '../session';

/** The coral header. On the check it also carries the danger warning, so the warning is on screen wherever the page is scrolled. */
export default function TopBar({ name, title, start, end, warn = false }: { name: string; title?: ReactNode; start?: ReactNode; end?: ReactNode; warn?: boolean }) {
  const bar = useRef<HTMLIonHeaderElement>(null);
  useIonViewWillEnter(() => {
    document.title = `${name} - Diagnex`;
    // Tabs change without a transition of their own, so the content fades up a little. The header, which carries warnings, does not move.
    if (!calm()) bar.current?.parentElement?.querySelector('ion-content')?.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.23, 1, .32, 1)' });
  }, [name]);
  return (
    <IonHeader className="ion-no-border" ref={bar}>
      <IonToolbar className={`topbar ${title ? 'has-title' : ''}`}>{start}<IonTitle><PageLink to="/" className="brand" aria-label="Diagnex, front page"><Logo className="beat" size={28} small="#FADADD" large="#fff" />Diagnex</PageLink><span className="bar-title">{title}</span></IonTitle>{end}</IonToolbar>
      {warn && <Alarm />}
    </IonHeader>
  );
}

export function Alarm() {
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
