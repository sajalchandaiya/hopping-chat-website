(()=>{
'use strict';
document.documentElement.classList.add('js');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();

/* ---------- strings ---------- */
const T={en:{},hi:{
nTry:'आज़माएँ',nReach:'दूरी',nFeat:'फ़ीचर',heroK:'बिना नेटवर्क के चलता है',
heroH:'पास के लोगों से बात करें। <em>न इंटरनेट,</em> न सिम।',
heroP:'चैट, वॉकी-टॉकी और SOS, जो ब्लूटूथ से एक फ़ोन से दूसरे फ़ोन तक पहुँचते हैं। ट्रेक, मेले और नेटवर्क बंद होने वाले दिनों के लिए।',
ctaGet:'ऐप पाएँ',ctaTry:'यहीं आज़माएँ ↓',c1:'मुफ़्त',c2:'एंड-टू-एंड एन्क्रिप्टेड',c3:'कोई अकाउंट नहीं',
hPhones:'फ़ोन',hReach:'पहुँच में',hHops:'सबसे लंबा रास्ता',hHopsU:'हॉप',
simTip:'खाली जगह टैप करें: फ़ोन जोड़ें · फ़ोन टैप करें: मैसेज भेजें · खींचकर हिलाएँ',simSend:'सबसे दूर भेजें',
s1:'सिग्नल की ज़रूरत नहीं',s2:'हर फ़ोन, हॉप करके और दूर',s3n:'1 टैप',s3:'GPS लोकेशन के साथ SOS',s4:'सर्वर। चैट फ़ोन में ही रहती हैं',
tryK:'ऐप आज़माएँ',tryH:'बटन दबाकर देखिए।',tryP:'यह ऐप का असली लेआउट है। कुछ आज़माएँ:',
t1:'देखें कौन पास है',t1d:'रडार पर पहुँच में मौजूद लोग दिखते हैं। “मैं सुरक्षित हूँ” दबाकर सबको बताएँ।',
t2:'मैसेज भेजें',t2d:'कुछ भी लिखें और देखें कि वह आपके ग्रुप तक कैसे पहुँचता है।',
t3:'दबाकर बोलें',t3d:'बड़ा नारंगी बटन दबाकर रखें, असली वॉकी-टॉकी की तरह।',
t4:'SOS भेजें',t4d:'लाल SOS बटन एक सेकंड दबाकर रखें। उल्टी गिनती में रद्द कर सकते हैं।',
inRange:'पहुँच में · 3 सीधे, 4 हॉप से',qSafe:'मैं ठीक हूँ',qMap:'नक्शा',qAid:'प्राथमिक उपचार',qBoard:'बोर्ड',recent:'हाल के',everyone:'आसपास सभी',
dockW:'वॉकी · चैनल 3',dockWs:'खोलने के लिए टैप करें',chatSub:'5 सदस्य · 4 पहुँच में · एन्क्रिप्टेड',
m1:'चोटी पर पहुँच गई। कैंप बड़े पत्थर से 200 मी आगे है।',m2n:'मीरा · मदद चाहिए',m2:'टखने में मोच, धीरे चल रही हूँ · 240 मी उत्तर-पूर्व',m3:'तुम्हारे लिए चाय बचा रहा हूँ',
ph:'मैसेज लिखें…',wkH:'वॉकी-टॉकी',hold:'दबाकर बोलें',wkHint:'छोड़ें तो भेज दिया जाएगा · बिना इंटरनेट',
sosIn:'SOS भेजा जा रहा है',sosP:'आपकी लोकेशन पहुँच में मौजूद सभी को जाती है। उनके फ़ोन इसे आगे भेजते हैं।',cancel:'रद्द करें',
nHome:'होम',nChats:'चैट',nWalkie:'वॉकी',nMe:'मैं',
rK:'कितनी दूर तक?',rH:'जितने लोग, उतनी दूरी।',rP:'एक फ़ोन खुले में लगभग 100 मी तक पहुँचता है। बीच का हर फ़ोन मैसेज आगे भेजता है। स्लाइडर हिलाइए।',
rPeople:'एक लाइन में लोग',rGap:'उनके बीच की दूरी',you:'आप',
fK:'फ़ीचर',fH:'बिना नेटवर्क के सब कुछ।',f1:'देखें कौन पास है',f1d:'पहुँच में मौजूद लोगों का लाइव रडार, और वे कितने हॉप दूर हैं।',f2:'वॉकी-टॉकी',f2d:'चैनल 1–9 पर दबाकर बोलें, लाइव या क्लिप जो दूर तक जाती है।',f3:'चैट और ग्रुप',f3d:'निजी चैट, फ़ोटो, वॉइस नोट और ग्रुप ट्रिप।',f4d:'एक बार दबाकर रखने से आपकी लोकेशन सबको, सायरन के साथ।',f5:'नक्शा और दिशा',f5d:'देखें आपके लोग कहाँ हैं और तीर के सहारे उन तक पहुँचें।',f6:'पूरी तरह निजी',f6d:'एंड-टू-एंड एन्क्रिप्टेड। न अकाउंट, न सर्वर। चैट आपके फ़ोन में ही।',
cK:'Hopping क्यों',cH:'दूसरे तरीकों से तुलना।',cBle:'दूसरे ब्लूटूथ चैट ऐप',cRadio:'वॉकी-टॉकी रेडियो',cSms:'SMS / WhatsApp',
qH:'लोग जो पूछते हैं।',gH:'Hopping Chat पाएँ',gP:'ऐप अभी स्टोर पर नहीं है। सबसे आसान तरीका भी ऑफ़लाइन है: दोस्त के फ़ोन से।',g1:'1. जिसके पास ऐप है, उसे ढूँढें',g1d:'इसके लिए भी इंटरनेट नहीं चाहिए।',g2:'2. वे Me → ऐप ऑफ़लाइन शेयर करें दबाएँ',g2d:'ऐप ब्लूटूथ या Quick Share से आता है।',g3:'3. इंस्टॉल करें और हाय कहें',g3d:'ब्लूटूथ चालू करें और आप मेश में हैं।',pA:'Android: ऑफ़लाइन शेयर',pI:'iPhone: अभी उपलब्ध नहीं',skip:'सामग्री पर जाएँ',
foot:'© 2026 Hopping Chat · सर्वर पर कुछ भी सेव नहीं',priv:'प्राइवेसी',
toastAdd:'फ़ोन जोड़ा गया',toastNo:'पहुँच से बाहर, बीच में कोई फ़ोन नहीं',toastSent:n=>`पहुँचा · ${n} हॉप`,safeDone:'सबको बता दिया ✓',
qMapT:'नक्शा बिना डाउनलोड के चलता है',qAidT:'प्राथमिक उपचार गाइड ऑफ़लाइन है',qBoardT:'बोर्ड: आसपास सबके लिए नोटिस',
delivered:n=>`पहुँचा · ${n} हॉप`,sending:'भेजा जा रहा है…',youTalk:'आप बोल रहे हैं',toCh:n=>`चैनल ${n} पर 7 लोग सुन रहे हैं`,sent:'भेज दिया ✓',sosSent:'SOS भेजा गया',sosSentP:'7 लोगों तक पहुँचा। मदद आने तक ऐप खुला रखें।',ok:'ठीक है',
reachNote:(h)=>`आपसे आख़िरी व्यक्ति तक · ${h} हॉप`,tooFar:'बहुत दूर: 100 मी से ज़्यादा फ़ासला हो तो मैसेज रुक जाता है',
faq:[['क्या इंटरनेट या सिम चाहिए?','नहीं। फ़ोन आपस में ब्लूटूथ से जुड़ते हैं। Android पर तेज़ Wi-Fi लिंक भी है।'],['यह कितनी दूर तक काम करता है?','खुले में एक फ़ोन से लगभग 100 मी। बीच में जितने फ़ोन, मैसेज उतना दूर।'],['क्या मेरी चैट कहीं सेव होती है?','नहीं। कोई सर्वर नहीं है। चैट सिर्फ़ आपके फ़ोन में रहती हैं और एन्क्रिप्टेड हैं।'],['क्या iPhone पर चलता है?','iPhone वर्शन अभी सार्वजनिक रूप से उपलब्ध नहीं है। अभी Android ऐप दोस्त के फ़ोन से ऑफ़लाइन शेयर होता है।'],['ऐप कैसे मिलेगा?','जिसके पास ऐप है, वह Me → ऐप ऑफ़लाइन शेयर करें दबाए। ऐप ब्लूटूथ या Quick Share से आ जाएगा।'],['बैटरी कितनी लेता है?','ब्लूटूथ लो एनर्जी इस्तेमाल होता है, इसलिए आमतौर पर पूरे दिन चलता है।']],
cmp:{ble:[['पहली बार बिना इंटरनेट के खुलता है','हाँ','अक्सर नहीं'],['वॉकी-टॉकी','हाँ','नहीं'],['SOS, चेक-इन, प्राथमिक उपचार','हाँ','नहीं'],['हिंदी','हाँ','नहीं']],radio:[['अलग डिवाइस नहीं खरीदना','हाँ','नहीं'],['टेक्स्ट, फ़ोटो, लोकेशन','हाँ','नहीं'],['एन्क्रिप्टेड','हाँ','नहीं'],['कई हॉप से दूर तक','हाँ','नहीं']],sms:[['बिना नेटवर्क चलता है','हाँ','नहीं'],['किसी सर्वर पर सेव नहीं','हाँ','नहीं'],['आसपास के अनजान लोगों से मदद','हाँ','नहीं'],['भीड़ में भी काम करता है','हाँ','अक्सर नहीं']]},
cmpH:['','Hopping','वे']
}};
Object.assign(T.en,{
sosIn:'SENDING SOS IN',sosP:'Your location goes to everyone in range. Their phones pass it on.',cancel:'CANCEL',hold:'HOLD TO TALK',
toastAdd:'Phone added',toastNo:'Out of reach: no phone in between',toastSent:n=>`Delivered · ${n} hop${n>1?'s':''}`,safeDone:'Everyone told ✓',
qMapT:'The map works with no download',qAidT:'First aid guide works offline',qBoardT:'Board: notices for everyone nearby',
delivered:n=>`delivered · ${n} hop${n>1?'s':''}`,sending:'sending…',youTalk:'You are talking',toCh:n=>`7 listening on channel ${n}`,sent:'Sent ✓',sosSent:'SOS SENT',sosSentP:'Reached 7 people. Keep the app open until help arrives.',ok:'OK',
reachNote:h=>`from you to the last person · ${h} hop${h>1?'s':''}`,tooFar:'Too far apart: messages stop when the gap is over 100 m',
faq:[['Do I need internet or a SIM?','No. Phones connect to each other over Bluetooth. Android also uses a faster Wi-Fi link between phones.'],['How far does it work?','About 100 m from one phone outdoors. Every phone in between carries your message further.'],['Are my chats stored anywhere?','No. There are no servers. Chats stay only on your phones, and they are end-to-end encrypted.'],['Does it work on iPhone?','The iPhone version isn\'t publicly available yet. For now the Android app is shared offline from a friend\'s phone.'],['How do I get the app?','Ask someone who has it to tap Me → Share the app offline. It arrives over Bluetooth or Quick Share, no internet needed.'],['How much battery does it use?','It uses Bluetooth Low Energy, so it usually lasts the whole day.']],
cmp:{ble:[['Opens with no internet the first time','Yes','Often no'],['Walkie-talkie','Yes','No'],['SOS, check-ins and first aid','Yes','No'],['Hindi','Yes','No']],radio:[['No extra device to buy','Yes','No'],['Text, photos and location','Yes','No'],['Encrypted','Yes','No'],['Reaches further over many hops','Yes','No']],sms:[['Works with no network','Yes','No'],['Nothing stored on a server','Yes','No'],['Help from strangers nearby','Yes','No'],['Works in a packed crowd','Yes','Often no']]},
cmpH:['','Hopping','They']
});
let lang=localStorage.getItem('hc-lang')||'en';
const S=k=>(T[lang][k]??T.en[k]);
const orig=new Map();
function applyLang(){
  document.documentElement.lang=lang;
  $$('[data-i18n]').forEach(el=>{if(!orig.has(el))orig.set(el,el.textContent);const v=lang==='en'?orig.get(el):T.hi[el.dataset.i18n];el.textContent=v??orig.get(el)});
  $$('[data-i18n-html]').forEach(el=>{if(!orig.has(el))orig.set(el,el.innerHTML);el.innerHTML=lang==='en'?orig.get(el):(T.hi[el.dataset.i18nHtml]??orig.get(el))});
  $$('[data-i18n-ph]').forEach(el=>{if(!orig.has(el))orig.set(el,el.placeholder);el.placeholder=lang==='en'?orig.get(el):T.hi[el.dataset.i18nPh]});
  $$('.tg button').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
  renderFaq();renderCmp();updReach();
}
$$('.tg button').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;localStorage.setItem('hc-lang',lang);applyLang()});

/* ---------- theme ---------- */
let theme=localStorage.getItem('hc-theme')||'dark';
function applyTheme(){document.documentElement.dataset.theme=theme;$('#themeBtn use').setAttribute('href',theme==='dark'?'#i-sun':'#i-moon')}
$('#themeBtn').onclick=()=>{theme=theme==='dark'?'light':'dark';localStorage.setItem('hc-theme',theme);applyTheme();drawLine()};
applyTheme();

/* ---------- nav / reveal ---------- */
addEventListener('scroll',()=>$('#nav').classList.toggle('sc',scrollY>10),{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));

/* ---------- hero mesh simulator ---------- */
const cv=$('#mesh'),cx=cv.getContext('2d');
let W=0,H=0,dpr=1,nodes=[],packets=[],flash=[],R=0;
const names='KPRMDSAJVNTBGLH';
function size(){const r=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);R=Math.min(W,H)*.27}
function seed(){
  nodes=[{x:W*.2,y:H*.72,me:1,l:'You',vx:0,vy:0}];
  const pts=[[.36,.58],[.5,.7],[.42,.38],[.62,.5],[.74,.3],[.82,.58],[.6,.2],[.28,.3],[.9,.82]];
  pts.forEach((p,i)=>nodes.push({x:W*p[0],y:H*p[1],l:names[i],vx:(Math.random()-.5)*.12,vy:(Math.random()-.5)*.12}));
}
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function bfs(){const dist=new Map([[nodes[0],0]]),prev=new Map(),q=[nodes[0]];
  while(q.length){const a=q.shift();for(const b of nodes)if(!dist.has(b)&&d(a,b)<R){dist.set(b,dist.get(a)+1);prev.set(b,a);q.push(b)}}
  return{dist,prev}}
function path(to){const{prev}=bfs();if(to!==nodes[0]&&!prev.has(to))return null;const p=[to];while(p[0]!==nodes[0])p.unshift(prev.get(p[0]));return p}
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),1800)}
function send(to){const p=path(to);if(!p){toast(S('toastNo'));flash.push({n:to,t:0,bad:1});return}
  packets.push({p,i:0,t:0});}
function stats(){const{dist}=bfs();$('#hPhones').textContent=nodes.length;$('#hReach').textContent=dist.size-1;$('#hHops').textContent=Math.max(0,...dist.values())}
function draw(){
  const acc=css('--acc'),ln=css('--ln'),s2=css('--s2'),ink=css('--ink'),sub=css('--sub');
  cx.clearRect(0,0,W,H);
  // range ring for "you"
  const me=nodes[0];cx.strokeStyle=ln;cx.setLineDash([4,6]);cx.lineWidth=1.2;cx.beginPath();cx.arc(me.x,me.y,R,0,7);cx.stroke();cx.setLineDash([]);
  const{dist}=bfs();
  // links
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=nodes[i],b=nodes[j],q=d(a,b);if(q<R){const on=dist.has(a)&&dist.has(b);cx.strokeStyle=on?acc:ln;cx.globalAlpha=on?.25+.45*(1-q/R):.5;cx.lineWidth=on?2:1;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}}
  cx.globalAlpha=1;
  // flashes
  flash=flash.filter(f=>(f.t+=.03)<1);
  for(const f of flash){cx.strokeStyle=f.bad?'#E5232F':acc;cx.globalAlpha=1-f.t;cx.lineWidth=3;cx.beginPath();cx.arc(f.n.x,f.n.y,18+f.t*30,0,7);cx.stroke()}
  cx.globalAlpha=1;
  // nodes
  for(const n of nodes){const r=n.me?16:14,reach=dist.has(n);
    cx.fillStyle=n.me?acc:s2;cx.strokeStyle=n.me?acc:(reach?acc:ln);cx.lineWidth=2;cx.beginPath();cx.arc(n.x,n.y,r,0,7);cx.fill();cx.stroke();
    cx.fillStyle=n.me?css('--onacc'):(reach?ink:sub);cx.font='700 12px "Space Grotesk"';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(n.me?(lang==='hi'?'आप':'You'):n.l,n.x,n.y+.5);
    if(reach&&!n.me){cx.fillStyle=sub;cx.font='600 10px "Space Grotesk"';cx.fillText(dist.get(n)+'h',n.x,n.y+r+10)}}
  // packets
  for(const k of packets){const a=k.p[k.i],b=k.p[k.i+1];if(!b)continue;const x=a.x+(b.x-a.x)*k.t,y=a.y+(b.y-a.y)*k.t;
    cx.fillStyle=acc;cx.shadowColor=acc;cx.shadowBlur=16;cx.beginPath();cx.arc(x,y,6,0,7);cx.fill();cx.shadowBlur=0}
}
function step(){
  for(const n of nodes){if(n.me||n===drag)continue;n.x+=n.vx;n.y+=n.vy;if(n.x<20||n.x>W-20)n.vx*=-1;if(n.y<40||n.y>H-50)n.vy*=-1}
  packets=packets.filter(k=>{k.t+=.035;if(k.t>=1){k.t=0;k.i++;flash.push({n:k.p[k.i],t:0});if(k.i>=k.p.length-1){toast(S('toastSent')(k.p.length-1));return false}}return true});
  draw();stats();requestAnimationFrame(step)}
let drag=null,down=null,moved=false;
function pos(e){const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
cv.addEventListener('pointerdown',e=>{const p=pos(e);down=p;moved=false;drag=nodes.find(n=>Math.hypot(n.x-p.x,n.y-p.y)<22)||null;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!down)return;const p=pos(e);if(Math.hypot(p.x-down.x,p.y-down.y)>5)moved=true;if(drag&&moved){drag.x=Math.max(16,Math.min(W-16,p.x));drag.y=Math.max(36,Math.min(H-46,p.y))}});
cv.addEventListener('pointerup',e=>{const p=pos(e);
  if(!moved){if(drag&&!drag.me)send(drag);else if(!drag){if(nodes.length<16){nodes.push({x:p.x,y:p.y,l:names[(nodes.length-1)%names.length],vx:(Math.random()-.5)*.12,vy:(Math.random()-.5)*.12});flash.push({n:nodes.at(-1),t:0});toast(S('toastAdd'))}}}
  drag=null;down=null});
$('#simSend').onclick=()=>{const{dist}=bfs();let best=null,bd=-1;for(const[n,h]of dist)if(h>bd){bd=h;best=n}if(best&&best!==nodes[0])send(best);else toast(S('toastNo'))};
size();seed();addEventListener('resize',()=>{const ow=W,oh=H;size();nodes.forEach(n=>{n.x*=W/ow;n.y*=H/oh});drawLine()});
requestAnimationFrame(step);
setTimeout(()=>$('#simSend').click(),1200);

/* ---------- phone demo ---------- */
const phone=$('#phone');
function go(s){if(s==='sos'){startSos();return}if(s==='me'){ptoast(lang==='hi'?'आपकी प्रोफ़ाइल और सेटिंग':'Your profile and settings');return}
  $$('.scr').forEach(x=>x.classList.toggle('on',x.dataset.scr===s));
  $$('#pnav button').forEach(b=>b.classList.toggle('on',b.dataset.go===s));
  $$('#steps li').forEach(l=>l.classList.toggle('on',l.dataset.go===s));
  if(s==='chat')setTimeout(()=>$('#inp').focus({preventScroll:true}),250)}
$$('[data-go]').forEach(el=>el.addEventListener('click',()=>go(el.dataset.go)));
let pt;function ptoast(m){let t=phone.querySelector('.ptoast');if(!t){t=document.createElement('div');t.className='toast ptoast';t.style.top='60px';phone.appendChild(t)}t.textContent=m;t.classList.add('show');clearTimeout(pt);pt=setTimeout(()=>t.classList.remove('show'),1800)}
$$('[data-toast]').forEach(b=>b.onclick=()=>ptoast(S(b.dataset.toast)));
$('#safeBtn').onclick=e=>{e.currentTarget.classList.add('done');ptoast(S('safeDone'))};

// mini radar
const mc=$('#mini'),mx=mc.getContext('2d');let ang=0;
const blips=[[.3,.62,'R','#9BD35A'],[.68,.36,'P'],[.78,.72,'M','#E5232F'],[.22,.24,'K'],[.56,.86,'D'],[.86,.48,'S'],[.4,.14,'A']];
function mini(){const s=440,c=s/2;mx.clearRect(0,0,s,s);mx.strokeStyle='#30372A';mx.lineWidth=2;
  [c-4,c*.62,c*.28].forEach((r,i)=>{mx.setLineDash(i<2?[6,8]:[]);mx.beginPath();mx.arc(c,c,r,0,7);mx.stroke()});mx.setLineDash([]);
  const g=mx.createConicGradient(ang,c,c);g.addColorStop(0,'rgba(255,122,26,.35)');g.addColorStop(.12,'rgba(255,122,26,0)');g.addColorStop(1,'rgba(255,122,26,0)');
  mx.fillStyle=g;mx.beginPath();mx.arc(c,c,c-4,0,7);mx.fill();
  for(const[bx,by,l,col]of blips){const x=bx*s,y=by*s,a=(Math.atan2(y-c,x-c)-ang+Math.PI*4)%(Math.PI*2),glow=Math.max(0,1-a/1.2);
    mx.fillStyle='#242A1C';mx.strokeStyle=col||`rgba(255,122,26,${.3+glow*.7})`;mx.lineWidth=3;mx.beginPath();mx.arc(x,y,26,0,7);mx.fill();mx.stroke();
    mx.fillStyle=col||'#ECE9DC';mx.font='700 22px "Space Grotesk"';mx.textAlign='center';mx.textBaseline='middle';mx.fillText(l,x,y+1)}
  mx.fillStyle='#FF7A1A';mx.beginPath();mx.arc(c,c,13,0,7);mx.fill();
  ang=(ang+(reduce?0:.025))%(Math.PI*2);requestAnimationFrame(mini)}
mini();

// chat
const msgs=$('#msgs'),now=()=>new Date().toTimeString().slice(0,5);
function bubble(txt,out,name){const b=document.createElement('div');b.className='bub'+(out?' out':'');
  if(name){const n=document.createElement('div');n.className='nm';n.textContent=name;b.appendChild(n)}
  const sp=document.createElement('span');sp.textContent=txt;b.appendChild(sp);const sm=document.createElement('small');b.appendChild(sm);
  msgs.insertBefore(b,$('#typing'));msgs.scrollTop=msgs.scrollHeight;return sm}
const replies={en:['Got it 👍','On my way!','Signal is zero here, this works 😄','Wait for us at the gate'],hi:['ठीक है 👍','आ रहा हूँ!','यहाँ नेटवर्क नहीं है, फिर भी चल रहा है 😄','गेट पर रुकना']};
$('#comp').onsubmit=e=>{e.preventDefault();const v=$('#inp').value.trim();if(!v)return;$('#inp').value='';
  const sm=bubble(v,1);sm.textContent=now()+' · '+S('sending');const hops=1+Math.floor(Math.random()*3);
  setTimeout(()=>{sm.textContent=now()+' · '+S('delivered')(hops);$('#lastMsg').textContent=(lang==='hi'?'आप: ':'You: ')+v},900+hops*300);
  setTimeout(()=>{$('#typing').classList.add('on');msgs.scrollTop=msgs.scrollHeight},1700);
  setTimeout(()=>{$('#typing').classList.remove('on');const r=replies[lang];bubble(r[Math.floor(Math.random()*r.length)],0,'Dev').textContent=now()+' · 1 hop'},3000)};

// walkie
let ch=3;const chs=$('#chs');for(let i=1;i<=9;i++){const b=document.createElement('button');b.textContent=i;b.className=i===ch?'on':'';b.onclick=()=>{ch=i;$$('#chs button').forEach(x=>x.classList.toggle('on',+x.textContent===ch));$('#chTag').textContent=`CH ${ch} · 7`};chs.appendChild(b)}
const wave=$('#wave');const bars=[...Array(16)].map(()=>{const i=document.createElement('i');wave.appendChild(i);return i});
let talking=false,remote=true,tStart=0;
function anim(){bars.forEach(b=>b.style.height=(talking||remote?4+Math.random()*20:4)+'px');
  if(talking){const s=((Date.now()-tStart)/1000).toFixed(1);$('#spkS').textContent=S('toCh')(ch)+' · 0:'+s.padStart(4,'0')}
  setTimeout(anim,90)}
anim();setTimeout(()=>{remote=false;$('#spkT').textContent=lang==='hi'?'चैनल खाली है':'Channel is clear';$('#spkS').textContent=lang==='hi'?'बोलने के लिए दबाकर रखें':'Hold the button to talk';$('#spkAv').textContent='3'},4000);
const ptt=$('#ptt');
const startT=e=>{e.preventDefault();talking=true;tStart=Date.now();ptt.classList.add('live');$('#pttL').textContent=lang==='hi'?'बोलिए…':'TALKING…';$('#spkAv').textContent=lang==='hi'?'आ':'Y';$('#spkT').textContent=S('youTalk')};
const endT=()=>{if(!talking)return;talking=false;ptt.classList.remove('live');$('#pttL').textContent=S('hold');$('#spkT').textContent=S('sent');$('#spkS').textContent=S('toCh')(ch)};
ptt.addEventListener('pointerdown',startT);['pointerup','pointerleave','pointercancel'].forEach(ev=>ptt.addEventListener(ev,endT));
ptt.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!talking)startT(e)});ptt.addEventListener('keyup',endT);

// SOS (hold 0.8s on the home button, or via step 4)
const sosb=$('[data-sos]'),hb=sosb.querySelector('.holdbar');let hold;
sosb.addEventListener('pointerdown',()=>{hb.style.transition='width .8s linear';hb.style.width='100%';hold=setTimeout(startSos,800)});
['pointerup','pointerleave','pointercancel'].forEach(ev=>sosb.addEventListener(ev,()=>{clearTimeout(hold);hb.style.transition='none';hb.style.width='0'}));
let sosT;
function startSos(){go('home');$$('#steps li').forEach(l=>l.classList.toggle('on',l.dataset.go==='sos'));
  const ov=$('#sosov');ov.classList.add('on');let n=3;$('#sosN').textContent=n;$('#sosK').textContent=S('sosIn');$('#sosP').textContent=S('sosP');$('#sosCancel').textContent=S('cancel');$('#sosN').style.fontSize='';
  clearInterval(sosT);sosT=setInterval(()=>{n--;if(n>0){$('#sosN').textContent=n}else{clearInterval(sosT);$('#sosK').textContent='';$('#sosN').textContent=S('sosSent');$('#sosN').style.fontSize='34px';$('#sosP').textContent=S('sosSentP');$('#sosCancel').textContent=S('ok')}},1000)}
$('#sosCancel').onclick=()=>{clearInterval(sosT);$('#sosov').classList.remove('on')};

/* ---------- reach calculator ---------- */
const lc=$('#line'),lx=lc.getContext('2d');
function updReach(){const p=+$('#sPeople').value,g=+$('#sGap').value;$('#vPeople').textContent=p;$('#vGap').textContent=g+' m';
  const ok=g<=100,total=ok?p*g:0;$('#vReach').textContent=ok?(total>=1000?(total/1000).toFixed(1)+' km':total+' m'):'—';
  $('#vNote').textContent=ok?S('reachNote')(p):S('tooFar');$('#vEnd').textContent=ok?$('#vReach').textContent:'100 m';drawLine()}
let lineT=0;
function drawLine(){const r=lc.getBoundingClientRect();if(!r.width)return;const dp=Math.min(devicePixelRatio||1,2);lc.width=r.width*dp;lc.height=r.height*dp;lx.setTransform(dp,0,0,dp,0,0);
  const p=+$('#sPeople').value,g=+$('#sGap').value,w=r.width,h=r.height,ok=g<=100,pad=26,n=p+1,stepx=(w-pad*2)/Math.max(1,n-1),y=h/2;
  const acc=css('--acc'),ln=css('--ln'),s2=css('--s2'),ink=css('--ink');lx.clearRect(0,0,w,h);
  for(let i=0;i<n-1;i++){lx.strokeStyle=ok?acc:(i===0?'#E5232F':ln);lx.globalAlpha=ok?.6:1;lx.lineWidth=2;lx.setLineDash(ok?[]:[4,5]);lx.beginPath();lx.moveTo(pad+i*stepx,y);lx.lineTo(pad+(i+1)*stepx,y);lx.stroke()}
  lx.setLineDash([]);lx.globalAlpha=1;
  for(let i=0;i<n;i++){const x=pad+i*stepx,r0=i===0?11:Math.max(4,Math.min(9,180/n));lx.fillStyle=i===0?acc:s2;lx.strokeStyle=i===0?acc:(ok?acc:ln);lx.lineWidth=2;lx.beginPath();lx.arc(x,y,r0,0,7);lx.fill();lx.stroke()}
  if(ok&&!reduce){const tt=(lineT%1),seg=Math.floor(tt*(n-1)),f=tt*(n-1)-seg,x=pad+(seg+f)*stepx;lx.fillStyle=acc;lx.shadowColor=acc;lx.shadowBlur=14;lx.beginPath();lx.arc(x,y,5,0,7);lx.fill();lx.shadowBlur=0}
  lx.fillStyle=ink;lx.font='600 12px "Space Grotesk"';lx.textAlign='center';lx.fillText(ok?`${g} m`:'> 100 m',pad+stepx/2,y-18)}
(function loop(){lineT+=.004;drawLine();requestAnimationFrame(loop)})();
$('#sPeople').oninput=updReach;$('#sGap').oninput=updReach;

/* ---------- compare + faq ---------- */
let cmpKey='ble';
function renderCmp(){const rows=S('cmp')[cmpKey],h=S('cmpH'),box=$('#cmp');box.innerHTML='';
  const hd=document.createElement('div');hd.className='cr h';h.forEach(t=>{const s=document.createElement('span');s.textContent=t;hd.appendChild(s)});box.appendChild(hd);
  rows.forEach(([a,b,c])=>{const r=document.createElement('div');r.className='cr';[[a,''],[b,'us'],[c,/^(No|नहीं)/.test(c)?'no':'yes']].forEach(([t,cl])=>{const s=document.createElement('span');s.textContent=t;if(cl)s.className=cl;r.appendChild(s)});box.appendChild(r)})}
$$('#cmpt button').forEach(b=>b.onclick=()=>{cmpKey=b.dataset.c;$$('#cmpt button').forEach(x=>x.classList.toggle('on',x===b));renderCmp()});
function renderFaq(){const box=$('#faqList');box.innerHTML='';S('faq').forEach(([q,a],i)=>{const d=document.createElement('details');if(i===0)d.open=true;const s=document.createElement('summary');s.textContent=q;const p=document.createElement('p');p.textContent=a;d.append(s,p);box.appendChild(d)})}

applyLang();
})();
