// A professional, living network mesh for the shared stage, rebuilt from the reference clips:
// a dense fabric of hairline grid lines carrying thousands of fine points, star nodes where the lines cross,
// short impulses of light that run along the lines, real depth of field (sharp in focus, soft bokeh near and far),
// and a cyan -> sapphire -> violet colour that follows depth. Everything is computed on the GPU and loops forever.
// Shapes: 'wave' (a rolling sheet across the frame), 'path' (an S-curving road from the distance toward the viewer),
// 'tunnel' (a funnel of mesh around a lit core). Coordinates are plate pixels (1586 x 992, y down) and depth z.

const SHAPES = {
  wave: `vec3 place(vec2 q) { float t = uTime * .55;
      float x = mix(-420.0, 2010.0, q.x), v = q.y - .5;
      float y = uC.y + v * uSize.y + sin(x * .0042 + t * .7 + v * 1.6) * uAmp + sin(x * .0098 - t * .9 + v * 3.0) * uAmp * .32;
      float z = uZ + v * uSize.x + cos(x * .0031 - t * .5 + v * 2.2) * 200.0 + sin(x * .011 + t * .8) * 60.0;
      y += uTilt * (x - 793.0);
      return vec3(x, y, z); }`,
  path: `vec3 place(vec2 q) { float t = uTime * .5;
      float u = q.x, v = q.y - .5;
      float z = mix(-5200.0, 900.0, u);
      float k = (2600.0 - z) / 2600.0;
      float cx = uC.x + sin(u * 4.2 - t * .45) * uAmp * (1.2 - u * .6) + sin(u * 9.0 + t * .3) * uAmp * .2;
      float cy = mix(uC.y - 120.0, uC.y + 520.0, smoothstep(0.0, 1.0, u)) + sin(u * 6.0 - t * .6) * 30.0;
      float w = uSize.x * (1.0 + .18 * sin(u * 7.0 - t * .7));
      float tw = sin(u * 3.0 - t * .4) * .55;
      float x = cx + cos(tw) * v * w, y = cy + sin(tw) * v * w * .35 + sin(v * 9.0 + u * 14.0 - t * 1.4) * 14.0;
      x = 793.0 + (x - 793.0) * k; y = 496.0 + (y - 496.0) * k;   // keep the curve framed at every depth
      return vec3(x, y, z); }`,
  tunnel: `vec3 place(vec2 q) { float t = uTime * .5;
      float s = fract(q.x + t * .045);
      float z = 700.0 - s * 7200.0;
      float ang = q.y * 6.2831853 + s * 3.4 + t * .08;
      float R = uSize.x * (.18 + .82 * pow(1.0 - s, 1.6)) * (1.0 + .05 * sin(ang * 4.0 + s * 18.0 - t * 1.2));
      float k = (2600.0 - z) / 2600.0;
      float x = uC.x + cos(ang) * R, y = uC.y + sin(ang) * R * .86;
      return vec3(x, y, z); }`,
  // a whirlpool: rings and spiral arms filling the whole frame, sinking toward a lit core, turning slowly
  vortex: `vec3 place(vec2 q) { float t = uTime;
      float r = q.y, R = mix(40.0, uSize.x, pow(r, 1.25));
      float ang = q.x * 6.2831853 + (1.0 - r) * 4.2 + t * (.035 + .09 * (1.0 - r));
      R *= 1.0 + .035 * sin(ang * 5.0 + r * 16.0 - t * .9);
      float x = uC.x + cos(ang) * R, y = uC.y + sin(ang) * R * uTilt;
      float z = uZ - pow(1.0 - r, 2.2) * 3800.0 + sin(r * 14.0 - t * .8) * 40.0;
      return vec3(x, y, z); }`,
};

const COMMON = `
  attribute vec3 aq;            // u, v, seed
  uniform float uTime, uScale, uZ, uAmp, uTilt, uFocus, uOp, uKind;
  uniform vec2 uC, uSize, uMouse; uniform vec4 uHole;
  varying float vA, vU, vRow, vBlur; varying vec3 vC;
  float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
`;
const MAIN = (pointSize) => `
  void main() {
    vec3 p = place(aq.xy);
    float m = exp(-dot(p.xy - uMouse, p.xy - uMouse) / 30000.0) * step(-1400.0, p.z); p.z += m * 70.0;   // the cursor lifts the fabric a little
    vec4 mv = modelViewMatrix * vec4(p.x, -p.y, p.z, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = clamp((p.z + 5200.0) / 6000.0, 0.0, 1.0);                 // 0 far, 1 near
    vC = mix(vec3(.46, .36, 1.0), vec3(.18, .48, 1.0), smoothstep(0.0, .45, depth));   // violet in the distance, sapphire
    vC = mix(vC, vec3(.45, .9, 1.0), smoothstep(.45, .95, depth));                     // cyan up close
    vBlur = clamp(abs(p.z - uFocus) / 2200.0, 0.0, 1.0);
    float edge = smoothstep(0.0, .08, aq.x) * smoothstep(1.0, .9, aq.x) * smoothstep(0.0, .12, aq.y) * smoothstep(1.0, .88, aq.y);
    if (uKind > 2.5) edge = smoothstep(0.0, .06, aq.y) * smoothstep(1.0, .8, aq.y);
    else if (uKind > 1.5) edge = smoothstep(0.0, .1, fract(aq.x + uTime * .5 * .045)) * smoothstep(1.0, .7, fract(aq.x + uTime * .5 * .045));
    vec2 dh = max(vec2(uHole.x - p.x, uHole.y - p.y), vec2(p.x - uHole.z, p.y - uHole.w));
    float hole = uHole.z > uHole.x ? smoothstep(0.0, 80.0, max(dh.x, dh.y)) : 1.0;
    vA = edge * hole * (.35 + .65 * smoothstep(0.0, .6, depth)) * (1.0 + m * .6);
    vU = (uKind > 2.5 && aq.z >= 999.0) ? 1.0 - aq.y : aq.x; vRow = aq.z;   // on the whirlpool's arms, impulses run inward
    gl_PointSize = ${pointSize};
  }`;
// impulses: a few short comets of light running along each lit line, at their own speed and phase
const PULSE = `float pulse(float u, float row, float t) {
    float on = step(.62, h1(row * 3.1));
    float sp = .05 + h1(row * 7.7) * .07, x = fract(u * 1.5 - t * sp + h1(row));
    return on * (exp(-x * 90.0) * 1.0 + exp(-x * 14.0) * .18) * step(x, .5);
  }`;

export function meshField(engine, { kind = 'wave', center = [793, 560], size = [900, 520], z = -1600, amp = 140, tilt = 0, focus = -900,
  U = 240, V = 46, colEvery = 4, opacity = 1, hole = [0, 0, 0, 0], dots = 3, nodeEvery = [6, 3] } = {}) {
  const { THREE, scene } = engine, place = SHAPES[kind];
  const uni = { uTime: { value: 0 }, uScale: { value: 1 }, uZ: { value: z }, uAmp: { value: amp }, uTilt: { value: tilt }, uFocus: { value: focus }, uOp: { value: opacity },
    uKind: { value: kind === 'vortex' ? 3 : kind === 'tunnel' ? 2 : kind === 'path' ? 1 : 0 }, uC: { value: new THREE.Vector2(...center) }, uSize: { value: new THREE.Vector2(...size) },
    uMouse: { value: new THREE.Vector2(-9999, -9999) }, uHole: { value: new THREE.Vector4(...hole) } };
  const mat = (vs, fs) => new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const head = COMMON + place;
  const fsHead = `uniform float uTime, uOp, uKind; varying float vA, vU, vRow, vBlur; varying vec3 vC; float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); } ${PULSE}`;

  // 1. hairlines: every row along u, every few columns across v
  const L = [];
  for (let k = 0; k <= V; k++) for (let i = 0; i < U; i++) L.push(i / U, k / V, k, (i + 1) / U, k / V, k);
  for (let i = 0; i <= U; i += colEvery) for (let k = 0; k < V; k++) L.push(i / U, k / V, 1000 + i, i / U, (k + 1) / V, 1000 + i);
  const lineMat = mat(head + MAIN('1.0'), fsHead + `void main(){ float p = pulse(vU, vRow, uTime) * (vRow < 999.0 || uKind > 2.5 ? 1.0 : 0.0);
      vec3 c = vC * (uKind > 2.5 ? .3 : .2) + vec3(.75, .95, 1.0) * p * .9; gl_FragColor = vec4(c * vA * uOp * (1.0 - vBlur * .75), 1.0); }`);
  // 2. fine points riding the rows (the dotted look of the clips), lit as an impulse passes
  const P = [];
  for (let k = 0; k <= V; k++) for (let i = 0; i <= U * dots; i++) P.push(i / (U * dots), k / V, k);
  const dotMat = mat(head + MAIN('uScale * (1.25 + vBlur * 7.0) * (.7 + .5 * smoothstep(-2600.0, 600.0, p.z))'), fsHead + `void main(){
      float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard;
      float soft = mix(smoothstep(1.0, .15, d), smoothstep(1.0, .75, d) * .9, vBlur);   // in focus a crisp point, out of focus a soft disc
      float p = pulse(vU, vRow, uTime), tw = .65 + .35 * sin(uTime * (1.0 + h1(vU * 91.0 + vRow) * 2.0) + vU * 400.0);
      vec3 c = vC * .55 * tw + vec3(.8, .96, 1.0) * p * 1.1;
      gl_FragColor = vec4(c * soft * vA * uOp / (1.0 + vBlur * 9.0), 1.0); }`);
  // 3. star nodes where lines cross: brighter, with a tiny halo; some breathe slowly
  const N = [];
  for (let k = 0; k <= V; k += nodeEvery[1]) for (let i = 0; i <= U; i += nodeEvery[0]) { const s = Math.random(); if (s > .45) N.push(i / U, k / V, k + s); }
  const nodeMat = mat(head + MAIN('uScale * (4.0 + h1(vRow * 13.0) * 3.0 + vBlur * 12.0)'), fsHead + `void main(){
      float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard;
      float core = exp(-d * d * 18.0), halo = exp(-d * d * 3.5) * .35;
      float br = .55 + .45 * sin(uTime * .8 + vRow * 6.0), p = pulse(vU, floor(vRow), uTime);
      vec3 c = mix(vC, vec3(.85, .97, 1.0), .55) * (core + halo) * (br + p * 1.5);
      gl_FragColor = vec4(c * vA * uOp / (1.0 + vBlur * 14.0), 1.0); }`);
  const geo = (arr) => { const g = new THREE.BufferGeometry(); g.setAttribute('aq', new THREE.Float32BufferAttribute(arr, 3)); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(arr.length), 3)); return g; };
  const objs = [new THREE.LineSegments(geo(L), lineMat), new THREE.Points(geo(P), dotMat), new THREE.Points(geo(N), nodeMat)];
  objs.forEach((o) => { o.frustumCulled = false; o.renderOrder = -2; scene.add(o); });
  return { uni, objs };
}

// floating dust: a few hundred motes drifting through the depth, in focus or as soft bokeh
export function dust(engine, { count = 320, opacity = 1 } = {}) {
  const { THREE, scene } = engine, A = [];
  for (let i = 0; i < count; i++) A.push(Math.random() * 2200 - 300, Math.random() * 1300 - 150, -Math.random() * 5000 + 600);
  const uni = { uTime: { value: 0 }, uScale: { value: 1 }, uOp: { value: opacity }, uFocus: { value: -900 } };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3));
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uTime, uScale, uFocus; varying float vB, vS;
      void main(){ vec3 p = position; float s = fract(sin(dot(p.xy, vec2(12.9, 78.2))) * 4375.5); vS = s;
        p.x += sin(uTime * .1 + s * 40.0) * 60.0; p.y += -mod(uTime * (6.0 + s * 10.0) + s * 1300.0, 1300.0) + 650.0 - 650.0;
        p.y = mod(p.y + 150.0, 1300.0) - 150.0;
        vB = clamp(abs(p.z - uFocus) / 2400.0, 0.0, 1.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, -p.y, p.z, 1.0); gl_PointSize = uScale * (1.4 + vB * 9.0) * (.6 + s * .8); }`,
    fragmentShader: `uniform float uOp, uTime; varying float vB, vS; void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard;
      float a = mix(smoothstep(1.0, .1, d), smoothstep(1.0, .8, d) * .8, vB) / (1.0 + vB * 10.0);
      float tw = .55 + .45 * sin(uTime * (1.2 + vS * 2.5) + vS * 60.0);                       // the stars twinkle
      vec3 c = mix(vec3(.6, .88, 1.0), vec3(.92, .97, 1.0), step(.7, vS)); gl_FragColor = vec4(c * a * .95 * tw * uOp, 1.0); }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = -2; scene.add(pts);
  return { uni, objs: [pts] };
}

// a deep backdrop: midnight that lifts to sapphire toward a light, drawn in front of the plate world
export function backdrop(engine, { light = [793, 520], z = -5600, tint = [4, 20, 64] } = {}) {
  const { THREE, scene } = engine, S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  const g = x.createRadialGradient(S * light[0] / 1586, S * light[1] / 992, 0, S * light[0] / 1586, S * light[1] / 992, S * .8);
  g.addColorStop(0, `rgb(${tint[0] + 20},${tint[1] + 40},${tint[2] + 70})`); g.addColorStop(.35, `rgb(${tint[0]},${tint[1]},${tint[2]})`); g.addColorStop(.7, 'rgb(2,7,24)'); g.addColorStop(1, 'rgb(1,2,8)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const k = (2600 - z) / 2600, m = new THREE.Mesh(new THREE.PlaneGeometry(1586 * k * 1.15, 992 * k * 1.15), new THREE.MeshBasicMaterial({ map: t, depthWrite: false }));
  m.position.set(793, -496, z); m.renderOrder = -3; scene.add(m); return m;
}

export function tickFields(fields, engine, t) {
  fields.forEach((f) => { f.uni.uTime.value = t; if (f.uni.uMouse) f.uni.uMouse.value.set(engine.pointer.x, engine.pointer.y); if (f.uni.uScale) f.uni.uScale.value = engine.scaleU.value; });
}
