// Shared shader materials: crisp light points, depth-faded lines, and the backdrop.
import * as THREE from '../../vendor/three/three.module.min.js';

// A node of light: a hard bright core with a short halo, so it reads sharp, never hazy.
// Brightness above 1.0 is what the strict bloom picks up; ordinary nodes stay below it.
export function pointMaterial(shared, { near = 13, far = 20, minFade = 0.32 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uNear: { value: near }, uFar: { value: far }, uMinFade: { value: minFade } },
    vertexShader: /* glsl */`
      attribute float aSize; attribute vec3 aColor; attribute float aPhase;
      uniform float uTime; uniform float uScale; uniform float uTwinkle; uniform float uNear; uniform float uFar; uniform float uMinFade;
      varying vec3 vC;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float depth = clamp(1.0 - (-mv.z - uNear) / (uFar - uNear), uMinFade, 1.0);
        float tw = 1.0 + 0.16 * sin(uTime * 0.9 + aPhase) * uTwinkle;
        vC = aColor * tw * depth;
        gl_PointSize = aSize * uScale * (0.55 + 0.45 * depth) / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vC;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float core = smoothstep(0.42, 0.05, d);
        float halo = pow(1.0 - d, 3.0) * 0.28;
        gl_FragColor = vec4(vC * (core + halo), 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
}

// Thin lines that dim with distance, so near structure is crisp and far structure recedes.
export function lineMaterial(shared, { near = 13, far = 20, minFade = 0.18, opacity = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uNear: { value: near }, uFar: { value: far }, uMinFade: { value: minFade }, uOpacity: { value: opacity } },
    vertexShader: /* glsl */`
      attribute vec3 aColor; uniform float uNear; uniform float uFar; uniform float uMinFade;
      varying vec3 vC;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float depth = clamp(1.0 - (-mv.z - uNear) / (uFar - uNear), uMinFade, 1.0);
        vC = aColor * depth * depth;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: 'uniform float uOpacity; varying vec3 vC; void main(){ gl_FragColor = vec4(vC * uOpacity, 1.0); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
}

// The space itself: not flat black. Deep void at the edges, a breathing cyan backlight behind
// CIPHER's core, a deep indigo pool behind the Connectome, and a low horizon glow.
export function backdropMaterial(shared) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uCipher: { value: new THREE.Vector2(0.22, 0.45) },   // screen uv of CIPHER's core
      uNet: { value: new THREE.Vector2(0.64, 0.56) },      // screen uv of the Connectome
      uAspect: { value: 1.7 },
      uBreath: { value: 0.5 },
      uFlash: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }',
    fragmentShader: /* glsl */`
      uniform vec2 uCipher; uniform vec2 uNet; uniform float uAspect; uniform float uBreath; uniform float uFlash; uniform float uTime;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec2 a = uAspect > 1.0 ? vec2(uAspect, 1.0) : vec2(1.0, 1.0 / uAspect);   // glow sizes follow the shorter side
        // Colours chosen as they appear on screen, then converted to linear light.
        // Midnight (#0A1022) everywhere; depth comes from soft light pools, a slow haze and a vignette,
        // never from a bright colour. Behind CIPHER it stays plain midnight so nothing changes his look.
        vec3 midnight = vec3(0.039, 0.063, 0.133);
        vec3 deep = vec3(0.018, 0.028, 0.06);
        float v = length((vUv - vec2(0.5, 0.55)) * vec2(1.0, 1.25));
        vec3 col = mix(midnight, deep, smoothstep(0.3, 1.0, v));
        // a wide, soft lift of light around the Connectome (like light falling on a stage)
        float dn = length((vUv - uNet) * a);
        col += vec3(0.022, 0.04, 0.085) * exp(-dn * dn * 2.2) * (1.0 + 0.25 * uFlash);
        col += vec3(0.015, 0.03, 0.06) * exp(-dn * dn * 9.0);
        // a slow, very faint haze drifting across the deep field
        vec2 hp = vUv * vec2(uAspect, 1.0) * 2.2 + vec2(uTime * 0.006, uTime * 0.003);
        float hz = sin(hp.x * 1.7 + sin(hp.y * 2.3)) * sin(hp.y * 1.3 + sin(hp.x * 1.1 + uTime * 0.01));
        col += vec3(0.008, 0.014, 0.03) * hz * smoothstep(0.15, 0.6, length((vUv - uCipher) * a));
        // keep the area around CIPHER exactly midnight
        float dc = length((vUv - uCipher) * a);
        col = mix(midnight, col, smoothstep(0.12, 0.42, dc));
        col = pow(max(col, 0.0), vec3(2.2));
        col += (hash(vUv * 1000.0 + fract(uTime)) - 0.5) / 600.0;   // dither so gradients never band
        gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);   // never negative: keeps the glow and colour pipeline clean
      }`,
    depthWrite: false, depthTest: false,
  });
}
