import React, { useEffect, useRef, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import { LOOK } from '../adapter';
import { CONDITIONS, type Condition } from '../engine/index.ts';
import { calm } from '../motion';

const half = Math.ceil(CONDITIONS.length / 2), ROWS = [CONDITIONS.slice(0, half), CONDITIONS.slice(half)];

/** One moving strip. It slows down under the mouse, stops for the keyboard, and can be dragged or swiped sideways. */
const Strip: React.FC<{ list: Condition[]; reverse: boolean; stopped: boolean; onOpen: (c: Condition) => void }> = ({ list, reverse, stopped, onOpen }) => {
  const track = useRef<HTMLDivElement>(null), [at, setAt] = useState(0), focused = useRef(false), hover = useRef(false), drag = useRef<{ x: number; t: number; moved: boolean }>(null);
  const anim = () => track.current?.getAnimations()[0];
  // Speed eases between values, so the strip glides instead of jumping.
  const frame = useRef(0);
  const speed = () => { cancelAnimationFrame(frame.current); const goal = stopped || focused.current || calm() ? 0 : hover.current ? .22 : 1; const go = () => { const a = anim(); if (!a) return; const next = a.playbackRate + (goal - a.playbackRate) * .12; if (Math.abs(goal - next) < .01) { a.playbackRate = goal; return; } a.playbackRate = next; frame.current = requestAnimationFrame(go); }; go(); };
  useEffect(() => { speed(); return () => cancelAnimationFrame(frame.current); }, [stopped]);
  const move = (e: React.KeyboardEvent) => {
    const to = e.key === 'ArrowRight' ? at + 1 : e.key === 'ArrowLeft' ? at - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : undefined;
    if (to === undefined) return; e.preventDefault(); const n = (to + list.length) % list.length; setAt(n); track.current!.querySelectorAll('button')[n]!.focus();
  };
  // A focused name may be outside the window: bring the strip to it.
  const reveal = (b: HTMLElement) => { const a = anim(), box = track.current!.parentElement!, w = track.current!.scrollWidth / 2; box.scrollLeft = 0; if (!a) return b.scrollIntoView({ inline: 'center', block: 'nearest' }); const x = Math.min(w, Math.max(0, b.offsetLeft - box.clientWidth / 2 + b.offsetWidth / 2)), d = a.effect!.getComputedTiming().duration as number; a.currentTime = (reverse ? 1 - x / w : x / w) * d; };
  const shift = (px: number, from: number) => { const a = anim(); if (!a) return; const d = a.effect!.getComputedTiming().duration as number, w = track.current!.scrollWidth / 2; a.currentTime = ((from + (reverse ? 1 : -1) * px / w * d) % d + d) % d; };
  return (
    <div className="marquee-container" role="group" aria-label="Conditions. Use the arrow keys to move." onKeyDown={move}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') { hover.current = true; speed(); } }} onPointerLeave={() => { hover.current = false; drag.current = null; speed(); }}
      onPointerDown={(e) => { drag.current = { x: e.clientX, t: Number(anim()?.currentTime ?? 0), moved: false }; }} onPointerMove={(e) => { const g = drag.current; if (!g || !e.buttons) return; if (Math.abs(e.clientX - g.x) > 6) g.moved = true; if (g.moved) shift(e.clientX - g.x, g.t); }}
      onFocus={(e) => { if (!e.target.matches(':focus-visible')) return; focused.current = true; reveal(e.target as HTMLElement); speed(); }} onBlur={() => { focused.current = false; speed(); }}>
      <div ref={track} className={`marquee-content ${reverse ? 'reverse' : ''}`}>
        {[0, 1].map((copy) => <span key={copy} aria-hidden={copy === 1}>{list.map((c, i) => <button key={c.id} type="button" className="strip-pill" tabIndex={copy === 0 && i === at ? 0 : -1} onClick={() => { if (!drag.current?.moved) onOpen(c); }}>{c.name}</button>)}</span>)}
      </div>
    </div>
  );
};

const Strips: React.FC = () => {
  const [open, setOpen] = useState<Condition>(), box = useRef<HTMLDialogElement>(null), router = useIonRouter();
  useEffect(() => { if (open) box.current!.showModal(); }, [open]);
  const shut = () => box.current?.close();
  return (
    <>
      {ROWS.map((list, i) => <div key={i} style={i ? { marginTop: '16px' } : undefined}><Strip list={list} reverse={i === 1} stopped={!!open} onOpen={setOpen} /></div>)}
      <dialog ref={box} className="condition-dialog" aria-labelledby="cd" onClose={() => setOpen(undefined)} onClick={(e) => { if (e.target === box.current) shut(); }}>
        {open && <div><h2 id="cd">{open.name}</h2><p>{open.about}</p><p className="cd-care"><i style={{ background: LOOK[open.care].color }} />Usual care: {LOOK[open.care].title.toLowerCase()}</p>
          <div className="row"><a className="outline-pill" href={open.nhs} target="_blank" rel="noreferrer">Read on nhs.uk</a><button type="button" className="outline-pill" onClick={() => { shut(); router.push('/home'); }}>Check symptoms</button><button type="button" className="outline-pill" onClick={shut}>Close</button></div></div>}
      </dialog>
    </>
  );
};

export default Strips;
