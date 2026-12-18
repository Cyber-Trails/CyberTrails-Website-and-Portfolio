// Publications: the markup for the reader, the cards and the topic list. Pure functions, no page access, so the same code
// writes the pages that search engines read (made with the build script) and the reader swaps in the browser.
import { CATS, META, pageOf } from './publications-meta.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const catOf = (s) => CATS.find((c) => c.id === META[s.cover].cat);
const cover = (s) => `assets/publications/${s.cover}-cover.webp`;
const card = (s) => `assets/publications/${s.cover}-card.webp`;
const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11L11 5M6 5h5v5"/></svg>';

/* newest first by date (a tie keeps the data order) */
export const order = (a) => [...a].sort((x, y) => (x.date < y.date ? 1 : x.date > y.date ? -1 : 0));

export const tagsHTML = (s) => !META[s.cover].tags.length ? '' : `<ul class="pb-tags" aria-label="Topics">${META[s.cover].tags.map((t) => `<li>#${esc(t)}</li>`).join('')}</ul>`;

/* the reader: cover, topic, title, date, the story as published, and a Medium button */
export const readerHTML = (s, body) => `
  <div class="pb-side">
    <figure class="pb-cover"><img src="${cover(s)}" alt="" width="${s.size[0] > 1100 ? 1100 : s.size[0]}" height="${Math.round(Math.min(s.size[0], 1100) * s.size[1] / s.size[0])}" decoding="async"></figure>
    <p class="pb-cat">${esc(catOf(s).name)}</p>
    <h1 class="pb-h" id="pb-title">${esc(s.title)}</h1>
    <p class="pb-by">Mildred Owens · <time datetime="${s.date}">${s.when}</time></p>
    ${s.kicker ? `<p class="pb-kick">${esc(s.kicker)}</p>` : ''}
    ${tagsHTML(s)}
    <a class="gp pb-med" href="${s.url}" target="_blank" rel="noopener">Read on Medium ${arrow}</a>
  </div>
  <div class="pb-body" id="pb-body" tabindex="0" role="region" aria-label="${esc(s.title)}, article text">${body}
    <div class="pb-end"><p>This story is on Medium. Please follow CyberTrails there and give it a clap.</p><a class="gp pb-med" href="${s.url}" target="_blank" rel="noopener">Read on Medium ${arrow}</a></div>
  </div>`;

/* a card in the sliding row */
export const cardHTML = (s, clone) => `<li><a class="pb-card" href="${pageOf(s.cover)}" data-id="${s.cover}"${clone ? ' tabindex="-1" aria-hidden="true"' : ''}>
  <span class="pb-ci"><img src="${card(s)}" alt="" width="520" height="${Math.round(520 * s.size[1] / s.size[0])}" loading="lazy" decoding="async"></span>
  <span class="pb-ct"><span class="pb-ck">${esc(catOf(s).name)}</span><span class="pb-cn">${esc(s.title)}</span><time datetime="${s.date}">${s.when}</time></span></a></li>`;

/* the topic list: rectangles laid out like the Portfolio list */
export const listHTML = (stories) => CATS.map((c) => {
  const items = order(stories).filter((s) => META[s.cover].cat === c.id);
  if (!items.length) return '';
  return `<section class="pb-group" aria-labelledby="pb-g-${c.id}"><h3 id="pb-g-${c.id}">${esc(c.name)}</h3><p class="pb-gs">${esc(c.blurb)}</p>
  <ul class="pp-rows">${items.map((s) => `<li class="pp-row"><a class="pp-row-main" href="${pageOf(s.cover)}" data-id="${s.cover}"><span class="pp-row-img"><img src="${card(s)}" alt="" width="64" height="64" loading="lazy" decoding="async"></span>
    <span class="pp-row-text"><b>${esc(s.title)}</b><em>${s.when}${META[s.cover].tags.length ? ' · ' + META[s.cover].tags.slice(0, 3).map((t) => '#' + esc(t)).join(' ') : ''}</em></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a></li>`).join('')}</ul></section>`;
}).join('');
