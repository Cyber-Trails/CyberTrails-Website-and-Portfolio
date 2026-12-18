// Video cards (CW5, 2026-12-04): one card per YouTube video, shared by the Videos page and the CIPHER page's strip.
// Click-to-play: the card shows only the thumbnail; the privacy-enhanced YouTube player (youtube-nocookie) is created
// only when the visitor presses play, so the page stays fast and nothing from the player loads before that.
import { VIDEOS, TOPICS } from './videos-data.js';
export { VIDEOS, TOPICS };

// thumbnails are hosted on this site (assets/videos/<id>.jpg, copied from YouTube 2026-12-04), so nothing loads from Google before a click
const THUMBS = new URL('../../assets/videos/', import.meta.url).href;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; };
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export const byTopic = (id) => VIDEOS.filter((v) => v.topic === id);

export function card(v, rv = 0) {
  const t = esc(v.title), short = v.kind === 'short';
  return `<article class="vd-card ${short ? 'vd-short' : 'vd-long'}" data-gl="panel" data-rv="${rv}">
    <div class="vd-frame"><button class="vd-play" type="button" data-yt="${esc(v.id)}" data-title="${t}" aria-label="Play video: ${t}${v.len ? ` (${mmss(v.len)})` : ''}">
      <img src="${THUMBS}${encodeURIComponent(v.id)}.jpg" alt="" loading="lazy" decoding="async" width="480" height="360"><span class="vd-btn" aria-hidden="true"></span>${v.len ? `<span class="vd-len" aria-hidden="true">${mmss(v.len)}</span>` : ''}</button></div>
    <h3 class="vd-t">${t}</h3>
    <p class="vd-meta"><time datetime="${esc(v.date)}">${day(v.date)}</time><span>${short ? 'Short' : 'Video'}</span></p>
  </article>`;
}

// one listener for every card on the page: swap the thumbnail button for the player, same frame, same size
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('.vd-play'); if (!b) return;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.yt)}?autoplay=1&rel=0&playsinline=1`;
  f.title = b.dataset.title || 'YouTube video';
  f.allow = 'autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share';
  f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  b.replaceWith(f); f.focus();
});
