import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createScene, addGridHelper, addDefaultLights, startRenderLoop } from '../common.js';

const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);
addGridHelper(scene);
addDefaultLights(scene);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
camera.position.set(0, 3, 8);

// ========= 程序化生成棋盘格纹理 =========
function makeCheckerTexture(size = 256, cells = 8, c1 = '#4fc3f7', c2 = '#0d47a1') {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cell = size / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
      ctx.fillRect(x * cell, y * cell, cell, cell);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ========= 程序化生成圆点纹理（用于 normalMap） =========
function makeBumpyNormalMap(size = 256, cells = 8) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  // 法线贴图默认是 (128,128,255) 蓝紫色
  ctx.fillStyle = 'rgb(128,128,255)';
  ctx.fillRect(0, 0, size, size);
  // 画一些凸起的"球"
  const r = size / cells / 2;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const cx = x * (size / cells) + r;
      const cy = y * (size / cells) + r;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, 'rgb(180,180,255)');
      grad.addColorStop(1, 'rgb(128,128,255)');
      ctx.fillStyle = grad;
      ctx.fillRect(x * (size / cells), y * (size / cells), size / cells, size / cells);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const checkerTex = makeCheckerTexture();
checkerTex.repeat.set(2, 2);
const normalTex = makeBumpyNormalMap();
normalTex.repeat.set(2, 2);

// ========= 球体：颜色贴图 + 法线贴图 =========
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(0.9, 64, 64),
  new THREE.MeshStandardMaterial({
    map: checkerTex,
    normalMap: normalTex,
    normalScale: new THREE.Vector2(1, 1),
    metalness: 0.1,
    roughness: 0.6,
  })
);
ball.position.x = -2.5;
scene.add(ball);

// ========= 立方体：粗糙度贴图（用棋盘格模拟） =========
const box = new THREE.Mesh(
  new THREE.BoxGeometry(1.6, 1.6, 1.6),
  new THREE.MeshStandardMaterial({
    map: checkerTex.clone(),
    roughnessMap: checkerTex.clone(),
    metalness: 0.5,
  })
);
box.material.map.repeat.set(1, 1);
box.material.roughnessMap.repeat.set(1, 1);
box.position.x = 0;
scene.add(box);

// ========= 圆环：金属感拉满 =========
const torus = new THREE.Mesh(
  new THREE.TorusGeometry(0.7, 0.25, 32, 64),
  new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 1.0,
    roughness: 0.15,
  })
);
torus.position.x = 2.5;
scene.add(torus);

startRenderLoop(renderer, scene, camera, (delta, elapsed) => {
  ball.rotation.y = elapsed * 0.5;
  box.rotation.x = elapsed * 0.3;
  box.rotation.y = elapsed * 0.5;
  torus.rotation.x = elapsed * 0.4;
  torus.rotation.y = elapsed * 0.6;
  controls.update();
});
