// The CIPHER page's three domains (CW4, 2026-12-04): an introduction, a legend, one porcelain card per domain with every
// intended ability marked live / built / planned, three cards on how he works, and the registry of approved releases.
// Content lives in content/cipher-domains.js. Long lists open and close in place; the 3D card follows (data-grow).
import D from './content/cipher-domains.js?v=20261215b';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MARK = { live: '✓', built: '◐', planned: '○', suggested: '○' };
const SAY = { live: 'Live', built: 'Built, waiting for approval or in testing', planned: 'Planned', suggested: 'Planned, suggested' };
const SHOW = innerWidth < 900 ? 5 : 8, SHOW_REG = 10;   // rows shown before "Show all": 5 on phones, 8 on computers (Loy, 15 Dec 2026)

{ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./domains.css?v=20261215a', import.meta.url).href; document.head.appendChild(l); }

const count = (rows) => ['live', 'built', 'planned'].map((k) => [k, rows.filter(([s]) => s === k || (k === 'planned' && s === 'suggested')).length]);
const row = ([s, t], i, show) => `<li class="dm-${s}"${i >= show ? ' data-more hidden' : ''}><span class="dm-mk" aria-hidden="true">${MARK[s]}</span><span class="sr-only">${SAY[s]}: </span><span class="dm-t">${esc(t)}${s === 'suggested' ? ' <em class="dm-sug">suggested</em>' : ''}</span></li>`;
let uid = 0;
const card = (c, i, tag) => { const id = `dm-l${uid++}`, more = c.rows.length > SHOW;
  return `<div class="mini porc dm-card" data-gl="porc" data-grow="true" data-corner="1,0" data-reach="105" data-rv="${(i % 3) * .08}">
    ${tag ? `<span class="no">${esc(tag)}</span>` : ''}<h3>${esc(c.h)}</h3><p>${esc(c.p)}</p>
    <p class="dm-sum">${count(c.rows).map(([k, n]) => `<span class="dm-${k}"><b aria-hidden="true">${MARK[k]}</b> ${n} ${k === 'built' ? 'built' : k}</span>`).join('')}</p>
    <ul class="dm-list" id="${id}">${c.rows.map((r, j) => row(r, j, SHOW)).join('')}</ul>
    ${more ? `<button class="dm-btn" type="button" aria-expanded="false" aria-controls="${id}" data-all="Show all ${c.rows.length}">Show all ${c.rows.length}</button>` : ''}</div>`; };
const legend = () => `<ul class="dm-legend" data-rv=".1" aria-label="What the marks mean">${D.legend.map(([k, m, t]) => `<li class="dm-${k}"><span class="dm-mk" aria-hidden="true">${m}</span>${esc(t)}</li>`).join('')}</ul>`;

export function html(head) {
  const I = D.intro, R = D.registry, rid = 'dm-reg';
  return `<section class="dm" aria-label="The three domains">
  ${head(I.tag, I.h)}
  <div class="dm-intro" data-rv=".1">${I.p.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
  ${legend()}
  <div class="grid3 dm-grid">${D.domains.map((c, i) => card(c, i)).join('')}</div>
  ${head('How he works', 'Parallel capacity, agentic capabilities and HOLO')}
  <div class="grid3 dm-grid">${D.more.map((c, i) => card(c, i, c.tag)).join('')}</div>
  ${head(R.tag, R.h, R.note)}
  <div class="dm-reg" data-gl="panel" data-rv>
    <ol class="dm-reg-list" id="${rid}">${R.rows.map(([d, t], i) => `<li${i >= SHOW_REG ? ' data-more hidden' : ''}><time datetime="${d}">${d}</time><span>${esc(t)}</span></li>`).join('')}</ol>
    ${R.rows.length > SHOW_REG ? `<button class="dm-btn dm-btn-dark" type="button" aria-expanded="false" aria-controls="${rid}" data-all="Show all ${R.rows.length}">Show all ${R.rows.length}</button>` : ''}
  </div></section>`;
}

export function wire(root = document) {
  root.querySelectorAll('.dm-btn').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true', list = document.getElementById(b.getAttribute('aria-controls'));
    list.querySelectorAll('[data-more]').forEach((li) => { li.hidden = !open; });
    b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Show fewer' : b.dataset.all;
    const box = b.parentElement; box.classList.toggle('open', open);
    if (!open && box.getBoundingClientRect().top < 80) box.scrollIntoView({ block: 'start' });   // closing a long list: back to its top
  }));
}
