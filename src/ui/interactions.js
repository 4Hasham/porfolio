// Behaviour for the nav, theme toggle, Showcase embed and Gallery.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initNavigation() {
  const nav = document.getElementById('nav');
  const burger = document.getElementById('nav-burger');
  const links = [...document.querySelectorAll('.nav__links a')];

  const onScroll = () => nav.classList.toggle('nav--scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setOpen = (open) => {
    nav.classList.toggle('nav--open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setOpen(!nav.classList.contains('nav--open')));
  links.forEach((a) => a.addEventListener('click', () => setOpen(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

  // Highlight the section currently in view.
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.remove('is-active'));
      byId.get(en.target.id)?.classList.add('is-active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  byId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

export function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  const root = document.documentElement;
  const current = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const label = () => btn.setAttribute('aria-label', current() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  btn.addEventListener('click', () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* private mode: fine, it just won't persist */ }
    label();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', label);
  label();
}

// The atomSphere house loads by itself as it nears the screen. A see-through shield sits on top
// until the first click or tap, so scrolling the page never turns into spinning the house.
export function initShowcase() {
  document.querySelectorAll('.showcase__frame').forEach((f) => {
    const shield = f.querySelector('.showcase__shield');
    let iframe = null;
    const load = () => {
      if (iframe) return;
      iframe = document.createElement('iframe');
      iframe.src = f.dataset.embed;
      iframe.title = f.dataset.title;
      iframe.allow = 'fullscreen; xr-spatial-tracking';
      iframe.allowFullscreen = true;
      iframe.addEventListener('load', () => f.classList.add('is-live'), { once: true });
      f.prepend(iframe);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '600px 0px' });
      io.observe(f);
    } else load();
    // The blob over the house tucks into the left edge, to see the whole house, and slides back out.
    const card = f.parentElement.querySelector('.showcase__note');
    const toggle = card?.querySelector('.showcase__toggle');
    toggle?.addEventListener('click', () => {
      const folded = card.classList.toggle('is-folded');
      toggle.setAttribute('aria-expanded', String(!folded));
      toggle.setAttribute('aria-label', folded ? 'Bring the note back' : 'Tuck the note away');
    });
    // No button. An invisible layer sits over the house so the wheel and swipes scroll the page rather
    // than zooming it. The first press anywhere on the house hands it over: from then on it drags, zooms
    // and clicks like normal. It takes the layer back once the pointer leaves the house or it scrolls
    // away, so the page never gets stuck inside it.
    const engage = () => { load(); f.classList.add('is-engaged'); iframe.focus(); };
    const release = () => { if (!f.classList.contains('is-engaged')) return; f.classList.remove('is-engaged'); iframe?.blur(); };
    shield?.addEventListener('pointerdown', engage);
    document.addEventListener('pointerover', (e) => { if (!f.contains(e.target)) release(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { if (en.intersectionRatio < 0.5) release(); }, { threshold: [0, 0.5] }).observe(f);
    }
  });
}

// Controlled scroll (desktop). One wheel gesture moves one step: hero, atomSphere intro, the live house,
// each section, the gallery title, the gallery itself. Sections taller than the window (Experience,
// Projects) scroll normally until their end, then the next gesture steps on. Trackpad momentum is
// absorbed so one flick never skips two sections. Phones keep native scrolling with gentle CSS snapping.
export function initControlledScroll() {
  const desktop = matchMedia('(min-width: 861px) and (min-height: 620px) and (pointer: fine)');
  const NAV = 72;
  const stopEls = () => ['#top', '#work', '.showcase__stage', '#experience', '#projects', '#about', '#photos', '.pano', '#interests', '#contact']
    .map((q) => document.querySelector(q)).filter(Boolean);
  const tops = () => stopEls().map((el, i) => (i === 0 ? 0 : Math.round(el.getBoundingClientRect().top + scrollY - NAV)));
  const root = document.documentElement;
  let busy = false, lockUntil = 0, quietUntil = 0;

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const glide = (to) => {
    const from = scrollY, max = root.scrollHeight - innerHeight;
    to = Math.max(0, Math.min(to, max));
    if (Math.abs(to - from) < 2) return;
    busy = true; lockUntil = performance.now() + 750;
    if (reduced()) { scrollTo({ top: to, behavior: 'instant' }); busy = false; return; }
    const dur = Math.min(900, 450 + Math.abs(to - from) * 0.35), t0 = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      scrollTo({ top: from + (to - from) * ease(p), behavior: 'instant' });
      if (p < 1) requestAnimationFrame(step); else busy = false;
    };
    requestAnimationFrame(step);
  };

  // Where to go from here, or null to let the page scroll natively (inside a tall section).
  const target = (dir) => {
    const t = tops(), y = scrollY, vh = innerHeight - NAV, end = root.scrollHeight - innerHeight;
    let i = 0;
    for (let k = 0; k < t.length; k++) if (t[k] <= y + 4) i = k;
    const next = i + 1 < t.length ? t[i + 1] : end + NAV;
    if (dir > 0) {
      // More of this section below the fold: glide down most of a screen, stopping where its end lines up.
      if (y + vh < next - 4) {
        if (next - (y + vh) < vh * 0.35) return i + 1 < t.length ? next : end;   // only a sliver left: step on
        return Math.min(y + vh * 0.8, next - vh);
      }
      return i + 1 < t.length ? next : null;
    }
    // Inside a tall section, not at its top: glide back up most of a screen, never past its top.
    if (y > t[i] + 4) return Math.max(t[i], y - vh * 0.8);
    if (i === 0) return null;
    return Math.max(t[i - 1], t[i] - vh);   // previous section: show its end if it's tall
  };

  const blocked = (e) => e.ctrlKey || document.querySelector('dialog[open]') || document.getElementById('nav')?.classList.contains('nav--open');

  addEventListener('wheel', (e) => {
    if (!desktop.matches || blocked(e)) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;          // sideways: the gallery strip
    const now = performance.now();
    if (busy || now < lockUntil || now < quietUntil) { quietUntil = now + 160; e.preventDefault(); return; }
    if (Math.abs(e.deltaY) < 3) return;
    const to = target(Math.sign(e.deltaY));
    if (to == null) return;
    e.preventDefault();
    quietUntil = now + 160;
    glide(to);
  }, { passive: false });

  addEventListener('keydown', (e) => {
    if (!desktop.matches || blocked(e) || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const dir = { PageDown: 1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (!dir || busy) return;
    const to = target(dir);
    if (to == null) return;
    e.preventDefault();
    glide(to);
  });

  // With the controller in charge, CSS snapping would fight it on desktop.
  const sync = () => root.classList.toggle('scroll-steps', desktop.matches);
  desktop.addEventListener('change', sync); sync();
}


// Gallery: one panorama of photos. Click any part to open that photo full screen.
export function initGallery() {
  document.querySelectorAll('.gallery').forEach((g) => {
    const items = [...g.querySelectorAll('.pano__item')];
    const box = g.querySelector('.lightbox');
    let open = 0;
    const show = (i) => {
      open = (i + items.length) % items.length;
      const it = items[open];
      const im = it.querySelector('img');
      const big = box.querySelector('.lightbox__img');
      big.src = im.src;
      big.alt = im.alt;
      box.querySelector('.lightbox__cap .shot__no').textContent = it.querySelector('.shot__no').textContent;
      box.querySelector('.lightbox__cap .shot__place').textContent = it.querySelector('.shot__place').textContent;
      box.querySelector('.lightbox__cap .shot__meta').textContent = it.querySelector('.pano__line').textContent;
      if (!box.open) box.showModal();
    };
    items.forEach((it, i) => it.querySelector('.pano__btn').addEventListener('click', () => show(i)));
    box.querySelector('.lightbox__prev').addEventListener('click', () => show(open - 1));
    box.querySelector('.lightbox__next').addEventListener('click', () => show(open + 1));
    box.querySelector('.lightbox__close').addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(open - 1);
      if (e.key === 'ArrowRight') show(open + 1);
    });

    // A few moments after the strip settles on screen it starts drifting right, very slowly.
    // It pauses under the pointer, stops for good once you scroll it yourself, and rests at the end.
    // Phones stack the photos vertically, so there is nothing to drift there.
    const pano = g.querySelector('.pano');
    if (!pano || reduced() || !('IntersectionObserver' in window)) return;
    const SPEED = 16;                      // px per second
    let on = false, hover = false, stopped = false, timer = 0, raf = 0, last = 0, x = 0, set = 0;
    const wide = () => pano.scrollWidth - pano.clientWidth > 4;
    const tick = (now) => {
      raf = 0;
      if (!on || hover || stopped || !wide()) return;
      if (Math.abs(pano.scrollLeft - set) > 2) x = pano.scrollLeft;   // moved by hand: carry on from there
      x += (SPEED * Math.min(now - last, 50)) / 1000; last = now;
      pano.scrollLeft = set = Math.round(x);
      if (pano.scrollLeft >= pano.scrollWidth - pano.clientWidth - 1) return;   // reached the end
      raf = requestAnimationFrame(tick);
    };
    const go = () => { if (raf || stopped) return; x = set = pano.scrollLeft; last = performance.now(); raf = requestAnimationFrame(tick); };
    pano.style.scrollSnapType = 'none';
    new IntersectionObserver(([en]) => {
      clearTimeout(timer);
      on = en.intersectionRatio > 0.85;
      if (on) timer = setTimeout(go, 1600);
    }, { threshold: [0, 0.85, 1] }).observe(pano);
    pano.addEventListener('pointerenter', () => { hover = true; });
    pano.addEventListener('pointerleave', () => { hover = false; if (on) go(); });
    const takeOver = () => { stopped = true; pano.style.scrollSnapType = ''; };
    pano.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) takeOver(); }, { passive: true });
    pano.addEventListener('touchstart', takeOver, { passive: true });
    pano.addEventListener('keydown', takeOver);
  });
}

// Experience and Projects: as you scroll, the entry nearest the middle of the screen comes into focus
// and the rest step back, so every one gets its moment. In the two-column project grid a whole row
// shares the focus. Nothing dims until the list is actually on screen.
export function initFocusLists() {
  const lists = [...document.querySelectorAll('.exp-list, .project-grid')];
  if (!lists.length) return;
  let queued = false;
  const update = () => {
    queued = false;
    const mid = innerHeight / 2;
    lists.forEach((list) => {
      const r = list.getBoundingClientRect();
      const live = r.top < innerHeight * 0.7 && r.bottom > innerHeight * 0.3;
      list.classList.toggle('has-focus', live);
      const items = [...list.children];
      let best = Infinity;
      const dist = items.map((it) => { const b = it.getBoundingClientRect(); const d = Math.abs((b.top + b.bottom) / 2 - mid); best = Math.min(best, d); return d; });
      items.forEach((it, i) => it.classList.toggle('is-focus', live && dist[i] - best < 8));
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}
