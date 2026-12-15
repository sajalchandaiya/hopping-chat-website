"""Pre-deploy checks for the static site. Exit code 1 on any problem."""
import pathlib, re, sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
problems = []

class Refs(HTMLParser):
    VOID = {'area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr','path','circle','rect','line','polyline','polygon','ellipse','stop','use'}
    def __init__(self):
        super().__init__()
        self.refs, self.ids, self.stack = [], set(), []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for k in ('href', 'src', 'content'):
            v = a.get(k)
            if v and (k != 'content' or v.startswith(('/', 'assets/'))):
                self.refs.append(v)
        if 'id' in a: self.ids.add(a['id'])
        if tag == 'img' and 'alt' not in a:
            problems.append(f'<img src="{a.get("src")}"> has no alt text')
        if tag not in self.VOID: self.stack.append(tag)
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in self.VOID: self.stack.pop()
    def handle_endtag(self, tag):
        if tag in self.VOID: return
        if tag in self.stack:
            while self.stack and self.stack.pop() != tag: pass
        else:
            problems.append(f'unexpected </{tag}>')

for page in [*ROOT.glob('*.html'), *ROOT.glob('blog/**/*.html')]:
    text = page.read_text(encoding='utf-8')
    p = Refs(); p.feed(text)
    for r in p.refs:
        if r.startswith(('http://', 'https://', 'mailto:', 'tel:', 'data:')):
            continue
        if r.startswith('#'):
            if r != '#' and r[1:] not in p.ids:
                problems.append(f'{page.name}: link to missing anchor {r}')
            continue
        path = r.split('#')[0].split('?')[0]
        if path.startswith('/hopping-chat-website/'):  # site-root links (the 404 page is served at any depth)
            path = path[len('/hopping-chat-website/'):] or 'index.html'
        target = (ROOT / path.lstrip('/')) if r.startswith('/') else (page.parent / path)
        if not target.exists():
            problems.append(f'{page.name}: missing file {r}')

# Privacy: the site must not point at the private app repo, builds or personal data.
for f in [*ROOT.glob('*.html'), *ROOT.glob('blog/**/*.html'), *ROOT.glob('*.js'), *ROOT.glob('*.css')]:
    t = f.read_text(encoding='utf-8')
    if 'hopping-chat-offline' in t:
        problems.append(f'{f.name}: links to the private app repository')
    if re.search(r'\.apk\b', t, re.I) and 'href' in t and re.search(r'href="[^"]*\.apk"', t, re.I):
        problems.append(f'{f.name}: links directly to an APK file')
    for m in re.findall(r'[\w.+-]+@[\w-]+\.[\w.]+', t):
        if not m.endswith(('.png', '.svg', '.jpg')):
            problems.append(f'{f.name}: contains an email address ({m})')
    if re.search(r'(?:https?:)?//(?!sajalchandaiya\.github\.io)[\w.-]+\.(?:googleapis|gstatic|cdnjs|jsdelivr|unpkg)\.', t):
        problems.append(f'{f.name}: loads from an external CDN (site must be self-contained)')

if problems:
    print('Site checks failed:')
    for p in problems: print(' -', p)
    sys.exit(1)
print('Site checks passed')
