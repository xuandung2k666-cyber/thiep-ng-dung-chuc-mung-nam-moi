/**
 * Main Entry Point: Initializes Audio, Particles, Fireworks, SceneController,
 * Effects toggle, Fullscreen toggle, and Reduced Motion handling.
 */
document.addEventListener('DOMContentLoaded', () => {
  const audioManager = new AudioManager();
  const particlesEngine = new ParticlesEngine('particles-canvas');
  const fireworksEngine = new FireworksEngine('fireworks-canvas', audioManager);
  const sceneController = new SceneController(audioManager, fireworksEngine, particlesEngine);

  // Effects Toggle
  const btnEffects = document.getElementById('btn-effects');
  let effectsEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const applyEffectsState = (enabled) => {
    effectsEnabled = enabled;
    particlesEngine.setEnabled(enabled);
    fireworksEngine.setEnabled(enabled);
    document.body.classList.toggle('effects-disabled', !enabled);
    if (btnEffects) {
      btnEffects.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      btnEffects.classList.toggle('effects-off', !enabled);
    }
  };

  applyEffectsState(effectsEnabled);

  if (btnEffects) {
    btnEffects.addEventListener('click', () => {
      applyEffectsState(!effectsEnabled);
    });
  }

  // Fullscreen Toggle
  const btnFullscreen = document.getElementById('btn-fullscreen');
  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    document.addEventListener('fullscreenchange', () => {
      const isFs = Boolean(document.fullscreenElement);
      btnFullscreen.setAttribute('aria-pressed', isFs ? 'true' : 'false');
    });
  }

  // Start music automatically on first interaction anywhere (unless user clicks mute)
  const unlockAudioOnce = (e) => {
    if (e.target && e.target.closest && e.target.closest('#btn-music')) return;
    audioManager.startOnInteraction();
    document.removeEventListener('pointerdown', unlockAudioOnce);
  };
  document.addEventListener('pointerdown', unlockAudioOnce, { passive: true });

  // Keep music playing if browser resumes tab
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && audioManager.isPlaying && audioManager.useMp3 && audioManager.mp3Audio && audioManager.mp3Audio.paused) {
      audioManager.mp3Audio.play().catch(() => {});
    }
  });

  // Expose controller for debugging if needed
  window.NewYear2027 = {
    sceneController,
    audioManager,
    fireworksEngine,
    particlesEngine
  };
});
