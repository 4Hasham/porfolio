// Turns content.js into DOM. Plain functions, no framework.
import { heroFacts, journey, timeline, showcase, projects, about, photos, interests, contactLinks, skills } from '../content.js';
import { icons, ui } from './icons.js';

const h = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content;
};
const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const initials = (org) => org.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

function renderShowcase() {
  const el = document.getElementById('work');
  const s = showcase;
  // The intro sits above; the live house below takes a full screen of its own. The intro's own surface
  // carries on down into the house as a soft blob from the left edge, and tucks away on demand. The note only covers its corner, so the rest of
  // the house stays clickable and draggable. The note pitches atomSphere and invites people over.
  el.append(h(`
    <div class="showcase__inner wrap">
      <div class="showcase__head reveal">
        <p class="eyebrow">What I’m building</p>
        <h2 class="showcase__title" id="showcase-title">${esc(s.name)}</h2>
        <p class="showcase__lead">${s.lead.map(esc).join('<br />')}</p>
        <p class="showcase__sub">${esc(s.sub)}</p>
        <div class="showcase__actions">
          <a class="btn btn--primary" href="${s.url}" target="_blank" rel="noopener">Visit atomsphere.app ${ui.external}</a>
          <span class="caption">${esc(s.role)}</span>
        </div>
      </div>
      <p class="showcase__status reveal">${esc(s.status)}</p>
    </div>
    <div class="showcase__stage">
      <div class="showcase__frame" data-embed="${s.embed.src}" data-title="${esc(s.embed.title)}">
        <img class="showcase__poster" src="${s.poster}" alt="" loading="lazy" />
        <div class="showcase__shield" aria-hidden="true"></div>
      </div>
      <aside class="showcase__note" aria-label="About atomSphere">
        <div class="showcase__note-body" id="showcase-note-body">
          <p class="showcase__note-kicker">${esc(s.note.kicker)}</p>
          <p class="showcase__note-title">${esc(s.note.title)}</p>
          <p class="showcase__note-text">${esc(s.note.text)}</p>
          <a class="btn btn--primary showcase__note-cta" href="${s.url}" target="_blank" rel="noopener">${esc(s.note.cta)} ${ui.external}</a>
        </div>
        <button class="showcase__toggle" type="button" aria-expanded="true" aria-controls="showcase-note-body" aria-label="Tuck the note away"><span aria-hidden="true">${ui.chevronLeft}</span></button>
      </aside>
    </div>`));
}

function renderTimeline() {
  document.getElementById('timeline-list').append(h(timeline.map((t, i) => `
    <article class="exp reveal" style="--i:${i}">
      <p class="exp__when">${t.current ? '<span class="exp__now">Now</span><br />' : ''}${esc(t.period)}</p>
      <div>
        <h3 class="exp__role">${esc(t.role)}</h3>
        <p class="exp__org">${t.logo
          ? `<img class="exp__logo" src="${t.logo}" alt="" loading="lazy" />`
          : `<span class="exp__logo exp__logo--blank" aria-hidden="true">${initials(t.org)}</span>`}${esc(t.org)}</p>
        <p class="exp__summary">${esc(t.summary)}</p>
      </div>
      <p class="exp__metric">${t.metric ? `${esc(t.metric.value)}<small>${esc(t.metric.label)}</small>` : ''}</p>
    </article>`).join('')));
}

function renderProjects() {
  document.getElementById('projects-list').append(h(projects.map((p, i) => `
    <a class="project reveal" style="--i:${i % 2}" href="${p.url}" target="_blank" rel="noopener">
      <div class="project__media${p.logoImage ? ' project__media--logo' : ''}">
        ${p.imageDark
          ? `<img class="only-light" src="${p.image}" alt="" loading="lazy" /><img class="only-dark" src="${p.imageDark}" alt="" loading="lazy" />`
          : `<img src="${p.image}" alt="" loading="lazy" />`}
      </div>
      <h3 class="project__name">${esc(p.name)}</h3>
      <p class="project__role">${esc(p.tag)}</p>
      <p class="project__desc">${esc(p.description)}</p>
      <ul class="tags">${p.stack.map((s) => `<li class="tag">${esc(s)}</li>`).join('')}</ul>
    </a>`).join('')));
}

function renderAbout() {
  const img = document.getElementById('about-portrait');
  img.src = about.portrait.src;
  img.alt = about.portrait.alt;
  document.getElementById('about-lines').append(h(about.lines.map((l) => `<p>${esc(l)}</p>`).join('')));
  document.getElementById('about-facts').append(h(about.facts.map((f) => `
    <div><dt>${esc(f.label)}</dt><dd>${f.badge ? `<img class="facts__badge" src="${f.badge}" alt="" width="40" height="40" />` : ''}${esc(f.value)}</dd></div>`).join('')));
  document.getElementById('skills-list').append(h(skills.map((s) => `<li class="tag">${esc(s)}</li>`).join('')));
}

function renderGallery() {
  const no = (i) => String(i + 1).padStart(2, '0');
  document.getElementById('photos').append(h(`
    <header class="gallery__head wrap reveal">
      <p class="eyebrow">Photographs</p>
      <h2 class="gallery__title" id="gallery-title">Up north</h2>
    </header>
    <ol class="pano" aria-label="Photos. Select one to view it full screen.">
      ${photos.map((p, i) => `
      <li class="pano__item" style="--i:${i}">
        <button class="pano__btn" type="button" data-i="${i}" aria-label="${no(i)}, ${esc(p.place)}. Open full screen.">
          <img src="${p.src}" alt="${esc(p.alt)}" loading="lazy" style="object-position:${p.focus || 'center'}" />
        </button>
        <div class="pano__desc">
          <p class="pano__top"><span class="shot__no">${no(i)}</span><span class="shot__meta">${esc(p.meta)}</span></p>
          <p class="shot__place">${esc(p.place)}</p>
          <p class="pano__line">${esc(p.line)}</p>
        </div>
      </li>`).join('')}
    </ol>
    <dialog class="lightbox" aria-label="Photo viewer">
      <img class="lightbox__img" alt="" />
      <p class="lightbox__cap"><span class="shot__no"></span><span class="shot__place"></span><span class="shot__meta"></span></p>
      <button class="lightbox__close gallery__btn" type="button" aria-label="Close">${ui.close}</button>
      <button class="lightbox__prev gallery__btn" type="button" aria-label="Previous photo">${ui.prev}</button>
      <button class="lightbox__next gallery__btn" type="button" aria-label="Next photo">${ui.next}</button>
    </dialog>`));
}

function renderInterests() {
  document.getElementById('interests-list').append(h(interests.map((it, i) => `
    <div class="interest reveal" style="--i:${i % 3}">
      <span class="interest__glyph">${icons[it.icon] || ''}</span>
      <h3 class="interest__label">${esc(it.label)}</h3>
      <p class="interest__detail">${esc(it.detail)}</p>
    </div>`).join('')));
}

function renderContact() {
  document.getElementById('contact-list').append(h(contactLinks.map((c) => {
    const external = c.href && c.href.startsWith('http');
    const inner = `<span class="contact__label">${esc(c.label)}</span><span class="contact__value">${esc(c.value)}</span>`;
    return c.href
      ? `<a class="contact" href="${c.href}"${external ? ' target="_blank" rel="noopener"' : ''}>${inner}<span class="contact__go" aria-hidden="true">${ui.external}</span></a>`
      : `<div class="contact">${inner}</div>`;
  }).join('')));
  document.getElementById('year').textContent = new Date().getFullYear();
}

function renderJourney() {
  const el = document.getElementById('topo-marks');
  if (!el) return;
  const last = journey.length - 1;
  el.append(h(journey.map((p, i) => {
    const mark = p.logo || p.icon;
    const chip = mark ? `
      <button class="topo__chip${p.logo ? ' topo__chip--logo' : ''}" type="button" data-wp="${i}" aria-label="${esc(p.when)}: ${esc(p.hint)}">
        ${p.logo ? `<img src="${p.logo}" alt="" />` : icons[p.icon]}
        <span class="topo__hint" aria-hidden="true"><b>${esc(p.when)}</b>${esc(p.hint)}</span>
      </button>` : '';
    const dot = !mark && p.year && i < last ? `<span class="topo__dot" data-wp="${i}" aria-hidden="true"></span>` : '';
    const year = p.year ? `<span class="topo__label${mark ? ' topo__label--chip' : ''}" data-wp="${i}" aria-hidden="true">${esc(p.year)}</span>` : '';
    return dot + chip + year;
  }).join('')));
  // Phones: tap a marker to show its hint, tap elsewhere to hide it.
  el.addEventListener('click', (e) => {
    const chip = e.target.closest('.topo__chip');
    el.querySelectorAll('.topo__chip.is-open').forEach((c) => c !== chip && c.classList.remove('is-open'));
    chip?.classList.toggle('is-open');
  });
  document.addEventListener('click', (e) => { if (!el.contains(e.target)) el.querySelectorAll('.is-open').forEach((c) => c.classList.remove('is-open')); });
}

function renderHeroFacts() {
  document.getElementById('hero-facts').append(h(heroFacts.map((f) => `
    <div><dt>${esc(f.label)}</dt><dd>${f.href ? `<a class="link" href="${f.href}">${esc(f.value)}</a>` : esc(f.value)}</dd></div>`).join('')));
}

export function renderContent() {
  renderHeroFacts();
  renderJourney();
  renderShowcase();
  renderTimeline();
  renderProjects();
  renderAbout();
  renderGallery();
  renderInterests();
  renderContact();
}
