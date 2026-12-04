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

export function initGallery() {
  document.querySelectorAll('.gallery').forEach((g) => {
    const strip = g.querySelector('.gallery__strip');
    const shots = [...g.querySelectorAll('.shot')];
    const count = g.querySelector('.gallery__count b');
    const rail = g.querySelector('.gallery__rail span');
    const box = g.querySelector('.lightbox');
    const pad = (n) => String(n + 1).padStart(2, '0');
    let cur = 0;
    let open = 0;

    const nearest = () => {
      const pos = (s) => s.offsetLeft - shots[0].offsetLeft;   // position within the strip
      const max = strip.scrollWidth - strip.clientWidth;
      if (strip.scrollLeft >= max - 2) return shots.length - 1;   // scrolled to the end
      return shots.reduce((b, s, i) => (Math.abs(pos(s) - strip.scrollLeft) < Math.abs(pos(shots[b]) - strip.scrollLeft) ? i : b), 0);
    };
    const sync = () => {
      cur = nearest();
      count.textContent = pad(cur);
      const max = strip.scrollWidth - strip.clientWidth;
      rail.style.transform = `scaleX(${max > 0 ? 0.08 + 0.92 * (strip.scrollLeft / max) : 1})`;
    };
    strip.addEventListener('scroll', sync, { passive: true });
    sync();

    const go = (i) => {
      cur = (i + shots.length) % shots.length;
      strip.scrollTo({ left: shots[cur].offsetLeft - shots[0].offsetLeft, behavior: reduced() ? 'auto' : 'smooth' });
    };
    const show = (i) => {
      open = (i + shots.length) % shots.length;
      const s = shots[open];
      const im = s.querySelector('img');
      const big = box.querySelector('.lightbox__img');
      big.src = im.src;
      big.alt = im.alt;
      ['.shot__no', '.shot__place', '.shot__meta'].forEach((c) => {
        box.querySelector(`.lightbox__cap ${c}`).textContent = s.querySelector(c).textContent;
      });
      if (!box.open) box.showModal();
    };

    g.querySelectorAll('.gallery__nav .gallery__btn').forEach((b) => b.addEventListener('click', () => go(cur + Number(b.dataset.dir))));
    shots.forEach((s, i) => s.querySelector('.shot__frame').addEventListener('click', () => show(i)));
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
