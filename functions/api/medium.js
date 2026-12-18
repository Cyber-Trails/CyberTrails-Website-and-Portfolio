// Cloudflare Pages Function: GET /api/medium (website, 2026-11-13). Reads Loy's public Medium feed
// (https://medium.com/feed/@cybertrails) at most once an hour and returns a small JSON list, newest first:
// [{ title, link, date, kicker }]. The home-page map uses it so a new story shows up on its own after she publishes.
// No keys, nothing from her Mac. If Medium can't be reached, the map keeps the saved list.
const FEED = 'https://medium.com/feed/@cybertrails';
const TTL = 3600;
const dec = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).trim();
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)); return m ? dec(m[1]) : ''; };
export function parse(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
    const body = tag(it, 'content:encoded'), h4 = body.match(/<h4>([\s\S]*?)<\/h4>/);
    return { title: tag(it, 'title'), link: tag(it, 'link').split('?')[0], date: new Date(tag(it, 'pubDate')).toISOString().slice(0, 10),
      kicker: h4 ? dec(h4[1].replace(/<[^>]+>/g, '')) : '' };
  }).filter((s) => /^https:\/\/medium\.com\//.test(s.link));
}
export async function onRequestGet(ctx) {
  const cache = caches.default, key = new Request(new URL('/api/medium', ctx.request.url).toString());
  const hit = await cache.match(key); if (hit) return hit;
  let list = [], status = 'error';
  try {
    // Medium refuses anonymous requests, so the feed is asked for the way a feed reader asks for it
    const r = await fetch(FEED, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CyberTrailsFeed/1.0; +https://cybertrails.pages.dev)', Accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.8' },
      cf: { cacheTtl: TTL } });
    status = String(r.status); if (r.ok) list = parse(await r.text());
  } catch (e) { /* keep empty: the map falls back */ }
  const res = new Response(JSON.stringify(list), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': `public, max-age=${list.length ? TTL : 60}`, 'x-feed-status': status } });
  if (list.length) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
