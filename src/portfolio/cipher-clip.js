// CIPHER's approved idle clip inside his tablet. The clip is stored "stacked": picture on top, transparency
// below as greyscale. A tiny WebGL shader puts the picture over the tablet's navy using that transparency,
// so his colours stay exactly as in the clip. The still poster shows until he is at the front.
const CLIPS = ['assets/video/cipher_idle1_stacked', 'assets/video/cipher_idle1_stacked', 'assets/video/cipher_idle2_stacked'];
const VW = 992, VH = 1184;   // one frame (each half of the stacked video)

export function attachCipherClip(shot, { focus = [0.5, 0.3], reduced = false } = {}) {
  if (reduced) return { setActive() {} };
  const W = shot.clientWidth || parseFloat(shot.style.width), H = shot.clientHeight || parseFloat(shot.style.height);
  const canvas = document.createElement('canvas'); canvas.className = 'pp-clip'; canvas.setAttribute('aria-hidden', 'true');
  const dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: false });
  if (!gl) return { setActive() {} };
  // cover-fit the frame into the window, same crop as the poster
  const frameAspect = VW / VH, winAspect = W / H;
  let sx = 1, sy = 1; if (winAspect > frameAspect) sy = frameAspect / winAspect; else sx = winAspect / frameAspect;
  const ox = (1 - sx) * focus[0], oy = (1 - sy) * focus[1];
  const vs = 'attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }';
  const fs = `precision mediump float; varying vec2 uv; uniform sampler2D v;
    void main(){ vec2 f = vec2(${ox.toFixed(5)} + uv.x * ${sx.toFixed(5)}, ${oy.toFixed(5)} + uv.y * ${sy.toFixed(5)});
      vec3 c = texture2D(v, vec2(f.x, f.y * .5)).rgb; float a = texture2D(v, vec2(f.x, .5 + f.y * .5)).r;
      vec3 bg = vec3(10., 16., 34.) / 255.; gl_FragColor = vec4(mix(bg, c, a), 1.); }`;
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.viewport(0, 0, canvas.width, canvas.height);

  const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.preload = 'none'; video.crossOrigin = 'anonymous';
  const ext = video.canPlayType('video/webm; codecs="vp9"') ? '.webm' : '.mp4';
  let clip = 0, active = false, raf = 0, ready = false;
  const load = (i) => { clip = i % CLIPS.length; video.src = CLIPS[clip] + ext; video.load(); };
  video.addEventListener('ended', () => { load(clip + 1); if (active) video.play().catch(() => {}); });
  video.addEventListener('playing', () => { ready = true; canvas.classList.add('on'); });
  const draw = () => { raf = 0; if (!active) return;
    if (video.readyState >= 2) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    raf = requestAnimationFrame(draw); };
  shot.appendChild(canvas);
  return {
    setActive(on) {
      if (on === active) return; active = on;
      if (on) { if (!video.src) load(0); video.play().catch(() => {}); if (!raf) raf = requestAnimationFrame(draw); }
      else { video.pause(); canvas.classList.remove('on'); if (raf) cancelAnimationFrame(raf); raf = 0; }
    },
  };
}
