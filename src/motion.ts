/** Small pieces of movement. Everything here is decoration: nothing waits for it, and danger warnings never use it. */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Cards marked data-tilt lean a little toward the mouse, following it like a spring. One listener serves them all. */
export function startTilt() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const live = new Map<HTMLElement, { x: number; y: number; vx: number; vy: number; tx: number; ty: number }>();
  let frame = 0;
  const step = () => {
    frame = 0;
    for (const [el, s] of live) {
      s.vx = (s.vx + (s.tx - s.x) * .09) * .74; s.vy = (s.vy + (s.ty - s.y) * .09) * .74; s.x += s.vx; s.y += s.vy;
      const rest = !s.tx && !s.ty && Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) + Math.abs(s.vy) < .02;
      el.style.transform = rest ? '' : `perspective(900px) rotateX(${s.x.toFixed(2)}deg) rotateY(${s.y.toFixed(2)}deg)`;
      if (rest || !el.isConnected) live.delete(el);
    }
    if (live.size) frame = requestAnimationFrame(step);
  };
  const aim = (el: HTMLElement, tx: number, ty: number) => { const s = live.get(el) ?? { x: 0, y: 0, vx: 0, vy: 0, tx, ty }; s.tx = tx; s.ty = ty; live.set(el, s); frame ||= requestAnimationFrame(step); };
  let last: HTMLElement | null = null;
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || calm()) return;
    const el = (e.target as Element).closest?.<HTMLElement>('[data-tilt]') ?? null;
    if (last && last !== el) aim(last, 0, 0);
    last = el; if (!el) return;
    const r = el.getBoundingClientRect(), most = r.width > 700 ? 1.2 : 4; // a wide card needs a smaller angle for the same lift
    aim(el, -((e.clientY - r.top) / r.height - .5) * most, ((e.clientX - r.left) / r.width - .5) * most);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { if (last) aim(last, 0, 0); last = null; });
}
