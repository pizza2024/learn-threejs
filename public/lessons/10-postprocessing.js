import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createScene, startRenderLoop } from '../common.js';

const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);
scene.background = new THREE.Color(0x000000);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = true;
camera.position.set(0, 2, 7);

// 一组发光球
const balls = [];
const colors = [0x00d2ff, 0xff00ff, 0xffd700, 0x00ff88, 0xff3366, 0xaa00ff];
for (let i = 0; i < 18; i++) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.4 + Math.random() * 0.4, 32, 32),
    new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
  );
  const a = (i / 18) * Math.PI * 2;
  m.userData.angle = a;
  m.userData.radius = 2 + Math.random() * 1.5;
  m.userData.ySpeed = 0.3 + Math.random() * 0.5;
  m.userData.phase = Math.random() * Math.PI * 2;
  balls.push(m);
  scene.add(m);
}

// 后期处理 Composer
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloom = new UnrealBloomPass(
  new THREE.Vector2(container.clientWidth, container.clientHeight),
  1.5,   // 强度
  0.4,   // 半径
  0.0    // 阈值（0 = 全部都参与）
);
composer.addPass(bloom);
composer.addPass(new OutputPass());

startRenderLoop(renderer, scene, camera, (delta, elapsed) => {
  balls.forEach((b, i) => {
    const a = b.userData.angle + elapsed * 0.3;
    b.position.x = Math.cos(a) * b.userData.radius;
    b.position.z = Math.sin(a) * b.userData.radius;
    b.position.y = Math.sin(elapsed * b.userData.ySpeed + b.userData.phase) * 1.5;
  });
  controls.update();
  // 关键：用 composer 代替 renderer.render
  composer.render();
});
