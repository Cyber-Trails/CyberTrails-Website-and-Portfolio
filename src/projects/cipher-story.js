// CIPHER page: the history ("CIPHER: From Security First to Today") and the repairs-and-tests cards (15 Dec 2026).
// Sources: Current_Updates history file and repairs file, via content/cipher-history.js and content/cipher-repairs.js.
// Real 3D glass: every card is a porcelain/panel/tag object the scene draws (data-gl); the HTML is only the crisp text on top.
// Its stylesheet (cipher-story.css) is linked in cipher.html so the cards are measured with their final layout.
// Long lists show 5 rows/cards on phones and 8 on computers, then "Show all" (the same button the capability lists use).
import H from './content/cipher-history.js?v=20261217a';
import R from './content/cipher-repairs.js?v=20261217a';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const N = innerWidth < 900 ? 5 : 8;
const skey = (s) => (/^PASSED/.test(s) ? 'passed' : /^FIX BUILT/.test(s) ? 'fix' : /^IN TEST/.test(s) ? 'test' : /^LINED UP/.test(s) ? 'lined' : 'open');
const tag = (k, t, extra = '') => `<span class="tag cs-chip cs-${k}${extra}" data-gl="tag"><i></i>${esc(t)}</span>`;   // glass badge on the dark page
const pill = (k, t) => `<span class="cs-pill cs-${k}"><i aria-hidden="true"></i>${esc(t)}</span>`;               // state chip printed on a card
// which items stay visible when the list is folded: the first of every kind first (so amber and red are never hidden), then the earliest
const keepSet = (keys, n) => { const keep = new Set(), seen = new Set(); keys.forEach((k, i) => { if (!seen.has(k)) { seen.add(k); keep.add(i); } }); for (let i = 0; keep.size < Math.min(n, keys.length) && i < keys.length; i++) keep.add(i); return keep; };
let uid = 0;
const fold = (items, keys, cls) => { const id = `cs-f${uid++}`, keep = keepSet(keys, N), more = items.length > N;
  return { id, more, list: items.map((h, i) => h(keep.has(i) || !more ? '' : ' data-more hidden', i)).join(''),
    btn: more ? `<button class="dm-btn dm-btn-dark" type="button" aria-expanded="false" aria-controls="${id}" data-all="Show all ${items.length}">Show all ${items.length}</button>` : '' }; };
const card = (cls, inner, i, hid = '') => `<div class="mini porc dm-card ${cls}"${hid} data-gl="porc" data-grow="true" data-corner="1,0" data-reach="105" data-rv="${(i % 3) * .08}">${inner}</div>`;
const sub = (t, id = '') => `<h3 class="cs-h3"${id ? ` id="${id}"` : ''} data-rv>${esc(t)}</h3>`;
const foot = (t = H.foot) => `<p class="cs-foot" data-rv>${esc(t)}</p>`;

export function history(head) {
  const G = H.gates, T = H.tests, S = H.strip;
  // 1. the story and the counts
  const counts = H.counts.map(([k, t]) => tag(k, t)).join('');
  const jump = [['History', 'cs-history'], ['Capabilities', 'cs-caps'], ['Repairs and tests', 'cs-repairs'], ['News', 'cs-news']].map(([t, id]) => `<a class="tag cs-jump" data-gl="tag" href="#${id}" data-jump="${id}">${esc(t)}</a>`).join('');
  const story = `${sub('The story')}${card('cs-narr', `<span class="no">THE STORY</span><p>${esc(H.narrative)}</p>`, 0)}<div class="cs-row" data-rv>${counts}</div>${foot()}`;
  // 2. the timeline
  const tl = fold(H.timeline.map(([d, h, t], i) => (hid) => card('cs-tc', `<span class="no">${esc(d)}</span><h3>${esc(h)}</h3><p>${esc(t)}</p>`, i, hid)), H.timeline.map(() => 'x'));
  const timeline = `${sub('Timeline')}<div class="cs-nerve" id="${tl.id}" data-nerve>${tl.list}</div>${tl.btn}${foot()}`;
  // 3. the gates around the Owner
  const gates = Array.from({ length: 14 }, (_, i) => { const a = (-90 + i * 360 / 14) * Math.PI / 180, b = G.bundles.find((x) => i + 1 >= x.at(-1)[0] && i + 1 <= x.at(-1)[1]);
    return `<span class="tag cs-gate${i < 2 ? ' cs-gf' : ''}" data-gl="tag" style="left:${(50 + 41 * Math.cos(a)).toFixed(2)}%;top:${(50 + 41 * Math.sin(a)).toFixed(2)}%" role="img" aria-label="Gate ${i + 1}${b ? ', ' + b[1] : i < 2 ? ', the foundation' : ''}">${i + 1}</span>`; }).join('');
  const gc = (cls, no, h, name, q, text, pr, ex, i) => card(cls, `<span class="no">${esc(no)}</span><h3>${esc(h)}</h3>${name ? `<p class="cs-name">${esc(name)}</p>` : ''}<p class="cs-q">${esc(q)}</p><p>${esc(text)}</p><p class="cs-pr"><b>Principle:</b> ${esc(pr)}</p><p class="cs-ex"><b>Example:</b> ${esc(ex)}</p>`, i);
  const O2 = G.owner, I1 = G.identity, bl = G.bundles.map(([n, h, g, p, q, pr, ex], i) => gc('cs-bc', `${n} \u00b7 ${g}`, h, '', q, p, pr, ex, i)).join('');
  const gl = fold(G.list.map(([n, h, b, q, x], i) => (hid) => card('cs-tc', `<span class="no">Gate ${n} \u00b7 ${esc(b)}</span><h3>${esc(h)}</h3><p class="cs-q">${esc(q)}</p><p>${esc(x)}</p>`, i, hid)), G.list.map(() => 'x'));
  const gatesHtml = `${sub('The bundles, the gates and the Owner')}<p class="cs-lead" data-rv>${esc(G.intro)}</p>
    <div class="cs-ring" data-rv role="group" aria-label="Fourteen security gates around the Owner"><div class="cs-owner mini porc" data-gl="porc" data-grow="true" data-corner="1,0" data-reach="105"><span class="no">${esc(O2.title.toUpperCase())}</span><h3>${esc(O2.name)}</h3></div>${gates}</div>
    <div class="grid3 cs-cards">${gc('cs-fc', I1.no, `Gate 1: ${I1.title}`, '', I1.q, I1.text, I1.pr, I1.ex, 0)}
    ${gc('cs-oc', O2.no, O2.title, O2.name, O2.q, O2.text, O2.pr, O2.ex, 1)}</div>
    <p class="cs-lead cs-note" data-rv>${esc(G.bundlesNote)}</p><div class="grid3 cs-cards">${bl}</div>
    ${sub('The fourteen gates')}<div class="grid3 cs-cards" id="${gl.id}">${gl.list}</div>${gl.btn}${foot()}`;
  // 4. the tests
  const A = T.first, B = T.live, O = T.owasp;
  const legend = `<div class="cs-row" data-rv>${T.legend.map(([k, t]) => tag(k, t)).join('')}</div>`;
  const meter = `<div class="cs-meter" role="img" aria-label="${esc(B.meter.map((m) => m[2]).join('. '))}">${B.meter.map(([k, n]) => `<i class="cs-m-${k}"></i>`.repeat(n)).join('')}</div>`;
  const tests = `${sub(T.h)}${legend}<div class="grid3 cs-cards">
    ${card('cs-xc', `<span class="no">${esc(A.tag)}</span><h3>${esc(A.h)}</h3><ul>${A.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul><ul class="cs-counts-l">${A.counts.map(([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`).join('')}</ul><p class="cs-small">${esc(A.foot)}</p>`, 0)}
    ${card('cs-xc', `<span class="no">${esc(B.tag)}</span><h3>${esc(B.h)}</h3><p>${esc(B.lines[0])}</p>${meter}<ul class="cs-meter-l">${B.meter.map(([k, , t]) => `<li>${pill(k, k === 'passed' ? 'Passed' : k === 'fix' ? 'Fix built' : 'Still open')} ${esc(t.replace(/^[^:]*: /, ''))}</li>`).join('')}</ul><p>${esc(B.bundles)} ${esc(B.fail)}</p>`, 1)}
    ${card('cs-xc', `<span class="no">${esc(O.tag)}</span><h3>${esc(O.h)}</h3><p>${esc(O.text)}</p>`, 2)}</div>
    <p class="cs-closing" data-rv>${esc(T.closing)}</p>${foot()}`;
  // 5. daily under development
  const strip = `<h3 class="cs-h3 cs-hd" data-rv><b class="cs-dot" aria-hidden="true"></b>${esc(S.h)}</h3><div class="cs-live" data-gl="panel" data-grow="true" data-rv><dl>${S.items.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><p class="keep">${esc(S.keep)}</p></div>${foot()}`;
  return `<section class="cs" id="cs-history" aria-label="${esc(H.title)}">${head('History', H.title, H.sub)}<div class="cs-row cs-jumprow" data-rv>${jump}</div>${story}${timeline}${gatesHtml}${tests}${strip}</section>`;
}

export function repairs(head) {
  const groups = R.groups.map((g) => { const keys = g.cards.map((c) => skey(c[3])),
    fl = fold(g.cards.map(([lab, t, x, s], i) => (hid) => card(`cs-rc cs-s-${skey(s)}`, `<span class="no">${esc(lab)}</span><h3>${esc(t)}</h3><p>${esc(x)}</p><div class="cs-chiprow">${pill(skey(s), s)}</div>`, i, hid)), keys);
    return `<div class="cs-group">${sub(g.h)}<div class="grid3 cs-cards" id="${fl.id}">${fl.list}</div>${fl.btn}</div>`; }).join('');
  const legend = `<div class="cs-row" data-rv>${[['passed', 'Passed'], ['fix', 'Fix built / not live yet'], ['test', 'In test'], ['lined', 'Lined up'], ['open', 'Still open']].map(([k, t]) => tag(k, t)).join('')}</div>`;
  return `<section class="cs" id="cs-repairs" aria-label="Repairs, fortifying and tests">${head('Repairs and tests', 'Repairs, fortifying and tests')}${legend}${groups}<p class="cs-closing" data-rv>${esc(R.closing)}</p>${foot(R.asOf)}</section>`;
}

export function wire(root = document) {
  root.querySelectorAll('[data-jump]').forEach((a) => a.addEventListener('click', (e) => {
    const t = document.getElementById(a.dataset.jump); if (!t) return; e.preventDefault();
    t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }));
}

// The growing nerve cell behind the timeline (Loy chose this concept, 15 Dec 2026): his own anatomy only (soma, one main trunk, a tendril with a pulse node to each milestone).
// It is drawn from the real card positions, grows as the page is scrolled, and shows fully grown for visitors who prefer reduced motion.
const NS = 'http://www.w3.org/2000/svg';
const mk = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
function nerve(box) {
  if (box.dataset.w) return; box.dataset.w = '1';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sc = document.getElementById('ss-scroll') || window;
  const svg = mk('svg', { class: 'cs-nsvg', 'aria-hidden': 'true' }); box.prepend(svg);
  let trunk = null, glow = null, tends = [], top = 26, span = 1;
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight, phone = W < 700, tx = phone ? 16 : W / 2, bot = H - 22, b = box.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.textContent = ''; tends = []; top = 30; span = Math.max(1, bot - top);
    let d = `M${tx} ${top}`;
    for (let y = top, k = 0; y < bot; y += 150, k++) { const y2 = Math.min(y + 150, bot), s = k % 2 ? 1 : -1; d += ` C${tx + s * 8} ${y + 52} ${tx - s * 8} ${y + 98} ${tx} ${y2}`; }
    glow = svg.appendChild(mk('path', { d, pathLength: 1, class: 'cs-trunk-g' })); trunk = svg.appendChild(mk('path', { d, pathLength: 1, class: 'cs-trunk' }));
    [...box.children].filter((c) => c.classList.contains('mini') && !c.hidden).forEach((c, i) => {
      const r = c.getBoundingClientRect(), cy = r.top - b.top + 44, right = r.left - b.left + r.width / 2 > tx, ex = right ? r.left - b.left : r.right - b.left, dir = right ? 1 : -1, dx = ex - tx, sy = cy - 30;
      const g = svg.appendChild(mk('g', { class: 'cs-tend' })), mx = tx + dx * .5, my = sy + (cy - sy) * .45;
      g.appendChild(mk('path', { d: `M${tx} ${sy} C${tx + dx * .35} ${sy - 6} ${ex - dx * .4} ${cy + 14} ${ex} ${cy}`, pathLength: 1, class: 't t1' }));
      g.appendChild(mk('path', { d: `M${mx} ${my} q${dir * 12} -16 ${dir * 30} -20`, pathLength: 1, class: 't t2' }));
      g.appendChild(mk('path', { d: `M${mx + dir * 4} ${my + 4} q${dir * 14} 10 ${dir * 32} 6`, pathLength: 1, class: 't t2' }));
      g.appendChild(mk('circle', { cx: ex, cy, r: 5, class: 'n' })); g.appendChild(mk('circle', { cx: ex, cy, r: 10, class: 'n2' }));
      tends.push({ g, y: cy });
    });
    svg.appendChild(mk('circle', { cx: tx, cy: top, r: 17, class: 'so' })); svg.appendChild(mk('circle', { cx: tx, cy: top, r: 8, class: 'so2' })); svg.appendChild(mk('circle', { cx: tx, cy: bot, r: 5, class: 'n n-end' }));
    update();
  };
  const update = () => {
    if (!trunk) return;
    const vh = sc === window ? innerHeight : sc.clientHeight, vt = sc === window ? 0 : sc.getBoundingClientRect().top, reach = vt + vh - box.getBoundingClientRect().top - vh * .16;
    const f = calm ? 1 : Math.max(0, Math.min(1, (reach - top) / span)), off = String(1 - f);
    trunk.style.strokeDashoffset = off; glow.style.strokeDashoffset = off;
    tends.forEach((t) => t.g.classList.toggle('on', calm || reach > t.y));
  };
  draw(); sc.addEventListener('scroll', update, { passive: true }); addEventListener('resize', draw);
  if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
}
let tries = 0; const find = () => { document.querySelectorAll('.cs-nerve[data-nerve]').forEach(nerve); if (++tries < 50) setTimeout(find, 400); }; find();
