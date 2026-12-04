// Turns content.js into DOM. Plain functions, no framework.
import { timeline, showcase, projects, about, photos, interests, contactLinks, skills } from '../content.js';
import { icons } from './icons.js';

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
  el.append(h(`
    <div class="showcase__inner wrap">
      <div class="showcase__head reveal">
        <p class="eyebrow"><span class="contour" aria-hidden="true"></span>What I’m building</p>
        <h2 class="showcase__title" id="showcase-title">${esc(s.name)}</h2>
        <p class="showcase__lead">${s.lead.map(esc).join('<br />')}</p>
        <p class="showcase__sub">${esc(s.sub)}</p>
        <div class="showcase__actions">
          <a class="btn btn--primary" href="${s.url}" target="_blank" rel="noopener">Visit atomsphere.app ↗</a>
          <span class="caption">${esc(s.role)}</span>
        </div>
      </div>
      <figure class="showcase__stage reveal">
        <div class="showcase__frame" data-embed="${s.embed.src}" data-title="${esc(s.embed.title)}">
          <img class="showcase__poster" src="${s.poster}" alt="" loading="lazy" />
          <button class="showcase__play btn btn--primary" type="button">Walk through this house in 3D</button>
        </div>
        <figcaption class="showcase__caption"><span>${esc(s.embed.caption)}</span><span class="caption">Live from atomsphere.app · drag to look around</span></figcaption>
      </figure>
      <dl class="showcase__facts reveal">
        ${s.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}
      </dl>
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
  const first = photos[0];
  document.getElementById('photos').append(h(`
    <div class="gallery__inner">
      <header class="gallery__head reveal">
        <p class="eyebrow"><span class="contour" aria-hidden="true"></span>Photographs</p>
        <h2 class="gallery__title" id="gallery-title">Up north, after dark</h2>
      </header>
      <ol class="gallery__panels" aria-label="Photos. Select one to view it full screen.">
        ${photos.map((p, i) => `
        <li class="panel${i === 0 ? ' is-active' : ''}">
          <button class="panel__btn" type="button" data-i="${i}" aria-label="${no(i)}, ${esc(p.place)}. Open full screen.">
            <img src="${p.src}" alt="${esc(p.alt)}" loading="lazy" />
          </button>
          <p class="panel__cap"><span class="shot__no">${no(i)}</span><span class="shot__place">${esc(p.place)}</span><span class="shot__meta">${esc(p.meta)}</span></p>
        </li>`).join('')}
      </ol>
      <p class="gallery__caption" aria-live="polite"><span class="shot__no">01</span><span class="shot__place">${esc(first.place)}</span><span class="shot__meta">${esc(first.meta)}</span><span class="gallery__hint caption">Hover to look · click for full screen</span></p>
    </div>
    <dialog class="lightbox" aria-label="Photo viewer">
      <img class="lightbox__img" alt="" />
      <p class="lightbox__cap"><span class="shot__no"></span><span class="shot__place"></span><span class="shot__meta"></span></p>
      <button class="lightbox__close gallery__btn" type="button" aria-label="Close">✕</button>
      <button class="lightbox__prev gallery__btn" type="button" aria-label="Previous photo">←</button>
      <button class="lightbox__next gallery__btn" type="button" aria-label="Next photo">→</button>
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
      ? `<a class="contact" href="${c.href}"${external ? ' target="_blank" rel="noopener"' : ''}>${inner}<span class="contact__go" aria-hidden="true">↗</span></a>`
      : `<div class="contact">${inner}</div>`;
  }).join('')));
  document.getElementById('year').textContent = new Date().getFullYear();
}

export function renderContent() {
  renderShowcase();
  renderTimeline();
  renderProjects();
  renderAbout();
  renderGallery();
  renderInterests();
  renderContact();
}
