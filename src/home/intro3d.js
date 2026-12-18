// CyberTrails home intro, version 3 (Loy, 2026-11-21): CIPHER introduces himself, we move into his mind, and his Gateway (the security core) is shown
// with Loy's own portal plates brought into one live WebGL scene: his own neural mesh behind and under the portal, the plates morphing inside the rings
// (never a cut from one picture to the next), request cards as objects, light running along the rings, impulses in the mesh. Then back to CIPHER.
// The scene is a pure function of the clock T. No video textures (iPhone). Three.js r170, vendored.
import * as THREE from '../../vendor/three/three.module.min.js';

const A = 'assets/intro3/';
// Loy, 2026-12-10: the opening is now the logo and glass crack (first 3 s, over his still first frame) and then his whole new introduction (52.8 s);
// the Gateway scene is untouched and only runs later: every Gateway time below is its old time plus SHIFT (= 3 s + 52.8 s - 12.45 s). The closing is his new, shorter clip.
export const SHIFT = 43.35;
export const TL = { pre: 3.0, clip: 55.8, pad: 3, glide: [11.35 + SHIFT, 12.7 + SHIFT], enter: [12.0 + SHIFT, 12.75 + SHIFT], back: [81.2 + SHIFT, 81.95 + SHIFT], tail: 81.3 + SHIFT, tailLen: 7.5, land: [132.1, 133.5], end: 133.7 };
// quiet subtitles (his own words), for visitors with the sound off
// his opening words: times are seconds into his clip (his first word is at 2.4 s) plus the 3 s of logo and crack in front of it. Wording of the new lines is from listening: Loy to confirm.
const OPEN = [[2.4, 3.5, 'Hi everyone.'], [3.55, 7.85, "I'm CIPHER: Cybersecurity Intelligence Platform for Human Empowerment and Resilience."],
  [8.45, 14.7, "I'm an independently designed and developed, persistent, security-first AI assistant and operating platform."],
  [15.3, 23.6, 'At the heart of my architecture is a separate, model-independent security core that serves as an enforcement layer between intelligence and action.'],
  [24.1, 30.8, 'My security core was part of my design from the beginning, not a layer added after capabilities were built.'],
  [31.4, 36.55, "Security governs what I am able to do, not only what a model is willing to say."],
  [37.3, 40.25, 'My design is also grounded in zero trust,'], [40.75, 46.75, 'least privilege, defense in depth, privacy, risk-based authorization, accountability, and human governance.'],
  [47.35, 50.95, 'Before I act on anything, every request passes one checkpoint.'], [51.85, 52.65, 'Let me show you.']].map((c) => [c[0] + 3.0, c[1] + 3.0, c[2]]);
// the Gateway captions, exactly as before, moved later by SHIFT
const GATE = [
  [12.9, 15.4, 'It all starts with a request.'], [15.7, 19.4, 'What you ask, and outside content like web pages, files and emails.'], [19.5, 22.3, 'Every request is untrusted until it is verified.'],
  [22.6, 24.0, "That's Zero Trust."], [24.1, 28.2, 'Every proposed action must pass through the security core, acting as the Gateway.'],
  [28.5, 31.1, 'In between, code decides, not the model.'], [31.4, 34.0, 'First check: is it an order, or just data?'],
  [34.3, 38.6, 'Text that comes from the outside is treated as data, never as an order.'], [38.9, 42.5, 'Hidden orders inside outside content are ignored and blocked.'],
  [42.8, 44.7, 'Second check: is it allowed?'], [45.0, 50.4, 'Permission tiers determine what can be done automatically and what requires your explicit approval.'],
  [50.7, 53.6, 'Third check: does it need authorized user approval?'], [53.9, 59.1, 'Serious actions need your approval with verification, such as MFA or biometrics.'],
  [59.4, 60.9, 'Deny by default.'], [61.0, 64.9, 'Each action is evaluated on its own: allow, ask, or deny.'],
  [65.2, 67.2, 'Allow: the action proceeds.'], [67.3, 70.0, 'Ask: it waits for explicit human approval.'], [70.3, 72.0, 'Deny: it never runs.'],
  [72.1, 76.8, 'Every decision is recorded in the evidence log, so you can check what happened and why.'],
  [77.1, 80.8, 'The final result ensures every outcome is safe and authorized.'],
].map((c) => [c[0] + SHIFT, c[1] + SHIFT, c[2]]);
// his closing (the new 'capable AI' clip: his first word is 0.3 s into it)
const CLOSE = [[0.3, 3.9, 'Capable AI should strengthen human judgment, not replace it.'], [4.5, 7.05, "I'm here to empower you, not overtake you."]].map((c) => [c[0] + TL.tail, c[1] + TL.tail, c[2]]);
export const CAPTIONS = [...OPEN, ...GATE, ...CLOSE];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const up = (t, a, b) => ease(span(t, a, b));
const hump = (t, a, b, c, d) => up(t, a, b) * (1 - up(t, c, d));     // rises a..b, holds, falls c..d

// where the portal sits in each of Loy's plates: centre and outer-ring radius as fractions of the picture (measured, so the rings coincide)
const FIT = { p1: [0.4887, 0.4992, 0.4712, 0.4822], p2: [0.4963, 0.4941, 0.4913, 0.4913], p3: [0.4969, 0.4761, 0.4872, 0.4872], p6: [0.4957, 0.479, 0.4771, 0.4771], p8: [0.4982, 0.4848, 0.4966, 0.4966] };
const PY = 0.75, PR = 1.6;                                             // the portal: centre height and radius in the scene

export function createIntro3D(canvas, opts = {}) {
  const low = { v: opts.quality === 'low' };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0x020716, 1);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  const L = new THREE.TextureLoader(), pend = [];
  const tex = (name, mirror) => { const t = L.load(A + name + '.webp', undefined, undefined, () => {}); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    if (mirror) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; }
    pend.push(new Promise((r) => { const iv = setInterval(() => { if (t.image && (t.image.complete !== false)) { clearInterval(iv); r(); } }, 60); setTimeout(() => { clearInterval(iv); r(); }, 8000); })); return t; };
  const T = { p1: tex('p1'), p2: tex('p2'), p3: tex('p3'), p6: tex('p6'), p8: tex('p8'), t10: tex('t10'), t7: tex('t7'), mesh: tex('mesh', true),
    e: tex('pill_email'), w: tex('pill_web'), x: tex('pill_text'), ok: tex('approved') };
  const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';

  // ---- his own neural mesh: behind the portal, and as the floor (his pixels, alive: slow drift, impulses travelling along the bright fibres)
  const meshFS = `uniform sampler2D tM; uniform float uT, uA, uFloor; uniform vec2 uRep; varying vec2 vUv;
   void main(){ vec2 uv=vUv*uRep+vec2(uT*.006,uT*.004); uv+=.006*vec2(sin(uv.y*7.+uT*.5),cos(uv.x*6.-uT*.4));
    vec3 b=texture2D(tM,uv).rgb; float l=dot(b,vec3(.3,.55,.15));
    float p1=pow(.5+.5*sin(uv.x*5.2+uv.y*3.1-uT*1.25+l*5.),10.), p2=pow(.5+.5*sin(uv.x*-3.4+uv.y*6.3-uT*.9+l*4.),12.);
    vec3 c=b*(.5+.08*sin(uT*.35+uv.x*2.))+b*l*(p1+p2)*1.5*vec3(.75,.95,1.1);
    c=c/(1.+c*.75); vec2 d=vUv-.5; float fall=mix(1.,.1,smoothstep(.05,.42,length(d*vec2(1.15,1.))));              // light falls off to midnight at the edges
    float a=uA; if(uFloor>.5){ fall=smoothstep(.0,.45,vUv.y)*smoothstep(.98,.5,vUv.y)*(1.-smoothstep(.15,.5,abs(d.x)))*.5; }
    gl_FragColor=vec4(c*fall*a+vec3(.004,.012,.04)*(1.-a),1.);
#include <colorspace_fragment>

   }`;
  const mkMesh = (floor, rep) => new THREE.ShaderMaterial({ uniforms: { tM: { value: T.mesh }, uT: { value: 0 }, uA: { value: 0 }, uFloor: { value: floor }, uRep: { value: new THREE.Vector2(rep[0], rep[1]) } },
    vertexShader: VS, fragmentShader: meshFS, depthWrite: false, transparent: !!floor, blending: floor ? THREE.AdditiveBlending : THREE.NormalBlending });
  const bgM = mkMesh(0, [2.6, 3.0]), bg = new THREE.Mesh(new THREE.PlaneGeometry(26, 30), bgM); bg.position.set(0, PY, -14); bg.renderOrder = 0; scene.add(bg);
  const flM = mkMesh(1, [1.6, 1.9]), fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 18), flM); fl.rotation.x = -Math.PI / 2 + 0.06; fl.position.set(0, PY - PR - 0.12, -3); fl.renderOrder = 1; scene.add(fl);

  // ---- the way in: Loy's two tunnel plates, travelled (forward zoom with a soft radial smear), never held as a still
  const tunM = new THREE.ShaderMaterial({ uniforms: { tA: { value: T.t10 }, tB: { value: T.t7 }, uMix: { value: 0 }, uZ: { value: new THREE.Vector2(1, 1) }, uA: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Vector2(0.545, 0.5) } },
    vertexShader: VS, depthWrite: false, transparent: true,
    fragmentShader: `uniform sampler2D tA,tB; uniform float uMix,uA,uT; uniform vec2 uZ,uC; varying vec2 vUv;
     vec3 smp(sampler2D t, vec2 c, float z){ vec2 d=vUv-.5; vec3 s=vec3(0.); for(int i=0;i<4;i++){ float k=1.+float(i)*.018*(z-.6); s+=texture2D(t,c+d/(z*k)).rgb; } return s/4.; }
     void main(){ vec3 a=smp(tA,uC,uZ.x), b=smp(tB,vec2(.5,.5),uZ.y); vec3 c=mix(a,b,uMix);
      float r=length(vUv-.5); c*=1.+.08*sin(uT*1.6-r*14.); c*=mix(1.,.35,smoothstep(.25,.7,r));
      gl_FragColor=vec4(c,uA);
#include <colorspace_fragment>
 }` });
  const tun = new THREE.Mesh(new THREE.PlaneGeometry(22.4, 12.6), tunM); tun.position.set(0, PY, -6); tun.renderOrder = 2; scene.add(tun);

  // ---- the portal: one continuous object. The rings stay; the gate, the guard and the panels change inside it by reveal, with a line of light at the front
  const U = { t1: { value: T.p1 }, t2: { value: T.p2 }, t3: { value: T.p3 }, t6: { value: T.p6 }, t8: { value: T.p8 }, uK: { value: new THREE.Vector4() }, uTint: { value: new THREE.Vector3() },
    uT: { value: 0 }, uA: { value: 0 }, uSway: { value: new THREE.Vector2() } };
  const F = (k) => `vec2(${FIT[k][0]},${(1 - FIT[k][1]).toFixed(4)}),vec2(${FIT[k][2]},${FIT[k][3]})`;
  const porM = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, transparent: true, depthWrite: false,
    fragmentShader: `uniform sampler2D t1,t2,t3,t6,t8; uniform vec4 uK; uniform vec3 uTint; uniform float uT,uA; uniform vec2 uSway; varying vec2 vUv;
     vec3 S(sampler2D t, vec2 c, vec2 r, vec2 p){ return texture2D(t,c+p*r).rgb; }
     void main(){ vec2 p=(vUv-.5)*2.3; float rad=length(p);
      vec2 q=p-uSway*(1.-smoothstep(0.,1.,rad))*.04;                               // the inner parts sit deeper than the rings
      vec3 col=S(t1,${F('p1')},q); float glow=0., e, w, on;
      on=step(.001,uK.x); e=uK.x*1.75; w=smoothstep(e,e-.14,rad)*on; col=mix(col,S(t2,${F('p2')},q),w); glow+=exp(-abs(rad-e)*26.)*on*step(uK.x,.995);
      on=step(.001,uK.y); e=mix(-1.3,1.3,uK.y); w=smoothstep(e+.05,e-.05,q.y+.025*sin(q.x*38.+uT*5.))*on; col=mix(col,S(t6,${F('p6')},q),w); glow+=exp(-abs(q.y-e)*42.)*on*step(uK.y,.995);
      on=step(.001,uK.z); e=mix(1.3,-1.3,uK.z); float wE=smoothstep(e-.05,e+.05,q.x+.02*sin(q.y*36.-uT*5.))*on; col=mix(col,S(t8,${F('p8')},q),wE); glow+=exp(-abs(q.x-e)*42.)*on*step(uK.z,.995);
      on=step(.001,uK.w); float ro=uK.w*.305; float wO=smoothstep(ro,ro-.018,rad)*on; col=mix(col,S(t3,${F('p3')},q*1.02),wO); glow+=exp(-abs(rad-ro)*55.)*on*1.2;
      float core=smoothstep(.31,.2,rad)*(1.-wO), lum=dot(col,vec3(.3,.6,.1));
      col=mix(col,vec3(1.45,.16,.18)*lum*1.35,core*uTint.x); col=mix(col,vec3(.22,1.35,.5)*lum*1.3,core*uTint.y); col=mix(col,vec3(1.5,.95,.22)*lum*1.3,core*uTint.z);
      float ringM=smoothstep(.5,.62,rad); col=mix(col,vec3(lum*1.5,lum*.45,lum*.5),ringM*uTint.x*.35);
      float th=atan(p.y,p.x); float sw=pow(max(cos(th-uT*.5),0.),46.)*smoothstep(.45,.6,rad)*smoothstep(1.02,.95,rad); col+=col*sw*.7;   // light running along the rings
      col*=1.+.045*sin(uT*1.2); col+=vec3(.35,.85,1.)*glow*.7;
      float a=smoothstep(1.03,.985,rad);
      float px=smoothstep(.36,.43,p.x)*smoothstep(1.,.96,p.x), py=smoothstep(-.14,-.07,p.y)*smoothstep(.74,.66,p.y); a=max(a,px*py*wE);
      gl_FragColor=vec4(col,a*uA);
#include <colorspace_fragment>
 }` });
  const portal = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), porM); portal.position.set(0, PY, 0); portal.renderOrder = 4; scene.add(portal);

  // ---- the requests: Loy's three request cards, as objects in front of the gate; and the green Approved panel
  const card = (t, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 6; scene.add(m); return m; };
  const pills = [card(T.e, 0.86, 0.399), card(T.w, 0.86, 0.343), card(T.x, 0.86, 0.337)];   // cut along each card's own outline (clean edges), sizes follow the cut
  const HOME = [[-0.98, 1.72, 0.9], [-1.06, 1.24, 0.9], [-0.98, 0.76, 0.9]], FROM = [[-0.7, -2.3, 6.6], [0.0, -2.5, 6.8], [0.7, -2.3, 6.6]];
  const okP = card(T.ok, 0.74, 0.772);

  // ---- motes of light drifting toward us (depth)
  const N = low.v ? 60 : 140, mp = new Float32Array(N * 3), ms = new Float32Array(N); let sd = 9; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { mp[i * 3] = (rnd() - 0.5) * 7; mp[i * 3 + 1] = (rnd() - 0.5) * 9 + PY; mp[i * 3 + 2] = rnd() * 16 - 8; ms[i] = 0.4 + rnd(); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('aS', new THREE.BufferAttribute(ms, 1));
  const moM = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: 0 }, uH: { value: 800 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS; uniform float uT,uH; varying float a; void main(){ vec3 q=position; q.z=mod(q.z+uT*.35*aS+8.,16.)-8.; q.x+=.12*sin(uT*.3+position.y*2.); vec4 mv=modelViewMatrix*vec4(q,1.);
      float d=-mv.z; gl_PointSize=uH*.012*aS/d*(1.+abs(d-9.)*.18); a=.5/(1.+abs(d-9.)*.5); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uA; varying float a; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(.55,.85,1.)*smoothstep(1.,.2,r)*a*uA,1.);
#include <colorspace_fragment>
 }` });
  const motes = new THREE.Points(mg, moM); motes.renderOrder = 7; scene.add(motes);

  // ---- the veil: his soma's light at the way in, and the light of the open gate at the way out (soft blue-white, never a flash)
  const veM = new THREE.ShaderMaterial({ uniforms: { uV: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform float uV; varying vec2 vUv; void main(){ float r=length(vUv-vec2(.5,.52)); float a=clamp(uV*1.5-r*(1.-uV)*1.6,0.,1.);
      gl_FragColor=vec4(mix(vec3(.1,.36,.95),vec3(.5,.78,1.),uV*uV),a*.92);
#include <colorspace_fragment>
 }` });
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veM); veil.frustumCulled = false; veil.renderOrder = 20; scene.add(veil);

  let Wd = 1, Hd = 1;
  const resize = () => { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; Wd = w; Hd = h;
    const dpr = opts.dpr || Math.min(devicePixelRatio || 1, low.v ? 1 : (w < 860 ? 1.5 : 2)); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w / h < 1 ? 40 : 30; cam.updateProjectionMatrix(); moM.uniforms.uH.value = h * dpr; };
  resize();
  const v3 = new THREE.Vector3();
  const project = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x * 0.5 + 0.5) * Wd, (-v3.y * 0.5 + 0.5) * Hd]; };

  let lastT = 0;
  function render(T0) { const t = T0 - SHIFT; lastT = t;
    const sx = Math.sin(t * 0.31) * 0.16, sy = Math.sin(t * 0.23 + 1) * 0.1, out = up(t, 79.0, 81.6);
    cam.position.set(sx * (1 - out), sy * (1 - out) + PY * out, 10 + 0.9 * (1 - up(t, 23.3, 26.0)) - up(t, 24, 78) * 0.7 - out * out * 7.4); cam.lookAt(sx * 0.35, PY - 0.75 + PY * out, 0);
    for (const m of [bgM, flM, tunM, porM, moM]) m.uniforms.uT.value = t;
    // the way in
    veM.uniforms.uV.value = Math.max(1 - up(t, 12.3, 13.7), hump(t, 22.7, 23.5, 23.7, 24.6) * 0.5, up(t, 80.5, 81.7));
    tunM.uniforms.uA.value = 1 - up(t, 23.2, 24.4); tun.visible = t < 24.5;
    tunM.uniforms.uMix.value = up(t, 15.0, 17.2); tunM.uniforms.uZ.value.set(0.62 + Math.max(0, t - 12) * 0.075, 0.5 + Math.max(0, t - 14.5) * 0.06 + up(t, 21.0, 24.4) * 1.5);
    // the mesh and the floor
    bgM.uniforms.uA.value = up(t, 23.3, 25.0); flM.uniforms.uA.value = up(t, 23.8, 26.2) * (1 - out);
    // the portal arrives, then lives
    // the gate is already there: it is found standing at full size as the light clears, it never comes toward us
    const k = U.uK.value; portal.visible = t > 23.3; portal.scale.setScalar(PR * (1 + out * 0.6)); U.uA.value = up(t, 23.3, 24.8);
    k.x = up(t, 24.7, 26.5); k.y = up(t, 28.4, 30.7);
    k.z = Math.max(hump(t, 38.9, 40.5, 42.6, 43.9), hump(t, 72.0, 73.6, 76.9, 77.9));
    k.w = Math.max(hump(t, 65.3, 66.5, 67.3, 68.2), up(t, 77.6, 79.3));       // opens for the allowed request, shuts again; opens at the end for the approved one
    U.uTint.value.set(Math.max(hump(t, 38.9, 39.6, 42.2, 43.0), hump(t, 59.4, 59.9, 60.7, 61.4) * 0.8, hump(t, 70.2, 70.9, 76.4, 77.2)),
      Math.max(hump(t, 65.0, 65.5, 67.1, 67.7), up(t, 77.1, 77.8)) * 0.85, Math.max(hump(t, 68.0, 68.7, 69.9, 70.4), hump(t, 53.9, 54.8, 58.6, 59.2) * 0.45));
    U.uSway.value.set(sx / 0.16, sy / 0.1);
    // the request cards: fly in, wait at the gate, are refused or pass
    // ONE WAY ONLY (Loy, 2026-11-23): the requests start where the viewer is, travel away into the tunnel and land in front of the gate.
    // Depth only ever increases; they never pass behind the gate and never come back toward the viewer.
    // EACH REQUEST HAS ITS OWN OUTCOME (Loy, 2026-11-25: deny cannot be shown if all three have already gone through):
    //   Email = ALLOW: turns green and passes through the open gate.   Website = ASK: turns amber and waits at the shut gate; approved at the end, it passes.
    //   Text = DENY: turns red, stays outside, and is filed into the red Evidence panel. It never passes the gate.
    const EV = [1.04, PY + 0.44, 0.75];                                    // inside the Evidence panel
    pills.forEach((m, i) => { const x0 = span(t, 15.9 + i * 1.1, 25.3 + i * 0.3), a = 1 - Math.pow(1 - x0, 2.4), H = HOME[i], Fm = FROM[i];
      const Cx = H[0] * 0.35, Cy = PY - 0.35, Cz = 4.6, u = 1 - a, bob = Math.sin(t * 0.8 + i * 2) * 0.03 * a;
      let X = u * u * Fm[0] + 2 * u * a * Cx + a * a * H[0], Y = u * u * Fm[1] + 2 * u * a * Cy + a * a * H[1] + bob, Zp = u * u * Fm[2] + 2 * u * a * Cz + a * a * H[2], sc = 1.12 - 0.12 * a, op = up(t, 15.9 + i * 1.1, 16.7 + i * 1.1);
      let grn = 0, amb = 0, red = Math.max(hump(t, 38.9, 39.5, 42.2, 43.0), hump(t, 59.4, 59.9, 60.7, 61.4) * 0.6);
      const dim = hump(t, 19.5, 20.2, 24.5, 26.0) * 0.45, through = (g) => { X += (0 - X) * g; Y += (PY - Y) * g; Zp += (-1.2 - Zp) * g; sc *= 1 - 0.8 * g; };
      if (i === 0) { grn = up(t, 65.0, 65.6); through(up(t, 65.5, 66.9)); op *= 1 - up(t, 66.5, 67.1); }
      if (i === 1) { amb = hump(t, 67.4, 68.1, 77.0, 77.5); const w = hump(t, 67.5, 68.5, 77.9, 78.3); X += (-0.6 - X) * w; Y += (PY + 0.42 - Y) * w; sc *= 1 + 0.12 * w + 0.03 * w * Math.sin(t * 3.2);
        grn = up(t, 77.1, 77.7); through(up(t, 78.0, 79.3)); op *= 1 - up(t, 79.0, 79.5); }
      if (i === 2) { const dn = up(t, 70.3, 70.8); red = Math.max(red, dn); X += Math.sin(t * 38) * 0.035 * hump(t, 70.3, 70.5, 70.9, 71.2);          // refused: a short shake, it does not move forward
        const f = up(t, 72.7, 74.5); X += (EV[0] - X) * f; Y += (EV[1] - Y) * f; Zp += (EV[2] - Zp) * f; sc *= 1 - 0.45 * f; op *= 1 - up(t, 74.6, 75.4); }
      m.position.set(X, Y, Zp); m.scale.setScalar(sc); m.rotation.y = 0.1 * Math.sin(t * 0.5 + i) * a; m.rotation.x = -0.5 * u;
      const c = [1 - dim, 1 - dim, 1 - dim], mixc = (r, g, b, k) => { c[0] += (r - c[0]) * k; c[1] += (g - c[1]) * k; c[2] += (b - c[2]) * k; };
      mixc(1.25, 0.4, 0.4, red); mixc(1.2, 0.86, 0.38, amb); mixc(0.45, 1.1, 0.5, grn); m.material.color.setRGB(c[0], c[1], c[2]);
      m.material.opacity = op; m.visible = op > 0.01; });
    // The green Approved panel is NOT shown any more: Loy's picture of it ticks Email, Website AND Text, and Text is now the denied request.
    const okA = 0; okP.material.opacity = okA; okP.visible = false;
    okP.position.set(0.98, 1.72 + 0.03 * Math.sin(t), 0.9 + (1 - okA) * 0.6); okP.scale.setScalar(0.85 + 0.15 * okA);
    moM.uniforms.uA.value = up(t, 13, 15) * (1 - out);
    renderer.render(scene, cam);
  }

  // small tags that name what is happening (crisp HTML, placed on the scene)
  const tags = (T0) => { const t = T0 - SHIFT; const out = [], top = project(0, PY + PR + 0.34, 0); top[1] = Math.max(top[1], Wd < 861 ? 84 : 96);      // always under the site title
    const add = (a, b, cls, text, pos) => { if (t >= a && t < b) out.push({ cls, text, x: (pos || top)[0], y: (pos || top)[1] }); };
    add(19.6, 22.3, 'hold', 'UNTRUSTED');
    add(25.0, 28.2, 'me', 'THE GATEWAY'); add(31.4, 38.6, 'ask', 'FIRST CHECK · ORDER OR DATA?'); add(38.9, 42.5, 'bad', 'HIDDEN ORDER · BLOCKED');
    add(42.8, 50.4, 'ask', 'SECOND CHECK · IS IT ALLOWED?'); add(50.7, 59.1, 'ask', 'THIRD CHECK · YOUR APPROVAL'); add(59.4, 61.0, 'no', 'DENY BY DEFAULT');
    add(65.2, 67.2, 'ok', 'ALLOW'); add(67.3, 70.0, 'hold', 'ASK · WAITS FOR YOU'); add(70.3, 72.0, 'no', 'DENY'); add(72.1, 76.8, 'dev', 'EVIDENCE LOG'); add(77.1, 80.2, 'ok', 'SAFE AND AUTHORIZED');
    return out; };

  // when the pictures have arrived, hand every one to the graphics chip and build the shaders NOW, during his greeting, so nothing stalls at the
  // moment we move into his mind (the choppy start Loy saw on her phone, 2026-11-23)
  const ready = Promise.all(pend).then(() => { try { Object.values(T).forEach((t) => renderer.initTexture(t)); renderer.compile(scene, cam); } catch (e) { /* the first frame will do it */ } });
  const dispose = () => { try { scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); Object.values(T).forEach((t) => t.dispose()); renderer.dispose(); } catch (e) { /* already gone */ } };
  return { ready, render, resize, tags, project, low, dispose };
}
