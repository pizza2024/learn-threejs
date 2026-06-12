import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createScene, addGridHelper, addDefaultLights, startRenderLoop } from '../common.js';

const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);
addGridHelper(scene);
addDefaultLights(scene);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
camera.position.set(3, 3, 5);
controls.target.set(0, 1, 0);

// ====== 工厂函数：用基础几何体拼一个机器人 ======
function buildRobot() {
  const robot = new THREE.Group();
  robot.name = 'ProceduralRobot';

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x4fc3f7, metalness: 0.5, roughness: 0.4 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xff7043, metalness: 0.6, roughness: 0.3 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x00ff88, emissive: 0x00ff88, emissiveIntensity: 0.8 });

  // 头
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.8), bodyMat);
  head.position.y = 1.6;
  robot.add(head);
  // 眼睛
  for (const x of [-0.18, 0.18]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), eyeMat);
    eye.position.set(x, 1.65, 0.41);
    robot.add(eye);
  }
  // 天线
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), accentMat);
  antenna.position.y = 2.1;
  robot.add(antenna);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), eyeMat);
  tip.position.y = 2.27;
  robot.add(tip);

  // 身体
  const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1.2, 0.6), bodyMat);
  body.position.y = 0.7;
  robot.add(body);
  // 胸口
  const chest = new THREE.Mesh(new THREE.CircleGeometry(0.25, 32), eyeMat);
  chest.position.set(0, 0.7, 0.31);
  robot.add(chest);

  // 四肢
  const limb = (x, y, z, w = 0.25, h = 1) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), bodyMat);
    m.position.set(x, y, z);
    return m;
  };
  robot.add(limb(-0.65, 0.7, 0));   // 左上臂
  robot.add(limb( 0.65, 0.7, 0));   // 右上臂
  robot.add(limb(-0.25, -0.2, 0));  // 左腿
  robot.add(limb( 0.25, -0.2, 0));  // 右腿

  // 关节球
  for (const [x, y, z] of [[-0.65,0.2,0],[0.65,0.2,0],[-0.25,-0.7,0],[0.25,-0.7,0]]) {
    const j = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), accentMat);
    j.position.set(x, y, z);
    robot.add(j);
  }

  // 中心化：让脚踩在 y=0
  robot.position.y = 0.7;
  return robot;
}

const robot = buildRobot();
scene.add(robot);

startRenderLoop(renderer, scene, camera, (delta, elapsed) => {
  // 机器人原地踏步 + 摆动
  robot.position.y = 0.7 + Math.abs(Math.sin(elapsed * 4)) * 0.1;
  robot.rotation.y = Math.sin(elapsed * 0.5) * 0.5;
  controls.update();
});

window.robot = robot;
