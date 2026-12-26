/** Small pieces of movement. Everything here is decoration: nothing waits for it, and danger warnings never use it. */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Spin { x: number; y: number; vx: number; vy: number; tx: number; ty: number; held: boolean }
const DRAG = .5; // degrees per pixel: half a turn takes about the width of a card

/**
 * Cards marked data-tilt lean toward the mouse. They can also be grabbed and turned right round, by mouse, by a sideways swipe,
 * or with the arrow keys where a card can be focused. On release they swing on a little and settle the right way up.
 * One set of listeners serves every card.
 */
export function startCards() {
  const live = new Map<HTMLElement, Spin>(); let frame = 0;
  const draw = (el: HTMLElement, s: Spin) => {
    const rad = Math.PI / 180, still = !s.x && !s.y;
    el.style.transform = still ? '' : `perspective(${Math.max(900, Math.round(el.offsetWidth * 1.8))}px) rotateX(${s.x.toFixed(2)}deg) rotateY(${s.y.toFixed(2)}deg)`;
    el.classList.toggle('flipped', Math.cos(s.x * rad) * Math.cos(s.y * rad) < 0); // the back is facing us
  };
  const step = () => {
    frame = 0;
    for (const [el, s] of live) {
      const pull = s.held ? .3 : .06, drag = s.held ? .55 : .82;
      s.vx = (s.vx + (s.tx - s.x) * pull) * drag; s.vy = (s.vy + (s.ty - s.y) * pull) * drag; s.x += s.vx; s.y += s.vy;
      const settled = !s.held && Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) + Math.abs(s.vx) + Math.abs(s.vy) < .03;
      if (settled) { s.x = s.tx % 360; s.y = s.ty % 360; }
      draw(el, s); if (settled && !s.x && !s.y || !el.isConnected) live.delete(el);
      else if (settled) { s.tx = s.x; s.ty = s.y; s.vx = s.vy = 0; }
    }
    if ([...live.values()].some((s) => s.held || s.vx || s.vy || s.tx !== s.x || s.ty !== s.y)) frame = requestAnimationFrame(step);
  };
  const wake = () => { frame ||= requestAnimationFrame(step); };
  const get = (el: HTMLElement) => { let s = live.get(el); if (!s) live.set(el, s = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, held: false }); return s; };
  /** Lets go: the card turns to the nearest upright position in the direction it was moving. */
  const release = (el: HTMLElement) => {
    const s = get(el), up = (angle: number, speed: number) => Math.round((angle + speed * 9) / 360) * 360; s.held = false; s.tx = up(s.x, s.vx); s.ty = up(s.y, s.vy); el.classList.remove('grabbed');
    if (calm()) { live.delete(el); el.style.transform = ''; el.classList.remove('flipped'); } else wake();
  };
  const card = (e: Event) => (e.target as Element).closest?.<HTMLElement>('[data-tilt]') ?? null;

  // --- Leaning toward the mouse -------------------------------------------------------------
  let over: HTMLElement | null = null, grab: { el: HTMLElement; id: number; x: number; y: number; sx: number; sy: number; moving: boolean } | null = null;
  const lean = (el: HTMLElement, x: number, y: number) => { const s = get(el); if (s.held) return; s.tx = Math.round(s.tx / 360) * 360 + x; s.ty = Math.round(s.ty / 360) * 360 + y; wake(); };
  document.addEventListener('pointermove', (e) => {
    if (grab) return turn(e);
    if (e.pointerType !== 'mouse' || calm()) return;
    const el = card(e); if (over && over !== el) lean(over, 0, 0);
    over = el; if (!el) return;
    const r = el.getBoundingClientRect(), most = el.offsetWidth > 700 ? 1.2 : 4; // a wide card needs a smaller angle for the same lift
    lean(el, -((e.clientY - r.top) / r.height - .5) * most, ((e.clientX - r.left) / r.width - .5) * most);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { if (over && !grab) lean(over, 0, 0); over = null; });

  // --- Turning ------------------------------------------------------------------------------
  document.addEventListener('pointerdown', (e) => {
    const el = card(e); if (grab || !el || e.button || !e.isPrimary || (e.target as Element).closest('a, button, input, select, textarea')) return;
    const s = get(el); grab = { el, id: e.pointerId, x: e.clientX, y: e.clientY, sx: s.x, sy: s.y, moving: false };
  });
  function turn(e: PointerEvent) {
    const g = grab!; if (e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y, touch = e.pointerType !== 'mouse';
    if (!g.moving) { if (Math.hypot(dx, dy) < 6) return; g.moving = true; g.el.setPointerCapture(g.id); g.el.classList.add('grabbed'); get(g.el).held = true; }
    const s = get(g.el); s.ty = g.sy + dx * DRAG; s.tx = touch ? g.sx : g.sx - dy * DRAG; // on touch, up and down still scrolls the page
    if (calm()) { s.x = s.tx; s.y = s.ty; draw(g.el, s); } else wake();
  }
  const end = (e: PointerEvent) => { if (!grab || e.pointerId !== grab.id) return; const g = grab; grab = null; if (g.moving) release(g.el); };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);

  // --- Keyboard: arrows turn a focused card, Escape or leaving it puts it back -----------------
  document.addEventListener('keydown', (e) => {
    const el = e.target as HTMLElement; if (!el.matches?.('[data-tilt][tabindex]')) return;
    const by = { ArrowLeft: [0, -45], ArrowRight: [0, 45], ArrowUp: [45, 0], ArrowDown: [-45, 0] }[e.key];
    if (e.key === 'Escape') { const s = get(el); s.tx = Math.round(s.tx / 360) * 360; s.ty = Math.round(s.ty / 360) * 360; } else if (by) { e.preventDefault(); const s = get(el); s.tx += by[0]!; s.ty += by[1]!; } else return;
    if (calm()) { const s = get(el); s.x = s.tx %= 360; s.y = s.ty %= 360; draw(el, s); } else wake();
  });
  document.addEventListener('focusout', (e) => { const el = e.target as HTMLElement; if (el.matches?.('[data-tilt][tabindex]') && live.has(el) && !grab) release(el); });
}
