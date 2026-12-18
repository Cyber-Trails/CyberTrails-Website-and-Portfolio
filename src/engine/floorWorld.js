// The flooring.mp4 world, replicated from the clip itself (frame by frame), as the background for the whole page:
//  - a low camera over a gently rolling terrain; the horizon sits about a quarter of the way down the frame
//  - the terrain grid runs diagonally across the view; thin light-blue lines; some triangular facets filled with translucent
//    pale-blue / lilac glass
//  - bright star nodes at the crossings, and a dense field of tiny dots toward the horizon
//  - an elliptical ring made of many thin streaks of light circling together (blue-white, with lilac and pink sections)
//  - long thin translucent ribbons with bright edges sweeping down from the top and around the ring, one of them magenta
//  - a navy sky, floating dust, and a slow drifting camera
// Plate coordinates (1586 x 992, y down) with the stage's off-axis camera (D = 2600). Additive light; feeds the bloom pass.
import * as THREE from '../../vendor/three/three.module.min.js';

const PW = 1586, PH = 992, NEAR = 20, FAR = 20000;
const FLOOR_Y = 900, CX = 700, CZ = -1200, YAW = .62;            // floor height (plate y), ring centre, grid rotation
const H = 'float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }';

function hills(x, z) {   // the rolling terrain (static shape; the shader adds a slow swell)
  return 70 * Math.sin(x * .0011 + z * .0007) + 55 * Math.cos(z * .0014 - x * .0004) + 30 * Math.sin((x + z) * .0026);
}

export function createFloorWorld() {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1.6, NEAR, FAR);
  const uni = { uTime: { value: 0 }, uScale: { value: 1 } };
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const FOG = `float fog(vec3 p){ float d = clamp((-p.z + 300.0) / 11000.0, 0.0, 1.0); return (1.0 - smoothstep(.3, .75, d)) * (1.0 - smoothstep(2600.0, 5200.0, abs(p.x - ${CX}.0))); }`;
  const SWELL = 'float swell(vec3 p, float t){ return 14.0 * sin(p.x * .002 + t * .35) * cos(p.z * .0017 - t * .28); }';

  // the sky: navy, a little brighter toward the horizon, darker at the top
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true,
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, .9999, 1.0); }',
    fragmentShader: `varying vec2 u; void main(){ float y = u.y;
      vec3 top = vec3(.035, .047, .11), hor = vec3(.055, .10, .25), low = vec3(.035, .07, .19);   // the clip's navy (#141c38 / #0c1d48 / #081222)
      vec3 c = y > .62 ? mix(hor, top, smoothstep(.62, 1.0, y)) : mix(low, hor, smoothstep(.0, .62, y));
      c *= .85 + .15 * (1.0 - abs(u.x - .45) * 1.3);
      gl_FragColor = vec4(c, 1.0); }` }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  const geo = (arr, extra = {}) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); for (const k in extra) g.setAttribute(k, new THREE.Float32BufferAttribute(extra[k], 1)); return g; };
  // 1. the floor network: nodes on a loosely jittered lattice (rotated to run diagonally), linked to their neighbours and, here and
  //    there, across the diagonal: interconnected lines of light, the connected network, with a bright star at every junction
  const S = 230, NU = 64, NV = 64, cs = Math.cos(YAW), sn = Math.sin(YAW), rnd = (i, j, k) => { const x = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); };
  const at = (i, j) => { const u = (i - NU / 2 + (rnd(i, j, 1) - .5) * .55) * S, v = (j - NV / 2 + (rnd(i, j, 2) - .5) * .55) * S;
    const x = CX + u * cs - v * sn, z = CZ - 2400 + u * sn + v * cs; return [x, -(FLOOR_Y - hills(x, z)), z]; };
  const L = [], N = [], NS = [], F = [], FA = [];
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
    const p = at(i, j); N.push(...p); NS.push(rnd(i, j, 3));
    if (i < NU) L.push(...p, ...at(i + 1, j)); if (j < NV) L.push(...p, ...at(i, j + 1));
    if (i < NU && j < NV && rnd(i, j, 4) < .32) L.push(...p, ...at(i + 1, j + 1));                 // diagonal links: a network, not a plain grid
    if (i > 0 && j < NV && rnd(i, j, 5) < .18) L.push(...p, ...at(i - 1, j + 1));
    if (i < NU - 1 && j < NV - 1 && rnd(i, j, 6) < .045) { const tri = [p, at(i + 2, j + 1), at(i + 1, j + 2)], k = rnd(i, j, 7); tri.forEach((q) => { F.push(...q); FA.push(k); }); }
  }
  const lines = new THREE.LineSegments(geo(L), new THREE.ShaderMaterial({ uniforms: uni, ...add,
    vertexShader: `uniform float uTime; varying vec3 vP; ${SWELL} void main(){ vec3 p = position; p.y += swell(p, uTime); vP = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uTime; varying vec3 vP; ${FOG} void main(){ float near = exp(-length(vec2(vP.x - ${CX}.0, vP.z - ${CZ}.0)) / 1900.0);
      float imp = exp(-fract(length(vec2(vP.x - ${CX}.0, vP.z - ${CZ}.0)) / 1400.0 - uTime * .18) * 12.0) * .5;   // light running outward from the ring along the links
      gl_FragColor = vec4(vec3(.5, .68, 1.0) * (.42 + near * .55 + imp) * fog(vP), 1.0); }` }));
  const facets = new THREE.Mesh(geo(F, { aK: FA }), new THREE.ShaderMaterial({ uniforms: uni, ...add, side: THREE.DoubleSide,
    vertexShader: `attribute float aK; uniform float uTime; varying vec3 vP; varying float vK; ${SWELL} void main(){ vec3 p = position; p.y += swell(p, uTime); vP = p; vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec3 vP; varying float vK; ${FOG} void main(){ vec3 c = mix(vec3(.45, .62, 1.0), vec3(.7, .55, 1.0), step(.6, vK)); gl_FragColor = vec4(c * .16 * fog(vP), 1.0); }` }));
  const nodes = new THREE.Points(geo(N, { aS: NS }), new THREE.ShaderMaterial({ uniforms: uni, ...add,
    vertexShader: `attribute float aS; uniform float uTime, uScale; varying float vS; varying vec3 vP; ${SWELL} void main(){ vec3 p = position; p.y += swell(p, uTime); vP = p; vS = aS;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_PointSize = uScale * (9.0 + aS * 10.0) * 1400.0 / max(200.0, -(modelViewMatrix * vec4(p, 1.0)).z); }`,
    fragmentShader: `uniform float uTime; varying float vS; varying vec3 vP; ${FOG} void main(){ vec2 q = gl_PointCoord - .5; float d = length(q) * 2.0; if (d > 1.0) discard;
      float star = exp(-d * d * 30.0) + exp(-d * d * 5.0) * .3 + (exp(-abs(q.x) * 70.0) * exp(-abs(q.y) * 7.0) + exp(-abs(q.y) * 70.0) * exp(-abs(q.x) * 7.0)) * .35 * step(.7, vS);
      float tw = .6 + .4 * sin(uTime * (1.0 + vS * 2.0) + vS * 40.0);
      gl_FragColor = vec4(vec3(.85, .93, 1.0) * star * tw * 1.5 * fog(vP), 1.0); }` }));
  // 2. the fine field of dots that fills the floor, inside the ring and out to the horizon
  const DP = []; for (let i = 0; i < 26000; i++) { const x = CX + (Math.random() - .5) * 11000, z = CZ + 1200 - Math.random() * 10000; DP.push(x, -(FLOOR_Y - hills(x, z)) + 4, z); }
  const dots = new THREE.Points(geo(DP), new THREE.ShaderMaterial({ uniforms: uni, ...add,
    vertexShader: `uniform float uScale; varying vec3 vP; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uScale * max(1.6, 3.2 * 1400.0 / max(200.0, -mv.z)); }`,
    fragmentShader: `uniform float uTime; varying vec3 vP; ${FOG} void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard;
      gl_FragColor = vec4(vec3(.72, .85, 1.0) * smoothstep(1.0, .15, d) * .7 * (.55 + .45 * sin(uTime * 1.4 + vP.x * .05 + vP.z * .03)) * fog(vP), 1.0); }` }));

  // 3. the ring: wide translucent ribbons of light wrapped around one another, glowing, cyan blending into lilac and pink
  const RING_Y = FLOOR_Y - hills(CX, CZ) - 120, RR = 860;
  const strip = (n, body) => { const pos = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j < 2; j++) pos.push(i / n, j, 0); for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; };
  const RIBFS = (gain) => `uniform float uTime; varying float vT, vV, vX, vB; void main(){ float e = abs(vV - .5) * 2.0;
      float edge = pow(e, 7.0) * 1.1 + .22;                                                          // bright edges, a glowing translucent body
      vec3 c = mix(vec3(.38, .78, 1.0), vec3(.7, .55, 1.0), smoothstep(-.3, .6, vX));                   // cyan on the left, lilac toward the right
      c = mix(c, vec3(1.0, .45, .85), smoothstep(.45, 1.0, vX) * .55 + vB * .25);                        // and pink at the far right and back
      float ends = smoothstep(0.0, .08, vT) * smoothstep(1.0, .9, vT);
      gl_FragColor = vec4(c * edge * ends * ${gain}, 1.0); }`;
  const ringG = new THREE.Group(); ringG.position.set(CX, -RING_Y, CZ);
  for (let k = 0; k < 10; k++) {
    const w = 22 + (k % 5) * 14, r0 = RR * (.86 + (k % 5) * .05), lift = (k % 4) * 46 - 40, tilt = (k - 3.5) * .035, a0 = k * .9, len = 4.4 + (k % 3) * .7;
    const m = new THREE.Mesh(strip(260), new THREE.ShaderMaterial({ uniforms: uni, ...add, side: THREE.DoubleSide,
      vertexShader: `uniform float uTime; varying float vT, vV, vX, vB; void main(){ float s = position.x, v = position.y; vT = s; vV = v;
        float a = ${a0.toFixed(2)} + s * ${len.toFixed(2)} + uTime * ${(.05 + k * .006).toFixed(3)};
        float r = ${r0.toFixed(1)} + (v - .5) * ${w}.0 * .9 + sin(a * 3.0 + uTime * .4 + ${k}.0) * 30.0;
        vec3 p = vec3(cos(a) * r, ${lift}.0 + (v - .5) * ${w}.0 * .55 + sin(a + ${tilt.toFixed(3)} * 20.0) * ${(30 + k * 7)}.0, sin(a) * r * .92);   // layered: each ribbon at its own height and radius
        vec4 w4 = modelMatrix * vec4(p, 1.0); vX = (w4.x - ${CX}.0) / ${RR}.0; vB = smoothstep(${CZ}.0, ${CZ}.0 - ${RR}.0, w4.z);
        gl_Position = projectionMatrix * viewMatrix * w4; }`,
      fragmentShader: RIBFS('1.0') }));
    m.frustumCulled = false; ringG.add(m);
  }
  // 4. the fountain: thin ribbons of light rising out of the ring, arching up and over, light travelling up them
  const FOUNT = 0, fountains = [];   // replaced by the large arcs of light below
  for (let k = 0; k < FOUNT; k++) {
    const a = k / FOUNT * 6.2831 + (rnd(k, 1, 9) - .5) * .5, H = 1300 + rnd(k, 2, 9) * 1500, out = 2600 + rnd(k, 3, 9) * 3200, w = 9 + rnd(k, 4, 9) * 10, sway = rnd(k, 5, 9) * 6.28;
    const m = new THREE.Mesh(strip(160), new THREE.ShaderMaterial({ uniforms: uni, ...add, side: THREE.DoubleSide,
      vertexShader: `uniform float uTime; varying float vT, vV, vX, vB; void main(){ float s = position.x, v = position.y; vT = s; vV = v;
        float aa = ${a.toFixed(3)} + sin(uTime * .15 + ${sway.toFixed(2)}) * .08 + s * ${(k % 2 ? -1.7 : 1.7) * (.7 + rnd(k, 6, 9) * .6)};   // each arc curves sideways as it rises, alternate arcs in opposite directions
        vec3 o = vec3(cos(aa), 0.0, sin(aa) * .92);
        vec3 p = o * (${RR}.0 + pow(s, .8) * ${out.toFixed(0)}.0) + vec3(0.0, ${H.toFixed(0)}.0 * sin(s * 3.14159 * .8) + sin(s * 7.0 + uTime * .5) * 40.0, 0.0);
        float tw = sin(s * 5.0 + uTime * .35 + ${k}.0) * .25; vec3 side = normalize(vec3(-o.z, 0.0, o.x));
        p += (side * cos(tw) + vec3(0.0, 1.0, 0.0) * sin(tw)) * (v - .5) * ${w.toFixed(1)};
        vec4 w4 = modelMatrix * vec4(p, 1.0); vX = (w4.x - ${CX}.0) / ${RR}.0; vB = ${k % 5 === 2 ? '1.0' : '0.0'};
        gl_Position = projectionMatrix * viewMatrix * w4; }`,
      fragmentShader: `uniform float uTime; varying float vT, vV, vX, vB; void main(){ float e = abs(vV - .5) * 2.0, edge = pow(e, 6.0) * 1.2 + .3;
        vec3 c = mix(vec3(.45, .78, 1.0), vec3(.72, .58, 1.0), smoothstep(-.4, .7, vX)); c = mix(c, vec3(1.0, .4, .8), vB * .8);
        float up = exp(-fract(vT * 1.6 - uTime * .22 - ${(k * .37).toFixed(2)}) * 7.0) * .9;                  // light travelling up and out
        float ends = smoothstep(0.0, .05, vT) * smoothstep(1.0, .75, vT);
        gl_FragColor = vec4(c * edge * ends * (.75 + up * 1.2), 1.0); }` }));
    m.frustumCulled = false; ringG.add(m); fountains.push(m);
  }

  // 5. the light inside the ring: a soft glow pooled within it and slow motes rising, so the structure is never empty
  const pool = new THREE.Mesh(new THREE.CircleGeometry(RR * 1.05, 96), new THREE.ShaderMaterial({ uniforms: uni, ...add, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vL; void main(){ vL = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uTime; varying vec2 vL; void main(){ float r = length(vL) / ${RR}.0, a = atan(vL.y, vL.x);
      float glow = exp(-r * r * 2.2) * .22 + exp(-pow((r - .9) / .16, 2.0)) * .18;
      vec3 c = mix(vec3(.35, .7, 1.0), vec3(.7, .55, 1.0), .5 + .5 * sin(a + uTime * .2));
      gl_FragColor = vec4(c * glow * (.85 + .15 * sin(uTime * .8)), 1.0); }` }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = -70; pool.frustumCulled = false; ringG.add(pool);
  const MO = []; for (let i = 0; i < 260; i++) { const a = Math.random() * 6.2831, r = Math.sqrt(Math.random()) * RR * .95; MO.push(Math.cos(a) * r, Math.random(), Math.sin(a) * r * .92); }
  const motes = new THREE.Points(geo(MO), new THREE.ShaderMaterial({ uniforms: uni, ...add,
    vertexShader: `uniform float uTime, uScale; varying float vH; void main(){ vec3 p = position; float h = fract(p.y + uTime * .05); vH = h; p.y = -60.0 + h * 900.0;
      vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uScale * 3.0 * 1400.0 / max(200.0, -mv.z); }`,
    fragmentShader: `varying float vH; void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(vec3(.7, .9, 1.0) * smoothstep(1.0, .1, d) * sin(vH * 3.14159) * .55, 1.0); }` }));
  motes.frustumCulled = false; ringG.add(motes);
  // 6. side streams: ribbons leaving the sides of the ring low over the floor, sweeping away in opposite directions (left and right,
  //    one way round and the other), each with light travelling along it in its own direction
  const SIDE = [[2.9, 1, 1.7], [3.5, -1, 1.4], [.1, -1, 1.9], [.6, 1, 1.5], [4.7, 1, 1.2], [1.6, -1, 1.3]];
  SIDE.forEach(([a0, dir, len], k) => {
    const m = new THREE.Mesh(strip(180), new THREE.ShaderMaterial({ uniforms: uni, ...add, side: THREE.DoubleSide,
      vertexShader: `uniform float uTime; varying float vT, vV, vX, vB; void main(){ float s = position.x, v = position.y; vT = s; vV = v;
        float a = ${a0.toFixed(2)} + ${dir}.0 * s * ${len.toFixed(2)};
        float r = ${RR}.0 * (1.02 + s * s * 1.9);                                                       // spirals outward as it travels
        vec3 p = vec3(cos(a) * r, -40.0 + sin(s * 3.14159) * 160.0 + sin(s * 8.0 + uTime * .5) * 20.0, sin(a) * r * .92);
        p.y += (v - .5) * 22.0;
        vec4 w4 = modelMatrix * vec4(p, 1.0); vX = (w4.x - ${CX}.0) / ${RR}.0; vB = 0.0;
        gl_Position = projectionMatrix * viewMatrix * w4; }`,
      fragmentShader: `uniform float uTime; varying float vT, vV, vX, vB; void main(){ float e = abs(vV - .5) * 2.0, edge = pow(e, 6.0) * 1.1 + .25;
        vec3 c = mix(vec3(.42, .8, 1.0), vec3(.75, .55, 1.0), smoothstep(-.4, .8, vX));
        float run = exp(-fract(vT * 1.3 - uTime * .2 - ${(k * .29).toFixed(2)}) * 8.0);                        // light travelling outward along the stream
        float ends = smoothstep(0.0, .06, vT) * smoothstep(1.0, .7, vT);
        gl_FragColor = vec4(c * edge * ends * (.3 + run * .9), 1.0); }` }));
    m.frustumCulled = false; ringG.add(m);
  });
  // 7. the ring wired into the floor: lines of light from the ring's rim out to nodes of the network, pulses travelling both ways
  const CN = [], CT = [], CK = [];
  for (let k = 0; k < 28; k++) { const a = k / 28 * 6.2831 + Math.random() * .1, r1 = RR * (1.6 + Math.random() * 1.1), seg = 24;
    for (let i = 0; i < seg; i++) { const t0 = i / seg, t1 = (i + 1) / seg; [t0, t1].forEach((t) => { const r = RR + (r1 - RR) * t; CN.push(Math.cos(a + t * .15) * r, -60 - t * 60 - Math.sin(t * 3.14) * -40, Math.sin(a + t * .15) * r * .92); CT.push(t); CK.push(k); }); } }
  const links = new THREE.LineSegments(geo(CN, { aT: CT, aK: CK }), new THREE.ShaderMaterial({ uniforms: uni, ...add,
    vertexShader: `attribute float aT, aK; varying float vT, vK; void main(){ vT = aT; vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uTime; varying float vT, vK; void main(){ float dir = mod(vK, 2.0) < 1.0 ? 1.0 : -1.0;     // alternate links carry light out and in
      float x = fract((dir > 0.0 ? vT : 1.0 - vT) - uTime * .16 - vK * .13), imp = exp(-x * 14.0);
      gl_FragColor = vec4(vec3(.55, .82, 1.0) * (.16 + imp * .9) * smoothstep(1.0, .6, vT), 1.0); }` }));
  links.frustumCulled = false; ringG.add(links);

  // 8. the large arcs of light, as in the clip: ten lines rising from the centre, the sides and the rim of the ring, each a big 3D
  //    curve with its own direction (up and over, side to side, two crossing in an X, one sweeping forward past the viewer),
  //    running off the edges of the frame. Each is a thin bright line inside a faint wide glass band, with sparkles travelling on it.
  const ARCS = [   // ring-local coordinates (ring centre at 0; +x right, +y up, +z toward the viewer): p0, p1, p2, p3, colour
    [[0, 0, 0], [0, 1400, -200], [-900, 1700, 100], [-2300, 600, 300], 0],            // from the centre, up and over to the top left
    [[860, 0, 0], [1300, 1300, -300], [-600, 1650, -400], [-2500, 900, -600], 0],      // from the right side, up and across to the left
    [[-860, 0, 100], [-1300, 320, 500], [-1750, -40, 900], [-2700, -150, 1300], 0],    // from the left side, down and out to the lower left
    [[300, 0, 860], [900, 140, 1250], [1500, 60, 1350], [2700, -100, 1500], 0],        // from the front rim, sweeping forward across the lower right
    [[-420, 0, -500], [-100, 700, -300], [1200, 1100, -200], [2600, 1500, 0], 0],       // the X, first line
    [[520, 0, -420], [200, 700, -300], [-1100, 1150, -100], [-2600, 1600, 100], 0],     // the X, second line
    [[-700, 100, -600], [-1250, 950, -900], [-2050, 1250, -700], [-3100, 1000, -400], 1],   // the long magenta arc, upper left
    [[700, 0, 500], [1500, 520, 300], [2250, 920, 0], [3100, 1350, -300], 0],          // from the right rim, outward and up to the right
    [[100, 0, -100], [700, 600, -800], [1500, 700, -1300], [2400, 200, -1700], 0],   // from the centre, a low arc away behind the ring to the right
    [[-600, 0, 620], [-200, 820, 920], [920, 1520, 720], [2050, 2450, 420], 0]];       // from the front-left rim, up toward the top right
  ARCS.forEach(([a, b, c, d, mag], k) => {
    const P = (q) => new THREE.Vector3(...q), au = { ...uni, A: { value: P(a) }, B: { value: P(b) }, C: { value: P(c) }, D: { value: P(d) },
      COL: { value: mag ? new THREE.Vector3(1.0, .42, .82) : new THREE.Vector3(.72, .88, 1.0) }, K: { value: k } };
    const BEZ = `uniform vec3 A, B, C, D; uniform float uTime, K;
      vec3 bez(float t){ float u = 1.0 - t; vec3 sw = vec3(sin(uTime * .21 + K) * 60.0, sin(uTime * .17 + K * 2.0) * 45.0, cos(uTime * .19 + K) * 60.0);
        return u * u * u * A + 3.0 * u * u * t * (B + sw) + 3.0 * u * t * t * (C - sw) + t * t * t * D; }`;
    const ribbon = (W, body) => { const m = new THREE.Mesh(strip(220), new THREE.ShaderMaterial({ uniforms: au, ...add, side: THREE.DoubleSide,
      vertexShader: `${BEZ} varying float vT, vV; void main(){ float t = position.x; vT = t; vV = position.y;
        vec3 p = bez(t), q = bez(min(t + .004, 1.0)) - bez(max(t - .004, 0.0));
        vec4 w = modelMatrix * vec4(p, 1.0); vec3 tang = normalize(mat3(modelMatrix) * q + 1e-5), view = normalize(cameraPosition - w.xyz);
        w.xyz += normalize(cross(tang, view)) * (position.y - .5) * ${W}.0;                              // always faces the viewer
        gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform float uTime, K; uniform vec3 COL; varying float vT, vV; void main(){ float e = abs(vV - .5) * 2.0;
        float ends = smoothstep(0.0, .06, vT) * smoothstep(1.0, .88, vT);
        float run = exp(-fract(vT * 1.2 - uTime * .12 - K * .23) * 9.0);                                   // light travelling along the line
        ${body} }` })); m.frustumCulled = false; ringG.add(m); };
    ribbon(16, `float core = exp(-e * e * 7.0); gl_FragColor = vec4(COL * core * ends * (1.4 + run * 1.2), 1.0);`);                         // the bright line
    ribbon(70 + (k % 3) * 30, `float band = (1.0 - e) * .22 + pow(e, 10.0) * .3; gl_FragColor = vec4(mix(COL, vec3(.5, .7, 1.0), .4) * band * ends * (.8 + run * .4), 1.0);`);   // the faint glass band with lit edges
    const SP = []; for (let i = 0; i < 5; i++) SP.push(i / 5, 0, 0);
    const sp = new THREE.Points(geo(SP), new THREE.ShaderMaterial({ uniforms: au, ...add,
      vertexShader: `${BEZ} uniform float uScale; varying float vF; void main(){ float t = fract(position.x + uTime * .045 + K * .1); vF = smoothstep(0.0, .1, t) * smoothstep(1.0, .85, t);
        vec4 w = modelMatrix * vec4(bez(t), 1.0); vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv; gl_PointSize = uScale * 7.0 * 1400.0 / max(200.0, -mv.z); }`,
      fragmentShader: `uniform vec3 COL; varying float vF; void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(mix(COL, vec3(1.0), .5) * (exp(-d * d * 20.0) + exp(-d * d * 4.0) * .3) * vF, 1.0); }` }));
    sp.frustumCulled = false; ringG.add(sp);
  });

  // 9. the translucent veils: large curved sheets of light draped over the floor, flowing out of the ring, softly rippling,
  //    the network showing through them, bright lines along their folds (a big one on the right, a fainter one at the lower left)
  const VEIL = [[900, 380, 2100, 1300, .3, 1.0], [-1000, 650, 1500, 900, -.35, .6]];   // centre x, centre z, width, depth, turn, strength
  VEIL.forEach(([vx, vz, vw, vd, rot, gain], k) => {
    const g = new THREE.PlaneGeometry(vw, vd, 90, 56); g.rotateX(-Math.PI / 2);
    const vm = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uni, ...add, side: THREE.DoubleSide,
      vertexShader: `uniform float uTime; varying vec2 vUv2; varying vec3 vW; void main(){ vUv2 = uv; vec3 p = position;
        float lift = 120.0 + 90.0 * sin(p.x * .0021 + p.z * .0016 + uTime * .22 + ${k}.0) + 55.0 * cos(p.x * .0047 - p.z * .0031 - uTime * .3)
                   + 40.0 * sin((p.x + p.z) * .009 + uTime * .4);                                       // soft folds, slowly rippling
        p.y += lift * (.35 + .65 * uv.y) - 110.0;                                                      // rising toward the ring side
        vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform float uTime; varying vec2 vUv2; varying vec3 vW; void main(){
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); float fold = pow(1.0 - abs(n.y), 1.6);            // the folds catch the light
        float edge = smoothstep(0.0, .18, vUv2.x) * smoothstep(1.0, .8, vUv2.x) * smoothstep(0.0, .25, vUv2.y) * smoothstep(1.0, .75, vUv2.y);
        vec3 c = mix(vec3(.45, .68, 1.0), vec3(.78, .55, 1.0), smoothstep(.2, .95, vUv2.x));
        c = mix(c, vec3(1.0, .5, .85), smoothstep(.75, 1.0, vUv2.x) * .4);
        gl_FragColor = vec4(c * (.34 + fold * 1.6) * edge * ${gain.toFixed(2)}, 1.0); }` }));
    vm.position.set(vx, 0, vz); vm.rotation.y = rot; vm.frustumCulled = false; ringG.add(vm);
  });

  // floating dust
  const DU = []; for (let i = 0; i < 500; i++) DU.push(CX + (Math.random() - .5) * 4000, -(Math.random() * 1100 - 150), -Math.random() * 6000 + 900);
  const dust = new THREE.Points(geo(DU), new THREE.ShaderMaterial({ uniforms: uni, ...add,
    vertexShader: `uniform float uTime, uScale; varying float vA; void main(){ vec3 p = position; p.y += sin(uTime * .2 + p.x * .01) * 20.0; vA = fract(sin(dot(p.xz, vec2(12.9, 78.2))) * 437.5);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_PointSize = uScale * (1.4 + vA * 2.0); }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(vec3(.7, .85, 1.0) * smoothstep(1.0, .2, d) * .45 * vA, 1.0); }` }));

  const world = new THREE.Group(); world.add(lines, nodes, dots, ringG, dust);   // the small triangles are replaced by the veils
  [lines, facets, nodes, dots, dust].forEach((o) => (o.frustumCulled = false));
  scene.add(world);

  // the camera, as in the clip: a wide lens (70 degrees) looking down about 19 degrees at the ring, which sits just above the
  // middle of the frame with the horizon about a quarter of the way down; it drifts slowly, and scrolling glides it forward
  const RC = new THREE.Vector3(CX, -RING_Y, CZ), PITCH = 22 * Math.PI / 180, DIST = 1560;
  function frame(t, vw, vh, scrollK, eye) {
    uni.uTime.value = t; uni.uScale.value = (vh / PH) * Math.min(devicePixelRatio || 1, 2);
    ringG.rotation.y = 0;
    const dist = DIST - scrollK * 420, yaw = Math.sin(t * .045) * .1 + eye.x * .0006;
    cam.aspect = vw / vh; cam.fov = 70; cam.updateProjectionMatrix();
    cam.position.set(RC.x + Math.sin(yaw) * dist * Math.cos(PITCH), RC.y + Math.sin(PITCH) * dist - eye.y * .4, RC.z + Math.cos(yaw) * dist * Math.cos(PITCH));
    cam.lookAt(RC.x + 60, RC.y + 10, RC.z);
  }
  return { scene, cam, frame };
}
