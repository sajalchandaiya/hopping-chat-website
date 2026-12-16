/*
 * Everyday Indian street things, built from simple shapes so there is nothing to download
 * and no licence to worry about: auto-rickshaws, scooters, cows, a chai stall, a tea house,
 * diyas and rangoli. Each kind is drawn with one instanced mesh per part, so 20 autos cost
 * the same few draw calls as one.
 */
import * as THREE from 'three';

const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cyl = (r0, r1, h, n, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const g = new THREE.CylinderGeometry(r0, r1, h, n); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };

/** A side profile (x = forward, y = up) pushed out sideways and rounded at the edges. pts: [x, y] or [cx, cy, x, y] (a curve). */
function side(pts, w, bev = .06) {
  const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]);
  for (const q of pts.slice(1)) q.length === 4 ? sh.quadraticCurveTo(q[0], q[1], q[2], q[3]) : sh.lineTo(q[0], q[1]);
  sh.closePath();
  const d = Math.max(.01, w - bev * 2);
  return new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -d / 2);
}
/** A top-view outline (x forward, y sideways) lifted into a slab, rounded at the edges. */
function flat(sh, h, bev, y) {
  return new THREE.ExtrudeGeometry(sh, { depth: Math.max(.01, h), bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 12 }).rotateX(-Math.PI / 2).translate(0, y, 0);
}
/** A tyre with a hub. Axle sideways (z) unless spare (then facing backwards). */
function wheel(P, x, y, z, r, w, spare) {
  const t = new THREE.TorusGeometry(r * .78, r * .26, 8, 22), hub = new THREE.CylinderGeometry(r * .55, r * .55, w * .7, 16).rotateX(Math.PI / 2);
  if (spare) { t.rotateY(Math.PI / 2); hub.rotateY(Math.PI / 2); }
  P.push([t.translate(x, y, z), '#151515', { rough: .9 }]);
  P.push([hub.translate(x, y, z), '#B8BCC0', { metal: .7, rough: .3 }]);
}

/** Parts of each kind: [geometry, colour, options]. Sizes are in metres; people are about 1.7 m. */
function parts(kind, k) {
  const P = [];
  if (kind === 'auto') {
    // the yellow-and-green three-wheeler
    const g = k % 2 ? '#1F1F1C' : '#2E7D32';
    wheel(P, 1.05, .3, 0, .3, .2); wheel(P, -.85, .3, .64, .3, .2); wheel(P, -.85, .3, -.64, .3, .2);
    P.push([side([[-1.28, .38], [.7, .38], [.72, .95], [-1.3, .98]], 1.3, .07), g]);                                      // tub
    P.push([side([[.62, .38], [1.12, .44], [1.3, .7], [1.25, 1.0], [.95, 1.3], [.66, 1.28]], .8, .1), '#F2C200']);      // nose
    P.push([new THREE.TorusGeometry(.36, .05, 6, 12, Math.PI * .9).rotateZ(.2).translate(1.05, .3, 0), g]);              // front mudguard
    P.push([box(.06, .55, 1.05, .82, 1.5, 0).rotateZ(-.12).translate(.18, .1, 0), '#9FC1CF', { metal: .4, rough: .1, glass: 1 }]); // windscreen
    P.push([cyl(.08, .08, .05, 14, 1.3, .85, 0, 0, Math.PI / 2), '#FFF6D0', { glow: 1 }]);                             // headlamp
    for (const z of [-.3, .3]) P.push([box(.05, .06, .08, 1.28, .62, z), '#FF9A1A', { glow: .7 }]);                      // indicators
    const roof = new THREE.Shape(); roof.moveTo(-.7, 0); roof.lineTo(-.7, .12); roof.quadraticCurveTo(-.65, .34, 0, .38); roof.quadraticCurveTo(.65, .34, .7, .12); roof.lineTo(.7, 0); roof.lineTo(-.7, 0);
    P.push([new THREE.ExtrudeGeometry(roof, { depth: 2.15, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -1.08).rotateY(Math.PI / 2).translate(-.25, 1.62, 0), '#1C1C1A']); // canvas roof
    P.push([box(.12, .66, 1.32, -1.26, 1.3, 0), '#F2C200']);                                                              // back panel
    for (const z of [-.62, .62]) { P.push([box(.9, .14, .04, -.85, 1.12, z), '#F2C200']); P.push([cyl(.025, .025, .66, 5, .78, 1.3, z * .9), '#1C1C1A']); P.push([cyl(.025, .025, .66, 5, -.3, 1.3, z), '#1C1C1A']); }
    P.push([box(.5, .14, 1.15, -.9, .96, 0), '#5A3A26']); P.push([box(.12, .5, 1.15, -1.14, 1.2, 0), '#5A3A26']);      // passenger seat
    P.push([box(.36, .12, .4, .32, 1.0, 0), '#3A2A1E']);                                                                  // driver seat
    P.push([cyl(.016, .016, .6, 6, .7, 1.22, 0, Math.PI / 2), '#2B2B28']);                                               // handlebar
    P.push([box(.02, .1, .26, -1.33, .62, 0), '#F4F1E6']); for (const z of [-.5, .5]) P.push([box(.04, .07, .1, -1.34, .82, z), '#FF2A2A', { glow: .8 }]);
  } else if (kind === 'scooter') {
    // a rounded, Vespa-like step-through
    const c = ['#C62828', '#1565C0', '#ECE6D6'][k % 3], ell = (rx, ry, rz, x, y, z) => new THREE.SphereGeometry(1, 22, 14).scale(rx, ry, rz).translate(x, y, z);
    wheel(P, .62, .22, 0, .22, .1); wheel(P, -.56, .22, 0, .22, .1);
    P.push([ell(.5, .27, .25, -.46, .55, 0), c]);                                                                           // rear body
    P.push([box(.62, .1, .26, .12, .36, 0), '#2B2B28']);                                                                   // under the floor
    P.push([box(.58, .04, .36, .14, .43, 0), '#3A3A36']);                                                                  // floorboard
    P.push([side([[.34, .4], [.46, .4], [.64, 1.02], [.57, 1.09], [.44, .66, .38, .52]], .44, .06), c]);                  // leg shield
    P.push([ell(.2, .12, .15, .64, .36, 0), c]);                                                                            // front mudguard
    P.push([cyl(.024, .024, .66, 6, .61, .66, 0, 0, -.22), '#8A8E92', { metal: .7, rough: .3 }]);                         // fork
    P.push([ell(.16, .08, .2, .6, 1.15, 0), c]);                                                                            // handlebar cover
    P.push([cyl(.065, .065, .05, 16, .76, 1.14, 0, 0, Math.PI / 2), '#FFF6D0', { glow: 1 }]);                             // headlamp
    P.push([cyl(.017, .017, .66, 6, .56, 1.18, 0, Math.PI / 2), '#2B2B28']);                                                // handlebar
    for (const z of [-.31, .31]) { P.push([cyl(.026, .026, .12, 8, .56, 1.18, z, Math.PI / 2), '#111']);                  // grips
      P.push([cyl(.007, .007, .2, 4, .54, 1.28, z * .85, 0, .2), '#333']); P.push([cyl(.045, .045, .014, 14, .52, 1.38, z * .9, 0, Math.PI / 2), '#2B2B28', { metal: .5, rough: .2 }]); }
    P.push([new THREE.CapsuleGeometry(.12, .42, 4, 12).rotateZ(Math.PI / 2).scale(1, .55, 1.2).translate(-.42, .83, 0), '#1E1E1C']); // seat
    P.push([ell(.03, .05, .09, -.95, .6, 0), '#FF2A2A', { glow: .8 }]);                                                     // tail light
    P.push([box(.02, .1, .18, -.93, .42, 0), '#F4F1E6']);                                                                   // number plate
    P.push([cyl(.035, .028, .34, 8, -.52, .24, -.22, 0, Math.PI / 2), '#A8ACB0', { metal: .8, rough: .25 }]);              // exhaust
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
    // an orange inflatable rescue boat with a wooden floor, a bench and an outboard
    const hull = (inset, sh = new THREE.Shape()) => { const L = 1.6 - inset, W = .78 - inset; sh.moveTo(-L, -W); sh.lineTo(.9, -W); sh.quadraticCurveTo(1.75 - inset, -W * .6, 1.8 - inset * 1.2, 0); sh.quadraticCurveTo(1.75 - inset, W * .6, .9, W); sh.lineTo(-L, W); sh.quadraticCurveTo(-L - .14, 0, -L, -W); return sh; };
    const ring = hull(0); ring.holes.push(hull(.3));
    P.push([flat(ring, .2, .13, .3), '#E8590C']);                                                                           // the tube
    P.push([flat(hull(.18), .05, 0, .1), '#3A3A36']);                                                                       // floor
    P.push([box(.36, .08, 1.0, -.1, .52, 0), '#8A6440']);                                                                  // bench
    for (let i = 0; i < 6; i++) P.push([box(.05, .05, .05, -1.2 + i * .45, .62, .78), '#ECE9DC']);                        // rope rings
    P.push([side([[-1.9, .55], [-1.62, .55], [-1.6, .95, -1.7, 1.0], [-1.92, .9]], .3, .05), '#1E1E1C']);                 // outboard
    P.push([box(.12, .55, .06, -1.8, .35, 0), '#2B2B28']);
    P.push([box(.06, .14, .2, -1.6, 1.0, 0), '#E5232F']);
  } else if (kind === 'jeep') {
    const c = '#4A5E28';
    for (const [x, z] of [[1.15, .8], [1.15, -.8], [-1.1, .8], [-1.1, -.8]]) { wheel(P, x, .4, z, .4, .3);
      P.push([new THREE.TorusGeometry(.48, .07, 6, 14, Math.PI).translate(x, .42, z * 1.02), '#1E1E1C']); }               // flares
    P.push([side([[-1.68, .5], [1.6, .5], [1.7, .7], [1.66, 1.1], [.5, 1.16], [.36, 1.22], [-1.68, 1.22]], 1.56, .07), c]); // body
    P.push([box(.06, .42, 1.1, 1.71, .9, 0), '#20221E']);                                                                   // grille
    for (let i = 0; i < 7; i++) P.push([box(.02, .34, .05, 1.745, .9, -.42 + i * .14), '#6E7268', { metal: .5, rough: .3 }]);
    for (const z of [-.62, .62]) P.push([cyl(.11, .11, .06, 14, 1.7, 1.0, z, 0, Math.PI / 2), '#FFF6D0', { glow: 1 }]);    // headlamps
    P.push([box(.2, .18, 1.86, 1.78, .58, 0), '#1E1E1C']); P.push([box(.16, .16, 1.7, -1.76, .62, 0), '#1E1E1C']);        // bumpers
    P.push([box(.06, .86, 1.5, .36, 1.66, 0).rotateZ(-.15).translate(.25, .05, 0), '#9FC1CF', { metal: .4, rough: .1, glass: 1 }]);               // windscreen
    P.push([side([[-1.64, 2.08], [-1.64, 2.24], [.3, 2.24], [.4, 2.12]], 1.6, .05), '#2E2F2A']);                         // soft top
    for (const z of [-.76, .76]) { P.push([cyl(.03, .03, .9, 6, -1.58, 1.65, z), '#2E2F2A']); P.push([cyl(.03, .03, .9, 6, -.5, 1.65, z), '#2E2F2A']); P.push([side([[-1.6, 1.62], [-1.6, 2.08], [-.55, 2.08], [-.55, 1.62]], .04, .01).translate(0, 0, z), '#3A3B34']); }
    P.push([box(.42, .26, .44, -.4, .88, .38), '#2B2B28']); P.push([box(.42, .26, .44, -.4, .88, -.38), '#2B2B28']); P.push([box(.1, .55, .44, -.63, 1.25, .38), '#2B2B28']); P.push([box(.1, .55, .44, -.63, 1.25, -.38), '#2B2B28']);        // seats
    wheel(P, -1.86, 1.0, 0, .36, .22, true);                                                                               // spare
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
  const variants = kind === 'scooter' || kind === 'cow' ? [0, 1, 2] : kind === 'auto' ? [0, 1] : [0];
  for (const v of variants) {
    const list = items.filter((_, i) => i % variants.length === v); if (!list.length) continue;
    for (const [geo, color, o = {}] of parts(kind, v)) {
      const mat = o.glow ? new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1 + o.glow * 1.5), toneMapped: false })
        : std({ color, roughness: o.rough ?? .75, metalness: o.metal ?? 0, ...(o.glass ? { transparent: true, opacity: .45 } : {}) });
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

/** A small quadcopter that carries a mesh relay phone. Propellers spin and blur in tick(). */
export function drone(std) {
  const g = new THREE.Group(), white = std({ color: '#E9EBEE', roughness: .35, metalness: .1 }), dark = std({ color: '#26292E', roughness: .45, metalness: .3 });
  const rr = (w, d, r) => { const s = new THREE.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
  g.add(new THREE.Mesh(flat(rr(.42, .26, .08), .07, .035, -.04), white));                    // body
  g.add(new THREE.Mesh(flat(rr(.26, .18, .06), .03, .02, .07), dark));                        // top cover
  const props = [], blurs = [], blurM = new THREE.MeshBasicMaterial({ color: 0xc8ccd2, transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide });
  for (const [x, z] of [[.3, .26], [-.3, .26], [.3, -.26], [-.3, -.26]]) {
    const L = Math.hypot(x, z), arm = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, L, 6).rotateZ(Math.PI / 2), white);
    arm.position.set(x / 2, 0, z / 2); arm.rotation.y = -Math.atan2(z, x); g.add(arm);
    const mot = new THREE.Mesh(new THREE.CylinderGeometry(.04, .045, .07, 12), dark); mot.position.set(x, .03, z); g.add(mot);
    const pr = new THREE.Group(); pr.position.set(x, .075, z);
    pr.add(new THREE.Mesh(new THREE.BoxGeometry(.34, .006, .035), dark)); g.add(pr); props.push(pr);
    const bl = new THREE.Mesh(new THREE.CircleGeometry(.18, 24).rotateX(-Math.PI / 2), blurM); bl.position.set(x, .078, z); g.add(bl); blurs.push(bl);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .14, 5), dark); leg.position.set(x * .55, -.1, z * .7); g.add(leg);
  }
  const gim = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), dark); gim.position.set(.18, -.08, 0); g.add(gim);
  const phone = new THREE.Mesh(new THREE.BoxGeometry(.08, .015, .15), dark); phone.position.set(-.04, -.085, 0); g.add(phone);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.065, .13).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff7a1a, toneMapped: false })); scr.position.set(-.04, -.094, 0); g.add(scr);
  const led = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff7a1a, toneMapped: false })); led.position.set(.22, 0, 0); g.add(led);
  g.userData.tick = t => { props.forEach((r, i) => { r.rotation.y = t * 50 * (i % 2 ? 1 : -1); }); led.visible = Math.sin(t * 8) > -.3; };
  g.traverse(o => { if (o.isMesh) o.userData.own = true; });
  return g;
}
