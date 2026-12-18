// Credentials: the certification shelf, the degree card and the training console in the sapphire world.
// Circuits run out of both glass cards; impulses circle them. The certification medallions are the nodes of one horizontal network.
import { PLATE } from '../portfolio/portfolio-data.js';
import { CREDLY, degree, certs, honors, memberships, strengths, tabs } from './credentials-data.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const [PW, PH] = PLATE.size;
const box = (el, [x, y, w, h]) => Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });

/* stage */
const stage = $('pp-stage');
let compact = false;
function fit() {
  compact = innerWidth < 900 || innerWidth / innerHeight < 1.15;
  document.body.classList.toggle('pp-compact', compact);
  if (compact) { stage.style.transform = 'none'; return; }
  const s = Math.min(innerWidth / PW, innerHeight / PH);
  stage.style.transform = `translate(${(innerWidth - PW * s) / 2}px, ${(innerHeight - PH * s) / 2}px) scale(${s})`; }
addEventListener('resize', fit); fit();
box($('pp-emblem'), [PLATE.emblem[0], PLATE.emblem[1], PLATE.emblem[2], PLATE.emblem[2]]);
[...$('pp-nav').querySelectorAll('li:not(.pp-mo) > a')].forEach((a, i) => box(a, PLATE.nav[i])); // the 7 plate tabs; .pp-mo links are phone-menu only
[...$('pp-actions').querySelectorAll('a')].forEach((a, i) => box(a, PLATE.actions[i]));

/* degree, honors, memberships, strengths */
$('cr-deg-in').innerHTML = `
  <h2 class="cr-label" id="cr-deg-h">Degree</h2>
  <p class="cr-school">${esc(degree.school)}</p>
  <p class="cr-deg">${esc(degree.title)}</p>
  <p class="cr-date">${esc(degree.date)}</p>
  <p class="cr-honors">${esc(degree.honors)}</p>
  <p class="cr-dl">${esc(degree.note)}</p>
  <div class="cr-rule"></div>
  <h2 class="cr-label">Honors &amp; Recognition</h2>
  <ul class="cr-seals">${honors.map((h) => `<li><span class="mm${h.light ? ' light' : ''}${h.fill ? ' fill' : ''}"><img src="${h.seal}" alt=""></span>${esc(h.name)}</li>`).join('')}</ul>
  <div class="cr-rule"></div>
  <h2 class="cr-label">Memberships</h2>
  <ul class="cr-list">${memberships.map((m) => `<li class="gp">${esc(m)}</li>`).join('')}</ul>
  <div class="cr-rule"></div>
  <h2 class="cr-label">CliftonStrengths Top 5</h2>
  <p class="cr-strengths">${strengths.map((x) => `<b>${esc(x)}</b>`).join(' <span>·</span> ')}</p>`;
// the five strengths stay on one line inside the panel: the type shrinks a little on narrower screens instead of spilling out
const fitStrengths = () => { const e = document.querySelector('.cr-strengths'); if (!e) return; e.style.fontSize = '';
  let f = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && f > 11) { f -= .25; e.style.fontSize = f + 'px'; } };
fitStrengths(); addEventListener('resize', fitStrengths); document.fonts && document.fonts.ready.then(fitStrengths);

/* the shelf */
$('cr-credly').href = CREDLY;
$('cr-certs').innerHTML = certs.map((c, i) => `<li class="cr-cert" style="--d:${(i * 1.3).toFixed(1)}s">
    <div class="cr-stage3d"><div class="cr-obj" data-obj="${i}"><div class="md ${c.shape || ''}${c.light ? ' light' : ''}">
      ${Array.from({ length: 9 }, (_, k) => `<span class="md-th" style="transform:translateZ(${(-(k + 1) * 1.3).toFixed(1)}px)"></span>`).join('')}
      <span class="md-bezel"></span><span class="md-face"><img src="${c.badge}" alt="${esc(c.name)} badge"></span><span class="md-gloss"></span>
    </div></div><span class="cr-shadow"></span></div>
    <h3>${esc(c.name)}</h3><p>${esc(c.sub)}</p><p class="st">${esc(c.status)}</p>
    <div class="acts">${c.doc ? `<button type="button" class="gp" data-src="${c.doc.src}" data-cap="${esc(c.doc.caption)}">View certificate</button>` : ''}<a class="gp" href="${CREDLY}" target="_blank" rel="noopener">Verify</a></div>
  </li>`).join('');

/* the console */
const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h10l4 4v12H5z M15 4v4h4 M8 12h8 M8 15.5h6"/></svg>';
const tabEl = $('cr-tabs'), panel = $('cr-panel');
tabEl.innerHTML = tabs.map((t, i) => `<button type="button" class="gp" role="tab" id="tab-${t.id}" aria-selected="${i === 0}" aria-controls="cr-panel" data-i="${i}">${esc(t.label)}<span>${t.items.length}</span></button>`).join('');
function show(i) {
  const t = tabs[i];
  [...tabEl.children].forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
  panel.setAttribute('aria-labelledby', 'tab-' + t.id); panel.dataset.tab = t.id;
  
  const docBtn = (d, cls) => `<button type="button" class="${cls}" data-src="${d.src}" data-cap="${esc(d.caption)}" aria-label="View ${esc(d.caption)}"><img src="${d.thumb}" alt=""></button>`;
  panel.innerHTML = t.items.map((it, k) => {
    const docs = (it.docs || []).slice(), lead = it.badge ? `<span class="bdg"><img src="${it.badge}" alt=""></span>` : docs.length ? docBtn(docs.shift(), 'cr-doc') : `<span class="mm">${icon}</span>`;
    return `<div class="cr-item" style="--i:${k}">${lead}
    <div><b>${esc(it.title)}</b><i>${esc(it.meta)}</i>${it.detail ? `<em>${esc(it.detail)}</em>` : ''}</div>
    <div class="cr-docs">${docs.map((d) => docBtn(d, 'cr-doc')).join('')}${it.link ? `<a class="gp cr-verify" href="${it.link}" target="_blank" rel="noopener">Verify</a>` : ''}</div>
  </div>`; }).join('');
  if (window.__crSync) requestAnimationFrame(() => window.__crSync());
}
tabEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
tabEl.addEventListener('keydown', (e) => { if (!/Arrow(Left|Right)/.test(e.key)) return; const cur = [...tabEl.children].findIndex((b) => b.getAttribute('aria-selected') === 'true');
  const n = (cur + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length; show(n); tabEl.children[n].focus(); });
show(0);

/* certificate viewer */
const view = $('cr-view'); let opener = null;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-src]'); if (b) { opener = b; $('cr-view-img').src = b.dataset.src; $('cr-view-img').alt = b.dataset.cap; $('cr-view-cap').textContent = b.dataset.cap; view.hidden = false; view.querySelector('.cr-x').focus(); return; }
  if (e.target.closest('[data-close]')) close();
});
function close() { view.hidden = true; $('cr-view-img').removeAttribute('src'); if (opener) opener.focus(); }

/* resume: coming soon */
const note = $('cr-note'); let noteT = 0;
$('cr-resume').addEventListener('click', (e) => { e.preventDefault(); note.hidden = false; clearTimeout(noteT); noteT = setTimeout(() => (note.hidden = true), 4200); });
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!view.hidden) close(); note.hidden = true; });

/* ---------- the 3D scene ---------- */
// Everything visible is rendered in WebGL by the shared stage engine; the HTML above only carries the text.
// The network follows Loy's recordings of CIPHER (2026-11-10): a calm constellation of crisp star nodes (a few bright, many
// tiny, one or two warm gold) on fine straight lines, faint distant stars behind, a constant hair-fine flow of tiny dashes of
// light along every line, and now and then one brighter streak from node to node. The four medallions are its main nodes.
// The glass cards carry the same network inside their glass edge, like CIPHER's head: porcelain where the words are.
const DEG = { x: 56, y: 282, w: 468, h: 654 }, CON = { x: 600, y: 590, w: 930, h: 346 };
let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const LINE = [.45, .75, 1], HEAD = [.92, .98, 1], HALO = [.35, .7, 1], GOLD = [1, .72, .38];
const NODES = [], LINKS = [], STARS = [], VEINS = [];
const NO_GO = [[150, 92, 1110, 246], [590, 238, 1112, 282], [1180, 160, 1540, 236], [560, 90, 1560, 100], [600, 418, 1530, 575], [40, 266, 540, 950], [584, 574, 1546, 952], [600, 940, 1000, 992]];
const link = (a, b, z, k = 1) => { const d = Math.hypot(a.x - b.x, a.y - b.y); LINKS.push({ a, b, d, z, k, off: r() * 40 }); };
function buildNetwork(C) {
  const free = (x, y) => !NO_GO.some(([a, b, c, d]) => x > a - 8 && x < c + 8 && y > b - 8 && y < d + 8) && !C.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < 80);
  // the medallions are the main nodes: straight lines rim to rim (approved), plus a few hand-placed stars along the same row,
  // so the shelf reads as one calm constellation; nothing random, nothing scattered around the page
  const M = C.map(([x, y]) => ({ x, y, z: -24, r: 70, medal: true }));
  const rim = (A, B) => { const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1; return { x: A.x + dx / l * (A.r || 0), y: A.y + dy / l * (A.r || 0), z: A.z, lift: 0, end: true }; };
  for (let k = 0; k < M.length - 1; k++) link(rim(M[k], M[k + 1]), rim(M[k + 1], M[k]), -24, 1.2);
  const star = (x, y, kind = 'tiny') => { const n = { x, y, z: -26, ph: r() * 7, sp: .4 + r() * .5, star: kind === 'star', gold: kind === 'gold', s: kind === 'star' ? 4.4 : kind === 'gold' ? 3.6 : 2.2, lift: 0 }; NODES.push(n); return n; };
  if (M.length === 4) {
    const gx = (a, b, f) => a.x + (b.x - a.x) * f;
    const L1 = star(M[0].x - 92, M[0].y - 46, 'star'), L2 = star(M[0].x - 104, M[0].y + 40), L3 = star(M[0].x - 66, M[0].y + 74);
    const A1 = star(gx(M[0], M[1], .5), M[0].y - 46), A2 = star(gx(M[0], M[1], .54), M[0].y + 50, 'star');
    const B1 = star(gx(M[1], M[2], .5), M[1].y - 54, 'gold'), B2 = star(gx(M[1], M[2], .47), M[1].y + 58);
    const C1 = star(gx(M[2], M[3], .5), M[2].y - 40), C2 = star(gx(M[2], M[3], .52), M[2].y + 46, 'star');
    const R1 = star(M[3].x + 92, M[3].y - 48, 'star'), R2 = star(M[3].x + 108, M[3].y + 38), R3 = star(M[3].x + 70, M[3].y + 76);
    [[L1, M[0]], [L2, M[0]], [A1, M[0]], [A1, M[1]], [A2, M[0]], [A2, M[1]], [B1, M[1]], [B1, M[2]], [B2, M[1]], [B2, M[2]],
     [C1, M[2]], [C1, M[3]], [C2, M[2]], [C2, M[3]], [R1, M[3]], [R2, M[3]]].forEach(([n, m]) => link(rim(m, n), n, -26, .8));
    [[L1, L2], [L2, L3], [R1, R2], [R2, R3]].forEach(([a, b]) => link(a, b, -26, .8));
  }
  // faint distant stars
  for (let k = 0, tries = 0; k < 40 && tries < 2000; tries++) { const x = r() * PW, y = 100 + r() * 860; if (!free(x, y)) continue; STARS.push({ x, y, s: .8 + r() * .9, a: .08 + r() * .14, ph: r() * 7 }); k++; }
  // the network inside each glass card's edge, like the veins in CIPHER's head: two wandering strands that weave around the rim,
  // crossing and touching, with fine bridges and glowing nodes where they meet; all inside the glass band, clear of the words
  [DEG, CON].forEach((B, ci) => {
    const strand = (inset, f1, f2, amp, ph) => { const x0 = B.x + inset, y0 = B.y + inset, x1 = B.x + B.w - inset, y1 = B.y + B.h - inset, per = 2 * (x1 - x0 + y1 - y0);
      const ptAt = (u) => { u = ((u % per) + per) % per; const w = x1 - x0, h = y1 - y0;
        if (u < w) return [x0 + u, y0]; u -= w; if (u < h) return [x1, y0 + u]; u -= h; if (u < w) return [x1 - u, y1]; u -= w; return [x0, y1 - u]; };
      const N = Math.round(per / 14), pts = [], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      for (let i = 0; i <= N; i++) { const u = i / N * per, [px, py] = ptAt(u), w = Math.sin(u * f1 + ph) * amp + Math.sin(u * f2 + ph * 2) * amp * .6, dx = px - cx, dy = py - cy;
        const l = Math.hypot(dx * (y1 - y0), dy * (x1 - x0)) || 1; pts.push([px + dx * (y1 - y0) / l * w, py + dy * (x1 - x0) / l * w]); }
      const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const v = { pts, L, len: L[L.length - 1], nodes: [], k: 1 }; VEINS.push(v); return v; };
    const a = strand(21, .031, .0093, 5.5, ci * 2), b = strand(24, .022, .0131, 6.5, ci * 2 + 1.7); b.k = .7;
    // where the two strands come close, a node; between them, fine bridges
    const BR = []; a.pts.forEach((p, i) => { if (i % 3) return; let best = null, bd = 1e9; b.pts.forEach((q, k) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; best = k; } });
      if (bd < 3.5 && (!a.nodes.length || i - a.nodes[a.nodes.length - 1].i > 6)) a.nodes.push({ x: p[0], y: p[1], s: 3.4, ph: r() * 7, sp: .4 + r() * .6, lift: 0, i });
      else if (bd > 6 && bd < 14 && r() < .22) BR.push([p, b.pts[best]]); });
    for (let i = 4; i < b.pts.length; i += 9 + Math.floor(r() * 6)) b.nodes.push({ x: b.pts[i][0], y: b.pts[i][1], s: 2, ph: r() * 7, sp: .4 + r() * .6, lift: 0, i });
    a.bridges = BR;
  });
}
const at = (t, d) => { let i = 1; while (i < t.L.length - 1 && t.L[i] < d) i++;
  const a = t.pts[i - 1], b = t.pts[i], k = Math.max(0, Math.min(1, (d - t.L[i - 1]) / Math.max(1e-6, t.L[i] - t.L[i - 1]))); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
function drawStatic(fx) {
  LINKS.forEach((L) => fx.staticSeg(L.a.x, L.a.y, L.b.x, L.b.y, L.z, LINE, .2 * L.k, .2 * L.k));
  VEINS.forEach((v) => { for (let i = 1; i < v.pts.length; i++) { const [a, b] = [v.pts[i - 1], v.pts[i]]; fx.staticSeg(a[0], a[1], b[0], b[1], 18, [.7, .9, 1], .5 * v.k); fx.staticSeg(a[0] + 1.6, a[1] + 1.6, b[0] + 1.6, b[1] + 1.6, 17.8, [.4, .7, 1], .14 * v.k); }
    (v.bridges || []).forEach(([p, q]) => fx.staticSeg(p[0], p[1], q[0], q[1], 18, [.65, .88, 1], .3)); });
  fx.flushStatic();
}
const streaks = []; let nextStreak = .6;
const DASH = 22, FLOW = 30;   // a fine dash of light every 22 px, gliding 30 px a second, along every line
function drawFX(fx, dt, clock) {
  STARS.forEach((s) => fx.dot(s.x, s.y, -300, s.s, HEAD, s.a * (.7 + .3 * Math.sin(clock * .6 + s.ph))));
  NODES.forEach((n) => { n.lift *= Math.pow(.25, dt); const a = (n.star ? .8 : .45) + .15 * Math.sin(clock * n.sp + n.ph) + n.lift * .5, col = n.gold ? GOLD : HEAD;
    fx.dot(n.x, n.y, n.z, n.s * (1 + n.lift * .3), col, Math.min(1, a)); fx.dot(n.x, n.y, n.z, n.s * (n.star ? 6 : 3.5), n.gold ? GOLD : HALO, (n.star ? .2 : .1) * (1 + n.lift)); });
  // the constant hair-fine flow
  LINKS.forEach((L) => { const ux = (L.b.x - L.a.x) / L.d, uy = (L.b.y - L.a.y) / L.d;
    for (let d = (clock * FLOW + L.off) % DASH; d < L.d; d += DASH) { const e = Math.min(1, d / 10, (L.d - d) / 10); fx.seg(L.a.x + ux * d, L.a.y + uy * d, L.a.x + ux * (d + 3.5), L.a.y + uy * (d + 3.5), L.z + .5, HEAD, .32 * e * L.k); } });
  VEINS.forEach((v, vi) => { for (let d = (clock * FLOW * .8 + vi * 9) % DASH; d < v.len; d += DASH) { const [ax, ay] = at(v, d), [bx, by] = at(v, d + 3.5); fx.seg(ax, ay, bx, by, 18.5, HEAD, .75 * v.k); }
    v.nodes.forEach((n) => { n.lift *= Math.pow(.25, dt); const a = .75 + .2 * Math.sin(clock * n.sp + n.ph) + n.lift * .4; fx.dot(n.x, n.y, 18.6, n.s * 1.5, HEAD, Math.min(1, a)); fx.dot(n.x, n.y, 18.4, n.s * 6, HALO, .3 + n.lift * .2); }); });
  // now and then a brighter streak runs one line and the node it reaches brightens softly
  nextStreak -= dt;
  if (nextStreak <= 0) { nextStreak = .7 + Math.random() * 1.1;
    if (Math.random() < .75 && LINKS.length) { const L = LINKS[Math.floor(Math.random() * LINKS.length)], rev = Math.random() < .5; streaks.push({ A: rev ? L.b : L.a, B: rev ? L.a : L.b, len: L.d, z: L.z, d: 0 }); }
    else if (VEINS.length) { const v = VEINS[Math.floor(Math.random() * VEINS.length)], st = Math.random() * v.len; streaks.push({ vein: v, from: st, len: 120 + Math.random() * 120, z: 18.6, d: 0 }); } }
  for (let i = streaks.length - 1; i >= 0; i--) { const s = streaks[i]; s.d += dt * 210;
    if (s.d > s.len) { if (s.B && !s.B.end) s.B.lift = 1; if (s.vein) { const tgt = s.vein.nodes.find((n) => Math.abs(s.vein.L[n.i] - ((s.from + s.len) % s.vein.len)) < 30); if (tgt) tgt.lift = 1; } streaks.splice(i, 1); continue; }
    const pos = (d) => s.vein ? at(s.vein, (s.from + d) % s.vein.len) : [s.A.x + (s.B.x - s.A.x) * d / s.len, s.A.y + (s.B.y - s.A.y) * d / s.len];
    for (let k = 0; k < 8; k++) { const d0 = s.d - (k + 1) * 4, d1 = s.d - k * 4; if (d0 < 0) break; const [ax, ay] = pos(d0), [bx, by] = pos(d1); fx.seg(ax, ay, bx, by, s.z + 1, HEAD, .85 * (1 - k / 8), .85 * (1 - (k + .5) / 8)); }
    const [hx, hy] = pos(s.d); fx.dot(hx, hy, s.z + 1.2, 2.6, HEAD, .95); fx.dot(hx, hy, s.z + 1, 9, HALO, .18); }
}

const cards = [$('cr-degree'), $('cr-console')];
const docIcon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96"><path d="M5 4h10l4 4v12H5z M15 4v4h4 M8 12h8 M8 15.5h6" fill="none" stroke="#d2eeff" stroke-width="1.4" stroke-linejoin="round"/></svg>');
let engine = null, clockFloat = 0, BADGE_C = [];
async function build() {
  const { createStage } = await import('../engine/stage3d.js');
  engine = window.__engine = await createStage({ stageEl: stage, canvas: $('cr-gl'), world: 'assets/credentials/cr-world.webp', sky: 'assets/credentials/cr-sky.webp', light: [1000, 380], worldTint: 0xa0a0a0, hazeGlow: .2 });
  document.body.classList.add('cr-gl');
  BADGE_C = [...document.querySelectorAll('.cr-stage3d')].map((el) => { const s = stage.getBoundingClientRect(), k = s.width / PW, b = el.getBoundingClientRect(); return [(b.left - s.left + b.width / 2) / k, (b.top - s.top + b.height / 2) / k]; });
  buildNetwork(BADGE_C);
  drawStatic(engine.fx);
  // the background fabric: one living wave mesh rising diagonally from the lower left, far behind the Degree card
  engine.waveMesh({ from: [-60, 1060], to: [640, 230], width: 300, z: -160, opacity: 1.7, hole: [130, 190, 1040, 240] });
  const Q = new URLSearchParams(location.search), LIGHT = Q.has('light'), MILK = Q.has('milk') ? +Q.get('milk') : 0;   // Loy's choice (2026-11-10): slightly milky glass, like CIPHER's head document.body.classList.toggle('cr-light-glass', LIGHT || MILK >= .7);
  cards.forEach((el) => { engine.slab(el, { tilt: 0, radius: 30, depth: 34, bevel: 11, base: false, panel: LIGHT ? .9 : .82, panelColor: LIGHT ? 0xdcecfb : 0x020b1f, milk: MILK ? { band: 30 } : 0 }); });
  // each card floats on its own ribbon of living mesh (kept dim behind the copyright line)
  const FOOT = [640, 955, 985, 985];
  engine.waveMesh({ from: [10, 975], to: [570, 960], width: 120, z: -90, amp: 18, twist: 3.2, opacity: 1.5, hole: FOOT });
  engine.waveMesh({ from: [560, 972], to: [1580, 962], width: 130, z: -90, amp: 22, twist: 4.2, opacity: 1.5, hole: FOOT });
  await Promise.all([...document.querySelectorAll('.cr-stage3d')].map((el, i) => engine.coin(el, { src: certs[i].badge, size: 128, light: !!certs[i].light, sq: certs[i].shape === 'sq', z: 30 })));
  await Promise.all([...document.querySelectorAll('#cr-deg-in .mm')].map((el, i) => { const h = honors[i];
    return h.fill ? engine.token(el, { src: h.seal, size: 74, z: 10 }) : engine.coin(el, { src: h.seal, size: 74, light: !!h.light, thick: 7, z: 10, spin: .5 }); }));
  [...document.querySelectorAll('#cr-tabs .gp, .cr-cert .acts .gp, #cr-credly, .cr-list .gp')].forEach((el) => engine.pill(el));
  window.__crSync = syncPanel; await syncPanel();
  document.documentElement.dataset.scene = 'ready';
}
async function syncPanel() {
  if (!engine) return;
  engine.dropWhere((el) => !el.isConnected || panel.contains(el));
  const k = stage.getBoundingClientRect().width / PW;
  await Promise.all([
    ...[...panel.querySelectorAll('.bdg')].map((el) => engine.token(el, { src: el.querySelector('img').src, size: el.getBoundingClientRect().width / k })),
    ...[...panel.querySelectorAll('.cr-item > .mm')].map((el) => engine.coin(el, { src: docIcon, size: el.getBoundingClientRect().width / k, thick: 6, z: 8, spin: .4 })),
    ...[...panel.querySelectorAll('.cr-doc')].map((el) => engine.tile(el, { src: el.querySelector('img').src })),
    ...[...panel.querySelectorAll('.cr-verify')].map((el) => engine.pill(el)),
  ]);
}
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; clockFloat += dt;
  cards.forEach((c) => { c.style.transform = 'none'; });   // the cards stay put so the network inside their glass stays in register
  if (engine && !compact) engine.render(reduced ? null : drawFX);
  if (!document.hidden) requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); requestAnimationFrame(loop); } });
requestAnimationFrame(loop);
const glOK = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
if (glOK && !compact) build().catch((e) => { console.error('3D stage failed', e); document.body.classList.remove('cr-gl'); });

/* compact menu */
const menuBtn = $('pp-menu'), navList = $('pp-nav');
const setMenu = (open) => { menuBtn.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('pp-menu-open', open); if (open) navList.querySelector('a').focus(); };
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('pp-menu-open')) { setMenu(false); menuBtn.focus(); } });
document.documentElement.dataset.ready = '1';
