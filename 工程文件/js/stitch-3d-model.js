import * as THREE from 'three';

export class Stitch3DCharacter {
  constructor(scene, config = {}) {
    this.scene = scene;
    this.config = {
      scale: config.scale || 2.5,
    };

    // Animation state
this.mouseTarget = { x: 0, y: 0 };
    this.mouseCurrent = { x: 0, y: 0 };
    this.bounceTime = 0;
    this.blinkTimer = 3 + Math.random() * 3;
    this.earWiggleTimer = 5 + Math.random() * 4;
    this.eyeOffset = { x: 0, y: 0 };
    this.isBlinking = false;
    this.blinkPhase = 0;
    this.earWigglePhase = 0;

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
    // Main body - slightly tapered cylinder (closed both ends)
    const geom = new THREE.CylinderGeometry(0.42, 0.55, 0.6, 16);
    const mesh = new THREE.Mesh(geom, this.materials.bodyMain);
    mesh.position.y = -0.35;
    this.bodyGroup.add(mesh);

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

  triggerEarWiggle() {
    this.earWigglePhase = 1;
  }

  updateEarWiggle(time) {
    const leftBaseZ = -0.5;
    const rightBaseZ = 0.5;
    const wiggle = Math.sin(time * 3) * 0.02 * this.earWigglePhase;

    if (this.earWigglePhase > 0) {
      this.earWigglePhase -= delta * 0.6;
    }

    this.leftEarGroup.rotation.z = leftBaseZ + wiggle * 2;
    this.rightEarGroup.rotation.z = rightBaseZ - wiggle * 2;
  }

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
}
