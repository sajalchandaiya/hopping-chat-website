/* Hopping Valley: the interactive hero. Plain canvas + Web Audio, no libraries.
   Walk around, message people, use the walkie, send an SOS, take a postcard. */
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

let W = 0, H = 0, dpr = 1, K = 1, WW = 0, GT = 0, GB = 0, R = 0, camX = 0, time = 0, last = 0;
let visible = true, active = false, scene = 'trek', bg = null;
let people = [], packets = [], rings = [], bubbles = [], events = [], keys = {};
let walkie = null, sosUntil = 0, hover = null, introDone = false;
const done = new Set();

const sc = y => (.6 + .7 * (y - GT) / Math.max(1, GB - GT)) * 1.18;
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 2.2);
const phone = p => { const s = sc(p.y) * K; return { x: p.x - camX, y: p.y - 66 * s }; };

function resize() {
  const r = cv.getBoundingClientRect();
  const oldWW = WW, oldGT = GT, oldGB = GB;
  dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  K = Math.max(.62, Math.min(1.15, Math.min(H / 860, W / 640)));
  WW = Math.max(W * 2.2, 2300 * K);
  GT = H * (W < 700 ? .62 : .64); GB = H * (W < 700 ? .79 : .86);
  R = (W < 700 ? 175 : 290) * K;
  if (oldWW && people.length) for (const p of people) {
    p.x *= WW / oldWW; p.tx *= WW / oldWW;
    const f = (p.y - oldGT) / Math.max(1, oldGB - oldGT); p.y = GT + f * (GB - GT); p.ty = p.y;
  }
  bg = build(scene);
}

function populate() {
  const r = rng(scene === 'trek' ? 11 : scene === 'mela' ? 23 : 37);
  const n = scene === 'mela' ? 22 : scene === 'city' ? 14 : 13;
  const yb = f => GT + f * (GB - GT);
  const you = { me: 1, x: WW * .3, y: yb(.7), tx: WW * .3, ty: yb(.7), col: ACC, skin: '#B97A4A', hair: '#1B1410', ph: 0, dir: 1, name: 'You', sp: 150 * K, pause: 0, help: 0 };
  people = [you];
  for (let i = 0; i < n; i++) {
    // a few start near you so the mesh is visible immediately; the rest spread out in clusters
    const near = i < 3;
    const x = near ? you.x + (r() - .3) * R * 1.4 : WW * (.06 + .9 * r());
    const y = yb(.1 + r() * .85);
    people.push({ x, y, tx: x, ty: y, col: JACKETS[i % JACKETS.length], skin: SKINS[i % SKINS.length], hair: HAIR[i % HAIR.length], ph: r() * 6, dir: r() < .5 ? -1 : 1, name: NAMES[i % NAMES.length], sp: (26 + r() * 26) * K, pause: r() * 4, help: 0, still: scene === 'mela' && r() < .35 });
  }
  camX = Math.max(0, Math.min(WW - W, you.x - W / 2));
  packets = []; rings = []; bubbles = []; events = []; walkie = null;
}

/* ---------- mesh ---------- */
function bfs() {
  const d = new Map([[people[0], 0]]), prev = new Map(), q = [people[0]];
  while (q.length) {
    const a = q.shift();
    for (const b of people) if (!d.has(b) && dist(a, b) < R) { d.set(b, d.get(a) + 1); prev.set(b, a); q.push(b); }
  }
  return { d, prev };
}
function pathTo(t) {
  const { prev } = bfs(); if (!prev.has(t)) return null;
  const p = [t]; while (p[0] !== people[0]) p.unshift(prev.get(p[0])); return p;
}
const later = (s, fn) => events.push({ at: time + s, fn });
function say(p, text, col, s = 2.6) { bubbles = bubbles.filter(b => b.p !== p); bubbles.push({ p, text, col: col || CREAM, until: time + s, born: time }); }
function ring(x, y, col, max = 60, life = 1) { rings.push({ x, y, col, max: max * K, age: 0, life }); }

function send(t) {
  if (!t || t.me) return;
  const p = pathTo(t);
  if (!p) { say(t, '…', '#8A8F7A', 1.4); say(people[0], T('noRoute'), CREAM, 2.2); tone(220, .18, 'triangle', .05); return; }
  packets.push({ path: p, i: 0, t: 0, kind: 'msg' });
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
  ring(me.x, me.y - 30 * K, RED, 170, 1.4); ring(me.x, me.y - 30 * K, RED, 110, 1.1);
  siren();
  const { d } = bfs(); let maxH = 0;
  for (const [p, h] of d) {
    if (p.me) continue; maxH = Math.max(maxH, h);
    later(h * .45, () => { ring(p.x, p.y - 30 * K, RED, 70); say(p, T('help'), RED, 3); p.help = time + 8; p.pause = 0; blip(h, 'sawtooth'); });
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
  for (const [p, h] of d) { if (p.me) continue; any = true; later(h * .3, () => { say(p, `${T('heard')} · 0:0${Math.max(1, Math.round(dur))}`, ACC, 2.4); ring(p.x, p.y - 40 * K, ACC, 40); }); }
  if (any) complete('walkie'); else say(people[0], T('noRoute'));
}

/* ---------- quests ---------- */
function complete(id) {
  if (done.has(id)) return;
  done.add(id);
  const me = people[0];
  for (let i = 0; i < 3; i++) later(i * .12, () => ring(me.x, me.y - 40 * K, ACC, 50 + i * 30, .9));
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
  // you: keys, or walk to a tapped point
  let vx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), vy = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
  if (vx || vy) { me.tx = me.x; me.ty = me.y; }
  else { const dx = me.tx - me.x, dy = me.ty - me.y, m = Math.hypot(dx, dy); if (m > 3) { vx = dx / m; vy = dy / m * 2; } }
  const moving = !!(vx || vy);
  if (moving) {
    const m = Math.hypot(vx, vy) || 1;
    me.x += vx / m * me.sp * dt; me.y += vy / m * me.sp * .45 * dt;
    if (vx) me.dir = vx > 0 ? 1 : -1; me.ph += dt * 10;
  }
  me.x = Math.max(30, Math.min(WW - 30, me.x)); me.y = Math.max(GT, Math.min(GB, me.y));

  for (const p of people) {
    if (p.me) continue;
    if (p.help > time) { p.tx = me.x + (p.x < me.x ? -1 : 1) * (40 + (people.indexOf(p) % 4) * 22) * K; p.ty = me.y + ((people.indexOf(p) % 3) - 1) * 14; }
    else if (p.pause > 0) { p.pause -= dt; continue; }
    const dx = p.tx - p.x, dy = p.ty - p.y, m = Math.hypot(dx, dy);
    if (m < 3) {
      if (p.help > time) continue;
      if (p.still) { p.pause = 3 + Math.random() * 6; continue; }
      p.tx = Math.max(40, Math.min(WW - 40, p.x + (Math.random() - .5) * 520 * K));
      p.ty = GT + Math.random() * (GB - GT); p.pause = 1 + Math.random() * (scene === 'mela' ? 6 : 4); continue;
    }
    const sp = p.sp * (p.help > time ? 2.4 : 1) * (reduce ? .5 : 1);
    p.x += dx / m * sp * dt; p.y += dy / m * sp * .5 * dt; p.dir = dx > 0 ? 1 : -1; p.ph += dt * 8;
  }

  const target = Math.max(0, Math.min(WW - W, me.x - W / 2));
  camX += (target - camX) * Math.min(1, dt * 3.5);

  for (let k = packets.length - 1; k >= 0; k--) {
    const pk = packets[k]; pk.t += dt * 2.7;
    if (pk.t >= 1) {
      pk.t = 0; pk.i++;
      const n = pk.path[pk.i]; ring(n.x, n.y - 66 * sc(n.y) * K, ACC, 34, .7); blip(pk.i);
      if (pk.i >= pk.path.length - 1) {
        packets.splice(k, 1);
        const hops = pk.path.length - 1, r = T('replies');
        later(.25, () => say(n, r[(Math.random() * r.length) | 0], CREAM, 2.8));
        complete('hi'); if (hops >= 3) complete('far');
      }
    }
  }
  if (walkie && time >= walkie.next) { walkie.next = time + .42; ring(me.x, me.y - 40 * K, ACC, 120, 1.1); }
  for (const r of rings) r.age += dt / r.life;
  rings = rings.filter(r => r.age < 1);
  bubbles = bubbles.filter(b => b.until > time);
  for (let i = events.length - 1; i >= 0; i--) if (events[i].at <= time) { const e = events.splice(i, 1)[0]; e.fn(); }
  if (scene === 'mela' && soundOn && Math.random() < dt * .35) bell();
}

/* ---------- drawing: scenery ---------- */
function ridge(r, len, base, amp, step) { const a = []; for (let x = -step; x <= len + step * 2; x += step) a.push([x, base - amp * (.3 + .7 * r())]); return a; }
function fillRidge(pts, off, col, smooth) {
  cx.fillStyle = col; cx.beginPath(); cx.moveTo(pts[0][0] - off, H);
  if (smooth) { cx.lineTo(pts[0][0] - off, pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2 - off, my = (pts[i][1] + pts[i + 1][1]) / 2; cx.quadraticCurveTo(pts[i][0] - off, pts[i][1], mx, my); } }
  else for (const [x, y] of pts) cx.lineTo(x - off, y);
  cx.lineTo(pts[pts.length - 1][0] - off, H); cx.closePath(); cx.fill();
}
const lenFor = f => W + (WW - W) * f + 300;
function skyGrad(stops) { const g = cx.createLinearGradient(0, 0, 0, GT); stops.forEach(([o, c]) => g.addColorStop(o, c)); cx.fillStyle = g; cx.fillRect(0, 0, W, GT + 4); }
function stars(list, maxY) { for (const s of list) { const tw = reduce ? .7 : .5 + .5 * Math.sin(time * s.s + s.p); cx.globalAlpha = tw * (1 - s.y / maxY) * .9; cx.fillStyle = '#fff'; cx.fillRect(((s.x - camX * .04) % W + W) % W, s.y, s.r, s.r); } cx.globalAlpha = 1; }
function groundFill(a, b) { const g = cx.createLinearGradient(0, GT - 8, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); cx.fillStyle = g; cx.fillRect(0, GT - 8, W, H - GT + 8); }

function build(s) {
  const r = rng(s === 'trek' ? 5 : s === 'mela' ? 9 : 13);
  const st = Array.from({ length: 90 }, () => ({ x: r() * W, y: r() * GT * .7, r: r() < .15 ? 2 : 1, s: 1 + r() * 3, p: r() * 6 }));
  if (s === 'trek') {
    const far = ridge(r, lenFor(.15), H * .5, H * .26, 150 * K);
    const far2 = ridge(r, lenFor(.25), H * .56, H * .16, 120 * K);
    const mid = ridge(r, lenFor(.45), H * .62, H * .09, 240 * K);
    const trees = []; for (let x = 0; x < lenFor(.75); x += (16 + r() * 30) * K) trees.push({ x, h: (34 + r() * 46) * K, w: .5 + r() * .25 });
    const flags = []; for (let x = 300 * K; x < lenFor(.55); x += (650 + r() * 400) * K) flags.push(x);
    const tents = [WW * .14, WW * .47, WW * .78].map((x, i) => ({ x, c: ['#C25400', '#5B7A2E', '#2E6E8E'][i] }));
    const grass = []; for (let x = 0; x < lenFor(1.25); x += (40 + r() * 90) * K) grass.push({ x, h: (10 + r() * 22) * K });
    return {
      back() {
        skyGrad([[0, '#1E1830'], [.42, '#56304A'], [.75, '#C2553F'], [1, '#FF9A3D']]);
        stars(st, GT * .55);
        const sx = W * (W < 760 ? .78 : .72) - camX * .05, sy = H * .40, sr = 46 * K;
        const g = cx.createRadialGradient(sx, sy, sr * .4, sx, sy, sr * 4); g.addColorStop(0, 'rgba(255,190,110,.55)'); g.addColorStop(1, 'rgba(255,190,110,0)');
        cx.fillStyle = g; cx.fillRect(0, 0, W, GT); cx.fillStyle = '#FFD9A0'; cx.beginPath(); cx.arc(sx, sy, sr, 0, 7); cx.fill();
        fillRidge(far, camX * .15, '#4C2F47');
        cx.fillStyle = 'rgba(240,220,214,.75)';
        for (let i = 1; i < far.length - 1; i++) { const [x, y] = far[i]; if (y < far[i - 1][1] && y < far[i + 1][1] && y < H * .4) { const X = x - camX * .15, d = 26 * K; cx.beginPath(); cx.moveTo(X, y); cx.lineTo(X - d, y + d * .8); cx.lineTo(X - d * .3, y + d * .6); cx.lineTo(X + d * .2, y + d * .85); cx.lineTo(X + d, y + d * .8); cx.closePath(); cx.fill(); } }
        fillRidge(far2, camX * .25, '#3A2638');
        const hz = cx.createLinearGradient(0, H * .45, 0, H * .64); hz.addColorStop(0, 'rgba(255,140,80,0)'); hz.addColorStop(1, 'rgba(255,140,80,.18)'); cx.fillStyle = hz; cx.fillRect(0, H * .45, W, H * .2);
        fillRidge(mid, camX * .45, '#2A2722', true);
        // prayer flags
        const fc = ['#1E6FD9', '#ECE9DC', '#E5232F', '#2E9E57', '#FFB020'];
        for (const fx0 of flags) {
          const x0 = fx0 - camX * .55, x1 = x0 + 260 * K, y0 = H * .56, y1 = H * .53; if (x1 < -20 || x0 > W + 20) continue;
          cx.strokeStyle = '#1C1A17'; cx.lineWidth = 3 * K; cx.beginPath(); cx.moveTo(x0, y0 + 60 * K); cx.lineTo(x0, y0); cx.moveTo(x1, y1 + 60 * K); cx.lineTo(x1, y1); cx.stroke();
          cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x0, y0); cx.quadraticCurveTo((x0 + x1) / 2, y0 + 30 * K, x1, y1); cx.stroke();
          for (let i = 1; i < 12; i++) { const t = i / 12, x = x0 + (x1 - x0) * t, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 30 * K) + t * t * y1, wv = reduce ? 0 : Math.sin(time * 4 + i) * 2 * K; cx.fillStyle = fc[i % 5]; cx.beginPath(); cx.moveTo(x - 6 * K, y); cx.lineTo(x + 6 * K, y); cx.lineTo(x + wv, y + 14 * K); cx.fill(); }
        }
        for (const t of trees) { const X = t.x - camX * .75; if (X < -40 || X > W + 40) continue; const y = GT + 2; cx.fillStyle = '#1B1F16'; for (let k = 0; k < 3; k++) { const hw = t.h * t.w * (1 - k * .22) * .5, top = y - t.h * (.45 + k * .28); cx.beginPath(); cx.moveTo(X, top - t.h * .25); cx.lineTo(X - hw, top + t.h * .3); cx.lineTo(X + hw, top + t.h * .3); cx.fill(); } }
        groundFill('#3D3424', '#1F2318');
        cx.fillStyle = 'rgba(120,96,64,.45)'; cx.beginPath();
        for (let x = 0; x <= W; x += 20) { const y = GT + (GB - GT) * .52 + Math.sin((x + camX) / 260) * 14 * K; x ? cx.lineTo(x, y - 16 * K) : cx.moveTo(x, y - 16 * K); }
        for (let x = W; x >= 0; x -= 20) { const y = GT + (GB - GT) * .52 + Math.sin((x + camX) / 260) * 14 * K; cx.lineTo(x, y + 22 * K); }
        cx.fill();
        for (const t of tents) { const X = t.x - camX, y = GT + (GB - GT) * .12, w = 70 * K, h = 52 * K; if (X < -90 || X > W + 90) continue;
          const lg = cx.createRadialGradient(X + w * .7, y - 8 * K, 2, X + w * .7, y - 8 * K, 70 * K); lg.addColorStop(0, `rgba(255,190,90,${.45 + (reduce ? 0 : Math.sin(time * 7 + X) * .08)})`); lg.addColorStop(1, 'rgba(255,190,90,0)'); cx.fillStyle = lg; cx.fillRect(X - 80 * K, y - 90 * K, 200 * K, 140 * K);
          cx.fillStyle = t.c; cx.beginPath(); cx.moveTo(X - w / 2, y); cx.lineTo(X, y - h); cx.lineTo(X + w / 2, y); cx.fill();
          cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.moveTo(X, y - h); cx.lineTo(X + w / 2, y); cx.lineTo(X + w * .1, y); cx.fill();
          cx.fillStyle = '#1A1206'; cx.beginPath(); cx.moveTo(X - 8 * K, y); cx.lineTo(X, y - h * .55); cx.lineTo(X + 8 * K, y); cx.fill();
          cx.fillStyle = '#FFC861'; cx.beginPath(); cx.arc(X + w * .7, y - 10 * K, 4 * K, 0, 7); cx.fill(); }
      },
      front() { cx.fillStyle = '#12150D'; for (const g of grass) { const X = g.x - camX * 1.25; if (X < -30 || X > W + 30) continue; const y = H + 2; cx.beginPath(); cx.moveTo(X - 10 * K, y); cx.quadraticCurveTo(X - 6 * K, y - g.h, X - 12 * K, y - g.h * 1.4); cx.quadraticCurveTo(X, y - g.h * .7, X + 2 * K, y - g.h * 1.6); cx.quadraticCurveTo(X + 4 * K, y - g.h * .6, X + 14 * K, y - g.h * 1.2); cx.quadraticCurveTo(X + 8 * K, y - g.h * .4, X + 10 * K, y); cx.fill(); } },
    };
  }
  if (s === 'mela') {
    const stalls = []; const labels = ['CHAI', 'JALEBI', 'CHAAT', 'KULFI', 'PAKODE', 'PANI PURI', 'LASSI', 'BANGLES'];
    for (let x = 40 * K, i = 0; x < lenFor(.78); x += (180 + r() * 60) * K, i++) stalls.push({ x, w: (130 + r() * 30) * K, h: (82 + r() * 20) * K, l: labels[i % labels.length], c: i % 2 ? '#FF7A1A' : '#E5232F' });
    const strings = []; for (let x = 0; x < lenFor(.9); x += 300 * K) strings.push({ x, y: H * (.24 + r() * .1), sag: (30 + r() * 30) * K });
    const bulbC = ['#FFC861', '#FF7A1A', '#FF5F6D', '#9BD35A', '#6EC6FF'];
    const wheelX = lenFor(.45) * .5;
    return {
      back() {
        skyGrad([[0, '#0E0C1C'], [.55, '#2A1631'], [1, '#6A2E2C']]);
        stars(st, GT * .5);
        // ferris wheel
        const X = wheelX - camX * .45, Y = H * .37, RR = 130 * K, a0 = reduce ? 0 : time * .18;
        cx.strokeStyle = '#2E2238'; cx.lineWidth = 6 * K; cx.beginPath(); cx.moveTo(X - RR * .6, GT); cx.lineTo(X, Y); cx.lineTo(X + RR * .6, GT); cx.stroke();
        cx.strokeStyle = '#4A3450'; cx.lineWidth = 2 * K; cx.beginPath(); cx.arc(X, Y, RR, 0, 7); cx.stroke(); cx.beginPath(); cx.arc(X, Y, RR * .55, 0, 7); cx.stroke();
        for (let i = 0; i < 12; i++) { const a = a0 + i * Math.PI / 6, ex = X + Math.cos(a) * RR, ey = Y + Math.sin(a) * RR; cx.strokeStyle = '#4A3450'; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(ex, ey); cx.stroke();
          cx.fillStyle = bulbC[i % 5]; cx.fillRect(ex - 9 * K, ey + 2 * K, 18 * K, 14 * K); }
        for (let i = 0; i < 36; i++) { const a = a0 + i * Math.PI / 18; cx.globalAlpha = reduce ? .9 : .5 + .5 * Math.sin(time * 5 + i); cx.fillStyle = '#FFE2A0'; cx.beginPath(); cx.arc(X + Math.cos(a) * RR, Y + Math.sin(a) * RR, 2.4 * K, 0, 7); cx.fill(); }
        cx.globalAlpha = 1;
        // stalls
        for (const t of stalls) {
          const x = t.x - camX * .78, y = GT + 2; if (x + t.w < -20 || x > W + 20) continue;
          const lg = cx.createRadialGradient(x + t.w / 2, y - t.h * .35, 4, x + t.w / 2, y - t.h * .35, t.w); lg.addColorStop(0, 'rgba(255,180,90,.35)'); lg.addColorStop(1, 'rgba(255,180,90,0)'); cx.fillStyle = lg; cx.fillRect(x - t.w * .5, y - t.h * 1.4, t.w * 2, t.h * 2);
          cx.fillStyle = '#2B1E1C'; cx.fillRect(x, y - t.h, t.w, t.h);
          cx.fillStyle = 'rgba(255,190,110,.55)'; cx.fillRect(x + 8 * K, y - t.h * .62, t.w - 16 * K, t.h * .3);
          const n = 7, sw = t.w / n; for (let i = 0; i < n; i++) { cx.fillStyle = i % 2 ? t.c : '#F3E3C3'; cx.beginPath(); cx.moveTo(x + i * sw, y - t.h - 14 * K); cx.lineTo(x + (i + 1) * sw, y - t.h - 14 * K); cx.lineTo(x + (i + 1) * sw, y - t.h + 4 * K); cx.quadraticCurveTo(x + (i + .5) * sw, y - t.h + 14 * K, x + i * sw, y - t.h + 4 * K); cx.fill(); }
          cx.fillStyle = '#F3E3C3'; cx.font = `700 ${11 * K}px "Space Grotesk",sans-serif`; cx.textAlign = 'center'; cx.fillText(t.l, x + t.w / 2, y - t.h * .18);
        }
        groundFill('#3B2A20', '#1E1612');
        for (const t of stalls) { const x = t.x - camX + t.w / 2; if (x < -200 || x > W + 200) continue; }
      },
      front() {
        for (const s0 of strings) {
          const x0 = s0.x - camX * .9, x1 = x0 + 300 * K; if (x1 < -10 || x0 > W + 10) continue;
          cx.strokeStyle = 'rgba(30,20,30,.9)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(x0, s0.y); cx.quadraticCurveTo((x0 + x1) / 2, s0.y + s0.sag * 2, x1, s0.y); cx.stroke();
          for (let i = 1; i < 14; i++) { const t = i / 14, x = x0 + (x1 - x0) * t, y = s0.y + 2 * (1 - t) * t * s0.sag * 2; const c = bulbC[(i + (s0.x | 0)) % 5], tw = reduce ? 1 : .55 + .45 * Math.sin(time * 3 + i * 1.7 + s0.x);
            cx.globalAlpha = tw; cx.fillStyle = c; cx.shadowColor = c; cx.shadowBlur = 10; cx.beginPath(); cx.arc(x, y + 4, 3.2 * K, 0, 7); cx.fill(); }
          cx.shadowBlur = 0; cx.globalAlpha = 1;
        }
      },
    };
  }
  // city blackout
  const mk = (f, minH, maxH, col, lit) => { const a = []; for (let x = -40; x < lenFor(f); x += (50 + r() * 110) * K) { const w = (50 + r() * 100) * K, h = H * (minH + r() * (maxH - minH)), win = []; for (let wy = 14 * K; wy < h - 14 * K; wy += 18 * K) for (let wx = 10 * K; wx < w - 12 * K; wx += 16 * K) if (r() < lit) win.push([wx, wy, r() * 6]); a.push({ x, w, h, win, col }); } return a; };
  const farB = mk(.3, .12, .3, '#161B26', .05), nearB = mk(.7, .06, .18, '#0E1219', .03);
  const towerX = lenFor(.5) * .55;
  const lamps = []; for (let x = 120 * K; x < lenFor(1); x += 420 * K) lamps.push(x);
  const drawB = (list, f) => { for (const b of list) { const x = b.x - camX * f; if (x + b.w < -10 || x > W + 10) continue; cx.fillStyle = b.col; cx.fillRect(x, GT - b.h, b.w, b.h + 4);
    for (const [wx, wy, p] of b.win) { cx.globalAlpha = reduce ? .8 : .55 + .35 * Math.sin(time * 6 + p * 3) * Math.sin(time * 2.3 + p); cx.fillStyle = '#FFC861'; cx.fillRect(x + wx, GT - b.h + wy, 7 * K, 9 * K); } cx.globalAlpha = 1; } };
  return {
    back() {
      skyGrad([[0, '#080B11'], [.6, '#121825'], [1, '#232B3A']]);
      stars(st, GT * .6);
      const mx = W * .86 - camX * .03, my = H * (W < 760 ? .33 : .3); const mg = cx.createRadialGradient(mx, my, 10, mx, my, 120 * K); mg.addColorStop(0, 'rgba(230,226,208,.25)'); mg.addColorStop(1, 'rgba(230,226,208,0)'); cx.fillStyle = mg; cx.fillRect(mx - 130 * K, my - 130 * K, 260 * K, 260 * K);
      cx.fillStyle = '#E8E4D0'; cx.beginPath(); cx.arc(mx, my, 26 * K, 0, 7); cx.fill(); cx.fillStyle = '#121825'; cx.beginPath(); cx.arc(mx + 10 * K, my - 6 * K, 22 * K, 0, 7); cx.fill();
      drawB(farB, .3);
      // the dead tower
      const X = towerX - camX * .5, top = GT - H * .44, base = GT;
      cx.strokeStyle = '#2A3242'; cx.lineWidth = 2.4 * K; cx.beginPath(); cx.moveTo(X - 34 * K, base); cx.lineTo(X - 6 * K, top); cx.lineTo(X + 6 * K, top); cx.lineTo(X + 34 * K, base); cx.stroke();
      for (let i = 1; i < 8; i++) { const t = i / 8, y = base - (base - top) * t, hw = 34 * K * (1 - t) + 6 * K * t; cx.beginPath(); cx.moveTo(X - hw, y); cx.lineTo(X + hw, y); cx.stroke(); }
      cx.fillStyle = '#2A3242'; cx.fillRect(X - 14 * K, top - 18 * K, 6 * K, 18 * K); cx.fillRect(X + 8 * K, top - 22 * K, 6 * K, 22 * K);
      const blink = reduce || Math.sin(time * 4) > 0; cx.fillStyle = blink ? RED : '#4A1A1E'; if (blink) { cx.shadowColor = RED; cx.shadowBlur = 14; } cx.beginPath(); cx.arc(X, top - 26 * K, 4 * K, 0, 7); cx.fill(); cx.shadowBlur = 0;
      cx.fillStyle = 'rgba(229,35,47,.9)'; const bw = 92 * K, bx = X - bw / 2, by = top + 26 * K; cx.beginPath(); cx.roundRect ? cx.roundRect(bx, by, bw, 20 * K, 6 * K) : cx.rect(bx, by, bw, 20 * K); cx.fill();
      cx.fillStyle = '#fff'; cx.font = `700 ${11 * K}px "Space Grotesk",sans-serif`; cx.textAlign = 'center'; cx.fillText('✕ NO SIGNAL', X, by + 14 * K);
      drawB(nearB, .7);
      groundFill('#1C2029', '#10131A');
      cx.fillStyle = 'rgba(120,126,140,.35)'; const ly = GT + (GB - GT) * .5; for (let x = -((camX) % (90 * K)); x < W; x += 90 * K) cx.fillRect(x, ly, 44 * K, 4 * K);
      for (const lx of lamps) { const x = lx - camX; if (x < -20 || x > W + 20) continue; cx.fillStyle = '#2A303C'; cx.fillRect(x, GT - 80 * K, 4 * K, 84 * K); cx.fillRect(x, GT - 80 * K, 22 * K, 4 * K); cx.fillStyle = '#3A4150'; cx.fillRect(x + 16 * K, GT - 78 * K, 10 * K, 5 * K); }
    },
    front() {},
  };
}

/* ---------- drawing: people, mesh, fx ---------- */
function rr(x, y, w, h, r) { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h); }
function drawPerson(p, inMesh) {
  const s = sc(p.y) * K, X = p.x - camX, Y = p.y;
  if (X < -60 || X > W + 60) return;
  const moving = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 3 || (p.me && (keys.l || keys.r || keys.u || keys.d));
  const sw = moving ? Math.sin(p.ph) : 0, bob = moving ? Math.abs(Math.sin(p.ph)) * 1.6 * s : 0;
  cx.fillStyle = 'rgba(0,0,0,.32)'; cx.beginPath(); cx.ellipse(X, Y, 13 * s, 4 * s, 0, 0, 7); cx.fill();
  cx.strokeStyle = '#1A1C16'; cx.lineWidth = 4.2 * s; cx.lineCap = 'round';
  cx.beginPath(); cx.moveTo(X - 4 * s, Y - 18 * s); cx.lineTo(X - 4 * s + sw * 5 * s, Y - 1); cx.moveTo(X + 4 * s, Y - 18 * s); cx.lineTo(X + 4 * s - sw * 5 * s, Y - 1); cx.stroke();
  cx.fillStyle = 'rgba(0,0,0,.35)'; rr(X - p.dir * 13 * s, Y - 40 * s - bob, 7 * s, 19 * s, 3 * s); cx.fill();
  cx.fillStyle = p.col; rr(X - 9 * s, Y - 42 * s - bob, 18 * s, 26 * s, 6 * s); cx.fill();
  cx.fillStyle = p.skin; cx.beginPath(); cx.arc(X, Y - 50 * s - bob, 8 * s, 0, 7); cx.fill();
  cx.fillStyle = p.hair; cx.beginPath(); cx.arc(X, Y - 51.5 * s - bob, 8.2 * s, Math.PI * 1.02, Math.PI * 1.98); cx.fill();
  // phone in hand, screen lit when on the mesh
  const hx = X + p.dir * 10 * s, hy = Y - 30 * s - bob;
  cx.fillStyle = '#0B0C0A'; rr(hx - 2.6 * s, hy - 4.5 * s, 5.2 * s, 9 * s, 1.4 * s); cx.fill();
  cx.fillStyle = inMesh ? (p.help > time ? RED : ACC) : '#4A5040'; if (inMesh) { cx.shadowColor = cx.fillStyle; cx.shadowBlur = 8; }
  cx.fillRect(hx - 1.8 * s, hy - 3.6 * s, 3.6 * s, 6.6 * s); cx.shadowBlur = 0;
  if (p.me) {
    const ay = Y - 70 * s + (reduce ? 0 : Math.sin(time * 3) * 3);
    cx.fillStyle = ACC; cx.font = `700 ${13 * K}px "Space Grotesk",Mukta,sans-serif`; cx.textAlign = 'center'; cx.fillText(T('you'), X, ay - 8 * K);
    cx.beginPath(); cx.moveTo(X - 5 * K, ay - 4 * K); cx.lineTo(X + 5 * K, ay - 4 * K); cx.lineTo(X, ay + 2 * K); cx.fill();
  } else if (hover === p) {
    cx.fillStyle = 'rgba(246,239,227,.92)'; cx.font = `600 ${12 * K}px "Space Grotesk",sans-serif`; cx.textAlign = 'center'; cx.fillText(p.name, X, Y - 66 * s);
  }
}
function curve(a, b) { return { c: { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 28 * K } }; }
function draw() {
  bg.back();
  const { d } = bfs(), me = people[0];
  // your range on the ground
  const X = me.x - camX;
  cx.save(); cx.setLineDash([6, 8]); cx.lineDashOffset = reduce ? 0 : -time * 18;
  cx.strokeStyle = 'rgba(255,122,26,.55)'; cx.fillStyle = 'rgba(255,122,26,.06)'; cx.lineWidth = 1.6;
  cx.beginPath(); cx.ellipse(X, me.y, R, R / 2.2, 0, 0, 7); cx.fill(); cx.stroke(); cx.restore();
  // people back-to-front
  const order = [...people].sort((a, b) => a.y - b.y);
  for (const p of order) drawPerson(p, d.has(p));
  // links between phones
  cx.save(); cx.lineWidth = 1.6; cx.setLineDash([5, 7]); cx.lineDashOffset = reduce ? 0 : -time * 30;
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
    const A = people[i], B = people[j]; if (dist(A, B) >= R) continue;
    const a = phone(A), b = phone(B); if (Math.max(a.x, b.x) < -40 || Math.min(a.x, b.x) > W + 40) continue;
    const on = d.has(A) && d.has(B); cx.strokeStyle = on ? 'rgba(255,122,26,.6)' : 'rgba(236,233,220,.16)';
    const { c } = curve(a, b); cx.beginPath(); cx.moveTo(a.x, a.y); cx.quadraticCurveTo(c.x, c.y, b.x, b.y); cx.stroke();
  }
  cx.restore();
  // packets
  for (const pk of packets) {
    const a = phone(pk.path[pk.i]), b = phone(pk.path[pk.i + 1]); if (!b) continue;
    const { c } = curve(a, b), t = pk.t, x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x, y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y;
    cx.fillStyle = ACC; cx.shadowColor = ACC; cx.shadowBlur = 16; cx.beginPath(); cx.arc(x, y, 5.5 * K, 0, 7); cx.fill();
    cx.fillStyle = '#FFF4E8'; cx.beginPath(); cx.arc(x, y, 2.2 * K, 0, 7); cx.fill(); cx.shadowBlur = 0;
  }
  for (const r of rings) { cx.strokeStyle = r.col; cx.globalAlpha = (1 - r.age) * .9; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(r.x - camX, r.y, 8 + r.age * r.max, 0, 7); cx.stroke(); }
  cx.globalAlpha = 1;
  // speech bubbles
  for (const b of bubbles) {
    const p = phone(b.p); if (p.x < -200 || p.x > W + 200) continue;
    const pop = Math.min(1, (time - b.born) * 8), fade = Math.min(1, (b.until - time) * 3);
    cx.globalAlpha = fade; cx.font = `600 ${13 * K}px "Space Grotesk",Mukta,sans-serif`;
    const w = cx.measureText(b.text).width + 20 * K, h = 26 * K, x = p.x - w / 2, y = p.y - 34 * K - h * (1 - pop) * .3;
    const dark = b.col === RED || b.col === ACC;
    cx.fillStyle = b.col; rr(x, y, w, h, 9 * K); cx.fill();
    cx.beginPath(); cx.moveTo(p.x - 5 * K, y + h - 1); cx.lineTo(p.x + 5 * K, y + h - 1); cx.lineTo(p.x, y + h + 6 * K); cx.fill();
    cx.fillStyle = dark ? (b.col === RED ? '#fff' : '#1A1206') : '#1C2016'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(b.text, p.x, y + h / 2 + 1); cx.textBaseline = 'alphabetic';
  }
  cx.globalAlpha = 1;
  bg.front();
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
  if (e.repeat) return;
  const c = e.key.toLowerCase();
  if (c === 'm') sendFarthest(); else if (c === 'v') walkieStart(); else if (c === 'h') sos(); else if (c === 'p') postcard(); else if (c === 'escape') $('pc').hidden = true;
});
addEventListener('keyup', e => { const k = K2[e.key]; if (k) keys[k] = false; if (e.key.toLowerCase() === 'v') walkieEnd(); });
addEventListener('blur', () => { keys = {}; walkieEnd(); });

function hit(px, py) {
  let best = null;
  for (const p of people) { if (p.me) continue; const s = sc(p.y) * K, X = p.x - camX; if (Math.abs(px - X) < 15 * s && py > p.y - 62 * s && py < p.y + 4) if (!best || p.y > best.y) best = p; }
  return best;
}
const pt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
cv.addEventListener('pointerdown', e => {
  const p = pt(e), h = hit(p.x, p.y);
  if (h) { send(h); return; }
  const me = people[0]; me.tx = Math.max(30, Math.min(WW - 30, p.x + camX)); me.ty = Math.max(GT, Math.min(GB, p.y));
  ring(me.tx, me.ty, 'rgba(255,122,26,.8)', 18, .5);
});
cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const p = pt(e); hover = hit(p.x, p.y); cv.style.cursor = hover ? 'pointer' : 'crosshair'; });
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
  bg = build(scene); populate(); ambient(); introDone = false; intro();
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
resize(); populate(); renderQuest(); stats(); intro();
requestAnimationFrame(frame);

// for automated checks
window.__world = { get people() { return people; }, get done() { return [...done]; }, send, sos, postcard, sendFarthest, walkieStart, walkieEnd, setTime: t => { time = t; } };
})();
