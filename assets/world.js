/* Hopping Valley: the interactive hero, in 3D. Plain canvas + Web Audio, no
   libraries: a small perspective camera projects a world measured in metres.
   Roam freely, message people, use the walkie, send an SOS, take a postcard,
   and walk up to the glowing places to open each part of the site.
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
        ['Visit a place', 'Walk to a glowing kiosk, or use the map pin'],
        ['Take a postcard', 'Tap the camera, or press P']],
    done: 'You get it! Every phone is a tower.', doneH: 'Get the app ↓',
    stats: (n, r, h) => `${n} people · ${r} reachable · longest ${h} hop${h === 1 ? '' : 's'}`,
    noRoute: 'No one in between. Walk closer.',
    replies: ['Got it 👍', 'Hi! 👋', 'On my way', 'Camp is past the bridge', 'No signal here. This works!', 'See you at the gate', 'Saving you some chai'],
    help: 'On my way!', heard: '🔊 Heard you', talking: '🔊 Talking…', you: 'You',
    pcTitle: 'Sent with zero bars', step: 'QUEST',
    scn: { trek: 'Himalayan trek · no network', mela: 'Festival crowd · network jammed', city: 'City blackout · towers down', flood: 'Monsoon flood · towers under water', beach: 'Cyclone on the coast · no network', desert: 'Desert camp · 40 km from a tower', stadium: 'Stadium crowd · 50,000 phones, one network' },
    places: { try: 'Try the app', reach: 'How far it reaches', features: 'Features', compare: 'Why Hopping', faq: 'Questions', get: 'Get the app' },
    open: n => `Open: ${n}`, openKey: n => `Press E · ${n}`, placesT: 'Places',
    m: 'm', range: m => `your range · ${m} m`, drag: 'Drag to turn the camera · tap the ground to walk',
    who: (n, h, m) => `${n} · ${h ? `${h} hop${h === 1 ? '' : 's'}` : 'out of reach'} · ${m} m away · hold to see their phone`,
  },
  hi: {
    q: [['किसी को हाय कहें', 'किसी व्यक्ति पर टैप करें या M दबाएँ'],
        ['3+ हॉप दूर किसी तक पहुँचें', 'ग्रुप के किनारे जाएँ, फिर सबसे दूर वाले पर टैप करें'],
        ['वॉकी पर बोलें', 'वॉकी बटन या V दबाकर रखें'],
        ['मदद बुलाएँ', 'SOS (या H) दबाएँ और देखें कौन आता है'],
        ['कोई जगह देखें', 'चमकते कियोस्क तक जाएँ, या मैप पिन बटन दबाएँ'],
        ['पोस्टकार्ड लें', 'कैमरा टैप करें या P दबाएँ']],
    done: 'समझ गए! हर फ़ोन एक टावर है।', doneH: 'ऐप पाएँ ↓',
    stats: (n, r, h) => `${n} लोग · ${r} पहुँच में · सबसे लंबा ${h} हॉप`,
    noRoute: 'बीच में कोई नहीं। पास जाइए।',
    replies: ['मिल गया 👍', 'हाय! 👋', 'आ रहा हूँ', 'कैंप पुल के पार है', 'यहाँ नेटवर्क नहीं, फिर भी चल रहा है!', 'गेट पर मिलते हैं', 'तुम्हारे लिए चाय बचा रहा हूँ'],
    help: 'आ रहा हूँ!', heard: '🔊 सुन लिया', talking: '🔊 बोल रहे हैं…', you: 'आप',
    pcTitle: 'बिना सिग्नल के भेजा', step: 'क्वेस्ट',
    scn: { trek: 'हिमालय ट्रेक · नेटवर्क नहीं', mela: 'मेले की भीड़ · नेटवर्क जाम', city: 'शहर में ब्लैकआउट · टावर बंद', flood: 'मानसून बाढ़ · टावर पानी में', beach: 'तट पर चक्रवात · नेटवर्क नहीं', desert: 'रेगिस्तान कैंप · टावर 40 किमी दूर', stadium: 'स्टेडियम · 50,000 फ़ोन, एक नेटवर्क' },
    places: { try: 'ऐप आज़माएँ', reach: 'कितनी दूर तक', features: 'फ़ीचर', compare: 'Hopping क्यों', faq: 'सवाल', get: 'ऐप पाएँ' },
    open: n => `खोलें: ${n}`, openKey: n => `E दबाएँ · ${n}`, placesT: 'जगहें',
    m: 'मी', range: m => `आपकी रेंज · ${m} मी`, drag: 'कैमरा घुमाने के लिए खींचें · चलने के लिए ज़मीन पर टैप करें',
    who: (n, h, m) => `${n} · ${h ? `${h} हॉप` : 'पहुँच से बाहर'} · ${m} मी दूर · उनका फ़ोन देखने के लिए दबाए रखें`,
  },
};
const lang = () => (window.HC && window.HC.lang === 'hi' ? 'hi' : 'en');
STR.en.st = {
  btn: '▶ Story: find Akshu', t: 'Find Akshu', k: 'STORY',
  s: ['Akshu got separated from you at the mela. The network is jammed. Tap Akshu (pink pin) to send her a message.',
      'She replied! But she cannot see you in this crowd. Open the radar to find her.',
      'Follow the arrow and the radar. Walk to Akshu: drag the ground, use the arrows, or tap where to go.'],
  radar: 'Open radar', send: 'Send to Akshu', btnStop: '■ End story', reply: 'I\'m near a stall, can\'t see you!', found: 'Found you! 🎉', walk: 'Walk closer: no one in between yet.',
  win: (s, h) => `You found Akshu in ${s} s. Your first message took ${h} hop${h === 1 ? '' : 's'}, with zero bars.`,
  again: 'Play again', share: 'Share', back: 'Back to the world', copied: 'Link copied', stop: 'End story',
  shareT: (s, h) => `I found Akshu at a jammed mela in ${s} s, ${h} hops, no signal. Can you beat it?`,
  away: m => `Akshu · ${m} m`,
};
STR.hi.st = {
  btn: '▶ कहानी: अक्षु को ढूँढें', t: 'अक्षु को ढूँढें', k: 'कहानी',
  s: ['मेले में अक्षु आपसे बिछड़ गई। नेटवर्क जाम है। मैसेज भेजने के लिए अक्षु (गुलाबी पिन) पर टैप करें।',
      'उसका जवाब आया! पर भीड़ में वह आपको देख नहीं पा रही। उसे ढूँढने के लिए रडार खोलें।',
      'तीर और रडार के पीछे चलें। अक्षु तक जाएँ: ज़मीन खींचें, तीर वाली कुंजियाँ दबाएँ, या जहाँ जाना हो वहाँ टैप करें।'],
  radar: 'रडार खोलें', send: 'अक्षु को भेजें', btnStop: '■ कहानी बंद करें', reply: 'मैं एक दुकान के पास हूँ, तुम दिख नहीं रहे!', found: 'मिल गए! 🎉', walk: 'पास जाइए: बीच में अभी कोई नहीं।',
  win: (s, h) => `आपने ${s} सेकंड में अक्षु को ढूँढ लिया। पहला मैसेज ${h} हॉप में पहुँचा, बिना सिग्नल के।`,
  again: 'फिर से खेलें', share: 'शेयर करें', back: 'दुनिया में लौटें', copied: 'लिंक कॉपी हो गया', stop: 'कहानी बंद करें',
  shareT: (s, h) => `जाम मेले में मैंने ${s} सेकंड में, ${h} हॉप से, बिना सिग्नल के अक्षु को ढूँढा। क्या आप इससे तेज़ कर सकते हैं?`,
  away: m => `अक्षु · ${m} मी`,
};
/* Each place has its own story. Same steps: message them, see the reply, use the radar, walk there. */
const STORIES = {
  en: {
    mela: { who: 'Akshu' },
    trek: { who: 'Akshu', btn: '▶ Story: find Akshu', t: 'Find Akshu',
      s: ['Akshu fell behind on the trail and the fog is coming in. There is no signal up here. Tap Akshu (pink pin) to send her a message.',
          'She replied! She sat down to rest and lost the path. Open the radar to find her.',
          'Follow the arrow and the radar. Walk to Akshu before it gets dark: drag the ground, use the arrows, or tap where to go.'],
      reply: 'I stopped to rest and lost the trail. Rocks and pines all round.', found: 'Akshu! Am I glad to see you 🙌',
      win: (s, h) => `You found Akshu in ${s} s. Your first message took ${h} hop${h === 1 ? '' : 's'} through other trekkers' phones, with no network at all.`,
      shareT: (s, h) => `I found a lost trekker in ${s} s, ${h} hops, no network. Can you beat it?` },
    city: { who: 'Akshu', btn: '▶ Story: check on Akshu', t: 'Check on Akshu aunty',
      s: ['A blackout hit the whole city and the towers are down. Akshu aunty, 78, lives alone on your street. Tap her (pink pin) to send a message.',
          'She replied! She is fine but her torch is dying. Open the radar to find her building.',
          'Follow the arrow and the radar. Walk over with your phone light: drag the ground, use the arrows, or tap where to go.'],
      send: 'Send to Akshu', reply: 'Beta, I am okay. Just dark here, and the torch is weak.', found: 'You came! Sit, sit 🙏',
      win: (s, h) => `You reached Akshu aunty in ${s} s. Your message took ${h} hop${h === 1 ? '' : 's'} through your neighbours' phones, with the towers down.`,
      shareT: (s, h) => `In a city blackout I checked on my neighbour in ${s} s, ${h} hops, no towers. Can you beat it?` },
    flood: { who: 'Akshu', btn: '▶ Story: rooftop rescue', t: 'Reach Akshu',
      s: ['The river came in overnight. Akshu is waiting on a roof and the mobile network is gone. Tap Akshu (pink pin) to send a message.',
          'She replied! She is safe for now, but the water is still rising. Open the radar to find her roof.',
          'Follow the arrow and the radar. Wade over: drag the ground, use the arrows, or tap where to go.'],
      send: 'Send to Akshu', reply: 'On the roof with my two goats! Water is at the window.', found: 'Here! Over here! 👋',
      win: (s, h) => `You reached Akshu in ${s} s. Your message hopped ${h} time${h === 1 ? '' : 's'} across a flooded village with no network.`,
      shareT: (s, h) => `I reached someone on a flooded rooftop in ${s} s, ${h} hops, no network. Can you beat it?` },
    beach: { who: 'Raju', btn: '▶ Story: warn Raju', t: 'Warn Raju',
      s: ['The cyclone warning is up and the towers are swaying. Raju is still out by the boats with no signal. Tap Raju (pink pin) to warn him.',
          'He replied! He heard you, but he cannot see the way back in the rain. Open the radar to find him.',
          'Follow the arrow and the radar. Bring him back: drag the ground, use the arrows, or tap where to go.'],
      send: 'Warn Raju', reply: 'Got it! Tying the boat, I cannot see a thing in this rain.', found: 'Let\'s go, quick! 🌀',
      win: (s, h) => `You reached Raju in ${s} s. Your warning took ${h} hop${h === 1 ? '' : 's'} along the beach, through the storm, with no network.`,
      shareT: (s, h) => `I warned a fisherman about a cyclone in ${s} s, ${h} hops, no network. Can you beat it?` },
    desert: { who: 'Zoya', btn: '▶ Story: find Zoya', t: 'Find Zoya',
      s: ['A sandstorm blew through the desert camp and Zoya wandered off to take photos. There is no signal out here. Tap Zoya (pink pin) to send a message.',
          'She replied! Every dune looks the same to her now. Open the radar to find her.',
          'Follow the arrow and the radar. Walk to Zoya: drag the ground, use the arrows, or tap where to go.'],
      send: 'Send to Zoya', reply: 'I followed a camel for a photo. Now every dune looks the same!', found: 'Found you! Next time, no camels 🐪',
      win: (s, h) => `You found Zoya in ${s} s. Your message took ${h} hop${h === 1 ? '' : 's'} across the camp, with no network.`,
      shareT: (s, h) => `I found a friend lost in the dunes in ${s} s, ${h} hops, no network. Can you beat it?` },
    stadium: { who: 'Kabir', btn: '▶ Story: meet at Gate 4', t: 'Meet Kabir',
      s: ['The match just ended and 40,000 phones jammed the network. Kabir has your ticket stubs. Tap Kabir (pink pin) to send a message.',
          'He replied! He is lost in the crowd somewhere near the field. Open the radar to find him.',
          'Follow the arrow and the radar. Meet Kabir: drag the ground, use the arrows, or tap where to go.'],
      send: 'Send to Kabir', reply: 'Lost! Is this Gate 4 or Gate 6? Everyone looks the same.', found: 'There you are! What a match 🏏',
      win: (s, h) => `You met Kabir in ${s} s. Your message took ${h} hop${h === 1 ? '' : 's'} through the crowd while the network was jammed.`,
      shareT: (s, h) => `I found my friend in a jammed stadium in ${s} s, ${h} hops, no network. Can you beat it?` },
  },
  hi: {
    mela: { who: 'अक्षु' },
    trek: { who: 'अक्षु', btn: '▶ कहानी: अक्षु को ढूँढें', t: 'अक्षु को ढूँढें',
      s: ['अक्षु ट्रेल पर पीछे छूट गई और कोहरा आ रहा है। ऊपर कोई सिग्नल नहीं। मैसेज भेजने के लिए अक्षु (गुलाबी पिन) पर टैप करें।',
          'जवाब आया! वह आराम करने बैठी और रास्ता खो गया। उसे ढूँढने के लिए रडार खोलें।',
          'तीर और रडार के पीछे चलें। अँधेरा होने से पहले अक्षु तक पहुँचें: ज़मीन खींचें, तीर वाली कुंजियाँ दबाएँ, या जहाँ जाना हो वहाँ टैप करें।'],
      send: 'अक्षु को भेजें', reply: 'मैं आराम करने रुकी और रास्ता खो गया। चारों ओर पत्थर और चीड़ हैं।', found: 'अक्षु! शुक्र है 🙌',
      win: (s, h) => `आपने ${s} सेकंड में अक्षु को ढूँढ लिया। पहला मैसेज दूसरे ट्रेकर्स के फ़ोन से ${h} हॉप में पहुँचा, बिना नेटवर्क के।`,
      shareT: (s, h) => `मैंने ${s} सेकंड में, ${h} हॉप से, बिना नेटवर्क के एक खोए ट्रेकर को ढूँढा। क्या आप इससे तेज़ कर सकते हैं?` },
    city: { who: 'अक्षु', btn: '▶ कहानी: अक्षु आंटी का हाल', t: 'अक्षु आंटी का हाल लें',
      s: ['पूरे शहर में बिजली गई और टावर बंद हैं। 78 साल की अक्षु आंटी आपकी गली में अकेली रहती हैं। मैसेज भेजने के लिए उन पर (गुलाबी पिन) टैप करें।',
          'जवाब आया! वे ठीक हैं पर टॉर्च बुझ रही है। उनकी इमारत ढूँढने के लिए रडार खोलें।',
          'तीर और रडार के पीछे चलें। फ़ोन की रोशनी लेकर जाइए: ज़मीन खींचें, तीर वाली कुंजियाँ दबाएँ, या जहाँ जाना हो वहाँ टैप करें।'],
      send: 'अक्षु आंटी को भेजें', reply: 'बेटा, मैं ठीक हूँ। बस अँधेरा है और टॉर्च कमज़ोर है।', found: 'आ गए! बैठो, बैठो 🙏',
      win: (s, h) => `आप ${s} सेकंड में अक्षु आंटी तक पहुँचे। टावर बंद थे, फिर भी मैसेज पड़ोसियों के फ़ोन से ${h} हॉप में पहुँचा।`,
      shareT: (s, h) => `शहर के ब्लैकआउट में मैंने ${s} सेकंड में, ${h} हॉप से, बिना टावर के पड़ोसी का हाल लिया। क्या आप इससे तेज़ कर सकते हैं?` },
    flood: { who: 'अक्षु', btn: '▶ कहानी: छत से बचाव', t: 'अक्षु तक पहुँचें',
      s: ['रात में नदी गाँव में घुस आई। अक्षु छत पर इंतज़ार कर रही है और मोबाइल नेटवर्क चला गया। मैसेज भेजने के लिए अक्षु (गुलाबी पिन) पर टैप करें।',
          'जवाब आया! वह अभी सुरक्षित है, पर पानी बढ़ रहा है। उसकी छत ढूँढने के लिए रडार खोलें।',
          'तीर और रडार के पीछे चलें। पानी में चलकर जाइए: ज़मीन खींचें, तीर वाली कुंजियाँ दबाएँ, या जहाँ जाना हो वहाँ टैप करें।'],
      send: 'अक्षु को भेजें', reply: 'अपनी दो बकरियों के साथ छत पर हूँ! पानी खिड़की तक है।', found: 'यहाँ! इधर! 👋',
      win: (s, h) => `आप ${s} सेकंड में अक्षु तक पहुँचे। बाढ़ वाले गाँव में बिना नेटवर्क के मैसेज ${h} हॉप में पहुँचा।`,
      shareT: (s, h) => `मैं ${s} सेकंड में, ${h} हॉप से, बिना नेटवर्क के बाढ़ में छत पर फँसे किसी तक पहुँचा। क्या आप इससे तेज़ कर सकते हैं?` },
    beach: { who: 'राजू', btn: '▶ कहानी: राजू को चेताएँ', t: 'राजू को चेताएँ',
      s: ['चक्रवात की चेतावनी आ गई और टावर हिल रहे हैं। राजू अभी भी नावों के पास है, बिना सिग्नल के। चेताने के लिए राजू (गुलाबी पिन) पर टैप करें।',
          'जवाब आया! उसने सुन लिया, पर बारिश में लौटने का रास्ता नहीं दिख रहा। उसे ढूँढने के लिए रडार खोलें।',
          'तीर और रडार के पीछे चलें। उसे वापस लाइए: ज़मीन खींचें, तीर वाली कुंजियाँ दबाएँ, या जहाँ जाना हो वहाँ टैप करें।'],
      send: 'राजू को चेताएँ', reply: 'समझ गया! नाव बाँध रहा हूँ, इस बारिश में कुछ नहीं दिख रहा।', found: 'चलो, जल्दी! 🌀',
      win: (s, h) => `आप ${s} सेकंड में राजू तक पहुँचे। तूफ़ान में बिना नेटवर्क के चेतावनी तट पर ${h} हॉप में पहुँची।`,
      shareT: (s, h) => `मैंने ${s} सेकंड में, ${h} हॉप से, बिना नेटवर्क के एक मछुआरे को चक्रवात से चेताया। क्या आप इससे तेज़ कर सकते हैं?` },
    desert: { who: 'ज़ोया', btn: '▶ कहानी: ज़ोया को ढूँढें', t: 'ज़ोया को ढूँढें',
      s: ['रेगिस्तान कैंप में आँधी आई और ज़ोया फ़ोटो लेने दूर चली गई। यहाँ कोई सिग्नल नहीं। मैसेज भेजने के लिए ज़ोया (गुलाबी पिन) पर टैप करें।',
          'जवाब आया! उसे अब हर टीला एक जैसा लग रहा है। उसे ढूँढने के लिए रडार खोलें।',
          'तीर और रडार के पीछे चलें। ज़ोया तक जाएँ: ज़मीन खींचें, तीर वाली कुंजियाँ दबाएँ, या जहाँ जाना हो वहाँ टैप करें।'],
      send: 'ज़ोया को भेजें', reply: 'फ़ोटो के लिए एक ऊँट के पीछे गई। अब हर टीला एक जैसा लगता है!', found: 'मिल गई! अगली बार ऊँट नहीं 🐪',
      win: (s, h) => `आपने ${s} सेकंड में ज़ोया को ढूँढ लिया। बिना नेटवर्क के मैसेज कैंप में ${h} हॉप में पहुँचा।`,
      shareT: (s, h) => `मैंने ${s} सेकंड में, ${h} हॉप से, बिना नेटवर्क के टीलों में खोई दोस्त को ढूँढा। क्या आप इससे तेज़ कर सकते हैं?` },
    stadium: { who: 'कबीर', btn: '▶ कहानी: गेट 4 पर मिलें', t: 'कबीर से मिलें',
      s: ['मैच अभी ख़त्म हुआ और 40,000 फ़ोन से नेटवर्क जाम है। टिकट कबीर के पास हैं। मैसेज भेजने के लिए कबीर (गुलाबी पिन) पर टैप करें।',
          'जवाब आया! वह मैदान के पास भीड़ में कहीं खो गया है। उसे ढूँढने के लिए रडार खोलें।',
          'तीर और रडार के पीछे चलें। कबीर से मिलें: ज़मीन खींचें, तीर वाली कुंजियाँ दबाएँ, या जहाँ जाना हो वहाँ टैप करें।'],
      send: 'कबीर को भेजें', reply: 'खो गया! ये गेट 4 है या 6? सब एक जैसे दिखते हैं।', found: 'ये रहे! क्या मैच था 🏏',
      win: (s, h) => `आप ${s} सेकंड में कबीर से मिले। नेटवर्क जाम था, फिर भी मैसेज भीड़ में ${h} हॉप में पहुँचा।`,
      shareT: (s, h) => `जाम स्टेडियम में मैंने ${s} सेकंड में, ${h} हॉप से, दोस्त को ढूँढा। क्या आप इससे तेज़ कर सकते हैं?` },
  },
};
/** The story strings for the place you are in. */
function ST() {
  const L = lang() === 'hi' ? 'hi' : 'en', base = T('st'), o = STORIES[L][scene] || STORIES[L].mela, who = o.who;
  return { ...base, ...o, away: m => `${who} · ${m} ${L === 'hi' ? 'मी' : 'm'}` };
}
function storyLabel() {
  const t = ST(), b = $('storyBtn'), tb = $('storyTool');
  if (b) b.textContent = story ? t.btnStop : t.btn; if (tb) tb.setAttribute('aria-label', story ? t.btnStop : t.btn);
}
STR.en.zoomTip = (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl') + ' + scroll to zoom in · pinch on a trackpad';
STR.hi.zoomTip = (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl') + ' + स्क्रॉल से ज़ूम करें · ट्रैकपैड पर पिंच करें';
STR.en.view = { fpp: 'FPP', tpp: 'TPP', toF: 'Switch to first-person view', toT: 'Switch to third-person view' };
STR.hi.view = { fpp: 'FPP', tpp: 'TPP', toF: 'अपनी आँखों से देखें (फ़र्स्ट-पर्सन)', toT: 'पीछे से देखें (थर्ड-पर्सन)' };
STR.en.micOn = 'Your voice stays on this device. Hold Walkie and talk.'; STR.hi.micOn = 'आपकी आवाज़ इसी डिवाइस पर रहती है। वॉकी दबाए रखें और बोलें।';
STR.en.micNo = 'No microphone here, so the walkie stays a sound effect'; STR.hi.micNo = 'माइक्रोफ़ोन नहीं मिला, वॉकी सिर्फ़ आवाज़-प्रभाव रहेगा';
STR.en.ph = { tip: 'Photo mode · drag to look · WASD or arrows move the camera · Ctrl/⌘ + scroll to zoom', filter: 'Filter', f: { none: 'Natural', warm: 'Warm', mono: 'B&W', film: 'Film', night: 'Blue hour' }, frame: 'Postcard frame', shot: 'Take photo (P)', done: 'Done' };
STR.hi.ph = { tip: 'फ़ोटो मोड · देखने के लिए खींचें · WASD या तीर से कैमरा चलाएँ · Ctrl/⌘ + स्क्रॉल से ज़ूम', filter: 'फ़िल्टर', f: { none: 'असली', warm: 'गर्म', mono: 'श्वेत-श्याम', film: 'फ़िल्म', night: 'नीली शाम' }, frame: 'पोस्टकार्ड फ़्रेम', shot: 'फ़ोटो लें (P)', done: 'हो गया' };
if (matchMedia('(hover: hover) and (pointer: fine)').matches) { STR.en.drag += ' · hold Shift to run · Space to jump'; STR.hi.drag += ' · दौड़ने के लिए Shift दबाए रखें · कूदने के लिए Space'; }
STR.en.hill = 'hill in the way'; STR.hi.hill = 'बीच में पहाड़ी';
STR.en.g = {
  play: '▶ Play missions', k: (i, n, xp) => `MISSION ${i}/${n} · ${xp} XP`, exit: '✕ Exit', list: 'Missions', listK: (d, n, xp) => `${d} OF ${n} DONE · ${xp} XP`, close: 'Close',
  ok: 'MISSION COMPLETE', fail: 'MISSION FAILED', okLine: (s, xp, tot) => xp ? `Done in ${s} s. +${xp} XP (total ${tot}).` : `Done in ${s} s.`, failLine: 'Out of time. Try a faster route, or use a vehicle.',
  next: 'Next mission', again: 'Play again', retry: 'Try again', allDone: 'You finished every mission!',
  here: 'Go here', droneHere: 'Fly the drone here', thanks: 'You made it! Thank you 🙏', heardOnly: (a, n) => `${a} heard you. You need ${n}: walk closer to people.`,
  findRide: r => `First get on the ${r} (E).`, rides: { scooter: 'scooter', auto: 'auto-rickshaw', boat: 'boat', jeep: 'jeep' },
  getIn: r => `E · get on the ${r}`, getOut: r => `E · get off the ${r}`, items: { bank: 'Power banks', vest: 'Life jackets' },
  droneN: 'Drone', droneLow: 'Drone battery low, coming home', droneTip: matchMedia('(hover: none)').matches ? 'Flying the drone · tap the ground to send it there · tap the drone button to park it' : 'Flying the drone · arrows or WASD to steer · G to park it as a relay', droneBack: 'Drone relay parked in the air · G to steer it', droneHome: 'Drone coming home',
  fsOn: 'Full screen (F)', fsOff: 'Leave full screen (F)', mapHelp: 'Orange: goal · green: vehicle · dots: people (orange = in the mesh) · click or N to close', mapL: 'Map (N)',
  share: 'Share', copied: 'Link copied', getApp: 'Get the app', appLine: 'This works the same on real phones. The app isn’t on the app stores yet: get it from a friend’s phone, offline.',
  stepDone: (k, n, next) => `Step ${k} of ${n} done. Next: ${next}`, shareT: (n, s) => `I finished "${n}" in ${s} s in the Hopping Chat offline world. Can you beat it?`,
  best: s => `Best ${s} s`, beat: s => `Time to beat: ${s} s`, newBest: 'New best time!', beatOk: s => `You beat ${s} s!`, beatNo: s => `The time to beat was ${s} s. Try again?`,
  fewHops: (h, n) => `It got there in ${h} hop${h === 1 ? '' : 's'}. This one needs a chain of at least ${n}: drop relay phones (R) further out.`,
  steps: { walk: ['Walk: arrow keys or WASD. Drag to look around.', 'Walk: use the stick, or tap the ground.'], run: ['Run: hold Shift while you walk.', ''], jump: ['Jump: press Space.', ''],
    ride: ['Get on the scooter: walk to it and press E.', 'Get on the scooter: walk to it and tap the button.'], drone: ['Launch the drone relay: press G.', 'Launch the drone relay: tap the drone button.'],
    send: ['Send a message: click any person.', 'Send a message: tap any person.'] },
  real: {
    train: 'In the real app, the same thing happens between real phones: no internet, no SIM, no server.',
    reach: 'In the real app, Finder gives a rough distance to a friend from their Bluetooth signal, with no internet.',
    collect: 'In the real app, battery modes trade radio activity for battery, so your phone lasts longer when it matters.',
    deliver: 'In the real app, messages hop from phone to phone like this, end-to-end encrypted, with no internet or SIM.',
    sos: 'In the real app, SOS sends your position to everyone nearby and hops onward, with a 3-2-1 countdown so it never goes off by mistake.',
    drive: 'In the real app, the mesh map shows who is linked to whom, so you can see where the network ends.',
    drone: 'There are no drones in the real app: every phone running Hopping Chat relays. A phone higher up, on a roof or a hill, usually reaches further.',
    walkie: 'In the real app, hold the walkie button and everyone on your channel hears you, hop by hop.',
  },
  m: {
    learn: ['Field training', 'Learn the controls. Do each step below.'],
    trek1: ['Trailhead', 'Walk up the trail to the tea house. Hold Shift to run.'],
    trek2: ['Power for the pass', 'Hikers\' phones are dying. Pick up 5 power banks before time runs out.'],
    trek3: ['Over the ridge', 'Hills block the signal. Launch the drone (G) and fly it over the hilltop.'],
    mela1: ['Lost in the crowd', 'Get a message to {name}, far across the mela: tap them. Too far? Drop relay phones (R).'],
    mela2: ['Scooter run', 'Ride to the Ferris wheel before time runs out.'],
    city1: ['Blackout roll call', 'Hold the walkie (V) so at least 5 neighbours hear you at once.'],
    city2: ['Night-shift chai', 'Take the auto-rickshaw to the far chai cart before the tea gets cold.'],
    flood1: ['Rooftop SOS', 'Someone sent an SOS. Take the boat (E) and reach them in time.'],
    flood2: ['Bridge the water', 'Get a message to {name}. Drop relay phones (R) or launch the drone (G) to close the gap.'],
    beach1: ['Storm warning', 'The cyclone is coming. Hold the walkie (V) so 5 people hear the warning.'],
    beach2: ['Life jackets', 'Collect 5 life jackets from the beach before the waves rise.'],
    desert1: ['Dune to dune', 'Fly the drone (G) over the far dune.'],
    desert2: ['Jeep to the well', 'Drive the jeep to the well before sunset.'],
    stadium1: ['Gate 4', 'Meet your friends at Gate 4. Follow the marker.'],
    stadium2: ['Final whistle', 'The network is jammed. Get a message to {name} across the stadium.'],
    trek4: ['Relay chain', 'Get a message to {name} through a chain of at least 3 hops. Drop relay phones (R) along the way.'],
    city3: ['Midnight SOS', 'A blackout at night, and someone needs help. Find them before time runs out.'],
    stadium3: ['Lights out', 'The floodlights failed. Hold the walkie (V) so at least 8 people hear you.'],
  },
};
STR.hi.g = {
  play: '▶ मिशन खेलें', k: (i, n, xp) => `मिशन ${i}/${n} · ${xp} XP`, exit: '✕ बाहर', list: 'मिशन', listK: (d, n, xp) => `${n} में से ${d} पूरे · ${xp} XP`, close: 'बंद करें',
  ok: 'मिशन पूरा', fail: 'मिशन असफल', okLine: (s, xp, tot) => xp ? `${s} सेकंड में पूरा। +${xp} XP (कुल ${tot})।` : `${s} सेकंड में पूरा।`, failLine: 'समय ख़त्म। तेज़ रास्ता लें, या कोई गाड़ी लें।',
  next: 'अगला मिशन', again: 'फिर से खेलें', retry: 'फिर कोशिश करें', allDone: 'आपने सारे मिशन पूरे कर लिए!',
  here: 'यहाँ जाएँ', droneHere: 'ड्रोन यहाँ उड़ाएँ', thanks: 'आप आ गए! धन्यवाद 🙏', heardOnly: (a, n) => `${a} ने सुना। ${n} चाहिए: लोगों के पास जाइए।`,
  findRide: r => `पहले ${r} पर बैठिए (E)।`, rides: { scooter: 'स्कूटर', auto: 'ऑटो-रिक्शा', boat: 'नाव', jeep: 'जीप' },
  getIn: r => `E · ${r} पर बैठें`, getOut: r => `E · ${r} से उतरें`, items: { bank: 'पावर बैंक', vest: 'लाइफ़ जैकेट' },
  droneN: 'ड्रोन', droneLow: 'ड्रोन की बैटरी कम, वापस आ रहा है', droneTip: matchMedia('(hover: none)').matches ? 'ड्रोन उड़ रहा है · भेजने के लिए ज़मीन पर टैप करें · रोकने के लिए ड्रोन बटन' : 'ड्रोन उड़ रहा है · तीर या WASD से चलाएँ · रिले की तरह रोकने के लिए G', droneBack: 'ड्रोन रिले हवा में रुका है · चलाने के लिए G', droneHome: 'ड्रोन वापस आ रहा है',
  fsOn: 'फ़ुल स्क्रीन (F)', fsOff: 'फ़ुल स्क्रीन बंद (F)', mapHelp: 'नारंगी: लक्ष्य · हरा: गाड़ी · बिंदु: लोग (नारंगी = मेश में) · बंद करने के लिए क्लिक या N', mapL: 'नक्शा (N)',
  share: 'शेयर करें', copied: 'लिंक कॉपी हो गया', getApp: 'ऐप पाएँ', appLine: 'असली फ़ोनों पर भी यही होता है। ऐप अभी ऐप स्टोर पर नहीं है: इसे किसी दोस्त के फ़ोन से, ऑफ़लाइन पाइए।',
  stepDone: (k, n, next) => `${n} में से ${k} कदम पूरे। अगला: ${next}`, shareT: (n, s) => `मैंने Hopping Chat की ऑफ़लाइन दुनिया में "${n}" ${s} सेकंड में पूरा किया। क्या आप इससे तेज़ कर सकते हैं?`,
  best: s => `सबसे अच्छा ${s} सेकंड`, beat: s => `हराने का समय: ${s} सेकंड`, newBest: 'नया सबसे अच्छा समय!', beatOk: s => `आपने ${s} सेकंड को हरा दिया!`, beatNo: s => `हराने का समय ${s} सेकंड था। फिर कोशिश करें?`,
  fewHops: (h, n) => `मैसेज ${h} हॉप में पहुँचा। इसमें कम से कम ${n} हॉप की कड़ी चाहिए: रिले फ़ोन (R) और दूर रखिए।`,
  steps: { walk: ['चलें: तीर या WASD। चारों ओर देखने के लिए खींचें।', 'चलें: स्टिक से, या ज़मीन पर टैप करके।'], run: ['दौड़ें: चलते समय Shift दबाए रखें।', ''], jump: ['कूदें: Space दबाएँ।', ''],
    ride: ['स्कूटर पर बैठें: पास जाकर E दबाएँ।', 'स्कूटर पर बैठें: पास जाकर बटन टैप करें।'], drone: ['ड्रोन रिले उड़ाएँ: G दबाएँ।', 'ड्रोन रिले उड़ाएँ: ड्रोन बटन टैप करें।'],
    send: ['मैसेज भेजें: किसी भी व्यक्ति पर क्लिक करें।', 'मैसेज भेजें: किसी भी व्यक्ति पर टैप करें।'] },
  real: {
    train: 'असली ऐप में यही असली फ़ोनों के बीच होता है: न इंटरनेट, न सिम, न सर्वर।',
    reach: 'असली ऐप में Finder दोस्त के ब्लूटूथ सिग्नल से अंदाज़न दूरी बताता है, बिना इंटरनेट।',
    collect: 'असली ऐप में बैटरी मोड रेडियो की गतिविधि कम करके बैटरी बचाते हैं, ताकि ज़रूरत के समय फ़ोन चलता रहे।',
    deliver: 'असली ऐप में मैसेज इसी तरह फ़ोन से फ़ोन तक जाते हैं, एंड-टू-एंड एन्क्रिप्टेड, बिना इंटरनेट या सिम।',
    sos: 'असली ऐप में SOS आपकी लोकेशन पास के सबको भेजता है और आगे बढ़ता है, 3-2-1 काउंटडाउन के साथ ताकि गलती से न जाए।',
    drive: 'असली ऐप में मेश मैप दिखाता है कि कौन किससे जुड़ा है, ताकि पता रहे नेटवर्क कहाँ ख़त्म होता है।',
    drone: 'असली ऐप में ड्रोन नहीं हैं: Hopping Chat वाला हर फ़ोन रिले है। छत या पहाड़ी पर ऊँचा रखा फ़ोन आमतौर पर दूर तक पहुँचता है।',
    walkie: 'असली ऐप में वॉकी बटन दबाए रखिए, आपके चैनल पर सब सुनेंगे, हॉप दर हॉप।',
  },
  m: {
    learn: ['फ़ील्ड ट्रेनिंग', 'कंट्रोल सीखिए। नीचे दिया हर कदम पूरा कीजिए।'],
    trek1: ['ट्रेल की शुरुआत', 'ट्रेल पर चलकर चाय की दुकान तक जाइए। दौड़ने के लिए Shift दबाए रखें।'],
    trek2: ['दर्रे के लिए बिजली', 'ट्रेकर्स के फ़ोन बंद हो रहे हैं। समय ख़त्म होने से पहले 5 पावर बैंक उठाइए।'],
    trek3: ['चोटी के उस पार', 'पहाड़ियाँ सिग्नल रोकती हैं। ड्रोन उड़ाइए (G) और उसे पहाड़ी की चोटी के ऊपर ले जाइए।'],
    mela1: ['भीड़ में खोया', 'मेले के उस पार {name} तक मैसेज पहुँचाइए: उन पर टैप करें। बहुत दूर? रिले फ़ोन रखिए (R)।'],
    mela2: ['स्कूटर दौड़', 'समय ख़त्म होने से पहले झूले तक पहुँचिए।'],
    city1: ['ब्लैकआउट हाज़िरी', 'वॉकी दबाए रखिए (V) ताकि कम से कम 5 पड़ोसी एक साथ सुनें।'],
    city2: ['रात की चाय', 'चाय ठंडी होने से पहले ऑटो-रिक्शा लेकर दूर वाली चाय की दुकान तक जाइए।'],
    flood1: ['छत से SOS', 'किसी ने SOS भेजा है। नाव लीजिए (E) और समय पर पहुँचिए।'],
    flood2: ['पानी के पार पुल', '{name} तक मैसेज पहुँचाइए। दूरी पाटने के लिए रिले फ़ोन रखिए (R) या ड्रोन उड़ाइए (G)।'],
    beach1: ['तूफ़ान की चेतावनी', 'चक्रवात आ रहा है। वॉकी दबाए रखिए (V) ताकि 5 लोग चेतावनी सुनें।'],
    beach2: ['लाइफ़ जैकेट', 'लहरें बढ़ने से पहले तट से 5 लाइफ़ जैकेट उठाइए।'],
    desert1: ['टीले से टीला', 'ड्रोन (G) को दूर वाले टीले के ऊपर उड़ाइए।'],
    desert2: ['कुएँ तक जीप', 'सूरज ढलने से पहले जीप चलाकर कुएँ तक पहुँचिए।'],
    stadium1: ['गेट 4', 'दोस्तों से गेट 4 पर मिलिए। निशान के पीछे चलिए।'],
    stadium2: ['आख़िरी सीटी', 'नेटवर्क जाम है। स्टेडियम के उस पार {name} तक मैसेज पहुँचाइए।'],
    trek4: ['रिले की कड़ी', '{name} तक कम से कम 3 हॉप की कड़ी से मैसेज पहुँचाइए। रास्ते में रिले फ़ोन रखिए (R)।'],
    city3: ['आधी रात का SOS', 'रात में ब्लैकआउट, और किसी को मदद चाहिए। समय ख़त्म होने से पहले उन्हें ढूँढिए।'],
    stadium3: ['बत्ती गुल', 'फ़्लडलाइट बंद हो गईं। वॉकी दबाए रखिए (V) ताकि कम से कम 8 लोग सुनें।'],
  },
};
STR.en.relayN = 'Relay phone'; STR.hi.relayN = 'रिले फ़ोन';
STR.en.dropped = n => `Phone dropped. It passes messages on. ${n} left · tap it to pick up`; STR.hi.dropped = n => `फ़ोन रखा। यह मैसेज आगे बढ़ाएगा। ${n} बचे · उठाने के लिए टैप करें`;
STR.en.dropNo = 'No spare phones: tap one to pick it up'; STR.hi.dropNo = 'कोई फ़ालतू फ़ोन नहीं: उठाने के लिए किसी पर टैप करें';
STR.en.picked = 'Picked it up'; STR.hi.picked = 'उठा लिया';
STR.en.pk = { k: 'THEIR PHONE', t: n => `${n}'s phone`, close: 'Close', send: 'Send a message', hears: n => `Hears ${n} phone${n === 1 ? '' : 's'} directly`, hops: h => `You are ${h} hop${h === 1 ? '' : 's'} away`, out: 'Out of your reach for now', route: r => `Your messages go: ${r}`, walk: 'Walk closer, or drop a relay phone between you' };
STR.hi.pk = { k: 'उनका फ़ोन', t: n => `${n} का फ़ोन`, close: 'बंद करें', send: 'मैसेज भेजें', hears: n => `${n} फ़ोन सीधे सुनता है`, hops: h => `आप ${h} हॉप दूर हैं`, out: 'अभी आपकी पहुँच से बाहर', route: r => `आपके मैसेज ऐसे जाते हैं: ${r}`, walk: 'पास जाइए, या बीच में रिले फ़ोन रखिए' };
STR.en.env = { time: 'Time of day', wx: 'Weather', clock: 'My clock', auto: 'Scene', day: 'Day', dusk: 'Dusk', night: 'Night', clear: 'Clear', rain: 'Rain', storm: 'Storm', fixed: 'This scene happens at night.' };
STR.hi.env = { time: 'समय', wx: 'मौसम', clock: 'मेरी घड़ी', auto: 'दृश्य', day: 'दिन', dusk: 'शाम', night: 'रात', clear: 'साफ़', rain: 'बारिश', storm: 'तूफ़ान', fixed: 'यह दृश्य रात का है।' };
STR.en.tod = { day: 'Daytime on the trail · your local time', dusk: 'Dusk on the trail · your local time', night: 'Night on the trail · your local time' };
STR.hi.tod = { day: 'रास्ते पर दिन · आपके समय के हिसाब से', dusk: 'रास्ते पर शाम · आपके समय के हिसाब से', night: 'रास्ते पर रात · आपके समय के हिसाब से' };
const T = k => STR[lang()][k];
const award = id => { try { window.HCB && window.HCB.award(id); } catch (e) { /* badges are optional */ } };
const buzz = p => { try { if (navigator.vibrate && !reduce && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) { /* no vibration here */ } };
/* the trek follows your clock: day, dusk or night where you are (?tod=day|dusk|night to try) */
const HOUR = (() => { const q = new URLSearchParams(location.search).get('tod'); return q === 'day' ? 12 : q === 'dusk' ? 18 : q === 'night' ? 23 : new Date().getHours(); })();
const CLOCK = HOUR >= 7 && HOUR < 16 ? 'day' : (HOUR >= 16 && HOUR < 19) || (HOUR >= 5 && HOUR < 7) ? 'dusk' : 'night';
const env = { tod: null, wx: null }; // null: follow the clock / the scene's own weather
const TIMED = ['trek', 'flood', 'beach'];
/** Flood and cyclone are grey days; at dusk or night the same storm gets darker. */
function stormTod(sc) {
  const t = env.tod || 'day'; sc.tod = t;
  if (t === 'dusk') { sc.sky = [[0, '#26222E'], [.6, '#5E4650'], [1, '#A2685A']]; sc.amb *= .8; sc.dif *= .7; sc.fogC = sc.fogC.map(v => v * .7); sc.look = { sunI: .8, sun: '#ffc8a0', hemi: ['#8a7c88', '#2a2a26', 1] }; }
  if (t === 'night') { sc.sky = [[0, '#06080E'], [.6, '#121A26'], [1, '#26303C']]; sc.amb *= .55; sc.dif *= .45; sc.fogC = sc.fogC.map(v => v * .35); sc.moon = { x: 1400, y: 1100, z: -3800 }; sc.look = { sunI: .5, sun: '#a8bcff', hemi: ['#3a4660', '#101214', .75], night: 1 }; sc.gFar = '#20282C'; sc.gNear = '#0E1412'; }
}
function applyWeather(sc, s) {
  if (!env.wx) return;
  if (env.wx === 'clear') { sc.rain = 0; sc.storm = 0; sc.wind = 0; if (s !== 'flood') sc.clouds = 0; }
  if (env.wx === 'rain') { sc.rain = Math.max(.7, sc.rain || 0); sc.storm = 0; sc.clouds = 1; }
  if (env.wx === 'storm') { sc.rain = 1; sc.storm = 1; sc.wind = 1; sc.clouds = 1; }
}
function applyTod(sc) {
  const TOD = env.tod || CLOCK;
  sc.tod = TOD; sc.sunMoves = TOD !== 'night';
  if (TOD === 'day') {
    sc.sky = [[0, '#2F5F92'], [.55, '#6F9CC4'], [.86, '#B9CCD4'], [1, '#E4DCC4']];
    sc.sun = { x: 900, y: 2700, z: -4200, c: '#FFF8E8', glow: 'rgba(255,244,214,' };
    sc.L = [-.35, .85, .4]; sc.amb = .62; sc.dif = .6; sc.fogC = [170, 186, 196]; sc.stars = [];
    sc.gFar = '#6E6248'; sc.gNear = '#2C3320';
    ['#6C7A92', '#55626E', '#3C4636'].forEach((c, i) => { if (sc.layers[i]) sc.layers[i].col = c; });
    sc.look = { sun: '#fff4e0', sunI: 3.6, hemi: ['#d4e4f4', '#5a5040', 2.1], night: 0 };
  } else if (TOD === 'night') {
    sc.sky = [[0, '#05070F'], [.55, '#0C1226'], [.86, '#18203A'], [1, '#262E48']];
    sc.sun = null; sc.moon = { x: -1200, y: 1500, z: -4000 };
    sc.L = [.3, .5, .6]; sc.amb = .38; sc.dif = .3; sc.fogC = [20, 24, 38];
    sc.gFar = '#262A30'; sc.gNear = '#0F120E';
    ['#20253A', '#191D2C', '#131510'].forEach((c, i) => { if (sc.layers[i]) sc.layers[i].col = c; });
    sc.look = { sun: '#a8bcff', sunI: .75, hemi: ['#3e4c76', '#121418', .8], night: 1 };
  }
}


/* ---------- state ---------- */
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const NAMES = ['Sajal', 'Sakshi', 'Betu', 'Rashmi', 'Pakhar', 'Shailesh', 'Simmi', 'Mahesh', 'Akshu', 'Hritik', 'Shubham'];
const FEMALE = new Set(['Sakshi', 'Akshu', 'Rashmi', 'Simmi']);
const JACKETS = ['#2E6E8E', '#8E3B46', '#5B7A2E', '#7A5A9E', '#C9A227', '#3E8E7E', '#9E5B2E', '#46608E', '#B5476B', '#6B8E3B'];
const SKINS = ['#C68B59', '#A86B3C', '#8D5524', '#E0AC69', '#B97A4A'];
const HAIR = ['#1B1410', '#2B1D14', '#3A2A1E', '#0E0B09'];
const ORDER = ['hi', 'far', 'walkie', 'sos', 'visit', 'photo'];
const PLACES = ['try', 'reach', 'features', 'compare', 'faq', 'get'];

const RANGE = 100; // metres one phone reaches
let W = 0, H = 0, dpr = 1, U = 1, F = 1, CY = 0, PH = 13, portrait = false, time = 0, last = 0;
let visible = true, active = false, scene = 'trek', S = null;
let people = [], packets = [], rings = [], bubbles = [], events = [], keys = {};
const joy = { x: 0, y: 0 }; // the on-screen stick on phones
let walkie = null, sosUntil = 0, hover = null, introDone = false, dragged = false, near = null, goTo = null, roamed = false;
const done = new Set();
let fly = null, flyAt = 0, distBase = 330; // fly: the page below is scrolled, the camera tours the place for that section
let R3 = null; // the realistic 3D renderer (assets/world3d.js) plugs in here; without it the world is drawn on this canvas
const cam = { x: 0, z: 0, yaw: 0, pitch: .3, dist: 330, uyaw: 0, upitch: .3, zoom: 1, look: 0, view: 'tpp', fpitch: .04 };
try { if (localStorage.getItem('hc-view') === 'fpp') cam.view = 'fpp'; } catch (e) { /* private mode */ }
const fpp = () => cam.view === 'fpp' && !fly;
const ZMIN = .12, ZMAX = 1.7;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- camera ---------- */
let C = { x: 0, y: 0, z: 0 }, FW = { x: 0, y: 0, z: -1 }, RT = { x: 1, y: 0, z: 0 }, UP = { x: 0, y: 1, z: 0 }, HZ = 0;
function camSet() {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  FW = { x: -sy * cp, y: -sp, z: -cy * cp };
  C = { x: cam.x - FW.x * cam.dist, y: cam.look + (cam.gy || 0) - FW.y * cam.dist, z: cam.z - FW.z * cam.dist };
  RT = { x: cy, y: 0, z: -sy };
  UP = { x: RT.y * FW.z - RT.z * FW.y, y: RT.z * FW.x - RT.x * FW.z, z: RT.x * FW.y - RT.y * FW.x };
  HZ = CY - F * Math.tan(cam.pitch); // horizon line on screen
}
/** World point → screen point, with s = pixels per metre there and d = depth. */
function P(x, y, z) {
  if (S && S.hills) y += hgt(x, z);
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
  let t = -C.y / dy, x = C.x + dx * t, z = C.z + dz * t;
  if (S && S.hills) for (let i = 0; i < 4; i++) { t = (hgt(x, z) - C.y) / dy; if (t < 0) break; x = C.x + dx * t; z = C.z + dz * t; } // settle onto the slope
  return { x, z };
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
  distBase = portrait ? 420 : 330; if (!fly) cam.dist = distBase;
  PH = portrait ? 17 : 13;
  if (!cam.set) { cam.upitch = portrait ? .36 : .3; cam.set = 1; }
  camSet();
  if (R3) R3.resize(W, H, dpr);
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
/* ---------- hills and dunes: you walk over them, and they block the signal ---------- */
/** Ground height here: smooth mounds, each an ellipse turned by a. */
function hgt(x, z) {
  const hs = S && S.hills; if (!hs) return 0; let y = 0;
  for (const h of hs) {
    const dx = x - h.x, dz = z - h.z; if (Math.abs(dx) > h.rx + h.rz && Math.abs(dz) > h.rx + h.rz) continue;
    const u = dx * h.ca + dz * h.sa, v = -dx * h.sa + dz * h.ca, q = (u / h.rx) ** 2 + (v / h.rz) ** 2;
    if (q < 1) y += h.h * (1 - q) * (1 - q);
  }
  return y;
}
/** Can phone a see phone b over the ground in between? */
function los(a, b) {
  if (!S.hills || a.drone || b.drone) return true; // up in the air, nothing is in the way
  const ya = hgt(a.x, a.z) + (a.fy || PH * .7), yb = hgt(b.x, b.z) + (b.fy || PH * .7);
  for (let i = 1; i < 12; i++) { const t = i / 12; if (hgt(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t) > ya + (yb - ya) * t + 1) return false; }
  return true;
}
const DRONE_R = 160;
const link = (a, b) => dist(a, b) < (a.drone || b.drone ? DRONE_R : RANGE) && los(a, b);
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
const SEEDS = { trek: 11, mela: 23, city: 37, flood: 41, beach: 53, desert: 67, stadium: 71 };
function keepIn(p) {
  if (S.round) { const m = Math.hypot(p.x, p.z); if (m > S.size) { p.x *= S.size / m; p.z *= S.size / m; } }
  else { p.x = clamp(p.x, -S.size, S.size); p.z = clamp(p.z, -S.size, S.size); }
}
/** Buildings, stalls and kiosks you can't walk through. */
function solidAt(x, z, pad = 3) { for (const b of S.solids) if (x > b[0] - pad && x < b[2] + pad && z > b[1] - pad && z < b[3] + pad) return true; return false; }
function freeSpot(r, cxp, czp, spread) {
  for (let k = 0; k < 12; k++) { const p = { x: cxp + (r() - .5) * spread, z: czp + (r() - .5) * spread }; keepIn(p); if (!solidAt(p.x, p.z, 4)) return p; }
  return { x: cxp, z: czp };
}
function populate() {
  const r = rng(SEEDS[scene] || 7);
  const sp = S.spawn;
  const you = { me: 1, x: sp.x, z: sp.z, tx: sp.x, tz: sp.z, col: ACC, skin: '#B97A4A', hair: '#1B1410', ph: 0, dir: 1, name: 'You', sp: 55, pause: 0, help: 0 };
  people = [you];
  // people gather in groups: around you, at each place, and a few further out,
  // so there is always a chain of phones to hop along
  const homes = [sp, ...S.places];
  for (let k = 0; k < 4; k++) { const a = r() * Math.PI * 2, d = S.size * (.45 + r() * .35); homes.push({ x: Math.cos(a) * d, z: Math.sin(a) * d }); }
  for (let i = 0; i < S.crowd; i++) {
    const h = i < 4 ? sp : homes[1 + (i % (homes.length - 1))];
    const at = freeSpot(r, h.x, h.z, i < 4 ? 150 : 170);
    people.push({ x: at.x, z: at.z, tx: at.x, tz: at.z, hx: h.x, hz: h.z, col: JACKETS[i % JACKETS.length], skin: SKINS[i % SKINS.length], hair: HAIR[i % HAIR.length], ph: r() * 6, dir: r() < .5 ? -1 : 1, name: NAMES[i % NAMES.length], g: FEMALE.has(NAMES[i % NAMES.length]) ? 'f' : 'm', sp: 9 + r() * 9, pause: r() * 4, help: 0, still: (scene === 'mela' || scene === 'stadium' || scene === 'desert') && r() < .35, kid: i % 11 === 3 });
    const q = people[people.length - 1]; if (q.still && scene === 'desert') q.sit = 1; if (q.still && scene === 'stadium') q.cheer = 1;
  }
  cam.x = you.x; cam.z = you.z;
  packets = []; rings = []; bubbles = []; events = []; walkie = null; goTo = null; near = null;
}

/* ---------- mesh ---------- */
function bfs() {
  const d = new Map([[people[0], 0]]), prev = new Map(), q = [people[0]];
  while (q.length) {
    const a = q.shift();
    for (const b of people) if (!d.has(b) && link(a, b)) { d.set(b, d.get(a) + 1); prev.set(b, a); q.push(b); }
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
  for (const [p, h] of d) if (h > bd && !p.relay) { bd = h; best = p; }
  if (best) send(best); else { say(people[0], T('noRoute')); tone(220, .18, 'triangle', .05); }
}
function sos() {
  if (sosUntil > time) return;
  sosUntil = time + 9;
  const me = people[0];
  ring(me.x, me.z, RED, 420, 1.6); ring(me.x, me.z, RED, 260, 1.2);
  siren(); buzz([200, 100, 200, 100, 400]);
  const { d } = bfs(); let maxH = 0;
  for (const [p, h] of d) {
    if (p.me) continue; maxH = Math.max(maxH, h);
    later(h * .45, () => { ring(p.x, p.z, RED, 60); ring(p.x, p.z, RED, RANGE, .8, 'flash'); blip(h, 'sawtooth'); if (p.relay) return; say(p, T('help'), RED, 3); p.help = time + 8; p.pause = 0; });
  }
  if (maxH) later(1.4, () => complete('sos'));
  else say(me, T('noRoute'));
}
function walkieStart() {
  if (walkie) return;
  walkie = { start: time, next: 0 }; say(people[0], T('talking'), ACC, 99); staticOn(true); buzz(25);
  $('aWalk')?.classList.add('live');
  if (mic.on) micRec(walkie);
}
/* ---------- your real voice: recorded and played back here only, never sent anywhere ---------- */
const mic = { on: false };
async function micRec(w) {
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    if (walkie !== w) { st.getTracks().forEach(t => t.stop()); return; } // let go before it started
    const rec = new MediaRecorder(st), parts = [];
    rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
    rec.onstop = () => { st.getTracks().forEach(t => t.stop()); w.blob = new Blob(parts, { type: rec.mimeType }); w.ready && w.ready(); };
    rec.start(); w.rec = rec;
  } catch (e) { mic.on = false; micUi(); say(people[0], T('micNo'), CREAM, 3); }
}
/** Plays your clip back like it came over a handheld radio, after it hopped through the mesh. */
async function micPlay(blob, delay) {
  if (!ac) return;
  try {
    const buf = await ac.decodeAudioData(await blob.arrayBuffer());
    const src = ac.createBufferSource(); src.buffer = buf;
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 380;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2800;
    const sh = ac.createWaveShaper(); const c = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 2.2); } sh.curve = c;
    const g = ac.createGain(); g.gain.value = .9;
    src.connect(hp).connect(lp).connect(sh).connect(g).connect(ac.destination);
    const t0 = ac.currentTime + delay; tone(1200, .05, 'square', .03, delay - .08); src.start(t0); tone(900, .06, 'square', .03, delay + buf.duration + .02);
  } catch (e) { /* could not decode: nothing to play */ }
}
function micUi() { const b = $('aMic'); if (b) b.setAttribute('aria-pressed', String(mic.on)); }
$('aMic')?.addEventListener('click', () => {
  if (!navigator.mediaDevices || !window.MediaRecorder) { say(people[0], T('micNo'), CREAM, 3); return; }
  mic.on = !mic.on; micUi();
  if (mic.on) { if (!soundOn) $('sndBtn')?.click(); say(people[0], T('micOn'), CREAM, 4); }
});
function walkieEnd() {
  if (!walkie) return;
  const w = walkie, dur = time - walkie.start; walkie = null; staticOn(false);
  if (w.rec && w.rec.state === 'recording') w.rec.stop();
  $('aWalk')?.classList.remove('live');
  bubbles = bubbles.filter(b => b.p !== people[0]);
  if (dur < .25) return;
  const { d } = bfs(); let any = false;
  for (const [p, h] of d) { if (p.me) continue; any = true; later(h * .3, () => { ring(p.x, p.z, ACC, 30); if (p.relay) return; say(p, `${T('heard')} · 0:0${Math.max(1, Math.round(dur))}`, ACC, 2.4); p.act = 'Interact'; p.actUntil = time + 1.8; }); }
  if (any) { complete('walkie'); award('walkie'); } else say(people[0], T('noRoute'));
  if (game) { let heard = 0; for (const [p] of d) if (!p.me && !p.relay) heard++; gameEvt('walkie', heard); }
  // your own voice comes back as the farthest phone heard it, a little later for every hop
  if (any && w.rec) { let far = 0; for (const [p, h] of d) if (!p.me && !p.relay) far = Math.max(far, h); const go = () => micPlay(w.blob, .25 + far * .3); if (w.blob) go(); else w.ready = go; }
}

/* ---------- quests ---------- */
function complete(id) {
  if (done.has(id)) return;
  done.add(id);
  const me = people[0];
  for (let i = 0; i < 3; i++) later(i * .12, () => ring(me.x, me.z, ACC, 25 + i * 18, .9));
  tone(660, .1, 'sine', .06); tone(990, .16, 'sine', .05, .1);
  renderQuest();
  if (ORDER.every(k => done.has(k))) award('quests');
}
function renderQuest() {
  const q = T('q'), i = ORDER.findIndex(id => !done.has(id));
  $('qBar').style.width = (done.size / ORDER.length * 100) + '%';
  $('qStep').textContent = `${T('step')} ${Math.min(done.size + 1, ORDER.length)}/${ORDER.length}`;
  const h = $('qH');
  if (i < 0) {
    $('qStep').textContent = `${T('step')} ${ORDER.length}/${ORDER.length} ✓`; $('qT').textContent = T('done');
    h.textContent = ''; const a = document.createElement('a'); a.href = '#get'; a.textContent = T('doneH'); h.appendChild(a);
  } else { $('qT').textContent = q[i][0]; h.textContent = q[i][1]; }
}

/* ---------- update ---------- */
function update(dt) {
  const me = people[0];
  // you: keys move relative to where the camera looks, or walk to a tapped point
  let kx = clamp((keys.r ? 1 : 0) - (keys.l ? 1 : 0) + joy.x, -1, 1), kf = clamp((keys.u ? 1 : 0) - (keys.d ? 1 : 0) - joy.y, -1, 1);
  let vx = 0, vz = 0;
  me.running = !!(keys.run && (kx || kf));
  if (drone) droneUpdate(dt, kx, kf);
  if (me.ride && !(drone && drone.ctl)) { rideUpdate(dt, kx, kf); kx = kf = 0; me.tx = me.x; me.tz = me.z; }
  if (drone && drone.ctl) { kx = kf = 0; me.tx = me.x; me.tz = me.z; }
  if (me.jump) { const k = (time - me.jump) / .62; if (k >= 1) { me.jump = 0; me.jy = 0; tone(140, .06, 'sine', .04); buzz(8); } else me.jy = Math.sin(k * Math.PI) * PH * .55; }
  if (photo && (kx || kf)) { const sp = 140 * cam.zoom * (keys.run ? 2.2 : 1); cam.px += (RT.x * kx - Math.sin(cam.yaw) * kf) * sp * dt; cam.pz += (RT.z * kx - Math.cos(cam.yaw) * kf) * sp * dt; }
  else if (kx || kf) { vx = RT.x * kx - Math.sin(cam.yaw) * kf; vz = RT.z * kx - Math.cos(cam.yaw) * kf; me.tx = me.x; me.tz = me.z; goTo = null; me.keyed = true; }
  else if (me.keyed) { me.keyed = false; me.tx = me.x + (me.svx || 0) / 10; me.tz = me.z + (me.svz || 0) / 10; keepIn(me); } // let go: coast to where you'd naturally stop, never step back
  else { const dx = me.tx - me.x, dz = me.tz - me.z, m = Math.hypot(dx, dz); if (m > 1.5) { vx = dx / m; vz = dz / m; } }
  // ease in and out: speed builds over a moment and the direction bends instead of snapping
  const sp = me.sp * (me.running ? 2 : 1), vm = Math.hypot(vx, vz);
  let wx = 0, wz = 0;
  if (vm) { wx = vx / vm * sp; wz = vz / vm * sp; if (!(kx || kf)) { const k = Math.min(1, Math.hypot(me.tx - me.x, me.tz - me.z) / 14); wx *= k; wz *= k; } }
  const ease = Math.min(1, dt * (vm ? 7 : 10));
  me.svx = (me.svx || 0) + (wx - (me.svx || 0)) * ease; me.svz = (me.svz || 0) + (wz - (me.svz || 0)) * ease;
  const spd = Math.hypot(me.svx, me.svz);
  if (spd > 2) {
    const nx = me.x + me.svx * dt, nz = me.z + me.svz * dt;
    const bx = solidAt(nx, me.z), bz = solidAt(me.x, nz);
    if (!bx) me.x = nx; else me.svx = 0; if (!bz) me.z = nz; else me.svz = 0;
    if (bx && bz) { me.tx = me.x; me.tz = me.z; }
    me.vx = me.svx; me.vz = me.svz; me.ph += dt * (me.running ? 17 : 10) * Math.min(1, spd / me.sp); me.moving = true;
    if (!roamed) { roamed = true; cv.closest('.world')?.classList.add('roam'); }
  } else { me.moving = false; if (!vm) me.svx = me.svz = 0; }
  keepIn(me);

  // the nearest place, and opening it when you walked there from the list
  near = null; let nd = 34;
  if (!game) for (const pl of S.places) { const dd = Math.hypot(pl.x - me.x, pl.z - me.z); if (dd < nd) { nd = dd; near = pl; } }
  if (goTo && near && near.id === goTo) { goTo = null; openPlace(near.id); }
  placeButton();

  for (const p of people) {
    if (p.me || p.relay) continue;
    p.moving = false;
    const idx = people.indexOf(p);
    if (p.help > time) { p.tx = me.x + (p.x < me.x ? -1 : 1) * (10 + (idx % 4) * 7); p.tz = me.z + ((idx % 3) - 1) * 7; }
    else if (p.pause > 0) { p.pause -= dt; continue; }
    const dx = p.tx - p.x, dz = p.tz - p.z, m = Math.hypot(dx, dz);
    if (m < 1.5) {
      if (p.help > time) continue;
      if (p.still) { p.pause = 3 + Math.random() * 6; continue; }
      const t = freeSpot(Math.random, p.hx, p.hz, 220); p.tx = t.x; p.tz = t.z;
      p.pause = 1 + Math.random() * (scene === 'mela' || scene === 'stadium' ? 6 : 4); continue;
    }
    const sp = p.sp * (p.help > time ? 2.6 : 1) * (reduce ? .5 : 1);
    const nx = p.x + dx / m * sp * dt, nz = p.z + dz / m * sp * dt;
    if (solidAt(nx, nz, 1.5) && !(p.help > time)) { p.tx = p.x; p.tz = p.z; continue; }
    p.x = nx; p.z = nz; p.vx = dx; p.vz = dz; p.ph += dt * 8; p.moving = true;
  }

  // camera follows you; drag turns it all the way round; a slow drift keeps it alive
  const k = fpp() ? 1 : Math.min(1, dt * 3); // first person: the camera is your eyes, no lag
  const fx = photo ? cam.px : drone && drone.ctl ? drone.x : me.x, fz = photo ? cam.pz : drone && drone.ctl ? drone.z : me.z;
  cam.x += (fx - cam.x) * k; cam.z += (fz - cam.z) * k;
  cam.gy = (cam.gy || 0) + (hgt(cam.x, cam.z) + (drone && drone.ctl ? drone.fy * .8 : 0) - (cam.gy || 0)) * Math.min(1, dt * (fpp() ? 10 : 3));
  const drift = reduce || fpp() ? 0 : Math.sin(time * .08) * .07;
  cam.yaw += (cam.uyaw + drift - cam.yaw) * Math.min(1, dt * 6);
  // zoomed in, the camera comes down towards eye level and looks at faces, not feet
  const zin = fly ? 0 : clamp((1 - cam.zoom) / .8, 0, 1), eye = fpp();
  cam.pitch += ((fly ? .46 : eye ? cam.fpitch : cam.upitch * (1 - zin * .55)) - cam.pitch) * Math.min(1, dt * (eye ? 8 : 3));
  cam.dist += ((fly ? distBase * 1.3 : eye ? .5 : distBase * cam.zoom) - cam.dist) * Math.min(1, dt * (eye ? 6 : 4));
  cam.look += ((eye ? PH * .93 + (me.jy || 0) : PH * .75 * zin) - cam.look) * Math.min(1, dt * (eye ? 14 : 4));
  if (fly && !reduce) {
    cam.uyaw += dt * .07;
    // keep the mesh busy while people read: a message hops every few seconds
    if (time > flyAt) { flyAt = time + 3.2; const { d } = bfs(); let best = null, bd = 0; for (const [q, h] of d) if (h > bd) { bd = h; best = q; } const path = best && pathTo(best); if (path) { packets.push({ path, i: 0, t: 0, kind: 'auto' }); ring(me.x, me.z, ACC, RANGE, .9, 'flash'); } }
  }
  camSet();

  for (let j = packets.length - 1; j >= 0; j--) {
    const pk = packets[j]; pk.t += dt * 1.9;
    if (pk.t >= 1) {
      pk.t = 0; pk.i++;
      const n = pk.path[pk.i]; ring(n.x, n.z, ACC, 22, .7); blip(pk.i);
      if (!n.me && !n.relay) { const last = pk.i >= pk.path.length - 1; n.act = last ? 'Wave' : 'Interact'; n.actUntil = time + (last ? 2.2 : .9); }
      if (pk.i >= pk.path.length - 1) {
        packets.splice(j, 1);
        const hops = pk.path.length - 1, r = T('replies');
        if (!n.relay) later(.25, () => say(n, r[(Math.random() * r.length) | 0], CREAM, 2.8));
        if (pk.kind !== 'auto') { complete('hi'); if (hops >= 3) complete('far'); if (hops >= 5) award('relay'); buzz(15); }
        if (story && n === story.m && pk.kind !== 'auto') storyReached(hops);
        if (game && pk.kind !== 'auto') gameEvt('delivered', n, hops);
      } else ring(n.x, n.z, CREAM, RANGE, .9, 'flash'); // the relay's own range
    }
  }
  if (walkie && time >= walkie.next) { walkie.next = time + .42; ring(me.x, me.z, ACC, RANGE, 1.1); }
  for (const r of rings) r.age += dt / r.life;
  rings = rings.filter(r => r.age < 1);
  bubbles = bubbles.filter(b => b.until > time);
  for (let i = events.length - 1; i >= 0; i--) if (events[i].at <= time) { const e = events.splice(i, 1)[0]; e.fn(); }
  if (scene === 'mela' && soundOn && Math.random() < dt * .35) bell();
  if (story && story.step === 2 && dist(me, story.m) < 20) storyWin();
  // the trek's sun moves slowly: round the sky by day, sinking at dusk
  if (S.sunMoves) {
    if (!S.sun0) S.sun0 = { L: S.L.slice(), sun: { ...S.sun }, t: time };
    const st = time - S.sun0.t, a = st * (S.tod === 'day' ? .004 : .0025), k = S.tod === 'dusk' ? Math.max(.3, 1 - st / 600) : 1, ca = Math.cos(a), sa = Math.sin(a);
    const L0 = S.sun0.L, s0 = S.sun0.sun;
    S.L = [L0[0] * ca - L0[2] * sa, L0[1] * k, L0[0] * sa + L0[2] * ca];
    S.sun.x = s0.x * ca - s0.z * sa; S.sun.z = s0.x * sa + s0.z * ca; S.sun.y = s0.y * k;
  }
}

/* ---------- scenery (built once per scene, all in metres) ---------- */
const PLACE_C = { try: '#FF7A1A', reach: '#3E8E7E', features: '#C9A227', compare: '#7A5A9E', faq: '#2E6E8E', get: '#5B7A2E' };
/** A ring of far hills all round you, so every direction has a horizon. */
function ringLayer(r, R, lo, hi, col, n, mask) {
  const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, m = mask ? mask(a) : 1; pts.push([Math.cos(a) * R, (lo + (hi - lo) * Math.pow(r(), 1.4)) * m, Math.sin(a) * R]); }
  return { R, pts, col };
}
function build(s) {
  const r = rng({ trek: 5, mela: 9, city: 13, flood: 17, beach: 19, desert: 29, stadium: 31 }[s] || 3);
  const st = Array.from({ length: s === 'desert' ? 260 : 120 }, () => ({ x: r(), y: r(), r: r() < .15 ? 2 : 1, s: 1 + r() * 3, p: r() * 6 }));
  const o = [], solids = [];
  const sc = {
    stars: st, objs: o, solids, layers: [], tufts: [], size: 700, round: false, spawn: { x: 0, z: 40 }, crowd: 24, places: [],
    L: [.45, .62, .64], amb: .55, dif: .62, fogC: [180, 96, 74],
    sky: [[0, '#1E1830'], [.5, '#56304A'], [.82, '#C2553F'], [1, '#FF9A3D']],
    gFar: '#5A4632', gNear: '#1D2117', sun: null, tuftC: 'rgba(20,24,14,.55)',
  };
  const PR = s === 'stadium' ? 100 : 175;
  PLACES.forEach((id, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; sc.places.push({ id, x: Math.cos(a) * PR, z: Math.sin(a) * PR, c: PLACE_C[id] }); });
  const clear = (x, z, m = 42) => Math.hypot(x - sc.spawn.x, z - sc.spawn.z) > m && sc.places.every(p => Math.hypot(x - p.x, z - p.z) > m);
  const solid = (x0, z0, x1, z1) => solids.push([x0, z0, x1, z1]);
  const solidAt0 = (x, z) => solids.some(b => x > b[0] - 20 && x < b[2] + 20 && z > b[1] - 20 && z < b[3] + 20);
  const prop = (t, x, z, a = 0, big = 0) => { if (!clear(x, z, 34)) return false; o.push({ k: 'prop', t, x, z, a }); if (big) solid(x - big, z - big, x + big, z + big); return true; };
  const tufts = n => { for (let i = 0; i < n; i++) sc.tufts.push({ x: (r() - .5) * 2 * (sc.size + 200), z: (r() - .5) * 2 * (sc.size + 200), h: 1.5 + r() * 2.5, p: r() * 6 }); };

  if (s === 'trek') {
    sc.L = [-.55, .55, .62]; sc.sun = { x: 900, y: 520, z: -4200, c: '#FFD9A0', glow: 'rgba(255,190,110,' };
    sc.layers = [ringLayer(r, 2600, 300, 900, '#4C2F47', 90), ringLayer(r, 1700, 160, 460, '#3A2638', 80), ringLayer(r, 950, 50, 170, '#2A2722', 60)];
    sc.layers[0].snow = true;
    sc.trail = x => 40 + 70 * Math.sin(x / 210);
    for (let i = 0; i < 900; i++) {
      const x = (r() - .5) * 2 * (sc.size + 320), z = (r() - .5) * 2 * (sc.size + 320);
      if (Math.abs(z - sc.trail(x)) < 20 || !clear(x, z, 48)) continue;
      if (Math.abs(x) < sc.size && Math.abs(z) < sc.size && r() < .55) continue;
      o.push({ k: 'tree', x, z, h: 18 + r() * 22 });
    }
    [[-330, -280, '#C25400'], [360, -120, '#5B7A2E'], [-200, 330, '#2E6E8E'], [420, 380, '#9E5B2E']].forEach(([x, z, c]) => { o.push({ k: 'tent', x, z, c }); solid(x - 12, z - 10, x + 12, z + 10); });
    for (let i = 0; i < 9; i++) { const x = (r() - .5) * 1200, z = (r() - .5) * 1200; if (clear(x, z, 60)) o.push({ k: 'flags', x, z, w: 70 }); }
    for (let i = 0; i < 70; i++) { const x = (r() - .5) * 1400, z = (r() - .5) * 1400; if (clear(x, z, 30)) o.push({ k: 'rock', x, z, s: 1.5 + r() * 4 }); }
    for (const x of [-150, 290]) { const z = sc.trail(x) + 42; if (!solidAt0(x, z) && clear(x, z, 70)) { o.push({ k: 'prop', t: 'teahouse', x, z, a: Math.PI }); solid(x - 20, z - 17, x + 20, z + 17); } }
    prop('chai', -120, sc.trail(-120) - 26, 0, 9);
    tufts(260);
  } else if (s === 'mela') {
    sc.size = 600; sc.crowd = 38;
    sc.L = [-.3, .8, .5]; sc.amb = .5; sc.dif = .65; sc.fogC = [58, 31, 44];
    sc.sky = [[0, '#0E0C1C'], [.6, '#2A1631'], [1, '#6A2E2C']]; sc.gFar = '#4A3024'; sc.gNear = '#1E1612';
    sc.layers = [ringLayer(r, 1800, 60, 160, '#24152A', 70)];
    o.push({ k: 'wheel', x: 330, z: -470, R: 62, hub: 74 }); solid(300, -480, 360, -460);
    const labels = ['CHAI', 'JALEBI', 'CHAAT', 'KULFI', 'PAKODE', 'PANI PURI', 'LASSI', 'BANGLES', 'GOLGAPPE', 'TOYS'];
    let li = 0;
    for (const z of [-330, -250, -95, 110, 265, 345]) {
      let prevPole = null;
      for (let x = -560; x < 560; x += 44 + r() * 10) {
        const w = 30 + r() * 6;
        if (clear(x + w / 2, z, 48)) { o.push({ k: 'stall', x, z, w, h: 15 + r() * 4, l: labels[li++ % labels.length], c: li % 2 ? '#FF7A1A' : '#E5232F' }); solid(x, z - 12, x + w, z + 6); }
        if (Math.round(x) % 3 === 0 || r() < .3) { const pole = { k: 'pole', x, z: z + 20, h: 24 }; if (prevPole && x - prevPole.x < 160) prevPole.next = pole; o.push(pole); prevPole = pole; }
      }
    }
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + .3, d = 60 + (i % 2) * 45; o.push({ k: 'rangoli', x: Math.cos(a) * d, z: Math.sin(a) * d + 20, s: 18 + r() * 10, seed: i }); }
    for (const st of o.filter(q => q.k === 'stall')) for (let x = st.x + 2; x < st.x + st.w; x += 4) o.push({ k: 'prop', t: 'diya', x, z: st.z + 9, a: 0 });
    prop('chai', -60, 190, 1.2, 9); prop('chai', 120, -170, 4, 9); prop('chai', -230, 40, 2, 9);
    prop('cow', 200, 60, 1, 7); prop('cow', -320, 180, 4, 7);
    tufts(120); sc.tuftC = 'rgba(30,20,16,.45)';
  } else if (s === 'city') {
    sc.L = [.5, .7, .5]; sc.amb = .46; sc.dif = .55; sc.fogC = [30, 37, 51]; sc.crowd = 26;
    sc.sky = [[0, '#080B11'], [.6, '#121825'], [1, '#232B3A']]; sc.gFar = '#232836'; sc.gNear = '#10131A';
    sc.moon = { x: 1400, y: 900, z: -3800 };
    sc.layers = [ringLayer(r, 2200, 40, 120, '#141925', 80)];
    const roads = [-450, -150, 150, 450]; sc.roads = roads;
    for (let bx = -1300; bx < 1300; bx += 60 + r() * 40) for (let bz = -1300; bz < 1300; bz += 60 + r() * 40) {
      const w = 26 + r() * 30, d = 22 + r() * 24, x = bx, z = bz;
      if (roads.some(v => (x < v + 18 && x + w > v - 18) || (z > v - 18 && z - d < v + 18))) continue;
      if (Math.abs(x) < 170 && Math.abs(z) < 170) continue; // the square in the middle
      if (!clear(x + w / 2, z - d / 2, 52)) continue;
      const inside = Math.abs(x) < sc.size && Math.abs(z) < sc.size, h = inside ? 20 + r() * 45 : 50 + r() * 110;
      if (!inside && r() < .4) continue;
      const win = []; for (let y = 5; y < h - 5; y += 6.5) for (let u = .12; u < .9; u += .2) if (r() < .06) win.push([u, y, r() * 6]);
      o.push({ k: 'bldg', x, z, w, d, h, win, c: inside ? '#1B212D' : '#161B26' });
      if (inside) solid(x, z - d, x + w, z);
    }
    o.push({ k: 'tower', x: 560, z: -560, h: 130 });
    for (const v of roads) for (let t = -650; t < 650; t += 130) { o.push({ k: 'lamp', x: t, z: v - 20 }); o.push({ k: 'lamp', x: v + 20, z: t + 60 }); }
    for (const v of roads) for (let i = 0; i < 4; i++) {
      const t = (r() - .5) * 1200, side = r() < .5 ? -1 : 1;
      prop(r() < .6 ? 'auto' : 'scooter', t, v + side * 11, side > 0 ? 0 : Math.PI, 6);
      prop(r() < .6 ? 'auto' : 'scooter', v + side * 11, t, Math.PI / 2, 6);
    }
    for (let i = 0; i < 7; i++) { const v = roads[i % 4], t = (r() - .5) * 900; prop('cow', i % 2 ? t : v + (r() - .5) * 16, i % 2 ? v + (r() - .5) * 16 : t, r() * 6, 7); }
    prop('chai', -120, 120, .4, 9); prop('chai', 140, -130, 2.4, 9);
    tufts(90); sc.tuftC = 'rgba(120,126,140,.25)';
  } else if (s === 'flood') {
    sc.size = 600; sc.crowd = 24;
    sc.L = [-.4, .75, .5]; sc.amb = .55; sc.dif = .5; sc.fogC = [92, 104, 110];
    sc.sky = [[0, '#2B3238'], [.6, '#46525A'], [1, '#6E7A7E']]; sc.gFar = '#5A6866'; sc.gNear = '#2E3A38';
    sc.water = '#3E4E4C'; sc.rain = 1; sc.storm = 1; sc.clouds = 1; sc.ripples = 1;
    prop('auto', 90, -260, .5, 6); prop('auto', -310, 120, 2.2, 6); prop('scooter', 230, 210, 1, 4);
    sc.layers = [ringLayer(r, 1900, 60, 200, '#3E4A44', 70), ringLayer(r, 1100, 30, 90, '#33403A', 60)];
    const roofs = ['#8E3B46', '#9E5B2E', '#46608E', '#6B6E5A', '#B08A1E'];
    for (let i = 0; i < 70; i++) {
      const x = (r() - .5) * 2 * (sc.size + 200), z = (r() - .5) * 2 * (sc.size + 200), w = 14 + r() * 10, d = 12 + r() * 8;
      if (!clear(x, z, 46)) continue;
      o.push({ k: 'house', x: x - w / 2, z: z + d / 2, w, d, h: 6 + r() * 7, c: ['#D8CFB8', '#C9B79A', '#B8C2B0'][i % 3], roof: roofs[i % 5] });
      solid(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
    }
    for (let i = 0; i < 120; i++) { const x = (r() - .5) * 1800, z = (r() - .5) * 1800; if (clear(x, z, 30) && !solids.some(b => x > b[0] - 6 && x < b[2] + 6 && z > b[1] - 6 && z < b[3] + 6)) o.push({ k: 'btree', x, z, h: 12 + r() * 10 }); }
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * 900, z = (r() - .5) * 900; if (clear(x, z, 40)) o.push({ k: 'boat', x, z, a: r() * 6, c: ['#C25400', '#2E6E8E', '#5B7A2E'][i % 3] }); }
    tufts(260);
  } else if (s === 'beach') {
    sc.size = 650; sc.crowd = 26; sc.shore = -250;
    sc.L = [.4, .7, .6]; sc.amb = .58; sc.dif = .5; sc.fogC = [96, 104, 112];
    sc.sky = [[0, '#1F262E'], [.55, '#3C4650'], [1, '#76716A']]; sc.gFar = '#8E7A5A'; sc.gNear = '#5E4E38';
    sc.sea = '#2C4A56'; sc.rain = .6; sc.storm = 1; sc.clouds = 1; sc.wind = 1;
    sc.spawn = { x: 0, z: 60 };
    sc.layers = [ringLayer(r, 1800, 60, 220, '#3A4436', 90, a => Math.sin(a) > -.1 ? 1 : 0)];
    for (let i = 0; i < 160; i++) { const x = (r() - .5) * 2 * (sc.size + 300), z = sc.shore + 30 + r() * (sc.size + 300); if (clear(x, z, 40)) o.push({ k: 'palm', x, z, h: 16 + r() * 10, p: r() * 6 }); }
    for (let i = 0; i < 16; i++) { const x = (r() - .5) * 1200, z = sc.shore + 160 + r() * 600; if (!clear(x, z, 50)) continue; o.push({ k: 'house', x: x - 8, z: z + 7, w: 16, d: 14, h: 6, c: '#B89A6A', roof: '#6E5A3A' }); solid(x - 8, z - 7, x + 8, z + 7); }
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1100, z = sc.shore + 18 + r() * 40; if (clear(x, z, 40)) o.push({ k: 'boat', x, z, a: Math.PI / 2 + (r() - .5) * .6, c: ['#2E6E8E', '#C25400', '#E5232F', '#C9A227'][i % 4], dry: 1 }); }
    o.push({ k: 'tower', x: 430, z: 300, h: 110 });
    for (let i = 0; i < 5; i++) prop('scooter', (r() - .5) * 900, sc.shore + 120 + r() * 300, r() * 6, 4);
    prop('chai', -90, sc.shore + 90, 1, 9); prop('chai', 200, sc.shore + 140, 2.5, 9); prop('cow', 300, sc.shore + 260, 1.3, 7);
    tufts(150); sc.tuftC = 'rgba(70,58,40,.45)';
  } else if (s === 'desert') {
    sc.size = 760; sc.crowd = 20;
    sc.L = [.5, .6, .6]; sc.amb = .52; sc.dif = .6; sc.fogC = [64, 44, 50];
    sc.sky = [[0, '#06070F'], [.65, '#141A33'], [1, '#3A2E40']]; sc.gFar = '#5E4430'; sc.gNear = '#2E2218';
    sc.moon = { x: -1200, y: 1100, z: -3600 };
    sc.layers = [ringLayer(r, 2600, 40, 120, '#2A2030', 60), ringLayer(r, 1400, 30, 110, '#4A3426', 46), ringLayer(r, 900, 15, 55, '#5E432C', 40)];
    const camp = { x: 0, z: -20 };
    o.push({ k: 'fire', x: camp.x, z: camp.z });
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = camp.x + Math.cos(a) * 70, z = camp.z + Math.sin(a) * 70; if (!clear(x, z, 30)) continue; o.push({ k: 'tent', x, z, c: ['#B5476B', '#C9A227', '#C25400', '#7A5A9E'][i % 4] }); solid(x - 12, z - 10, x + 12, z + 10); }
    for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = 110 + r() * 380, x = Math.cos(a) * d, z = Math.sin(a) * d; if (clear(x, z, 30)) o.push({ k: 'camel', x, z, dir: r() < .5 ? -1 : 1, p: r() * 6 }); }
    for (let i = 0; i < 40; i++) { const x = (r() - .5) * 1800, z = (r() - .5) * 1800; if (clear(x, z, 50)) o.push({ k: 'btree', x, z, h: 8 + r() * 6, dry: 1 }); }
    prop('chai', 60, -90, 3.6, 9);
    tufts(320); sc.tuftC = 'rgba(150,110,70,.35)'; sc.sand = 1;
  } else if (s === 'stadium') {
    sc.size = 150; sc.round = true; sc.crowd = 40; sc.spawn = { x: 0, z: 30 };
    sc.L = [0, 1, .3]; sc.amb = .5; sc.dif = .6; sc.fogC = [24, 28, 40];
    sc.sky = [[0, '#05060C'], [.7, '#0E1424'], [1, '#283048']]; sc.gFar = '#1E2A1A'; sc.gNear = '#122012';
    sc.field = 1;
    const N = 44;
    for (let i = 0; i < N; i++) for (let t = 0; t < 5; t++) {
      const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2, r0 = 190 + t * 22, r1 = r0 + 22, y0 = 4 + t * 10, y1 = y0 + 10;
      const am = (a0 + a1) / 2, rm = (r0 + r1) / 2;
      o.push({ k: 'stand', x: Math.cos(am) * rm, z: Math.sin(am) * rm, a0, a1, r0, r1, y0, y1, seed: i * 7 + t, t });
    }
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; o.push({ k: 'flood', x: Math.cos(a) * 330, z: Math.sin(a) * 330 }); }
    sc.layers = [ringLayer(r, 2000, 20, 60, '#111622', 50)];
  }
  for (const p of sc.places) { o.push({ k: 'kiosk', x: p.x, z: p.z, p }); solid(p.x - 7, p.z - 7, p.x + 7, p.z + 7); }
  if (s === 'trek') applyTod(sc);
  else if (s === 'flood' || s === 'beach') stormTod(sc);
  // one vehicle you can get into, near where you start
  { const t = { trek: 'scooter', mela: 'scooter', city: 'auto', flood: 'boat', beach: 'scooter', desert: 'jeep', stadium: 'scooter' }[s];
    for (let k = 0; k < 24; k++) { const a = .6 + k * .7, d = 46 + k * 4, x = sc.spawn.x + Math.cos(a) * d, z = sc.spawn.z + Math.sin(a) * d;
      if (clear(x, z, 30) && !solids.some(b => x > b[0] - 16 && x < b[2] + 16 && z > b[1] - 16 && z < b[3] + 16)) { sc.rides = [{ t, x, z, a: a + Math.PI / 2, v: 0 }]; break; } } }
  if (s === 'trek' || s === 'desert') {
    const n = s === 'trek' ? 5 : 8, hills = [];
    for (let k = 0; k < 60 && hills.length < n; k++) {
      const x = (r() - .5) * 1300, z = (r() - .5) * 1300, dune = s === 'desert';
      const rx = dune ? 200 + r() * 120 : 130 + r() * 90, rz = dune ? 60 + r() * 30 : rx * (.7 + r() * .3), a = r() * Math.PI, h = dune ? 20 + r() * 12 : 26 + r() * 18;
      const R = Math.max(rx, rz) + 35;
      if (!clear(x, z, R + 30)) continue;
      if (s === 'trek' && Math.abs(z - sc.trail(x)) < rz + 40) continue;
      if (hills.some(q => Math.hypot(q.x - x, q.z - z) < R + Math.max(q.rx, q.rz))) continue;
      if (solids.some(b => Math.hypot((b[0] + b[2]) / 2 - x, (b[1] + b[3]) / 2 - z) < R)) continue;
      hills.push({ x, z, rx, rz, a, h, ca: Math.cos(a), sa: Math.sin(a) });
    }
    sc.hills = hills;
    // nothing stands half-buried on a slope
    const inHill = (x, z) => hills.some(q => { const dx = x - q.x, dz = z - q.z, u = dx * q.ca + dz * q.sa, v = -dx * q.sa + dz * q.ca; return (u / (q.rx + 12)) ** 2 + (v / (q.rz + 12)) ** 2 < 1; });
    for (let i = o.length - 1; i >= 0; i--) if (o[i].k !== 'fire' && o[i].k !== 'place' && inHill(o[i].x, o[i].z)) o.splice(i, 1);
    sc.tufts = sc.tufts.filter(t => !inHill(t.x, t.z));
    for (const q of hills) o.push({ k: 'hill', x: q.x, z: q.z, q });
    if (sc.rides) sc.rides = sc.rides.filter(r => !inHill(r.x, r.z));
  }
  applyWeather(sc, s);
  return sc;
}

/* ---------- drawing: sky and ground ---------- */
function drawRing(l) {
  // points behind the camera split the ring into runs; draw each run as a hill line
  const n = l.pts.length, v = l.pts.map(([x, y, z]) => P(cam.x + x, y, cam.z * .3 + z));
  let start = v.findIndex(q => !q); if (start < 0) start = 0;
  let run = [];
  const flush = () => { if (run.length > 1) { cx.fillStyle = l.col; cx.beginPath(); cx.moveTo(run[0].x, H); run.forEach(q => cx.lineTo(q.x, q.y)); cx.lineTo(run[run.length - 1].x, H); cx.closePath(); cx.fill(); } run = []; };
  for (let k = 0; k <= n; k++) { const q = v[(start + k) % n]; if (q) run.push(q); else flush(); }
  flush();
  if (l.snow) for (let i = 1; i < n - 1; i++) { const [x, y, z] = l.pts[i]; if (y > 640 && y > l.pts[i - 1][1] && y > l.pts[i + 1][1]) poly([[cam.x + x, y, cam.z * .3 + z], [cam.x + x - 90, y - 110, cam.z * .3 + z], [cam.x + x + 20, y - 120, cam.z * .3 + z], [cam.x + x + 90, y - 105, cam.z * .3 + z]], 'rgba(240,220,214,.7)'); }
}
function drawSky() {
  const g = cx.createLinearGradient(0, 0, 0, Math.max(10, HZ));
  S.sky.forEach(([o, c]) => g.addColorStop(o, c)); cx.fillStyle = g; cx.fillRect(0, 0, W, Math.max(0, HZ) + 2);
  for (const s of S.stars) {
    const y = s.y * HZ * .8; if (y > HZ) continue;
    const x = (((s.x * 2.4 - cam.yaw / Math.PI) % 1) + 1) % 1 * W;
    const tw = reduce ? .7 : .5 + .5 * Math.sin(time * s.s + s.p);
    cx.globalAlpha = tw * (1 - y / Math.max(1, HZ)) * (S.clouds ? .3 : .9); cx.fillStyle = '#fff'; cx.fillRect(x, y, s.r, s.r);
  }
  cx.globalAlpha = 1;
  const far = (o) => P(cam.x + o.x, o.y, cam.z + o.z);
  if (S.sun) { const v = far(S.sun); if (v) { const r = 54 * U, g2 = cx.createRadialGradient(v.x, v.y, r * .4, v.x, v.y, r * 4.5); g2.addColorStop(0, S.sun.glow + '.55)'); g2.addColorStop(1, S.sun.glow + '0)'); cx.fillStyle = g2; cx.fillRect(0, 0, W, HZ + 40); cx.fillStyle = S.sun.c; cx.beginPath(); cx.arc(v.x, v.y, r, 0, 7); cx.fill(); } }
  if (S.moon) { const v = far(S.moon); if (v) { const r = 26 * U, g2 = cx.createRadialGradient(v.x, v.y, 8, v.x, v.y, 130 * U); g2.addColorStop(0, 'rgba(230,226,208,.25)'); g2.addColorStop(1, 'rgba(230,226,208,0)'); cx.fillStyle = g2; cx.fillRect(v.x - 140 * U, v.y - 140 * U, 280 * U, 280 * U); cx.fillStyle = '#E8E4D0'; cx.beginPath(); cx.arc(v.x, v.y, r, 0, 7); cx.fill(); cx.fillStyle = S.sky[1][1]; cx.beginPath(); cx.arc(v.x + 10 * U, v.y - 6 * U, r * .85, 0, 7); cx.fill(); } }
  if (S.clouds) for (let i = 0; i < 9; i++) {
    const x = ((((i * .137 + .05 - cam.yaw / (Math.PI * 2) + time * .004) % 1) + 1) % 1) * (W + 400) - 200, y = HZ * (.12 + (i % 4) * .14);
    cx.fillStyle = `rgba(${i % 2 ? '24,28,34' : '40,46,52'},.55)`; cx.beginPath(); cx.ellipse(x, y, 220 * U, 40 * U, 0, 0, 7); cx.ellipse(x + 90 * U, y - 18 * U, 140 * U, 36 * U, 0, 0, 7); cx.fill();
  }
  for (const l of S.layers) drawRing(l);
  const hz = cx.createLinearGradient(0, HZ - 60 * U, 0, HZ + 10); hz.addColorStop(0, rgb(S.fogC, 0)); hz.addColorStop(1, rgb(S.fogC, .35)); cx.fillStyle = hz; cx.fillRect(0, HZ - 60 * U, W, 70 * U);
}
/** Fills a ground rectangle in pieces, only near the camera. */
function area(x0, z0, x1, z1, fill, step = 120) {
  const R = 1500;
  for (let x = Math.max(x0, cam.x - R); x < Math.min(x1, cam.x + R); x += step) for (let z = Math.max(z0, cam.z - R); z < Math.min(z1, cam.z + R); z += step)
    poly([[x, 0, z], [Math.min(x + step, x1) + .5, 0, z], [Math.min(x + step, x1) + .5, 0, Math.min(z + step, z1) + .5], [x, 0, Math.min(z + step, z1) + .5]], fill);
}
function drawGround() {
  const g = cx.createLinearGradient(0, HZ, 0, H); g.addColorStop(0, S.gFar); g.addColorStop(1, S.gNear);
  cx.fillStyle = g; cx.fillRect(0, Math.max(0, HZ), W, H - Math.max(0, HZ));
  if (S.trail) {
    const a = [], b = []; for (let x = cam.x - 1400; x <= cam.x + 1400; x += 20) { const z = S.trail(x), va = P(x, 0, z - 9), vb = P(x, 0, z + 9); if (va && vb) { a.push(va); b.push(vb); } else if (a.length) break; }
    if (a.length > 1) { cx.fillStyle = 'rgba(140,110,72,.45)'; pathOf(a.concat(b.reverse()), true); cx.fill(); }
  }
  if (S.roads) {
    for (const v of S.roads) { area(-1400, v - 15, 1400, v + 15, 'rgba(60,66,80,.6)'); area(v - 15, -1400, v + 15, 1400, 'rgba(60,66,80,.6)'); }
    for (const v of S.roads) for (let t = -1300; t < 1300; t += 30) { if (Math.hypot(t - cam.x, v - cam.z) < 1200) poly([[t, 0, v - 1], [t + 14, 0, v - 1], [t + 14, 0, v + 1], [t, 0, v + 1]], 'rgba(150,156,170,.45)'); if (Math.hypot(v - cam.x, t - cam.z) < 1200) poly([[v - 1, 0, t], [v + 1, 0, t], [v + 1, 0, t + 14], [v - 1, 0, t + 14]], 'rgba(150,156,170,.45)'); }
    area(-170, -170, 170, 170, 'rgba(70,74,86,.35)');
  }
  if (S.water) area(-2400, -2400, 2400, 2400, rgb(hex(S.water), .55), 300);
  if (S.sea) {
    area(-2600, -2800, 2600, S.shore, S.sea, 220);
    const foam = []; for (let x = cam.x - 1300; x < cam.x + 1300; x += 16) { const v = P(x, 0, S.shore + 4 + Math.sin(x / 40 + time * 1.6) * 4); if (v) foam.push(v); else if (foam.length) break; }
    if (foam.length > 1) { cx.strokeStyle = 'rgba(230,236,232,.6)'; cx.lineWidth = 2.5; pathOf(foam); cx.stroke(); }
    cx.strokeStyle = 'rgba(200,214,220,.25)'; cx.lineWidth = 1.2;
    for (let k = 1; k < 7; k++) { const w = []; for (let x = cam.x - 1300; x < cam.x + 1300; x += 30) { const v = P(x, 0, S.shore - k * 60 + Math.sin(x / 70 + time * 1.2 + k) * 8); if (v) w.push(v); else if (w.length) break; } if (w.length > 1) { pathOf(w); cx.stroke(); } }
  }
  if (S.field) {
    const q = gcircle(0, 0, S.size + 20, 64);
    if (q.length > 3) {
      cx.save(); pathOf(q, true); cx.fillStyle = '#2F5A26'; cx.fill(); cx.clip();
      for (let x = -180; x < 180; x += 24) poly([[x, 0, -180], [x + 12, 0, -180], [x + 12, 0, 180], [x, 0, 180]], 'rgba(255,255,255,.05)');
      cx.restore();
      const t = gcircle(0, 0, S.size + 34, 64); cx.strokeStyle = 'rgba(190,90,60,.7)'; cx.lineWidth = Math.max(2, 10 * (P(0, 0, 0)?.s || .2)); pathOf(t, true); cx.stroke();
      const c0 = gcircle(0, 0, 25, 40); cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = 1.5; pathOf(c0, true); cx.stroke();
      const ln = [P(-S.size, 0, 0), P(S.size, 0, 0)]; if (ln[0] && ln[1]) { pathOf(ln); cx.stroke(); }
    }
  }
  if (scene === 'mela') for (const ob of S.objs) if (ob.k === 'stall') { const v = P(ob.x + ob.w / 2, 0, ob.z + 16); if (!v || v.x < -300 || v.x > W + 300 || v.d > 900) continue; const rx = 40 * v.s, g2 = cx.createRadialGradient(v.x, v.y, 2, v.x, v.y, rx); g2.addColorStop(0, 'rgba(255,170,80,.22)'); g2.addColorStop(1, 'rgba(255,170,80,0)'); cx.save(); cx.translate(v.x, v.y); cx.scale(1, .45 + cam.pitch * .6); cx.translate(-v.x, -v.y); cx.fillStyle = g2; cx.beginPath(); cx.arc(v.x, v.y, rx, 0, 7); cx.fill(); cx.restore(); }
  if (scene === 'desert') { const v = P(0, 0, -20); if (v) { const rr2 = 120 * v.s, g2 = cx.createRadialGradient(v.x, v.y, 2, v.x, v.y, rr2); g2.addColorStop(0, 'rgba(255,150,60,.35)'); g2.addColorStop(1, 'rgba(255,150,60,0)'); cx.save(); cx.translate(v.x, v.y); cx.scale(1, .45 + cam.pitch * .6); cx.translate(-v.x, -v.y); cx.fillStyle = g2; cx.beginPath(); cx.arc(v.x, v.y, rr2, 0, 7); cx.fill(); cx.restore(); } }
  // grass, ripples or sand marks give the ground depth
  cx.strokeStyle = S.tuftC; cx.lineCap = 'round';
  for (const t of S.tufts) {
    const v = P(t.x, 0, t.z); if (!v || v.x < -10 || v.x > W + 10 || v.y < HZ || v.d > 1400) continue;
    if (S.ripples) { const k = (time * .5 + t.p) % 1; cx.strokeStyle = `rgba(200,214,220,${.35 * (1 - k)})`; cx.lineWidth = 1; cx.beginPath(); cx.ellipse(v.x, v.y, (1 + 4 * k) * v.s, (1 + 4 * k) * v.s * (.25 + cam.pitch * .5), 0, 0, 7); cx.stroke(); continue; }
    if (S.sand) { cx.lineWidth = Math.max(1, .4 * v.s); cx.beginPath(); cx.moveTo(v.x - 4 * v.s, v.y); cx.quadraticCurveTo(v.x, v.y - 1.2 * v.s, v.x + 4 * v.s, v.y); cx.stroke(); continue; }
    const h = t.h * v.s, w = Math.max(1, .5 * v.s); cx.lineWidth = w; cx.beginPath(); cx.moveTo(v.x - h * .3, v.y); cx.lineTo(v.x - h * .45, v.y - h); cx.moveTo(v.x, v.y); cx.lineTo(v.x, v.y - h * 1.2); cx.moveTo(v.x + h * .3, v.y); cx.lineTo(v.x + h * .5, v.y - h * .9); cx.stroke();
  }
}

/* ---------- drawing: things in the world ---------- */
function gable(x0, z0, x1, z1, y, h, col, d) {
  const xm = (x0 + x1) / 2, F2 = [
    [[-h, (x1 - x0) / 2, 0], [[x0, y, z0], [x0, y, z1], [xm, y + h, z1], [xm, y + h, z0]]],
    [[h, (x1 - x0) / 2, 0], [[x1, y, z0], [x1, y, z1], [xm, y + h, z1], [xm, y + h, z0]]],
    [[0, 0, 1], [[x0, y, z1], [x1, y, z1], [xm, y + h, z1]]],
    [[0, 0, -1], [[x0, y, z0], [x1, y, z0], [xm, y + h, z0]]],
  ];
  for (const [n, pts] of F2) { const m = Math.hypot(...n); if (facing(pts[0][0], pts[0][1], pts[0][2], n[0], n[1], n[2])) poly(pts, lit(col, n[0] / m, n[1] / m, n[2] / m, d)); }
}
function pyramid(x, z, hw, y, h, col, d) {
  const T = [x, y + h, z], c = [[x - hw, y, z - hw], [x + hw, y, z - hw], [x + hw, y, z + hw], [x - hw, y, z + hw]];
  const ns = [[0, hw, -h], [h, hw, 0], [0, hw, h], [-h, hw, 0]];
  for (let i = 0; i < 4; i++) { const n = ns[i], m = Math.hypot(...n), a = c[i], b = c[(i + 1) % 4]; if (facing(a[0], a[1], a[2], n[0], n[1], n[2])) poly([a, b, T], lit(col, n[0] / m, n[1] / m, n[2] / m, d)); }
}
function drawObj(ob, v) {
  const d = v.d;
  switch (ob.k) {
    case 'hill': {
      const q = ob.q, base = hex(S.gNear || '#3A3020'), far = hex(S.gFar || '#5A4632');
      for (let ring = 0; ring < 5; ring++) {
        const k = 1 - ring / 5, pts = [];
        for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, u = Math.cos(a) * q.rx * k, w = Math.sin(a) * q.rz * k, x = q.x + u * q.ca - w * q.sa, z = q.z + u * q.sa + w * q.ca, v = P(x, 0, z); if (!v) return; pts.push(v); }
        const mix = .25 + ring * .12; cx.fillStyle = fog('#' + base.map((c, i) => Math.round(c + (far[i] - c) * mix).toString(16).padStart(2, '0')).join(''), d); pathOf(pts, true); cx.fill();
      }
      return;
    }
    case 'rangoli': {
      const n = 10; cx.save();
      ['#E5232F', '#FF7A1A', '#F2C200'].forEach((c, ri) => { const rr2 = ob.s * (1 - ri * .3) / 2; cx.fillStyle = fog(c, d); cx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, rad = rr2 * (1 + .18 * Math.cos(a * n)), q = P(ob.x + Math.cos(a) * rad, 0, ob.z + Math.sin(a) * rad); if (!q) { cx.restore(); return; } i ? cx.lineTo(q.x, q.y) : cx.moveTo(q.x, q.y); } cx.fill(); });
      cx.restore(); return;
    }
    case 'prop': {
      const s = v.s * PH / 13;
      if (ob.t === 'diya') { cx.fillStyle = 'rgba(255,170,70,.9)'; cx.beginPath(); cx.arc(v.x, v.y - 1.5 * s, Math.max(1, 1.4 * s), 0, 7); cx.fill(); return; }
      const SZ = { auto: [18, 16, '#F2C200', '#2E7D32'], scooter: [10, 9, '#C62828', '#222'], cow: [13, 12, '#E8E0D0', '#C9B79C'], chai: [17, 19, '#E5232F', '#6D4C33'], teahouse: [40, 24, '#5B4030', '#B98B5E'] }[ob.t];
      if (!SZ) return; const [w, h, top, bot] = SZ;
      cx.fillStyle = fog(bot, d); rr(v.x - w / 2 * s, v.y - h * .55 * s, w * s, h * .55 * s, 2 * s); cx.fill();
      cx.fillStyle = fog(top, d); rr(v.x - w / 2 * s * .9, v.y - h * s, w * s * .9, h * .48 * s, 2 * s); cx.fill();
      return;
    }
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
    case 'btree': {
      const top = P(ob.x, ob.h, ob.z); if (!top) return;
      const h = v.y - top.y, lx = S.L[0] * RT.x + S.L[2] * RT.z, col = ob.dry ? '#5E6A3A' : '#3E5A2E';
      if (!(h > 2)) return; // too far or seen from an odd angle: nothing to draw
      cx.strokeStyle = fog('#3A2A1E', d); cx.lineWidth = Math.max(1, h * .07); cx.beginPath(); cx.moveTo(v.x, v.y); cx.lineTo(v.x, v.y - h * .55); cx.stroke();
      for (const [ox, oy, rr0] of [[-.22, .62, .3], [.24, .66, .28], [0, .8, .34]]) {
        const X = v.x + ox * h, Y = v.y - oy * h, R0 = rr0 * h, gg = cx.createRadialGradient(X + (lx > 0 ? 1 : -1) * R0 * .35, Y - R0 * .35, 1, X, Y, R0);
        gg.addColorStop(0, lit(col, 0, 1, 0, d)); gg.addColorStop(1, lit(col, 0, 0, 1, d)); cx.fillStyle = gg; cx.beginPath(); cx.arc(X, Y, R0, 0, 7); cx.fill();
      }
      if (S.water) { cx.fillStyle = rgb(hex(S.water), .8); cx.beginPath(); cx.ellipse(v.x, v.y, h * .09, h * .03, 0, 0, 7); cx.fill(); }
      break;
    }
    case 'palm': {
      const sway = reduce ? 0 : Math.sin(time * 1.4 + ob.p) * (S.wind ? 2.2 : .6), lean = 3 + sway, pts = [];
      for (let i = 0; i <= 6; i++) { const t = i / 6, q = P(ob.x + lean * t * t, ob.h * t, ob.z); if (!q) return; pts.push(q); }
      cx.strokeStyle = fog('#6E5A3A', d); cx.lineCap = 'round';
      for (let i = 0; i < 6; i++) { cx.lineWidth = Math.max(1, (1.1 - i * .1) * v.s); cx.beginPath(); cx.moveTo(pts[i].x, pts[i].y); cx.lineTo(pts[i + 1].x, pts[i + 1].y); cx.stroke(); }
      const tp = pts[6], L0 = ob.h * .45 * v.s;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + (reduce ? 0 : sway * .05), dx = Math.cos(a), dy = Math.sin(a) * .35, ex = tp.x + dx * L0, ey = tp.y + dy * L0 + L0 * .45;
        cx.strokeStyle = lit('#3E6A2E', dx, .6, .4, d); cx.lineWidth = Math.max(1.2, .9 * v.s); cx.beginPath(); cx.moveTo(tp.x, tp.y); cx.quadraticCurveTo(tp.x + dx * L0 * .55, tp.y - L0 * .25, ex, ey); cx.stroke();
      }
      break;
    }
    case 'rock': { const s = ob.s; poly([[ob.x - s, 0, ob.z], [ob.x - s * .5, s * .9, ob.z], [ob.x + s * .6, s * .7, ob.z], [ob.x + s, 0, ob.z]], lit('#5A5044', 0, .5, 1, d)); break; }
    case 'tent': {
      const w = 22, dd = 18, h = 15, x0 = ob.x - w / 2, x1 = ob.x + w / 2, z0 = ob.z - dd / 2, z1 = ob.z + dd / 2;
      const glow = P(ob.x + 14, 4, z1 + 4);
      if (glow && d < 1200) { const r = 40 * glow.s, g = cx.createRadialGradient(glow.x, glow.y, 2, glow.x, glow.y, r); g.addColorStop(0, `rgba(255,190,90,${.45 + (reduce ? 0 : Math.sin(time * 7 + ob.x) * .08)})`); g.addColorStop(1, 'rgba(255,190,90,0)'); cx.fillStyle = g; cx.fillRect(glow.x - r, glow.y - r, r * 2, r * 2); }
      gable(x0, z0, x1, z1, 0, h, ob.c, d);
      if (facing(ob.x, 0, z1, 0, 0, 1)) poly([[ob.x - 3, 0, z1 + .1], [ob.x + 3, 0, z1 + .1], [ob.x, h * .55, z1 + .1]], '#1A1206');
      const lamp = P(ob.x + 14, 3, z1 + 3); if (lamp) { cx.fillStyle = '#FFC861'; cx.beginPath(); cx.arc(lamp.x, lamp.y, Math.max(1.5, .9 * lamp.s), 0, 7); cx.fill(); }
      break;
    }
    case 'house': {
      const x0 = ob.x, x1 = ob.x + ob.w, z0 = ob.z - ob.d, z1 = ob.z;
      box(x0, z0, x1, z1, 0, ob.h, ob.c, d);
      for (const n of [[0, 0, 1], [0, 0, -1]]) { const z = n[2] > 0 ? z1 + .1 : z0 - .1; if (facing(x0, 0, z, 0, 0, n[2])) { poly([[x0 + ob.w * .2, ob.h * .35, z], [x0 + ob.w * .38, ob.h * .35, z], [x0 + ob.w * .38, ob.h * .7, z], [x0 + ob.w * .2, ob.h * .7, z]], d < 700 ? 'rgba(255,200,110,.75)' : 'rgba(40,40,40,.6)'); } }
      gable(x0 - 1, z0 - 1, x1 + 1, z1 + 1, ob.h, ob.w * .35, ob.roof, d);
      if (S.water) { const q = gcircle(ob.x + ob.w / 2, ob.z - ob.d / 2, Math.max(ob.w, ob.d) * .62, 24); cx.strokeStyle = 'rgba(200,214,220,.25)'; cx.lineWidth = 1; if (q.length > 3) { pathOf(q, true); cx.stroke(); } }
      break;
    }
    case 'boat': {
      const bob = ob.dry || reduce ? 0 : Math.sin(time * 1.3 + ob.a * 3) * .5, ca = Math.cos(ob.a), sa = Math.sin(ob.a), L0 = 9, B = 2.6;
      const pt = (u, w, y) => [ob.x + ca * u - sa * w, y + bob, ob.z + sa * u + ca * w];
      const top = [pt(-L0, -B, 2), pt(L0 * .7, -B, 2), pt(L0, 0, 2.6), pt(L0 * .7, B, 2), pt(-L0, B, 2)], bot = [pt(-L0 * .8, -B * .5, 0), pt(L0 * .6, -B * .5, 0), pt(L0 * .9, 0, .6), pt(L0 * .6, B * .5, 0), pt(-L0 * .8, B * .5, 0)];
      for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; poly([top[i], top[j], bot[j], bot[i]], lit(ob.c, i < 2 ? -sa : sa, .2, i < 2 ? ca : -ca, d)); }
      poly(top, lit('#4A3424', 0, 1, 0, d));
      break;
    }
    case 'camel': {
      const s = v.s, X = v.x, Y = v.y, dr = ob.dir, col = fog('#A8703E', d), lg = reduce ? 0 : Math.sin(time * 2 + ob.p) * .8;
      cx.strokeStyle = fog('#6E4628', d); cx.lineWidth = Math.max(1, .9 * s); cx.lineCap = 'round';
      cx.beginPath(); for (const [lx0, ph] of [[-3.5, 0], [-2, 1], [2.5, 0], [4, 1]]) { cx.moveTo(X + lx0 * s * dr, Y - 7 * s); cx.lineTo(X + (lx0 + (ph ? lg : -lg) * .5) * s * dr, Y); } cx.stroke();
      cx.fillStyle = col; cx.beginPath(); cx.ellipse(X, Y - 8.5 * s, 6 * s, 2.6 * s, 0, 0, 7); cx.fill();
      cx.beginPath(); cx.ellipse(X - .5 * s * dr, Y - 11 * s, 2.6 * s, 2.2 * s, 0, 0, 7); cx.fill();
      cx.lineWidth = Math.max(1, 1.3 * s); cx.strokeStyle = col; cx.beginPath(); cx.moveTo(X + 5 * s * dr, Y - 9 * s); cx.quadraticCurveTo(X + 8 * s * dr, Y - 10 * s, X + 8 * s * dr, Y - 14 * s); cx.stroke();
      cx.beginPath(); cx.ellipse(X + 9 * s * dr, Y - 14.5 * s, 1.6 * s, .9 * s, 0, 0, 7); cx.fill();
      break;
    }
    case 'fire': {
      const g = cx.createRadialGradient(v.x, v.y - 3 * v.s, 2, v.x, v.y - 3 * v.s, 30 * v.s); g.addColorStop(0, 'rgba(255,170,70,.55)'); g.addColorStop(1, 'rgba(255,170,70,0)'); cx.fillStyle = g; cx.fillRect(v.x - 30 * v.s, v.y - 33 * v.s, 60 * v.s, 60 * v.s);
      for (let i = 0; i < 3; i++) { const f = reduce ? 1 : .75 + .25 * Math.sin(time * 9 + i * 2), w = (3 - i * .8) * v.s, h = (7 - i * 1.5) * v.s * f; cx.fillStyle = ['#E5232F', '#FF7A1A', '#FFD27A'][i]; cx.beginPath(); cx.moveTo(v.x - w, v.y); cx.quadraticCurveTo(v.x - w * .4, v.y - h * .6, v.x, v.y - h); cx.quadraticCurveTo(v.x + w * .4, v.y - h * .6, v.x + w, v.y); cx.fill(); }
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
        const n = 7, sw = ob.w / n;
        for (let i = 0; i < n; i++) poly([[x0 + i * sw, ob.h + 2, z1 - 2], [x0 + (i + 1) * sw, ob.h + 2, z1 - 2], [x0 + (i + 1) * sw, ob.h - 3, z1 + 6], [x0 + i * sw, ob.h - 3, z1 + 6]], lit(i % 2 ? ob.c : '#F3E3C3', 0, .6, .8, d));
        const lp = P(x0 + ob.w / 2, 2.2, z1 + .2); if (lp && lp.s > .9) { cx.fillStyle = '#F3E3C3'; cx.font = `700 ${Math.min(16, 3 * lp.s)}px "Space Grotesk",sans-serif`; cx.textAlign = 'center'; cx.fillText(ob.l, lp.x, lp.y); }
      }
      break;
    }
    case 'pole': {
      const t = P(ob.x, ob.h, ob.z); if (!t) break;
      cx.strokeStyle = fog('#2A2026', d); cx.lineWidth = Math.max(1, .6 * v.s); cx.beginPath(); cx.moveTo(v.x, v.y); cx.lineTo(t.x, t.y); cx.stroke();
      if (ob.next) {
        const n = ob.next, bulbC = ['#FFC861', '#FF7A1A', '#FF5F6D', '#9BD35A', '#6EC6FF'], pts = [];
        for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(P(ob.x + (n.x - ob.x) * u, ob.h - Math.sin(u * Math.PI) * 6, ob.z + (n.z - ob.z) * u)); }
        if (pts.every(Boolean)) { cx.strokeStyle = 'rgba(30,20,30,.9)'; cx.lineWidth = 1; pathOf(pts); cx.stroke(); for (let i = 1; i < 12; i++) { const c = bulbC[(i + (ob.x | 0)) % 5]; cx.globalAlpha = reduce ? 1 : .55 + .45 * Math.sin(time * 3 + i * 1.7 + ob.x); cx.fillStyle = c; cx.beginPath(); cx.arc(pts[i].x, pts[i].y + 2, Math.max(1.4, .7 * pts[i].s), 0, 7); cx.fill(); } cx.globalAlpha = 1; }
      }
      break;
    }
    case 'bldg': {
      const x0 = ob.x, x1 = ob.x + ob.w, z0 = ob.z - ob.d, z1 = ob.z;
      const vis = box(x0, z0, x1, z1, 0, ob.h, ob.c, d);
      if (d > 1600) break;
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
    case 'stand': {
      const { a0, a1, r0, r1, y0, y1 } = ob, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1), am = (a0 + a1) / 2;
      const seat = [[c0 * r0, y0, s0 * r0], [c1 * r0, y0, s1 * r0], [c1 * r1, y1, s1 * r1], [c0 * r1, y1, s0 * r1]];
      const nx = -Math.cos(am) * 10, nz = -Math.sin(am) * 10, ny = 22, nm = Math.hypot(nx, ny, nz);
      if (facing(seat[0][0], y0, seat[0][2], nx, ny, nz)) poly(seat, lit(ob.t % 2 ? '#2E3448' : '#353C52', nx / nm, ny / nm, nz / nm, d));
      if (facing(seat[0][0], y0, seat[0][2], -Math.cos(am), 0, -Math.sin(am))) poly([[c0 * r0, 0, s0 * r0], [c1 * r0, 0, s1 * r0], [c1 * r0, y0, s1 * r0], [c0 * r0, y0, s0 * r0]], lit('#232838', -Math.cos(am), 0, -Math.sin(am), d));
      if (ob.t === 4 && facing(c0 * r1, y1, s0 * r1, Math.cos(am), 0, Math.sin(am))) poly([[c0 * r1, 0, s0 * r1], [c1 * r1, 0, s1 * r1], [c1 * r1, y1, s1 * r1], [c0 * r1, y1, s0 * r1]], lit('#1C2030', Math.cos(am), 0, Math.sin(am), d));
      // the crowd: phone lights twinkling in the stands
      for (let k = 0; k < 7; k++) {
        const u = ((ob.seed * 37 + k * 53) % 97) / 97, w = ((ob.seed * 13 + k * 29) % 89) / 89, a = a0 + (a1 - a0) * u, rr0 = r0 + (r1 - r0) * w, y = y0 + (y1 - y0) * w;
        const q = P(Math.cos(a) * rr0, y + 1.5, Math.sin(a) * rr0); if (!q) continue;
        const on = reduce || Math.sin(time * (1 + k * .3) + ob.seed + k) > .2;
        cx.fillStyle = on ? (k % 3 ? '#FFE8B0' : ACC) : JACKETS[(ob.seed + k) % JACKETS.length]; const sz = Math.max(1.2, 1.1 * q.s); cx.fillRect(q.x - sz / 2, q.y - sz, sz, sz * 1.4);
      }
      break;
    }
    case 'flood': {
      const t = P(ob.x, 95, ob.z); if (!t) break;
      cx.strokeStyle = fog('#3A4054', d); cx.lineWidth = Math.max(1.5, 1.2 * v.s); cx.beginPath(); cx.moveTo(v.x, v.y); cx.lineTo(t.x, t.y); cx.stroke();
      const g = cx.createRadialGradient(t.x, t.y, 2, t.x, t.y, 160 * t.s); g.addColorStop(0, 'rgba(240,244,255,.55)'); g.addColorStop(1, 'rgba(240,244,255,0)'); cx.fillStyle = g; cx.fillRect(t.x - 160 * t.s, t.y - 160 * t.s, 320 * t.s, 320 * t.s);
      cx.fillStyle = '#F6F8FF'; cx.fillRect(t.x - 8 * t.s, t.y - 5 * t.s, 16 * t.s, 8 * t.s);
      break;
    }
    case 'kiosk': {
      const p = ob.p, x = p.x, z = p.z, isNear = near === p;
      const pad = gcircle(x, z, 14, 32); if (pad.length > 3) { cx.fillStyle = `rgba(255,122,26,${isNear ? .22 : .1})`; pathOf(pad, true); cx.fill(); cx.strokeStyle = rgb(hex(p.c), .8); cx.lineWidth = 1.5; cx.stroke(); }
      box(x - 6, z - 6, x + 6, z + 6, 0, 8, '#ECE4D2', d);
      const sign = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]];
      for (const n of sign) { const ox = n[0] * 6.05, oz = n[2] * 6.05; if (!facing(x + ox, 4, z + oz, n[0], 0, n[2])) continue; const tw = n[0] ? [[x + ox, 3, z - 4], [x + ox, 3, z + 4], [x + ox, 6.5, z + 4], [x + ox, 6.5, z - 4]] : [[x - 4, 3, z + oz], [x + 4, 3, z + oz], [x + 4, 6.5, z + oz], [x - 4, 6.5, z + oz]]; poly(tw, p.c); }
      pyramid(x, z, 8, 8, 6, p.c, d);
      // a light column so you can find it from far away
      const b0 = P(x, 14, z), b1 = P(x, 60, z);
      if (b0 && b1) { const gg = cx.createLinearGradient(0, b0.y, 0, b1.y); gg.addColorStop(0, rgb(hex(p.c), .55)); gg.addColorStop(1, rgb(hex(p.c), 0)); cx.strokeStyle = gg; cx.lineWidth = Math.max(2, 2.2 * b0.s); cx.beginPath(); cx.moveTo(b0.x, b0.y); cx.lineTo(b1.x, b1.y); cx.stroke(); }
      const orb = P(x, 16 + (reduce ? 0 : Math.sin(time * 2 + x) * 1.2), z); if (orb) { cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 18; cx.beginPath(); cx.arc(orb.x, orb.y, Math.max(3, 1.6 * orb.s), 0, 7); cx.fill(); cx.shadowBlur = 0; }
      break;
    }
    case 'person': drawPerson(ob.p, v); break;
  }
}

function drawPerson(p, v) {
  if (p.drone) { drawDrone(p); return; }
  if (p.relay) { drawRelay(p, v); return; }
  if (p.me && p.ride) { drawRide(p.ride, v); p.hand = { x: p.x, z: p.z }; return; }
  if (p.me && fpp()) { p.hand = { x: p.x, z: p.z }; return; }
  const s = v.s * PH / 58 * (p.kid ? .68 : 1), X = v.x, Y = v.y - (p.jy || 0) * v.s;
  if (X < -80 || X > W + 80) return;
  const inMesh = p.inMesh, moving = p.moving;
  if (moving && (p.vx || p.vz)) { const sxd = (p.vx || 0) * RT.x + (p.vz || 0) * RT.z; if (Math.abs(sxd) > .05) p.dir = sxd > 0 ? 1 : -1; }
  const sw = moving ? Math.sin(p.ph) : 0, bob = moving ? Math.abs(Math.sin(p.ph)) * 1.6 * s : 0;
  const lx = S.L[0] * RT.x + S.L[2] * RT.z;
  cx.strokeStyle = '#1A1C16'; cx.lineWidth = 4.2 * s; cx.lineCap = 'round';
  cx.beginPath(); cx.moveTo(X - 4 * s, Y - 18 * s); cx.lineTo(X - 4 * s + sw * 5 * s, Y - 1); cx.moveTo(X + 4 * s, Y - 18 * s); cx.lineTo(X + 4 * s - sw * 5 * s, Y - 1); cx.stroke();
  if (S.water) { cx.fillStyle = rgb(hex(S.water), .92); cx.beginPath(); cx.ellipse(X, Y - 3 * s, 13 * s, 4.5 * s, 0, 0, 7); cx.fill(); cx.fillRect(X - 13 * s, Y - 3 * s, 26 * s, 4 * s); cx.strokeStyle = 'rgba(210,222,226,.5)'; cx.lineWidth = 1; cx.beginPath(); cx.ellipse(X, Y - 7 * s, 11 * s, 3 * s, 0, 0, 7); cx.stroke(); }
  cx.fillStyle = 'rgba(0,0,0,.4)'; rr(X - p.dir * 13 * s, Y - 40 * s - bob, 7 * s, 19 * s, 3 * s); cx.fill();
  const jc = hex(p.col), g = cx.createLinearGradient(X - 9 * s, 0, X + 9 * s, 0);
  const hi = rgb(jc.map(c => Math.min(255, c * 1.25))), lo = rgb(jc.map(c => c * .55));
  g.addColorStop(0, lx > 0 ? lo : hi); g.addColorStop(.55, p.col); g.addColorStop(1, lx > 0 ? hi : lo);
  cx.fillStyle = g; rr(X - 9 * s, Y - 42 * s - bob, 18 * s, 26 * s, 6 * s); cx.fill();
  const hx = X + (lx > 0 ? 3 : -3) * s, hy = Y - 53 * s - bob, hg = cx.createRadialGradient(hx, hy, 1, X, Y - 50 * s - bob, 9 * s);
  const sk = hex(p.skin); hg.addColorStop(0, rgb(sk.map(c => Math.min(255, c * 1.25)))); hg.addColorStop(1, rgb(sk.map(c => c * .7)));
  cx.fillStyle = hg; cx.beginPath(); cx.arc(X, Y - 50 * s - bob, 8 * s, 0, 7); cx.fill();
  cx.fillStyle = p.hair; cx.beginPath(); cx.arc(X, Y - 51.5 * s - bob, 8.2 * s, Math.PI * 1.02, Math.PI * 1.98); cx.fill();
  const px = X + p.dir * 10 * s, py = Y - 30 * s - bob;
  cx.fillStyle = '#0B0C0A'; rr(px - 2.6 * s, py - 4.5 * s, 5.2 * s, 9 * s, 1.4 * s); cx.fill();
  cx.fillStyle = inMesh ? (p.help > time ? RED : ACC) : '#4A5040'; if (inMesh) { cx.shadowColor = cx.fillStyle; cx.shadowBlur = 8; }
  cx.fillRect(px - 1.8 * s, py - 3.6 * s, 3.6 * s, 6.6 * s); cx.shadowBlur = 0;
  p.hand = { x: p.x + p.dir * RT.x * PH * .17, z: p.z + p.dir * RT.z * PH * .17 };
  if (p.me && !fly) {
    const ay = Y - 70 * s + (reduce ? 0 : Math.sin(time * 3) * 3);
    cx.fillStyle = ACC; cx.font = `700 ${13 * U}px "Space Grotesk",Mukta,sans-serif`; cx.textAlign = 'center'; cx.fillText(T('you'), X, ay - 8 * U);
    cx.beginPath(); cx.moveTo(X - 5 * U, ay - 4 * U); cx.lineTo(X + 5 * U, ay - 4 * U); cx.lineTo(X, ay + 2 * U); cx.fill();
  }
}

/* ---------- drawing: mesh, places, weather ---------- */
const HAND = .5;
function handPt(p) { if (p.drone) return [p.x, p.fy, p.z]; const h = p.hand || p; return [h.x, PH * HAND + (p.jy || 0), h.z]; }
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
let hint = 1, flash = 0, nextBolt = 6;
function drawPlaces() {
  const me = people[0];
  for (const p of S.places) {
    const name = T('places')[p.id], v = P(p.x, 26, p.z);
    const rel = { x: p.x - cam.x, z: p.z - cam.z }, ahead = rel.x * -Math.sin(cam.yaw) + rel.z * -Math.cos(cam.yaw);
    if (v && v.x > 30 && v.x < W - 30 && v.y > 60 && v.y < H - 90) {
      const far = Math.hypot(p.x - me.x, p.z - me.z);
      cx.globalAlpha = clamp(1.4 - far / 900, .45, 1);
      pill(v.x, v.y, `● ${name}`, near === p ? p.c : 'rgba(20,23,15,.85)', near === p ? '#fff' : CREAM, 12.5);
      cx.globalAlpha = 1;
      if (near === p) pill(v.x, v.y + 26 * U, matchMedia('(hover:none)').matches ? T('open')(name) : T('openKey')(name), 'rgba(246,239,227,.95)', '#1C2016', 11.5);
    } else {
      // off screen: a pointer at the edge, toward the place
      const side = rel.x * RT.x + rel.z * RT.z, ang = Math.atan2(side, ahead);
      const ex = W / 2 + Math.sin(ang) * (W / 2 - 80 * U), ey = H * .5 - Math.cos(ang) * (H * .22);
      cx.globalAlpha = .9; pill(ex, ey, `${side < 0 ? '‹ ' : ''}${name}${side >= 0 ? ' ›' : ''}`, rgb(hex(p.c), .85), '#fff', 11); cx.globalAlpha = 1;
    }
  }
}
function drawWeather(dt) {
  if (S.rain && !(R3 && R3.rain)) {
    cx.strokeStyle = 'rgba(200,214,230,.32)'; cx.lineWidth = 1; cx.beginPath();
    const n = Math.round(160 * S.rain), sl = S.wind ? 10 : 4;
    for (let i = 0; i < n; i++) { const x = ((i * 97.3 + (reduce ? 0 : time * 60 * (S.wind ? 3 : 1))) % (W + 80)) - 40, y = ((i * 57.7 + (reduce ? 0 : time * 900)) % (H + 40)) - 20; cx.moveTo(x, y); cx.lineTo(x - sl, y + 18); }
    cx.stroke();
  }
  if (S.storm && !reduce) {
    nextBolt -= dt; if (nextBolt < 0) { flash = 1; nextBolt = 7 + Math.random() * 9; later(.6, () => tone(60, 1.4, 'sawtooth', .04)); }
    if (flash > 0) { cx.fillStyle = `rgba(230,236,255,${flash * .35})`; cx.fillRect(0, 0, W, H); flash -= dt * 3.5; }
  }
}
function draw(dt = 1 / 60) {
  if (R3) { cx.clearRect(0, 0, W, H); R3.frame(dt); } else { drawSky(); drawGround(); }
  const { d, prev } = bfs(), me = people[0];
  for (const p of people) p.inMesh = d.has(p);

  if (!R3) rangeCircle(me, .07, 'rgba(255,122,26,.7)', [8, 9]);
  const e = P(me.x + RT.x * RANGE, 0, me.z + RT.z * RANGE), c0 = P(me.x, 0, me.z);
  if (e && c0) {
    cx.strokeStyle = 'rgba(255,122,26,.85)'; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(c0.x, c0.y); cx.lineTo(e.x, e.y); cx.stroke();
    cx.fillStyle = ACC; cx.beginPath(); cx.arc(e.x, e.y, 3.5, 0, 7); cx.fill();
    pill((c0.x + e.x) / 2, (c0.y + e.y) / 2 + 12 * U, T('range')(RANGE), 'rgba(255,122,26,.92)', '#1A1206', 11.5);
  }
  if (hover && !hover.me && !R3) rangeCircle(hover, 0, 'rgba(236,233,220,.55)', [4, 6], 1.2);

  if (!R3) for (const r of rings) {
    const rad = r.kind === 'flash' ? r.max : 2 + r.age * r.max, q = gcircle(r.x, r.z, rad, r.kind === 'flash' ? 72 : 40); if (q.length < 3) continue;
    cx.globalAlpha = (1 - r.age) * (r.kind === 'flash' ? .5 : .9); cx.strokeStyle = r.col; cx.lineWidth = r.kind === 'flash' ? 1.4 : 2.5; pathOf(q, true); cx.stroke();
    if (r.kind === 'flash') { cx.fillStyle = r.col; cx.globalAlpha *= .12; cx.fill(); }
  }
  cx.globalAlpha = 1;

  if (R3 && !fly) { const v = P(me.x, PH * (1.25 - .17 * clamp((1 - cam.zoom) / .8, 0, 1)), me.z); if (v) youTag(v); }
  else drawThings(me);
  overlay(d, prev, dt);
}
function youTag(v) {
  const ay = v.y - 6 * U + (reduce ? 0 : Math.sin(time * 3) * 3);
  cx.fillStyle = ACC; cx.font = `700 ${13 * U}px "Space Grotesk",Mukta,sans-serif`; cx.textAlign = 'center'; cx.fillText(T('you'), v.x, ay - 8 * U);
  cx.beginPath(); cx.moveTo(v.x - 5 * U, ay - 4 * U); cx.lineTo(v.x + 5 * U, ay - 4 * U); cx.lineTo(v.x, ay + 2 * U); cx.fill();
}
function drawThings(me) {
  const items = [], VIEW = 1700;
  for (const ob of S.objs) {
    const ox = ob.x + (ob.w && ob.k !== 'flags' ? ob.w / 2 : 0), oz = ob.z;
    if (Math.abs(ox - cam.x) > VIEW || Math.abs(oz - cam.z) > VIEW) continue;
    const v = P(ox, 0, oz); if (v && v.x > -500 && v.x < W + 500) items.push([v.d, ob, P(ob.x, 0, ob.z) || v]);
  }
  for (const p of people) { const v = P(p.x, 0, p.z); if (v) items.push([v.d, { k: 'person', p }, v]); }
  items.sort((a, b) => b[0] - a[0]);
  if (!S.water) for (const [dd, ob] of items) {
    if (dd > 1300) continue;
    if (ob.k === 'person') shadow(ob.p.x, ob.p.z, PH * .22, PH * (scene === 'trek' ? .9 : .5), .32);
    else if (ob.k === 'tree' || ob.k === 'btree' || ob.k === 'palm') shadow(ob.x, ob.z, ob.h * .2, ob.h * .9, .22);
    else if (ob.k === 'tent') shadow(ob.x, ob.z, 12, 16, .25);
  }
  // anything standing between the camera and you turns see-through
  const meV = P(me.x, 0, me.z);
  for (const [dd, ob, v] of items) {
    const block = meV && ob.k !== 'person' && ob.k !== 'kiosk' && dd < meV.d - 25 && Math.abs(v.x - meV.x) < W * .28;
    if (block) cx.globalAlpha = .28;
    drawObj(ob, v);
    if (block) cx.globalAlpha = 1;
  }
}
function overlay(d, prev, dt) {
  const me = people[0];
  cx.save(); cx.lineWidth = 1.6; cx.setLineDash([5, 7]); cx.lineDashOffset = reduce ? 0 : -time * 30;
  const labels = [];
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
    const A = people[i], B = people[j], m = dist(A, B); if (m >= (A.drone || B.drone ? DRONE_R : RANGE)) continue;
    if (Math.hypot(A.x - cam.x, A.z - cam.z) > 1200) continue;
    const pts = arc(A, B).map(p => P(...p)); if (pts.some(q => !q)) continue;
    if (!los(A, B)) { // in range, but the hill is in the way: show it for you and whoever you point at
      if (A.me || B.me || hover === A || hover === B) { cx.strokeStyle = 'rgba(229,35,47,.55)'; pathOf(pts); cx.stroke(); labels.push([pts[8], T('hill'), false]); }
      continue;
    }
    if (Math.max(pts[0].x, pts[16].x) < -40 || Math.min(pts[0].x, pts[16].x) > W + 40) continue;
    const tree = prev.get(A) === B || prev.get(B) === A, on = d.has(A) && d.has(B);
    cx.strokeStyle = tree ? 'rgba(255,122,26,.85)' : on ? 'rgba(255,122,26,.3)' : 'rgba(236,233,220,.16)';
    pathOf(pts); cx.stroke();
    const len = Math.hypot(pts[16].x - pts[0].x, pts[16].y - pts[0].y);
    if ((tree && len > 46 * U) || hover === A || hover === B) labels.push([pts[8], `${Math.round(m)} ${T('m')}`, tree]);
  }
  cx.restore();
  for (const [p, t, tree] of labels) pill(p.x, p.y - 2, t, tree ? 'rgba(20,23,15,.82)' : 'rgba(20,23,15,.6)', tree ? '#FFB067' : CREAM, 10.5);

  for (const pk of packets) {
    const A = pk.path[pk.i], B = pk.path[pk.i + 1]; if (!B) continue;
    const pts = arc(A, B, 40), k = Math.min(40, Math.floor(pk.t * 40)), [x, y, z] = pts[k];
    const g0 = P(x, 0, z); if (g0) { cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.ellipse(g0.x, g0.y, 2.6 * g0.s, 1.1 * g0.s, 0, 0, 7); cx.fill(); }
    const v = P(x, y, z); if (!v) continue;
    const r = Math.max(4, 2.2 * v.s);
    cx.fillStyle = ACC; cx.shadowColor = ACC; cx.shadowBlur = 16; cx.beginPath(); cx.arc(v.x, v.y, r, 0, 7); cx.fill();
    cx.fillStyle = '#FFF4E8'; cx.beginPath(); cx.arc(v.x - r * .25, v.y - r * .25, r * .4, 0, 7); cx.fill(); cx.shadowBlur = 0;
  }

  if (!fly) drawPlaces();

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

  if (hover && !hover.me) { const v = P(hover.x, PH * 1.3, hover.z); if (v) pill(v.x, v.y - 4, T('who')(hover.name, d.get(hover) || 0, Math.round(dist(hover, me))), 'rgba(246,239,227,.95)', '#1C2016', 12); }
  if (S.rides) for (const r of S.rides) if (r !== me.ride) { const v = P(r.x, 0, r.z); if (v && v.d > 4) { if (!R3) drawRide(r, v); if (!game || !me.ride) { const near = dist(r, me) < 34; if (near) pill(v.x, v.y + 18 * U, T('g').getIn(T('g').rides[r.t]), 'rgba(246,239,227,.95)', '#1C2016', 11.5); } } }
  if (story) storyDraw(me, d);
  if (game) gameDraw(me);
  miniDraw(dt);
  if (peek) peekDraw();
  if (zoomTip > 0) { zoomTip -= dt; cx.globalAlpha = Math.min(1, zoomTip * 2); pill(W / 2, H * .5, T('zoomTip'), 'rgba(20,23,15,.85)', CREAM, 13); cx.globalAlpha = 1; }
  if (hint > 0 && introDone && !fly) { hint -= dt / 9; const v = P(me.x, 0, me.z); if (v) { cx.globalAlpha = Math.min(1, hint * 3); pill(v.x, v.y + 34 * U, T('drag'), 'rgba(20,23,15,.75)', CREAM, 12); cx.globalAlpha = 1; } }
  drawWeather(dt);
}
/* ---------- sound (off until the visitor turns it on) ---------- */
let ac = null, amb = null, stat = null, soundOn = false;
function noise(brown) { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; } return b; }
function ambient() {
  if (amb) { try { amb.src.stop(); } catch (e) { /* already stopped */ } amb = null; }
  if (!soundOn) return;
  const src = ac.createBufferSource(); src.buffer = noise(true); src.loop = true;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = { city: 160, mela: 700, flood: 1100, beach: 900, desert: 260, stadium: 650 }[scene] || 420;
  const g = ac.createGain(); g.gain.value = { mela: .05, flood: .09, beach: .1, stadium: .07 }[scene] || .08;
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
/** One running engine voice: pitch and volume follow speed. Scooter buzz, auto putter, jeep growl, boat outboard, drone whine. */
let eng = null;
const ENG = { scooter: [55, 'sawtooth', 900, .05], auto: [38, 'square', 500, .035], jeep: [32, 'sawtooth', 380, .06], boat: [46, 'sawtooth', 700, .05], drone: [180, 'sawtooth', 2400, .022] };
function engineTick() {
  const me = people[0], kind = drone && !drone.back && drone.ctl ? 'drone' : me.ride ? me.ride.t : drone ? 'drone' : null;
  if (!soundOn || !ac || !kind || document.hidden) { if (eng) { const e = eng; eng = null; e.g.gain.setTargetAtTime(0, ac.currentTime, .08); setTimeout(() => { try { e.o.stop(); e.o2.stop(); } catch (x) { /* already stopped */ } }, 400); } return; }
  if (eng && eng.kind !== kind) { const e = eng; eng = null; e.g.gain.setTargetAtTime(0, ac.currentTime, .05); setTimeout(() => { try { e.o.stop(); e.o2.stop(); } catch (x) { /* already stopped */ } }, 300); }
  const [f0, type, lp, vol] = ENG[kind];
  if (!eng) { const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = type; o2.type = type; o2.detune.value = kind === 'drone' ? 14 : 7; f.type = 'lowpass'; f.frequency.value = lp; g.gain.value = 0;
    o.connect(f); o2.connect(f); f.connect(g).connect(ac.destination); o.start(); o2.start(); eng = { o, o2, f, g, kind }; }
  const v = kind === 'drone' ? Math.hypot(drone.svx || 0, drone.svz || 0) / 95 : Math.abs(me.ride.v) / (RIDE[kind] || 140), t = ac.currentTime;
  eng.o.frequency.setTargetAtTime(f0 * (1 + v * (kind === 'drone' ? .6 : 1.4)), t, .08); eng.o2.frequency.setTargetAtTime(f0 * (1 + v * (kind === 'drone' ? .6 : 1.4)) * (kind === 'drone' ? 1.5 : 1), t, .08);
  eng.f.frequency.setTargetAtTime(lp * (1 + v), t, .1); eng.g.gain.setTargetAtTime(vol * (.45 + v * .55), t, .1);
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
  const framed = !photo || photo.frame, f = photo ? photo.f : 'none';
  const c = document.createElement('canvas'); c.width = 1200; c.height = framed ? 820 : 750; const g = c.getContext('2d');
  g.fillStyle = '#F4EEE0'; g.fillRect(0, 0, c.width, c.height);
  const ox = framed ? 40 : 0, oy = framed ? 40 : 0, iw = framed ? 1120 : 1200, ih = framed ? 620 : 750;
  g.save(); g.beginPath(); if (framed && g.roundRect) g.roundRect(ox, oy, iw, ih, 18); else g.rect(ox, oy, iw, ih); g.clip();
  const s = Math.max(iw / cv.width, ih / cv.height), dw = cv.width * s, dh = cv.height * s;
  if (R3) { R3.frame(0); g.drawImage(R3.canvas, ox + (iw - dw) / 2, oy + (ih - dh) / 2, dw, dh); }
  if (!(photo && R3)) g.drawImage(cv, ox + (iw - dw) / 2, oy + (ih - dh) / 2, dw, dh); // in photo mode the 3D shot stays clean, no labels
  g.restore(); grade(g, ox, oy, iw, ih, f);
  if (!framed) { g.fillStyle = 'rgba(20,23,15,.55)'; g.beginPath(); if (g.roundRect) g.roundRect(1200 - 236, 750 - 64, 216, 44, 12); else g.rect(1200 - 236, 750 - 64, 216, 44); g.fill(); g.fillStyle = '#F4EEE0'; g.font = '700 20px "Space Grotesk",sans-serif'; g.textAlign = 'right'; g.fillText('Hopping Chat', 1200 - 34, 750 - 35); mark(g, 1200 - 210, 750 - 42, 30); }
  else {
  g.fillStyle = '#1C2016'; g.font = '700 36px "Space Grotesk",Mukta,sans-serif'; g.textAlign = 'left'; g.fillText(T('pcTitle'), 40, 722);
  g.fillStyle = '#626752'; g.font = '500 22px "Space Grotesk",Mukta,sans-serif'; g.fillText(`${T('scn')[scene]} · ${statText}`, 40, 764);
  g.fillStyle = '#1C2016'; g.textAlign = 'right'; g.font = '700 24px "Space Grotesk",sans-serif'; g.fillText('Hopping Chat', 1090, 752);
  g.fillStyle = '#14170F'; g.beginPath(); if (g.roundRect) g.roundRect(1100, 706, 60, 60, 14); else g.rect(1100, 706, 60, 60); g.fill(); mark(g, 1130, 736, 60);
  }
  if (photo) award('photographer');
  c.toBlob(b => { pcBlob = b; const sh = $('pcShare'); if (sh) sh.hidden = !(b && navigator.canShare && navigator.canShare({ files: [new File([b], 'hopping-chat.png', { type: 'image/png' })] })); });
  let url = null; try { url = c.toDataURL('image/png'); } catch (e) { /* tainted canvas: skip */ }
  const fl = $('wFlash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); tone(1500, .05, 'square', .03);
  if (url) { $('pcImg').src = url; $('pcSave').href = url; $('pc').hidden = false; $('pcClose').focus(); }
  complete('photo');
}
$('snap')?.addEventListener('click', () => photo ? photoEnd() : photoStart());
/* ---------- photo mode: free camera, filters, a frame, then save or share ---------- */
let photo = null;
const FILTERS = { none: null, warm: [1.12, .02, 0, 0, .02, 1.0, 0, 0, 0, 0, .84, 0], mono: 'mono', film: [1.05, .05, 0, .02, .04, .98, .02, .01, 0, .06, .9, .04], night: [.8, 0, .1, 0, 0, .9, .1, 0, .05, .1, 1.2, .02] };
const CSSF = { none: '', warm: 'sepia(.25) saturate(1.2)', mono: 'grayscale(1) contrast(1.1)', film: 'sepia(.15) contrast(1.08) saturate(.9)', night: 'hue-rotate(190deg) saturate(.7) brightness(.9)' };
function photoStart() {
  if (fly || photo) return; if (story) storyEnd(); peekClose();
  photo = { f: 'none', frame: true }; cam.px = people[0].x; cam.pz = people[0].z;
  if (cam.view === 'fpp') { photo.wasF = 1; cam.view = 'tpp'; }
  document.documentElement.classList.add('photo'); $('photoBar').hidden = false; photoUi(); $('phShot')?.focus({ preventScroll: true });
  tone(1200, .05, 'sine', .03);
}
function photoEnd() {
  if (!photo) return; if (photo.wasF) cam.view = 'fpp';
  photo = null; document.documentElement.classList.remove('photo'); $('photoBar').hidden = true; setLiveFilter('none'); cam.upitch = clamp(cam.upitch, .14, .95);
}
function setLiveFilter(f) { const v = CSSF[f] || ''; cv.style.filter = v; if (R3 && R3.canvas) R3.canvas.style.filter = v; }
function photoUi() {
  const bar = $('photoBar'); if (!bar || !photo) return; const t = T('ph');
  bar.textContent = '';
  const tip = document.createElement('p'); tip.className = 'ph-tip'; tip.textContent = t.tip;
  const fl = document.createElement('div'); fl.className = 'env-seg'; fl.setAttribute('role', 'group'); fl.setAttribute('aria-label', t.filter);
  Object.keys(FILTERS).forEach(f => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t.f[f]; b.setAttribute('aria-pressed', String(photo.f === f)); b.onclick = () => { photo.f = f; setLiveFilter(f); photoUi(); }; fl.appendChild(b); });
  const fr = document.createElement('button'); fr.type = 'button'; fr.className = 'ph-fr'; fr.textContent = t.frame; fr.setAttribute('aria-pressed', String(photo.frame)); fr.onclick = () => { photo.frame = !photo.frame; photoUi(); };
  const row = document.createElement('div'); row.className = 'ph-row';
  const shot = document.createElement('button'); shot.type = 'button'; shot.id = 'phShot'; shot.className = 'btn pri'; shot.textContent = t.shot; shot.onclick = postcard;
  const done = document.createElement('button'); done.type = 'button'; done.className = 'btn'; done.textContent = t.done; done.onclick = photoEnd;
  row.append(fr, shot, done); bar.append(tip, fl, row);
}
/** Colour-grade the pixels the same way the live preview looks (canvas filters are not everywhere yet). */
function grade(g, x, y, w, h, f) {
  const m = FILTERS[f]; if (!m) return;
  let im; try { im = g.getImageData(x, y, w, h); } catch (e) { return; } const d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gg = d[i + 1], b = d[i + 2];
    if (m === 'mono') { const l = Math.min(255, (r * .3 + gg * .59 + b * .11 - 128) * 1.1 + 128); d[i] = d[i + 1] = d[i + 2] = l; continue; }
    d[i] = r * m[0] + gg * m[1] + b * m[2] + 255 * m[3]; d[i + 1] = r * m[4] + gg * m[5] + b * m[6] + 255 * m[7]; d[i + 2] = r * m[8] + gg * m[9] + b * m[10] + 255 * m[11];
  }
  g.putImageData(im, x, y);
}
$('pcClose')?.addEventListener('click', () => { $('pc').hidden = true; (photo ? $('phShot') : $('snap'))?.focus(); });
let pcBlob = null;
$('pcShare')?.addEventListener('click', () => { if (!pcBlob) return; navigator.share({ files: [new File([pcBlob], 'hopping-chat.png', { type: 'image/png' })], title: 'Hopping Chat' }).catch(() => {}); });
$('pc')?.addEventListener('click', e => { if (e.target.id === 'pc') $('pc').hidden = true; });


/* ---------- input ---------- */
const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
const K2 = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
addEventListener('keydown', e => {
  if (openId) { if (e.key === 'Escape') closePlace(); return; }
  if (fly) return;
  if (!active || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  keys.run = e.shiftKey;
  if (e.key === ' ' && !e.target.closest?.('button,a,input,select,textarea,[contenteditable]')) { e.preventDefault(); if (!e.repeat) jump(); return; }
  const k = K2[e.key];
  if (k) { keys[k] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); return; }
  const c = e.key.toLowerCase();
  if (c === '+' || c === '=') { zoomBy(.8); return; }
  if (c === '-' || c === '_') { zoomBy(1.25); return; }
  if (c === 'r' && !e.repeat) { dropPhone(); return; }
  if (c === 'c' && !e.repeat) { setView(cam.view === 'fpp' ? 'tpp' : 'fpp'); return; }
  if (c === 'escape' && peek) { peekClose(); return; }
  if (c === 'q' || c === 'z') { cam.uyaw += c === 'q' ? -.12 : .12; hint = 0; return; }
  if (c === 'e' && !e.repeat) { if (people[0].ride || nearRide()) rideToggle(); else if (near && !game) openPlace(near.id); return; }
  if (c === 'g' && !e.repeat) { droneToggle(); return; }
  if (c === 'n' && !e.repeat) { mapToggle(); return; }
  if (c === 'f' && !e.repeat) { fsToggle(); return; }
  if (e.repeat) return;
  if (c === 'm') sendFarthest(); else if (c === 'v') walkieStart(); else if (c === 'h') sos(); else if (c === 'p') { if (photo) postcard(); else photoStart(); } else if (c === 'escape') { if (bigMap) mapToggle(false); else if (!$('pc').hidden) $('pc').hidden = true; else if (photo) photoEnd(); else if (game && !$('mList').hidden) $('mList').hidden = true; else if (game) gameEnd(); }
});
addEventListener('keyup', e => { keys.run = e.shiftKey && e.key !== 'Shift'; const k = K2[e.key]; if (k) keys[k] = false; if (e.key.toLowerCase() === 'v') walkieEnd(); });
addEventListener('blur', () => { keys = {}; walkieEnd(); });

function drawRide(r, v) {
  const s = v.s * PH / 13, SZ = { auto: [20, 16, '#F2C200', '#2E7D32'], scooter: [11, 10, '#C62828', '#222'], boat: [22, 7, '#E8E2D2', '#E5232F'], jeep: [24, 15, '#4A5E28', '#556B2F'] }[r.t] || [16, 12, '#888', '#555'];
  const [w, h, top, bot] = SZ, X = v.x, Y = v.y;
  cx.fillStyle = 'rgba(0,0,0,.3)'; cx.beginPath(); cx.ellipse(X, Y, w * .6 * s, w * .18 * s, 0, 0, 7); cx.fill();
  cx.fillStyle = bot; rr(X - w / 2 * s, Y - h * .55 * s, w * s, h * .55 * s, 2 * s); cx.fill();
  cx.fillStyle = top; rr(X - w / 2 * s * .85, Y - h * s, w * s * .85, h * .5 * s, 2 * s); cx.fill();
}
function drawDrone(p) {
  const g = P(p.x, 0, p.z), v = P(p.x, p.fy, p.z); if (!v) return; const s = v.s * PH / 13;
  if (g) { cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(g.x, g.y, 6 * s, 2 * s, 0, 0, 7); cx.fill(); }
  cx.strokeStyle = '#22252A'; cx.lineWidth = Math.max(1.5, 1.6 * s); cx.beginPath(); cx.moveTo(v.x - 7 * s, v.y - 3 * s); cx.lineTo(v.x + 7 * s, v.y + 3 * s); cx.moveTo(v.x + 7 * s, v.y - 3 * s); cx.lineTo(v.x - 7 * s, v.y + 3 * s); cx.stroke();
  cx.fillStyle = 'rgba(160,168,176,.6)'; for (const [dx, dy] of [[-7, -3], [7, 3], [7, -3], [-7, 3]]) { cx.beginPath(); cx.ellipse(v.x + dx * s, v.y + dy * s, 4 * s, 1.4 * s, 0, 0, 7); cx.fill(); }
  cx.fillStyle = Math.sin(time * 8) > -.3 ? ACC : '#5A3010'; cx.beginPath(); cx.arc(v.x, v.y, Math.max(2, 2 * s), 0, 7); cx.fill();
  const bat = Math.max(0, p.bat / DRONE_BAT); pill(v.x, v.y - 16 * s - 8, `${T('g').droneN} · ${Math.ceil(p.bat)} s`, bat < .25 ? RED : 'rgba(20,23,15,.8)', CREAM, 11);
}
function drawRelay(p, v) {
  const s = v.s * PH / 58, X = v.x, Y = v.y;
  cx.strokeStyle = '#2A2E24'; cx.lineWidth = 3 * s; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X, Y - 20 * s); cx.moveTo(X - 7 * s, Y); cx.lineTo(X, Y - 6 * s); cx.lineTo(X + 7 * s, Y); cx.stroke();
  cx.fillStyle = '#0B0C0A'; rr(X - 6 * s, Y - 34 * s, 12 * s, 18 * s, 3 * s); cx.fill();
  cx.fillStyle = p.inMesh ? ACC : '#4A5040'; if (p.inMesh) { cx.shadowColor = ACC; cx.shadowBlur = 12; } cx.fillRect(X - 4.5 * s, Y - 32 * s, 9 * s, 14 * s); cx.shadowBlur = 0;
  p.hand = { x: p.x, z: p.z };
}
function hit(px, py) {
  let best = null, bd = 1e9;
  for (const p of people) {
    if (p.me) continue; const f = P(p.x, 0, p.z), t = P(p.x, PH * (p.relay ? .6 : p.kid ? .7 : 1), p.z); if (!f || !t) continue;
    const w = Math.max(12, (f.y - t.y) * .32);
    if (Math.abs(px - f.x) < w && py > t.y - 6 && py < f.y + 6 && f.d < bd) { bd = f.d; best = p; }
  }
  return best;
}
const pt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
let down = null;
/* zoom: ctrl/cmd + scroll or trackpad pinch, two-finger pinch on phones, + and - keys */
function zoomBy(f) { if (fly) return; if (cam.view === 'fpp') { if (f > 1) setView('tpp'); return; } cam.zoom = clamp(cam.zoom * f, ZMIN, ZMAX); hint = 0; zoomTip = 0; }
let zoomTip = 0, zoomTipShown = false;
const wsec = cv.closest('.world');
wsec?.addEventListener('wheel', e => {
  if (fly) return;
  if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomBy(Math.exp(clamp(e.deltaY, -60, 60) * .01)); }
  else if (!zoomTipShown && e.target === cv) { zoomTipShown = true; zoomTip = 3.5; }
}, { passive: false });
// Safari's trackpad pinch
let gs = 1;
wsec?.addEventListener('gesturestart', e => { e.preventDefault(); gs = 1; });
wsec?.addEventListener('gesturechange', e => { e.preventDefault(); zoomBy(gs / e.scale); gs = e.scale; });
const touches = new Map(); let pinch = 0;
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { touches.set(e.pointerId, pt(e)); if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); down = null; } } });
cv.addEventListener('pointermove', e => {
  if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, pt(e));
  if (touches.size === 2 && pinch) { const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 10) { zoomBy(pinch / d); pinch = d; } dragged = true; }
});
['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, e => { touches.delete(e.pointerId); if (touches.size < 2) pinch = 0; }));
cv.addEventListener('pointerdown', e => {
  if (touches.size > 1) return; down = { ...pt(e), yaw: cam.uyaw, pitch: cam.upitch, fpitch: cam.fpitch, id: e.pointerId }; dragged = false;
  // hold on a person to see their phone
  clearTimeout(peekTimer); const h = hit(down.x, down.y);
  if (h && !h.relay && !story) peekTimer = setTimeout(() => { if (down && !dragged) { peekFired = true; peekOpen(h); } }, 480);
});
let peekTimer = 0, peekFired = false, peek = null;
const RELAYS = 3;
/* ================= vehicles ================= */
const RIDE = { scooter: 150, auto: 135, boat: 115, jeep: 175 };
function nearRide() { const me = people[0]; return S.rides ? S.rides.find(r => dist(r, me) < 34) : null; }
function rideToggle() {
  const me = people[0];
  if (me.ride) { // step out to the side
    const r = me.ride; r.v = 0; me.ride = null; const sx = Math.cos(r.a) * 12, sz = -Math.sin(r.a) * 12;
    if (!solidAt(me.x + sx, me.z + sz)) { me.x += sx; me.z += sz; } me.tx = me.x; me.tz = me.z; me.svx = me.svz = 0;
    tone(260, .08, 'triangle', .04); rideUi(); return;
  }
  const r = nearRide(); if (!r || fly || photo) return;
  if (drone && drone.ctl) drone.ctl = false;
  me.ride = r; me.x = r.x; me.z = r.z; me.tx = me.x; me.tz = me.z; r.v = 0; cam.uyaw = r.a + Math.PI;
  tone(180, .12, 'sawtooth', .025); tone(240, .2, 'sawtooth', .02, .1); buzz(20); award('driver'); rideUi();
  if (game) gameEvt('ride', r);
}
function rideUpdate(dt, kx, kf) { // kx, kf: steering and throttle
  const me = people[0], r = me.ride, mx = RIDE[r.t] || 140;
  if (kx || kf) r.goal = null;
  else if (r.goal) { // drive to where you tapped
    const dx = r.goal.x - me.x, dz = r.goal.z - me.z, m = Math.hypot(dx, dz);
    if (m < 18) r.goal = null; else { let d = Math.atan2(dx, dz) - r.a; d = Math.atan2(Math.sin(d), Math.cos(d)); kx = clamp(-d * 2, -1, 1); kf = Math.abs(d) > 2.4 ? -1 : 1; if (m < 60) kf = r.v > 50 ? 0 : 1; }
  }
  const want = kf > 0 ? mx * (keys.run ? 1.25 : 1) : kf < 0 ? -mx * .35 : 0;
  r.v += (want - r.v) * Math.min(1, dt * (kf ? 1.3 : 2.4));
  r.a -= kx * dt * 2.1 * clamp(r.v / 45, -1, 1);
  const nx = me.x + Math.sin(r.a) * r.v * dt, nz = me.z + Math.cos(r.a) * r.v * dt;
  if (solidAt(nx, nz, 5)) { if (Math.abs(r.v) > 40) { tone(90, .12, 'square', .03); buzz(30); } r.v = -r.v * .25; }
  else { me.x = nx; me.z = nz; }
  keepIn(me); r.x = me.x; r.z = me.z; me.moving = false; me.vx = Math.sin(r.a); me.vz = Math.cos(r.a);
  if (Math.abs(r.v) > 12 && !down && !fpp()) { let d = r.a + Math.PI - cam.uyaw; d = Math.atan2(Math.sin(d), Math.cos(d)); cam.uyaw += d * Math.min(1, dt * 2.2); }
  if (!roamed) { roamed = true; cv.closest('.world')?.classList.add('roam'); }
}
let shownRide = undefined;
function rideUi() {
  const b = $('rideBtn'); if (!b) return; const me = people[0], r = me.ride || nearRide(), key = r ? (me.ride ? 'out' : 'in') + r.t : '';
  if (key === shownRide) return; shownRide = key;
  if (!r) { b.hidden = true; return; } b.hidden = false; const g = T('g');
  const touch = matchMedia('(hover: none)').matches, lbl = (me.ride ? g.getOut(g.rides[r.t]) : g.getIn(g.rides[r.t]));
  b.textContent = touch ? lbl.replace(/^E · /, '') : lbl;
}
$('rideBtn')?.addEventListener('click', rideToggle);

/* ================= the drone: a relay you fly ================= */
let drone = null; const DRONE_BAT = 50;
function droneToggle() {
  const me = people[0];
  if (drone) { if (!drone.back) { drone.ctl = !drone.ctl; if (drone.ctl && people[0].ride) rideToggle(); tone(drone.ctl ? 600 : 400, .08, 'sine', .04); } droneUi(); return; }
  if (fly || photo) return;
  drone = { relay: 1, drone: 1, x: me.x, z: me.z, tx: me.x, tz: me.z, fy: PH * .6, bat: DRONE_BAT, ctl: true, name: T('g').droneN, col: ACC, skin: '#000', hair: '#000', ph: 0, dir: 1, sp: 0, pause: 1e9, help: 0, still: true };
  people.push(drone); tone(300, .3, 'sawtooth', .015); tone(600, .3, 'sawtooth', .01, .1); award('pilot'); droneUi();
  if (!soundOn) {} // quiet if sound is off
}
function droneUpdate(dt, kx, kf) {
  const me = people[0], d = drone;
  d.bat -= dt; if (d.bat <= 0 && !d.back) { d.back = 1; d.ctl = false; say(me, T('g').droneLow, CREAM, 2.5); droneUi(); }
  if (d.back) { // fly home and land
    const dx = me.x - d.x, dz = me.z - d.z, m = Math.hypot(dx, dz);
    if (m > 4) { const sp = Math.min(m, 120 * dt); d.x += dx / m * sp; d.z += dz / m * sp; }
    d.fy += ((m < 20 ? PH * .5 : 70) - d.fy) * Math.min(1, dt * 1.5);
    if (m < 6 && d.fy < PH * .8) { people.splice(people.indexOf(d), 1); drone = null; tone(500, .1, 'sine', .03); droneUi(); }
    return;
  }
  d.fy += (75 - d.fy) * Math.min(1, dt * 1.2);
  if (d.ctl && !kx && !kf && d.goal) { const dx = d.goal.x - d.x, dz = d.goal.z - d.z, m = Math.hypot(dx, dz); if (m < 8) d.goal = null; else { const sp = Math.min(95, m * 1.5); d.svx = (d.svx || 0) + (dx / m * sp - (d.svx || 0)) * Math.min(1, dt * 3); d.svz = (d.svz || 0) + (dz / m * sp - (d.svz || 0)) * Math.min(1, dt * 3); } }
  else if (d.ctl && (kx || kf)) { d.goal = null;
    const vx = RT.x * kx - Math.sin(cam.yaw) * kf, vz = RT.z * kx - Math.cos(cam.yaw) * kf, m = Math.hypot(vx, vz) || 1, sp = 95 * (keys.run ? 1.6 : 1);
    d.svx = (d.svx || 0) + (vx / m * sp - (d.svx || 0)) * Math.min(1, dt * 3); d.svz = (d.svz || 0) + (vz / m * sp - (d.svz || 0)) * Math.min(1, dt * 3);
  } else { d.svx = (d.svx || 0) * (1 - Math.min(1, dt * 2)); d.svz = (d.svz || 0) * (1 - Math.min(1, dt * 2)); }
  d.x += (d.svx || 0) * dt; d.z += (d.svz || 0) * dt; keepIn(d); d.tx = d.x; d.tz = d.z;
}
function droneUi() {
  const b = $('droneBtn'); if (!b) return; const g = T('g');
  b.setAttribute('aria-pressed', String(!!drone)); b.title = b.getAttribute('aria-label').split(' (')[0] + ' (G)';
  const st = $('droneTip'); if (st) { st.hidden = !drone; st.textContent = drone ? (drone.back ? g.droneHome : drone.ctl ? g.droneTip : g.droneBack) + ` · 🔋 ${Math.ceil(Math.max(0, drone.bat))} s` : ''; st.classList.toggle('low', !!drone && drone.bat < 12); }
}
$('droneBtn')?.addEventListener('click', droneToggle);

/* ================= full screen ================= */
const host = $('top');
const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement) || document.documentElement.classList.contains('fsx');
function fsToggle(force) {
  const on = force ?? !fsOn();
  if (on) {
    const req = host.requestFullscreen || host.webkitRequestFullscreen;
    if (req) req.call(host).catch(() => document.documentElement.classList.add('fsx'));
    else document.documentElement.classList.add('fsx'); // iPhone: fill the window instead
  } else {
    document.documentElement.classList.remove('fsx');
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document).catch(() => {});
  }
  setTimeout(() => { resize(); fsUi(); }, 120);
}
function fsUi() { const b = $('fsBtn'); if (b) { b.setAttribute('aria-pressed', String(fsOn())); b.setAttribute('aria-label', fsOn() ? T('g').fsOff : T('g').fsOn); } document.documentElement.classList.toggle('fs', fsOn()); }
document.addEventListener('fullscreenchange', () => { setTimeout(resize, 60); fsUi(); });
document.addEventListener('webkitfullscreenchange', () => { setTimeout(resize, 60); fsUi(); });
$('fsBtn')?.addEventListener('click', () => fsToggle());

/* ================= missions ================= */
let game = null, gameTodSet = false;
let gsave = { done: {}, xp: 0 }; try { gsave = JSON.parse(localStorage.getItem('hc-game') || 'null') || gsave; } catch (e) { /* private mode */ }
const gstore = () => { try { localStorage.setItem('hc-game', JSON.stringify(gsave)); } catch (e) { /* private mode */ } };
const far = (min, max) => { const me = people[0]; for (let k = 0; k < 80; k++) { const a = Math.random() * Math.PI * 2, d = min + Math.random() * (max - min), p = { x: me.x + Math.cos(a) * d, z: me.z + Math.sin(a) * d }; keepIn(p); if (dist(p, me) > min * .8 && !solidAt(p.x, p.z, 8) && hgt(p.x, p.z) < 2) return p; } return { x: me.x + min, z: me.z }; };
const farthestPerson = () => { const me = people[0]; let b = null; for (const p of people) if (!p.me && !p.relay && (!b || dist(p, me) > dist(b, me))) b = p; return b; };
const M = [
  { id: 'learn', sc: 'trek', type: 'train' },
  { id: 'trek1', sc: 'trek', type: 'reach', at: () => { const th = S.objs.find(o => o.k === 'prop' && o.t === 'teahouse'); return th ? { x: th.x, z: th.z + 26 } : far(220, 320); } },
  { id: 'trek2', sc: 'trek', type: 'collect', n: 5, time: 80, item: 'bank' },
  { id: 'trek3', sc: 'trek', type: 'drone', at: () => { const me = people[0], h = (S.hills || []).slice().sort((a, b) => dist(a, me) - dist(b, me))[0]; return h ? { x: h.x, z: h.z } : far(250, 350); } },
  { id: 'mela1', sc: 'mela', type: 'deliver' },
  { id: 'mela2', sc: 'mela', type: 'drive', time: 70, at: () => ({ x: 330, z: -430 }) },
  { id: 'city1', sc: 'city', type: 'walkie', n: 5 },
  { id: 'city2', sc: 'city', type: 'drive', time: 70, at: () => { const me = people[0], c = S.objs.filter(o => o.t === 'chai').sort((a, b) => dist(b, me) - dist(a, me))[0]; return c ? { x: c.x, z: c.z + 18 } : far(350, 450); } },
  { id: 'flood1', sc: 'flood', type: 'sos', time: 75 },
  { id: 'flood2', sc: 'flood', type: 'deliver' },
  { id: 'beach1', sc: 'beach', type: 'walkie', n: 5 },
  { id: 'beach2', sc: 'beach', type: 'collect', n: 5, time: 80, item: 'vest' },
  { id: 'desert1', sc: 'desert', type: 'drone', at: () => { const me = people[0], h = (S.hills || []).slice().sort((a, b) => dist(b, me) - dist(a, me))[0]; return h ? { x: h.x, z: h.z } : far(300, 420); } },
  { id: 'desert2', sc: 'desert', type: 'drive', time: 60, at: () => far(420, 560) },
  { id: 'stadium1', sc: 'stadium', type: 'reach', at: () => ({ x: 0, z: -(S.size - 60) }) },
  { id: 'stadium2', sc: 'stadium', type: 'deliver' },
  { id: 'trek4', sc: 'trek', type: 'deliver', hops: 3 },
  { id: 'city3', sc: 'city', type: 'sos', time: 70, tod: 'night' },
  { id: 'stadium3', sc: 'stadium', type: 'walkie', n: 8, tod: 'night' },
];
const TOUCH = matchMedia('(hover: none)').matches;
const trainSteps = () => TOUCH ? ['walk', 'ride', 'drone', 'send'] : ['walk', 'run', 'jump', 'ride', 'drone', 'send'];
function gameStart(i) {
  if (fly) return;
  if (story) storyEnd(); peekClose(); photoEnd(); closePlace();
  game = { i: 0, st: null }; document.documentElement.classList.add('game'); fsToggle(true);
  $('mHud').hidden = false; $('quest').hidden = true;
  const next = M.findIndex(m => !gsave.done[m.id]);
  mStart(i ?? (next < 0 ? 0 : next));
}
function gameEnd() {
  if (!game) return; mClear(); game = null;
  document.documentElement.classList.remove('game'); fsToggle(false);
  $('mHud').hidden = true; $('mList').hidden = true; $('mCard').hidden = true; if (!story) $('quest').hidden = false;
  for (const id of ['droneBtn', 'rideBtn']) $(id)?.classList.remove('m-glow'); joy.x = joy.y = 0;
  if (gameTodSet && env.tod) envSet('tod', null); gameTodSet = false;
}
function mClear() {
  const st = game && game.st; if (!st) return;
  if (st.target && st.target.mTarget) { delete st.target.mTarget; st.target.pause = 0; st.target.still = false; st.target.help = 0; }
  game.st = null;
}
function mStart(i) {
  mClear(); $('mCard').hidden = true; $('mList').hidden = true;
  const m = M[i]; game.i = i;
  if (people[0].ride) rideToggle();
  if (drone) { people.splice(people.indexOf(drone), 1); drone = null; droneUi(); }
  if (scene !== m.sc) setScene(m.sc);
  const tod = m.tod || null; if (env.tod !== tod && (m.tod || game.tod)) envSet('tod', tod); game.tod = !!m.tod; if (m.tod) gameTodSet = true;
  const me = people[0], st = { m, t0: time, done: false, failed: false, got: 0 };
  if (m.type === 'train') { st.steps = trainSteps(); st.k = 0; st.walked = 0; st.ran = 0; st.lx = me.x; st.lz = me.z; }
  if (m.type === 'reach' || m.type === 'drive' || m.type === 'drone') st.at = m.at();
  if (m.type === 'drive') { const r = S.rides && S.rides[0]; st.ride = r; }
  if (m.type === 'collect') { st.items = []; for (let k = 0; k < m.n; k++) { const p = far(90 + k * 40, 200 + k * 50); st.items.push({ x: p.x, z: p.z, ph: Math.random() * 6 }); } }
  if (m.type === 'deliver') { const t = farthestPerson(); t.mTarget = 1; t.still = true; t.pause = 1e9; st.target = t; }
  if (m.type === 'sos') {
    let t = null; for (const p of people) if (!p.me && !p.relay && dist(p, me) > 220 && dist(p, me) < 480) { t = p; break; } t = t || farthestPerson();
    t.mTarget = 1; t.still = true; t.pause = 1e9; t.help = 1e9; st.target = t; ring(t.x, t.z, RED, 60);
  }
  if (m.time) { // the time limit follows the route this time round: straight-line distance at a brisk pace, plus slack
    const run = me.sp * 2, legs = [];
    if (m.type === 'collect') { let a = me, left = st.items.slice(); while (left.length) { left.sort((p, q) => dist(a, p) - dist(a, q)); legs.push(dist(a, left[0]) / run); a = left.shift(); } }
    if (m.type === 'drive' && st.ride) legs.push(dist(me, st.ride) / run, dist(st.ride, st.at) / (RIDE[st.ride.t] || 140));
    if (m.type === 'sos') { const r = S.rides && S.rides[0]; legs.push(r && r.t === 'boat' ? dist(me, r) / run + dist(r, st.target) / RIDE.boat : dist(me, st.target) / run); }
    const need = legs.reduce((a, b) => a + b, 0);
    st.limit = Math.round(clamp(need * 3 + 30, 40, 120)); // room for looking around, turning and a wrong turn
  }
  game.st = st; hudRender(); sr(T('g').m[m.id][0] + '. ' + document.querySelector('#mHud .m-brief').textContent); tone(523, .12, 'triangle', .05); tone(659, .12, 'triangle', .05, .12); tone(784, .2, 'triangle', .05, .24);
}
function mTime() { const st = game.st; return st.m.time ? Math.max(0, (st.limit || st.m.time) - (time - st.t0)) : null; }
function gameTick() {
  const st = game && game.st; if (!st || st.done || st.failed) return;
  const me = people[0], m = st.m;
  if (m.time && mTime() <= 0) { st.failed = true; mEnd(false); return; }
  if (m.type === 'train') {
    const stp = st.steps[st.k]; let ok = false;
    st.walked += Math.hypot(me.x - st.lx, me.z - st.lz); st.lx = me.x; st.lz = me.z;
    if (me.running) st.ran += 1 / 60;
    if (stp === 'walk') ok = st.walked > 60;
    if (stp === 'run') ok = st.ran > 1;
    if (stp === 'jump') ok = !!me.jump;
    if (stp === 'ride') ok = !!me.ride;
    if (stp === 'drone') ok = !!drone;
    if (ok) { st.k++; tone(660 + st.k * 90, .12, 'triangle', .05); buzz(15); hudRender(); if (st.k < st.steps.length) sr(T('g').stepDone(st.k, st.steps.length, T('g').steps[st.steps[st.k]][TOUCH ? 1 : 0])); if (st.k >= st.steps.length) mEnd(true); }
  }
  if (m.type === 'reach' && dist(me, st.at) < 26) mEnd(true);
  if (m.type === 'drive' && me.ride && dist(me, st.at) < 34) mEnd(true);
  if (m.type === 'drone' && drone && Math.hypot(drone.x - st.at.x, drone.z - st.at.z) < 40) mEnd(true);
  if (m.type === 'sos' && dist(me, st.target) < 22) { st.target.help = 0; say(st.target, T('g').thanks, CREAM, 3); mEnd(true); }
  if (m.type === 'collect') for (const it of st.items) if (!it.got && Math.hypot(me.x - it.x, me.z - it.z) < 16) { it.got = 1; st.got++; tone(880 + st.got * 80, .1, 'sine', .05); buzz(12); ring(it.x, it.z, ACC, 20, .6); hudRender(); sr(T('g').items[m.item] + ` ${st.got}/${m.n}`); if (st.got >= m.n) mEnd(true); }
  if (time - (st.hudAt || 0) > .25) { st.hudAt = time; hudTimer(); }
}
function gameEvt(kind, a, b) {
  const st = game && game.st; if (!st || st.done || st.failed) return;
  if (kind === 'delivered' && st.m.type === 'train' && st.steps[st.k] === 'send') { st.k++; hudRender(); mEnd(true); }
  if (kind === 'delivered' && st.m.type === 'deliver' && a === st.target) {
    if (st.m.hops && b < st.m.hops) { say(people[0], T('g').fewHops(b, st.m.hops), CREAM, 3.5); return; }
    st.hops = b; mEnd(true);
  }
  if (kind === 'walkie' && st.m.type === 'walkie') { if (a >= st.m.n) mEnd(true); else say(people[0], T('g').heardOnly(a, st.m.n), CREAM, 3); }
  if (kind === 'ride') hudRender();
}
function mEnd(win) {
  const st = game.st, m = st.m, g = T('g'), secs = Math.round(time - st.t0);
  st.done = win; st.failed = !win;
  let xp = 0;
  if (win) {
    xp = 100 + (m.time ? Math.round(mTime() * 2) : Math.max(0, 60 - secs) * 2);
    const first = !gsave.done[m.id]; st.best = !first && secs < gsave.done[m.id]; if (first) gsave.xp += xp; gsave.done[m.id] = Math.min(gsave.done[m.id] || 1e9, secs); gstore();
    tone(523, .15, 'triangle', .06); tone(659, .15, 'triangle', .06, .15); tone(784, .15, 'triangle', .06, .3); tone(1047, .4, 'triangle', .06, .45); buzz([30, 40, 30, 40, 60]);
    ring(people[0].x, people[0].z, ACC, RANGE, 1.2, 'flash');
    const n = Object.keys(gsave.done).length; if (n >= 3) award('agent'); if (n >= M.length) award('legend');
    if (!first) xp = 0;
  } else { tone(300, .2, 'triangle', .05); tone(220, .35, 'triangle', .05, .2); }
  const c = $('mCard'); c.textContent = ''; c.hidden = false;
  const k = document.createElement('small'); k.textContent = win ? g.ok : g.fail;
  const h = document.createElement('b'); h.textContent = g.m[m.id][0];
  const p = document.createElement('p'); p.textContent = win ? g.okLine(secs, xp, gsave.xp) : g.failLine;
  if (win && st.best) p.textContent += ' ' + g.newBest;
  if (win && game.beat && game.beat.id === m.id) p.textContent += ' ' + (secs <= game.beat.t ? g.beatOk(game.beat.t) : g.beatNo(game.beat.t));
  const real = document.createElement('p'); real.className = 'm-real'; real.textContent = win ? g.real[m.type] : '';
  const row = document.createElement('div'); row.className = 'm-row';
  const nxt = M.findIndex((q, i) => i > game.i && !gsave.done[q.id]), ni = nxt >= 0 ? nxt : M.findIndex(q => !gsave.done[q.id]);
  const mk = (label, fn, pri) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (pri ? ' pri' : ''); b.textContent = label; b.onclick = fn; row.appendChild(b); return b; };
  if (win && ni >= 0) mk(g.next, () => mStart(ni), true); else if (win) p.textContent += ' ' + g.allDone;
  mk(win ? g.again : g.retry, () => mStart(game.i), !win);
  if (win) { const sb = mk(g.share, () => mShare(m, secs, sb)); }
  const nDone = Object.keys(gsave.done).length;
  if (win && (nDone === 1 || nDone === 3 || nDone % 5 === 0)) { const ga = document.createElement('p'); ga.className = 'm-app'; ga.textContent = g.appLine; c.append(ga); }
  if (win) mk(g.getApp, () => { gameEnd(); goGet(); });
  mk(g.list, () => listOpen());
  const ga = c.querySelector('.m-app'); c.append(k, h, p); if (win) c.append(real); if (ga) c.append(ga); c.append(row); hudRender(); sr(k.textContent + '. ' + h.textContent + '. ' + p.textContent); setTimeout(() => row.querySelector('button')?.focus({ preventScroll: true }), 50);
}
/** Scroll to "Get the app". The tour sections change height as they come into view, so keep going until it is really on screen. */
function goGet(n = 0) {
  const el = $('get'); if (!el) return;
  el.scrollIntoView({ block: 'start' }); const top = el.getBoundingClientRect().top;
  if (n < 8 && Math.abs(top) > 40) setTimeout(() => goGet(n + 1), 250); else el.querySelector('h2')?.focus?.({ preventScroll: true });
}
function sr(text) { const el = $('mSay'); if (!el) return; el.textContent = ''; setTimeout(() => { el.textContent = text; }, 60); }
function mShare(m, secs, btn) {
  const g = T('g'), url = new URL(`m/${m.id}.html?t=${secs}`, location.origin + location.pathname.replace(/[^/]*$/, '')).href, text = g.shareT(g.m[m.id][0], secs);
  if (navigator.share) navigator.share({ title: 'Hopping Chat', text, url }).catch(() => {});
  else navigator.clipboard?.writeText(text + ' ' + url).then(() => { btn.textContent = g.copied; });
}
function hudRender() {
  const box = $('mHud'); if (!box || !game || !game.st) return; const st = game.st, m = st.m, g = T('g'), me = people[0];
  box.textContent = '';
  const top = document.createElement('div'); top.className = 'm-top';
  const k = document.createElement('small'); k.textContent = g.k(game.i + 1, M.length, gsave.xp);
  const x = document.createElement('button'); x.type = 'button'; x.className = 'm-x'; x.textContent = g.exit; x.onclick = gameEnd;
  top.append(k, x);
  const h = document.createElement('b'); h.textContent = g.m[m.id][0];
  const p = document.createElement('p'); p.className = 'm-brief';
  let brief = g.m[m.id][1]; if (st.target) brief = brief.replace('{name}', st.target.name);
  if (m.type === 'drive' && !me.ride) brief += ' ' + g.findRide(g.rides[(st.ride || {}).t] || '');
  p.textContent = brief;
  let list = null;
  if (m.type === 'train') {
    list = document.createElement('ol'); list.className = 'm-steps';
    st.steps.forEach((k, j) => { const li = document.createElement('li'); li.className = j < st.k ? 'ok' : j === st.k ? 'on' : ''; li.textContent = g.steps[k][TOUCH ? 1 : 0]; list.appendChild(li); });
  }
  const meta = document.createElement('div'); meta.className = 'm-meta'; const tm = document.createElement('span'); tm.id = 'mTimer'; meta.appendChild(tm);
  if (game.beat && game.beat.id === m.id) { const c = document.createElement('span'); c.textContent = g.beat(game.beat.t); meta.appendChild(c); }
  else if (gsave.done[m.id]) { const c = document.createElement('span'); c.className = 'm-best'; c.textContent = g.best(gsave.done[m.id]); meta.appendChild(c); }
  if (m.type === 'collect') { const c = document.createElement('span'); c.textContent = g.items[m.item] + ` ${st.got}/${m.n}`; meta.appendChild(c); }
  const lb = document.createElement('button'); lb.type = 'button'; lb.className = 'm-list-b'; lb.textContent = g.list; lb.onclick = listOpen; meta.appendChild(lb);
  box.append(top, h, p); if (list) box.append(list); box.append(meta); hudTimer();
  for (const id of ['droneBtn', 'rideBtn']) $(id)?.classList.toggle('m-glow', m.type === 'train' && st.steps[st.k] === (id === 'droneBtn' ? 'drone' : 'ride'));
}
function hudTimer() { const el = $('mTimer'); if (!el || !game || !game.st) return; const t = mTime(); const v = t == null ? time - game.st.t0 : t; el.textContent = `⏱ ${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`; el.classList.toggle('low', t != null && t < 10); }
function listOpen() {
  const box = $('mList'), g = T('g'); box.textContent = ''; box.hidden = false;
  const top = document.createElement('div'); top.className = 'm-top'; const k = document.createElement('small'); k.textContent = g.listK(Object.keys(gsave.done).length, M.length, gsave.xp);
  const x = document.createElement('button'); x.type = 'button'; x.className = 'm-x'; x.textContent = '✕'; x.setAttribute('aria-label', g.close); x.onclick = () => { box.hidden = true; }; top.append(k, x);
  const ul = document.createElement('div'); ul.className = 'm-grid';
  M.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'm-it' + (gsave.done[m.id] ? ' ok' : '') + (game && game.i === i ? ' on' : '');
    const t = document.createElement('b'); t.textContent = (gsave.done[m.id] ? '✓ ' : '') + g.m[m.id][0]; const sm = document.createElement('small'); sm.textContent = T('scn')[m.sc] + (gsave.done[m.id] ? ` · ${gsave.done[m.id]} s` : '');
    b.append(t, sm); b.onclick = () => { if (!game) gameStart(i); else mStart(i); }; ul.appendChild(b); });
  box.append(top, ul);
  setTimeout(() => (ul.querySelector('.m-it.on') || ul.querySelector('.m-it'))?.focus({ preventScroll: true }), 40);
}
function gameDraw(me) {
  const st = game.st; if (!st) return; const m = st.m, g = T('g');
  if (st.at && !(m.type === 'drive' && !me.ride)) beacon(st.at.x, st.at.z, m.type === 'drone' ? g.droneHere : g.here, ACC);
  if (m.type === 'drive' && !me.ride && st.ride) beacon(st.ride.x, st.ride.z, g.rides[st.ride.t], '#2E7D32');
  if (m.type === 'train' && st.steps[st.k] === 'ride' && S.rides && S.rides[0]) beacon(S.rides[0].x, S.rides[0].z, g.rides[S.rides[0].t], '#2E7D32');
  if (st.target) beacon(st.target.x, st.target.z, st.target.name, m.type === 'sos' ? RED : PINK, true);
  if (m.type === 'collect') for (const it of st.items) if (!it.got) {
    const y = PH * .5 + (reduce ? 0 : Math.sin(time * 3 + it.ph) * 2), v = P(it.x, y, it.z); if (!v) continue; const s = Math.max(.6, v.s * PH / 13);
    cx.save(); cx.shadowColor = ACC; cx.shadowBlur = 14;
    if (m.item === 'bank') { cx.fillStyle = '#1C2016'; rr(v.x - 5 * s, v.y - 8 * s, 10 * s, 16 * s, 2 * s); cx.fill(); cx.fillStyle = '#7CFC9A'; cx.fillRect(v.x - 3 * s, v.y - 1 * s, 6 * s, 7 * s); cx.fillStyle = '#1C2016'; cx.fillRect(v.x - 2 * s, v.y - 10 * s, 4 * s, 2 * s); }
    else { cx.fillStyle = '#FF7A1A'; cx.beginPath(); cx.moveTo(v.x - 7 * s, v.y - 8 * s); cx.lineTo(v.x - 2 * s, v.y - 8 * s); cx.lineTo(v.x, v.y - 5 * s); cx.lineTo(v.x + 2 * s, v.y - 8 * s); cx.lineTo(v.x + 7 * s, v.y - 8 * s); cx.lineTo(v.x + 7 * s, v.y + 8 * s); cx.lineTo(v.x - 7 * s, v.y + 8 * s); cx.closePath(); cx.fill(); cx.fillStyle = '#ECE9DC'; cx.fillRect(v.x - 7 * s, v.y + 1 * s, 14 * s, 2 * s); }
    cx.restore();
    if (v.d < 700) beam(it.x, it.z, 'rgba(255,122,26,', 60);
  }
}
/** A light column on the spot, and a label that sits on the screen edge when the spot is behind you. */
function beam(x, z, rgba, h = 140) {
  const a = P(x, 0, z), b = P(x, h, z); if (!a || !b) return; const w = Math.max(3, 9 * a.s * PH / 13);
  const gr = cx.createLinearGradient(0, a.y, 0, b.y); gr.addColorStop(0, rgba + '.55)'); gr.addColorStop(1, rgba + '0)');
  cx.fillStyle = gr; cx.beginPath(); cx.moveTo(a.x - w, a.y); cx.lineTo(a.x + w, a.y); cx.lineTo(b.x + w * .4, b.y); cx.lineTo(b.x - w * .4, b.y); cx.closePath(); cx.fill();
}
function beacon(x, z, label, col, person) {
  const me = people[0], md = Math.round(Math.hypot(x - me.x, z - me.z)), text = `${label} · ${md} ${T('m')}`;
  if (!person) beam(x, z, col === ACC ? 'rgba(255,122,26,' : col === RED ? 'rgba(229,35,47,' : 'rgba(46,125,50,');
  const v = P(x, PH * (person ? 1.6 : 2.2), z);
  if (v && v.x > 50 && v.x < W - 50 && v.y > 70 && v.y < H - 60) { pill(v.x, v.y - 8 * U, text, col, '#fff', 12.5); return; }
  const dx = x - me.x, dz = z - me.z, fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
  const sx = dx * RT.x + dz * RT.z, sy = -(dx * fx + dz * fz), a = Math.atan2(sy, sx);
  const k = Math.min((W / 2 - 90) / Math.abs(Math.cos(a) || 1e-6), (H * .34) / Math.abs(Math.sin(a) || 1e-6));
  pill(W / 2 + Math.cos(a) * k, H * .55 + Math.sin(a) * k, (Math.cos(a) < 0 ? '◀ ' : '') + text + (Math.cos(a) >= 0 ? ' ▶' : ''), col, '#fff', 12.5);
}
$('playBtn')?.addEventListener('click', () => gameStart());

/* ================= minimap: turns with you; click (or N) for the whole map ================= */
const mini = $('wmap'), mcx = mini && mini.getContext('2d'); let bigMap = false, miniT = 0;
function mapTargets() {
  const out = [], st = game && game.st, me = people[0];
  if (st && !st.done) {
    const m = st.m;
    if (st.at && !(m.type === 'drive' && !me.ride)) out.push([st.at.x, st.at.z, ACC]);
    if (st.target) out.push([st.target.x, st.target.z, m.type === 'sos' ? RED : PINK]);
    if (st.items) for (const it of st.items) if (!it.got) out.push([it.x, it.z, ACC, 1]);
    if ((m.type === 'drive' && !me.ride && st.ride) || (m.type === 'train' && st.steps[st.k] === 'ride' && S.rides)) { const r = st.ride || S.rides[0]; out.push([r.x, r.z, '#2E7D32']); }
  }
  if (story && story.m) out.push([story.m.x, story.m.z, PINK]);
  return out;
}
function miniDraw(dt) {
  if (!mini || !mini.offsetWidth) return;
  miniT -= dt; if (miniT > 0) return; miniT = 1 / 24;
  const d = Math.min(dpr, 2), w = Math.round(mini.offsetWidth * d), h = Math.round(mini.offsetHeight * d);
  if (mini.width !== w || mini.height !== h) { mini.width = w; mini.height = h; }
  const c = mcx, me = people[0], big = bigMap, R = Math.min(w, h) / 2, X0 = w / 2, Y0 = h / 2;
  const span = big ? S.size * 1.15 : 320, k = (R - (big ? 18 * d : 4 * d)) / span;
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), ox = big ? 0 : me.x, oz = big ? 0 : me.z;
  // north-up for the big map, your view-up for the small one
  const T2 = big ? (x, z) => [X0 + (x - ox) * k, Y0 + (z - oz) * k] : (x, z) => { const dx = x - ox, dz = z - oz; return [X0 + (dx * RT.x + dz * RT.z) * k, Y0 - (dx * fx + dz * fz) * k]; };
  const poly = (pts, fill, stroke) => { c.beginPath(); pts.forEach(([x, z], i) => { const [a, b] = T2(x, z); i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.stroke(); } };
  c.clearRect(0, 0, w, h); c.save();
  c.beginPath(); if (big) { c.roundRect(0, 0, w, h, 18 * d); } else c.arc(X0, Y0, R, 0, 7); c.clip();
  c.fillStyle = '#20241A'; c.fillRect(0, 0, w, h);                                                                  // outside the world
  const G = S.water || (scene === 'desert' ? '#B98B56' : scene === 'beach' ? '#C9B387' : scene === 'trek' ? '#5E6B3C' : scene === 'mela' ? '#8A6A45' : scene === 'stadium' ? '#3F6B35' : '#4A4A44');
  const Z = S.size;
  if (S.round) { const [a, b] = T2(0, 0); c.beginPath(); c.arc(a, b, Z * k, 0, 7); c.fillStyle = G; c.fill(); }
  else poly([[-Z, -Z], [Z, -Z], [Z, Z], [-Z, Z]], G);
  if (S.shore != null) poly([[-Z, -Z], [Z, -Z], [Z, S.shore], [-Z, S.shore]], S.sea || '#2E5E78');                     // the sea
  if (S.hills) for (const q of S.hills) { const pts = []; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, ex = Math.cos(t) * q.rx, ez = Math.sin(t) * q.rz; pts.push([q.x + ex * q.ca - ez * q.sa, q.z + ex * q.sa + ez * q.ca]); } poly(pts, 'rgba(120,92,56,.75)', 'rgba(236,233,220,.25)'); }
  for (const b of S.solids) poly([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], S.water ? 'rgba(210,200,180,.8)' : 'rgba(18,20,16,.6)');
  // your range, the route to your goal, then the things on it
  const [mx, my] = T2(me.x, me.z), sc = Math.max(1, d) * (big ? 1.6 : 1);
  c.setLineDash([4 * d, 4 * d]); c.strokeStyle = 'rgba(255,122,26,.7)'; c.lineWidth = 1.2 * d; c.beginPath(); c.arc(mx, my, RANGE * k, 0, 7); c.stroke();
  const tg = mapTargets();
  if (tg.length) { const t0 = tg.filter(t => !t[3])[0] || tg.reduce((a, b) => Math.hypot(a[0] - me.x, a[1] - me.z) < Math.hypot(b[0] - me.x, b[1] - me.z) ? a : b);
    const [tx, ty] = T2(t0[0], t0[1]); c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = (big ? 3 : 2.2) * d; c.setLineDash([4 * d, 5 * d]); c.beginPath(); c.moveTo(mx, my); c.lineTo(tx, ty); c.stroke(); }
  c.setLineDash([]);
  for (const pl of S.places) { const [a, b] = T2(pl.x, pl.z); c.fillStyle = pl.c; c.beginPath(); c.arc(a, b, 4.2 * sc, 0, 7); c.fill(); c.strokeStyle = '#F6EFE3'; c.lineWidth = 1.4 * d; c.stroke();
    if (big) { // label pushed outwards from the middle so neighbours don't collide
      const ang = Math.atan2(pl.z, pl.x), lx = a + Math.cos(ang) * 16 * d, ly = b + Math.sin(ang) * 14 * d, txt = T('places')[pl.id];
      c.font = `600 ${10.5 * d}px "Space Grotesk",Mukta,sans-serif`; c.textAlign = Math.cos(ang) > .35 ? 'left' : Math.cos(ang) < -.35 ? 'right' : 'center'; c.textBaseline = 'middle';
      const tw = c.measureText(txt).width, bx = c.textAlign === 'left' ? lx : c.textAlign === 'right' ? lx - tw : lx - tw / 2;
      c.fillStyle = 'rgba(20,23,15,.78)'; c.beginPath(); c.roundRect(bx - 4 * d, ly - 8 * d, tw + 8 * d, 16 * d, 8 * d); c.fill(); c.fillStyle = '#F6EFE3'; c.fillText(txt, lx, ly); } }
  if (S.rides) for (const r of S.rides) if (r !== me.ride) { const [a, b] = T2(r.x, r.z); c.fillStyle = '#7CD67A'; c.fillRect(a - 3.5 * sc, b - 3.5 * sc, 7 * sc, 7 * sc); c.strokeStyle = '#14170F'; c.lineWidth = d; c.strokeRect(a - 3.5 * sc, b - 3.5 * sc, 7 * sc, 7 * sc); }
  for (const p of people) { if (p.me) continue; const [a, b] = T2(p.x, p.z);
    if (p.drone) { c.fillStyle = ACC; c.fillRect(a - 3 * sc, b - .8 * sc, 6 * sc, 1.6 * sc); c.fillRect(a - .8 * sc, b - 3 * sc, 1.6 * sc, 6 * sc); continue; }
    c.fillStyle = p.relay ? ACC : p.help > time ? RED : p.inMesh ? '#FFB067' : 'rgba(236,233,220,.75)'; c.beginPath(); c.arc(a, b, (p.relay ? 2.6 : 1.9) * sc, 0, 7); c.fill(); }
  const pulse = reduce ? 1 : .75 + Math.sin(time * 5) * .25;
  for (const [x, z, col, small] of tg) { let [a, b] = T2(x, z); const dx = a - X0, dy = b - Y0, m = Math.hypot(dx, dy), lim = (big ? Math.min(w, h) / 2 : R) - 9 * d;
    const out = !big && m > lim; if (out) { a = X0 + dx / m * lim; b = Y0 + dy / m * lim; }
    c.fillStyle = col; c.beginPath(); c.arc(a, b, (small ? 3 : 5.2) * sc * (out ? 1 : pulse), 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5 * d; c.stroke();
    if (out) { const ang = Math.atan2(dy, dx); c.save(); c.translate(a, b); c.rotate(ang); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(9 * d, 0); c.lineTo(4 * d, -3.5 * d); c.lineTo(4 * d, 3.5 * d); c.fill(); c.restore(); } }
  // you: an arrow
  c.save(); c.translate(mx, my); c.rotate(big ? -cam.yaw : 0); // the arrow points the way you look
  c.fillStyle = '#FF7A1A'; c.strokeStyle = '#fff'; c.lineWidth = 1.6 * d; c.beginPath(); c.moveTo(0, -8 * d); c.lineTo(5.5 * d, 6 * d); c.lineTo(0, 3 * d); c.lineTo(-5.5 * d, 6 * d); c.closePath(); c.fill(); c.stroke(); c.restore();
  // which way is north
  const nn = big ? [X0, 16 * d] : (() => { const sx = -RT.z, sy = fz, m = Math.hypot(sx, sy) || 1; return [X0 + sx / m * (R - 11 * d), Y0 + sy / m * (R - 11 * d)]; })();
  c.font = `700 ${10 * d}px "Space Grotesk",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(20,23,15,.8)'; c.beginPath(); c.arc(nn[0], nn[1], 7.5 * d, 0, 7); c.fill(); c.fillStyle = '#F6EFE3'; c.fillText('N', nn[0], nn[1] + .5 * d);
  if (big) { // the key, wrapped to fit
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `600 ${11 * d}px "Space Grotesk",Mukta,sans-serif`;
    const lines = []; let cur = ''; for (const part of T('g').mapHelp.split(' · ')) { const t = cur ? cur + ' · ' + part : part; if (c.measureText(t).width > w - 28 * d && cur) { lines.push(cur); cur = part; } else cur = t; } lines.push(cur);
    c.fillStyle = 'rgba(20,23,15,.85)'; c.fillRect(0, h - (lines.length * 15 + 14) * d, w, (lines.length * 15 + 14) * d);
    c.fillStyle = '#F6EFE3'; lines.forEach((l, i) => c.fillText(l, 14 * d, h - (lines.length - i - 1) * 15 * d - 12 * d)); }
  c.restore();
}
function mapToggle(on = !bigMap) { bigMap = on; mini?.classList.toggle('big', on); miniT = 0; mini?.setAttribute('aria-expanded', String(on)); }
mini?.addEventListener('click', () => mapToggle());
mini?.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); mapToggle(); } });
{ // on-screen stick: drag inside the circle; push to the edge to run
  const pad = $('joy'), knob = pad && pad.firstElementChild; let id = null;
  const set = e => { const r = pad.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    joy.x = Math.abs(x) < .15 ? 0 : x; joy.y = Math.abs(y) < .15 ? 0 : y; keys.run = m > .92; knob.style.transform = `translate(${x * R * .55}px, ${y * R * .55}px)`; };
  const end = () => { id = null; joy.x = joy.y = 0; keys.run = false; knob.style.transform = ''; };
  pad?.addEventListener('pointerdown', e => { id = e.pointerId; pad.setPointerCapture(id); set(e); e.preventDefault(); });
  pad?.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
  pad?.addEventListener('pointerup', end); pad?.addEventListener('pointercancel', end);
  $('jumpBtn')?.addEventListener('click', () => jump());
}
$('playTool')?.addEventListener('click', () => game ? gameEnd() : gameStart());
function jump() {
  const me = people[0]; if (me.jump || fly) return;
  me.jump = time; me.jy = 0; tone(330, .08, 'triangle', .04); tone(495, .08, 'triangle', .03, .05);
}
function dropPhone() {
  if (fly) return;
  const me = people[0], n = people.filter(p => p.relay).length;
  if (n >= RELAYS) { say(me, T('dropNo'), CREAM, 2.4); tone(220, .18, 'triangle', .05); return; }
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), side = (n - 1) * 7, at = { x: me.x + fx * 9 + RT.x * side, z: me.z + fz * 9 + RT.z * side }; keepIn(at);
  people.push({ relay: 1, x: at.x, z: at.z, tx: at.x, tz: at.z, name: T('relayN'), col: ACC, skin: '#000', hair: '#000', ph: 0, dir: 1, sp: 0, pause: 1e9, help: 0, still: true });
  ring(at.x, at.z, ACC, RANGE, 1, 'flash'); tone(520, .08, 'sine', .05); tone(780, .1, 'sine', .04, .08); buzz(20);
  say(me, T('dropped')(RELAYS - n - 1), CREAM, 2.6);
}
function pickUp(p) { people.splice(people.indexOf(p), 1); tone(780, .08, 'sine', .04); tone(520, .1, 'sine', .04, .08); say(people[0], T('picked'), CREAM, 1.8); }
$('dropBtn')?.addEventListener('click', dropPhone);
function setView(v) {
  cam.view = v; try { localStorage.setItem('hc-view', v); } catch (e) { /* private mode */ }
  if (v === 'fpp') { cam.fpitch = .04; cam.zoom = 1; } viewUi(); tone(v === 'fpp' ? 660 : 440, .06, 'sine', .04);
}
function viewUi() {
  const b = $('viewBtn'); if (!b) return; const t = T('view');
  b.textContent = cam.view === 'fpp' ? t.fpp : t.tpp; b.setAttribute('aria-pressed', String(cam.view === 'fpp'));
  b.setAttribute('aria-label', cam.view === 'fpp' ? t.toT : t.toF); b.title = b.getAttribute('aria-label') + ' (C)';
}
$('viewBtn')?.addEventListener('click', () => setView(cam.view === 'fpp' ? 'tpp' : 'fpp'));
viewUi();
function peekOpen(p) {
  peek = { p }; hover = p; tone(880, .05, 'sine', .04); buzz(15);
  $('quest').hidden = true; const box = $('peek'); box.hidden = false; peekRender();
}
function peekClose() { if (!peek) return; peek = null; hover = null; $('peek').hidden = true; if (!story) $('quest').hidden = false; }
function peekRender() {
  const box = $('peek'); if (!peek || !box) return; const p = peek.p, t = T('pk');
  box.textContent = '';
  const top = document.createElement('div'); top.className = 'st-top'; const k = document.createElement('small'); k.textContent = t.k;
  const x = document.createElement('button'); x.type = 'button'; x.className = 'st-x'; x.textContent = '✕'; x.setAttribute('aria-label', t.close); x.onclick = peekClose; top.append(k, x);
  const h = document.createElement('b'); h.textContent = t.t(p.name);
  const ul = document.createElement('ul'); ul.className = 'pk-l'; peek.ul = ul;
  const c = document.createElement('canvas'); c.className = 'st-radar'; c.width = 300; c.height = 300; c.setAttribute('role', 'img'); c.setAttribute('aria-label', t.t(p.name)); peek.radar = c;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'st-b'; b.textContent = t.send; b.onclick = () => send(p);
  box.append(top, h, ul, c, b); peekLines();
}
function peekLines() {
  const p = peek.p, t = T('pk'), n = people.filter(q => q !== p && link(q, p)).length, path = pathTo(p);
  const lines = [t.hears(n), path ? t.hops(path.length - 1) : t.out, path ? t.route(path.map(q => q.me ? T('you') : q.name).join(' → ')) : t.walk];
  const key = lines.join('|'); if (peek.key === key) return; peek.key = key;
  peek.ul.textContent = ''; lines.forEach(l => { const li = document.createElement('li'); li.textContent = l; peek.ul.appendChild(li); });
}
function peekDraw() {
  const p = peek.p; if (!people.includes(p)) { peekClose(); return; }
  hover = p; if (time - (peek.at || 0) > .3) { peek.at = time; peekLines(); }
  const c = peek.radar; if (!c || !c.isConnected) return;
  const g = c.getContext('2d'), w = c.width, R = w / 2 - 10, SC = R / (RANGE * 2.5), fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
  const at = q => { const dx = q.x - p.x, dz = q.z - p.z; return [(dx * RT.x + dz * RT.z) * SC, -(dx * fx + dz * fz) * SC]; };
  g.clearRect(0, 0, w, w); g.save(); g.translate(w / 2, w / 2);
  g.fillStyle = '#10140E'; g.beginPath(); g.arc(0, 0, R + 8, 0, 7); g.fill();
  g.fillStyle = 'rgba(236,233,220,.06)'; g.beginPath(); g.arc(0, 0, RANGE * SC, 0, 7); g.fill();
  g.strokeStyle = 'rgba(236,233,220,.4)'; g.setLineDash([5, 6]); g.beginPath(); g.arc(0, 0, RANGE * SC, 0, 7); g.stroke(); g.setLineDash([]);
  const path = pathTo(p);
  if (path) { g.strokeStyle = ACC; g.lineWidth = 3; g.beginPath(); path.forEach((q, i) => { const [x, y] = at(q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  for (const q of people) {
    if (q === p) continue; const [x, y] = at(q); if (Math.hypot(x, y) > R) continue;
    g.fillStyle = q.me ? ACC : link(q, p) ? '#ECE9DC' : 'rgba(236,233,220,.3)';
    g.beginPath(); g.arc(x, y, q.me ? 8 : q.relay ? 4 : 5, 0, 7); g.fill();
    if (q.me) { g.fillStyle = '#FFB067'; g.font = '700 20px "Space Grotesk",Mukta,sans-serif'; g.textAlign = 'center'; g.fillText(T('you'), x, y - 14); }
  }
  g.fillStyle = '#9A6ACE'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
  g.restore();
}
cv.addEventListener('pointermove', e => {
  const p = pt(e);
  if (down && down.id === e.pointerId) {
    const dx = p.x - down.x, dy = p.y - down.y;
    if (!dragged && Math.hypot(dx, dy) > 8) { dragged = true; hint = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } }
    if (dragged) {
      cam.uyaw = down.yaw - dx * .005;
      if (fpp()) cam.fpitch = clamp(down.fpitch + dy * .003, -.35, .7);
      else if (e.pointerType === 'mouse' || photo) cam.upitch = clamp(down.pitch + dy * .003, photo ? .03 : .14, photo ? 1.3 : .95);
      cv.style.cursor = 'grabbing'; return;
    }
  }
  if (e.pointerType === 'mouse') { hover = hit(p.x, p.y); cv.style.cursor = hover ? 'pointer' : 'grab'; }
});
function hitPlace(px, py) {
  for (const p of S.places) { const v = P(p.x, 8, p.z); if (v && Math.hypot(px - v.x, py - v.y) < Math.max(22, 12 * v.s)) return p; }
  return null;
}
cv.addEventListener('pointerup', e => {
  const was = down; down = null; cv.style.cursor = 'grab';
  if (!was || dragged) return;
  const p = pt(e), h = hit(p.x, p.y);
  if (peekFired) { peekFired = false; return; }
  if (drone && drone.ctl) { const g = ground(p.x, p.y); if (g) { const t = { x: g.x, z: g.z }; keepIn(t); drone.goal = t; ring(t.x, t.z, 'rgba(255,122,26,.8)', 14, .5); } return; }
  if (h && h.drone) { droneToggle(); return; }
  if (h && h.relay) { pickUp(h); return; }
  if (h) { send(h); return; }
  const pl = hitPlace(p.x, p.y);
  if (pl) { if (near === pl) openPlace(pl.id); else walkTo(pl.id); return; }
  const g = ground(p.x, p.y); if (!g) return;
  const me = people[0]; const t = { x: g.x, z: g.z }; keepIn(t);
  if (drone && drone.ctl) { drone.goal = t; ring(t.x, t.z, 'rgba(255,122,26,.8)', 14, .5); return; }
  if (me.ride) { me.ride.goal = t; ring(t.x, t.z, 'rgba(255,122,26,.8)', 14, .5); return; }
  me.tx = t.x; me.tz = t.z; goTo = null;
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
function setScene(id) {
  if (scene === id) return;
  if (story) storyEnd();
  photoEnd(); drone = null; droneUi(); shownRide = undefined;
  peekClose();
  scene = id;
  document.querySelectorAll('.w-scenes button').forEach(x => { const on = x.dataset.scene === id; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  closePlace(); S = build(scene); if (R3) R3.build(S); populate(); ambient(); introDone = false; intro(); renderPlaces(); seenScene(); todChip(); envUi(); storyLabel();
}
document.querySelectorAll('.w-scenes button').forEach(b => b.addEventListener('click', () => setScene(b.dataset.scene)));
function seenScene() {
  let v = []; try { v = JSON.parse(localStorage.getItem('hc-scenes') || '[]'); } catch (e) { v = []; }
  if (!v.includes(scene)) { v.push(scene); try { localStorage.setItem('hc-scenes', JSON.stringify(v)); } catch (e) { /* private mode */ } }
  if (v.length >= 7) award('explorer');
}
function todChip() {
  const c = $('wTod'); if (!c) return;
  c.hidden = scene !== 'trek'; c.textContent = env.tod ? T('tod')[env.tod].split(' · ')[0] : T('tod')[CLOCK];
}

/* ---------- story: find Akshu at the mela ---------- */
let story = null; queueMicrotask(storyLabel);
const PINK = '#E4407A';
function storyStart() {
  if (fly) return;
  populate();
  if (story) storyEnd();
  const me = people[0];
  // Akshu: the person furthest along the mesh, so the message has to hop
  const { d } = bfs(); let m = null, best = -1;
  for (const [p, h] of d) { if (p.me) continue; const sc = h * 1000 + dist(p, me); if (sc > best && dist(p, me) > RANGE * 1.6) { best = sc; m = p; } }
  if (!m) for (const p of people) if (!p.me && (!m || dist(p, me) > dist(m, me))) m = p;
  m.prev = [m.name, m.g]; m.name = ST().who; m.g = 'f'; m.meera = 1; m.still = true; m.pause = 1e9; m.col = PINK; m.help = 0;
  story = { step: 0, t0: time, m, hops: 0 };
  $('quest').hidden = true; $('story').hidden = false; storyRender();
  $('storyBtn')?.setAttribute('aria-pressed', 'true'); if ($('storyBtn')) $('storyBtn').textContent = ST().btnStop;
}
function storyEnd() {
  if (!story) return;
  if (story.m) { if (story.m.prev) { [story.m.name, story.m.g] = story.m.prev; story.m.prev = null; } story.m.meera = 0; story.m.pause = 2; story.m.still = false; }
  story = null; $('story').hidden = true; $('quest').hidden = false;
  $('storyBtn')?.setAttribute('aria-pressed', 'false'); if ($('storyBtn')) $('storyBtn').textContent = ST().btn;
}
function storyReached(hops) {
  if (!story || story.step !== 0) return;
  story.hops = hops; story.step = 1;
  later(.4, () => { if (story) say(story.m, ST().reply, PINK, 3.6); });
  storyRender();
}
function storyWin() {
  const st = story, secs = Math.max(1, Math.round(time - st.t0));
  st.step = 3; st.secs = secs;
  const me = people[0];
  st.m.tx = st.m.x; st.m.tz = st.m.z; say(st.m, ST().found, PINK, 4); st.m.act = 'Wave'; st.m.actUntil = time + 4;
  for (let i = 0; i < 4; i++) later(i * .15, () => { ring(me.x, me.z, PINK, 30 + i * 22, 1); ring(st.m.x, st.m.z, ACC, 20 + i * 16, 1); });
  tone(660, .12, 'sine', .06); tone(880, .12, 'sine', .06, .12); tone(1320, .2, 'sine', .05, .24); buzz([40, 60, 40, 60, 120]);
  award('hero'); if (secs < 30) award('speedy');
  storyRender();
}
function storyRender() {
  const box = $('story'); if (!box || !story) return;
  const t = ST();
  box.textContent = '';
  const top = document.createElement('div'); top.className = 'st-top';
  const k = document.createElement('small'); k.textContent = story.step < 3 ? `${t.k} ${story.step + 1}/3` : `${t.k} ✓`;
  const x = document.createElement('button'); x.type = 'button'; x.className = 'st-x'; x.textContent = '✕'; x.setAttribute('aria-label', t.stop); x.onclick = storyEnd;
  top.append(k, x);
  const h = document.createElement('b'); h.textContent = t.t;
  const p = document.createElement('p'); p.textContent = story.step < 3 ? t.s[story.step] : t.win(story.secs, story.hops);
  box.append(top, h, p);
  if (story.step === 0) { const b = document.createElement('button'); b.type = 'button'; b.className = 'st-b ghost'; b.textContent = t.send; b.onclick = () => send(story.m); box.appendChild(b); }
  if (story.step === 1) { const b = document.createElement('button'); b.type = 'button'; b.className = 'st-b'; b.textContent = t.radar; b.onclick = () => { story.step = 2; storyRender(); }; box.appendChild(b); setTimeout(() => b.focus({ preventScroll: true }), 50); }
  if (story.step === 2) { const c = document.createElement('canvas'); c.className = 'st-radar'; c.width = 300; c.height = 300; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Radar'); box.appendChild(c); story.radar = c; }
  if (story.step === 3) {
    const row = document.createElement('div'); row.className = 'st-row';
    const a = document.createElement('button'); a.type = 'button'; a.className = 'st-b'; a.textContent = t.again; a.onclick = storyStart;
    const s = document.createElement('button'); s.type = 'button'; s.className = 'st-b ghost'; s.textContent = t.share; s.onclick = () => storyShare(s);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'st-b ghost'; b.textContent = t.back; b.onclick = storyEnd;
    row.append(a, s, b); box.appendChild(row);
  }
}
function storyShare(btn) {
  const t = ST(), url = location.origin + location.pathname + '?story=' + scene, text = t.shareT(story.secs, story.hops);
  if (navigator.share) navigator.share({ title: 'Hopping Chat', text, url }).catch(() => {});
  else navigator.clipboard?.writeText(text + ' ' + url).then(() => { btn.textContent = t.copied; });
}
function storyDraw(me, d) {
  const m = story.m, t = ST(), md = Math.round(dist(me, m));
  // a pin over Akshu, always
  const v = P(m.x, PH * 1.55, m.z), label = '📍 ' + (story.step >= 2 ? t.away(md) : m.name);
  if (v && v.x > 40 && v.x < W - 40 && v.y > 60 && v.y < H - 40) pill(v.x, v.y - 10 * U, label, PINK, '#fff', 12.5);
  else {
    // off screen: a marker on the edge, pointing her way
    const dx = m.x - me.x, dz = m.z - me.z, fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    const sx = dx * RT.x + dz * RT.z, sy = -(dx * fx + dz * fz), a = Math.atan2(sy, sx);
    const cx0 = W / 2, cy0 = H * .55, k = Math.min((W / 2 - 70) / Math.abs(Math.cos(a) || 1e-6), (H * .35) / Math.abs(Math.sin(a) || 1e-6));
    const x = cx0 + Math.cos(a) * k, y = cy0 + Math.sin(a) * k;
    pill(x, y, (Math.cos(a) < 0 ? '◀ ' : '') + label + (Math.cos(a) >= 0 ? ' ▶' : ''), PINK, '#fff', 12.5);
  }
  if (story.step === 2) {
    // an arrow on the ground pointing to her
    const dx = m.x - me.x, dz = m.z - me.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, px = -uz, pz = ux;
    const pulse = reduce ? 0 : Math.sin(time * 5) * 2;
    const at = (a, s) => P(me.x + ux * a + px * s, .3, me.z + uz * a + pz * s);
    const q = [at(10 + pulse, -2.2), at(24 + pulse, -2.2), at(24 + pulse, -5.5), at(34 + pulse, 0), at(24 + pulse, 5.5), at(24 + pulse, 2.2), at(10 + pulse, 2.2)];
    if (q.every(Boolean)) { cx.fillStyle = 'rgba(228,64,122,.9)'; cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; pathOf(q, true); cx.fill(); cx.stroke(); }
    radarDraw(me, d);
  }
}
function radarDraw(me, d) {
  const c = story.radar; if (!c || !c.isConnected) return;
  const g = c.getContext('2d'), w = c.width, R = w / 2 - 10, SC = R / (RANGE * 3);
  g.clearRect(0, 0, w, w); g.save(); g.translate(w / 2, w / 2);
  g.fillStyle = '#10140E'; g.beginPath(); g.arc(0, 0, R + 8, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,122,26,.35)'; g.lineWidth = 1.5;
  for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(0, 0, RANGE * i * SC, 0, 7); g.stroke(); }
  if (!reduce) { const a = time * 2; const gr = g.createConicGradient ? g.createConicGradient(a, 0, 0) : null; if (gr) { gr.addColorStop(0, 'rgba(255,122,26,.28)'); gr.addColorStop(.12, 'rgba(255,122,26,0)'); gr.addColorStop(1, 'rgba(255,122,26,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); } }
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
  for (const p of people) {
    if (p.me) continue;
    const dx = p.x - me.x, dz = p.z - me.z, rx = (dx * RT.x + dz * RT.z) * SC, ry = -(dx * fx + dz * fz) * SC;
    const far = Math.hypot(rx, ry) > R; if (far && !p.meera) continue;
    const k = far ? R / Math.hypot(rx, ry) : 1;
    g.fillStyle = p.meera ? PINK : d.has(p) ? '#FF7A1A' : 'rgba(236,233,220,.35)';
    g.beginPath(); g.arc(rx * k, ry * k, p.meera ? 9 : 5, 0, 7); g.fill();
    if (p.meera) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
  }
  g.fillStyle = '#FFF4E8'; g.beginPath(); g.moveTo(0, -9); g.lineTo(7, 7); g.lineTo(0, 3); g.lineTo(-7, 7); g.closePath(); g.fill();
  g.restore();
  g.fillStyle = '#ECE9DC'; g.font = '600 20px "Space Grotesk",Mukta,sans-serif'; g.textAlign = 'center';
  const h = d.get(story.m);
  g.fillText(`${Math.round(dist(me, story.m))} ${T('m')}${h ? ` · ${h} ${lang() === 'hi' ? 'हॉप' : 'hops'}` : ''}`, w / 2, w - 4);
}
$('storyBtn')?.addEventListener('click', () => { if (story) storyEnd(); else storyStart(); });
function envSet(k, v) {
  env[k] = v; const keepPeople = people;
  S = build(scene); if (R3) R3.build(S); people = keepPeople; ambient(); todChip(); envUi();
}
function envUi() {
  const box = $('envPop'); if (!box) return; const t = T('env');
  box.textContent = '';
  const row = (label, k, opts, note) => {
    const g = document.createElement('div'); g.className = 'env-row'; const l = document.createElement('small'); l.textContent = label; g.appendChild(l);
    if (note) { const n = document.createElement('p'); n.textContent = note; g.appendChild(n); box.appendChild(g); return; }
    const seg = document.createElement('div'); seg.className = 'env-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', label);
    opts.forEach(([v, name]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', String(env[k] === v)); b.onclick = () => envSet(k, v); seg.appendChild(b); });
    g.appendChild(seg); box.appendChild(g);
  };
  row(t.time, 'tod', [[null, scene === 'trek' ? t.clock : t.auto], ['day', t.day], ['dusk', t.dusk], ['night', t.night]], TIMED.includes(scene) ? null : t.fixed);
  row(t.wx, 'wx', [[null, t.auto], ['clear', t.clear], ['rain', t.rain], ['storm', t.storm]]);
}
$('envBtn')?.addEventListener('click', () => { const b = $('envBtn'), box = $('envPop'), open = box.hidden; box.hidden = !open; b.setAttribute('aria-expanded', String(open)); if (open) envUi(); });
document.addEventListener('pointerdown', e => { const box = $('envPop'); if (box && !box.hidden && !e.target.closest('#envPop,#envBtn')) { box.hidden = true; $('envBtn').setAttribute('aria-expanded', 'false'); } });
$('storyTool')?.addEventListener('click', () => { if (story) storyEnd(); else storyStart(); });

/* ---------- places: each part of the site is somewhere in the world ---------- */
let openId = null, holder = null, shownNear = null;
function openPlace(id) {
  const sec = document.getElementById(id), box = $('place'); if (!sec || !box) return;
  if (openId) closePlace();
  holder = document.createComment('place'); sec.before(holder); $('placeBody').appendChild(sec);
  sec.querySelectorAll('.rv').forEach(x => x.classList.add('in')); sec.classList.add('in');
  $('placeT').textContent = T('places')[id]; box.hidden = false; openId = id; keys = {}; walkieEnd();
  document.body.style.overflow = 'hidden'; $('placeX').focus();
  tone(880, .08, 'sine', .05); complete('visit');
}
function closePlace() {
  if (!openId) return;
  const sec = $('placeBody').firstElementChild; if (sec && holder) holder.replaceWith(sec);
  holder = null; openId = null; $('place').hidden = true; document.body.style.overflow = '';
  $('wOpen')?.focus({ preventScroll: true });
}
function walkTo(id) {
  const pl = S.places.find(p => p.id === id), me = people[0]; if (!pl) return;
  if (game) return;
  if (Math.hypot(pl.x - me.x, pl.z - me.z) < 34) { openPlace(id); return; }
  const dx = me.x - pl.x, dz = me.z - pl.z, m = Math.hypot(dx, dz) || 1;
  me.tx = pl.x + dx / m * 18; me.tz = pl.z + dz / m * 18; goTo = id;
}
function placeButton() {
  if (near === shownNear) return; shownNear = near;
  const b = $('wOpen'); if (!b) return;
  if (near) { b.textContent = T('open')(T('places')[near.id]); b.hidden = false; } else b.hidden = true;
}
function renderPlaces() {
  const box = $('wPlaces'); if (!box) return; box.textContent = '';
  for (const p of (S ? S.places : [])) {
    const b = document.createElement('button'); b.type = 'button';
    const dot = document.createElement('i'); dot.style.background = p.c; b.append(dot, T('places')[p.id]);
    b.addEventListener('click', () => { box.hidden = true; $('mapBtn')?.setAttribute('aria-expanded', 'false'); walkTo(p.id); });
    box.appendChild(b);
  }
  const t = $('mapBtn'); if (t) t.setAttribute('aria-label', T('placesT'));
}
$('wOpen')?.addEventListener('click', () => { if (near) openPlace(near.id); });
$('placeX')?.addEventListener('click', closePlace);
$('place')?.addEventListener('click', e => {
  if (e.target.id === 'place') { closePlace(); return; }
  const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) closePlace(); // in-page links: close, then let the page scroll
});
// realistic 3D on or off (remembered on this device)
$('q3d')?.addEventListener('click', () => {
  try { if (R3 && window.__world3d) { localStorage.setItem('hc-3d', 'off'); window.__world3d.stop(); } else { localStorage.setItem('hc-3d', 'on'); location.reload(); } } catch (e) { /* private mode */ }
});
$('mapBtn')?.addEventListener('click', e => { const box = $('wPlaces'); box.hidden = !box.hidden; e.currentTarget.setAttribute('aria-expanded', String(!box.hidden)); });

/* ---------- labels that follow the page language ---------- */
let statText = '', statAt = 0;
function stats() {
  const { d } = bfs(); const h = Math.max(0, ...d.values());
  statText = T('stats')(people.length, d.size - 1, h);
  const el = $('wStats'); if (el && el.textContent !== statText) el.textContent = statText;
}
document.addEventListener('hc-lang', () => { renderQuest(); stats(); renderPlaces(); shownNear = undefined; if (openId) $('placeT').textContent = T('places')[openId]; });

/* ---------- loop ---------- */
function intro() {
  // after a moment, send one message on its own so visitors see the idea
  later(1.4, () => { if (!introDone && !packets.length) { introDone = true; const { d } = bfs(); let best = null, bd = 0; for (const [p, h] of d) if (h > bd) { bd = h; best = p; } if (best) packets.push({ path: pathTo(best), i: 0, t: 0, kind: 'msg' }); } });
}
function frame(ts) {
  let dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  // schedule the next frame first, so one bad frame can never freeze the world
  requestAnimationFrame(frame);
  if (visible && !document.hidden) {
    // while people read the page below, the world behind runs at half rate to save battery
    if (fly) { frame.acc = (frame.acc || 0) + dt; if (frame.acc < 1 / 32) return; dt = Math.min(.08, frame.acc); frame.acc = 0; }
    try {
      time += dt; update(dt); draw(dt); if (game) gameTick(); rideUi(); engineTick(); if (drone && time - (drone.tipAt || 0) > .25) { drone.tipAt = time; droneUi(); }
      if (time - statAt > .25) { statAt = time; stats(); }
    } catch (err) {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.shadowBlur = 0; cx.setLineDash([]);
      if (!frame.warned) { frame.warned = 1; console.warn('Hopping Valley: skipped a frame', err); }
    }
  }
}
new IntersectionObserver(es => { for (const e of es) { visible = e.isIntersecting; active = e.intersectionRatio > .5; } }, { threshold: [0, .5, 1] }).observe(cv);
addEventListener('resize', resize);
S = build(scene); resize(); populate(); camSet(); renderQuest(); stats(); intro(); renderPlaces(); seenScene(); todChip();
{ const h = new Date().getHours(); if (h >= 22 || h < 5) setTimeout(() => award('owl'), 2500); }
{ const q = new URLSearchParams(location.search), id = q.get('m'), i = M.findIndex(m => m.id === id), t = parseInt(q.get('t'), 10);
  if (i >= 0) setTimeout(() => { gameStart(i); if (t > 0 && t < 3600) { game.beat = { id, t }; hudRender(); } }, 900); }
{ const q = new URLSearchParams(location.search).get('story'); if (q) setTimeout(() => { if (q !== 'meera' && q !== scene && ['trek', 'mela', 'city', 'flood', 'beach', 'desert', 'stadium'].includes(q)) setScene(q); storyStart(); }, 900); }
document.addEventListener('hc-lang', () => { mini?.setAttribute('aria-label', T('g').mapL); envUi(); viewUi(); photoUi(); if (game) { hudRender(); if (!$('mList').hidden) listOpen(); } shownRide = undefined; fsUi(); droneUi(); if (peek) peekRender();
  todChip(); if (story) { story.m.name = ST().who; storyRender(); } storyLabel(); });
cv.style.cursor = 'grab';
requestAnimationFrame(frame);

// for automated checks
// the 3D renderer reads the world through this
window.__hcWorld = {
  gh: (x, z) => hgt(x, z), los: (a, b) => los(a, b),
  get photo() { return !!photo; },
  get view() { return fpp() ? 'fpp' : 'tpp'; },
  get S() { return S; }, get scene() { return scene; }, get people() { return people; }, get rings() { return rings; }, get hover() { return hover; },
  get time() { return time; }, get flash() { return flash; }, get C() { return C; }, get FW() { return FW; }, get UP() { return UP; },
  get F() { return F; }, get CY() { return CY; }, get W() { return W; }, get H() { return H; }, get PH() { return PH; }, get dpr() { return dpr; }, get walkie() { return walkie; },
  get near() { return near; }, cam, RANGE, reduce, canvas: cv, P,
  boom() { if (soundOn && visible) { tone(70 + Math.random() * 40, .5, 'sine', .05); tone(900 + Math.random() * 600, .25, 'triangle', .012, .05); } },
  plug(r) { R3 = r; if (r) { r.build(S); r.resize(W, H, dpr); } $('q3d')?.setAttribute('aria-pressed', String(!!r)); },
};
document.dispatchEvent(new Event('hc-world'));
/** The page below the world calls this as you scroll: you walk to the place for that section. */
function setFly(id) {
  if (reduce) id = null;
  if (id === fly) return;
  fly = id; keys = {};
  if (!id) return;
  walkieEnd();
  const pl = S.places.find(p => p.id === id), me = people[0]; if (!pl) return;
  const a = Math.atan2(me.x - pl.x, me.z - pl.z), t = { x: pl.x + Math.sin(a) * 24, z: pl.z + Math.cos(a) * 24 }; keepIn(t);
  me.tx = t.x; me.tz = t.z; goTo = null; flyAt = time + 1.2;
}
window.__world = { fly: setFly, get flying() { return fly; }, get people() { return people; }, get done() { return [...done]; }, get places() { return S.places; }, get near() { return near; }, openPlace, closePlace, walkTo, cam, send, sos, postcard, storyStart, storyEnd, get story() { return story; }, setScene, jump, gameStart, gameEnd, mStart, get game() { return game; }, get M() { return M; }, rideToggle, droneToggle, get drone() { return drone; }, get gsave() { return gsave; }, photoStart, photoEnd, get photo() { return photo; }, setView, get view() { return cam.view; }, dropPhone, peekOpen, peekClose, envSet, get env() { return env; }, sendFarthest, walkieStart, walkieEnd, setTime: t => { time = t; }, hover: p => { hover = p; } };
})();
