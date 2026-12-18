// Videos (CW5, Loy 2026-12-04): every public video from the CyberTrails YouTube channel, grouped by topic, on the same
// living stage as the CIPHER and Projects pages. The list lives in videos-data.js (one line per video, easy to edit).
import { createScrollStage } from '../engine/scrollstage.js';
import { TOPICS, byTopic, card } from './videos-cards.js';
import { CHANNEL } from './videos-data.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const arrow = '<svg viewBox="0 0 16 16"><path d="M5 11L11 5M6 5h5v5"/></svg>';
const topics = TOPICS.map((t) => ({ ...t, list: byTopic(t.id) })).filter((t) => t.list.length);
const count = (n) => `${n} ${n === 1 ? 'video' : 'videos'}`;

const section = (t) => {
  const long = t.list.filter((v) => v.kind !== 'short'), short = t.list.filter((v) => v.kind === 'short');
  return `<section class="vd-sec" id="${t.id}" aria-labelledby="vd-h-${t.id}">
    <div class="sec-head"><div data-rv><span class="tag" data-gl="tag"><i></i>${count(t.list.length)}</span><h2 id="vd-h-${t.id}" data-words>${esc(t.name)}</h2></div><p data-rv=".2">${esc(t.about)}</p></div>
    ${long.length ? `<div class="vd-grid vd-g-long">${long.map((v, i) => card(v, (i % 3) * .08)).join('')}</div>` : ''}
    ${short.length ? `<div class="vd-grid vd-g-short">${short.map((v, i) => card(v, (i % 5) * .06)).join('')}</div>` : ''}
  </section>`;
};

document.getElementById('page').innerHTML = `
  <section class="hero tight vd-hero">
    <div data-rv=".1" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><span class="tag" data-gl="tag">YouTube</span><span class="tag" data-gl="tag">CyberTrails</span></div>
    <h1 data-words data-rv=".2">Videos</h1>
    <p data-rv=".45">Short lessons and walkthroughs from my channel: the security rules CIPHER runs on, how I test him, and how a secure AI system is built.</p>
    <div class="acts" data-rv=".6"><a class="btn" data-gl="btn" href="${CHANNEL}" target="_blank" rel="noopener">Open the channel on YouTube ${arrow}</a></div>
  </section>
  <nav class="vd-chips" aria-label="Video topics" data-rv=".7">${topics.map((t) => `<a class="tag" data-gl="tag" href="#${t.id}">${esc(t.name)}<b>${t.list.length}</b></a>`).join('')}</nav>
  ${topics.map(section).join('\n')}
  <p class="vd-note" data-rv>Videos play from YouTube's privacy-enhanced player, which loads only when you press play.</p>
  <section id="floor" class="floor"></section>
  <footer class="foot"><span>© 2026 Mildred Owens · All rights reserved.</span><span>CyberTrails</span></footer>`;

// topic chips: glide to the section inside the page's scroller and keep the address shareable (videos.html#owasp)
const sc = document.getElementById('ss-scroll');
const go = (id, smooth) => { const el = document.getElementById(id); if (!el) return;
  sc.scrollTo({ top: el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 90, behavior: smooth ? 'smooth' : 'auto' }); };
document.querySelector('.vd-chips').addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  e.preventDefault(); const id = a.getAttribute('href').slice(1);
  history.replaceState(null, '', '#' + id); go(id, !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const h = document.getElementById('vd-h-' + id); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
});

createScrollStage({ canvas: document.getElementById('ss-gl'), field: { kind: 'edges' }, light: [793, 120] }).catch((e) => console.error(e));
// arriving with a topic in the address (e.g. from the CIPHER page): open at that section once the page has laid out
if (location.hash.length > 1) requestAnimationFrame(() => requestAnimationFrame(() => go(decodeURIComponent(location.hash.slice(1)), false)));
