/**
 * FireworksEngine: Luxury Fantasy 6-Type Canvas Fireworks
 * Types:
 *  A. golden       - Metallic gold sphere with long trails & falling star-rain
 *  B. pink         - Champagne/Blush pink multi-ring burst with twinkle
 *  C. red          - Ruby/Royal red large cluster with radiant streaks
 *  D. heart        - Gold & Blush Pink parametric heart explosion
 *  E. double       - Two-tier explosion (outer ring + delayed inner burst)
 *  F. golden-rain  - Soft luminous golden rain falling from the sky
 */
class FireworksEngine {
  constructor(canvasId, audioManager) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.audio = audioManager;

    this.rockets = [];
    this.particles = [];
    this.rainDrops = [];
    this.pendingBursts = [];

    this.mode = 'off'; // 'off' | 'gentle' | 'grand' | 'finale'
    this.enabled = true;
    this.rafId = null;
    this.lastAutoLaunch = 0;
    this.lastRainSpawn = 0;
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.palettes = {
      gold: ['#FFD700', '#F7D98A', '#FFF7E9', '#FFDF6B'],
      pink: ['#F6B8C8', '#FFE1E9', '#D98B9B', '#FFF7E9'],
      red: ['#D00032', '#A50021', '#FF3B5C', '#F6B8C8']
    };

    this._resize();
    window.addEventListener('resize', () => this._resize());
    this._bindPointerLaunch();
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

  _bindPointerLaunch() {
    if (!this.canvas) return;
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.enabled || this.mode === 'off') return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;

      const types = ['golden', 'pink', 'red', 'heart', 'double'];
      const pick = types[Math.floor(Math.random() * types.length)];
      this.burstType(x, y, pick, 1.15);
      if (this.audio && this.audio.hasStarted) {
        this.audio.playFirework();
      }
    });
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (!flag) {
      this.rockets = [];
      this.particles = [];
      this.rainDrops = [];
      this.pendingBursts = [];
      this.clear();
    }
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === 'off') {
      this.pendingBursts = [];
    } else if (!this.rafId) {
      this.start();
    }
  }

  start() {
    if (this.rafId) return;
    const loop = (ts) => {
      this.rafId = requestAnimationFrame(loop);
      if (document.hidden || !this.enabled) return;
      this._update(ts);
      this._draw();
    };
    this.rafId = requestAnimationFrame(loop);
  }

  clear() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  _maxParticles() {
    return this.width < 768 ? 420 : 950;
  }

  _pushParticle(p) {
    if (this.particles.length >= this._maxParticles()) {
      this.particles.shift();
    }
    this.particles.push(p);
  }

  launchRocket(targetX, targetY, type = 'random') {
    if (!this.enabled) return;
    const types = ['golden', 'pink', 'red', 'double', 'heart'];
    const resolvedType = type === 'random'
      ? types[Math.floor(Math.random() * types.length)]
      : type;

    const startX = targetX + (Math.random() - 0.5) * 90;
    const startY = this.height + 12;

    this.rockets.push({
      x: startX,
      y: startY,
      vx: (targetX - startX) * 0.032,
      vy: -(Math.sqrt(Math.max(220, startY - targetY)) * 0.58 + 3.2),
      targetY,
      type: resolvedType,
      color: resolvedType === 'pink' ? '#F6B8C8' : resolvedType === 'red' ? '#FF3B5C' : '#F7D98A',
      trail: []
    });
  }

  burstAt(x, y, theme = 'gold', scale = 1) {
    const map = { gold: 'golden', pink: 'pink', red: 'red', heart: 'heart', double: 'double' };
    this.burstType(x, y, map[theme] || 'golden', scale);
  }

  burstType(x, y, type = 'golden', scale = 1) {
    if (!this.enabled) return;
    const isMobile = this.width < 768;
    const density = isMobile ? 0.62 : 1;

    switch (type) {
      case 'pink': {
        // Multi-ring Champagne/Blush Pink burst with twinkle
        const rings = [
          { count: Math.floor(42 * density * scale), speed: 4.5 * scale },
          { count: Math.floor(26 * density * scale), speed: 2.6 * scale }
        ];
        rings.forEach((ring) => {
          for (let i = 0; i < ring.count; i++) {
            const angle = (Math.PI * 2 * i) / ring.count + (Math.random() - 0.5) * 0.1;
            const spd = ring.speed * (0.9 + Math.random() * 0.25);
            this._pushParticle({
              x, y,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd,
              alpha: 1,
              decay: 0.011 + Math.random() * 0.01,
              size: (1.8 + Math.random() * 1.8) * (isMobile ? 0.85 : 1),
              color: this.palettes.pink[i % this.palettes.pink.length],
              gravity: 0.042,
              drag: 0.974,
              twinkle: true,
              trail: []
            });
          }
        });
        break;
      }

      case 'red': {
        // Ruby/Royal Red large cluster with strong streaks
        const count = Math.floor(72 * density * scale);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = (2.0 + Math.random() * 5.2) * scale;
          this._pushParticle({
            x, y,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            alpha: 1,
            decay: 0.012 + Math.random() * 0.012,
            size: (2.0 + Math.random() * 2.2) * (isMobile ? 0.85 : 1),
            color: this.palettes.red[Math.floor(Math.random() * this.palettes.red.length)],
            gravity: 0.058,
            drag: 0.972,
            twinkle: false,
            trail: []
          });
        }
        break;
      }

      case 'heart': {
        // Parametric Heart Fireworks in Gold & Blush Pink
        const count = Math.floor(68 * density * scale);
        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const spdScale = 0.24 * scale;
          this._pushParticle({
            x, y,
            vx: hx * spdScale,
            vy: hy * spdScale,
            alpha: 1,
            decay: 0.01 + Math.random() * 0.008,
            size: (2.0 + Math.random() * 1.6) * (isMobile ? 0.85 : 1),
            color: i % 2 === 0 ? '#FFD700' : '#F6B8C8',
            gravity: 0.025,
            drag: 0.978,
            twinkle: true,
            trail: []
          });
        }
        break;
      }

      case 'double': {
        // Outer Gold burst + delayed inner Pink/Cream burst
        this.burstType(x, y, 'golden', scale * 1.08);
        this.pendingBursts.push({
          at: performance.now() + 260,
          x,
          y,
          type: 'pink',
          scale: scale * 0.65
        });
        break;
      }

      case 'golden':
      default: {
        // Metallic Gold sphere with long glowing trails & star-rain
        const count = Math.floor(76 * density * scale);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
          const spd = (2.0 + Math.random() * 4.8) * scale;
          this._pushParticle({
            x, y,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            alpha: 1,
            decay: 0.01 + Math.random() * 0.011,
            size: (1.8 + Math.random() * 2.2) * (isMobile ? 0.85 : 1),
            color: this.palettes.gold[Math.floor(Math.random() * this.palettes.gold.length)],
            gravity: 0.062,
            drag: 0.976,
            twinkle: Math.random() > 0.55,
            trail: []
          });
        }
        break;
      }
    }
  }

  launchSalvo(count = 5) {
    if (!this.enabled) return;
    const sequence = ['golden', 'pink', 'heart', 'double', 'red'];
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const x = this.width * (0.14 + Math.random() * 0.72);
        const y = this.height * (0.14 + Math.random() * 0.36);
        const type = sequence[i % sequence.length];
        this.burstType(x, y, type, 1.2);
        if (this.audio && this.audio.hasStarted && i % 2 === 0) {
          this.audio.playFirework();
        }
      }, i * 200);
    }
  }

  _update(ts) {
    // Process delayed inner bursts for Double Explosion
    for (let i = this.pendingBursts.length - 1; i >= 0; i--) {
      const pb = this.pendingBursts[i];
      if (ts >= pb.at) {
        this.burstType(pb.x, pb.y, pb.type, pb.scale);
        this.pendingBursts.splice(i, 1);
      }
    }

    // Auto-launch rockets
    const interval =
      this.mode === 'finale' ? 360 :
      this.mode === 'grand' ? 560 :
      this.mode === 'gentle' ? 1600 : Infinity;

    if (ts - this.lastAutoLaunch > interval && this.mode !== 'off') {
      this.lastAutoLaunch = ts;
      const tx = this.width * (0.12 + Math.random() * 0.76);
      const ty = this.height * (0.14 + Math.random() * 0.38);
      this.launchRocket(tx, ty);
    }

    // F. Golden Rain in grand/finale modes
    if ((this.mode === 'grand' || this.mode === 'finale') && ts - this.lastRainSpawn > 140) {
      this.lastRainSpawn = ts;
      if (this.rainDrops.length < (this.width < 768 ? 22 : 48)) {
        this.rainDrops.push({
          x: Math.random() * this.width,
          y: -15,
          vy: 2.4 + Math.random() * 2.2,
          len: 14 + Math.random() * 18,
          alpha: 0.45 + Math.random() * 0.4,
          color: Math.random() > 0.3 ? '#F7D98A' : '#FFD700'
        });
      }
    }

    // Update rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.14;

      if (r.vy >= 0 || r.y <= r.targetY) {
        const scale = this.mode === 'gentle' ? 0.75 : 1.08;
        this.burstType(r.x, r.y, r.type, scale);
        if (this.mode === 'grand' && this.audio && this.audio.hasStarted && Math.random() > 0.55) {
          this.audio.playFirework();
        }
        this.rockets.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 5) p.trail.shift();

      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update golden rain
    for (let i = this.rainDrops.length - 1; i >= 0; i--) {
      const d = this.rainDrops[i];
      d.y += d.vy;
      if (d.y > this.height + 20) {
        this.rainDrops.splice(i, 1);
      }
    }
  }

  _draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.globalCompositeOperation = 'lighter';

    // Draw Golden Rain
    for (const d of this.rainDrops) {
      ctx.globalAlpha = d.alpha;
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x, d.y - d.len);
      ctx.stroke();
    }

    // Draw rockets & trails
    for (const r of this.rockets) {
      if (r.trail.length > 1) {
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let k = 1; k < r.trail.length; k++) {
          ctx.lineTo(r.trail[k].x, r.trail[k].y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFF7E9';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw firework particles + glowing motion trails
    for (const p of this.particles) {
      const twinkleFactor = p.twinkle ? (0.55 + 0.45 * Math.sin(p.alpha * 26)) : 1;
      const a = Math.max(0, p.alpha * twinkleFactor);

      if (p.trail.length > 1) {
        ctx.globalAlpha = a * 0.45;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.85;
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let k = 1; k < p.trail.length; k++) {
          ctx.lineTo(p.trail[k].x, p.trail[k].y);
        }
        ctx.stroke();
      }

      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
}

window.FireworksEngine = FireworksEngine;
