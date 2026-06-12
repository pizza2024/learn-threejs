import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createScene, addGridHelper, addDefaultLights, startRenderLoop } from '../common.js';

const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);
addGridHelper(scene);
addDefaultLights(scene);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
camera.position.set(0, 4, 10);

const makeCube = (color, x) => {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color, metalness: 0.3, roughness: 0.4 })
  );
  m.position.x = x;
  scene.add(m);
  return m;
};

const cube1 = makeCube(0x4fc3f7, -4.5);  // 弹跳
const cube2 = makeCube(0x81c784, -1.5);  // 摆动
const cube3 = makeCube(0xffb74d,  1.5);  // 公转 + 自转
const cube4 = makeCube(0xba68c8,  4.5);  // 圆周

const orbitPivot = new THREE.Object3D();
scene.add(orbitPivot);

startRenderLoop(renderer, scene, camera, (delta, elapsed) => {
  // 1) 弹跳：|sin(t)| 模拟重力
  cube1.position.y = 1 + Math.abs(Math.sin(elapsed * 2)) * 2.5;
  cube1.rotation.x = elapsed * 1.5;

  // 2) 钟摆：sin 做左右摆
  cube2.position.y = 1 + Math.sin(elapsed * 3) * 0.1;
  cube2.rotation.z = Math.sin(elapsed * 2) * 0.5;

  // 3) 公转 + 自转 —— 嵌套 Group 的经典用法
  orbitPivot.rotation.y = elapsed * 0.8;
  cube3.position.set(1.2, 1, 0);
  cube3.rotation.x = elapsed * 2;
  cube3.rotation.y = elapsed * 1.5;
  orbitPivot.add(cube3);

  // 4) 围绕中心圆周运动
  cube4.position.x = Math.cos(elapsed) * 3;
  cube4.position.z = Math.sin(elapsed) * 3;
  cube4.position.y = 1;
  cube4.rotation.y = -elapsed;

  controls.update();
});
