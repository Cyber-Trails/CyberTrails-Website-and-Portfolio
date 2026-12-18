// The passage into CIPHER's mind (Loy, 2026-11-13; in the spirit of the Reflex template's inward travel): we tunnel inside
// his brain. The walls are his own brain mesh, sampled live from his approved clip (nothing redrawn), so every colour is
// what is really inside his head. Fine sapphire hairlines run along the walls. At the far end the passage widens and opens:
// the opening is see-through, so the Connectome behind it is revealed as it grows to fill the screen.
// Plain WebGL, one full-screen shader. start() returns { source(video), set(travel, opacity, open), stop() }.
export function startTunnel(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true });
  if (!gl) return null;
  const vs = 'attribute vec2 p; varying vec2 q; void main(){ q = p; gl_Position = vec4(p, 0.0, 1.0); }';
  const fs = `precision highp float; varying vec2 q; uniform vec2 res; uniform float t, travel, op, open, hasTex; uniform sampler2D brain;
    uniform vec4 rect;   // where his brain sits in the clip frame (u0, v0, u1, v1)
    float h(float n){ return fract(sin(n * 91.345) * 47453.13); }
    void main(){
      vec2 p = q * vec2(res.x / res.y, 1.0);
      float r = length(p), ang = atan(p.y, p.x) / 6.2831853 + 0.5;
      float z = 0.32 / max(r, 0.015) + travel * 7.0;                       // depth along the tunnel
      // the walls: his brain mesh, mirrored so it wraps seamlessly around the tunnel and along its length
      float wu = abs(fract(ang * 2.0) * 2.0 - 1.0), wv = abs(fract(z * 0.22) * 2.0 - 1.0);
      vec3 wall = hasTex > 0.5 ? texture2D(brain, mix(rect.xy, rect.zw, vec2(wu, wv))).rgb : vec3(0.05, 0.18, 0.5);
      wall = pow(wall, vec3(1.25)) * vec3(0.72, 0.82, 1.0);              // deeper, sapphire-leaning, never blown out
      // fine hairlines streaming along the walls
      float n = 120.0, i = floor(ang * n), fa = fract(ang * n);
      float seg = fract(z * (0.5 + h(i + 7.0) * 0.7) + h(i + 3.0));
      float line = smoothstep(0.1, 0.0, abs(fa - 0.5) - 0.03) * step(0.6, h(i)) * smoothstep(0.0, 0.08, seg) * smoothstep(0.5, 0.2, seg);
      float depth = smoothstep(0.03, 0.75, r);                             // the far end is deep and dim, the near walls bright
      vec3 col = wall * depth + mix(vec3(0.2, 0.55, 1.0), vec3(0.75, 0.95, 1.0), h(i + 5.0)) * line * 0.6 * depth;
      // the far end is never black (Loy): a glow of sapphire-white light, carrying the colours of his head, brightest at the centre
      vec3 core = mix(vec3(0.30, 0.62, 1.0), vec3(0.93, 0.97, 1.0), smoothstep(0.35, 0.0, r));
      col = mix(core + wall * 0.35, col, smoothstep(0.02, 0.6, r));
      // the far end opens: a soft light, then a growing see-through opening onto the Connectome
      float hole = mix(0.0, 2.2, open * open);
      float glowRing = smoothstep(hole * 1.6, hole, r) * (1.0 - smoothstep(hole, hole * 0.8, r));
      col += vec3(0.85, 0.95, 1.0) * glowRing * 0.9;                       // the opening's rim: white light, not a dark ring
      // inside the opening: sapphire-white light that thins away to reveal the Connectome (never a black hole)
      float edge = open > 0.001 ? smoothstep(hole * 0.75, hole * 1.15, r) : 1.0;
      vec3 inner = mix(vec3(0.55, 0.78, 1.0), vec3(0.95, 0.98, 1.0), smoothstep(hole, 0.0, r));
      float ia = op * (1.0 - smoothstep(0.35, 1.0, open));
      vec3 c = col * op * edge + inner * ia * (1.0 - edge);
      float a = op * edge + ia * (1.0 - edge);
      gl_FragColor = vec4(c, a);
    }`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n);
  const uRes = U('res'), uT = U('t'), uTravel = U('travel'), uOp = U('op'), uOpen = U('open'), uHas = U('hasTex'), uRect = U('rect');
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // his clip frames are stacked: colour in the top half. The brain sits in the upper middle of that half.
  gl.uniform4f(uRect, 0.34, 0.025, 0.66, 0.14);
  const fit = () => { const d = Math.min(1.5, devicePixelRatio || 1); canvas.width = Math.round(innerWidth * d); canvas.height = Math.round(innerHeight * d); gl.viewport(0, 0, canvas.width, canvas.height); };
  fit(); addEventListener('resize', fit);
  let travel = 0, op = 0, open = 0, video = null, has = 0, stopped = false; const t0 = performance.now();
  const draw = () => { if (stopped) return;
    if (op > 0.001) {
      if (video && video.readyState >= 2) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video); has = 1; }
      gl.uniform2f(uRes, canvas.width, canvas.height); gl.uniform1f(uT, (performance.now() - t0) / 1000); gl.uniform1f(uTravel, travel);
      gl.uniform1f(uOp, op); gl.uniform1f(uOpen, open); gl.uniform1f(uHas, has);
    }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (op > 0.001) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); requestAnimationFrame(draw); };
  requestAnimationFrame(draw);
  return { source(v, r) { if (v !== video) { video = v; if (r) gl.uniform4f(uRect, r[0], r[1], r[2], r[3]); } }, set(tr, o, op2 = 0) { travel = tr; op = o; open = op2; }, stop() { stopped = true; removeEventListener('resize', fit); } };
}
