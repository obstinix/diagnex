import React, { useEffect, useRef, useState } from 'react';
import { readingsOf, type Saved } from '../store';
import type { Readings } from '../engine/index.ts';

const KINDS = [['temperature', 'Temperature', '°C', 36.1, 37.9, 35, 41], ['pulse', 'Pulse', 'BPM', 51, 90, 40, 140], ['oxygen', 'Oxygen', '%', 96, 100, 88, 100]] as const;
const date = (iso: string) => new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short' });
const H = 118, L = 38, R = 14, T = 12, B = 24;

/** Each reading over time, with the usual range shaded. The range is the zero band of NEWS2. */
const Trend: React.FC<{ kind: typeof KINDS[number]; list: { at: string; v: number }[] }> = ({ kind: [, name, unit, low, high, min, max], list }) => {
  // Drawn at its real width, so the writing keeps its size on every screen.
  const box = useRef<SVGSVGElement>(null), [W, setW] = useState(320);
  useEffect(() => { const o = new ResizeObserver(([e]) => setW(Math.max(200, Math.round(e!.contentRect.width)))); o.observe(box.current!); return () => o.disconnect(); }, []);
  const lo = Math.min(min, ...list.map((p) => p.v)), hi = Math.max(max, ...list.map((p) => p.v)), t0 = Date.parse(list[0]!.at), t1 = Date.parse(list.at(-1)!.at);
  const x = (at: string) => t1 === t0 ? (L + W - R) / 2 : L + (Date.parse(at) - t0) / (t1 - t0) * (W - L - R), y = (v: number) => T + (hi - v) / (hi - lo) * (H - T - B);
  const last = list.at(-1)!;
  return (
    <figure className="card trend">
      <figcaption><span>{name}</span><b>{last.v}<small> {unit}</small></b></figcaption>
      <svg ref={box} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${name}: ${list.map((p) => `${p.v} ${unit} on ${date(p.at)}`).join(', ')}. Usual range ${low} to ${high}.`}>
        <rect x={L} width={W - L - R} y={y(high)} height={y(low) - y(high)} rx="4" fill="#10B981" opacity=".13" />
        {[low, high].map((v) => <text key={v} x={L - 6} y={y(v) + 3.5} textAnchor="end">{v}</text>)}
        {list.length > 1 && <polyline className="draw" pathLength="1" points={list.map((p) => `${x(p.at)},${y(p.v)}`).join(' ')} />}
        {list.map((p) => <circle key={p.at} cx={x(p.at)} cy={y(p.v)} r="4.500"><title>{`${date(p.at)}: ${p.v} ${unit}`}</title></circle>)}
        <text x={L} y={H - 4}>{date(list[0]!.at)}</text>{list.length > 1 && <text x={W - R} y={H - 4} textAnchor="end">{date(last.at)}</text>}
      </svg>
    </figure>
  );
};

const Trends: React.FC<{ history: Saved[] }> = ({ history }) => {
  const old = [...history].reverse(), series = KINDS.map((k) => ({ k, list: old.flatMap((h) => { const v = readingsOf(h)[k[0] as keyof Readings]; return v === undefined ? [] : [{ at: h.at, v }]; }) })).filter((s) => s.list.length);
  if (!series.length) return null;
  return <section aria-labelledby="trends"><h2 id="trends" className="section-title">Readings Over Time</h2><div className="trends">{series.map((s) => <Trend key={s.k[0]} kind={s.k} list={s.list} />)}</div><p className="chart-note">The green band is the usual range for adults.</p></section>;
};

export default Trends;
