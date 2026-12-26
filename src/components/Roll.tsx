import { useEffect, useRef, useState, type ReactNode } from 'react';
import { calm } from '../motion';

/** A label that rolls up and is followed by its copy when its button is hovered. */
export const Roll = ({ children }: { children: ReactNode }) => <span className="roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>;

/** True once the element has been on screen. */
export function useSeen<T extends Element>(threshold = .25) {
  const ref = useRef<T>(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen || !ref.current) return;
    const o = new IntersectionObserver((all) => { if (all.some((e) => e.isIntersecting)) setSeen(true); }, { threshold });
    o.observe(ref.current); return () => o.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

/** Digits roll into place, one after another, the first time the number is seen. Readers hear the finished number. */
export function RollNumber({ value }: { value: string }) {
  const [ref, seen] = useSeen<HTMLSpanElement>(.6), on = seen || calm();
  return <span ref={ref} className="roll-number"><span className="sr-only">{value}</span><span aria-hidden="true">{[...value].map((c, i) => /\d/.test(c) ? <span key={i} className="digit"><span style={{ transform: `translateY(-${on ? Number(c) * 10 : 0}%)`, transitionDelay: `${i * 90}ms` }}>{'0123456789'.split('').map((d) => <i key={d}>{d}</i>)}</span></span> : <span key={i}>{c}</span>)}</span></span>;
}
