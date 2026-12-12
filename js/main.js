(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const Story = window.StoryEngine;
  const World = window.ClassroomWorld;

  Story.bindElements();
  World.initStudents('chatter');

  const keys = new Set();
  const touchDir = { up: false, down: false, left: false, right: false };

  const interactPill = document.getElementById('interact-pill');
  const interactLabel = document.getElementById('interact-label');
  const btnSound = document.getElementById('btn-sound');
  const btnTitleSound = document.getElementById('btn-title-sound');
  const touchControls = document.getElementById('touch-controls');

  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    touchControls.classList.remove('hidden');
    touchControls.setAttribute('aria-hidden', 'false');
  }

  function syncSoundButtons() {
    const on = window.SoundFX.isEnabled();
    btnSound.textContent = on ? '🔊 Sound: ON' : '🔇 Sound: OFF';
    btnTitleSound.textContent = on ? 'Sound: ON' : 'Sound: OFF';
  }

  function toggleSound() {
    window.SoundFX.setEnabled(!window.SoundFX.isEnabled());
    syncSoundButtons();
  }

  document.getElementById('btn-start').addEventListener('click', () => Story.startGame());
  btnSound.addEventListener('click', toggleSound);
  btnTitleSound.addEventListener('click', toggleSound);
  document.getElementById('btn-replay').addEventListener('click', () => Story.startGame());
  document.getElementById('phone-next').addEventListener('click', () => Story.advancePhone());

  // Memory screen click handlers
  document.getElementById('screen-black').addEventListener('click', () => Story.advanceMemory());
  document.getElementById('screen-white').addEventListener('click', () => Story.advanceMemory());

  // Dialogue continue click
  document.getElementById('dialogue-next').addEventListener('click', () => Story.advanceDialogue());
  document.querySelector('.dialogue-box').addEventListener('click', (e) => {
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('form')) return;
    if (!Story.state.awaitingChoice && !Story.state.awaitingName) {
      Story.advanceDialogue();
    }
  });

  // Name form submission
  document.getElementById('name-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('name-input').value;
    Story.submitTeacherName(val);
  });

  // Interact pill click
  interactPill.addEventListener('click', () => {
    const target = World.getNearestInteractable(Story.state.phase);
    Story.interact(target);
  });

  // Click-to-walk on canvas
  const MOVABLE_PHASES = ['ENTERING_HALLWAY', 'CLASS_DAY1_CHATTER', 'CLASS_STACK_DAY'];

  canvas.addEventListener('click', (e) => {
    if (Story.state.dialogueOpen) return;
    if (!MOVABLE_PHASES.includes(Story.state.phase)) return;

    const rect = canvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * World.VIEW_W;
    const wy = ((e.clientY - rect.top) / rect.height) * World.VIEW_H + World.camera.y;

    World.player.targetX = wx;
    World.player.targetY = wy;
  });

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') {
      return;
    }

    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    keys.add(k);

    if (k === 'e' || k === ' ' || k === 'enter') {
      if (Story.state.phase === 'TITLE') {
        Story.startGame();
        return;
      }
      if (Story.state.memoryAdvanceFn) {
        Story.advanceMemory();
        return;
      }
      if (Story.state.phoneAdvanceFn) {
        Story.advancePhone();
        return;
      }
      if (Story.state.dialogueOpen) {
        if (!Story.state.awaitingChoice && !Story.state.awaitingName) {
          Story.advanceDialogue();
        }
        return;
      }
      const target = World.getNearestInteractable(Story.state.phase);
      if (target) Story.interact(target);
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  // Touch D-Pad controls
  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    const dir = btn.dataset.dir;
    const setDir = (on) => { touchDir[dir] = on; };
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      setDir(true);
    });
    btn.addEventListener('pointerup', () => setDir(false));
    btn.addEventListener('pointercancel', () => setDir(false));
    btn.addEventListener('lostpointercapture', () => setDir(false));
  });

  window.addEventListener('blur', () => {
    Object.keys(touchDir).forEach((dir) => { touchDir[dir] = false; });
  });

  document.getElementById('btn-touch-act').addEventListener('click', () => {
    if (Story.state.phoneAdvanceFn) {
      Story.advancePhone();
      return;
    }
    if (Story.state.dialogueOpen && !Story.state.awaitingChoice && !Story.state.awaitingName) {
      Story.advanceDialogue();
      return;
    }
    const target = World.getNearestInteractable(Story.state.phase);
    if (target) Story.interact(target);
  });

  function getInputVector() {
    let x = 0;
    let y = 0;
    if (keys.has('w') || keys.has('arrowup') || touchDir.up) y -= 1;
    if (keys.has('s') || keys.has('arrowdown') || touchDir.down) y += 1;
    if (keys.has('a') || keys.has('arrowleft') || touchDir.left) x -= 1;
    if (keys.has('d') || keys.has('arrowright') || touchDir.right) x += 1;
    return { x, y };
  }

  let lastTime = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    const phase = Story.state.phase;
    const canMove = !Story.state.dialogueOpen && MOVABLE_PHASES.includes(phase);

    if (canMove) {
      World.movePlayer(dt, getInputVector());

      if (phase === 'ENTERING_HALLWAY' && World.player.y < 290) {
        Story.triggerDoorwayMemory();
      }
    }

    World.update(dt, now, phase);

    const nearest = canMove ? World.getNearestInteractable(phase) : null;
    if (nearest) {
      interactLabel.textContent = nearest.label;
      interactPill.classList.remove('hidden');
    } else {
      interactPill.classList.add('hidden');
    }

    ctx.imageSmoothingEnabled = false;
    World.render(ctx, now, Story.state);

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();
