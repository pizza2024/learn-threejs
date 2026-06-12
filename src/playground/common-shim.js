import * as THREE from 'three';

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a14);

  const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
  );
  camera.position.set(3, 3, 5);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const onResize = () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };
  window.addEventListener('resize', onResize);

  return { scene, camera, renderer, dispose: () => {
    window.removeEventListener('resize', onResize);
    renderer.dispose();
    if (renderer.domElement.parentNode) container.removeChild(renderer.domElement);
  }};
}

export function addGridHelper(scene, size = 20, divisions = 20) {
  const grid = new THREE.GridHelper(size, divisions, 0x444444, 0x222222);
  scene.add(grid);
  return grid;
}

export function addDefaultLights(scene) {
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
  dirLight.position.set(5, 10, 7);
  scene.add(dirLight);
  const fillLight = new THREE.DirectionalLight(0x4080ff, 0.5);
  fillLight.position.set(-5, 3, -5);
  scene.add(fillLight);
  return { ambient, dirLight, fillLight };
}

export function startRenderLoop(renderer, scene, camera, onUpdate) {
  const clock = new THREE.Clock();
  let rafId;
  const tick = () => {
    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();
    if (onUpdate) onUpdate(delta, elapsed);
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };
  tick();
  return () => cancelAnimationFrame(rafId);
}
