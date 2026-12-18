// The opening of the home intro (Loy, 2026-12-10): the CyberTrails emblem plays on its own for 2.5 s, then it turns into CIPHER through his own network.
// One impulse of light enters at the bottom of the emblem and travels up through its circuit lines, lighting them as it passes; behind the impulse the
// emblem dissolves into small points of light, and CIPHER is already there behind it. Everything stays inside the emblem's circle.
// A real WebGL scene (Three.js r170, vendored), a pure function of the intro clock T. The emblem picture is a still (no video texture, so it runs on iPhone);
// the playing emblem is an ordinary video element that hands over to the still. Calm and sharp: no flash, no sparks, no glare.
import * as THREE from '../../vendor/three/three.module.min.js';

export const CK = { still: 2.3, crack: [2.35, 3.75], brk: 3.0, gone: 3.95 };   // the clock moments: the impulse runs over crack[0] to crack[1]

// where the emblem sits on the screen: a centred square, sized for a thumb-first portrait phone and for a wide screen
export const logoBox = (W, H) => { const s = Math.min(W * 0.9, H * 0.6, 640); return { s, cx: W / 2, cy: H * 0.47 }; };

const VS = `
varying vec2 vPx;
void main() { vPx = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const FS = `
precision highp float;
uniform sampler2D uLogo; uniform vec4 uBox; uniform float uT; uniform float uStill; uniform float uSweep;
varying vec2 vPx;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec2 uv = (vPx - vec2(uBox.x - uBox.z * 0.5, uBox.y - uBox.z * 0.5)) / uBox.z;          // the emblem picture, in the pane (y up)
  vec4 lg = texture2D(uLogo, uv);
  float r = length(uv - 0.5) / 0.5; float lm = 1.0 - clamp((r - 0.8) / 0.2, 0.0, 1.0);    // the same soft edge the playing emblem has
  float lum = smoothstep(0.03, 0.22, max(lg.r, max(lg.g, lg.b)));
  // the impulse: it runs from the bottom of the circle to the top
  float front = mix(-0.12, 1.12, uSweep);
  float n = vnoise(uv * 7.0) * 0.6 + vnoise(uv * 17.0 + 3.0) * 0.4;                        // the front is not a straight line: it follows the network
  float behind = front - uv.y + (n - 0.5) * 0.22;                                          // how far the impulse has passed this point
  float gone = smoothstep(0.0, 0.16, behind);                                              // dissolved behind the impulse
  float keep = 1.0 - smoothstep(0.30, 0.62, uSweep);                                          // the emblem is fully gone before the impulse reaches the top, so nothing is left on his head
  float band = exp(-pow(behind / 0.05, 2.0)) * step(0.0, uSweep) * keep;   // the lit circuit lines where the impulse is now
  vec3 col = lg.rgb;
  col += lg.rgb * band * 1.4 + vec3(0.30, 0.75, 1.0) * band * lum * 0.35;
  float a = lm * lum * (1.0 - gone) * uStill * keep;
  // the dissolve: small points of light that rise a little and fade, only inside the circle
  float cells = 46.0; vec2 q = uv * cells + vec2(0.0, uT * 2.2); vec2 f = fract(q) - 0.5; float h = hash(floor(q));
  float dotp = step(0.80, h) * (1.0 - smoothstep(0.06, 0.26, length(f))) * (0.55 + 0.45 * sin(uT * 7.0 + h * 40.0));
  float trail = gone * (1.0 - smoothstep(0.0, 0.5, behind)) * step(0.02, uSweep);
  float pa = dotp * trail * (1.0 - smoothstep(0.75, 0.97, uSweep)) * lm * step(0.2, max(lg.r, max(lg.g, lg.b)) + 0.25 * gone) * uStill;
  col = mix(col, vec3(0.62, 0.88, 1.0), clamp(pa, 0.0, 1.0));
  a = max(a, pa * 0.85);
  gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
}`;

export function createCrack(canvas, stillUrl) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
  let loaded = false, W = 1, H = 1, mesh = null;
  const tex = new THREE.TextureLoader().load(stillUrl, () => { loaded = true; }); tex.colorSpace = THREE.NoColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uLogo: { value: tex }, uBox: { value: new THREE.Vector4(0, 0, 1, 0) }, uT: { value: 0 }, uStill: { value: 0 }, uSweep: { value: 0 } } });

  const build = () => {
    if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); }
    const lb = logoBox(W, H), x0 = lb.cx - lb.s / 2, y0 = H - lb.cy - lb.s / 2, s = lb.s;     // one pane exactly as big as the emblem
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, 0, x0 + s, y0, 0, x0 + s, y0 + s, 0, x0, y0, 0, x0 + s, y0 + s, 0, x0, y0 + s, 0], 3));
    mat.uniforms.uBox.value.set(lb.cx, H - lb.cy, s, 0);
    mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; scene.add(mesh); };

  const resize = () => { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, W < 860 ? 2 : 1.5); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    cam.left = 0; cam.right = W; cam.bottom = 0; cam.top = H; cam.updateProjectionMatrix(); build(); };
  resize();

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => x * x * (3 - 2 * x);
  const up = (t, a, b) => sm(clamp((t - a) / (b - a)));
  const render = (T) => {
    const u = mat.uniforms;
    u.uT.value = T;
    u.uStill.value = up(T, CK.still, CK.still + 0.25);                         // the still takes over from the playing emblem, same picture
    u.uSweep.value = clamp((T - CK.crack[0]) / (CK.crack[1] - CK.crack[0]));    // how far the impulse has travelled (0 bottom, 1 top)
    renderer.render(scene, cam); };
  const dispose = () => { try { if (mesh) mesh.geometry.dispose(); mat.dispose(); tex.dispose(); renderer.dispose(); } catch (e) { /* gone */ } };
  return { render, resize, dispose, get ready() { return loaded; } };
}
