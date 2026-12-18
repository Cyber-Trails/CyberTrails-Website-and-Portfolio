// The Credentials page's living wave mesh (same shader and look as stage3d.waveMesh): a twisting ribbon of fine grid lines
// and tiny points, sapphire to cyan, swelling gently under the cursor. Here it is anchored to [data-nm] regions of a scrolling
// page, and it fades to nothing around the words, buttons and cards so it only lives in the empty space.
import * as THREE from '../../vendor/three/three.module.min.js';
const MAXH = 16;

export function createRibbonMesh({ scene }) {
  const regions = [], time = { value: 0 }, scale = { value: 1 };
  function add(el) {
    const r = el.getBoundingClientRect(), W = r.width, H = r.height, side = el.dataset.nm;
    const path = side === 'tl' ? { from: [-40, H * .78], to: [W + 40, H * .12], width: 230 }
      : side === 'tr' ? { from: [-40, H * .88], to: [W + 40, H * .18], width: 250 }
      : { from: [-60, H * .06], to: [W + 60, H * .94], width: 300 };
    // the words and cards it must not cross (padded), as fade-out boxes
    const PAD = 26, holes = [...document.querySelectorAll('#page [data-rv], #page [data-gl]')].filter((o) => !o.closest('.nm')).map((o) => o.getBoundingClientRect())
      .map((b) => [b.left - r.left - PAD, b.top - r.top - PAD, b.right - r.left + PAD, b.bottom - r.top + PAD]).filter((b) => b[2] > 0 && b[0] < W && b[3] > 0 && b[1] < H)
      .sort((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1])).slice(0, MAXH);
    while (holes.length < MAXH) holes.push([0, 0, 0, 0]);
    const uni = { uTime: time, uScale: scale, uP0: { value: new THREE.Vector2(...path.from) }, uP1: { value: new THREE.Vector2(...path.to) }, uW: { value: path.width }, uZ: { value: -140 },
      uTwist: { value: 2.8 }, uAmp: { value: 60 }, uMouse: { value: new THREE.Vector2(-999, -999) }, uOp: { value: 1.5 },
      uHoles: { value: holes.map((h) => new THREE.Vector4(...h)) } };
    const vs = `attribute vec2 auv; uniform float uTime, uW, uZ, uTwist, uScale, uAmp; uniform vec4 uHoles[${MAXH}]; uniform vec2 uP0, uP1, uMouse; varying float vA; varying vec3 vC;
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
        for (int i = 0; i < ${MAXH}; i++) { vec4 h = uHoles[i]; if (h.z > h.x) { vec2 dh = max(vec2(h.x - p.x, h.y - p.y), vec2(p.x - h.z, p.y - h.w)); vA *= smoothstep(0.0, 45.0, max(dh.x, dh.y)); } }
        vC = mix(vec3(.25, .55, 1.0), vec3(.55, .9, 1.0), near) + vec3(.35, .2, .45) * smoothstep(.75, 1.0, u) * .5;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, -p.y, p.z, 1.0); gl_PointSize = 2.2 * uScale * (.6 + .6 * near);
      }`;
    const mk = (frag) => new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vs, fragmentShader: frag, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
    const lineMat = mk('uniform float uOp; varying float vA; varying vec3 vC; void main(){ gl_FragColor = vec4(vC * vA * .3 * uOp, 1.0); }');
    const ptMat = mk('uniform float uOp; varying float vA; varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(vC * vA * .75 * uOp * smoothstep(1.0, .2, d), 1.0); }');
    const U = 150, V = 30, uvL = [], uvP = [];
    for (let i = 0; i <= U; i++) for (let k = 0; k <= V; k++) { const u = i / U, v = k / V; uvP.push(u, v);
      if (i < U) uvL.push(u, v, (i + 1) / U, v); if (k < V && i % 3 === 0) uvL.push(u, v, u, (k + 1) / V); }
    const geo = (a) => { const g = new THREE.BufferGeometry(); g.setAttribute('auv', new THREE.Float32BufferAttribute(a, 2)); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(a.length / 2 * 3), 3)); return g; };
    const L = new THREE.LineSegments(geo(uvL), lineMat), P = new THREE.Points(geo(uvP), ptMat); L.frustumCulled = P.frustumCulled = false; L.renderOrder = P.renderOrder = -5;
    const g = new THREE.Group(); g.add(L, P); scene.add(g); regions.push({ el, g, uni });
  }
  function tick(t, vh, pointer, s) {
    time.value = t; scale.value = s;
    regions.forEach((R) => { const r = R.el.getBoundingClientRect(); R.g.visible = r.bottom > -200 && r.top < vh + 200; if (!R.g.visible) return;
      R.g.position.set(r.left, -r.top, 0); R.uni.uMouse.value.set(pointer.vx - r.left, pointer.vy - r.top); });
  }
  return { add, tick };
}
