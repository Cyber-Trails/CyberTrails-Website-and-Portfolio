// Calm motion for visitors who ask for it (site audit, 2026-11-14): when a device is set to reduce motion, the looping
// CyberTrails logo holds still on its first frame instead of playing forever. Shared by every page.
const logos = () => document.querySelectorAll('.ss-brand video, .pp-emblem video, .brand video.logo');
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const apply = () => logos().forEach((v) => {
  if (mq.matches) { v.removeAttribute('autoplay'); v.pause(); try { v.currentTime = 0; } catch (e) { /* not loaded yet */ } }
  else if (v.paused) { const p = v.play(); if (p) p.catch(() => {}); } });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
mq.addEventListener('change', apply);
