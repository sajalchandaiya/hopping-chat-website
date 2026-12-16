"""Builds m/<mission>.html: one tiny page per game mission, so a shared challenge link
shows a picture of that scene in chat apps. Each page sends the visitor straight on to
the mission (keeping the time to beat). Missions and titles are read from assets/world.js.
Run:  python3 scripts/build_missions.py   (CI rebuilds and fails if the committed pages differ)
"""
import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = 'https://sajalchandaiya.github.io/hopping-chat-website/'
JS = (ROOT / 'assets' / 'world.js').read_text(encoding='utf-8')
missions = re.findall(r"\{ id: '(\w+)', sc: '(\w+)', type: '(\w+)'", JS[JS.index('const M = ['):])
en = JS[JS.index('STR.en.g = {'):JS.index('STR.hi.g = {')]
titles = {}
for mid, title, brief in re.findall(r"\n\s+(\w+): \['((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'\]", en[en.index('  m: {'):]):
    titles[mid] = (title.replace("\\'", "'"), brief.replace("\\'", "'"))
SCENE = {'trek': 'Himalayan trek', 'mela': 'festival crowd', 'city': 'city blackout', 'flood': 'monsoon flood', 'beach': 'cyclone coast', 'desert': 'desert camp', 'stadium': 'stadium'}

out = ROOT / 'm'
out.mkdir(exist_ok=True)
for mid, sc, typ in missions:
    title, brief = titles[mid]
    brief = brief.replace('{name}', 'a friend')
    t, d = html.escape(f'Mission: {title} · Hopping Chat'), html.escape(f'{brief} Play it in your browser, in the {SCENE[sc]} of the Hopping Chat offline world. Can you beat the time?')
    page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="robots" content="noindex">
<meta name="description" content="{d}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Hopping Chat">
<meta property="og:title" content="{html.escape(f'Can you beat my time? {title}')}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{URL}m/{mid}.html">
<meta property="og:image" content="{URL}assets/og/{sc}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{html.escape(f'The {SCENE[sc]} in the Hopping Chat offline world')}">
<meta name="twitter:card" content="summary_large_image">
<script>(function () {{ var t = /[?&]t=(\\d{{1,4}})\\b/.exec(location.search); location.replace('../?m={mid}' + (t ? '&t=' + t[1] : '')); }})();</script>
</head>
<body style="font-family:system-ui,sans-serif;background:#14170F;color:#ECE9DC;display:grid;place-items:center;min-height:100vh;margin:0">
<p><a href="../?m={mid}" style="color:#FF7A1A">Play the mission: {html.escape(title)}</a></p>
</body>
</html>
'''
    (out / f'{mid}.html').write_text(page, encoding='utf-8')
print(f'{len(missions)} mission pages written to m/')
