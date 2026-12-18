// The Projects library: straight into the project boxes. Nine show; the rest open with one button.
// Each card opens that project's own page.
import { archive } from './archive-data.js';
import { createScrollStage } from '../engine/scrollstage.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const arrow = '<svg viewBox="0 0 16 16"><path d="M5 11L11 5M6 5h5v5"/></svg>';
const pic = (a) => `background-image:url('${a.image}');background-position:${(a.focus[0] * 100).toFixed(0)}% ${(a.focus[1] * 100).toFixed(0)}%`;
const list = [...archive].reverse();
// Loy's Einstein quote from her Wix Projects page (exact wording to be confirmed with her)
const QUOTE = 'Imagination is more important than knowledge. Knowledge is limited. Imagination encircles the world.';
const card = (a, i) => `<a class="card porc${i >= 9 ? ' more-card' : ''}" data-gl="porc" data-corner="1,0" data-reach="150" data-rv="${(i % 3) * .08}" href="${a.href}">
  <div class="pic" style="${pic(a)}"></div>
  <div class="in"><p class="label">${esc(a.title)}</p><h3>${esc(a.hook)}</h3>
    <div class="figs"><div><span class="num">${a.slides || 'Article'}</span><small>${a.slides ? 'slides' : 'on Medium'}</small></div><div><span class="num">${a.id === 'traffic' ? 'Video' : a.slides ? 'PDF' : 'Read'}</span><small>${a.id === 'traffic' ? 'demo and PDF' : a.slides ? 'full presentation' : 'about CIPHER'}</small></div></div></div></a>`;
document.getElementById('page').innerHTML = `
  <div id="wave" class="wave-zone" aria-hidden="true"></div>
  <h1 class="lib-h" data-words data-rv=".1">Projects</h1>
  <h2 class="sr-only">All projects</h2>
  <div class="grid3" id="grid">${list.map(card).join('')}</div>
  <section id="floor" class="floor">
    <div style="text-align:center;padding-top:44px" data-rv><a class="btn" data-gl="btn2" data-dark="true" href="#" id="show">More projects</a></div>
    <blockquote class="quote final einstein" data-gl="panel" data-sel="true" data-rv><span class="q">“</span><p data-words>${QUOTE}</p><cite>Albert Einstein</cite></blockquote>
    <footer class="foot"><span>© 2026 Mildred Owens · All rights reserved.</span><span>CyberTrails</span></footer>
  </section>`;
document.getElementById('show').onclick = (e) => { e.preventDefault(); document.getElementById('grid').classList.add('all'); e.currentTarget.parentElement.style.display = 'none'; };
createScrollStage({ canvas: document.getElementById('ss-gl'), field: { kind: 'edges' } }).catch((e) => console.error(e));
