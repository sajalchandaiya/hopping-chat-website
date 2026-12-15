/* Hopping Valley: the interactive hero, in 3D. Plain canvas + Web Audio, no
   libraries: a small perspective camera projects a world measured in metres.
   Walk around, message people, use the walkie, send an SOS, take a postcard.
   Drag to turn the camera. Every phone reaches about 100 m (the same number
   the range calculator below uses); the dashed circle shows yours. */
(() => {
'use strict';
const cv = document.getElementById('world');
if (!cv) return;
const cx = cv.getContext('2d');
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ACC = '#FF7A1A', RED = '#E5232F', CREAM = '#ECE9DC';

/* ---------- words ---------- */
const STR = {
  en: {
    q: [['Say hi to someone', 'Tap a person, or press M'],
        ['Reach someone 3+ hops away', 'Walk to the edge of the group, then tap the farthest person'],
        ['Talk on the walkie', 'Hold the Walkie button, or hold V'],
        ['Call for help', 'Press SOS (or H) and watch who comes'],
        ['Take a postcard', 'Tap the camera, or press P']],
    done: 'You get it! Every phone is a tower.', doneH: 'Get the app ↓',
    stats: (n, r, h) => `${n} people · ${r} reachable · longest ${h} hop${h === 1 ? '' : 's'}`,
    noRoute: 'No one in between. Walk closer.',
    replies: ['Got it 👍', 'Hi! 👋', 'On my way', 'Camp is past the bridge', 'No signal here. This works!', 'See you at the gate', 'Saving you some chai'],
    help: 'On my way!', heard: '🔊 Heard you', talking: '🔊 Talking…', you: 'You',
    pcTitle: 'Sent with zero bars', step: 'QUEST',
    scn: { trek: 'Himalayan trek · no network', mela: 'Festival crowd · network jammed', city: 'City blackout · towers down' },
    m: 'm', range: m => `your range · ${m} m`, drag: 'Drag to turn the camera · tap the ground to walk',
    who: (n, h, m) => `${n} · ${h ? `${h} hop${h === 1 ? '' : 's'}` : 'out of reach'} · ${m} m away`,
  },
  hi: {
    q: [['किसी को हाय कहें', 'किसी व्यक्ति पर टैप करें या M दबाएँ'],
        ['3+ हॉप दूर किसी तक पहुँचें', 'ग्रुप के किनारे जाएँ, फिर सबसे दूर वाले पर टैप करें'],
        ['वॉकी पर बोलें', 'वॉकी बटन या V दबाकर रखें'],
        ['मदद बुलाएँ', 'SOS (या H) दबाएँ और देखें कौन आता है'],
        ['पोस्टकार्ड लें', 'कैमरा टैप करें या P दबाएँ']],
    done: 'समझ गए! हर फ़ोन एक टावर है।', doneH: 'ऐप पाएँ ↓',
    stats: (n, r, h) => `${n} लोग · ${r} पहुँच में · सबसे लंबा ${h} हॉप`,
    noRoute: 'बीच में कोई नहीं। पास जाइए।',
    replies: ['मिल गया 👍', 'हाय! 👋', 'आ रहा हूँ', 'कैंप पुल के पार है', 'यहाँ नेटवर्क नहीं, फिर भी चल रहा है!', 'गेट पर मिलते हैं', 'तुम्हारे लिए चाय बचा रहा हूँ'],
    help: 'आ रहा हूँ!', heard: '🔊 सुन लिया', talking: '🔊 बोल रहे हैं…', you: 'आप',
    pcTitle: 'बिना सिग्नल के भेजा', step: 'क्वेस्ट',
    scn: { trek: 'हिमालय ट्रेक · नेटवर्क नहीं', mela: 'मेले की भीड़ · नेटवर्क जाम', city: 'शहर में ब्लैकआउट · टावर बंद' },
    m: 'मी', range: m => `आपकी रेंज · ${m} मी`, drag: 'कैमरा घुमाने के लिए खींचें · चलने के लिए ज़मीन पर टैप करें',
    who: (n, h, m) => `${n} · ${h ? `${h} हॉप` : 'पहुँच से बाहर'} · ${m} मी दूर`,
  },
};
const lang = () => (window.HC && window.HC.lang === 'hi' ? 'hi' : 'en');
const T = k => STR[lang()][k];

/* ---------- state ---------- */
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const NAMES = ['Priya', 'Rohan', 'Meera', 'Kabir', 'Dev', 'Ananya', 'Arjun', 'Isha', 'Vikram', 'Sara', 'Aman', 'Neha', 'Zoya', 'Raghav', 'Tara', 'Kunal', 'Diya', 'Imran', 'Pooja', 'Sameer', 'Leela', 'Nikhil', 'Farah', 'Jas'];
const JACKETS = ['#2E6E8E', '#8E3B46', '#5B7A2E', '#7A5A9E', '#C9A227', '#3E8E7E', '#9E5B2E', '#46608E', '#B5476B', '#6B8E3B'];
const SKINS = ['#C68B59', '#A86B3C', '#8D5524', '#E0AC69', '#B97A4A'];
const HAIR = ['#1B1410', '#2B1D14', '#3A2A1E', '#0E0B09'];
const ORDER = ['hi', 'far', 'walkie', 'sos', 'photo'];

const RANGE = 100;          // metres one phone reaches
const LEN = 820, DZ = 160;  // the walkable valley, in metres
let W = 0, H = 0, dpr = 1, U = 1, F = 1, CY = 0, PH = 13, portrait = false, time = 0, last = 0;
let visible = true, active = false, scene = 'trek', S = null;
let people = [], packets = [], rings = [], bubbles = [], events = [], keys = {};
let walkie = null, sosUntil = 0, hover = null, introDone = false, dragged = false;
const done = new Set();
const cam = { x: 0, z: 0, yaw: 0, pitch: .3, dist: 330, uyaw: 0, upitch: .3 };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- camera ---------- */
let C = { x: 0, y: 0, z: 0 }, FW = { x: 0, y: 0, z: -1 }, RT = { x: 1, y: 0, z: 0 }, UP = { x: 0, y: 1, z: 0 }, HZ = 0;
function camSet() {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  FW = { x: -sy * cp, y: -sp, z: -cy * cp };
  C = { x: cam.x - FW.x * cam.dist, y: -FW.y * cam.dist, z: cam.z - FW.z * cam.dist };
  RT = { x: cy, y: 0, z: -sy };
  UP = { x: RT.y * FW.z - RT.z * FW.y, y: RT.z * FW.x - RT.x * FW.z, z: RT.x * FW.y - RT.y * FW.x };
  HZ = CY - F * Math.tan(cam.pitch); // horizon line on screen
}
/** World point → screen point, with s = pixels per metre there and d = depth. */
function P(x, y, z) {
  const dx = x - C.x, dy = y - C.y, dz = z - C.z;
  const d = dx * FW.x + dy * FW.y + dz * FW.z; if (d < 4) return null;
  const s = F / d;
  return { x: W / 2 + (dx * RT.x + dz * RT.z) * s, y: CY - (dx * UP.x + dy * UP.y + dz * UP.z) * s, s, d };
}
/** Screen point → the ground under it. */
function ground(sx, sy) {
  const a = (sx - W / 2) / F, b = (CY - sy) / F;
  const dx = FW.x + RT.x * a + UP.x * b, dy = FW.y + UP.y * b, dz = FW.z + RT.z * a + UP.z * b;
  if (dy > -1e-3) return null;
  const t = -C.y / dy; return { x: C.x + dx * t, z: C.z + dz * t };
}

function resize() {
  const r = cv.getBoundingClientRect();
  dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  U = clamp(Math.min(H / 860, W / 640), .62, 1.15);
  portrait = W < 700;
  const fov = (portrait ? 50 : 38) * Math.PI / 180;
  F = (H / 2) / Math.tan(fov / 2);
  CY = H * (portrait ? .70 : .72);
  cam.dist = portrait ? 370 : 330;
  PH = portrait ? 22 : 15;
  if (!cam.set) { cam.upitch = portrait ? .36 : .3; cam.set = 1; }
  camSet();
}

/* ---------- colour & light ---------- */
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Flat-shaded colour for a face with normal n at depth d, with distance haze. */
function lit(h, nx, ny, nz, d = 0) {
  const L = S.L, k = S.amb + S.dif * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
  let c = hex(h).map(v => Math.min(255, v * k));
  if (d) c = mixc(c, S.fogC, clamp((d - 350) / 2600, 0, .8));
  return rgb(c);
}
const fog = (h, d) => rgb(mixc(hex(h), S.fogC, clamp((d - 350) / 2600, 0, .8)));
function poly(pts, fill, stroke) {
  const q = []; for (const p of pts) { const v = P(p[0], p[1], p[2]); if (!v) return null; q.push(v); }
  cx.beginPath(); q.forEach((v, i) => i ? cx.lineTo(v.x, v.y) : cx.moveTo(v.x, v.y)); cx.closePath();
  if (fill) { cx.fillStyle = fill; cx.fill(); }
  if (stroke) { cx.strokeStyle = stroke; cx.stroke(); }
  return q;
}
/** A face is drawn only if it looks toward the camera. */
const facing = (cxp, cyp, czp, nx, ny, nz) => (C.x - cxp) * nx + (C.y - cyp) * ny + (C.z - czp) * nz > 0;
function box(x0, z0, x1, z1, y0, y1, col, d, top) {
  const F6 = [
    [[0, 1, 0], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], top || col],
    [[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], col],
    [[0, 0, -1], [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], col],
    [[-1, 0, 0], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], col],
    [[1, 0, 0], [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], col],
  ];
  const vis = [];
  for (const [n, pts, c] of F6) { const p = pts[0]; if (facing(p[0], p[1], p[2], n[0], n[1], n[2])) { poly(pts, lit(c, n[0], n[1], n[2], d)); vis.push(n); } }
  return vis;
}
/** Ground circle (or ellipse) as screen points. */
function gcircle(x, z, r, n = 48) {
  const q = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, v = P(x + Math.cos(a) * r, 0, z + Math.sin(a) * r); if (v) q.push(v); }
  return q;
}
function pathOf(q, close) { cx.beginPath(); q.forEach((v, i) => i ? cx.lineTo(v.x, v.y) : cx.moveTo(v.x, v.y)); if (close) cx.closePath(); }
function shadow(x, z, r, len, a = .3) {
  const L = S.L, m = Math.hypot(L[0], L[2]) || 1, sx = -L[0] / m, sz = -L[2] / m;
  const ox = x + sx * len * .5, oz = z + sz * len * .5, q = [];
  for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, u = Math.cos(t) * (r + len * .5), w = Math.sin(t) * r, v = P(ox + sx * u - sz * w, 0, oz + sz * u + sx * w); if (v) q.push(v); }
  if (q.length < 3) return; cx.fillStyle = `rgba(0,0,0,${a})`; pathOf(q, true); cx.fill();
}
function pill(x, y, text, bg, fg, size = 12) {
  cx.font = `700 ${size * U}px "Space Grotesk",Mukta,sans-serif`;
  const w = cx.measureText(text).width + 14 * U, h = (size + 9) * U;
  cx.fillStyle = bg; rr(x - w / 2, y - h / 2, w, h, h / 2); cx.fill();
  cx.fillStyle = fg; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(text, x, y + .5); cx.textBaseline = 'alphabetic';
}
function rr(x, y, w, h, r) { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h); }

/* ---------- people ---------- */
function populate() {
  const r = rng(scene === 'trek' ? 11 : scene === 'mela' ? 23 : 37);
  const n = scene === 'mela' ? 22 : scene === 'city' ? 14 : 13;
  const you = { me: 1, x: LEN * .3, z: DZ * .62, tx: LEN * .3, tz: DZ * .62, col: ACC, skin: '#B97A4A', hair: '#1B1410', ph: 0, dir: 1, name: 'You', sp: 55, pause: 0, help: 0 };
  people = [you];
  for (let i = 0; i < n; i++) {
    // a few start near you so the mesh shows at once; the rest spread out
    const near = i < 3;
    const x = near ? you.x + (r() - .35) * RANGE * 1.3 : LEN * (.04 + .92 * r());
    const z = near ? clamp(you.z + (r() - .5) * RANGE * .9, 4, DZ) : DZ * (.04 + .92 * r());
    people.push({ x, z, tx: x, tz: z, col: JACKETS[i % JACKETS.length], skin: SKINS[i % SKINS.length], hair: HAIR[i % HAIR.length], ph: r() * 6, dir: r() < .5 ? -1 : 1, name: NAMES[i % NAMES.length], sp: 9 + r() * 9, pause: r() * 4, help: 0, still: scene === 'mela' && r() < .35 });
  }
  cam.x = you.x; cam.z = you.z;
  packets = []; rings = []; bubbles = []; events = []; walkie = null;
}

/* ---------- mesh ---------- */
function bfs() {
  const d = new Map([[people[0], 0]]), prev = new Map(), q = [people[0]];
  while (q.length) {
    const a = q.shift();
    for (const b of people) if (!d.has(b) && dist(a, b) < RANGE) { d.set(b, d.get(a) + 1); prev.set(b, a); q.push(b); }
  }
  return { d, prev };
}
function pathTo(t) {
  const { prev } = bfs(); if (!prev.has(t)) return null;
  const p = [t]; while (p[0] !== people[0]) p.unshift(prev.get(p[0])); return p;
}
const later = (s, fn) => events.push({ at: time + s, fn });
function say(p, text, col, s = 2.6) { bubbles = bubbles.filter(b => b.p !== p); bubbles.push({ p, text, col: col || CREAM, until: time + s, born: time }); }
/** A ripple on the ground (kind 'flash' = a node's range circle that fades). */
function ring(x, z, col, max = 30, life = 1, kind = 'ripple') { rings.push({ x, z, col, max, age: 0, life, kind }); }

function send(t) {
  if (!t || t.me) return;
  const p = pathTo(t);
  if (!p) { say(t, '…', '#8A8F7A', 1.4); say(people[0], T('noRoute'), CREAM, 2.2); tone(220, .18, 'triangle', .05); return; }
  packets.push({ path: p, i: 0, t: 0, kind: 'msg' });
  ring(people[0].x, people[0].z, ACC, RANGE, .9, 'flash');
}
function sendFarthest() {
  const { d } = bfs(); let best = null, bd = 0;
  for (const [p, h] of d) if (h > bd) { bd = h; best = p; }
  if (best) send(best); else { say(people[0], T('noRoute')); tone(220, .18, 'triangle', .05); }
}
function sos() {
  if (sosUntil > time) return;
  sosUntil = time + 9;
  const me = people[0];
  ring(me.x, me.z, RED, 420, 1.6); ring(me.x, me.z, RED, 260, 1.2);
  siren();
  const { d } = bfs(); let maxH = 0;
  for (const [p, h] of d) {
    if (p.me) continue; maxH = Math.max(maxH, h);
    later(h * .45, () => { ring(p.x, p.z, RED, 60); ring(p.x, p.z, RED, RANGE, .8, 'flash'); say(p, T('help'), RED, 3); p.help = time + 8; p.pause = 0; blip(h, 'sawtooth'); });
  }
  if (maxH) later(1.4, () => complete('sos'));
  else say(me, T('noRoute'));
}
function walkieStart() {
  if (walkie) return;
  walkie = { start: time, next: 0 }; say(people[0], T('talking'), ACC, 99); staticOn(true);
  $('aWalk')?.classList.add('live');
}
function walkieEnd() {
  if (!walkie) return;
  const dur = time - walkie.start; walkie = null; staticOn(false);
  $('aWalk')?.classList.remove('live');
  bubbles = bubbles.filter(b => b.p !== people[0]);
  if (dur < .25) return;
  const { d } = bfs(); let any = false;
  for (const [p, h] of d) { if (p.me) continue; any = true; later(h * .3, () => { say(p, `${T('heard')} · 0:0${Math.max(1, Math.round(dur))}`, ACC, 2.4); ring(p.x, p.z, ACC, 30); }); }
  if (any) complete('walkie'); else say(people[0], T('noRoute'));
}

/* ---------- quests ---------- */
function complete(id) {
  if (done.has(id)) return;
  done.add(id);
  const me = people[0];
  for (let i = 0; i < 3; i++) later(i * .12, () => ring(me.x, me.z, ACC, 25 + i * 18, .9));
  tone(660, .1, 'sine', .06); tone(990, .16, 'sine', .05, .1);
  renderQuest();
}
function renderQuest() {
  const q = T('q'), i = ORDER.findIndex(id => !done.has(id));
  $('qBar').style.width = (done.size / ORDER.length * 100) + '%';
  $('qStep').textContent = `${T('step')} ${Math.min(done.size + 1, 5)}/5`;
  const h = $('qH');
  if (i < 0) {
    $('qStep').textContent = `${T('step')} 5/5 ✓`; $('qT').textContent = T('done');
    h.textContent = ''; const a = document.createElement('a'); a.href = '#get'; a.textContent = T('doneH'); h.appendChild(a);
  } else { $('qT').textContent = q[i][0]; h.textContent = q[i][1]; }
}

/* ---------- update ---------- */
function update(dt) {
  const me = people[0];
  // you: keys move relative to where the camera looks, or walk to a tapped point
  const kx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), kf = (keys.u ? 1 : 0) - (keys.d ? 1 : 0);
  let vx = 0, vz = 0;
  if (kx || kf) {
    vx = RT.x * kx - Math.sin(cam.yaw) * kf; vz = RT.z * kx - Math.cos(cam.yaw) * kf;
    me.tx = me.x; me.tz = me.z;
  } else { const dx = me.tx - me.x, dz = me.tz - me.z, m = Math.hypot(dx, dz); if (m > 1.5) { vx = dx / m; vz = dz / m; } }
  if (vx || vz) {
    const m = Math.hypot(vx, vz) || 1;
    me.x += vx / m * me.sp * dt; me.z += vz / m * me.sp * dt; me.vx = vx; me.vz = vz; me.ph += dt * 10; me.moving = true;
  } else me.moving = false;
  me.x = clamp(me.x, 8, LEN - 8); me.z = clamp(me.z, 0, DZ);

  for (const p of people) {
    if (p.me) continue;
    p.moving = false;
    const idx = people.indexOf(p);
    if (p.help > time) { p.tx = me.x + (p.x < me.x ? -1 : 1) * (10 + (idx % 4) * 7); p.tz = clamp(me.z + ((idx % 3) - 1) * 7, 0, DZ); }
    else if (p.pause > 0) { p.pause -= dt; continue; }
    const dx = p.tx - p.x, dz = p.tz - p.z, m = Math.hypot(dx, dz);
    if (m < 1.5) {
      if (p.help > time) continue;
      if (p.still) { p.pause = 3 + Math.random() * 6; continue; }
      p.tx = clamp(p.x + (Math.random() - .5) * 180, 10, LEN - 10);
      p.tz = Math.random() * DZ; p.pause = 1 + Math.random() * (scene === 'mela' ? 6 : 4); continue;
    }
    const sp = p.sp * (p.help > time ? 2.6 : 1) * (reduce ? .5 : 1);
    p.x += dx / m * sp * dt; p.z += dz / m * sp * dt; p.vx = dx; p.vz = dz; p.ph += dt * 8; p.moving = true;
  }

  // camera follows you; drag sets the angle; a slow drift keeps it alive
  const k = Math.min(1, dt * 3);
  cam.x += (me.x - cam.x) * k; cam.z += (me.z - cam.z) * k;
  const drift = reduce ? 0 : Math.sin(time * .08) * .07;
  cam.yaw += (cam.uyaw + drift - cam.yaw) * Math.min(1, dt * 6);
  cam.pitch += (cam.upitch - cam.pitch) * Math.min(1, dt * 6);
  camSet();

  for (let j = packets.length - 1; j >= 0; j--) {
    const pk = packets[j]; pk.t += dt * 1.9;
    if (pk.t >= 1) {
      pk.t = 0; pk.i++;
      const n = pk.path[pk.i]; ring(n.x, n.z, ACC, 22, .7); blip(pk.i);
      if (pk.i >= pk.path.length - 1) {
        packets.splice(j, 1);
        const hops = pk.path.length - 1, r = T('replies');
        later(.25, () => say(n, r[(Math.random() * r.length) | 0], CREAM, 2.8));
        complete('hi'); if (hops >= 3) complete('far');
      } else ring(n.x, n.z, CREAM, RANGE, .9, 'flash'); // the relay's own range
    }
  }
  if (walkie && time >= walkie.next) { walkie.next = time + .42; ring(me.x, me.z, ACC, RANGE, 1.1); }
  for (const r of rings) r.age += dt / r.life;
  rings = rings.filter(r => r.age < 1);
  bubbles = bubbles.filter(b => b.until > time);
  for (let i = events.length - 1; i >= 0; i--) if (events[i].at <= time) { const e = events.splice(i, 1)[0]; e.fn(); }
  if (scene === 'mela' && soundOn && Math.random() < dt * .35) bell();
}

/* ---------- scenery (built once per scene, all in metres) ---------- */
function ridgeLayer(r, z, x0, x1, step, lo, hi, col) {
  const pts = []; for (let x = x0; x <= x1; x += step) pts.push([x, lo + (hi - lo) * Math.pow(r(), 1.4), z]);
  return { z, pts, col };
}
function build(s) {
  const r = rng(s === 'trek' ? 5 : s === 'mela' ? 9 : 13);
  const st = Array.from({ length: 110 }, () => ({ x: r(), y: r(), r: r() < .15 ? 2 : 1, s: 1 + r() * 3, p: r() * 6 }));
  const o = [];
  const sc = {
    stars: st, objs: o, layers: [], tufts: [],
    L: [.45, .62, .64], amb: .55, dif: .62, fogC: [180, 96, 74],
    sky: [[0, '#1E1830'], [.5, '#56304A'], [.82, '#C2553F'], [1, '#FF9A3D']],
    gFar: '#5A4632', gNear: '#1D2117', sun: null,
  };
  for (let i = 0; i < 160; i++) sc.tufts.push({ x: -200 + r() * (LEN + 400), z: -30 + r() * (DZ + 140), h: 1.5 + r() * 2.5 });
  if (s === 'trek') {
    // sunset behind the peaks, light from the left
    sc.L = [-.55, .55, .62]; sc.sun = { x: LEN * .75, y: 520, z: -4200, c: '#FFD9A0', glow: 'rgba(255,190,110,' };
    sc.layers = [
      ridgeLayer(r, -2600, -3200, 4200, 170, 300, 900, '#4C2F47'),
      ridgeLayer(r, -1700, -2600, 3600, 140, 160, 460, '#3A2638'),
      ridgeLayer(r, -900, -1800, 2800, 210, 50, 170, '#2A2722'),
    ];
    sc.layers[0].snow = true;
    for (let x = -500; x < LEN + 500; x += 9 + r() * 22) {
      const z = -30 - r() * 380; o.push({ k: 'tree', x, z, h: 18 + r() * 22 });
    }
    for (let i = 0; i < 14; i++) o.push({ k: 'tree', x: r() * LEN, z: DZ + 30 + r() * 60, h: 16 + r() * 14 });
    [[LEN * .14, '#C25400'], [LEN * .47, '#5B7A2E'], [LEN * .78, '#2E6E8E']].forEach(([x, c]) => o.push({ k: 'tent', x, z: -22, c }));
    for (let x = 120; x < LEN; x += 230 + r() * 120) o.push({ k: 'flags', x, z: -10, w: 70 });
    for (let i = 0; i < 26; i++) o.push({ k: 'rock', x: r() * LEN, z: -15 + r() * (DZ + 40), s: 1.5 + r() * 4 });
    sc.trail = true;
  } else if (s === 'mela') {
    sc.L = [-.3, .8, .5]; sc.amb = .5; sc.dif = .65; sc.fogC = [58, 31, 44];
    sc.sky = [[0, '#0E0C1C'], [.6, '#2A1631'], [1, '#6A2E2C']]; sc.gFar = '#4A3024'; sc.gNear = '#1E1612';
    sc.layers = [ridgeLayer(r, -1800, -2600, 3600, 160, 60, 160, '#24152A')];
    o.push({ k: 'wheel', x: LEN * .55, z: -520, R: 62, hub: 74 });
    const labels = ['CHAI', 'JALEBI', 'CHAAT', 'KULFI', 'PAKODE', 'PANI PURI', 'LASSI', 'BANGLES'];
    for (let x = -120, i = 0; x < LEN + 140; x += 44 + r() * 12, i++) o.push({ k: 'stall', x, z: -34, w: 32 + r() * 6, h: 15 + r() * 4, l: labels[i % labels.length], c: i % 2 ? '#FF7A1A' : '#E5232F' });
    for (let x = -60; x < LEN + 80; x += 70) o.push({ k: 'pole', x, z: -10, h: 26 });
    sc.strings = true;
  } else {
    sc.L = [.5, .7, .5]; sc.amb = .46; sc.dif = .55; sc.fogC = [30, 37, 51];
    sc.sky = [[0, '#080B11'], [.6, '#121825'], [1, '#232B3A']]; sc.gFar = '#232836'; sc.gNear = '#10131A';
    sc.moon = { x: LEN * .9, y: 900, z: -3800 };
    for (let x = -500, i = 0; x < LEN + 600; x += 40 + r() * 50, i++) {
      const far = i % 2, z = far ? -420 - r() * 260 : -70 - r() * 90, w = 30 + r() * 40, d = 24 + r() * 20, h = far ? 70 + r() * 90 : 22 + r() * 40;
      const win = []; for (let y = 5; y < h - 5; y += 6.5) for (let u = .12; u < .9; u += .2) if (r() < .06) win.push([u, y, r() * 6]);
      o.push({ k: 'bldg', x, z, w, d, h, win, c: far ? '#161B26' : '#1B212D' });
    }
    o.push({ k: 'tower', x: LEN * .56, z: -330, h: 120 });
    for (let x = 60; x < LEN; x += 120) o.push({ k: 'lamp', x, z: -8 });
    sc.road = true;
  }
  return sc;
}

/* ---------- drawing: world ---------- */
function drawSky() {
  const g = cx.createLinearGradient(0, 0, 0, Math.max(10, HZ));
  S.sky.forEach(([o, c]) => g.addColorStop(o, c)); cx.fillStyle = g; cx.fillRect(0, 0, W, Math.max(0, HZ) + 2);
  for (const s of S.stars) {
    const y = s.y * HZ * .75; if (y > HZ) continue;
    const x = (((s.x * 2.4 - cam.yaw / Math.PI) % 1) + 1) % 1 * W;
    const tw = reduce ? .7 : .5 + .5 * Math.sin(time * s.s + s.p);
    cx.globalAlpha = tw * (1 - y / Math.max(1, HZ)) * .9; cx.fillStyle = '#fff'; cx.fillRect(x, y, s.r, s.r);
  }
  cx.globalAlpha = 1;
  if (S.sun) { const v = P(S.sun.x, S.sun.y, S.sun.z); if (v) { const r = 54 * U, g2 = cx.createRadialGradient(v.x, v.y, r * .4, v.x, v.y, r * 4.5); g2.addColorStop(0, S.sun.glow + '.55)'); g2.addColorStop(1, S.sun.glow + '0)'); cx.fillStyle = g2; cx.fillRect(0, 0, W, HZ + 40); cx.fillStyle = S.sun.c; cx.beginPath(); cx.arc(v.x, v.y, r, 0, 7); cx.fill(); } }
  if (S.moon) { const v = P(S.moon.x, S.moon.y, S.moon.z); if (v) { const r = 26 * U, g2 = cx.createRadialGradient(v.x, v.y, 8, v.x, v.y, 130 * U); g2.addColorStop(0, 'rgba(230,226,208,.25)'); g2.addColorStop(1, 'rgba(230,226,208,0)'); cx.fillStyle = g2; cx.fillRect(v.x - 140 * U, v.y - 140 * U, 280 * U, 280 * U); cx.fillStyle = '#E8E4D0'; cx.beginPath(); cx.arc(v.x, v.y, r, 0, 7); cx.fill(); cx.fillStyle = '#121825'; cx.beginPath(); cx.arc(v.x + 10 * U, v.y - 6 * U, r * .85, 0, 7); cx.fill(); } }
  // far ridges: real 3D, so they turn with the camera
  for (const l of S.layers) {
    const q = []; for (const [x, y, z] of l.pts) { const v = P(x, y, z); if (v) q.push(v); }
    if (q.length < 2) continue;
    const b0 = P(l.pts[0][0], 0, l.z), b1 = P(l.pts[l.pts.length - 1][0], 0, l.z);
    cx.fillStyle = l.col; cx.beginPath(); cx.moveTo(q[0].x, H); q.forEach(v => cx.lineTo(v.x, v.y)); cx.lineTo(q[q.length - 1].x, H); cx.closePath(); cx.fill();
    if (l.snow) {
      cx.fillStyle = 'rgba(240,220,214,.7)';
      for (let i = 1; i < l.pts.length - 1; i++) { const [x, y, z] = l.pts[i]; if (y > 640 && y > l.pts[i - 1][1] && y > l.pts[i + 1][1]) poly([[x, y, z], [x - 90, y - 110, z], [x - 30, y - 80, z], [x + 20, y - 120, z], [x + 90, y - 105, z]], 'rgba(240,220,214,.7)'); }
    }
    void b0; void b1;
  }
  // haze where the land meets the sky
  const hz = cx.createLinearGradient(0, HZ - 60 * U, 0, HZ + 10); hz.addColorStop(0, rgb(S.fogC, 0)); hz.addColorStop(1, rgb(S.fogC, .35)); cx.fillStyle = hz; cx.fillRect(0, HZ - 60 * U, W, 70 * U);
}
function drawGround() {
  const g = cx.createLinearGradient(0, HZ, 0, H); g.addColorStop(0, S.gFar); g.addColorStop(1, S.gNear);
  cx.fillStyle = g; cx.fillRect(0, Math.max(0, HZ), W, H - Math.max(0, HZ));
  if (S.trail) { // winding trail through the valley
    const a = [], b = []; for (let x = -600; x <= LEN + 600; x += 20) { const z = DZ * .5 + Math.sin(x / 150) * 32, va = P(x, 0, z - 9), vb = P(x, 0, z + 9); if (va && vb) { a.push(va); b.push(vb); } }
    cx.fillStyle = 'rgba(140,110,72,.45)'; pathOf(a.concat(b.reverse()), true); cx.fill();
  }
  if (S.road) {
    const q = [P(-900, 0, 40), P(LEN + 900, 0, 40), P(LEN + 900, 0, 120), P(-900, 0, 120)];
    if (q.every(Boolean)) { cx.fillStyle = 'rgba(60,66,80,.55)'; pathOf(q, true); cx.fill(); }
    cx.fillStyle = 'rgba(150,156,170,.45)';
    for (let x = -600; x < LEN + 600; x += 30) poly([[x, 0, 79], [x + 14, 0, 79], [x + 14, 0, 81], [x, 0, 81]], 'rgba(150,156,170,.45)');
  }
  if (scene === 'mela') for (const ob of S.objs) if (ob.k === 'stall') { const v = P(ob.x + ob.w / 2, 0, ob.z + 18); if (!v || v.x < -300 || v.x > W + 300) continue; const rx = 40 * v.s, g2 = cx.createRadialGradient(v.x, v.y, 2, v.x, v.y, rx); g2.addColorStop(0, 'rgba(255,170,80,.22)'); g2.addColorStop(1, 'rgba(255,170,80,0)'); cx.save(); cx.translate(v.x, v.y); cx.scale(1, .45 + cam.pitch * .6); cx.translate(-v.x, -v.y); cx.fillStyle = g2; cx.beginPath(); cx.arc(v.x, v.y, rx, 0, 7); cx.fill(); cx.restore(); }
  // grass tufts / pebbles give the ground depth
  cx.strokeStyle = scene === 'city' ? 'rgba(120,126,140,.25)' : 'rgba(20,24,14,.55)'; cx.lineCap = 'round';
  for (const t of S.tufts) { const v = P(t.x, 0, t.z); if (!v || v.x < -10 || v.x > W + 10 || v.y < HZ) continue; const h = t.h * v.s, w = Math.max(1, .5 * v.s); cx.lineWidth = w; cx.beginPath(); cx.moveTo(v.x - h * .3, v.y); cx.lineTo(v.x - h * .45, v.y - h); cx.moveTo(v.x, v.y); cx.lineTo(v.x, v.y - h * 1.2); cx.moveTo(v.x + h * .3, v.y); cx.lineTo(v.x + h * .5, v.y - h * .9); cx.stroke(); }
}

function drawObj(ob, v) {
  const d = v.d;
  switch (ob.k) {
    case 'tree': {
      const top = P(ob.x, ob.h, ob.z); if (!top) return;
      const h = v.y - top.y, w = ob.h * .42 * v.s, lx = S.L[0] * RT.x + S.L[2] * RT.z;
      cx.fillStyle = fog('#2A2017', d); cx.fillRect(v.x - w * .07, v.y - h * .2, w * .14, h * .2);
      for (let k = 0; k < 3; k++) {
        const hw = w * (1 - k * .22) * .5, yb = v.y - h * (.15 + k * .25), yt = yb - h * .45;
        cx.fillStyle = lit('#25301C', lx > 0 ? -1 : 1, .3, .3, d); cx.beginPath(); cx.moveTo(v.x, yt); cx.lineTo(v.x - hw, yb); cx.lineTo(v.x, yb + h * .03); cx.fill();
        cx.fillStyle = lit('#25301C', lx > 0 ? 1 : -1, .3, .3, d); cx.beginPath(); cx.moveTo(v.x, yt); cx.lineTo(v.x + hw, yb); cx.lineTo(v.x, yb + h * .03); cx.fill();
      }
      break;
    }
    case 'rock': {
      const s = ob.s; poly([[ob.x - s, 0, ob.z], [ob.x - s * .5, s * .9, ob.z], [ob.x + s * .6, s * .7, ob.z], [ob.x + s, 0, ob.z]], lit('#5A5044', 0, .5, 1, d));
      break;
    }
    case 'tent': {
      const w = 22, dd = 18, h = 15, x0 = ob.x - w / 2, x1 = ob.x + w / 2, z0 = ob.z - dd / 2, z1 = ob.z + dd / 2;
      const glow = P(ob.x + 14, 4, z1 + 4);
      if (glow) { const r = 40 * glow.s, g = cx.createRadialGradient(glow.x, glow.y, 2, glow.x, glow.y, r); g.addColorStop(0, `rgba(255,190,90,${.45 + (reduce ? 0 : Math.sin(time * 7 + ob.x) * .08)})`); g.addColorStop(1, 'rgba(255,190,90,0)'); cx.fillStyle = g; cx.fillRect(glow.x - r, glow.y - r, r * 2, r * 2); }
      const faces = [
        [[-h, w / 2, 0], [[x0, 0, z0], [x0, 0, z1], [ob.x, h, z1], [ob.x, h, z0]]],
        [[h, w / 2, 0], [[x1, 0, z0], [x1, 0, z1], [ob.x, h, z1], [ob.x, h, z0]]],
        [[0, 0, 1], [[x0, 0, z1], [x1, 0, z1], [ob.x, h, z1]]],
        [[0, 0, -1], [[x0, 0, z0], [x1, 0, z0], [ob.x, h, z0]]],
      ];
      for (const [n, pts] of faces) { const m = Math.hypot(...n); if (facing(pts[0][0], pts[0][1], pts[0][2], n[0], n[1], n[2])) poly(pts, lit(ob.c, n[0] / m, n[1] / m, n[2] / m, d)); }
      if (facing(ob.x, 0, z1, 0, 0, 1)) poly([[ob.x - 3, 0, z1 + .1], [ob.x + 3, 0, z1 + .1], [ob.x, h * .55, z1 + .1]], '#1A1206');
      const lamp = P(ob.x + 14, 3, z1 + 3); if (lamp) { cx.fillStyle = '#FFC861'; cx.beginPath(); cx.arc(lamp.x, lamp.y, Math.max(1.5, .9 * lamp.s), 0, 7); cx.fill(); }
      break;
    }
    case 'flags': {
      const a = [ob.x, 0, ob.z], b = [ob.x + ob.w, 0, ob.z - 6], ht = 20, fc = ['#1E6FD9', '#ECE9DC', '#E5232F', '#2E9E57', '#FFB020'];
      cx.strokeStyle = fog('#1C1A17', d); cx.lineWidth = Math.max(1, .5 * v.s);
      for (const p of [a, b]) { const p0 = P(p[0], 0, p[2]), p1 = P(p[0], ht, p[2]); if (p0 && p1) { cx.beginPath(); cx.moveTo(p0.x, p0.y); cx.lineTo(p1.x, p1.y); cx.stroke(); } }
      const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([a[0] + (b[0] - a[0]) * t, ht - Math.sin(t * Math.PI) * 6, a[2] + (b[2] - a[2]) * t]); }
      const sp = pts.map(p => P(...p)); if (sp.some(q => !q)) break;
      cx.lineWidth = 1; pathOf(sp); cx.stroke();
      for (let i = 1; i < 14; i++) { const [x, y, z] = pts[i], wv = reduce ? 0 : Math.sin(time * 4 + i) * .8; poly([[x - 1.6, y, z], [x + 1.6, y, z], [x + wv, y - 4, z + wv]], fog(fc[i % 5], d)); }
      break;
    }
    case 'wheel': {
      const a0 = reduce ? 0 : time * .15, R = ob.R, hy = ob.hub, bulbC = ['#FFC861', '#FF7A1A', '#FF5F6D', '#9BD35A', '#6EC6FF'];
      const hub = P(ob.x, hy, ob.z); if (!hub) break;
      cx.strokeStyle = '#2E2238'; cx.lineWidth = Math.max(1.5, 2 * hub.s);
      for (const sx of [-1, 1]) for (const sz of [-8, 8]) { const f = P(ob.x + sx * R * .65, 0, ob.z + sz), t = P(ob.x, hy, ob.z + sz); if (f && t) { cx.beginPath(); cx.moveTo(f.x, f.y); cx.lineTo(t.x, t.y); cx.stroke(); } }
      cx.strokeStyle = '#4A3450'; cx.lineWidth = Math.max(1, hub.s);
      const rim = []; for (let i = 0; i <= 48; i++) { const a = a0 + i / 48 * Math.PI * 2; rim.push(P(ob.x + Math.cos(a) * R, hy + Math.sin(a) * R, ob.z)); }
      if (rim.every(Boolean)) { pathOf(rim); cx.stroke(); }
      for (let i = 0; i < 12; i++) { const a = a0 + i * Math.PI / 6, e = P(ob.x + Math.cos(a) * R, hy + Math.sin(a) * R, ob.z); if (!e) continue; cx.beginPath(); cx.moveTo(hub.x, hub.y); cx.lineTo(e.x, e.y); cx.stroke(); cx.fillStyle = bulbC[i % 5]; const cs = 7 * e.s; cx.fillRect(e.x - cs, e.y + 1, cs * 2, cs * 1.5); }
      for (let i = 0; i < 36; i++) { const a = a0 + i * Math.PI / 18, e = P(ob.x + Math.cos(a) * R, hy + Math.sin(a) * R, ob.z); if (!e) continue; cx.globalAlpha = reduce ? .9 : .5 + .5 * Math.sin(time * 5 + i); cx.fillStyle = '#FFE2A0'; cx.beginPath(); cx.arc(e.x, e.y, Math.max(1.2, 1.6 * e.s), 0, 7); cx.fill(); }
      cx.globalAlpha = 1; break;
    }
    case 'stall': {
      const x0 = ob.x, x1 = ob.x + ob.w, z0 = ob.z - 12, z1 = ob.z + 6;
      box(x0, z0, x1, z1, 0, ob.h, '#3A2824', d, '#2B1E1C');
      if (facing(x0, 0, z1, 0, 0, 1)) {
        poly([[x0 + 3, 5, z1 + .1], [x1 - 3, 5, z1 + .1], [x1 - 3, 10, z1 + .1], [x0 + 3, 10, z1 + .1]], 'rgba(255,190,110,.75)');
        const n = 7, sw = ob.w / n; // striped awning
        for (let i = 0; i < n; i++) poly([[x0 + i * sw, ob.h + 2, z1 - 2], [x0 + (i + 1) * sw, ob.h + 2, z1 - 2], [x0 + (i + 1) * sw, ob.h - 3, z1 + 6], [x0 + i * sw, ob.h - 3, z1 + 6]], lit(i % 2 ? ob.c : '#F3E3C3', 0, .6, .8, d));
        const lp = P(x0 + ob.w / 2, 2.2, z1 + .2); if (lp && lp.s > .9) { cx.fillStyle = '#F3E3C3'; cx.font = `700 ${Math.min(16, 3 * lp.s)}px "Space Grotesk",sans-serif`; cx.textAlign = 'center'; cx.fillText(ob.l, lp.x, lp.y); }
      }
      break;
    }
    case 'pole': { const t = P(ob.x, ob.h, ob.z); if (!t) break; cx.strokeStyle = fog('#2A2026', d); cx.lineWidth = Math.max(1, .6 * v.s); cx.beginPath(); cx.moveTo(v.x, v.y); cx.lineTo(t.x, t.y); cx.stroke(); break; }
    case 'bldg': {
      const x0 = ob.x, x1 = ob.x + ob.w, z0 = ob.z - ob.d, z1 = ob.z;
      const vis = box(x0, z0, x1, z1, 0, ob.h, ob.c, d);
      for (const n of vis) {
        if (n[1]) continue;
        for (const [u, y, p] of ob.win) {
          cx.globalAlpha = reduce ? .8 : .55 + .35 * Math.sin(time * 6 + p * 3) * Math.sin(time * 2.3 + p);
          let pts;
          if (n[2]) { const x = x0 + u * ob.w, z = n[2] > 0 ? z1 + .1 : z0 - .1; pts = [[x, y, z], [x + 3, y, z], [x + 3, y + 4, z], [x, y + 4, z]]; }
          else { const z = z0 + u * ob.d, x = n[0] > 0 ? x1 + .1 : x0 - .1; pts = [[x, y, z], [x, y, z + 3], [x, y + 4, z + 3], [x, y + 4, z]]; }
          poly(pts, fog('#FFC861', d * .7));
        }
        cx.globalAlpha = 1;
      }
      break;
    }
    case 'tower': {
      const hh = ob.h, legs = [[-14, -14], [14, -14], [14, 14], [-14, 14]], top = 3;
      cx.strokeStyle = fog('#3A4458', d); cx.lineWidth = Math.max(1, .5 * v.s);
      for (let i = 0; i < 4; i++) { const [lx, lz] = legs[i], b = P(ob.x + lx, 0, ob.z + lz), t = P(ob.x + Math.sign(lx) * top, hh, ob.z + Math.sign(lz) * top); if (b && t) { cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(t.x, t.y); cx.stroke(); } }
      for (let k = 1; k < 9; k++) { const f = k / 9, y = hh * f, hw = 14 * (1 - f) + top * f, q = [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw], [-hw, -hw]].map(([a, b]) => P(ob.x + a, y, ob.z + b)); if (q.every(Boolean)) { pathOf(q); cx.stroke(); } }
      const L = P(ob.x, hh + 12, ob.z); if (L) { const blink = reduce || Math.sin(time * 4) > 0; cx.fillStyle = blink ? RED : '#4A1A1E'; if (blink) { cx.shadowColor = RED; cx.shadowBlur = 14; } cx.beginPath(); cx.arc(L.x, L.y, 4 * U, 0, 7); cx.fill(); cx.shadowBlur = 0; }
      const B = P(ob.x, hh * .72, ob.z); if (B) pill(B.x, B.y, '✕ NO SIGNAL', 'rgba(229,35,47,.9)', '#fff', 11);
      break;
    }
    case 'lamp': {
      const t = P(ob.x, 30, ob.z), arm = P(ob.x + 8, 30, ob.z); if (!t || !arm) break;
      cx.strokeStyle = fog('#2A303C', d); cx.lineWidth = Math.max(1, .7 * v.s); cx.beginPath(); cx.moveTo(v.x, v.y); cx.lineTo(t.x, t.y); cx.lineTo(arm.x, arm.y); cx.stroke();
      break;
    }
    case 'person': drawPerson(ob.p, v); break;
  }
}

function drawPerson(p, v) {
  const s = v.s * PH / 58, X = v.x, Y = v.y;
  if (X < -80 || X > W + 80) return;
  const inMesh = p.inMesh, moving = p.moving;
  if (moving && (p.vx || p.vz)) { const sxd = (p.vx || 0) * RT.x + (p.vz || 0) * RT.z; if (Math.abs(sxd) > .05) p.dir = sxd > 0 ? 1 : -1; }
  const sw = moving ? Math.sin(p.ph) : 0, bob = moving ? Math.abs(Math.sin(p.ph)) * 1.6 * s : 0;
  const lx = S.L[0] * RT.x + S.L[2] * RT.z; // light from screen-right if > 0
  cx.strokeStyle = '#1A1C16'; cx.lineWidth = 4.2 * s; cx.lineCap = 'round';
  cx.beginPath(); cx.moveTo(X - 4 * s, Y - 18 * s); cx.lineTo(X - 4 * s + sw * 5 * s, Y - 1); cx.moveTo(X + 4 * s, Y - 18 * s); cx.lineTo(X + 4 * s - sw * 5 * s, Y - 1); cx.stroke();
  cx.fillStyle = 'rgba(0,0,0,.4)'; rr(X - p.dir * 13 * s, Y - 40 * s - bob, 7 * s, 19 * s, 3 * s); cx.fill();
  // jacket and head shaded like rounded solids
  const jc = hex(p.col), g = cx.createLinearGradient(X - 9 * s, 0, X + 9 * s, 0);
  const hi = rgb(jc.map(c => Math.min(255, c * 1.25))), lo = rgb(jc.map(c => c * .55));
  g.addColorStop(0, lx > 0 ? lo : hi); g.addColorStop(.55, p.col); g.addColorStop(1, lx > 0 ? hi : lo);
  cx.fillStyle = g; rr(X - 9 * s, Y - 42 * s - bob, 18 * s, 26 * s, 6 * s); cx.fill();
  const hx = X + (lx > 0 ? 3 : -3) * s, hy = Y - 53 * s - bob, hg = cx.createRadialGradient(hx, hy, 1, X, Y - 50 * s - bob, 9 * s);
  const sk = hex(p.skin); hg.addColorStop(0, rgb(sk.map(c => Math.min(255, c * 1.25)))); hg.addColorStop(1, rgb(sk.map(c => c * .7)));
  cx.fillStyle = hg; cx.beginPath(); cx.arc(X, Y - 50 * s - bob, 8 * s, 0, 7); cx.fill();
  cx.fillStyle = p.hair; cx.beginPath(); cx.arc(X, Y - 51.5 * s - bob, 8.2 * s, Math.PI * 1.02, Math.PI * 1.98); cx.fill();
  // phone in hand, lit when on the mesh
  const px = X + p.dir * 10 * s, py = Y - 30 * s - bob;
  cx.fillStyle = '#0B0C0A'; rr(px - 2.6 * s, py - 4.5 * s, 5.2 * s, 9 * s, 1.4 * s); cx.fill();
  cx.fillStyle = inMesh ? (p.help > time ? RED : ACC) : '#4A5040'; if (inMesh) { cx.shadowColor = cx.fillStyle; cx.shadowBlur = 8; }
  cx.fillRect(px - 1.8 * s, py - 3.6 * s, 3.6 * s, 6.6 * s); cx.shadowBlur = 0;
  p.hand = { x: p.x + p.dir * RT.x * PH * .17, z: p.z + p.dir * RT.z * PH * .17 };
  if (p.me) {
    const ay = Y - 70 * s + (reduce ? 0 : Math.sin(time * 3) * 3);
    cx.fillStyle = ACC; cx.font = `700 ${13 * U}px "Space Grotesk",Mukta,sans-serif`; cx.textAlign = 'center'; cx.fillText(T('you'), X, ay - 8 * U);
    cx.beginPath(); cx.moveTo(X - 5 * U, ay - 4 * U); cx.lineTo(X + 5 * U, ay - 4 * U); cx.lineTo(X, ay + 2 * U); cx.fill();
  }
}

/* ---------- drawing: mesh, labels, fx ---------- */
const HAND = .5; // phone height, as a share of body height
function handPt(p) { const h = p.hand || p; return [h.x, PH * HAND, h.z]; }
/** Points along a 3D arc between two phones (it rises with distance). */
function arc(a, b, n = 16) {
  const A = handPt(a), B = handPt(b), rise = 4 + dist(a, b) * .14, pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, y = A[1] + (B[1] - A[1]) * t + rise * 4 * t * (1 - t); pts.push([A[0] + (B[0] - A[0]) * t, y, A[2] + (B[2] - A[2]) * t]); }
  return pts;
}
function rangeCircle(p, fillA, strokeC, dash, lw = 1.6) {
  const q = gcircle(p.x, p.z, RANGE, 72); if (q.length < 3) return;
  cx.save(); pathOf(q, true);
  if (fillA) { cx.fillStyle = `rgba(255,122,26,${fillA})`; cx.fill(); }
  cx.setLineDash(dash || []); cx.lineDashOffset = reduce ? 0 : -time * 18; cx.strokeStyle = strokeC; cx.lineWidth = lw; cx.stroke(); cx.restore();
}
let hint = 1;
function draw() {
  drawSky(); drawGround();
  const { d, prev } = bfs(), me = people[0];
  for (const p of people) p.inMesh = d.has(p);

  // your range: a 100 m circle on the ground, with its radius marked
  rangeCircle(me, .07, 'rgba(255,122,26,.7)', [8, 9]);
  const e = P(me.x + RT.x * RANGE, 0, me.z + RT.z * RANGE), c0 = P(me.x, 0, me.z);
  if (e && c0) {
    cx.strokeStyle = 'rgba(255,122,26,.85)'; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(c0.x, c0.y); cx.lineTo(e.x, e.y); cx.stroke();
    cx.fillStyle = ACC; cx.beginPath(); cx.arc(e.x, e.y, 3.5, 0, 7); cx.fill();
    pill((c0.x + e.x) / 2, (c0.y + e.y) / 2 + 12 * U, T('range')(RANGE), 'rgba(255,122,26,.92)', '#1A1206', 11.5);
  }
  if (hover && !hover.me) rangeCircle(hover, 0, 'rgba(236,233,220,.55)', [4, 6], 1.2);

  // ripples and relays' range flashes
  for (const r of rings) {
    const rad = r.kind === 'flash' ? r.max : 2 + r.age * r.max, q = gcircle(r.x, r.z, rad, r.kind === 'flash' ? 72 : 40); if (q.length < 3) continue;
    cx.globalAlpha = (1 - r.age) * (r.kind === 'flash' ? .5 : .9); cx.strokeStyle = r.col; cx.lineWidth = r.kind === 'flash' ? 1.4 : 2.5; pathOf(q, true); cx.stroke();
    if (r.kind === 'flash') { cx.fillStyle = r.col; cx.globalAlpha *= .12; cx.fill(); }
  }
  cx.globalAlpha = 1;

  // shadows first, then everything else from far to near
  const items = [];
  for (const ob of S.objs) { const v = P(ob.x + (ob.w && ob.k !== 'flags' ? ob.w / 2 : 0), 0, ob.z); if (v && v.x > -400 && v.x < W + 400) items.push([v.d, ob, P(ob.x, 0, ob.z) || v]); }
  for (const p of people) { const v = P(p.x, 0, p.z); if (v) items.push([v.d, { k: 'person', p }, v]); }
  items.sort((a, b) => b[0] - a[0]);
  for (const [, ob] of items) {
    if (ob.k === 'person') shadow(ob.p.x, ob.p.z, PH * .22, PH * (scene === 'trek' ? .9 : .5), .32);
    else if (ob.k === 'tree') shadow(ob.x, ob.z, ob.h * .2, ob.h * .9, .22);
    else if (ob.k === 'tent') shadow(ob.x, ob.z, 12, 16, .25);
  }
  for (const [, ob, v] of items) drawObj(ob, v);

  // links between phones; the ones messages use are orange, with distances
  cx.save(); cx.lineWidth = 1.6; cx.setLineDash([5, 7]); cx.lineDashOffset = reduce ? 0 : -time * 30;
  const labels = [];
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
    const A = people[i], B = people[j], m = dist(A, B); if (m >= RANGE) continue;
    const pts = arc(A, B).map(p => P(...p)); if (pts.some(q => !q)) continue;
    if (Math.max(pts[0].x, pts[16].x) < -40 || Math.min(pts[0].x, pts[16].x) > W + 40) continue;
    const tree = prev.get(A) === B || prev.get(B) === A, on = d.has(A) && d.has(B);
    cx.strokeStyle = tree ? 'rgba(255,122,26,.85)' : on ? 'rgba(255,122,26,.3)' : 'rgba(236,233,220,.16)';
    pathOf(pts); cx.stroke();
    const len = Math.hypot(pts[16].x - pts[0].x, pts[16].y - pts[0].y);
    if ((tree && len > 46 * U) || hover === A || hover === B) labels.push([pts[8], `${Math.round(m)} ${T('m')}`, tree]);
  }
  cx.restore();
  for (const [p, t, tree] of labels) pill(p.x, p.y - 2, t, tree ? 'rgba(20,23,15,.82)' : 'rgba(20,23,15,.6)', tree ? '#FFB067' : CREAM, 10.5);

  // messages hopping: a glowing ball with a shadow on the ground
  for (const pk of packets) {
    const A = pk.path[pk.i], B = pk.path[pk.i + 1]; if (!B) continue;
    const pts = arc(A, B, 40), k = Math.min(40, Math.floor(pk.t * 40)), [x, y, z] = pts[k];
    const g0 = P(x, 0, z); if (g0) { cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.ellipse(g0.x, g0.y, 2.6 * g0.s, 1.1 * g0.s, 0, 0, 7); cx.fill(); }
    const v = P(x, y, z); if (!v) continue;
    const r = Math.max(4, 2.2 * v.s);
    cx.fillStyle = ACC; cx.shadowColor = ACC; cx.shadowBlur = 16; cx.beginPath(); cx.arc(v.x, v.y, r, 0, 7); cx.fill();
    cx.fillStyle = '#FFF4E8'; cx.beginPath(); cx.arc(v.x - r * .25, v.y - r * .25, r * .4, 0, 7); cx.fill(); cx.shadowBlur = 0;
  }

  // speech bubbles
  for (const b of bubbles) {
    const p = P(b.p.x, PH * 1.18, b.p.z); if (!p || p.x < -200 || p.x > W + 200) continue;
    const pop = Math.min(1, (time - b.born) * 8), fade = Math.min(1, (b.until - time) * 3);
    cx.globalAlpha = fade; cx.font = `600 ${13 * U}px "Space Grotesk",Mukta,sans-serif`;
    const w = cx.measureText(b.text).width + 20 * U, h = 26 * U, x = p.x - w / 2, y = p.y - 14 * U - h * (1 - pop) * .3;
    const dark = b.col === RED || b.col === ACC;
    cx.fillStyle = b.col; rr(x, y, w, h, 9 * U); cx.fill();
    cx.beginPath(); cx.moveTo(p.x - 5 * U, y + h - 1); cx.lineTo(p.x + 5 * U, y + h - 1); cx.lineTo(p.x, y + h + 6 * U); cx.fill();
    cx.fillStyle = dark ? (b.col === RED ? '#fff' : '#1A1206') : '#1C2016'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(b.text, p.x, y + h / 2 + 1); cx.textBaseline = 'alphabetic';
  }
  cx.globalAlpha = 1;

  // who you're pointing at: name, hops, and how far
  if (hover && !hover.me) { const v = P(hover.x, PH * 1.3, hover.z); if (v) pill(v.x, v.y - 4, T('who')(hover.name, d.get(hover) || 0, Math.round(dist(hover, me))), 'rgba(246,239,227,.95)', '#1C2016', 12); }
  if (hint > 0 && introDone) { hint -= 1 / 60 / 9; const v = P(me.x, 0, me.z); if (v) { cx.globalAlpha = Math.min(1, hint * 3); pill(v.x, v.y + 34 * U, T('drag'), 'rgba(20,23,15,.75)', CREAM, 12); cx.globalAlpha = 1; } }
}
/* ---------- sound (off until the visitor turns it on) ---------- */
let ac = null, amb = null, stat = null, soundOn = false;
function noise(brown) { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; } return b; }
function ambient() {
  if (amb) { try { amb.src.stop(); } catch (e) { /* already stopped */ } amb = null; }
  if (!soundOn) return;
  const src = ac.createBufferSource(); src.buffer = noise(true); src.loop = true;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = scene === 'city' ? 160 : scene === 'mela' ? 700 : 420;
  const g = ac.createGain(); g.gain.value = scene === 'mela' ? .05 : .08;
  src.connect(f).connect(g).connect(ac.destination); src.start(); amb = { src };
}
function tone(freq, dur, type = 'sine', vol = .07, delay = 0) {
  if (!soundOn || !ac) return;
  const t0 = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + dur + .05);
}
const blip = (h, type = 'sine') => tone(520 + h * 90, .12, type, type === 'sine' ? .07 : .025);
const siren = () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 660 : 880, .22, 'square', .025, i * .24); };
const bell = () => { const n = [523, 587, 659, 784, 880][(Math.random() * 5) | 0]; tone(n, .9, 'triangle', .025); };
function staticOn(on) {
  if (!soundOn || !ac) return;
  if (on && !stat) { const s = ac.createBufferSource(); s.buffer = noise(false); s.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .8; const g = ac.createGain(); g.gain.value = .025; s.connect(f).connect(g).connect(ac.destination); s.start(); stat = s; tone(1200, .05, 'square', .03); }
  if (!on && stat) { try { stat.stop(); } catch (e) { /* already stopped */ } stat = null; tone(900, .06, 'square', .03); }
}
$('sndBtn')?.addEventListener('click', e => {
  soundOn = !soundOn;
  if (soundOn && !ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac && ac.state === 'suspended') ac.resume();
  e.currentTarget.setAttribute('aria-pressed', soundOn);
  e.currentTarget.querySelector('use').setAttribute('href', soundOn ? '#i-snd' : '#i-mute');
  ambient(); if (soundOn) tone(660, .1);
});

/* ---------- postcard ---------- */
function mark(g, x, y, size) {
  const k = size / 1024 * .98; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-540, -502);
  g.strokeStyle = ACC; g.lineWidth = 36; g.lineCap = 'round';
  g.beginPath(); g.moveTo(300, 660); g.quadraticCurveTo(370, 420, 500, 560); g.stroke();
  g.beginPath(); g.moveTo(526, 548); g.quadraticCurveTo(615, 320, 712, 410); g.stroke();
  g.fillStyle = ACC; g.beginPath(); g.arc(292, 690, 80, 0, 7); g.fill(); g.beginPath(); g.arc(732, 380, 90, 0, 7); g.fill();
  g.fillStyle = CREAM; g.beginPath(); g.arc(512, 566, 62, 0, 7); g.fill();
  g.globalAlpha = .4; g.lineWidth = 26; g.beginPath(); g.arc(732, 380, 146, 0, 7); g.stroke(); g.restore();
}
function postcard() {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 820; const g = c.getContext('2d');
  g.fillStyle = '#F4EEE0'; g.fillRect(0, 0, 1200, 820);
  const iw = 1120, ih = 620; g.save(); g.beginPath(); if (g.roundRect) g.roundRect(40, 40, iw, ih, 18); else g.rect(40, 40, iw, ih); g.clip();
  const s = Math.max(iw / cv.width, ih / cv.height), dw = cv.width * s, dh = cv.height * s;
  g.drawImage(cv, 40 + (iw - dw) / 2, 40 + (ih - dh) / 2, dw, dh); g.restore();
  g.fillStyle = '#1C2016'; g.font = '700 36px "Space Grotesk",Mukta,sans-serif'; g.textAlign = 'left'; g.fillText(T('pcTitle'), 40, 722);
  g.fillStyle = '#626752'; g.font = '500 22px "Space Grotesk",Mukta,sans-serif'; g.fillText(`${T('scn')[scene]} · ${statText}`, 40, 764);
  g.fillStyle = '#1C2016'; g.textAlign = 'right'; g.font = '700 24px "Space Grotesk",sans-serif'; g.fillText('Hopping Chat', 1090, 752);
  g.fillStyle = '#14170F'; g.beginPath(); if (g.roundRect) g.roundRect(1100, 706, 60, 60, 14); else g.rect(1100, 706, 60, 60); g.fill(); mark(g, 1130, 736, 60);
  let url = null; try { url = c.toDataURL('image/png'); } catch (e) { /* tainted canvas: skip */ }
  const fl = $('wFlash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); tone(1500, .05, 'square', .03);
  if (url) { $('pcImg').src = url; $('pcSave').href = url; $('pc').hidden = false; $('pcClose').focus(); }
  complete('photo');
}
$('snap')?.addEventListener('click', postcard);
$('pcClose')?.addEventListener('click', () => { $('pc').hidden = true; $('snap')?.focus(); });
$('pc')?.addEventListener('click', e => { if (e.target.id === 'pc') $('pc').hidden = true; });


/* ---------- input ---------- */
const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
const K2 = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
addEventListener('keydown', e => {
  if (!active || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = K2[e.key];
  if (k) { keys[k] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); return; }
  const c = e.key.toLowerCase();
  if (c === 'q' || c === 'e') { cam.uyaw = clamp(cam.uyaw + (c === 'q' ? -.12 : .12), -1.1, 1.1); hint = 0; return; }
  if (e.repeat) return;
  if (c === 'm') sendFarthest(); else if (c === 'v') walkieStart(); else if (c === 'h') sos(); else if (c === 'p') postcard(); else if (c === 'escape') $('pc').hidden = true;
});
addEventListener('keyup', e => { const k = K2[e.key]; if (k) keys[k] = false; if (e.key.toLowerCase() === 'v') walkieEnd(); });
addEventListener('blur', () => { keys = {}; walkieEnd(); });

function hit(px, py) {
  let best = null, bd = 1e9;
  for (const p of people) {
    if (p.me) continue; const f = P(p.x, 0, p.z), t = P(p.x, PH, p.z); if (!f || !t) continue;
    const w = Math.max(12, (f.y - t.y) * .32);
    if (Math.abs(px - f.x) < w && py > t.y - 6 && py < f.y + 6 && f.d < bd) { bd = f.d; best = p; }
  }
  return best;
}
const pt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
let down = null;
cv.addEventListener('pointerdown', e => { down = { ...pt(e), yaw: cam.uyaw, pitch: cam.upitch, id: e.pointerId }; dragged = false; });
cv.addEventListener('pointermove', e => {
  const p = pt(e);
  if (down && down.id === e.pointerId) {
    const dx = p.x - down.x, dy = p.y - down.y;
    if (!dragged && Math.hypot(dx, dy) > 8) { dragged = true; hint = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } }
    if (dragged) {
      cam.uyaw = clamp(down.yaw + dx * .005, -1.1, 1.1);
      if (e.pointerType === 'mouse') cam.upitch = clamp(down.pitch + dy * .003, .14, .95);
      cv.style.cursor = 'grabbing'; return;
    }
  }
  if (e.pointerType === 'mouse') { hover = hit(p.x, p.y); cv.style.cursor = hover ? 'pointer' : 'grab'; }
});
cv.addEventListener('pointerup', e => {
  const was = down; down = null; cv.style.cursor = 'grab';
  if (!was || dragged) return;
  const p = pt(e), h = hit(p.x, p.y);
  if (h) { send(h); return; }
  const g = ground(p.x, p.y); if (!g) return;
  const me = people[0]; me.tx = clamp(g.x, 8, LEN - 8); me.tz = clamp(g.z, 0, DZ);
  ring(me.tx, me.tz, 'rgba(255,122,26,.8)', 8, .5);
});
cv.addEventListener('pointercancel', () => { down = null; });
cv.addEventListener('pointerleave', () => { if (!down) hover = null; });
$('aMsg')?.addEventListener('click', sendFarthest);
$('aSos')?.addEventListener('click', sos);
const wb = $('aWalk');
if (wb) {
  wb.addEventListener('pointerdown', e => { e.preventDefault(); wb.setPointerCapture(e.pointerId); walkieStart(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => wb.addEventListener(ev, walkieEnd));
  wb.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); walkieStart(); } });
  wb.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') walkieEnd(); });
  wb.addEventListener('contextmenu', e => e.preventDefault());
}
document.querySelectorAll('.w-scenes button').forEach(b => b.addEventListener('click', () => {
  if (scene === b.dataset.scene) return;
  scene = b.dataset.scene;
  document.querySelectorAll('.w-scenes button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
  S = build(scene); populate(); ambient(); introDone = false; intro();
}));

/* ---------- labels that follow the page language ---------- */
let statText = '', statAt = 0;
function stats() {
  const { d } = bfs(); const h = Math.max(0, ...d.values());
  statText = T('stats')(people.length, d.size - 1, h);
  const el = $('wStats'); if (el && el.textContent !== statText) el.textContent = statText;
}
document.addEventListener('hc-lang', () => { renderQuest(); stats(); });

/* ---------- loop ---------- */
function intro() {
  // after a moment, send one message on its own so visitors see the idea
  later(1.4, () => { if (!introDone && !packets.length) { introDone = true; const { d } = bfs(); let best = null, bd = 0; for (const [p, h] of d) if (h > bd) { bd = h; best = p; } if (best) packets.push({ path: pathTo(best), i: 0, t: 0, kind: 'msg' }); } });
}
function frame(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  if (visible && !document.hidden) {
    time += dt; update(dt); draw();
    if (time - statAt > .25) { statAt = time; stats(); }
  }
  requestAnimationFrame(frame);
}
new IntersectionObserver(es => { for (const e of es) { visible = e.isIntersecting; active = e.intersectionRatio > .5; } }, { threshold: [0, .5, 1] }).observe(cv);
addEventListener('resize', resize);
S = build(scene); resize(); populate(); camSet(); renderQuest(); stats(); intro();
cv.style.cursor = 'grab';
requestAnimationFrame(frame);

// for automated checks
window.__world = { get people() { return people; }, get done() { return [...done]; }, cam, send, sos, postcard, sendFarthest, walkieStart, walkieEnd, setTime: t => { time = t; }, hover: p => { hover = p; } };
})();
