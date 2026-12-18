/**
 * SceneController: Manages the 5-scene 3D experience, transitions,
 * interactive sequences, progress HUD, and full state reset.
 */
class SceneController {
  constructor(audioManager, fireworksEngine, particlesEngine) {
    this.audio = audioManager;
    this.fireworks = fireworksEngine;
    this.particles = particlesEngine;

    this.currentScene = 1;
    this.totalScenes = 6;
    this.isTransitioning = false;
    this.sequenceTimers = [];
    this.lixiPicked = false;

    // DOM References
    this.scenes = Array.from(document.querySelectorAll('.scene'));
    this.dots = Array.from(document.querySelectorAll('.scene-dot'));
    this.indicatorText = document.getElementById('scene-indicator-text');

    // Scene 01 elements
    this.envelopeWrapper = document.getElementById('envelope-wrapper');
    this.envelope3D = document.getElementById('envelope-3d');
    this.envRibbon = document.getElementById('env-ribbon');
    this.envWaxSeal = document.getElementById('env-wax-seal');
    this.envFlap = document.getElementById('env-flap');
    this.envInnerCard = document.getElementById('env-inner-card');
    this.btnOpenEnvelope = document.getElementById('btn-open-envelope');

    // Scene 02 elements
    this.bookPageRight = document.getElementById('book-page-right');
    this.btnScene2Next = document.getElementById('btn-scene2-next');

    // Scene 03 elements
    this.wishesFrame = document.getElementById('wishes-frame');
    this.btnScene3Next = document.getElementById('btn-scene3-next');

    // Scene 04 elements
    this.hero2027Box = document.getElementById('hero-2027-box');
    this.btnScene4Next = document.getElementById('btn-scene4-next');

    // Scene 05 elements
    this.btnReplay = document.getElementById('btn-replay');
    this.btnFinalFireworks = document.getElementById('btn-final-fireworks');

    // Scene 06 elements (6 Bao Lì Xì)
    this.lixiCards = Array.from(document.querySelectorAll('.lixi-card'));
    this.lixiResult = document.getElementById('lixi-result');
    this.btnScene6Replay = document.getElementById('btn-scene6-replay');

    this._shuffleLixi();
    this._bindEvents();
    this._updateHUD(1);
  }

  _bindEvents() {
    if (this.btnOpenEnvelope) {
      this.btnOpenEnvelope.addEventListener('click', () => this.openEnvelopeSequence());
    }
    if (this.btnScene2Next) {
      this.btnScene2Next.addEventListener('click', () => this.turnBookPageSequence());
    }
    if (this.btnScene3Next) {
      this.btnScene3Next.addEventListener('click', () => this.exitWishesSequence());
    }
    if (this.btnScene4Next) {
      this.btnScene4Next.addEventListener('click', () => this.exitFireworksSequence());
    }
    if (this.btnReplay) {
      this.btnReplay.addEventListener('click', () => this.resetAllAndReplay());
    }
    if (this.btnFinalFireworks) {
      this.btnFinalFireworks.addEventListener('click', () => this.launchFinalAndShowLixi());
    }
    if (this.btnScene6Replay) {
      this.btnScene6Replay.addEventListener('click', () => this.resetAllAndReplay());
    }

    this.lixiCards.forEach((card) => {
      card.addEventListener('click', () => this.pickLixiCard(card));
    });

    // Progress dots navigation
    this.dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const target = Number(dot.dataset.target);
        if (!target || target === this.currentScene || this.isTransitioning) return;
        this.audio.startOnInteraction();
        this.goToScene(target, 'fade');
      });
    });

    // Keyboard navigation (ArrowLeft)
    document.addEventListener('keydown', (e) => {
      if (this.isTransitioning) return;
      if (e.key === 'ArrowLeft' && this.currentScene > 1) {
        this.goToScene(this.currentScene - 1, 'fade');
      }
    });

    // 3D Envelope Mouse Parallax & Specular Surface Reflection
    document.addEventListener('pointermove', (e) => {
      if (this.currentScene !== 1 || this.isTransitioning || !this.envelope3D) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;  // -1 to 1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2; // -1 to 1
      const rx = (8 - ny * 10).toFixed(2);
      const ry = (nx * 12).toFixed(2);
      const sx = (-nx * 16).toFixed(1);
      const sy = (26 - ny * 12).toFixed(1);
      const specX = (50 + nx * 35).toFixed(1);
      const specY = (35 + ny * 30).toFixed(1);

      this.envelope3D.style.setProperty('--rx', `${rx}deg`);
      this.envelope3D.style.setProperty('--ry', `${ry}deg`);
      this.envelope3D.style.setProperty('--sx', `${sx}px`);
      this.envelope3D.style.setProperty('--sy', `${sy}px`);
      this.envelope3D.style.setProperty('--spec-x', `${specX}%`);
      this.envelope3D.style.setProperty('--spec-y', `${specY}%`);
    });
  }

  _clearSequenceTimers() {
    this.sequenceTimers.forEach((t) => clearTimeout(t));
    this.sequenceTimers = [];
  }

  _schedule(fn, delay) {
    const id = setTimeout(fn, delay);
    this.sequenceTimers.push(id);
    return id;
  }

  openEnvelopeSequence() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    if (this.btnOpenEnvelope) this.btnOpenEnvelope.disabled = true;

    this.audio.startOnInteraction();
    this.audio.playEnvelopeOpen();

    // 1. Camera zoom
    this.envelopeWrapper?.classList.add('camera-zoom');

    // 2. Untie ribbon
    this._schedule(() => {
      this.envRibbon?.classList.add('ribbon-open');
    }, 260);

    // 3. Vanish wax seal with golden light burst
    this._schedule(() => {
      this.envWaxSeal?.classList.add('seal-vanish');
      this.particles.burstGold(window.innerWidth / 2, window.innerHeight / 2, 34);
    }, 580);

    // 4. Open top flap
    this._schedule(() => {
      this.envFlap?.classList.add('flap-open');
    }, 880);

    // 5 & 6. Inner golden card rises
    this._schedule(() => {
      this.envInnerCard?.classList.add('card-rise');
    }, 1250);

    // 7. 3D Zoom transition to Scene 2
    this._schedule(() => {
      this.isTransitioning = false;
      this.goToScene(2, 'zoom-in');
    }, 2050);
  }

  turnBookPageSequence() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    if (this.btnScene2Next) this.btnScene2Next.disabled = true;

    this.audio.playPageTurn();
    this.bookPageRight?.classList.add('page-turning');
    this.particles.sweepPetals(32);

    this._schedule(() => {
      this.isTransitioning = false;
      this.goToScene(3, 'page-turn');
    }, 850);
  }

  exitWishesSequence() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    if (this.btnScene3Next) this.btnScene3Next.disabled = true;

    this.wishesFrame?.classList.add('frame-exit-spin');
    this.fireworks.setMode('gentle');
    this.fireworks.burstType(window.innerWidth * 0.16, window.innerHeight * 0.42, 'golden', 1.15);
    this.fireworks.burstType(window.innerWidth * 0.84, window.innerHeight * 0.42, 'pink', 1.15);

    this._schedule(() => {
      this.isTransitioning = false;
      this.goToScene(4, 'rotate-y');
    }, 750);
  }

  exitFireworksSequence() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    if (this.btnScene4Next) this.btnScene4Next.disabled = true;

    this.fireworks.launchSalvo(4);
    this.hero2027Box?.classList.add('zoom-finale');

    this._schedule(() => {
      AnimationHelpers.triggerGoldFlash(600);
    }, 450);

    this._schedule(() => {
      this.isTransitioning = false;
      this.goToScene(5, 'scale-3d');
    }, 900);
  }

  launchFinalAndShowLixi() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    if (this.btnFinalFireworks) this.btnFinalFireworks.disabled = true;

    this.fireworks.launchSalvo(7);

    this._schedule(() => {
      this.isTransitioning = false;
      this.goToScene(6, 'scale-3d');
    }, 1150);
  }

  _shuffleLixi() {
    const amounts = ['10k', '20k', '30k', '50k', '70k', '100k'];
    for (let i = amounts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [amounts[i], amounts[j]] = [amounts[j], amounts[i]];
    }
    this.lixiCards.forEach((card, idx) => {
      const amount = amounts[idx];
      card.dataset.amount = amount;
      const amountEl = card.querySelector('.lixi-amount');
      if (amountEl) amountEl.textContent = amount;
    });
  }

  _rollWeightedLixi() {
    // Tỉ lệ trúng: 10k (60%), 20k (20%), 50k (15%), 100k (5%); 30k & 70k = 0%
    const r = Math.random() * 100;
    if (r < 60) return '10k';
    if (r < 80) return '20k';
    if (r < 95) return '50k';
    return '100k';
  }

  pickLixiCard(card) {
    if (this.lixiPicked || this.isTransitioning) return;
    this.lixiPicked = true;

    const pickedAmount = this._rollWeightedLixi();
    const pickedEl = card.querySelector('.lixi-amount');
    if (pickedEl) pickedEl.textContent = pickedAmount;
    card.dataset.amount = pickedAmount;

    // Phân bổ 5 mệnh giá còn lại cho 5 bao chưa chọn
    const remaining = ['10k', '20k', '30k', '50k', '70k', '100k'].filter((v) => v !== pickedAmount);
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
    }
    let remIdx = 0;

    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    card.classList.add('lixi-opened', 'lixi-picked');
    this.audio.playEnvelopeOpen();
    this.particles.burstGold(cx, cy, 42);
    this.fireworks.burstType(cx, Math.max(120, cy - 80), 'heart', 1.1);

    if (this.lixiResult) {
      this.lixiResult.textContent = `🎉 Chúc mừng! Bạn đã nhận được lì xì ${pickedAmount.toUpperCase()} từ Ng Dũng! 🎉`;
      this.lixiResult.classList.add('show');
    }

    this.lixiCards.forEach((other) => {
      other.disabled = true;
      if (other !== card) {
        const otherAmt = remaining[remIdx++] || '30k';
        other.dataset.amount = otherAmt;
        const otherEl = other.querySelector('.lixi-amount');
        if (otherEl) otherEl.textContent = otherAmt;

        this._schedule(() => {
          other.classList.add('lixi-opened', 'lixi-dimmed');
        }, 650);
      }
    });
  }

  resetAllAndReplay() {
    if (this.isTransitioning) return;
    this._clearSequenceTimers();
    this._resetVisualStates();
    this.goToScene(1, 'fade');
  }

  _resetVisualStates() {
    // Scene 01
    this.envelopeWrapper?.classList.remove('camera-zoom');
    this.envRibbon?.classList.remove('ribbon-open');
    this.envWaxSeal?.classList.remove('seal-vanish');
    this.envFlap?.classList.remove('flap-open');
    this.envInnerCard?.classList.remove('card-rise');
    if (this.btnOpenEnvelope) this.btnOpenEnvelope.disabled = false;

    // Scene 02
    this.bookPageRight?.classList.remove('page-turning');
    if (this.btnScene2Next) this.btnScene2Next.disabled = false;

    // Scene 03
    this.wishesFrame?.classList.remove('frame-exit-spin');
    AnimationHelpers.resetWishLines();
    if (this.btnScene3Next) this.btnScene3Next.disabled = false;

    // Scene 04
    this.hero2027Box?.classList.remove('zoom-finale');
    if (this.btnScene4Next) this.btnScene4Next.disabled = false;

    // Scene 05
    AnimationHelpers.resetSignature();
    if (this.btnFinalFireworks) this.btnFinalFireworks.disabled = false;

    // Scene 06
    this.lixiPicked = false;
    this.lixiCards.forEach((card) => {
      card.disabled = false;
      card.classList.remove('lixi-opened', 'lixi-picked', 'lixi-dimmed');
    });
    if (this.lixiResult) {
      this.lixiResult.textContent = '';
      this.lixiResult.classList.remove('show');
    }
    this._shuffleLixi();
  }

  goToScene(targetNumber, effect = 'fade') {
    if (
      this.isTransitioning ||
      targetNumber < 1 ||
      targetNumber > this.totalScenes ||
      targetNumber === this.currentScene
    ) {
      return;
    }

    this.isTransitioning = true;
    const prevNumber = this.currentScene;
    const prevEl = document.getElementById(`scene-${prevNumber}`);
    const nextEl = document.getElementById(`scene-${targetNumber}`);

    if (!prevEl || !nextEl) {
      this.isTransitioning = false;
      return;
    }

    this.audio.playTransition();

    const transitionMap = {
      'zoom-in': { exit: 'exit-zoom-in', enter: 'enter-zoom-in', duration: 950 },
      'page-turn': { exit: 'exit-page-turn', enter: 'enter-flip-3d', duration: 1000 },
      'rotate-y': { exit: 'exit-rotate-y', enter: 'enter-zoom-out', duration: 1050 },
      'scale-3d': { exit: 'exit-scale-3d', enter: 'enter-rotate-x', duration: 1000 },
      'fade': { exit: 'exit-fade', enter: 'enter-fade', duration: 850 }
    };

    const anim = transitionMap[effect] || transitionMap.fade;

    prevEl.classList.add('scene-transitioning', anim.exit);
    nextEl.classList.add('scene-transitioning', 'scene-active', anim.enter);

    this.currentScene = targetNumber;
    this._updateHUD(targetNumber);
    this._onEnterScene(targetNumber);

    setTimeout(() => {
      prevEl.classList.remove('scene-active', 'scene-transitioning', anim.exit);
      nextEl.classList.remove('scene-transitioning', anim.enter);
      this.isTransitioning = false;
    }, anim.duration);
  }

  _onEnterScene(sceneNumber) {
    document.body.classList.toggle('scene-4-active', sceneNumber === 4);

    // Ensure buttons are re-enabled when jumping via dots
    if (sceneNumber === 1 && this.btnOpenEnvelope) this.btnOpenEnvelope.disabled = false;
    if (sceneNumber === 2 && this.btnScene2Next) {
      this.bookPageRight?.classList.remove('page-turning');
      this.btnScene2Next.disabled = false;
    }
    if (sceneNumber === 3 && this.btnScene3Next) {
      this.wishesFrame?.classList.remove('frame-exit-spin');
      this.btnScene3Next.disabled = false;
    }
    if (sceneNumber === 4 && this.btnScene4Next) {
      this.hero2027Box?.classList.remove('zoom-finale');
      this.btnScene4Next.disabled = false;
    }
    if (sceneNumber === 5 && this.btnFinalFireworks) {
      this.btnFinalFireworks.disabled = false;
    }

    switch (sceneNumber) {
      case 1:
        this.fireworks.setMode('off');
        this.particles.setMode('ambient');
        break;
      case 2:
        this.fireworks.setMode('gentle');
        this.particles.setMode('ambient');
        setTimeout(() => {
          this.particles.burstGold(window.innerWidth / 2, window.innerHeight * 0.45, 26);
        }, 400);
        break;
      case 3:
        this.fireworks.setMode('off');
        this.particles.setMode('ambient');
        AnimationHelpers.revealWishLines();
        break;
      case 4:
        this.fireworks.setMode('grand');
        this.particles.setMode('ambient');
        this.fireworks.launchSalvo(3);
        break;
      case 5:
        this.fireworks.setMode('gentle');
        this.particles.setMode('petals');
        AnimationHelpers.animateSignature();
        break;
      case 6:
        this.fireworks.setMode('gentle');
        this.particles.setMode('petals');
        break;
    }
  }

  _updateHUD(sceneNumber) {
    if (this.indicatorText) {
      this.indicatorText.textContent = `SCENE 0${sceneNumber}/0${this.totalScenes}`;
    }
    this.dots.forEach((dot) => {
      const target = Number(dot.dataset.target);
      const active = target === sceneNumber;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }
}

window.SceneController = SceneController;
