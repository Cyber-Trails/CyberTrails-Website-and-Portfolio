// CIPHER's soma, alive (Loy, 2026-11-14): "the soma is a living presence of CIPHER... breathing, glowing, pulsating calmly,
// the dendrites gently swaying, the bulbs glowing, the active ones pulsating". Nothing is redrawn: this shader moves and
// lights his own approved close-up frame. A slow breath (scale and glow together), a soft sway of the dendrites that grows
// away from the soma, calm impulses travelling outward along the bright lines, and every bulb glowing on its own slow phase.
// startAlive(canvas, video, centre) returns { draw(life 0..1), stop() }; the canvas takes the video's place and the same CSS transform.
export function startAlive(canvas, video, c) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: true });
  if (!gl) return null;
  const vs = 'attribute vec2 p; varying vec2 q; void main(){ q = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
  const fs = `precision highp float; varying vec2 q; uniform sampler2D v; uniform vec2 res, vid, c; uniform float t, life;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float L(vec3 x){ return dot(x, vec3(0.2126, 0.7152, 0.0722)); }
    void main(){
      // cover fit, like the video it replaces
      float k = max(res.x / vid.x, res.y / vid.y); vec2 uv = ((vec2(q.x, 1.0 - q.y) * res - (res - vid * k) * 0.5) / (vid * k));
      float breath = sin(6.2831853 * t / 4.6);                      // one calm breath every 4.6 s
      vec2 d = (uv - c) * vec2(vid.x / vid.y, 1.0); float r = length(d);
      // the brain only (not his face or eyes): an oval over the crown, feathered
      vec2 bo = (uv - vec2(c.x, c.y - 0.04)) / vec2(0.16, 0.30); float brain = (1.0 - smoothstep(0.75, 1.0, length(bo))) * life;   // life: 0 at the melt (her pixels exactly), rising to 1
      // breathing: the mind swells and settles by about one percent around the soma
      uv = c + (uv - c) / (1.0 + 0.011 * breath * brain);
      // dendrites sway: a slow, soft flow field, still at the soma and gentle further out
      float sway = 0.0035 * smoothstep(0.02, 0.22, r) * brain;
      uv += sway * vec2(n(uv * 7.0 + vec2(t * 0.18, 0.0)) - 0.5, n(uv * 7.0 + vec2(5.2, t * 0.15)) - 0.5) * 2.0;
      vec3 col = texture2D(v, uv).rgb;
      float l = L(col);
      // bulbs: the bright points glow on their own slow phases; the brightest (the active ones) pulse the most
      float ph = n(uv * 26.0) * 6.2831853, rate = 0.9 + n(uv * 11.0 + 3.0) * 0.9;
      float bulb = smoothstep(0.55, 0.85, l), active = smoothstep(0.78, 0.95, l);
      col *= 1.0 + brain * (bulb * 0.18 + active * 0.25) * (0.5 + 0.5 * sin(t * rate + ph));
      // impulses: calm waves of light travelling outward from the soma along the dendrite lines
      float line = smoothstep(0.28, 0.55, l) * (1.0 - active);
      float wave = pow(0.5 + 0.5 * sin(r * 34.0 - t * 1.6), 6.0);
      col += vec3(0.45, 0.75, 1.0) * line * wave * 0.22 * brain * smoothstep(0.03, 0.12, r);
      // bloom: soft light spilling from the bright points
      vec3 b = vec3(0.0); vec2 px = 1.0 / vid;
      for (int i = 0; i < 8; i++) { float a = float(i) * 0.785398; vec2 o = vec2(cos(a), sin(a));
        vec3 s1 = texture2D(v, uv + o * px * 7.0).rgb, s2 = texture2D(v, uv + o * px * 16.0).rgb;
        b += max(s1 - 0.62, 0.0) * 0.6 + max(s2 - 0.62, 0.0) * 0.4; }
      col += b * 0.10 * (1.0 + 0.35 * breath) * brain;
      // the soma itself breathes light: a calm sapphire-white glow, brightest on the in-breath
      col += vec3(0.62, 0.84, 1.0) * exp(-r * r / 0.0035) * (0.045 + 0.035 * breath) * life;
      gl_FragColor = vec4(min(col, 1.0), 1.0);
    }`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const u = (nm) => gl.getUniformLocation(pr, nm);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [p, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
    gl.texParameteri(gl.TEXTURE_2D, p, val);
  let at = -1; const t0 = performance.now();
  // the held frame: uploaded whenever the clip settles on a new time (once, in practice), never mid-seek
  const upload = () => { if (video.readyState < 2 || video.seeking || video.currentTime === at) return;
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video); at = video.currentTime; };
  const draw = (life = 1) => {
    upload(); if (at < 0) return false;
    const dpr = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(innerWidth * dpr), hh = Math.round(innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; }
    gl.viewport(0, 0, w, hh);
    gl.uniform2f(u('res'), w, hh); gl.uniform2f(u('vid'), video.videoWidth, video.videoHeight); gl.uniform2f(u('c'), c[0], c[1]);
    gl.uniform1f(u('life'), life); gl.uniform1f(u('t'), (performance.now() - t0) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true; };
  return { draw, stop() {} };
}
