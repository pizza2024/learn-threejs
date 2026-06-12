import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createScene, addGridHelper, addDefaultLights, startRenderLoop } from '../common.js';

const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);
addGridHelper(scene);
addDefaultLights(scene);

// 创建一个由若干立方体组成的"城堡"
const group = new THREE.Group();
const baseMat = new THREE.MeshStandardMaterial({
  color: 0x4fc3f7, metalness: 0.3, roughness: 0.5,
});
const accentMat = new THREE.MeshStandardMaterial({
  color: 0xff7043, metalness: 0.6, roughness: 0.3, emissive: 0x331100,
});

// 4 个角楼
for (const [x, z] of [[-2,-2],[2,-2],[-2,2],[2,2]]) {
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2, 0.8), baseMat);
  tower.position.set(x, 1, z);
  group.add(tower);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.8, 4), accentMat);
  roof.position.set(x, 2.4, z);
  group.add(roof);
}
// 主体建筑
const main = new THREE.Mesh(new THREE.BoxGeometry(3, 1.5, 3), baseMat);
main.position.y = 0.75;
group.add(main);
scene.add(group);

// 启用 OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 4;
controls.maxDistance = 20;
controls.maxPolarAngle = Math.PI / 2 - 0.05; // 防止穿过地面
controls.autoRotate = true;
controls.autoRotateSpeed = 0.5;

camera.position.set(6, 5, 8);
controls.target.set(0, 1, 0);
controls.update();

startRenderLoop(renderer, scene, camera, () => {
  controls.update();
});

window.controls = controls;
