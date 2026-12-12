window.SoundFX = (() => {
  let ctx = null;
  let enabled = true;
  let musicTimer = null;
  let musicStep = 0;

  // Warm nostalgic Cmaj9 -> Fmaj7 -> Am7 -> G6 pixel music-box progression
  const melody = [
    523.25, 659.25, 783.99, 987.77,
    698.46, 880.00, 1046.50, 880.00,
    587.33, 659.25, 880.00, 783.99,
    587.33, 783.99, 987.77, 783.99
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'triangle', volume = 0.06, delay = 0) {
    if (!enabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function blip(pitch = 540) {
    tone(pitch + (Math.random() * 40 - 20), 0.045, 'square', 0.022);
  }

  function step() {
    tone(140 + Math.random() * 25, 0.04, 'triangle', 0.018);
  }

  function hush() {
    tone(480, 0.08, 'sine', 0.04, 0);
    tone(360, 0.12, 'sine', 0.03, 0.05);
  }

  function correct() {
    tone(523.25, 0.14, 'triangle', 0.07, 0);
    tone(659.25, 0.14, 'triangle', 0.07, 0.09);
    tone(783.99, 0.24, 'triangle', 0.08, 0.18);
  }

  function wrong() {
    tone(220, 0.12, 'sawtooth', 0.035, 0);
    tone(185, 0.18, 'sawtooth', 0.035, 0.11);
  }

  function kind() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      tone(n, 0.22, 'sine', 0.06, i * 0.08);
    });
  }

  function bell() {
    tone(880, 0.45, 'sine', 0.07, 0);
    tone(1318.5, 0.45, 'triangle', 0.04, 0.02);
    tone(880, 0.55, 'sine', 0.07, 0.36);
  }

  function notify() {
    tone(740, 0.08, 'sine', 0.055, 0);
    tone(987.77, 0.14, 'sine', 0.055, 0.07);
  }

  function startMusic() {
    ensureCtx();
    if (musicTimer) return;
    musicTimer = setInterval(() => {
      if (!enabled) return;
      const note = melody[musicStep % melody.length];
      tone(note * 0.5, 0.42, 'sine', 0.022, 0);
      if (musicStep % 2 === 0) {
        tone(note * 0.25, 0.65, 'triangle', 0.018, 0);
      }
      musicStep++;
    }, 480);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    if (enabled) ensureCtx();
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  return {
    blip,
    step,
    hush,
    correct,
    wrong,
    kind,
    bell,
    notify,
    startMusic,
    stopMusic,
    setEnabled,
    isEnabled,
    unlock: ensureCtx
  };
})();
