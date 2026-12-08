# Portfolio

Hasham Ali's portfolio, built on the "Islamabad" design system: Margalla blue on cool white, a touch of terracotta, Libre Caslon headings, Public Sans text and an Urdu signature. One small Three.js scene: a contour map of the Margalla Hills with the road so far climbing it as a trail. No frameworks beyond Vite, just ES modules.

## Running it

```bash
npm install
npm run dev      # dev server with hot reload
npm run build    # production build to dist/
```

Copy `.env.example` to `.env` (or set the same variables on the host) before
building: `VITE_SITE_URL` fills the canonical / Open Graph URLs and generates
`robots.txt` + `sitemap.xml`, and `VITE_GA_MEASUREMENT_ID` turns on Google
Analytics. Both are handled in `vite.config.js`.

## How it's put together

```
index.html               Page markup and section shells (content is injected by JS)
src/
  main.js                Entry point: renders content, wires behaviour, lazy-loads the map
  content.js             All the copy. The only place to edit text, jobs, projects, photos
  style.css              Site layout on top of the design system
  styles/
    tokens.css           Colour, spacing, radius and font tokens (light + dark)
    components.css       Design-system components: buttons, rows, cards, gallery, showcase
  scene/
    topoMap.js           The only Three.js scene: Margalla contours + the journey trail (content.js)
  ui/
    render.js            Turns content.js into DOM
    interactions.js      Nav, theme toggle, atomSphere embed (click to load), photo gallery
    reveal.js            Fade-up on scroll
    icons.js             Line icons (bike, glove, cricket, camera, mountain, gym, code)
public/images/           Photos, logos and project screenshots
```

## Editing your info

Everything text-based lives in `src/content.js`. Copy rules: short and punchy, sentence case, no em dashes. Photos for the gallery go in `public/images/gallery/` (3:4 portrait works best).

## Themes

Light by default, dark follows the OS, and the round button in the nav switches manually (remembered per browser). The photo gallery always sits on the dark palette.

## Short links

`vercel.json` holds short addresses that forward to tagged links, so analytics can tell where
visitors came from:

- `hasham.pk/ig` → the homepage tagged `utm_source=instagram&utm_medium=social&utm_campaign=bio`
  (the Instagram bio link). In Google Analytics: Reports → Acquisition → Traffic acquisition,
  by Session source / medium, row `instagram / social`.
