/* ============================================
   STITCH PORTFOLIO — Intro Animation
   Handles loader, counter, and entrance sequence
   ============================================ */

(function() {
  'use strict';

  class StitchIntro {
    constructor() {
      this.loader = document.getElementById('stitch-loader');
      this.counter = document.getElementById('intro-counter');
      this.counterNum = document.getElementById('intro-counter__num');
      this.header = document.querySelector('.l-header');
      this.footer = document.querySelector('.l-footer');
      this.walker = null;

      this.duration = 4000; // Total intro duration in ms
      this.counterTarget = 100;
      this.isComplete = false;
    }

    async start() {
      // Show loader + counter
      if (this.loader) this.loader.style.display = 'flex';
      if (this.counter) this.counter.style.display = 'block';

      // Hide header/footer initially
      document.body.classList.add('is-loading');

      // Count-up animation
      const counterStart = performance.now();
      const countUp = (now) => {
        if (this.isComplete) return;
        const elapsed = now - counterStart;
        const progress = Math.min(elapsed / this.duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // Ease out
        const count = Math.floor(eased * this.counterTarget);
        if (this.counterNum) {
          this.counterNum.textContent = String(count).padStart(3, '0');
        }
        if (progress < 1) {
          requestAnimationFrame(countUp);
        }
      };
      requestAnimationFrame(countUp);

      // Pixel Stitch walker intro
      await this.startWalkerIntro();

      // Complete
      this.complete();
    }

    async startWalkerIntro() {
      return new Promise((resolve) => {
        // Start walker after a short delay
        setTimeout(() => {
          if (window.PixelStitchWalker) {
            this.walker = new window.PixelStitchWalker();
            this.walker.walkToCenter(3500);

            // Resolve after walker reaches center
            setTimeout(() => {
              // Hide walker after a pause
              setTimeout(() => {
                if (this.walker) this.walker.hide();
                resolve();
              }, 800);
            }, 3600);
          } else {
            // Fallback: just wait
            setTimeout(resolve, this.duration);
          }
        }, 300);
      });
    }

    complete() {
      this.isComplete = true;

      // Fade out loader
      if (this.loader) {
        this.loader.style.transition = 'opacity 0.6s ease-out';
        this.loader.style.opacity = '0';
        setTimeout(() => {
          this.loader.style.display = 'none';
        }, 600);
      }

      // Slide counter down
      if (this.counter) {
        this.counter.classList.add('is-exiting');
        setTimeout(() => {
          this.counter.style.display = 'none';
        }, 300);
      }

      // Reveal header + footer
      setTimeout(() => {
        document.body.classList.remove('is-loading');
      }, 500);

      // Dispatch event
      window.dispatchEvent(new CustomEvent('stitch-intro-complete'));
    }
  }

  // --- Export ---
  window.StitchIntro = StitchIntro;

  // Auto-start on homepage
  function bootIntro() {
    if (document.body.dataset.page === 'home') {
      const intro = new StitchIntro();
      intro.start();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootIntro);
  } else {
    bootIntro();
  }
})();
