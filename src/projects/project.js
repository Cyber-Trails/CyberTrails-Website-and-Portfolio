// A project's own page, built from the project's PDF: headline, figures, then the project's own sections (the problem in its
// own words, what was built, how it works, what was found), the takeaway, every slide and the PDF itself.
// Each page names its project: <body data-project="linux">; the content lives in content/<id>.js.
import { byKey } from './archive-data.js';
import { createScrollStage } from '../engine/scrollstage.js';
import { attachCipherClip } from '../portfolio/cipher-clip.js';
const ID = document.body.dataset.project || 'tech460';
const C = (await import(`./content/${ID}.js${ID === "cipher" ? "?v=20261217b" : ""}`)).default;
document.title = `${C.title} · Mildred Owens`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const arrow = '<svg viewBox="0 0 16 16"><path d="M5 11L11 5M6 5h5v5"/></svg>', next = '<svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const head = (tag, h, p = '') => `<div class="sec-head"><div data-rv><span class="tag" data-gl="tag"><i></i>${tag}</span><h2 data-words>${h}</h2></div>${p ? `<p data-rv=".2">${p}</p>` : ''}</div>`;
const N = C.slides, slide = (i) => `assets/portfolio/decks/${C.id}/${String(i).padStart(2, '0')}.webp`;
const more = (C.more || ['ciphlet', 'traffic', 'sec290', 'tech460', 'cloud']).filter((k) => k !== C.id).slice(0, ID === 'cipher' ? 4 : 3).map((k) => byKey[k]);
const PDF = C.pdf || `assets/portfolio/${C.id}/${C.id}.pdf`;
const WM = innerWidth < 900 ? 'v' : 'h';   // phones stack the steps, so their wires run down instead of across
const mini = (h, p, i, n, cols) => `<div class="mini porc" data-gl="porc" data-corner="1,0" data-reach="105" data-rv="${(i % cols) * .08}">${n ? `<span class="no">${String(i + 1).padStart(2, '0')}</span>` : ''}<h3>${esc(h)}</h3>${Array.isArray(p) ? `<ul>${p.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(p)}</p>`}</div>`;
let wid = 0;
const BLOCK = {
  head: (b) => head(b.tag, b.h, b.p),
  quote: (b) => `<blockquote class="quote" data-gl="panel" data-rv><span class="q">“</span><p>${esc(b.text)}</p>${b.cite ? `<cite>${esc(b.cite)}</cite>` : ''}</blockquote>`,
  minis: (b) => `${b.label ? `<h2 class="sr-only">${esc(b.label)}</h2>` : ''}<div class="grid${b.cols || 2}">${b.items.map(([h, p], i) => mini(h, p, i, b.num !== false, b.cols || 2)).join('')}</div>`,
  strip: (b) => `<div class="strip" data-rv>${b.items.map(([l, n, x]) => `<div><span class="label">${esc(l)}</span><span class="num">${esc(n)}</span><small class="sub">${esc(x)}</small></div>`).join('')}</div>`,
  steps: (b) => { const k = wid++, n = b.items.length; return `<div class="phases" style="grid-template-columns:repeat(${n}, 1fr)" data-rv data-wires='${JSON.stringify(b.items.slice(0, -1).map((_, i) => [`w${k}p${i}`, `w${k}p${i + 1}`, WM]))}'>${b.items.map((p, i) => `<div class="phase" id="w${k}p${i}" data-gl="panel"><span class="no">${String(i + 1).padStart(2, '0')}</span><b>${esc(Array.isArray(p) ? p[0] : p)}</b>${Array.isArray(p) ? `<span class="sub">${esc(p[1])}</span>` : ''}</div>`).join('')}</div>`; },
  chain: (b) => `<div class="chain" data-rv>${b.items.map((v, i) => `<span class="tag" data-gl="tag">${esc(v)}</span>${i < b.items.length - 1 ? '<span class="to">→</span>' : ''}`).join('')}</div>`,
  video: (b) => `<div class="deck" data-gl="frame" data-rv><video class="pic" src="${b.src}"${b.poster ? ` poster="${b.poster}"` : ''} controls playsinline preload="none" style="display:block;width:100%;height:auto;aspect-ratio:16 / 9;object-fit:contain;background:#000"></video></div>${b.caption ? `<p class="vid-cap" data-rv>${esc(b.caption)}</p>` : ''}`,
  html: (b) => b.html,
};
const legacy = (C) => [   // TECH460's original sections, unchanged
  { t: 'html', html: `${head('The problem', 'What had to be solved')}
  <blockquote class="quote" data-gl="panel" data-rv><span class="q">“</span><p>${esc(C.problem)}</p><cite>Problem statement · solution-neutral by design</cite></blockquote>
  <div class="grid2">${C.areas.map(([h, p], i) => `<div class="mini porc" data-gl="porc" data-corner="1,0" data-reach="105" data-rv="${(i % 2) * .08}"><span class="no">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>

  ${head('The decision', 'Two architectures, one matrix', 'Each alternative was scored on seven weighted criteria, from 1 (weak fit) to 5 (strong fit).')}
  <div class="grid2">${C.alternatives.map(([k, h, p, s], i) => `<div class="mini alt porc${i ? ' win' : ''}" data-gl="porc" data-corner="1,0" data-reach="105" ${i ? 'data-sel="true"' : ''} data-rv="${i * .1}"><span class="label">${esc(k)}</span><h3>${esc(h)}</h3><p>${esc(p)}</p><span class="num big">${s}<small>/100</small></span></div>`).join('')}</div>
  <div class="matrix" data-gl="panel" data-rv>${C.matrix.map(([c, w, a, b]) => `<div class="mrow"><span class="c">${esc(c)}<small>${w}%</small></span>
    <span class="bars"><i class="b1" style="width:${a * 20}%"></i><i class="b2" style="width:${b * 20}%"></i></span><span class="s">${a} · <b>${b}</b></span></div>`).join('')}
    <div class="legend"><span><i class="b1"></i>Enterprise PACS</span><span><i class="b2"></i>IoT-first open architecture</span></div></div>

  ${head('The design', 'How a door decision travels', 'High-level design of the recommended architecture, drawn live: each credential moves from the reader to central management.')}
  <div class="flow" data-rv data-wires='${JSON.stringify([...C.flow.slice(0, -1).map((_, i) => [`f${i}`, `f${i + 1}`, WM]), ...(innerWidth < 900 ? [] : [['s0', 'f2', 'v'], ['f4', 's1', 'v']])])}'>
    <div class="frow">${C.flow.map(([h, p], i) => `<div class="node" id="f${i}" data-gl="panel"><b>${esc(h)}</b><span>${esc(p)}</span></div>`).join('')}</div>
    <div class="frow side">${C.flowSide.map(([h, p], i) => `<div class="node" id="s${i}" data-gl="panel"><b>${esc(h)}</b><span>${esc(p)}</span></div>`).join('')}</div>
    <p class="note">${esc(C.flowNote)}</p></div>

  ${head('The plan', 'Twenty weeks, six phases', 'A two-level work breakdown structure; every requirement is validated before production deployment.')}
  <div class="phases" data-rv data-wires='${JSON.stringify(C.phases.slice(0, -1).map((_, i) => [`p${i}`, `p${i + 1}`, WM]))}'>${C.phases.map((p, i) => `<div class="phase" id="p${i}" data-gl="panel"><span class="no">0${i + 1}</span><b>${esc(p)}</b></div>`).join('')}</div>
  <div class="chain" data-rv>${C.validation.map((v, i) => `<span class="tag" data-gl="tag">${esc(v)}</span>${i < C.validation.length - 1 ? '<span class="to">→</span>' : ''}`).join('')}</div>

  ${head('After launch', 'A cycle that keeps improving')}
  <div class="grid3 cyc">${C.cycle.map(([h, p], i) => `<div class="mini porc" data-gl="porc" data-corner="1,0" data-reach="105" data-rv="${(i % 3) * .08}"><span class="no">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>

  ${head('Responsibility', 'Legal, ethical and cultural')}
  <div class="grid3">${C.ethics.map(([h, l], i) => `<div class="mini porc" data-gl="porc" data-corner="1,0" data-reach="105" data-rv="${i * .08}"><h3>${esc(h)}</h3><ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>` }];
// CIPHER's page: the three-column domain cards become the full domains section (intro, marked lists, registry), CW4
const DOM = ID === 'cipher' ? await import('./domains.js?v=20261215b') : null;
const ST = ID === 'cipher' ? await import('./cipher-story.js?v=20261217a') : null;   // CIPHER: the history, the gates and the repairs-and-tests cards
const NOW = ID === 'cipher' ? (await import('./content/cipher-now.js?v=20261215b')).default : null;   // CIPHER: "Building now" / "Testing now" glass cards
const STAGE = { 'MILESTONE': 3, 'NOW TESTING': 1, 'IN THE MAKING': 0, 'COMING NEXT': -1 }, STEPS = ['Building', 'Testing', 'Approved', 'Live'];
const nowCard = (x, i) => { const cur = STAGE[x.l] ?? -1; return `<div class="mini now porc" data-gl="porc" data-corner="1,0" data-reach="105" data-rv="${(i % 4) * .08}"><span class="no"><b class="dot"></b>${esc(x.l)}</span><h3>${esc(x.t)}</h3><p>${esc(x.c)}</p><div class="rail" role="img" aria-label="${cur < 0 ? 'Planned' : 'Stage: ' + STEPS[cur]}">${STEPS.map((s, k) => `<span class="${k < cur ? 'done' : k === cur ? 'cur' : ''}">${s}</span>`).join('')}</div></div>`; };
const NOWHTML = NOW && NOW.cards && NOW.cards.length ? `<div id="cs-news">${head('CIPHER news', 'What is happening with CIPHER', 'Honest and current: what is done, what is on the test bench, what is being made and what comes next.')}<div class="gridnow">${NOW.cards.map(nowCard).join('')}</div></div>` : '';
// CIPHER (Loy, 16 Dec): after his video come the presentation (when her slides arrive: assets/portfolio/decks/cipher/NN.webp and presentation: N in content/cipher.js), then her statement, then the three domains; everything after that stays as it was
const PN = ID === 'cipher' ? (C.presentation || 0) : 0, pslide = (i) => `assets/portfolio/decks/cipher/${String(i).padStart(2, '0')}.webp`;
const PRES = PN ? `<div id="cs-deck">${head('Presentation', 'CIPHER in slides')}<div class="deck top" data-gl="frame" data-rv><div class="pic" id="pres-pic" style="background-image:url('${pslide(1)}')"></div></div>
  <div class="deck-ctl" data-rv><a class="arrow" data-gl="round" href="#" role="button" aria-label="Previous slide" id="pres-prev" style="transform:scaleX(-1)">${next}</a><span class="count" id="pres-n" aria-live="polite">01 / ${PN}</span><a class="arrow" data-gl="round" href="#" role="button" aria-label="Next slide" id="pres-next">${next}</a></div></div>` : '';
const ROLE = ID === 'cipher' && C.role ? `<div id="cs-role">${head('In my words', C.role.title)}<div class="mini porc cs-narr cs-role" data-gl="porc" data-grow="true" data-corner="1,0" data-reach="105" data-rv><span class="no">MILDRED OWENS</span>${C.role.paras.map((t) => `<p>${esc(t)}</p>`).join('')}</div></div>` : '';
const blocks = ST   // CIPHER: presentation, her statement, the capabilities, then the history, the repairs and tests, his governance and test videos
  ? `${PRES}${ROLE}<div id="cs-caps">${DOM.html(head)}</div>${ST.history(head)}${ST.repairs(head)}\n${(C.blocks || []).filter((b) => !(b.t === 'minis' && b.cols === 3)).map((b) => BLOCK[b.t](b)).join('\n')}`
  : (C.blocks || legacy(C)).map((b) => (DOM && b.t === 'minis' && b.cols === 3 ? DOM.html(head) : BLOCK[b.t](b))).join('\n');
const TEXT = `${C.sub && !C.subFirst ? `<p class="sub" data-rv=".45">${esc(C.sub)}</p>` : ''}<p${C.subFirst ? ' class="lede1"' : ''} data-rv=".6">${esc(C.lede)}</p>${C.lede2 ? `<p class="lede2" data-rv=".65">${esc(C.lede2)}</p>` : ''}`;   // the page's opening words; CIPHER's come under his video
const ACTS = `<div class="acts" data-rv=".75">${C.pdf === false ? '' : `<a class="btn" data-gl="btn" href="${PDF}" target="_blank" rel="noopener">Open the PDF ${arrow}</a>`}${C.deep ? `<a class="btn" data-gl="btn2" href="project-${C.id}-deep.html">Deep dive ${arrow}</a>` : ''}${(C.links || []).map(([t, h]) => `<a class="btn" data-gl="btn" href="${h}" target="_blank" rel="noopener">${esc(t)} ${arrow}</a>`).join('')}<a class="btn" data-gl="btn2" href="projects.html">All projects</a></div>`;   // the page's buttons; CIPHER's sit under his video (Loy, 2026-11-14)
document.getElementById('page').innerHTML = `
  <div class="nm" data-nm="tl" aria-hidden="true"></div><div class="nm" data-nm="tr" aria-hidden="true"></div><div class="nm" data-nm="mid" aria-hidden="true"></div>
  <section class="hero${C.tight ? ' tight' : ''}">
    <div data-rv=".1" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${C.tags.map((t) => `<span class="tag" data-gl="tag">${esc(t)}</span>`).join('')}</div>
    <h1 data-words data-rv=".2" style="max-width:1040px">${esc(C.title)}</h1>
    ${C.subFirst && C.sub ? `<p class="sub one" data-rv=".3">${esc(C.sub)}</p>` : ''}${C.videoFirst ? '' : TEXT}
    ${C.actsBelow ? '' : ACTS}
  </section>
  ${N ? `<div class="deck top" data-gl="frame" data-rv=".2"><div class="pic" id="deck-pic" style="background-image:url('${slide(1)}')"></div></div>
  <div class="deck-ctl" data-rv=".3"><a class="arrow" data-gl="round" href="#" role="button" aria-label="Previous slide" id="deck-prev" style="transform:scaleX(-1)">${next}</a><span class="count" id="deck-n" aria-live="polite">01 / ${N}</span><a class="arrow" data-gl="round" href="#" role="button" aria-label="Next slide" id="deck-next">${next}</a></div>`
    : C.video ? `<div class="cover cipher-video" data-gl="frame" data-rv=".2">${C.video.youtube ? `<button class="yt-poster" type="button" data-yt="${C.video.youtube}" aria-label="Play the CIPHER Identity video" style="background-image:url('${C.video.poster}')"><span class="yt-play" aria-hidden="true"></span></button>` : `<video controls playsinline preload="metadata" poster="${C.video.poster}"><source src="${C.video.src}" type="video/mp4">Your browser cannot play this video.</video>`}</div>${C.videoFirst ? `<section class="hero after">${TEXT}</section>` : ''}${C.actsBelow ? `<div class="acts under" data-rv=".3">${ACTS.replace(/^<div class="acts" data-rv="\.75">|<\/div>$/g, '')}</div>` : ''}${C.me ? `<div class="cm-wrap"><div class="deck" data-gl="frame" data-rv><img class="pic" src="${C.me.src}" alt="${esc(C.me.alt)}" width="1672" height="941" decoding="async" style="display:block;width:100%;height:auto;aspect-ratio:16 / 9;object-fit:cover"></div><p class="vid-cap" data-rv>${esc(C.me.caption)}</p>${C.me.note ? `<p class="vid-cap" data-rv>${esc(C.me.note)}</p>` : ''}</div>` : ''}`
    : C.id === 'cipher' ? `<div class="cover cipher-cover" data-gl="frame" data-rv=".2"><div class="pic" id="cipher-shot" style="background-image:url('assets/portfolio/cipher/cipher-poster.webp')"></div></div>`
    : `<div class="cover" data-gl="frame" data-rv=".2"><div class="pic" style="background-image:url('${C.cover || byKey[C.id].image}');background-size:${C.cover ? 'cover' : (byKey[C.id].fit || 'cover')};background-position:${C.cover ? 'center' : byKey[C.id].focus.map((v) => (v * 100).toFixed(0) + '%').join(' ')}"></div></div>`}
  ${C.figures.length ? '' : '<!-- no figures -->'}<div class="strip" data-rv${C.figures.length ? '' : ' hidden'}>${C.figures.map(([l, n, s]) => `<div><span class="label">${esc(l)}</span><span class="num">${esc(n)}</span><small class="sub">${esc(s)}</small></div>`).join('')}</div>

  ${blocks}

  <blockquote class="quote final" data-gl="panel" data-sel="true" data-rv><span class="q">“</span><p>${esc(C.takeaway)}</p><cite>${esc(C.takeawayCite || 'Final takeaway')}</cite></blockquote>

  ${NOWHTML}
  ${head('More projects', 'Keep exploring')}
  <div class="grid3${more.length > 3 ? ' grid4' : ''}">${more.map((m) => `<a class="card porc" data-gl="porc" data-corner="1,0" data-rv href="${m.href}"><div class="pic" style="background-image:url('${m.image}')"></div>
    <div class="in"><p class="label">${esc(m.title)}</p><h3>${esc(m.hook)}</h3></div></a>`).join('')}</div>
  <section id="floor" class="floor"></section>
  <footer class="foot"><span>© 2026 Mildred Owens · All rights reserved.</span><span>CyberTrails</span></footer>`;
if (N) { let i = 1; const show = () => { document.getElementById('deck-pic').style.backgroundImage = `url('${slide(i)}')`; document.getElementById('deck-n').textContent = `${String(i).padStart(2, '0')} / ${N}`; };
document.getElementById('deck-prev').onclick = (e) => { e.preventDefault(); i = i > 1 ? i - 1 : N; show(); };
document.getElementById('deck-next').onclick = (e) => { e.preventDefault(); i = i < N ? i + 1 : 1; show(); }; }
if (PN) { let k = 1; const sh = () => { document.getElementById('pres-pic').style.backgroundImage = `url('${pslide(k)}')`; document.getElementById('pres-n').textContent = `${String(k).padStart(2, '0')} / ${PN}`; };
document.getElementById('pres-prev').onclick = (e) => { e.preventDefault(); k = k > 1 ? k - 1 : PN; sh(); };
document.getElementById('pres-next').onclick = (e) => { e.preventDefault(); k = k < PN ? k + 1 : 1; sh(); }; }
DOM?.wire();
ST?.wire();
createScrollStage({ canvas: document.getElementById('ss-gl'), field: { kind: 'edges' }, light: [793, 120] }).catch((e) => console.error(e));
// CIPHER's page: his approved idle clip plays in the glass frame, as on the Portfolio
{ const shot = document.getElementById('cipher-shot'); if (shot) attachCipherClip(shot, { focus: byKey.cipher.focus || [0.5, 0.3], reduced: matchMedia('(prefers-reduced-motion: reduce)').matches }).setActive(true); }

// YouTube privacy-enhanced player: nothing loads until the reader taps the poster (fast on phones)
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('.yt-poster'); if (!b) return;
  const f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0&playsinline=1';
  f.title = 'CIPHER Identity video'; f.allow = 'autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture'; f.allowFullscreen = true;
  f.setAttribute('loading', 'lazy'); b.replaceWith(f);
});
