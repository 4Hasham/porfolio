import * as THREE from 'three';
import { journey } from '../content.js';

// Margalla contours: a stylised topographic map of the hills behind Islamabad,
// drawn only in lines, with the road so far (content.js: journey) traced up it as a trail.
// The site's only Three.js scene. Three draw calls; paused when off screen;
// one still frame under prefers-reduced-motion.
export function initTopoMap(canvas, marks) {
  if (!canvas) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch { canvas.closest('.topo')?.classList.add('topo--off'); return; }   // no WebGL: the page still reads fine
  const stage = canvas.closest('.topo');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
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
  const lines = (arr) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); return g; };
  const minorMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.45 });
  const indexMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.85 });
  const map = new THREE.Group();
  map.add(new THREE.LineSegments(lines(minor), minorMat), new THREE.LineSegments(lines(index), indexMat));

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

  // Colours come from the tokens, so the map follows the theme.
  function paint() { const cs = getComputedStyle(document.documentElement);
    const col = (n, d) => new THREE.Color((cs.getPropertyValue(n) || d).trim() || d);
    minorMat.color = col('--ink-3', '#5b6482'); indexMat.color = col('--ink-2', '#3d4766');
    routeMat.color = col('--blue', '#1d3fa8'); rider.material.color = col('--accent', '#c4532d'); }
  paint();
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
  function frame(now) { const dt = Math.min(now - last, 50) / 1000; t += dt; if (!hold) sway += dt; last = now; draw();
    raf = (!still && visible) ? requestAnimationFrame(frame) : 0; }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !still && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(canvas);
  if (still) draw(); else raf = requestAnimationFrame(frame);
}
