import { useEffect, useRef } from 'react';
import { IonIcon, useIonRouter } from '@ionic/react';
import { homeOutline, locationOutline, medkitOutline, personOutline, pulseOutline, timeOutline } from 'ionicons/icons';
import { useLocation } from 'react-router';

const PLACES = [['/', 'Home', homeOutline], ['/home', 'Check', medkitOutline], ['/results', 'Results', pulseOutline], ['/history', 'History', timeOutline], ['/doctors', 'Find Care', locationOutline], ['/profile', 'Profile', personOutline]] as const;

/** One navigation for every screen: a pill at the top on computers, a floating bar at the bottom, within reach of a thumb, on phones. */
export default function Nav() {
  const { pathname } = useLocation(), router = useIonRouter(), list = useRef<HTMLUListElement>(null), mark = useRef<HTMLSpanElement>(null);
  // The coloured marker slides from the old place to the new one.
  useEffect(() => {
    const ul = list.current!, place = () => { const on = ul.querySelector<HTMLElement>('[aria-current]'), m = mark.current!; m.style.opacity = on ? '1' : '0'; if (on) { m.style.width = `${on.offsetWidth}px`; m.style.height = `${on.offsetHeight}px`; m.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`; } };
    place(); const o = new ResizeObserver(place); o.observe(ul); void document.fonts.ready.then(place); return () => o.disconnect();
  }, [pathname]);
  return (
    <nav className="main-nav" aria-label="Main">
        <button type="button" className="skip" onClick={() => { const h = [...document.querySelectorAll<HTMLElement>('.ion-page:not(.ion-page-hidden) h1')].at(-1); if (h) { h.tabIndex = -1; h.focus(); } }}>Skip to content</button>
        <span className="nav-mark" ref={mark} aria-hidden="true" />
        <ul ref={list}>{PLACES.map(([to, name, icon]) => <li key={to}><a href={to} aria-current={pathname === to ? 'page' : undefined} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); if (pathname !== to) router.push(to, 'none', 'push'); }}><IonIcon icon={icon} aria-hidden="true" /><span>{name}</span></a></li>)}</ul>
    </nav>
  );
}
