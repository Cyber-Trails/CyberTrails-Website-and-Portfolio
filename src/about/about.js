// About: an editorial profile inside a lit sapphire world. Loy is the focal point (the main light sits behind her);
// her story reads in one pass; a faint trail of life landmarks rises behind it; one glass strip carries the recruiter facts.
import * as THREE from '../../vendor/three/three.module.min.js';
import { EffectComposer } from '../../vendor/three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../../vendor/three/addons/postprocessing/OutputPass.js';
import { person, bio, markers, facts } from './about-data.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const Q = new URLSearchParams(location.search);
const CAPTURE = Q.has('capture');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches && !CAPTURE;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- the profile ---------- */
$('ab-name').textContent = person.name;
$('ab-role').textContent = person.role;
$('ab-bio').innerHTML = bio.map((p) => `<p>${esc(p)}</p>`).join('');
$('ab-strip').innerHTML = facts.map((f) => `<li>${esc(f)}</li>`).join('');
$('ab-markers').innerHTML = markers.map((m, i) => `<li class="${i === markers.length - 1 ? 'next' : ''}">${esc(m)}</li>`).join('');
const markerEls = [...$('ab-markers').children];
const figure = document.querySelector('.ab-figure');

/* ---------- menu (narrow) ---------- */
const menuBtn = $('ab-menu');
menuBtn.addEventListener('click', () => { const open = document.body.classList.toggle('ab-menu-open'); menuBtn.setAttribute('aria-expanded', String(open)); });

let mx = 0, my = 0;
if (!reduced) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });

/* ---------- the living background ---------- */
const canvas = $('ab-gl');
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (err) { canvas.remove(); }

if (renderer) {
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0c2458, 0.0105);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 600);


/* the light environment (Apple / Framer school): one strong sapphire light behind Loy falling off
   through royal blue and midnight, a softer light behind Loy, drifting aurora tints, fine diagonal light streaks,
   a lens flare through the core and a glossy floor that mirrors it all. Rendered first, the 3D mesh goes on top. */
const bgScene = new THREE.Scene(), bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const bgMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uL: { value: new THREE.Vector2(.7, .6) }, uL2: { value: new THREE.Vector2(.2, .58) }, uHz: { value: .2 }, uFlare: { value: 1 } },
  vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform vec2 uRes; uniform float uTime; uniform vec2 uL; uniform vec2 uL2; uniform float uHz; uniform float uFlare;
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
    vec3 sky(vec2 uv, float asp){
      vec2 p = vec2(uv.x * asp, uv.y), L = vec2(uL.x * asp, uL.y), L2 = vec2(uL2.x * asp, uL2.y);
      // base: lighter navy low, deep midnight high
      vec3 col = mix(vec3(0.002, 0.010, 0.045), vec3(0.0004, 0.0018, 0.010), smoothstep(0.2, 0.95, uv.y));
      // aurora: slow flowing colour fields (sapphire, cyan, a touch of violet)
      float t = uTime * 0.025;
      float f1 = fbm(p * 1.4 + vec2(t, -t * 0.6)), f2 = fbm(p * 2.2 - vec2(t * 0.8, t * 0.3) + 7.0);
      col += vec3(0.0, 0.05, 0.30) * smoothstep(0.55, 0.92, f1) * 0.3;
      col += vec3(0.00, 0.10, 0.18) * smoothstep(0.58, 0.92, f2) * 0.4 * smoothstep(0.2, 0.9, uv.x);
      col += vec3(0.09, 0.03, 0.22) * smoothstep(0.5, 0.9, f2) * 0.5 * smoothstep(0.6, 0.0, uv.x) * smoothstep(0.3, 1.0, uv.y);
      // the main light behind Loy: royal halo, sapphire body, white-hot core
      vec2 q = (p - L) * vec2(0.85, 1.15); float d2 = dot(q, q);
      col += vec3(0.004, 0.045, 0.28) * exp(-d2 * 4.0);
      col += vec3(0.04, 0.30, 1.0) * exp(-d2 * 16.0) * 0.85;
      col += vec3(0.85, 0.93, 1.00) * exp(-d2 * 90.0) * 0.4;
      // softer light behind Loy
      vec2 q2 = p - L2; col += vec3(0.01, 0.05, 0.24) * exp(-dot(q2, q2) * 3.0) * 0.35;
      // fine diagonal light streaks, broken up so they read as light, not lines
      for (int k = 0; k < 4; k++){
        float fk = float(k), off = -0.55 + fk * 0.27 + 0.05 * sin(fk * 3.1);
        float s = p.y - (0.42 * p.x + off) - 0.035 * sin(p.x * 2.3 + fk * 1.7 + uTime * 0.04);
        float w = 0.0018 + 0.004 * h21(vec2(fk, 1.7));
        float along = smoothstep(0.35, 0.75, fbm(vec2(p.x * 1.8 + fk * 5.0, fk) + t * 2.0));
        vec3 tint = mix(vec3(0.08, 0.42, 1.0), vec3(0.15, 0.75, 1.0), h21(vec2(fk, 9.1)));
        col += tint * (exp(-s * s / (w * w)) * 0.18 + exp(-s * s / (w * w * 36.0)) * 0.012) * along;
      }
      // anamorphic flare through the core
      col += vec3(0.25, 0.55, 1.0) * exp(-pow((p.y - L.y) * 110.0, 2.0)) * exp(-abs(p.x - L.x) * 2.2) * 0.3 * uFlare;
      // a whisper of warmth high above the light
      vec2 q3 = p - (L + vec2(-0.25, 0.42)); col += vec3(0.10, 0.06, 0.02) * exp(-dot(q3, q3) * 6.0) * 0.5;
      return col;
    }
    void main(){
      vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
      vec3 col;
      if (uv.y > uHz) col = sky(uv, asp);
      else {
        // glossy floor: a softened mirror of the sky, darker with distance from the horizon, with fine ripples
        float dy = uHz - uv.y;
        vec2 m = vec2(uv.x + 0.004 * sin(uv.y * 900.0 + uTime * 0.6), uHz + dy * 1.6);
        col = sky(m, asp) * (0.3 * exp(-dy * 8.0) + 0.03);
        col *= 0.85 + 0.15 * sin(uv.y * 520.0);
        // warm lights along the floor, with vertical reflections
        for (int k = 0; k < 7; k++){
          float fk = float(k), x = 0.08 + fk * 0.14 + 0.03 * sin(fk * 2.0), y = uHz - 0.035 - 0.02 * h21(vec2(fk, 3.3));
          vec2 dd = vec2((uv.x - x) * asp, uv.y - y);
          vec3 warm = mix(vec3(1.0, 0.62, 0.25), vec3(0.4, 0.7, 1.0), step(0.6, h21(vec2(fk, 5.0))));
          col += warm * (exp(-dot(dd, dd) * 9000.0) * 0.9 + exp(-dd.x * dd.x * 4000.0) * exp(-abs(dd.y) * 18.0) * 0.08);
        }
      }
      // the horizon: a thin line of light, brightest under the main light
      float hz = exp(-pow((uv.y - uHz) * 150.0, 2.0)); float near = exp(-pow((uv.x - uL.x) * 2.2, 2.0));
      col += vec3(0.30, 0.62, 1.0) * hz * (0.1 + 0.6 * near);
      // edges fall to near-black; film grain against banding
      vec2 e = uv - vec2(0.55, 0.5); col *= 1.0 - smoothstep(0.28, 0.9, length(e * vec2(1.0, 1.25))) * 0.85;
      col += (h21(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.012;
      gl_FragColor = vec4(col, 1.0);
    }`,
});
bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat));
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(bgScene, bgCam));
const mainPass = new RenderPass(scene, camera); mainPass.clear = false; composer.addPass(mainPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.62, 0.45, 0.42);
composer.addPass(bloom); composer.addPass(new OutputPass());

const rnd = (() => { let s = 20261108; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296; })();

/* the trail of her life: rising from near the portrait to "What's Next", far and high on the right */
const FOV = 50, CAMZ = 30;
const MK = [[.05, .33, 52], [.11, .275, 60], [.17, .225, 68], [.235, .185, 78], [.30, .155, 90], [.37, .13, 104]];   // an arc rising over her, toward her name
function worldAt(fx, fy, d) { const asp = innerWidth / innerHeight, hh = d * Math.tan(THREE.MathUtils.degToRad((innerWidth < innerHeight ? 66 : FOV) / 2));
  return new THREE.Vector3((fx * 2 - 1) * hh * asp, (1 - 2 * fy) * hh, CAMZ - d); }
const nodePos = MK.map(([fx, fy, d]) => worldAt(fx, fy, d));
const chapters = nodePos;   // one node per landmark
const curve = new THREE.CatmullRomCurve3([worldAt(-.05, .42, 46), ...nodePos, worldAt(.42, .115, 120)], false, 'centripetal');
const tubeMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 } },
  vertexShader: 'varying vec2 vUv; varying float vDepth; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }',
  fragmentShader: `uniform float uTime; varying vec2 vUv; varying float vDepth;
    void main(){ float x = vUv.x;
      float pulse = pow(fract(x * 6.0 - uTime * 0.12), 18.0) + 0.6 * pow(fract(x * 2.5 - uTime * 0.07 + 0.37), 26.0);
      vec3 col = vec3(0.20,0.50,1.0) * 0.40 + vec3(0.80,0.92,1.0) * pulse * 0.55;
      gl_FragColor = vec4(col * smoothstep(260.0, 30.0, vDepth), 1.0); }`,
});
scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 500, 0.045, 8, false), tubeMat));
// a soft halo around the path so it reads as light, not a line
scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 300, 0.35, 10, false), new THREE.MeshBasicMaterial({ color: 0x1d4fb0, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
// small illuminated points between the landmarks
{ const pts = []; for (let k = 1; k < 60; k++) { if (k % 10 === 0) continue; pts.push(curve.getPoint(k / 60)); }
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbfe0ff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))); }

const shellMat = (warm) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uGlow: { value: 0.4 }, uWarm: { value: warm ? 1 : 0 } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: `uniform float uGlow; uniform float uWarm; varying vec3 vN; varying vec3 vV;
    void main(){ float f = 1.0 - max(dot(normalize(vN), normalize(vV)), 0.0);
      float rim = pow(f, 2.6); float spec = pow(max(dot(reflect(-normalize(vV), normalize(vN)), normalize(vec3(-0.5,0.8,0.4))), 0.0), 40.0);
      vec3 c = mix(vec3(0.25,0.55,1.0), vec3(1.0,0.72,0.45), uWarm * 0.35);
      gl_FragColor = vec4(c * rim * (0.35 + 0.7 * uGlow) + vec3(0.9,0.96,1.0) * spec * 0.7, 1.0); }`,
});
const sphereG = new THREE.SphereGeometry(1, 40, 28), ringG = new THREE.TorusGeometry(1.8, 0.02, 6, 140);
const nodes = nodePos.slice(0, chapters.length).map((p, i) => {
  const final = i === nodePos.length - 1, g = new THREE.Group(); g.position.copy(p);
  const core = new THREE.Mesh(sphereG, new THREE.MeshBasicMaterial({ color: final ? 0xfff1dd : 0xe8f3ff }));
  const shell = new THREE.Mesh(sphereG, shellMat(final)); shell.scale.setScalar(1.1);
  const ring = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0x8cc4ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.set(1.2 + i * .4, .5 * i, 0);
  g.add(core, shell, ring); g.scale.setScalar(final ? 1.05 : .7); scene.add(g);
  return { g, core, shell, ring, final, glow: 0 };
});

/* the neural mesh */
const MN = innerWidth < 700 ? 380 : 700, mpos = [], ph = [], sz = [], spd = [];
for (let k = 0; k < MN; k++) {
  mpos.push(new THREE.Vector3((rnd() * 2 - 1) * 90, (rnd() * 2 - 1) * 50, 12 - rnd() * 190));
  ph.push(rnd() * 6.283); sz.push(.5 + Math.pow(rnd(), 3) * 2.2); spd.push(.25 + rnd() * .9);
}
const edges = [];
for (let a = 0; a < MN; a++) {
  const near = [];
  for (let b = 0; b < MN; b++) if (b !== a) { const d = mpos[a].distanceToSquared(mpos[b]); if (d < 260) near.push([d, b]); }
  near.sort((x, y) => x[0] - y[0]); for (const [, b] of near.slice(0, 3)) if (a < b) edges.push([a, b]);
}
const pointMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
  vertexShader: `attribute float aPhase; attribute float aSize; attribute float aSpeed; uniform float uTime; uniform float uPR; varying float vB; varying float vFade;
    void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
      float s = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase); float flare = pow(s, 14.0);
      vB = 0.24 + 0.5 * s * s + flare * 1.5;
      vFade = smoothstep(230.0, 30.0, -mv.z) * smoothstep(0.5, 4.0, -mv.z);
      gl_PointSize = min(aSize * uPR * (1.0 + flare * 0.8) * 110.0 / -mv.z, 18.0 * uPR);
      gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying float vB; varying float vFade;
    void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); if (d > 0.5) discard;
      float core = pow(smoothstep(0.5, 0.0, d), 2.2);
      vec3 col = mix(vec3(0.3,0.6,1.0), vec3(0.92,0.97,1.0), clamp(vB - 0.9, 0.0, 1.0));
      gl_FragColor = vec4(col * core * vB * vFade, 1.0); }`,
});
const mGeo = new THREE.BufferGeometry().setFromPoints(mpos);
mGeo.setAttribute('aPhase', new THREE.Float32BufferAttribute(ph, 1)); mGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(sz, 1)); mGeo.setAttribute('aSpeed', new THREE.Float32BufferAttribute(spd, 1));
scene.add(new THREE.Points(mGeo, pointMat));
const lArr = new Float32Array(edges.length * 6);
edges.forEach(([a, b], k) => lArr.set([mpos[a].x, mpos[a].y, mpos[a].z, mpos[b].x, mpos[b].y, mpos[b].z], k * 6));
const lGeo = new THREE.BufferGeometry(); lGeo.setAttribute('position', new THREE.BufferAttribute(lArr, 3));
scene.add(new THREE.LineSegments(lGeo, new THREE.LineBasicMaterial({ color: 0x3f7fe0, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
const tie = [];
nodePos.slice(0, chapters.length).forEach((p) => mpos.map((m, k) => [m.distanceToSquared(p), k]).sort((x, y) => x[0] - y[0]).slice(0, 4).forEach(([, k]) => tie.push(p.x, p.y, p.z, mpos[k].x, mpos[k].y, mpos[k].z)));
const tGeo = new THREE.BufferGeometry(); tGeo.setAttribute('position', new THREE.Float32BufferAttribute(tie, 3));
scene.add(new THREE.LineSegments(tGeo, new THREE.LineBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));

/* sparks travelling the mesh and the trail */
const IM = innerWidth < 700 ? 60 : 120, PI = 14;
const imp = Array.from({ length: IM }, () => ({ e: Math.floor(rnd() * edges.length), t: rnd(), v: .35 + rnd() * .8 }));
const pimp = Array.from({ length: PI }, (_, k) => ({ t: k / PI, v: .012 + rnd() * .01 }));
const iGeo = new THREE.BufferGeometry();
iGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((IM + PI) * 3), 3));
iGeo.setAttribute('aPhase', new THREE.BufferAttribute(new Float32Array(IM + PI).fill(1.57), 1));
iGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(IM + PI).map((_, k) => (k < IM ? 1.6 : 3)), 1));
iGeo.setAttribute('aSpeed', new THREE.BufferAttribute(new Float32Array(IM + PI), 1));
const impPts = new THREE.Points(iGeo, pointMat); impPts.frustumCulled = false; scene.add(impPts);
const iArr = iGeo.attributes.position.array, tmp = new THREE.Vector3();
function stepImpulses(dt) {
  imp.forEach((p, k) => { p.t += dt * p.v * .5; if (p.t > 1) { p.t = 0; p.e = Math.floor(rnd() * edges.length); }
    const [a, b] = edges[p.e]; tmp.copy(mpos[a]).lerp(mpos[b], p.t); iArr.set([tmp.x, tmp.y, tmp.z], k * 3); });
  pimp.forEach((p, k) => { p.t = (p.t + dt * p.v) % 1; curve.getPoint(p.t, tmp); iArr.set([tmp.x, tmp.y, tmp.z], (IM + k) * 3); });
  iGeo.attributes.position.needsUpdate = true;
}

/* depth: a few large, soft out-of-focus lights drifting close to the camera */
const BK = innerWidth < 700 ? 8 : 14, bk = [];
for (let k = 0; k < BK; k++) bk.push({ x: (rnd() * 2 - 1) * 26, y: (rnd() * 2 - 1) * 15, z: 4 + rnd() * 14, ph: rnd() * 6.283, s: 1.4 + rnd() * 2.6 });
const bkGeo = new THREE.BufferGeometry();
bkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BK * 3), 3));
bkGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(bk.map((b) => b.s)), 1));
const bkMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { uPR: { value: renderer.getPixelRatio() } },
  vertexShader: `attribute float aSize; uniform float uPR; varying float vA;
    void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vA = smoothstep(2.0, 8.0, -mv.z) * 0.5;
      gl_PointSize = min(aSize * uPR * 260.0 / -mv.z, 140.0 * uPR); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying float vA;
    void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
      float disc = smoothstep(0.5, 0.36, d) * 0.55 + smoothstep(0.5, 0.0, d) * 0.45;
      gl_FragColor = vec4(vec3(0.16,0.34,0.75) * disc * vA * 0.32, 1.0); }`,
});
const bkPts = new THREE.Points(bkGeo, bkMat); bkPts.frustumCulled = false; scene.add(bkPts);
function stepBokeh(t) {
  const a = bkGeo.attributes.position.array;
  bk.forEach((b, k) => { a.set([b.x + Math.sin(t * .05 + b.ph) * 2, b.y + Math.cos(t * .04 + b.ph) * 1.5, b.z], k * 3); });
  bkGeo.attributes.position.needsUpdate = true;
}

/* frame */
const look = new THREE.Vector3(0, 0, -60);
const proj = new THREE.Vector3();
function render(t, dt) {
  camera.position.set(Math.sin(t * .05) * 1.6 + mx * .9, Math.cos(t * .07) * .8 - my * .6, CAMZ);
  camera.lookAt(look); camera.updateMatrixWorld();
  tubeMat.uniforms.uTime.value = t; pointMat.uniforms.uTime.value = t; bgMat.uniforms.uTime.value = t;
  const wave = (t * .22) % (nodes.length + 2);           // a calm glow travels up the trail, landmark to landmark
  nodes.forEach((n, i) => {
    const g = Math.max(0, 1 - Math.abs(wave - i) * 1.2);
    n.glow += ((n.final ? .55 + .45 * (0.5 + 0.5 * Math.sin(t * 2.2)) : g * .8) - n.glow) * Math.min(1, dt * 3);
    n.shell.material.uniforms.uGlow.value = .25 + n.glow * 1.2;
    n.core.scale.setScalar(.3 * (1 + n.glow * .5) * (n.final ? 1 + .1 * Math.sin(t * 2.4) : 1));
    n.ring.rotation.z = t * .25 + i; n.ring.material.opacity = .2 + n.glow * .45;
    proj.copy(n.g.position).project(camera);
    const el = markerEls[i]; if (el) { el.style.transform = `translate3d(${((proj.x * .5 + .5) * innerWidth).toFixed(1)}px, ${((-proj.y * .5 + .5) * innerHeight + 16).toFixed(1)}px, 0) translateX(-50%)`; el.style.opacity = (.32 + n.glow * .5).toFixed(2); }
  });
  stepImpulses(dt); stepBokeh(t);
  composer.render();
}
function placeLights() {
  const r = figure.getBoundingClientRect(), H = innerHeight, W = innerWidth;
  // the main light sits behind Loy (head and shoulders): she is the focal point
  bgMat.uniforms.uL.value.set((r.left + r.width * .5) / W, 1 - (r.top + r.height * .34) / H);
  const pr = document.querySelector('.ab-profile').getBoundingClientRect();
  bgMat.uniforms.uL2.value.set((pr.left + pr.width * .45) / W, 1 - (pr.top + pr.height * .4) / H);
  bgMat.uniforms.uHz.value = innerWidth > 900 ? clamp(1 - (r.bottom - 4) / H, .06, .3) : .03;
  bgMat.uniforms.uFlare.value = innerWidth > 900 ? 1 : 0;
}
function resize() {
  renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight); bloom.resolution.set(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth < innerHeight ? 66 : 50; camera.updateProjectionMatrix();
  bgMat.uniforms.uRes.value.set(innerWidth * renderer.getPixelRatio(), innerHeight * renderer.getPixelRatio()); placeLights();
}
addEventListener('resize', resize); resize();
setTimeout(placeLights, 2200);

if (CAPTURE) {
  let prev = 0;
  window.__ab = (t) => { const dt = Math.max(1 / 60, t - prev); prev = t; render(t, dt); return true; };
  window.__abReady = true;
} else {
  let last = performance.now(), time = 0, visible = true;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; last = performance.now(); });
  const loop = (now) => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (visible) { time += reduced ? 0 : dt; render(time, reduced ? 0 : dt); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
}
