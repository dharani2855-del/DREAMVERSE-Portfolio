import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { sections } from './config.js';
import { buildWorld, groundAt, solids, portals, animated } from './world.js';

const $ = s => document.querySelector(s);

const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);

const renderer = new THREE.WebGLRenderer({
  antialias: !isMobile,
  powerPreference: 'high-performance'
});

renderer.setPixelRatio(
  Math.min(devicePixelRatio, isMobile ? 1 : 1.5)
);

renderer.shadowMap.enabled = !isMobile;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x160d45);
scene.fog = new THREE.Fog(0x160d45, 60, 190);
const camera = new THREE.PerspectiveCamera(60, 1, .1, 600);
scene.add(new THREE.HemisphereLight(0xaeb8ff, 0x552266, 1.7));
const sun = new THREE.DirectionalLight(0xffd7f4, 2.2);
sun.castShadow = !isMobile;
sun.shadow.mapSize.set(
  isMobile ? 512 : 2048,
  isMobile ? 512 : 2048
);
Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25 });
scene.add(sun, sun.target);
buildWorld(scene);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(
  new UnrealBloomPass(
    new THREE.Vector2(isMobile ? 128 : 256, isMobile ? 128 : 256),
    isMobile ? 0.25 : 0.55,
    0.4,
    0.8
  )
);
composer.addPass(new OutputPass());
function resize() {
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// ---- About panel character ----
const mini = new THREE.WebGLRenderer({ antialias: true, alpha: true });
mini.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1 : 2)); mini.setSize(180, 260);
const miniScene = new THREE.Scene(), miniCam = new THREE.PerspectiveCamera(40, 180 / 260, .1, 20);
miniCam.position.set(0, 1.1, 3.1); miniCam.lookAt(0, .95, 0);
const rim = new THREE.DirectionalLight(0x3ff0ff, 3); rim.position.set(-2, 2, -1);
const front = new THREE.DirectionalLight(0xd9b3ff, 2); front.position.set(1, 2, 3);
miniScene.add(new THREE.HemisphereLight(0xffffff, 0x552266, 1.5), rim, front);
let miniMixer, miniModel;

// ---- character ----
const player = new THREE.Group(); scene.add(player);
let mixer, actions = {}, current, legs = [];
new GLTFLoader().load('assets/models/Soldier.glb', gltf => {
  const model = gltf.scene;
  model.rotation.y = Math.PI;               // this model faces -Z
  model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  miniModel = clone(model); miniScene.add(miniModel);
  miniMixer = new THREE.AnimationMixer(miniModel);
  miniMixer.clipAction(gltf.animations.find(c => c.name === 'Idle')).play();
  player.add(model);
  mixer = new THREE.AnimationMixer(model);
  gltf.animations.forEach(c => actions[c.name] = mixer.clipAction(c));
  // Soldier.glb has no jump clip, so the legs are posed in code while airborne
  legs = ['LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'].map(n => model.getObjectByName('mixamorig' + n));
  play('Idle');
  $('#go').disabled = false; $('#go').textContent = 'START EXPLORING';
}, undefined, () => $('#go').textContent = 'Model failed to load. Run through a local server (see README).');

function play(name) {
  const next = actions[name];
  if (!next || next === current) return;
  next.reset().fadeIn(.2).play(); current?.fadeOut(.2); current = next;
}

// ---- input ----
const keys = {};
let started = false, open = false, near = null, yaw = Math.PI, pitch = .35, vy = 0, air = 0, grounded = true;
const safe = new THREE.Vector3();

$('#go').onclick = e => {
  started = true;
  e.target.blur();
  $('#start').classList.add('off');

  const touch = document.querySelector('#touch');

  touch.style.display = 'flex';
  touch.style.visibility = 'visible';
  touch.style.opacity = '1';
  touch.style.zIndex = '999999';

  console.log('Touch controls:', touch.getBoundingClientRect());
};
function openPanel(i) {
  open = true; for (const k in keys) keys[k] = false;
  $('#content').innerHTML = `<h2>${sections[i].name}</h2>${sections[i].html}`;
  $('#content').querySelectorAll('img').forEach(img => {
  img.loading = 'eager';
});
  $('#avatar')?.append(mini.domElement); 
  $('[data-more]')?.addEventListener('click', e => { $('.more').hidden = false; e.target.remove(); });
  document.querySelectorAll('.tilt').forEach(c => {
    c.onpointermove = e => {
      const r = c.getBoundingClientRect();
      c.style.transform = `rotateY(${((e.clientX - r.left) / r.width - .5) * 16}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 16}deg)`;
    };
    c.onpointerleave = () => c.style.transform = '';
  });
  document.querySelectorAll('.cert').forEach(async a => {   // flag any PDF that isn't in the folder
    const res = await fetch(a.href, { method: 'HEAD' }).catch(() => null);
    if (res && !res.ok) a.querySelector('em').textContent = 'PDF NOT ADDED YET';
  });
  $('#modal').classList.remove('out'); $('#modal').hidden = false; $('#close').focus();
}
function closePanel() {
  $('#modal').classList.add('out');
  setTimeout(() => { $('#modal').hidden = true; open = false; document.activeElement.blur(); }, 250);
}
$('#close').onclick = closePanel;
function press(code) {
  if (!started) return;
  if (open) { if (code === 'Escape') closePanel(); return; }
  keys[code] = true;
  if (code === 'KeyE' && near) openPanel(near.index);
  if (code === 'Space' && grounded) { vy = 9; grounded = false; }
}
addEventListener('keydown', e => { if (!open && e.code === 'Space') e.preventDefault(); if (!e.repeat) press(e.code); });
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
document.querySelectorAll('#touch button').forEach(b => {
  const code = b.dataset.k;

  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    press(code);
  });

  const release = () => {
    keys[code] = false;
  };

  b.addEventListener('pointerup', release);
  b.addEventListener('pointercancel', release);
  b.addEventListener('lostpointercapture', release);
});
const el = renderer.domElement;
let drag = null;
el.onpointerdown = e => { drag = e.pointerId; el.setPointerCapture(drag); };
el.onpointerup = el.onpointercancel = () => drag = null;
el.onpointermove = e => {
  if (e.pointerId !== drag) return;
  yaw -= e.movementX * .005;
  pitch = THREE.MathUtils.clamp(pitch + e.movementY * .004, .05, 1.1);
};

// ---- loop ----
const clock = new THREE.Clock(), look = new THREE.Vector3(), want = new THREE.Vector3();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, p = player.position;
  const f = !open && started ? (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) : 0;
  const s = !open && started ? (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) : 0;
  const run = keys.ShiftLeft || keys.ShiftRight;

  if (f || s) {
    const dx = -Math.sin(yaw) * f + Math.cos(yaw) * s, dz = -Math.cos(yaw) * f - Math.sin(yaw) * s;
    const step = (run ? 9 : 4) * dt / Math.hypot(dx, dz);
    p.x += dx * step; p.z += dz * step;
    const turn = Math.atan2(dx, dz) - player.rotation.y;
    player.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 12);
  }
  for (const o of solids) {                       // push out of obstacles
    const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), min = o.r + .4;
    if (d < min && d > 0 && Math.abs(p.y - groundAt(o.x, o.z)) < 4) { p.x = o.x + dx / d * min; p.z = o.z + dz / d * min; }
  }

  const floor = groundAt(p.x, p.z);
  if (grounded && Math.abs(floor - p.y) < .6) p.y = floor;
  else {
    grounded = false; const old = p.y; vy -= 22 * dt; p.y += vy * dt;
    if (vy <= 0 && old >= floor - .3 && p.y <= floor) { p.y = floor; vy = 0; grounded = true; }
  }
  if (grounded) safe.copy(p).multiplyScalar(.96).setY(p.y);
  if (p.y < -30) { p.copy(safe); p.y = Math.max(groundAt(p.x, p.z), safe.y) + 3; vy = 0; }

  play(f || s ? (run ? 'Run' : 'Walk') : 'Idle');
  if (!grounded && actions.Jump) play('Jump');   // used if your own model has one
  mixer?.update(dt);
  air += ((grounded ? 0 : 1) - air) * Math.min(1, dt * 12);
  if (!actions.Jump) legs.forEach((bone, i) => bone?.rotateX((i < 2 ? -.8 : 1.3) * air * (i % 2 ? .6 : 1)));

  near = portals.find(o => p.distanceTo(o.pos) < 3.5) || null;
  $('#prompt').hidden = !near || open || !started;
  if (near) $('#prompt').textContent = `Press E to enter ${sections[near.index].name}`;

  look.set(p.x, p.y + 1.5, p.z);
  want.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(7.5).add(look);
  camera.position.lerp(want, 1 - Math.exp(-dt * 10));
  camera.lookAt(look);
  sun.position.set(p.x + 15, p.y + 30, p.z + 10); sun.target.position.copy(p);
  animated.forEach(fn => fn(t, dt));
  composer.render();
  if (mini.domElement.isConnected && open) { miniMixer?.update(dt); miniModel.rotation.y = Math.PI + Math.sin(t * .6) * .5; mini.render(miniScene, miniCam); }
});