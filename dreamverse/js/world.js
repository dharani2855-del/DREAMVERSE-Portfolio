import * as THREE from 'three';
import { sections } from './config.js';

export const islands = [], bridges = [], solids = [], portals = [], animated = [];
const V = THREE.Vector3;
const mat = (color, glow = 0) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: .8, flatShading: true });
const rand = (a, b) => a + Math.random() * (b - a);

function add(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

function label(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.font = '700 52px Cinzel, serif'; g.textAlign = 'center'; g.fillStyle = '#fff';
  g.shadowColor = '#b36bff'; g.shadowBlur = 18; g.fillText(text, 256, 66);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map }));
  s.scale.set(6, 1.13, 1);
  return s;
}

function waterfall(scene, x, y, z) {
  const n = 350, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) p.set([rand(-.9, .9), rand(-18, 0), rand(-.3, .3)], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const w = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x8feaff, size: .28, transparent: true, opacity: .8 }));
  w.position.set(x, y, z); scene.add(w);
  animated.push((t, dt) => {
    for (let i = 1; i < n * 3; i += 3) { p[i] -= dt * 9; if (p[i] < -18) p[i] += 18; }
    g.attributes.position.needsUpdate = true;
  });
}

function tree(scene, x, y, z, color) {
  add(scene, new THREE.CylinderGeometry(.18, .35, 2.2, 6), mat(0x4a2d63), x, y + 1.1, z);
  for (let i = 0; i < 3; i++)
    add(scene, new THREE.IcosahedronGeometry(1.2 - i * .3, 1), mat(color, .55), x, y + 2.4 + i * .8, z);
  solids.push({ x, z, r: .5 });
}

function castle(scene, x, y, z) {
  const stone = mat(0x8d80b8), roof = mat(0xff6bd6, .3);
  add(scene, new THREE.BoxGeometry(4, 2.6, 1.8), stone, x, y + 1.3, z);
  for (const [dx, h] of [[-2.3, 4.5], [0, 6], [2.3, 4.5]]) {
    add(scene, new THREE.CylinderGeometry(.8, .9, h, 8), stone, x + dx, y + h / 2, z);
    add(scene, new THREE.ConeGeometry(1.1, 2, 8), roof, x + dx, y + h + 1, z);
    solids.push({ x: x + dx, z, r: 1.1 });
  }
}

export function buildWorld(scene) {
  sections.forEach((s, i) => {
    const a = (i - 1) / 6 * Math.PI * 2;
    const c = i ? new V(Math.sin(a) * 42, Math.sin(i * 2) * 3, Math.cos(a) * 42) : new V();
    const r = i ? 10 : 13;
    islands.push({ c, r });

    add(scene, new THREE.CylinderGeometry(r, r * .9, 1, 32), mat(0x3f9c8a), c.x, c.y - .5, c.z);
    add(scene, new THREE.ConeGeometry(r * .9, r * 1.3, 11), mat(0x4b356f), c.x, c.y - 1 - r * .65, c.z).rotation.x = Math.PI;

    const out = i ? new V(c.x, 0, c.z).normalize() : new V(0, 0, -1);
    const side = new V(out.z, 0, -out.x);
    const at = (f, l) => c.clone().addScaledVector(out, f).addScaledVector(side, l);

    // portal (Home's sits to one side so the spawn point stays clear)
    const p = i ? at(4, 0) : at(2, 7);
    const g = new THREE.Group(); g.position.copy(p); g.lookAt(i ? c.x : 0, p.y, i ? c.z : 0); scene.add(g);
    add(g, new THREE.TorusGeometry(2, .22, 12, 48), mat(s.color, 1.6), 0, 2.3, 0);
    const disc = add(g, new THREE.CircleGeometry(1.8, 40), new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }), 0, 2.3, 0);
    disc.castShadow = false;
    const name = label(s.name); name.position.y = 5.4; g.add(name);
    animated.push(t => disc.material.opacity = .3 + Math.sin(t * 3 + i) * .12);
    portals.push({ pos: p, index: i });

    for (const l of [-1, 1]) {
      const t = at(1, l * r * .75); if (i || l < 0) tree(scene, t.x, c.y, t.z, l < 0 ? 0xff6bd6 : 0x3ff0ff);
      const k = at(-2, l * r * .78);
      add(scene, new THREE.OctahedronGeometry(.7), mat(s.color, .9), k.x, c.y + .9, k.z).scale.y = 2;
      solids.push({ x: k.x, z: k.z, r: .7 });
    }
    if (i % 3 === 1) { const k = at(7.5, 0); castle(scene, k.x, c.y, k.z); }
    const w = at(i ? r + .2 : 0, i ? 3 : -r - .2); if (i % 2 === 0) waterfall(scene, w.x, c.y, w.z);
  });

  // glowing bridges from the central island
  for (const isl of islands.slice(1)) {
    const d = new V(isl.c.x, 0, isl.c.z).normalize();
    const a = d.clone().multiplyScalar(12), b = isl.c.clone().addScaledVector(d, -9);
    bridges.push({ a, b });
    const g = new THREE.Group(); g.position.lerpVectors(a, b, .5); g.lookAt(b); scene.add(g);
    const len = a.distanceTo(b);
    add(g, new THREE.BoxGeometry(3.6, .3, len), mat(0x6a55b5, .15), 0, -.16, 0);
    for (const x of [-1.8, 1.8]) add(g, new THREE.BoxGeometry(.12, .12, len), mat(0x3ff0ff, 2), x, .1, 0);
  }

  // floating rocks, clouds, stars, moon
  for (let i = 0; i < 90; i++) {
    const a = rand(0, 7), d = rand(62, 120), cloud = i > 45;
    const m = add(scene, new THREE.IcosahedronGeometry(rand(1, 3), cloud ? 1 : 0),
      cloud ? new THREE.MeshBasicMaterial({ color: 0x9a7fe0, transparent: true, opacity: .18, depthWrite: false }) : mat(0x4b356f),
      Math.sin(a) * d, cloud ? rand(-30, -10) : rand(-12, 25), Math.cos(a) * d);
    if (cloud) m.scale.set(4, 1, 2.5);
    else { const y = m.position.y; animated.push(t => m.position.y = y + Math.sin(t + i)); }
  }
  const stars = [];
  for (let i = 0; i < 1800; i++) stars.push(...new V().randomDirection().multiplyScalar(300).toArray());
  scene.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(stars, 3)), new THREE.PointsMaterial({ size: 1.1, fog: false })));
  add(scene, new THREE.SphereGeometry(14, 32, 32), new THREE.MeshBasicMaterial({ color: 0xdcd3ff, fog: false }), -110, 90, -200);
}

// height of the walkable surface under (x, z), or -Infinity over open sky
export function groundAt(x, z) {
  let h = -Infinity;
  for (const { c, r } of islands) if (Math.hypot(x - c.x, z - c.z) <= r) h = Math.max(h, c.y);
  for (const { a, b } of bridges) {
    const dx = b.x - a.x, dz = b.z - a.z, t = ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz);
    if (t < -.04 || t > 1.04) continue;
    const k = THREE.MathUtils.clamp(t, 0, 1);
    if (Math.hypot(x - a.x - dx * k, z - a.z - dz * k) <= 1.9) h = Math.max(h, a.y + (b.y - a.y) * k);
  }
  return h;
}
