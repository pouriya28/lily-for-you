import * as THREE from 'three';

// Petal grows along +Y. +Z faces outward. shape(v) gives the width profile.
export function petalGeometry(length, width, cup, curl, shape) {
  const g = new THREE.PlaneGeometry(1, 1, 8, 14);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i) + 0.5;
    const w = width * shape(v);
    p.setXYZ(i, u * w, v * length, -cup * 4 * u * u * w + curl * v * v * v * length);
  }
  g.computeVertexNormals();
  return g;
}

function lilyTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#fff6f8'; x.fillRect(0, 0, 256, 512);
  const g = x.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0.08, 'rgba(220,40,110,0)');
  g.addColorStop(0.5, 'rgba(196,24,92,.95)');
  g.addColorStop(0.92, 'rgba(220,40,110,0)');
  x.fillStyle = g; x.fillRect(0, 60, 256, 420);
  x.fillStyle = '#8d0f45';
  for (let i = 0; i < 90; i++) {
    x.beginPath();
    x.arc(128 + (Math.random() - 0.5) * 130, 250 + Math.random() * 220, 1 + Math.random() * 3, 0, 7);
    x.fill();
  }
  x.fillStyle = '#e9e7a8'; x.fillRect(124, 180, 8, 332);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const tex = lilyTexture();
const shape = v => Math.sin(Math.PI * (0.06 + 0.94 * Math.pow(v, 0.8))) + 0.02;
const outer = petalGeometry(1.15, 0.42, 0.22, 0.28, shape);
const inner = petalGeometry(1.1, 0.56, 0.2, 0.24, shape);

export function createLily() {
  const lily = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.6, emissive: '#ff5c9d', emissiveIntensity: 0 });
  const hinges = [];
  for (let i = 0; i < 6; i++) {
    const arm = new THREE.Group(), hinge = new THREE.Group();
    arm.rotation.y = i * Math.PI / 3;
    hinge.position.z = i % 2 ? 0.07 : 0.04;
    hinge.add(new THREE.Mesh(i % 2 ? inner : outer, mat));
    arm.add(hinge); lily.add(arm);
    hinges.push(hinge);
  }
  const stamens = new THREE.Group();
  const green = new THREE.MeshStandardMaterial({ color: '#cfe08a' });
  const pollen = new THREE.MeshStandardMaterial({ color: '#a8431c' });
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + 0.5;
    const end = new THREE.Vector3(Math.sin(a) * 0.32, 0.85, Math.cos(a) * 0.32);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(end.x * 0.2, 0.6, end.z * 0.2), end);
    stamens.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.012, 5), green));
    const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.11, 3, 6), pollen);
    tip.position.copy(end);
    tip.rotation.set(Math.PI / 2, 0, a);
    stamens.add(tip);
  }
  lily.add(stamens);

  // t: 0 = bud, 1 = fully open
  lily.userData.setOpen = t => {
    const e = t * t * (3 - 2 * t);
    hinges.forEach((h, i) => h.rotation.x = 0.06 + e * (i % 2 ? 1.0 : 1.2));
    stamens.scale.setScalar(0.5 + 0.5 * e);
    lily.userData.size = 0.75 + 0.25 * e;
  };
  lily.userData.material = mat;
  lily.userData.setOpen(0);
  return lily;
}
