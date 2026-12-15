"""Builds the blog: blog/index.html, one page per post, and sitemap.xml.

Posts live in scripts/blog_posts.py. Run:  python3 scripts/build_blog.py
Pages reuse the head, nav and footer of privacy.html so the look stays the same.
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
from blog_posts import POSTS  # noqa: E402

URL = 'https://sajalchandaiya.github.io/hopping-chat-website/'
IMG = URL + 'assets/og-image.jpg'
ORG = {"@type": "Organization", "name": "Hopping Chat", "url": URL, "logo": URL + "assets/icon-512.png"}

tpl = (ROOT / 'privacy.html').read_text(encoding='utf-8')
HEAD = tpl[:tpl.index('<main')]
TAIL = tpl[tpl.index('</footer>') + len('</footer>'):]


def up(page):
    """Template links are relative to the site root; blog pages sit one folder down."""
    return re.sub(r'(href|src)="(?!https?:|/|#|data:|mailto:)([^"]+)"', r'\1="../\2"', page)


def head(title, desc, path, kind='website', extra=''):
    h = HEAD
    h = re.sub(r'<title>[^<]*</title>', f'<title>{html.escape(title)}</title>', h)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{html.escape(desc)}">', h)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{URL}{path}">', h)
    h = re.sub(r'<meta property="og:type" content="[^"]*">', f'<meta property="og:type" content="{kind}">', h)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{html.escape(title)}">', h)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{html.escape(desc)}">', h)
    h = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{URL}{path}">', h)
    h = re.sub(r'<meta name="twitter:title" content="[^"]*">', f'<meta name="twitter:title" content="{html.escape(title)}">', h)
    h = re.sub(r'<meta name="twitter:description" content="[^"]*">', f'<meta name="twitter:description" content="{html.escape(desc)}">', h)
    h = h.replace('  <link rel="stylesheet" href="styles.css">', extra + '  <link rel="stylesheet" href="styles.css">')
    # the nav button goes to the blog home from a post
    return h


def ld(obj):
    return '  <script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False) + '</script>\n'


FOOT = ('<footer class="w foot"><span>© 2026 Hopping Chat · Nothing stored on servers</span>'
        '<span><a href="index.html">Home</a> · <a href="blog/index.html">Blog</a> · <a href="privacy.html">Privacy policy</a> · <a href="credits.html">Credits</a></span></footer>')


def words(s):
    return len(re.sub(r'<[^>]+>', ' ', s).split())


def build():
    out = ROOT / 'blog'
    out.mkdir(exist_ok=True)
    posts = sorted(POSTS, key=lambda p: p['date'], reverse=True)  # stable: same-day posts keep their listed order
    for p in posts:
        path = f"blog/{p['slug']}.html"
        mins = max(2, round(words(p['body']) / 200))
        data = [{
            "@context": "https://schema.org", "@type": "BlogPosting", "headline": p['title'], "description": p['desc'],
            "datePublished": p['date'], "dateModified": p['date'], "author": ORG, "publisher": ORG, "image": IMG,
            "mainEntityOfPage": URL + path, "inLanguage": "en",
        }, {
            "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": URL},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": URL + "blog/"},
                {"@type": "ListItem", "position": 3, "name": p['title'], "item": URL + path}]}]
        if p.get('faq'):
            data.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p['faq']]})
        extra = (f'  <meta property="article:published_time" content="{p["date"]}">\n' + ''.join(ld(d) for d in data))
        faq = ''
        if p.get('faq'):
            faq = '\n    <h2>Quick answers</h2>\n' + '\n'.join(
                f'    <details class="bq"><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q, a in p['faq'])
        related = [r for r in posts if r['slug'] in p.get('related', [])][:3]
        rel = ''
        if related:
            rel = '\n    <h2>Read next</h2>\n    <ul class="brel">\n' + '\n'.join(
                f'      <li><a href="blog/{r["slug"]}.html">{html.escape(r["title"])}</a></li>' for r in related) + '\n    </ul>'
        body = f'''<main id="main" class="prose post">
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> › <a href="blog/index.html">Blog</a></nav>
<div class="k">{html.escape(p['tag'])}</div>
    <h1>{html.escape(p['title'])}</h1>
    <p class="lead">{html.escape(p['desc'])}</p>
    <p class="upd"><time datetime="{p['date']}">{p['nice']}</time> · {mins} min read</p>
{p['body']}{faq}
    <aside class="cta">
      <b>Try Hopping Chat</b>
      <span>Chat, walkie-talkie and SOS that hop from phone to phone, with no internet or SIM. Free, in English and Hindi.</span>
      <a class="nf-b" href="index.html#get">How to get the app</a>
    </aside>{rel}
  </main>
'''
        page = up(head(p['title'] + ' · Hopping Chat', p['desc'], path, 'article', extra) + body + FOOT + TAIL)
        (out / f"{p['slug']}.html").write_text(page, encoding='utf-8')

    cards = '\n'.join(f'''      <li class="bcard"><a href="blog/{p['slug']}.html">
        <span class="k">{html.escape(p['tag'])}</span>
        <b>{html.escape(p['title'])}</b>
        <span class="bd">{html.escape(p['desc'])}</span>
        <small><time datetime="{p['date']}">{p['nice']}</time> · {max(2, round(words(p['body']) / 200))} min read</small>
      </a></li>''' for p in posts)
    desc = 'Guides to talking with no internet or signal: mesh networks, Bluetooth range, treks, festivals, floods and cyclones.'
    data = {"@context": "https://schema.org", "@type": "Blog", "name": "Hopping Chat blog", "description": desc, "url": URL + "blog/", "publisher": ORG,
            "blogPost": [{"@type": "BlogPosting", "headline": p['title'], "url": URL + f"blog/{p['slug']}.html", "datePublished": p['date']} for p in posts]}
    body = f'''<main id="main" class="prose blog">
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> › Blog</nav>
<div class="k">Blog</div>
    <h1>Talking when there is no signal</h1>
    <p class="lead">{desc}</p>
    <ul class="bgrid">
{cards}
    </ul>
  </main>
'''
    page = up(head('Blog · Hopping Chat', desc, 'blog/', 'website', ld(data)) + body + FOOT + TAIL)
    (out / 'index.html').write_text(page, encoding='utf-8')

    # sitemap: the site pages and every post
    entries = [('', '2026-12-15', '1.0'), ('blog/', posts[0]['date'], '0.8')]
    entries += [(f"blog/{p['slug']}.html", p['date'], '0.7') for p in posts]
    entries += [('privacy.html', '2026-12-11', '0.3'), ('credits.html', '2026-12-15', '0.2')]
    xml = ''.join(f'  <url><loc>{URL}{loc}</loc><lastmod>{mod}</lastmod><priority>{pr}</priority></url>\n' for loc, mod, pr in entries)
    (ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + xml + '</urlset>\n', encoding='utf-8')
    print(f'{len(posts)} posts, blog index and sitemap written')


if __name__ == '__main__':
    build()
