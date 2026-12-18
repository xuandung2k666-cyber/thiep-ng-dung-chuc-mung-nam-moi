/**
 * AudioManager: Handles background music (MP3 with Web Audio API festive synth fallback)
 * and synthesized 3D interaction sound effects.
 * Never autoplays before user interaction.
 */
class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.volume = 0.55;
    this.isPlaying = false;
    this.hasStarted = false;
    this.useMp3 = false;
    this.mp3Audio = null;
    this.synthTimer = null;
    this.melodyStep = 0;

    this.btnMusic = document.getElementById('btn-music');
    this.volumeSlider = document.getElementById('volume-slider');

    this._initMp3Probe();
    this._bindControls();
  }

  _initMp3Probe() {
    const audio = new Audio();
    audio.src = 'assets/audio/newyear.mp4';
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = this.volume;
    this.mp3Failed = false;

    const markReady = () => {
      if (audio.duration && audio.duration > 0.5) {
        this.useMp3 = true;
      }
    };
    audio.addEventListener('loadedmetadata', markReady);
    audio.addEventListener('canplaythrough', markReady);

    audio.addEventListener('error', () => {
      this.useMp3 = false;
      this.mp3Failed = true;
    });

    audio.addEventListener('ended', () => {
      if (this.isPlaying) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    });

    this.mp3Audio = audio;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _bindControls() {
    if (this.btnMusic) {
      this.btnMusic.addEventListener('click', () => this.toggleMusic());
    }
    if (this.volumeSlider) {
      this.volumeSlider.value = String(this.volume);
      this.volumeSlider.addEventListener('input', (e) => {
        this.setVolume(Number(e.target.value));
      });
    }
  }

  startOnInteraction() {
    if (this.hasStarted) return;
    this.hasStarted = true;
    this.playMusic();
  }

  playMusic() {
    this._ensureContext();
    this.isPlaying = true;
    this._updateUI();

    if (!this.mp3Failed && this.mp3Audio) {
      this.mp3Audio.volume = this.volume;
      this.mp3Audio.play().then(() => {
        this.useMp3 = true;
      }).catch(() => {
        this._startSynthLoop();
      });
    } else {
      this._startSynthLoop();
    }
  }

  pauseMusic() {
    this.isPlaying = false;
    this._updateUI();

    if (this.mp3Audio && !this.mp3Audio.paused) {
      this.mp3Audio.pause();
    }
    if (this.synthTimer) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  toggleMusic() {
    if (!this.hasStarted) {
      this.hasStarted = true;
      this.playMusic();
      return;
    }
    if (this.isPlaying) {
      this.pauseMusic();
    } else {
      this.playMusic();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0.05, Math.min(1, +val.toFixed(2)));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
    if (this.mp3Audio) {
      this.mp3Audio.volume = this.volume;
    }
    if (this.volumeSlider && Number(this.volumeSlider.value) !== this.volume) {
      this.volumeSlider.value = String(this.volume);
    }
  }

  changeVolume(delta) {
    this.setVolume(this.volume + delta);
  }

  _updateUI() {
    if (this.btnMusic) {
      this.btnMusic.setAttribute('aria-pressed', this.isPlaying ? 'true' : 'false');
    }
  }

  _startSynthLoop() {
    if (this.synthTimer) return;
    // Giai điệu Nhạc Tết vui tươi (âm hưởng ngũ cung Xuân / Ngày Tết Quê Em)
    // Tần số (Hz) + trường độ tương đối theo nhịp 340ms
    const tetMelody = [
      // Câu 1: "Tết Tết Tết Tết đến rồi..."
      { f: 783.99, d: 0.45, b: 261.63 }, // G5
      { f: 783.99, d: 0.45, b: 0 },      // G5
      { f: 880.00, d: 0.45, b: 0 },      // A5
      { f: 783.99, d: 0.45, b: 392.00 }, // G5
      { f: 659.25, d: 0.75, b: 261.63 }, // E5
      { f: 523.25, d: 0.55, b: 0 },      // C5

      // Câu 2: "Tết đến trong tim mọi người..."
      { f: 587.33, d: 0.45, b: 293.66 }, // D5
      { f: 659.25, d: 0.45, b: 0 },      // E5
      { f: 783.99, d: 0.45, b: 0 },      // G5
      { f: 880.00, d: 0.55, b: 392.00 }, // A5
      { f: 783.99, d: 0.95, b: 261.63 }, // G5
      { f: 0,      d: 0.30, b: 0 },      // Nghỉ

      // Câu 3: "Mừng ngày Tết trên khắp quê tôi..."
      { f: 1046.50, d: 0.45, b: 261.63 }, // C6
      { f: 1046.50, d: 0.45, b: 0 },      // C6
      { f: 880.00,  d: 0.45, b: 0 },      // A5
      { f: 783.99,  d: 0.45, b: 392.00 }, // G5
      { f: 880.00,  d: 0.65, b: 349.23 }, // A5
      { f: 659.25,  d: 0.65, b: 261.63 }, // E5

      // Câu 4: "Ngàn hoa thơm khoe sắc rạng ngời..."
      { f: 783.99, d: 0.45, b: 392.00 }, // G5
      { f: 659.25, d: 0.45, b: 0 },      // E5
      { f: 587.33, d: 0.45, b: 293.66 }, // D5
      { f: 659.25, d: 0.45, b: 0 },      // E5
      { f: 523.25, d: 1.05, b: 261.63 }, // C5
      { f: 0,      d: 0.35, b: 0 }       // Nghỉ
    ];

    const playStep = () => {
      if (!this.isPlaying || document.hidden) return;
      const ctx = this._ensureContext();
      if (!ctx) return;

      const step = tetMelody[this.melodyStep % tetMelody.length];
      if (step.f > 0) {
        this._playTetPluck(step.f, step.d, 0.16);
      }
      if (step.b > 0) {
        this._playBellNote(step.b, 0.9, 0.08);
      }
      this.melodyStep++;
    };

    playStep();
    this.synthTimer = setInterval(playStep, 340);
  }

  _playTetPluck(freq, duration, gainLevel) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Âm sắc đàn tranh / chuông xuân rộn ràng
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(900, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.22;

    osc.connect(filter);
    harm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    harm.start(now);
    osc.stop(now + duration + 0.05);
    harm.stop(now + duration + 0.05);
  }

  _playBellNote(freq, duration, gainLevel) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const g2 = ctx.createGain();
    g2.gain.value = 0.25;

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  playEnvelopeOpen() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      setTimeout(() => this._playBellNote(f, 0.85, 0.18), idx * 90);
    });
  }

  playPageTurn() {
    const ctx = this._ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Soft paper whoosh via filtered noise
    const bufferSize = ctx.sampleRate * 0.28;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(450, now + 0.28);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  playTransition() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    this._playBellNote(880, 0.45, 0.12);
    setTimeout(() => this._playBellNote(1174.66, 0.55, 0.1), 80);
  }

  playFirework() {
    const ctx = this._ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Soft burst crackle
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + 0.22);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }
}

window.AudioManager = AudioManager;
