/* Build the chain: a puzzle about mesh range.
 * Place phones so a message can hop from you to your friend. Each phone reaches
 * 100 m; in a crowd about half that; no signal through concrete; no phones in water.
 * The fewest phones for every level is worked out by a search on a 10 m grid,
 * so "par" is always reachable. Progress stays on this device.
 */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const RANGE = 100, CROWD = 55;
let lang = localStorage.getItem('hc-lang') === 'hi' ? 'hi' : 'en'; // English unless the visitor chose Hindi
const award = id => { try { window.HCB && window.HCB.award(id); } catch (e) { /* optional */ } };
const buzz = p => { try { if (navigator.vibrate && !reduce && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) { /* none */ } };

const STR = {
  en: {
    h: 'Build the chain', lead: 'Place phones so your message can hop to your friend. Use as few as you can.',
    rules: ['Each phone reaches 100 m.', 'In a crowd, bodies absorb the signal: about 55 m.', 'No signal through concrete walls.', 'Phones cannot stand in water.'],
    tap: 'Tap to place a phone. Tap one again to remove it, or drag it.', you: 'You', friend: 'Akshu',
    used: (n, p) => `${n} phone${n === 1 ? '' : 's'} · par ${p}`, level: n => `Level ${n}`,
    reset: 'Clear', hint: 'Show me', next: 'Next level', retry: 'Try for fewer', share: 'Share', copied: 'Link copied',
    win: (n, p) => n < p ? `Connected with ${n}. You beat par (${p})!` : n === p ? `Connected with ${n}, exactly par. Perfect.` : `Connected with ${n}. Par is ${p}: can you use fewer?`,
    shown: 'Here is one way with the fewest phones.', bad: 'Not there: water, wall or edge.',
    max: n => `That's all ${n} phones. Move or remove one.`, all: 'You solved every level. You are a mesh master.',
    shareT: (name, n) => `I connected "${name}" with ${n} phones in Build the chain. No signal needed.`,
    levels: 'Levels', back: 'Back to the world', pick: 'Choose a level', solved: (n, t) => `${n} of ${t} solved`, phonesN: n => `${n} phone${n === 1 ? '' : 's'}`, parN: p => `par ${p}`, best: 'best',
    key: { reach: 'Reach 100 m', water: 'Water: no phones', crowd: 'Crowd: 55 m', wall: 'Wall: blocks signal', only: 'Rooftops: phones only here' },
    ed: { make: '✏️ Make your own', makeS: 'Draw a puzzle, share the link', title: 'Your puzzle', tools: 'Tools', a: 'Move you', b: 'Move Akshu', wall: 'Wall', water: 'Water', crowd: 'Crowd', erase: 'Erase',
      how: 'Pick a tool, then drag on the board to draw. Tap with Erase to remove. Play it to test, then Share sends the whole puzzle inside the link.',
      play: 'Play it', clear: 'Clear all', exit: 'Back to levels', noWay: 'No route is possible yet. Remove a wall or some water.', shared: 'A puzzle someone made', tip: 'Made by a player and shared by link. Can you match par?', remix: 'Edit a copy',
      shareT: n => `I made a Hopping Chat puzzle. I did it with ${n} phones; can you?` },
    dailyB: "📅 Today's puzzle", dailyN: d => `Today's puzzle · ${d}`, dailyTip: 'A new puzzle every day, the same for everyone. Come back tomorrow to keep your streak.', streak: n => n > 1 ? `Streak: ${n} days in a row.` : 'Streak started!', streakS: n => `${n}-day streak`, dailyShare: (d, n, s) => `Hopping Chat daily puzzle, ${d}: ${n} phones ${'★'.repeat(s)}${'☆'.repeat(3 - s)}`,
    names: ['Open field', 'Across the river', 'Mela crowd', 'City blackout', 'Flood rooftops', 'Mountain pass', 'Stadium exit', 'Desert crossing'],
    tips: ['Space phones up to 100 m apart in a straight line.', 'Phones cannot stand in the river, but signal crosses it.', 'Through the crowd range drops. Is going round cheaper?', 'Concrete blocks signal. Follow the streets.', 'The water is everywhere. Only rooftops are dry.', 'The ridge blocks signal. Find the pass.', 'The stands are concrete. Use the gates.', 'A long, empty road. Every phone counts.'],
  },
  hi: {
    h: 'चेन बनाएँ', lead: 'फ़ोन ऐसे रखें कि आपका मैसेज हॉप करके दोस्त तक पहुँचे। जितने कम हो सकें उतने।',
    rules: ['हर फ़ोन 100 मीटर तक पहुँचता है।', 'भीड़ में शरीर सिग्नल सोख लेते हैं: लगभग 55 मीटर।', 'कंक्रीट की दीवार के पार सिग्नल नहीं जाता।', 'फ़ोन पानी में नहीं रखे जा सकते।'],
    tap: 'फ़ोन रखने के लिए टैप करें। हटाने के लिए दोबारा टैप करें, या खींचें।', you: 'आप', friend: 'अक्षु',
    used: (n, p) => `${n} फ़ोन · पार ${p}`, level: n => `लेवल ${n}`,
    reset: 'साफ़ करें', hint: 'दिखाओ', next: 'अगला लेवल', retry: 'कम में करें', share: 'शेयर करें', copied: 'लिंक कॉपी हुआ',
    win: (n, p) => n < p ? `${n} फ़ोन से जुड़ गया। आपने पार (${p}) को हरा दिया!` : n === p ? `${n} फ़ोन से जुड़ गया, बिल्कुल पार। शानदार।` : `${n} फ़ोन से जुड़ गया। पार ${p} है: क्या कम में हो सकता है?`,
    shown: 'सबसे कम फ़ोन वाला एक तरीका यह है।', bad: 'यहाँ नहीं: पानी, दीवार या किनारा।',
    max: n => `सभी ${n} फ़ोन लग गए। कोई हटाएँ या खिसकाएँ।`, all: 'आपने हर लेवल हल कर लिया। आप मेश मास्टर हैं।',
    shareT: (name, n) => `मैंने "चेन बनाएँ" में "${name}" को ${n} फ़ोन से जोड़ा। सिग्नल की ज़रूरत नहीं।`,
    levels: 'लेवल', back: 'दुनिया में लौटें', pick: 'लेवल चुनें', solved: (n, t) => `${t} में से ${n} हल`, phonesN: n => `${n} फ़ोन`, parN: p => `पार ${p}`, best: 'बेस्ट',
    key: { reach: 'पहुँच 100 मी', water: 'पानी: फ़ोन नहीं', crowd: 'भीड़: 55 मी', wall: 'दीवार: सिग्नल रोके', only: 'छतें: फ़ोन सिर्फ़ यहाँ' },
    ed: { make: '✏️ अपनी पहेली बनाएँ', makeS: 'पहेली बनाइए, लिंक शेयर कीजिए', title: 'आपकी पहेली', tools: 'औज़ार', a: 'आपको खिसकाएँ', b: 'अक्षु को खिसकाएँ', wall: 'दीवार', water: 'पानी', crowd: 'भीड़', erase: 'मिटाएँ',
      how: 'कोई औज़ार चुनें, फिर बोर्ड पर खींचकर बनाएँ। मिटाने के लिए "मिटाएँ" से टैप करें। "खेलें" से जाँचें, फिर शेयर करने पर पूरी पहेली लिंक में चली जाती है।',
      play: 'खेलें', clear: 'सब साफ़ करें', exit: 'लेवल पर लौटें', noWay: 'अभी कोई रास्ता संभव नहीं। कोई दीवार या पानी हटाएँ।', shared: 'किसी की बनाई पहेली', tip: 'एक खिलाड़ी ने बनाई और लिंक से शेयर की। क्या आप पार बराबर कर सकते हैं?', remix: 'इसकी कॉपी बदलें',
      shareT: n => `मैंने Hopping Chat की एक पहेली बनाई। मैंने ${n} फ़ोन से हल की; क्या आप कर सकते हैं?` },
    dailyB: '📅 आज की पहेली', dailyN: d => `आज की पहेली · ${d}`, dailyTip: 'हर दिन नई पहेली, सबके लिए एक जैसी। सिलसिला बनाए रखने के लिए कल फिर आइए।', streak: n => n > 1 ? `सिलसिला: लगातार ${n} दिन।` : 'सिलसिला शुरू!', streakS: n => `${n} दिन का सिलसिला`, dailyShare: (d, n, s) => `Hopping Chat की आज की पहेली, ${d}: ${n} फ़ोन ${'★'.repeat(s)}${'☆'.repeat(3 - s)}`,
    names: ['खुला मैदान', 'नदी के पार', 'मेले की भीड़', 'शहर में ब्लैकआउट', 'बाढ़ में छतें', 'पहाड़ी दर्रा', 'स्टेडियम से बाहर', 'रेगिस्तान पार'],
    tips: ['सीधी लाइन में 100 मीटर तक की दूरी पर फ़ोन रखें।', 'नदी में फ़ोन नहीं रख सकते, पर सिग्नल पार जाता है।', 'भीड़ में रेंज घटती है। क्या घूमकर जाना सस्ता है?', 'कंक्रीट सिग्नल रोकता है। गलियों के साथ चलें।', 'हर तरफ़ पानी है। सिर्फ़ छतें सूखी हैं।', 'पहाड़ी सिग्नल रोकती है। दर्रा ढूँढें।', 'स्टैंड कंक्रीट के हैं। गेट से निकलें।', 'लंबी, खाली सड़क। हर फ़ोन गिना जाता है।'],
  },
};
const T = k => STR[lang][k];

/* metres; x right, y down */
const LEVELS = [
  { w: 600, h: 340, a: [80, 170], b: [450, 170] },
  { w: 620, h: 360, a: [70, 180], b: [540, 180], water: [[260, 0, 340, 360]] },
  { w: 660, h: 400, a: [60, 200], b: [600, 200], crowd: [[170, 40, 490, 360]] },
  { w: 660, h: 430, a: [40, 215], b: [620, 215], walls: [[110, 0, 200, 175], [110, 255, 200, 430], [290, 80, 380, 350], [470, 0, 560, 175], [470, 255, 560, 430]] },
  { w: 660, h: 420, a: [65, 210], b: [595, 210], water: [[0, 0, 660, 420]],
    only: [[25, 170, 105, 250], [150, 110, 210, 170], [160, 270, 220, 330], [255, 190, 315, 250], [350, 100, 410, 160], [360, 280, 420, 340], [450, 200, 505, 255], [555, 170, 635, 250]] },
  { w: 700, h: 420, a: [60, 340], b: [640, 80], walls: [[320, 0, 380, 165], [320, 235, 380, 420]] },
  { w: 720, h: 460, a: [300, 230], b: [670, 230], walls: [[150, 90, 450, 110], [150, 350, 450, 370], [150, 110, 170, 200], [150, 260, 170, 350], [430, 110, 450, 350]], crowd: [[170, 110, 430, 350]] },
  { w: 920, h: 300, a: [40, 150], b: [880, 150], walls: [[250, 60, 290, 240], [600, 60, 640, 240]] },
];

const inR = (r, x, y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
function segHitsRect(x1, y1, x2, y2, r) {
  // Liang–Barsky clip: does the segment touch the rectangle's inside?
  let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
  const p = [-dx, dx, -dy, dy], q = [x1 - r[0], r[2] - x1, y1 - r[1], r[3] - y1];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return false; continue; }
    const t = q[i] / p[i];
    if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return t1 - t0 > 1e-6;
}
function linkRange(L, a, b) { const c = L.crowd || []; return c.some(r => inR(r, a[0], a[1]) || inR(r, b[0], b[1])) ? CROWD : RANGE; }
function canLink(L, a, b) {
  const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (d > linkRange(L, a, b)) return false;
  for (const w of L.walls || []) if (segHitsRect(a[0], a[1], b[0], b[1], w)) return false;
  return true;
}
function canPlace(L, x, y) {
  if (x < 4 || y < 4 || x > L.w - 4 || y > L.h - 4) return false;
  if (L.only) return L.only.some(r => inR(r, x, y));
  if ((L.water || []).some(r => inR(r, x, y))) return false;
  if ((L.walls || []).some(r => inR([r[0] - 3, r[1] - 3, r[2] + 3, r[3] + 3], x, y))) return false;
  return true;
}
/** Fewest phones, by breadth-first search over a 10 m grid. Returns the phones on one best path. */
function solve(L) {
  const pts = [L.a, L.b];
  for (let x = 5; x < L.w; x += 10) for (let y = 5; y < L.h; y += 10) if (canPlace(L, x, y)) pts.push([x, y]);
  const prev = new Int32Array(pts.length).fill(-1), seen = new Uint8Array(pts.length); seen[0] = 1; let q = [0];
  while (q.length) {
    const nq = [];
    for (const i of q) for (let j = 1; j < pts.length; j++) {
      if (seen[j] || Math.abs(pts[i][0] - pts[j][0]) > RANGE || Math.abs(pts[i][1] - pts[j][1]) > RANGE || !canLink(L, pts[i], pts[j])) continue;
      seen[j] = 1; prev[j] = i; if (j === 1) { const path = []; let k = prev[1]; while (k > 0) { path.unshift(pts[k]); k = prev[k]; } return path; } nq.push(j);
    }
    q = nq;
  }
  return null;
}

/* ---------- state ---------- */
const cv = $('#chain'), g = cv.getContext('2d');
let last = null, li = 0, L = LEVELS[0], phones = [], par = 0, best = null, won = false, shown = false, hoverP = null, drag = null, msg = null, note = '', noteAt = 0, scale = 1, ox = 0, oy = 0, t = 0;
let prog = {}; try { prog = JSON.parse(localStorage.getItem('hc-chain') || '{}') || {}; } catch (e) { prog = {}; }
const save = () => { try { localStorage.setItem('hc-chain', JSON.stringify(prog)); } catch (e) { /* private mode */ } };
const MAX = () => par + 4;

/* ---------- a new puzzle every day: the same for everyone on that date ---------- */
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
let daily = {}; try { daily = JSON.parse(localStorage.getItem('hc-daily') || '{}') || {}; } catch (e) { daily = {}; }
const saveDaily = () => { try { localStorage.setItem('hc-daily', JSON.stringify(daily)); } catch (e) { /* private mode */ } };
function seeded(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
function makeDaily(date) {
  for (let k = 0; k < 40; k++) {
    const r = seeded(date + '#' + k), w = 680, h = 400, L = { w, h, a: [40 + r() * 140, 40 + r() * 320], b: [500 + r() * 140, 40 + r() * 320], water: [], walls: [], crowd: [] };
    if (r() < .5) { const x = 200 + r() * 250, ww = 50 + r() * 40; L.water.push([x, 0, x + ww, h]); }
    const nw = 1 + Math.floor(r() * 3);
    for (let i = 0; i < nw; i++) { const x = 140 + r() * 400, y = r() * (h - 120), ww = 30 + r() * 60, hh = 80 + r() * 160; L.walls.push([x, y, x + ww, Math.min(h, y + hh)]); }
    if (r() < .4) { const x = 150 + r() * 300, y = 40 + r() * 150; L.crowd.push([x, y, x + 120 + r() * 120, y + 120 + r() * 100]); }
    if (!canPlace(L, ...L.a) || !canPlace(L, ...L.b)) continue;
    const sol = solve(L); if (sol && sol.length >= 3 && sol.length <= 9) { L.best = sol; L.daily = date; return L; }
  }
  return { ...LEVELS[0], daily: date };
}
const DAILY = makeDaily(today);
function streak() { let n = 0; const d = new Date(); for (;;) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!daily[k]) { if (n === 0 && k === today) { d.setDate(d.getDate() - 1); continue; } break; } n++; d.setDate(d.getDate() - 1); } return n; }
const isDaily = () => li === -1;
const isCustom = () => li === -2;

/* ---------- make your own: drawn here, shared as a link, nothing stored anywhere else ---------- */
let CUSTOM = null, editing = null;
const enc = L => { const o = { w: L.w, h: L.h, a: L.a.map(Math.round), b: L.b.map(Math.round), W: (L.walls || []).map(r => r.map(Math.round)), R: (L.water || []).map(r => r.map(Math.round)), C: (L.crowd || []).map(r => r.map(Math.round)) };
  return btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
function dec(str) {
  try {
    const o = JSON.parse(atob(str.replace(/-/g, '+').replace(/_/g, '/')));
    const num = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
    if (!num(o.w, 200, 1200) || !num(o.h, 200, 800)) return null;
    const pt = q => Array.isArray(q) && q.length === 2 && num(q[0], 0, o.w) && num(q[1], 0, o.h);
    const rects = a => Array.isArray(a) && a.length <= 24 && a.every(r => Array.isArray(r) && r.length === 4 && r.every((v, i) => num(v, 0, i % 2 ? o.h : o.w)) && r[2] > r[0] && r[3] > r[1]);
    if (!pt(o.a) || !pt(o.b) || !rects(o.W || []) || !rects(o.R || []) || !rects(o.C || [])) return null;
    return { w: o.w, h: o.h, a: o.a, b: o.b, walls: o.W || [], water: o.R || [], crowd: o.C || [], custom: 1 };
  } catch (e) { return null; }
}
function editStart(from) {
  const src = from || { w: 660, h: 400, a: [60, 200], b: [600, 200] };
  editing = { tool: 'wall', d: null, L: { w: src.w, h: src.h, a: src.a.slice(), b: src.b.slice(), walls: (src.walls || []).map(r => r.slice()), water: (src.water || []).map(r => r.slice()), crowd: (src.crowd || []).map(r => r.slice()) } };
  L = editing.L; phones = []; won = false; msg = null; shown = false; last = null; li = -3;
  fit(); ui(); levelsUi(); editUi();
}
function editUi() {
  let box = $('#cEdit'); if (!box) { box = document.createElement('div'); box.id = 'cEdit'; box.className = 'c-edit'; $('#cRes').before(box); }
  box.hidden = !editing; document.querySelector('.c-board > .c-tools').style.display = editing ? 'none' : ''; if (!editing) return;
  const t = T('ed'); box.textContent = '';
  const seg = document.createElement('div'); seg.className = 'c-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', t.tools);
  for (const k of ['a', 'b', 'wall', 'water', 'crowd', 'erase']) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t[k]; b.setAttribute('aria-pressed', String(editing.tool === k)); b.onclick = () => { editing.tool = k; editUi(); }; seg.appendChild(b); }
  const row = document.createElement('div'); row.className = 'c-tools';
  const mk = (label, fn, pri) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (pri ? ' pri' : ''); b.textContent = label; b.onclick = fn; row.appendChild(b); return b; };
  mk(t.play, () => { const sol = solve(editing.L); if (!sol) { say(t.noWay); return; } CUSTOM = { ...editing.L, best: sol, custom: 1 }; editing = null; editUi(); load(-2); award('builder'); }, true);
  mk(t.clear, () => { editing.L.walls = []; editing.L.water = []; editing.L.crowd = []; });
  mk(t.exit, () => { editing = null; editUi(); load(0); });
  const p = document.createElement('p'); p.className = 'c-tip'; p.textContent = t.how;
  box.append(seg, p, row);
}
function editDown(p) {
  const E = editing, R = E.L;
  if (E.tool === 'a' || E.tool === 'b') { R[E.tool] = [Math.min(R.w - 10, Math.max(10, Math.round(p[0]))), Math.min(R.h - 10, Math.max(10, Math.round(p[1])))]; return; }
  if (E.tool === 'erase') { for (const k of ['walls', 'water', 'crowd']) { const i = R[k].findIndex(r => inR(r, p[0], p[1])); if (i >= 0) { R[k].splice(i, 1); return; } } return; }
  E.d = [p[0], p[1], p[0], p[1]];
}
function editMove(p) { if (editing && editing.d) { editing.d[2] = p[0]; editing.d[3] = p[1]; } }
function editUp() {
  const E = editing; if (!E || !E.d) return; const [x0, y0, x1, y1] = E.d; E.d = null;
  const r = [Math.max(0, Math.min(x0, x1)), Math.max(0, Math.min(y0, y1)), Math.min(E.L.w, Math.max(x0, x1)), Math.min(E.L.h, Math.max(y0, y1))].map(Math.round);
  if (r[2] - r[0] < 8 || r[3] - r[1] < 8) return;
  const key = { wall: 'walls', water: 'water', crowd: 'crowd' }[E.tool]; if (E.L[key].length >= 24) return; E.L[key].push(r);
}

function load(i) {
  li = i; L = i === -1 ? DAILY : i === -2 ? CUSTOM : LEVELS[i]; phones = []; won = false; shown = false; msg = null; note = '';
  best = L.best || (L.best = solve(L)); par = best ? best.length : 0;
  history.replaceState(null, '', i === -2 ? '?c=' + enc(CUSTOM) : '?l=' + (i === -1 ? 'daily' : i + 1));
  fit(); ui(); levelsUi();
}
function chain() {
  // breadth-first from you over placed phones; returns the path to Akshu, or null, plus everything reached
  const nodes = [L.a, ...phones, L.b], n = nodes.length, prev = new Array(n).fill(-1), seen = new Set([0]); const q = [0];
  while (q.length) { const i = q.shift(); for (let j = 1; j < n; j++) if (!seen.has(j) && canLink(L, nodes[i], nodes[j])) { seen.add(j); prev[j] = i; q.push(j); } }
  let path = null; if (seen.has(n - 1)) { path = []; let k = n - 1; while (k !== -1) { path.unshift(nodes[k]); k = prev[k]; } }
  return { path, seen, nodes };
}
function check() {
  const c = chain();
  if (c.path && !won) {
    won = true; msg = { path: c.path, i: 0, k: 0 };
    const used = c.path.length - 2; // phones actually on the path
    const stars = shown ? 1 : used <= par ? 3 : used === par + 1 ? 2 : 1;
    if (isDaily()) { daily[today] = Math.max(daily[today] || 0, stars); saveDaily(); }
    else if (!isCustom()) { prog[li] = Math.max(prog[li] || 0, stars); save(); }
    buzz([30, 50, 30]);
    const solved = Object.keys(prog).length;
    if (solved >= 3) award('builder'); if (solved >= LEVELS.length) award('master');
    last = { used, stars }; ui(); levelsUi();
  } else if (!c.path && won) { won = false; msg = null; ui(); }
}

/* ---------- drawing ---------- */
function fit() {
  const box = cv.parentElement.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  const w = box.width, h = Math.min(innerHeight * .68, w * L.h / L.w);
  scale = Math.min(w / L.w, h / L.h); ox = (w - L.w * scale) / 2; oy = 0;
  cv.style.height = (L.h * scale) + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(L.h * scale * d);
  g.setTransform(d, 0, 0, d, 0, 0);
}
const X = x => ox + x * scale, Y = y => oy + y * scale;
function rect(r, fill, stroke) { g.fillStyle = fill; g.fillRect(X(r[0]), Y(r[1]), (r[2] - r[0]) * scale, (r[3] - r[1]) * scale); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.strokeRect(X(r[0]), Y(r[1]), (r[2] - r[0]) * scale, (r[3] - r[1]) * scale); } }
// board colours follow the site theme
let PAL = {};
function palette() { const lt = document.documentElement.dataset.theme === 'light';
  PAL = lt ? { bg0: '#F1F2E6', bg1: '#E1E5D0', ln: '40,46,30', pill: 'rgba(255,253,246,.94)', txt: '#262A1E', note: '#B4520A', rim: 'rgba(40,46,30,.35)' }
           : { bg0: '#253020', bg1: '#1A1F15', ln: '236,233,220', pill: 'rgba(20,23,15,.85)', txt: '#ECE9DC', note: '#FFB067', rim: '#14170F' }; }
palette(); new MutationObserver(palette).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
function phone(p, col, label, big) {
  const x = X(p[0]), y = Y(p[1]), s = big ? 1.3 : 1, w = 14 * s, h = 24 * s;
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
  g.fillStyle = PAL.rim; g.beginPath(); g.roundRect(x - w / 2 - 1.5, y - h / 2 - 1.5, w + 3, h + 3, 5 * s); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.fillStyle = col; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 4 * s); g.fill();
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.roundRect(x - w / 2 + 2.5 * s, y - h / 2 + 3 * s, w - 5 * s, h - 8 * s, 2); g.fill();
  if (label) { g.font = '700 12.5px "Space Grotesk",Mukta,sans-serif'; g.textAlign = 'center'; const tw = g.measureText(label).width + 14;
    g.fillStyle = PAL.pill; g.beginPath(); g.roundRect(x - tw / 2, y + h / 2 + 7, tw, 20, 10); g.fill(); g.fillStyle = PAL.txt; g.fillText(label, x, y + h / 2 + 21.5); }
}
let speck = null, speckFor = null;
function ground(w, h) {   // a faint ground texture, made once per board size
  if (speckFor === w + 'x' + h) return speck; speckFor = w + 'x' + h;
  speck = document.createElement('canvas'); speck.width = Math.ceil(w); speck.height = Math.ceil(h); const q = speck.getContext('2d'); let seed = 7;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < w * h / 90; i++) { q.fillStyle = r() < .5 ? 'rgba(170,190,120,.05)' : 'rgba(0,0,0,.12)'; q.fillRect(r() * w, r() * h, 1.5 + r() * 2, 1.5 + r() * 2); }
  return speck;
}
function draw() {
  t += 1 / 60;
  const w = cv.width / Math.min(2, devicePixelRatio || 1), h = cv.height / Math.min(2, devicePixelRatio || 1);
  g.clearRect(0, 0, w, h);
  const bg = g.createRadialGradient(X(L.w / 2), Y(L.h / 2), 10, X(L.w / 2), Y(L.h / 2), Math.max(w, h) * .7); bg.addColorStop(0, PAL.bg0); bg.addColorStop(1, PAL.bg1);
  g.fillStyle = bg; g.fillRect(X(0), Y(0), L.w * scale, L.h * scale); g.drawImage(ground(L.w * scale, L.h * scale), X(0), Y(0));
  g.lineWidth = 1;
  for (let x = 0; x <= L.w; x += 50) { g.strokeStyle = x % 100 ? `rgba(${PAL.ln},.035)` : `rgba(${PAL.ln},.08)`; g.beginPath(); g.moveTo(X(x), Y(0)); g.lineTo(X(x), Y(L.h)); g.stroke(); }
  for (let y = 0; y <= L.h; y += 50) { g.strokeStyle = y % 100 ? `rgba(${PAL.ln},.035)` : `rgba(${PAL.ln},.08)`; g.beginPath(); g.moveTo(X(0), Y(y)); g.lineTo(X(L.w), Y(y)); g.stroke(); }
  for (const r of L.water || []) { rect(r, '#1F4A66'); g.strokeStyle = 'rgba(170,210,235,.25)'; for (let y = r[1] + 12; y < r[3]; y += 22) { g.beginPath(); for (let x = r[0]; x <= r[2]; x += 6) { const yy = y + Math.sin((x + t * (reduce ? 0 : 30)) / 14) * 2.5; x === r[0] ? g.moveTo(X(x), Y(yy)) : g.lineTo(X(x), Y(yy)); } g.stroke(); } }
  for (const r of L.only || []) rect(r, '#7A5338', '#A87652');
  for (const r of L.crowd || []) { if (r[2] - r[0] < 1) continue; rect(r, 'rgba(201,162,39,.12)', 'rgba(201,162,39,.35)'); g.fillStyle = 'rgba(201,162,39,.4)'; for (let x = r[0] + 8; x < r[2]; x += 16) for (let y = r[1] + 8 + ((x / 16) % 2) * 6; y < r[3]; y += 16) { g.beginPath(); g.arc(X(x), Y(y), 2.2, 0, 7); g.fill(); } }
  for (const r of L.walls || []) { rect(r, '#5A5E66', '#8A8E96'); }
  if (editing && editing.d) { const [x0, y0, x1, y1] = editing.d; g.setLineDash([6, 5]); rect([Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)], 'rgba(255,122,26,.15)', '#FF7A1A'); g.setLineDash([]); }
  // the ghost phone under the cursor and its reach
  const c = chain();
  if (hoverP && !drag && !won) { const ok = canPlace(L, hoverP[0], hoverP[1]); g.strokeStyle = ok ? 'rgba(255,122,26,.6)' : 'rgba(229,35,47,.6)'; g.setLineDash([5, 6]); g.beginPath(); g.arc(X(hoverP[0]), Y(hoverP[1]), linkRange(L, hoverP, hoverP) * scale, 0, 7); g.stroke(); g.setLineDash([]); }
  // reach of every phone that has the message
  c.nodes.forEach((p, i) => { if (!c.seen.has(i) || i === c.nodes.length - 1) return; g.fillStyle = 'rgba(255,122,26,.06)'; g.beginPath(); g.arc(X(p[0]), Y(p[1]), linkRange(L, p, p) * scale, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,122,26,.3)'; g.lineWidth = 1; g.setLineDash([3, 5]); g.stroke(); g.setLineDash([]); });
  // links
  const N = c.nodes;
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
    if (!canLink(L, N[i], N[j])) continue;
    const on = c.seen.has(i) && c.seen.has(j), onPath = c.path && c.path.includes(N[i]) && c.path.includes(N[j]) && Math.abs(c.path.indexOf(N[i]) - c.path.indexOf(N[j])) === 1;
    g.strokeStyle = onPath ? '#FF7A1A' : on ? 'rgba(255,122,26,.45)' : `rgba(${PAL.ln},.25)`; g.lineWidth = onPath ? 3 : 1.6; g.setLineDash(onPath ? [] : [5, 6]);
    g.beginPath(); g.moveTo(X(N[i][0]), Y(N[i][1])); g.lineTo(X(N[j][0]), Y(N[j][1])); g.stroke(); g.setLineDash([]);
    const m = Math.round(Math.hypot(N[i][0] - N[j][0], N[i][1] - N[j][1]));
    if (scale > .7 || onPath) { const mx = (X(N[i][0]) + X(N[j][0])) / 2, my = (Y(N[i][1]) + Y(N[j][1])) / 2; g.font = '600 11px "Space Grotesk",sans-serif'; const tw = g.measureText(m + ' m').width + 10; g.fillStyle = PAL.pill; g.fillRect(mx - tw / 2, my - 9, tw, 17); g.fillStyle = onPath ? PAL.note : PAL.txt; g.textAlign = 'center'; g.fillText(m + ' m', mx, my + 4); }
  }
  if (!won && !editing) {   // how far it is, until you start placing phones
    if (!phones.length) { const d = Math.round(Math.hypot(L.b[0] - L.a[0], L.b[1] - L.a[1])); g.strokeStyle = `rgba(${PAL.ln},.22)`; g.lineWidth = 1.5; g.setLineDash([2, 8]); g.beginPath(); g.moveTo(X(L.a[0]), Y(L.a[1])); g.lineTo(X(L.b[0]), Y(L.b[1])); g.stroke(); g.setLineDash([]);
      const mx = X((L.a[0] + L.b[0]) / 2), my = Y((L.a[1] + L.b[1]) / 2); g.font = '600 12px "Space Grotesk",sans-serif'; g.textAlign = 'center'; const tx = d + ' m', tw = g.measureText(tx).width + 14; g.fillStyle = PAL.pill; g.beginPath(); g.roundRect(mx - tw / 2, my - 22, tw, 20, 10); g.fill(); g.fillStyle = PAL.txt; g.fillText(tx, mx, my - 8); }
    const pr = (reduce ? .5 : (t * .8) % 1); g.strokeStyle = `rgba(154,106,206,${.7 * (1 - pr)})`; g.lineWidth = 2; g.beginPath(); g.arc(X(L.b[0]), Y(L.b[1]), 16 + pr * 22, 0, 7); g.stroke();
  }
  { const len = 100 * scale, bx = X(L.w) - 14 - len, by = Y(L.h) - 12; g.fillStyle = PAL.pill; g.beginPath(); g.roundRect(bx - 8, by - 22, len + 16, 30, 8); g.fill(); g.strokeStyle = PAL.txt; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by - 4); g.lineTo(bx, by); g.lineTo(bx + len, by); g.lineTo(bx + len, by - 4); g.stroke(); g.fillStyle = PAL.txt; g.font = '600 11px "Space Grotesk",sans-serif'; g.textAlign = 'center'; g.fillText('100 m', bx + len / 2, by - 8); }
  phones.forEach((p, i) => phone(p, c.seen.has(i + 1) ? '#FF7A1A' : '#8A8F7A', ''));
  phone(L.a, '#FF7A1A', T('you'), true); phone(L.b, '#9A6ACE', T('friend'), true);
  // the message hopping along when connected
  if (msg) {
    msg.k += reduce ? 1 : .03; if (msg.k >= 1) { msg.k = 0; msg.i++; if (msg.i >= msg.path.length - 1) msg.i = 0; }
    const A = msg.path[msg.i], B = msg.path[msg.i + 1], k = msg.k;
    const x = X(A[0] + (B[0] - A[0]) * k), y = Y(A[1] + (B[1] - A[1]) * k) - Math.sin(k * Math.PI) * 14;
    g.fillStyle = '#FF7A1A'; g.shadowColor = '#FF7A1A'; g.shadowBlur = 14; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.shadowBlur = 0;
  }
  if (note && t - noteAt < 2.4) { g.font = '600 14px "Space Grotesk",Mukta,sans-serif'; const tw = g.measureText(note).width + 24; g.fillStyle = PAL.pill; g.fillRect(w / 2 - tw / 2, 10, tw, 30); g.fillStyle = PAL.note; g.textAlign = 'center'; g.fillText(note, w / 2, 30); }
  requestAnimationFrame(draw);
}

/* ---------- input ---------- */
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale]; };
const near = p => phones.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 16 / Math.min(1, scale));
const say = s => { note = s; noteAt = t; };
cv.addEventListener('pointerdown', e => {
  if (editing) { e.preventDefault(); editDown(at(e)); cv.setPointerCapture(e.pointerId); return; }
  if (won) return;
  const p = at(e), i = near(p);
  if (i >= 0) { drag = { i, moved: false, from: phones[i].slice() }; cv.setPointerCapture(e.pointerId); return; }
  if (!canPlace(L, p[0], p[1])) { say(T('bad')); return; }
  if (phones.length >= MAX()) { say(T('max')(MAX())); return; }
  phones.push(p); buzz(10); ui(); check();
});
cv.addEventListener('pointermove', e => {
  const p = at(e); if (editing) { editMove(p); return; } hoverP = e.pointerType === 'mouse' ? p : null;
  if (drag) { const d = Math.hypot(p[0] - drag.from[0], p[1] - drag.from[1]); if (d > 4) drag.moved = true; if (drag.moved && canPlace(L, p[0], p[1])) { phones[drag.i] = p; check(); } }
});
cv.addEventListener('pointerup', () => { if (editing) { editUp(); return; } if (drag && !drag.moved) { phones.splice(drag.i, 1); ui(); check(); } drag = null; });
cv.addEventListener('pointerleave', () => { hoverP = null; });
cv.style.touchAction = 'none';

/* ---------- panel ---------- */
function ui() {
  const { used, stars } = last || { used: 0, stars: 0 };
  $('#cName').textContent = editing ? T('ed').title : isCustom() ? T('ed').shared : isDaily() ? T('dailyN')(dateNice()) : `${T('level')(li + 1)} · ${T('names')[li]}`;
  $('#cTip').textContent = editing ? '' : shown ? T('shown') : isCustom() ? T('ed').tip : isDaily() ? T('dailyTip') : T('tips')[li];
  $('#cUsed').hidden = !!editing;
  const cu = $('#cUsed'); cu.textContent = ''; const chip = (txt, cls) => { const c = document.createElement('span'); c.className = 'c-chip ' + (cls || ''); c.textContent = txt; cu.appendChild(c); };
  chip(T('phonesN')(phones.length), phones.length && phones.length <= par ? 'ok' : ''); chip(T('parN')(par));
  const bst = isDaily() ? daily[today] : !isCustom() && !editing ? prog[li] : 0; if (bst) chip(T('best') + ' ' + '★'.repeat(bst), 'st');
  let key = $('#cKey'); if (!key) { key = document.createElement('div'); key.id = 'cKey'; key.className = 'c-key'; $('.c-cv').after(key); } key.textContent = '';
  const K = T('key'); for (const [k, on] of [['reach', 1], ['water', (L.water || []).length], ['crowd', (L.crowd || []).length], ['wall', (L.walls || []).length], ['only', (L.only || []).length]]) if (on) { const i = document.createElement('span'); i.className = 'k-' + k; i.textContent = K[k]; key.appendChild(i); }
  const res = $('#cRes'); res.textContent = '';
  if (won) {
    const s = document.createElement('div'); s.className = 'c-stars'; s.setAttribute('aria-label', `${stars} / 3`); s.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    const p = document.createElement('p'); p.textContent = shown ? T('shown') : isDaily() ? T('win')(used, par) + ' ' + T('streak')(streak()) : Object.keys(prog).length >= LEVELS.length && li === LEVELS.length - 1 ? T('all') : T('win')(used, par);
    const row = document.createElement('div'); row.className = 'c-row';
    if (isCustom()) { const e = document.createElement('button'); e.className = 'btn'; e.type = 'button'; e.textContent = T('ed').remix; e.onclick = () => editStart(CUSTOM); row.appendChild(e); }
    if (!isDaily() && !isCustom() && li < LEVELS.length - 1) { const n = document.createElement('button'); n.className = 'btn pri'; n.type = 'button'; n.textContent = T('next'); n.onclick = () => load(li + 1); row.appendChild(n); setTimeout(() => n.focus({ preventScroll: true }), 60); }
    const r = document.createElement('button'); r.className = 'btn'; r.type = 'button'; r.textContent = T('retry'); r.onclick = () => load(li); row.appendChild(r);
    const sh = document.createElement('button'); sh.className = 'btn'; sh.type = 'button'; sh.textContent = T('share');
    sh.onclick = () => { const url = location.origin + location.pathname + (isCustom() ? '?c=' + enc(CUSTOM) : '?l=' + (isDaily() ? 'daily' : li + 1)), text = isCustom() ? T('ed').shareT(used) : isDaily() ? T('dailyShare')(dateNice(), used, stars) : T('shareT')(T('names')[li], used); if (navigator.share) navigator.share({ title: 'Hopping Chat', text, url }).catch(() => {}); else navigator.clipboard?.writeText(text + ' ' + url).then(() => { sh.textContent = T('copied'); }); };
    row.appendChild(sh); res.append(s, p, row);
  }
}
function dateNice() { return new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' }); }
function levelsUi() {
  const box = $('#cLevels'); box.textContent = '';
  const solvedN = Object.keys(prog).filter(k => +k < LEVELS.length).length; const sp = $('#cLvN') || (() => { const e = document.createElement('div'); e.id = 'cLvN'; e.className = 'c-lvn'; box.before(e); return e; })();
  sp.textContent = ''; const st0 = document.createElement('span'); st0.textContent = T('solved')(solvedN, LEVELS.length); const br = document.createElement('i'); const bf = document.createElement('em'); bf.style.width = (solvedN / LEVELS.length * 100) + '%'; br.appendChild(bf); sp.append(st0, br);
  const d = document.createElement('button'); d.type = 'button'; d.className = 'c-lv c-daily' + (isDaily() ? ' on' : '');
  const db = document.createElement('b'); db.textContent = T('dailyB'); const ds = document.createElement('small'); const st = streak();
  ds.textContent = (daily[today] ? '★'.repeat(daily[today]) + ' · ' : '') + (st ? T('streakS')(st) : dateNice());
  d.append(db, ds); d.onclick = () => { editing = null; editUi(); load(-1); }; if (isDaily()) d.setAttribute('aria-current', 'true'); box.appendChild(d);
  const e = document.createElement('button'); e.type = 'button'; e.className = 'c-lv c-daily c-make' + (editing ? ' on' : '');
  const eb = document.createElement('b'); eb.textContent = T('ed').make; const es = document.createElement('small'); es.textContent = T('ed').makeS;
  e.append(eb, es); e.onclick = () => editStart(); box.appendChild(e);
  LEVELS.forEach((_, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'c-lv' + (i === li ? ' on' : '') + (prog[i] ? ' done' : '');
    const st = prog[i] || 0; b.innerHTML = '';
    const n = document.createElement('b'); n.textContent = i + 1; const s = document.createElement('small'); s.textContent = st ? '★'.repeat(st) : T('names')[i];
    b.append(n, s); b.setAttribute('aria-label', `${T('level')(i + 1)}: ${T('names')[i]}${st ? ` · ${st}/3` : ''}`); if (i === li) b.setAttribute('aria-current', 'true');
    b.onclick = () => { editing = null; editUi(); load(i); }; box.appendChild(b);
  });
}
function texts() {
  document.documentElement.lang = lang;
  $('#cH').textContent = T('h'); $('#cLead').textContent = T('lead'); $('#cHow').textContent = T('tap'); $('#cLvH').textContent = T('pick');
  const ul = $('#cRules'); ul.textContent = ''; T('rules').forEach(r => { const l = document.createElement('li'); l.textContent = r; ul.appendChild(l); });
  $('#cReset').textContent = T('reset'); $('#cHint').textContent = T('hint');
  document.querySelectorAll('.tg button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  ui(); levelsUi();
}
$('#cReset').onclick = () => { phones = []; won = false; msg = null; shown = false; ui(); };
$('#cHint').onclick = () => { if (!best) return; phones = best.map(p => p.slice()); shown = true; won = false; check(); };
document.querySelectorAll('.tg button').forEach(b => b.onclick = () => { lang = b.dataset.lang; localStorage.setItem('hc-lang', lang); texts(); });
addEventListener('resize', fit);

const qs = new URLSearchParams(location.search).get('l'), q = +qs, qc = new URLSearchParams(location.search).get('c');
if (qc && (CUSTOM = dec(qc))) { CUSTOM.best = solve(CUSTOM); if (!CUSTOM.best) CUSTOM = null; }
if (CUSTOM) load(-2); else load(qs === 'daily' ? -1 : q >= 1 && q <= LEVELS.length ? q - 1 : Math.min(LEVELS.length - 1, Object.keys(prog).length));
texts();
requestAnimationFrame(draw);
window.__chain = { LEVELS, DAILY, enc, dec, editStart, get editing() { return editing; }, get L() { return L; }, makeDaily, streak, solve, canLink, canPlace, get par() { return par; }, get won() { return won; }, load, place: p => { phones.push(p); check(); }, get phones() { return phones; } };
})();
