// Liquid glass for HUD controls, rendered inside the live WebGL frame.
// Follows Apple's Liquid Glass model: lensing first (light bent and concentrated at the rim),
// a little scattering (frost) inside, a moving specular rim, an adaptive soft shadow, and a
// "regular" variant that dims slightly for legibility. Works the same in every WebGL browser,
// and refracts the moving scene in real time (no static snapshot).
//
// Any page element with [data-glass] becomes a lens. Attributes:
//   data-bevel   rim width in CSS px (default 22)
//   data-refract rim refraction strength in CSS px (default 24)
//   data-tint    "1" for the single tinted primary action (Apple: tint only the main action)
import * as THREE from '../../vendor/three/three.module.min.js';
import { ShaderPass } from '../../vendor/three/addons/postprocessing/ShaderPass.js';

const MAX = 24;

const fragment = /* glsl */`
  uniform sampler2D tDiffuse;
  uniform vec2 uRes;
  uniform int uCount;
  uniform vec4 uRects[${MAX}];   // x, y (bottom-left, device px), w, h
  uniform vec4 uParams[${MAX}];  // radius, bevel, refraction, tint
  uniform vec2 uLight;           // direction the light comes from (moves slowly)
  uniform float uDim;            // bottom edge dimming for the welcome text
  varying vec2 vUv;

  float sdRound(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  vec3 tap(vec2 uv) { return texture2D(tDiffuse, clamp(uv, vec2(0.001), vec2(0.999))).rgb; }

  void main() {
    vec2 px = vUv * uRes;
    vec3 col = texture2D(tDiffuse, vUv).rgb;
    // soft scroll-edge style dimming at the bottom so the welcome text stays legible
    float dimEdge = smoothstep(0.34, 0.0, vUv.y) * uDim;
    col *= 1.0 - dimEdge;

    float shadow = 0.0;
    for (int i = 0; i < ${MAX}; i++) {
      if (i >= uCount) break;
      vec4 R = uRects[i];
      vec4 P = uParams[i];
      vec2 hb = R.zw * 0.5;
      vec2 p = px - (R.xy + hb);
      float r = min(P.x, min(hb.x, hb.y));
      float d = sdRound(p, hb, r);

      // adaptive shadow, offset downward
      float sd = sdRound(p + vec2(0.0, 0.18 * P.y + 4.0), hb, r);
      shadow = max(shadow, (1.0 - smoothstep(-2.0, 0.9 * P.y + 10.0, sd)) * step(0.0, d) * 0.42);

      if (d < 0.5) {
        float t = max(-d, 0.0);
        float bevel = max(P.y, 1.0);
        vec2 g = vec2(sdRound(p + vec2(1.0, 0.0), hb, r) - sdRound(p - vec2(1.0, 0.0), hb, r),
                      sdRound(p + vec2(0.0, 1.0), hb, r) - sdRound(p - vec2(0.0, 1.0), hb, r));
        vec2 n = normalize(g + 1e-5);
        float edge = 1.0 - smoothstep(0.0, bevel, t);     // 1 at the rim, 0 in the flat middle
        float lens = edge * edge * (3.0 - 2.0 * edge);

        // lensing: the rim pulls light inward like a convex edge; the middle magnifies gently
        vec2 off = (-n * lens * P.z - p * 0.035) / uRes;
        float noCA = step(1.5, P.w), tintW = P.w - 2.0 * noCA;   // data-dispersion="0" keeps the rim pure, with no colour split
        float ca = (0.18 + 0.55 * lens) * (1.0 - noCA);    // colour separation grows at the rim
        vec3 refr = vec3(tap(vUv + off * (1.0 + ca)).r, tap(vUv + off).g, tap(vUv + off * (1.0 - ca)).b);

        // a little scattering inside (frost), less at the rim
        vec3 fr = vec3(0.0);
        for (int k = 0; k < 8; k++) {
          float a = float(k) * 0.7853982;
          fr += tap(vUv + off + vec2(cos(a), sin(a)) * (3.0 / uRes));
        }
        fr *= 0.125;
        vec3 glass = mix(refr, fr, 0.35 * (1.0 - lens));

        // regular variant over a dark scene: gentle dim + cool body for legibility
        glass = glass * 0.9 + vec3(0.002, 0.006, 0.014);
        // tinted primary action: coloured glass that keeps the light behind it
        glass = mix(glass, glass * vec3(0.7, 1.05, 1.35) + vec3(0.0, 0.025, 0.06), tintW);

        // specular rim: bright where the rim faces the light, faint opposite reflection
        float facing = max(0.0, dot(n, uLight));
        float spec = pow(edge, 9.0) * (0.12 + 0.88 * pow(facing, 2.0)) + pow(edge, 16.0) * max(0.0, dot(n, -uLight)) * 0.3;
        glass += vec3(0.7, 0.9, 1.0) * spec * 0.62;
        // top sheen
        glass += vec3(0.5, 0.8, 1.0) * smoothstep(-hb.y * 0.2, hb.y, p.y) * 0.012 * (1.0 - lens);

        col = mix(col, glass, smoothstep(0.5, -1.0, d));
      }
    }
    col *= 1.0 - shadow;
    gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
  }
`;

export class LiquidGlass {
  constructor() {
    this.pass = new ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        uRes: { value: new THREE.Vector2(1, 1) },
        uCount: { value: 0 },
        uRects: { value: Array.from({ length: MAX }, () => new THREE.Vector4()) },
        uParams: { value: Array.from({ length: MAX }, () => new THREE.Vector4()) },
        uLight: { value: new THREE.Vector2(-0.45, 0.89) },
        uDim: { value: 0.55 },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: fragment,
    });
    this.u = this.pass.material.uniforms;
  }
  // read every visible [data-glass] element and hand its rectangle to the shader.
  // origin: where the WebGL canvas sits on screen and how it is scaled (pages whose canvas fills the window leave it out)
  update(dpr, cssHeight, t, origin = null) {
    const els = [...document.querySelectorAll('[data-glass]')].filter(el => !el.hidden && el.offsetParent !== null);
    let n = 0;
    for (const el of els) {
      if (n >= MAX) break;
      const b = el.getBoundingClientRect();
      if (b.width < 2 || b.height < 2) continue;
      const cs = getComputedStyle(el);
      const op = parseFloat(cs.opacity); if (op < 0.05) continue;
      const radius = parseFloat(cs.borderTopLeftRadius) || 16;
      const ox = origin ? origin.left : 0, oy = origin ? origin.top : 0, k = origin ? origin.scale : 1;
      this.u.uRects.value[n].set((b.left - ox) * dpr, (cssHeight - (b.bottom - oy)) * dpr, b.width * dpr, b.height * dpr);
      this.u.uParams.value[n].set(radius * k * dpr, (+el.dataset.bevel || 22) * k * dpr,
        (+el.dataset.refract || 24) * k * dpr * op, (el.dataset.tint === '1' ? 1 : 0) + (el.dataset.dispersion === '0' ? 2 : 0));
      n++;
    }
    this.u.uCount.value = n;
    // the light drifts slowly so the rim highlight moves, like light travelling across the glass
    const a = 2.05 + Math.sin(t * 0.25) * 0.35;
    this.u.uLight.value.set(Math.cos(a), Math.sin(a));
  }
  setSize(w, h) { this.u.uRes.value.set(w, h); }
}
