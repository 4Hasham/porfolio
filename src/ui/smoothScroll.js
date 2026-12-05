// Smooth, weighted scrolling on desktop (Lenis), with soft snapping to each section (Lenis Snap).
// Lenis owns the wheel and trackpad, so momentum is handled once, in one place, and nothing fights it.
// Snapping only happens after you stop, and only ever forward, in the direction you were scrolling:
// if you stop short of a section, it carries you the rest of the way; it never drags you back against
// your scroll (except to tidy a tiny overshoot). The tall Experience and Projects get a stop at their
// end too, and their middles are never yanked.
// Phones, tablets and reduced-motion users keep native scrolling (with gentle CSS snapping on phones).
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const NAV = 72;
const STOPS = ['#top', '#work', '.showcase__stage', '#experience', '#projects', '#about', '.pano', '#interests', '#contact'];
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function initSmoothScroll() {
  const ok = matchMedia('(pointer: fine) and (min-width: 861px)').matches
    && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!ok) return null;

  const lenis = new Lenis({
    autoRaf: true,
    lerp: 0.09,                 // a little weight: the page eases to a stop instead of jumping
    anchors: { offset: -NAV },  // nav links glide too, landing below the sticky bar
    allowNestedScroll: true,    // the gallery strip still scrolls sideways natively
  });

  // Snap points sit below the sticky nav. Recomputed whenever the page's layout changes.
  let points = [];
  const build = () => {
    const vh = innerHeight, y = lenis.scroll, max = lenis.limit, set = new Set();
    STOPS.forEach((q, i) => {
      const el = document.querySelector(q);
      if (!el) return;
      const r = el.getBoundingClientRect();
      set.add(Math.min(i === 0 ? 0 : Math.round(r.top + y - NAV), max));
      if (r.height > vh - NAV + 40) set.add(Math.min(Math.round(r.bottom + y - vh), max));   // tall: its end too
    });
    points = [...set].sort((p, q) => p - q);
  };
  let rt = 0;
  const rebuild = () => { clearTimeout(rt); rt = setTimeout(build, 150); };
  new ResizeObserver(rebuild).observe(document.body);
  addEventListener('load', rebuild);
  build();

  // Settle after the scroll comes to rest.
  const AHEAD = 0.36, BEHIND = 0.26;    // fractions of the window height
  let dir = 0, snapping = false, st = 0, origin = 0, resting = true;
  const settle = () => {
    if (snapping || lenis.isStopped || !points.length) return;
    const y = lenis.scroll, vh = innerHeight;
    const ahead = dir > 0 ? points.find((v) => v > y + 1) : [...points].reverse().find((v) => v < y - 1);
    const behind = dir > 0 ? [...points].reverse().find((v) => v <= y) : points.find((v) => v >= y);
    let to = null;
    if (ahead != null && Math.abs(ahead - y) <= vh * AHEAD) to = ahead;
    // Overshot a section a little: ease back onto it. Never back to where this scroll started.
    else if (behind != null && Math.abs(behind - y) <= vh * BEHIND && Math.abs(behind - origin) > 2) to = behind;
    resting = true;
    if (to == null || Math.abs(to - y) < 2) return;
    snapping = true;
    lenis.scrollTo(to, { duration: 0.8, easing: ease, onComplete: () => { snapping = false; } });
  };
  // Lenis eases out with a long, almost invisible tail. Don't wait for the very last pixel: once the
  // fingers are off (no wheel for a moment) and the page is barely moving, settle straight away.
  let lastInput = 0;
  lenis.on('scroll', () => {
    if (snapping) return;
    if (lenis.direction) dir = lenis.direction;
    clearTimeout(st);
    if (performance.now() - lastInput > 140 && Math.abs(lenis.velocity) < 2.5) settle();
    else st = setTimeout(settle, 180);
  });
  // A new wheel or key gesture always wins over a snap in progress.
  const input = () => { if (resting) { origin = lenis.scroll; resting = false; } lastInput = performance.now(); snapping = false; };
  addEventListener('wheel', input, { passive: true });
  addEventListener('keydown', input);

  // The photo viewer is a modal: pause the page underneath while it's open.
  const box = document.querySelector('.lightbox');
  if (box) new MutationObserver(() => (box.open ? lenis.stop() : lenis.start())).observe(box, { attributes: true, attributeFilter: ['open'] });

  return lenis;
}
