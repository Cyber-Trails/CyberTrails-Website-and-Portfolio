// Contact (Loy, 2026-11-13): one floating pearl liquid-glass card (white mesh ribbon removed at Loy's request, 2026-11-13) (the Publications card),
// a short thank-you note, and a message form whose button opens the visitor's own email app with the message addressed to Loy.
// No server: nothing is sent or stored by the site itself.
import { createScrollStage } from '../engine/scrollstage.js';
const TO = 'info.cybertrails@gmail.com';
const arrow = '<svg viewBox="0 0 16 16"><path d="M5 11L11 5M6 5h5v5"/></svg>';
const mail = '<svg viewBox="0 0 16 16"><path d="M2 4h12v8H2z M2 4l6 5 6-5"/></svg>';

document.getElementById('page').innerHTML = `
  <header class="pub-head">
    <h1 class="lib-h" data-words data-rv=".1">Contact</h1>
  </header>
  <article class="contact-card pearl" data-gl="porc" data-pearl="true" data-float data-rv=".25">
    <div class="note">
      <span class="tag" data-gl="tag"><i></i>Contact Me</span>
      <h2>Thank you for visiting</h2>
      <p>Thank you for taking the time to explore CyberTrails. My journey through cybersecurity, AI and CIPHER is still being written, and I would love for you to join me along the way.</p>
      <p>Feel free to leave me a message. Whether it is a question, an idea or an opportunity, I would be glad to hear from you.</p>
      <p class="sig">Mildred Owens</p>
      <div class="ways">
        <a href="mailto:${TO}">${mail} ${TO}</a>
        <a href="https://github.com/Cyber-Trails" target="_blank" rel="noopener">GitHub ${arrow}</a>
        <a href="https://medium.com/@cybertrails" target="_blank" rel="noopener">Medium ${arrow}</a>
      </div>
    </div>
    <form class="msg" id="msg" novalidate>
      <label>Your name<input name="name" autocomplete="name" required></label>
      <label>Subject<input name="subject" placeholder="Hello from your website"></label>
      <label>Message<textarea name="message" rows="7" required placeholder="Write your message here"></textarea></label>
      <div class="acts"><button class="btn" data-gl="btn" type="submit">Send it by email ${arrow}</button><button class="btn" data-gl="btn2" type="button" id="copy">Copy my email</button></div>
      <p class="hint" id="hint">The button opens your own email app with your message addressed to me. Just press send.</p>
    </form>
  </article>
  <section id="floor" class="floor"><footer class="foot"><span>© 2026 Mildred Owens · All rights reserved.</span><span>CyberTrails</span></footer></section>`;

const form = document.getElementById('msg'), hint = document.getElementById('hint');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(form), name = (f.get('name') || '').trim(), msg = (f.get('message') || '').trim();
  if (!name || !msg) { hint.textContent = 'Please add your name and a message first.'; hint.classList.add('warn'); return; }
  hint.classList.remove('warn');
  const subject = (f.get('subject') || '').trim() || `Message from ${name} via CyberTrails`;
  location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${msg}\n\n${name}`)}`;
  hint.textContent = 'Your email app should open with the message ready. If nothing opened, use "Copy my email" and send it from your email.';
});
document.getElementById('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(TO); hint.textContent = `Copied: ${TO}`; } catch { hint.textContent = TO; }
  hint.classList.remove('warn');
});

// phones: when the on-screen keyboard opens, the page area shrinks to what is still visible and the field being typed in scrolls to the middle
{ const sc = document.getElementById('ss-scroll'), vv = window.visualViewport, BAR = 72;
  const fit = () => { const kb = vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0, up = vv ? vv.offsetTop : 0;
    if (kb > 80) { sc.style.top = (up + BAR) + 'px'; sc.style.bottom = kb + 'px'; } else { sc.style.top = ''; sc.style.bottom = ''; } };
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  form.addEventListener('focusin', (e) => { if (e.target.matches('input, textarea')) setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }), 350); }); }

// the same kinematic float and sapphire shadow as the Publications cards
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
createScrollStage({ canvas: document.getElementById('ss-gl'), field: { kind: 'edges' }, light: [793, 120] }).catch((e) => console.error(e));
