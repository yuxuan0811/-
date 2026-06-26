/* ============================================
   STITCH PORTFOLIO — Pixel Stitch Walker
   Canvas-generated sprite sheet + walk animation
   Improved: pixel-grid design with proper proportions
   ============================================ */

(function() {
  'use strict';

  const GRID_W = 24;        // Logical pixel grid width
  const GRID_H = 32;        // Logical pixel grid height (taller for full body)
  const PX = 2;             // Physical pixels per logical pixel
  const SPRITE_W = GRID_W * PX;   // 48
  const SPRITE_H = GRID_H * PX;   // 64
  const FRAME_COUNT = 8;
  const SCALE = 2.5;        // Display scale

  // Color palette
  const COL = {
    T: null,           // 0: transparent
    B: '#6BB5E0',      // 1: stitch blue (body)
    D: '#5AA5D0',      // 2: darker blue (limbs, ear outline)
    K: '#3A7CA5',      // 3: dark blue (feet, shadow)
    L: '#A3D9F7',      // 4: light blue (belly)
    P: '#E890A0',      // 5: pink (inner ear)
    N: '#000000',      // 6: black (eyes, nose)
    W: '#FFFFFF',      // 7: white (eye shine, teeth)
    S: '#3A5A70',      // 8: dark detail (mouth line)
    O: '#2A4A60',      // 9: nose detail
  };

  const PALETTE = [null, '#6BB5E0', '#5AA5D0', '#3A7CA5', '#A3D9F7', '#E890A0', '#000000', '#FFFFFF', '#3A5A70', '#2A4A60'];

  /**
   * Draw a filled circle onto the pixel grid
   */
  function drawCircle(grid, cx, cy, r, colorIdx) {
    for (let row = 0; row < GRID_H; row++) {
      for (let col = 0; col < GRID_W; col++) {
        const dx = col - cx;
        const dy = row - cy;
        if (dx * dx + dy * dy <= r * r) {
          grid[row][col] = colorIdx;
        }
      }
    }
  }

  /**
   * Draw a filled ellipse onto the pixel grid
   */
  function drawEllipse(grid, cx, cy, rx, ry, colorIdx) {
    for (let row = 0; row < GRID_H; row++) {
      for (let col = 0; col < GRID_W; col++) {
        const dx = (col - cx) / rx;
        const dy = (row - cy) / ry;
        if (dx * dx + dy * dy <= 1) {
          grid[row][col] = colorIdx;
        }
      }
    }
  }

  /**
   * Draw a filled rectangle onto the pixel grid
   */
  function drawRect(grid, x, y, w, h, colorIdx) {
    for (let row = y; row < y + h && row < GRID_H; row++) {
      for (let col = x; col < x + w && col < GRID_W; col++) {
        if (row >= 0 && col >= 0) {
          grid[row][col] = colorIdx;
        }
      }
    }
  }

  /**
   * Create a blank grid
   */
  function blankGrid() {
    return Array.from({ length: GRID_H }, () => new Array(GRID_W).fill(0));
  }

  /**
   * Build the base Stitch frame with given leg/arm swing and body bob
   * legShift: -2 to 2 (negative = left leg forward)
   * armShift: -2 to 2 (negative = left arm forward)
   * bob: 0 to 2 (body vertical offset)
   */
  function buildFrame(legShift, armShift, bob) {
    const g = blankGrid();
    const by = 2 + Math.round(bob); // body Y offset

    // --- EARS ---
    // Left ear - large floppy shape
    for (let row = 0; row < 12; row++) {
      const earWidth = row < 2 ? 2 : row < 6 ? 4 : row < 9 ? 3 : 2;
      const earStartX = row < 2 ? 3 : row < 4 ? 2 : row < 8 ? 1 : 2;
      for (let c = 0; c <= earWidth; c++) {
        const col = earStartX + c;
        if (col >= 0 && col < GRID_W) {
          // Pink inner ear (center portion)
          if (c >= 1 && c <= earWidth - 1 && row >= 2 && row <= 8) {
            g[row][col] = 5; // pink
          } else {
            g[row][col] = 2; // dark blue
          }
        }
      }
    }

    // Right ear - mirror
    for (let row = 0; row < 12; row++) {
      const earWidth = row < 2 ? 2 : row < 6 ? 4 : row < 9 ? 3 : 2;
      const earStartX = GRID_W - 1 - (row < 2 ? 3 : row < 4 ? 2 : row < 8 ? 1 : 2) - earWidth;
      for (let c = 0; c <= earWidth; c++) {
        const col = earStartX + c;
        if (col >= 0 && col < GRID_W) {
          if (c >= 1 && c <= earWidth - 1 && row >= 2 && row <= 8) {
            g[row][col] = 5; // pink
          } else {
            g[row][col] = 2; // dark blue
          }
        }
      }
    }

    // --- HEAD (round oval) ---
    // Main head body - large oval
    drawEllipse(g, 11.5, 8 + by, 7.5, 7, 1); // stitch blue head

    // Head top roundness - extra pixels
    drawRect(g, 6, 2 + by, 12, 2, 1);
    drawRect(g, 5, 3 + by, 14, 1, 1);
    drawRect(g, 4, 4 + by, 16, 1, 1);

    // --- BELLY (lighter blue, lower part of head / upper body) ---
    drawEllipse(g, 11.5, 12 + by, 4.5, 4, 4); // light blue belly

    // --- EYES ---
    // Left eye - big round black
    drawEllipse(g, 8, 7 + by, 3, 3.5, 6); // black eye
    // Right eye
    drawEllipse(g, 15, 7 + by, 3, 3.5, 6); // black eye

    // Eye shine (white highlight)
    drawRect(g, 7, 6 + by, 2, 1, 7); // left eye shine
    drawRect(g, 14, 6 + by, 2, 1, 7); // right eye shine
    // Secondary shine (smaller)
    g[Math.round(8 + by)][6] = 7;
    g[Math.round(8 + by)][15] = 7;

    // --- NOSE ---
    drawEllipse(g, 11.5, 10 + by, 1.8, 1.5, 9); // dark nose

    // --- MOUTH ---
    // Wide smile line
    drawRect(g, 8, 12 + by, 8, 1, 8); // mouth line
    drawRect(g, 7, 13 + by, 1, 1, 8); // left corner
    drawRect(g, 16, 13 + by, 1, 1, 8); // right corner
    // Teeth
    drawRect(g, 10, 12 + by, 4, 1, 7); // white teeth

    // --- BODY ---
    const bodyTop = 14 + by;
    drawRect(g, 7, bodyTop, 10, 8, 1); // main body
    drawRect(g, 6, bodyTop, 1, 6, 1);  // left body edge
    drawRect(g, 17, bodyTop, 1, 6, 1); // right body edge

    // Belly continues onto body
    drawEllipse(g, 11.5, bodyTop + 2, 3.5, 3.5, 4);

    // --- ARMS (swinging) ---
    const laX = 5 + Math.round(armShift);
    const raX = 18 - Math.round(armShift);
    // Left arm
    drawRect(g, laX, bodyTop, 3, 2, 2);    // shoulder
    drawRect(g, laX + 1, bodyTop + 2, 2, 4, 2); // upper arm
    drawRect(g, laX, bodyTop + 5, 3, 2, 3); // hand/claw
    // Right arm
    drawRect(g, raX, bodyTop, 3, 2, 2);
    drawRect(g, raX, bodyTop + 2, 2, 4, 2);
    drawRect(g, raX, bodyTop + 5, 3, 2, 3);

    // --- LEGS (walking) ---
    const legTop = bodyTop + 8;
    const llX = 8 + Math.round(legShift);
    const rlX = 15 - Math.round(legShift);
    // Left leg
    drawRect(g, llX, legTop, 4, 4, 2);
    drawRect(g, llX + 1, legTop + 3, 3, 2, 3); // foot top
    drawRect(g, llX, legTop + 4, 5, 2, 3);     // foot
    // Right leg
    drawRect(g, rlX - 2, legTop, 4, 4, 2);
    drawRect(g, rlX - 1, legTop + 3, 3, 2, 3);
    drawRect(g, rlX - 2, legTop + 4, 5, 2, 3);

    return g;
  }

  /**
   * Render a grid to a canvas context at the given position
   */
  function renderGrid(ctx, grid, offsetX, offsetY) {
    for (let row = 0; row < GRID_H; row++) {
      for (let col = 0; col < GRID_W; col++) {
        const ci = grid[row][col];
        if (ci === 0) continue;
        ctx.fillStyle = PALETTE[ci];
        ctx.fillRect(offsetX + col * PX, offsetY + row * PX, PX, PX);
      }
    }
  }

  /**
   * Generate the full sprite sheet as a data URL
   */
  function generateSpriteSheet() {
    const canvas = document.createElement('canvas');
    canvas.width = SPRITE_W * FRAME_COUNT;
    canvas.height = SPRITE_H;
    const ctx = canvas.getContext('2d');

    // Walk cycle definitions: [legShift, armShift, bob]
    // Frames 0-3: right leg forward → passing → left leg back → passing
    // Frames 4-7: left leg forward → passing → right leg back → passing
    const walkPoses = [
      { leg:  1.5, arm: -1.5, bob: 1 },  // frame 0: right leg forward
      { leg:  0.5, arm: -0.5, bob: 0 },  // frame 1: passing
      { leg: -0.5, arm:  0.5, bob: 2 },  // frame 2: left leg back (impact)
      { leg: -1.5, arm:  1.5, bob: 1 },  // frame 3: stride
      { leg: -1.5, arm:  1.5, bob: 1 },  // frame 4: left leg forward
      { leg: -0.5, arm:  0.5, bob: 0 },  // frame 5: passing
      { leg:  0.5, arm: -0.5, bob: 2 },  // frame 6: right leg back (impact)
      { leg:  1.5, arm: -1.5, bob: 1 },  // frame 7: stride
    ];

    for (let i = 0; i < FRAME_COUNT; i++) {
      const pose = walkPoses[i];
      const grid = buildFrame(pose.leg, pose.arm, pose.bob);
      renderGrid(ctx, grid, i * SPRITE_W, 0);
    }

    return canvas.toDataURL('image/png');
  }

  // --- Pixel Walker Class ---
  class PixelStitchWalker {
    constructor() {
      this.element = null;
      this.currentFrame = 0;
      this.x = -SPRITE_W * SCALE;
      this.isWalking = false;
      this.animId = null;
      this.spriteSheet = null;
    }

    init() {
      this.spriteSheet = generateSpriteSheet();

      this.element = document.createElement('div');
      this.element.id = 'pixel-stitch-walker';
      this.element.style.cssText = `
        width: ${SPRITE_W * SCALE}px;
        height: ${SPRITE_H * SCALE}px;
        background-image: url(${this.spriteSheet});
        background-size: ${SPRITE_W * FRAME_COUNT * SCALE}px ${SPRITE_H * SCALE}px;
        background-repeat: no-repeat;
        image-rendering: pixelated;
        image-rendering: crisp-edges;
        position: fixed;
        bottom: 60px;
        left: ${this.x}px;
        z-index: 9990;
        pointer-events: none;
        display: none;
      `;

      document.body.appendChild(this.element);
    }

    walkAcross(duration = 8000) {
      if (!this.element) this.init();

      this.element.style.display = 'block';
      this.isWalking = true;
      this.currentFrame = 0;

      const startX = -SPRITE_W * SCALE;
      const endX = window.innerWidth + SPRITE_W * SCALE;
      this.x = startX;
      this.element.style.left = this.x + 'px';

      const startTime = performance.now();
      let lastFrameTime = startTime;
      const frameInterval = 100;

      const animate = (now) => {
        if (!this.isWalking) return;
        const elapsed = now - startTime;
        const progress = elapsed / duration;
        if (progress >= 1) { this.stop(); return; }

        this.x = startX + (endX - startX) * progress;
        this.element.style.left = this.x + 'px';

        if (now - lastFrameTime > frameInterval) {
          this.currentFrame = (this.currentFrame + 1) % FRAME_COUNT;
          this.element.style.backgroundPosition = `-${this.currentFrame * SPRITE_W * SCALE}px 0`;
          lastFrameTime = now;
        }

        this.animId = requestAnimationFrame(animate);
      };

      this.animId = requestAnimationFrame(animate);
    }

    walkToCenter(duration = 4000) {
      if (!this.element) this.init();

      this.element.style.display = 'block';
      this.isWalking = true;
      this.currentFrame = 0;

      const startX = -SPRITE_W * SCALE;
      const endX = (window.innerWidth - SPRITE_W * SCALE) / 2;
      this.x = startX;
      this.element.style.left = this.x + 'px';

      const startTime = performance.now();
      let lastFrameTime = startTime;
      const frameInterval = 100;

      const animate = (now) => {
        if (!this.isWalking) return;
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        this.x = startX + (endX - startX) * eased;
        this.element.style.left = this.x + 'px';

        if (now - lastFrameTime > frameInterval) {
          this.currentFrame = (this.currentFrame + 1) % FRAME_COUNT;
          this.element.style.backgroundPosition = `-${this.currentFrame * SPRITE_W * SCALE}px 0`;
          lastFrameTime = now;
        }

        if (progress < 1) {
          this.animId = requestAnimationFrame(animate);
        } else {
          this.element.style.backgroundPosition = '0 0';
          this.isWalking = false;
        }
      };

      this.animId = requestAnimationFrame(animate);
    }

    stop() {
      this.isWalking = false;
      if (this.animId) { cancelAnimationFrame(this.animId); this.animId = null; }
      if (this.element) { this.element.style.display = 'none'; }
    }

    hide() { this.stop(); }

    show() {
      if (this.element) { this.element.style.display = 'block'; }
    }
  }

  window.PixelStitchWalker = PixelStitchWalker;
})();
