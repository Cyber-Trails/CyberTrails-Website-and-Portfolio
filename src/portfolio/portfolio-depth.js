// Depth input for the Portfolio: one smoothed (x, y) in [-1, 1] that the opening screen and the glass cards read.
// Source, in order: the mouse (computers) > the phone's tilt > a gentle slow drift. Reduced motion gets none of it.
// iPhone only lets a page read tilt after the visitor allows it, so the question is asked after a tap, never on load.
const clamp = (v, a = -1, b = 1) => Math.min(b, Math.max(a, v));

export function createInput({ reduced, tiltBtn, tapZones = [] }) {
  const inp = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, mode: reduced ? 'still' : 'drift', moving: false, step() {} };
  if (reduced) { tiltBtn.hidden = true; return inp; }
  let lastMouse = -1e9, lastTilt = -1e9, g0 = null, b0 = null;

  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return;
    inp.tx = clamp(e.clientX / innerWidth * 2 - 1); inp.ty = clamp(e.clientY / innerHeight * 2 - 1); lastMouse = performance.now(); }, { passive: true });
  document.addEventListener('mouseleave', () => { lastMouse = -1e9; });

  const angle = () => (screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : (window.orientation || 0));
  const onOri = (e) => {
    if (e.gamma == null || e.beta == null) return;
    if (g0 === null) { g0 = e.gamma; b0 = e.beta; }
    g0 += (e.gamma - g0) * 0.004; b0 += (e.beta - b0) * 0.004;      // the rest position follows how the phone is held
    let gx = e.gamma - g0, by = e.beta - b0; const a = ((angle() % 360) + 360) % 360;
    if (a === 90) { const t = gx; gx = by; by = -t; } else if (a === 270) { const t = gx; gx = -by; by = t; }
    inp.tx = clamp(gx / 16); inp.ty = clamp(by / 16); lastTilt = performance.now();
  };
  const coarse = matchMedia('(pointer: coarse)').matches;
  const needsPermission = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
  let asked = false;
  const listen = () => addEventListener('deviceorientation', onOri, true);
  async function ask() {
    if (asked) return; asked = true; tiltBtn.hidden = true;
    try { if ((await DeviceOrientationEvent.requestPermission()) === 'granted') listen(); } catch { /* denied or unavailable: the slow drift carries on */ }
  }
  if (coarse && typeof DeviceOrientationEvent !== 'undefined') {
    listen();                                                       // Android: tilt arrives by itself
    if (needsPermission) {                                          // iPhone and iPad: nothing arrives until she allows it, so offer a tap
      setTimeout(() => { if (lastTilt < 0 && !asked) tiltBtn.hidden = false; }, 1500);
      tiltBtn.addEventListener('click', ask);
      tapZones.forEach((z) => z && z.addEventListener('click', ask, { once: true }));
    }
  }

  let t0 = performance.now();
  inp.step = (dt, now) => {
    const mouseOn = now - lastMouse < 4500, tiltOn = now - lastTilt < 1200;
    if (mouseOn) inp.mode = 'mouse'; else if (tiltOn) inp.mode = 'tilt'; else {
      inp.mode = 'drift'; const t = (now - t0) / 1000; inp.tx = Math.sin(t * 0.33) * 0.62; inp.ty = Math.cos(t * 0.23) * 0.36; }
    const K = inp.mode === 'drift' ? 14 : 70, C = inp.mode === 'drift' ? 6 : 13;   // slow and soft for the drift, quicker for a hand
    inp.vx += ((inp.tx - inp.x) * K - inp.vx * C) * dt; inp.vy += ((inp.ty - inp.y) * K - inp.vy * C) * dt;
    inp.x += inp.vx * dt; inp.y += inp.vy * dt;
    inp.moving = Math.abs(inp.vx) + Math.abs(inp.vy) > 0.002;
  };
  return inp;
}
