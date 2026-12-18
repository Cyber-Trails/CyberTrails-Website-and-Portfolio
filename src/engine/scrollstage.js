// Scrolling pages on the shared engine: a fixed WebGL stage behind a scrolling page.
// Behind: the living network mesh (meshfield.js) drawn into a texture every frame.
// In front: every [data-gl] element gets a pane of glass in WebGL that follows it as the page scrolls. The glass shows the
// moving mesh through it, frosted and bent at the rim (the network inside CIPHER's head glass), tinted midnight and sapphire,
// with a faint inner ring, one fine white line of light along the top, a soft cyan glow around it, and a crystal-white light
// that follows the cursor along the rim. No glare.
import * as THREE from '../../vendor/three/three.module.min.js';
import { meshField, dust, tickFields } from './meshfield.js';
import { createCards3D } from './cards3d.js';
import { createRibbonMesh } from './ribbonMesh.js';
import { createFloorWorld } from './floorWorld.js';
import { createWaveScene } from './waveScene.js';
import { RoomEnvironment } from '../../vendor/three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from '../../vendor/three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../../vendor/three/addons/postprocessing/OutputPass.js';

const PW = 1586, PH = 992, D = 2600, NEAR = 50, FAR = 9000;
const KIND = { panel: 0, btn: 1, btn2: 2, tag: 3, row: 4, bar: 5, round: 6, frame: 7, porc: 8 };

const GLASS_VS = 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const GLASS_FS = `
  uniform sampler2D uBg; uniform vec2 uRes, uSize, uMouse; uniform float uR, uDpr, uHover, uIn, uKind, uSel, uClip, uTime;
  varying vec2 vP;
  float sdRR(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main() {
    if (uClip > 0.0 && gl_FragCoord.y > uRes.y - uClip * uDpr) discard;          // nothing slides under the top bar
    vec2 hs = uSize * .5; float R = min(uR, min(hs.x, hs.y)); float sd = sdRR(vP, hs, R);
    float btn = step(.5, uKind) * step(uKind, 2.5), prim = uSel > 1.5 ? .25 : step(.5, uKind) * step(uKind, 1.5) + uSel;   // the dark button keeps only a little sapphire
    float lm = exp(-dot(vP - uMouse, vP - uMouse) / (190.0 * 190.0)) * step(-9000.0, uMouse.x);
    // outside: a soft cyan glow, stronger on primary buttons and under the cursor
    if (sd > 0.0) {
      float gs = (uKind == 5.0 ? 0.0 : .07 + prim * .09 + uHover * .08 + lm * .05);
      float a = exp(-sd / (btn > .5 ? 10.0 : 26.0)) * gs * uIn; if (a < .002) discard;
      gl_FragColor = vec4(vec3(.35, .75, 1.0) * a * 2.2, a); return; }
    float aa = clamp(-sd / 1.2, 0.0, 1.0);
    // the glass: the mesh behind, bent toward the rim and frosted
    float e = 1.0; vec2 n = vec2(sdRR(vP + vec2(e, 0), hs, R) - sdRR(vP - vec2(e, 0), hs, R), sdRR(vP + vec2(0, e), hs, R) - sdRR(vP - vec2(0, e), hs, R)) * .5;
    float edge = 1.0 - smoothstep(0.0, 20.0, -sd);
    vec2 uv = gl_FragCoord.xy / uRes - n * edge * edge * 26.0 * uDpr / uRes;
    float rad = (uKind == 5.0 ? 9.0 : 6.0) * uDpr; vec3 bg = vec3(0.0); float wsum = 0.0;
    for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 12.0) * rad; vec2 o = vec2(cos(a), sin(a)) * r / uRes; bg += texture2D(uBg, uv + o).rgb; wsum += 1.0; }
    bg /= wsum;
    vec2 q = vP / uSize + .5;                                                       // 0..1 inside, y up
    vec3 mid = vec3(.006, .018, .055), sap = vec3(.03, .12, .34);
    float tint = uKind == 5.0 ? .66 : (btn > .5 ? (uSel > 1.5 ? .88 : .32) : .5);
    vec3 col = mix(bg * 1.05, mid, tint);
    col += sap * (1.0 - q.y) * (.35 + prim * .9) ;                                 // light rising from inside, sapphire at the base
    col += vec3(.10, .32, .62) * prim * smoothstep(.0, 1.0, 1.0 - q.y) * .45;         // primary buttons: deeper sapphire body
    col += vec3(.25, .65, 1.0) * prim * exp(-max(-sd, 0.0) / 9.0) * .18;            // and a cyan light just inside their rim
    col += vec3(.2, .55, 1.0) * lm * (.05 + uHover * .07);                          // the cursor's light inside the glass
    // the inner ring, the fine rim, the single line of white light along the top, the crystal rim light at the cursor
    float ring = step(-sd, 6.0) * .028;
    float rim = smoothstep(1.6, 0.0, abs(sd + .8));
    float top = smoothstep(.55, 1.0, q.y) * rim;
    col += vec3(1.0) * ring + vec3(.75, .9, 1.0) * rim * (.07 + uSel * .1) + vec3(1.0) * top * (.18 + prim * .12);
    col += vec3(.85, .96, 1.0) * rim * lm * (.55 + uHover * .4);
    gl_FragColor = vec4(col, aa * uIn);
  }`;

// CIPHER's porcelain: the card face is his face colour (sampled from his cheek, silver-blue), translucent, satin lit; one corner opens
// into his head, the actual network inside his cranium (a crop of his idle footage, no facial features), and his chest veins run
// faintly along one edge, the way his veins run under his face. Light travels along those veins. Text sits on the clear porcelain.
const PORC_FS = `
  uniform sampler2D uBg, uHead, uVeins; uniform vec2 uRes, uSize, uMouse, uCorner; uniform float uR, uDpr, uHover, uIn, uClip, uTime, uSeed, uReach;
  varying vec2 vP;
  float sdRR(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { float s = 0.0, a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= .5; } return s; }
  void main() {
    if (uClip > 0.0 && gl_FragCoord.y > uRes.y - uClip * uDpr) discard;
    vec2 hs = uSize * .5; float R = min(uR, min(hs.x, hs.y)); float sd = sdRR(vP, hs, R);
    float lm = exp(-dot(vP - uMouse, vP - uMouse) / (200.0 * 200.0)) * step(-9000.0, uMouse.x);
    if (sd > 0.0) { float a = exp(-sd / 24.0) * (.07 + uHover * .08 + lm * .05) * uIn; if (a < .002) discard; gl_FragColor = vec4(vec3(.4, .75, 1.0) * a * 2.2, a); return; }
    float aa = clamp(-sd / 1.2, 0.0, 1.0);
    vec2 q = vP / uSize + .5;                                                                     // 0..1, y up
    // what is behind, softly frosted (the porcelain is translucent)
    vec2 uv = gl_FragCoord.xy / uRes; vec3 bg = vec3(0.0);
    for (int i = 0; i < 10; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 10.0) * 9.0 * uDpr; bg += texture2D(uBg, uv + vec2(cos(a), sin(a)) * r / uRes).rgb; } bg /= 10.0;
    // his porcelain: silver-blue, lighter toward the top left, satin, slightly domed at the rim
    float rise = 1.0 - smoothstep(0.0, 46.0, -sd);
    vec3 P = mix(vec3(.30, .40, .52), vec3(.80, .86, .92), clamp(q.y * .7 + (1.0 - q.x) * .35, 0.0, 1.0));       // #93abc0 sits in the middle of this range
    P *= .9 + .1 * smoothstep(1.0, .0, rise);
    P += exp(-dot(q - vec2(.18, .95), q - vec2(.18, .95)) * 3.0) * .06;                               // a soft satin sheen, no glare
    P += vec3(.6, .8, 1.0) * lm * (.05 + uHover * .05);
    vec3 col = mix(bg, P, .8);                                                                      // translucent: the living background shows through a little
    // his veins along the lower edge, faint, with light travelling along them
    vec2 vq = vec2(q.x, q.y * uSize.y / 260.0);
    vec3 vt = texture2D(uVeins, vec2(vq.x, 1.0 - vq.y)).rgb; float vl = max(vt.b - .35, 0.0) * 1.6;
    float band = (1.0 - smoothstep(.0, 90.0, (q.y * uSize.y))) * .55;
    float travel = .55 + .9 * exp(-fract(q.x * .8 - uTime * .12 + uSeed) * 7.0);
    col += vec3(.25, .55, 1.0) * vl * band * travel;
    // the corner opens into his head: the real network inside his cranium, lit from within, with organic blended edges
    vec2 pc = uCorner * uSize;
    float d = length((q * uSize - pc) / uReach) + (fbm(q * uSize * .012 + uSeed * 7.0) - .5) * .5;
    float g = 1.0 - smoothstep(.40, 1.0, d);
    vec2 hq = (q * uSize - pc) / vec2(420.0, 250.0) * vec2(uCorner.x > .5 ? -1.0 : 1.0, uCorner.y > .5 ? -1.0 : 1.0);
    vec3 head = texture2D(uHead, vec2(uCorner.x > .5 ? 1.0 - hq.x : hq.x, uCorner.y > .5 ? hq.y : 1.0 - hq.y)).rgb;
    float sp = smoothstep(.75, 1.0, max(head.r, max(head.g, head.b)));
    head *= 1.0 + sp * (.35 + .35 * sin(uTime * 2.2 + hash(floor(q * uSize / 6.0)) * 40.0));            // his nodes twinkle
    head += vec3(.5, .8, 1.0) * sp * exp(-fract(d * 1.4 - uTime * .25) * 9.0) * .5;                      // light travels outward through the network
    float milk = smoothstep(0.0, .5, g) * (1.0 - smoothstep(.5, 1.0, g));
    col = mix(col, head * (1.0 + uHover * .15), smoothstep(.2, .9, g)) + head * milk * .25;
    // a fine silver rim with a line of light along the top
    float rim = smoothstep(1.8, 0.0, abs(sd + .9));
    col += vec3(.85, .93, 1.0) * rim * (.35 + .35 * smoothstep(.6, 1.0, q.y)) + vec3(.9, .97, 1.0) * rim * lm * .6;
    gl_FragColor = vec4(col, aa * uIn);
  }`;

export async function createScrollStage({ canvas, field = { kind: 'wave' }, light = [793, -60], clip = 72, sky = 'home' }) {   // sky: 'home' (every page) or 'portfolio' (the Portfolio stage's blue, Publications)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);   // clear alpha 0: the background renders seamlessly underneath the glass card layers
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let vw = innerWidth, vh = innerHeight;
  const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace });

  // the world behind: plate space, viewed by an off-axis camera that covers the viewport
  const bgScene = new THREE.Scene(), bgCam = new THREE.PerspectiveCamera(); bgCam.near = NEAR; bgCam.far = FAR;
  const pointer = { x: -9999, y: -9999, vx: -9999, vy: -9999, nx: 0, ny: 0 }, scaleU = { value: 1 };
  const eng = { THREE, scene: bgScene, pointer, scaleU };
  { const k = (D + 5600) / D, sky = new THREE.Mesh(new THREE.PlaneGeometry(PW * k * 1.4, PH * k * 1.6), new THREE.ShaderMaterial({ depthWrite: false, uniforms: { L: { value: new THREE.Vector2(light[0] / PW, light[1] / PH) } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec2 L; varying vec2 u; void main(){ vec2 p = vec2((u.x - .5) * 1.4 + .5, (1.0 - u.y - .5) * 1.6 + .5) - L; p.x *= .62;
        float d = length(p), g = exp(-d * d * 3.2), c = exp(-d * d * 22.0);
        vec2 w = vec2(u.x, 1.0 - u.y);
        vec3 col = mix(vec3(.004, .009, .03), vec3(.008, .022, .085), smoothstep(1.0, .2, length((w - vec2(.38, .55)) * vec2(1.0, 1.5))));   // the clips' navy
        col += vec3(.02, .05, .17) * g + vec3(.04, .14, .30) * c * .5 + vec3(.4, .75, 1.0) * exp(-d * d * 90.0) * .05;                     // sapphire / cyan light from the top
        col += vec3(.035, .02, .07) * smoothstep(.55, 1.0, w.x) * smoothstep(.2, .8, w.y) * .6;                                          // a hint of the clips' violet, upper right
        gl_FragColor = vec4(col, 1.0); }` }));
    sky.position.set(PW / 2, -PH / 2, -5600); sky.renderOrder = -3; bgScene.add(sky); }
  bgScene.children.filter((o) => o.renderOrder === -3).forEach((sky) => { sky.material = new THREE.ShaderMaterial({ depthWrite: false, uniforms: { t: { value: 0 }, pal: { value: sky === 'portfolio' ? 1 : 0 } },   // the home page's blue: deep sapphire with soft drifting wisps of light
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float t, pal; varying vec2 u;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        float fb(vec2 p){ float a = 0.0, w = .5; for (int k = 0; k < 5; k++) { a += w * n(p); p = p * 2.03 + 7.1; w *= .5; } return a; }
        void main(){ vec2 w = vec2((u.x - .5) * 1.4 + .5, (1.0 - u.y - .5) * 1.6 + .5);
          vec3 col = mix(mix(vec3(.0, .11, .24), vec3(.02, .19, .37), pal), mix(vec3(.03, .20, .36), vec3(.03, .26, .46), pal), smoothstep(0.0, .55, w.y));   // deep sapphire at the top, brighter blue below (pal 1: the Portfolio stage's ocean blue)
          col = mix(col, mix(vec3(.01, .13, .26), vec3(.03, .20, .37), pal), smoothstep(.75, 1.05, w.y));
          vec2 d = mat2(.8, -.6, .6, .8) * (w - .5);                                                             // soft wisps of light running diagonally
          float s = fb(vec2(d.x * 2.2 - t * .015, d.y * 9.0 + fb(d * 3.0 + t * .01) * 1.6));
          float wisp = pow(smoothstep(.45, .85, s), 2.0);
          col += vec3(.10, .32, .62) * wisp * (.55 + pal * .25) + vec3(.25, .55, .95) * pow(wisp, 4.0) * (.35 + pal * .2);
          gl_FragColor = vec4(col, 1.0); }` });
    const m = sky.material; (function tk(){ m.uniforms.t.value = performance.now() / 1000; requestAnimationFrame(tk); })(); });
  const fields = [dust(eng, { count: 700 })];   // the page background: navy sky and dust (the wave lives in its own section at the top)
  // the bottom of the page for the whole page: Loy's CyberTrails flooring & vortex engine, as written
  const floorRT = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType });
  const floorMixScene = new THREE.Scene(), floorMix = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    uniforms: { t: { value: floorRT.texture }, uTop: { value: 0 }, uFade: { value: 260 }, uBot: { value: -1e5 }, uAdd: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D t; uniform float uTop, uFade, uBot, uAdd; varying vec2 u; void main(){ vec4 c = texture2D(t, u); float m = (1.0 - smoothstep(uTop - uFade, uTop, gl_FragCoord.y)) * smoothstep(uBot, uBot + uFade * 1.4, gl_FragCoord.y); gl_FragColor = uAdd > .5 ? vec4(c.rgb * m, 1.0) : vec4(c.rgb, m); }' }));
  floorMix.frustumCulled = false; floorMixScene.add(floorMix);
  const wave = createWaveScene(), waveEl = document.getElementById('wave');
  const world = createFloorWorld();   // the flooring.mp4 world, replicated from the clip, in its own space at the bottom of the page
  // the floor scene, anchored to #floor at the bottom of the page (its own camera follows that element as the page scrolls)
  const floorEl = document.getElementById('floor'), floor = null, floorCam = new THREE.PerspectiveCamera(); floorCam.near = NEAR; floorCam.far = FAR;
  if (floor) fields.push({ uni: floor.uni });
  // a soft sapphire glow from the top of the page (the light the page sits in)
  const eye = { x: 0, y: 0 };
  let cover = 1, view = [0, 0, PW, PH];
  function placeBg(scroll) {
    cover = Math.max(vw / PW, vh / PH); const w = vw / cover, h = vh / cover;
    const drift = 0;
    view = [(PW - w) / 2, (PH - h) / 2 + drift, w, h];
    const ex = PW / 2 + eye.x, ey = -(view[1] + h / 2) + eye.y;
    bgCam.position.set(ex, ey, D); bgCam.updateMatrixWorld(); const f = NEAR / D;
    bgCam.projectionMatrix.makePerspective((view[0] - ex) * f, (view[0] + w - ex) * f, (-view[1] - ey) * f, (-view[1] - h - ey) * f, NEAR, FAR);
    bgCam.projectionMatrixInverse.copy(bgCam.projectionMatrix).invert();
  }
  // the screen: the world texture, then the glass
  const scr = new THREE.Scene(), scrCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  scr.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D t; varying vec2 u; void main(){ gl_FragColor = vec4(texture2D(t, u).rgb, 1.0); }' })));
  const gScene = new THREE.Scene(), gCam = new THREE.OrthographicCamera(0, 1, 0, -1, -100, 100);
  // the 3D card world: a pixel-exact perspective camera (z = 0 is the page), the living background behind, glass that truly transmits it
  const cScene = new THREE.Scene(), cCam = new THREE.PerspectiveCamera(30, 1, 10, 6000);
  // the living background as an opaque full-screen layer (so the glass transmits it), converted so the final output matches it exactly
  { const bgq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, .9999, 1.0); }',
      fragmentShader: 'uniform sampler2D t; varying vec2 u; void main(){ vec3 c = texture2D(t, u).rgb; gl_FragColor = vec4(pow(max(c, 0.0), vec3(2.2)), 1.0); }' }));
    bgq.frustumCulled = false; bgq.renderOrder = -10; cScene.add(bgq); }
  { const pm = new THREE.PMREMGenerator(renderer); cScene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; cScene.environmentIntensity = .55; }
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(cScene, cCam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .5, .3, .96); composer.addPass(bloom); composer.addPass(new OutputPass());

  function size() { vw = innerWidth; vh = innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false); renderer.domElement.style.width = vw + 'px'; renderer.domElement.style.height = vh + 'px'; rt.setSize(Math.round(vw * dpr), Math.round(vh * dpr));
    gCam.right = vw; gCam.bottom = -vh; gCam.updateProjectionMatrix(); scaleU.value = cover * dpr;
    cCam.aspect = vw / vh; cCam.position.set(vw / 2, -vh / 2, (vh / 2) / Math.tan(THREE.MathUtils.degToRad(15))); cCam.updateProjectionMatrix();
    composer.setPixelRatio(dpr); composer.setSize(vw, vh); }
  addEventListener('resize', size); placeBg(0); size();
  addEventListener('pointermove', (e) => { pointer.vx = e.clientX; pointer.vy = e.clientY; pointer.nx = e.clientX / vw * 2 - 1; pointer.ny = e.clientY / vh * 2 - 1;
    pointer.x = view[0] + e.clientX / cover; pointer.y = view[1] + e.clientY / cover; }, { passive: true });

  // panes of glass that follow their elements
  const tl = new THREE.TextureLoader(), lt = (u) => new Promise((ok) => tl.load(u, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; ok(t); }, undefined, () => ok(null)));
  const headTex = null, veinTex = null;   // cards are built by cards3d now
  const panes = [];
  function pane(el) {
    const kind = KIND[el.dataset.gl] ?? 0, cs = getComputedStyle(el), R = parseFloat(cs.borderTopLeftRadius) || (kind === 6 ? 999 : 14);
    const uni = { uBg: { value: rt.texture }, uRes: { value: new THREE.Vector2() }, uSize: { value: new THREE.Vector2() }, uMouse: { value: new THREE.Vector2(-99999, 0) },
      uR: { value: R }, uDpr: { value: dpr }, uHover: { value: 0 }, uIn: { value: 0 }, uKind: { value: kind }, uSel: { value: 0 }, uClip: { value: el.closest('.ss-bar') ? 0 : clip }, uTime: { value: 0 } };
    if (kind === 8) { const [cx, cy] = (el.dataset.corner || '1,0').split(',').map(Number); Object.assign(uni, { uHead: { value: headTex }, uVeins: { value: veinTex }, uCorner: { value: new THREE.Vector2(cx, cy) }, uSeed: { value: Math.random() * 10 }, uReach: { value: +(el.dataset.reach || 170) } }); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: uni, vertexShader: GLASS_VS, fragmentShader: kind === 8 ? PORC_FS : GLASS_FS, transparent: true, depthTest: false, depthWrite: false }));
    m.renderOrder = kind === 5 ? 9 : el.closest('.ss-bar') ? 10 + kind : 1; gScene.add(m);
    const p = { el, m, uni, w: 0, h: 0, hover: 0, h_: 0, margin: kind === 5 ? 0 : 60, rv: el.closest('[data-rv]') || el };
    el.addEventListener('pointerenter', () => (p.hover = 1)); el.addEventListener('pointerleave', () => (p.hover = 0));
    panes.push(p); return p;
  }
  const cards3d = createCards3D({ scene: cScene, pointer, bg: rt.texture });   // bg: the living background, refracted by the pearl cards' water rim
  const nmesh = createRibbonMesh({ scene: cScene }); document.querySelectorAll('[data-nm]').forEach((el) => nmesh.add(el));
  document.querySelectorAll('[data-gl]').forEach((el) => (el.dataset.gl === 'porc' ? cards3d.build(el) : pane(el)));

  // entrances: words and blocks fade up out of a soft blur as they come into view
  const words = [];
  document.querySelectorAll('[data-words]').forEach((el) => { el.innerHTML = el.innerHTML.split(/(\s+)/).map((w) => (/^\s+$/.test(w) || !w ? w : `<span class="ss-w">${w}</span>`)).join(''); });
  const blocks = [...document.querySelectorAll('[data-rv]')].map((el) => ({ el, t0: -1, d: +(el.dataset.rv || 0), ws: [...el.querySelectorAll('.ss-w')] }));
  const startOf = new Map(); blocks.forEach((b) => startOf.set(b.el, b));
  function reveal(t) {
    const step = (el, k) => { const e = 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3); el.style.opacity = e; el.style.filter = e < 1 ? `blur(${((1 - e) * 8).toFixed(2)}px)` : ''; el.style.transform = e < 1 ? `translateY(${((1 - e) * 14).toFixed(1)}px)` : ''; return e; };
    blocks.forEach((b) => { if (b.t0 < 0) { const r = b.el.getBoundingClientRect(); if (r.top < vh * .92 && r.bottom > 0) b.t0 = t + b.d; else return; }
      if (b.ws.length) { b.el.style.opacity = 1; b.ws.forEach((w, i) => step(w, (t - b.t0 - i * .06) / .8)); b.e = Math.min(1, Math.max(0, (t - b.t0) / .8)); }
      else b.e = step(b.el, (t - b.t0) / .8); });
  }

  // wires: hairlines between two elements, brighter toward the destination, with an eased impulse that glides along, then rests.
  // <div data-wires='[["idA","idB","h"],["idB","idC","v"]]'>  h = right edge -> left edge, v = bottom -> top
  const wires = []; document.querySelectorAll('[data-wires]').forEach((el) => JSON.parse(el.dataset.wires).forEach(([a, b, m], i) => wires.push({ a: document.getElementById(a), b: document.getElementById(b), m: m || 'h', i: wires.length, rv: el })));
  let wireObj = null; const SEG = 40;
  if (wires.length) {
    const n = wires.length * SEG, pos = new Float32Array(n * 6), T = new Float32Array(n * 2), W = new Float32Array(n * 2);
    wires.forEach((w, k) => { for (let s = 0; s < SEG; s++) { const j = k * SEG + s; T[j * 2] = s / SEG; T[j * 2 + 1] = (s + 1) / SEG; W[j * 2] = W[j * 2 + 1] = k; } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.BufferAttribute(T, 1)); g.setAttribute('aK', new THREE.BufferAttribute(W, 1));
    const wu = { uTime: { value: 0 }, uIn: { value: 1 }, uRes: { value: new THREE.Vector2() }, uDpr: { value: dpr }, uClip: { value: clip } };
    const m = new THREE.ShaderMaterial({ uniforms: wu, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aT, aK; varying float vT, vK; void main(){ vT = aT; vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uTime, uIn, uDpr, uClip; uniform vec2 uRes; varying float vT, vK;
        float ease(float x){ return x < .5 ? 4.0*x*x*x : 1.0 - pow(-2.0*x + 2.0, 3.0) / 2.0; }
        void main(){ if (gl_FragCoord.y > uRes.y - uClip * uDpr) discard;
          float c = fract(uTime / 3.6 - vK * .23) / .72, h = ease(clamp(c, 0.0, 1.0)), on = step(c, 1.0);
          float d = h - vT, imp = on * (d > 0.0 ? exp(-d * 16.0) : exp(d * 160.0)) * smoothstep(0.0, .06, h) * smoothstep(1.0, .92, h);
          vec3 line = mix(vec3(.2, .45, .95), vec3(.5, .88, 1.0), vT) * mix(.3, .8, vT);
          gl_FragColor = vec4((line * .75 + vec3(.85, .97, 1.0) * imp * 1.2) * uIn, 1.0); }` });
    wireObj = { g, pos, wu, L: new THREE.LineSegments(g, m) }; wireObj.L.frustumCulled = false; wireObj.L.renderOrder = 3; gScene.add(wireObj.L);
  }
  function placeWires(t) {
    if (!wireObj) return; const P = wireObj.pos; let vis = 0;
    wires.forEach((w, k) => { const A = w.a.getBoundingClientRect(), B = w.b.getBoundingClientRect(); let p0, p1, c0, c1;
      if (w.m === 'v') { p0 = [A.left + A.width / 2, A.bottom]; p1 = [B.left + B.width / 2, B.top]; const dy = (p1[1] - p0[1]) * .5; c0 = [p0[0], p0[1] + dy]; c1 = [p1[0], p1[1] - dy]; }
      else { p0 = [A.right, A.top + A.height / 2]; p1 = [B.left, B.top + B.height / 2]; const dx = (p1[0] - p0[0]) * .5; c0 = [p0[0] + dx, p0[1]]; c1 = [p1[0] - dx, p1[1]]; }
      const at = (u) => { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * c0[0] + 3 * v * u * u * c1[0] + u * u * u * p1[0], -(v * v * v * p0[1] + 3 * v * v * u * c0[1] + 3 * v * u * u * c1[1] + u * u * u * p1[1])]; };
      for (let s = 0; s < SEG; s++) { const a = at(s / SEG), b = at((s + 1) / SEG), j = (k * SEG + s) * 6; P[j] = a[0]; P[j + 1] = a[1]; P[j + 2] = 0; P[j + 3] = b[0]; P[j + 4] = b[1]; P[j + 5] = 0; }
      const bl = startOf.get(w.rv); vis = Math.max(vis, bl ? (bl.e ?? 0) : 1); });
    wireObj.g.attributes.position.needsUpdate = true; wireObj.wu.uTime.value = t; wireObj.wu.uIn.value = vis; wireObj.wu.uRes.value.set(vw * dpr, vh * dpr);
  }

  let t0 = performance.now(), last = t0, spin = 0, lastSc = 0;
  function frame() {
    const now = performance.now(), t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    reveal(t);
    eye.x += (pointer.nx * 22 - eye.x) * Math.min(1, dt * 2.2); eye.y += (-pointer.ny * 14 - eye.y) * Math.min(1, dt * 2.2);
    placeBg(scrollY || (document.querySelector('.ss-scroll')?.scrollTop ?? 0));
    const sc = document.querySelector('.ss-scroll')?.scrollTop ?? 0; spin += (sc - lastSc) * .0016; lastSc = sc;
    tickFields(fields, eng, t + spin);   // scrolling turns the whirlpool a little faster
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(bgScene, bgCam);
    if (waveEl) { const r = waveEl.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) {
      // the wave is framed to its own section at the top of the page (full width) and fades out softly toward its bottom
      wave.frame(t, vw, r.height, eye);
      if (floorRT.width !== rt.width || floorRT.height !== rt.height) floorRT.setSize(rt.width, rt.height);
      floorRT.viewport.set(0, (vh - r.bottom) * dpr, vw * dpr, r.height * dpr);
      renderer.setRenderTarget(floorRT); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(wave.scene, wave.cam);
      const U = floorMix.material.uniforms; U.uTop.value = 1e5; U.uFade.value = 220 * dpr; U.uBot.value = (vh - r.bottom) * dpr; U.uAdd.value = 1; floorMix.material.blending = THREE.AdditiveBlending;   // light only, added over the sky
      renderer.setRenderTarget(rt); renderer.autoClear = false; renderer.render(floorMixScene, scrCam); renderer.autoClear = true; U.uBot.value = -1e5; U.uAdd.value = 0; floorMix.material.blending = THREE.NormalBlending; } }
    if (floorEl) { const r0 = floorEl.getBoundingClientRect(), r = { top: r0.top - 220, bottom: r0.bottom, height: r0.height + 220 }; if (r.top < vh && r.bottom > 0) {
      // the floor is framed to its own section (full width): rendered on its own, then blended into the page so its top edge dissolves
      world.frame(t, vw, r.height, 0, eye);
      if (floorRT.width !== rt.width || floorRT.height !== rt.height) floorRT.setSize(rt.width, rt.height);
      floorRT.viewport.set(0, (vh - r.bottom) * dpr, vw * dpr, r.height * dpr);
      renderer.setRenderTarget(floorRT); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(world.scene, world.cam);
      floorMix.material.uniforms.uTop.value = (vh - r.top) * dpr; floorMix.material.uniforms.uFade.value = 260 * dpr;
      renderer.setRenderTarget(rt); renderer.autoClear = false; renderer.render(floorMixScene, scrCam); renderer.autoClear = true; } }
    if (floor && floor.update) floor.update(t);
    if (floor) { const r = floorEl.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) {
      const w = vw / cover, h = vh / cover, y0 = 470 - (r.top + Math.min(470, r.height * .5)) / cover;                              // floor plate y 520 sits at the top of #floor
      const ex = PW / 2 + eye.x * .6, ey = -496 + eye.y * .5, f = NEAR / D; floorCam.position.set(ex, ey, D);   // the eye stays at its height; only the window slides
      floorCam.updateMatrixWorld();
      floorCam.projectionMatrix.makePerspective((view[0] - ex) * f, (view[0] + w - ex) * f, (-y0 - ey) * f, (-y0 - h - ey) * f, NEAR, FAR); floorCam.projectionMatrixInverse.copy(floorCam.projectionMatrix).invert();
      renderer.autoClear = false; renderer.render(floor.scene, floorCam); renderer.autoClear = true; } }
    renderer.setRenderTarget(null);
    nmesh.tick(t, vh, pointer, dpr);
    cards3d.tick(t, dt, vh, (el) => { const b = startOf.get(el.closest('[data-rv]') || el); return b ? (b.e ?? 0) : 1; }, dpr);
    composer.render();
    panes.forEach((p) => { const r = p.el.getBoundingClientRect();
      if (!p.el.isConnected || r.bottom < -80 || r.top > vh + 80 || r.width === 0) { p.m.visible = false; return; } p.m.visible = true;
      const M = p.margin; if (r.width !== p.w || r.height !== p.h) { p.w = r.width; p.h = r.height; p.m.geometry.dispose(); p.m.geometry = new THREE.PlaneGeometry(r.width + M * 2, r.height + M * 2); p.uni.uSize.value.set(r.width, r.height); }
      p.m.position.set(r.left + r.width / 2, -(r.top + r.height / 2), 0);
      p.h_ += (p.hover - p.h_) * Math.min(1, dt * 6); p.uni.uHover.value = p.h_; p.uni.uTime.value = t;
      p.uni.uSel.value = p.el.dataset.dark === 'true' ? 2 : p.el.getAttribute('aria-current') === 'page' || p.el.dataset.sel === 'true' ? 1 : 0;
      const b = startOf.get(p.rv); p.uni.uIn.value = b ? (b.e ?? 0) : 1;
      p.uni.uRes.value.set(vw * dpr, vh * dpr);
      p.uni.uMouse.value.set(pointer.vx - (r.left + r.width / 2), -(pointer.vy - (r.top + r.height / 2))); });
    placeWires(t);
    renderer.autoClear = false; renderer.render(gScene, gCam); renderer.autoClear = true;
    requestAnimationFrame(frame);
  }
  document.documentElement.dataset.scene = 'ready';
  frame();
  return { renderer, panes, pane };
}
