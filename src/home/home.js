// Home page (website). The entrance plays once per page load (a refresh replays it). Lane 2, 2026-11-16: the network intro replaces the old
// tunnel: his look-around, into his soma, a ride through his glass fiber-optic dendrites, one request through ARP, DNS, TCP, encryption and his
// governance gate, then the Connectome. The 3D scene is src/home/intro3d.js; this file runs the master clock, the voice, the labels and the landing.
// ONE SETTING: INTRO_LABELS switches the small on-screen labels (the sound-off fallback). ?labels=off or ?labels=on overrides it for a quick look.
const INTRO_LABELS = true;
import { createIntro3D, TL, CAPTIONS, SHIFT } from './intro3d.js?v=20261215a';
import { createCrack, CK, logoBox } from './crack.js?v=20261210a';   // the version tag makes phones load the new scene after each publish instead of a saved old copy
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const body = document.body, cx = document.getElementById('cx'), cv = document.getElementById('idle'), logoVid = document.getElementById('logo'), crackCv = document.getElementById('crack');

// while a pearl card is open in the map, the welcome text steps back so nothing overlaps it
addEventListener('message', (e) => { if (e.origin !== location.origin || !e.data || !e.data.homeMap) return;
  body.classList.toggle('card-open', e.data.homeMap === 'open'); });

// HOOK for engineering's hold-still switch (their next Connectome swap): the landing calls landingHooks.holdStill() once the map is at rest.
// Wire it here (for example a postMessage to the map frame). It does nothing until then, and the landing never changes the map's stillness itself.
const landingHooks = { holdStill() { /* engineering: cx.contentWindow.postMessage({ holdStill: true }, location.origin) */ } };
let intro = null, voice = null, music = null, sfx = null, crack = null, finished = false, enterBtn = null, hello = null;

// Loy, 2026-12-14: soft background music on the Connectome page. Low and soothing: it fades in slowly to a very quiet level, loops, and waits for the intro's own music to end. A small round button turns it off or on.
// Browsers play no sound before a touch; if the visitor has not touched anything yet, the button waits and the first touch starts it. Nothing plays for visitors who turned the intro sound off or chose music off.
let introWantSound = true;
const BG_LEVEL = 0.2, BG_FADE_MS = 4000;   // the track is mastered loud (about -11.5 dB average), so 0.2 sits near -25 dB: calm, but clearly there without touching the volume (Loy: soft, not too soft)
const bg = new Audio('assets/audio/ambient-background.mp3'); bg.loop = true; bg.preload = 'none'; bg.volume = 0;
let bgOn = true, bgFade = 0, bgBtn = null;
try { if (sessionStorage.getItem('ct-music') === 'off') bgOn = false; } catch (e) { /* storage not available: music stays on */ }
const ICON_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.8a7.6 7.6 0 0 1 0 10.4"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
const bgPaint = () => { if (!bgBtn) return; const playing = bgOn && !bg.paused; bgBtn.innerHTML = playing ? ICON_ON : ICON_OFF; bgBtn.setAttribute('aria-pressed', String(playing)); bgBtn.setAttribute('aria-label', playing ? 'Turn the background music off' : 'Turn the background music on'); bgBtn.title = playing ? 'Music off' : 'Music on'; };
const bgRamp = (to, ms, done) => { clearInterval(bgFade); const from = bg.volume, t0 = performance.now(); bgFade = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); bg.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k >= 1) { clearInterval(bgFade); if (done) done(); } }, 60); };
const bgStart = () => { if (!bgOn || document.hidden) { bgPaint(); return; } bg.play().then(() => { bgRamp(BG_LEVEL, BG_FADE_MS); bgPaint(); }).catch(() => { bgPaint(); /* no touch yet: the first touch starts it */ }); };
const bgStop = () => { bgRamp(0, 900, () => { bg.pause(); bgPaint(); }); };
const bgButton = () => { if (bgBtn) return; bgBtn = document.createElement('button'); bgBtn.type = 'button'; bgBtn.className = 'musicbtn'; document.body.appendChild(bgBtn); bgPaint();
  bgBtn.addEventListener('click', () => { bgOn = bg.paused ? true : !bgOn; if (!bg.paused && !bgOn) { bgStop(); } else { bgOn = true; bgStart(); } try { sessionStorage.setItem('ct-music', bgOn ? 'on' : 'off'); } catch (e) { /* fine */ } });
  const firstTouch = () => { if (bgOn && introWantSound && bg.paused && body.classList.contains('done')) bgStart(); removeEventListener('pointerdown', firstTouch); }; addEventListener('pointerdown', firstTouch);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInterval(bgFade); bg.pause(); bgPaint(); } else if (bgOn && body.classList.contains('done') && introWantSound) bgStart(); }); };
const bgAfterIntro = (natural) => { bgButton(); if (!introWantSound) { bgOn = false; bgPaint(); return; }
  if (natural === true && music && !music.paused && !music.ended) music.addEventListener('ended', () => { if (body.classList.contains('done')) bgStart(); }, { once: true });   // the intro's own music finishes first
  else bgStart(); };
const finish = (natural) => { if (finished) return; finished = true;
  cv.pause(); cv.muted = true; if (voice) { voice.pause(); }
  // Loy, 2026-12-10: the quiet music plays on after the intro lands (3 s after the Connectome has settled, its own fade ends it); a skip or Escape ends it at once
  body.classList.remove('pre'); if (music && natural !== true) { music.pause(); } if (sfx) { sfx.pause(); }
  document.querySelectorAll('.gate-btn').forEach((e) => e.remove()); body.classList.remove('gate');
  if (logoVid) { logoVid.pause(); logoVid.style.display = 'none'; } if (crack) { crack.dispose(); crack = null; } if (crackCv) crackCv.style.display = 'none'; if (enterBtn) { enterBtn.remove(); } if (hello) { hello.remove(); hello = null; } if (intro) { intro.dispose(); }
  for (const id of ['still', 'dive', 'ilabel', 'itags']) { const e = document.getElementById(id); if (e) e.style.opacity = ''; }
  cv.style.transform = cx.style.transform = cx.style.opacity = cv.style.opacity = '';
  body.classList.remove('intro'); body.classList.add('done');
  try { cx.contentWindow.postMessage({ mapGuide: 'show' }, location.origin); } catch (e) { /* the map shows it itself once it loads */ }
  setTimeout(fitBrand, 400); try { landingHooks.holdStill(); } catch (e) { /* hook not wired yet */ } try { bgAfterIntro(natural); } catch (e) { /* music is optional */ } dispatchEvent(new CustomEvent('cipher:intro-landed')); };

// the logo: 75% of the Connectome's soma as it shows on screen (Loy), and never on top of anything in the map
const brand = document.querySelector('.brand');
let LCb = null; fetch('connectome/layout.json').then((r) => r.json()).then((j) => { LCb = j.core; }).catch(() => {});
const sizeBrand = () => { let st, d; try { d = cx.contentWindow.document; st = cx.contentWindow.__ob13.state(); } catch (e) { return false; }
  if (!st || !st.ready || !LCb || !brand) return false;
  const r = LCb.r * st.s, cxp = st.ox + LCb.x * st.s, cyp = st.oy + LCb.y * st.s;
  const box = (e) => [e, ...e.querySelectorAll('*')].map((n) => n.getBoundingClientRect()).filter((b) => b.width > 0 && b.height > 0)   // a label and its second line
    .reduce((u, b) => u ? { left: Math.min(u.left, b.left), right: Math.max(u.right, b.right), top: Math.min(u.top, b.top), bottom: Math.max(u.bottom, b.bottom) } : b, null);
  const barBox = d.getElementById('bar') ? box(d.getElementById('bar')) : null;
  const marks = [...d.querySelectorAll('#labels .lbl')].map(box).filter(Boolean);   // the map's labels
  const keep = (barBox ? [barBox] : []).concat(marks)
    .concat([{ left: cxp - r, right: cxp + r, top: cyp - r, bottom: cyp + r }]);
  const hits = () => { const b = brand.getBoundingClientRect();
    return keep.some((k) => b.left < k.right + 8 && b.right > k.left - 8 && b.top < k.bottom + 8 && b.bottom > k.top - 8); };
  let L = Math.round(Math.min(72, Math.max(36, 1.5 * r)));            // 75% of the soma's diameter
  for (; L > 36; L -= 2) { brand.style.setProperty('--logo', L + 'px'); if (!hits()) break; }
  brand.style.setProperty('--logo', L + 'px');
  // the map's own bar (CyberTrails map / Free graph): right under the logo when that spot is clear; if a bulb or label
  // is there, it moves to the top right beside the help button, or stacks into a narrow column under the logo
  const bar = d.getElementById('bar'), help = d.getElementById('guideHelp'); if (!bar) return true;
  const B = brand.getBoundingClientRect(), H = help && !help.hidden && !bar.contains(help) ? help.getBoundingClientRect() : null;   // the ? now sits inside the bar, beside its name
  const others = marks.concat([{ left: cxp - r, right: cxp + r, top: cyp - r, bottom: cyp + r }, B], H && H.width ? [H] : []);   // never the bar itself
  const clear = () => { const b = bar.getBoundingClientRect(); return b.right <= innerWidth - 8 && !others.some((k) => b.left < k.right + 8 && b.right > k.left - 8 && b.top < k.bottom + 8 && b.bottom > k.top - 8); };
  const below = Math.round(B.bottom + 12) + 'px';
  const spots = [{ top: below, left: '36px', right: 'auto' },
    { top: Math.round(B.top + (B.height - bar.offsetHeight) / 2) + 'px', left: 'auto', right: (H && H.width ? Math.round(innerWidth - H.left + 12) : 28) + 'px' },
    { top: below, left: '36px', right: 'auto', flexWrap: 'wrap', maxWidth: '150px', rowGap: '8px' }];
  for (const sp of spots) { Object.assign(bar.style, { flexWrap: '', maxWidth: '', rowGap: '' }, sp); if (clear()) break; }
  return true; };
const fitBrand = () => { let n = 0; const tryIt = () => { if (!sizeBrand() && ++n < 40) setTimeout(tryIt, 250); else if (n < 40) { setTimeout(sizeBrand, 1500); setTimeout(sizeBrand, 4000); } }; tryIt(); };   // again once the map has settled
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fitBrand, 300); });
addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.homeMap === 'closed') fitBrand(); });

if (reduced) { finish(); fitBrand(); }    // reduced motion: no entrance, no voice, straight to the Connectome
else {
  body.classList.add('intro');
  const q = new URLSearchParams(location.search), manual = q.has('manual');
  const labelsOn = q.get('labels') ? q.get('labels') !== 'off' : INTRO_LABELS;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const dive = document.getElementById('dive'), still = document.getElementById('still'), ilabel = document.getElementById('ilabel'), itags = document.getElementById('itags');
  const skipBtn = document.querySelector('.skip'), soundBtn = document.querySelector('.sound');
  skipBtn.addEventListener('click', finish);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') finish(); });
  // his soma and the eye distance, measured in each clip's frame (his look-around and the still of his soma), so the hand-over from video to still never jumps
  const SI = [0.497, 0.216], ZMAX = 2.7;   // where his soma sits in the speaking clip (fraction of its frame), and how far the picture moves in before his soma's light takes the screen
  // the landing: where the Connectome's soma sits once the map is at rest
  let LC = null; fetch('connectome/layout.json').then((r) => r.json()).then((j) => { LC = j.core; }).catch(() => {});
  const coreAt = () => { try { const st = cx.contentWindow.__ob13.state(); if (st.ready && LC) return [st.ox + LC.x * st.s, st.oy + LC.y * st.s]; } catch (e) { /* not ready */ }
    return [innerWidth * 0.5, innerHeight * 0.37]; };

  // the big key-word captions (lower third), one at a time; their words and times live with the scene in intro3d.js
  const LABELS = CAPTIONS;
  let lastLabel = -2;
  const showLabel = (T) => { if (!labelsOn) return; let k = -1; LABELS.forEach((l, i) => { if (T >= l[0] && T < l[1]) k = i; });
    if (k !== lastLabel) { lastLabel = k; if (k < 0) ilabel.classList.remove('on'); else { const l = LABELS[k]; ilabel.innerHTML = l[2]; ilabel.className = 'on' + (l[3] ? ' ' + l[3] : ''); } } };
  let tagEls = [];
  const showTags = (T) => { if (!labelsOn || !intro) return; const list = intro.tags(T);
    while (tagEls.length < list.length) { const e = document.createElement('span'); itags.appendChild(e); tagEls.push(e); }
    tagEls.forEach((e, i) => { const t = list[i]; if (!t) { e.style.display = 'none'; return; } e.style.display = ''; e.className = t.cls; e.textContent = t.text; e.style.left = t.x + 'px'; e.style.top = t.y + 'px'; }); };

  // geometry of the move into his mind: his soma goes to the centre of the screen as the picture moves in
  const aimIdle = () => { const r = cv.getBoundingClientRect(), vw = cv.videoWidth || 640, vh = cv.videoHeight || 640, k = Math.min(r.width / vw, r.height / vh);
    const px = (r.width - vw * k) / 2 + vw * k * SI[0], py = (r.height - vh * k) / 2 + vh * k * SI[1];
    return [innerWidth / 2 - (r.left + px), innerHeight / 2 - (r.top + py), k, px, py]; };
  let gateBtn = null;
  const placeLogo = () => { if (!logoVid) return; const b = logoBox(innerWidth, innerHeight); Object.assign(logoVid.style, { left: b.cx + 'px', top: b.cy + 'px', width: b.s + 'px', height: b.s + 'px' }); if (gateBtn) gateBtn.style.top = (b.cy + b.s * 0.5 + 10) + 'px'; if (crack) crack.resize(); };
  let G = null; const setup = () => { placeLogo(); cv.style.transform = '';   // measure him unzoomed (a resize or a test step in the middle of the zoom used to measure the zoomed picture)
    const a = aimIdle(); cv.style.transformOrigin = a[3] + 'px ' + a[4] + 'px'; G = { a, Zf: ZMAX }; return G; };
  const C0 = coreAt, MAPC = { v: null };
  const vt = (t) => t < TL.clip ? t : t >= TL.tail ? Math.min(TL.clip + TL.pad + (t - TL.tail), TL.clip + TL.pad + TL.tailLen - 0.04) : t >= TL.tail - 1.2 ? TL.clip + TL.pad + 0.02 : TL.clip - 0.05;   // where his picture is for a moment of the clock

  // the DOM part of every frame: the look-around and the glide, then the still, then the 3D scene, then the landing
  const frame = (T) => { if (!G) return;
    const back = T >= TL.back[0], [dx, dy] = G.a, m = back ? 0 : ease(span(T, TL.glide[0], TL.glide[1])), Z = 1 + (G.Zf - 1) * m * m, live = T >= TL.enter[0];
    cv.style.transform = 'translate(' + dx * m + 'px,' + dy * m + 'px) scale(' + Z + ')'; cv.style.opacity = T < TL.enter[1] + 0.1 ? String(ease(span(T, TL.pre - 0.4, TL.pre + 0.5))) : back ? String(1 - ease(span(T, TL.land[0], TL.land[1]))) : '0';
    // the opening: the logo plays, becomes a pane of glass, cracks and breaks; he is already there behind it (his first frame is held for the first 3 s of his video)
    if (logoVid) { logoVid.style.opacity = T < CK.still ? '1' : String(1 - ease(span(T, CK.still, CK.still + 0.25))); if (T > CK.still + 0.3) logoVid.style.display = 'none'; }
    if (crack) { if (T < CK.gone) { crack.render(T); } else { crack.dispose(); crack = null; crackCv.style.display = 'none'; } }
    still.style.opacity = '0';
    if (T >= TL.glide[0] - 0.3 && T < TL.back[1] + 0.1 && intro) { intro.render(T); }
    dive.style.opacity = live && T < TL.back[1] ? String(1 - ease(span(T, TL.back[0], TL.back[1]))) : '0';
    // the light of his soma grows out of his soma: the 3D layer (all light at this moment) is revealed through a growing round mask centred on it
    const e = span(T, TL.enter[0], TL.enter[1]);
    if (e > 0 && e < 1) { const R = e * e * Math.hypot(innerWidth, innerHeight) * 0.8, mk = 'radial-gradient(circle at ' + (innerWidth / 2 - dx * (1 - m)) + 'px ' + (innerHeight / 2 - dy * (1 - m)) + 'px, #000 ' + R * 0.5 + 'px, transparent ' + (R + 24) + 'px)';
      dive.style.webkitMaskImage = mk; dive.style.maskImage = mk; }
    else if (dive.style.maskImage !== 'none') { dive.style.webkitMaskImage = 'none'; dive.style.maskImage = 'none'; }
    // the landing: after his last words he gives way to the Connectome, which settles into place
    if (T >= TL.land[0] - 0.1) { const C = coreAt(); cx.style.transformOrigin = C[0] + 'px ' + C[1] + 'px'; const q = ease(span(T, TL.land[0], TL.land[1] + 0.15));
      cx.style.opacity = String(q); cx.style.transform = 'scale(' + (1.14 - 0.14 * q) + ')'; }
    body.classList.toggle('onhim', T < TL.glide[0] || T >= TL.back[1]);   // 2026-12-10: only while he is on screen (opening and closing), never in the Gateway scene
    if (hello) hello.classList.toggle('on', (T >= TL.pre + 0.4 && T < TL.glide[0]) || (T >= TL.back[1] && T < TL.land[0]));   // the title shows only where he speaks on screen (opening and closing), never during the Gateway scene
    showLabel(T); showTags(T); };
  window.__introFrame = frame;

  // THE MASTER CLOCK, HIS VOICE AND THE SOUND (Loy, 2026-11-23).
  // Lips: while CIPHER is on screen (opening and closing) his voice comes from the video file itself and the clock FOLLOWS the video, so his lips and
  // his words can never separate. Only the Gateway scene, where he is not on screen, uses the separate voice file.
  // Sound (Loy, 2026-11-23): the intro ALWAYS plays by itself the moment the visitor lands; it never stops to wait for anyone. Sound is ON by default,
  // every visit and every replay; turning it off is never remembered. A browser will not let a page make sound before the visitor's first touch, so
  // the intro starts silent with its subtitles and his voice comes on at their FIRST TOUCH ANYWHERE on the page (no button to find, nothing paused).
  // The video file holds the opening, then TL.pad seconds of his last frame in silence, then the closing: if a phone is slow to pause him, nothing of the closing is ever heard or seen early.
  const GW0 = 12.4 + SHIFT;                                                       // the Gateway voice file starts at this moment of the clock
  let T = 0, last = 0, running = false, started = false, wantSound = true, unlocked = false, unlockAt = 0, tail = 0, tailAt = 0, lastSeek = 0, primed = false;
  const audible = () => wantSound && unlocked;
  const syncBtn = () => { soundBtn.textContent = !unlocked ? 'Tap for sound' : wantSound ? 'Sound off' : 'Sound on'; soundBtn.classList.toggle('ask', !unlocked); soundBtn.setAttribute('aria-pressed', String(audible())); };
  const applySound = () => { introWantSound = wantSound; cv.muted = !audible(); if (voice) voice.muted = !audible(); if (music) music.muted = !audible(); if (sfx) sfx.muted = !audible(); if (logoVid) logoVid.muted = true; syncBtn(); };
  voice = new Audio('assets/video/cipher_intro_v3_gatevoice.mp3'); voice.preload = 'auto';
  // 2026-12-10: the emblem's sound now sits in the first seconds of his own video's sound (his voice is silent there), so ONE video carries all the sound and an iPhone cannot cut it; the emblem video itself stays silent
  // the quiet background music: starts midway through the glass breaking, at the same moment of the clock for everyone, and its own file ends it (fade included)
  const MUS0 = 3.5; let musicEnded = false; music = new Audio('assets/video/cipher_intro_v5_music.mp3'); music.preload = 'auto'; music.addEventListener('ended', () => { musicEnded = true; });
  // The visitor's first touch anywhere gives the browser's permission: his voice comes on at once, exactly where the clock is.
  // ONLY the end of a touch, a click or a key counts. Safari on iPhone does NOT accept the start of a touch (pointerdown): un-muting there makes
  // Safari pause him and gives no sound (the fault Loy hit on 2026-11-23: she had to press the Sound button). If a browser still refuses, we go
  // back to silent playing and keep listening, so the next touch tries again.
  const EVS = ['touchend', 'click', 'keydown'];
  const onScreen = () => T < TL.clip - 0.03 || (T >= TL.tail && T < TL.tail + TL.tailLen - 0.05);
  const listen = (on) => { for (const ev of EVS) (on ? addEventListener : removeEventListener)(ev, unlock, true); };
  const relock = () => { if (finished) return; unlocked = false; applySound(); if (started && onScreen() && cv.paused) cv.play().catch(() => {}); listen(true); };
  function unlock() { if (unlocked || finished) return; unlocked = true; unlockAt = performance.now(); listen(false); applySound();
    if (started && onScreen()) cv.play().catch(() => relock());                         // inside the touch itself, so Safari accepts it
    const g = T - GW0, inGate = g >= 0 && T < TL.tail; try { if (inGate) voice.currentTime = g; } catch (e) { /* not loaded yet */ }
    voice.play().then(() => { if (!(T - GW0 >= 0 && T < TL.tail)) voice.pause(); }).catch(() => {});
    setTimeout(() => { if (unlocked && started && onScreen() && cv.paused && !document.hidden) relock(); }, 400); }
  // (the first touch is the 'Welcome to CyberTrails' button below the emblem, Loy 2026-12-10, so nothing listens anywhere else until a browser refuses)
  soundBtn.addEventListener('click', () => { if (performance.now() - unlockAt < 600) return;      // that tap was the one that switched the sound on
    wantSound = !wantSound; applySound(); });
  const cvLive = () => !cv.paused && cv.readyState >= 2;
  const media = (now) => {                                                // keep the sound sources where the clock says they belong
    if (logoVid && T > 3.65 && !logoVid.paused) logoVid.pause();
    if (unlocked && !musicEnded && T >= MUS0 && music.paused && !document.hidden) { try { music.currentTime = Math.max(0, T - MUS0); } catch (e) { /* not loaded yet */ } music.play().catch(() => {}); }
    if (T >= TL.clip - 0.03 && T < TL.tail) { if (!cv.paused) cv.pause(); }
    if (T >= TL.tail - 1.2 && tail === 0 && !primed) { primed = true; try { cv.currentTime = TL.clip + TL.pad + 0.02; } catch (e) { /* not loaded yet */ } }   // his closing picture is made ready while he is still out of sight, so it starts sharp (Loy, 2026-11-25)
    if (T >= TL.tail && tail === 0) { tail = 1; tailAt = now; if (Math.abs(cv.currentTime - TL.clip - TL.pad - 0.02) > 0.05) cv.currentTime = TL.clip + TL.pad + 0.02; cv.play().catch(() => {}); cv.addEventListener('playing', () => { tail = 2; }, { once: true }); }
    if (tail === 1 && now - tailAt > 1500) tail = 2;                       // never wait on him for ever
    if (T >= TL.tail + TL.tailLen - 0.05 && !cv.paused) cv.pause();
    const g = T - GW0;
    if (g >= 0 && T < TL.tail) { if (!unlocked) { /* no permission yet: stay silent, the subtitles carry his words */ } else if (voice.paused) { try { voice.currentTime = g; } catch (e) { /* not loaded yet */ } voice.play().catch(() => {}); } else if (Math.abs(voice.currentTime - g) > 1.2 && now - lastSeek > 3000) { lastSeek = now; voice.currentTime = g; } }   // never chase the voice with small jumps: on a phone that made the sound choppy (Loy, 2026-11-23)
    else if (!voice.paused) voice.pause(); };
  const tick = (now) => { if (finished) return;
    if (running) { const dt = Math.min(0.1, (now - last) / 1000);
      // while he is on screen the clock runs smoothly and leans toward his video (a video's own time can advance in small steps on a phone, which made
      // the move into his head jerk); his lips are safe either way, because his voice and his picture are one file
      const lean = (target) => { const r = Math.min(1, (now - last) / 1000); T += r; const d = target - T; T = Math.abs(d) < 1 ? T + d * Math.min(1, r * 7) : target; };   // real elapsed time, so a slow phone cannot fall behind him
      if (T < TL.clip - 0.03 && cvLive()) lean(cv.currentTime);                               // opening: the clock follows his video
      else if (T >= TL.tail && tail === 1) T = TL.tail;                                                   // closing: wait the instant it takes him to start
      else if (T >= TL.tail && T < TL.tail + TL.tailLen - 0.05 && cvLive()) lean(TL.tail + Math.max(0, cv.currentTime - TL.clip - TL.pad));   // closing: the clock follows his video
      else { T += dt;                                                                                       // the Gateway scene: the clock runs on, and leans gently toward his voice so pictures and words stay together without ever jumping the sound
        if (unlocked && !voice.paused && T >= GW0 + 0.3 && T < TL.tail) { const d = GW0 + voice.currentTime - T; if (Math.abs(d) < 1.2) T += d * 0.06; } }
      media(now); frame(T); if (T >= TL.end) return finish(true); }
    last = now; requestAnimationFrame(tick); };
  window.__introState = () => ({ T, video: cv.currentTime, videoPaused: cv.paused, videoMuted: cv.muted, voice: voice.currentTime, voicePaused: voice.paused, voiceMuted: voice.muted, started, tail, wantSound, unlocked });   // for checking the sync
  const begin = () => { body.classList.remove('pre'); if (started) return; started = true; if (q.has('from')) T = +q.get('from') || 0; setup(); applySound(); running = true; last = performance.now(); requestAnimationFrame(tick); };
  document.addEventListener('visibilitychange', () => { if (!started || finished) return;
    if (document.hidden) { running = false; cv.pause(); voice.pause(); music.pause(); if (sfx) sfx.pause(); if (logoVid) logoVid.pause(); }
    else { running = true; last = performance.now(); if (T < TL.clip - 0.03 || (T >= TL.tail && T < TL.tail + TL.tailLen - 0.05)) cv.play().catch(() => {}); } });

  try { intro = createIntro3D(dive, q.get('q') ? { quality: q.get('q'), dpr: +(q.get('dpr') || 1), samples: 0 } : {}); } catch (e) { intro = null; }   // ?q= is the test rig only
  try { if (crackCv) crack = createCrack(crackCv, 'assets/video/cybertrails_logo_open_v5_still.jpg'); } catch (e) { crack = null; }   // if this scene cannot start, the intro simply begins with him
  if (!intro) finish();
  else {
    addEventListener('resize', () => { if (!finished) { setup(); intro.resize(); } });
    if (manual) {   // test mode: no clock, the page waits for window.__introGo(T)
      window.__introGo = async (t) => { await intro.ready; setup(); if (logoVid && t < CK.still + 0.6) { const lt = Math.min(t, 2.45); if (Math.abs(logoVid.currentTime - lt) > 0.01) { logoVid.currentTime = lt; await new Promise((r) => { logoVid.addEventListener('seeked', r, { once: true }); setTimeout(r, 1500); }); } }
        const tt = vt(t); if (Math.abs(cv.currentTime - tt) > 0.01) { cv.currentTime = tt; await new Promise((r) => { cv.addEventListener('seeked', r, { once: true }); setTimeout(r, 1500); }); }
        frame(t); frame(t); await new Promise((r) => setTimeout(r, 80)); return true; };
      cv.addEventListener('loadedmetadata', () => { cv.currentTime = 0; }, { once: true }); window.__ok = true;
    } else {
      // The start: the intro plays by itself at once. It first tries with sound (a few computers allow it); when the browser refuses, it starts the
      // same instant without sound, and his voice comes on at the visitor's first touch anywhere. It never waits.
      const roll = () => { const guard = setTimeout(begin, 1500); cv.addEventListener('playing', () => { clearTimeout(guard); begin(); }, { once: true }); if (cvLive()) { clearTimeout(guard); begin(); } };
      // Loy, 2026-11-23: on load, one second of stillness, then the intro plays with sound. "Welcome to CyberTrails" is a greeting on the screen,
      // not a button: it does nothing and nothing waits on it. The only buttons are Sound off and Skip intro.
      hello = document.createElement('div'); hello.className = 'welcome-intro'; hello.setAttribute('aria-hidden', 'true'); hello.textContent = 'Welcome to CyberTrails'; document.body.appendChild(hello);
      const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => addEventListener('load', r, { once: true }));
      const logoReady = logoVid ? new Promise((r) => { if (logoVid.readyState >= 2) r(); else logoVid.addEventListener('loadeddata', r, { once: true }); }) : Promise.resolve();
      const playLogo = () => { if (!logoVid) return; try { logoVid.currentTime = 0; } catch (e) { /* fine */ } logoVid.muted = !audible(); logoVid.play().catch(() => { logoVid.muted = true; logoVid.play().catch(() => {}); }); };
      // Loy, 2026-12-10: the page opens on her emblem, moving and silent (browsers allow no sound before a touch), with one small button under it:
      // "Welcome to CyberTrails". The touch starts everything with sound: the emblem plays once with its own sound and rolls on into him, the music and the rest.
      // Nothing starts by itself any more; Sound off and Skip intro appear when it starts.
      const start = async () => { await Promise.race([logoReady, new Promise((r) => setTimeout(r, 1000))]);   // 2026-12-10: the button and emblem show at once; his scene and the page finish loading behind it (they were waited for here, 4 s or more on a phone)
        try { cv.currentTime = 0; } catch (e) { /* fine */ }
        body.classList.add('gate'); placeLogo();
        let idleLoop = 0;
        if (logoVid) { logoVid.loop = false; logoVid.muted = true; logoVid.style.opacity = '1'; logoVid.play().catch(() => {});
          idleLoop = setInterval(() => { if (logoVid.currentTime > 2.45) { try { logoVid.currentTime = 0; } catch (e) { /* fine */ } if (logoVid.paused) logoVid.play().catch(() => {}); } }, 80); }   // the emblem's own motion, round and round, silent
        gateBtn = document.createElement('button'); gateBtn.type = 'button'; gateBtn.className = 'gate-btn'; gateBtn.textContent = 'Welcome to CyberTrails'; document.body.appendChild(gateBtn); placeLogo();
        const go = () => { if (started || finished) return; gateBtn.removeEventListener('click', go); clearInterval(idleLoop);
          // everything below happens inside the touch itself, so Safari and Chrome give the page its sound
          wantSound = true; unlocked = true; unlockAt = performance.now(); applySound();
          try { music.currentTime = 0; music.play().then(() => music.pause()).catch(() => {}); } catch (e) { /* fine */ }          // the music is unlocked now and starts later at its moment
          try { voice.play().then(() => voice.pause()).catch(() => {}); } catch (e) { /* fine */ }
          if (logoVid) { try { logoVid.currentTime = 0; } catch (e) { /* fine */ } logoVid.muted = true; logoVid.play().catch(() => {}); }
          body.classList.remove('gate', 'pre'); gateBtn.remove(); gateBtn = null;
          cv.muted = false;
          const rollWhenReady = () => Promise.race([intro.ready, new Promise((r) => setTimeout(r, 4000))]).then(roll);   // his scene is ready by the time the emblem has played; never start the clock before it
          cv.play().then(() => { rollWhenReady(); })
            .catch(() => { unlocked = false; cv.muted = true; cv.play().catch(() => { /* he shows as a still; the clock runs on its own */ }); applySound(); listen(true); rollWhenReady(); }); };
        gateBtn.addEventListener('click', go); };
      start();
    }
  }
}
