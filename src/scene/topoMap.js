import * as THREE from 'three';
import { journey } from '../content.js';
import { sunPosition, moonPosition } from './sun.js';

// Margalla contours: a stylised topographic map of the hills behind Islamabad, with the road so far
// (content.js: journey) traced up it as a trail. Under the contour lines sits a softly shaded surface,
// lit by where the sun really is over Islamabad right now (sun.js): morning light from the east, warm
// low light at sunset, moonlight at night from where the moon really is (by its phase), starlight when there's none. Ridges cast their own shadows, worked out on the CPU
// once a minute (no shadow maps). The site's only Three.js scene: four draw calls, paused when off
// screen, 30 fps once the trail has drawn, one still frame under prefers-reduced-motion. If frames are
// slow, it quietly drops the surface and keeps the lines.
export function initTopoMap(canvas, marks) {
  if (!canvas) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch { canvas.closest('.topo')?.classList.add('topo--off'); return; }   // no WebGL: the page still reads fine
  const stage = canvas.closest('.topo');
  const small = matchMedia('(max-width: 860px), (pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 2.55, 1.95); camera.lookAt(0, 0.1, 0.02);

  // The land: one ridge running east–west, two summits on it, spurs falling south toward the city.
  const H = (x, z) => {
    const ridgeZ = -0.32 + 0.16 * Math.sin(x * 2.1 + 0.4);
    const ridge = Math.exp(-((z - ridgeZ) ** 2) / 0.11) * (0.78 + 0.22 * Math.sin(x * 3.3 + 1.2));
    const peaks = 0.42 * Math.exp(-((x + 0.38) ** 2 + (z + 0.42) ** 2) / 0.045)
                + 0.3 * Math.exp(-((x - 0.55) ** 2 + (z + 0.2) ** 2) / 0.05);
    const spurs = 0.1 * Math.sin(x * 8.5 + z * 1.5) * Math.exp(-((z - ridgeZ - 0.35) ** 2) / 0.08);
    const slope = 0.32 * (1 - (z + 1.2) / 2.4) + 0.05 * Math.sin(x * 4.1 + z * 3.2);   // foothills rising from the city
    let marks = 0;   // the journey bends the land: small peaks and hollows under some of its points
    for (const p of journey) if (p.rise) marks += p.rise * Math.exp(-((x - p.x) ** 2 + (z - p.z) ** 2) / 0.0035);
    return 0.8 * ridge + peaks + spurs + slope + marks + 0.02 * Math.sin(x * 11) * Math.sin(z * 9);
  };
  const Y = 0.42, R = 1.12, N = 150, X0 = -1.2, X1 = 1.2;
  const f = new Float32Array((N + 1) * (N + 1));
  const gx = (i) => X0 + (X1 - X0) * i / N;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) f[j * (N + 1) + i] = H(gx(i), gx(j));

  // Height from the precomputed grid (bilinear): what the shadow march samples, many times, cheaply.
  const Hf = (x, z) => {
    const u = (x - X0) / (X1 - X0) * N, w = (z - X0) / (X1 - X0) * N;
    const i = Math.min(N - 1, Math.max(0, Math.floor(u))), j = Math.min(N - 1, Math.max(0, Math.floor(w)));
    const a = u - i, b = w - j, r = N + 1;
    return (f[j * r + i] * (1 - a) + f[j * r + i + 1] * a) * (1 - b) + (f[(j + 1) * r + i] * (1 - a) + f[(j + 1) * r + i + 1] * a) * b;
  };

  // Marching squares at even steps; every fifth line is an index contour.
  const minor = [], index = [];
  const step = 0.06;
  for (let k = 1; k * step < 1.6; k++) {
    const L = k * step, y = L * Y, out = k % 5 === 0 ? index : minor;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const v = [f[j * (N + 1) + i], f[j * (N + 1) + i + 1], f[(j + 1) * (N + 1) + i + 1], f[(j + 1) * (N + 1) + i]];
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      const p = [];
      for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4];
        if ((a < L) !== (b < L)) { const t = (L - a) / (b - a), A = c[e], B = c[(e + 1) % 4];
          p.push([gx(A[0] + (B[0] - A[0]) * t), gx(A[1] + (B[1] - A[1]) * t)]); } }
      for (let s = 0; s + 1 < p.length; s += 2) {
        const [a, b] = [p[s], p[s + 1]];
        if (Math.hypot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) > R) continue;   // a round map, cut clean
        out.push(a[0], y, a[1], b[0], y, b[1]); } }
  }
  // The surface: the same land as a soft-shaded mesh just under the lines. Shading and shadow are per
  // vertex: the shader only blends colours, so it costs next to nothing on a phone.
  const M = small ? 72 : 110, SY = -0.004;
  const sPos = [], sIdx = [], keep = new Int32Array((M + 1) * (M + 1)).fill(-1);
  const sx = (i) => X0 + (X1 - X0) * i / M;
  for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) {
    const x = sx(i), z = sx(j);
    if (Math.hypot(x, z) > R + 0.04) continue;
    keep[j * (M + 1) + i] = sPos.length / 3; sPos.push(x, Hf(x, z) * Y + SY, z);
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const a = keep[j * (M + 1) + i], b = keep[j * (M + 1) + i + 1], c = keep[(j + 1) * (M + 1) + i], d = keep[(j + 1) * (M + 1) + i + 1];
    if (a < 0 || b < 0 || c < 0 || d < 0) continue;
    sIdx.push(a, c, b, b, c, d);
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
  sGeo.setIndex(sIdx); sGeo.computeVertexNormals();
  const light = new Float32Array(sPos.length / 3);     // 0 = full shadow, 1 = full sun
  sGeo.setAttribute('light', new THREE.BufferAttribute(light, 1));
  const surfMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: true,
    uniforms: { uBase: { value: new THREE.Color() }, uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uR: { value: R } },
    vertexShader: `attribute float light; varying float vL; varying float vR;
      void main() { vL = light; vR = length(position.xz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uBase; uniform vec3 uLit; uniform vec3 uShade; uniform float uR; varying float vL; varying float vR;
      void main() {
        float edge = 1.0 - smoothstep(uR * 0.5, uR * 0.95, vR);   // fade out well before the round edge
        // relief only: shadow darkens, sunlit slopes brighten a touch, flat ground stays see-through
        float sh = clamp((0.5 - vL) * 2.0, 0.0, 1.0), hi = clamp((vL - 0.5) * 2.0, 0.0, 1.0);
        vec3 c = sh > 0.0 ? uShade : uLit;
        float a = max(sh * uBase.r, hi * uBase.g) * edge;     // uBase carries the two strengths
        gl_FragColor = vec4(c, a);
      }`,
  });
  const surface = new THREE.Mesh(sGeo, surfMat);
  surface.renderOrder = -1;

  // Light the land from the sun's real position: Lambert shading plus ridge shadows, marched across the
  // height field toward the sun. Map axes: +x east, -z north, +y up.
  const params = new URLSearchParams(location.search);
  const now = () => (params.get('sun') ? new Date(params.get('sun')) : new Date());   // ?sun=2026-12-06T17:00+05:00 to preview
  let sunState = null;
  function relight() {
    const { az, alt } = sunPosition(now());
    canvas.dataset.sun = `${Math.round(az * 57.3)} ${Math.round(alt * 57.3)}`;
    const night = alt < -0.04;
    // At night the real moon takes over, as bright as its phase allows. With no moon up (or a new
    // moon), the hills keep a soft starlight from high in the south, so night never looks switched off.
    const moon = night ? moonPosition(now()) : null;
    const moonUp = !!moon && moon.alt > 0.03 && moon.lit > 0.08;
    const glow = night ? (moonUp ? 0.4 + 0.6 * moon.lit * Math.min(1, moon.alt / 0.5) : 0.3) : 1;   // how bright the night is
    const a = night ? (moonUp ? moon.az : Math.PI) : az, h = night ? (moonUp ? Math.max(moon.alt, 0.05) : 1.05) : Math.max(alt, 0.02);
    const dir = new THREE.Vector3(Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h)).normalize();
    const nrm = sGeo.getAttribute('normal'), pos = sGeo.getAttribute('position');
    const steps = small ? 22 : 36, reach = 0.9;
    for (let k = 0; k < light.length; k++) {
      const nx = nrm.getX(k), ny = nrm.getY(k), nz = nrm.getZ(k);
      let lam = Math.max(0, nx * dir.x + ny * dir.y + nz * dir.z);
      // walk toward the light; if the land rises above the ray, this point is in shadow
      const x0 = pos.getX(k), y0 = pos.getY(k) - SY, z0 = pos.getZ(k);
      let lit = 1;
      for (let s = 1; s <= steps && lit > 0; s++) {
        const d = (s / steps) * reach, x = x0 + dir.x * d, z = z0 + dir.z * d;
        if (Math.abs(x) > 1.2 || Math.abs(z) > 1.2) break;
        const over = Hf(x, z) * Y - (y0 + dir.y * d);
        if (over > 0) lit = Math.max(0, 1 - over * 60);
      }
      light[k] = 0.5 + 0.5 * Math.min(1, lam * 1.6) * lit - (1 - lit) * 0.18 - (lam < 0.12 ? (0.12 - lam) * 1.5 : 0);
    }
    sGeo.getAttribute('light').needsUpdate = true;
    sunState = { night, alt, az, glow, moonUp, lightAz: a, lightAlt: h };
    paint();
  }

  const lines = (arr) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); return g; };
  const minorMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.45 });
  const indexMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.85 });
  const map = new THREE.Group();
  map.add(surface, new THREE.LineSegments(lines(minor), minorMat), new THREE.LineSegments(lines(index), indexMat));

  // The route, as a thin tube so it reads over the lines.
  // The trail: through every journey point, from the bottom of the map to the summit.
  const curve = new THREE.CatmullRomCurve3(journey.map(({ x, z }) => new THREE.Vector3(x, H(x, z) * Y + 0.012, z)), false, 'centripetal');
  const SEG = 480, RAD = 6;
  const tube = new THREE.TubeGeometry(curve, SEG, 0.0065, RAD, false);
  const routeMat = new THREE.MeshBasicMaterial();
  map.add(new THREE.Mesh(tube, routeMat));
  const rider = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), new THREE.MeshBasicMaterial());
  map.add(rider);
  scene.add(map);

  // Colours come from the tokens, so the map follows the theme. The sun only tints them: warm when it's
  // low, neutral at midday, cool at night. The theme still decides how light or dark the page is.
  function paint() { const cs = getComputedStyle(document.documentElement);
    const col = (n, d) => new THREE.Color((cs.getPropertyValue(n) || d).trim() || d);
    minorMat.color = col('--ink-3', '#5b6482'); indexMat.color = col('--ink-2', '#3d4766');
    routeMat.color = col('--blue', '#1d3fa8'); rider.material.color = col('--accent', '#c4532d');
    const bg = col('--surface', '#fbfcfe'), ink = col('--ink', '#141a2e'), blue = col('--blue', '#1d3fa8');
    const dark = bg.r + bg.g + bg.b < 1.2;
    const s = sunState || { night: false, alt: 0.6, az: Math.PI, glow: 1, moonUp: false, lightAz: Math.PI, lightAlt: 0.6 };
    const warmth = s.night ? 0 : Math.max(0, 1 - s.alt / 0.35);           // 1 at sunrise/sunset, 0 by mid-morning
    // One light. Its colour: warm when the sun is low, soft white at midday, cool moonlight at night.
    const sun = s.night ? new THREE.Color('#8ea7f2') : new THREE.Color('#f6a35a').lerp(new THREE.Color('#fff0d6'), 1 - warmth);
    const shade = dark ? new THREE.Color('#000000') : ink.clone().lerp(blue, 0.55);
    surfMat.uniforms.uShade.value.copy(shade);
    surfMat.uniforms.uLit.value.copy(dark ? sun.clone().lerp(new THREE.Color('#ffffff'), 0.3) : new THREE.Color('#ffffff').lerp(sun, 0.35));
    // strengths: x = how dark shadows get, y = how bright sunlit slopes get
    // At night: clearer relief than before, scaled by how bright the night is (moon phase and height)
    const g = s.glow;
    surfMat.uniforms.uBase.value.setRGB(
      dark ? (s.night ? 0.30 + 0.12 * g : 0.38) : (s.night ? 0.16 + 0.14 * g : 0.20),
      dark ? (s.night ? 0.08 + 0.16 * g : 0.14 + 0.12 * warmth) : (s.night ? 0.15 + 0.30 * g : 0.55), 0);
    // Carry the light into the rest of the hero: a glow from the sun's side of the sky. The viewer looks
    // north at the hills, so an eastern (morning) sun glows from the right, a western (evening) one from
    // the left, over the name.
    const hero = canvas.closest('.hero');
    if (hero) {
      const { night } = s, az = s.lightAz, alt = s.lightAlt;   // the sun by day, the moon (or stars) by night
      const high = Math.min(1, Math.max(0, alt) / 0.6);
      // The viewer faces north at the hills: an eastern sun lights from the right, a western one from
      // the left; the higher it is, the more it falls from above.
      const hx = -Math.sin(az) * (1 - 0.55 * high), vy = 0.3 + 0.7 * high;
      const angle = (Math.atan2(hx, -vy) * 180 / Math.PI + 360) % 360;
      const strength = night ? (dark ? 16 + 16 * s.glow : 14 + 18 * s.glow) : (dark ? 6 + 14 * warmth : 10 + 26 * warmth);
      hero.style.setProperty('--sun-angle', `${angle.toFixed(0)}deg`);
      hero.style.setProperty('--sun-color', sun.getStyle());
      hero.style.setProperty('--sun-strength', `${strength.toFixed(0)}%`);
    }
  }
  relight();
  setInterval(() => { relight(); if (!raf) draw(); }, 60000);   // the sun moves; follow it
  new MutationObserver(() => { paint(); if (!raf) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { paint(); if (!raf) draw(); });

  let px = 0, py = 0, tx = 0, ty = 0;
  // Hovering a trail marker holds the map still, so the marker doesn't drift out from under the pointer.
  let hold = false;
  marks?.addEventListener('pointerover', (e) => { hold = !!e.target.closest('.topo__chip'); });
  marks?.addEventListener('pointerout', (e) => { if (!e.relatedTarget?.closest?.('.topo__chip')) hold = false; });
  addEventListener('pointermove', (e) => { if (hold) return; const r = canvas.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 0.35; ty = ((e.clientY - r.top) / r.height - 0.5) * 0.12; });
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(() => { size(); if (!raf) draw(); }).observe(canvas); size();

  // Map marks: HTML labels pinned to points on the map, re-projected every frame so they ride the rotation.
  // Each labelled point, and how far along the trail it sits (0 to 1), so it shows as the line arrives.
  const n = journey.length - 1;
  const along = journey.map((_, i) => {
    const target = curve.getPoint(i / n);
    let best = 0, bd = Infinity;
    for (let k = 0; k <= 400; k++) { const d = curve.getPointAt(k / 400).distanceToSquared(target); if (d < bd) { bd = d; best = k / 400; } }
    return best;
  });
  const pins = marks ? [...marks.querySelectorAll('[data-wp]')].map((el) => {
    const i = +el.dataset.wp; return { el, at: curve.getPoint(i / n), u: along[i] };
  }) : [];
  const v = new THREE.Vector3();
  function pin() {
    if (!pins.length) return;
    map.updateMatrixWorld();
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const box = canvas.getBoundingClientRect(), room = Math.min(innerWidth, box.right) - box.left - 300;
    for (const { el, at } of pins) {
      v.copy(at); v.y += 0.012; map.localToWorld(v); v.project(camera);
      const x = ((v.x + 1) / 2) * w;
      el.style.transform = `translate(${x}px, ${((1 - v.y) / 2) * h}px)`;
      if (el.classList.contains('topo__chip')) el.classList.toggle('is-left', x > room);   // no room on the right: the hint opens to the left
    }
  }

  // The route draws itself up the hill once; the years fade in as it reaches them.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CLIMB = 4.2;                                // seconds to ride up, once
  let visible = true, raf = 0, t = still ? CLIMB : 0, sway = t, last = performance.now();
  function draw() {
    const p = Math.min(t / CLIMB, 1), e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
    tube.setDrawRange(0, Math.max(1, Math.floor(e * SEG)) * RAD * 6);
    rider.position.copy(curve.getPointAt(e)); rider.position.y += 0.012;
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    map.rotation.y = -0.2 + Math.sin(sway * 0.12) * 0.25 + px; map.rotation.x = py;
    renderer.render(scene, camera);
    pin();
    for (const p of pins) { const on = e >= p.u - 0.005; if (on !== p.on) { p.on = on; p.el.classList.toggle('is-on', on); } }
    if (stage && e > 0.999 && !stage.dataset.reached) stage.dataset.reached = 'top'; }
  // Once the trail has drawn, the slow sway only needs 30 frames a second. And if this device is
  // struggling (frames over ~45 ms on average), drop the shaded surface and keep the lines.
  let slow = 0, timed = 0, skip = false;
  function frame(now) {
    raf = (!still && visible) ? requestAnimationFrame(frame) : 0;
    const raw = now - last;
    if (t > CLIMB && (skip = !skip)) return;          // every other frame after the climb
    const dt = Math.min(raw, 66) / 1000; t += dt; if (!hold) sway += dt; last = now;
    if (surface.visible && timed < 90 && !params.has('sun')) { timed++; if (raw > 45) slow++; if (timed === 90 && slow > 45) { surface.visible = false; canvas.dataset.surface = 'off'; } }
    draw();
  }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !still && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(canvas);
  if (still) draw(); else raf = requestAnimationFrame(frame);
}
