/* Hopping Valley in real 3D.
 *
 * The game itself (people, messages, quests, places) lives in assets/world.js and
 * runs the same with or without this file. This module only draws the world with
 * WebGL: real models, light, shadows, water and sky. The flat canvas stays on top
 * for labels, links and bubbles. If WebGL is missing, the device is weak, or the
 * frame rate drops too far, the world quietly stays in the lighter drawn version.
 *
 * Build: npm run build3d  (bundles three.js and this file into assets/world3d.js)
 */
import * as THREE from 'three';
import { rain, drift, fireworks, birds, makeComposer, MOOD, ripples, breakers, farCrowd, kites, helicopter, balloon, gliders } from './fx.js';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { propSet, rangoli, drone as droneMesh } from './props.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

const BASE = new URL('./3d/', import.meta.url).href;
const params = new URLSearchParams(location.search);
const FORCE = params.get('3d') === 'force';
let saved = null; try { saved = localStorage.getItem('hc-3d'); } catch (e) { /* private mode */ }
// the visitor chose the lite world, or
// on data saver or a slow connection, keep the light drawn world unless the visitor turns 3D on
const conn = navigator.connection || {};
const SKIP = params.get('3d') === 'off' || saved === 'off' || (!FORCE && saved !== 'on' && (conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '')));

/* ---------- how much the device can take ---------- */
const coarse = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
let Q = coarse ? (mem <= 3 || cores <= 4 ? 0 : 1) : 2; // 0 low · 1 medium · 2 high

// only what a scene needs is fetched, when it is first shown
const CHARS_M = ['char_casual', 'char_hoodie', 'char_woman', 'char_beach', 'char_woman2'];
// phones and slow links start with 3 characters (about 260 KB less before 3D shows); the rest arrive a few seconds later
const LITE = matchMedia('(max-width: 760px)').matches || /(^|-)[23]g$/.test(conn.effectiveType || '');
const CHARS_FIRST = LITE ? CHARS_M.slice(0, 3) : CHARS_M;
const NEEDS = {
  trek: ['pine', 'pine2', 'rock', 'rocks', 'bush', 'tent', 'rocky_terrain_02', 'grass_path_2'],
  mela: ['stall1', 'stall2', 'ferris', 'dirt_floor'],
  city: ['streetlight', 'asphalt_02'],
  flood: ['tree', 'rowboat', 'sailboat', 'bush', 'brown_mud_02', 'waternormals'],
  beach: ['palm', 'palm2', 'rowboat', 'coast_sand_01', 'waternormals'],
  desert: ['tent', 'camel', 'acacia', 'bonfire', 'sand_01'],
  stadium: ['asphalt_02'],
};
const TEXN = new Set(['rocky_terrain_02', 'dirt_floor', 'asphalt_02', 'brown_mud_02', 'coast_sand_01', 'sand_01', 'grass_path_2', 'waternormals']);

const LOOK = {
  trek: { ground: 'rocky_terrain_02', tint: '#d8c8a4', rep: 34, sun: '#ffd2a0', sunI: 3.4, hemi: ['#ffd0b0', '#4a4030', 1.7], night: 0 },
  mela: { ground: 'dirt_floor', tint: '#7a5c48', rep: 28, sun: '#b0a4ff', sunI: .6, hemi: ['#7a64a0', '#2e1e14', .9], night: 1, warm: '#ffb060' },
  city: { ground: 'asphalt_02', tint: '#5a6070', rep: 22, sun: '#a8bcff', sunI: .8, hemi: ['#4a5c80', '#12141a', .85], night: 1 },
  flood: { ground: 'brown_mud_02', tint: '#7a7a70', rep: 30, sun: '#e6eef4', sunI: 1.0, hemi: ['#a8b4bc', '#3a4038', 1.25], night: 0 },
  beach: { ground: 'coast_sand_01', tint: '#c4b494', rep: 26, sun: '#ecebe2', sunI: 1.2, hemi: ['#a4aeb8', '#5e4e38', 1.2], night: 0 },
  desert: { ground: 'sand_01', tint: '#9a7a5c', rep: 30, sun: '#b4c4ff', sunI: .9, hemi: ['#4c5a90', '#4a3020', .9], night: 1, warm: '#ff9a40' },
  stadium: { ground: 'asphalt_02', tint: '#3a3e44', rep: 24, sun: '#ffffff', sunI: 2.0, hemi: ['#6a7aa0', '#1a2614', .9], night: 1 },
};

const swayQ = new THREE.Quaternion(), XAX = new THREE.Vector3(1, 0, 0);
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3(), UPY = new THREE.Vector3(0, 1, 0);
const col = c => new THREE.Color(c);
/** 'rgba(255,122,26,.8)' or '#FF7A1A' → [Color, alpha] without the warnings three gives for rgba. */
function cssColor(s) {
  const m = /rgba?\(([^)]+)\)/.exec(s);
  if (m) { const v = m[1].split(',').map(Number); return [new THREE.Color(v[0] / 255, v[1] / 255, v[2] / 255), v.length > 3 ? v[3] : 1]; }
  return [new THREE.Color(s), 1];
}

/* ---------- small generated textures ---------- */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const glowTex = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const flameTex = canvasTex(64, 128, (g) => { const r = g.createRadialGradient(32, 92, 2, 32, 80, 52); r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(.3, 'rgba(255,190,70,.95)'); r.addColorStop(.65, 'rgba(255,90,20,.5)'); r.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = r; g.beginPath(); g.moveTo(32, 2); g.bezierCurveTo(64, 60, 60, 124, 32, 126); g.bezierCurveTo(4, 124, 0, 60, 32, 2); g.fill(); });
const cloudTex = canvasTex(256, 128, (g) => { for (let i = 0; i < 26; i++) { const x = 40 + Math.random() * 176, y = 50 + Math.random() * 40, r = 20 + Math.random() * 36, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } });
function facadeTex(seed, lit) {
  let a = seed; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  return canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#2a303c'; g.fillRect(0, 0, w, h);
    for (let y = 8; y < h - 6; y += 20) for (let x = 8; x < w - 8; x += 24) {
      const on = r() < lit; g.fillStyle = on ? (r() < .5 ? '#ffd28a' : '#f4e2b8') : '#141821'; g.fillRect(x, y, 14, 12);
      if (!on) { g.fillStyle = 'rgba(120,140,170,.18)'; g.fillRect(x, y, 14, 3); }
    }
  });
}
function emissiveFrom(tex) { // keep only the lit windows
  const src = tex.image, c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d');
  g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) { if (d.data[i] < 180) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; } }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const wallTex = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  g.fillStyle = '#3a2a20'; g.fillRect(54, 70, 22, 58); // door
  g.fillStyle = '#28323a'; g.fillRect(14, 40, 24, 22); g.fillRect(92, 40, 24, 22);
  g.strokeStyle = '#e8e0d0'; g.lineWidth = 3; g.strokeRect(14, 40, 24, 22); g.strokeRect(92, 40, 24, 22);
  g.fillStyle = 'rgba(60,50,40,.35)'; g.fillRect(0, 108, w, 20); // water stain line
});
function signTex(text, bg) {
  return canvasTex(256, 64, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h - 8, w, 8);
    g.fillStyle = '#fff8e8'; g.font = '700 34px "Space Grotesk",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2);
  });
}
const fieldTex = canvasTex(512, 512, (g, w, h) => {
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2f6a2a' : '#367a30'; g.fillRect(0, i * h / 16, w, h / 16); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '20,40,10' : '90,140,60'},${Math.random() * .25})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  g.strokeStyle = 'rgba(240,240,230,.85)'; g.lineWidth = 4; g.strokeRect(40, 40, w - 80, h - 80);
  g.beginPath(); g.moveTo(40, h / 2); g.lineTo(w - 40, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 60, 0, 7); g.stroke();
});
const roadTex = canvasTex(64, 256, (g, w, h) => {
  g.fillStyle = '#9a9a92'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8d890'; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 2, y, 4, 34);
  g.fillStyle = '#d8d8d0'; g.fillRect(2, 0, 3, h); g.fillRect(w - 5, 0, 3, h);
});

/* ---------- shaders ---------- */
function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, p: { value: new THREE.Vector4(0, .5, .8, 1) }, flash: { value: 0 } },
    vertexShader: 'varying vec3 vd; void main(){ vd = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }',
    fragmentShader: `uniform vec3 c0,c1,c2,c3; uniform vec4 p; uniform float flash; varying vec3 vd;
      void main(){ float t = 1. - clamp(vd.y / .42, 0., 1.);
        vec3 c = t < p.y ? mix(c0, c1, smoothstep(p.x, p.y, t)) : t < p.z ? mix(c1, c2, smoothstep(p.y, p.z, t)) : mix(c2, c3, smoothstep(p.z, p.w, t));
        c += flash * vec3(.55,.58,.7); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
}
/** A flat ring on the ground: a soft disc, an edge line, optional moving dashes. */
const ringGeo = new THREE.CircleGeometry(1, 160).rotateX(-Math.PI / 2);
function ringMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, fog: false,
    uniforms: { color: { value: new THREE.Color() }, alpha: { value: 1 }, fill: { value: 0 }, R: { value: 100 }, lw: { value: 1.6 }, dash: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec2 vp; void main(){ vp = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 color; uniform float alpha, fill, R, lw, dash, t; varying vec2 vp;
      void main(){ float d = length(vp) * R; float w = fwidth(d);
        float edge = 1. - smoothstep(lw * .5, lw * .5 + w * 1.5, abs(d - R));
        float a = atan(vp.y, vp.x); float on = dash > .5 ? step(.47, fract(a * R / 17. + t)) : 1.;
        float o = edge * on + fill * (1. - smoothstep(R - w, R, d));
        if (o < .003) discard; gl_FragColor = vec4(color, o * alpha);
        #include <colorspace_fragment>
      }`,
  });
}

/* ---------- the renderer ---------- */
async function start(HW) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: Q > 0, powerPreference: 'high-performance', alpha: false });
    if (!renderer.capabilities.isWebGL2) throw 0;
  } catch (e) { return; }
  const host = HW.canvas.parentElement, dom = renderer.domElement;
  dom.className = 'w3d'; dom.setAttribute('aria-hidden', 'true'); dom.style.opacity = '0';
  host.insertBefore(dom, HW.canvas);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const texLoader = new THREE.TextureLoader();
  const models = {}, tex = {}, loading = {};
  const loadModel = n => loader.loadAsync(BASE + n + '.glb').then(g => { models[n] = prepModel(g); });
  const loadTex = n => texLoader.loadAsync(BASE + n + '.webp').then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (n !== 'waternormals') t.colorSpace = THREE.SRGBColorSpace; tex[n] = t; });
  const fetchOne = n => loading[n] || (loading[n] = (TEXN.has(n) ? loadTex(n) : loadModel(n)));
  const ready = sc => [...CHARS_FIRST, ...(NEEDS[sc] || [])].every(n => models[n] || tex[n]);
  const ensure = sc => Promise.all([...CHARS_FIRST, ...(NEEDS[sc] || [])].map(fetchOne));
  try { await ensure(HW.scene); } catch (e) { console.warn('Hopping Valley: 3D files did not load, staying with the drawn world', e); dom.remove(); return; }

  /** Model → meshes in a unit box: centred, standing on y = 0, 1 tall. */
  function prepModel(g) {
    const root = g.scene; root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
    const norm = new THREE.Matrix4().makeScale(1 / size.y, 1 / size.y, 1 / size.y).multiply(new THREE.Matrix4().makeTranslation(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2));
    const meshes = [];
    root.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) meshes.push({ geometry: o.geometry, material: o.material, matrix: norm.clone().multiply(o.matrixWorld) }); });
    root.traverse(o => { if (o.material) { o.material.side = THREE.FrontSide; if (o.material.map) o.material.map.anisotropy = 4; } });
    return { root, anims: g.animations, size, box, norm, meshes, w: size.x / size.y, d: size.z / size.y };
  }

  const scene3 = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, 1, 2, 9000);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x333333, 1); scene3.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true; scene3.add(sun, sun.target);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = .6;
  const warm = new THREE.PointLight(0xffaa55, 0, 260, 1.4); scene3.add(warm);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 16), skyMaterial()); sky.frustumCulled = false; sky.renderOrder = -10; scene3.add(sky);
  let world = new THREE.Group(); scene3.add(world);

  function setQuality() {
    renderer.setPixelRatio(Math.min(HW.dpr, Q === 2 ? 2 : Q === 1 ? 1.5 : 1));
    renderer.shadowMap.enabled = Q > 0;
    const sz = Q === 2 ? 2048 : 1024; sun.shadow.mapSize.set(sz, sz); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    renderer.setSize(HW.W, HW.H, false);
    // glow on lights and a colour mood, on strong devices
    if (Q === 2 && !post) { post = makeComposer(renderer, scene3, cam, HW.W, HW.H); applyMood(); }
    if (Q < 2 && post) { post.comp.dispose(); post = null; }
    if (Q < 2 && water && water.isWater && HW.S) queueMicrotask(() => R3.build(HW.S));
    if (post) { post.comp.setPixelRatio(renderer.getPixelRatio()); post.comp.setSize(HW.W, HW.H); }
  }
  let post = null, fxs = [], sunGlows = [], envRT = null, mirror = null, rides3 = [];
  const pmrem = new THREE.PMREMGenerator(renderer);
  function applyMood() {
    if (!post) return; const m = MOOD[HW.scene] || MOOD.trek, night = HW.S && HW.S.tod === 'night';
    post.grade.uniforms.tint.value.setRGB(...m.tint); post.grade.uniforms.sat.value = m.sat; post.grade.uniforms.con.value = m.con; post.grade.uniforms.vig.value = m.vig;
    post.bloom.strength = night ? .45 : m.bloom;
  }

  /* --- per-scene state --- */
  let people3 = new Map(), ringPool = [], rangeRing, hoverRing, water = null, sea = null, waterY = 0, anim = [], occluders = [], hills = [], clouds = [], palms = null;
  const disposables = [];
  const own = o => { disposables.push(o); return o; };

  function clearWorld() {
    for (const p of people3.values()) p.mixer?.stopAllAction();
    scene3.remove(world); world.traverse(o => { if (o.geometry && o.geometry.userData.own) o.geometry.dispose(); });
    disposables.forEach(d => d.dispose && d.dispose()); disposables.length = 0;
    world = new THREE.Group(); scene3.add(world);
    for (const k in houseMats) delete houseMats[k];
    people3 = new Map(); ringPool = []; anim = []; fxs = []; sunGlows = []; occluders = []; hills = []; clouds = []; water = sea = palms = null; waterY = 0;
  }

  /** Many copies of one model in a few draw calls. */
  function instances(name, list, { cast = true, recolor } = {}) {
    const m = models[name]; if (!m || !list.length) return null;
    const g = new THREE.Group();
    for (const part of m.meshes) {
      let mat = part.material; if (recolor) mat = recolor(mat) || mat;
      const im = new THREE.InstancedMesh(part.geometry, mat, list.length);
      list.forEach((t, i) => { tmpQ.setFromAxisAngle(UPY, t.ry || 0); tmpS.setScalar(t.s); tmpV.set(t.x, t.y || 0, t.z); tmpM.compose(tmpV, tmpQ, tmpS).multiply(part.matrix); im.setMatrixAt(i, tmpM); });
      im.castShadow = cast && Q > 0; im.receiveShadow = true; im.computeBoundingSphere(); g.add(im);
    }
    world.add(g); return g;
  }
  /** One copy of a model as its own object (so it can fade when it hides you). */
  function single(name, x, z, h, ry = 0, { y = 0, recolor, fade = true } = {}) {
    const m = models[name]; if (!m) return null;
    const g = new THREE.Group();
    for (const part of m.meshes) {
      const mat = recolor ? (recolor(part.material) || part.material) : part.material;
      const mesh = new THREE.Mesh(part.geometry, mat); mesh.matrixAutoUpdate = false; mesh.matrix.copy(part.matrix);
      mesh.castShadow = Q > 0; mesh.receiveShadow = true; g.add(mesh);
    }
    g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(h); world.add(g);
    if (fade) occluders.push({ g, x, z });
    return g;
  }
  const recolorByName = map => mat => { for (const k in map) if (mat.name === k) { const c = mat.clone(); c.color = col(map[k]); own(c); return c; } };
  const std = (o) => own(new THREE.MeshStandardMaterial(o));
  const geo = g => { g.userData.own = true; return g; };

  function glow(x, y, z, size, color, opacity = 1) {
    const s = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    s.position.set(x, y, z); s.scale.setScalar(size); world.add(s); return s;
  }
  /** Lots of small lights (bulbs, phones in the stands) as one point cloud. */
  function lights(pts, colors, size, twinkle = 0) {
    const g = geo(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.setAttribute('ph', new THREE.Float32BufferAttribute(pts.filter((_, i) => i % 3 === 0).map(() => Math.random() * 6.28), 1));
    const m = own(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
      uniforms: { map: { value: glowTex }, size: { value: size }, t: { value: 0 }, tw: { value: twinkle }, scale: { value: 1 } },
      vertexShader: `attribute float ph; uniform float size, t, tw, scale; varying vec3 vc; varying float va;
        void main(){ vc = color; va = 1. - tw * (.5 + .5 * sin(t * 2.3 + ph * 7.));
          vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: 'uniform sampler2D map; varying vec3 vc; varying float va; void main(){ vec4 c = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vc * c.a * va, 1.); }',
    }));
    const p = new THREE.Points(g, m); p.frustumCulled = false; world.add(p); anim.push(t => { m.uniforms.t.value = t; m.uniforms.scale.value = HW.H * renderer.getPixelRatio() * .9; }); return p;
  }

  /* --- building a scene from the same description the drawn world uses --- */
  let curL = null;
  function build(S) {
    clearWorld();
    const L = curL = Object.assign({}, LOOK[HW.scene] || LOOK.trek, S.look || {}), PH = HW.PH;
    const fogC = new THREE.Color(S.fogC[0] / 255, S.fogC[1] / 255, S.fogC[2] / 255);
    scene3.fog = new THREE.Fog(fogC, S.tod === 'day' ? 700 : 380, L.night ? 2600 : S.tod === 'day' ? 6000 : 3400);
    const st = S.sky.slice(0, 4); while (st.length < 4) st.push(st[st.length - 1]);
    const u = sky.material.uniforms; ['c0', 'c1', 'c2', 'c3'].forEach((k, i) => u[k].value.set(st[i][1])); u.p.value.set(st[0][0], st[1][0], st[2][0], st[3][0] + 1e-3);
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
    sun.color.set(L.sun); sun.intensity = L.sunI; sun.userData.L = new THREE.Vector3(S.L[0], Math.max(.35, S.L[1]), S.L[2]).normalize();
    renderer.toneMappingExposure = L.night ? 1.3 : 1.15;
    warm.intensity = 0;

    // ground
    const gt = (tex[L.ground] || tex.asphalt_02 || Object.values(tex)[0]).clone(); gt.needsUpdate = true; gt.repeat.set(L.rep * 6, L.rep * 6); own(gt);
    const groundM = std({ map: gt, color: L.tint, roughness: 1, metalness: 0 });
    const ground = new THREE.Mesh(geo(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2)), groundM); ground.receiveShadow = true; world.add(ground);
    // hills and dunes: the same ground texture, lined up with the flat ground around them
    if (S.hills) {
      const hm = groundM.clone(); hm.polygonOffset = true; hm.polygonOffsetFactor = -1; hm.polygonOffsetUnits = -1; own(hm);
      const seg = Q === 0 ? 24 : 48;
      for (const h of S.hills) {
        const R = Math.max(h.rx, h.rz) + 4, g = geo(new THREE.PlaneGeometry(R * 2, R * 2, seg, seg).rotateX(-Math.PI / 2)); g.translate(h.x, 0, h.z);
        const pa = g.attributes.position, uv = g.attributes.uv;
        for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); pa.setY(i, HW.gh(x, z)); uv.setXY(i, x / 9000 + .5, -z / 9000 + .5); }
        g.computeVertexNormals();
        const m = new THREE.Mesh(g, hm); m.receiveShadow = true; m.castShadow = Q > 0; world.add(m);
      }
    }

    // far hills all round, moving with you like the drawn ones
    for (const l of S.layers) {
      const n = l.pts.length, pos = [], cols = [], c = col(l.col).lerp(fogC, .25), top = l.snow ? col('#e8e0ea') : c.clone().offsetHSL(0, 0, .04);
      let maxY = 1; for (const p of l.pts) maxY = Math.max(maxY, p[1]);
      const SUB = 6, N = n * SUB, ys = [];
      for (let i = 0; i < N; i++) { const k = Math.floor(i / SUB), f = (i % SUB) / SUB, a = l.pts[k][1], b = l.pts[(k + 1) % n][1], e = (1 - Math.cos(f * Math.PI)) / 2; ys.push(a + (b - a) * e + Math.sin(i * 1.7) * maxY * .015); }
      const R0 = Math.hypot(l.pts[0][0], l.pts[0][2]);
      for (let i = 0; i <= N; i++) {
        const a = (i % N) / N * Math.PI * 2, y = Math.max(0, ys[i % N]), x = Math.cos(a) * R0, z = Math.sin(a) * R0, sl = y * .72;
        pos.push(x, -40, z, x, sl, z, x, y, z);
        const tc = l.snow && y > maxY * .72 ? top.clone().lerp(fogC, .35) : c;
        cols.push(c.r, c.g, c.b, c.r, c.g, c.b, tc.r, tc.g, tc.b);
      }
      const idx = []; for (let i = 0; i < N; i++) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
      const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx);
      const h = new THREE.Mesh(g, own(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }))); h.frustumCulled = false; h.renderOrder = -5; world.add(h); hills.push(h);
    }
    // sky things
    if (L.night) {
      const pts = [], cs = [];
      for (const s of S.stars) { const a = s.x * 6.283, e = .08 + s.y * .9, R = 7000; pts.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R); const b = .5 + s.r * .25; cs.push(b, b, b * 1.05); }
      const p = lights(pts, cs, 34, .6); p.material.fog = false; p.userData.sky = true; hills.push(p);
    }
    if (S.moon) { const m = glow(0, 0, 0, 380, 0xdde6ff); const d = new THREE.Vector3(S.moon.x, S.moon.y, S.moon.z).normalize().multiplyScalar(6500); m.userData.skyDir = d; hills.push(m); const core = glow(0, 0, 0, 120, 0xffffff); core.userData.skyDir = d; hills.push(core); }
    if (S.sun) { const d = new THREE.Vector3(S.sun.x, S.sun.y, S.sun.z).normalize().multiplyScalar(6500); const a = glow(0, 0, 0, 1700, 0xffb070, .55); a.userData.skyDir = d; const b = glow(0, 0, 0, 320, 0xfff0d0); b.userData.skyDir = d; hills.push(a, b); sunGlows.push(a, b); }
    if (S.clouds) for (let i = 0; i < 16; i++) {
      const c = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: cloudTex, color: HW.scene === 'flood' ? 0x7e8a90 : 0x6e7880, transparent: true, opacity: .75, depthWrite: false, fog: false })));
      const a = Math.random() * 6.28, d = 1200 + Math.random() * 2500; c.position.set(Math.cos(a) * d, 650 + Math.random() * 500, Math.sin(a) * d); c.scale.set(1600, 700, 1); world.add(c); clouds.push(c);
    }

    const r = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
    const by = k => S.objs.filter(o => o.k === k);

    // trails, roads, water, sea, the field
    if (S.trail) {
      const pos = [], uv = [], idx = []; let v = 0;
      for (let x = -1500; x <= 1500; x += 20) { const z = S.trail(x), dz = (S.trail(x + 1) - z), m = Math.hypot(1, dz), nx = -dz / m * 15, nz = 1 / m * 15; pos.push(x + nx, .3, z + nz, x - nx, .3, z - nz); uv.push(0, v, 1, v); v += 20 / 30; }
      for (let i = 0; i < pos.length / 6 - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const t = tex.grass_path_2.clone(); t.needsUpdate = true; own(t);
      const m = new THREE.Mesh(g, std({ map: t, color: '#b8a888', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; world.add(m);
    }
    if (S.roads) {
      const rm = std({ map: roadTex, color: '#6a6e78', roughness: .9, polygonOffset: true, polygonOffsetFactor: -2 });
      for (const v of S.roads) {
        const a = new THREE.Mesh(geo(new THREE.PlaneGeometry(36, 3000).rotateX(-Math.PI / 2)), rm); a.position.set(v, .2, 0); world.add(a);
        const b = new THREE.Mesh(geo(new THREE.PlaneGeometry(36, 3000).rotateX(-Math.PI / 2).rotateY(Math.PI / 2)), rm); b.position.set(0, .25, v); world.add(b);
        a.receiveShadow = b.receiveShadow = true;
        roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(1, 40);
      }
    }
    if (S.water) {
      waterY = PH * .24;
      const nt = tex.waternormals.clone(); nt.needsUpdate = true; nt.repeat.set(60, 60); own(nt);
      if (Q === 2) {
        // a real mirror: people, boats and lights show upside down in the flood
        // made once and kept: its mirror buffer cannot be freed from outside
        const night = S.tod === 'night' || L.night;
        if (!mirror) { mirror = new Water(new THREE.PlaneGeometry(9000, 9000), { textureWidth: 1024, textureHeight: 1024, waterNormals: tex.waternormals, sunDirection: new THREE.Vector3(0, 1, 0), fog: true, alpha: 1, distortionScale: 1.6 }); mirror.rotation.x = -Math.PI / 2; mirror.material.uniforms.size.value = 3; }
        water = mirror; const u = water.material.uniforms;
        u.sunDirection.value.set(...S.L).normalize(); u.sunColor.value.set(night ? 0x56606a : 0xb0a89a); u.waterColor.value.set(night ? 0x0a1012 : 0x3a4640);
        water.position.y = waterY; world.add(water);
        anim.push((t, dt) => { water.material.uniforms.time.value = t * .35; });
      } else {
        const wm = std({ color: '#4a5a54', roughness: .12, metalness: .35, normalMap: nt, normalScale: new THREE.Vector2(.5, .5), transparent: true, opacity: .9 });
        water = new THREE.Mesh(geo(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2)), wm); water.position.y = waterY; water.receiveShadow = true; world.add(water);
        anim.push(t => { nt.offset.set(t * .006, t * .011); });
      }
      // rings around legs, and rain landing
      const rp = ripples(Q === 0 ? 30 : 90, waterY + .3); world.add(rp); fxs.push(rp);
      let rainAcc = 0, legT = new Map();
      anim.push((t, dt) => {
        const me = HW.people[0]; if (!me) return;
        for (const p of HW.people) {
          if (p.relay || Math.abs(p.x - me.x) > 400 || Math.abs(p.z - me.z) > 400) continue;
          const due = legT.get(p) || 0; if (t < due) continue;
          rp.userData.spawn(p.x + (Math.random() - .5) * 2, p.z + (Math.random() - .5) * 2, p.moving ? 14 : 9, p.moving ? 1.2 : 2, p.moving ? .6 : .35);
          legT.set(p, t + (p.moving ? .35 : 1.4 + Math.random()));
        }
        if (S.rain) { rainAcc += dt * 40 * S.rain * (Q === 0 ? .4 : 1); while (rainAcc > 1) { rainAcc--; rp.userData.spawn(me.x + (Math.random() - .5) * 360, me.z - Math.random() * 380 + 60, 2.5 + Math.random() * 2, .6, .4); } }
      });
    }
    if (S.sea) {
      const nt = tex.waternormals.clone(); nt.needsUpdate = true; nt.repeat.set(40, 20); own(nt);
      const g = geo(new THREE.PlaneGeometry(9000, 4500, 120, 40).rotateX(-Math.PI / 2)); g.translate(0, 0, S.shore - 2250);
      const sm = std({ color: '#2e5260', roughness: .18, metalness: .3, normalMap: nt, normalScale: new THREE.Vector2(.8, .8) });
      sea = new THREE.Mesh(g, sm); sea.position.y = 1.2; world.add(sea);
      const base = g.attributes.position.array.slice();
      anim.push(t => { nt.offset.set(t * .01, t * .03); const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const z = base[i + 2]; p[i + 1] = Math.sin(z * .03 + t * 1.6 + base[i] * .004) * 2.2 * Math.min(1, (S.shore - z) / 200 + .2); } g.attributes.position.needsUpdate = true; });
      // surf on the shore
      const foam = new THREE.Mesh(geo(new THREE.PlaneGeometry(9000, 26).rotateX(-Math.PI / 2)), own(new THREE.MeshBasicMaterial({ color: 0xe8f0f0, transparent: true, opacity: .55, depthWrite: false })));
      foam.position.set(0, 1.6, S.shore - 4); world.add(foam); anim.push(t => { foam.position.z = S.shore - 6 + Math.sin(t * .9) * 8; foam.material.opacity = .35 + .25 * Math.sin(t * .9 + 1); });
      const wet = new THREE.Mesh(geo(new THREE.PlaneGeometry(9000, 40).rotateX(-Math.PI / 2)), own(new THREE.MeshStandardMaterial({ color: 0x3a2e20, transparent: true, opacity: .35, roughness: .3, depthWrite: false })));
      wet.position.set(0, .15, S.shore + 14); world.add(wet);
      const br = breakers(S.shore, 2.1); world.add(br); anim.push(t => br.userData.tick(t));
    }
    if (S.field) {
      const f = new THREE.Mesh(geo(new THREE.CircleGeometry(178, 96).rotateX(-Math.PI / 2)), std({ map: fieldTex, roughness: .95 })); f.position.y = .3; f.receiveShadow = true; world.add(f);
      const track = new THREE.Mesh(geo(new THREE.RingGeometry(178, 190, 96).rotateX(-Math.PI / 2)), std({ color: '#8a3a2a', roughness: 1 })); track.position.y = .32; track.receiveShadow = true; world.add(track);
    }

    // scenery, by kind
    const trees = by('tree');
    if (trees.length) {
      const keep = Q === 0 ? trees.filter((_, i) => i % 2 === 0) : trees;
      instances('pine', keep.filter((_, i) => i % 2 === 0).map(t => ({ x: t.x, z: t.z, s: t.h * 1.25, ry: r() * 6 })));
      instances('pine2', keep.filter((_, i) => i % 2 === 1).map(t => ({ x: t.x, z: t.z, s: t.h * 1.25, ry: r() * 6 })));
    }
    const bt = by('btree');
    instances('tree', bt.filter(t => !t.dry).map(t => ({ x: t.x, z: t.z, s: t.h * 1.5, ry: r() * 6 })));
    instances('acacia', bt.filter(t => t.dry).map(t => ({ x: t.x, z: t.z, s: t.h * 1.3, ry: r() * 6 })));
    const rocks = by('rock');
    instances('rock', rocks.filter((_, i) => i % 2).map(t => ({ x: t.x, z: t.z, s: t.s * 2.2, ry: r() * 6 })));
    instances('rocks', rocks.filter((_, i) => !(i % 2)).map(t => ({ x: t.x, z: t.z, s: t.s * 1.6, ry: r() * 6 })));
    if (HW.scene === 'trek' || HW.scene === 'flood') {
      const bushes = []; for (let i = 0; i < (Q ? 260 : 120); i++) bushes.push({ x: (r() - .5) * 2600, z: (r() - .5) * 2600, s: 3 + r() * 4, ry: r() * 6 });
      instances('bush', bushes.filter(b => S.places.every(p => Math.hypot(b.x - p.x, b.z - p.z) > 30)), { cast: false });
    }
    const pl = by('palm');
    if (pl.length) {
      const list = pl.map(t => ({ x: t.x, z: t.z, s: t.h * 1.3, ry: r() * 6, p: t.p }));
      const a = instances('palm', list.filter((_, i) => i % 2 === 0)), b = instances('palm2', list.filter((_, i) => i % 2 === 1));
      if (S.wind) palms = [[a, list.filter((_, i) => i % 2 === 0), 'palm'], [b, list.filter((_, i) => i % 2 === 1), 'palm2']];
    }
    for (const t of by('tent')) {
      const c = col(t.c), toCamp = HW.scene === 'desert' ? Math.atan2(-t.x, -(t.z + 20)) : r() * 6;
      single('tent', t.x, t.z, 15, toCamp, { recolor: recolorByName({ Green: c.clone().multiplyScalar(.75), LightGreen: c }) });
    }
    for (const s of by('stall')) {
      const name = s.w > 33 ? 'stall1' : 'stall2', m = models[name];
      const g = single(name, s.x + s.w / 2, s.z - 3, 1, 0, { recolor: recolorByName({ RoofTiles_Red: col(s.c).multiplyScalar(.8) }) });
      if (g) g.scale.set(s.w / m.w, s.h * 1.15, Math.min(s.w / m.w, 22 / m.d));
      const sign = new THREE.Mesh(geo(new THREE.PlaneGeometry(s.w * .8, s.w * .2)), own(new THREE.MeshBasicMaterial({ map: own(signTex(s.l, s.c)), toneMapped: false })));
      sign.position.set(s.x + s.w / 2, s.h * 1.15 + 2, s.z + 6.5); world.add(sign); occluders.push({ g: sign, x: s.x + s.w / 2, z: s.z, plain: true });
      glow(s.x + s.w / 2, s.h * .7, s.z + 4, 34, 0xffb060, .6);
      if (Q > 0 && (by('stall').indexOf(s) % 6 === 0)) { const l = new THREE.PointLight(0xffa050, 2500, 90, 1.5); l.position.set(s.x + s.w / 2, s.h * .8, s.z + 8); world.add(l); }
    }
    // light strings between poles
    const poles = by('pole');
    if (poles.length) {
      const pm = std({ color: '#3a2a1e', roughness: .9 }), pg = geo(new THREE.CylinderGeometry(.5, .7, 1, 6).translate(0, .5, 0));
      const im = new THREE.InstancedMesh(pg, pm, poles.length); poles.forEach((p, i) => { tmpM.makeScale(1, p.h, 1).setPosition(p.x, 0, p.z); im.setMatrixAt(i, tmpM); }); im.castShadow = Q > 0; world.add(im);
      const pts = [], cs = [], palette = [[1, .55, .15], [1, .2, .25], [1, .85, .3], [.3, .8, 1], [.5, 1, .4]];
      poles.forEach(p => { if (!p.next) return; const q = p.next, n = 14; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(p.x + (q.x - p.x) * t, p.h - Math.sin(t * Math.PI) * 6, p.z + (q.z - p.z) * t); cs.push(...palette[((i + Math.round(p.x)) % 5 + 5) % 5]); } });
      lights(pts, cs, 9, .35);
    }
    for (const w of by('wheel')) {
      const g = single('ferris', w.x, w.z, w.hub + w.R, 0, { fade: false });
      const rim = []; const cs = [];
      for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283; rim.push(w.x + Math.cos(a) * w.R * .92, w.hub * .93 + Math.sin(a) * w.R * .92, w.z + 4); cs.push(...(i % 2 ? [1, .4, .7] : [1, .8, .3])); }
      lights(rim, cs, 12, .5);
    }
    for (const b of by('bldg')) addBuilding(b);
    for (const t of by('tower')) addTower(t);
    for (const l of by('lamp')) single('streetlight', l.x, l.z, 22, r() * 6, { fade: false });
    for (const h of by('house')) addHouse(h);
    for (const b of by('boat')) {
      const sail = !b.dry && r() < .3, g = single(sail ? 'sailboat' : 'rowboat', b.x, b.z, sail ? 20 : 5, b.a, { y: b.dry ? 0 : waterY - 1.2, fade: false });
      if (!b.dry && g) { const p0 = r() * 6; anim.push(t => { g.position.y = waterY - 1.4 + Math.sin(t * 1.3 + p0) * .5; g.rotation.z = Math.sin(t * 1.1 + p0) * .05; }); }
      if (g && b.dry) g.rotation.z = .25;
    }
    for (const c of by('camel')) { const g = single('camel', c.x, c.z, 15, c.dir > 0 ? Math.PI / 2 : -Math.PI / 2, { fade: false }); if (g) { const p0 = c.p; anim.push(t => { g.rotation.y += Math.sin(t * .2 + p0) * .0015; }); } }
    for (const f of by('fire')) {
      single('bonfire', f.x, f.z, 6, 0, { fade: false });
      const flames = []; for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))); s.position.set(f.x + (i - 2) * 1.6, 7, f.z + (i % 2) * 1.5); s.scale.set(7, 14, 1); world.add(s); flames.push(s); }
      glow(f.x, 8, f.z, 140, 0xff8a30, .45);
      warm.position.set(f.x, 14, f.z); warm.color.set(L.warm || '#ff9a40'); warm.distance = 320; warm.intensity = 9000;
      anim.push(t => { warm.intensity = 8000 + Math.sin(t * 13) * 900 + Math.sin(t * 7.3) * 700; flames.forEach((s, i) => { const k = 1 + Math.sin(t * (9 + i) + i) * .18; s.scale.set(7 * k, 14 * k, 1); }); });
      // sparks
      const sp = [], sc = []; for (let i = 0; i < 40; i++) { sp.push(f.x, 8 + Math.random() * 40, f.z); sc.push(1, .6, .2); }
      const sparks = lights(sp, sc, 4, .8), sa = sparks.geometry.attributes.position;
      anim.push((t, dt) => { for (let i = 0; i < sa.count; i++) { let y = sa.getY(i) + dt * (14 + (i % 5) * 3); if (y > 60) y = 8; sa.setY(i, y); sa.setX(i, f.x + Math.sin(t * 2 + i) * (y - 8) * .15); } sa.needsUpdate = true; });
    }
    if (HW.scene === 'mela') { warm.color.set(L.warm); warm.distance = 360; warm.intensity = 12000; anim.push(() => { const me = HW.people[0]; warm.position.set(me.x, 40, me.z); }); }
    // street life: autos, scooters, cows, chai carts, tea houses, diyas, rangoli
    const props = by('prop'), kinds = [...new Set(props.map(p => p.t))];
    for (const kd of kinds) {
      const items = props.filter(p => p.t === kd).map(p => ({ x: p.x, z: p.z, a: p.a, s: 1 }));
      const g = propSet(kd, items, std, { scale: HW.PH / 1.7, shadow: Q > 0 && kd !== 'diya' }); g.traverse(o => { if (o.isInstancedMesh) { own(o.geometry); if (!o.material.userData.owned) own(o.material); } }); world.add(g);
      if (kd === 'diya' && Q > 0) lights(items.flatMap(t => [t.x, 1.4, t.z]), items.flatMap(() => [1, .62, .25]), 6, .9);
    }
    for (const rg of by('rangoli')) { const m = rangoli(rg.seed, rg.s); m.position.set(rg.x, .2 + waterY, rg.z); m.rotation.y = rg.seed; own(m.geometry); own(m.material); own(m.userData.tex); world.add(m); }
    // the wider crowd past the edge, so a mela feels like thousands, not forty
    const FAR = { mela: [640, 1150, 700], city: [560, 1000, 160] }[HW.scene];
    if (FAR && Q > 0) { const fc = farCrowd(Math.round(FAR[2] * (Q === 2 ? 1 : .5)), FAR[0], FAR[1], HW.PH / 1.7, 7); world.add(fc); fxs.push(fc); disposables.push({ dispose: fc.userData.dispose }); }
    // vehicles you can get into
    rides3 = [];
    for (const r of S.rides || []) { const g = propSet(r.t, [{ x: 0, z: 0, a: 0 }], std, { scale: HW.PH / 1.7, shadow: Q > 0 }); g.traverse(o => { if (o.isInstancedMesh) { own(o.geometry); own(o.material); } }); world.add(g); rides3.push([r, g]); }
    // things in the sky
    const skyFx = [];
    if (HW.scene === 'mela') skyFx.push(kites(Q === 2 ? 9 : 5, 400, HW.PH));
    if (HW.scene === 'beach' && !S.storm) skyFx.push(kites(4, 300, HW.PH));
    if (HW.scene === 'flood') skyFx.push(helicopter(HW.PH, 520, S.tod === 'night' || L.night));
    if (HW.scene === 'desert') skyFx.push(balloon(HW.PH, { x: -300, z: -700 }));
    if (HW.scene === 'trek' && S.tod !== 'night') skyFx.push(gliders(Q === 0 ? 1 : 3, HW.PH, 500));
    if (HW.scene === 'city') skyFx.push(helicopter(HW.PH, 700, true));
    for (const o of skyFx) { o.traverse(m => { if (m.isMesh || m.isLine) { own(m.geometry); own(m.material); m.castShadow = false; } }); world.add(o); fxs.push(o); }
    const stands = by('stand'); if (stands.length) addStands(stands);
    for (const f of by('flood')) addFloodlight(f);
    for (const k of by('kiosk')) addKiosk(k.p);
    if (S.flags !== false) for (const f of by('flags')) addFlags(f);

    // rings on the ground: your range, the hovered person's, and the hop ripples
    rangeRing = ringMesh(); hoverRing = ringMesh();
    for (let i = 0; i < 30; i++) ringPool.push(ringMesh());

    // weather and life
    const sc = HW.scene, addFx = o => { if (!o) return; o.traverse(x => { if (x.geometry) x.geometry.userData.own = true; if (x.material) own(x.material); }); world.add(o); fxs.push(o); };
    if (S.rain && !HW.reduce) addFx(rain(S.rain, S.wind, Q));
    if (sc === 'desert' && !HW.reduce) addFx(drift('sand', glowTex, Q));
    if (sc === 'trek' && S.tod === 'night') addFx(drift('fireflies', glowTex, Q));
    if ((sc === 'mela' || sc === 'stadium') && !HW.reduce) {
      // bursts ahead of the camera, low enough to be on screen
      const f = fireworks(glowTex, Q, () => { const F = HW.FW, h = Math.hypot(F.x, F.z) || 1, d = 700; return { x: cam.position.x + F.x / h * d, z: cam.position.z + F.z / h * d, y: Math.max(60, cam.position.y + d * Math.tan(.33 - HW.cam.pitch)) }; }); f.userData.onBurst = () => { if (HW.boom) HW.boom(); }; addFx(f);
    }
    if (sc === 'trek' && S.tod !== 'night') addFx(birds(Q ? 9 : 5));
    R3.rain = !!(S.rain && !HW.reduce);

    // light bouncing off the scene's own sky, so metal and wet things reflect
    const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(sky.geometry, sky.material));
    const gnd = new THREE.Mesh(new THREE.CircleGeometry(400, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col(L.tint).multiplyScalar(.35) })); gnd.position.y = -6; envScene.add(gnd);
    if (envRT) envRT.dispose();
    envRT = pmrem.fromScene(envScene, .02, .1, 20000); scene3.environment = envRT.texture; scene3.environmentIntensity = L.night ? .25 : .35;
    gnd.geometry.dispose(); gnd.material.dispose();
    applyMood();
  }

  function ringMesh() { const m = new THREE.Mesh(ringGeo, own(ringMaterial())); m.visible = false; m.renderOrder = 5; m.frustumCulled = false; world.add(m); return m; }

  let facades = null;
  function addBuilding(b) {
    if (!facades) { facades = [1, 2, 3, 4].map(s => { const t = facadeTex(s * 977, .07); t.wrapS = t.wrapT = THREE.RepeatWrapping; return [t, emissiveFrom(t)]; }); }
    const [t, e] = facades[Math.abs(Math.round(b.x * 7 + b.z)) % 4];
    const m = std({ map: t, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 1.2, color: '#8a92a4', roughness: .85 });
    const g = geo(new THREE.BoxGeometry(b.w, b.h, b.d));
    const uv = g.attributes.uv; // windows a fixed size, however big the block is
    for (let i = 0; i < uv.count; i++) { const f = Math.floor(i / 4); const w = f < 2 ? b.d : b.w; uv.setXY(i, uv.getX(i) * w / 26, uv.getY(i) * (f === 2 || f === 3 ? b.d / 26 : b.h / 52)); }
    const mesh = new THREE.Mesh(g, m); mesh.position.set(b.x + b.w / 2, b.h / 2, b.z - b.d / 2); mesh.castShadow = Q > 0; mesh.receiveShadow = true; world.add(mesh);
    const roof = new THREE.Mesh(geo(new THREE.BoxGeometry(b.w * .3, 3, b.d * .3)), std({ color: '#20242c' })); roof.position.set(b.x + b.w * .6, b.h + 1.5, b.z - b.d * .4); world.add(roof);
    occluders.push({ g: mesh, x: b.x + b.w / 2, z: b.z - b.d / 2 });
  }
  function addTower(t) {
    const g = new THREE.Group(), m = std({ color: '#7a7e86', roughness: .6, metalness: .6 });
    const leg = geo(new THREE.CylinderGeometry(.5, .8, t.h, 5));
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const l = new THREE.Mesh(leg, m); l.position.set(dx * 3.2, t.h / 2, dz * 3.2); l.rotation.set(dz * .025, 0, -dx * .025); g.add(l); }
    const brace = geo(new THREE.BoxGeometry(8, .4, .4));
    for (let y = 8; y < t.h; y += 10) for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(brace, m); b.position.y = y; b.rotation.set(0, k * Math.PI / 2, (y / 10 % 2 ? .5 : -.5)); b.position.x = k === 1 ? 3 : k === 3 ? -3 : 0; b.position.z = k === 0 ? 3 : k === 2 ? -3 : 0; g.add(b); }
    const panel = geo(new THREE.BoxGeometry(2, 9, 1));
    for (let k = 0; k < 3; k++) { const p = new THREE.Mesh(panel, std({ color: '#d8dade', roughness: .5 })); const a = k * 2.1; p.position.set(Math.cos(a) * 4, t.h - 6, Math.sin(a) * 4); p.rotation.y = -a; g.add(p); }
    g.position.set(t.x, 0, t.z); g.traverse(o => { o.castShadow = Q > 0; }); world.add(g);
  }
  const houseMats = {};
  function addHouse(h) {
    const key = h.c + h.roof;
    if (!houseMats[key]) houseMats[key] = [std({ color: h.c, map: wallTex, roughness: .95 }), std({ color: h.roof, roughness: .8 })];
    const [wm, rm] = houseMats[key];
    const g = new THREE.Group();
    const walls = new THREE.Mesh(geo(new THREE.BoxGeometry(h.w, h.h, h.d)), wm); walls.position.y = h.h / 2; g.add(walls);
    const rg = geo(new THREE.CylinderGeometry(1, 1, 1, 3, 1).rotateZ(Math.PI / 2).rotateY(Math.PI / 2)); // a triangular prism
    const roof = new THREE.Mesh(rg, rm); roof.scale.set(h.w * .58 + 1.5, h.h * .5, h.d / 1 + 1.6); roof.rotation.y = Math.PI / 2; roof.position.y = h.h + h.h * .2;
    roof.scale.set(h.d * .62 + 1.2, h.h * .42, h.w + 2); g.add(roof);
    g.position.set(h.x + h.w / 2, 0, h.z - h.d / 2); g.traverse(o => { o.castShadow = Q > 0; o.receiveShadow = true; }); world.add(g);
    occluders.push({ g, x: h.x + h.w / 2, z: h.z - h.d / 2 });
  }
  function addStands(stands) {
    const pos = [], idx = [], nrm = []; let v = 0;
    const quad = (a, b, c, d, n) => { pos.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) nrm.push(...n); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; };
    for (const s of stands) {
      const p = (a, R, y) => [Math.cos(a) * R, y, Math.sin(a) * R];
      const am = (s.a0 + s.a1) / 2, out = [Math.cos(am), 0, Math.sin(am)];
      quad(p(s.a0, s.r0, s.y1), p(s.a1, s.r0, s.y1), p(s.a1, s.r1, s.y1), p(s.a0, s.r1, s.y1), [0, 1, 0]); // seats
      quad(p(s.a0, s.r0, 0), p(s.a1, s.r0, 0), p(s.a1, s.r0, s.y1), p(s.a0, s.r0, s.y1), [-out[0], 0, -out[2]]); // riser
      if (s.t === 4) quad(p(s.a0, s.r1, s.y1), p(s.a1, s.r1, s.y1), p(s.a1, s.r1, s.y1 + 26), p(s.a0, s.r1, s.y1 + 26), [-out[0], 0, -out[2]]); // back wall
    }
    const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, std({ color: '#4a5060', roughness: .9, side: THREE.DoubleSide })); m.receiveShadow = true; world.add(m);
    // the crowd: small figures on every step, holding phones up
    const n = stands.length * (Q === 2 ? 7 : 4), body = geo(new THREE.CapsuleGeometry(1.3, 3.2, 3, 6).translate(0, 2.9, 0));
    const crowd = new THREE.InstancedMesh(body, std({ roughness: .9 }), n), cc = new THREE.Color(), lp = [], lc = [];
    const shirts = ['#2E6E8E', '#8E3B46', '#5B7A2E', '#7A5A9E', '#C9A227', '#3E8E7E', '#9E5B2E', '#E5232F', '#ECE9DC', '#FF7A1A'];
    let i = 0;
    for (const s of stands) for (let k = 0; k < n / stands.length; k++) {
      const a = s.a0 + (s.a1 - s.a0) * (k + .5) / (n / stands.length) + (Math.random() - .5) * .01, R = (s.r0 + s.r1) / 2 + (Math.random() - .5) * 6;
      const x = Math.cos(a) * R, z = Math.sin(a) * R; tmpM.makeRotationY(-a).setPosition(x, s.y1, z); crowd.setMatrixAt(i, tmpM); crowd.setColorAt(i, cc.set(shirts[(i * 7) % shirts.length])); i++;
      if (Math.random() < .5) { lp.push(x - Math.cos(a) * 1.5, s.y1 + 8, z - Math.sin(a) * 1.5); lc.push(.9, .95, 1); }
    }
    crowd.count = i; world.add(crowd);
    lights(lp, lc, 5, .9);
  }
  function addFloodlight(f) {
    const g = new THREE.Group(), m = std({ color: '#6a6e78', metalness: .6, roughness: .5 });
    const pole = new THREE.Mesh(geo(new THREE.CylinderGeometry(1.4, 2.4, 140, 8)), m); pole.position.y = 70; g.add(pole);
    const frame = new THREE.Mesh(geo(new THREE.BoxGeometry(34, 18, 3)), std({ color: '#2a2e36', metalness: .5, roughness: .6 })); frame.position.y = 148; frame.lookAt(-f.x, 60, -f.z); g.add(frame);
    g.position.set(f.x, 0, f.z); world.add(g);
    const pts = [], cs = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { pts.push(f.x - 12 + i * 8, 142 + j * 6, f.z); cs.push(1, 1, .95); }
    const p = lights(pts, cs, 20, 0);
    glow(f.x * .97, 148, f.z * .97, 130, 0xeef2ff, .45);
  }
  function addKiosk(p) {
    const c = col(p.c), g = new THREE.Group();
    const pad = new THREE.Mesh(geo(new THREE.CylinderGeometry(10, 11, 1, 32)), std({ color: '#2a2c26', roughness: .8 })); pad.position.y = .5 + waterY; g.add(pad);
    const edge = new THREE.Mesh(geo(new THREE.TorusGeometry(10.3, .35, 6, 48).rotateX(Math.PI / 2)), own(new THREE.MeshBasicMaterial({ color: c, toneMapped: false }))); edge.position.y = 1.05 + waterY; g.add(edge);
    const pm = std({ color: '#e8e2d2', roughness: .6 });
    for (const [dx, dz] of [[-6, -4], [6, -4], [-6, 4], [6, 4]]) { const post = new THREE.Mesh(geo(new THREE.CylinderGeometry(.5, .5, 14, 6)), pm); post.position.set(dx, 7 + waterY, dz); g.add(post); }
    const roof = new THREE.Mesh(geo(new THREE.BoxGeometry(16, 1.4, 12)), std({ color: c, roughness: .5 })); roof.position.y = 14.6 + waterY; g.add(roof);
    const desk = new THREE.Mesh(geo(new THREE.BoxGeometry(10, 5, 3)), std({ color: '#3a3a34', roughness: .7 })); desk.position.set(0, 2.5 + waterY, 2); g.add(desk);
    const screen = new THREE.Mesh(geo(new THREE.PlaneGeometry(7, 4)), own(new THREE.MeshBasicMaterial({ color: c.clone().lerp(col('#ffffff'), .35), toneMapped: false }))); screen.position.set(0, 6.5 + waterY, 3.6); screen.rotation.x = -.35; g.add(screen);
    g.traverse(o => { if (o.isMesh) { o.castShadow = Q > 0; o.receiveShadow = true; } });
    // a soft beam of light so you can find it from far away
    const beam = new THREE.Mesh(geo(new THREE.CylinderGeometry(2, 4, 260, 20, 1, true).translate(0, 130, 0)), own(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: c }, t: { value: 0 }, k: { value: 1 } },
      vertexShader: 'varying float h; varying vec3 n, v; void main(){ h = position.y / 260.; n = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.); v = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 c; uniform float t, k; varying float h; varying vec3 n, v; void main(){ float rim = pow(1. - abs(dot(n, v)), 1.5); float a = k * (1. - h) * (1. - h) * (.12 + .3 * rim) * (.85 + .15 * sin(t * 2. + h * 9.)); gl_FragColor = vec4(c * a, 1.); }',
    })));
    beam.position.y = 15 + waterY; g.add(beam);
    const orb = glow(0, 22 + waterY, 0, 16, c, 1); world.remove(orb); g.add(orb);
    g.position.set(p.x, 0, p.z); world.add(g);
    anim.push(t => { beam.material.uniforms.t.value = t; beam.material.uniforms.k.value = Math.min(1, Math.max(0, (Math.hypot(cam.position.x - p.x, cam.position.z - p.z) - 120) / 380)); orb.position.y = 22 + waterY + Math.sin(t * 2 + p.x) * 1.5; const on = HW.near === p; orb.scale.setScalar(on ? 22 : 16); });
  }
  function addFlags(f) {
    const pts = [], cs = [], cols = [[.18, .43, .56], [1, 1, 1], [.9, .14, .18], [.36, .48, .18], [.79, .64, .15]];
    const m = std({ color: '#3a2a1e' }), pg = geo(new THREE.CylinderGeometry(.4, .5, 16, 5).translate(0, 8, 0));
    const a = new THREE.Mesh(pg, m), b = new THREE.Mesh(pg, m); a.position.set(f.x, 0, f.z); b.position.set(f.x + f.w, 0, f.z); world.add(a, b);
    const tri = [], tc = []; const n = 16;
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + .7) / n, y0 = 15 - Math.sin(t0 * Math.PI) * 5, y1 = 15 - Math.sin(t1 * Math.PI) * 5, x0 = f.x + f.w * t0, x1 = f.x + f.w * t1;
      tri.push(x0, y0, f.z, x1, y1, f.z, (x0 + x1) / 2, (y0 + y1) / 2 - 3.5, f.z); const c = cols[i % 5]; for (let k = 0; k < 3; k++) tc.push(...c);
    }
    const g = geo(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3)); g.computeVertexNormals();
    const fl = new THREE.Mesh(g, std({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 })); world.add(fl);
    const base = tri.slice(); anim.push(t => { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) { const w = Math.sin(t * 3 + i * .3) * 1.4; p[i + 8] = base[i + 8] + w; p[i + 6] = base[i + 6] + w * .3; } g.attributes.position.needsUpdate = true; });
  }

  /* --- people --- */
  const CHARS = ['char_casual', 'char_hoodie', 'char_woman', 'char_beach', 'char_woman2', 'char_man', 'char_dress'];
  const FEM_M = ['char_woman', 'char_woman2', 'char_dress'], MALE_M = ['char_casual', 'char_hoodie', 'char_beach', 'char_man'];
  // varied clothes and skin: festival colours, and the range of skin tones you see in India
  const CLOTH = ['#D9661A', '#8E1B3A', '#1F7A7A', '#C9A227', '#B5285E', '#33449A', '#EDE6D6', '#5B7A2E', '#7A4E2D', '#2E4A6B', '#6A3FA0', '#C4462C'];
  const SKIN3 = ['#8D5524', '#A86B3C', '#C68642', '#7A4A2A', '#B97A4A', '#E0AC69'];
  const varMats = new Map();
  function variant(mat, v) {
    const n = (mat.name || '').toLowerCase();
    if (/eye|brow/.test(n)) return mat;
    const key = mat.uuid + '|' + v; let m = varMats.get(key); if (m) return m;
    m = mat.clone();
    if (/skin/.test(n)) m.color.set(SKIN3[v % SKIN3.length]).multiplyScalar(/dark/.test(n) ? .8 : 1);
    else if (/hair/.test(n)) { if (v % 6 === 5) m.color.set('#B9B6AC'); }
    else { let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) | 0; m.color.set(CLOTH[Math.abs(h + v * 5) % CLOTH.length]); }
    varMats.set(key, m); return m;
  }
  /** A spare phone on a little stand, dropped to bridge a gap. */
  function drone3(p) {
    const wrap = new THREE.Group(), d = droneMesh(std); d.scale.setScalar(HW.PH / 1.7 * 2.2); wrap.add(d); world.add(wrap);
    d.traverse(o => { if (o.isMesh) { own(o.geometry); o.castShadow = Q > 0; } });
    const pg = glow(0, 0, 0, HW.PH * .5, 0xff7a1a, .8); world.remove(pg); wrap.add(pg);
    return { p, wrap, relay: true, droneR: true, d, pg, scr: null };
  }
  function relay3(p) {
    const wrap = new THREE.Group(), PH = HW.PH;
    const leg = std({ color: 0x2a2e24, roughness: .8 });
    const post = new THREE.Mesh(geo(new THREE.CylinderGeometry(.04, .06, 1, 6)), leg); post.scale.set(PH, PH * .38, PH); post.position.y = PH * .19; post.castShadow = Q > 0;
    const scr = own(new THREE.MeshBasicMaterial({ color: 0xff7a1a, toneMapped: false }));
    const phone = new THREE.Mesh(phoneGeo, scr); phone.scale.setScalar(PH * 1.4); phone.position.y = PH * .5; phone.rotation.x = -.25;
    const pg = glow(0, PH * .5, 0, PH * .45, 0xff7a1a, .7); world.remove(pg);
    wrap.add(post, phone, pg); world.add(wrap);
    return { p, wrap, relay: true, scr, pg, phone };
  }
  const phoneGeo = new THREE.BoxGeometry(.09, .16, .015);
  function person3(p, i) {
    if (p.drone) return drone3(p);
    if (p.relay) return relay3(p);
    // a name's character matches it: women get a woman's model, men a man's
    const pool = p.g === 'f' ? FEM_M : p.g === 'm' ? MALE_M : CHARS;
    let name = p.me ? 'char_hoodie' : pool[i % pool.length];
    if (!models[name]) { let have = pool.filter(n => models[n]); if (!have.length) have = CHARS.filter(n => models[n]); name = have[i % have.length]; }
    const m = models[name];
    const root = cloneSkinned(m.root), wrap = new THREE.Group();
    const v = p.me ? -1 : (i * 7 + 3) % 24;
    root.traverse(o => { if (o.isMesh) { o.castShadow = Q > 0; o.receiveShadow = true; o.frustumCulled = false; if (v >= 0) o.material = variant(o.material, v); } });
    const s = HW.PH / m.size.y; root.scale.setScalar(s * (p.me ? 1.04 : p.kid ? .64 : .94 + (i % 5) * .03)); root.position.y = -m.box.min.y * s; wrap.add(root);
    const mixer = new THREE.AnimationMixer(root), acts = {};
    for (const a of m.anims) { const k = a.name.split('|').pop(); acts[k] = mixer.clipAction(a); }
    if (acts.Idle2 && i % 3 === 1) acts.Idle = acts.Idle2; // a calmer stance for some
    const idle = acts.Idle; idle.play(); idle.time = Math.random() * 2;
    let wrist = null; root.traverse(o => { if (o.isBone && (o.name === 'Wrist.R' || o.name === 'MiddleHand.R')) wrist = o; });
    const scr = own(new THREE.MeshBasicMaterial({ color: 0xff7a1a, toneMapped: false }));
    const phone = new THREE.Mesh(phoneGeo, scr); phone.scale.setScalar(HW.PH * .55); phone.rotation.x = -.5;
    const pg = glow(0, 0, 0, HW.PH * .5, 0xff7a1a, .8); world.remove(pg);
    world.add(wrap); wrap.add(phone, pg);
    return { p, g: p.g, wrap, root, mixer, acts, cur: idle, wrist, phone, pg, scr, yaw: Math.random() * 6 };
  }
  function play(rec, k, speed = 1) {
    const a = rec.acts[k] || rec.acts.Idle; a.timeScale = speed;
    if (rec.cur === a) return; a.reset().play(); rec.cur.crossFadeTo(a, .25, false); rec.cur = a;
  }
  const wv = new THREE.Vector3();
  /** The closest move a character has: not every model can clap or sit. */
  const ALT = { Wave: ['Wave', 'Jump', 'Clap'], Interact: ['Interact', 'Idle2'], Clap: ['Clap', 'Wave', 'Jump'], Sit: ['Sit', 'Idle2'] };
  const pick = (rec, k) => (ALT[k] || [k]).find(a => rec.acts[a]) || 'Idle';
  function updatePeople(dt) {
    const list = HW.people, seen = new Set();
    list.forEach((p, i) => {
      let rec = people3.get(p);
      if (rec && !rec.relay && !p.me && rec.g !== p.g) { rec.mixer.stopAllAction(); world.remove(rec.wrap); people3.delete(p); rec = null; }   // renamed for a story: swap the body
      if (!rec) { rec = person3(p, i); people3.set(p, rec); }
      seen.add(p);
      rec.wrap.position.set(p.x, HW.gh(p.x, p.z) + (p.jy || 0) + (p.fy || 0), p.z);
      if (rec.droneR) { rec.d.userData.tick(HW.time); rec.d.rotation.z = (p.svx || 0) * -.003; rec.d.rotation.x = (p.svz || 0) * .003; return; }
      if (p.me) rec.wrap.visible = HW.view !== 'fpp';
      const ride = p.me && p.ride;
      if (ride) { // sit on the seat, facing where the vehicle points
        const st = SEAT[ride.t] || SEAT.scooter, k = HW.PH / 1.7, fx = Math.sin(ride.a), fz = Math.cos(ride.a);
        rec.wrap.position.set(p.x + fx * st[0] * k, HW.gh(p.x, p.z) + st[1] * k + (ride.t === 'boat' ? waterY - 1 + rideBob : 0), p.z + fz * st[0] * k);
        rec.yaw = ride.a; rec.wrap.rotation.y = rec.yaw; play(rec, 'Idle', .5); rec.mixer.update(dt); sitPose(rec, ride.t); placePhone(rec, p); return;
      }
      if (rec.relay) { const on = p.inMesh; if (rec.on !== on) { rec.on = on; rec.scr.color.setHex(on ? 0xff7a1a : 0x3a4038); rec.pg.visible = on; } rec.phone.rotation.y = HW.time * .6; return; }
      if (p.moving && (p.vx || p.vz)) { const want = Math.atan2(p.vx, p.vz); let d = want - rec.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); rec.yaw += d * Math.min(1, dt * (p.me ? 7 : 10)); }
      else if (p.me) { /* keep */ }
      rec.wrap.rotation.y = rec.yaw;
      const fast = p.me ? !!p.running : p.help > HW.time;
      if (p.jy && rec.acts.Jump) play(rec, 'Jump', 1.4);
      else if (p.moving) play(rec, fast ? 'Run' : 'Walk', fast ? (p.me ? 1.25 : 1) : p.me ? 1.6 : Math.max(.6, (p.sp || 12) / 13));
      else if (p.me && HW.walkie) play(rec, pick(rec, 'Interact'), 1);
      else if (p.act && p.actUntil > HW.time) play(rec, pick(rec, p.act), 1);
      else if (p.sit && rec.acts.Sit) play(rec, 'Sit', 1);
      else if (p.cheer && (Math.sin(HW.time * .7 + i) > .3)) play(rec, pick(rec, 'Clap'), 1);
      else play(rec, 'Idle', 1);
      // the phone glows orange when it is part of the mesh, red when its owner needs help
      const state = p.help > HW.time ? 2 : p.inMesh ? 1 : 0;
      if (rec.state !== state) { rec.state = state; const c = state === 2 ? 0xe5232f : state === 1 ? 0xff7a1a : 0x3a4038; rec.scr.color.setHex(c); rec.pg.material.color.setHex(c); rec.pg.visible = state > 0; }
      rec.mixer.update(dt * (HW.reduce ? .6 : 1));
      placePhone(rec, p);
    });
    for (const [p, rec] of people3) if (!seen.has(p)) { world.remove(rec.wrap); people3.delete(p); }
  }
  function placePhone(rec, p) {
      if (rec.wrist) {
        rec.wrap.updateMatrixWorld(true); rec.wrist.getWorldPosition(wv); rec.wrap.worldToLocal(wv);
        rec.phone.position.set(wv.x, wv.y + HW.PH * .05, wv.z + HW.PH * .015); rec.pg.position.copy(rec.phone.position);
        rec.phone.getWorldPosition(wv); p.hand = { x: wv.x, z: wv.z };
      }
  }
  // seat position per vehicle: [metres forward of the middle, height of the rider's feet origin]
  const SEAT = { scooter: [-.3, .06], auto: [.3, .2], jeep: [-.36, .12], boat: [-.1, -.28] };
  let rideBob = 0;
  // no sitting clip in these characters, so bend the joints on top of the idle pose. Each bend is a turn
  // about the rider's own left-right axis, converted into the bone's frame, so twisted bone axes don't matter.
  const qa = new THREE.Quaternion(), qp = new THREE.Quaternion(), qi = new THREE.Quaternion(), ax = new THREE.Vector3();
  function bendAbout(b, axis, ang) {
    if (!b) return;
    b.parent.getWorldQuaternion(qp); qi.copy(qp).invert(); qa.setFromAxisAngle(axis, ang);
    b.quaternion.premultiply(qi.multiply(qa).multiply(qp)); b.updateMatrixWorld(true);
  }
  const SIT = { scooter: { hip: -1.42, knee: 1.5, arm: -.8, elbow: -.45, open: .06 }, auto: { hip: -1.45, knee: 1.45, arm: -.95, elbow: -.4, open: .1 },
    jeep: { hip: -1.45, knee: 1.45, arm: -1.0, elbow: -.4, open: .1 }, boat: { hip: -1.5, knee: 1.55, arm: -.25, elbow: -.2, open: .16 } };
  function sitPose(rec, t) {
    if (!rec.bones) { rec.bones = {}; for (const n of ['UpperLeg.L', 'UpperLeg.R', 'LowerLeg.L', 'LowerLeg.R', 'UpperArm.L', 'UpperArm.R', 'LowerArm.L', 'LowerArm.R']) rec.bones[n] = rec.root.getObjectByName(n) || rec.root.getObjectByName(n.replace('.', '')); }
    const B = rec.bones, P = SIT[t] || SIT.scooter;
    rec.wrap.updateMatrixWorld(true);
    const right = ax.set(1, 0, 0).applyQuaternion(rec.wrap.quaternion).clone(), up = new THREE.Vector3(0, 1, 0);
    for (const sd of ['L', 'R']) {
      const m = sd === 'L' ? 1 : -1;
      bendAbout(B['UpperLeg.' + sd], right, P.hip); bendAbout(B['UpperLeg.' + sd], up, P.open * m);   // thigh forward, knees a touch apart
      bendAbout(B['LowerLeg.' + sd], right, P.knee);                                                  // shin back down
      bendAbout(B['UpperArm.' + sd], right, P.arm); bendAbout(B['LowerArm.' + sd], right, P.elbow);   // reach for the bars
    }
  }

  /* --- every frame --- */
  let t3 = 0, fpsT = 0, fpsN = 0, slow = 0, last = performance.now();
  function frame(dt) {
    const S = HW.S, me = HW.people[0]; t3 += dt;
    // camera: the same one the drawn world uses, so labels sit on the right spot
    const C = HW.C, FW = HW.FW, U2 = HW.UP, W = HW.W, H = HW.H;
    cam.fov = 2 * Math.atan(H / 2 / HW.F) * 180 / Math.PI; cam.aspect = W / H;
    cam.setViewOffset(W, H, 0, H / 2 - HW.CY, W, H);
    cam.position.set(C.x, C.y, C.z); cam.up.set(U2.x, U2.y, U2.z); cam.lookAt(C.x + FW.x, C.y + FW.y, C.z + FW.z); cam.updateProjectionMatrix();
    sky.position.copy(cam.position);
    for (const h of hills) { if (h.userData.skyDir) h.position.copy(cam.position).add(h.userData.skyDir); else if (h.userData.sky) h.position.copy(cam.position); else h.position.set(HW.cam.x, 0, HW.cam.z * .3); }
    for (const c of clouds) { c.position.x += dt * (S.wind ? 14 : 5); if (c.position.x - cam.position.x > 3600) c.position.x -= 7200; }
    // sun and its shadows follow you
    if (S.sunMoves) { sun.userData.L.set(S.L[0], Math.max(.35, S.L[1]), S.L[2]).normalize(); const d = new THREE.Vector3(S.sun.x, S.sun.y, S.sun.z).normalize().multiplyScalar(6500); for (const g of sunGlows) g.userData.skyDir.copy(d); }
    const Ld = sun.userData.L; sun.target.position.set(me.x, 0, me.z); sun.position.set(me.x + Ld.x * 600, Ld.y * 600, me.z + Ld.z * 600);
    const sc = sun.shadow.camera, ext = Q === 2 ? 260 : 200; if (sc.right !== ext) { sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 10; sc.far = 1400; sc.updateProjectionMatrix(); }
    // lightning
    const fl = Math.max(0, HW.flash || 0); sky.material.uniforms.flash.value = fl * .8; hemi.intensity = (curL || LOOK.trek).hemi[2] * (1 + fl * 2.5);
    if (palms) for (const [g, list, name] of palms) { if (!g) continue; const parts = models[name].meshes; g.children.forEach((im, pi) => { list.forEach((t, i) => { tmpQ.setFromAxisAngle(UPY, t.ry); swayQ.setFromAxisAngle(XAX, Math.sin(t3 * 1.7 + t.p) * .06 + .05); tmpQ.premultiply(swayQ); tmpS.setScalar(t.s); tmpV.set(t.x, 0, t.z); tmpM.compose(tmpV, tmpQ, tmpS).multiply(parts[pi].matrix); im.setMatrixAt(i, tmpM); }); im.instanceMatrix.needsUpdate = true; }); }
    for (const f of anim) f(t3, dt);
    rideBob = Math.sin(t3 * 2) * .3;
    for (const [r, g] of rides3) { g.position.set(r.x, HW.gh(r.x, r.z) + (r.t === 'boat' ? waterY - 1 + rideBob : 0), r.z); g.rotation.y = r.a - Math.PI / 2; g.rotation.z = r.t === 'boat' ? Math.sin(t3 * 1.6) * .03 : 0; }
    const ps = HW.H * renderer.getPixelRatio() * .9; for (const o of fxs) o.userData.tick(t3, cam, ps, me, dt);
    updatePeople(dt);
    // range rings
    const ry = waterY + .25;
    setRing(rangeRing, me.x, me.z, HW.RANGE, '#FF7A1A', .85, .07, 1.8, 1);
    if (HW.photo) rangeRing.visible = false;
    const hv = HW.hover; if (hv && !hv.me) setRing(hoverRing, hv.x, hv.z, HW.RANGE, '#ECE9DC', .6, 0, 1.3, 1); else hoverRing.visible = false;
    const rs = HW.rings; ringPool.forEach((m, i) => { const r = rs[i]; if (!r) { m.visible = false; return; } const flash = r.kind === 'flash', rad = flash ? r.max : 2 + r.age * r.max; const [c, a] = cssColor(r.col); setRing(m, r.x, r.z, rad, c, (1 - r.age) * (flash ? .5 : .9) * a, flash ? .12 : 0, flash ? 1.4 : 2.6, 0); });
    rangeRing.position.y = ry + HW.gh(me.x, me.z); hoverRing.position.y = ry + (hv ? HW.gh(hv.x, hv.z) : 0); ringPool.forEach(m => { m.position.y = ry + .05; });
    // whatever stands between the camera and you turns see-through
    const meV = HW.P(me.x, 0, me.z);
    for (const o of occluders) {
      if (Math.abs(o.x - me.x) > 500 || Math.abs(o.z - me.z) > 500) { if (o.faded) fade(o, false); continue; }
      const v = HW.P(o.x, 0, o.z), hide = !!(meV && v && v.d < meV.d - 25 && Math.abs(v.x - meV.x) < W * .28);
      if (hide !== !!o.faded) fade(o, hide);
    }
    if (post) post.comp.render(dt); else renderer.render(scene3, cam);
    // keep an eye on the frame rate; step down, and in the end hand back to the drawn world
    const now = performance.now(); fpsN++; fpsT += now - last; last = now;
    if (fpsT > 3000) { const fps = fpsN * 1000 / fpsT; fpsN = 0; fpsT = 0; if (!FORCE && dt > 0 && document.visibilityState === 'visible') { if (fps < 28 && Q > 0) { Q--; setQuality(); } else if (fps < 20 && Q === 0) { if (++slow >= 2) stop(); } else slow = 0; } }
  }
  function setRing(m, x, z, R, c, alpha, fill, lw, dash) {
    m.visible = true; m.position.x = x; m.position.z = z; m.scale.set(R, 1, R);
    const u = m.material.uniforms; if (c.isColor) u.color.value.copy(c); else u.color.value.set(c);
    u.alpha.value = alpha; u.fill.value = fill; u.R.value = R; u.lw.value = lw; u.dash.value = dash && !HW.reduce ? 1 : dash; u.t.value = HW.reduce ? 0 : -t3 * 1.1;
  }
  const fadeMats = new Map();
  function fade(o, on) {
    o.faded = on;
    o.g.traverse(m => {
      if (!m.isMesh) return;
      if (on) { m.userData.mat = m.material; let f = fadeMats.get(m.material); if (!f) { f = m.material.clone(); f.transparent = true; f.opacity = .25; f.depthWrite = false; fadeMats.set(m.material, f); } m.material = f; m.castShadow = false; }
      else if (m.userData.mat) { m.material = m.userData.mat; m.castShadow = Q > 0; }
    });
  }
  function stop() {
    stopped = true; HW.plug(null); dom.style.opacity = '0'; setTimeout(() => { dom.remove(); renderer.dispose(); }, 600);
    console.info('Hopping Valley: this device is happier with the lighter world');
  }

  let stopped = false;
  const R3 = {
    canvas: dom,
    build(S) {
      const sc = HW.scene;
      if (ready(sc)) { fadeMats.clear(); build(S); dom.style.opacity = '1'; return; }
      // not fetched yet: show the drawn world for a moment, then come back
      dom.style.opacity = '0'; HW.plug(null); progress(sc);
      ensure(sc).then(() => { if (!stopped && HW.scene === sc) HW.plug(R3); }, () => {});
    },
    resize(w, h, dpr) { setQuality(); },
    frame(dt) { frame(dt); },
    get quality() { return Q; },
  };
  /** A small "loading 3D" note with progress while a scene's files arrive. */
  let chip = null;
  function progress(sc) {
    const need = [...CHARS_FIRST, ...(NEEDS[sc] || [])];
    if (!chip) { chip = document.createElement('div'); chip.className = 'w3d-load'; chip.setAttribute('aria-hidden', 'true'); host.appendChild(chip); }
    const upd = () => { const n = need.filter(x => models[x] || tex[x]).length; chip.style.setProperty('--p', n / need.length); chip.textContent = (document.documentElement.lang === 'hi' ? '3D लोड हो रहा है' : 'Loading 3D') + ` · ${Math.round(n / need.length * 100)}%`; chip.hidden = n >= need.length || HW.scene !== sc; if (!chip.hidden) setTimeout(upd, 150); };
    upd();
  }
  // fetch a scene's files as soon as someone points at its button
  document.querySelectorAll('.w-scenes button').forEach(b => b.addEventListener('pointerenter', () => { if (!conn.saveData) ensure(b.dataset.scene).catch(() => {}); }));
  setQuality();
  HW.plug(R3);
  // the rest of the cast, then swap the crowd over once
  if (!conn.saveData) setTimeout(() => Promise.allSettled([...CHARS_M.filter(n => !CHARS_FIRST.includes(n)), 'char_man', 'char_dress'].map(fetchOne)).then(() => {
    for (const rec of people3.values()) if (!rec.relay && !rec.p.me) { rec.mixer.stopAllAction(); world.remove(rec.wrap); people3.delete(rec.p); }
  }), LITE ? 5000 : 4000);
  requestAnimationFrame(() => { dom.style.transition = 'opacity .7s'; dom.style.opacity = '1'; });
  // on a fast desktop, quietly fetch the other scenes so switching is instant
  if (Q === 1 && !conn.saveData && !/(^|-)2g|3g/.test(conn.effectiveType || '')) setTimeout(() => Object.keys(NEEDS).forEach(sc => ensure(sc).catch(() => {})), 25000);
  if (Q === 2 && !conn.saveData) setTimeout(() => Object.keys(NEEDS).forEach(sc => ensure(sc).catch(() => {})), 9000);
  window.__world3d = { get quality() { return Q; }, renderer, scene: scene3, camera: cam, get recs() { return people3; }, get people() { return people3.size; }, stop };
}

// start once the page itself has loaded and the browser has a quiet moment
function boot() {
  const go = () => { const HW = window.__hcWorld; if (HW) start(HW); else document.addEventListener('hc-world', () => start(window.__hcWorld), { once: true }); };
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 300));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
}
if (!SKIP) boot();
