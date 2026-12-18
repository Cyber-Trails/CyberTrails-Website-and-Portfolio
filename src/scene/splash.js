// CyberTrails hero: the CIPHER Connectome (OB3 look) on the left, CIPHER on the right looking across at it,
// a quiet stream of light between them, and a deep, layered midnight space behind.
import * as THREE from '../../vendor/three/three.module.min.js';
import { EffectComposer } from '../../vendor/three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from '../../vendor/three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from '../../vendor/three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../../vendor/three/addons/postprocessing/OutputPass.js';
import { pointMaterial, lineMaterial, backdropMaterial } from './materials.js';
import { OB3Connectome } from './ob3Connectome.js';
import { LiquidGlass } from '../shaders/liquidGlassPass.js';

function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export async function startSplash({ canvas, labelLayer, cipherCfg, connectomeData, reducedMotion, onHover, onSelect }) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.hardwareConcurrency || 4) <= 4;
  const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x050913, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  const CAM_Z = 16;
  camera.position.set(0, 0, CAM_Z);
  const shared = { uTime: { value: 0 }, uScale: { value: 150 * dpr }, uTwinkle: { value: reducedMotion ? 0 : 1 } };

  // ---------- backdrop: midnight with soft light pools and slow haze (depth, never flat) ----------
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backdropMaterial(shared));
  back.frustumCulled = false; back.renderOrder = -10; scene.add(back);
  const bu = back.material.uniforms;

  // ---------- starfield in two depths ----------
  const r = rng(5);
  const starLayer = (n, zMin, zMax, sizeK, bright) => {
    const p = new Float32Array(n * 3), s = new Float32Array(n), c = new Float32Array(n * 3), ph = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      p.set([(r() * 2 - 1) * 80, (r() * 2 - 1) * 45, zMin - r() * (zMax - zMin)], i * 3);
      s[i] = (0.5 + Math.pow(r(), 3) * 1.4) * sizeK;
      new THREE.Color().setHSL(0.58 + r() * 0.06, 0.5, 0.6 + r() * 0.3).multiplyScalar(bright * (0.4 + r() * 0.6)).toArray(c, i * 3);
      ph[i] = r() * 6.28;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(s, 1));
    g.setAttribute('aColor', new THREE.BufferAttribute(c, 3)); g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    const m = new THREE.Points(g, pointMaterial(shared, { near: 0, far: 1, minFade: 1 })); scene.add(m); return m;
  };
  const starsFar = starLayer(small ? 500 : 1000, 60, 90, 1, 0.55);
  const starsNear = starLayer(small ? 120 : 240, 24, 40, 1.3, 0.7);

  // ---------- the Connectome ----------
  const net = new OB3Connectome(shared, connectomeData, { small });
  scene.add(net.group);

  // ---------- CIPHER: his idle clips, exactly as made ----------
  // Each clip is stacked: his frame on top, his transparency below. He is composited as the very last
  // step, directly in screen colours, so nothing (colour conversion, glow, bloom) touches his frames.
  const useWebm = document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== '';
  const clips = cipherCfg.video.clips.map(c => {
    const v = document.createElement('video');
    v.src = useWebm ? c.webm : c.mp4; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    const t = new THREE.VideoTexture(v); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
    return { video: v, tex: t, plays: c.plays || 1 };
  });
  await new Promise(res => { const v = clips[0].video; if (v.readyState >= 2) return res(); v.addEventListener('loadeddata', res, { once: true }); v.addEventListener('error', res, { once: true }); setTimeout(res, 5000); });
  const VW = cipherCfg.video.width, VH = cipherCfg.video.height;
  const order = []; clips.forEach((c, i) => { for (let k = 0; k < c.plays; k++) order.push(i); });
  let step = 0;
  const cipherPass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tVideo: { value: clips[0].tex }, uRect: { value: new THREE.Vector4(0.6, 0, 1, 1) },
      uTexel: { value: new THREE.Vector2(1 / VW, 1 / (VH * 2)) }, uFade: { value: 0.2 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform sampler2D tDiffuse; uniform sampler2D tVideo; uniform vec4 uRect; uniform vec2 uTexel; uniform float uFade;
      varying vec2 vUv;
      void main() {
        vec4 base = texture2D(tDiffuse, vUv);
        vec2 q = (vUv - uRect.xy) / (uRect.zw - uRect.xy);
        if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) { gl_FragColor = base; return; }
        vec3 c = texture2D(tVideo, vec2(q.x, clamp(0.5 + q.y * 0.5, 0.5 + uTexel.y, 1.0))).rgb;   // his frame, as is
        float a = texture2D(tVideo, vec2(q.x, clamp(q.y * 0.5, 0.0, 0.5 - uTexel.y))).r;          // his transparency
        a = clamp(a, 0.0, 1.0) * smoothstep(0.0, uFade, q.y);                                     // soft fade at the bottom of the bust
        gl_FragColor = vec4(mix(base.rgb, c, a), 1.0);
      }`,
  });
  const playClip = i => { const c = clips[i]; c.video.currentTime = 0; const p = c.video.play(); if (p) p.catch(() => {}); cipherPass.uniforms.tVideo.value = c.tex; };
  clips.forEach(c => c.video.addEventListener('ended', () => { if (reducedMotion) return; step = (step + 1) % order.length; playClip(order[step]); }));
  playClip(order[0]);
  const cipherBox = { cx: 0, cy: 0, w: 1, h: 1, base: new THREE.Vector2() };

  // ---------- the stream: a quiet line of light from CIPHER to the Soma ----------
  const STREAM_N = small ? 36 : 64;
  const stp = new Float32Array(STREAM_N * 3), sts = new Float32Array(STREAM_N), stc = new Float32Array(STREAM_N * 3), stt = new Float32Array(STREAM_N);
  for (let i = 0; i < STREAM_N; i++) { stt[i] = Math.random(); sts[i] = 0.9 + Math.random() * 0.8; }
  const stg = new THREE.BufferGeometry();
  for (const [k, arr, n] of [['position', stp, 3], ['aSize', sts, 1], ['aColor', stc, 3]]) { const a = new THREE.BufferAttribute(arr, n); a.setUsage(THREE.DynamicDrawUsage); stg.setAttribute(k, a); }
  stg.setAttribute('aPhase', new THREE.BufferAttribute(new Float32Array(STREAM_N), 1));
  const streamPts = new THREE.Points(stg, pointMaterial({ ...shared, uTwinkle: { value: 0 } }, { near: 10, far: 22, minFade: 0.6 }));
  streamPts.frustumCulled = false; scene.add(streamPts);
  const STL = 80; const stLine = new Float32Array(STL * 3), stLineC = new Float32Array(STL * 3);
  const stlg = new THREE.BufferGeometry();
  const stlPos = new THREE.BufferAttribute(stLine, 3); stlPos.setUsage(THREE.DynamicDrawUsage);
  stlg.setAttribute('position', stlPos); stlg.setAttribute('aColor', new THREE.BufferAttribute(stLineC, 3));
  scene.add(new THREE.Line(stlg, lineMaterial(shared, { near: 10, far: 22, minFade: 0.6 })));
  let curve = null;
  const cipherCoreWorld = new THREE.Vector3();

  // ---------- post: scene -> strict bloom -> liquid glass -> output -> CIPHER, untouched, last ----------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 1.0, 0.3, 0.85);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(cipherPass);
  const glass = new LiquidGlass();       // glass controls sit above everything, CIPHER included
  composer.addPass(glass.pass);

  // ---------- labels for the Parts (crisp page text that follows the 3D nodes) ----------
  const labels = new Map();
  for (const n of net.nodes) {
    if (n.kind !== 'part') continue;
    const el = document.createElement('div');
    el.className = 'node-label' + (n.info.family === 'security' ? ' gold' : '') + (n.info.family === 'blog' ? ' blog' : '');
    el.textContent = n.label; labelLayer.append(el); labels.set(n, el);
  }
  const childLabels = [];   // chapter names appear while their Part is hovered or open
  for (let i = 0; i < 14; i++) { const el = document.createElement('div'); el.className = 'node-label child'; el.hidden = true; labelLayer.append(el); childLabels.push(el); }

  // ---------- layout ----------
  let W = 1, H = 1, portrait = false;
  const rot = { x: 0.1, y: 0 };
  const tmp = new THREE.Vector3();
  function viewSize(z) { const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (CAM_Z - z); return [h * camera.aspect, h]; }
  function toUv(v) { tmp.copy(v).project(camera); return new THREE.Vector2((tmp.x + 1) / 2, (tmp.y + 1) / 2); }
  function layout() {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H, false); composer.setSize(W, H);
    glass.setSize(W * dpr, H * dpr);
    bloom.resolution.set(W * (small ? 0.5 : 0.7), H * (small ? 0.5 : 0.7));
    camera.aspect = W / H; portrait = camera.aspect < 0.9;
    camera.fov = portrait ? 52 : 40; camera.updateProjectionMatrix();
    camera.position.set(0, 0, CAM_Z); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
    const [vw, vh] = viewSize(0);
    const ar = cipherCfg.video.width / cipherCfg.video.height;
    let ch, cx, cy, nx, ny, ns;
    if (!portrait) {
      ch = Math.min(vh * 0.88, (vw * 0.38) / ar);
      cx = vw / 2 - Math.max(vw * 0.2, ch * ar * 0.5 - vw * 0.01); cy = -vh / 2 + ch / 2;
      const target = Math.min(vh * 0.3, vw * 0.19); ns = target / 3.6;
      nx = -vw / 2 + vw * 0.31; ny = vh * 0.16;
    } else {
      ch = Math.min(vh * 0.4, vw * 0.95 / ar);
      cx = 0; cy = vh * 0.5 - ch / 2 - vh * 0.075;
      const target = Math.min(vw * 0.4, vh * 0.15); ns = target / 3.6;
      nx = 0; ny = -vh * 0.1;
    }
    cipherBox.cx = cx; cipherBox.cy = cy; cipherBox.w = ch * ar; cipherBox.h = ch; cipherBox.base.set(cx, cy);
    net.group.position.set(nx, ny, 0); net.group.scale.setScalar(ns); net.group.userData.base = net.group.position.clone();
    net.group.rotation.set(rot.x, rot.y, 0); net.group.updateMatrixWorld(true);
    const [u, v] = cipherCfg.anchors[cipherCfg.streamFrom];
    cipherCoreWorld.set(cx + (u - 0.5) * ch * ar, cy + (0.5 - v) * ch, 0.3);
    const end = net.coreWorld(new THREE.Vector3());
    const mid1 = cipherCoreWorld.clone().lerp(end, 0.33).add(new THREE.Vector3(0, portrait ? 0 : 1.2, 1.0));
    const mid2 = cipherCoreWorld.clone().lerp(end, 0.7).add(new THREE.Vector3(portrait ? -0.5 : 0, portrait ? 0 : 0.9, 0.7));
    curve = new THREE.CatmullRomCurve3([cipherCoreWorld.clone(), mid1, mid2, end]);
    for (let i = 0; i < STL; i++) {
      curve.getPoint(i / (STL - 1)).toArray(stLine, i * 3);
      new THREE.Color(0x5fe1ff).multiplyScalar(0.1 + 0.12 * Math.sin(Math.PI * i / (STL - 1))).toArray(stLineC, i * 3);
    }
    stlg.attributes.position.needsUpdate = true; stlg.attributes.aColor.needsUpdate = true;
    bu.uAspect.value = camera.aspect;
    bu.uCipher.value.copy(toUv(new THREE.Vector3(cx, cy, 0)));
    bu.uNet.value.copy(toUv(end));
  }
  window.addEventListener('resize', layout);
  layout();

  function updateCipherRect() {
    const p0 = new THREE.Vector3(cipherBox.cx - cipherBox.w / 2, cipherBox.cy - cipherBox.h / 2, 0).project(camera);
    const p1 = new THREE.Vector3(cipherBox.cx + cipherBox.w / 2, cipherBox.cy + cipherBox.h / 2, 0).project(camera);
    cipherPass.uniforms.uRect.value.set((p0.x + 1) / 2, (p0.y + 1) / 2, (p1.x + 1) / 2, (p1.y + 1) / 2);
  }

  // ---------- interaction: drag to turn, hover to name, click to open ----------
  let dragging = false, moved = 0, lastX = 0, lastY = 0, velY = 0, hovered = null, selected = null;
  const pointer = new THREE.Vector2(), ease = new THREE.Vector2();
  const local = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  function setHover(n) {
    if (hovered === n) return; hovered = n;
    canvas.style.cursor = n ? 'pointer' : (dragging ? 'grabbing' : 'grab');
    if (n) net.flashNode(n, 0.6);
  }
  canvas.addEventListener('pointerdown', e => { dragging = true; moved = 0; [lastX, lastY] = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    pointer.set(e.clientX / W * 2 - 1, e.clientY / H * 2 - 1);
    if (dragging) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY; moved += Math.abs(dx) + Math.abs(dy);
      velY = dx * 0.004; rot.y += velY; rot.x = THREE.MathUtils.clamp(rot.x + dy * 0.003, -0.6, 0.6);
      [lastX, lastY] = [e.clientX, e.clientY]; canvas.style.cursor = 'grabbing';
    } else if (e.pointerType === 'mouse') { const [x, y] = local(e); setHover(net.pick(x, y, camera, W, H)); }
  });
  canvas.addEventListener('pointerup', e => {
    dragging = false;
    if (moved < 8) { const [x, y] = local(e); const n = net.pick(x, y, camera, W, H); selected = n; onSelect && onSelect(n); }
    canvas.style.cursor = hovered ? 'pointer' : 'grab';
  });
  canvas.addEventListener('pointerleave', () => { if (!dragging) setHover(null); });
  canvas.style.cursor = 'grab';
  const api = {
    select(n) { selected = n; onSelect && onSelect(n); if (n) net.flashNode(n, 1); },
    selectById(id) { const n = net.nodes.find(m => m.info && m.info.id === id); if (n) api.select(n); },
  };

  // ---------- loop ----------
  const motion = reducedMotion ? 0.2 : 1;
  let last = performance.now(), visible = true, raf = 0, warned = false;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  const v3 = new THREE.Vector3();
  let skyArrive = 3;

  function frame(now) { raf = 0; try { tick(now); } catch (e) { if (!warned) { console.warn('frame skipped', e); warned = true; } } if (visible) raf = requestAnimationFrame(frame); }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000; shared.uTime.value = t; bu.uTime.value = t;

    // gentle parallax: nearer layers move more than farther ones
    ease.lerp(pointer, Math.min(1, dt * 2));
    camera.position.set(ease.x * 0.3 * motion, -ease.y * 0.18 * motion, CAM_Z); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
    starsFar.position.set(-ease.x * 2.2 * motion, ease.y * 1.1 * motion, 0);
    starsNear.position.set(-ease.x * 1.2 * motion, ease.y * 0.6 * motion, 0);
    cipherBox.cx = cipherBox.base.x + ease.x * 0.18 * motion; cipherBox.cy = cipherBox.base.y - ease.y * 0.08 * motion;
    updateCipherRect();

    if (!dragging) { rot.y += 0.035 * motion * dt + velY; velY *= Math.exp(-dt * 3); if (Math.abs(velY) < 1e-4) velY = 0; }
    net.group.rotation.set(rot.x, rot.y, 0);

    // the stream: small, slow lights; every few seconds the Soma brightens softly as one arrives
    for (let i = 0; i < STREAM_N; i++) {
      stt[i] = (stt[i] + dt * (0.06 + (i % 5) * 0.008) * motion) % 1;
      curve.getPoint(stt[i], v3); v3.toArray(stp, i * 3);
      const f = Math.sin(Math.PI * stt[i]) * 0.55;
      stc[i * 3] = 0.1 * f; stc[i * 3 + 1] = 0.62 * f; stc[i * 3 + 2] = 0.85 * f;
    }
    for (const k of ['position', 'aSize', 'aColor']) stg.attributes[k].needsUpdate = true;
    skyArrive -= dt * motion; if (skyArrive <= 0) { skyArrive = 5 + Math.random() * 3; net.arrive(); }

    net.update(dt, motion);
    glass.update(dpr, H, t);

    // labels follow their nodes; nearer ones are brighter
    for (const [n, el] of labels) {
      const s = net.screenOf(n, camera, W, H);
      const near = 1 - THREE.MathUtils.clamp((s.z - 0.985) / 0.01, 0, 1);
      el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
      el.style.opacity = (0.45 + 0.55 * near).toFixed(2);
      el.classList.toggle('on', n === hovered || n === selected || (selected && selected.part === n));
      el.classList.toggle('quiet', portrait && !(n === hovered || n === selected || (selected && selected.part === n)));
    }
    const kids = [hovered, selected].filter((m, i, arr) => m && m.kind === 'chapter' && arr.indexOf(m) === i);   // only the chapter you point at or open
    childLabels.forEach((el, i) => {
      const n = kids[i]; if (!n) { el.hidden = true; return; }
      const s = net.screenOf(n, camera, W, H);
      el.hidden = false; el.textContent = n.label; el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
      el.classList.toggle('on', n === hovered || n === selected);
    });
    if (hovered && onHover) onHover(hovered, net.screenOf(hovered, camera, W, H));
    else if (onHover) onHover(null);

    composer.render();
  }
  raf = requestAnimationFrame(frame);
  return api;
}
