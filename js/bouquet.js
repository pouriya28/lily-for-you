import * as THREE from 'three';
import { CONFIG } from './config.js';
import { createLily } from './lily.js';
import { createRose } from './rose.js';

const R = 2.2, CAP = 1.2, UP = new THREE.Vector3(0, 1, 0);
const dir = (phi, th) => new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));

function place(obj, d, radius) {
  obj.position.copy(d).multiplyScalar(radius);
  obj.quaternion.setFromUnitVectors(UP, d);
}

function paper(radius, height, y, color, turn) {
  const g = new THREE.CylinderGeometry(radius, 0.3, height, 28, 1, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < 0) continue;
    const tip = (i % 29) % 2 === 0 ? 1 : 0;
    p.setXYZ(i, p.getX(i) * (1 + tip * 0.1), p.getY(i) + tip * 0.4, p.getZ(i) * (1 + tip * 0.1));
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, flatShading: true }));
  m.position.y = y; m.rotation.y = turn;
  return m;
}

export function createBouquet() {
  const root = new THREE.Group(), flowers = [], lilies = [];

  // lilies first, so they appear before blooming
  CONFIG.lilies.forEach(([phi, th], i) => {
    const lily = createLily();
    place(lily, dir(phi, th), R + 0.3);
    lily.rotateY(i);
    root.add(lily); flowers.push(lily); lilies.push(lily);
  });

  // two layers of roses, no holes
  [[120, R, 0], [55, R - 0.45, 1.3]].forEach(([n, radius, turn]) => {
    for (let i = 0; i < n; i++) {
      const phi = Math.acos(1 - (i + 0.5) / n * (1 - Math.cos(CAP)));
      const rose = createRose(CONFIG.roseColors[(i * 7 % 11) % CONFIG.roseColors.length]);
      place(rose, dir(phi, i * 2.39996 + turn), radius);
      root.add(rose); flowers.push(rose);
    }
  });

  // solid backing behind the flowers
  root.add(new THREE.Mesh(
    new THREE.SphereGeometry(R - 0.5, 32, 16, 0, Math.PI * 2, 0, CAP + 0.15),
    new THREE.MeshStandardMaterial({ color: '#a8566f', side: THREE.DoubleSide })
  ));
  root.add(paper(2.6, 3.1, -0.7, '#d88aa6', 0), paper(2.4, 3.0, -0.7, '#b9688a', 0.12));
  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.11, 8, 32), new THREE.MeshStandardMaterial({ color: '#fff0f4' }));
  ribbon.rotation.x = Math.PI / 2; ribbon.position.y = -2.05;
  root.add(ribbon);

  root.rotation.x = 0.42;
  return { root, flowers, lilies };
}