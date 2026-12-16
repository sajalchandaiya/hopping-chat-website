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
heroP2:'घूमिए। हर फ़ोन आपका मैसेज आगे भेजता है।',scTrek:'ट्रेक',scMela:'मेला',scCity:'ब्लैकआउट',scFlood:'बाढ़',scBeach:'चक्रवात',scDesert:'रेगिस्तान',scStadium:'स्टेडियम',backW:'दुनिया में वापस',cred:'आभार',nBlog:'ब्लॉग',storyBtn:'▶ कहानी: मीरा को ढूँढें',nPlay:'खेलें',dropL:'रिले फ़ोन रखें (R)',pcShare:'शेयर करें',gPlay:'▶ मिशन खेलें',droneL:'ड्रोन रिले उड़ाएँ (G)',micL:'वॉकी पर मेरी असली आवाज़ (इसी डिवाइस पर रहती है)',envL:'मौसम और समय',jK:'एक मैसेज का सफ़र',jH:'एक मैसेज के पीछे चलिए, 400 मीटर दूर प्रिया तक।',j1:'आप उसे लिखते हैं',j1p:'"6 बजे गेट पर मिलो।" प्रिया 400 मीटर दूर है, भीड़ के उस पार। किसी भी फ़ोन में एक भी सिग्नल बार नहीं।',j2:'आपके फ़ोन पर ही लॉक हो जाता है',j2p:'भेजने से पहले उसे ऐसी चाबी से एन्क्रिप्ट किया जाता है जो सिर्फ़ प्रिया के फ़ोन में है। अब वह बस उलझे हुए बाइट हैं।',j3:'अनजान लोग उसे आगे ले जाते हैं',j3p:'Hopping वाले पास के फ़ोन उसे आगे बढ़ाते हैं, लगभग 100 मीटर एक बार में। वे उसे पढ़ नहीं सकते, और उन्हें ज़रूरत भी नहीं।',j4:'पहुँच में कोई नहीं? वह इंतज़ार करता है',j4p:'अगली दूरी बहुत ज़्यादा है। मैसेज खोने के बजाय आख़िरी फ़ोन पर इंतज़ार करता है।',j5:'कोई पास से गुज़रता है',j5p:'एक नया फ़ोन पहुँच में आता है। दोनों देखते हैं कि किसके पास क्या है, और जो दूसरे के पास नहीं वह दे देते हैं।',j6:'प्रिया उसे पढ़ती है',j6p:'सिर्फ़ उसका फ़ोन उसे खोल सकता है। डिलीवरी की रसीद वापस हॉप करती है, और रास्ते के फ़ोन अपनी कॉपी मिटा देते हैं। किसी सर्वर ने उसे कभी नहीं देखा।',pK:'खेलें और प्लान करें',pH:'खेलते-खेलते सीखें।',p1t:'पहेली',p1n:'8 लेवल',p2t:'कहानी',p2n:'1 मिनट',p3t:'टूल',p3n:'प्रिंट करने लायक चेकलिस्ट',p1:'चेन बनाएँ',p1d:'एक पहेली: नदी, मेले और बाढ़ वाली गली के पार अपने दोस्त तक कम से कम फ़ोन से जुड़ें।',p1c:'खेलें →',p2:'मीरा को ढूँढें',p2d:'3D दुनिया में एक मिनट की कहानी: जाम मेले में आपकी दोस्त खो गई है। मैसेज करें, रडार खोलें, तीर के पीछे चलें।',p2c:'कहानी शुरू करें →',p3:'ट्रिप प्लानर',p3d:'ट्रेक, मेला, यात्रा या बाढ़ की तैयारी: क्या आपका ग्रुप जुड़ा रहेगा, कितनी दूर तक चल सकते हैं, और प्रिंट करने लायक चेकलिस्ट।',p3c:'ट्रिप प्लान करें →',pB:'आपके बैज',q3d:'असली 3D दृश्य',aMsg:'मैसेज',aWalk:'दबाएँ: वॉकी',down:'ऐप आज़माने के लिए स्क्रॉल करें ↓',pcSave:'इमेज सेव करें',pcClose:'बंद करें',sound:'आवाज़',snap:'पोस्टकार्ड लें',heroP:'चैट, वॉकी-टॉकी और SOS, जो ब्लूटूथ से एक फ़ोन से दूसरे फ़ोन तक पहुँचते हैं। ट्रेक, मेले और नेटवर्क बंद होने वाले दिनों के लिए।',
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
rPeople:'एक लाइन में लोग',rOne:'सिर्फ़ एक फ़ोन',rChain:'लाइन में हॉप करते हुए',outR:'पहुँच से बाहर',rGap:'उनके बीच की दूरी',you:'आप',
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
you:'You',outR:'out of range',reachNote:h=>`from you to the last person · ${h} hop${h>1?'s':''}`,tooFar:'Too far apart: messages stop when the gap is over 100 m',
faq:[['Do I need internet or a SIM?','No. Phones connect to each other over Bluetooth. Android also uses a faster Wi-Fi link between phones.'],['How far does it work?','About 100 m from one phone outdoors. Every phone in between carries your message further.'],['Are my chats stored anywhere?','No. There are no servers. Chats stay only on your phones, and they are end-to-end encrypted.'],['Does it work on iPhone?','The iPhone version isn\'t publicly available yet. For now the Android app is shared offline from a friend\'s phone.'],['How do I get the app?','Ask someone who has it to tap Me → Share the app offline. It arrives over Bluetooth or Quick Share, no internet needed.'],['How much battery does it use?','It uses Bluetooth Low Energy, so it usually lasts the whole day.']],
cmp:{ble:[['Opens with no internet the first time','Yes','Often no'],['Walkie-talkie','Yes','No'],['SOS, check-ins and first aid','Yes','No'],['Hindi','Yes','No']],radio:[['No extra device to buy','Yes','No'],['Text, photos and location','Yes','No'],['Encrypted','Yes','No'],['Reaches further over many hops','Yes','No']],sms:[['Works with no network','Yes','No'],['Nothing stored on a server','Yes','No'],['Help from strangers nearby','Yes','No'],['Works in a packed crowd','Yes','Often no']]},
cmpH:['','Hopping','They']
});
let lang=localStorage.getItem('hc-lang')==='hi'?'hi':'en'; // English unless the visitor chose Hindi
window.HC={get lang(){return lang},S:k=>S(k)};
const S=k=>(T[lang][k]??T.en[k]);
const orig=new Map();
function applyLang(){
  document.documentElement.lang=lang;
  $$('[data-i18n]').forEach(el=>{if(!orig.has(el))orig.set(el,el.textContent);const v=lang==='en'?orig.get(el):T.hi[el.dataset.i18n];el.textContent=v??orig.get(el)});
  $$('[data-i18n-html]').forEach(el=>{if(!orig.has(el))orig.set(el,el.innerHTML);el.innerHTML=lang==='en'?orig.get(el):(T.hi[el.dataset.i18nHtml]??orig.get(el))});
  $$('[data-i18n-ph]').forEach(el=>{if(!orig.has(el))orig.set(el,el.placeholder);el.placeholder=lang==='en'?orig.get(el):T.hi[el.dataset.i18nPh]});
  $$('.tg button').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
  $$('[data-i18n-al]').forEach(el=>{if(!orig.has(el))orig.set(el,el.getAttribute('aria-label'));el.setAttribute('aria-label',lang==='en'?orig.get(el):(T.hi[el.dataset.i18nAl]??orig.get(el)))});
  renderFaq();renderCmp();updReach();
  document.dispatchEvent(new Event('hc-lang'));
}
$$('.tg button').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;localStorage.setItem('hc-lang',lang);applyLang()});

/* ---------- theme ---------- */
let theme=localStorage.getItem('hc-theme')||'dark';
function applyTheme(){document.documentElement.dataset.theme=theme;$('#themeBtn use').setAttribute('href',theme==='dark'?'#i-sun':'#i-moon')}
$('#themeBtn').onclick=()=>{theme=theme==='dark'?'light':'dark';localStorage.setItem('hc-theme',theme);applyTheme()};
applyTheme();

/* ---------- nav / reveal ---------- */
const navSc=()=>$('#nav').classList.toggle('sc',scrollY>innerHeight*.6||!$('#world'));addEventListener('scroll',navSc,{passive:true});navSc();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));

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
  const ok=g<=100,total=ok?p*g:0,fmt=m=>m>=1000?(m/1000).toFixed(1)+' km':m+' m';$('#vReach').textContent=ok?fmt(total):'—';$('#vReach').classList.toggle('bad',!ok);
  $('#vNote').textContent=ok?S('reachNote')(p):S('tooFar');
  const mx=Math.max(100,total);$('#bOne').style.width=(100/mx*100)+'%';$('#bChain').style.width=(total/mx*100)+'%';$('#vChain').textContent=ok?fmt(total):'—';
  for(const [el,lo,hi] of [[$('#sPeople'),1,30],[$('#sGap'),10,140]])el.style.setProperty('--p',((el.value-lo)/(hi-lo)*100)+'%');
  lineT=0;drawLine()}
let lineT=0;
/* the line: phones, each one's 100 m reach, and the message hopping along */
function drawLine(){const r=lc.getBoundingClientRect();if(!r.width)return;const dp=Math.min(devicePixelRatio||1,2);
  if(lc.width!==Math.round(r.width*dp)||lc.height!==Math.round(r.height*dp)){lc.width=Math.round(r.width*dp);lc.height=Math.round(r.height*dp)}lx.setTransform(dp,0,0,dp,0,0);
  const p=+$('#sPeople').value,g=+$('#sGap').value,w=r.width,h=r.height,ok=g<=100,n=p+1,pad=Math.max(30,w*.05),step=(w-pad*2)/Math.max(1,n-1),y=h*.46,ax=h-34;
  const acc=css('--acc'),ln=css('--ln'),s2=css('--s2'),ink=css('--ink'),sub=css('--sub'),red='#E5232F';lx.clearRect(0,0,w,h);
  const X=i=>pad+i*step,R=Math.min(100/g*step,h*.4),sc=n>18?.62:n>10?.8:1;
  // where the message is: 0..n-1 along the line, then a short rest at the end
  const cyc=ok?(n-1)*.9+1.2:2.2,t=reduce?(ok?n-1:.5):Math.min(lineT%cyc,ok?n-1:.55),at=ok?t:Math.min(t,.55);
  // reach circles
  for(let i=0;i<n;i++){const lit=i<=at+.001;lx.beginPath();lx.arc(X(i),y,R,0,7);lx.fillStyle=acc;lx.globalAlpha=lit?.07:.025;lx.fill();lx.globalAlpha=lit?.35:.14;lx.strokeStyle=acc;lx.lineWidth=1;lx.setLineDash([3,4]);lx.stroke()}
  lx.setLineDash([]);lx.globalAlpha=1;
  // links
  for(let i=0;i<n-1;i++){const bad=!ok&&i===0;lx.strokeStyle=bad?red:(ok?acc:ln);lx.globalAlpha=bad||ok?(i<at?.95:.35):.6;lx.lineWidth=bad?2:3;lx.setLineDash(ok?[]:[5,6]);lx.beginPath();lx.moveTo(X(i),y);lx.lineTo(X(i+1),y);lx.stroke()}
  lx.setLineDash([]);lx.globalAlpha=1;
  // phones
  const pw=14*sc,ph=24*sc;
  for(let i=0;i<n;i++){const x=X(i),me=i===0,lit=ok&&i<=at+.001,last=i===n-1;
    if(lit&&!me){lx.shadowColor=acc;lx.shadowBlur=14}
    lx.fillStyle=me?acc:lit?acc:s2;lx.strokeStyle=me||ok?acc:ln;lx.lineWidth=1.5;lx.beginPath();lx.roundRect(x-pw/2,y-ph/2,pw,ph,3*sc);lx.fill();lx.stroke();lx.shadowBlur=0;
    lx.fillStyle=me||lit?'rgba(0,0,0,.35)':acc;lx.globalAlpha=me||lit?1:.5;lx.fillRect(x-pw/2+2.5*sc,y-ph/2+3*sc,pw-5*sc,ph-8*sc);lx.globalAlpha=1;
    if(last&&ok&&at>=n-1){lx.fillStyle=acc;lx.font='700 13px "Space Grotesk"';lx.textAlign='center';lx.fillText('✓',x,y-ph/2-8)}}
  // the message
  if(!reduce&&(ok?at<n-1:true)){const x=X(0)+at*step;lx.fillStyle=ink;lx.shadowColor=acc;lx.shadowBlur=16;lx.beginPath();lx.arc(x,y,4.5,0,7);lx.fill();lx.shadowBlur=0}
  if(!ok){const x=X(.55);lx.fillStyle=red;lx.font='700 14px "Space Grotesk"';lx.textAlign='center';lx.fillText('✕',x,y+5);lx.font='600 12px "Space Grotesk"';lx.fillText(S('outR'),X(.5),y-R-10>14?y-R-10:y-ph/2-14)}
  // gap label over the first link
  lx.fillStyle=ok?ink:red;lx.font='600 12px "Space Grotesk"';lx.textAlign='center';if(ok)lx.fillText(`${g} m`,X(.5),y-ph/2-10);
  // distance axis
  lx.strokeStyle=ln;lx.lineWidth=1;lx.beginPath();lx.moveTo(X(0),ax);lx.lineTo(X(n-1),ax);lx.stroke();
  const every=Math.max(1,Math.ceil(46/step));lx.font='600 11px "Space Grotesk"';
  for(let i=0;i<n;i++){const x=X(i);lx.strokeStyle=ln;lx.beginPath();lx.moveTo(x,ax-3);lx.lineTo(x,ax+3);lx.stroke();
    const lab=i===0?S('you'):(i===n-1||i%every===0)&&(i===n-1||n-1-i>=every*.8)?((m=>m>=1000?(m/1000).toFixed(1)+' km':m+' m')(i*g)):'';
    if(lab){lx.fillStyle=i===0?acc:i===n-1?ink:sub;lx.textAlign=i===0?'left':i===n-1?'right':'center';lx.fillText(lab,i===0?x-6:i===n-1?x+6:x,ax+18)}}}
(function loop(){lineT+=1/60*1.6;drawLine();requestAnimationFrame(loop)})();
addEventListener('resize',drawLine);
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
