// Writes publications.html and one page per article (publication-<id>.html) so search engines read the real story text,
// links, topic and hashtags without running any script. Run from the site folder:  node src/publications/build-publications.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { stories } from './publications-data.js';
import { SITE, CATS, META, HOME, pageOf } from './publications-meta.js';
import { readerHTML, cardHTML, listHTML, order, esc } from './publications-render.js';

const arrowL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', arrowR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const abs = (p) => `${SITE}/${p}`;
const clean = (t) => t.replace(/^[^\p{L}\p{N}“"]+/u, '').replace(/\s+/g, ' ').trim();
const desc = (s) => { const d = clean(s.dek); return d.length > 158 ? d.slice(0, 155).replace(/\s+\S*$/, '') + '…' : d; };
const catName = (s) => CATS.find((c) => c.id === META[s.cover].cat).name;
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const article = (s) => ({ '@type': 'Article', headline: s.title, description: desc(s), datePublished: s.date, dateModified: s.date, inLanguage: 'en',
  image: abs(`assets/publications/${s.cover}-cover.webp`), url: abs(pageOf(s.cover)), mainEntityOfPage: abs(pageOf(s.cover)), articleSection: catName(s), ...(META[s.cover].tags.length ? { keywords: META[s.cover].tags.join(', ') } : {}),
  author: { '@type': 'Person', name: 'Mildred Owens', url: `${SITE}/about.html` }, publisher: { '@type': 'Organization', name: 'CyberTrails', url: SITE }, sameAs: [s.url] });
const items = order(stories);

function page(s) {
  const file = pageOf(s.cover), isHome = s.cover === HOME, url = abs(file);
  const title = isHome ? `${s.title} · Publications · Mildred Owens` : `${s.title} · Mildred Owens`;
  const body = readFileSync(s.full, 'utf8');
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [['Home', SITE + '/'], ['Publications', abs('publications.html')], ...(isHome ? [] : [[s.title, url]])].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) };
  const graph = [article(s), crumbs];
  if (isHome) graph.push({ '@type': 'CollectionPage', name: 'Publications by Mildred Owens', url: abs('publications.html'), description: 'Articles by Mildred Owens on CIPHER, AI security, security awareness and the road into cybersecurity.',
    mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(pageOf(x.cover)), name: x.title })) } });
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc(s))}">
${META[s.cover].tags.length ? `<meta name="keywords" content="${esc(META[s.cover].tags.join(', '))}">` : ''}
<meta name="author" content="Mildred Owens">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="CyberTrails">
<meta property="og:title" content="${esc(s.title)}">
<meta property="og:description" content="${esc(desc(s))}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${abs(`assets/publications/${s.cover}-cover.webp`)}">
<meta property="article:published_time" content="${s.date}">
<meta property="article:author" content="Mildred Owens">
<meta property="article:section" content="${esc(catName(s))}">
${META[s.cover].tags.map((t) => `<meta property="article:tag" content="${esc(t)}">`).join('\n')}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(s.title)}">
<meta name="twitter:description" content="${esc(desc(s))}">
<meta name="twitter:image" content="${abs(`assets/publications/${s.cover}-cover.webp`)}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#031126">
<link rel="preload" as="image" href="assets/portfolio/plate/stage-publications.webp">
<link rel="stylesheet" href="src/portfolio/portfolio-plate.css">
<link rel="stylesheet" href="src/portfolio/portfolio-depth.css">
<link rel="stylesheet" href="src/publications/publications-stage.css">
${ld({ '@context': 'https://schema.org', '@graph': graph })}
<script type="module" src="src/publications/publications-stage.js"></script>
<script type="module" src="src/motion.js"></script>
</head>
<body class="pp pb">
<a class="skip-link" href="#pb-reader">Skip to the article</a>
<div class="pp-backdrop" aria-hidden="true"></div>
<canvas class="pp-mesh" id="pp-mesh" aria-hidden="true"></canvas>
<div class="pp-scene" id="pp-scene">
<div class="pp-stage" id="pp-stage" tabindex="-1">
  <img class="pp-plate" src="assets/portfolio/plate/stage-publications.webp" alt="" width="1586" height="992">
  <canvas class="pp-fx" id="pp-fx" width="1586" height="992" aria-hidden="true"></canvas>
  <a class="pp-emblem" id="pp-emblem" href="index.html" aria-label="CyberTrails home"><video aria-hidden="true" autoplay muted loop playsinline preload="auto" poster="assets/portfolio/brand/cybertrails-emblem-poster.webp"><source src="assets/portfolio/brand/cybertrails-emblem.webm" type="video/webm"><source src="assets/portfolio/brand/cybertrails-emblem.mp4" type="video/mp4"></video></a>
  <button type="button" class="pp-menu" id="pp-menu" aria-expanded="false" aria-controls="pp-nav"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menu</button>
  <nav aria-label="Primary"><ul class="pp-nav" id="pp-nav">
    <li><a href="about.html">About</a></li>
    <li><a href="portfolio.html">Portfolio</a></li>
    <li><a href="cipher.html">CIPHER</a></li>
    <li><a href="projects.html">Projects</a></li>
    <li><a href="credentials.html">Credentials</a></li>
    <li><a href="publications.html" aria-current="page">Publications</a></li>
    <li class="pp-mo"><a href="videos.html">Videos</a></li>
    <li><a href="contact.html">Contact</a></li>
  </ul></nav>
  <div class="pp-actions" id="pp-actions">
    <a href="resume.html" aria-disabled="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l4 4v14H7z M14 3v4h4 M9.5 12h6 M9.5 15.5h6"/></svg>Resume</a>
    <a href="contact.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6.5h17v11h-17z M3.5 7l8.5 6.5L20.5 7"/></svg>Contact</a>
  </div>
</div>
</div>

<main class="pb-main" id="main">
  <p class="pb-title">Publications</p>
  <section class="pb-reader" id="pb-reader" aria-label="Reading box">
    <article class="pb-art" id="pb-art" data-id="${s.cover}" aria-labelledby="pb-title">${readerHTML(s, body)}</article>
  </section>

  <section aria-labelledby="pb-rail-h">
    <h2 class="pb-h2" id="pb-rail-h">All publications</h2>
    <div class="pb-rail" role="region" aria-roledescription="carousel" aria-label="All publications">
      <button type="button" class="pb-arrow prev" id="pb-prev" aria-label="Previous publications">${arrowL}</button>
      <div class="pb-track" id="pb-track"><ul class="pb-set" aria-label="All publications">${items.map((x) => cardHTML(x, false)).join('')}</ul></div>
      <button type="button" class="pb-arrow next" id="pb-next" aria-label="Next publications">${arrowR}</button>
    </div>
  </section>

  <section class="pb-list" aria-labelledby="pb-list-h">
    <h2 class="pb-h2" id="pb-list-h">Browse by topic</h2>
    <div id="pb-groups">${listHTML(stories)}</div>
  </section>
  <p class="pb-note">All stories are also on <a href="https://medium.com/@cybertrails" target="_blank" rel="noopener"><u>CyberTrails on Medium</u></a>.</p>
</main>
<footer class="pp-foot"><p>© 2026 Mildred Owens · All rights reserved.</p></footer>
</body>
</html>
`;
}
for (const s of stories) writeFileSync(pageOf(s.cover), page(s));
const day = new Date().toISOString().slice(0, 10);
writeFileSync('sitemap-publications.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.map((s) => `  <url><loc>${abs(pageOf(s.cover))}</loc><lastmod>${s.date}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('wrote', stories.length, 'pages and sitemap-publications.xml', day);
