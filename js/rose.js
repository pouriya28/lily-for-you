import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { petalGeometry } from './lily.js';

const round = v => Math.sqrt(Math.max(0, Math.sin(Math.PI * (0.08 + 0.82 * v))));
// petals, tilt, length, width, shade
const layers = [[3, 0.05, 0.3, 0.3, 0.6], [4, 0.3, 0.34, 0.36, 0.75], [5, 0.7, 0.38, 0.42, 0.9], [6, 1.2, 0.42, 0.46, 1.1]];
const parts = [];
layers.forEach(([n, tilt, len, wid, shade], k) => {
  const petal = petalGeometry(len, wid, 0.35, 0.12, round);
  petal.setAttribute('color', new THREE.Float32BufferAttribute(new Array(petal.attributes.position.count * 3).fill(shade), 3));
  for (let i = 0; i < n; i++)
    parts.push(petal.clone().rotateX(tilt).translate(0, 0, k * 0.025).rotateY(i / n * Math.PI * 2 + k * 0.9));
});
const geometry = mergeGeometries(parts);
const mats = {};

export function createRose(color) {
  mats[color] ??= new THREE.MeshStandardMaterial({ color, vertexColors: true, side: THREE.DoubleSide, roughness: 0.75 });
  const rose = new THREE.Mesh(geometry, mats[color]);
  rose.userData.size = 1;
  return rose;
}