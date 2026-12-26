import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-700.css';
import '@fontsource-variable/plus-jakarta-sans';
import './style.css';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Care } from './pages/Care';
import { Check } from './pages/Check';
import { You } from './pages/You';

const PAGES = { '': ['Check symptoms', Check], care: ['Find care', Care], you: ['You', You], about: ['About', About] } as const;
type Page = keyof typeof PAGES;

function About() {
  return (
    <main id="main" tabIndex={-1} className="text">
      <h1>How it works</h1>
      <p>Diagnex reads what you write and looks for about 100 symptoms, including the ones you say you do not have. Then it does two separate things.</p>
      <h2>1. It checks for danger signs</h2>
      <p>A fixed list of rules looks for combinations that need help now or today, such as chest pain with sweating. The rules follow advice from the NHS and, for pulse, temperature and oxygen, the limits of the National Early Warning Score 2. They count more than anything else on the page.</p>
      <h2>2. It compares your symptoms with common conditions</h2>
      <p>A condition is shown only when its defining signs are present. "Fits well" means most of its typical signs are there and little is left unexplained. There are no percentages, because nobody could calculate them from a short list.</p>
      <h2>What it cannot do</h2>
      <ul><li>It is not a medical device and has not been tested on patients.</li><li>It does not examine you, and it does not know your history.</li><li>It covers common conditions and some dangerous ones. A missing condition means nothing.</li><li>It is made for people aged 12 and over.</li></ul>
      <h2>Your data</h2>
      <p>The check runs on your device. Nothing you type is sent anywhere, and nothing is kept unless you save it. The one exception is Find care: it sends a rough location to OpenStreetMap services, and tells you before it does.</p>
      <h2>Sources</h2>
      <p>Symptoms and advice were compared with the pages of <a href="https://www.nhs.uk/conditions/">nhs.uk</a>, which are published under the Open Government Licence. The NHS has not reviewed Diagnex. Every result links to the pages it relies on.</p>
    </main>
  );
}

function App() {
  const where = () => { const p = location.hash.replace(/^#\/?/, ''); return (p in PAGES ? p : '') as Page; };
  const [page, setPage] = useState<Page>(where);
  useEffect(() => { const on = () => { setPage(where()); scrollTo(0, 0); document.querySelector('main')?.focus({ preventScroll: true }); }; addEventListener('hashchange', on); return () => removeEventListener('hashchange', on); }, []);
  useEffect(() => { document.title = page ? `${PAGES[page][0]} - Diagnex` : 'Diagnex: how soon should you get this seen?'; }, [page]);
  const Body = PAGES[page][1];
  return <>
    <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.querySelector('main')?.focus(); }}>Skip to content</a>
    <header><a href="#/" className="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><path fillRule="evenodd" d="M4 2h11a14 14 0 0 1 0 28H4zm11.500 8.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11z" /><circle cx="15.500" cy="16" r="2.600" /></svg>Diagnex</a>
      <nav aria-label="Main">{(Object.keys(PAGES) as Page[]).map((p) => <a key={p} href={`#/${p}`} aria-current={p === page ? 'page' : undefined}>{PAGES[p][0]}</a>)}</nav></header>
    <Body />
    <footer><p>Diagnex gives general information. It is not a diagnosis and does not replace a doctor. In an emergency, call your local emergency number.</p></footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js').catch(() => { /* the site works without it */ });
