// Section-by-section scrolling on desktop: one swipe or wheel flick moves exactly one step, up or down,
// however hard it was. Lenis only does the gliding (scrollTo); the wheel itself is handled here.
//
// - A "step" is a section (hero, atomSphere intro, the live house, Experience, Projects, About, gallery,
//   Off the clock, Contact). In Experience and Projects every entry is its own step, landing with that
//   entry in the middle of the screen (in focus), so a swipe never skips past one.
// - Trackpads keep sending a long tail of momentum after the fingers lift. That tail is recognised and
//   ignored, so it never triggers a second step. A fresh swipe (a pause, or deltas rising again) does.
// - Keys: PageUp/PageDown, Space, arrows, Home/End do the same.
// - The gallery strip still scrolls sideways natively. The photo viewer and the mobile menu pause it.
// - Phones, tablets and reduced motion keep native scrolling (with gentle CSS snapping on phones).
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const NAV = 72;
const ITEMS = { '#experience': '.exp', '#projects': '.project' };
const SECTIONS = ['#top', '#work', '.showcase__stage', '#experience', '#projects', '#about', '.pano', '#interests', '#contact'];
const DURATION = 0.85;   // seconds per step
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function initSmoothScroll() {
  const ok = matchMedia('(pointer: fine) and (min-width: 861px) and (min-height: 620px)').matches
    && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!ok) return null;

  const lenis = new Lenis({
    autoRaf: true,
    eventsTarget: document.createElement('div'),   // Lenis never sees the wheel: steps are decided below
    anchors: { offset: -NAV, duration: DURATION, easing: ease },
  });

  // Every place the page can rest, top to bottom.
  const stops = () => {
    const y = scrollY, view = innerHeight - NAV, max = lenis.limit, out = [];
    SECTIONS.forEach((q, i) => {
      const el = document.querySelector(q);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const top = i === 0 ? 0 : Math.round(r.top + y - NAV);
      out.push(top);
      const end = Math.round(r.bottom + y - innerHeight);   // its bottom edge at the bottom of the window
      if (end <= top + 40) return;                           // fits on one screen: one stop is enough
      const items = ITEMS[q] ? [...el.querySelectorAll(ITEMS[q])] : [];
      if (items.length) {
        // A list (Experience, Projects): one stop per entry, with that entry in the middle of the screen,
        // which is also where the focus highlight sits. Entries side by side share a stop.
        // The last entries may sit past the section's end; the next section just peeks in below them.
        items.forEach((it, n) => {
          const b = it.getBoundingClientRect();
          const mid = Math.round((b.top + b.bottom) / 2 + y - NAV - view / 2);
          if (n === 0 && mid - top < view * 0.35) return;   // first entry already in focus at the section's top
          if (mid > top + 60) out.push(mid);
        });
        return;
      } else {
        for (let p = top + Math.round(view * 0.85); p < end - view * 0.25; p += Math.round(view * 0.85)) out.push(p);
      }
      out.push(end);
    });
    out.push(max);
    const sorted = out.map((v) => Math.max(0, Math.min(v, max))).sort((a, b) => a - b);
    return sorted.filter((v, i) => i === 0 || v - sorted[i - 1] > 60);   // no near-duplicate stops
  };

  let moving = false;
  const step = (dir) => {
    const list = stops(), y = scrollY;
    const to = dir > 0 ? list.find((v) => v > y + 4) : [...list].reverse().find((v) => v < y - 4);
    if (to == null) return;
    moving = true;
    lenis.scrollTo(to, { duration: DURATION, easing: ease, force: true, onComplete: () => { moving = false; } });
  };

  // Gesture detection. A new gesture is a wheel event after a pause, or one whose size jumps back up
  // while a momentum tail is dying away. Everything else is the tail of the gesture already handled.
  const PAUSE = 180;
  let lastTime = 0, recent = [];
  const paused = () => document.querySelector('dialog[open]') || document.getElementById('nav')?.classList.contains('nav--open');

  addEventListener('wheel', (e) => {
    if (e.ctrlKey || paused()) return;                                // pinch-zoom, photo viewer, menu
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;              // sideways: the gallery strip
    e.preventDefault();
    const now = performance.now(), size = Math.abs(e.deltaY);
    const gap = now - lastTime;
    const peak = recent.length ? Math.max(...recent) : 0;
    const fresh = gap > PAUSE || (recent.length >= 3 && size > 12 && size > peak * 1.4);
    lastTime = now;
    recent = gap > PAUSE ? [size] : [...recent.slice(-4), size];
    if (!fresh || moving || size < 1) return;
    step(Math.sign(e.deltaY));
  }, { passive: false });

  addEventListener('keydown', (e) => {
    if (paused() || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea, select, [contenteditable], iframe')) return;
    const dir = { PageDown: 1, ArrowDown: 1, PageUp: -1, ArrowUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); lenis.scrollTo(e.key === 'Home' ? 0 : lenis.limit, { duration: DURATION * 1.4, easing: ease, force: true }); return; }
    if (!dir) return;
    e.preventDefault();
    if (!moving) step(dir);
  });

  // The photo viewer is a modal: hold the page still underneath it.
  const box = document.querySelector('.lightbox');
  if (box) new MutationObserver(() => (box.open ? lenis.stop() : lenis.start())).observe(box, { attributes: true, attributeFilter: ['open'] });

  return lenis;
}
