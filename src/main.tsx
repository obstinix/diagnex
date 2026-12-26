import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-700.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '@fontsource-variable/plus-jakarta-sans';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { Broken, Guard } from './components/Guard';
import { startCards } from './motion';

// Links and bookmarks from version 2 used #/care, #/you and #/about.
const OLD_LINKS: Record<string, string> = { '#/care': '/doctors', '#/you': '/profile', '#/about': '/about', '#/': '/home' };
const moved = OLD_LINKS[location.hash];
if (moved) history.replaceState(null, '', moved);

startCards();
createRoot(document.getElementById('root')!).render(<StrictMode><Guard fallback={<Broken />}><App /></Guard></StrictMode>);
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js').catch(() => { /* the site works without it */ });
