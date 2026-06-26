# 3D 平滑卡通史迪奇实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 用 Three.js 几何体创建一个大型 3D 平滑卡通史迪奇角色，放置在网站首页/About/Projects 的中央作为英雄视觉元素

**Architecture:** 新增 `js/stitch-3d-model.js` 包含 `Stitch3DCharacter` 类，通过 Three.js 基础几何体（球体/圆柱体/环面）拼接角色，加入 4 灯照明系统，支持鼠标追踪旋转/眼睛追踪/点击弹跳/空闲动画。修改 `js/main.js` 集成角色替换原有的粒子头部，利用 importmap 引入 Three.js

**Tech Stack:** Three.js (via CDN ES Module importmap), vanilla JS, CSS

## Global Constraints

- Three.js 使用 CDN importmap 方式加载，不要打包工具
- 全部使用 Three.js 基础几何体（SphereGeometry, CylinderGeometry, TorusGeometry），不要外部 3D 模型文件
- 材质使用 MeshPhysicalMaterial，启用 clearcoat 获得光滑卡通质感
- 保留现有的星场背景（starField）和像素行走彩蛋（PixelStitchWalker）
- 脚本语言：原生 JavaScript ES module
- 颜色值：史迪奇蓝 #6BB5E0，耳廓粉 #E890A0，肚皮浅蓝 #A3D9F7，深蓝 #3A7CA5
- 暗色主题背景 #080808

---

### Task 1: 创建 Stitch3DCharacter 类 — 角色几何体构建 + 光照

**Files:**
- Create: `js/stitch-3d-model.js` (全部内容)

**Interfaces:**
- Produces: `class Stitch3DCharacter`
  - `constructor(scene)` — 构建角色并添加到场景
  - `getGroup()` → `THREE.Group` — 返回角色组
  - `update(time, delta)` — 动画更新
  - `setMouseTarget(x, y)` — 设置鼠标目标位置 (-1~1)
  - `onPointerDown()` — 点击反应
  - `setScale(s)` — 整体缩放

- [ ] **Step 1: 创建 js/stitch-3d-model.js 文件——类框架 + 头部和身体**

```javascript
import * as THREE from 'three';

export class Stitch3DCharacter {
  constructor(scene, config = {}) {
    this.scene = scene;
    this.config = {
      scale: config.scale || 2.5,
    };

    // Animation state
    this.clock = new THREE.Clock();
    this.mouseTarget = { x: 0, y: 0 };
    this.mouseCurrent = { x: 0, y: 0 };
    this.bounceTime = 0;
    this.blinkTimer = 3 + Math.random() * 3;
    this.earWiggleTimer = 0;
    this.eyeOffset = { x: 0, y: 0 };

    // Groups
    this.group = new THREE.Group();
    this.headGroup = new THREE.Group();
    this.bodyGroup = new THREE.Group();
    this.leftEarGroup = new THREE.Group();
    this.rightEarGroup = new THREE.Group();
    this.eyeGroups = [];
    this.pupilMeshes = [];
    this.highlightMeshes = [];

    // Build character
    this.buildMaterials();
    this.buildBody();
    this.buildHead();
    this.buildEars();
    this.buildEyes();
    this.buildNose();
    this.buildMouth();
    this.buildArms();
    this.buildLegs();
    this.buildAntenna();
    this.setupLighting();

    // Add to scene
    this.group.scale.set(this.config.scale, this.config.scale, this.config.scale);
    scene.add(this.group);
  }

  buildMaterials() {
    this.materials = {
      bodyMain: new THREE.MeshPhysicalMaterial({
        color: 0x6BB5E0,
        roughness: 0.35,
        metalness: 0.05,
        clearcoat: 0.15,
        clearcoatRoughness: 0.4,
      }),
      bodyDark: new THREE.MeshPhysicalMaterial({
        color: 0x5AA5D0,
        roughness: 0.4,
        metalness: 0.05,
        clearcoat: 0.1,
      }),
      bodyLight: new THREE.MeshPhysicalMaterial({
        color: 0xA3D9F7,
        roughness: 0.5,
        metalness: 0.0,
        clearcoat: 0.05,
      }),
      bodyDeep: new THREE.MeshPhysicalMaterial({
        color: 0x3A7CA5,
        roughness: 0.5,
        metalness: 0.1,
      }),
      earInner: new THREE.MeshPhysicalMaterial({
        color: 0xE890A0,
        roughness: 0.6,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
      eyeWhite: new THREE.MeshPhysicalMaterial({
        color: 0x000000,
        roughness: 0.05,
        metalness: 0.6,
      }),
      pupil: new THREE.MeshPhysicalMaterial({
        color: 0x111111,
        roughness: 0.1,
        metalness: 0.8,
      }),
      highlight: new THREE.MeshPhysicalMaterial({
        color: 0xFFFFFF,
        roughness: 0,
        metalness: 0,
      }),
      nose: new THREE.MeshPhysicalMaterial({
        color: 0x2A4A60,
        roughness: 0.7,
        metalness: 0.0,
      }),
      mouth: new THREE.MeshPhysicalMaterial({
        color: 0x1A3A50,
        roughness: 0.8,
      }),
      tooth: new THREE.MeshPhysicalMaterial({
        color: 0xFFFFFF,
        roughness: 0.3,
      }),
    };
  }

  buildHead() {
    const geom = new THREE.SphereGeometry(0.55, 28, 28);
    const mesh = new THREE.Mesh(geom, this.materials.bodyMain);
    mesh.scale.set(1, 0.9, 0.85);
    mesh.position.y = 0.25;
    this.headGroup.add(mesh);
    this.headGroup.position.y = 0;
    this.group.add(this.headGroup);
  }

  buildBody() {
    // Main body - slightly tapered cylinder
    const geom = new THREE.CylinderGeometry(0.42, 0.55, 0.6, 16, 1, true);
    const mesh = new THREE.Mesh(geom, this.materials.bodyMain);
    mesh.position.y = -0.35;
    this.bodyGroup.add(mesh);

    // Body bottom cap
    const bottomGeom = new THREE.CircleGeometry(0.55, 16);
    const bottomMesh = new THREE.Mesh(bottomGeom, this.materials.bodyMain);
    bottomMesh.position.y = -0.65;
    bottomMesh.rotation.x = -Math.PI / 2;
    this.bodyGroup.add(bottomMesh);

    // Belly patch (lighter blue)
    const bellyGeom = new THREE.SphereGeometry(0.22, 16, 16);
    const bellyMesh = new THREE.Mesh(bellyGeom, this.materials.bodyLight);
    bellyMesh.scale.set(1.2, 0.9, 0.3);
    bellyMesh.position.set(0, -0.32, 0.32);
    this.bodyGroup.add(bellyMesh);

    this.bodyGroup.position.y = 0;
    this.group.add(this.bodyGroup);
  }

  buildEars() {
    // Left ear
    this.buildOneEar(this.leftEarGroup, -1);
    // Right ear
    this.buildOneEar(this.rightEarGroup, 1);

    this.group.add(this.leftEarGroup);
    this.group.add(this.rightEarGroup);
  }

  buildOneEar(group, side) {
    const sign = side === -1 ? -1 : 1;

    // Outer ear (blue) - squashed sphere for ear shape
    const outerGeom = new THREE.SphereGeometry(0.3, 20, 20);
    const outer = new THREE.Mesh(outerGeom, this.materials.bodyDark);
    outer.scale.set(1.5, 0.12, 0.7);
    outer.position.set(sign * 0.1, 0, 0);
    group.add(outer);

    // Inner ear (pink) - slightly smaller
    const innerGeom = new THREE.SphereGeometry(0.22, 20, 20);
    const inner = new THREE.Mesh(innerGeom, this.materials.earInner);
    inner.scale.set(1.4, 0.08, 0.55);
    inner.position.set(sign * 0.12, 0, 0.03);
    group.add(inner);

    // Position on head side, angled
    group.position.set(sign * 0.5, 0.6, 0);
    group.rotation.z = sign * -0.5;
    group.rotation.x = 0.25;
    group.rotation.y = sign * 0.15;
  }

  buildEyes() {
    const positions = [
      { side: 'left', x: -0.2, y: 0.32, z: 0.48 },
      { side: 'right', x: 0.2, y: 0.32, z: 0.48 },
    ];

    positions.forEach(pos => {
      const group = new THREE.Group();
      group.position.set(pos.x, pos.y, pos.z);

      // Eye white (big black sphere)
      const whiteGeom = new THREE.SphereGeometry(0.14, 20, 20);
      const white = new THREE.Mesh(whiteGeom, this.materials.eyeWhite);
      group.add(white);

      // Pupil
      const pupilGeom = new THREE.SphereGeometry(0.055, 12, 12);
      const pupil = new THREE.Mesh(pupilGeom, this.materials.pupil);
      pupil.position.set(0.02, 0.02, 0.12);
      pupil.name = 'pupil';
      group.add(pupil);
      this.pupilMeshes.push(pupil);

      // Highlight
      const hlGeom = new THREE.SphereGeometry(0.022, 8, 8);
      const hl = new THREE.Mesh(hlGeom, this.materials.highlight);
      hl.position.set(0.04, 0.05, 0.14);
      hl.name = 'highlight';
      group.add(hl);
      this.highlightMeshes.push(hl);

      this.headGroup.add(group);
      this.eyeGroups.push(group);
    });
  }

  buildNose() {
    const geom = new THREE.SphereGeometry(0.05, 12, 12);
    const mesh = new THREE.Mesh(geom, this.materials.nose);
    mesh.scale.set(1, 0.8, 0.7);
    mesh.position.set(0, 0.18, 0.52);
    this.headGroup.add(mesh);
  }

  buildMouth() {
    // Smile arc (half torus)
    const geom = new THREE.TorusGeometry(0.1, 0.015, 8, 16, Math.PI);
    const mesh = new THREE.Mesh(geom, this.materials.mouth);
    mesh.position.set(0, 0.09, 0.52);
    mesh.rotation.x = 0.1;
    mesh.rotation.z = 0;
    this.headGroup.add(mesh);

    // Teeth (small white boxes)
    const toothGeom = new THREE.BoxGeometry(0.04, 0.025, 0.01);
    const toothMat = this.materials.tooth;
    for (let i = -1; i <= 1; i++) {
      const tooth = new THREE.Mesh(toothGeom, toothMat);
      tooth.position.set(i * 0.035, 0.1, 0.535);
      this.headGroup.add(tooth);
    }
  }

  buildArms() {
    const armMat = this.materials.bodyDark;
    const handMat = this.materials.bodyDeep;

    // Left arm
    const lArmGeom = new THREE.CylinderGeometry(0.05, 0.07, 0.28, 8);
    const lArm = new THREE.Mesh(lArmGeom, armMat);
    lArm.position.set(-0.48, -0.15, 0.08);
    lArm.rotation.z = 0.3;
    lArm.rotation.x = -0.2;
    this.bodyGroup.add(lArm);

    // Left hand
    const handGeom = new THREE.SphereGeometry(0.065, 8, 8);
    const lHand = new THREE.Mesh(handGeom, handMat);
    lHand.position.set(-0.58, -0.28, 0.12);
    this.bodyGroup.add(lHand);

    // Right arm
    const rArm = new THREE.Mesh(lArmGeom.clone(), armMat);
    rArm.position.set(0.48, -0.15, 0.08);
    rArm.rotation.z = -0.3;
    rArm.rotation.x = -0.2;
    this.bodyGroup.add(rArm);

    // Right hand
    const rHand = new THREE.Mesh(handGeom.clone(), handMat);
    rHand.position.set(0.58, -0.28, 0.12);
    this.bodyGroup.add(rHand);
  }

  buildLegs() {
    const legMat = this.materials.bodyDeep;

    // Left leg
    const legGeom = new THREE.CylinderGeometry(0.08, 0.1, 0.18, 8);
    const lLeg = new THREE.Mesh(legGeom, legMat);
    lLeg.position.set(-0.16, -0.68, 0.02);
    this.bodyGroup.add(lLeg);

    // Left foot
    const footGeom = new THREE.SphereGeometry(0.09, 8, 8);
    const lFoot = new THREE.Mesh(footGeom, legMat);
    lFoot.scale.set(1.4, 0.5, 0.8);
    lFoot.position.set(-0.16, -0.78, 0.06);
    this.bodyGroup.add(lFoot);

    // Right leg
    const rLeg = new THREE.Mesh(legGeom.clone(), legMat);
    rLeg.position.set(0.16, -0.68, 0.02);
    this.bodyGroup.add(rLeg);

    // Right foot
    const rFoot = new THREE.Mesh(footGeom.clone(), legMat);
    rFoot.scale.set(1.4, 0.5, 0.8);
    rFoot.position.set(0.16, -0.78, 0.06);
    this.bodyGroup.add(rFoot);
  }

  buildAntenna() {
    // Stem
    const stemGeom = new THREE.CylinderGeometry(0.012, 0.018, 0.12, 6);
    const stem = new THREE.Mesh(stemGeom, this.materials.bodyDark);
    stem.position.set(0, 0.5, -0.12);
    stem.rotation.x = -0.2;
    this.headGroup.add(stem);

    // Tip
    const tipGeom = new THREE.SphereGeometry(0.025, 6, 6);
    const tip = new THREE.Mesh(tipGeom, this.materials.bodyMain);
    tip.position.set(0, 0.58, -0.15);
    this.headGroup.add(tip);
  }

  setupLighting() {
    // Ambient light
    const ambient = new THREE.AmbientLight(0x222233, 0.4);
    this.scene.add(ambient);

    // Key light (warm, from upper right back)
    const keyLight = new THREE.DirectionalLight(0xFFEEDD, 1.5);
    keyLight.position.set(3, 4, 5);
    this.scene.add(keyLight);

    // Fill light (cool blue, from left front)
    const fillLight = new THREE.DirectionalLight(0x6BB5E0, 0.6);
    fillLight.position.set(-3, 1, 3);
    this.scene.add(fillLight);

    // Rim light (blue glow from behind)
    const rimLight = new THREE.DirectionalLight(0xA3D9F7, 0.9);
    rimLight.position.set(-1, 2, -5);
    this.scene.add(rimLight);

    // Bottom fill (subtle)
    const bottomLight = new THREE.DirectionalLight(0x223344, 0.3);
    bottomLight.position.set(0, -3, 2);
    this.scene.add(bottomLight);
  }

  // --- Methods to be implemented in Task 2 ---

  getGroup() { return this.group; }

  setScale(s) {
    this.group.scale.set(s, s, s);
  }

  setMouseTarget(x, y) {
    this.mouseTarget.x = x;
    this.mouseTarget.y = y;
  }

  onPointerDown() {
    this.bounceTime = 0.6;
  }

  update(time, delta) {
    // Placeholder — animations added in Task 2
  }
}
```

- [ ] **Step 2: 验证语法**

确保文件没有语法错误。这条检查只是读一遍确保所有括号闭合，所有 import/export 正确。

- [ ] **Step 3: 加入 HTML 测试页面确认 Three.js 加载正常**

在 `index.html` 的 `<head>` 中添加 importmap 和脚本引用（完整实现在 Task 3 做，这里只是快速验证）：

```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
  }
}
</script>
```

同时确保 `index.html` 中有一个 `<div id="webgl"></div>` 容器。

- [ ] **Step 4: 创建临时测试脚本确认 Three.js 场景可渲染**

在当前 `main.js` 的开头添加最小的场景初始化来验证 CDN 加载正常。（在 Task 3 中会被整合覆盖）

---

### Task 2: 实现动画和交互系统

**Files:**
- Modify: `js/stitch-3d-model.js`（在现有类中添加方法）

- [ ] **Step 1: 在 Stitch3DCharacter 中添加 update() 完整实现**

在 `update(time, delta)` 方法中添加以下动画系统：

```javascript
update(time, delta) {
  // Smooth mouse follow
  this.mouseCurrent.x += (this.mouseTarget.x - this.mouseCurrent.x) * 0.05;
  this.mouseCurrent.y += (this.mouseTarget.y - this.mouseCurrent.y) * 0.05;

  // 1. Idle floating (whole body bobbing)
  const floatY = Math.sin(time * 0.8) * 0.04;
  this.group.position.y = floatY;

  // 2. Idle rotation sway
  this.group.rotation.z = Math.sin(time * 0.4) * 0.015;

  // 3. Mouse-driven rotation
  const targetRotY = this.mouseCurrent.x * 0.4;
  const targetRotX = this.mouseCurrent.y * 0.15;
  this.group.rotation.y += (targetRotY - this.group.rotation.y) * 0.03;
  this.group.rotation.x += (targetRotX - this.group.rotation.x) * 0.03;

  // 4. Breathing (body scale)
  const breathe = 1 + Math.sin(time * 1.2) * 0.008;
  this.bodyGroup.scale.y = breathe;
  this.bodyGroup.position.y = -0.35 + (breathe - 1) * 1.5;

  // 5. Eye tracking
  this.updateEyeTracking(time);

  // 6. Blinking
  this.blinkTimer -= delta;
  if (this.blinkTimer <= 0) {
    this.blinkTimer = 3 + Math.random() * 4;
    this.triggerBlink();
  }
  this.updateBlink();

  // 7. Ear wiggle
  this.earWiggleTimer -= delta;
  if (this.earWiggleTimer <= 0) {
    this.earWiggleTimer = 5 + Math.random() * 4;
    this.triggerEarWiggle();
  }
  this.updateEarWiggle(time);

  // 8. Bounce reaction
  if (this.bounceTime > 0) {
    this.bounceTime -= delta;
    this.updateBounce();
  }
}
```

- [ ] **Step 2: 添加 eyeTracking 方法**

```javascript
updateEyeTracking(time) {
  const maxOffset = 0.05;
  let targetX = this.mouseCurrent.x * maxOffset;
  let targetY = -this.mouseCurrent.y * maxOffset;
  // Clamp
  const mag = Math.sqrt(targetX * targetX + targetY * targetY);
  const clamp = 0.04;
  if (mag > clamp) {
    targetX = (targetX / mag) * clamp;
    targetY = (targetY / mag) * clamp;
  }

  // Smooth eye offset
  this.eyeOffset.x += (targetX - this.eyeOffset.x) * 0.08;
  this.eyeOffset.y += (targetY - this.eyeOffset.y) * 0.08;

  // Apply to pupils
  this.pupilMeshes.forEach((pupil, i) => {
    const side = i === 0 ? -1 : 1;
    pupil.position.x = 0.02 + this.eyeOffset.x * side * 0.3;
    pupil.position.y = 0.02 + this.eyeOffset.y;
    pupil.position.z = 0.12;
  });

  // Apply to highlights (less offset)
  this.highlightMeshes.forEach((hl, i) => {
    const side = i === 0 ? -1 : 1;
    hl.position.x = 0.04 + this.eyeOffset.x * side * 0.2;
    hl.position.y = 0.05 + this.eyeOffset.y * 0.5;
    hl.position.z = 0.14;
  });
}
```

- [ ] **Step 3: 添加眨眼动画**

```javascript
triggerBlink() {
  this.isBlinking = true;
  this.blinkPhase = 0;
}

updateBlink() {
  if (!this.isBlinking) return;
  this.blinkPhase += 0.12;
  if (this.blinkPhase >= 1) {
    this.isBlinking = false;
    // Reset eye scales
    this.eyeGroups.forEach(group => {
      group.children.forEach(child => {
        if (child.isMesh && child.material === this.materials.eyeWhite) {
          child.scale.y = 1;
        }
      });
    });
    return;
  }

  // Blink curve: fast close, fast open
  let scaleY;
  if (this.blinkPhase < 0.3) {
    scaleY = 1 - this.blinkPhase / 0.3 * 0.9;
  } else {
    scaleY = 0.1 + (this.blinkPhase - 0.3) / 0.7 * 0.9;
  }

  this.eyeGroups.forEach(group => {
    group.children.forEach(child => {
      if (child.isMesh && child.material === this.materials.eyeWhite) {
        child.scale.y = scaleY;
      }
    });
  });
}
```

- [ ] **Step 4: 添加耳朵晃动**

```javascript
triggerEarWiggle() {
  this.earWigglePhase = 1;
}

updateEarWiggle(time) {
  const leftBaseZ = -0.5;
  const rightBaseZ = 0.5;
  const wiggle = Math.sin(time * 3) * 0.02 * this.earWigglePhase;

  if (this.earWigglePhase > 0) {
    this.earWigglePhase -= 0.01;
  }

  this.leftEarGroup.rotation.z = leftBaseZ + wiggle * 2;
  this.rightEarGroup.rotation.z = rightBaseZ - wiggle * 2;
}
```

- [ ] **Step 5: 添加点击弹跳**

```javascript
updateBounce() {
  const phase = 1 - this.bounceTime / 0.6; // 0 → 1 over 0.6s

  // Squash & stretch
  let scaleY, scaleXZ, offsetY;
  if (phase < 0.2) {
    // Squash (compress)
    const t = phase / 0.2;
    scaleY = 1 - t * 0.15;
    scaleXZ = 1 + t * 0.08;
    offsetY = 0;
  } else if (phase < 0.5) {
    // Stretch (jump up)
    const t = (phase - 0.2) / 0.3;
    scaleY = 0.85 + t * 0.3;
    scaleXZ = 1.08 - t * 0.12;
    offsetY = -t * 0.2;
  } else {
    // Settle
    const t = (phase - 0.5) / 0.5;
    const ease = 1 - Math.pow(1 - t, 3);
    scaleY = 1.15 - ease * 0.15;
    scaleXZ = 0.96 + ease * 0.04;
    offsetY = -0.2 + ease * 0.2;
  }

  this.group.scale.y = this.config.scale * scaleY;
  this.group.scale.x = this.config.scale * scaleXZ;
  this.group.scale.z = this.config.scale * scaleXZ;
  this.group.position.y = offsetY;
}
```

---

### Task 3: 整合到 main.js + 修改 HTML 页面

**Files:**
- Modify: `js/main.js`（替换粒子头部为 Stitch3DCharacter）
- Modify: `index.html`（添加 importmap + #webgl + 脚本）
- Modify: `about.html`（添加 importmap + #webgl + 脚本）
- Modify: `projects.html`（添加 importmap + #webgl + 脚本）
- Modify: `css/style.css`（添加 #webgl 样式）

- [ ] **Step 1: 重写 js/main.js**

将原有的粒子头部相关代码替换为 Stitch3DCharacter：

```javascript
/* ============================================
   STITCH PORTFOLIO — Main 3D Background
   Three.js scene with starfield + 3D Stitch character
   ============================================ */

import * as THREE from 'three';
import { Stitch3DCharacter } from './stitch-3d-model.js';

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
  home: { scale: 2.2, cameraZ: 4.5, starCount: 2000, starSpread: 15 },
  projects: { scale: 1.8, cameraZ: 5.5, starCount: 800, starSpread: 8 },
  other: { scale: 2.2, cameraZ: 4.5, starCount: 2000, starSpread: 15 },
};
const pageCfg = PAGE_CONFIG[pageType] || PAGE_CONFIG.other;

// --- DOM ---
let webglContainer = document.getElementById('webgl');
if (!webglContainer) {
  webglContainer = document.createElement('div');
  webglContainer.id = 'webgl';
  document.body.prepend(webglContainer);
}

// --- Three.js Setup ---
let scene, camera, renderer;
let starField, stitchChar;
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

  createStarField();

  // Create 3D Stitch character
  stitchChar = new Stitch3DCharacter(scene, { scale: pageCfg.scale });

  // Events
  window.addEventListener('resize', onResize);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown);

  animate();
}

// --- Star Field (unchanged) ---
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
    size: 0.015,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });

  starField = new THREE.Points(geometry, material);
  scene.add(starField);
}

// --- Animation ---
function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const time = performance.now() * 0.001;

  // Rotate starfield
  if (starField) {
    starField.rotation.x += CONFIG.rotationSpeed * 0.3;
    starField.rotation.y += CONFIG.rotationSpeed * 0.5;
  }

  // Update Stitch character
  if (stitchChar) {
    stitchChar.setMouseTarget(mouseX, mouseY);
    stitchChar.update(time, delta);
  }

  renderer.render(scene, camera);
}

// --- Event Handlers ---
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(e) {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
}

function onTouchMove(e) {
  if (e.touches.length > 0) {
    mouseX = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
  }
}

function onPointerDown() {
  if (stitchChar) stitchChar.onPointerDown();
}

// --- Public API ---
window.Stitch3D = {
  getScene: () => scene,
  getStitch: () => stitchChar,
};

// Auto-init
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
```

- [ ] **Step 2: 修改 index.html**

在 `<head>` 中添加 importmap，在 `<body>` 中添加 #webgl 容器，添加 module 脚本引用：

```html
<!-- In <head>, before other styles -->
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
  }
}
</script>

<!-- After body start, before header -->
<div id="webgl"></div>

<!-- At bottom, before other scripts but after footer -->
<script type="module" src="js/main.js"></script>
```

具体修改位置：

**打开 index.html：**
1. 在 `<link rel="stylesheet" href="css/style.css">` 之前添加 importmap
2. 在 `<body data-page="home" class="is-loading">` 之后立即添加 `<div id="webgl"></div>`
3. 在最后的 `<script>` 块之前，添加 `<script type="module" src="js/main.js"></script>`

- [ ] **Step 3: 修改 about.html**

同样的修改：添加 importmap、#webgl、module 脚本。

注意 about.html 的 `data-page` 是 `other`，这将应用 `PAGE_CONFIG.other` 的配置。

- [ ] **Step 4: 修改 projects.html**

同样的修改：添加 importmap、#webgl、module 脚本。

注意 projects.html 的 `data-page` 是 `projects`，将应用 `PAGE_CONFIG.projects` 的配置（较小的尺寸，留给项目列表空间）。

- [ ] **Step 5: 在 css/style.css 中添加 #webgl 样式**

```css
/* --- 3D WebGL Container --- */
#webgl {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

#webgl canvas {
  display: block;
  width: 100% !important;
  height: 100% !important;
}

/* Ensure page content appears above 3D */
.page-wrapper,
.home-hero,
.projects-section,
.contact-section {
  position: relative;
  z-index: 10;
}

/* Update l-main z-index to stack properly */
.l-main {
  position: relative;
  z-index: 5;
}
```

- [ ] **Step 6: 删除旧的粒子头部残留代码**

确认 `js/main.js` 中不再包含 `createStitchHead()`、`sampleStitchHead()`、`updateScatter()`、`updateEyeTracking()` 等粒子相关函数。

- [ ] **Step 7: 浏览器打开 index.html 验证**

1. 打开 `index.html`，确认：
   - 3D 史迪奇显示在页面中央
   - 星场背景正常旋转
   - 鼠标移动时史迪奇跟随旋转
   - 眼睛追踪鼠标
   - 空闲时呼吸浮动
   - 点击史迪奇有弹跳反应

2. 打开 `about.html`，确认：
   - 同样显示 3D 史迪奇
   - 内容区域正常显示在 3D 场景之上

3. 打开 `projects.html`，确认：
   - 3D 史迪奇显示（稍小）
   - 项目列表正常显示和交互
