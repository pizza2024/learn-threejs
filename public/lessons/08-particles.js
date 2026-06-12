import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createScene, startRenderLoop } from '../common.js';

const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);
scene.background = new THREE.Color(0x050018);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
camera.position.set(0, 0, 20);

const COUNT = 100_000;
const positions = new Float32Array(COUNT * 3);
const velocities = new Float32Array(COUNT); // 每颗粒子下落速度
const colors = new Float32Array(COUNT * 3);

const c1 = new THREE.Color(0x00d2ff);
const c2 = new THREE.Color(0xff00ff);

for (let i = 0; i < COUNT; i++) {
  positions[i * 3]     = (Math.random() - 0.5) * 50;       // x
  positions[i * 3 + 1] = (Math.random() - 0.5) * 50;       // y
  positions[i * 3 + 2] = (Math.random() - 0.5) * 50;       // z
  velocities[i] = 1 + Math.random() * 4;                   // 速度
  // 随机颜色（在两个色之间插值）
  const t = Math.random();
  const c = c1.clone().lerp(c2, t);
  colors[i * 3]     = c.r;
  colors[i * 3 + 1] = c.g;
  colors[i * 3 + 2] = c.b;
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

// 程序化圆形纹理，让粒子看起来像球
function makeDotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const material = new THREE.PointsMaterial({
  size: 0.15,
  map: makeDotTexture(),
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,    // 加法混合，颜色叠加更亮
});

const points = new THREE.Points(geometry, material);
scene.add(points);

startRenderLoop(renderer, scene, camera, (delta, elapsed) => {
  const pos = geometry.attributes.position.array;
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3 + 1] -= velocities[i] * delta;
    if (pos[i * 3 + 1] < -25) pos[i * 3 + 1] = 25;
  }
  geometry.attributes.position.needsUpdate = true;
  points.rotation.y = elapsed * 0.05;
  controls.update();
});
