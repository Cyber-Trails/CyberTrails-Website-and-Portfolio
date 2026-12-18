// Publications: the reading page in the Portfolio and Credentials world.
// A big clear-blue glass box is the reader, a sliding glass row holds every story, and the topic list sits below like the Portfolio list.
// Plate pixels on computers (same stage as Portfolio and Credentials); on phones the page restacks. Text is plain HTML on top.
import { PLATE } from '../portfolio/portfolio-data.js';
import { stories } from './publications-data.js';
import { META, HOME, pageOf } from './publications-meta.js';
import { readerHTML, cardHTML, listHTML, order } from './publications-render.js';

const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const [PW, PH] = PLATE.size, STRIP = 235;
const box = (el, [x, y, w, h]) => Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
const byId = Object.fromEntries(stories.map((s) => [s.cover, s]));

/* ---------- stage: cover the window on computers, restack on phones ---------- */
const stage = $('pp-stage'), scene = $('pp-scene');
let compact = false;
function fit() {
  compact = innerWidth < 900 || innerWidth / innerHeight < 1.15;
  document.body.classList.toggle('pp-compact', compact);
  if (compact) { scene.style.height = ''; stage.style.transform = 'none'; return; }
  const s = innerWidth / PW;                                   // the top strip of the plate (logo and menu) spans the window
  scene.style.height = Math.round(STRIP * s) + 'px'; stage.style.transform = `scale(${s})`; }
addEventListener('resize', () => { fit(); startFx(); if (!reduced) buildMesh(); }); fit();
box($('pp-emblem'), [PLATE.emblem[0], PLATE.emblem[1], PLATE.emblem[2], PLATE.emblem[2]]);
[...$('pp-nav').querySelectorAll('li:not(.pp-mo) > a')].forEach((a, i) => box(a, PLATE.nav[i])); // the 7 plate tabs; .pp-mo links are phone-menu only
[...$('pp-actions').querySelectorAll('a')].forEach((a, i) => box(a, PLATE.actions[i]));

/* ---------- compact menu ---------- */
const menuBtn = $('pp-menu'), navList = $('pp-nav');
const setMenu = (open) => { menuBtn.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('pp-menu-open', open); if (open) navList.querySelector('a').focus(); };
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('pp-menu-open')) { setMenu(false); menuBtn.focus(); } });

/* ---------- the reader ---------- */
const art = $('pb-art'), cache = {};
let current = art.dataset.id, busy = 0;
const bodyOf = async (s) => (cache[s.cover] ??= await fetch(s.full).then((r) => (r.ok ? r.text() : '')).catch(() => ''));
const setMeta = (s) => {
  document.title = `${s.title} · Publications · Mildred Owens`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', s.dek.replace(/\s+/g, ' ').slice(0, 200)); };
function mark(id) {
  document.querySelectorAll('.pb-card[data-id], .pp-row-main[data-id]').forEach((a) => (a.dataset.id === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }
async function show(id, { push = true, scroll = false } = {}) {
  const s = byId[id]; if (!s || id === current && !scroll) return;
  const ticket = ++busy;
  const body = await bodyOf(s); if (ticket !== busy) return;
  const swap = () => {
    art.innerHTML = readerHTML(s, body || `<p>This story could not load here.</p>`); art.dataset.id = id; current = id; art.scrollTop = 0;
    const b = $('pb-body'); if (b) b.scrollTop = 0; setMeta(s); mark(id); };
  if (reduced) swap();
  else { art.classList.add('out'); await new Promise((r) => setTimeout(r, 260)); if (ticket !== busy) return; swap(); void art.offsetWidth; art.classList.remove('out'); }
  if (push) history.pushState({ id }, '', pageOf(id));
  if (scroll) { const r = $('pb-reader').getBoundingClientRect(); const top = scrollY + r.top - (compact ? 74 : 20); scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' }); }
}
addEventListener('popstate', () => { const m = /publication-([\w-]+)\.html/.exec(location.pathname); show(m ? m[1] : HOME, { push: false }); });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-id]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); show(a.dataset.id, { scroll: true }); });
history.replaceState({ id: current }, '', location.href);

/* ---------- the sliding glass row: three copies for an endless loop ---------- */
const track = $('pb-track');
track.innerHTML = [0, 1, 2].map((k) => `<ul class="pb-set"${k ? ' aria-hidden="true"' : ' aria-label="All publications"'}>${order(stories).map((s) => cardHTML(s, k !== 0)).join('')}</ul>`).join('');
mark(current);
let setW = 0, pos = 0, paused = false, resumeAt = 0, visible = true, lastSet = -1, lastT = performance.now();
const measure = () => { const sets = track.querySelectorAll('.pb-set'); setW = sets[1].offsetLeft - sets[0].offsetLeft; if (setW > 0 && track.scrollLeft < 4) track.scrollLeft = pos = setW; };
addEventListener('load', measure); addEventListener('resize', measure); measure();
const hold = (ms = 4000) => { paused = true; resumeAt = performance.now() + ms; };
track.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { paused = true; resumeAt = Infinity; } });
track.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hold(600); });
track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') hold(5000); });
track.addEventListener('touchstart', () => hold(5000), { passive: true });
track.addEventListener('focusin', () => { paused = true; resumeAt = Infinity; });
track.addEventListener('focusout', () => hold(1500));
track.addEventListener('wheel', () => hold(3000), { passive: true });
const step = (dir) => { hold(5000); const c = track.querySelector('.pb-card'); const w = (c ? c.parentElement.offsetWidth : 280) + 18; track.scrollBy({ left: dir * w, behavior: reduced ? 'auto' : 'smooth' }); };
$('pb-prev').addEventListener('click', () => step(-1)); $('pb-next').addEventListener('click', () => step(1));
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(track);
function slide(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  if (setW > 0) {
    let x = track.scrollLeft;
    if (x >= setW * 2) { x -= setW; track.scrollLeft = x; } else if (x < 2) { x += setW; track.scrollLeft = x; }
    if (Math.abs(x - lastSet) > 2.5) pos = x;                                  // the visitor moved it: follow
    if (paused && now > resumeAt) { paused = false; pos = x; }
    if (!paused && !reduced && visible && !document.hidden) { pos += 34 * dt; track.scrollLeft = Math.round(pos); lastSet = Math.round(pos); } else lastSet = x;
  }
  requestAnimationFrame(slide);
}
requestAnimationFrame(slide);
/* cards lean toward the pointer on computers */
if (!reduced) track.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return; const c = e.target.closest('.pb-card'); if (!c) return;
  const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
  c.style.setProperty('--ry', (px * 9).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg'); c.style.setProperty('--lx', ((px + .5) * 100).toFixed(0) + '%'); c.style.setProperty('--ly', ((py + .5) * 100).toFixed(0) + '%'); });
track.addEventListener('pointerout', (e) => { const c = e.target.closest?.('.pb-card'); if (c) { c.style.removeProperty('--ry'); c.style.removeProperty('--rx'); } });

/* ---------- the topic list ---------- */
$('pb-groups').innerHTML = listHTML(stories);
mark(current);

/* ---------- background light: the same living network as Portfolio and Credentials ---------- */
const cv = $('pp-fx'), cx = cv.getContext('2d'), nodes = PLATE.nodes, rnd = (a, b) => a + Math.random() * (b - a);
const near = nodes.map((a, i) => nodes.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).filter(([d, j]) => j !== i && d < 130).map(([, j]) => j));
const paths = []; nodes.forEach((a, i) => near[i].forEach((j) => { if (j > i) paths.push({ a, b: nodes[j], len: Math.hypot(nodes[j][0] - a[0], nodes[j][1] - a[1]) }); }));
const live = []; let nextBg = .2, fxLast = performance.now(), fxRun = false;
function drawFx(now) {
  const dt = Math.min(.05, (now - fxLast) / 1000); fxLast = now; const t = now / 1000;
  cx.clearRect(0, 0, PW, PH); cx.lineCap = 'round';
  nodes.forEach(([x, y], i) => { const a = .2 + .22 * Math.sin(t * 1.3 + i * 1.7); const g = cx.createRadialGradient(x, y, 0, x, y, 8);
    g.addColorStop(0, `rgba(170,220,255,${a})`); g.addColorStop(1, 'rgba(170,220,255,0)'); cx.fillStyle = g; cx.fillRect(x - 8, y - 8, 16, 16); });
  nextBg -= dt;
  if (nextBg <= 0) { if (live.length < 9 && paths.length) { const p = paths[Math.floor(Math.random() * paths.length)]; live.push({ p, rev: Math.random() < .5, t: 0, v: rnd(90, 170) / Math.max(40, p.len), tail: rnd(.15, .35), w: rnd(1, 1.6), a: rnd(.8, 1) }); } nextBg = rnd(.12, .7); }
  for (let i = live.length - 1; i >= 0; i--) {
    const m = live[i]; m.t += dt * m.v; if (m.t >= 1 + m.tail) { live.splice(i, 1); continue; }
    const [A, B] = m.rev ? [m.p.b, m.p.a] : [m.p.a, m.p.b], pos = (k) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
    const head = Math.min(1, m.t), tail = Math.max(0, m.t - m.tail), fade = Math.sin(Math.PI * Math.min(1, m.t)) ** .5;
    for (let k = 0; k < 10; k++) { const [x0, y0] = pos(tail + (head - tail) * k / 10), [x1, y1] = pos(tail + (head - tail) * (k + 1) / 10);
      cx.strokeStyle = `rgba(175,225,255,${(m.a * fade * (k + 1) / 10).toFixed(3)})`; cx.lineWidth = m.w; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); }
    const [hx, hy] = pos(head), g = cx.createRadialGradient(hx, hy, 0, hx, hy, 8); g.addColorStop(0, `rgba(235,248,255,${(m.a * fade).toFixed(3)})`); g.addColorStop(1, 'rgba(235,248,255,0)'); cx.fillStyle = g; cx.fillRect(hx - 8, hy - 8, 16, 16); }
  if (!reduced && !document.hidden && !compact) requestAnimationFrame(drawFx); else fxRun = false;
}
function startFx() { if (fxRun || reduced || document.hidden || compact) return; fxRun = true; fxLast = performance.now(); requestAnimationFrame(drawFx); }
document.addEventListener('visibilitychange', startFx); startFx();

/* phones and tablets: a living neural mesh behind the page */
const mc = $('pp-mesh'), m = mc.getContext('2d'); let MW = 0, MH = 0, mn = [], me = [], mi = [], nextI = 0, mlast = performance.now(), meshRun = false;
function buildMesh() {
  const dpr = Math.min(devicePixelRatio || 1, 2); MW = innerWidth; MH = innerHeight; mc.width = MW * dpr; mc.height = MH * dpr; m.setTransform(dpr, 0, 0, dpr, 0, 0);
  let sd = 41; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; mn = [];
  for (let i = 0; i < Math.round(MW * MH / 9000); i++) mn.push({ x: r() * MW, y: r() * MH, ph: r() * 6.28, sz: .6 + r() * 1.2, fl: 0 });
  me = []; mn.forEach((a, i) => mn.map((b, j) => [Math.hypot(a.x - b.x, a.y - b.y), j]).filter(([d, j]) => j !== i && d < 130).sort((x, y) => x[0] - y[0]).slice(0, 3)
    .forEach(([, j]) => { if (!me.some(([p, q]) => (p === j && q === i) || (p === i && q === j))) me.push([i, j]); })); mi = []; }
function meshFrame(now) {
  const dt = Math.min(.05, (now - mlast) / 1000); mlast = now; const t = now / 1000;
  m.clearRect(0, 0, MW, MH); m.lineCap = 'round'; m.lineWidth = .7;
  me.forEach(([i, j], n) => { const a = mn[i], b = mn[j]; m.strokeStyle = `rgba(120,190,255,${(.08 + .05 * Math.sin(t * .7 + n)).toFixed(3)})`; m.beginPath(); m.moveTo(a.x, a.y); m.lineTo(b.x, b.y); m.stroke(); });
  mn.forEach((n) => { const p = .3 + .22 * Math.sin(t * 1.5 + n.ph) + n.fl, rr = 1.4 + n.sz + n.fl * 4, g = m.createRadialGradient(n.x, n.y, 0, n.x, n.y, rr * 2.6);
    g.addColorStop(0, `rgba(225,242,255,${Math.min(1, p + .2).toFixed(3)})`); g.addColorStop(.35, `rgba(120,190,255,${(p * .55).toFixed(3)})`); g.addColorStop(1, 'rgba(120,190,255,0)'); m.fillStyle = g; m.fillRect(n.x - rr * 2.6, n.y - rr * 2.6, rr * 5.2, rr * 5.2); n.fl *= .94; });
  nextI -= dt; if (nextI <= 0 && me.length) { if (mi.length < 8) { const e = me[Math.floor(Math.random() * me.length)], rev = Math.random() < .5; mi.push({ a: rev ? e[1] : e[0], b: rev ? e[0] : e[1], t: 0, v: rnd(.5, 1) }); } nextI = rnd(.2, .8); }
  for (let k = mi.length - 1; k >= 0; k--) { const s = mi[k]; s.t += dt * s.v; const a = mn[s.a], b = mn[s.b]; if (s.t >= 1) { b.fl = Math.min(1, b.fl + .8); mi.splice(k, 1); continue; }
    const tail = Math.max(0, s.t - .3), x0 = a.x + (b.x - a.x) * tail, y0 = a.y + (b.y - a.y) * tail, x1 = a.x + (b.x - a.x) * s.t, y1 = a.y + (b.y - a.y) * s.t, gx = m.createLinearGradient(x0, y0, x1, y1);
    gx.addColorStop(0, 'rgba(180,228,255,0)'); gx.addColorStop(1, 'rgba(180,228,255,.95)'); m.strokeStyle = gx; m.lineWidth = 1.3; m.beginPath(); m.moveTo(x0, y0); m.lineTo(x1, y1); m.stroke(); m.lineWidth = .7; }
  if (!reduced && !document.hidden) requestAnimationFrame(meshFrame); else meshRun = false;
}
function startMesh() { if (meshRun || reduced || document.hidden) return; buildMesh(); meshRun = true; mlast = performance.now(); requestAnimationFrame(meshFrame); }
document.addEventListener('visibilitychange', startMesh); startMesh();
document.documentElement.dataset.ready = '1';
