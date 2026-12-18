// A project's deep dive: the full story of the project, written to be read: what it was, the key ideas explained simply,
// how the decisions were made, what went wrong and what it taught. Each page names its project: <body data-deep="tech460">.
import { byKey } from './archive-data.js';
import { createScrollStage } from '../engine/scrollstage.js';
const ID = document.body.dataset.deep, D = (await import(`./deep/${ID}.js`)).default, P = byKey[ID];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const arrow = '<svg viewBox="0 0 16 16"><path d="M5 11L11 5M6 5h5v5"/></svg>', back = '<svg viewBox="0 0 16 16"><path d="M13 8H3M7 4L3 8l4 4"/></svg>';
document.title = `Deep dive · ${D.title} · Mildred Owens`;
const sec = (s) => `<div class="sec-head"><div data-rv><span class="tag" data-gl="tag"><i></i>${esc(s.tag)}</span><h2 data-words>${esc(s.h)}</h2></div></div>
  ${s.p ? `<div class="read" data-gl="panel" data-rv>${s.p.map((x) => `<p>${esc(x)}</p>`).join('')}</div>` : ''}
  ${s.terms ? `<div class="grid2">${s.terms.map(([h, p], i) => `<div class="mini porc" data-gl="porc" data-corner="1,0" data-reach="105" data-rv="${(i % 2) * .08}"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>` : ''}`;
document.getElementById('page').innerHTML = `
  <section class="hero">
    <div data-rv=".1"><span class="tag" data-gl="tag">Deep dive</span></div>
    <h1 data-words data-rv=".2" style="font-size:58px;max-width:1040px">${esc(D.title)}</h1>
    <p data-rv=".6">${esc(D.lede)}</p>
    <div class="acts" data-rv=".75"><a class="btn" data-gl="btn2" href="${P.href}">${back} Back to the project</a><a class="btn" data-gl="btn" href="assets/portfolio/${ID}/${ID}.pdf" target="_blank" rel="noopener">Open the PDF ${arrow}</a></div>
  </section>
  ${D.sections.map(sec).join('\n')}
  <div class="acts end" data-rv><a class="btn" data-gl="btn2" href="${P.href}">${back} Back to the project</a><a class="btn" data-gl="btn2" href="projects.html">All projects</a></div>
  <section id="floor" class="floor"><footer class="foot"><span>© 2026 Mildred Owens · All rights reserved.</span><span>CyberTrails</span></footer></section>`;
createScrollStage({ canvas: document.getElementById('ss-gl'), field: { kind: 'edges' }, light: [793, 120] }).catch((e) => console.error(e));
