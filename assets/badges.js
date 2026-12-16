/* Shared by every page:
 * - badges you earn around the site, kept on this device only (localStorage)
 * - a note when you are offline (the site keeps working: see sw.js)
 * - registering the offline cache
 */
(() => {
'use strict';
const me = document.currentScript;
const ROOT = new URL('../', me.src); // assets/ → site root
const lang = () => (window.HC && window.HC.lang) || document.documentElement.lang || 'en';
const hi = () => lang().startsWith('hi');

const LIST = [
  ['explorer', '🧭', 'Explorer', 'Visit all 7 scenes in the world', 'खोजी', 'दुनिया के सभी 7 दृश्य देखें'],
  ['relay', '📡', 'Long relay', 'Send a message 5 or more hops', 'लंबी रिले', '5 या ज़्यादा हॉप तक मैसेज भेजें'],
  ['walkie', '📻', 'Over and out', 'Talk on the walkie', 'ओवर एंड आउट', 'वॉकी पर बोलें'],
  ['quests', '🏁', 'Every phone is a tower', 'Finish all 6 quests', 'हर फ़ोन एक टावर', 'सभी 6 क्वेस्ट पूरे करें'],
  ['hero', '🤝', 'Found Akshu', 'Finish the story at the mela', 'अक्षु मिल गई', 'मेले वाली कहानी पूरी करें'],
  ['speedy', '⚡', 'Quick find', 'Find Akshu in under 30 seconds', 'फटाफट', '30 सेकंड से कम में अक्षु को ढूँढें'],
  ['calm', '🧘', 'Calm under pressure', 'Cancel an SOS countdown', 'शांत दिमाग', 'SOS की गिनती रद्द करें'],
  ['curious', '💬', 'Curious', 'Ask 3 questions in the chat', 'जिज्ञासु', 'चैट में 3 सवाल पूछें'],
  ['reader', '✉️', 'Message whisperer', 'Follow a message from start to end', 'मैसेज का सफ़र', 'एक मैसेज का पूरा सफ़र देखें'],
  ['builder', '🔗', 'Chain builder', 'Solve 3 chain puzzles', 'चेन बिल्डर', '3 चेन पहेलियाँ हल करें'],
  ['master', '🏆', 'Mesh master', 'Solve every chain puzzle', 'मेश मास्टर', 'सभी चेन पहेलियाँ हल करें'],
  ['planner', '🗺️', 'Ready to go', 'Make a trip plan', 'तैयार', 'एक ट्रिप प्लान बनाएँ'],
  ['owl', '🦉', 'Night owl', 'Visit the world after dark, your time', 'उल्लू', 'अपने समय पर रात में दुनिया देखें'],
  ['photographer', '📷', 'Photographer', 'Take a photo in photo mode', 'फ़ोटोग्राफ़र', 'फ़ोटो मोड में फ़ोटो लें'],
  ['driver', '🛺', 'Driver', 'Get into a vehicle in the world', 'चालक', 'दुनिया में किसी गाड़ी में बैठें'],
  ['pilot', '🛸', 'Drone pilot', 'Fly the drone relay', 'ड्रोन पायलट', 'ड्रोन रिले उड़ाएँ'],
  ['agent', '🎯', 'Field agent', 'Finish 3 missions', 'फ़ील्ड एजेंट', '3 मिशन पूरे करें'],
  ['legend', '🏆', 'Mesh legend', 'Finish every mission', 'मेश लेजेंड', 'सारे मिशन पूरे करें'],
  ['offline', '📴', 'No bars needed', 'Open this site while offline', 'बिना सिग्नल', 'ऑफ़लाइन रहते हुए यह साइट खोलें'],
];
const KEY = 'hc-badges';
let got = {};
try { got = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { got = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (e) { /* private mode */ } };
const info = id => { const b = LIST.find(x => x[0] === id); return b && { id, icon: b[1], name: hi() ? b[4] : b[2], how: hi() ? b[5] : b[3] }; };

/* toasts */
let tray = null;
function toast(html, cls = '') {
  if (!tray) { tray = document.createElement('div'); tray.className = 'hc-toasts'; tray.setAttribute('aria-live', 'polite'); document.body.appendChild(tray); }
  const t = document.createElement('div'); t.className = 'hc-toast ' + cls; t.append(...html); tray.appendChild(t);
  setTimeout(() => t.classList.add('out'), 3600); setTimeout(() => t.remove(), 4200);
}
function award(id) {
  const b = info(id); if (!b || got[id]) return false;
  got[id] = Date.now(); save();
  const i = document.createElement('span'); i.className = 'hc-ti'; i.textContent = b.icon;
  const w = document.createElement('span'); const s = document.createElement('small'); s.textContent = hi() ? 'नया बैज' : 'Badge earned'; const n = document.createElement('b'); n.textContent = b.name; w.append(s, n);
  toast([i, w], 'badge'); try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate([30, 40, 30]); } catch (e) {}
  document.dispatchEvent(new CustomEvent('hc-badge', { detail: id }));
  renderShelves(); return true;
}
/** Any element with data-badges gets the full shelf. */
function renderShelves() {
  document.querySelectorAll('[data-badges]').forEach(box => {
    box.textContent = '';
    const head = document.createElement('p'); head.className = 'hc-bc'; const n = Object.keys(got).filter(k => info(k)).length;
    head.textContent = hi() ? `${LIST.length} में से ${n} बैज · सिर्फ़ इस डिवाइस पर सेव` : `${n} of ${LIST.length} badges · saved on this device only`;
    const bar = document.createElement('div'); bar.className = 'hc-bar'; const fill = document.createElement('i'); fill.style.width = (n / LIST.length * 100) + '%'; bar.appendChild(fill);
    bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', 0); bar.setAttribute('aria-valuemax', LIST.length); bar.setAttribute('aria-valuenow', n); bar.setAttribute('aria-label', head.textContent);
    const ul = document.createElement('ul'); ul.className = 'hc-shelf';
    // earned first, then the rest in their usual order
    [...LIST].sort((x, y) => (got[y[0]] ? 1 : 0) - (got[x[0]] ? 1 : 0)).forEach(([id]) => { const b = info(id), li = document.createElement('li'); li.className = got[id] ? 'on' : '';
      const md = document.createElement('span'); md.className = 'md'; md.textContent = b.icon; if (!got[id]) { const lk = document.createElement('em'); lk.setAttribute('aria-label', hi() ? 'बंद' : 'locked'); lk.textContent = '🔒'; md.appendChild(lk); }
      const t = document.createElement('b'); t.textContent = b.name; const h = document.createElement('small'); h.textContent = b.how; li.append(md, t, h); ul.appendChild(li); });
    box.append(head, bar, ul);
  });
}
window.HCB = { award, has: id => !!got[id], list: () => LIST.map(b => info(b[0])), count: () => Object.keys(got).length, render: renderShelves };
document.addEventListener('hc-lang', renderShelves);
document.addEventListener('DOMContentLoaded', renderShelves);
if (document.readyState !== 'loading') renderShelves();

/* offline note */
function offlineNote() {
  if (navigator.onLine) return;
  const s = document.createElement('span'); s.className = 'hc-ti'; s.textContent = '📴';
  const w = document.createElement('span'); const b = document.createElement('b'); b.textContent = hi() ? 'आप ऑफ़लाइन हैं' : "You're offline"; const m = document.createElement('small'); m.textContent = hi() ? 'और यह साइट फिर भी चल रही है, बिल्कुल ऐप की तरह।' : 'and this site still works, just like the app.'; w.append(b, m);
  toast([s, w], 'off'); award('offline');
}
addEventListener('offline', offlineNote);
addEventListener('load', () => setTimeout(offlineNote, 600));

/* the offline cache */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => { navigator.serviceWorker.register(new URL('sw.js', ROOT), { scope: ROOT.pathname }).catch(() => {}); });
}
})();
