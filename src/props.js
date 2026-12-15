/*
 * Everyday Indian street things, built from simple shapes so there is nothing to download
 * and no licence to worry about: auto-rickshaws, scooters, cows, a chai stall, a tea house,
 * diyas and rangoli. Each kind is drawn with one instanced mesh per part, so 20 autos cost
 * the same few draw calls as one.
 */
import * as THREE from 'three';

const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cyl = (r0, r1, h, n, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const g = new THREE.CylinderGeometry(r0, r1, h, n); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };

/** Parts of each kind: [geometry, colour, options]. Sizes are in metres; people are about 1.7 m. */
function parts(kind, k) {
  const P = [];
  if (kind === 'auto') {
    // the yellow-and-green three-wheeler
    P.push([box(2.4, .9, 1.3, 0, .75, 0), '#2E7D32']);                         // green lower body
    P.push([box(1.7, 1.0, 1.32, -.25, 1.65, 0), '#F2C200']);                     // yellow canopy sides
    P.push([box(2.0, .12, 1.4, -.2, 2.2, 0), '#1C1C1A']);                         // black roof
    P.push([box(.12, 1.0, 1.2, .95, 1.6, 0), '#8FB3C0', { metal: .4, rough: .2 }]); // windscreen
    P.push([cyl(.32, .32, .25, 12, 1.0, .32, 0, Math.PI / 2), '#151515']);        // front wheel
    P.push([cyl(.32, .32, .25, 12, -.8, .32, .62, Math.PI / 2), '#151515']);       // back wheels
    P.push([cyl(.32, .32, .25, 12, -.8, .32, -.62, Math.PI / 2), '#151515']);
    P.push([box(.08, .18, .3, 1.22, .95, 0), '#FFF6D0', { glow: 1 }]);              // headlamp
  } else if (kind === 'scooter') {
    P.push([box(1.3, .35, .45, 0, .55, 0), k % 2 ? '#C62828' : '#1565C0']);
    P.push([box(.5, .5, .5, -.35, .75, 0), k % 2 ? '#C62828' : '#1565C0']);
    P.push([box(.55, .12, .42, -.3, 1.05, 0), '#222']);                            // seat
    P.push([box(.12, .8, .12, .55, 1.0, 0), '#333']);                              // stem
    P.push([box(.08, .08, .7, .55, 1.4, 0), '#222']);                              // handlebar
    P.push([cyl(.22, .22, .12, 10, .55, .22, 0, Math.PI / 2), '#111']);
    P.push([cyl(.22, .22, .12, 10, -.5, .22, 0, Math.PI / 2), '#111']);
  } else if (kind === 'cow') {
    const c = ['#EDE8DC', '#C9B79C', '#8C6E52'][k % 3];
    P.push([box(1.7, .8, .7, 0, 1.15, 0), c]);                                     // body
    P.push([box(.45, .45, .38, 1.05, 1.35, 0), c]);                                // head
    P.push([box(.2, .2, .3, 1.32, 1.25, 0), '#D9A79A']);                           // muzzle
    P.push([cyl(.04, .02, .3, 5, 1.0, 1.7, .14, 0, -.5), '#E8E0C8']);               // horns
    P.push([cyl(.04, .02, .3, 5, 1.0, 1.7, -.14, 0, -.5), '#E8E0C8']);
    P.push([box(.5, .35, .72, .25, 1.6, 0), c]);                                   // hump
    for (const [x, z] of [[.6, .22], [.6, -.22], [-.6, .22], [-.6, -.22]]) P.push([box(.16, .8, .16, x, .4, z), c]);
    P.push([cyl(.03, .03, .7, 4, -.9, 1.0, 0, 0, .2), c]);                          // tail
  } else if (kind === 'chai') {
    // a small cart with a kettle on a stove
    P.push([box(2.2, .9, 1.1, 0, .9, 0), '#6D4C33']);
    P.push([box(2.3, .08, 1.2, 0, 1.38, 0), '#B0B0A8', { metal: .6, rough: .3 }]);
    P.push([cyl(.22, .26, .35, 12, .5, 1.6, 0), '#C0C0B8', { metal: .8, rough: .25 }]); // kettle
    P.push([cyl(.28, .28, .12, 12, .5, 1.45, 0), '#FF7A1A', { glow: .8 }]);             // flame
    for (let i = 0; i < 5; i++) P.push([cyl(.05, .04, .1, 6, -.6 + i * .16, 1.47, .3), '#F4EFE6']); // glasses
    P.push([box(2.6, .06, 1.8, 0, 2.6, 0), '#E5232F']);                              // awning
    for (const [x, z] of [[-1.2, .8], [1.2, .8], [-1.2, -.8], [1.2, -.8]]) P.push([cyl(.04, .04, 2.6, 5, x, 1.3, z), '#3A3A34']);
  } else if (kind === 'teahouse') {
    P.push([box(5, 2.8, 4, 0, 1.4, 0), '#B98B5E']);
    P.push([box(5.8, .3, 5, 0, 3.0, .3), '#5B4030']);
    P.push([box(1.0, 1.9, .1, 0, .95, 2.03), '#3A2A1E']);
    P.push([box(1.0, .7, .1, -1.6, 1.7, 2.03), '#FFD58A', { glow: .7 }]);
    P.push([box(1.0, .7, .1, 1.6, 1.7, 2.03), '#FFD58A', { glow: .7 }]);
    P.push([box(3, .5, .8, 0, .25, 3.3), '#7A5A3A']);                                // bench
  } else if (kind === 'boat') {
    // a small flat-bottomed rescue boat with an outboard
    P.push([box(3.2, .5, 1.5, 0, .35, 0), '#E8E2D2']);
    P.push([box(3.3, .14, 1.6, 0, .66, 0), '#E5232F']);                           // gunwale stripe
    P.push([box(.9, .5, 1.52, 1.75, .45, 0).rotateZ(.35), '#E8E2D2']);            // bow
    P.push([box(.4, .7, .4, -1.75, .75, 0), '#222']);                              // outboard
    P.push([box(.5, .12, 1.3, -.3, .7, 0), '#7A5A3A']);                            // seat
  } else if (kind === 'jeep') {
    P.push([box(3.0, .9, 1.6, 0, .85, 0), '#556B2F']);
    P.push([box(1.6, .75, 1.55, -.45, 1.7, 0), '#4A5E28']);
    P.push([box(.08, .7, 1.4, .38, 1.65, 0), '#8FB3C0', { metal: .4, rough: .2 }]);
    P.push([box(.5, .12, 1.7, -.45, 2.1, 0), '#2A2A24']);
    for (const [x, z] of [[1, .8], [1, -.8], [-1, .8], [-1, -.8]]) P.push([cyl(.38, .38, .3, 12, x, .38, z, Math.PI / 2), '#141414']);
    P.push([cyl(.36, .36, .25, 10, -1.6, 1.0, 0, 0, Math.PI / 2), '#141414']);       // spare wheel
    P.push([box(.06, .16, .3, 1.52, .95, .5), '#FFF6D0', { glow: 1 }]);
    P.push([box(.06, .16, .3, 1.52, .95, -.5), '#FFF6D0', { glow: 1 }]);
  } else if (kind === 'diya') {
    P.push([cyl(.12, .07, .08, 8, 0, .04, 0), '#B5652E']);
    P.push([cyl(.03, .0, .12, 5, 0, .16, 0), '#FFB347', { glow: 1 }]);
  }
  return P;
}

/** One instanced mesh per part. items: [{x, z, a, s}] */
export function propSet(kind, items, std, opts = {}) {
  const g = new THREE.Group(); if (!items.length) return g;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sc = new THREE.Vector3(), pos = new THREE.Vector3();
  // two colour variants for some kinds
  const variants = kind === 'scooter' || kind === 'cow' ? [0, 1, 2] : [0];
  for (const v of variants) {
    const list = items.filter((_, i) => i % variants.length === v); if (!list.length) continue;
    for (const [geo, color, o = {}] of parts(kind, v)) {
      const mat = o.glow ? new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1 + o.glow * 1.5), toneMapped: false })
        : std({ color, roughness: o.rough ?? .75, metalness: o.metal ?? 0 });
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((t, i) => { q.setFromAxisAngle(up, t.a || 0); const s = (t.s || 1) * (opts.scale || 1); sc.set(s, s, s); pos.set(t.x, t.y || 0, t.z); m4.compose(pos, q, sc); im.setMatrixAt(i, m4); });
      im.castShadow = !o.glow && kind !== 'diya' && !!opts.shadow; im.receiveShadow = !o.glow; im.userData.own = true;
      g.add(im);
    }
  }
  g.userData.items = items;
  return g;
}

/** Rangoli: a flat, colourful pattern drawn once onto a canvas, laid on the ground. */
export function rangoli(seed, size) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const pal = [['#E5232F', '#FF7A1A', '#F2C200', '#E8D9B0'], ['#6A3FA0', '#E91E63', '#F2C200', '#E8D9B0'], ['#1F7A7A', '#FF7A1A', '#F2C200', '#E8D9B0'], ['#2E7D32', '#E91E63', '#FF7A1A', '#FFFFFF']][seed % 4];
  g.translate(128, 128);
  const petals = 8 + (seed % 3) * 4;
  for (let ring = 4; ring > 0; ring--) {
    g.fillStyle = pal[ring % pal.length];
    for (let i = 0; i < petals; i++) { g.save(); g.rotate(i / petals * Math.PI * 2 + ring * .2); g.beginPath(); g.ellipse(0, ring * 26, 13 + ring * 3, 22 + ring * 4, 0, 0, 7); g.fill(); g.restore(); }
  }
  g.fillStyle = pal[0]; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill();
  g.fillStyle = '#E8D9B0'; for (let i = 0; i < petals; i++) { const a = i / petals * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 112, Math.sin(a) * 112, 5, 0, 7); g.fill(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, color: 0x8a8a8a, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.receiveShadow = true; m.renderOrder = 1; m.userData.tex = tex;
  return m;
}

/** A small quadcopter that carries a mesh relay. Rotors spin in tick(). */
export function drone(std) {
  const g = new THREE.Group(), dark = std({ color: '#22252A', roughness: .5, metalness: .3 });
  g.add(new THREE.Mesh(box(.5, .16, .5), dark));
  const rotors = [];
  for (const [x, z] of [[.42, .42], [-.42, .42], [.42, -.42], [-.42, -.42]]) {
    const arm = new THREE.Mesh(box(.62, .05, .06).rotateY(Math.atan2(z, x) * -1), dark); arm.position.set(x / 2, 0, z / 2); g.add(arm);
    const r = new THREE.Mesh(box(.5, .01, .05, 0, .09, 0), std({ color: '#9AA0A8', roughness: .4, transparent: true, opacity: .75 })); r.position.set(x, 0, z); g.add(r); rotors.push(r);
  }
  const led = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff7a1a, toneMapped: false })); led.position.set(0, -.1, .2); g.add(led);
  g.userData.tick = t => { rotors.forEach((r, i) => { r.rotation.y = t * 40 * (i % 2 ? 1 : -1); }); led.visible = Math.sin(t * 8) > -.3; };
  return g;
}
