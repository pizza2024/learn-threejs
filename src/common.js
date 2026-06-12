import * as THREE from 'three';

/**
 * 创建一套标准的 Three.js 场景：场景 + 透视相机 + 渲染器
 * 返回的对象已挂载到指定容器，并自动处理窗口尺寸变化
 */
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
    container.removeChild(renderer.domElement);
  }};
}

/**
 * 添加一个网格地板 + 网格辅助线，便于观察场景
 */
export function addGridHelper(scene, size = 20, divisions = 20) {
  const grid = new THREE.GridHelper(size, divisions, 0x444444, 0x222222);
  scene.add(grid);
  return grid;
}

/**
 * 创建标准三点光照：环境光 + 主方向光 + 补光
 */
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

/**
 * 启动渲染循环。每帧调用 onUpdate(delta, elapsed)，可选 onRender。
 */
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
