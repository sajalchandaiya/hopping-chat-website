/* Weather, life and finishing for the 3D world: rain, blowing sand, fireflies,
 * fireworks, birds, a glow on bright lights and a colour mood per scene.
 * Everything is drawn on the graphics card from a few numbers per frame.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

/** Rain as falling streaks in a box that follows the camera. */
export function rain(amount, wind, Q) {
  const N = Math.round((Q === 2 ? 5000 : Q === 1 ? 2600 : 1200) * amount);
  const pos = new Float32Array(N * 2 * 3), seed = new Float32Array(N * 2 * 3), end = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const a = Math.random(), b = Math.random(), c = Math.random(); for (let k = 0; k < 2; k++) { seed.set([a, b, c], (i * 2 + k) * 3); end[i * 2 + k] = k; } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 3)); g.setAttribute('end', new THREE.BufferAttribute(end, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, wind: { value: wind ? 1 : 0 } },
    vertexShader: `attribute vec3 seed; attribute float end; uniform float t, wind; uniform vec3 c; varying float a;
      void main(){
        float B = 420., Hh = 260., sp = 520. + seed.z * 160.;
        vec2 v = vec2(wind * 160., 0.);
        float y = mod(seed.y * Hh - t * sp, Hh);
        vec3 p = vec3(c.x + (fract(seed.x + (t * v.x) / (2. * B)) - .5) * 2. * B, y, c.z + (seed.z - .5) * 2. * B);
        p += vec3(v.x, -sp, 0.) * end * .026;
        a = (1. - end * .7) * .34;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(.78,.84,.92,a); }',
  });
  const o = new THREE.LineSegments(g, m); o.frustumCulled = false;
  o.userData.tick = (t, cam) => { m.uniforms.t.value = t; m.uniforms.c.value.set(cam.position.x, 0, cam.position.z); };
  return o;
}

/** Points that drift: sand in the wind, or fireflies at night. */
export function drift(kind, glowTex, Q) {
  const fire = kind === 'fireflies', N = fire ? (Q ? 160 : 70) : (Q === 2 ? 1800 : 800);
  const pos = new Float32Array(N * 3), seed = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) seed.set([Math.random(), Math.random(), Math.random()], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: fire ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false,
    uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, map: { value: glowTex }, scale: { value: 1 }, fire: { value: fire ? 1 : 0 } },
    vertexShader: `attribute vec3 seed; uniform float t, scale, fire; uniform vec3 c; varying float a;
      void main(){
        float B = fire > .5 ? 320. : 380.;
        vec3 p;
        if (fire > .5) {
          p = vec3(c.x + (seed.x - .5) * 2. * B + sin(t * .7 + seed.z * 40.) * 8., 2. + seed.y * 16. + sin(t * 1.3 + seed.x * 30.) * 2.5, c.z + (seed.z - .5) * 2. * B + cos(t * .6 + seed.y * 50.) * 8.);
          a = pow(max(0., sin(t * (1.2 + seed.y) + seed.x * 60.)), 6.);
        } else {
          p = vec3(c.x + (fract(seed.x + t * (.018 + seed.z * .02)) - .5) * 2. * B, seed.y * seed.y * 50. + sin(t * 2. + seed.z * 20.) * 2., c.z + (seed.z - .5) * 2. * B);
          a = .35;
        }
        vec4 mv = viewMatrix * vec4(p, 1.);
        gl_PointSize = (fire > .5 ? 3.2 : 3.) * scale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform sampler2D map; uniform float fire; varying float a;
      void main(){ float k = texture2D(map, gl_PointCoord).a; if (fire > .5) gl_FragColor = vec4(vec3(1.,.95,.45) * k * a * 1.1, 1.); else gl_FragColor = vec4(.86,.72,.52, k * a); }`,
  });
  const o = new THREE.Points(g, m); o.frustumCulled = false;
  o.userData.tick = (t, cam, H) => { m.uniforms.t.value = t; m.uniforms.c.value.set(cam.position.x, 0, cam.position.z); m.uniforms.scale.value = H; };
  return o;
}

/** Fireworks: a few bursts at a time, each a ball of sparks that falls and fades. */
export function fireworks(glowTex, Q, at) {
  const K = 6, P = Q === 2 ? 160 : 90, N = K * P;
  const dir = new Float32Array(N * 3), idx = new Float32Array(N), pos = new Float32Array(N * 3);
  for (let k = 0; k < K; k++) for (let i = 0; i < P; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * 6.283, r = Math.sqrt(1 - u * u), s = .85 + Math.random() * .3;
    dir.set([r * Math.cos(th) * s, u * s, r * Math.sin(th) * s], (k * P + i) * 3); idx[k * P + i] = k;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('dir', new THREE.BufferAttribute(dir, 3)); g.setAttribute('idx', new THREE.BufferAttribute(idx, 1));
  const starts = new Array(K).fill(-99), cents = Array.from({ length: K }, () => new THREE.Vector3()), cols = Array.from({ length: K }, () => new THREE.Color());
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { t: { value: 0 }, st: { value: starts }, ce: { value: cents }, co: { value: cols }, map: { value: glowTex }, scale: { value: 1 } },
    vertexShader: `attribute vec3 dir; attribute float idx; uniform float t, scale; uniform float st[${K}]; uniform vec3 ce[${K}]; uniform vec3 co[${K}]; varying vec3 vc; varying float a;
      void main(){
        int k = int(idx + .5); float age = t - st[k];
        vec3 p = ce[k] + dir * 95. * (1. - exp(-age * 2.2)) - vec3(0., 14. * age * age, 0.);
        a = age < 0. || age > 2.6 ? 0. : (1. - age / 2.6) * (.6 + .4 * sin(age * 30. + idx));
        vc = co[k];
        vec4 mv = viewMatrix * vec4(p, 1.); gl_PointSize = 8. * scale / -mv.z; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: 'uniform sampler2D map; varying vec3 vc; varying float a; void main(){ float k = texture2D(map, gl_PointCoord).a; gl_FragColor = vec4(vc * pow(k, 1.6) * a * 1.5, 1.); }',
  });
  const o = new THREE.Points(g, m); o.frustumCulled = false;
  const PAL = [0xff7a1a, 0xffd24a, 0xe4407a, 0x6ad1ff, 0x9bd35a, 0xffffff];
  let next = 1, k = 0;
  o.userData.tick = (t, cam, H) => {
    m.uniforms.t.value = t; m.uniforms.scale.value = H;
    if (t > next) {
      next = t + 1.2 + Math.random() * 2.2; k = (k + 1) % K;
      const c = at(); starts[k] = t; cents[k].set(c.x + (Math.random() - .5) * 500, c.y + Math.random() * 70, c.z + (Math.random() - .5) * 160);
      cols[k].setHex(PAL[(Math.random() * PAL.length) | 0]);
      if (o.userData.onBurst) o.userData.onBurst();
    }
  };
  return o;
}

/* ---------- birds: house crows flapping, black kites soaring. Built facing +z, wings along x. ---------- */
function flatXZ(pts, y = 0) {   // a flat shape in the x–z plane
  const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ShapeGeometry(sh);
  g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g;
}
const BIRD = {
  crow: { body: 0x1b1b20, neck: 0x55565c, beak: 0x141416, s: 2.3, tail: [[-.34, -1.05], [.34, -1.05], [.55, -2.25], [0, -2.4], [-.55, -2.25]],
    inner: [[.25, .55], [2.1, .45], [2.3, -.55], [.25, -.75]],
    outer: [[0, .45], [1.5, .3], [2.5, -.15], [2.45, -.45], [2.05, -.4], [2.15, -.75], [1.7, -.6], [1.75, -.95], [1.25, -.7], [1.2, -.95], [.7, -.65], [0, -.55]] },
  kite: { body: 0x4a3626, neck: 0x6b5440, beak: 0x2a2018, s: 3.1, tail: [[-.3, -1.05], [.3, -1.05], [.7, -2.6], [.35, -2.4], [0, -2.15], [-.35, -2.4], [-.7, -2.6]],
    inner: [[.25, .6], [2.6, .55], [2.8, -.6], [.25, -.8]],
    outer: [[0, .55], [1.9, .35], [3.1, -.1], [3.05, -.45], [2.6, -.4], [2.75, -.8], [2.2, -.62], [2.3, -1.0], [1.7, -.72], [1.7, -1.0], [1.0, -.7], [0, -.6]] },
};
const birdKit = {};
function kit(kind) {
  if (birdKit[kind]) return birdKit[kind]; const K = BIRD[kind];
  const lam = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true, side: THREE.DoubleSide });
  const body = new THREE.SphereGeometry(1, 10, 7); body.scale(.42, .38, 1.15);
  const head = new THREE.SphereGeometry(.36, 9, 7); head.translate(0, .12, 1.3);
  const neck = new THREE.SphereGeometry(.38, 8, 6); neck.scale(1, .95, .9); neck.translate(0, .06, .95);
  const beak = new THREE.ConeGeometry(.13, kind === 'kite' ? .38 : .55, 6); beak.rotateX(Math.PI / 2); beak.translate(0, .08, kind === 'kite' ? 1.75 : 1.85);
  return (birdKit[kind] = { K, m: { body: lam(K.body), neck: lam(K.neck), beak: lam(K.beak) }, body, head, neck, beak, tail: flatXZ(K.tail, -.02), inner: flatXZ(K.inner), outer: flatXZ(K.outer) });
}
function birdMesh(kind) {
  const k = kit(kind), b = new THREE.Group(), M = (g, m) => new THREE.Mesh(g, m);
  b.add(M(k.body, k.m.body), M(k.head, k.m.body), M(k.neck, k.m.neck), M(k.beak, k.m.beak), M(k.tail, k.m.body));
  const wings = [1, -1].map(sd => {   // shoulder → inner wing → wrist → outer wing with the finger feathers
    const sh = new THREE.Group(); sh.position.set(.18 * sd, .1, .1); sh.scale.x = sd; const inner = M(k.inner, k.m.body); sh.add(inner);
    const wr = new THREE.Group(); wr.position.x = k.K.inner[1][0]; wr.add(M(k.outer, k.m.body)); sh.add(wr); b.add(sh); return { sh, wr };
  });
  b.scale.setScalar(k.K.s); return { b, wings };
}
/** A few birds circling high up: crows flapping, kites gliding on the thermals. */
export function birds(n = 9) {
  const grp = new THREE.Group(), list = [];
  for (let i = 0; i < n; i++) {
    const kind = i % 3 === 2 ? 'kite' : 'crow', { b, wings } = birdMesh(kind); grp.add(b);
    list.push({ b, wings, kind, a: Math.random() * 6.28, R: (kind === 'kite' ? 300 : 240) + Math.random() * 120, h: (kind === 'kite' ? 190 : 140) + Math.random() * 60,
      sp: kind === 'kite' ? .035 + Math.random() * .015 : .05 + Math.random() * .03, ph: Math.random() * 6, off: [(Math.random() - .5) * 60, (Math.random() - .5) * 60] });
  }
  grp.userData.tick = (t, cam, H, me) => {
    for (const q of list) {
      q.a += q.sp * .016; const x = me.x + Math.cos(q.a) * q.R + q.off[0], z = me.z + Math.sin(q.a) * q.R + q.off[1];
      q.b.position.set(x, q.h + Math.sin(t * .5 + q.ph) * 6, z); q.b.rotation.set(0, -q.a, 0);
      let f, lag;
      if (q.kind === 'kite') {   // mostly gliding with a slight upward V, a few slow flaps now and then
        const burst = Math.max(0, Math.sin(t * .35 + q.ph) - .85) * 6.7; f = .12 + Math.sin(t * 5 + q.ph) * .45 * burst; lag = .1 + Math.sin(t * 5 + q.ph - .6) * .35 * burst;
        q.b.rotation.z = .28;     // banked into the circle
      } else { f = Math.sin(t * 8 + q.ph) * .55 + .05; lag = Math.sin(t * 8 + q.ph - .7) * .5; q.b.rotation.z = .12; }
      for (const w of q.wings) { w.sh.rotation.z = f; w.wr.rotation.z = lag; }
    }
  };
  return grp;
}

/** Glow on lights and a colour mood. Used on strong devices only. */
export function makeComposer(renderer, scene, cam, W, H) {
  const comp = new EffectComposer(renderer);
  comp.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .4, .35, .92); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tint: { value: new THREE.Color(1, 1, 1) }, sat: { value: 1 }, vig: { value: .25 }, con: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 tint; uniform float sat, vig, con; varying vec2 vUv;
      void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 x = c.rgb;
        float l = dot(x, vec3(.299,.587,.114)); x = mix(vec3(l), x, sat); x = (x - .5) * con + .5; x *= tint;
        vec2 d = vUv - .5; x *= 1. - vig * dot(d, d) * 2.2; gl_FragColor = vec4(x, c.a); }`,
  });
  comp.addPass(grade);
  return { comp, bloom, grade };
}
/** Per scene: tint, saturation, contrast, vignette, glow strength. */
export const MOOD = {
  trek: { tint: [1.02, 1, .97], sat: 1.06, con: 1.04, vig: .22, bloom: .25 },
  mela: { tint: [1.04, .99, .94], sat: 1.12, con: 1.05, vig: .3, bloom: .3 },
  city: { tint: [.95, .98, 1.05], sat: .92, con: 1.06, vig: .34, bloom: .5 },
  flood: { tint: [.97, 1, 1.02], sat: .85, con: 1.02, vig: .3, bloom: .3 },
  beach: { tint: [.97, 1, 1.03], sat: .88, con: 1.05, vig: .3, bloom: .3 },
  desert: { tint: [1.03, .99, .95], sat: 1.05, con: 1.05, vig: .32, bloom: .42 },
  stadium: { tint: [1, 1, 1.02], sat: 1.05, con: 1.06, vig: .28, bloom: .32 },
};

/* ---------- ripples: around legs in flood water, and rain drops landing ---------- */
let ringTex = null;
function ringTexture() {
  if (ringTex) return ringTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 40, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.6, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill();
  ringTex = new THREE.CanvasTexture(c); return ringTex;
}
/** A pool of flat rings on the water. spawn(x, z, size, life) starts one. */
export function ripples(n, y, color = 0xdfe8e4) {
  const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), list = [];
  const g = new THREE.Group(); g.renderOrder = 2;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: ringTexture(), color, transparent: true, depthWrite: false, opacity: 0 }));
    m.visible = false; m.position.y = y; g.add(m); list.push({ m, age: 1, life: 1, size: 1 });
  }
  let next = 0;
  g.userData.spawn = (x, z, size, life = 1.4, a = .55) => { const r = list[next]; next = (next + 1) % n; r.age = 0; r.life = life; r.size = size; r.a = a; r.m.position.x = x; r.m.position.z = z; r.m.visible = true; };
  g.userData.tick = (t, cam, ps, me, dt = 1 / 60) => {
    for (const r of list) {
      if (!r.m.visible) continue; r.age += dt; const k = r.age / r.life;
      if (k >= 1) { r.m.visible = false; continue; }
      r.m.scale.setScalar(r.size * (.25 + k)); r.m.material.opacity = r.a * (1 - k) * Math.min(1, k * 6);
    }
  };
  return g;
}

/** Foam lines that roll in from the sea and break on the sand. */
export function breakers(shore, y) {
  const g = new THREE.Group(), waves = [];
  const c = document.createElement('canvas'); c.width = 8; c.height = 64; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.95)'); gr.addColorStop(.7, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 8, 64); const tex = new THREE.CanvasTexture(c);
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9000, 22, 60, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, color: 0xf4f8f6, transparent: true, depthWrite: false, opacity: 0 }));
    m.position.y = y; g.add(m); waves.push({ m, off: i / 3, base: m.geometry.attributes.position.array.slice() });
  }
  g.userData.tick = t => {
    for (const w of waves) {
      const k = (t / 7 + w.off) % 1, z = shore - 150 + k * 150;
      w.m.position.z = z; w.m.material.opacity = k < .6 ? k / .6 * .55 : k < .85 ? .55 + (k - .6) * 1.6 : Math.max(0, .95 - (k - .85) * 6.3);
      w.m.scale.z = 1 + Math.max(0, k - .8) * 6; // spreads out as it breaks
      const p = w.m.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3) p[i + 2] = w.base[i + 2] + Math.sin(w.base[i] * .012 + w.off * 9) * 5;
      w.m.geometry.attributes.position.needsUpdate = true;
    }
  };
  return g;
}

/* ---------- the wider crowd: hundreds of cheap figures past the edge of the playable area ---------- */
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export function farCrowd(n, inner, outer, PH, seed = 1) {
  let s = seed * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const body = mergeGeometries([new THREE.CylinderGeometry(.17, .22, .62, 6).translate(0, .62, 0), new THREE.CylinderGeometry(.08, .1, .34, 5).translate(-.07, .17, 0), new THREE.CylinderGeometry(.08, .1, .34, 5).translate(.07, .17, 0)]);
  const head = new THREE.SphereGeometry(.12, 8, 6).translate(0, 1.04, 0);
  const CL = ['#D9661A', '#8E1B3A', '#1F7A7A', '#C9A227', '#B5285E', '#33449A', '#EDE6D6', '#5B7A2E', '#6A3FA0', '#C4462C'].map(c => new THREE.Color(c));
  const SK = ['#8D5524', '#A86B3C', '#C68642', '#7A4A2A', '#B97A4A'].map(c => new THREE.Color(c));
  const mb = new THREE.InstancedMesh(body, new THREE.MeshStandardMaterial({ roughness: .9 }), n), mh = new THREE.InstancedMesh(head, new THREE.MeshStandardMaterial({ roughness: .8 }), n);
  const F = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = inner + Math.sqrt(r()) * (outer - inner);
    F.push({ a, d, w: (r() < .5 ? -1 : 1) * (.6 + r() * .9) / d, still: r() < .35, ph: r() * 6, k: (.85 + r() * .3) * PH });
    mb.setColorAt(i, CL[(r() * CL.length) | 0]); mh.setColorAt(i, SK[(r() * SK.length) | 0]);
  }
  const g = new THREE.Group(); g.add(mb, mh); mb.frustumCulled = mh.frustumCulled = false;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), sc = new THREE.Vector3();
  let frame = 0;
  g.userData.tick = (t, cam, ps, me, dt = 1 / 60) => {
    if (frame++ % 2) return; // half rate is plenty this far away
    for (let i = 0; i < n; i++) {
      const f = F[i]; if (!f.still) f.a += f.w * dt * 2 * 12;
      const bob = f.still ? 0 : Math.abs(Math.sin(t * 6 + f.ph)) * .04 * f.k;
      p.set(Math.cos(f.a) * f.d, bob, Math.sin(f.a) * f.d); q.setFromAxisAngle(up, f.still ? f.ph : -f.a + (f.w > 0 ? 0 : Math.PI)); sc.setScalar(f.k);
      m4.compose(p, q, sc); mb.setMatrixAt(i, m4); mh.setMatrixAt(i, m4);
    }
    mb.instanceMatrix.needsUpdate = mh.instanceMatrix.needsUpdate = true;
  };
  g.userData.tick(0); g.userData.dispose = () => { body.dispose(); head.dispose(); mb.material.dispose(); mh.material.dispose(); mb.dispose(); mh.dispose(); };
  return g;
}

/* ---------- things in the sky: kites, a rescue helicopter, a hot-air balloon, paragliders ---------- */
const flat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, side: THREE.DoubleSide, ...o });
export function kites(n, around, PH) {
  const g = new THREE.Group(), list = [], cols = ['#E5232F', '#F2C200', '#1F7A7A', '#6A3FA0', '#FF7A1A', '#2E7D32', '#E91E63'];
  for (let i = 0; i < n; i++) {
    const k = new THREE.Group(), s = PH * .9;
    const sh = new THREE.Shape(); sh.moveTo(0, 1); sh.lineTo(.7, 0); sh.lineTo(0, -1.1); sh.lineTo(-.7, 0); sh.closePath();
    const body = new THREE.Mesh(new THREE.ShapeGeometry(sh), flat(cols[i % cols.length])); body.scale.setScalar(s); k.add(body);
    const tail = new THREE.Mesh(new THREE.PlaneGeometry(.12 * s, 2.4 * s).translate(0, -1.2 * s - 1.1 * s, 0), flat(cols[(i + 3) % cols.length])); k.add(tail);
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * around;
    list.push({ k, x: Math.cos(a) * d, z: Math.sin(a) * d, h: 140 + Math.random() * 120, ph: Math.random() * 6 }); g.add(k);
  }
  g.userData.tick = t => { for (const o of list) {
    const x = o.x + Math.sin(t * .5 + o.ph) * 14, y = o.h + Math.sin(t * .8 + o.ph) * 10, z = o.z + Math.cos(t * .4 + o.ph) * 10;
    o.k.position.set(x, y, z); o.k.rotation.set(Math.sin(t * 1.3 + o.ph) * .25, t * .1 + o.ph, Math.sin(t * 1.1 + o.ph) * .35);
  } };
  return g;
}
export function helicopter(PH, R = 520, night = false) {
  const g = new THREE.Group(), s = PH / 1.7;
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.4, 14, 10).scale(1.6, 1, 1), flat('#E8E2D2')); g.add(body);
  const stripe = new THREE.Mesh(new THREE.SphereGeometry(1.42, 14, 10, 0, Math.PI * 2, 1.2, .5).scale(1.6, 1, 1), flat('#E5232F')); g.add(stripe);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(.18, .32, 4.2, 6).rotateZ(Math.PI / 2).translate(-3.8, .3, 0), flat('#E8E2D2')); g.add(boom);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(.6, 1.2, .1).translate(-5.8, .9, 0), flat('#E5232F')); g.add(fin);
  for (const z of [-.7, .7]) g.add(new THREE.Mesh(new THREE.BoxGeometry(3, .08, .1).translate(0, -1.4, z), flat('#333')));
  const rotor = new THREE.Mesh(new THREE.BoxGeometry(9, .05, .35).translate(0, 1.5, 0), flat('#222', { transparent: true, opacity: .7 })); g.add(rotor);
  const tailR = new THREE.Mesh(new THREE.BoxGeometry(1.4, .04, .18).rotateX(Math.PI / 2).translate(-5.9, .9, .15), flat('#222')); g.add(tailR);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6).translate(0, -1, 0), new THREE.MeshBasicMaterial({ color: 0xff3030, toneMapped: false })); g.add(beacon);
  let spot = null;
  if (night) { spot = new THREE.Mesh(new THREE.ConeGeometry(14, 60, 20, 1, true).translate(0, -30, 0), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); spot.scale.set(1 / s, 1 / s, 1 / s); g.add(spot); }
  g.scale.setScalar(s);
  g.userData.tick = t => {
    const a = t * .12; g.position.set(Math.cos(a) * R, 170 + Math.sin(t * .3) * 8, Math.sin(a) * R); g.rotation.set(0, -a - Math.PI / 2 + Math.PI, Math.sin(t * .5) * .05);
    rotor.rotation.y = t * 30; tailR.rotation.z = t * 40; beacon.visible = Math.sin(t * 6) > .3;
  };
  return g;
}
export function balloon(PH, at) {
  const g = new THREE.Group(), s = PH / 1.7 * 2.2, cols = ['#E5232F', '#F2C200', '#FF7A1A', '#1F7A7A'];
  for (let i = 0; i < 8; i++) { const seg = new THREE.Mesh(new THREE.SphereGeometry(2.6, 6, 14, i / 8 * Math.PI * 2, Math.PI * 2 / 8).scale(1, 1.2, 1), flat(cols[i % 4])); g.add(seg); }
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1, .8, 1).translate(0, -4.4, 0), flat('#7A5A3A')));
  for (const [x, z] of [[.45, .45], [-.45, .45], [.45, -.45], [-.45, -.45]]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.7).translate(x, -3.3, z), flat('#555')));
  const fire = new THREE.Mesh(new THREE.SphereGeometry(.25, 8, 6).translate(0, -3.5, 0), new THREE.MeshBasicMaterial({ color: 0xffa040, toneMapped: false })); g.add(fire);
  g.scale.setScalar(s);
  g.userData.tick = t => { g.position.set(at.x + Math.sin(t * .05) * 200, 260 + Math.sin(t * .2) * 20, at.z + Math.cos(t * .04) * 120); g.rotation.y = t * .05; fire.visible = Math.sin(t * 1.7) > .2; };
  return g;
}
export function gliders(n, PH, around) {
  const g = new THREE.Group(), list = [];
  for (let i = 0; i < n; i++) {
    const p = new THREE.Group(), s = PH / 1.7;
    const wing = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 1.6, 16, 1, true, -.9, 1.8).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), flat(['#FF7A1A', '#1F7A7A', '#E5232F'][i % 3])); wing.position.y = 2.5; p.add(wing);
    p.add(new THREE.Mesh(new THREE.BoxGeometry(.4, .9, .3).translate(0, -1.3, 0), flat('#333')));
    p.scale.setScalar(s * 2); g.add(p); list.push({ p, R: 200 + Math.random() * around, h: 300 + Math.random() * 150, ph: Math.random() * 6, w: .05 + Math.random() * .04 });
  }
  g.userData.tick = t => { for (const o of list) { const a = t * o.w + o.ph; o.p.position.set(Math.cos(a) * o.R, o.h + Math.sin(t * .1 + o.ph) * 30, Math.sin(a) * o.R); o.p.rotation.set(0, -a, .25); } };
  return g;
}
