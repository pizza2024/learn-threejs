import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as CANNON from 'cannon-es';
import { createScene, addDefaultLights, startRenderLoop } from '../common.js';

const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);
addDefaultLights(scene);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
camera.position.set(6, 6, 10);
controls.target.set(0, 1, 0);

// ============ Three.js 视觉部分 ============
const meshes = [];
const ground = new THREE.Mesh(
  new THREE.BoxGeometry(20, 0.5, 20),
  new THREE.MeshStandardMaterial({ color: 0x444466, metalness: 0.2, roughness: 0.7 })
);
ground.position.y = -0.25;
scene.add(ground);

// 4 面墙
const wallMat = new THREE.MeshStandardMaterial({ color: 0x223344, metalness: 0.1, roughness: 0.9 });
const walls = [
  { size: [20, 4, 0.5], pos: [0, 2, 10] },
  { size: [20, 4, 0.5], pos: [0, 2, -10] },
  { size: [0.5, 4, 20], pos: [10, 2, 0] },
  { size: [0.5, 4, 20], pos: [-10, 2, 0] },
];
walls.forEach(w => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...w.size), wallMat);
  m.position.set(...w.pos);
  scene.add(m);
});

// ============ 物理世界 ============
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
world.broadphase = new CANNON.SAPBroadphase(world);
world.allowSleep = true;

const groundBody = new CANNON.Body({
  mass: 0,
  shape: new CANNON.Box(new CANNON.Vec3(10, 0.25, 10)),
});
groundBody.position.set(0, -0.25, 0);
world.addBody(groundBody);

const wallBodies = [
  { size: [10, 2, 0.25], pos: [0, 2, 10] },
  { size: [10, 2, 0.25], pos: [0, 2, -10] },
  { size: [0.25, 2, 10], pos: [10, 2, 0] },
  { size: [0.25, 2, 10], pos: [-10, 2, 0] },
].map(w => {
  const b = new CANNON.Body({ mass: 0, shape: new CANNON.Box(new CANNON.Vec3(...w.size)) });
  b.position.set(...w.pos);
  world.addBody(b);
  return b;
});

// ============ 生成方块 ============
const colors = [0x4fc3f7, 0x81c784, 0xffb74d, 0xba68c8, 0xff7043, 0x00d2ff];
let spawnTimer = 0;
function spawnBox() {
  const size = 0.5 + Math.random() * 0.5;
  const color = colors[Math.floor(Math.random() * colors.length)];
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size, size, size),
    new THREE.MeshStandardMaterial({ color, metalness: 0.3, roughness: 0.5 })
  );
  scene.add(mesh);
  meshes.push(mesh);

  const body = new CANNON.Body({
    mass: size * 1.5,
    shape: new CANNON.Box(new CANNON.Vec3(size / 2, size / 2, size / 2)),
    position: new CANNON.Vec3(
      (Math.random() - 0.5) * 4,
      8 + Math.random() * 4,
      (Math.random() - 0.5) * 4
    ),
    angularVelocity: new CANNON.Vec3(
      (Math.random() - 0.5) * 4,
      (Math.random() - 0.5) * 4,
      (Math.random() - 0.5) * 4
    ),
  });
  world.addBody(body);
  mesh.userData.body = body;

  // 限制总数
  if (meshes.length > 200) {
    const old = meshes.shift();
    scene.remove(old);
    old.geometry.dispose();
    old.material.dispose();
    world.removeBody(old.userData.body);
  }
}

const clock = new THREE.Clock();
let accumulator = 0;
const fixedStep = 1 / 60;

startRenderLoop(renderer, scene, camera, (delta) => {
  // 固定步长物理（确保不同帧率下行为一致）
  accumulator += delta;
  while (accumulator >= fixedStep) {
    world.step(fixedStep);
    accumulator -= fixedStep;
  }

  // 同步物理 body 到 mesh
  meshes.forEach(m => {
    const b = m.userData.body;
    m.position.copy(b.position);
    m.quaternion.copy(b.quaternion);
  });

  // 定时扔方块
  spawnTimer += delta;
  if (spawnTimer > 0.4) {
    spawnTimer = 0;
    spawnBox();
  }

  controls.update();
});
