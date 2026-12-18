// Portfolio on the approved clean render: plate + real assets + HTML text + live effects.
// Projects, their order, slots and strengths come from portfolio-data.js.
import { portfolioProjects, strengths, credentials, PLATE } from './portfolio-data.js?v=20261218';
import { attachCipherClip } from './cipher-clip.js';
import { createInput } from './portfolio-depth.js';
import { initViewer } from './portfolio-viewer.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const [PW, PH] = PLATE.size;
const box = (el, [x, y, w, h]) => Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
const poly = (pts) => `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(',')})`;

/* stage: cover the window, keep the plate's proportions */
const stage = $('pp-stage'), scene = $('pp-scene');
let compact = false;   // phones and portrait tablets: the scene restacks instead of shrinking
function fit() {
  const was = compact; compact = innerWidth < 900 || innerWidth / innerHeight < 1.15;
  document.body.classList.toggle('pp-compact', compact);
  scene.style.height = compact ? '' : innerHeight + 'px';
  if (compact) { stage.style.transform = 'none';
    const w = $('pp-work'), cw = Math.min(innerWidth - 32, 900), s0 = Math.min(cw * .8 / PLATE.tablet.size[0], Math.min(innerHeight * .62, 560) / PLATE.tablet.base[1]);
    w.style.height = Math.round(s0 * PLATE.tablet.base[1] + 22) + 'px'; if (was !== compact && typeof render === 'function') queueMicrotask(() => { try { render(); } catch {} }); return; }
  if (was !== compact) queueMicrotask(() => { try { render(); } catch {} });
  const s = Math.min(innerWidth / PW, innerHeight / PH);   // whole scene always visible; the backdrop fills any extra width or height
  stage.style.transform = `translate(${(innerWidth - PW * s) / 2}px, ${(innerHeight - PH * s) / 2}px) scale(${s})`; }
addEventListener('resize', fit); fit();

/* fixed pieces */
const P = PLATE.portrait; box($('pp-portrait'), [P.left, P.top, P.size, P.size]);
box($('pp-bandglass'), PLATE.bandOverlay.box);
box($('pp-emblem'), [PLATE.emblem[0], PLATE.emblem[1], PLATE.emblem[2], PLATE.emblem[2]]);
[...$('pp-nav').querySelectorAll('li:not(.pp-mo) > a')].forEach((a, i) => box(a, PLATE.nav[i])); // the 7 plate tabs; .pp-mo links are phone-menu only
[...$('pp-actions').querySelectorAll('a')].forEach((a, i) => box(a, PLATE.actions[i]));

/* credentials follow the band's curve */
const bc = PLATE.bandCurve;
const midY = (x) => { const t = (Math.min(Math.max(x, PLATE.bandMid.x0), PLATE.bandMid.x0 + PLATE.bandMid.step * (PLATE.bandMid.y.length - 1)) - PLATE.bandMid.x0) / PLATE.bandMid.step, i = Math.min(Math.floor(t), PLATE.bandMid.y.length - 2), f = t - i; return PLATE.bandMid.y[i] * (1 - f) + PLATE.bandMid.y[i + 1] * f; };
const slope = (x) => Math.atan((midY(x + 10) - midY(x - 10)) / 20);
$('pp-creds').innerHTML = credentials.map((c, i) => {
  const x = PLATE.credentialStarts[i], y = midY(x + 70), r = slope(x + 70);
  const style = `left:${x}px;top:${y}px;transform:translateY(-50%) rotate(${r}rad)`;
  return c.lead ? `<span class="pp-cred lead" style="${style}">${esc(c.title)} <span aria-hidden="true">→</span></span>`
    : `<span class="pp-cred" style="${style}"><b>${esc(c.title)}</b><em>${esc(c.sub)}</em></span>`;
}).join('');
/* desktop: the same words, set along the band's own curve (text on a path), so a long title never slides off the glass.
   The spans above stay for phones and screen readers; on desktop they are invisible and the SVG text is what you see. */
{ const NS = 'http://www.w3.org/2000/svg', PWD = 1586, PHT = 992;
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'pp-credsvg'); svg.setAttribute('viewBox', `0 0 ${PWD} ${PHT}`); svg.setAttribute('aria-hidden', 'true');
  const defs = document.createElementNS(NS, 'defs'); svg.appendChild(defs);
  const line = (id, x0, dy, text, cls) => {
    let d = ''; for (let x = x0; x <= x0 + 460; x += 10) d += (d ? ' L' : 'M') + x + ',' + (midY(x) + dy).toFixed(1);
    const path = document.createElementNS(NS, 'path'); path.setAttribute('id', id); path.setAttribute('d', d); defs.appendChild(path);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('class', cls);
    const tp = document.createElementNS(NS, 'textPath'); tp.setAttribute('href', '#' + id); tp.textContent = text; t.appendChild(tp); svg.appendChild(t); };
  credentials.forEach((c, i) => { const x = PLATE.credentialStarts[i], k = i === 4 ? 3 : 0;
    if (c.lead) line('ppc' + i, x, 9, c.title + ' \u2192', 'lead');
    else { line('ppc' + i + 't', x, -5 + k, c.title, 'b'); line('ppc' + i + 's', x, 18 + k, c.sub, 'e'); } });
  $('pp-creds').appendChild(svg); }

/* perspective fit: CSS matrix3d that maps a w x h box onto the window's four corners */
function quadMatrix(w, h, q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det, hh = (dx1 * dy3 - dx3 * dy1) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
  // unit square -> quad, then scale from w x h to the unit square
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join(',')})`;
}

/* exhibits: a real carousel. Each project has its own glass tablet; the tablets travel around the stage.
   Arrows, pulling and the keyboard move them; the front tablet faces the viewer and shows the description. */
const work = $('pp-work'), projects = portfolioProjects, N = projects.length, T = PLATE.tablet, PATH = PLATE.path;
const mod = (n) => ((n % N) + N) % N;
const lerpTab = (key, k) => { const K = PATH.k, V = PATH[key]; const a = Math.abs(k);
  if (a >= K[K.length - 1]) return V[V.length - 1];
  let i = 0; while (a > K[i + 1]) i++; const f = (a - K[i]) / (K[i + 1] - K[i]); return V[i] + (V[i + 1] - V[i]) * f; };
const titleHtml = (p) => esc(p.title.replace('TECH460 Senior Project: ', 'TECH460 Senior Project:\n'));
const [WX, WY, WW, WH] = T.win, [TX, TY, TW, TH] = T.text;
const tabs = projects.map((p, idx) => {
  const li = document.createElement('li'); li.className = 'pp-tab'; li.dataset.idx = idx; li.dataset.strengths = p.strengths.join(' ');
  li.style.width = T.size[0] + 'px'; li.style.height = T.size[1] + 'px'; li.style.transformOrigin = `${T.base[0]}px ${T.base[1]}px`;
  li.innerHTML = `
    <img class="pp-glass" src="${T.src}" alt="" draggable="false">
    <span class="pp-sheen" aria-hidden="true"></span>
    <div class="pp-shot" style="left:${WX}px;top:${WY}px;width:${WW}px;height:${WH}px"><img src="${p.image}" alt="" draggable="false" style="object-fit:${p.imageFit};object-position:${(p.imageFocus[0] * 100).toFixed(0)}% ${(p.imageFocus[1] * 100).toFixed(0)}%"></div>
    <span class="pp-tabtext" style="left:${TX - TW / 2}px;top:${TY}px;width:${TW}px;height:${TH}px">
      <span class="pp-title${p.title.length > 44 ? ' long' : ''}">${titleHtml(p)}</span><span class="pp-desc">${esc(p.description)}</span><span class="pp-rule" aria-hidden="true"></span></span>
    <button type="button" class="pp-hit" aria-label="Open the ${esc(p.title)} slideshow"></button>`;
  work.appendChild(li);
  const hit = li.querySelector('.pp-hit');
  const on = () => li.classList.add('on'), off = () => li.classList.remove('on');
  hit.addEventListener('pointerenter', on); hit.addEventListener('pointerleave', off); hit.addEventListener('focus', on); hit.addEventListener('blur', off);
  return { li, p, idx, hit, lx: 0, ly: 0, pxy: null, lit: 0 };
});

let pos = 0;                                   // index of the project at the front (fractional while moving)
const START = projects.findIndex((p) => p.id === 'tech460'); pos = START < 0 ? 0 : START;
const counter = $('pp-counter'), liveRegion = $('pp-live');
const kOf = (idx) => { let k = idx - pos; k = ((k % N) + N) % N; if (k > N / 2) k -= N; return k; };   // signed distance from the front
// compact path (phones): the front tablet fills the width, its neighbours peek in at the edges
const CPATH = { k: [0, 1, 1.6, 3.6], x: [0, .58, .75, .8], s: [1, .74, .62, .5], r: [0, 34, 40, 44], o: [1, .8, 0, 0], b: [1, .8, .7, .6] };
const clerp = (key, k) => { const K = CPATH.k, V = CPATH[key]; const a = Math.min(Math.abs(k), K[K.length - 1]); let i = 0; while (a > K[i + 1]) i++;
  const f = (a - K[i]) / (K[i + 1] - K[i]); return V[i] + (V[i + 1] - V[i]) * f; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* physical weight: the carousel position is a spring. A swipe or a click gives it a push; it glides, overshoots a hair and settles.
   While moving, the cards lean into the motion; when the pointer or the phone's tilt moves, they lean toward it, and a thin
   light slides along the lit edge of the glass. Reduced motion: no spring, no lean, no moving light. */
const spring = { vel: 0, target: null, k: 90, c: 13 };
let anim = null;                                 // set while the carousel is travelling to a target
const input = createInput({ reduced, tiltBtn: $('pp-tilt'), tapZones: [$('pp-hero'), $('pp-work')] });
const hero = $('pp-hero');
let lite = false;                                // switched on if the device cannot keep up: calmer, no moving light, 30 frames a second

function place(t) {
  const k = kOf(t.idx), a = Math.abs(k), sg = Math.sign(k);
  let x, y, sc, rot, op, br;
  if (compact) {
    const cw = work.clientWidth, ch = work.clientHeight, s0 = (ch - 22) / T.base[1];
    x = cw / 2 + sg * clerp('x', k) * cw; y = ch - 16; sc = s0 * clerp('s', k); rot = sg * clerp('r', k); op = clerp('o', k); br = clerp('b', k);
  } else { x = PATH.front + sg * lerpTab('x', k); y = lerpTab('y', k); sc = lerpTab('s', k); rot = sg * lerpTab('r', k); op = lerpTab('o', k); br = lerpTab('b', k); }
  const front = Math.max(0, 1 - a * 1.6);        // 1 at the front, fading out over the neighbours
  const lean = reduced ? '' : ` rotateX(${(-t.ly * 5.5 * front).toFixed(2)}deg) rotateZ(${clamp(-spring.vel * 0.9, -3.5, 3.5).toFixed(2)}deg)`;
  const turn = rot + (reduced ? 0 : t.lx * 7 * front + clamp(spring.vel * -1.4, -5, 5) * Math.min(1, a + .35));
  t.li.style.transform = `translate(${x - T.base[0]}px, ${y - T.base[1]}px) perspective(1700px) rotateY(${turn.toFixed(2)}deg)${lean} scale(${sc})`;
  t.li.style.opacity = op; t.li.style.zIndex = String(100 - Math.round(a * 10));
  t.li.style.visibility = op <= 0.01 ? 'hidden' : 'visible'; t.li.style.filter = `brightness(${br})`;
  t.li.style.setProperty('--desc', String(Math.max(0, 1 - a * 2.2)));
  if (!reduced && op > 0.01) {                    // the light on the glass edge: it travels as the carousel moves and follows the pointer
    const hov = t.pxy ? 1 : 0, ph = pos * .8 + t.idx * .5 + performance.now() * .00022;
    const lx = hov ? 50 + t.pxy[0] * 46 : 50 + 46 * Math.sin(ph) + input.x * 22, ly = hov ? 50 + t.pxy[1] * 46 : 26 + 20 * Math.sin(ph * .7 + 1) + input.y * 16;
    t.li.style.setProperty('--lx', lx.toFixed(1) + '%'); t.li.style.setProperty('--ly', ly.toFixed(1) + '%');
    t.li.style.setProperty('--lit', clamp(.22 + .42 * front + .3 * hov + Math.min(.3, Math.abs(spring.vel) * .12), 0, .95).toFixed(2));
  }
  t.li.classList.toggle('front', a < .5); t.k = k; t.base = [x, y];
  t.hit.tabIndex = a <= 2.01 ? 0 : -1;
}
const cipherTab = tabs.find((t) => t.p.id === 'cipher');
const cipherClip = cipherTab ? attachCipherClip(cipherTab.li.querySelector('.pp-shot'), { focus: cipherTab.p.imageFocus, reduced }) : null;
let V = { isOpen: false };                       // the slide viewer (set below)
function render() { tabs.forEach(place); if (cipherClip) cipherClip.setActive(!lite && Math.abs(cipherTab.k) < 0.5 && !V.isOpen); const c = mod(Math.round(pos)); counter.textContent = `${c + 1} / ${N}`; }
function goTo(target, dur = 1700) {
  anim = { target };
  if (reduced) { pos = target; spring.vel = 0; spring.target = null; anim = null; render(); announce(); return; }
  const far = Math.abs(target - pos);
  spring.k = 90 / (1 + .3 * Math.max(0, far - 1)); spring.c = 2 * .66 * Math.sqrt(spring.k);   // a long trip is a softer spring
  spring.target = target;
}
const announce = () => { const i = mod(Math.round(pos)); liveRegion.textContent = `Project ${i + 1} of ${N}: ${projects[i].title}`; };
const next = () => goTo((anim ? anim.target : Math.round(pos)) + 1, 900), prev = () => goTo((anim ? anim.target : Math.round(pos)) - 1, 900);   // every click counts (2026-11-13): a click mid-turn moves on to the next tablet at once
const [aL, aR] = PLATE.arrows, arrowL = $('pp-prev'), arrowR = $('pp-next');
Object.assign(arrowL.style, { left: aL[0] + 'px', top: aL[1] + 'px' }); Object.assign(arrowR.style, { left: aR[0] + 'px', top: aR[1] + 'px' });
Object.assign(counter.style, { left: PLATE.counter[0] + 'px', top: PLATE.counter[1] + 'px' });
arrowL.addEventListener('click', prev); arrowR.addEventListener('click', next);

/* pulling: grab any tablet and pull it. It follows the finger one to one; on release a quick flick carries it on, and it
   springs to rest on the nearest project. A tap without pulling: the front tablet opens its slides; a side tablet comes to the front. */
const stageScale = () => (compact ? 1 : stage.getBoundingClientRect().width / PW);
let drag = null;
const unitPx = () => (compact ? innerWidth * .45 : 360);    // how far a finger travels to move one project
tabs.forEach((t) => {
  t.hit.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; spring.target = null; anim = null;
    drag = { x: e.clientX, start: Math.round(pos), p0: pos, moved: false, t, id: e.pointerId, hist: [[performance.now(), e.clientX]] }; t.hit.setPointerCapture(e.pointerId); });
  t.hit.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !drag) { const r = t.hit.getBoundingClientRect(); t.pxy = [clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1)]; }
    if (!drag || drag.id !== e.pointerId) return; const dx = (e.clientX - drag.x) / stageScale();
    if (Math.abs(dx) > 6) drag.moved = true;
    if (drag.moved) { pos = drag.p0 - dx / unitPx(); spring.vel = 0; const h = drag.hist; h.push([performance.now(), e.clientX]); while (h.length > 2 && h[h.length - 1][0] - h[0][0] > 120) h.shift();
      drag.t.lx = clamp(dx / (unitPx() * .8), -1, 1); render(); } });
  t.hit.addEventListener('pointerup', (e) => { if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null;
    if (d.moved) {                                           // the flick: speed of the last 100 ms, in projects per second
      const h = d.hist, v = h.length > 1 ? -((h[h.length - 1][1] - h[0][1]) / stageScale() / unitPx()) / Math.max(.016, (h[h.length - 1][0] - h[0][0]) / 1000) : 0;
      let target = Math.round(pos + clamp(v, -9, 9) * .2); target = clamp(target, d.start - 3, d.start + 3);
      if (target === d.start && Math.abs(pos - d.start) > .22) target = d.start + Math.sign(pos - d.start);
      spring.vel = reduced ? 0 : clamp(v * .55, -6, 6); goTo(target); }
    else if (Math.abs(t.k) < .5) openProject(t.idx, t.hit); else if (!anim) goTo(Math.round(pos) + Math.sign(t.k)); });
  t.hit.addEventListener('pointercancel', () => { if (drag) { const d = drag; drag = null; goTo(d.start); } });
  t.hit.addEventListener('pointerleave', () => { t.pxy = null; });
  t.hit.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProject(t.idx, t.hit); } });
});
document.addEventListener('keydown', (e) => { if (V.isOpen || e.target.closest('input, textarea')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); next(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); } });
render(); announce();

/* the frame loop: spring, lean, light and the depth of the opening screen. It rests while the slides are open or the tab is hidden,
   and drops to a calmer 30 frames a second if the device is struggling (so phones never stutter). */
let lastFrame = performance.now(), slow = 0, frameNo = 0, lastDx = 9, lastDy = 9;
function tick(now) {
  requestAnimationFrame(tick);
  if (document.hidden || V.isOpen) { lastFrame = now; return; }
  const dtRaw = (now - lastFrame) / 1000; lastFrame = now; const dt = Math.min(.05, dtRaw);
  frameNo++; if (lite && (frameNo & 1)) return;
  if (!reduced && !lite && now > 4000) { slow = dtRaw > .034 ? slow + 1 : Math.max(0, slow - 2); /* judged only after the first 4 s, so loading does not count */ if (slow > 70) { lite = true; document.body.classList.add('pp-lite'); if (cipherClip) cipherClip.setActive(false); } }
  let dirty = false;
  if (!reduced) {
    input.step(dt, now);
    if (spring.target !== null && !drag) {
      const a = (spring.target - pos) * spring.k - spring.vel * spring.c; spring.vel += a * dt; pos += spring.vel * dt;
      if (Math.abs(spring.target - pos) < .0009 && Math.abs(spring.vel) < .004) { pos = spring.target; spring.vel = 0; spring.target = null; anim = null; announce(); }
      dirty = true; }
    else if (spring.vel) { spring.vel *= .8; if (Math.abs(spring.vel) < .002) spring.vel = 0; dirty = true; }
    const hoverMouse = input.mode === 'mouse';
    for (const t of tabs) {
      const a = Math.abs(t.k), fr = Math.max(0, 1 - a * 1.6); if (a > 3.7) continue;
      let tx = 0, ty = 0;
      if (drag && drag.t === t) { tx = t.lx; }
      else if (t.pxy) { tx = t.pxy[0]; ty = t.pxy[1]; }
      else { const f = input.mode === 'tilt' ? .85 : hoverMouse ? .3 : .5; tx = input.x * f * (a < .5 ? 1 : .35); ty = input.y * f * .8 * (a < .5 ? 1 : .35); }
      const nx = t.lx + (tx - t.lx) * Math.min(1, dt * 9), ny = t.ly + (ty - t.ly) * Math.min(1, dt * 9);
      if (Math.abs(nx - t.lx) + Math.abs(ny - t.ly) > .0005 && fr > 0) dirty = true; t.lx = nx; t.ly = ny; }
    if (!lite && (input.moving || input.mode === 'drift')) dirty = true;       // the light keeps travelling
    if (Math.abs(input.x - lastDx) > .002 || Math.abs(input.y - lastDy) > .002) { lastDx = input.x; lastDy = input.y;
      hero.style.setProperty('--dx', input.x.toFixed(3)); hero.style.setProperty('--dy', input.y.toFixed(3)); }
  }
  if (dirty) render();
}
requestAnimationFrame(tick);
if (reduced) hero.classList.add('still');


/* auto-play: one calm step to the right every few seconds, looping through every project forever.
   It pauses while a visitor hovers the stage, holds a tablet, uses the keyboard or reads a slideshow,
   and resumes a few seconds after they leave. Off for visitors who ask for reduced motion. */
const AUTO_EVERY = 4200, RESUME_AFTER = 3000;   // (2026-11-13) resumes 3 s after the visitor stops, not 6
let paused = false, lastUser = 0;
const userActed = () => { lastUser = performance.now(); };
const stageZone = $('pp-work');
tabs.forEach((t) => { t.hit.addEventListener('pointerenter', () => { paused = t.idx === mod(Math.round(pos)); }); t.hit.addEventListener('pointerleave', () => { if (paused) userActed(); paused = false; }); });   // (2026-11-13) pause only while over the FRONT tablet; side tablets no longer stop the turning
[arrowL, arrowR].forEach((b) => b.addEventListener('click', userActed));
document.addEventListener('keydown', userActed);
stageZone.addEventListener('focusin', () => { paused = true; }); stageZone.addEventListener('focusout', () => { paused = false; userActed(); });
const autoStep = () => {
  if (paused || V.isOpen || drag || anim || document.hidden || location.search.includes('noauto')) return;
  if (performance.now() - lastUser < RESUME_AFTER) return;
  goTo(Math.round(pos) + 1);
};
if (!reduced) { setTimeout(autoStep, 1500); setInterval(autoStep, AUTO_EVERY); }   // (2026-11-13) the first turn comes 1.5 s after the page opens

/* slide viewer (src/portfolio/portfolio-viewer.js): an opaque full-screen layer; the whole scene is paused and hidden while it is open */
const pauseVideos = (on) => document.querySelectorAll('video').forEach((v) => { try { if (on) { if (!v.paused) { v.dataset.was = '1'; v.pause(); } } else if (v.dataset.was) { delete v.dataset.was; v.play().catch(() => {}); } } catch {} });
V = initViewer({ onOpen: () => { pauseVideos(true); if (cipherClip) cipherClip.setActive(false); }, onClose: () => { pauseVideos(false); lastFrame = performance.now(); render(); startFx(); meshKick(); } });
function openProject(idx, from) { V.open(projects[idx], from); }

/* strengths + threads (only while hovered, focused or pressed; to visible tablets only; at most three) */
const sUl = $('pp-strengths'), threads = $('pp-threads');
sUl.innerHTML = strengths.map((s, i) => `<li><button type="button" data-s="${s.id}" aria-pressed="false" style="left:${PLATE.strengthCentres[i]}px;top:${PLATE.strengthY}px">${esc(s.label)}</button></li>`).join('');
function compactStrength(sid) {
  const from = Math.round(pos); for (let d = 1; d <= N; d++) { const i = mod(from + d); if (projects[i].strengths.includes(sid)) { goTo(from + d, 1700); break; } }
  sUl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === sid)));
}
function showThreads(sid) {
  if (compact) return;
  threads.innerHTML = ''; sUl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === sid)));
  tabs.forEach((t) => t.li.classList.remove('on'));
  if (!sid) return;
  const i0 = strengths.findIndex((s) => s.id === sid), x0 = PLATE.strengthCentres[i0], y0 = PLATE.strengthY - 14;
  tabs.filter((t) => Math.abs(t.k) <= 2.01 && t.p.strengths.includes(sid)).sort((a, b) => Math.abs(a.k) - Math.abs(b.k)).slice(0, 3).forEach((t) => {
    t.li.classList.add('on'); const [x1, y1] = t.base;
    const d = `M${x0} ${y0} C ${x0} ${y0 - 40}, ${x1} ${y1 + 50}, ${x1} ${y1 + 6}`;
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); threads.appendChild(path);
    path.style.setProperty('--len', path.getTotalLength());
  });
}
sUl.addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b) showThreads(b.dataset.s); });
sUl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && compact) compactStrength(b.dataset.s); });
sUl.addEventListener('pointerleave', () => showThreads(null));
sUl.addEventListener('focusin', (e) => { const b = e.target.closest('button'); if (b) showThreads(b.dataset.s); });
sUl.addEventListener('focusout', () => showThreads(null));

/* living background: hairlines of light travel between the plate's network nodes, sporadically and several at once;
   more hairlines run along the stage rim and across the floor between the card bases; a glint glides along the band */
const cv = $('pp-fx'), cx = cv.getContext('2d'), nodes = PLATE.nodes;
const near = nodes.map((a, i) => nodes.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).filter(([d, j]) => j !== i && d < 130).map(([, j]) => j));
const line = (a, b) => (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const bgPaths = []; nodes.forEach((a, i) => near[i].forEach((j) => { if (j > i) bgPaths.push({ f: line(a, nodes[j]), len: Math.hypot(nodes[j][0] - a[0], nodes[j][1] - a[1]), tone: [175, 225, 255] }); }));
const R = PLATE.stageRim, rim = (t0, t1) => (t) => { const x = R.cx - R.rx + (2 * R.rx) * (t0 + (t1 - t0) * t); const u = (x - R.cx) / R.rx; return [x, R.cy + R.ry * Math.sqrt(Math.max(0, 1 - u * u))]; };
const B = PLATE.bases, curve = (a, b, lift) => (t) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + lift; const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * mx + t * t * b[0], u * u * a[1] + 2 * u * t * my + t * t * b[1]]; };
const basePaths = [
  { f: rim(0.02, 0.5), len: 800, tone: [170, 220, 255] }, { f: rim(0.98, 0.5), len: 800, tone: [170, 220, 255] },
  { f: rim(0.15, 0.85), len: 1100, tone: [190, 230, 255] },
  ...B.slice(0, -1).map((a, i) => ({ f: curve(a, B[i + 1], 26), len: Math.hypot(B[i + 1][0] - a[0], B[i + 1][1] - a[1]), tone: [255, 214, 160] })),
  ...B.map((a) => { const u = (a[0] - R.cx) / R.rx, rimY = R.cy + R.ry * Math.sqrt(1 - u * u); return { f: line([a[0], a[1] + 4], [a[0] + (a[0] - R.cx) * 0.06, rimY]), len: rimY - a[1], tone: [255, 220, 170] }; }),
];
const live = [], rnd = (a, b) => a + Math.random() * (b - a);
/* the ring: one closed loop along its rims (top rim, right end, front rim, left end) */
const quad3 = ([[x1, y1], [x2, y2], [x3, y3]]) => { const d = (x1 - x2) * (x1 - x3) * (x2 - x3);
  const A = (x3 * (y2 - y1) + x2 * (y1 - y3) + x1 * (y3 - y2)) / d, Bq = (x3 * x3 * (y1 - y2) + x2 * x2 * (y3 - y1) + x1 * x1 * (y2 - y3)) / d, C = (x2 * x3 * (x2 - x3) * y1 + x3 * x1 * (x3 - x1) * y2 + x1 * x2 * (x1 - x2) * y3) / d;
  return (x) => A * x * x + Bq * x + C; };
const rr = PLATE.ringRims, topY = quad3(rr.top), botY = quad3(rr.bottom), xL = rr.top[0][0], xR = rr.top[2][0];
const ringLoop = [];   // sampled loop points with cumulative length
{ const pts = [], N = 160;
  for (let i = 0; i <= N; i++) { const x = xL + (xR - xL) * i / N; pts.push([x, topY(x)]); }
  for (let i = 1; i < 24; i++) { const a = -Math.PI / 2 + Math.PI * i / 24, yt = topY(xR), yb = botY(xR); pts.push([xR + 10 * Math.cos(a), (yt + yb) / 2 + (yb - yt) / 2 * Math.sin(a)]); }
  for (let i = 0; i <= N; i++) { const x = xR - (xR - xL) * i / N; pts.push([x, botY(x)]); }
  for (let i = 1; i < 24; i++) { const a = Math.PI / 2 + Math.PI * i / 24, yt = topY(xL), yb = botY(xL); pts.push([xL + 10 * Math.cos(a), (yt + yb) / 2 + (yb - yt) / 2 * Math.sin(a)]); }
  let L = 0; pts.forEach((p, i) => { if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); ringLoop.push([p[0], p[1], L]); }); ringLoop.total = L; }
const ringAt = (d) => { d = ((d % ringLoop.total) + ringLoop.total) % ringLoop.total; let lo = 0, hi = ringLoop.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ringLoop[m][2] < d) lo = m; else hi = m; }
  const a = ringLoop[lo], b = ringLoop[hi], k = (d - a[2]) / Math.max(1e-6, b[2] - a[2]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
function ringSpark(d, strength) {   // calm comet: soft head, long fading tail along the rim
  const tail = 220, steps = 28;
  for (let i = 0; i < steps; i++) { const d0 = d - tail * (1 - i / steps), d1 = d - tail * (1 - (i + 1) / steps); const [x0, y0] = ringAt(d0), [x1, y1] = ringAt(d1);
    cx.strokeStyle = `rgba(215,240,255,${(strength * ((i + 1) / steps) ** 1.6).toFixed(3)})`; cx.lineWidth = 2.4; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); }
  const [hx, hy] = ringAt(d); const g = cx.createRadialGradient(hx, hy, 0, hx, hy, 30);
  g.addColorStop(0, `rgba(255,255,255,${strength})`); g.addColorStop(.18, `rgba(200,236,255,${strength * .8})`); g.addColorStop(.5, `rgba(120,190,255,${strength * .25})`); g.addColorStop(1, 'rgba(120,190,255,0)');
  cx.fillStyle = g; cx.fillRect(hx - 30, hy - 30, 60, 60); }
let ringD = 0;
let nextBg = 0.2, nextBase = 0.6, glint = -0.3, last = performance.now();
function spawn(pool, pathList, speed) { const p = pathList[Math.floor(Math.random() * pathList.length)]; const rev = Math.random() < .5;
  pool.push({ p, rev, t: 0, v: speed / Math.max(40, p.len), tail: rnd(.15, .35), w: rnd(1, 1.6), a: rnd(.8, 1) }); }
function streak(m) {
  const pos = (k) => m.p.f(m.rev ? 1 - k : k), steps = 10, head = Math.min(1, m.t), tail = Math.max(0, m.t - m.tail);
  const fade = Math.sin(Math.PI * Math.min(1, m.t)) ** .5;
  for (let i = 0; i < steps; i++) { const k0 = tail + (head - tail) * i / steps, k1 = tail + (head - tail) * (i + 1) / steps;
    const [x0, y0] = pos(k0), [x1, y1] = pos(k1); cx.strokeStyle = `rgba(${m.p.tone},${(m.a * fade * (i + 1) / steps).toFixed(3)})`; cx.lineWidth = m.w;
    cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); }
  const [hx, hy] = pos(head); const g = cx.createRadialGradient(hx, hy, 0, hx, hy, 8); g.addColorStop(0, `rgba(235,248,255,${(m.a * fade).toFixed(3)})`); g.addColorStop(1, 'rgba(235,248,255,0)');
  cx.fillStyle = g; cx.fillRect(hx - 8, hy - 8, 16, 16);
}
/* neural mesh on the stage floor: tiny nodes joined by fine lines, lying flat on the oval (seen in perspective) */
const floorNodes = [], floorEdges = [];
{ let sd = 29; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const R2 = PLATE.stageRim;
  for (let i = 0; i < 52; i++) {               // on the visible front half of the oval, in front of the tablets
    const ang = (0.04 + r() * 0.92) * Math.PI, rad = 0.35 + Math.sqrt(r()) * 0.6;
    floorNodes.push([R2.cx + R2.rx * rad * Math.cos(ang), R2.cy + R2.ry * rad * Math.sin(ang) * 0.92, r() * 6.28, .6 + r() * .9]);
  }
  const fd = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * (R2.rx / R2.ry) * 0.5);   // distance on the floor, not on screen
  floorNodes.forEach((a, i) => floorNodes.map((b, j) => [fd(a, b), j]).filter(([d, j]) => j !== i && d < 200).sort((x, y) => x[0] - y[0]).slice(0, 3)
    .forEach(([, j]) => { if (!floorEdges.some(([p, q]) => (p === j && q === i) || (p === i && q === j))) floorEdges.push([i, j]); }));
}
const floorPaths = floorEdges.map(([i, j]) => { const a = floorNodes[i], b = floorNodes[j];
  return { f: line(a, b), len: Math.hypot(b[0] - a[0], b[1] - a[1]), tone: Math.random() < .25 ? [255, 214, 165] : [160, 215, 255], ends: [i, j] }; });
const flare = new Float32Array(floorNodes.length);   // a node glows brighter when an impulse arrives
function drawFloorMesh(t) {
  cx.lineWidth = .9;
  floorEdges.forEach(([i, j], n) => { const a = floorNodes[i], b = floorNodes[j];
    const al = .16 + .08 * Math.sin(t * .6 + n * .9);
    cx.strokeStyle = `rgba(140,200,255,${al.toFixed(3)})`; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); });
  floorNodes.forEach(([x, y, ph, sz], i) => {
    const pulse = .4 + .25 * Math.sin(t * 1.6 + ph) + flare[i]; const rr = 1.6 + sz * 1.3 + flare[i] * 5;
    const g = cx.createRadialGradient(x, y, 0, x, y, rr * 2.4);
    g.addColorStop(0, `rgba(225,242,255,${Math.min(1, pulse + .2).toFixed(3)})`); g.addColorStop(.3, `rgba(130,195,255,${(pulse * .6).toFixed(3)})`); g.addColorStop(1, 'rgba(120,190,255,0)');
    cx.fillStyle = g; cx.fillRect(x - rr * 2.4, y - rr * 2.4, rr * 4.8, rr * 4.8);
    flare[i] *= .94; });
}
let nextFloor = 0.3;

function draw(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
  cx.clearRect(0, 0, PW, PH); cx.lineCap = 'round';
  drawFloorMesh(t);
  nodes.forEach(([x, y], i) => { const a = .2 + .22 * Math.sin(t * 1.3 + i * 1.7); const g = cx.createRadialGradient(x, y, 0, x, y, 8);
    g.addColorStop(0, `rgba(170,220,255,${a})`); g.addColorStop(1, 'rgba(170,220,255,0)'); cx.fillStyle = g; cx.fillRect(x - 8, y - 8, 16, 16); });
  nextBg -= dt; nextBase -= dt;
  if (nextBg <= 0) { if (live.filter((m) => !m.base).length < 9) spawn(live, bgPaths, rnd(90, 170)); nextBg = rnd(.12, .7); }
  if (nextBase <= 0) { if (live.filter((m) => m.base).length < 5) { spawn(live, basePaths, rnd(160, 320)); live[live.length - 1].base = true; } nextBase = rnd(.35, 1.3); }
  nextFloor -= dt;
  if (nextFloor <= 0) { if (live.filter((m) => m.floor).length < 7) { spawn(live, floorPaths, rnd(70, 140)); live[live.length - 1].floor = true; } nextFloor = rnd(.15, .6); }
  for (let i = live.length - 1; i >= 0; i--) { const m = live[i]; m.t += dt * m.v;
    if (m.floor && m.t >= 1 && !m.hit) { m.hit = true; const end = m.p.ends[m.rev ? 0 : 1]; flare[end] = Math.min(1, flare[end] + .8); }   // the node it reaches glows
    if (m.t >= 1 + m.tail) live.splice(i, 1); else streak(m); }
  ringD += dt * ringLoop.total / 16;                     // one calm loop every ~16 s
  ringSpark(ringD, 1); ringSpark(ringD + ringLoop.total / 2, .5);   // a fainter second light on the far side
  if (!reduced && !document.hidden && !compact && !V.isOpen) requestAnimationFrame(draw); else fxRun = false;
}
let fxRun = false;
const startFx = () => { if (fxRun || reduced || document.hidden || compact || V.isOpen) return; fxRun = true; last = performance.now(); requestAnimationFrame(draw); };
document.addEventListener('visibilitychange', startFx); addEventListener('resize', startFx);
startFx();

/* compact menu: one glass button opens the full navigation */
const menuBtn = $('pp-menu'), navList = $('pp-nav');
const setMenu = (open) => { menuBtn.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('pp-menu-open', open); if (open) navList.querySelector('a').focus(); };
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('pp-menu-open')) { setMenu(false); menuBtn.focus(); } });
addEventListener('resize', () => { if (compact) render(); });

let meshKick = () => {};
/* phones and tablets: a living neural mesh behind the whole page (the desktop draws its own on the scene) */
{
  const mc = $('pp-mesh'), m = mc.getContext('2d'); let MW = 0, MH = 0, dpr = 1, mn = [], me = [], mi = [], nextI = 0, mlast = performance.now();
  const build = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); MW = innerWidth; MH = innerHeight; mc.width = MW * dpr; mc.height = MH * dpr; m.setTransform(dpr, 0, 0, dpr, 0, 0);
    let sd = 41; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const count = Math.round(MW * MH / 9000); mn = [];
    for (let i = 0; i < count; i++) mn.push({ x: r() * MW, y: r() * MH, ph: r() * 6.28, sz: .6 + r() * 1.2, fl: 0 });
    me = []; mn.forEach((a, i) => mn.map((b, j) => [Math.hypot(a.x - b.x, a.y - b.y), j]).filter(([d, j]) => j !== i && d < 130).sort((x, y) => x[0] - y[0]).slice(0, 3)
      .forEach(([, j]) => { if (!me.some(([p, q]) => (p === j && q === i) || (p === i && q === j))) me.push([i, j]); }));
    mi = [];
  };
  const frame = (now) => {
    const dt = Math.min(.05, (now - mlast) / 1000); mlast = now; const t = now / 1000;
    if (compact) {
      m.clearRect(0, 0, MW, MH); m.lineCap = 'round'; m.lineWidth = .7;
      me.forEach(([i, j], n) => { const a = mn[i], b = mn[j]; m.strokeStyle = `rgba(120,190,255,${(.08 + .05 * Math.sin(t * .7 + n)).toFixed(3)})`; m.beginPath(); m.moveTo(a.x, a.y); m.lineTo(b.x, b.y); m.stroke(); });
      mn.forEach((n) => { const p = .3 + .22 * Math.sin(t * 1.5 + n.ph) + n.fl, rr = 1.4 + n.sz + n.fl * 4;
        const g = m.createRadialGradient(n.x, n.y, 0, n.x, n.y, rr * 2.6); g.addColorStop(0, `rgba(225,242,255,${Math.min(1, p + .2).toFixed(3)})`); g.addColorStop(.35, `rgba(120,190,255,${(p * .55).toFixed(3)})`); g.addColorStop(1, 'rgba(120,190,255,0)');
        m.fillStyle = g; m.fillRect(n.x - rr * 2.6, n.y - rr * 2.6, rr * 5.2, rr * 5.2); n.fl *= .94; });
      nextI -= dt; if (nextI <= 0 && me.length) { if (mi.length < 8) { const e = me[Math.floor(Math.random() * me.length)], rev = Math.random() < .5; mi.push({ a: rev ? e[1] : e[0], b: rev ? e[0] : e[1], t: 0, v: .6 + Math.random() * .7, warm: Math.random() < .2 }); } nextI = .15 + Math.random() * .5; }
      for (let k = mi.length - 1; k >= 0; k--) { const s = mi[k]; s.t += dt * s.v; const a = mn[s.a], b = mn[s.b];
        if (s.t >= 1) { b.fl = Math.min(1, b.fl + .8); mi.splice(k, 1); continue; }
        const tail = Math.max(0, s.t - .3), col = s.warm ? '255,214,165' : '180,228,255';
        const gx = m.createLinearGradient(a.x + (b.x - a.x) * tail, a.y + (b.y - a.y) * tail, a.x + (b.x - a.x) * s.t, a.y + (b.y - a.y) * s.t);
        gx.addColorStop(0, `rgba(${col},0)`); gx.addColorStop(1, `rgba(${col},.95)`); m.strokeStyle = gx; m.lineWidth = 1.3;
        m.beginPath(); m.moveTo(a.x + (b.x - a.x) * tail, a.y + (b.y - a.y) * tail); m.lineTo(a.x + (b.x - a.x) * s.t, a.y + (b.y - a.y) * s.t); m.stroke(); m.lineWidth = .7; }
    }
    if (!reduced && !document.hidden && compact && !V.isOpen) requestAnimationFrame(frame); else meshRun = false;
  };
  let meshRun = false;
  const startMesh = () => { if (meshRun || reduced || document.hidden || !compact || V.isOpen) return; meshRun = true; mlast = performance.now(); requestAnimationFrame(frame); };
  build(); addEventListener('resize', () => { build(); startMesh(); });
  document.addEventListener('visibilitychange', startMesh); meshKick = startMesh;
  startMesh();
}

/* every project, one tap away: a row for each, opening its project page, with a Slides button */
$('pp-rows').innerHTML = projects.map((p, idx) => `<li class="pp-row">
  <a class="pp-row-main" href="${p.page}"><span class="pp-row-img"><img src="${p.image}" alt="" width="120" height="120" loading="lazy" decoding="async" style="object-fit:${p.imageFit};object-position:${(p.imageFocus[0] * 100).toFixed(0)}% ${(p.imageFocus[1] * 100).toFixed(0)}%"></span>
    <span class="pp-row-text"><b>${esc(p.title)}</b><em>${esc(p.category)}</em></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a>
  <button type="button" class="pp-row-slides" data-idx="${idx}" aria-label="Open the ${esc(p.title)} slides">${p.deck ? 'Slides' : 'About'}</button></li>`).join('');
$('pp-rows').addEventListener('click', (e) => { const b = e.target.closest('.pp-row-slides'); if (b) openProject(+b.dataset.idx, b); });
$('pp-more').addEventListener('click', (e) => { e.preventDefault(); $('pp-list').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); });

const qp = new URLSearchParams(location.search);
if (qp.get('hover')) showThreads(qp.get('hover'));
if (qp.get('pos')) { pos = +qp.get('pos'); render(); }
if (qp.get('open')) openProject(projects.findIndex((p) => p.id === qp.get('open')));
document.documentElement.dataset.ready = '1';
