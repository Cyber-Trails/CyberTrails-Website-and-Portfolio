// Phone menu for the project-style pages (Lane 1, 2026-11-16): on phones and tablets the long top bar becomes a "Menu" button
// that opens the page list, like the Portfolio and Credentials pages. On a computer nothing changes (the button stays hidden).
const bar = document.querySelector('.ss-bar'), nav = bar && bar.querySelector('.ss-nav');
if (bar && nav) {
  if (!nav.querySelector('a[href="resume.html"]')) { const a = document.createElement('a'); a.href = 'resume.html'; a.className = 'ss-nav-extra'; a.textContent = 'Resume'; nav.append(a); }
  nav.id = nav.id || 'ss-nav';
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'ss-menu'; b.id = 'ss-menu'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', nav.id);
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menu';
  bar.append(b);
  const set = (open) => { b.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('ss-menu-open', open); };
  b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('ss-menu-open')) { set(false); b.focus(); } });
  document.addEventListener('pointerdown', (e) => { if (document.body.classList.contains('ss-menu-open') && !nav.contains(e.target) && !b.contains(e.target)) set(false); });
  matchMedia('(min-width: 1101px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}
