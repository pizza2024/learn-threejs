import * as THREE from 'three';
import { createScene, addGridHelper, addDefaultLights, startRenderLoop } from '../common.js';

const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);
addGridHelper(scene);
addDefaultLights(scene);

// 镜头往后拉一点，看清整个阵列
camera.position.set(0, 5, 12);
camera.lookAt(0, 0, 0);

// 一组不同几何体，参数对照展示
const items = [
  { name: 'Box',         geo: () => new THREE.BoxGeometry(1.2, 1.2, 1.2), color: 0x4fc3f7 },
  { name: 'Sphere',      geo: () => new THREE.SphereGeometry(0.8, 32, 32), color: 0x81c784 },
  { name: 'Cylinder',    geo: () => new THREE.CylinderGeometry(0.6, 0.6, 1.4, 32), color: 0xffb74d },
  { name: 'Cone',        geo: () => new THREE.ConeGeometry(0.8, 1.4, 32), color: 0xe57373 },
  { name: 'Torus',       geo: () => new THREE.TorusGeometry(0.7, 0.25, 16, 64), color: 0xba68c8 },
  { name: 'TorusKnot',   geo: () => new THREE.TorusKnotGeometry(0.6, 0.2, 100, 16), color: 0xfff176 },
  { name: 'Icosahedron', geo: () => new THREE.IcosahedronGeometry(0.85, 0), color: 0x4dd0e1 },
  { name: 'Octahedron',  geo: () => new THREE.OctahedronGeometry(0.9, 0), color: 0xa1887f },
  { name: 'Tetrahedron', geo: () => new THREE.TetrahedronGeometry(0.95, 0), color: 0x90a4ae },
  { name: 'Plane',       geo: () => new THREE.PlaneGeometry(1.4, 1.4), color: 0xf06292 },
];

// 4 列 × 3 行 网格布局
const cols = 5;
const spacing = 2.4;
items.forEach((item, i) => {
  const geometry = item.geo();
  const material = new THREE.MeshStandardMaterial({
    color: item.color,
    metalness: 0.3,
    roughness: 0.4,
  });
  const mesh = new THREE.Mesh(geometry, material);
  const x = (i % cols) * spacing - ((cols - 1) * spacing) / 2;
  const z = Math.floor(i / cols) * spacing;
  mesh.position.set(x, 0.8, z);
  mesh.userData.basePosY = 0.8;
  scene.add(mesh);
});

startRenderLoop(renderer, scene, camera, (delta, elapsed) => {
  scene.children.forEach((obj) => {
    if (obj.isMesh) {
      obj.rotation.y += delta * 0.4;
      // 让每个几何体上下轻轻浮动
      obj.position.y = obj.userData.basePosY + Math.sin(elapsed * 1.5 + obj.position.x) * 0.15;
    }
  });
});
