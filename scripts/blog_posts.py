"""Blog posts. Links are written from the site root (build_blog.py fixes them up).

Keep claims to what the app really does: about 100 m between two phones outdoors,
Bluetooth on every phone plus a faster Wi-Fi link between Android phones,
end-to-end encryption, no servers, no account. No invented numbers or quotes.
"""

POSTS = [
{
'slug': 'send-messages-without-internet',
'title': 'How to send messages without internet or a SIM card',
'desc': 'No signal, no data, no SIM? Your phone can still reach the people around you. Here is how offline messaging works and how to set it up before you need it.',
'tag': 'Guide', 'date': '2026-12-15', 'nice': '15 December 2026',
'related': ['how-mesh-networks-work', 'bluetooth-range-explained', 'trekking-with-no-network'],
'body': '''
    <p>Most chat apps need a path to a server somewhere: through a mobile tower or a Wi-Fi router, then over the internet. Take away the tower and the router, and the message has nowhere to go, even if the person you are writing to is standing fifty metres away.</p>
    <p>But every smartphone already carries radios that can talk to other phones directly. Bluetooth is the one almost everyone has switched on. Offline messaging apps use those radios to send messages from phone to phone, with no network in between.</p>

    <h2>When you actually need it</h2>
    <ul>
      <li><strong>Treks and hikes</strong>, where the trail leaves the last tower behind within an hour.</li>
      <li><strong>Big crowds</strong>: melas, concerts, stadiums and pilgrimages, where thousands of phones share the same few towers and messages crawl or fail.</li>
      <li><strong>Power cuts, floods and storms</strong>, when towers lose power or get damaged and the network goes quiet across a whole area.</li>
      <li><strong>Travel</strong>: a basement, a ship, a remote village, a country where your SIM does not work.</li>
      <li><strong>Saving money</strong>: talking to the group across the campsite without using data or a recharge.</li>
    </ul>

    <h2>The three ways phones talk without a network</h2>
    <h3>1. Bluetooth</h3>
    <p>Bluetooth Low Energy is built into every modern phone and uses very little battery. Outdoors, with a clear view, two phones can usually reach each other at around 100 metres. Walls, crowds and rain bring that down. It is slower than Wi-Fi, but more than fast enough for text, location and short voice clips.</p>
    <h3>2. Wi-Fi Direct</h3>
    <p>Android phones can also open a direct Wi-Fi link to each other, with no router involved. It is much faster than Bluetooth, which helps with photos and voice. Apps such as Hopping Chat use it between Android phones when it is available and fall back to Bluetooth otherwise.</p>
    <h3>3. Mesh: phones passing messages on</h3>
    <p>On its own, a direct link only reaches the people near you. A <a href="blog/how-mesh-networks-work.html">mesh network</a> fixes that: every phone running the app also carries messages for others. If Akshu is 100 m away and Rohan is 100 m beyond her, your message can hop through Akshu's phone to reach Rohan. More people in between means more reach.</p>

    <h2>How to set it up (before you lose signal)</h2>
    <ol>
      <li><strong>Install the app while you still can.</strong> Offline apps need to be on the phone before you go off-grid. With Hopping Chat, a friend who already has it can also share the app with you offline, over Bluetooth or Quick Share.</li>
      <li><strong>Get everyone in your group on it.</strong> A mesh is only as good as the phones in it. One person cannot form a network alone.</li>
      <li><strong>Allow Bluetooth and nearby devices.</strong> Android asks for permission to find nearby devices; location is often needed for Bluetooth scanning. Say yes, or phones will not see each other.</li>
      <li><strong>Send a test message at home.</strong> Turn on airplane mode, switch Bluetooth back on, and check that you can reach each other.</li>
      <li><strong>Carry a power bank.</strong> Mesh apps are light on battery, but a long day off-grid drains any phone.</li>
    </ol>

    <h2>What offline messaging cannot do</h2>
    <p>It is worth being honest about the limits. An offline mesh reaches people <em>near you</em>, and people near them. It cannot reach someone in another city unless there is a chain of phones all the way there. It is not a replacement for emergency services: if you can get any signal at all, call 112. And messages travel only while phones in between are on and in range, so in an empty valley you may need to walk towards your group before a message gets through.</p>

    <h2>What Hopping Chat adds</h2>
    <p><a href="index.html">Hopping Chat</a> is built for exactly these moments. Chats and groups are end-to-end encrypted, with no account and no servers: everything stays on the phones. There is a <a href="index.html#features">walkie-talkie</a> on channels 1 to 9, an SOS that sends your location to everyone nearby with a siren, a radar of who is in range, a map and direction finder that work with no download, and an offline first-aid guide. It works in English and Hindi.</p>
''',
'faq': [
    ('Can I send a message with no internet and no SIM?', 'Yes, to people nearby. Apps like Hopping Chat use Bluetooth and Wi-Fi Direct to send messages from phone to phone, and every phone in between passes them on.'),
    ('How far does an offline message go?', 'About 100 metres between two phones outdoors, less indoors. With a mesh, each phone in between adds roughly that much again.'),
    ('Does offline messaging work on airplane mode?', 'Yes, as long as you turn Bluetooth (and Wi-Fi on Android) back on after switching airplane mode on.'),
],
},
{
'slug': 'how-mesh-networks-work',
'title': 'What is a mesh network? How phones pass messages for each other',
'desc': 'A mesh network turns every phone into a tiny relay. Here is how messages find their way across a crowd, what a hop is, and why more people means more reach.',
'tag': 'Explainer', 'date': '2026-12-15', 'nice': '15 December 2026',
'related': ['send-messages-without-internet', 'bluetooth-range-explained', 'mela-festival-crowds'],
'body': '''
    <p>A normal mobile network is a star: every phone talks to a tower, and the tower does the rest. If the tower goes, everything around it goes too.</p>
    <p>A mesh network has no centre. Every phone talks to the phones near it, and each one is willing to pass messages on for others. There is no single point that can fail, and nothing to switch on: the network is simply the people who are there.</p>

    <h2>Hops, explained</h2>
    <p>A <strong>hop</strong> is one jump from one phone to the next. If your friend is right next to you, your message reaches them in one hop. If they are across a field and someone is standing in the middle, the message takes two hops: you to the middle person, then on to your friend.</p>
    <p>You do not have to know who is in between, and they do not have to do anything. Their phone receives the message, sees that it is for someone else, and passes it on. On the <a href="index.html">Hopping Chat home page</a> you can walk around a little 3D world and watch this happen, with the distance shown on every link.</p>

    <h2>How a message finds its way</h2>
    <p>Every phone learns from the messages passing through it which neighbour is the best next step towards each person. When you send a message, it goes to that neighbour first. If no route is known yet, or that neighbour has walked away, the message spreads to all nearby phones, and the copy that arrives first wins. And if nobody is in range at all, the message waits: when a new phone comes near, the two compare what they are carrying and hand over what the other is missing.</p>
    <p>Two ideas keep this from turning into chaos:</p>
    <ul>
      <li><strong>A message is never sent twice by the same phone.</strong> Each one has an ID, and phones ignore copies they have already seen.</li>
      <li><strong>Messages have a limited number of hops.</strong> That stops a message from bouncing around a crowd forever.</li>
    </ul>

    <h2>Why more people means more reach</h2>
    <p>One phone reaches about 100 metres outdoors. Two phones in a line reach about 200. Ten people spread along a trail can carry a message the better part of a kilometre. You can try this with the <a href="index.html#reach">range calculator</a>: add people, spread them out, and watch where the chain breaks. The rule is simple: as long as no gap in the chain is longer than one phone's range, the message gets through.</p>

    <h2>Is it private if strangers carry my messages?</h2>
    <p>It should be, and in Hopping Chat it is. Messages are end-to-end encrypted before they leave your phone. The phones that carry them see scrambled data they cannot read; only the person you wrote to can unlock it. There is no server, so there is no copy anywhere else either. The feature demo "Private by design" on the home page shows what a relay phone actually sees.</p>

    <h2>Where meshes shine, and where they do not</h2>
    <p>Meshes are at their best where there are many people close together and no reliable network: festivals, stadiums, campsites, treks with a group, and neighbourhoods during a power cut or flood. They struggle where people are few and far apart. If you are alone in a valley, there is no one to pass your message on, so it waits until someone comes back into range.</p>
''',
'faq': [
    ('What is a hop in a mesh network?', 'One jump from one phone to the next. A message to someone two phones away takes two hops.'),
    ('Do I need to do anything to relay messages for others?', 'No. If the app is running, your phone passes messages on automatically. It cannot read them; they are encrypted.'),
    ('Does relaying messages drain my battery?', 'Very little. Messages are small and Bluetooth Low Energy is designed to use as little power as possible.'),
],
},
{
'slug': 'bluetooth-range-explained',
'title': 'How far can phones talk over Bluetooth? Real-world range explained',
'desc': 'Spec sheets promise a lot. Here is what Bluetooth range between two phones looks like in a field, a street, a crowd and a building, and how a mesh stretches it.',
'tag': 'Explainer', 'date': '2026-12-15', 'nice': '15 December 2026',
'related': ['how-mesh-networks-work', 'send-messages-without-internet', 'trekking-with-no-network'],
'body': '''
    <p>Ask how far Bluetooth reaches and you will hear anything from 10 metres to a kilometre. Both numbers are true somewhere. Range depends far more on what is between the two phones than on the phones themselves.</p>

    <h2>A rough guide</h2>
    <ul>
      <li><strong>Open ground, clear line of sight</strong> (a field, a beach, a trail along a ridge): about <strong>100 metres</strong> between two phones, sometimes more.</li>
      <li><strong>A street or market</strong>, with people and stalls in the way: noticeably less, often half or less.</li>
      <li><strong>Through walls</strong>: one or two walls are usually fine; concrete and metal cut range sharply.</li>
      <li><strong>Pocket or bag</strong>: the human body absorbs these radio waves. A phone in a back pocket on the far side of you reaches less far than one in your hand.</li>
    </ul>
    <p>Hopping Chat plans around 100 metres outdoors, which is what the <a href="index.html#reach">range calculator</a> on the home page uses too.</p>

    <h2>Why water, bodies and walls matter</h2>
    <p>Bluetooth uses the 2.4 GHz band, the same as most Wi-Fi. Water absorbs it well, and people are mostly water. That is why a dense crowd shortens range, and why heavy rain does a little too. Metal reflects it, so buildings, vehicles and railings create shadows where the signal is weak.</p>

    <h2>How to get more range</h2>
    <ol>
      <li><strong>Hold the phone up and out of your pocket</strong> when you send something important.</li>
      <li><strong>Get higher.</strong> A step up, a rock, a first-floor window: height clears the bodies and obstacles in between.</li>
      <li><strong>Move into the open.</strong> Step out of the stall, the tent, the stairwell.</li>
      <li><strong>Use the people around you.</strong> In a mesh, every phone in between adds range. A friend standing halfway doubles it.</li>
    </ol>

    <h2>Bluetooth vs Wi-Fi Direct</h2>
    <p>Wi-Fi Direct, available between Android phones, usually reaches a little further than Bluetooth and is much faster, which matters for photos and voice. Bluetooth works on every phone and uses less battery. A good offline app uses both, and picks the best link for each pair of phones.</p>

    <h2>The real answer: range is a team sport</h2>
    <p>The single most effective way to increase range is not a better phone, it is more phones. With a mesh, ten people spread out every 80 metres cover around 800 metres together, and a message can still hop from one end to the other. That is the whole idea behind <a href="index.html">Hopping Chat</a>.</p>
''',
'faq': [
    ('What is the Bluetooth range between two phones?', 'Around 100 metres outdoors with a clear view. Indoors, in crowds or through walls it is shorter, sometimes much shorter.'),
    ('Does rain reduce Bluetooth range?', 'A little. Water absorbs 2.4 GHz signals, so heavy rain and dense crowds both shorten range.'),
    ('How can I reach someone further than Bluetooth range?', 'Use a mesh app. Every phone in between passes the message on, so the reach grows with the number of people.'),
],
},
{
'slug': 'trekking-with-no-network',
'title': 'Trekking with no network: how to keep your group together',
'desc': 'Many trails in the Himalaya and the Western Ghats lose signal within hours. A practical plan for staying in touch with your group, from the trailhead to the campsite.',
'tag': 'Outdoors', 'date': '2026-12-15', 'nice': '15 December 2026',
'related': ['bluetooth-range-explained', 'send-messages-without-internet', 'flood-cyclone-communication'],
'body': '''
    <p>Groups on a trek spread out. The fast walkers are a bend ahead, someone stops for photos, someone else is slow on the climb. On a trail with no network, a gap of a few hundred metres is enough to lose each other for an hour.</p>
    <p>Here is a simple plan that works with or without an app, and how an offline mesh app makes it easier.</p>

    <h2>Before you leave</h2>
    <ol>
      <li><strong>Install an offline chat app on every phone</strong> while you still have internet, and add each other. With Hopping Chat, someone who already has it can share the app with the others offline at the trailhead.</li>
      <li><strong>Download offline maps</strong> of the area.</li>
      <li><strong>Agree on a leader and a sweeper.</strong> The leader sets the pace at the front; the sweeper always walks last. Nobody walks behind the sweeper.</li>
      <li><strong>Pick regroup points</strong>: every junction, every stream crossing, every pass. The front waits there for the back.</li>
      <li><strong>Charge everything</strong>, and carry a power bank.</li>
    </ol>

    <h2>On the trail</h2>
    <ul>
      <li><strong>Keep the chain.</strong> A mesh works when no gap is longer than about 100 metres in open country, less in thick forest. If the group stretches out, someone in the middle keeps the link going.</li>
      <li><strong>Use the walkie-talkie for quick things.</strong> "Waiting at the bridge" is faster to say than to type. Hopping Chat's walkie has channels 1 to 9; pick one for the group.</li>
      <li><strong>Check in at each regroup point.</strong> A one-tap "I'm safe" lets everyone know you have made it without a long message.</li>
      <li><strong>Look at the radar.</strong> It shows who is in range and how many hops away. If someone drops off it, slow down.</li>
    </ul>

    <h2>If someone is lost or hurt</h2>
    <ol>
      <li>Stop. The group comes back together at the last regroup point.</li>
      <li>Send an SOS. In Hopping Chat, a long press sends your location to everyone in range, with a siren, and their phones pass it on.</li>
      <li>Use the direction finder: it points an arrow towards a friend's last known position, with no map download needed.</li>
      <li>Open the offline first-aid guide while you wait.</li>
      <li>Get to a ridge or open ground and try a call to 112 as well. Any bar of signal is worth trying.</li>
    </ol>

    <h2>What not to rely on</h2>
    <p>No phone app replaces a guide who knows the route, a whistle, a headlamp and a printed plan left with someone at home. Batteries die and phones break. A mesh app is a very good extra layer, not the only one.</p>
''',
'faq': [
    ('How do I stay in touch with my group on a trek with no signal?', 'Install an offline mesh chat app on every phone before you leave, keep the group within about 100 metres of each other in open country, and agree on regroup points.'),
    ('Can I send an SOS with no network on a trek?', 'With Hopping Chat, yes: SOS sends your location to everyone in range and their phones pass it on. Also try calling 112 from any spot with signal.'),
],
},
{
'slug': 'mela-festival-crowds',
'title': 'Lost at a mela? Staying in touch when crowds jam the network',
'desc': 'Big fairs, concerts and pilgrimages pack thousands of phones onto a few towers. Why messages fail in a crowd, and how to find your people anyway.',
'tag': 'Crowds', 'date': '2026-12-15', 'nice': '15 December 2026',
'related': ['how-mesh-networks-work', 'bluetooth-range-explained', 'send-messages-without-internet'],
'body': '''
    <p>You have full bars, the message says "sending…", and it never goes. Anyone who has been to a big mela, a cricket final or a festival knows this feeling. The network is there, it is just full.</p>

    <h2>Why the network fails in a crowd</h2>
    <p>A mobile tower can only serve so many phones at once. Networks are planned for normal days, not for a few hundred thousand people standing in one place. When everyone tries to call, post and send photos at the same time, the towers run out of room. Calls drop, messages queue, and data slows to nothing, even with full signal.</p>
    <p>Crowds are the opposite problem to a remote trek: there is too much demand rather than too little coverage. But the fix is the same.</p>

    <h2>Why a mesh loves a crowd</h2>
    <p>In a mesh, every phone in the crowd is a relay. The more people there are, the more paths a message can take. At a mela, the person you are looking for is rarely more than a few hops away. The crowd that jams the towers is exactly what makes a mesh strong.</p>

    <h2>A plan for the day</h2>
    <ol>
      <li><strong>Put everyone on the same offline app before you go</strong>, especially children and older family members.</li>
      <li><strong>Pick a meeting point you cannot miss</strong>: the Ferris wheel, a named gate, a particular stall. Say it out loud to everyone.</li>
      <li><strong>Make a group chat for the day</strong>, so one message reaches everyone.</li>
      <li><strong>Use the walkie for short updates</strong>: "at the chai stall", "coming to the gate".</li>
      <li><strong>If someone is missing</strong>, check the radar for them, send a message, and go to the meeting point. If you cannot find a child, tell the nearest police or help booth at once.</li>
    </ol>

    <h2>Tips that help in any crowd</h2>
    <ul>
      <li>Write your phone number on a card in a child's pocket.</li>
      <li>Take a photo of everyone in the morning, so you know what they are wearing.</li>
      <li>Keep your phone in your hand or a front pocket: bodies block the signal.</li>
      <li>Carry a small power bank; crowds mean a long day.</li>
    </ul>
    <p>Want to see it? The <a href="index.html">Hopping Chat home page</a> has a 3D mela scene with stalls, a Ferris wheel and a few dozen people. Send a message and watch it hop across the crowd.</p>
''',
'faq': [
    ('Why do messages fail at festivals even with full signal?', 'The towers are overloaded. Each tower can only serve so many phones at once, and big crowds use far more than the network was planned for.'),
    ('How can I find my family in a big crowd with no network?', 'Use an offline mesh app that everyone installed beforehand, agree on a meeting point, and use the radar or direction finder to see who is nearby.'),
],
},
{
'slug': 'flood-cyclone-communication',
'title': 'Floods and cyclones: staying in touch when the towers go down',
'desc': 'In a flood or cyclone the network often fails just when families need it most. How to prepare, how to use an offline mesh, and what it cannot replace.',
'tag': 'Safety', 'date': '2026-12-15', 'nice': '15 December 2026',
'related': ['send-messages-without-internet', 'how-mesh-networks-work', 'trekking-with-no-network'],
'body': '''
    <p>Mobile towers need power. In a flood or cyclone, the grid often goes first, backup batteries run down, and some towers are damaged outright. A whole neighbourhood can lose its network for hours or days, right when people most need to reach each other.</p>
    <p>An offline mesh cannot fix the towers, but it can keep a street, a colony or a relief camp talking.</p>

    <h2>Prepare before the season</h2>
    <ol>
      <li><strong>Install an offline chat app</strong> on every phone in the family, and on neighbours' phones too. A mesh gets stronger with every phone.</li>
      <li><strong>Make a neighbourhood group</strong> while you still have internet.</li>
      <li><strong>Keep power banks charged</strong>, and a solar charger if you can.</li>
      <li><strong>Agree on a family meeting point</strong> on high ground, and a second one in case the first is cut off.</li>
      <li><strong>Save emergency numbers</strong>, including 112, and follow official warnings from local authorities.</li>
    </ol>

    <h2>When the network goes down</h2>
    <ul>
      <li><strong>Check in with one tap.</strong> Hopping Chat's "I'm safe" tells everyone in range that you are OK, and their phones carry it on.</li>
      <li><strong>Use SOS only for real emergencies.</strong> It sends your exact location to everyone nearby with a siren. Keep the app open until help arrives.</li>
      <li><strong>Use the Board</strong> for notices everyone nearby should see: where drinking water is, which road is flooded, where the relief camp is.</li>
      <li><strong>Save battery</strong>: lower the brightness, close other apps, keep Bluetooth on.</li>
      <li><strong>Keep trying 112.</strong> Networks often come back in patches. Any signal is worth a call.</li>
    </ul>

    <h2>Why more phones help so much</h2>
    <p>In a flooded area, people are often stuck in homes and on rooftops along the same streets. If enough of them run the same mesh app, messages can hop from house to house until they reach someone who can help, or a spot where the network still works. Each phone covers roughly 100 metres outdoors; a street of phones covers the whole street.</p>

    <h2>What a mesh app is not</h2>
    <p>It is not a replacement for emergency services, official warnings or evacuation orders. If the authorities tell you to move, move. Use the mesh to stay in touch with family and neighbours along the way, and to get word to help when the network cannot.</p>
    <p>You can see this on the <a href="index.html">home page</a>: switch the 3D world to the Flood or Cyclone scene, and watch messages hop between people wading through water when the tower is down.</p>
''',
'faq': [
    ('Why does the mobile network fail in a flood or cyclone?', 'Towers need power. When the grid fails and backup batteries run out, or towers are damaged, the network goes down across the area.'),
    ('Can I call 112 with an offline mesh app?', 'No. A mesh app reaches nearby phones, not the phone network. Keep trying 112 whenever you get any signal.'),
],
},
]
