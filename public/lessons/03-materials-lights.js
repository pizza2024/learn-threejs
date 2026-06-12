import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createScene, addGridHelper, startRenderLoop } from '../common.js';

const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);
addGridHelper(scene);

// 1) 几种关键材质对比
const samples = [
  {
    name: 'Basic (无光照)',
    mat: new THREE.MeshBasicMaterial({ color: 0x4fc3f7 }),
  },
  {
    name: 'Phong (高光)',
    mat: new THREE.MeshPhongMaterial({ color: 0x81c784, shininess: 80 }),
  },
  {
    name: 'Standard (PBR)',
    mat: new THREE.MeshStandardMaterial({ color: 0xffb74d, metalness: 0.5, roughness: 0.3 }),
  },
  {
    name: 'Physical (PBR+)',
    mat: new THREE.MeshPhysicalMaterial({
      color: 0xba68c8,
      metalness: 0.1,
      roughness: 0.1,
      clearcoat: 1.0,           // 清漆层
      clearcoatRoughness: 0.05,
    }),
  },
];

samples.forEach((s, i) => {
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.8, 48, 48), s.mat);
  sphere.position.x = (i - 1.5) * 2.2;
  sphere.position.y = 0.9;
  sphere.userData.label = s.name;
  scene.add(sphere);
});

// 2) 三点照明
const ambient = new THREE.AmbientLight(0xffffff, 0.25);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
keyLight.position.set(4, 6, 4);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x4080ff, 0.6);
rimLight.position.set(-4, 3, -3);
scene.add(rimLight);

const pointLight = new THREE.PointLight(0xff00ff, 1.5, 10, 2);
pointLight.position.set(0, 3, 2);
scene.add(pointLight);
// 一个发光小球表示点光源
const lampBall = new THREE.Mesh(
  new THREE.SphereGeometry(0.12, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xff00ff })
);
lampBall.position.copy(pointLight.position);
scene.add(lampBall);

// 3) 启用鼠标轨道控制
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

camera.position.set(2, 4, 8);
controls.update();

startRenderLoop(renderer, scene, camera, (delta, elapsed) => {
  // 点光源在场景上方做圆周运动
  const r = 3;
  pointLight.position.set(Math.cos(elapsed) * r, 3, Math.sin(elapsed) * r);
  lampBall.position.copy(pointLight.position);
  controls.update();
});

window.samples = samples;
