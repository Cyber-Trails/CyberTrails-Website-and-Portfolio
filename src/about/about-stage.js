// About: one floating 3D liquid-glass card in the sapphire world, with circuit traces running out from its sides
// and behind it. Impulses travel the traces in calm synchronized waves; pads flare when a signal arrives.
// Loy's milestones sit on one lit circuit line above the card. Placed in plate pixels like the Portfolio.
import { PLATE } from '../portfolio/portfolio-data.js';
import { person, bio, markers, facts } from './about-data.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const [PW, PH] = PLATE.size;
const box = (el, [x, y, w, h]) => Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });

/* stage: whole scene visible; phones and portrait tablets restack */
const stage = $('pp-stage');
let compact = false;
function fit() {
  compact = innerWidth < 900 || innerWidth / innerHeight < 1.15;
  document.body.classList.toggle('pp-compact', compact);
  if (compact) { stage.style.transform = 'none'; return; }
  const s = Math.min(innerWidth / PW, innerHeight / PH);
  stage.style.transform = `translate(${(innerWidth - PW * s) / 2}px, ${(innerHeight - PH * s) / 2}px) scale(${s})`; }
addEventListener('resize', fit); fit();

/* fixed pieces where the Portfolio has them */
const P = PLATE.portrait; box($('pp-portrait'), [P.left, P.top, P.size, P.size]);
box($('pp-emblem'), [PLATE.emblem[0], PLATE.emblem[1], PLATE.emblem[2], PLATE.emblem[2]]);
[...$('pp-nav').querySelectorAll('li:not(.pp-mo) > a')].forEach((a, i) => box(a, PLATE.nav[i])); // the 7 plate tabs; .pp-mo links are phone-menu only
[...$('pp-actions').querySelectorAll('a')].forEach((a, i) => box(a, PLATE.actions[i]));

/* text: Loy's words exactly as written, two facing pages; one drop cap opens the story; an ornament closes */
$('pp-name').textContent = person.name;
$('ab-role').textContent = person.role;
const whole = (s) => esc(s).replace(/-/g, '\u2011'); // keep hyphenated words (dial-up, security-first) on one line
const page = (ps) => ps.map((p) => `<p>${whole(p)}</p>`).join('');
$('ab-bio').innerHTML = `<div class="col">${page(bio.slice(0, 2))}</div><div class="col">${page(bio.slice(2))}<span class="ab-orn" aria-hidden="true"><i></i></span></div>`;
$('ab-facts').innerHTML = facts.map((f) => `<li>${esc(f)}</li>`).join('');

/* milestones on one straight circuit line above the card */
const BUS = { y: 334, x0: 540, x1: 1500, n0: 600, n1: 1440 };
const MX = markers.map((_, i) => BUS.n0 + i * (BUS.n1 - BUS.n0) / (markers.length - 1));
$('ab-miles').innerHTML = markers.map((m, i) => `<li class="${i === markers.length - 1 ? 'next' : ''}" style="left:${MX[i]}px;top:${BUS.y}px">${esc(m)}</li>`).join('');

/* the card floats and tilts gently toward the pointer */
const card = $('ab-card'), flo = $('ab-float');
let mx = 0, my = 0, tx = 0, ty = 0;
if (!reduced) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });

/* ---------- circuits ---------- */
const CARD = { x: 140, y: 378, w: 1306, h: 568 };
const cv = $('pp-fx'), cx = cv.getContext('2d');
let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const traces = [];   // each: points [[x,y],...], from the card outward; length table
function addTrace(pts) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  traces.push({ pts, L, len: L[L.length - 1], flare: 0 });
}
// left and right: traces leave the card edge, step 45 degrees up or down, run out to the side and end in a pad
for (let side = -1; side <= 1; side += 2) {
  for (let k = 0; k < 9; k++) {
    const y = CARD.y + 40 + k * 58 + (r() - .5) * 10, x0 = side < 0 ? CARD.x + 24 : CARD.x + CARD.w - 24;
    const xe = side < 0 ? CARD.x - 20 - r() * 40 : CARD.x + CARD.w + 20 + r() * 40;
    const jog = (r() < .5 ? -1 : 1) * (14 + r() * 26), run = 30 + r() * 60;
    const x1 = xe + side * run, x2 = x1 + side * Math.abs(jog), xend = side < 0 ? 12 + r() * 50 : PW - 12 - r() * 50;
    addTrace([[x0, y], [xe, y], [x1, y], [x2, y + jog], [xend, y + jog]]);
  }
}
// behind the card: long buses with jogs, seen through the glass
for (let k = 0; k < 6; k++) {
  const y = CARD.y + 70 + k * 80, dir = k % 2 ? 1 : -1, xa = dir > 0 ? CARD.x + 60 : CARD.x + CARD.w - 60, xb = dir > 0 ? CARD.x + CARD.w - 60 : CARD.x + 60;
  const m = xa + (xb - xa) * (.35 + r() * .3), j = (r() < .5 ? -1 : 1) * 22;
  addTrace([[xa, y], [m, y], [m + dir * Math.abs(j), y + j], [xb, y + j]]);
}
// the milestone line, bending down into the card's top corners
addTrace([[CARD.x + 60, CARD.y + 4], [CARD.x + 60, BUS.y + 46], [BUS.x0 - 46, BUS.y + 46], [BUS.x0, BUS.y], [BUS.x1, BUS.y], [BUS.x1 + 46, BUS.y + 46], [CARD.x + CARD.w - 60, BUS.y + 46], [CARD.x + CARD.w - 60, CARD.y + 4]]);
const milestone = traces[traces.length - 1];
// a few traces climbing into the upper corners
[[CARD.x + 200, -1], [CARD.x + CARD.w - 200, 1]].forEach(([x, s]) => {
  addTrace([[x, CARD.y + 4], [x, CARD.y - 40], [x + s * 60, CARD.y - 100], [x + s * 60, 270], [x + s * 120, 210]]);
});
// a lit trace hugging the card's edge, with chamfered corners; impulses circle the card
{ const o = 18, c = 34, x0 = CARD.x - o, y0 = CARD.y - o, x1 = CARD.x + CARD.w + o, y1 = CARD.y + CARD.h + o;
  addTrace([[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c], [x0 + c, y0]]); }
const perim = traces[traces.length - 1];
const at = (t, d) => { let i = 1; while (i < t.L.length - 1 && t.L[i] < d) i++;
  const a = t.pts[i - 1], b = t.pts[i], k = Math.max(0, Math.min(1, (d - t.L[i - 1]) / Math.max(1e-6, t.L[i] - t.L[i - 1]))); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const edgeFade = (x) => Math.min(1, x / 60, (PW - x) / 60);

// static layer: traces, vias at bends, pads at the ends
const base = document.createElement('canvas'); base.width = PW; base.height = PH;
{ const b = base.getContext('2d'); b.lineCap = 'round'; b.lineJoin = 'round';
  traces.forEach((t) => {
    const ms = t === milestone || t === perim;
    b.strokeStyle = ms ? 'rgba(170,235,255,.6)' : 'rgba(110,215,255,.32)'; b.lineWidth = ms ? 1.6 : 1.4;
    b.beginPath(); t.pts.forEach(([x, y], i) => (i ? b.lineTo(x, y) : b.moveTo(x, y))); b.stroke();
    t.pts.slice(1, -1).forEach(([x, y]) => { b.fillStyle = 'rgba(150,225,255,.55)'; b.beginPath(); b.arc(x, y, 2, 0, 7); b.fill(); });
    if (!ms) { const [x, y] = t.pts[t.pts.length - 1]; b.strokeStyle = 'rgba(160,230,255,.7)'; b.lineWidth = 1.2; b.beginPath(); b.arc(x, y, 4.5, 0, 7); b.stroke();
      b.fillStyle = 'rgba(30,70,140,.8)'; b.beginPath(); b.arc(x, y, 3.2, 0, 7); b.fill(); }
  });
  MX.forEach((x, i) => { const warm = i === MX.length - 1; b.fillStyle = warm ? 'rgba(255,230,190,1)' : 'rgba(225,242,255,1)';
    b.beginPath(); b.arc(x, BUS.y, 4, 0, 7); b.fill(); b.strokeStyle = warm ? 'rgba(255,200,140,.5)' : 'rgba(150,210,255,.45)'; b.lineWidth = 1; b.beginPath(); b.arc(x, BUS.y, 8, 0, 7); b.stroke(); });
}

function comet(t, d, tail, alpha, warm) {
  const col = warm ? '255,214,165' : '185,240,255', steps = 12;
  cx.lineWidth = 2;
  for (let i = 0; i < steps; i++) { const d0 = d - tail * (1 - i / steps), d1 = d - tail * (1 - (i + 1) / steps); if (d1 < 0) continue;
    const [x0, y0] = at(t, Math.max(0, d0)), [x1, y1] = at(t, d1);
    cx.strokeStyle = `rgba(${col},${(alpha * edgeFade(x1) * ((i + 1) / steps) ** 1.5).toFixed(3)})`; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); }
  const [hx, hy] = at(t, d), g = cx.createRadialGradient(hx, hy, 0, hx, hy, 12), a = alpha * edgeFade(hx);
  g.addColorStop(0, `rgba(245,252,255,${a})`); g.addColorStop(.35, `rgba(${col},${a * .55})`); g.addColorStop(1, `rgba(${col},0)`); cx.fillStyle = g; cx.fillRect(hx - 12, hy - 12, 24, 24);
}
function flarePad(t) { if (t.flare < .01) return; const [x, y] = t.pts[t.pts.length - 1], g = cx.createRadialGradient(x, y, 0, x, y, 18), a = t.flare * edgeFade(x);
  g.addColorStop(0, `rgba(240,250,255,${a})`); g.addColorStop(.3, `rgba(140,205,255,${a * .6})`); g.addColorStop(1, 'rgba(140,205,255,0)'); cx.fillStyle = g; cx.fillRect(x - 18, y - 18, 36, 36); }

const NET = PLATE.nodes.filter(([, y]) => y < 330);
const netPaths = []; NET.forEach((a, i) => NET.forEach((b, j) => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (j > i && d < 130) netPaths.push({ a, b, d }); }));
const netLive = []; let netNext = 0;
function drawNet(dt, t) {
  NET.forEach(([x, y], i) => { const a = .25 + .25 * Math.sin(t * 1.3 + i * 1.7), g = cx.createRadialGradient(x, y, 0, x, y, 9);
    g.addColorStop(0, `rgba(185,240,255,${a})`); g.addColorStop(1, 'rgba(185,240,255,0)'); cx.fillStyle = g; cx.fillRect(x - 9, y - 9, 18, 18); });
  netNext -= dt; if (netNext <= 0 && netPaths.length) { if (netLive.length < 9) { const p = netPaths[Math.floor(r() * netPaths.length)]; netLive.push({ p, rev: r() < .5, t: 0, v: (100 + r() * 80) / p.d }); } netNext = .12 + r() * .5; }
  for (let i = netLive.length - 1; i >= 0; i--) { const m = netLive[i]; m.t += dt * m.v; if (m.t > 1.3) { netLive.splice(i, 1); continue; }
    const A = m.rev ? m.p.b : m.p.a, B = m.rev ? m.p.a : m.p.b, h = Math.min(1, m.t), tl = Math.max(0, m.t - .3);
    const hx = A[0] + (B[0] - A[0]) * h, hy = A[1] + (B[1] - A[1]) * h, lx = A[0] + (B[0] - A[0]) * tl, ly = A[1] + (B[1] - A[1]) * tl;
    const g = cx.createLinearGradient(lx, ly, hx, hy); g.addColorStop(0, 'rgba(185,240,255,0)'); g.addColorStop(1, 'rgba(225,250,255,.95)');
    cx.strokeStyle = g; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(hx, hy); cx.stroke(); }
}
const WAVE = 3.4, SPEED = 240;                       // a new wave every 3.4 s; every impulse in a wave moves at the same speed
const wave = traces.map((t, i) => ({ on: [], phase: 0 }));
let last = performance.now(), clock = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
  cx.clearRect(0, 0, PW, PH); cx.drawImage(base, 0, 0); cx.lineCap = 'round';
  const wi = Math.floor(clock / WAVE), tw = clock - wi * WAVE;
  traces.forEach((t, i) => {
    if (t === milestone || t === perim) return;
    // this trace joins the current wave about half the time; all start together at the card edge
    const h = Math.sin(i * 91.7 + wi * 13.3) * 43758.5; const joins = h - Math.floor(h) > .45;
    if (joins) { const d = tw * SPEED; if (d < t.len + 40) comet(t, Math.min(d, t.len), 90, .9, false); if (d >= t.len && d < t.len + 16) t.flare = 1; }
    flarePad(t); t.flare *= .93;
  });
  // impulses circling the card, one on each side
  const pd = (clock * 260) % perim.len; comet(perim, pd, 220, .95, false); comet(perim, (pd + perim.len / 2) % perim.len, 220, .7, false);
  // the Portfolio's hairlines: light runs between the network nodes in the upper corners
  drawNet(dt, clock);
  // the milestone line: one warm impulse travels Curiosity to What's Next every few seconds
  const md = ((clock * 150) % (milestone.len + 400));
  if (md < milestone.len) comet(milestone, md, 120, 1, false);
  // nodes on the milestone line glow as the impulse passes
  MX.forEach((x, i) => { const [hx] = at(milestone, Math.min(md, milestone.len)); const near = Math.max(0, 1 - Math.abs(hx - x) / 50) * (md < milestone.len ? 1 : 0);
    if (near > .02) { const g = cx.createRadialGradient(x, BUS.y, 0, x, BUS.y, 20); g.addColorStop(0, `rgba(245,252,255,${near})`); g.addColorStop(1, 'rgba(150,210,255,0)'); cx.fillStyle = g; cx.fillRect(x - 20, BUS.y - 20, 40, 40); } });
  // the card: slow float, gentle tilt toward the pointer, the sheen follows the tilt
  if (!compact) {
    tx += (mx - tx) * Math.min(1, dt * 2.2); ty += (my - ty) * Math.min(1, dt * 2.2);
    const fl = reduced ? 0 : Math.sin(clock * .7) * 6;
    card.style.transform = `perspective(2200px) rotateX(${(-ty * 4).toFixed(2)}deg) rotateY(${(tx * 5).toFixed(2)}deg) translateY(${fl.toFixed(1)}px)`;
    card.style.setProperty('--sx', `${(50 + tx * 30).toFixed(1)}%`);
    flo.style.setProperty('--fl', (fl / 6).toFixed(3));
  } else card.style.transform = 'none';
  if (!reduced && !document.hidden) requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduced) { last = performance.now(); requestAnimationFrame(frame); } });
requestAnimationFrame(frame);

/* compact menu */
const menuBtn = $('pp-menu'), navList = $('pp-nav');
const setMenu = (open) => { menuBtn.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('pp-menu-open', open); if (open) navList.querySelector('a').focus(); };
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('pp-menu-open')) { setMenu(false); menuBtn.focus(); } });

document.documentElement.dataset.ready = '1';
