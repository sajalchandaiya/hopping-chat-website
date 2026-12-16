"""Builds the pages made from a template, and (in CI) sitemap.xml:

- blog/ (English) and blog/hi/ (Hindi): an index and one page per post
- play.html (Build the chain) and plan.html (Trip planner)

Posts live in scripts/blog_posts.py and scripts/blog_posts_hi.py.
Run:  python3 scripts/build_blog.py
      python3 scripts/build_blog.py --sitemap _site/sitemap.xml   (CI, at deploy time)
Sitemap dates come from git: the last commit that touched each page's own files.
Pages reuse the head, nav and footer of privacy.html so the look stays the same.
CI rebuilds and fails if the committed pages differ.
"""
import datetime
import html
import subprocess
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
from blog_posts import POSTS  # noqa: E402
from blog_posts_hi import HI  # noqa: E402

URL = 'https://sajalchandaiya.github.io/hopping-chat-website/'
IMG = URL + 'assets/og-image.jpg'
ORG = {"@type": "Organization", "name": "Hopping Chat", "url": URL, "logo": URL + "assets/icon-512.png"}

tpl = (ROOT / 'privacy.html').read_text(encoding='utf-8')
HEAD = tpl[:tpl.index('<main')]
TAIL = tpl[tpl.index('</footer>') + len('</footer>'):]

UI = {
    'en': {'home': 'Home', 'blog': 'Blog', 'back': 'Back to home', 'priv': 'Privacy policy', 'cred': 'Credits', 'play': 'Play',
           'read': 'min read', 'quick': 'Quick answers', 'next': 'Read next', 'ctaB': 'Try Hopping Chat',
           'cta': 'Chat, walkie-talkie and SOS that hop from phone to phone, with no internet or SIM. Free, in English and Hindi.',
           'ctaL': 'How to get the app', 'foot': '© 2026 Hopping Chat · Nothing stored on servers',
           'bH': 'Talking when there is no signal', 'bK': 'Blog', 'other': 'हिंदी में पढ़ें',
           'bD': 'Guides to talking with no internet or signal: mesh networks, Bluetooth range, treks, festivals, floods and cyclones.'},
    'hi': {'home': 'होम', 'blog': 'ब्लॉग', 'back': 'होम पर लौटें', 'priv': 'प्राइवेसी पॉलिसी', 'cred': 'आभार', 'play': 'खेलें',
           'read': 'मिनट में पढ़ें', 'quick': 'झटपट जवाब', 'next': 'आगे पढ़ें', 'ctaB': 'Hopping Chat आज़माएँ',
           'cta': 'चैट, वॉकी-टॉकी और SOS जो एक फ़ोन से दूसरे फ़ोन तक हॉप करते हैं, बिना इंटरनेट या सिम के। मुफ़्त, अंग्रेज़ी और हिंदी में।',
           'ctaL': 'ऐप कैसे पाएँ', 'foot': '© 2026 Hopping Chat · सर्वर पर कुछ भी सेव नहीं',
           'bH': 'जब सिग्नल न हो तब बात करना', 'bK': 'ब्लॉग', 'other': 'Read in English',
           'bD': 'बिना इंटरनेट या सिग्नल बात करने की गाइड: मेश नेटवर्क, ब्लूटूथ रेंज, ट्रेक, मेले, बाढ़ और चक्रवात।'},
}


def rel(page, depth):
    """Template links are relative to the site root; move them down `depth` folders."""
    if not depth:
        return page
    return re.sub(r'(href|src)="(?!https?:|/|#|data:|mailto:)([^"]+)"', lambda m: f'{m[1]}="{"../" * depth}{m[2]}"', page)


def head(title, desc, path, kind='website', extra='', lang='en'):
    h = HEAD
    sub = [
        (r'<title>[^<]*</title>', f'<title>{html.escape(title)}</title>'),
        (r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{html.escape(desc)}">'),
        (r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{URL}{path}">'),
        (r'<meta property="og:type" content="[^"]*">', f'<meta property="og:type" content="{kind}">'),
        (r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{html.escape(title)}">'),
        (r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{html.escape(desc)}">'),
        (r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{URL}{path}">'),
        (r'<meta name="twitter:title" content="[^"]*">', f'<meta name="twitter:title" content="{html.escape(title)}">'),
        (r'<meta name="twitter:description" content="[^"]*">', f'<meta name="twitter:description" content="{html.escape(desc)}">'),
    ]
    for a, b in sub:
        h = re.sub(a, lambda _m, b=b: b, h)
    h = h.replace('<html lang="en"', f'<html lang="{lang}"')
    h = h.replace('  <link rel="stylesheet" href="styles.css">', extra + '  <link rel="stylesheet" href="styles.css">')
    if lang == 'hi':
        h = h.replace('>Back to home</a>', f'>{UI["hi"]["back"]}</a>')
    return h


def ld(obj):
    return '  <script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False) + '</script>\n'


def alt(en_path, hi_path):
    return (f'  <link rel="alternate" hreflang="en" href="{URL}{en_path}">\n'
            f'  <link rel="alternate" hreflang="hi" href="{URL}{hi_path}">\n'
            f'  <link rel="alternate" hreflang="x-default" href="{URL}{en_path}">\n')


def foot(lang='en'):
    u = UI[lang]
    b = 'blog/hi/index.html' if lang == 'hi' else 'blog/index.html'
    return (f'<footer class="w foot"><span>{u["foot"]}</span>'
            f'<span><a href="index.html">{u["home"]}</a> · <a href="{b}">{u["blog"]}</a> · <a href="play.html">{u["play"]}</a> · '
            f'<a href="privacy.html">{u["priv"]}</a> · <a href="credits.html">{u["cred"]}</a></span></footer>')


def words(s):
    return len(re.sub(r'<[^>]+>', ' ', s).split())


def mins(body):
    return max(2, round(words(body) / 200))


def localise_links(body):
    """In Hindi posts, links to other posts go to their Hindi versions."""
    return re.sub(r'href="blog/(?!hi/)([a-z0-9-]+\.html)"', r'href="blog/hi/\1"', body)


def post_page(p, lang, posts):
    u = UI[lang]
    base = 'blog/hi/' if lang == 'hi' else 'blog/'
    path = f"{base}{p['slug']}.html"
    en_path, hi_path = f"blog/{p['slug']}.html", f"blog/hi/{p['slug']}.html"
    data = [{
        "@context": "https://schema.org", "@type": "BlogPosting", "headline": p['title'], "description": p['desc'],
        "datePublished": p['date'], "dateModified": p['date'], "author": ORG, "publisher": ORG, "image": IMG,
        "mainEntityOfPage": URL + path, "inLanguage": lang,
    }, {
        "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": u['home'], "item": URL},
            {"@type": "ListItem", "position": 2, "name": u['blog'], "item": URL + base},
            {"@type": "ListItem", "position": 3, "name": p['title'], "item": URL + path}]}]
    if p.get('faq'):
        data.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p['faq']]})
    extra = f'  <meta property="article:published_time" content="{p["date"]}">\n' + alt(en_path, hi_path) + ''.join(ld(d) for d in data)
    faq = ''
    if p.get('faq'):
        faq = f'\n    <h2>{u["quick"]}</h2>\n' + '\n'.join(
            f'    <details class="bq"><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q, a in p['faq'])
    related = [r for r in posts if r['slug'] in p.get('related', [])][:3]
    rel_html = ''
    if related:
        rel_html = f'\n    <h2>{u["next"]}</h2>\n    <ul class="brel">\n' + '\n'.join(
            f'      <li><a href="{base}{r["slug"]}.html">{html.escape(r["title"])}</a></li>' for r in related) + '\n    </ul>'
    other = hi_path if lang == 'en' else en_path
    body = p['body'] if lang == 'en' else localise_links(p['body'])
    page = f'''<main id="main" class="prose post">
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">{u['home']}</a> › <a href="{base}index.html">{u['blog']}</a><a class="blang" href="{other}" hreflang="{'hi' if lang == 'en' else 'en'}" lang="{'hi' if lang == 'en' else 'en'}">{u['other']}</a></nav>
<div class="k">{html.escape(p['tag'])}</div>
    <h1>{html.escape(p['title'])}</h1>
    <p class="lead">{html.escape(p['desc'])}</p>
    <p class="upd"><time datetime="{p['date']}">{p['nice']}</time> · {mins(p['body'])} {u['read']}{'' if lang == 'hi' else ''}</p>
{body}{faq}
    <aside class="cta">
      <b>{u['ctaB']}</b>
      <span>{u['cta']}</span>
      <a class="nf-b" href="index.html#get">{u['ctaL']}</a>
    </aside>{rel_html}
  </main>
'''
    depth = path.count('/')
    out = rel(head(p['title'] + ' · Hopping Chat', p['desc'], path, 'article', extra, lang) + page + foot(lang) + TAIL, depth)
    (ROOT / path).write_text(out, encoding='utf-8')


def index_page(posts, lang):
    u = UI[lang]
    base = 'blog/hi/' if lang == 'hi' else 'blog/'
    cards = '\n'.join(f'''      <li class="bcard"><a href="{base}{p['slug']}.html">
        <span class="k">{html.escape(p['tag'])}</span>
        <b>{html.escape(p['title'])}</b>
        <span class="bd">{html.escape(p['desc'])}</span>
        <small><time datetime="{p['date']}">{p['nice']}</time> · {mins(p['body'])} {u['read']}</small>
      </a></li>''' for p in posts)
    data = {"@context": "https://schema.org", "@type": "Blog", "name": "Hopping Chat " + u['blog'], "description": u['bD'], "url": URL + base,
            "publisher": ORG, "inLanguage": lang,
            "blogPost": [{"@type": "BlogPosting", "headline": p['title'], "url": URL + f"{base}{p['slug']}.html", "datePublished": p['date']} for p in posts]}
    other = 'blog/index.html' if lang == 'hi' else 'blog/hi/index.html'
    body = f'''<main id="main" class="prose blog">
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">{u['home']}</a> › {u['blog']}<a class="blang" href="{other}" hreflang="{'en' if lang == 'hi' else 'hi'}" lang="{'en' if lang == 'hi' else 'hi'}">{u['other']}</a></nav>
<div class="k">{u['bK']}</div>
    <h1>{u['bH']}</h1>
    <p class="lead">{u['bD']}</p>
    <ul class="bgrid">
{cards}
    </ul>
  </main>
'''
    path = base
    depth = base.count('/')
    out = rel(head(f"{u['blog']} · Hopping Chat", u['bD'], path, 'website', alt('blog/', 'blog/hi/') + ld(data), lang) + body + foot(lang) + TAIL, depth)
    (ROOT / base / 'index.html').write_text(out, encoding='utf-8')


TOGGLE = '<div class="tg" role="group" aria-label="Language"><button data-lang="en">EN</button><button data-lang="hi">हिं</button></div>\n  '

PLAY = '''<main id="main" class="tool play">
  <div class="w">
    <div class="k">Hopping Chat</div>
    <h1 id="cH">Build the chain</h1>
    <p class="lead" id="cLead">Place phones so your message can hop to your friend. Use as few as you can.</p>
    <div class="c-wrap">
      <div class="c-board">
        <div class="c-bar"><b id="cName"></b><span id="cUsed"></span></div>
        <div class="c-cv"><canvas id="chain" role="img" aria-label="Puzzle board. Place phones between you and Priya. The Show me button places a solution."></canvas></div>
        <p class="c-tip" id="cTip"></p>
        <div class="c-tools"><button class="btn" type="button" id="cReset">Clear</button><button class="btn" type="button" id="cHint">Show me</button></div>
        <div class="c-res" id="cRes" aria-live="polite"></div>
      </div>
      <aside class="c-side">
        <p id="cHow"></p>
        <ul id="cRules"></ul>
        <h2 id="cLvH">Choose a level</h2>
        <div class="c-levels" id="cLevels"></div>
      </aside>
    </div>
  </div>
</main>
'''

PLAN = '''<main id="main" class="tool plan">
  <div class="w">
    <div class="k">Hopping Chat</div>
    <h1 id="pH">Trip planner</h1>
    <p class="lead" id="pLead"></p>
    <div class="p-wrap">
      <form class="p-form" onsubmit="return false">
        <fieldset><legend id="pActL"></legend><div class="seg" id="pAct"></div></fieldset>
        <fieldset><legend id="pWhereL"></legend><div class="seg" id="pWhere"></div></fieldset>
        <label class="p-range"><span id="pNL"></span> <b id="pNV"></b><input type="range" id="pN" min="2" max="60" step="1"></label>
        <label class="p-range"><span id="pSpreadL"></span> <b id="pSpreadV"></b><input type="range" id="pSpread" min="50" max="3000" step="50"></label>
      </form>
      <section class="p-res" aria-live="polite">
        <h2 id="pResH"></h2>
        <p class="p-verdict" id="pVerdict"></p>
        <div class="p-line"><canvas id="pLine" aria-hidden="true"></canvas></div>
        <ul id="pOut"></ul>
        <p class="p-note" id="pNote"></p>
      </section>
    </div>
    <section class="p-list">
      <div class="p-lh"><h2 id="pListH"></h2><span id="pDone"></span></div>
      <ul id="pList"></ul>
      <div class="p-acts"><button class="btn pri" type="button" id="pPrint"></button><button class="btn" type="button" id="pShare"></button></div>
    </section>
  </div>
</main>
'''


def tool_page(name, title, desc, body, script, schema):
    h = head(title, desc, name, 'website', ld(schema))
    h = h.replace('  <div class="sp"></div>\n', '  <div class="sp"></div>\n  ' + TOGGLE, 1)
    out = h + body + foot() + TAIL.replace('<script src="assets/badges.js" defer></script>', f'<script src="assets/badges.js" defer></script>\n<script src="{script}" defer></script>')
    (ROOT / name).write_text(out, encoding='utf-8')


def build():
    posts = sorted(POSTS, key=lambda p: p['date'], reverse=True)  # stable: same-day posts keep their listed order
    hi_posts = []
    for p in posts:
        h = HI[p['slug']]
        hi_posts.append({**p, **h})
    (ROOT / 'blog' / 'hi').mkdir(parents=True, exist_ok=True)
    for p in posts:
        post_page(p, 'en', posts)
    for p in hi_posts:
        post_page(p, 'hi', hi_posts)
    index_page(posts, 'en')
    index_page(hi_posts, 'hi')

    tool_page('play.html', 'Build the chain: a mesh network puzzle · Hopping Chat',
              'A free puzzle game: place phones to link you to a friend across a river, a crowd, a flooded street and a mountain pass. Learn how mesh range works.',
              PLAY, 'assets/play.js',
              {"@context": "https://schema.org", "@type": "VideoGame", "name": "Build the chain", "url": URL + "play.html", "description": "A puzzle about mesh network range: link two people with as few phones as possible.",
               "genre": "Puzzle", "playMode": "SinglePlayer", "applicationCategory": "Game", "operatingSystem": "Any (web browser)", "isAccessibleForFree": True, "publisher": ORG})
    tool_page('plan.html', 'Trip planner: will your group stay connected with no signal? · Hopping Chat',
              'Planning a trek, festival, trip or flood preparation? See how far apart your group can spread and still pass messages with no network, and get a checklist.',
              PLAN, 'assets/plan.js',
              {"@context": "https://schema.org", "@type": "WebApplication", "name": "Hopping Chat trip planner", "url": URL + "plan.html", "applicationCategory": "TravelApplication", "operatingSystem": "Any (web browser)",
               "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "INR"}, "publisher": ORG})

    print(f'{len(posts)} posts in English and Hindi, blog indexes, play and plan written')


def changed(*paths):
    """The day of the last commit that touched any of these files (needs full git history)."""
    try:
        d = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', *paths], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        d = ''
    return d or datetime.date.today().isoformat()


def sitemap(out):
    """Every page, with honest last-changed dates and the English and Hindi blog linked as alternates."""
    posts = sorted(POSTS, key=lambda p: p['date'], reverse=True)

    def url(loc, mod, pr, alts=None):
        x = f'  <url><loc>{URL}{loc}</loc><lastmod>{mod}</lastmod><priority>{pr}</priority>'
        if alts:
            x += ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{URL}{a}"/>' for l, a in alts)
        return x + '</url>\n'
    pair = lambda en, hi: [('en', en), ('hi', hi), ('x-default', en)]
    # a page's date is when its own content last changed: the page, plus the script that draws its main content
    xml = url('', changed('index.html', 'assets/world.js', 'assets/world3d.js'), '1.0')
    xml += url('play.html', changed('assets/play.js', 'scripts/build_blog.py'), '0.8') + url('plan.html', changed('assets/plan.js', 'scripts/build_blog.py'), '0.8')
    xml += url('blog/', posts[0]['date'], '0.8', pair('blog/', 'blog/hi/')) + url('blog/hi/', posts[0]['date'], '0.7', pair('blog/', 'blog/hi/'))
    for p in posts:
        e, h = f"blog/{p['slug']}.html", f"blog/hi/{p['slug']}.html"
        xml += url(e, p['date'], '0.7', pair(e, h)) + url(h, p['date'], '0.6', pair(e, h))
    xml += url('privacy.html', changed('privacy.html'), '0.3') + url('credits.html', changed('credits.html'), '0.2')
    Path(out).write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + xml + '</urlset>\n', encoding='utf-8')
    print(f'sitemap: {xml.count("<url>")} pages written to {out}')


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--sitemap':
        sitemap(sys.argv[2])
    else:
        build()
