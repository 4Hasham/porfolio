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
    const coarse = matchMedia('(pointer: coarse)').matches;
    if (shield && coarse) shield.querySelector('.showcase__pill').textContent = 'Tap to explore';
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
    // The note over the house can fold down to one line, to see the whole house.
    const card = f.parentElement.querySelector('.showcase__note');
    const toggle = card?.querySelector('.showcase__toggle');
    toggle?.addEventListener('click', () => {
      const folded = card.classList.toggle('is-folded');
      toggle.setAttribute('aria-expanded', String(!folded));
      toggle.textContent = folded ? 'What’s this?' : 'Hide';
    });
    shield?.addEventListener('click', () => {
      load();
      f.classList.add('is-engaged');
      shield.remove();
      iframe.focus();
    });
  });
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
