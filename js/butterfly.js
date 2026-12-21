import * as THREE from 'three';
import { CONFIG } from './config.js';

export function createButterfly(scene) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.2, 0.7, 0.9, 0.7, 0.75, 0.25);
  shape.quadraticCurveTo(0.65, 0, 0.2, 0);
  shape.bezierCurveTo(0.8, -0.1, 0.55, -0.65, 0, 0);
  const geo = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: '#2f9bff', side: THREE.DoubleSide });
  const fly = new THREE.Group();
  const right = new THREE.Mesh(geo, mat), left = new THREE.Mesh(geo, mat);
  left.scale.x = -1;
  fly.add(right, left);
  scene.add(fly);
  const T = CONFIG.flightSeconds;
  const path = t => {
    const p = Math.min(t / T, 1), a = p * Math.PI * 7, radius = 4 - 2.8 * p;
    return new THREE.Vector3(Math.cos(a) * radius, -1.5 + 4.6 * p, Math.sin(a) * radius);
  };
  let target = null;
  const update = t => {
    fly.visible = t > 0;
    if (t < T) { fly.position.copy(path(t)); fly.lookAt(path(t + 0.1)); }
    else if (target) {
      if (fly.position.distanceTo(target) > 0.15) fly.lookAt(target);
      fly.position.lerp(target, 0.03);
    }
    const flap = Math.sin(t * (t < T ? 14 : 8)) * 0.9 + 0.2;
    right.rotation.z = flap; left.rotation.z = -flap;
  };
  update.goTo = point => target = point;
  return update;
}