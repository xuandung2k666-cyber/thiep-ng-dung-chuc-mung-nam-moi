/**
 * ParticlesEngine & AnimationHelpers
 * Renders 3D depth-layered Magic Dust, Twinkling Stars, Floating Golden/Pink Petals,
 * and Page-Sweep Petals on #particles-canvas.
 */
class ParticlesEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.enabled = true;
    this.mode = 'ambient'; // 'ambient' | 'petals'
    this.motes = [];
    this.stars = [];
    this.bursts = [];
    this.sweepParticles = [];
    this.rafId = null;
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this._resize();
    this._initSceneParticles();
    window.addEventListener('resize', () => {
      this._resize();
      this._initSceneParticles();
    });
    this.start();
  }

  _resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  _initSceneParticles() {
    const isMobile = this.width < 768;
    const moteCount = isMobile ? 34 : 68;
    const starCount = isMobile ? 22 : 45;

    this.motes = [];
    for (let i = 0; i < moteCount; i++) {
      this.motes.push(this._createMote(true));
    }

    this.stars = [];
    for (let i = 0; i < starCount; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: 0.9 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.035,
        color: Math.random() > 0.35 ? '#F7D98A' : '#FFE1E9'
      });
    }
  }

  _createMote(randomY = false) {
    // depth: 0.3 (far, small, slow) -> 1.0 (near, larger, faster)
    const depth = 0.3 + Math.random() * 0.7;
    const isPetal = this.mode === 'petals' ? Math.random() > 0.35 : Math.random() > 0.82;
    const palette = isPetal
      ? ['#FFD700', '#F7D98A', '#F6B8C8', '#FFE1E9']
      : ['#FFD700', '#F7D98A', '#FFF7E9', '#F6B8C8'];

    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : (isPetal ? -18 : this.height + 18),
      vx: (Math.random() - 0.5) * 0.7 * depth,
      vy: isPetal ? (0.75 + Math.random() * 1.1) * depth : -(0.22 + Math.random() * 0.65) * depth,
      size: (isPetal ? (3.5 + Math.random() * 3.8) : (1.1 + Math.random() * 2.1)) * depth,
      alpha: (0.25 + Math.random() * 0.6) * (0.5 + depth * 0.5),
      twinkle: Math.random() * Math.PI * 2,
      isPetal,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.045,
      color: palette[Math.floor(Math.random() * palette.length)]
    };
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    this._initSceneParticles();
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (!flag && this.ctx) {
      this.bursts = [];
      this.sweepParticles = [];
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  burstGold(x, y, count = 34) {
    if (!this.enabled) return;
    const colors = ['#FFF7E9', '#FFD700', '#F7D98A', '#F6B8C8'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 4.6;
      this.bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.8 + Math.random() * 2.8,
        alpha: 1,
        decay: 0.018 + Math.random() * 0.016,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  sweepPetals(count = 28) {
    if (!this.enabled) return;
    const colors = ['#FFD700', '#F7D98A', '#F6B8C8', '#FFE1E9'];
    for (let i = 0; i < count; i++) {
      this.sweepParticles.push({
        x: this.width + 20 + Math.random() * 160,
        y: Math.random() * this.height,
        vx: -(7 + Math.random() * 7),
        vy: (Math.random() - 0.5) * 3.5,
        size: 4 + Math.random() * 5,
        alpha: 0.92,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.14,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  start() {
    if (this.rafId) return;
    const loop = () => {
      this.rafId = requestAnimationFrame(loop);
      if (document.hidden || !this.enabled) return;
      this._update();
      this._draw();
    };
    this.rafId = requestAnimationFrame(loop);
  }

  _update() {
    for (const s of this.stars) {
      s.phase += s.speed;
    }

    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      m.x += m.vx + Math.sin(m.twinkle) * 0.22;
      m.y += m.vy;
      m.twinkle += 0.03;
      m.rotation += m.rotSpeed;

      if (m.isPetal && m.y > this.height + 24) {
        this.motes[i] = this._createMote(false);
      } else if (!m.isPetal && m.y < -24) {
        this.motes[i] = this._createMote(false);
      }
      if (m.x < -24) m.x = this.width + 18;
      if (m.x > this.width + 24) m.x = -18;
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vx *= 0.96;
      b.vy *= 0.96;
      b.alpha -= b.decay;
      if (b.alpha <= 0) this.bursts.splice(i, 1);
    }

    for (let i = this.sweepParticles.length - 1; i >= 0; i--) {
      const sp = this.sweepParticles[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.rotation += sp.rotSpeed;
      if (sp.x < -40) this.sweepParticles.splice(i, 1);
    }
  }

  _draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Draw twinkling 4-point stars
    for (const s of this.stars) {
      const tw = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.save();
      ctx.globalAlpha = tw * 0.75;
      ctx.fillStyle = s.color;
      ctx.translate(s.x, s.y);
      ctx.beginPath();
      ctx.arc(0, 0, s.size, 0, Math.PI * 2);
      ctx.fill();
      if (tw > 0.75) {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-s.size * 2.4, 0);
        ctx.lineTo(s.size * 2.4, 0);
        ctx.moveTo(0, -s.size * 2.4);
        ctx.lineTo(0, s.size * 2.4);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw depth-layered magic dust & petals
    for (const m of this.motes) {
      const pulse = 0.65 + 0.35 * Math.sin(m.twinkle);
      ctx.save();
      ctx.globalAlpha = m.alpha * pulse;
      ctx.fillStyle = m.color;
      if (m.isPetal) {
        ctx.translate(m.x, m.y);
        ctx.rotate(m.rotation);
        ctx.beginPath();
        ctx.ellipse(0, 0, m.size, m.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw burst sparks
    for (const b of this.bursts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.alpha);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw page-turn sweep petals
    for (const sp of this.sweepParticles) {
      ctx.save();
      ctx.globalAlpha = sp.alpha;
      ctx.fillStyle = sp.color;
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.rotation);
      ctx.beginPath();
      ctx.ellipse(0, 0, sp.size, sp.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

const AnimationHelpers = {
  wishTimers: [],

  triggerGoldFlash(duration = 620) {
    const overlay = document.getElementById('gold-flash-overlay');
    if (!overlay) return;
    overlay.classList.add('flash-on');
    setTimeout(() => {
      overlay.classList.remove('flash-on');
    }, duration);
  },

  revealWishLines() {
    this.resetWishLines();
    const lines = document.querySelectorAll('#wishes-body .wish-line');
    lines.forEach((line, index) => {
      const timer = setTimeout(() => {
        line.classList.add('revealed');
      }, 350 + index * 650);
      this.wishTimers.push(timer);
    });
  },

  resetWishLines() {
    this.wishTimers.forEach((t) => clearTimeout(t));
    this.wishTimers = [];
    const lines = document.querySelectorAll('#wishes-body .wish-line');
    lines.forEach((line) => line.classList.remove('revealed'));
  },

  animateSignature() {
    const sig = document.getElementById('signature-name');
    if (!sig) return;
    sig.classList.remove('write-animate');
    void sig.offsetWidth;
    sig.classList.add('write-animate');
  },

  resetSignature() {
    const sig = document.getElementById('signature-name');
    if (sig) sig.classList.remove('write-animate');
  }
};

window.ParticlesEngine = ParticlesEngine;
window.AnimationHelpers = AnimationHelpers;
