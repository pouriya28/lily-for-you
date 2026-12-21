import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight('#fff4f8', '#6a3a52', 1.8));
  const sun = new THREE.DirectionalLight('#ffffff', 1.6);
  sun.position.set(3, 6, 5);
  scene.add(sun);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.autoRotateSpeed = 0.8;
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    const d = 10.5 / Math.min(1, camera.aspect * 1.2);
    camera.position.setLength(d);
    controls.minDistance = d * 0.45;
    controls.maxDistance = d * 1.4;
  }
  camera.position.set(0, 2, 10);
  addEventListener('resize', resize);
  resize();
  return { renderer, scene, camera, controls };
}
