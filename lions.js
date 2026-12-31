/* The two golden guardians: the carving itself is gently bent on a fine mesh,
   so the head turns, the chest breathes, the tail sways and the eyes blink.
   The base and flowers stay perfectly still. Falls back to the still picture. */
(() => {
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const VS = `attribute vec2 p; uniform float t; varying vec2 uv;
vec2 turn(vec2 q, vec2 c, float a){ vec2 d=q-c; return c+vec2(d.x*cos(a)-d.y*sin(a), d.x*sin(a)+d.y*cos(a)); }
void main(){ uv=p/vec2(626.,462.); vec2 q=p;
  float still=smoothstep(395.,330.,p.y);
  float head=(1.-smoothstep(75.,175.,distance(p,vec2(435.,85.))))*still;
  float tail=(1.-smoothstep(35.,88.,distance(p,vec2(262.,160.))))*smoothstep(235.,175.,p.y);
  float chest=(1.-smoothstep(30.,150.,distance(p,vec2(375.,235.))))*still;
  float breath=sin(t*1.5);
  float nod=sin(t*.62)*.075+sin(t*1.37)*.022;
  q=mix(q,turn(q,vec2(370.,180.),nod),head);
  q=mix(q,turn(q,vec2(200.,320.),sin(t*1.05+1.)*.06),tail);
  q+=(p-vec2(375.,270.))*chest*breath*.022; q.y-=head*breath*2.4;
  gl_Position=vec4((q.x+30.)/686.*2.-1., 1.-(q.y+30.)/522.*2., 0., 1.); }`;
const FS = `precision mediump float; uniform sampler2D s; uniform float blink; varying vec2 uv;
void main(){ vec4 c=texture2D(s,uv); vec2 px=uv*vec2(626.,462.), e=(px-vec2(435.5,63.))/vec2(11.,9.);
  float m=1.-smoothstep(.75,1.05,length(e));
  if(blink>0. && m>0.){ float lid=mix(-1.2,1.1,blink);
    if(e.y<lid){ vec3 skin=texture2D(s,uv-vec2(0.,13./462.)).rgb*.35+vec3(.43,.29,.11);
      skin*=1.05-.22*e.y; skin*=1.-.55*smoothstep(.22,0.,lid-e.y); c.rgb=mix(c.rgb,skin*c.a,m); } }
  gl_FragColor=c; }`;

document.querySelectorAll('.lion').forEach((box, n) => {
  const img = box.querySelector('img'), cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: true });
  if (!gl) return;
  const start = () => {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const NX = 56, NY = 42, v = [], P = (i, j) => [i * 626 / NX, j * 462 / NY];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) v.push(...P(i, j), ...P(i + 1, j), ...P(i, j + 1), ...P(i + 1, j), ...P(i + 1, j + 1), ...P(i, j + 1));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } catch (e) { return; }
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const ut = gl.getUniformLocation(pr, 't'), ub = gl.getUniformLocation(pr, 'blink');
    box.appendChild(cv); box.classList.add('alive');
    let raf = 0, next = 1.5 + n * 1.3;
    const frame = now => {
      raf = requestAnimationFrame(frame);
      const t = now / 1000 + n * 2.7, r = Math.min(devicePixelRatio || 1, 2), W = Math.round(cv.clientWidth * r), H = Math.round(cv.clientHeight * r);
      if (W && (cv.width !== W || cv.height !== H)) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
      if (t > next + .34) next = t + 2.2 + Math.random() * 3.5;
      const k = (t - next) / .34;
      gl.uniform1f(ut, t); gl.uniform1f(ub, k > 0 && k < 1 ? Math.min(1, Math.sin(k * Math.PI) * 1.5) : 0);
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, v.length / 2);
    };
    new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(frame); }).observe(box);
    cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); box.classList.remove('alive'); cv.remove(); });
  };
  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });
});
})();
