import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createScene, startRenderLoop } from '../common.js';

const container = document.getElementById('canvas-container');
const { scene, camera, renderer } = createScene(container);
scene.background = new THREE.Color(0x000005);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 3;
controls.maxDistance = 80;
camera.position.set(0, 15, 30);

// ============ 星空粒子 ============
const STAR_COUNT = 5000;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(STAR_COUNT * 3);
for (let i = 0; i < STAR_COUNT; i++) {
  const r = 200 + Math.random() * 200;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
  starPos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
  starPos[i*3+2] = r * Math.cos(phi);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
  color: 0xffffff, size: 0.7, sizeAttenuation: true, transparent: true, opacity: 0.8,
}));
scene.add(stars);

// ============ 太阳（自定义 shader）============
const sunUniforms = { uTime: { value: 0 } };
const sunMat = new THREE.ShaderMaterial({
  uniforms: sunUniforms,
  vertexShader: /* glsl */`
    varying vec3 vNormal;
    varying vec3 vPos;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */`
    precision highp float;
    uniform float uTime;
    varying vec3 vNormal;
    varying vec3 vPos;
    // 简化版 hash 噪声
    float hash(vec3 p) {
      p = fract(p * 0.3183099 + 0.1);
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }
    float noise(vec3 p) {
      vec3 i = floor(p); vec3 f = fract(p);
      f = f*f*(3.0-2.0*f);
      return mix(mix(mix(hash(i+vec3(0,0,0)), hash(i+vec3(1,0,0)), f.x),
                     mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
                 mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x),
                     mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
    }
    void main() {
      float n = noise(vPos * 1.5 + vec3(uTime * 0.6));
      vec3 c1 = vec3(1.0, 0.7, 0.0);
      vec3 c2 = vec3(1.0, 0.2, 0.0);
      vec3 col = mix(c1, c2, n);
      // 边缘加亮（fresnel 简化）
      float edge = pow(1.0 - abs(dot(vNormal, vec3(0,0,1))), 2.0);
      col += vec3(1.0, 0.9, 0.4) * edge * 0.5;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const sun = new THREE.Mesh(new THREE.SphereGeometry(2.5, 64, 64), sunMat);
scene.add(sun);
// 太阳光晕（一个稍大的透明球）
const sunGlow = new THREE.Mesh(
  new THREE.SphereGeometry(3.0, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.25, side: THREE.BackSide })
);
scene.add(sunGlow);
// 真实光源
const sunLight = new THREE.PointLight(0xffffff, 2, 100, 1);
sun.add(sunLight);

// ============ 行星数据 ============
const planetData = [
  { name: '水星', color: 0xaaaaaa, size: 0.3, dist: 5,  speed: 4.2 },
  { name: '金星', color: 0xffd966, size: 0.5, dist: 7,  speed: 3.0 },
  { name: '地球', color: 0x4fc3f7, size: 0.55, dist: 9.5, speed: 2.2 },
  { name: '火星', color: 0xff7043, size: 0.4, dist: 12, speed: 1.8 },
  { name: '木星', color: 0xd2a679, size: 1.2, dist: 17, speed: 0.9 },
  { name: '土星', color: 0xe8d8a0, size: 1.0, dist: 22, speed: 0.6, ring: true },
];
const planets = [];
planetData.forEach(p => {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(p.size, 32, 32),
    new THREE.MeshStandardMaterial({
      color: p.color, metalness: 0.1, roughness: 0.7,
      emissive: p.color, emissiveIntensity: 0.05,
    })
  );
  mesh.userData = p;
  scene.add(mesh);
  // 轨道线
  const orbitGeo = new THREE.RingGeometry(p.dist - 0.02, p.dist + 0.02, 128);
  const orbitMat = new THREE.MeshBasicMaterial({ color: 0x222244, side: THREE.DoubleSide });
  const orbit = new THREE.Mesh(orbitGeo, orbitMat);
  orbit.rotation.x = Math.PI / 2;
  scene.add(orbit);
  // 土星环
  if (p.ring) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(p.size * 1.3, p.size * 2.0, 64),
      new THREE.MeshStandardMaterial({ color: 0xc9b88a, side: THREE.DoubleSide, roughness: 0.8 })
    );
    ring.rotation.x = Math.PI / 2.5;
    mesh.add(ring);
  }
  planets.push(mesh);
});

// ============ 后期处理 ============
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(
  new THREE.Vector2(container.clientWidth, container.clientHeight),
  0.8, 0.6, 0.3
));
composer.addPass(new OutputPass());

// ============ Raycaster 点击交互 ============
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let focusTarget = null;
const info = document.getElementById('info');

container.addEventListener('click', (e) => {
  const rect = container.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(planets);
  if (hits.length > 0) {
    focusTarget = hits[0].object;
    info.textContent = `🌍 聚焦：${focusTarget.userData.name}`;
  }
});
container.addEventListener('dblclick', () => {
  focusTarget = null;
  info.textContent = '点击任意行星开始探索';
});

// ============ 主循环 ============
let elapsed = 0;
startRenderLoop(renderer, scene, camera, (delta) => {
  elapsed += delta;
  sunUniforms.uTime.value = elapsed;
  sun.rotation.y = elapsed * 0.1;

  // 行星公转 + 自转
  planets.forEach(p => {
    const a = elapsed / p.userData.speed;
    p.position.x = Math.cos(a) * p.userData.dist;
    p.position.z = Math.sin(a) * p.userData.dist;
    p.rotation.y += delta * 1.2;
  });

  // 聚焦相机跟随
  if (focusTarget) {
    const wp = new THREE.Vector3();
    focusTarget.getWorldPosition(wp);
    controls.target.lerp(wp, 0.1);
    camera.position.lerp(
      wp.clone().add(new THREE.Vector3(focusTarget.userData.size * 4, focusTarget.userData.size * 2, focusTarget.userData.size * 4)),
      0.05
    );
  }

  controls.update();
  composer.render();
});

window.scene = scene;
window.planets = planets;
