// Boot: load public data, start the hero, and run the glass HUD (hover chip and node panel).
import { startSplash } from './scene/splash.js';

const $ = s => document.querySelector(s);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let hero = null, data = null;

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

const chip = $('#chip');
function onHover(node, at) {
  if (!node || !at) { chip.hidden = true; return; }
  chip.textContent = node.label || node.info?.title || '';
  if (!chip.textContent) { chip.hidden = true; return; }
  chip.hidden = false;
  const w = chip.offsetWidth;
  chip.style.left = Math.min(window.innerWidth - w - 12, Math.max(12, at.x - w / 2)) + 'px';
  chip.style.top = Math.max(12, at.y - 52) + 'px';
}

const info = $('#info');
const roman = n => ({ 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X', 11: 'XI' })[n] || n;
function link(href, label, cls) {
  const a = document.createElement('a'); a.href = href; a.textContent = label; if (cls) a.className = cls;
  if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  return a;
}
function onSelect(node) {
  if (!node) { info.hidden = true; return; }
  const d = node.info || {}, part = node.kind === 'part' ? node : node.part, p = part ? part.info : null;
  const isBlog = (p && p.family === 'blog') || d.family === 'blog';
  info.querySelector('.title').textContent = node.kind === 'core' ? 'CIPHER' : d.title;
  const chipEl = info.querySelector('.part-chip');
  chipEl.className = 'part-chip' + (p && p.family === 'security' ? ' gold' : '') + (isBlog ? ' blog' : '');
  chipEl.textContent = node.kind === 'core' ? 'Core' : isBlog ? (node.kind === 'part' ? 'Blog · Medium' : `CyberTrails · ${d.number || ''}`)
    : p.number === 'Appendices' ? (node.kind === 'part' ? 'Appendices' : d.number)
    : node.kind === 'part' ? `Part ${roman(+p.number)}` : `Part ${roman(+p.number)} · ${d.number} ${p.title}`;
  chipEl.hidden = !chipEl.textContent;
  const text = node.kind === 'core' ? (data.core?.text || '') : d.text || '';
  info.querySelector('.text').textContent = text; info.querySelector('.text').hidden = !text;
  info.querySelector('.note').textContent = d.note || ''; info.querySelector('.note').hidden = !d.note;

  // connections: a Part lists its chapters; a chapter lists its sections and its Part
  const list = info.querySelector('.conn-list'); list.replaceChildren();
  let items = [];
  if (node.kind === 'core') items = data.parts.map(pp => ({ label: pp.title, go: pp.id }));
  else if (node.kind === 'part') items = (d.chapters || []).map(c => ({ label: (isBlog ? c.title : `${c.number} ${c.title}`) + (c.status === 'revision' ? ' (in revision)' : ''), go: c.id }));
  else { items = [{ label: `Part: ${p.title}`, go: p.id }, ...(d.sections || []).map(s => ({ label: s }))]; }
  for (const it of items.slice(0, 14)) {
    const li = document.createElement('li');
    if (it.go) { const b = document.createElement('button'); b.type = 'button'; b.textContent = it.label; b.addEventListener('click', () => hero && hero.selectById(it.go)); li.append(b); }
    else li.textContent = it.label;
    list.append(li);
  }
  if (items.length > 14) { const li = document.createElement('li'); li.className = 'more'; li.textContent = `+ ${items.length - 14} more`; list.append(li); }
  info.querySelector('.conn').hidden = !items.length;

  const actions = info.querySelector('.actions'); actions.replaceChildren();
  if (isBlog && node.kind !== 'part' && d.link) actions.append(link(d.link, 'Read on Medium'));
  if (isBlog && node.kind === 'part') { actions.append(link(data.blog.link, 'Follow on Medium')); actions.append(link('portfolio.html', 'Enter CyberTrails', 'ghost')); }
  actions.hidden = !actions.children.length;
  info.querySelector('.cta').hidden = !isBlog;
  info.querySelector('.foot').textContent = isBlog ? 'From the CyberTrails Medium profile.' : (data.source?.notice || '');
  info.hidden = false;
}
info.querySelector('.close').addEventListener('click', () => { info.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') info.hidden = true; });

async function boot() {
  if (!hasWebGL()) { document.body.classList.add('no-webgl'); return; }
  try {
    const [cipherCfg, connectomeData] = await Promise.all([
      fetch('data/cipher.json').then(r => r.json()),
      fetch('data/connectome_public.json').then(r => r.json()),
    ]);
    data = connectomeData;
    hero = await startSplash({ canvas: $('#stage'), labelLayer: $('#labels'), cipherCfg, connectomeData, reducedMotion, onHover, onSelect });
    document.body.classList.add('live');
  } catch (e) {
    console.warn('3D scene unavailable; showing the still version.', e);
    document.body.classList.add('no-webgl');
  }
}
boot();
