import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { IonIcon } from '@ionic/react';
import { downloadOutline, printOutline, shareSocialOutline } from 'ionicons/icons';
import { COUNTRIES, type Profile } from '../store';
import Logo, { PETALS } from './Logo';

const rows = (p: Profile): [string, string][] => [['Allergies', p.allergies.trim() || 'None noted'], ['Medicines', p.medicines.trim() || 'None noted'], ['Conditions', p.conditions.trim() || 'None noted'], ['Emergency contact', p.contact.trim() || 'Not given']];

/** The card itself, used on screen and on paper. */
const Face: React.FC<{ p: Profile }> = ({ p }) => (
  <div className="ecard">
    <div className="ecard-head"><div><small>Emergency card</small><strong>{p.name.trim() || 'Name not given'}</strong>{p.age && <span>Age {p.age}</span>}</div><div className="blood"><small>Blood type</small><b>{p.bloodType || '?'}</b></div></div>
    <dl>{rows(p).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <div className="ecard-foot"><Logo size={16} /><span>Written by the card holder in Diagnex on {new Date().toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}{COUNTRIES[p.country]?.emergency && `. Emergency number: ${COUNTRIES[p.country]!.emergency}`}</span></div>
  </div>
);

/** Draws the card as a picture on this device, so it can be shared or kept as a photo or lock screen. */
async function picture(p: Profile): Promise<Blob> {
  await document.fonts.ready;
  const W = 1080, pad = 72, c = document.createElement('canvas'), x = c.getContext('2d')!, body = "'Plus Jakarta Sans Variable', sans-serif", serif = "'Cormorant Garamond', serif";
  const wrap = (text: string, font: string, width: number) => { x.font = font; const out: string[] = []; for (const part of text.split('\n')) { let line = ''; for (const w of part.split(/\s+/)) { let word = w; while (x.measureText(word).width > width) { let n = word.length - 1; while (n > 1 && x.measureText(word.slice(0, n)).width > width) n--; if (line) { out.push(line); line = ''; } out.push(word.slice(0, n)); word = word.slice(n); } const next = line ? `${line} ${word}` : word; if (x.measureText(next).width > width) { out.push(line); line = word; } else line = next; } out.push(line); } return out; };
  const name = wrap(p.name.trim() || 'Name not given', `700 76px ${serif}`, 620), blocks = rows(p).map(([k, v]) => [k, wrap(v, `500 38px ${body}`, W - pad * 2)] as const);
  const head = 150 + name.length * 78 + (p.age ? 56 : 0), H = head + 40 + blocks.reduce((n, [, l]) => n + 78 + l.length * 52, 0) + 110;
  c.width = W; c.height = H;
  x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H); x.fillStyle = '#E85A5A'; x.fillRect(0, 0, W, head);
  x.textBaseline = 'alphabetic'; x.fillStyle = '#FFFFFF'; x.font = `700 32px ${body}`; x.fillText('EMERGENCY CARD', pad, 84);
  x.font = `700 76px ${serif}`; name.forEach((l, i) => x.fillText(l, pad, 172 + i * 78)); if (p.age) { x.font = `600 36px ${body}`; x.fillText(`Age ${p.age}`, pad, 172 + name.length * 78 - 18); }
  x.beginPath(); x.roundRect(W - pad - 210, 48, 210, 156, 24); x.fill(); x.textAlign = 'center'; x.fillStyle = '#5E5558'; x.font = `600 26px ${body}`; x.fillText('Blood type', W - pad - 105, 92); x.fillStyle = '#B3261E'; x.font = `700 72px ${serif}`; x.fillText(p.bloodType || '?', W - pad - 105, 170); x.textAlign = 'left';
  let y = head + 40; for (const [k, l] of blocks) { x.fillStyle = '#B93037'; x.font = `700 28px ${body}`; x.fillText(k.toUpperCase(), pad, y + 30); x.fillStyle = '#1A1A1A'; x.font = `500 38px ${body}`; l.forEach((t, i) => x.fillText(t, pad, y + 80 + i * 52)); y += 78 + l.length * 52; }
  x.save(); x.translate(pad, H - 78); x.scale(.6, .6); x.fillStyle = '#F2A3A6'; x.fill(new Path2D(PETALS.small)); x.fillStyle = '#E85A5A'; x.fill(new Path2D(PETALS.large)); x.restore();
  x.fillStyle = '#5E5558'; x.font = `500 26px ${body}`; x.fillText(`Written by the card holder in Diagnex, ${new Date().toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}`, pad + 54, H - 48);
  return new Promise((done, fail) => c.toBlob((b) => b ? done(b) : fail(new Error('no picture')), 'image/png'));
}

const EmergencyCard: React.FC<{ profile: Profile }> = ({ profile: p }) => {
  const [note, setNote] = useState(''), empty = !p.bloodType && !p.allergies.trim() && !p.medicines.trim() && !p.contact.trim();
  const save = (b: Blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Diagnex-emergency-card.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10_000); setNote('The card was saved as a picture.'); };
  const run = async (how: 'share' | 'save') => {
    try {
      const blob = await picture(p), file = new File([blob], 'Diagnex-emergency-card.png', { type: 'image/png' });
      if (how === 'share' && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Emergency card' }); setNote(''); } catch { /* the person closed the share sheet */ } } else save(blob);
    } catch { setNote('The card could not be drawn in this browser. Try Print instead.'); }
  };
  return (
    <section className="ecard-section" aria-labelledby="ecard"><h2 id="ecard" className="section-title">Emergency Card</h2>
      <p className="under-title">{empty ? 'Fill in your blood type, allergies, medicines and a contact, and this card is ready to carry.' : 'Keep it in your wallet or on your phone. Check it whenever something changes.'}</p>
      <div data-tilt role="group" tabIndex={0} aria-label="Your card. Drag it, or use the arrow keys, to turn it." className="tilt-wrap"><Face p={p} /></div>
      <div className="row"><button type="button" className="outline-pill" onClick={() => void run('share')}><IonIcon icon={shareSocialOutline} aria-hidden="true" />Share</button><button type="button" className="outline-pill" onClick={() => void run('save')}><IonIcon icon={downloadOutline} aria-hidden="true" />Save picture</button><button type="button" className="outline-pill" onClick={() => print()}><IonIcon icon={printOutline} aria-hidden="true" />Print</button></div>
      <p className="field-note" role="status">{note}</p>
      {createPortal(<div className="print-only" aria-hidden="true"><Face p={p} /></div>, document.body)}
    </section>
  );
};

export default EmergencyCard;
