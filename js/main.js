import * as THREE from 'three';
import { CONFIG } from './config.js';
import { createScene } from './scene.js';
import { createBouquet } from './bouquet.js';
import { createAscii } from './ascii.js';
import { createButterfly } from './butterfly.js';
import { createLetter } from './letter.js';
import { createExtras } from './extras.js';

const INTRO = 5; // seconds for the name
const canvas = document.getElementById('c');
const { renderer, scene, camera, controls } = createScene(canvas);
const { root, flowers, lilies } = createBouquet();
scene.add(root);
const drawAscii = createAscii(renderer);
const fly = createButterfly(scene);
const letter = createLetter();
const extras = createExtras(lilies.length, () => letter.open());
const wrapping = root.children.filter(c => !flowers.includes(c));

const clock = new THREE.Clock();
let now = 0, down, timer;
const tapped = new Map();
const bloomStart = i => CONFIG.bloomAt + i * 0.4;
const ready = () => now - INTRO > bloomStart(lilies.length) + 2;

const ray = new THREE.Raycaster();
canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY, performance.now()]);
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || performance.now() - down[2] > 350) return;
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
  let o = ray.intersectObject(root, true)[0]?.object;
  while (o && !flowers.includes(o)) o = o.parent;
  if (!o) return fly.goTo(ray.ray.at(camera.position.length() - 2, new THREE.Vector3()));
  tapped.set(o, now);
  const i = lilies.indexOf(o);
  if (i >= 0 && ready()) extras.open(i);
});

const auto = controls.autoRotate;
controls.addEventListener('start', () => { clearTimeout(timer); controls.autoRotate = false; });
controls.addEventListener('end', () => timer = setTimeout(() => controls.autoRotate = auto, CONFIG.resumeRotateMs));

renderer.setAnimationLoop(() => {
  now += Math.min(clock.getDelta(), 0.05);
  const t = now - INTRO;
  const appear = start => THREE.MathUtils.smoothstep(t, start, start + 1);
  lilies.forEach((l, i) => {
    const b = THREE.MathUtils.clamp((t - bloomStart(i)) / CONFIG.bloomSeconds, 0, 1);
    l.userData.setOpen(b);
    const waiting = b === 1 && !extras.found.has(i) ? 0.18 + 0.18 * Math.sin(now * 3) : 0;
    l.userData.material.emissiveIntensity = Math.sin(Math.PI * b) * 0.6 + waiting;
  });
  flowers.forEach((f, i) => {
    const age = now - (tapped.get(f) ?? -9);
    const pulse = age < 1 ? Math.sin(Math.PI * age) : 0;
    f.scale.setScalar(f.userData.size * (1 + pulse * 0.25) * appear(CONFIG.appearAt + i * 0.04));
  });
  wrapping.forEach(w => w.scale.setScalar(appear(CONFIG.appearAt - 0.8)));
  if (ready()) extras.showHint();
  fly(t);
  controls.update();
  renderer.render(scene, camera);
  drawAscii();
  extras.draw(now, INTRO);
    if (ready()) lilies.forEach((l, i) => {
    if (extras.found.has(i)) return;
    const v = l.getWorldPosition(new THREE.Vector3());
    if (v.dot(camera.position) <= 0) return; // behind the bouquet
    v.project(camera);
    extras.mark((v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, now + i * 0.3);
  });
});