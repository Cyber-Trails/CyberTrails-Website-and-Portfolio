// CIPHER cards: real 3D cards that follow their place on the scrolling page, built in three nested layers.
//  1. Outer glass shell: MeshPhysicalMaterial, transmission .92, roughness .08, ior 1.5, thickness 1.2, clearcoat 1 / .1.
//     A rounded slab with a bevelled rim that bends the light and the living background behind it.
//  2. Porcelain faceplate: a subtly curved plate just behind the front glass, matte off-white porcelain
//     (MeshStandardMaterial roughness .4, metalness .1), CIPHER's face tone lifted toward white. It is the reading plane for the text,
//     and the light of the network inside glows through its edges (subsurface).
//  3. The neural mesh and its light: a glowing #00f0ff network of nodes and links inside the glass volume, between shell and plate,
//     with impulses travelling node to node; bright at the rim, held back across the reading area. It feeds the bloom pass.
//  4. Interaction: each card tilts gently toward the cursor and catches specular light along its glass rim.
import * as THREE from '../../vendor/three/three.module.min.js';

function rrect(w, h, r, s = new THREE.Shape()) {
  const x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
const CYAN = new THREE.Color('#00f0ff');
const DEPTH = 26, INSET = 12;

export function createCards3D({ scene, pointer, bg = null }) {
  const cards = [], time = { value: 0 }, waiting = new Set();   // cards hidden at load (e.g. under "More projects") are built when they appear
  // light for the glass and porcelain
  const key = new THREE.DirectionalLight(0xdfeeff, 1.15); key.position.set(-.6, .8, 1); scene.add(key);
  const fill = new THREE.DirectionalLight(0x6fa8ff, .5); fill.position.set(.8, -.3, .6); scene.add(fill);
  scene.add(new THREE.AmbientLight(0x8fb0d8, .35));
  const cursor = new THREE.PointLight(0xbfefff, 0, 700, 1.6); scene.add(cursor);

  function build(el) {
    const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) { waiting.add(el); return null; }
    const w = r.width, h = r.height, R = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 22;
    const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt);
    // 1. the glass shell
    const shellGeo = new THREE.ExtrudeGeometry(rrect(w - 8, h - 8, R - 4), { depth: DEPTH - 8, bevelEnabled: true, bevelThickness: 4, bevelSize: 4, bevelSegments: 8, curveSegments: 28 });
    shellGeo.translate(0, 0, -DEPTH + 4);
    const shell = new THREE.Mesh(shellGeo, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .92, roughness: .08, ior: 1.5, thickness: 1.2,
      clearcoat: 1, clearcoatRoughness: .1, metalness: 0, envMapIntensity: 1.1, specularIntensity: 1, transparent: true, depthWrite: false }));
    shell.renderOrder = 3;
    // pearl cards: the flat shell becomes a rounded rim of liquid glass, a drop of water on water. A deep round bevel bends the
    // living background behind it (refraction strongest where the rim curves away), catches a bright specular line from the
    // top-left light, and glows faintly cyan along the underside. The flat face stays clear, so the pearl and the words read through.
    // pearl cards (Loy, 2026-11-13): one liquid-glass surface instead of shell + plate. A milky see-through pearl in the middle
    // rolls over into a thick domed water edge (a drop of water sitting on water): the edge bends the living background, carries
    // a bright specular line where the dome faces the light, a soft cyan glow underneath, and a faint pearl iridescence across it.
    if (el.dataset.pearl === 'true' && bg) {
      shell.geometry.dispose(); shell.geometry = new THREE.PlaneGeometry(w + 8, h + 8); shell.position.z = -DEPTH + 14;
      shell.material.dispose();
      shell.material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
        uniforms: { uBg: { value: bg }, uRes: { value: new THREE.Vector2(1, 1) }, uDpr: { value: 1 }, uOp: { value: 1 }, uHover: { value: 0 }, uTime: time,
          uSize: { value: new THREE.Vector2(w + 8, h + 8) }, uR: { value: R + 4 }, uRot: { value: new THREE.Vector2() } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform sampler2D uBg; uniform vec2 uRes, uSize, uRot; uniform float uDpr, uOp, uHover, uTime, uR; varying vec2 vUv;
          float sdf(vec2 p){ vec2 q = abs(p) - uSize * .5 + uR; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uR; }
          void main(){ vec2 p = (vUv - .5) * uSize; float d = sdf(p); float aa = max(fwidth(d), .001) * 1.2, cov = 1.0 - smoothstep(-aa, aa, d); if (cov <= 0.0) discard;   // smooth anti-aliased outline (no pixel stair-steps while it floats and tilts)
            float W = 30.0, x = clamp(-d / W, 0.0, 1.0);                                   // 0 at the rim, 1 where the dome meets the flat pearl
            float hgt = sqrt(1.0 - (1.0 - x) * (1.0 - x));                                  // a round water-drop profile
            vec2 e = vec2(1.0, 0.0); vec2 g = vec2(sdf(p + e.xy) - sdf(p - e.xy), sdf(p + e.yx) - sdf(p - e.yx)) * .5;
            float slope = (1.0 - x) / max(hgt, .05); vec3 n = normalize(vec3(g * slope * step(x, .999), 1.0));   // dome normal
            float edge = 1.0 - x;                                                             // 1 at the rim
            vec2 uv = gl_FragCoord.xy / uRes - n.xy * edge * edge * 60.0 * uDpr / uRes;       // the water lens bends the background
            vec3 b = vec3(0.0); for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 16.0) * (9.0 - 3.0 * x) * uDpr; b += texture2D(uBg, uv + vec2(cos(a), sin(a)) * r / uRes).rgb; } b /= 16.0;   // smooth water, no speckle
            vec3 water = b * 1.5 + vec3(.06, .12, .2);
            float ir = sin((p.x * .9 + p.y * 1.3) * .012 + uTime * .25) * .5 + .5;            // pearl iridescence, slow
            vec3 pearl = mix(vec3(.95, .975, 1.0), vec3(.99, .965, 1.0), ir) + b * .12;
            vec3 col = mix(water, pearl, smoothstep(.55, 1.0, x));
            vec3 V = vec3(0.0, 0.0, 1.0), L = normalize(vec3(-.5 + uRot.y, .65 - uRot.x, .75));
            float sp = pow(max(dot(reflect(-L, n), V), 0.0), 18.0) * edge;                    // the bright line along the dome
            float sp2 = pow(max(dot(reflect(-normalize(vec3(.55, -.6, .7)), n), V), 0.0), 12.0) * edge * .35;
            col += vec3(1.0) * sp * (1.5 + uHover * .7) + vec3(.55, .88, 1.0) * sp2;
            float top = smoothstep(.0, .9, n.y) * exp(-pow((x - .22) / .07, 2.0));                    // crisp micro-highlight on the top-most curve of the drop
            float mh = top * pow(max(dot(reflect(-L, n), V), 0.0), 80.0) * 3.0 + top * .35 * (1.0 - abs(uRot.y) * 3.0);
            col += vec3(1.0) * mh;
            col += vec3(0.0, .8, 1.0) * smoothstep(.85, .0, x) * smoothstep(0.0, -1.0, n.y) * .16 * (.85 + .15 * sin(uTime * 1.3));
            col += vec3(.75, .95, 1.0) * smoothstep(2.5, .5, -d) * .45;   // the meniscus: a soft 2px line, not a hard pixel edge                      // the thin bright meniscus at the very rim
            float alpha = mix(.8, .46, smoothstep(.55, 1.0, x));   // pearl centre more translucent (Loy, 2026-11-13)                              // water edge fuller, pearl center see-through
            gl_FragColor = vec4(col, clamp(alpha + mh, 0.0, 1.0) * cov * uOp); }` });
      shell.renderOrder = 1;
    }
    // 2. the porcelain faceplate: curved, matte, with the inner light glowing through its edges
    const pw = w - INSET * 2, ph = h - INSET * 2, pr = Math.max(4, R - INSET);
    const plateGeo = new THREE.PlaneGeometry(pw, ph, 32, 24), pos = plateGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) / (pw / 2), y = pos.getY(i) / (ph / 2); pos.setZ(i, -(x * x * .5 + y * y * .5) * 5); }
    plateGeo.computeVertexNormals();
    const pu = { uTime: time, uSize: { value: new THREE.Vector2(pw, ph) }, uR: { value: pr }, uIn: { value: 0 }, uHover: { value: 0 } };
    // data-pearl: CIPHER's porcelain lifted to a light, milky, see-through pearl with a faint iridescent sheen (Publications, Loy 2026-11-13)
    const pearl = el.dataset.pearl === 'true';
    if (shell.material.uniforms) shell.material.uniforms.uHover = pu.uHover;   // the water rim brightens on hover with the rest of the card
    const plateMat = pearl
      ? new THREE.MeshPhysicalMaterial({ color: 0xf4f8ff, roughness: .3, metalness: 0, envMapIntensity: .9, iridescence: .55, iridescenceIOR: 1.3, iridescenceThicknessRange: [180, 420],
          sheen: .6, sheenRoughness: .4, sheenColor: new THREE.Color(0xdfeaff), clearcoat: .6, clearcoatRoughness: .2, transparent: true, opacity: .6, depthWrite: false })
      : new THREE.MeshStandardMaterial({ color: 0xc9d5e2, roughness: .4, metalness: .1, envMapIntensity: .6 });
    plateMat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, pu);
      sh.fragmentShader = 'uniform float uTime, uR, uIn, uHover; uniform vec2 uSize;\n' + sh.fragmentShader
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          vec2 lp = (vUv - .5) * uSize; vec2 q = abs(lp) - uSize * .5 + uR; float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uR;
          if (sd > 0.0) discard;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float edge = exp(sd / 22.0);                                                                // the inner light, strongest at the rim
          float pulse = .7 + .3 * sin(uTime * 1.3 + (lp.x + lp.y) * .01);
          totalEmissiveRadiance += vec3(0.0, .94, 1.0) * edge * ${pearl ? '.22' : '.35'} * pulse * (1.0 + uHover * .5);`);
      sh.vertexShader = sh.vertexShader; };
    plateMat.defines = { USE_UV: '' };
    const plate = new THREE.Mesh(plateGeo, plateMat); plate.position.z = -DEPTH + 6; plate.renderOrder = 1;
    // 3. the neural mesh inside the glass: nodes and links, impulses travelling along them
    const N = Math.round(w * h / 2600), P = [];
    for (let i = 0; i < N; i++) { const u = Math.random(), v = Math.random(); let x = (u - .5) * (w - 22), y = (v - .5) * (h - 22);
      if (Math.random() < .55) { const s = Math.random() * 4 | 0; if (s === 0) x = (w / 2 - 14) * (Math.random() < .5 ? -1 : 1) * (.82 + Math.random() * .18); else if (s === 1) y = (h / 2 - 14) * (Math.random() < .5 ? -1 : 1) * (.8 + Math.random() * .2); }
      P.push([x, y, -DEPTH + 9 + Math.random() * 12]); }
    const LP = [], LT = [], LK = [];
    P.forEach((a, i) => { const near = P.map((b, j) => [j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2]).filter(([j]) => j > i).sort((x, y) => x[1] - y[1]).slice(0, 2);
      near.forEach(([j, d2]) => { if (d2 > 150 * 150) return; const b = P[j]; LP.push(...a, ...b); LT.push(0, 1); const k = Math.random(); LK.push(k, k); }); });
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3)); lg.setAttribute('aT', new THREE.Float32BufferAttribute(LT, 1)); lg.setAttribute('aK', new THREE.Float32BufferAttribute(LK, 1));
    const nu = { uTime: time, uHalf: { value: new THREE.Vector2(w / 2, h / 2) }, uIn: pu.uIn, uHover: pu.uHover, uScale: { value: 1 } };
    // held back across the reading area, full strength toward the rim
    const RIM = `float rim(vec2 p){ vec2 d = uHalf - abs(p); float m = min(d.x, d.y); return .1 + .9 * (1.0 - smoothstep(10.0, 70.0, m)); }`;
    const links = new THREE.LineSegments(lg, new THREE.ShaderMaterial({ uniforms: nu, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aT, aK; uniform vec2 uHalf; varying float vT, vK, vR; ${RIM} void main(){ vT = aT; vK = aK; vR = rim(position.xy); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uTime, uIn, uHover; varying float vT, vK, vR; void main(){
        float c = fract(uTime * (.25 + vK * .3) + vK * 7.0), imp = exp(-abs(vT - c) * 30.0) * step(.5, fract(vK * 13.0));
        gl_FragColor = vec4(vec3(0.0, .94, 1.0) * (.35 + imp * 2.6) * vR * uIn * (1.0 + uHover * .4), 1.0); }` }));
    const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); ng.setAttribute('aK', new THREE.Float32BufferAttribute(P.map(() => Math.random()), 1));
    const nodes = new THREE.Points(ng, new THREE.ShaderMaterial({ uniforms: nu, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aK; uniform float uTime, uScale; uniform vec2 uHalf; varying float vK, vR; ${RIM} void main(){ vK = aK; vR = rim(position.xy);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uScale * (4.0 + aK * 5.0); }`,
      fragmentShader: `uniform float uTime, uIn; varying float vK, vR; void main(){ float d = length(gl_PointCoord - .5) * 2.0; if (d > 1.0) discard;
        float pulse = .5 + .5 * pow(max(0.0, sin(uTime * (.8 + vK * 1.6) + vK * 40.0)), 6.0);
        gl_FragColor = vec4(mix(vec3(0.0, .94, 1.0), vec3(.85, 1.0, 1.0), .4) * (exp(-d * d * 14.0) + exp(-d * d * 3.0) * .3) * (.6 + pulse * 1.6) * vR * uIn, 1.0); }` }));
    links.renderOrder = nodes.renderOrder = 2;
    tilt.add(plate, links, nodes, shell);
    if (pearl && bg) plate.visible = false;
    // floating, not pasted (Loy, 2026-11-13): a soft shadow cast on the background far behind the card, plus the light the water
    // edge throws onto it (a faint cyan caustic). It sits 190 units back in the 3D scene, so perspective moves it at its own pace
    // as the page scrolls (real parallax), and it lags, spreads and fades when the card floats up, tightening as it comes down.
    let shadow = null;
    if (pearl && bg) {
      const k = 1.13, SW = (w + 260) * k, SH = (h + 260) * k;
      shadow = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
        uniforms: { uSize: { value: new THREE.Vector2(w * k, h * k) }, uR: { value: R * k }, uQuad: { value: new THREE.Vector2(SW, SH) }, uLift: { value: 0 }, uOp: { value: 1 }, uTime: time },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform vec2 uSize, uQuad; uniform float uR, uLift, uOp, uTime; varying vec2 vUv;
          float sdf(vec2 p){ vec2 q = abs(p) - uSize * .5 + uR; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uR; }
          void main(){ vec2 p = (vUv - .5) * uQuad; float d = sdf(p);
            float blur = 70.0 + uLift * 30.0;
            float sh = (1.0 - smoothstep(-blur * .8, blur * 1.2, d)) * (.85 - uLift * .18);                   // the soft shadow on the background
            float ca = exp(-pow((d - 10.0 - uLift * 8.0) / 55.0, 2.0)) * (.045 + .015 * sin(uTime * 1.1 + p.x * .01));   // broad and soft, no line   // light through the water edge
            vec3 col = vec3(.25, .8, 1.0) * ca;   // this layer can only add light: it carries the glow; the dark shadow is drawn by the page (publications.js)
            gl_FragColor = vec4(col, ca * uOp); }` }));
      shadow.position.set(0, 0, -DEPTH - 190); shadow.renderOrder = -1; g.add(shadow);
    }
    scene.add(g);
    const card = { el, g, tilt, w, h, pu, nu, shell, plate, pearl, shadow, hover: 0, h_: 0, rx: 0, ry: 0 };
    el.addEventListener('pointerenter', () => (card.hover = 1)); el.addEventListener('pointerleave', () => (card.hover = 0));
    cards.push(card); return card;
  }

  function tick(t, dt, vh, inOf, scale) {
    time.value = t; let best = null, bd = 1e9;
    waiting.forEach((el) => { const r = el.getBoundingClientRect(); if (r.width >= 4 && r.height >= 4) { waiting.delete(el); build(el); } });
    // pearl cards whose box changed size (e.g. the Publications reader opening another story) are rebuilt at their new size;
    // so are porcelain cards marked data-grow (the CIPHER domain lists that open and close)
    for (let i = cards.length - 1; i >= 0; i--) { const c = cards[i]; if (!c.pearl && c.el.dataset.grow !== 'true') continue; const r = c.el.getBoundingClientRect();
      if (r.width >= 4 && r.height >= 4 && (Math.abs(r.width - c.w) > 2 || Math.abs(r.height - c.h) > 2)) {
        scene.remove(c.g); c.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); cards.splice(i, 1);
        const tf = c.el.style.transform; c.el.style.transform = ''; build(c.el); c.el.style.transform = tf; } }
    cards.forEach((c) => { const r = c.el.getBoundingClientRect();
      if (r.bottom < -60 || r.top > vh + 60) { c.g.visible = false; return; } c.g.visible = true;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2; c.g.position.set(cx, -cy, 0);
      if (c.shadow) { const m = /translate3d\(([-\d.]+)px, ([-\d.]+)px/.exec(c.el.style.transform || ''), fx = m ? +m[1] : 0, fy = m ? +m[2] : 0;
        c.shadow.position.x = 30 - fx * .65 + c.ry * 60; c.shadow.position.y = -44 + fy * .65 - c.rx * 60;   // the shadow lags the float and leans away from the tilt
        const u = c.shadow.material.uniforms; u.uLift.value = Math.max(-1, Math.min(1, -fy / 12)); u.uOp.value = c.shell.material.uniforms ? c.shell.material.uniforms.uOp.value : 1; }
      c.h_ += (c.hover - c.h_) * Math.min(1, dt * 6);
      const tx = c.h_ * ((pointer.vy - cy) / r.height) * .09, ty = c.h_ * ((pointer.vx - cx) / r.width) * -.11;   // a gentle tilt toward the cursor
      c.rx += (tx - c.rx) * Math.min(1, dt * 5); c.ry += (ty - c.ry) * Math.min(1, dt * 5); c.tilt.rotation.set(c.rx, c.ry, 0);
      const e = inOf(c.el); c.pu.uIn.value = e; c.pu.uHover.value = c.h_; c.nu.uScale.value = scale;
      if (c.shell.material.uniforms) { const u = c.shell.material.uniforms; u.uOp.value = e; u.uRot.value.set(c.rx, c.ry); u.uDpr.value = scale; if (bg.image) u.uRes.value.set(bg.image.width, bg.image.height); } else c.shell.material.opacity = e; c.plate.material.opacity = c.pearl ? e * .6 : e; c.plate.material.transparent = c.pearl || e < 1;
      const d = (pointer.vx - cx) ** 2 + (pointer.vy - cy) ** 2; if (c.h_ > .05 && d < bd) { bd = d; best = c; } });
    if (best) { cursor.position.set(pointer.vx, -pointer.vy, 140); cursor.intensity += (2.2 * best.h_ - cursor.intensity) * Math.min(1, dt * 6); } else cursor.intensity *= .9;
  }
  return { build, tick, cards };
}
