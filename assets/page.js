/* The rest of the landing page, made to play with.
 * - Tour: once you scroll past the world, it stays behind the page and you walk
 *   to the place for the section you are reading. A rail on the side shows where
 *   you are on the hop path.
 * - Features: every card opens a small working demo.
 * - Range: drag the line to spread people out.
 * - Why Hopping: drag the divider between "no signal" and Hopping.
 * - Questions: ask them like a chat.
 * - Get the app: watch it pass from a friend's phone to yours.
 * Everything here is plain DOM; nothing leaves the page.
 */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const lang = () => (window.HC && window.HC.lang === 'hi' ? 'hi' : 'en');
const award = id => { try { window.HCB && window.HCB.award(id); } catch (e) { /* optional */ } };
const buzz = p => { try { if (navigator.vibrate && !reduce && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) { /* none */ } };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

const STR = {
  en: {
    rail: { hero: 'The world', try: 'Try the app', reach: 'How far', features: 'Features', journey: 'Life of a message', play: 'Play and plan', compare: 'Why Hopping', faq: 'Questions', get: 'Get the app' },
    railL: 'Sections of this page',
    play: 'Tap to try', close: 'Close demo',
    radar: ['Akshu · 1 hop', 'Rohan · 2 hops', 'Akshu · 1 hop', 'Kabir · 3 hops', 'Dev · 2 hops'], radarN: n => `${n} people found`,
    wHold: 'Hold to talk', wTalk: 'Talking on channel 3…', wDone: 'Sent to 7 people on channel 3',
    cPh: 'Type a message', cSend: 'Send', cDel: n => `delivered · ${n} hops`, cReply: ['On my way!', 'At the chai stall 👋', 'Got it, see you there'],
    sHold: 'Hold for SOS', sIn: 'Sending in', sCancel: 'Cancel', sSent: 'SOS sent to 7 people nearby', sCancelled: 'Cancelled, nothing sent',
    mDrag: 'Drag Akshu around', mAway: m => `Akshu · ${m} m that way`,
    lMsg: 'Meet at the gate at 6', lBtn: 'Send it', lWire: 'What other phones carry:', lRead: "Only Akshu's phone can read it:",
    reachHint: '⟷ Drag to spread people out',
    dLeft: 'Normal phone', dRight: 'Hopping Chat', dNoSvc: 'No service', dMsg: 'Where are you? We are at the gate', dFail: 'Not delivered', dOk: 'Delivered · 3 hops',
    dHint: 'Drag the divider', dL: 'Compare: drag to show more of Hopping Chat or of a normal phone',
    shake: '📳 Shake to send', shakeOn: '📳 Shake your phone now', shakeNo: 'Motion is not available here',
    qHi: 'Hi! I am Hopping. Tap a question below and I will answer.', qMore: 'All questions and answers', qTitle: 'Ask Hopping', qAgain: 'Ask again',
    gFriend: "Friend's phone", gYou: 'Your phone', gShare: 'Share the app offline', gSending: n => `Sending over Bluetooth · ${n}%`, gDone: 'Installed ✓', gHi: 'Say hi', gHiMsg: 'Hi! It works 🎉', gAgain: 'Again',
  },
  hi: {
    rail: { hero: 'दुनिया', try: 'ऐप आज़माएँ', reach: 'कितनी दूर', features: 'फ़ीचर', journey: 'मैसेज का सफ़र', play: 'खेलें और प्लान करें', compare: 'Hopping क्यों', faq: 'सवाल', get: 'ऐप पाएँ' },
    railL: 'इस पेज के हिस्से',
    play: 'टैप करके आज़माएँ', close: 'डेमो बंद करें',
    radar: ['अक्षु · 1 हॉप', 'रोहन · 2 हॉप', 'अक्षु · 1 हॉप', 'कबीर · 3 हॉप', 'देव · 2 हॉप'], radarN: n => `${n} लोग मिले`,
    wHold: 'दबाकर बोलें', wTalk: 'चैनल 3 पर बोल रहे हैं…', wDone: 'चैनल 3 पर 7 लोगों को भेजा',
    cPh: 'मैसेज लिखें', cSend: 'भेजें', cDel: n => `पहुँच गया · ${n} हॉप`, cReply: ['आ रहा हूँ!', 'चाय की दुकान पर 👋', 'ठीक है, वहीं मिलते हैं'],
    sHold: 'SOS के लिए दबाएँ', sIn: 'भेजा जा रहा है', sCancel: 'रद्द करें', sSent: 'पास के 7 लोगों को SOS भेजा', sCancelled: 'रद्द हुआ, कुछ नहीं भेजा',
    mDrag: 'अक्षु को खींचें', mAway: m => `अक्षु · उस तरफ़ ${m} मी`,
    lMsg: '6 बजे गेट पर मिलो', lBtn: 'भेजें', lWire: 'दूसरे फ़ोन यह ले जाते हैं:', lRead: 'सिर्फ़ अक्षु का फ़ोन इसे पढ़ सकता है:',
    reachHint: '⟷ लोगों को दूर करने के लिए खींचें',
    dLeft: 'आम फ़ोन', dRight: 'Hopping Chat', dNoSvc: 'नेटवर्क नहीं', dMsg: 'कहाँ हो? हम गेट पर हैं', dFail: 'नहीं पहुँचा', dOk: 'पहुँच गया · 3 हॉप',
    dHint: 'बीच की लाइन खींचें', dL: 'तुलना: Hopping Chat या आम फ़ोन को ज़्यादा दिखाने के लिए खींचें',
    shake: '📳 हिलाकर भेजें', shakeOn: '📳 अब फ़ोन हिलाएँ', shakeNo: 'यहाँ मोशन उपलब्ध नहीं है',
    qHi: 'नमस्ते! मैं Hopping हूँ। नीचे कोई सवाल टैप करें।', qMore: 'सभी सवाल और जवाब', qTitle: 'Hopping से पूछें', qAgain: 'फिर से पूछें',
    gFriend: 'दोस्त का फ़ोन', gYou: 'आपका फ़ोन', gShare: 'ऐप ऑफ़लाइन शेयर करें', gSending: n => `ब्लूटूथ से भेज रहे हैं · ${n}%`, gDone: 'इंस्टॉल हो गया ✓', gHi: 'हाय बोलें', gHiMsg: 'हाय! यह चलता है 🎉', gAgain: 'फिर से',
  },
};
const T = k => STR[lang()][k] ?? STR.en[k];
const renders = [];
document.addEventListener('hc-lang', () => renders.forEach(f => f()));

/* ---------- a tiny sound, only after a tap ---------- */
let ac = null;
function beep(f = 660, d = .08, type = 'sine', v = .05) {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d + .02); } catch (e) { /* no audio */ }
}

/* ---------- 1. the tour: the world stays behind the page ---------- */
const wsec = $('.world'), root = document.documentElement;
const IDS = ['try', 'reach', 'features', 'journey', 'compare', 'play', 'faq', 'get'];
const secs = IDS.map(id => document.getElementById(id));
const rail = el('nav', 'rail'); rail.setAttribute('aria-label', T('railL'));
const railBtns = ['hero', ...IDS].map(id => {
  const b = el('button', 'rail-b'); b.type = 'button'; b.dataset.id = id;
  const dot = el('i'), lab = el('span'); b.append(dot, lab);
  b.addEventListener('click', () => { const t = id === 'hero' ? wsec : document.getElementById(id); t && t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  rail.appendChild(b); return b;
});
document.body.appendChild(rail);
renders.push(() => { rail.setAttribute('aria-label', T('railL')); railBtns.forEach(b => { b.querySelector('span').textContent = T('rail')[b.dataset.id]; b.setAttribute('aria-label', T('rail')[b.dataset.id]); }); });
let cur = 'hero', ticking = false;
function onScroll() {
  ticking = false;
  if (!wsec) return;
  const inPanel = !$('#place')?.hidden;
  const past = wsec.getBoundingClientRect().bottom < innerHeight * .45;
  let id = 'hero';
  if (past) for (const s of secs) { if (!s || !s.isConnected || s.closest('#place')) continue; const r = s.getBoundingClientRect(); if (r.top < innerHeight * .55) id = s.id; }
  root.classList.toggle('tour', past && !inPanel);
  if (id !== cur) { cur = id; railBtns.forEach(b => { const on = b.dataset.id === id; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
  if (!inPanel && window.__world && window.__world.fly) window.__world.fly(past && !reduce ? (id === 'hero' ? null : id) : null);
  // how far down the hop path you are
  const max = document.documentElement.scrollHeight - innerHeight;
  rail.style.setProperty('--p', String(max > 0 ? Math.min(1, scrollY / max) : 0));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
railBtns[0].classList.add('on');

/* ---------- 2. features: every card is a working demo ---------- */
const KINDS = ['radar', 'walkie', 'chat', 'sos', 'map', 'lock'];
$$('.feat .f').forEach((card, i) => {
  const kind = KINDS[i]; if (!kind) return;
  card.classList.add('play-f');
  const tag = el('button', 'tryme'); tag.type = 'button'; tag.setAttribute('aria-expanded', 'false'); card.appendChild(tag);
  const demo = el('div', 'demo'); demo.hidden = true; demo.id = 'demo-' + kind; tag.setAttribute('aria-controls', demo.id); card.appendChild(demo);
  const x = el('button', 'demo-x', '✕'); x.type = 'button';
  let stop = null;
  const open = () => {
    if (card.classList.contains('open')) return;
    $$('.feat .f.open').forEach(c => c.dispatchEvent(new Event('closeDemo')));
    card.classList.add('open'); tag.setAttribute('aria-expanded', 'true'); demo.hidden = false; demo.textContent = ''; demo.appendChild(x);
    stop = DEMOS[kind](demo);
    if (document.activeElement === tag) x.focus({ preventScroll: true });
  };
  const close = () => { card.classList.remove('open'); tag.setAttribute('aria-expanded', 'false'); demo.hidden = true; if (stop) stop(); stop = null; demo.textContent = ''; };
  card.addEventListener('closeDemo', close);
  card.addEventListener('click', e => { if (e.target === x) { close(); tag.focus({ preventScroll: true }); return; } open(); });
  card.addEventListener('keydown', e => { if (e.key === 'Escape' && card.classList.contains('open')) { close(); tag.focus({ preventScroll: true }); } });
  const label = () => { tag.textContent = T('play'); tag.setAttribute('aria-label', T('play') + ': ' + (card.querySelector('h3')?.textContent || '')); x.setAttribute('aria-label', T('close')); };
  label(); renders.push(() => { label(); if (card.classList.contains('open')) { close(); open(); } });
  if (fine && !reduce) {
    card.addEventListener('pointermove', e => { if (card.classList.contains('open')) return; const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; card.style.transform = `perspective(700px) rotateX(${-py * 7}deg) rotateY(${px * 9}deg) translateY(-4px)`; card.style.setProperty('--mx', `${(px + .5) * 100}%`); card.style.setProperty('--my', `${(py + .5) * 100}%`); });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  }
});

function canvasIn(box, h) {
  const c = el('canvas', 'demo-c'); c.style.height = h + 'px'; box.appendChild(c);
  const g = c.getContext('2d');
  const fit = () => { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); c.width = r.width * d; c.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); return r; };
  return { c, g, fit };
}
const ACC = '#FF7A1A', RED = '#E5232F';
const ink = () => getComputedStyle(root).getPropertyValue('--ink').trim() || '#ECE9DC';
const sub = () => getComputedStyle(root).getPropertyValue('--sub').trim() || '#A3AA90';
const line = () => getComputedStyle(root).getPropertyValue('--ln').trim() || '#30372A';

const DEMOS = {
  radar(box) {
    const { c, g, fit } = canvasIn(box, 170), n = el('div', 'demo-note', ''); box.appendChild(n);
    const dots = [[.3, -2.2], [.62, -.6], [.45, .9], [.86, 2.4], [.85, 4.6]];
    let t = 0, raf, found = new Set();
    const draw = () => {
      const r = fit(), w = r.width, h = r.height, cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 8;
      g.clearRect(0, 0, w, h); g.strokeStyle = line(); g.lineWidth = 1; g.setLineDash([3, 4]);
      for (const k of [.33, .66, 1]) { g.beginPath(); g.arc(cx, cy, R * k, 0, 7); g.stroke(); }
      g.setLineDash([]);
      const a = t % (Math.PI * 2);
      const sw = g.createConicGradient ? g.createConicGradient(a - .9, cx, cy) : null;
      if (sw) { sw.addColorStop(0, 'rgba(255,122,26,0)'); sw.addColorStop(.14, 'rgba(255,122,26,.35)'); sw.addColorStop(.145, 'rgba(255,122,26,0)'); g.fillStyle = sw; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); }
      dots.forEach(([d, ang], i) => {
        const diff = ((a - ((ang % 6.283) + 6.283) % 6.283) + 6.283) % 6.283; if (diff < .2) found.add(i);
        if (!found.has(i)) return;
        const x = cx + Math.cos(ang) * R * d, y = cy + Math.sin(ang) * R * d;
        g.fillStyle = ACC; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
        g.fillStyle = ink(); g.font = '600 11px "Space Grotesk",Mukta,sans-serif'; g.textAlign = 'center'; g.fillText(T('radar')[i], x, y - 9);
      });
      g.fillStyle = ACC; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
      n.textContent = T('radarN')(found.size);
      t += reduce ? .06 : .035; if (found.size < dots.length || !reduce) raf = requestAnimationFrame(draw);
    };
    draw(); return () => cancelAnimationFrame(raf);
  },
  walkie(box) {
    const bars = el('div', 'bars'); for (let i = 0; i < 18; i++) bars.appendChild(el('i'));
    const b = el('button', 'demo-btn hold', T('wHold')); b.type = 'button'; const n = el('div', 'demo-note', ''); box.append(bars, b, n);
    let on = false, raf;
    const tick = () => { [...bars.children].forEach((x, i) => { x.style.height = (on ? 6 + Math.abs(Math.sin(Date.now() / 90 + i)) * 26 * Math.random() : 4) + 'px'; }); raf = requestAnimationFrame(tick); };
    const down = e => { e.preventDefault(); if (on) return; on = true; b.classList.add('on'); n.textContent = T('wTalk'); beep(880, .07, 'square', .03); };
    const up = () => { if (!on) return; on = false; b.classList.remove('on'); n.textContent = T('wDone'); beep(520, .09, 'square', .03); };
    b.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, up));
    b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); }); b.addEventListener('keyup', up);
    tick(); return () => cancelAnimationFrame(raf);
  },
  chat(box) {
    const log = el('div', 'mini-chat'); log.setAttribute('aria-live', 'polite');
    const f = el('form', 'mini-form'), inp = el('input'), s = el('button', 'demo-btn', T('cSend'));
    inp.placeholder = T('cPh'); inp.maxLength = 60; inp.setAttribute('aria-label', T('cPh')); s.type = 'submit'; f.append(inp, s); box.append(log, f);
    const timers = [];
    f.addEventListener('submit', e => {
      e.preventDefault(); const v = inp.value.trim() || T('cPh'); inp.value = '';
      const me = el('div', 'mb out', v), meta = el('small', '', '…'); me.appendChild(meta); log.appendChild(me); beep(700, .05);
      const hops = 1 + Math.floor(Math.random() * 3);
      timers.push(setTimeout(() => { meta.textContent = T('cDel')(hops); }, 700 + hops * 300));
      timers.push(setTimeout(() => { const r = T('cReply'); log.appendChild(el('div', 'mb', r[Math.floor(Math.random() * r.length)])); log.scrollTop = 1e6; beep(520, .06); }, 1600 + hops * 300));
      while (log.children.length > 4) log.firstChild.remove(); log.scrollTop = 1e6;
    });
    setTimeout(() => inp.focus({ preventScroll: true }), 50);
    return () => timers.forEach(clearTimeout);
  },
  sos(box) {
    const b = el('button', 'demo-btn sos', T('sHold')); b.type = 'button'; const n = el('div', 'demo-note', ''), big = el('div', 'count', ''); box.append(big, b, n);
    let hold, iv, left = 0;
    const reset = msg => { clearTimeout(hold); clearInterval(iv); left = 0; big.textContent = ''; b.textContent = T('sHold'); b.classList.remove('on'); if (msg) n.textContent = msg; };
    const start = () => { buzz([60, 80, 60]); left = 3; big.textContent = '3'; b.textContent = T('sCancel'); b.classList.add('on'); n.textContent = T('sIn'); beep(880, .1, 'square', .03);
      iv = setInterval(() => { left--; if (left > 0) { big.textContent = String(left); beep(880, .1, 'square', .03); } else { clearInterval(iv); big.textContent = 'SOS'; n.textContent = T('sSent'); buzz([200, 100, 200, 100, 400]); b.textContent = T('sHold'); b.classList.remove('on'); box.classList.add('flash'); setTimeout(() => box.classList.remove('flash'), 900); for (let i = 0; i < 4; i++) setTimeout(() => beep(i % 2 ? 660 : 880, .2, 'square', .025), i * 220); } }, 900); };
    b.addEventListener('pointerdown', () => { if (left > 0) { reset(T('sCancelled')); award('calm'); return; } b.classList.add('arm'); hold = setTimeout(() => { b.classList.remove('arm'); start(); }, 700); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { b.classList.remove('arm'); clearTimeout(hold); }));
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (left > 0) { reset(T('sCancelled')); award('calm'); } else start(); } });
    // shake to send, like the app: phones with a motion sensor only
    let onMotion = null;
    if (window.DeviceMotionEvent && matchMedia('(pointer:coarse)').matches) {
      const sh = el('button', 'demo-btn ghost shake', T('shake')); sh.type = 'button'; box.appendChild(sh);
      let hits = [];
      onMotion = e => {
        const a = e.accelerationIncludingGravity || e.acceleration; if (!a) return;
        const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0), now = Date.now();
        if (g > 24) { hits = hits.filter(t => now - t < 900); hits.push(now); if (hits.length >= 3 && left === 0) { hits = []; start(); } }
      };
      sh.addEventListener('click', async () => {
        try { if (DeviceMotionEvent.requestPermission && (await DeviceMotionEvent.requestPermission()) !== 'granted') { n.textContent = T('shakeNo'); return; } }
        catch (err) { n.textContent = T('shakeNo'); return; }
        addEventListener('devicemotion', onMotion); sh.textContent = T('shakeOn'); sh.disabled = true; buzz(30);
      });
    }
    return () => { reset(); if (onMotion) removeEventListener('devicemotion', onMotion); };
  },
  map(box) {
    const { c, g, fit } = canvasIn(box, 170), n = el('div', 'demo-note', T('mDrag')); box.appendChild(n);
    let p = { x: .78, y: .28 }, drag = false, raf;
    const draw = () => {
      const r = fit(), w = r.width, h = r.height, cx = w / 2, cy = h / 2;
      g.clearRect(0, 0, w, h); g.strokeStyle = line(); g.lineWidth = 1;
      for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      const tx = p.x * w, ty = p.y * h, a = Math.atan2(ty - cy, tx - cx), m = Math.round(Math.hypot(tx - cx, ty - cy) * 1.4);
      g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = ACC; g.beginPath(); g.moveTo(26, 0); g.lineTo(-12, -13); g.lineTo(-5, 0); g.lineTo(-12, 13); g.closePath(); g.fill(); g.restore();
      g.fillStyle = '#7A5A9E'; g.beginPath(); g.arc(tx, ty, 9, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 10px "Space Grotesk",sans-serif'; g.textAlign = 'center'; g.fillText('P', tx, ty + 3.5);
      n.textContent = T('mAway')(m); raf = requestAnimationFrame(draw);
    };
    const move = e => { if (!drag) return; const r = c.getBoundingClientRect(); p = { x: Math.min(.97, Math.max(.03, (e.clientX - r.left) / r.width)), y: Math.min(.95, Math.max(.05, (e.clientY - r.top) / r.height)) }; };
    c.addEventListener('pointerdown', e => { drag = true; c.setPointerCapture(e.pointerId); move(e); }); c.addEventListener('pointermove', move); c.addEventListener('pointerup', () => { drag = false; });
    c.style.touchAction = 'none'; c.style.cursor = 'grab';
    draw(); return () => cancelAnimationFrame(raf);
  },
  lock(box) {
    const b = el('button', 'demo-btn', T('lBtn')); b.type = 'button';
    const w1 = el('div', 'demo-note', T('lWire')), wire = el('code', 'cipher', ''), w2 = el('div', 'demo-note', T('lRead')), plain = el('div', 'mb', '');
    box.append(b, w1, wire, w2, plain);
    const timers = [], H = '0123456789abcdef';
    b.addEventListener('click', () => {
      timers.forEach(clearTimeout); plain.textContent = ''; wire.textContent = ''; const msg = T('lMsg');
      const len = 44; let k = 0;
      const step = () => { k++; wire.textContent = Array.from({ length: len }, (_, i) => i < k * 3 ? H[Math.floor(Math.random() * 16)] : '').join(''); if (k * 3 < len) timers.push(setTimeout(step, 40)); else timers.push(setTimeout(() => { plain.textContent = msg; beep(700, .06); }, 500)); };
      step();
    });
    return () => timers.forEach(clearTimeout);
  },
};

/* ---------- 3. range: drag the line ---------- */
const lc = $('#line'), gap = $('#sGap');
if (lc && gap) {
  const hint = el('p', 'drag-hint', ''); lc.closest('.track').appendChild(hint);
  renders.push(() => { hint.textContent = T('reachHint'); });
  let dragging = false, x0 = 0, g0 = 0;
  lc.style.touchAction = 'pan-y'; lc.style.cursor = 'ew-resize';
  lc.addEventListener('pointerdown', e => { dragging = true; x0 = e.clientX; g0 = +gap.value; lc.setPointerCapture(e.pointerId); });
  lc.addEventListener('pointermove', e => {
    if (!dragging) return;
    const w = lc.getBoundingClientRect().width, v = Math.round((g0 + (e.clientX - x0) / w * 160) / 5) * 5;
    const nv = Math.max(10, Math.min(140, v)); if (nv !== +gap.value) { gap.value = nv; gap.dispatchEvent(new Event('input')); if (nv > 100 && g0 <= 100) beep(220, .12, 'triangle'); }
  });
  ['pointerup', 'pointercancel'].forEach(ev => lc.addEventListener(ev, () => { dragging = false; }));
}

/* ---------- 4. why Hopping: a duel you drag ---------- */
const cmpt = $('#cmpt');
if (cmpt) {
  const duel = el('div', 'duel rv');
  const side = (cls) => { const s = el('div', 'duel-s ' + cls); const bar = el('div', 'duel-bar'), name = el('b'), stat = el('span'); bar.append(name, stat); const msg = el('div', 'duel-msg'), st = el('small'); msg.appendChild(st); const tx = el('span'); msg.prepend(tx); s.append(bar, msg); return { s, name, stat, tx, st }; };
  const L = side('no'), R = side('yes');
  const hops = el('div', 'duel-hops'); for (let i = 0; i < 4; i++) hops.appendChild(el('i')); R.s.appendChild(hops);
  const knob = el('div', 'duel-k'), range = el('input'); range.type = 'range'; range.min = 0; range.max = 100; range.value = 50; range.className = 'duel-r';
  const hint = el('div', 'duel-hint');
  duel.append(L.s, R.s, knob, range, hint);
  cmpt.before(duel);
  const set = v => { duel.style.setProperty('--x', v + '%'); };
  range.addEventListener('input', () => { set(range.value); hint.style.opacity = '0'; });
  set(50);
  const text = () => {
    L.name.textContent = T('dLeft'); L.stat.textContent = T('dNoSvc'); L.tx.textContent = T('dMsg'); L.st.textContent = '! ' + T('dFail');
    R.name.textContent = T('dRight'); R.stat.textContent = '● mesh'; R.tx.textContent = T('dMsg'); R.st.textContent = '✓ ' + T('dOk');
    hint.textContent = '⟷ ' + T('dHint'); range.setAttribute('aria-label', T('dL'));
  };
  renders.push(text);
  // nudge once when it comes into view, so people see it moves
  if (!reduce) new IntersectionObserver((es, o) => { for (const e of es) if (e.isIntersecting) { o.disconnect(); let t = 0; const id = setInterval(() => { t += .05; const v = 50 + Math.sin(t * 3) * 18 * (1 - t / 1.5); range.value = v; set(v); if (t >= 1.5) { clearInterval(id); range.value = 50; set(50); } }, 30); } }, { threshold: .6 }).observe(duel);
}

/* ---------- 5. questions: ask them like a chat ---------- */
const faqList = $('#faqList');
if (faqList) {
  const chat = el('div', 'qchat rv'), head = el('div', 'qchat-h'), log = el('div', 'qchat-log'), chips = el('div', 'qchat-c');
  log.setAttribute('aria-live', 'polite'); log.setAttribute('role', 'log');
  chat.append(head, log, chips);
  const more = el('details', 'faq-all'), sum = el('summary');
  faqList.before(chat); faqList.before(more); more.append(sum, faqList);
  const asked = new Set(); let busy = false;
  const bubble = (t, out) => { const b = el('div', 'qb' + (out ? ' out' : ''), t); log.appendChild(b); log.scrollTop = 1e6; return b; };
  function reset() {
    log.textContent = ''; asked.clear(); bubble(T('qHi'), false); chipsRender();
    head.textContent = ''; const av = el('span', 'qav', 'H'), nm = el('b', '', T('qTitle')), on = el('small', '', '● online · 0 bars'); head.append(av, nm, on);
    sum.textContent = T('qMore');
  }
  function chipsRender() {
    chips.textContent = '';
    const faq = window.HC && window.HC.S ? window.HC.S('faq') : [];
    faq.forEach(([q, a], i) => {
      if (asked.has(i)) return;
      const c = el('button', 'chip', q); c.type = 'button';
      c.addEventListener('click', () => {
        if (busy) return; busy = true; asked.add(i); if (asked.size >= 3) award('curious'); bubble(q, true); chipsRender(); beep(700, .05);
        const dots = el('div', 'qb typing'); for (let k = 0; k < 3; k++) dots.appendChild(el('i')); log.appendChild(dots); log.scrollTop = 1e6;
        setTimeout(() => { dots.remove(); bubble(a, false); beep(520, .06); busy = false; }, reduce ? 200 : 650 + Math.min(1400, a.length * 8));
      });
      chips.appendChild(c);
    });
    if (!chips.children.length) { const c = el('button', 'chip again', T('qAgain')); c.type = 'button'; c.onclick = reset; chips.appendChild(c); }
  }
  renders.push(reset);
}

/* ---------- 6. get the app: from a friend's phone to yours ---------- */
const steps = $('.get-steps');
if (steps) {
  const box = el('div', 'share rv');
  const ph = (cls) => { const p = el('div', 'shp ' + cls), t = el('small'), sc = el('div', 'shp-sc'); p.append(t, sc); return { p, t, sc }; };
  const A = ph('a'), B = ph('b'), link = el('div', 'shp-link'); for (let i = 0; i < 6; i++) link.appendChild(el('i'));
  box.append(A.p, link, B.p); steps.before(box);
  let timer = null;
  function idle() {
    clearInterval(timer); box.classList.remove('go', 'done');
    A.t.textContent = T('gFriend'); B.t.textContent = T('gYou');
    A.sc.textContent = ''; B.sc.textContent = '';
    const icon = el('img'); icon.src = 'assets/icon-192.png'; icon.alt = ''; icon.width = 56; icon.height = 56;
    const btn = el('button', 'demo-btn', T('gShare')); btn.type = 'button'; btn.addEventListener('click', go);
    A.sc.append(icon, btn);
    const wait = el('div', 'shp-wait'); B.sc.appendChild(wait);
  }
  function go() {
    box.classList.add('go'); let n = 0; const st = el('div', 'demo-note', T('gSending')(0)), bar = el('div', 'shp-bar'), fill = el('i'); bar.appendChild(fill);
    B.sc.textContent = ''; B.sc.append(st, bar); beep(660, .06);
    timer = setInterval(() => {
      n = Math.min(100, n + (reduce ? 25 : 3 + Math.round(Math.random() * 4))); st.textContent = T('gSending')(n); fill.style.width = n + '%';
      if (n >= 100) { clearInterval(timer); box.classList.remove('go'); box.classList.add('done'); done(); }
    }, 90);
  }
  function done() {
    B.sc.textContent = ''; const icon = el('img'); icon.src = 'assets/icon-192.png'; icon.alt = ''; icon.width = 56; icon.height = 56;
    const ok = el('div', 'demo-note', T('gDone')), hi = el('button', 'demo-btn', T('gHi')); hi.type = 'button';
    hi.addEventListener('click', () => { A.sc.textContent = ''; A.sc.appendChild(el('div', 'mb', T('gHiMsg'))); const again = el('button', 'demo-btn ghost', T('gAgain')); again.type = 'button'; again.onclick = idle; A.sc.appendChild(again); beep(880, .08); });
    B.sc.append(icon, ok, hi); beep(990, .1);
  }
  renders.push(idle);
}

/* ---------- play and plan: the story starts in the world above ---------- */
$('#pStory')?.addEventListener('click', () => {
  const w = $('#top'); if (!w) return;
  w.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  setTimeout(() => window.__world && window.__world.storyStart && window.__world.storyStart(), reduce ? 50 : 700);
});

/* ---------- life of a message: scroll the steps, the picture follows ---------- */
const jy = $('#jyC');
if (jy) {
  const items = $$('.jy-steps li'), g = jy.getContext('2d');
  let prog = 0, shown = 0, raf = 0, seen = false, last = -1;
  const css = v => getComputedStyle(root).getPropertyValue(v).trim();
  function measure() {
    // how far through the steps: 0 at the first, 6 past the last
    const mid = innerHeight * .55; let p = 0;
    items.forEach((li, i) => { const r = li.getBoundingClientRect(); if (r.top < mid) p = i + Math.min(1, (mid - r.top) / Math.max(1, r.height)); });
    prog = Math.min(5.999, p);
    const s = Math.floor(prog);
    if (s !== last) { last = s; items.forEach((li, i) => li.classList.toggle('on', i === s)); if (s === 5 && !seen) { seen = true; award('reader'); } }
  }
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  function draw() {
    raf = 0;
    shown += (prog - shown) * (reduce ? 1 : .12);
    const r = jy.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = r.width, h = r.height;
    if (jy.width !== Math.round(w * d)) { jy.width = Math.round(w * d); jy.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const ink = css('--ink') || '#ECE9DC', sub = css('--sub') || '#A3AA90', ln = css('--ln') || '#30372A', acc = css('--acc') || ACC;
    const s = Math.floor(shown), f = shown - s, hi = lang() === 'hi';
    // the ground: phones sit at their real distance, 0 to 400 m
    const L0 = Math.max(56, w * .1), L1 = w - Math.max(56, w * .1), M = m => L0 + (L1 - L0) * m / 400, y = h * .5, R = (L1 - L0) / 4 * 1.04;
    const gr = g.createLinearGradient(0, y, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, acc + '10'); g.fillStyle = gr; g.fillRect(0, y, w, h - y);
    g.fillStyle = ln; for (let gx = 14; gx < w; gx += 22) for (let gy = 14; gy < h; gy += 22) g.fillRect(gx, gy, 1.2, 1.2);
    g.strokeStyle = ln; g.lineWidth = 2; g.setLineDash([2, 7]); g.beginPath(); g.moveTo(L0 - 30, y + 30); g.lineTo(L1 + 30, y + 30); g.stroke(); g.setLineDash([]);
    // progress through the six steps
    const bw = (w - 40 - 5 * 6) / 6; for (let i = 0; i < 6; i++) { const fill = i < s ? 1 : i === s ? Math.max(.08, f) : 0; g.fillStyle = ln; g.beginPath(); g.roundRect(20 + i * (bw + 6), 18, bw, 4, 2); g.fill(); if (fill) { g.fillStyle = acc; g.beginPath(); g.roundRect(20 + i * (bw + 6), 18, bw * fill, 4, 2); g.fill(); } }
    g.fillStyle = sub; g.font = '600 12px "Space Grotesk",Mukta,sans-serif'; g.textAlign = 'left'; g.fillText((hi ? 'कदम ' : 'Step ') + (s + 1) + ' / 6', 20, 42);
    // distance scale
    const ay = h - 30; g.strokeStyle = ln; g.lineWidth = 1; g.beginPath(); g.moveTo(M(0), ay); g.lineTo(M(400), ay); g.stroke(); g.font = '600 11px "Space Grotesk",sans-serif'; g.textAlign = 'center';
    for (let m = 0; m <= 400; m += 100) { g.beginPath(); g.moveTo(M(m), ay - 4); g.lineTo(M(m), ay + 4); g.stroke(); g.fillStyle = m === 400 ? ink : sub; g.fillText(m + ' m', M(m), ay + 18); }
    // phones: you, two strangers, the walker, Akshu
    const walkIn = s < 4 ? 0 : s === 4 ? ease(Math.min(1, f * 1.6)) : 1;
    const N = [
      { x: M(0), y, t: hi ? 'आप' : 'You', c: acc },
      { x: M(100), y, t: '?', c: sub }, { x: M(200), y, t: '?', c: sub },
      { x: M(300), y: y + (1 - walkIn) * 40, t: '?', c: sub, a: walkIn },
      { x: M(400), y, t: hi ? 'अक्षु' : 'Akshu', c: '#9A7AC4' },
    ];
    // range circles of phones holding the message
    const holder = s < 2 ? 0 : s === 2 ? (f < .5 ? 1 : 2) : s === 3 ? 2 : s === 4 ? (f < .65 ? 2 : 3) : 4;
    for (let i = 0; i <= Math.min(holder, 3); i++) { const n = N[i]; g.strokeStyle = acc; g.globalAlpha = i === holder ? .55 : .15; g.setLineDash([5, 6]); g.beginPath(); g.arc(n.x, n.y, R, 0, 7); g.stroke(); }
    g.setLineDash([]); g.globalAlpha = 1;
    // links between phones that are in range
    for (let i = 0; i < 4; i++) { const a = N[i], b = N[i + 1]; const dd = Math.hypot(b.x - a.x, b.y - a.y); if (dd > R * 1.02 || (b.a === 0)) continue; g.strokeStyle = ln; g.lineWidth = 2; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    if (s === 3 || (s === 4 && walkIn < .9)) { const a = N[2], b = N[4]; g.strokeStyle = css('--sos') || RED; g.globalAlpha = .7; g.setLineDash([3, 6]); g.beginPath(); g.moveTo(a.x + 16, a.y); g.lineTo(b.x - 16, b.y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; g.fillStyle = css('--sos') || RED; g.font = '600 13px "Space Grotesk",Mukta,sans-serif'; g.textAlign = 'center'; g.fillText(lang() === 'hi' ? 'बहुत दूर' : 'too far', (a.x + b.x) / 2, a.y - 10); }
    // phones
    const had = i => i === 0 || i <= holder || (i === 4 && s === 5 && f > .4);
    N.forEach((n, i) => {
      if (n.a === 0) return; g.globalAlpha = n.a === undefined ? 1 : n.a;
      const lit = had(i), col = i === 4 && lit ? n.c : lit ? acc : n.c, pw = 30, ph = 52;
      if (i === holder) { g.shadowColor = acc; g.shadowBlur = 22; }
      g.fillStyle = css('--s2') || '#242A1C'; g.strokeStyle = col; g.lineWidth = 2.5;
      g.beginPath(); g.roundRect(n.x - pw / 2, n.y - ph / 2, pw, ph, 7); g.fill(); g.stroke(); g.shadowBlur = 0;
      g.fillStyle = col; g.globalAlpha *= lit ? .35 : .12; g.beginPath(); g.roundRect(n.x - pw / 2 + 4, n.y - ph / 2 + 6, pw - 8, ph - 14, 3); g.fill(); g.globalAlpha = n.a === undefined ? 1 : n.a;
      g.fillStyle = col; g.fillRect(n.x - 4, n.y + ph / 2 - 5, 8, 2);
      g.fillStyle = i === 0 || i === 4 ? ink : lit ? acc : sub; g.font = '600 13px "Space Grotesk",Mukta,sans-serif'; g.textAlign = 'center'; g.fillText(n.t, n.x, n.y + ph / 2 + 18);
      g.globalAlpha = 1;
    });
    // the message: where it is now
    let mx, my;
    if (s <= 1) { mx = N[0].x; my = y - 56; }
    else if (s === 2) { const k = ease(f < .5 ? f * 2 : (f - .5) * 2), a = f < .5 ? N[0] : N[1], b = f < .5 ? N[1] : N[2]; mx = a.x + (b.x - a.x) * k; my = y - 56 - Math.sin(k * Math.PI) * 26; }
    else if (s === 3) { mx = N[2].x; my = y - 56; }
    else if (s === 4) { if (f < .65) { mx = N[2].x; my = y - 56; } else { const k = ease((f - .65) / .35); const a = N[2], b = N[3]; mx = a.x + (b.x - a.x) * k; my = (y - 56) - Math.sin(k * Math.PI) * 26; } }
    else { const k = ease(Math.min(1, f * 2)); const a = N[3], b = N[4]; mx = a.x + (b.x - a.x) * k; my = (y - 56) - Math.sin(k * Math.PI) * 26; }
    const locked = !(s === 0 || (s === 1 && f < .35) || (s === 5 && f > .55));
    const text = locked ? (s >= 2 && s < 5 ? '9f#Qa·x2@…' : '🔒 9f#Qa·x2@…') : (lang() === 'hi' ? '6 बजे गेट पर मिलो' : 'Meet at the gate at 6');
    g.font = '600 13px "Space Grotesk",Mukta,sans-serif';
    const tw = g.measureText(text).width + 22, bx = Math.max(14, Math.min(w - tw - 14, mx - tw / 2));
    const lt = root.dataset.theme === 'light'; g.fillStyle = locked ? (lt ? '#FFF3E6' : '#1C2016') : acc; g.strokeStyle = acc; g.lineWidth = 1.5;
    g.beginPath(); g.roundRect ? g.roundRect(bx, my - 15, tw, 30, 10) : g.rect(bx, my - 15, tw, 30); g.fill(); g.stroke();
    g.fillStyle = locked ? (lt ? '#B4520A' : '#FFB067') : '#1A1206'; g.textAlign = 'left'; g.fillText(text, bx + 11, my + 5);
    // small captions per step
    g.textAlign = 'center'; g.fillStyle = sub; g.font = '500 13px Mukta,sans-serif';
    if (s === 2) { const n = N[f < .5 ? 1 : 2]; g.fillText(lang() === 'hi' ? '🔒 पढ़ नहीं सकता' : "🔒 can't read it", n.x, n.y + 64); }
    if (s === 3) { g.font = '22px sans-serif'; g.fillText('⏳', N[2].x, y - 92); }
    if (s === 4 && walkIn > .9) { g.fillText(lang() === 'hi' ? 'क्या है? · क्या चाहिए?' : 'what do you have? · what do you need?', (N[2].x + N[3].x) / 2, y + 80); }
    if (s === 5 && f > .55) { const k = ease(Math.min(1, (f - .55) / .45)); const x = N[4].x + (N[0].x - N[4].x) * k; g.fillStyle = css('--pos') || '#9BD35A'; g.font = '700 15px "Space Grotesk",sans-serif'; g.fillText('✓✓', x, y + 80); }
    if (Math.abs(prog - shown) > .002) raf = requestAnimationFrame(draw);
  }
  const kick = () => { measure(); if (!raf) raf = requestAnimationFrame(draw); };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
  document.addEventListener('hc-lang', kick); new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  kick();
}

/* ---------- on phones the quest card stays small; tap it for the hint ---------- */
const quest = $('#quest');
if (quest) quest.addEventListener('click', e => { if (e.target.closest('a,button')) return; quest.classList.toggle('open'); });

/* ---------- go ---------- */
renders.forEach(f => f());
// new blocks reveal like the rest of the page
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.duel.rv,.qchat.rv,.share.rv').forEach(x => io.observe(x));
onScroll();
window.__page = { get tour() { return root.classList.contains('tour'); }, get section() { return cur; } };
})();
