// CyberTrails 3D stage engine (Three.js r170). Shared by every page.
// The scene is laid out in plate pixels (1586 x 992, y down) so HTML text placed in the same plate pixels sits exactly
// on the 3D objects. The camera uses an off-axis frustum: the plane z = 0 always maps pixel-exact to the plate, while
// layers behind it (world, network) and in front of it (coins) shift with the cursor, which gives real parallax depth.
// Objects are built from DOM anchor boxes: a glass slab, a glass pill, a chrome coin or a badge token is attached to
// an element and follows it. Hover and selection drive the materials (lift, rim light, refraction, bloom), not colours.
import * as THREE from '../../vendor/three/three.module.min.js';
import { RoomEnvironment } from '../../vendor/three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from '../../vendor/three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../../vendor/three/addons/postprocessing/OutputPass.js';
import { LiquidGlass } from '../shaders/liquidGlassPass.js';

export const PW = 1586, PH = 992;
const lerp = (a, b, k) => a + (b - a) * k;

/* ---------- shapes and textures ---------- */
export function roundedRect(w, h, r, s = new THREE.Shape()) {
  const x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
const ringShape = (w, h, r, inset) => { const s = roundedRect(w, h, r); const hole = new THREE.Path(); roundedRect(w - inset * 2, h - inset * 2, Math.max(1, r - inset), hole); s.holes.push(hole); return s; };
const texCache = new Map();
export function loadTexture(src) {
  if (!texCache.has(src)) texCache.set(src, new Promise((ok) => new THREE.TextureLoader().load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, () => ok(null))));
  return texCache.get(src);
}
const loadImg = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
function canvasTex(draw, S = 256) { const c = document.createElement('canvas'); c.width = c.height = S; draw(c.getContext('2d'), S); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; }
const softDot = canvasTex((x, S) => { const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }, 64);
const shadowTex = canvasTex((x, S) => { const g = x.createRadialGradient(S / 2, S / 2, S * .2, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(0,4,16,.85)'); g.addColorStop(1, 'rgba(0,4,16,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }, 128);
const glareTex = canvasTex((x, S) => { let g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(.3, 'rgba(255,255,255,.1)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); });

/* ---------- batched light lines and glows (network, circuits, impulses) ---------- */
const lineVS = `attribute vec4 c; varying vec4 vc; void main(){ vc = c; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const lineFS = `varying vec4 vc; void main(){ gl_FragColor = vec4(vc.rgb * vc.a, vc.a); }`;
const ptVS = `attribute vec4 c; attribute float s; uniform float uScale; varying vec4 vc; void main(){ vc = c; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = s * uScale; gl_Position = projectionMatrix * mv; }`;
const ptFS = `uniform sampler2D map; varying vec4 vc; void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard; float a = (smoothstep(.42, .05, d) + pow(1.0 - d, 3.0) * .28) * vc.a; gl_FragColor = vec4(vc.rgb * a, a); }`;
class Batch {
  constructor(max, points, scaleU) {
    this.max = max; this.n = 0; this.points = points;
    const g = new THREE.BufferGeometry(), v = points ? 1 : 2;
    this.pos = new Float32Array(max * v * 3); this.col = new Float32Array(max * v * 4); this.siz = points ? new Float32Array(max) : null;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('c', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    if (points) g.setAttribute('s', new THREE.BufferAttribute(this.siz, 1).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({ vertexShader: points ? ptVS : lineVS, fragmentShader: points ? ptFS : lineFS, transparent: true, depthWrite: false, depthTest: true,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: points ? { map: { value: softDot }, uScale: scaleU } : {} });
    this.obj = points ? new THREE.Points(g, m) : new THREE.LineSegments(g, m); this.obj.frustumCulled = false; this.geo = g;
  }
  clear() { this.n = 0; }
  seg(x0, y0, z0, x1, y1, z1, r, g, b, a0, a1 = a0) { if (this.n >= this.max) return; const i = this.n++, p = this.pos, c = this.col;
    p.set([x0, -y0, z0, x1, -y1, z1], i * 6); c.set([r, g, b, a0, r, g, b, a1], i * 8); }
  dot(x, y, z, size, r, g, b, a) { if (this.n >= this.max) return; const i = this.n++; this.pos.set([x, -y, z], i * 3); this.col.set([r, g, b, a], i * 4); this.siz[i] = size; }
  flush() { this.geo.setDrawRange(0, this.n * (this.points ? 1 : 2)); this.geo.attributes.position.needsUpdate = true; this.geo.attributes.c.needsUpdate = true; if (this.points) this.geo.attributes.s.needsUpdate = true; }
}

/* ---------- the light ribbon (set aside, not used on any page yet): a flowing lens of light, white core with sapphire and gold fringes.
   Loy, 2026-11-09: meant as a focused spotlight accent, never a background glare behind content. ---------- */
const ribbonFS = `
  uniform float uTime, uBoost, uHot; uniform vec2 uSize; varying vec2 vUv;
  float strand(vec2 p, float f, float ph, float amp, float w) {
    float env = exp(-pow(p.x * 2.2, 2.0));                       // a lens: thick in the middle, fading to points
    float y = amp * env * sin(p.x * f + uTime * .6 + ph) + .25 * amp * env * sin(p.x * f * 2.3 - uTime * .9 + ph * 1.7);
    float d = abs(p.y - y) / max(.0001, w * (.25 + env));
    return exp(-d * d) * env;
  }
  vec3 ribbon(vec2 p) {
    float a = strand(p, 3.1, 0.0, .03, .0045) + .8 * strand(p, 2.4, 2.1, .036, .0035) + .6 * strand(p, 3.7, 4.2, .025, .003);
    return vec3(a);
  }
  void main() {
    vec2 p = (vUv - .5) * vec2(1.0, uSize.y / uSize.x);
    float r = ribbon(p + vec2(0.0, .0025)).r, g = ribbon(p).g, b = ribbon(p - vec2(0.0, .0025)).b;
    vec3 c = vec3(r * 1.15, g, b * 1.25);
    c = mix(c, c * vec3(1.0, .78, .5), smoothstep(.0, .5, abs(p.x)) * .6);    // warm gold toward the tips
    c += vec3(.25, .55, 1.0) * exp(-pow(p.y * 30.0, 2.0)) * exp(-pow(p.x * 2.2, 2.0)) * .22;   // sapphire halo
    float hot = exp(-pow((p.x - uHot) * 6.0, 2.0)) * uBoost;      // light gathers where the cursor is
    c *= (.75 + .25 * sin(uTime * .8)) + hot * .9;
    c *= smoothstep(0.0, .22, vUv.y) * smoothstep(1.0, .78, vUv.y) * smoothstep(0.0, .06, vUv.x) * smoothstep(1.0, .94, vUv.x);
    gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
  }`;

/* ---------- materials ---------- */
function glassMaterials(tint = 0xbfe6ff) {
  const face = new THREE.MeshPhysicalMaterial({ color: tint, transmission: 1, thickness: 40, ior: 1.45, roughness: .22, metalness: 0, attenuationColor: new THREE.Color(0x2a6fd0), attenuationDistance: 260,
    envMapIntensity: .12, specularIntensity: .25, clearcoat: .2, clearcoatRoughness: .3 });
  const edge = new THREE.MeshPhysicalMaterial({ color: 0xcfe6ff, transmission: .55, thickness: 12, ior: 1.6, roughness: .08, metalness: .15, envMapIntensity: 1.1, clearcoat: 1, clearcoatRoughness: .05,
    emissive: new THREE.Color(0x4fb4ff), emissiveIntensity: .05 });
  return [face, edge];
}
export const chrome = () => new THREE.MeshPhysicalMaterial({ color: 0xd2e6ff, metalness: 1, roughness: .14, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.25 });

const toFront = (g) => g.traverse((o) => o.layers.set(1));

/* ---------- the engine ---------- */
export async function createStage({ stageEl, canvas, world, sky, light = [PW * .62, PH * .4], worldTint = 0xffffff, hazeGlow = .3 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const D = 2600, NEAR = 50, FAR = 6000;
  const camera = new THREE.PerspectiveCamera(); camera.near = NEAR; camera.far = FAR;
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;

  // lights: a key from the top left, a cool rim from the right, warm light from below, and a glow behind the subject
  scene.add(new THREE.AmbientLight(0x6aa8ff, .35));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-500, 600, 900); scene.add(key);
  const rim = new THREE.PointLight(0x7fd4ff, 2.2, 0, 0); rim.position.set(PW + 300, -300, 400); scene.add(rim);
  const warm = new THREE.PointLight(0xffa860, 1.1, 0, 0); warm.position.set(PW / 2, -PH - 120, 260); scene.add(warm);
  const core = new THREE.PointLight(0x9fdcff, 1.4, 0, 0); core.position.set(light[0], -light[1], 120); scene.add(core);

  // the world: the approved plate, far behind, scaled so it still fills the frame
  const far = -520, k = (D - far) / D;
  const worldTex = await loadTexture(world);
  const worldMesh = new THREE.Mesh(new THREE.PlaneGeometry(PW * k * 1.06, PH * k * 1.06), new THREE.MeshBasicMaterial({ map: worldTex, color: worldTint }));
  worldMesh.position.set(PW / 2, -PH / 2, far); scene.add(worldMesh);
  // the plate's sky with its glass nav pills stays exactly in place at z = 0
  if (sky) { const st = await loadTexture(sky); const sm = new THREE.Mesh(new THREE.PlaneGeometry(PW, st.image.height), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }));
    sm.position.set(PW / 2, -st.image.height / 2, -.5); sm.renderOrder = -1; scene.add(sm); }
  // haze between the world and the stage: lighter blue toward the light, falling off to midnight
  const hazeTex = canvasTex((x, S) => { const g = x.createRadialGradient(S * light[0] / PW, S * light[1] / PH, 0, S * light[0] / PW, S * light[1] / PH, S * .75);
    g.addColorStop(0, `rgba(120,215,255,${hazeGlow})`); g.addColorStop(.4, 'rgba(40,130,240,.08)'); g.addColorStop(.7, 'rgba(3,16,50,.45)'); g.addColorStop(1, 'rgba(1,4,16,.92)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }, 512);
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(PW * 1.3, PH * 1.3), new THREE.MeshBasicMaterial({ map: hazeTex, transparent: true, depthWrite: false }));
  haze.position.set(PW / 2, -PH / 2, -260); scene.add(haze);

  const scaleU = { value: 1 };
  const lines = new Batch(9000, false), dots = new Batch(5000, true, scaleU);
  const staticLines = new Batch(6000, false), staticDots = new Batch(3000, true, scaleU);
  [staticLines, staticDots, lines, dots].forEach((b) => (b.obj.renderOrder = 10));   // after the glass panels, so light inside the glass shows; depth still hides what is behind a card
  scene.add(staticLines.obj, staticDots.obj, lines.obj, dots.obj);

  // cursor light: a soft point light that follows the pointer through the scene and lights the chrome and glass
  const cursorLight = new THREE.PointLight(0xbfe8ff, 0, 0, 0); cursorLight.position.set(PW / 2, -PH / 2, 220); scene.add(cursorLight);
  const ribbons = [];
  function ribbon({ x, y, w, h, z = 8 }) {
    const m = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uBoost: { value: 0 }, uHot: { value: 0 }, uSize: { value: new THREE.Vector2(w, h) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: ribbonFS,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.position.set(x, -y, z); scene.add(mesh);
    const rb = { m, x, y, w, h, boost: 0 }; ribbons.push(rb); return rb;
  }
  // a living wave mesh, computed on the GPU: a twisting ribbon of fine grid lines and tiny points, like a flowing
  // data fabric. Procedural, so it is sharp at any screen size and loops forever without a seam; it swells gently under the cursor.
  const waves = [];
  function waveMesh({ from, to, width = 260, z = -220, U = 150, V = 30, opacity = 1, twist = 2.4, hole = [0, 0, 0, 0], amp = 70 } = {}) {
    const uni = { uTime: { value: 0 }, uP0: { value: new THREE.Vector2(...from) }, uP1: { value: new THREE.Vector2(...to) }, uW: { value: width }, uZ: { value: z },
      uTwist: { value: twist }, uAmp: { value: amp }, uHole: { value: new THREE.Vector4(...hole) }, uMouse: { value: new THREE.Vector2(-999, -999) }, uOp: { value: opacity }, uScale: scaleU };
    const vs = `attribute vec2 auv; uniform float uTime, uW, uZ, uTwist, uScale, uAmp; uniform vec4 uHole; uniform vec2 uP0, uP1, uMouse; varying float vA; varying vec3 vC;
      vec3 place(vec2 q) {
        float u = q.x, v = q.y * 2.0 - 1.0, t = uTime;
        vec2 dir = normalize(uP1 - uP0), nrm = vec2(-dir.y, dir.x);
        vec2 c = mix(uP0, uP1, u) + nrm * (sin(u * 5.0 - t * .9) * uAmp + sin(u * 11.0 - t * 1.4) * uAmp * .26);
        float ang = u * uTwist - t * .35 + sin(t * .5 + u * 2.0) * .6;
        float w = uW * (.55 + .45 * sin(u * 3.14159)) * (1.0 + .15 * sin(u * 7.0 + t * .4));
        vec2 xy = c + nrm * cos(ang) * v * w * .5;
        float zz = uZ + sin(ang) * v * w * .5 + sin(u * 9.0 - t * 1.6 + v * 2.0) * 26.0 + sin(u * 23.0 - t * 2.4) * 6.0;
        float m = exp(-dot(xy - uMouse, xy - uMouse) / 9000.0); zz += m * 40.0;
        return vec3(xy, zz);
      }
      void main() {
        vec3 p = place(auv);
        float u = auv.x, v = abs(auv.y * 2.0 - 1.0);
        float near = clamp((p.z - uZ + 140.0) / 280.0, 0.0, 1.0);
        vA = smoothstep(0.0, .14, u) * smoothstep(1.0, .8, u) * (1.0 - v * v * .6) * (.35 + .65 * near);
        vec2 dh = max(vec2(uHole.x - p.x, uHole.y - p.y), vec2(p.x - uHole.z, p.y - uHole.w)); float out_ = max(dh.x, dh.y);
        if (uHole.z > uHole.x) vA *= smoothstep(0.0, 45.0, out_);   // fades to nothing around text it must not cross
        vC = mix(vec3(.25, .55, 1.0), vec3(.55, .9, 1.0), near) + vec3(.35, .2, .45) * smoothstep(.75, 1.0, u) * .5;
        vec4 mv = modelViewMatrix * vec4(p.x, -p.y, p.z, 1.0);
        gl_Position = projectionMatrix * mv; gl_PointSize = 2.2 * uScale * (.6 + .6 * near);
      }`;
    const lineMat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      fragmentShader: 'uniform float uOp; varying float vA; varying vec3 vC; void main(){ gl_FragColor = vec4(vC * vA * .3 * uOp, 1.0); }' });
    const ptMat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      fragmentShader: 'uniform float uOp; varying float vA; varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(vC * vA * .75 * uOp * smoothstep(1.0, .2, d), 1.0); }' });
    const uvL = [], uvP = [];
    for (let i = 0; i <= U; i++) for (let k = 0; k <= V; k++) { const u = i / U, v = k / V; uvP.push(u, v);
      if (i < U) uvL.push(u, v, (i + 1) / U, v); if (k < V && i % 3 === 0) uvL.push(u, v, u, (k + 1) / V); }
    const gl = new THREE.BufferGeometry(); gl.setAttribute('auv', new THREE.Float32BufferAttribute(uvL, 2)); gl.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(uvL.length / 2 * 3), 3));
    const gp = new THREE.BufferGeometry(); gp.setAttribute('auv', new THREE.Float32BufferAttribute(uvP, 2)); gp.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(uvP.length / 2 * 3), 3));
    const L = new THREE.LineSegments(gl, lineMat), P = new THREE.Points(gp, ptMat); L.frustumCulled = P.frustumCulled = false;
    scene.add(L, P); const w = { uni }; waves.push(w); return w;
  }
  const composer = new EffectComposer(renderer);
  camera.layers.set(0);
  const camFront = new THREE.PerspectiveCamera(); camFront.layers.set(1);
  scene.traverse((o) => { if (o.isLight) o.layers.enableAll(); });
  composer.addPass(new RenderPass(scene, camera));
  // the project's Apple Liquid Glass lens runs over every [data-glass] surface: rim lensing, frost, moving specular, adaptive shadow
  const liquid = new LiquidGlass(); liquid.u.uDim.value = 0; composer.addPass(liquid.pass);
  const front = new RenderPass(scene, camFront); front.clear = false; front.clearDepth = true;
  const bloom = new UnrealBloomPass(new THREE.Vector2(PW, PH), .14, .25, .97);   // a soft glow only; no sparkle composer.addPass(bloom);
  composer.addPass(front);   // after bloom: content stays sharp
  composer.addPass(new OutputPass());

  let scale = 1;
  function size() { const r = stageEl.getBoundingClientRect(); scale = r.width / PW; const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(PW * scale)), h = Math.max(2, Math.round(PH * scale));
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h); liquid.setSize(w * dpr, h * dpr); scaleU.value = scale * dpr; }
  size(); addEventListener('resize', size);

  // off-axis camera: z = 0 is always pixel-exact
  const eye = { x: 0, y: 0, tx: 0, ty: 0 };
  function placeCamera() {
    const ex = PW / 2 + eye.x, ey = -PH / 2 + eye.y;
    camera.position.set(ex, ey, D); camera.rotation.set(0, 0, 0); camera.updateMatrixWorld();
    const f = NEAR / D; camera.projectionMatrix.makePerspective((0 - ex) * f, (PW - ex) * f, (0 - ey) * f, (-PH - ey) * f, NEAR, FAR);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camFront.position.copy(camera.position); camFront.rotation.copy(camera.rotation); camFront.updateMatrixWorld();
    camFront.projectionMatrix.copy(camera.projectionMatrix); camFront.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  }

  // anchors: 3D objects that follow DOM boxes
  const sr = () => stageEl.getBoundingClientRect();
  const boxOf = (el, s) => { const b = el.getBoundingClientRect(); return { x: (b.left - s.left) / scale, y: (b.top - s.top) / scale, w: b.width / scale, h: b.height / scale }; };
  const anchors = new Map();
  let pointer = { x: 0, y: 0, nx: 0, ny: 0 };
  addEventListener('pointermove', (e) => { const s = sr(); pointer.x = (e.clientX - s.left) / scale; pointer.y = (e.clientY - s.top) / scale; pointer.nx = e.clientX / innerWidth * 2 - 1; pointer.ny = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  function hoverable(el, a) { el.addEventListener('pointerenter', () => (a.hover = 1)); el.addEventListener('pointerleave', () => (a.hover = 0)); el.addEventListener('focus', () => (a.hover = 1), true); el.addEventListener('blur', () => (a.hover = 0), true); }

  // a thick liquid-glass slab: refracting faces, a glittering bevel, an inner ridge, a dark reading panel, a shadow, optionally a chrome base
  function slab(el, { radius = 30, depth = 34, bevel = 10, base = false, panel = .8, panelColor = 0x020b1f, milk = 0, tint, tilt = 1 } = {}) {
    const g = new THREE.Group(), s = sr(), b = boxOf(el, s), [face, edge] = glassMaterials(tint);
    face.thickness = depth;
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(b.w - bevel * 2, b.h - bevel * 2, Math.max(2, radius - bevel)), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 32 }), [face, edge]);
    body.position.z = -depth - bevel; g.add(body);
    const ridgeMat = edge.clone(); ridgeMat.emissiveIntensity = .12; ridgeMat.transmission = .2;
    const ridge = new THREE.Mesh(new THREE.ExtrudeGeometry(ringShape(b.w - 26, b.h - 26, Math.max(2, radius - 13), 2.2), { depth: 1.5, bevelEnabled: false, curveSegments: 32 }), ridgeMat);
    ridge.position.z = .2; g.add(ridge);
    // an iPhone-style band: a rounded, polished silver frame with real depth around the glass, bright where it faces
    // the light and falling to steel blue underneath
    const band = 9, metal = new THREE.MeshPhysicalMaterial({ color: 0xd3e0ee, metalness: 1, roughness: .22, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.15 });
    const frame = new THREE.Mesh(new THREE.ExtrudeGeometry(ringShape(b.w + 6, b.h + 6, radius + 3, band), { depth: depth * .9, bevelEnabled: true, bevelThickness: 4, bevelSize: 3, bevelSegments: 10, curveSegments: 40 }), metal);
    frame.position.z = -depth * .9 - 1; g.add(frame);
    if (panel && milk) {
      // CIPHER's head as a material: a smooth satin porcelain field where the words sit, blending at the edges into
      // clearer milky glass (where his glowing network shows through), with a bright white rim where the glass turns.
      const pw = b.w - 30, ph = b.h - 30, S = 2, c = document.createElement('canvas'); c.width = Math.round(pw * S); c.height = Math.round(ph * S);
      const x = c.getContext('2d'), W = c.width, H = c.height, R = Math.max(2, radius - 15) * S, band = (milk.band || 30) * S;
      const rr = (o, r) => { r = Math.max(1, r); x.beginPath(); x.moveTo(o + r, o); x.arcTo(W - o, o, W - o, H - o, r); x.arcTo(W - o, H - o, o, H - o, r); x.arcTo(o, H - o, o, o, r); x.arcTo(o, o, W - o, o, r); x.closePath(); };
      // the glass: clearer, milky, brighter toward the top
      rr(0, R); let gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(150,190,232,.42)'); gr.addColorStop(1, 'rgba(70,110,170,.34)'); x.fillStyle = gr; x.fill();
      // the porcelain, feathered into the glass over the band
      // drawn as a blurred shadow only (the shape itself sits off-canvas), so its edge melts into the glass with no seam
      x.save(); x.translate(-W * 2, 0); x.shadowOffsetX = W * 2; x.shadowBlur = band * .9; x.shadowColor = 'rgba(58,88,132,.9)';
      rr(band * .9, R - band * .5); x.fillStyle = '#000'; x.fill(); x.fill(); x.restore();
      // satin light: one broad soft highlight from the top left, a soft shade toward the bottom right
      x.save(); rr(0, R); x.clip();
      gr = x.createRadialGradient(W * .22, H * .06, 0, W * .22, H * .06, Math.max(W, H) * .75); gr.addColorStop(0, 'rgba(232,242,255,.26)'); gr.addColorStop(.5, 'rgba(232,242,255,.07)'); gr.addColorStop(1, 'rgba(232,242,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
      gr = x.createRadialGradient(W * .85, H * .95, 0, W * .85, H * .95, Math.max(W, H) * .7); gr.addColorStop(0, 'rgba(8,20,48,.28)'); gr.addColorStop(1, 'rgba(8,20,48,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
      // a faint blue glow rising from inside the glass at the edges
      for (let i = 0; i < 6; i++) { rr(i * band / 6, R - i * band / 10); x.strokeStyle = `rgba(110,190,255,${(.1 - i * .015).toFixed(3)})`; x.lineWidth = band / 6; x.stroke(); }
      x.restore();
      // the white rim where the glass turns: brightest along the top and the left
      rr(1.5 * S, R); gr = x.createLinearGradient(0, 0, W * .3, H); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(225,240,255,.45)'); gr.addColorStop(1, 'rgba(200,228,255,.25)');
      x.strokeStyle = gr; x.lineWidth = 1.6 * S; x.stroke();
      rr(4 * S, R - 3 * S); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 3 * S; x.stroke();
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const geo = new THREE.ShapeGeometry(roundedRect(pw, ph, Math.max(2, radius - 15)), 32), uv = geo.attributes.uv, pos = geo.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / pw + .5, pos.getY(i) / ph + .5);
      const p = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); p.position.z = .6; g.add(p); }
    else if (panel) { const p = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(b.w - 30, b.h - 30, Math.max(2, radius - 15)), 32), new THREE.MeshBasicMaterial({ color: panelColor, transparent: true, opacity: panel, depthWrite: false }));
      p.position.z = .6; g.add(p); }
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(b.w * 1.12, b.h * 1.14), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: .9 }));
    sh.position.set(18, -26, -depth - 60); g.add(sh);
    if (base) { const bm = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(b.w + 22, 14, 6), { depth: depth + 46, bevelEnabled: true, bevelThickness: 3, bevelSize: 3, bevelSegments: 4 }), chrome());
      bm.position.set(0, -b.h / 2 - 9, -depth - 38); g.add(bm);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(b.w * .6, 40), new THREE.MeshBasicMaterial({ map: softDot, color: 0xffa050, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .3 }));
      glow.position.set(0, -b.h / 2 - 12, 6); g.add(glow);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(b.w * 1.1, 110), new THREE.MeshBasicMaterial({ map: softDot, color: 0xff9a48, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 }));
      pool.position.set(0, -b.h / 2 - 34, -depth - 70); g.add(pool); }
    scene.add(g);
    const a = { kind: 'slab', el, g, b, edge, face, ridgeMat, metal, hover: 0, h: 0, tilt, z: 0 }; anchors.set(el, a); hoverable(el, a); return a;
  }
  // a small glass pill under a button
  // a glass pill under a button: one body, lit from the top and shaded to midnight at the bottom, sitting exactly on its text
  function pillTexture(w, h, radius, state) {
    const S = 3, c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S); const x = c.getContext('2d'); x.scale(S, S);
    const rr = (o) => { const r = Math.max(1, radius - o); x.beginPath(); x.moveTo(o + r, o); x.arcTo(w - o, o, w - o, h - o, r); x.arcTo(w - o, h - o, o, h - o, r); x.arcTo(o, h - o, o, o, r); x.arcTo(o, o, w - o, o, r); x.closePath(); };
    const lift = state === 'sel' ? 1 : state === 'hover' ? .55 : 0;
    // body: bright glass at the top, deep sapphire in the middle, midnight at the bottom edge
    rr(.5); let g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, `rgba(${110 + 60 * lift},${185 + 40 * lift},255,${.62 + .2 * lift})`); g.addColorStop(.45, `rgba(${18 + 30 * lift},${62 + 50 * lift},${128 + 60 * lift},.88)`);
    g.addColorStop(.82, 'rgba(6,24,60,.94)'); g.addColorStop(1, 'rgba(2,10,30,.96)'); x.fillStyle = g; x.fill();
    // a soft cyan light rising inside the lower half (stronger when selected)
    g = x.createRadialGradient(w / 2, h * 1.05, 2, w / 2, h * 1.05, w * .6); g.addColorStop(0, `rgba(120,220,255,${.18 + .45 * lift})`); g.addColorStop(1, 'rgba(120,220,255,0)'); rr(.5); x.fillStyle = g; x.fill();
    // midnight outline, then a fine light rim: bright along the top, fading down the sides
    rr(.5); x.lineWidth = 1; x.strokeStyle = 'rgba(1,8,26,.95)'; x.stroke();
    rr(1.5); g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(235,248,255,${.85 + .15 * lift})`); g.addColorStop(.5, `rgba(150,210,255,${.35 + .2 * lift})`); g.addColorStop(1, 'rgba(120,190,255,.15)');
    x.lineWidth = .9; x.strokeStyle = g; x.stroke();
    // a specular line just inside the top edge
    g = x.createLinearGradient(radius, 0, w - radius, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,255,255,${.55 + .3 * lift})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(radius * .8, 2.2, w - radius * 1.6, .9);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
  }
  function pill(el, { radius = 10 } = {}) {
    const g = new THREE.Group(), s = sr(), b = boxOf(el, s), pad = 6;
    const tex = { off: pillTexture(b.w, b.h, radius, 'off'), hover: pillTexture(b.w, b.h, radius, 'hover'), sel: pillTexture(b.w, b.h, radius, 'sel') };
    const face = new THREE.Mesh(new THREE.PlaneGeometry(b.w, b.h), new THREE.MeshBasicMaterial({ map: tex.off, transparent: true, depthWrite: false }));
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(b.w + pad * 4, b.h + pad * 3), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: .55 }));
    sh.position.set(2, -4, -.6); g.add(sh, face);
    toFront(g); scene.add(g);
    const a = { kind: 'pill', el, g, b, face, tex, hover: 0, h: 0, z: 0, state: 'off' }; anchors.set(el, a); hoverable(el, a); return a;
  }
  // a chrome coin (round) or chrome plate (square) with the badge on its face
  async function faceTexture(src, light, sq) {
    const im = await loadImg(src);
    return canvasTex((x, S) => { const g = x.createRadialGradient(S * .45, S * .35, 10, S / 2, S / 2, S * .7);
      if (light) { g.addColorStop(0, '#ffffff'); g.addColorStop(.7, '#e8f0fa'); g.addColorStop(1, '#c6d6ea'); } else { g.addColorStop(0, '#1d4f92'); g.addColorStop(.75, '#061634'); g.addColorStop(1, '#030b1e'); }
      x.fillStyle = g; x.fillRect(0, 0, S, S);
      if (im) { const k = sq ? 1 : .84, s = Math.min(S * k / im.width, S * k / im.height); x.drawImage(im, (S - im.width * s) / 2, (S - im.height * s) / 2, im.width * s, im.height * s); } }, 512);
  }
  async function coin(el, { src, size, light = false, sq = false, thick = 9, z = 26, spin = 1 } = {}) {
    const grp = new THREE.Group(), R = size / 2, T = thick, mat = chrome(), groove = new THREE.MeshPhysicalMaterial({ color: 0x0a1c38, metalness: .9, roughness: .35 });
    let body, face, ring;
    if (sq) { const w = size * .94, h = size, rr = size * .18;
      body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(w - 8, h - 8, rr), { depth: T, bevelEnabled: true, bevelSize: 4, bevelThickness: 4, bevelSegments: 6, curveSegments: 24 }), mat); body.position.z = -T / 2;
      face = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(w - 20, h - 20, rr - 6), 24));
      const uv = face.geometry.attributes.uv, pos = face.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / (w - 20) + .5, pos.getY(i) / (h - 20) + .5);
      ring = new THREE.Mesh(new THREE.ExtrudeGeometry(ringShape(w - 14, h - 14, rr - 3, 3), { depth: 1, bevelEnabled: false, curveSegments: 24 }), groove);
      face.position.z = T / 2 + 4.4; ring.position.z = T / 2 + 4;
    } else {
      const pts = [[0, T], [R - 7, T], [R - 3, T - 1], [R - .5, T - 4], [R, 0], [R - .5, -T + 4], [R - 3, -T + 1], [R - 7, -T], [0, -T]].map(([a, b]) => new THREE.Vector2(a, b * .5));
      body = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), mat); body.rotation.x = Math.PI / 2;
      face = new THREE.Mesh(new THREE.CircleGeometry(R - Math.max(6, R * .14), 96)); ring = new THREE.Mesh(new THREE.RingGeometry(R - Math.max(7.5, R * .16), R - Math.max(6, R * .14), 96), groove);
      face.position.z = T / 2 + .4; ring.position.z = T / 2 + .3;
    }
    face.material = new THREE.MeshBasicMaterial({ map: await faceTexture(src, light, sq) });
    const dome = new THREE.Mesh(face.geometry, new THREE.MeshBasicMaterial({ map: glareTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: light || sq ? .07 : .22 })); dome.visible = false;
    grp.add(body, ring, face);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.3, size * .5), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: .7 })); sh.position.set(6, -size * .62, -T - 8); grp.add(sh);
    toFront(grp); scene.add(grp);
    const a = { kind: 'coin', el, g: grp, mat, hover: 0, h: 0, z, spin, phase: anchors.size * 1.7, sh }; anchors.set(el, a); hoverable(el.closest('li') || el, a); return a;
  }
  // a badge that already has its own shape (round NCL, WiCyS shield): the silhouette in layers, so it has a real edge
  async function token(el, { src, size, z = 14 } = {}) {
    const tex = await loadTexture(src); if (!tex) return null; const grp = new THREE.Group(), ar = tex.image.width / tex.image.height;
    const w = ar >= 1 ? size : size * ar, h = ar >= 1 ? size / ar : size, geo = new THREE.PlaneGeometry(w, h);
    for (let i = 3; i >= 1; i--) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color().setHSL(.6, .4, .1 + i * .05), transparent: true, alphaTest: .5 })); m.position.z = -i * .7; m.scale.setScalar(1 - i * .006); grp.add(m); }
    const front = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .05 })); grp.add(front);
    const glare = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: glareTex, alphaMap: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .18 })); glare.visible = false;
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.25, h * .5), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: .6 })); sh.position.set(4, -h * .55, -12); grp.add(sh);
    toFront(grp); scene.add(grp);
    const a = { kind: 'token', el, g: grp, hover: 0, h: 0, z, phase: anchors.size * 1.3 }; anchors.set(el, a); hoverable(el.closest('.cr-item') || el, a); return a;
  }
  // a picture in a thin chrome frame (certificate thumbnails)
  async function tile(el, { src } = {}) {
    const base0 = await loadTexture(src), tex = base0 && base0.clone(); if (tex) tex.needsUpdate = true; const grp = new THREE.Group(), s = sr(), b = boxOf(el, s);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(b.w - 3, b.h - 3), new THREE.MeshBasicMaterial({ map: tex }));
    if (tex) { const ia = tex.image.width / tex.image.height, ba = (b.w - 3) / (b.h - 3); tex.repeat.set(ia > ba ? ba / ia : 1, ia > ba ? 1 : ia / ba); tex.offset.set((1 - tex.repeat.x) / 2, (1 - tex.repeat.y) * .7); }
    const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(ringShape(b.w + 4, b.h + 4, 7, 3.5), { depth: 3, bevelEnabled: true, bevelSize: 1, bevelThickness: 1, bevelSegments: 2 }), chrome()); fr.position.z = -2;
    const glare = new THREE.Mesh(new THREE.PlaneGeometry(b.w, b.h), new THREE.MeshBasicMaterial({ map: glareTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .45 })); glare.visible = false;
    grp.add(pic, fr); toFront(grp); scene.add(grp);
    const a = { kind: 'tile', el, g: grp, hover: 0, h: 0, z: 6 }; anchors.set(el, a); hoverable(el, a); return a;
  }
  function drop(el) { const a = anchors.get(el); if (!a) return; scene.remove(a.g); a.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); anchors.delete(el); }
  function dropWhere(test) { [...anchors.keys()].forEach((el) => { if (test(el)) drop(el); }); }

  let clock = 0, last = performance.now();
  function render(drawFX) {
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    // camera parallax eases toward the cursor
    eye.tx = pointer.nx * 18; eye.ty = -pointer.ny * 12; eye.x = lerp(eye.x, eye.tx, Math.min(1, dt * 2.4)); eye.y = lerp(eye.y, eye.ty, Math.min(1, dt * 2.4)); placeCamera();
    key.position.x = -500 + pointer.nx * 300; rim.position.y = -300 - pointer.ny * 200;
    cursorLight.position.x = lerp(cursorLight.position.x, pointer.x, Math.min(1, dt * 5)); cursorLight.position.y = lerp(cursorLight.position.y, -pointer.y, Math.min(1, dt * 5));
    cursorLight.intensity = lerp(cursorLight.intensity, .45, dt);
    waves.forEach((w) => { w.uni.uTime.value = clock; w.uni.uMouse.value.set(pointer.x, pointer.y); });
    ribbons.forEach((rb) => { rb.m.uniforms.uTime.value = clock; const inside = Math.abs(pointer.y - rb.y) < 260 && Math.abs(pointer.x - rb.x) < rb.w / 2;
      rb.boost = lerp(rb.boost, inside ? 1 : 0, Math.min(1, dt * 3)); rb.m.uniforms.uBoost.value = rb.boost; rb.m.uniforms.uHot.value = (pointer.x - rb.x) / rb.w; });
    const s = sr();
    anchors.forEach((a, el) => {
      if (!el.isConnected) { drop(el); return; }
      const b = boxOf(el, s), cx = b.x + b.w / 2, cy = b.y + b.h / 2; a.h = lerp(a.h, a.hover, Math.min(1, dt * 6));
      if (a.kind === 'slab') {
        a.g.position.set(cx, -cy, a.h * 4);
        a.g.rotation.set(-pointer.ny * .02 * a.tilt, pointer.nx * .025 * a.tilt, 0);
        a.edge.emissiveIntensity = .05 + a.h * .12; a.ridgeMat.emissiveIntensity = .12 + a.h * .25; a.face.ior = 1.45 + a.h * .2;
        a.ridgeMat.emissive.setHSL(.57, .8, .55); a.metal.envMapIntensity = 1.15 + a.h * .35;
      } else if (a.kind === 'pill') {
        const sel = el.getAttribute('aria-selected') === 'true' ? 1 : 0, st = sel ? 'sel' : a.hover ? 'hover' : 'off';
        if (st !== a.state) { a.face.material.map = a.tex[st]; a.face.material.needsUpdate = true; a.state = st; }
        a.g.position.set(cx, -cy, .2); a.g.scale.setScalar(1 + a.h * .03);
      } else if (a.kind === 'coin') {
        const sway = Math.sin(clock * .55 + a.phase) * .32 * a.spin + pointer.nx * .35, bob = Math.sin(clock * .9 + a.phase) * 5 * a.spin;
        a.g.position.set(cx, -cy + bob, a.z + a.h * 24); a.g.rotation.set(-pointer.ny * .22 + .05 - a.h * .1, sway + a.h * Math.sin(clock * 3) * .25, 0);
        a.flash = 0; a.mat.envMapIntensity = 1.25 + a.h * .6; a.g.scale.setScalar(1 + a.h * .07);
      } else if (a.kind === 'token') {
        a.g.position.set(cx, -cy, a.z + a.h * 16); a.g.rotation.set(-pointer.ny * .18, Math.sin(clock * .7 + a.phase) * .25 + pointer.nx * .3 + a.h * .4, 0); a.g.scale.setScalar(1 + a.h * .12);
      } else if (a.kind === 'tile') {
        a.g.position.set(cx, -cy, a.z + a.h * 18); a.g.rotation.set(-pointer.ny * .15, pointer.nx * .2, 0); a.g.scale.setScalar(1 + a.h * .12);
      }
    });
    lines.clear(); dots.clear(); if (drawFX) drawFX(fxApi, dt, clock); lines.flush(); dots.flush();
    liquid.update(Math.min(devicePixelRatio || 1, 2), s.height, clock, { left: s.left, top: s.top, scale });
    composer.render();
  }
  // the drawing interface for networks and circuits (plate px, depth z)
  const fxApi = {
    seg: (x0, y0, x1, y1, z, rgb, a0, a1) => lines.seg(x0, y0, z, x1, y1, z, rgb[0], rgb[1], rgb[2], a0, a1),
    dot: (x, y, z, size, rgb, a) => dots.dot(x, y, z, size, rgb[0], rgb[1], rgb[2], a),
    staticSeg: (x0, y0, x1, y1, z, rgb, a0, a1) => staticLines.seg(x0, y0, z, x1, y1, z, rgb[0], rgb[1], rgb[2], a0, a1),
    staticDot: (x, y, z, size, rgb, a) => staticDots.dot(x, y, z, size, rgb[0], rgb[1], rgb[2], a),
    flushStatic: () => { staticLines.flush(); staticDots.flush(); },
  };
  return { THREE, scene, render, slab, pill, coin, token, tile, ribbon, waveMesh, drop, dropWhere, anchors, fx: fxApi, pointer, size };
}
