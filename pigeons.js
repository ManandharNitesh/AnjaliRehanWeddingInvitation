/* Pigeons drawn on a canvas: they fly in, land, stroll, peck and take off again.
   Perch positions are fractions of the artwork they sit on, so they stay put at any screen size. */
(() => {
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const COATS = [['#aab5c6', '#5f6b84', '#8d99b0'], ['#b9bfc9', '#6d7585', '#9aa2b1'], ['#98a0b1', '#4c5570', '#7b859e'], ['#d9d3cb', '#948a82', '#bfb6ac']];
const INK = 'rgba(45,28,22,.55)';

function shape(g, fill, pts) { g.beginPath(); pts(g); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); }

function wing(g, coat, ph, far) {
  const up = Math.sin(ph), tx = -16 - 8 * Math.abs(up), ty = -8 - 52 * up;
  g.save(); if (far) { g.translate(5, -3); g.globalAlpha *= .85; }
  shape(g, far ? coat[1] : coat[2], c => { c.moveTo(12, -8); c.quadraticCurveTo(2, ty * .75 - 8, tx, ty); c.quadraticCurveTo(tx - 12, ty * .45 + 6, -20, 0); });
  g.strokeStyle = '#39404f'; g.lineWidth = 3.2;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(tx + i * 4, ty + i * 2); g.lineTo(tx * .55 - 6 + i * 5, ty * .5 + i * 2); g.stroke(); }
  g.restore();
}

/* drawn facing right, feet at (0,0), about 90 units long */
function draw(g, b) {
  const coat = b.coat, fly = b.state === 'fly';
  g.lineWidth = 1.4; g.strokeStyle = INK; g.lineJoin = 'round';
  if (!fly) {
    g.save(); g.strokeStyle = '#b5524a'; g.lineWidth = 3; g.lineCap = 'round';
    for (const s of [0, 1]) {
      const step = b.state === 'walk' ? Math.sin(b.t * 11 + s * Math.PI) : 0, fx = -4 + s * 10 + step * 6, fy = -Math.max(0, step) * 3;
      g.beginPath(); g.moveTo(-3 + s * 7, -15); g.lineTo(fx, fy); g.lineTo(fx + 7, fy); g.moveTo(fx, fy); g.lineTo(fx - 4, fy); g.stroke();
    }
    g.restore();
  }
  g.save(); g.translate(0, -29); if (fly) g.rotate(b.tilt);
  if (fly) wing(g, coat, b.ph + .25, true);
  shape(g, coat[1], c => { c.moveTo(-22, -4); c.lineTo(-52, fly ? -1 : 8); c.lineTo(-51, fly ? 9 : 16); c.lineTo(-20, 10); });
  g.fillStyle = '#333947'; g.beginPath(); g.moveTo(-43, fly ? 0 : 5); g.lineTo(-52, fly ? -1 : 8); g.lineTo(-51, fly ? 9 : 16); g.lineTo(-42, fly ? 8 : 12); g.fill();
  const bg = g.createLinearGradient(0, -18, 0, 18); bg.addColorStop(0, coat[0]); bg.addColorStop(1, coat[1]);
  g.beginPath(); g.ellipse(-2, 0, 29, 17, fly ? 0 : -.24, 0, 7); g.fillStyle = bg; g.fill(); g.stroke();

  /* neck and head: bob while walking, dip while pecking */
  let hx = 27, hy = -24;
  if (b.state === 'walk') { hx += Math.sin(b.t * 22) * 3.5; }
  if (b.state === 'peck') { const d = Math.max(0, Math.sin(b.t * 7)); hx += 13 * d; hy += 38 * d; }
  if (b.state === 'stand') { hy += b.look * 3; hx += b.look * 2; }
  if (fly) { hx = 33; hy = -11; }
  const ng = g.createLinearGradient(8, 0, hx, hy); ng.addColorStop(0, coat[0]); ng.addColorStop(.45, '#7a5b8c'); ng.addColorStop(.75, '#3f7a6a'); ng.addColorStop(1, coat[1]);
  shape(g, ng, c => { c.moveTo(6, -12); c.quadraticCurveTo(hx - 12, hy - 2, hx - 4, hy - 8); c.lineTo(hx + 8, hy + 1); c.quadraticCurveTo(hx + 2, hy + 18, 23, 6); });
  shape(g, coat[1], c => c.arc(hx, hy, 9.5, 0, 7));
  shape(g, '#40363a', c => { c.moveTo(hx + 8, hy - 3); c.lineTo(hx + 19, hy + 2); c.lineTo(hx + 8, hy + 4); });
  g.fillStyle = '#f1ece4'; g.beginPath(); g.ellipse(hx + 10, hy - 1.5, 3.4, 2, .3, 0, 7); g.fill();
  g.fillStyle = '#e8892c'; g.beginPath(); g.arc(hx + 2.5, hy - 2, 2.8, 0, 7); g.fill();
  g.fillStyle = '#1b1210'; g.beginPath(); g.arc(hx + 2.8, hy - 2, 1.4, 0, 7); g.fill();

  if (fly) wing(g, coat, b.ph, false);
  else {
    shape(g, coat[2], c => { c.moveTo(14, -8); c.quadraticCurveTo(2, 15, -42, 8); c.quadraticCurveTo(-18, -18, 14, -8); });
    g.strokeStyle = '#39404f'; g.lineWidth = 3.4;
    for (const x of [-14, -25]) { g.beginPath(); g.moveTo(x + 5, -7); g.lineTo(x - 5, 9); g.stroke(); }
  }
  g.restore();
}

/* cfg: canvas, art() -> rectangle of the artwork in canvas pixels, perches [x1,x2,y], ground {x1,x2,y1,y2}, size (fraction of art width) */
window.Pigeons = function (cfg) {
  const cv = cfg.canvas, g = cv.getContext('2d');
  let w = 0, h = 0, A = null, last = 0, on = false, raf = 0;
  const birds = [];

  function spot(b) {
    /* choose somewhere to land that no other pigeon is using */
    for (let i = 0; i < 12; i++) {
      const ground = Math.random() < cfg.groundShare;
      const G = cfg.ground, p = ground ? null : pick(cfg.perches);
      const s = ground ? { u: rnd(G.x1, G.x2), v: rnd(G.y1, G.y2), ground: true } : { u: rnd(p[0], p[1]), v: p[2], perch: p };
      if (!birds.some(o => o !== b && o.goal && Math.abs(o.goal.u - s.u) < cfg.size * 1.1 && Math.abs(o.goal.v - s.v) < .04)) return s;
    }
    return { u: rnd(cfg.ground.x1, cfg.ground.x2), v: cfg.ground.y2, ground: true };
  }
  const offstage = () => ({ u: Math.random() < .5 ? rnd(-.3, -.1) : rnd(1.1, 1.3), v: rnd(-.02, .45) });

  function fly(b, to, wait = 0) {
    const from = { u: b.u, v: b.v }, dist = Math.hypot(to.u - from.u, to.v - from.v);
    b.state = 'fly'; b.goal = to; b.wait = wait; b.p = 0;
    b.from = from; b.dur = 1.1 + dist * rnd(2.2, 3.2);
    b.mid = { u: (from.u + to.u) / 2 + rnd(-.15, .15), v: Math.min(from.v, to.v) - rnd(.06, .22) };
  }
  function land(b) {
    b.u = b.goal.u; b.v = b.goal.v;
    if (b.goal.away) { b.state = 'gone'; b.timer = rnd(2, 9); b.goal = null; return; }
    b.state = 'stand'; b.timer = rnd(.6, 2.5); b.stay = rnd(6, 22);
  }
  function think(b) {
    if (b.stay <= 0) {
      const r = Math.random();
      return fly(b, r < .28 ? { ...offstage(), away: true } : spot(b));
    }
    const r = Math.random();
    if (r < .34) {                       /* stroll a little */
      let u = b.u + rnd(-.09, .09);
      const G = cfg.ground, p = b.goal.perch;
      u = Math.max(b.goal.ground ? G.x1 : p[0], Math.min(b.goal.ground ? G.x2 : p[1], u));
      b.state = 'walk'; b.to = u; b.dir = u > b.u ? 1 : -1; b.timer = 9;
    } else if (r < .56 && b.goal.ground) { b.state = 'peck'; b.timer = rnd(.9, 2.4); }
    else { b.state = 'stand'; b.timer = rnd(.7, 2.8); b.look = rnd(-1, 1); if (Math.random() < .3) b.dir *= -1; }
  }

  for (let i = 0; i < cfg.count; i++) {
    const b = { coat: COATS[i % COATS.length], t: rnd(0, 9), ph: 0, tilt: 0, look: 0, dir: Math.random() < .5 ? 1 : -1, k: rnd(.9, 1.1), state: 'gone', timer: 0 };
    birds.push(b);
    if (i < cfg.count / 2) { const s = spot(b); Object.assign(b, { u: s.u, v: s.v, goal: s }); land(b); }
    else { Object.assign(b, offstage()); b.timer = rnd(.3, 6); }
  }
  /* a few small ones far off, passing behind */
  const far = Array.from({ length: cfg.far || 0 }, (_, i) => ({ state: 'fly', coat: COATS[2], x: rnd(0, 1), v: rnd(.02, .3), sp: rnd(.03, .06) * (i % 2 ? -1 : 1), ph: rnd(0, 6), tilt: 0, t: 0 }));

  function size() {
    const r = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000 || 0, .05); last = now;
    if (cv.clientWidth !== w || cv.clientHeight !== h) size();
    A = cfg.art(); g.clearRect(0, 0, w, h);
    const X = u => A.x + u * A.w, Y = v => A.y + v * A.h, unit = A.w * cfg.size / 90;
    for (const f of far) {
      f.x += f.sp * dt; f.ph += dt * 13; if (f.x > 1.15) f.x = -.15; if (f.x < -.15) f.x = 1.15;
      g.save(); g.globalAlpha = .55; g.translate(f.x * w, Y(f.v) + Math.sin(f.ph * .12) * 8);
      g.scale(Math.sign(f.sp) * unit * .42, unit * .42); draw(g, f); g.restore();
    }
    for (const b of birds) {
      b.t += dt;
      if (b.state === 'gone') { if ((b.timer -= dt) <= 0) fly(b, spot(b)); continue; }
      let lift = 0;
      if (b.state === 'fly') {
        if (b.wait > 0) { b.wait -= dt; b.ph = 0; }
        else {
          b.p = Math.min(1, b.p + dt / b.dur);
          const e = b.p * b.p * (3 - 2 * b.p), q = 1 - e, pu = b.u;
          b.u = q * q * b.from.u + 2 * q * e * b.mid.u + e * e * b.goal.u;
          b.v = q * q * b.from.v + 2 * q * e * b.mid.v + e * e * b.goal.v;
          if (Math.abs(b.u - pu) > .0004) b.dir = b.u > pu ? 1 : -1;
          const gliding = b.p > .55 && b.p < .82;
          b.ph = gliding ? .45 : b.ph + dt * (b.p > .82 ? 24 : 17);
          b.tilt = b.p > .82 ? -(b.p - .82) * 3.2 : b.p < .15 ? -.35 : -.05;
          lift = b.p < .08 || b.p > .96 ? 0 : -Math.sin(b.ph) * 2 * unit;
          if (b.p >= 1) land(b);
        }
      } else {
        b.stay -= dt; b.timer -= dt;
        if (b.state === 'walk') { b.u += b.dir * dt * .045; if ((b.to - b.u) * b.dir <= 0) b.timer = 0; }
        if (b.timer <= 0) think(b);
      }
      if (b.state === 'gone') continue;
      /* birds lower in the picture are nearer, so a little larger */
      const depth = b.v > .93 ? 1 + (b.v - .93) * 1.4 : .9, s = unit * b.k * depth;
      if (b.state !== 'fly') { g.fillStyle = 'rgba(40,18,8,.22)'; g.beginPath(); g.ellipse(X(b.u), Y(b.v) + 1, 26 * s, 5 * s, 0, 0, 7); g.fill(); }
      g.save(); g.translate(X(b.u), Y(b.v) + lift); g.scale(b.dir * s, s); draw(g, b); g.restore();
    }
  }
  return {
    start() { if (!on) { on = true; last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { on = false; cancelAnimationFrame(raf); },
    scatter() { birds.forEach(b => { if (b.state !== 'gone') fly(b, { ...offstage(), v: rnd(-.2, .1), away: true }, rnd(0, .45)); else b.timer = 99; }); }
  };
};
})();
