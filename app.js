(() => {
const W = window.WEDDING, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const editing = new URLSearchParams(location.search).has('edit');
document.documentElement.classList.add('js');

/* ── fill the page from content.js ── */
const get = k => k.split('.').reduce((o, p) => o && o[p], W);
const set = (k, v) => { const p = k.split('.'), l = p.pop(); p.reduce((o, x) => o[x], W)[l] = v; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rich = s => editing ? esc(s) : esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const t = (tag, k, cls = '') => `<${tag} class="${cls}" data-k="${k}">${rich(get(k))}</${tag}>`;
const toLatin = s => s.replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d));

$$('[data-block]').forEach(el => {
  const n = el.dataset.block, b = W[n];
  el.className = 'lines';
  el.innerHTML =
    (b.titleImage && !editing ? `<img class="title" src="${esc(b.titleImage)}" alt="${esc(b.title)}">` : t('h2', n + '.title')) +
    b.lines.map((_, i) => t('p', `${n}.lines.${i}`)).join('') + t('p', n + '.big', 'big') + t('p', n + '.after');
});
$$('[data-side]').forEach(el => {
  const n = el.dataset.side, s = W[n];
  el.innerHTML = t('h3', n + '.heading') + s.events.map((ev, i) =>
    '<dl>' + ev.map((_, j) => t('dt', `${n}.events.${i}.${j}.0`) + t('dd', `${n}.events.${i}.${j}.1`)).join('') + '</dl>').join('') +
    (s.phones ? `<p class="phones">${t('span', n + '.phoneLabel')}: ` + s.phones.map((p, i) =>
      `<a href="tel:+977${toLatin(p)}">${t('span', `${n}.phones.${i}`)}</a>`).join(', ') + '</p>' : '');
});
$$('[data-list]').forEach(el => {
  const n = el.dataset.list;
  el.innerHTML = t('h3', n + '.heading') + '<ul>' + W[n].names.map((_, i) => t('li', `${n}.names.${i}`)).join('') + '</ul>';
});
$$('[data-k]').forEach(el => { if (!el.innerHTML) el.innerHTML = rich(get(el.dataset.k) ?? ''); });
$$('.maps').forEach(a => a.href = W.mapsUrl);

/* calendar */
const C = W.calendar, dn = n => String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);
let cal = C.weekdays.map(d => `<div class="wd">${esc(d)}</div>`).join('') + '<div></div>'.repeat(C.firstWeekday);
for (let d = 1; d <= C.days; d++) {
  const sat = (C.firstWeekday + d - 1) % 7 === 6;
  cal += d === C.weddingDay
    ? `<div class="d wed" aria-label="Wedding day ${d}"><svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 29C6 21 1 15.500 1 9.500 1 4.500 4.500 1 9 1c3 0 5.500 1.700 7 4.200C17.500 2.700 20 1 23 1c4.500 0 8 3.500 8 8.500 0 6-5 11.500-15 19.500z"/></svg><span>${dn(d)}</span></div>`
    : `<div class="d ${sat ? 'sat' : ''} ${d === C.underlinedDay ? 'ul' : ''}">${dn(d)}</div>`;
}
$('#calendar').innerHTML = cal;

const target = new Date(W.countdownTo).getTime();
$('#countdown').innerHTML = C.units.map(u => `<div><b>0</b><span>${esc(u[0])}</span><small>${esc(u[1])}</small></div>`).join('');
const nums = $$('#countdown b');
function tick() {
  const left = Math.floor((target - Date.now()) / 1000);
  if (left <= 0) { $('#countdown').hidden = $('.cd-title').hidden = true; $('#cd-done').hidden = false; return; }
  [left / 86400, left / 3600 % 24, left / 60 % 60, left % 60].forEach((v, i) => nums[i].textContent = String(Math.floor(v)).padStart(2, '0'));
}
tick(); setInterval(tick, 1000);

/* floral borders: the card's own corner spray, mirrored into each corner */
$$('.corners, .corners-top').forEach(el => {
  (el.classList.contains('corners') ? ['tl', 'tr', 'bl', 'br'] : ['tl', 'tr']).forEach(c =>
    el.insertAdjacentHTML('afterbegin', `<i class="corner ${c}" aria-hidden="true"><img class="flower" src="assets/flower-top.webp" alt=""></i>`));
});

/* ── pigeons ── */
let gateBirds, heroBirds;
if (window.Pigeons && !editing) {
  const within = (el, cv) => () => { const a = el.getBoundingClientRect(), c = cv.getBoundingClientRect(); return { x: a.left - c.left, y: a.top - c.top, w: a.width, h: a.height }; };
  const gc = $('#gate-birds'), hc = $('#hero-birds');
  const P = (x1, x2, y) => [x1 / 1220, x2 / 1220, y / 1722];
  gateBirds = Pigeons({ canvas: gc, art: within($('.world .frame'), gc), size: .072, count: 7, far: 3, groundShare: .5,
    perches: [P(190, 1030, 233), P(190, 1030, 233), P(20, 185, 330), P(1035, 1200, 330), P(60, 1160, 98)],
    ground: { x1: .07, x2: .93, y1: 1600 / 1722, y2: 1760 / 1722 } });
  const R = (x1, x2, y) => [x1 / 1530, x2 / 1530, y / 688];
  heroBirds = Pigeons({ canvas: hc, art: within($('.temple-wrap > img'), hc), size: .024, count: 7, far: 2, groundShare: .35,
    perches: [R(175, 260, 397), R(560, 640, 268), R(545, 660, 378), R(775, 850, 249), R(1190, 1290, 160), R(1090, 1270, 288), R(1005, 1028, 156)],
    ground: { x1: 330 / 1530, x2: 950 / 1530, y1: 610 / 688, y2: 630 / 688 } });
  gateBirds.start();
  new IntersectionObserver(([e]) => e.isIntersecting && opened ? heroBirds.start() : heroBirds.stop()).observe($('.hero'));
}

/* ── music ── */
const audio = $('#music'), player = $('#player'), pp = $('#pp'), mb = $('#mute');
audio.src = W.music;
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
let wanted = false, fade;
function paint() {
  pp.innerHTML = icon(audio.paused ? 'M8 5v14l11-7z' : 'M6 5h4v14H6zm8 0h4v14h-4z');
  pp.setAttribute('aria-label', audio.paused ? 'Play music' : 'Pause music');
  mb.innerHTML = icon(audio.muted ? 'M3 9v6h4l5 5V4L7 9zm12.500.100L17 7.700l2 2 2-2 1.400 1.400-2 2 2 2-1.400 1.400-2-2-2 2-1.500-1.400 2-2z' : 'M3 9v6h4l5 5V4L7 9zm11-1v8a4.500 4.500 0 0 0 0-8zm0-4.700v2.100a7 7 0 0 1 0 13.200v2.100a9 9 0 0 0 0-17.400z');
  mb.setAttribute('aria-label', audio.muted ? 'Unmute music' : 'Mute music');
}
function play() {
  /* called straight from a tap, which iPhone and Android require. iPhone ignores
     volume changes, so the supplied mp3 also has a 3-second fade built in. */
  clearInterval(fade); audio.volume = 0;
  const p = audio.play();
  fade = setInterval(() => { audio.volume = Math.min(1, audio.volume + .025); if (audio.volume >= 1) clearInterval(fade); }, 100);
  p && p.catch(paint);
}
pp.onclick = () => { if (audio.paused) { wanted = true; play(); } else { wanted = false; audio.pause(); } };
mb.onclick = () => { audio.muted = !audio.muted; paint(); };
audio.onplay = audio.onpause = paint;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) audio.pause(); else if (wanted) audio.play().catch(() => {});
});

/* ── doors ── */
const gate = $('#gate'), world = $('.world');
let opened = false;
function openGate() {
  if (opened) return; opened = true;
  wanted = true; play(); player.hidden = false; paint();
  const enter = () => {
    gate.classList.add('entering');
    const d = $('.doorway').getBoundingClientRect();
    const s = Math.max(innerWidth / d.width, innerHeight / d.height) * 1.2;
    const dy = innerHeight / 2 - (d.top + d.height / 2);
    world.style.transform = `translate(-50%,${dy}px) scale(${s})`;
  };
  const done = () => {
    gate.classList.add('gone'); document.body.classList.remove('locked'); scrollTo(0, 0);
    if (heroBirds) heroBirds.start();
    watch(); setTimeout(() => { gate.hidden = true; if (gateBirds) gateBirds.stop(); }, 1200);
  };
  if (calm) return done();
  gate.classList.add('opening');
  if (gateBirds) gateBirds.scatter();
  setTimeout(enter, 2700);
  setTimeout(done, 4700);
}
$('#open').onclick = openGate;

/* reveal sections as they arrive */
function watch() {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach(e => io.observe(e));
}

/* ── loading screen ── */
const need = ['road', 'gate-frame', 'door-left', 'door-right', 'temples', 'brick', 'cornice', 'monogram'];
let got = 0;
const ready = () => $('#loader').classList.add('done');
need.forEach(n => { const i = new Image(); i.onload = i.onerror = () => { $('#loader i').style.width = (++got / need.length * 100) + '%'; if (got === need.length) setTimeout(ready, 250); }; i.src = `assets/${n}.webp`; });
setTimeout(ready, 8000);

/* ── petals and floating light ── */
if (!calm) {
  const cv = $('#air'), g = cv.getContext('2d');
  let w, h, petals = [], motes = [], last = 0, nextPetal = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const size = () => { const r = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); };
  size(); addEventListener('resize', size);
  for (let i = 0; i < Math.min(34, innerWidth / 14); i++) motes.push({ x: rnd(0, w), y: rnd(0, h), r: rnd(.7, 2.2), p: rnd(0, 6), v: rnd(4, 11) });
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  const dg = dot.getContext('2d'), gr = dg.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, '#fff6cc'); gr.addColorStop(.3, '#f4b842aa'); gr.addColorStop(1, '#f4b84200');
  dg.fillStyle = gr; dg.fillRect(0, 0, 32, 32);
  function drop() {
    const vis = $$('#site .flower').map(f => f.getBoundingClientRect()).filter(r => r.bottom > 20 && r.top < h - 40);
    if (!vis.length) return;
    const r = vis[Math.random() * vis.length | 0];
    petals.push({ x: rnd(r.left + r.width * .2, r.right - r.width * .2), y: rnd(r.top + r.height * .2, r.top + r.height * .6), s: rnd(5, 9), a: rnd(0, 6), va: rnd(-1, 1), vy: rnd(22, 40), p: rnd(0, 6), c: Math.random() < .7 ? '#ee7f9c' : '#f59a7a', age: 0 });
  }
  (function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000 || 0, .05); last = now;
    if (document.hidden) return;
    g.clearRect(0, 0, w, h);
    for (const m of motes) {
      m.y -= m.v * dt; m.p += dt; if (m.y < -10) { m.y = h + 10; m.x = rnd(0, w); }
      g.globalAlpha = .25 + .45 * Math.abs(Math.sin(m.p * .8));
      g.drawImage(dot, m.x + Math.sin(m.p * .5) * 14, m.y, m.r * 6, m.r * 6);
    }
    if (opened && now > nextPetal && petals.length < 14) { drop(); nextPetal = now + rnd(600, 1700); }
    petals = petals.filter(p => p.age < 11 && p.y < h + 20);
    for (const p of petals) {
      p.age += dt; p.p += dt; p.a += p.va * dt; p.y += p.vy * dt; p.x += (Math.sin(p.p * 1.3) * 26 + 8) * dt;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.p * 1.7)));
      g.globalAlpha = Math.min(1, p.age * 1.5, 11 - p.age) * .9; g.fillStyle = p.c;
      g.beginPath(); g.moveTo(-p.s, 0); g.bezierCurveTo(-p.s * .4, -p.s, p.s, -p.s * .7, p.s * .8, 0); g.bezierCurveTo(p.s, p.s * .7, -p.s * .4, p.s, -p.s, 0); g.fill(); g.restore();
    }
    g.globalAlpha = 1;
  })(0);
  addEventListener('scroll', (() => { let y = 0; return () => { const d = scrollY - y; y = scrollY; petals.forEach(p => p.y -= d); }; })(), { passive: true });
}

/* ── owner edit mode: open with ?edit=1 ── */
if (editing) {
  document.body.classList.add('editing'); document.body.classList.remove('locked');
  $('#gate').hidden = true; $('#loader').hidden = true; player.hidden = false; paint(); opened = true;
  $$('.reveal').forEach(e => e.classList.remove('reveal'));
  $$('[data-k]').forEach(el => {
    el.contentEditable = 'true'; el.spellcheck = false;
    el.addEventListener('input', () => set(el.dataset.k, el.innerText.replace(/\n$/, '')));
    el.addEventListener('click', e => e.preventDefault());
  });
  document.addEventListener('click', e => { if (e.target.closest('[contenteditable]')) e.preventDefault(); });
  const bar = document.createElement('div'); bar.id = 'editbar';
  bar.innerHTML = '<span>Editing: click any dashed text.</span><button id="save">Download content.js</button><button id="copy">Copy content.js</button><label>Try another song <input type="file" accept="audio/*" id="song"></label>';
  document.body.appendChild(bar);
  const file = () => 'window.WEDDING = ' + JSON.stringify(W, null, 2) + ';\n';
  $('#save').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([file()], { type: 'text/javascript' })); a.download = 'content.js'; a.click(); };
  $('#copy').onclick = e => navigator.clipboard.writeText(file()).then(() => e.target.textContent = 'Copied', () => e.target.textContent = 'Copy not allowed here');
  $('#song').onchange = e => { const f = e.target.files[0]; if (f) { audio.src = URL.createObjectURL(f); wanted = true; play(); } };
}
})();
