// ===== TECHMARKET 3D VIEWER =====
// Three.js + OrbitControls. Модельдер Sculta (pure-Rust) арқылы жасалған.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let renderer, scene, camera, controls, frameId;
let currentRoot = null;
let autoRotate = true;
let inited = false;

const el = (id) => document.getElementById(id);

function buildStudio() {
  const canvas = el('viewerCanvas');

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;

  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(38, 1, 0.01, 1000);
  camera.position.set(0.4, 0.28, 0.6);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = 0.12;
  controls.maxDistance = 6;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1; // баяу айналу

  // Металл/шыны материалдар үшін environment map міндетті (PBR шағылысуы)
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  // Studio жарығы: key + fill + түрлі-түсті rim
  scene.add(new THREE.HemisphereLight(0xc9d4ff, 0x1a1a24, 1.4));

  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.position.set(2.2, 3.4, 2.4);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xdce6ff, 1.5);
  fill.position.set(-3.0, 0.8, 1.8);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xff5c35, 2.2);
  rim.position.set(-1.6, 1.2, -3.0);
  scene.add(rim);

  const rim2 = new THREE.DirectionalLight(0x7c3aed, 1.4);
  rim2.position.set(2.6, -0.6, -2.4);
  scene.add(rim2);

  window.addEventListener('resize', resize);
  inited = true;
}

function resize() {
  if (!renderer) return;
  const wrap = el('viewerStage');
  if (!wrap) return;
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (currentRoot) fitToView(currentRoot);
}

function loop() {
  frameId = requestAnimationFrame(loop);
  controls.update();
  renderer.render(scene, camera);
}

function clearModel() {
  if (!currentRoot) return;
  scene.remove(currentRoot);
  currentRoot.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => m && m.dispose());
    }
  });
  currentRoot = null;
}

// Модельді ортаға қойып, камераны өлшеміне қарай келтіру
function fitToView(root) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  root.position.sub(center); // ортаға

  // Шектеуші сфера бойынша есептейміз: айналғанда өлшем тұрақты болады
  // әрі тар (телефон) экранда да кесілмейді.
  const radius = Math.max(size.length() / 2, 1e-6);
  const vFov = camera.fov * (Math.PI / 180);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
  let dist = Math.max(radius / Math.sin(vFov / 2), radius / Math.sin(hFov / 2));
  dist *= 1.12; // ауа қалдыру

  camera.position.set(dist * 0.62, dist * 0.42, dist * 0.78);
  camera.near = dist / 100;
  camera.far = dist * 100;
  camera.updateProjectionMatrix();

  controls.target.set(0, 0, 0);
  controls.minDistance = dist * 0.35;
  controls.maxDistance = dist * 3.2;
  controls.update();
}

function setStatus(text, isError) {
  const s = el('viewerStatus');
  if (!s) return;
  s.textContent = text || '';
  s.style.display = text ? 'flex' : 'none';
  s.classList.toggle('error', !!isError);
}

function setRotateBtn() {
  const b = el('viewerRotateBtn');
  if (b) b.textContent = autoRotate ? '⏸ Тоқтату' : '▶ Айналдыру';
}

export function openViewer(product) {
  const modal = el('viewerModal');
  if (!modal || !product || !product.model) return;

  modal.classList.add('show');
  document.body.style.overflow = 'hidden';

  el('viewerTitle').textContent = product.name;
  el('viewerSub').textContent = (product.brand || '') + ' · интерактивті 3D модель';
  el('viewerAddBtn').onclick = () => { if (window.addToCart) window.addToCart(product.id); };

  if (!inited) buildStudio();
  resize();
  clearModel();
  setStatus('Модель жүктелуде…', false);

  autoRotate = true;
  controls.autoRotate = true;
  setRotateBtn();

  new GLTFLoader().load(
    product.model,
    (gltf) => {
      currentRoot = gltf.scene;
      currentRoot.traverse((o) => {
        if (o.isMesh && o.material) {
          o.material.envMapIntensity = 1.35;
          o.material.needsUpdate = true;
        }
      });
      scene.add(currentRoot);
      fitToView(currentRoot);
      setStatus('', false);
    },
    undefined,
    () => setStatus('⚠ Модель жүктелмеді', true)
  );

  if (!frameId) loop();
}

export function closeViewer() {
  const modal = el('viewerModal');
  if (!modal) return;
  modal.classList.remove('show');
  document.body.style.overflow = '';
  if (frameId) { cancelAnimationFrame(frameId); frameId = null; }
  clearModel();
}

export function toggleRotate() {
  autoRotate = !autoRotate;
  if (controls) controls.autoRotate = autoRotate;
  setRotateBtn();
}

export function resetView() {
  if (currentRoot) fitToView(currentRoot);
}

// Инлайн onclick-тер үшін глобалға шығарамыз
window.openViewer3D = (id) => {
  const p = (window.PRODUCTS || []).find((x) => x.id === id);
  if (p) openViewer(p);
};
window.closeViewer3D = closeViewer;
window.toggleRotate3D = toggleRotate;
window.resetView3D = resetView;

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeViewer();
});
