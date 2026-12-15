/* Trip planner: will your group stay connected with no network?
 * Planning numbers, not guarantees: about 100 m between two phones in the open,
 * less among trees, crowds and walls. Plans stay in the link and on this device.
 */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let lang = localStorage.getItem('hc-lang') || ((navigator.languages || [navigator.language || 'en']).some(l => /^hi\b/i.test(l)) ? 'hi' : 'en');
const award = id => { try { window.HCB && window.HCB.award(id); } catch (e) { /* optional */ } };
const RANGE = { open: 100, forest: 60, crowd: 50, indoor: 30 };
const SAFE = .8; // plan for 80% of the range, so a pocket or a tree does not break the chain

const STR = {
  en: {
    h: 'Trip planner', lead: 'Tell us about your trip. We will tell you how far apart your group can spread and still pass messages, and give you a checklist.',
    act: 'What are you planning?', acts: { trek: 'Trek or hike', fest: 'Festival or big crowd', travel: 'Travel', flood: 'Flood or cyclone prep' },
    n: 'People with the app', where: 'Where will you be?', wheres: { open: 'Open ground', forest: 'Forest or hills', crowd: 'Crowd or market', indoor: 'Buildings, indoors' },
    spread: 'How spread out can the group get?', m: v => v >= 1000 ? `${(v / 1000).toFixed(1)} km` : `${v} m`,
    res: 'Your plan', ok: 'Your group can stay connected.', no: 'Your group may lose touch.',
    gap: g => `Keep every gap between two people under about ${g} m.`,
    reach: (n, r) => `With ${n} people in a line, messages can hop about ${r} end to end.`,
    short: k => `You would need about ${k} more people with the app, spaced out, to cover that.`,
    alt: g => `Or: walk closer together, and agree on regroup points about every ${g}.`,
    note: 'Planning numbers, not guarantees. Phones in pockets, rain and walls shorten range. If you have any signal, call 112 in an emergency.',
    list: 'Checklist', print: 'Print or save as PDF', share: 'Share this plan', copied: 'Link copied', done: n => `${n} done`,
    common: ['Install Hopping Chat on every phone while you still have internet', 'Add each other and make a group chat', 'Turn on Bluetooth and allow nearby devices', 'Test it at home in airplane mode, with Bluetooth on', 'Pick a walkie channel for the group (1 to 9)', 'Charge phones and carry a power bank'],
    extra: {
      trek: ['Download offline maps for the route', 'Agree on a leader and a sweeper who walks last', 'Agree on regroup points: junctions, streams, passes', 'Leave your route and return time with someone at home', 'Carry a whistle and a headlamp'],
      fest: ['Agree on a meeting point you cannot miss', 'Photograph everyone in the morning, so you know what they wear', 'Put a card with your number in each child\'s pocket', 'Keep phones in hand or a front pocket: bodies block the signal', 'If a child is missing, go to the nearest police or help booth at once'],
      travel: ['Save addresses and bookings offline', 'Note the local emergency number', 'Share the app with travel partners at the start', 'Keep a paper copy of key phone numbers'],
      flood: ['Get neighbours on the app too: every phone makes the mesh stronger', 'Agree on a family meeting point on high ground, and a second one', 'Save 112 and local helplines', 'Keep power banks charged, and a solar charger if you can', 'Follow official warnings and evacuate when told'],
    },
  },
  hi: {
    h: 'ट्रिप प्लानर', lead: 'अपनी ट्रिप के बारे में बताइए। हम बताएँगे कि आपका ग्रुप कितना फैलकर भी मैसेज भेज सकता है, और एक चेकलिस्ट देंगे।',
    act: 'आप क्या प्लान कर रहे हैं?', acts: { trek: 'ट्रेक या हाइक', fest: 'मेला या बड़ी भीड़', travel: 'यात्रा', flood: 'बाढ़ या चक्रवात की तैयारी' },
    n: 'ऐप वाले लोग', where: 'आप कहाँ होंगे?', wheres: { open: 'खुली जगह', forest: 'जंगल या पहाड़', crowd: 'भीड़ या बाज़ार', indoor: 'इमारतें, अंदर' },
    spread: 'ग्रुप कितना फैल सकता है?', m: v => v >= 1000 ? `${(v / 1000).toFixed(1)} किमी` : `${v} मी`,
    res: 'आपका प्लान', ok: 'आपका ग्रुप जुड़ा रह सकता है।', no: 'आपका ग्रुप संपर्क खो सकता है।',
    gap: g => `किन्हीं दो लोगों के बीच की दूरी लगभग ${g} मीटर से कम रखें।`,
    reach: (n, r) => `एक लाइन में ${n} लोगों के साथ मैसेज एक सिरे से दूसरे तक लगभग ${r} हॉप कर सकते हैं।`,
    short: k => `इतनी दूरी के लिए लगभग ${k} और ऐप वाले लोग चाहिए, बीच-बीच में।`,
    alt: g => `या: पास-पास चलें, और लगभग हर ${g} पर मिलने की जगह तय करें।`,
    note: 'ये प्लानिंग के अंदाज़े हैं, गारंटी नहीं। जेब में फ़ोन, बारिश और दीवारें रेंज घटाते हैं। कोई भी सिग्नल हो तो आपातकाल में 112 पर कॉल करें।',
    list: 'चेकलिस्ट', print: 'प्रिंट करें या PDF सेव करें', share: 'यह प्लान शेयर करें', copied: 'लिंक कॉपी हुआ', done: n => `${n} पूरे`,
    common: ['इंटरनेट रहते ही हर फ़ोन पर Hopping Chat इंस्टॉल करें', 'एक-दूसरे को जोड़ें और ग्रुप चैट बनाएँ', 'ब्लूटूथ चालू करें और पास के डिवाइस की अनुमति दें', 'घर पर एयरप्लेन मोड में, ब्लूटूथ चालू रखकर टेस्ट करें', 'ग्रुप के लिए वॉकी चैनल चुनें (1 से 9)', 'फ़ोन चार्ज करें और पावर बैंक रखें'],
    extra: {
      trek: ['रास्ते के ऑफ़लाइन मैप डाउनलोड करें', 'एक लीडर और सबसे पीछे चलने वाला स्वीपर तय करें', 'मिलने की जगहें तय करें: मोड़, नाले, दर्रे', 'अपना रास्ता और लौटने का समय घर पर किसी को बताएँ', 'सीटी और हेडलैंप रखें'],
      fest: ['ऐसी मिलने की जगह तय करें जो छूट न सके', 'सुबह सबकी फ़ोटो लें, ताकि पता रहे किसने क्या पहना है', 'हर बच्चे की जेब में आपके नंबर वाला कार्ड रखें', 'फ़ोन हाथ में या आगे की जेब में रखें: शरीर सिग्नल रोकते हैं', 'बच्चा न मिले तो तुरंत पास की पुलिस या हेल्प बूथ पर जाएँ'],
      travel: ['पते और बुकिंग ऑफ़लाइन सेव करें', 'वहाँ का आपातकालीन नंबर नोट करें', 'शुरू में ही साथियों के साथ ऐप शेयर करें', 'ज़रूरी नंबरों की कागज़ पर कॉपी रखें'],
      flood: ['पड़ोसियों को भी ऐप पर लाएँ: हर फ़ोन मेश को मज़बूत करता है', 'ऊँची जगह पर परिवार के मिलने की जगह तय करें, और एक दूसरी भी', '112 और स्थानीय हेल्पलाइन सेव करें', 'पावर बैंक चार्ज रखें, हो सके तो सोलर चार्जर भी', 'सरकारी चेतावनी मानें और कहा जाए तो जगह खाली करें'],
    },
  },
};
const T = k => STR[lang][k];
const st = { act: 'trek', n: 6, where: 'open', spread: 400 };
let ticks = {}; try { ticks = JSON.parse(localStorage.getItem('hc-plan-ticks') || '{}') || {}; } catch (e) { ticks = {}; }
let touched = false;
// a shared link carries the plan
{ const h = new URLSearchParams(location.hash.slice(1)); if (h.get('a') in STR.en.acts) st.act = h.get('a'); if (h.get('w') in RANGE) st.where = h.get('w'); const n = +h.get('n'), s = +h.get('s'); if (n >= 2 && n <= 60) st.n = n; if (s >= 50 && s <= 3000) st.spread = s; }

function seg(name, opts) {
  const box = $(`#${name}`); box.textContent = '';
  Object.entries(opts).forEach(([k, v]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = v; b.setAttribute('aria-pressed', String(st[name === 'pAct' ? 'act' : 'where'] === k));
    b.onclick = () => { st[name === 'pAct' ? 'act' : 'where'] = k; change(); }; box.appendChild(b);
  });
}
function change() { if (!touched) { touched = true; award('planner'); } render(); }
function render() {
  document.documentElement.lang = lang;
  $$('.tg button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  $('#pH').textContent = T('h'); $('#pLead').textContent = T('lead');
  $('#pActL').textContent = T('act'); $('#pWhereL').textContent = T('where'); $('#pNL').textContent = T('n'); $('#pSpreadL').textContent = T('spread');
  seg('pAct', T('acts')); seg('pWhere', T('wheres'));
  $('#pN').value = st.n; $('#pNV').textContent = st.n; $('#pSpread').value = st.spread; $('#pSpreadV').textContent = T('m')(st.spread);
  const r = RANGE[st.where], gap = Math.round(r * SAFE), reach = (st.n - 1) * gap, ok = reach >= st.spread;
  $('#pResH').textContent = T('res');
  const v = $('#pVerdict'); v.textContent = ok ? T('ok') : T('no'); v.className = 'p-verdict ' + (ok ? 'ok' : 'no');
  const out = [T('gap')(gap), T('reach')(st.n, T('m')(reach))];
  if (!ok) { out.push(T('short')(Math.ceil(st.spread / gap) + 1 - st.n)); out.push(T('alt')(T('m')(Math.max(gap, Math.round(reach / 50) * 50)))); }
  const ul = $('#pOut'); ul.textContent = ''; out.forEach(s => { const li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
  $('#pNote').textContent = T('note');
  drawLine(gap, ok);
  // checklist
  $('#pListH').textContent = T('list'); $('#pPrint').textContent = T('print'); $('#pShare').textContent = T('share');
  const items = [...T('common'), ...T('extra')[st.act]], keys = [...STR.en.common, ...STR.en.extra[st.act]];
  const cl = $('#pList'); cl.textContent = ''; let n = 0;
  items.forEach((s, i) => {
    const k = keys[i], li = document.createElement('li'), lab = document.createElement('label'), c = document.createElement('input');
    c.type = 'checkbox'; c.checked = !!ticks[k]; if (c.checked) n++;
    c.onchange = () => { ticks[k] = c.checked; try { localStorage.setItem('hc-plan-ticks', JSON.stringify(ticks)); } catch (e) { /* private mode */ } render(); };
    lab.append(c, document.createTextNode(' ' + s)); li.appendChild(lab); cl.appendChild(li);
  });
  $('#pDone').textContent = T('done')(`${n}/${items.length}`);
  history.replaceState(null, '', `#a=${st.act}&w=${st.where}&n=${st.n}&s=${st.spread}`);
}
function drawLine(gap, ok) {
  const c = $('#pLine'), g = c.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), w = c.parentElement.clientWidth, h = 110;
  c.width = w * d; c.height = h * d; c.style.height = h + 'px'; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  const pad = 26, len = w - pad * 2, sc = len / st.spread, y = 56;
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const acc = css('--acc') || '#FF7A1A', sub = css('--sub') || '#A3AA90', sos = css('--sos') || '#E5232F';
  // people spread evenly over the distance
  const n = st.n, xs = Array.from({ length: n }, (_, i) => pad + (n === 1 ? 0 : i * len / (n - 1)));
  const step = st.spread / Math.max(1, n - 1);
  for (let i = 0; i < n - 1; i++) { const good = step <= gap; g.strokeStyle = good ? acc : sos; g.lineWidth = 2.5; g.setLineDash(good ? [] : [4, 6]); g.beginPath(); g.moveTo(xs[i], y); g.lineTo(xs[i + 1], y); g.stroke(); }
  g.setLineDash([]);
  for (const x of xs.length > 40 ? xs.filter((_, i) => i % 2 === 0 || i === n - 1) : xs) { g.fillStyle = acc; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  g.fillStyle = sub; g.font = '500 13px Mukta,sans-serif'; g.textAlign = 'center';
  g.fillText(T('m')(Math.round(step)) + (lang === 'hi' ? ' का फ़ासला' : ' apart'), w / 2, y - 18);
  g.textAlign = 'left'; g.fillText('0', pad - 4, y + 30); g.textAlign = 'right'; g.fillText(T('m')(st.spread), w - pad + 4, y + 30);
  // one phone's reach to scale
  g.strokeStyle = sub; g.globalAlpha = .5; g.beginPath(); g.moveTo(pad, y + 44); g.lineTo(pad + Math.min(len, gap * sc), y + 44); g.stroke(); g.globalAlpha = 1;
}
$('#pN').addEventListener('input', e => { st.n = +e.target.value; change(); });
$('#pSpread').addEventListener('input', e => { st.spread = +e.target.value; change(); });
$('#pPrint').onclick = () => { award('planner'); print(); };
$('#pShare').onclick = () => { const url = location.href; if (navigator.share) navigator.share({ title: 'Hopping Chat · ' + T('h'), url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => { $('#pShare').textContent = T('copied'); }); };
$$('.tg button').forEach(b => b.onclick = () => { lang = b.dataset.lang; localStorage.setItem('hc-lang', lang); render(); });
addEventListener('resize', () => render());
render();
})();
