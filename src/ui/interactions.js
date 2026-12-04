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

// The atomSphere embed loads only on click, so the first paint stays fast.
export function initShowcase() {
  document.querySelectorAll('.showcase__frame').forEach((f) => {
    f.querySelector('.showcase__play')?.addEventListener('click', () => {
      const i = document.createElement('iframe');
      i.src = f.dataset.embed;
      i.title = f.dataset.title;
      i.allow = 'fullscreen; xr-spatial-tracking';
      i.allowFullscreen = true;
      f.replaceChildren(i);
      f.classList.add('is-live');
      i.focus();
    });
  });
}

// Gallery: an expanding row. Hover or focus opens a panel wide; click opens it full screen.
export function initGallery() {
  document.querySelectorAll('.gallery').forEach((g) => {
    const panels = [...g.querySelectorAll('.panel')];
    const cap = g.querySelector('.gallery__caption');
    const box = g.querySelector('.lightbox');
    let open = 0;

    const activate = (i) => {
      panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
      ['.shot__no', '.shot__place', '.shot__meta'].forEach((c) => {
        cap.querySelector(c).textContent = panels[i].querySelector(`.panel__cap ${c}`).textContent;
      });
    };
    const show = (i) => {
      open = (i + panels.length) % panels.length;
      const p = panels[open];
      const im = p.querySelector('img');
      const big = box.querySelector('.lightbox__img');
      big.src = im.src;
      big.alt = im.alt;
      ['.shot__no', '.shot__place', '.shot__meta'].forEach((c) => {
        box.querySelector(`.lightbox__cap ${c}`).textContent = p.querySelector(`.panel__cap ${c}`).textContent;
      });
      if (!box.open) box.showModal();
    };

    panels.forEach((p, i) => {
      const btn = p.querySelector('.panel__btn');
      p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') activate(i); });
      btn.addEventListener('focus', () => activate(i));
      btn.addEventListener('click', () => show(i));
    });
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
