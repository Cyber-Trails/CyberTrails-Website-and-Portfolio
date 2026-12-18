// The edges.mp4 wave, recreated in code (the clip itself is 426 x 240 and would blur at page width):
// a broad flowing wave of mesh rolling in long crests: curved grid lines with bright dots where they cross, in three layers at
// different depths (the front one sharp, the ones behind soft and out of focus), sapphire blue on the left turning violet and
// lilac on the right, sparkles in the air. Placed on the top part of the page, rising diagonally to the right (to about 2-3 o'clock).
// Plate coordinates (1586 x 992, y down) with an off-axis camera (D = 2600) framed to the section it lives in.
import * as THREE from '../../vendor/three/three.module.min.js';

const PW = 1586, PH = 992, D = 2600, NEAR = 50, FAR = 9000;

export function createWaveScene({ from = [-300, 800], to = [1820, 150], width = 360 } = {}) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(); cam.near = NEAR; cam.far = FAR;
  const uni = { uTime: { value: 0 }, uScale: { value: 1 } };
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const LAYERS = [[0, 0, 0, 1.0], [-650, -90, 1.9, .9], [-1300, 80, 3.4, .8]];   // depth, shift, phase, strength: front sharp, back soft
  const U = 260, V = 44;
  LAYERS.forEach(([z, dy, ph, gain], k) => {
    const PLACE = `uniform float uTime, uScale;
      vec3 place(vec2 q){ float u = q.x, v = q.y - .5, t = uTime * .5;
        vec2 A = vec2(${from[0]}.0, ${from[1] + dy}.0), B = vec2(${to[0]}.0, ${to[1] + dy}.0), d = normalize(B - A), n = vec2(-d.y, d.x);
        vec2 c = mix(A, B, u);
        float crest = sin(u * 11.5 - t * 1.1 + ${ph.toFixed(2)}) * (.75 + .25 * sin(u * 3.0 + t * .4));
        float roll = cos(u * 11.5 - t * 1.1 + ${ph.toFixed(2)} + v * 2.4);                                       // the band rolls as it waves
        vec2 xy = c + n * (v * ${width}.0 * (.85 + .3 * roll) + crest * 170.0 + sin(u * 23.0 + v * 4.0 - t * 1.6) * 14.0);
        float zz = ${z}.0 + roll * v * 380.0 + crest * 90.0;
        return vec3(xy.x, -xy.y, zz); }`;
    const blur = `float blurOf(float z){ return clamp(abs(z) / 1300.0, 0.0, 1.0); }`;
    const colour = `vec3 col(float u, float crest){ vec3 c = mix(vec3(.32, .66, 1.0), vec3(.70, .52, 1.0), smoothstep(.2, .85, u));   // sapphire to violet
        return mix(c, vec3(.82, .80, 1.0), smoothstep(.55, 1.0, crest) * .45); }`;                                               // lilac-white on the crests
    const fade = `float fadeOf(vec2 q){ return smoothstep(0.0, .1, q.x) * smoothstep(1.0, .88, q.x) * smoothstep(.5, .36, abs(q.y - .5)); }`;
    const g = (arr) => { const b = new THREE.BufferGeometry(); b.setAttribute('aq', new THREE.Float32BufferAttribute(arr, 2)); b.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(arr.length / 2 * 3), 3)); return b; };
    // grid lines: along the wave and across it
    const L = [];
    for (let j = 0; j <= V; j += 2) for (let i = 0; i < U; i++) L.push(i / U, j / V, (i + 1) / U, j / V);
    for (let i = 0; i <= U; i += 4) for (let j = 0; j < V; j++) L.push(i / U, j / V, i / U, (j + 1) / V);
    const lines = new THREE.LineSegments(g(L), new THREE.ShaderMaterial({ uniforms: uni, ...add,
      vertexShader: `attribute vec2 aq; varying float vU, vC, vF, vB; ${PLACE} ${blur} ${fade}
        void main(){ vec3 p = place(aq); vU = aq.x; vC = .5 + .5 * sin(aq.x * 11.5 - uTime * .55 + ${ph.toFixed(2)}); vF = fadeOf(aq); vB = blurOf(p.z);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `varying float vU, vC, vF, vB; ${colour} void main(){ gl_FragColor = vec4(col(vU, vC) * .75 * vF * (1.0 - vB * .7) * ${gain.toFixed(2)}, 1.0); }` }));
    // bright dots where the lines cross
    const P = []; for (let j = 0; j <= V; j += 2) for (let i = 0; i <= U; i += 4) P.push(i / U, j / V);
    const dots = new THREE.Points(g(P), new THREE.ShaderMaterial({ uniforms: uni, ...add,
      vertexShader: `attribute vec2 aq; varying float vU, vC, vF, vB; ${PLACE} ${blur} ${fade}
        void main(){ vec3 p = place(aq); vU = aq.x; vC = .5 + .5 * sin(aq.x * 11.5 - uTime * .55 + ${ph.toFixed(2)}); vF = fadeOf(aq); vB = blurOf(p.z);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_PointSize = uScale * (3.6 + vB * 14.0) * 2600.0 / (2600.0 - p.z); }`,
      fragmentShader: `uniform float uTime; varying float vU, vC, vF, vB; ${colour} void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard;
          float s = mix(exp(-d * d * 14.0) + exp(-d * d * 3.0) * .35, smoothstep(1.0, .6, d) * .8, vB) / (1.0 + vB * 3.5);
          gl_FragColor = vec4(mix(col(vU, vC), vec3(1.0), .35) * s * vF * 2.6 * ${gain.toFixed(2)}, 1.0); }` }));
    [lines, dots].forEach((o) => { o.frustumCulled = false; scene.add(o); });
  });
  // sparkles drifting in the air around the wave
  const SP = []; for (let i = 0; i < 700; i++) { const u = Math.random(); SP.push(from[0] + (to[0] - from[0]) * u + (Math.random() - .5) * 300, -(from[1] + (to[1] - from[1]) * u + (Math.random() - .5) * 700), -Math.random() * 1800 + 200); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(SP, 3));
  const sparks = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: uni, ...add,
    vertexShader: `uniform float uTime, uScale; varying float vA, vB; void main(){ vec3 p = position; p.x += sin(uTime * .15 + p.y * .01) * 30.0; vA = fract(sin(dot(p.xy, vec2(12.9, 78.2))) * 437.5);
      vB = clamp(abs(p.z) / 1300.0, 0.0, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_PointSize = uScale * (1.6 + vB * 8.0); }`,
    fragmentShader: `uniform float uTime; varying float vA, vB; void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard;
      float tw = .5 + .5 * sin(uTime * (1.0 + vA * 2.0) + vA * 30.0);
      gl_FragColor = vec4(mix(vec3(.5, .75, 1.0), vec3(.75, .6, 1.0), vA) * smoothstep(1.0, .2, d) * .5 * tw / (1.0 + vB * 6.0), 1.0); }` }));
  sparks.frustumCulled = false; scene.add(sparks);

  // framed to its section (cover), with a gentle parallax from the cursor
  function frame(t, w, h, eye) {
    uni.uTime.value = t; uni.uScale.value = Math.max(w / PW, h / PH) * Math.min(devicePixelRatio || 1, 2);
    const cover = Math.max(w / PW, h / PH), vw = w / cover, vh = h / cover, x0 = (PW - vw) / 2, y0 = (PH - vh) / 2;
    const ex = PW / 2 + eye.x * .8, ey = -PH / 2 - eye.y * .5, f = NEAR / D;
    cam.position.set(ex, ey, D); cam.updateMatrixWorld();
    cam.projectionMatrix.makePerspective((x0 - ex) * f, (x0 + vw - ex) * f, (-y0 - ey) * f, (-y0 - vh - ey) * f, NEAR, FAR);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  return { scene, cam, frame };
}
