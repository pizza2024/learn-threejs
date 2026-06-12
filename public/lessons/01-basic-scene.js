import * as THREE from 'three';
import { createScene, startRenderLoop } from '../common.js';

// 1. 创建场景
const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);

// 2. 创建一个立方体
//    几何 (Geometry): 形状 —— 1x1x1 的盒子
//    材质 (Material): 外观 —— 绿色不需光照的基础材质
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial({ color: 0x00d2ff });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// 3. 调整相机位置，让立方体进入视野
camera.position.z = 3;

// 4. 启动渲染循环 —— 让立方体自转
startRenderLoop(renderer, scene, camera, (delta, elapsed) => {
  cube.rotation.x += delta * 0.6;
  cube.rotation.y += delta * 0.9;
});

// 5. 暴露到全局，方便你在控制台调试
window.cube = cube;
window.scene = scene;
