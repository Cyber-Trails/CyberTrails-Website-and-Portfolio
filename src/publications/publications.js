// Publications (Loy, 2026-11-13): the Kindle reader. Story list down the left, one story open in the reading panel on the right,
// read in full on the site (she removed the Medium paywall). Each story ends with "More like this on Medium" and a request to
// follow and clap, linked to that exact article. Everything else is as approved: Portfolio-blue stage, pearl liquid-glass
// cards that float with sapphire shadows, dark-blue text, kickers, her covers.
// Content: ./publications-data.js (list) + assets/publications/<cover>/article.html (full text from her Medium feed).
import { stories, MEDIUM } from './publications-data.js';
import { createScrollStage } from '../engine/scrollstage.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const arrow = '<svg viewBox="0 0 16 16"><path d="M5 11L11 5M6 5h5v5"/></svg>';
const out = (u) => `href="${u}" target="_blank" rel="noopener"`;
const cov = (s) => `assets/publications/${s.cover}.jpg`;

const item = (s) => `<li><a class="kr-item" href="#${s.cover}" data-id="${s.cover}">
  <img src="${cov(s)}" width="${s.size[0]}" height="${s.size[1]}" alt="" loading="lazy">
  <span class="t">${s.kicker ? `<span class="kick">${esc(s.kicker)}</span>` : ''}<span class="h">${esc(s.title)}</span><time datetime="${s.date}">${s.when}</time></span></a></li>`;

document.getElementById('page').innerHTML = `
  <div id="wave" class="wave-zone" aria-hidden="true"></div>
  <header class="pub-head">
    <div class="pub-tools">
      <button type="button" class="pub-lv" id="pub-lv" aria-expanded="false" aria-controls="pub-lv-menu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12"/></svg>List view</button>
      <ol class="pub-lv-menu" id="pub-lv-menu" aria-label="All story titles" hidden>${stories.map((s) => `<li><a href="#${s.cover}">${esc(s.title)}<time datetime="${s.date}">${s.when}</time></a></li>`).join('')}</ol>
    </div>
    <h1 class="lib-h" data-words data-rv=".1">Publications</h1>
    <p data-rv=".2">${stories.length} stories on security, AI and the road into cybersecurity. Choose a story and read it here.</p>
  </header>
  <section class="kr">
    <aside class="kr-list pearl" data-gl="porc" data-pearl="true" data-float data-rv=".2" aria-label="All stories">
      <p class="label">All stories · ${stories.length}</p>
      <ol>${stories.map(item).join('')}</ol>
    </aside>
    <article class="kr-read pearl" id="reader" data-gl="porc" data-pearl="true" data-float data-rv=".3" aria-live="polite"></article>
  </section>
  <section id="floor" class="floor">
    <div class="quote final pub-follow" data-gl="panel" data-sel="true" data-rv>
      <p data-words>Every story lives on Medium. Follow CyberTrails there for the next one.</p>
      <div class="acts"><a class="btn" data-gl="btn" ${out(MEDIUM)}>Follow on Medium ${arrow}</a></div>
    </div>
    <footer class="foot"><span>© 2026 Mildred Owens · All rights reserved.</span><span>CyberTrails</span></footer>
  </section>`;

// List view: a button (upper right) that opens a dropdown of every story title; choosing one opens it in the reader.
{
  const btn = document.getElementById('pub-lv'), menu = document.getElementById('pub-lv-menu');
  const set = (on) => { menu.hidden = !on; btn.setAttribute('aria-expanded', String(on)); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); set(menu.hidden); });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', (e) => { if (!menu.hidden && !e.target.closest('.pub-tools')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
}
const reader = document.getElementById('reader'), cache = {};
async function open(id, scroll) {
  const s = stories.find((x) => x.cover === id) || stories[0];
  document.querySelectorAll('.kr-item').forEach((a) => a.toggleAttribute('aria-current', a.dataset.id === s.cover));
  const cur = document.querySelector('.kr-item[aria-current]'), list = document.querySelector('.kr-list');   // keep the open story visible in the list
  if (cur) list.scrollTop = Math.max(0, cur.offsetTop - list.clientHeight / 2 + cur.offsetHeight / 2);
  document.title = `${s.title} · Mildred Owens`;
  const body = cache[s.cover] ??= await fetch(s.full).then((r) => r.text()).catch(() => '');
  reader.innerHTML = `
    <figure class="kr-cover"><img src="${cov(s)}" width="${s.size[0]}" height="${s.size[1]}" alt="">${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ''}</figure>
    ${s.kicker ? `<p class="kick">${esc(s.kicker)}</p>` : ''}
    <h2>${esc(s.title)}</h2>
    <p class="by">Mildred Owens · <time datetime="${s.date}">${s.when}</time></p>
    <div class="kr-body">${body || `<p>This story could not load here. <a ${out(s.url)}>Read it on Medium</a>.</p>`}</div>
    <div class="kr-end">
      <p class="h">More like this on Medium</p>
      <p>Please follow CyberTrails and give this story a clap. It helps more people find it.</p>
      <div class="acts"><a class="btn kb" ${out(s.url)}>Clap for this story on Medium ${arrow}</a><a class="btn kb2" ${out(MEDIUM)}>Follow CyberTrails</a></div>
    </div>`;
  if (scroll) { const sc = document.getElementById('ss-scroll'); sc.scrollTo({ top: sc.scrollTop + reader.getBoundingClientRect().top - 110, behavior: 'smooth' }); }
}
addEventListener('hashchange', () => open(location.hash.slice(1), true));
open(location.hash.slice(1), false);

// Kinematics: each card floats like CIPHER (idle drift, weighted scroll lag, cursor sway) with its soft sapphire shadow.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const sc = document.getElementById('ss-scroll'), cards = [...document.querySelectorAll('[data-float]')];
  const st = cards.map((el, i) => ({ el, x: 0, y: 0, vx: 0, vy: 0, ph: i * 1.7, sp: .55 + (i % 4) * .07 }));
  let last = sc.scrollTop, vel = 0, mx = innerWidth / 2, prev = performance.now();
  addEventListener('pointermove', (e) => { mx = e.clientX; });
  (function step(now) {
    const dt = Math.min(.05, (now - prev) / 1000) || .016; prev = now;
    const top = sc.scrollTop; vel += ((top - last) / dt - vel) * Math.min(1, dt * 10); last = top;
    const lag = Math.max(-26, Math.min(26, -vel * .03)), t = now / 1000;
    st.forEach((c) => {
      const tyy = Math.sin(t * c.sp + c.ph) * 5 + lag, txx = Math.sin(t * c.sp * .7 + c.ph * 2) * 2 + (mx / innerWidth - .5) * 6;
      c.vy += ((tyy - c.y) * 70 - c.vy * 11) * dt; c.y += c.vy * dt;
      c.vx += ((txx - c.x) * 50 - c.vx * 10) * dt; c.x += c.vx * dt;
      c.el.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0)`;
      const lift = Math.max(-1, Math.min(1, -c.y / 12)), ox = 26 - c.x * .6, oy = 42 - c.y * .6 + lift * 8;
      c.el.style.boxShadow = `${ox.toFixed(1)}px ${oy.toFixed(1)}px ${(120 + lift * 30).toFixed(0)}px 10px rgba(1, 14, 52, ${(.72 - lift * .14).toFixed(3)}), ${(ox * .3).toFixed(1)}px ${(oy * .35).toFixed(1)}px 34px rgba(2, 18, 60, .4), 0 0 90px 6px rgba(40, 120, 255, .10)`; });
    requestAnimationFrame(step);
  })(performance.now());
}
createScrollStage({ canvas: document.getElementById('ss-gl'), field: { kind: 'edges' }, sky: 'portfolio' }).catch((e) => console.error(e));
