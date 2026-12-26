/** The PDF report, drawn on this device. Loaded only when somebody asks for it. */
import { jsPDF } from 'jspdf';
import { advice, LADDER, LOOK, rate, STRONG, SYSTEMS } from '../adapter';
import { PETALS } from '../components/Logo';
import { SYMPTOMS, type SymptomId } from '../engine/index.ts';
import type { Case } from '../session';
import { COUNTRIES } from '../store';
import { LASTED } from '../summary';
import boldUrl from './bold.ttf?url';
import serifUrl from './serif.ttf?url';
import textUrl from './text.ttf?url';

type Font = 'text' | 'bold' | 'serif';
const INK = '#1A1A1A', SOFT = '#5E5558', CORAL = '#E85A5A', DEEP = '#B93037', LINE = '#F0D6DA', BLUSH = '#FFF5F7';
const W = 210, H = 297, M = 16, WIDE = W - M * 2, BOTTOM = H - 19, MM = 25.4 / 72;
/** What the embedded fonts can draw. Anything else, such as a name in Hindi, is drawn by the browser and placed as a picture. */
const COVERED = /^[\u0020-\u007e\u00a0-\u00ac\u00ae-\u00b4\u00b6-\u00ff\u0152-\u0153\u2013-\u2014\u2018-\u201a\u201c-\u201e\u2022\u2026\u20ac\u2122\u2212]*$/;
const clean = (t: string) => t.normalize('NFC').replace(/\t/g, ' ').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u00ad\u200b\u2060\ufeff]/g, '').replace(/[\u2009\u202f]/g, ' ');
/** https://diagnex.pages.dev/ as a QR code, one hexadecimal number per row of 25. */
const QR = '1fcf67f/1054a41/174515d/174d75d/175665d/104d641/1fd557f/3d00/154eb12/18168c1/1f41117/a27e02/8fdacb/d22dc9/1354c67/e85f12/1363df8/1c31b/1fc5b5b/104191b/175c9f8/1749b3c/1750211/1043b1a/1fddba3'.split('/').map((r) => parseInt(r, 16).toString(2).padStart(25, '0'));

const load = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error('A font is missing'); const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
/** Many people write "none" instead of leaving a field empty. */
const given = (t: string) => t.trim() !== '' && !/^(none|no|nil|nothing|n\/?a|-+|none known|not any)\.?$/i.test(t.trim());
const names = (ids: SymptomId[]) => ids.map((id) => SYMPTOMS[id].label.toLowerCase()).join(', ');

export async function buildReport(c: Case, at: Date): Promise<jsPDF> {
  if (!c.outcome.ok) throw new Error('No result to report');
  const { view } = c.outcome, { level, result, crisisOnly } = view, { profile, readings, draft } = c, look = LOOK[level], emergency = level === 'emergency', country = COUNTRIES[profile.country]!;
  const doc = new jsPDF({ format: 'a4', unit: 'mm', compress: true }), fonts = await Promise.all([textUrl, boldUrl, serifUrl].map(load));
  (['text', 'bold', 'serif'] as const).forEach((n, i) => { doc.addFileToVFS(`${n}.ttf`, fonts[i]!); doc.addFont(`${n}.ttf`, n, 'normal'); });
  doc.setProperties({ title: 'Diagnex symptom report', subject: 'A symptom summary. Not a diagnosis.', creator: 'Diagnex' }); doc.setLanguage('en');
  let y = 0;

  // --- Text -------------------------------------------------------------------------------
  const pen = document.createElement('canvas').getContext('2d')!, PX = 10; // pixels per millimetre for text drawn by the browser
  const css = (f: Font, size: number) => `${f === 'text' ? 400 : 700} ${size * MM * PX}px ${f === 'serif' ? "'Cormorant Garamond', serif" : "'Plus Jakarta Sans Variable', sans-serif"}`;
  const face = (f: Font, size: number, color: string) => { doc.setFont(f, 'normal'); doc.setFontSize(size); doc.setTextColor(color); };
  function wrap(raw: string, f: Font, size: number, width: number): string[] {
    const text = clean(raw).trim(); face(f, size, INK);
    if (COVERED.test(text.replace(/\n/g, ''))) return doc.splitTextToSize(text, width) as string[];
    pen.font = css(f, size); const fits = (t: string) => pen.measureText(t).width / PX <= width, out: string[] = [];
    for (const part of text.split('\n')) {
      let line = '';
      for (const word of part.split(/ +/)) {
        if (fits(line ? `${line} ${word}` : word)) { line = line ? `${line} ${word}` : word; continue; }
        if (line) out.push(line); line = '';
        for (const ch of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(word)) { if (line && !fits(line + ch.segment)) { out.push(line); line = ''; } line += ch.segment; }
      }
      out.push(line);
    }
    return out;
  }
  const step = (size: number) => size * MM * 1.45;
  function put(line: string, x: number, base: number, f: Font, size: number, color: string, align: 'left' | 'center' | 'right' = 'left') {
    if (COVERED.test(line)) { face(f, size, color); doc.text(line, x, base, { align }); return; }
    const k = document.createElement('canvas'), g = k.getContext('2d')!; g.font = css(f, size); const w = Math.ceil(g.measureText(line).width) + 4, h = Math.ceil(size * MM * PX * 1.9);
    k.width = w * 2; k.height = h * 2; g.scale(2, 2); g.font = css(f, size); g.fillStyle = color; g.fillText(line, 0, h * .68);
    const mm = w / PX; doc.addImage(k.toDataURL('image/png'), 'PNG', align === 'right' ? x - mm : align === 'center' ? x - mm / 2 : x, base - h * .68 / PX, mm, h / PX);
  }
  /** Writes wrapped lines from the top edge `top`, and returns the height used. */
  const write = (lines: string[], x: number, top: number, f: Font, size: number, color: string) => { lines.forEach((l, i) => put(l, x, top + size * MM * 1.05 + i * step(size), f, size, color)); return lines.length * step(size); };

  // --- Page -------------------------------------------------------------------------------
  function petals(x: number, top: number, size: number) {
    const k = size / 66;
    for (const [d, color] of [[PETALS.small, '#F2A3A6'], [PETALS.large, CORAL]] as const) {
      const part = d.match(/[MCcz]|-?\d*\.?\d+/g)!, curves: number[][] = []; let i = 0, cmd = '', px = 0, py = 0, sx = 0, sy = 0; const n = () => Number(part[i++]);
      while (i < part.length) {
        if (/[MCcz]/.test(part[i]!)) cmd = part[i++]!;
        if (cmd === 'z') continue; if (cmd === 'M') { sx = px = n(); sy = py = n(); continue; }
        const v = [n(), n(), n(), n(), n(), n()], rel = cmd === 'c' ? v : v.map((q, j) => q - (j % 2 ? py : px)); curves.push(rel.map((q) => q * k)); px += rel[4]!; py += rel[5]!;
      }
      doc.setFillColor(color); doc.lines(curves, x + sx * k, top + sy * k, [1, 1], 'F', true);
    }
  }
  const room = (h: number) => { if (y + h <= BOTTOM) return; doc.addPage(); petals(M, 9.500, 7); put('Diagnex', M + 9, 15, 'serif', 13, INK); put('Symptom report', W - M, 14.500, 'text', 9, SOFT, 'right'); doc.setDrawColor(LINE); doc.setLineWidth(.3); doc.line(M, 19, W - M, 19); y = 26; };
  const heading = (t: string, keep = 24) => { room(keep); y += 3; put(t, M, y + 5.500, 'serif', 17, INK); y += 10; };
  const box = (h: number, fill = '#FFFFFF', x = M, w = WIDE) => { doc.setDrawColor(LINE); doc.setLineWidth(.35); doc.setFillColor(fill); doc.roundedRect(x, y, w, h, 3, 3, 'FD'); };
  /** A paragraph that may run over several pages, line by line. */
  const flow = (t: string, f: Font = 'text', size = 10, color = INK, x = M, width = W - M - x) => { for (const l of wrap(t, f, size, width)) { room(step(size)); put(l, x, y + size * MM * 1.05, f, size, color); y += step(size); } };
  const bullets = (list: string[], mark = CORAL) => { for (const t of list) { room(9); doc.setFillColor(mark); doc.circle(M + 1.600, y + 2.500, 1, 'F'); flow(t, 'text', 10, INK, M + 6); y += 1.600; } };

  // --- First page -------------------------------------------------------------------------
  doc.setFillColor(BLUSH); doc.rect(0, 0, W, 38, 'F'); doc.setFillColor(CORAL); doc.rect(0, 0, W, 2.500, 'F');
  petals(M, 11, 17); put('Diagnex', M + 21, 22.500, 'serif', 27, INK);
  put('Symptom report', W - M, 18.500, 'bold', 13, DEEP, 'right'); put(at.toLocaleString([], { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }), W - M, 25, 'text', 9.500, SOFT, 'right'); put('Made on the patient’s own device. Not a diagnosis.', W - M, 30.500, 'text', 9, SOFT, 'right');
  y = 45;

  { // urgency
    const title = crisisOnly ? 'Please Talk to Someone Now' : look.title, why = wrap(view.reason, 'text', 11, WIDE - 18);
    const act = result.crisis && country.crisis ? `${country.crisis.name}: ${country.crisis.number}. Emergency: ${country.emergency}.` : emergency ? country.emergency ? `Emergency number: ${country.emergency}` : 'Call your local emergency number.' : '';
    const h = 17 + why.length * step(11) + (act ? 7.500 : 0) + 2.500;
    doc.setFillColor(look.color); doc.roundedRect(M, y, 10, h, 3, 3, 'F'); doc.setFillColor(look.tint); doc.rect(M + 2.200, y, 9, h, 'F'); doc.roundedRect(M + 4, y, WIDE - 4, h, 3, 3, 'F');
    put('How soon', M + 9, y + 6.500, 'bold', 9, SOFT); put(title, M + 9, y + 14, 'serif', 21, INK); write(why, M + 9, y + 16.500, 'text', 11, INK); if (act) put(act, M + 9, y + h - 4, 'bold', 11.500, '#9B1C15'); y += h + 5;
  }
  { // patient
    const short = [['Name', profile.name], ['Age', c.ageOk ? profile.age.trim() : ''], ['Sex at birth', profile.sex && profile.sex[0]!.toUpperCase() + profile.sex.slice(1)], ['Blood type', profile.bloodType]] as const, long = [['Allergies', profile.allergies], ['Medicines', profile.medicines], ['Long-term conditions', profile.conditions], ['Emergency contact', profile.contact]] as const;
    const wide = [78, 24, 34, 30], top = short.map(([, v], i) => wrap(v || 'Not given', 'bold', 11, wide[i]! - 4)), half = (WIDE - 10) / 2 - 4, low = long.map(([, v]) => wrap(v || 'Not given', 'text', 10, half));
    const h1 = 6 + Math.max(...top.map((l) => l.length)) * step(11), hA = 6 + Math.max(low[0]!.length, low[1]!.length) * step(10), hB = 6 + Math.max(low[2]!.length, low[3]!.length) * step(10);
    heading('Patient', h1 + hA + hB + 24); const h = h1 + hA + hB + 7; box(h, BLUSH);
    let x = M + 5; short.forEach(([k, v], i) => { put(k, x, y + 7, 'text', 8.500, SOFT); write(top[i]!, x, y + 8.500, 'bold', 11, v ? INK : SOFT); x += wide[i]!; });
    long.forEach(([k, v], i) => { const cx = M + 5 + (i % 2) * (half + 4), cy = y + 4 + h1 + (i > 1 ? hA + 1.500 : 0); put(k, cx, cy + 3, 'text', 8.500, SOFT); write(low[i]!, cx, cy + 4.500, 'text', 10, v ? INK : SOFT); }); y += h + 3;
  }
  { // symptoms
    const no = (Object.keys(c.answers) as SymptomId[]).filter((id) => c.answers[id] === false), w = (WIDE - 6) / 2;
    const facts = [`Since: ${LASTED[draft.days] ?? 'not given'}`, `Pain: ${draft.pain > 1 ? `${draft.pain} out of 10` : 'none or slight'}`, `Self-rated: ${draft.severity}`].join('  •  ');
    heading('Symptoms', 40); put(facts, M, y + 2.500, 'text', 10, SOFT); y += 7;
    const many = result.symptoms.length > 10, half = Math.ceil(result.symptoms.length / 2), lists = (many ? [result.symptoms.slice(0, half), result.symptoms.slice(half)] : [result.symptoms, no]).map((ids) => ids.map((id) => wrap(SYMPTOMS[id].label, 'text', 10, w - 14)));
    ['Present', many ? '' : 'Said no to'].forEach((t, i) => put(t, M + i * (w + 6), y + 3, 'bold', 10.500, i ? SOFT : DEEP)); y += 5.500;
    const at = [0, 0]; // both columns move down together, and continue on the next page when they are long
    while (at[0]! < lists[0]!.length || at[1]! < lists[1]!.length || at[0]! + at[1]! === 0) {
      if (!lists[0]!.length && !lists[1]!.length) { put('None entered', M, y + 4, 'text', 10, SOFT); y += 6; break; }
      const pair = [0, 1].map((i) => lists[i]![at[i]!]), h = Math.max(...pair.map((l) => l?.length ?? 0)) * step(10) + 1.300; room(h);
      pair.forEach((l, i) => { const x = M + i * (w + 6); if (!l) { if (!at[i] && i === 1 && !many) put('Nothing', x, y + 3.800, 'text', 10, SOFT); return; } const hollow = i === 1 && !many; doc.setDrawColor(hollow ? '#A98B90' : CORAL); doc.setFillColor(CORAL); doc.setLineWidth(.4); doc.circle(x + 1.500, y + 2.600, 1.100, hollow ? 'D' : 'F'); write(l, x + 5, y, 'text', 10, INK); }); at[0]!++; at[1]!++; y += h;
    }
    if (many && no.length) { y += 2; room(12); put('Said no to', M, y + 3, 'bold', 10.500, SOFT); y += 5; flow(names(no)); }
    if (draft.text.trim()) { y += 2; room(12); put('In their own words', M, y + 3, 'bold', 10.500, SOFT); y += 5; flow(draft.text, 'text', 10, INK); }
    y += 2;
  }
  { // readings
    const list = ([['Temperature', 'temperature', readings.temperature, '°C'], ['Resting pulse', 'pulse', readings.pulse, 'per minute'], ['Oxygen level', 'oxygen', readings.oxygen, '%']] as const);
    heading('Readings', 36);
    if (list.every(([, , v]) => v === undefined)) { put('No readings were entered.', M, y + 3, 'text', 10, SOFT); y += 8; }
    else { const w = (WIDE - 10) / 3, WORD = { self: 'Usual range', soon: 'Slightly outside', today: 'Needs advice today', emergency: 'Needs help now', unknown: '' }, TEXT = { self: '#047857', soon: '#8A5200', today: '#B4460B', emergency: '#B3261E', unknown: SOFT };
      list.forEach(([t, k, v, unit], i) => { const x = M + i * (w + 5), l = v === undefined ? 'unknown' : rate(k, v); box(23, '#FFFFFF', x, w); put(t, x + 5, y + 6.500, 'text', 9, SOFT); if (v === undefined) { put('Not measured', x + 5, y + 14, 'text', 11, SOFT); return; } put(`${v}`, x + 5, y + 14.500, 'bold', 16, TEXT[l]); face('bold', 16, INK); put(unit, x + 6.500 + doc.getTextWidth(`${v}`), y + 14.500, 'text', 9.500, SOFT); put(WORD[l], x + 5, y + 20, 'bold', 9, TEXT[l]); }); y += 27; }
  }
  if (result.rules.length) { heading(emergency ? 'Danger Signs Found' : 'Why Today'); bullets(result.rules.map((r) => `${r.why} [${ref(r.source)}]`), look.color); y += 1; }

  heading('What to Do'); bullets(crisisOnly ? ['Tell somebody near you, and do not stay alone if you can avoid it.', ...(country.emergency ? [`If there is danger right now, call ${country.emergency}.`] : [])] : advice(level).filter((a) => !a.startsWith('Get help at once if')), '#10B981');
  y += 1;
  if (!crisisOnly && result.symptoms.length) { // two honest charts
    heading('At a Glance', 84); const w = (WIDE - 6) / 2, h = 70; box(h, '#FFFFFF', M, w); box(h, '#FFFFFF', M + w + 6, w);
    put('How soon to get help', M + w / 2, y + 7.500, 'bold', 10, INK, 'center'); const gx = M + w / 2, gy = y + 47, arc = (a0: number, a1: number, r0: number, r1: number, color: string) => { const p: number[][] = []; for (let i = 0; i <= 20; i++) { const a = a0 + (a1 - a0) * i / 20; p.push([gx + Math.cos(a) * r1, gy - Math.sin(a) * r1]); } for (let i = 20; i >= 0; i--) { const a = a0 + (a1 - a0) * i / 20; p.push([gx + Math.cos(a) * r0, gy - Math.sin(a) * r0]); } doc.setFillColor(color); doc.lines(p.slice(1).map((q, i) => [q[0]! - p[i]![0]!, q[1]! - p[i]![1]!]), p[0]![0]!, p[0]![1]!, [1, 1], 'F', true); };
    LADDER.forEach((l, i) => arc(Math.PI * (1 - i / 4) - .02, Math.PI * (1 - (i + 1) / 4) + .02, 23, 33, l === level ? LOOK[l].color : LOOK[l].tint)); put(look.short, gx, gy - 3, 'serif', 17, INK, 'center');
    let lx = M + 6; LADDER.forEach((l) => { doc.setFillColor(LOOK[l].color); doc.circle(lx + 1, y + 60, 1, 'F'); put(LOOK[l].short, lx + 3.200, y + 61, l === level ? 'bold' : 'text', 8, l === level ? INK : SOFT); face(l === level ? 'bold' : 'text', 8, INK); lx += doc.getTextWidth(LOOK[l].short) + 7.500; });
    const cx = M + w + 6 + w / 2, cy = y + 36, R = 20, most = Math.max(3, ...view.systems), pt = (i: number, r: number) => { const a = -Math.PI / 2 + i * Math.PI * 2 / SYSTEMS.length; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const; }, ring = (r: (i: number) => number, style: string) => { const p = SYSTEMS.map((_, i) => pt(i, r(i))); doc.lines([...p.slice(1), p[0]!].map((q, i) => [q[0] - p[i]![0], q[1] - p[i]![1]]), p[0]![0], p[0]![1], [1, 1], style, true); };
    put('Symptoms by part of the body', cx, y + 7.500, 'bold', 10, INK, 'center'); doc.setDrawColor('#E3D3D6'); doc.setLineWidth(.2); for (let n = 1; n <= most; n++) if (most < 7 || n % 2 === 0 || n === most) ring(() => R * n / most, 'S'); SYSTEMS.forEach((_, i) => { const [px, py] = pt(i, R); doc.line(cx, cy, px, py); });
    doc.setDrawColor(CORAL); doc.setFillColor('#FADADD'); doc.setLineWidth(.5); if (view.systems.filter(Boolean).length > 2) ring((i) => R * view.systems[i]! / most, 'FD'); else SYSTEMS.forEach((_, i) => { const [px, py] = pt(i, R * view.systems[i]! / most); doc.line(cx, cy, px, py); });
    SYSTEMS.forEach((s, i) => {
      const n = view.systems[i]!, [px, py] = pt(i, R * n / most), [lx, ly] = pt(i, R + 3.200), side = Math.abs(lx - cx) < 2 ? 'center' : lx > cx ? 'left' : 'right', words = `${s}${n ? ` (${n})` : ''}`.split(/(?<=&) /);
      if (n) { doc.setFillColor(CORAL); doc.circle(px, py, .9, 'F'); }
      const lines = side === 'center' ? [words.join(' ')] : words; lines.forEach((t, q) => put(t, lx, ly + (i === 0 ? -.5 : i === 4 ? 3 : 1) + (q - (lines.length - 1) / 2) * 3.300, n ? 'bold' : 'text', 7.500, n ? INK : SOFT, side));
    });
    put('Counts the symptoms entered.', cx, y + 66.500, 'text', 8, SOFT, 'center'); y += h + 4;
  }
  if (view.fits.length && !crisisOnly) {
    heading(emergency ? 'Less Urgent Things That Share These Symptoms' : 'Conditions That Share These Symptoms', 62); flow(`It may be one of these, or something else. A bar shows how much of a condition’s typical pattern was described. It is not the chance of having it.`, 'text', 9.500, SOFT); y += 2;
    for (const f of view.fits) {
      const { condition: k, present, missing, denied } = f.match, inner = WIDE - 12, about = wrap(k.about, 'text', 10, inner), rows = ([['Has', `${names(present)} (${f.have} of ${f.of} typical signs)`], ['Also typical, not mentioned', names(missing)], ['Typical, but said no', names(denied)]] as const).filter(([, v]) => v).map(([t, v]) => [t, wrap(v, 'text', 9.500, inner - 46)] as const);
      const title = wrap(k.name, 'bold', 12, inner - 34), h = 13 + title.length * step(12) + about.length * step(10) + rows.reduce((n, [, l]) => n + l.length * step(9.500) + 1, 0) + 7; room(h + 3); box(h); let t = y + 4.500;
      put(f.words, W - M - 6, t + 4.200, 'bold', 9.500, DEEP, 'right'); t += write(title, M + 6, t, 'bold', 12, INK) + 1.500; doc.setFillColor(LINE); doc.roundedRect(M + 6, t, inner, 2, 1, 1, 'F'); doc.setFillColor(LOOK[k.care].color); doc.roundedRect(M + 6, t, inner * f.length, 2, 1, 1, 'F'); doc.setDrawColor(INK); doc.setLineWidth(.3); doc.line(M + 6 + inner * STRONG, t - .8, M + 6 + inner * STRONG, t + 2.800); t += 4.500;
      t += write(about, M + 6, t, 'text', 10, INK) + 1.500; for (const [q, l] of rows) { put(q, M + 6, t + 3.500, 'text', 8.500, SOFT); t += write(l, M + 52, t, 'text', 9.500, INK) + 1; } put(`Usual care: ${LOOK[k.care].title.toLowerCase()}. Source [${ref(k.nhs)}]`, M + 6, t + 3.500, 'text', 8.500, SOFT); y += h + 3;
    }
    put('The small line on each bar marks where “fits well” begins.', M, y + 2.500, 'text', 8.500, SOFT); y += 6;
  }

  y += 1; heading('Danger Signs to Watch For', 40); put('Get emergency help at once if any of these appear:', M, y + 3, 'text', 10, SOFT); y += 7;
  { const signs = ['Chest pain', 'Trouble breathing', 'A sudden, severe headache or tummy pain', 'Confusion, or being hard to wake', 'Weakness on one side, a dropped face or slurred speech', 'A rash that does not fade when pressed with a glass'].map((t) => wrap(t, 'text', 10, WIDE / 2 - 10));
    for (let i = 0; i < signs.length; i += 2) { const h = Math.max(signs[i]!.length, signs[i + 1]!.length) * step(10) + 1.600; room(h); [0, 1].forEach((n) => { const x = M + n * (WIDE / 2 + 2); doc.setFillColor('#B3261E'); doc.circle(x + 1.600, y + 2.500, 1, 'F'); write(signs[i + n]!, x + 6, y, 'text', 10, INK); }); y += h; } y += 1; }
  if (!crisisOnly) { const top = view.fits.slice(0, 3).map((f) => f.match.condition.name.replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase())), ask = ['What do you think is causing this?', ...(top.length ? [`Could it be ${top.length > 1 ? `${top.slice(0, -1).join(', ')} or ${top.at(-1)}` : top[0]}? What speaks for or against it?`] : []), 'Do I need any tests, and what would they show?', ...(given(profile.medicines) ? ['Could my medicines cause this, or affect the treatment?'] : []), ...(given(profile.allergies) ? ['Is the treatment safe with my allergies?'] : []), 'How soon should I feel better, and when should I come back?']; if (y + 14 + ask.length * 8 > BOTTOM) room(H); heading('Questions to Ask the Doctor', 34); for (const q of ask) { const l = wrap(q, 'text', 10, WIDE - 8), h = l.length * step(10) + 1.800; room(h); doc.setDrawColor('#A98B90'); doc.setLineWidth(.35); doc.roundedRect(M + .3, y + .700, 3.200, 3.200, .6, .6, 'S'); write(l, M + 7, y, 'text', 10, INK); y += h; } y += 2; }

  if (sources.length) { heading('Sources'); sources.forEach((s, i) => { const l = wrap(s.replace('https://www.', ''), 'text', 9, WIDE - 10); room(l.length * step(9) + .8); put(`[${i + 1}]`, M, y + 3.300, 'text', 9, SOFT); l.forEach((t, j) => { face('text', 9, DEEP); doc.textWithLink(t, M + 9, y + 3.300 + j * step(9), { url: s }); }); y += l.length * step(9) + .8; }); y += 2; }
  { // closing note
    const t = wrap('Diagnex compares symptoms with fixed rules and a list of 62 conditions based on published NHS and Royal College of Physicians pages. Those bodies have not reviewed it. It is not a medical device, has not been tested on patients, and does not diagnose. A doctor’s judgement always comes first. If you are worried, get medical help, whatever this report says.', 'text', 9, WIDE - 40), h = Math.max(32, t.length * step(9) + 15); room(h + 4); y += 2; box(h, BLUSH); put('About this report', M + 6, y + 7.500, 'bold', 10.500, INK); write(t, M + 6, y + 10, 'text', 9, INK);
    const q = 21, k = q / 25, qx = W - M - 6 - q, qy = y + 4; doc.setFillColor('#FFFFFF'); doc.roundedRect(qx - 1.500, qy - 1.500, q + 3, q + 3, 1, 1, 'F'); doc.setFillColor(INK); QR.forEach((r, j) => { for (const m of r.matchAll(/1+/g)) doc.rect(qx + m.index * k, qy + j * k, m[0].length * k, k + .03, 'F'); }); doc.link(qx, qy, q, q, { url: 'https://diagnex.pages.dev/' }); put('diagnex.pages.dev', qx + q / 2, qy + q + 4.500, 'text', 7.500, SOFT, 'center'); y += h;
  }
  const pages = doc.getNumberOfPages(); for (let p = 1; p <= pages; p++) { doc.setPage(p); doc.setDrawColor(LINE); doc.setLineWidth(.3); doc.line(M, H - 14, W - M, H - 14); put('Diagnex symptom report. Not a diagnosis.', M, H - 9, 'text', 8.500, SOFT); put(`Page ${p} of ${pages}`, W - M, H - 9, 'text', 8.500, SOFT, 'right'); }
  return doc;
}

const sources: string[] = [];
/** The number of a source in the list at the end. */
function ref(url: string) { const i = sources.indexOf(url); return i < 0 ? sources.push(url) : i + 1; }

export async function downloadReport(c: Case, at: Date) {
  sources.length = 0;
  const p = (n: number) => String(n).padStart(2, '0');
  (await buildReport(c, at)).save(`Diagnex-report-${at.getFullYear()}-${p(at.getMonth() + 1)}-${p(at.getDate())}.pdf`);
}
