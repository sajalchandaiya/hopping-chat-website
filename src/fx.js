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

/** A small flock circling high up, wings flapping. */
export function birds(n = 9) {
  const grp = new THREE.Group();
  const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -1.2, 0, 0, 1.2, 4.5, 0, 0], 3)); wing.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ color: 0x1c1a18, side: THREE.DoubleSide, fog: true });
  const list = [];
  for (let i = 0; i < n; i++) {
    const b = new THREE.Group(), l = new THREE.Mesh(wing, mat), r = new THREE.Mesh(wing, mat); r.scale.x = -1; b.add(l, r); b.scale.setScalar(2.2); grp.add(b);
    list.push({ b, l, r, a: Math.random() * 6.28, R: 260 + Math.random() * 120, h: 150 + Math.random() * 60, sp: .05 + Math.random() * .03, ph: Math.random() * 6, off: [(Math.random() - .5) * 60, (Math.random() - .5) * 60] });
  }
  grp.userData.tick = (t, cam, H, me) => {
    for (const q of list) {
      q.a += q.sp * .016; const x = me.x + Math.cos(q.a) * q.R + q.off[0], z = me.z + Math.sin(q.a) * q.R + q.off[1];
      q.b.position.set(x, q.h + Math.sin(t * .5 + q.ph) * 6, z); q.b.rotation.y = -q.a;
      const f = Math.sin(t * 9 + q.ph) * .6; q.l.rotation.z = f; q.r.rotation.z = -f;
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
