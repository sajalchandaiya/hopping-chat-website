# Hopping Chat — website

Static showcase site for Hopping Chat, an offline mesh chat app for Android and iPhone.
Plain HTML, CSS and a little JavaScript. No frameworks, no external requests.

Open `index.html` in a browser to preview. Deployed with GitHub Pages from the `main` branch root.

## Deploying

Push to `main`. The **Website CI/CD** workflow (`.github/workflows/deploy.yml`) checks links, assets, alt text and privacy rules (`scripts/check_site.py`), then deploys to GitHub Pages and confirms the live page loads. Pull requests only run the checks.

Run the checks locally with `python3 scripts/check_site.py`.

## 3D world

`assets/world3d.js` is built from `src/world3d.js` (three.js bundled):

```
npm install
npm run build3d
```

Models and textures live in `assets/3d/`; their authors and licences are on `credits.html`.
