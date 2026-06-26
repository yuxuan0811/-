/* ============================================
   STITCH PORTFOLIO — Main Background
   Three.js starfield only
   ============================================ */

import * as THREE from 'three';

// --- Configuration ---
const CONFIG = {
  starCount: 2000,
  starSpread: 15,
  rotationSpeed: 0.002,
  colors: {
    star: 0x6BB5E0,
    bg: 0x080808,
  }
};

// --- Page detection ---
const pageType = document.body.dataset.page || 'other';
const PAGE_CONFIG = {
  home:  { cameraZ: 4.5, starCount: 2500, starSpread: 18 },
  projects: { cameraZ: 6, starCount: 1500, starSpread: 10 },
  other: { cameraZ: 4.5, starCount: 2500, starSpread: 18 },
};
const pageCfg = PAGE_CONFIG[pageType] || PAGE_CONFIG.other;

// --- DOM ---
let webglContainer = document.getElementById('webgl');
if (!webglContainer) {
  webglContainer = document.createElement('div');
  webglContainer.id = 'webgl';
  document.body.prepend(webglContainer);
}

// --- Three.js Setup (starfield only) ---
let scene, camera, renderer;
let starField;
let mouseX = 0, mouseY = 0;
let clock = new THREE.Clock();

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(CONFIG.colors.bg);

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = pageCfg.cameraZ;

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  webglContainer.appendChild(renderer.domElement);

  CONFIG.starCount = pageCfg.starCount;
  CONFIG.starSpread = pageCfg.starSpread;
  createStarField();

  // Events
  window.addEventListener('resize', onResize);

  animate();
}

// --- Star Field ---
function createStarField() {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(CONFIG.starCount * 3);
  const sizes = new Float32Array(CONFIG.starCount);

  for (let i = 0; i < CONFIG.starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = CONFIG.starSpread * (0.3 + Math.random() * 0.7);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
    sizes[i] = Math.random() * 2 + 0.5;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.PointsMaterial({
    color: CONFIG.colors.star,
    size: 0.02,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    sizeAttenuation: true,
  });

  starField = new THREE.Points(geometry, material);
  scene.add(starField);
}

// --- Animation ---
function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const time = clock.getElapsedTime();

  // Rotate starfield
  if (starField) {
    starField.rotation.x += CONFIG.rotationSpeed * 0.3;
    starField.rotation.y += CONFIG.rotationSpeed * 0.5;

    // Twinkle: pulse opacity with sine
    const twinkle = 0.65 + Math.sin(time * 0.5) * 0.15;
    if (starField.material) {
      starField.material.opacity = twinkle;
    }
  }

  renderer.render(scene, camera);
}

// --- Event Handlers ---
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// --- Public API ---
window.Stitch3D = {
  getScene: () => scene,
};

// Auto-init — wait for intro on home page
function boot() {
  if (document.body.dataset.page === 'home') {
    window.addEventListener('stitch-intro-complete', init, { once: true });
  } else {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
