// Slide viewer for the Portfolio.
// Why it exists: the old viewer was a blurred, see-through layer on top of the live scene (video, screen-blended
// canvases). iPhone Safari paints that combination black. This one is a plain, opaque, full-screen layer; while it
// is open the whole scene underneath is hidden and paused, so nothing behind it can ever show through or go black.
// Pinch to zoom, drag to pan, swipe between slides, double-tap to zoom, big Close button, a button to the project page.
const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const MAX_ZOOM = 5;

export function initViewer({ onOpen = () => {}, onClose = () => {} } = {}) {
  const el = $('pv'), view = $('pv-view'), img = $('pv-img'), title = $('pv-title'), count = $('pv-count'), status = $('pv-status'),
    soon = $('pv-soon'), prev = $('pv-prev'), next = $('pv-next'), page = $('pv-page'), closeBtn = $('pv-close');
  let p = null, i = 1, isOpen = false, back = null, pushed = false, token = 0;
  let s = 1, tx = 0, ty = 0;                 // zoom and pan of the current slide
  const slideUrl = (k) => `assets/portfolio/decks/${p.deck.id}/${String(k).padStart(2, '0')}.webp`;

  const paint = (snap) => { img.style.transition = snap && !reduced ? 'transform .22s ease' : 'none'; img.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${s})`; };
  const limits = () => { const r = view.getBoundingClientRect(); return [Math.max(0, (r.width * s - r.width) / 2), Math.max(0, (r.height * s - r.height) / 2)]; };
  const fitPan = () => { const [mx, my] = limits(); tx = clamp(tx, -mx, mx); ty = clamp(ty, -my, my); };
  const resetZoom = (snap) => { s = 1; tx = 0; ty = 0; paint(snap); view.classList.remove('zoomed'); };
  const zoomAt = (ns, cx, cy, snap) => {     // zoom so the point (cx, cy) in the view keeps its place
    const r = view.getBoundingClientRect(), px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2);
    ns = clamp(ns, 1, MAX_ZOOM); const k = ns / s; tx = px - (px - tx) * k; ty = py - (py - ty) * k; s = ns;
    if (s <= 1.001) { s = 1; tx = 0; ty = 0; } else fitPan();
    view.classList.toggle('zoomed', s > 1); paint(snap);
  };

  function showSlide() {
    const my = ++token, url = slideUrl(i);
    count.textContent = `${i} / ${p.deck.count}`;
    prev.disabled = i === 1; next.disabled = i === p.deck.count;
    status.textContent = 'Loading slide…'; status.classList.add('on');
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { if (my !== token) return; img.src = url; img.alt = `${p.title}, slide ${i} of ${p.deck.count}`; status.classList.remove('on'); status.textContent = ''; resetZoom(false); };
    im.onerror = () => { if (my !== token) return; status.innerHTML = `This slide could not load. <button type="button" class="pv-retry">Try again</button>`; status.classList.add('on'); };
    im.src = url;
    [i + 1, i - 1].forEach((k) => { if (k >= 1 && k <= p.deck.count) { const pre = new Image(); pre.src = slideUrl(k); } });
  }
  status.addEventListener('click', (e) => { if (e.target.closest('.pv-retry')) showSlide(); });
  const step = (d) => { if (!p || !p.deck) return; const k = i + d; if (k < 1 || k > p.deck.count) return; i = k; showSlide(); };

  function open(project, fromEl) {
    if (isOpen) return;
    p = project; i = 1; back = fromEl || document.activeElement; isOpen = true;
    title.textContent = p.title; page.href = p.page || 'projects.html';
    el.hidden = false; el.classList.toggle('soon', !p.deck);
    document.documentElement.classList.add('pv-lock'); document.body.classList.add('pv-on');
    img.removeAttribute('src'); resetZoom(false);
    if (p.deck) { soon.innerHTML = ''; showSlide(); }
    else { count.textContent = ''; status.classList.remove('on');
      soon.innerHTML = `<p>${esc(p.description)}</p>` + (p.comingSoon ? `<p class="pv-soon-note">${esc(p.comingSoon.text)}</p><a href="${p.comingSoon.link}" target="_blank" rel="noopener noreferrer">${esc(p.comingSoon.linkLabel)} →</a>` : ''); }
    try { history.pushState({ pv: 1 }, ''); pushed = true; } catch { pushed = false; }   // the phone's Back gesture closes the slides
    onOpen(p);
    requestAnimationFrame(() => { el.classList.add('in'); closeBtn.focus({ preventScroll: true }); });
  }
  function close(fromPop) {
    if (!isOpen) return; isOpen = false; token++;
    el.classList.remove('in'); document.documentElement.classList.remove('pv-lock'); document.body.classList.remove('pv-on');
    setTimeout(() => { if (!isOpen) el.hidden = true; }, reduced ? 0 : 200);
    if (pushed && !fromPop) { pushed = false; try { history.back(); } catch {} } else pushed = false;
    onClose(p); if (back && back.focus) { try { back.focus({ preventScroll: true }); } catch {} }
  }
  addEventListener('popstate', () => { if (isOpen) { pushed = false; close(true); } });
  closeBtn.addEventListener('click', () => close(false));
  prev.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));

  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(false); }
    else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === '+' || e.key === '=') { const r = view.getBoundingClientRect(); zoomAt(s * 1.4, r.left + r.width / 2, r.top + r.height / 2, true); }
    else if (e.key === '-') { const r = view.getBoundingClientRect(); zoomAt(s / 1.4, r.left + r.width / 2, r.top + r.height / 2, true); }
    else if (e.key === '0') resetZoom(true);
    else if (e.key === 'Tab') { const f = [...el.querySelectorAll('button:not([disabled]), a[href]')].filter((n) => n.offsetParent !== null); if (!f.length) return;
      const k = f.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  });

  /* touch and mouse: one finger pans a zoomed slide or swipes between slides; two fingers pinch */
  const pts = new Map(); let pinch = null, one = null, lastTap = { t: 0, x: 0, y: 0 };
  view.addEventListener('pointerdown', (e) => {
    if (!p || !p.deck || (e.button && e.button !== 0)) return;
    try { view.setPointerCapture(e.pointerId); } catch {}
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s, tx, ty, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; one = null; }
    else if (pts.size === 1) one = { x: e.clientX, y: e.clientY, t: performance.now(), tx, ty, dx: 0, moved: false, id: e.pointerId };
  });
  view.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const r = view.getBoundingClientRect(), qx = (pinch.mx - (r.left + r.width / 2) - pinch.tx) / pinch.s, qy = (pinch.my - (r.top + r.height / 2) - pinch.ty) / pinch.s;
      s = clamp(pinch.s * d / pinch.d, 1, MAX_ZOOM); tx = (mx - (r.left + r.width / 2)) - qx * s; ty = (my - (r.top + r.height / 2)) - qy * s; fitPan(); view.classList.toggle('zoomed', s > 1.01); paint(false);
    } else if (one && one.id === e.pointerId) {
      const dx = e.clientX - one.x, dy = e.clientY - one.y; if (Math.abs(dx) + Math.abs(dy) > 6) one.moved = true;
      if (s > 1.01) { tx = one.tx + dx; ty = one.ty + dy; fitPan(); paint(false); }
      else { one.dx = dx; img.style.transition = 'none'; img.style.transform = `translate3d(${dx * .55}px,0,0)`; }
    }
  });
  const endPointer = (e) => {
    if (!pts.has(e.pointerId)) return; const was = one; pts.delete(e.pointerId);
    if (pinch && pts.size < 2) { pinch = null; if (s < 1.04) resetZoom(true); else { fitPan(); paint(true); }
      if (pts.size === 1) { const [r] = [...pts.values()]; one = { x: r.x, y: r.y, t: performance.now(), tx, ty, dx: 0, moved: true, id: [...pts.keys()][0] }; } else one = null; return; }
    if (!was || was.id !== e.pointerId) return; one = null;
    if (e.type === 'pointercancel') { paint(true); return; }
    const now = performance.now();
    if (!was.moved) {                       // a tap: two quick taps zoom in or out
      if (now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { lastTap.t = 0; if (s > 1.05) resetZoom(true); else zoomAt(2.6, e.clientX, e.clientY, true); }
      else lastTap = { t: now, x: e.clientX, y: e.clientY };
      return; }
    if (s <= 1.01) { const v = was.dx / Math.max(1, now - was.t);   // swipe: far enough, or quick enough
      if (Math.abs(was.dx) > 60 || (Math.abs(v) > 0.45 && Math.abs(was.dx) > 24)) { const before = i; step(was.dx < 0 ? 1 : -1); if (i === before) { img.style.transition = 'transform .22s ease'; img.style.transform = 'translate3d(0,0,0)'; } else { img.style.transition = 'none'; img.style.transform = 'translate3d(0,0,0)'; } }
      else { img.style.transition = reduced ? 'none' : 'transform .22s ease'; img.style.transform = 'translate3d(0,0,0)'; } }
  };
  view.addEventListener('pointerup', endPointer); view.addEventListener('pointercancel', endPointer);
  view.addEventListener('wheel', (e) => { if (!p || !p.deck) return; if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomAt(s * Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY, false); } }, { passive: false });
  view.addEventListener('dblclick', (e) => { if (e.pointerType) return; if (s > 1.05) resetZoom(true); else zoomAt(2.6, e.clientX, e.clientY, true); });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('resize', () => { if (isOpen) { fitPan(); paint(false); } });

  return { open, close: () => close(false), get isOpen() { return isOpen; } };
}
