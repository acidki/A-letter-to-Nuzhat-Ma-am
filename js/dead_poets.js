(() => {
  const WORLD_W = 640;
  const WORLD_H = 400;
  const VIEW_W = 640;
  const VIEW_H = 360;
  const STORAGE_KEY = 'algoTribute_deadPoetsNotes';

  const DESKS = [
    { id: 'd0', x: 108, y: 132, studentIdx: 0 },
    { id: 'd1', x: 222, y: 132, studentIdx: 1 },
    { id: 'd2', x: 380, y: 132, studentIdx: 2 },
    { id: 'd3', x: 494, y: 132, studentIdx: 3 },
    { id: 'd4', x: 108, y: 188, studentIdx: 4 },
    { id: 'd5', x: 222, y: 188, studentIdx: 5 },
    { id: 'd6', x: 380, y: 188, studentIdx: 6 },
    { id: 'd7', x: 494, y: 188, studentIdx: 7 },
    { id: 'd8', x: 108, y: 244, studentIdx: 8 },
    { id: 'd9', x: 222, y: 244, studentIdx: 9 },
    { id: 'd10', x: 380, y: 244, studentIdx: 10 },
    { id: 'd11', x: 494, y: 244, studentIdx: null }
  ];

  const STUDENT_PROFILES = [
    { name: 'Nadia', shirt: '#4d73a8', hair: '#261a15', skin: '#e0a272', hijab: '#c7b2de', tribute: '"You taught us that every failed run is just one step closer to understanding."' },
    { name: 'Rafi', shirt: '#b85a5a', hair: '#1d181a', skin: '#cf8e5f', hijab: null, tribute: '"Even when we asked for one more day, you always met us with grace."' },
    { name: 'Sadia', shirt: '#4c9476', hair: '#2d1c16', skin: '#e6ae82', hijab: '#e8cd82', tribute: '"This classroom felt like a place where it was safe to ask why."' },
    { name: 'Tanvir', shirt: '#c78342', hair: '#231c1a', skin: '#c98658', hijab: null, tribute: '"We walked in fearing algorithms, and walked out believing we could solve them."' },
    { name: 'Mim', shirt: '#a35c96', hair: '#2b1b18', skin: '#dfa070', hijab: null, tribute: '"Thank you for never raising your voice when patience was what we needed most."' },
    { name: 'Suvo', shirt: '#1f273b', hair: '#241a17', skin: '#cf8e5f', hijab: null, isSuvo: true, tribute: '"You showed us that kindness and excellence belong in the same classroom."' },
    { name: 'Farhana', shirt: '#7562b3', hair: '#291a16', skin: '#e3a678', hijab: '#8abfb1', tribute: '' },
    { name: 'Arif', shirt: '#598c4f', hair: '#211917', skin: '#c68356', hijab: null, tribute: '"No pop quiz could ever measure how much we learned from your example."' },
    { name: 'Tania', shirt: '#b56379', hair: '#2b1d17', skin: '#e1a475', hijab: '#e0a8b6', tribute: '"Thank you for seeing the person behind every student ID."' },
    { name: 'Mahir', shirt: '#5b67ab', hair: '#1e1918', skin: '#d19062', hijab: null, tribute: '"Thank you for teaching us to look at things in a different way."' },
    { name: 'Nirjhor', shirt: '#25242b', hair: '#1a1617', skin: '#d89b6d', hijab: null, isNirjhor: true, tribute: '"O Captain! My Captain! Carpe Diem—we will carry your warmth into every semester ahead."' }
  ];

  const DEFAULT_NOTES = [
    { author: 'Nirjhor', body: 'O Captain! My Captain! Thank you for teaching us to look at things in a different way, and for meeting us with patience and kindness every single class.' }
  ];

  const DUST_MOTES = Array.from({ length: 22 }, (_, i) => ({
    x: (i * 73) % 340,
    y: 40 + ((i * 53) % 300),
    speed: 6 + (i % 5) * 2.5,
    phase: i * 0.7
  }));

  const NIRJHOR_SPRITES = {
    front: new Image(),
    side: new Image(),
    walk1: new Image(),
    walk2: new Image()
  };
  NIRJHOR_SPRITES.front.src = 'assets/sprites/nirjhor_front.png';
  NIRJHOR_SPRITES.side.src = 'assets/sprites/nirjhor_side.png';
  NIRJHOR_SPRITES.walk1.src = 'assets/sprites/nirjhor_walk1.png';
  NIRJHOR_SPRITES.walk2.src = 'assets/sprites/nirjhor_walk2.png';

  const state = {
    active: false,
    mode: 'epilogue', // 'epilogue' | 'midterm_flashback'
    flashbackTime: 0,
    onStoryComplete: null,
    carpeDiemUnlocked: false,
    farewellStarted: false,
    dialogueOpen: false,
    modalOpen: false,
    rafId: null,
    lastTime: 0,
    cameraY: 24,
    player: { x: 320, y: 158, dir: 'down', frame: 0, frameTimer: 0, moving: false, speed: 112, targetX: null, targetY: null },
    students: [],
    particles: [],
    keys: new Set(),
    typingTimer: null,
    isTyping: false,
    fullText: '',
    onDialogueNext: null
  };

  let els = {};

  function getTeacherLabel() {
    const saved = window.StoryEngine?.state?.teacherName;
    if (saved) return `${saved} Ma'am`;
    try {
      const local = localStorage.getItem('algoTribute_teacherName');
      if (local) return `${local} Ma'am`;
    } catch (_) {}
    return "Nuzhat Ma'am";
  }

  function loadNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    return [...DEFAULT_NOTES];
  }

  function saveNotes(notes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (_) {}
  }

  function initStudents() {
    state.students = DESKS.filter((d) => d.studentIdx !== null).map((desk) => {
      const prof = STUDENT_PROFILES[desk.studentIdx];
      return {
        ...prof,
        deskX: desk.x,
        deskY: desk.y,
        x: desk.x + 17,
        y: desk.y + 12,
        sitting: true,
        standingOnDesk: false,
        cheering: false,
        handRaised: false,
        dir: 'up',
        bobOffset: Math.random() * Math.PI * 2
      };
    });
  }

  function spawnCelebration(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      const isHeart = i % 2 === 0;
      state.particles.push({
        kind: isHeart ? 'heart' : 'confetti',
        x: x + (Math.random() - 0.5) * 44,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 32,
        vy: isHeart ? -22 - Math.random() * 20 : -36 - Math.random() * 26,
        life: 1.5 + Math.random() * 0.9,
        color: ['#e4bc5a', '#ff6d9c', '#f5df9c', '#8abfb1'][i % 4]
      });
    }
  }

  function buildUI() {
    const stage = document.getElementById('stage');
    if (!stage) return;

    const root = document.createElement('div');
    root.id = 'dp-root';
    root.className = 'hidden';
    root.innerHTML = `
      <canvas id="dp-canvas" width="640" height="360"></canvas>
      <div class="dp-cinema-bar top"></div>
      <div class="dp-cinema-bar bottom"></div>

      <div id="dp-hud" class="dp-hud">
        <div class="dp-hud-top">
          <div class="hud-location-pill">
            <span class="hud-day">FINAL CLASS</span>
            <span class="hud-sep">•</span>
            <span id="dp-hud-name" class="hud-name">Nuzhat Ma'am</span>
          </div>
          <div class="dp-hud-actions">
            <button id="dp-btn-notebook" class="dp-pill-btn dp-note-pulse" type="button">📖 A Note</button>
          </div>
        </div>
      </div>

      <div id="dp-hint-toast" class="dp-hint-toast">Check the podium</div>
      <div id="dp-finale-banner" class="dp-finale-banner hidden">“O Captain! My Captain!”</div>

      <button id="dp-interact-pill" class="dp-interact-pill hidden" type="button">
        <span class="key-cap">E</span>
        <span id="dp-interact-label">Interact</span>
      </button>

      <section id="dp-dialogue" class="dp-dialogue-layer hidden">
        <div class="dp-dialogue-wrap">
          <div class="dp-portrait-card rpg-panel">
            <img id="dp-portrait" src="assets/sprites/pose_0.png" alt="Portrait" class="pixel-img" />
          </div>
          <div class="dp-dialogue-box rpg-panel">
            <div class="dialogue-header">
              <span id="dp-speaker" class="speaker-tag">Student</span>
            </div>
            <p id="dp-dialogue-text" class="dp-dialogue-text"></p>
            <div class="dp-dialogue-footer">
              <button id="dp-dialogue-next" class="rpg-btn rpg-btn-gold hidden" type="button">▼ Continue</button>
            </div>
          </div>
        </div>
      </section>

      <div id="dp-flashback-title" class="dp-flashback-title hidden">
        <p class="dp-flashback-title-text">A Flashback</p>
      </div>

      <div id="dp-modal-backdrop" class="dp-modal-backdrop hidden">
        <div id="dp-modal" class="dp-modal rpg-panel"></div>
      </div>
    `;

    stage.appendChild(root);

    els = {
      root,
      canvas: root.querySelector('#dp-canvas'),
      ctx: root.querySelector('#dp-canvas').getContext('2d'),
      hud: root.querySelector('#dp-hud'),
      hudName: root.querySelector('#dp-hud-name'),
      hintToast: root.querySelector('#dp-hint-toast'),
      finaleBanner: root.querySelector('#dp-finale-banner'),
      interactPill: root.querySelector('#dp-interact-pill'),
      interactLabel: root.querySelector('#dp-interact-label'),
      dialogue: root.querySelector('#dp-dialogue'),
      portrait: root.querySelector('#dp-portrait'),
      speaker: root.querySelector('#dp-speaker'),
      dialogueText: root.querySelector('#dp-dialogue-text'),
      dialogueNext: root.querySelector('#dp-dialogue-next'),
      modalBackdrop: root.querySelector('#dp-modal-backdrop'),
      modal: root.querySelector('#dp-modal'),
      flashbackTitle: root.querySelector('#dp-flashback-title')
    };

    els.ctx.imageSmoothingEnabled = false;

    root.querySelector('#dp-btn-notebook').addEventListener('click', openNotebookModal);
    els.interactPill.addEventListener('click', triggerNearestInteraction);
    els.dialogueNext.addEventListener('click', advanceDialogue);
    els.dialogue.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      advanceDialogue();
    });

    els.canvas.addEventListener('click', (e) => {
      if (state.dialogueOpen || state.modalOpen || state.farewellStarted) return;
      const rect = els.canvas.getBoundingClientRect();
      state.player.targetX = ((e.clientX - rect.left) / rect.width) * VIEW_W;
      state.player.targetY = ((e.clientY - rect.top) / rect.height) * VIEW_H + state.cameraY;
    });
  }

  function startEpilogue(onStoryComplete = null) {
    window.SoundFX?.unlock();
    window.SoundFX?.startMusic();

    state.active = true;
    state.mode = 'epilogue';
    state.onStoryComplete = typeof onStoryComplete === 'function' ? onStoryComplete : null;
    state.carpeDiemUnlocked = false;
    state.farewellStarted = false;
    state.dialogueOpen = false;
    state.modalOpen = false;
    state.particles = [];
    state.player = { x: 320, y: 158, dir: 'up', frame: 0, frameTimer: 0, moving: false, speed: 112, targetX: null, targetY: null };
    state.cameraY = 20;
    initStudents();

    els.hudName.textContent = getTeacherLabel();
    els.hintToast.textContent = 'Check the podium';
    els.root.classList.remove('dp-cinematic');
    els.finaleBanner.classList.add('hidden');
    els.dialogue.classList.add('hidden');
    els.modalBackdrop.classList.add('hidden');
    els.flashbackTitle.classList.add('hidden');
    els.root.classList.remove('hidden');

    state.lastTime = performance.now();
    cancelAnimationFrame(state.rafId);
    state.rafId = requestAnimationFrame(tick);

    openDialogue({
      speaker: getTeacherLabel(),
      portraitSrc: window.PixelSprites.poses.neutral.src,
      text: 'The last class before finals has ended. Golden afternoon light fills the classroom—and a sheet of paper rests on the podium.',
      onNext: () => {
        state.dialogueOpen = false;
        els.dialogue.classList.add('hidden');
      }
    });
  }

  function startMidtermFlashback(onDone) {
    state.active = true;
    state.mode = 'midterm_flashback';
    state.flashbackTime = 0;
    state.onStoryComplete = typeof onDone === 'function' ? onDone : null;
    state.carpeDiemUnlocked = false;
    state.farewellStarted = true;
    state.dialogueOpen = false;
    state.modalOpen = false;
    state.particles = [];
    state.cameraY = 20;

    els.root.classList.add('dp-cinematic');
    els.hud.classList.add('hidden');
    els.hintToast.classList.add('hidden');
    els.interactPill.classList.add('hidden');
    els.finaleBanner.classList.add('hidden');
    els.dialogue.classList.add('hidden');
    els.modalBackdrop.classList.add('hidden');
    els.flashbackTitle.classList.add('hidden');
    els.flashbackTitle.classList.remove('hidden', 'fade-out');
    els.root.classList.remove('hidden');

    // Hold "A Flashback" title card for 1.6s, then dissolve into the classroom
    setTimeout(() => {
      if (state.mode === 'midterm_flashback') {
        els.flashbackTitle.classList.add('fade-out');
      }
    }, 1600);
    setTimeout(() => {
      if (state.mode === 'midterm_flashback') {
        els.flashbackTitle.classList.add('hidden');
      }
    }, 2250);

    state.lastTime = performance.now();
    cancelAnimationFrame(state.rafId);
    state.rafId = requestAnimationFrame(tick);
  }

  function finishMidtermFlashback() {
    if (state.mode !== 'midterm_flashback') return;
    const cb = state.onStoryComplete;
    state.onStoryComplete = null;
    exitEpilogue();
    if (cb) cb();
  }

  function exitEpilogue() {
    state.active = false;
    cancelAnimationFrame(state.rafId);
    clearInterval(state.typingTimer);
    els.root.classList.add('hidden');
    els.root.classList.remove('dp-cinematic');
    els.flashbackTitle.classList.add('hidden');
  }

  function openDialogue({ speaker, portraitSrc, text, onNext }) {
    state.dialogueOpen = true;
    state.onDialogueNext = onNext || null;
    els.speaker.textContent = speaker;
    els.portrait.src = portraitSrc;
    els.dialogueText.textContent = '';
    els.dialogueNext.classList.add('hidden');
    els.dialogue.classList.remove('hidden');

    clearInterval(state.typingTimer);
    state.fullText = text;
    state.isTyping = true;
    let i = 0;
    state.typingTimer = setInterval(() => {
      i++;
      els.dialogueText.textContent = text.slice(0, i);
      if (i % 3 === 0) window.SoundFX?.blip(520);
      if (i >= text.length) {
        clearInterval(state.typingTimer);
        state.isTyping = false;
        if (state.onDialogueNext) els.dialogueNext.classList.remove('hidden');
      }
    }, 18);
  }

  function advanceDialogue() {
    if (!state.dialogueOpen) return;
    if (state.isTyping) {
      clearInterval(state.typingTimer);
      els.dialogueText.textContent = state.fullText;
      state.isTyping = false;
      if (state.onDialogueNext) els.dialogueNext.classList.remove('hidden');
      return;
    }
    if (state.onDialogueNext) {
      const fn = state.onDialogueNext;
      state.onDialogueNext = null;
      fn();
    } else {
      state.dialogueOpen = false;
      els.dialogue.classList.add('hidden');
    }
  }

  // ---- Final Class Closure Form -> Rip & Write "Carpe Diem" ----
  function openCarpeDiemModal() {
    state.modalOpen = true;
    els.modalBackdrop.classList.remove('hidden');

    if (state.carpeDiemUnlocked) {
      els.modal.innerHTML = `
        <div class="dp-modal-header">
          <h3 class="dp-modal-title">Carpe Diem</h3>
          <button id="dp-modal-close" class="rpg-btn" type="button">Close</button>
        </div>
        <div class="dp-carpe-banner">
          “Carpe Diem. Seize the day.”
        </div>
      `;
      els.modal.querySelector('#dp-modal-close').addEventListener('click', closeModal);
      return;
    }

    els.modal.innerHTML = `
      <div class="dp-modal-header">
        <h3 class="dp-modal-title">Last Lecture — Before Finals</h3>
        <button id="dp-modal-close" class="rpg-btn" type="button">Close</button>
      </div>
      <div id="dp-closure" class="dp-closure-page">
        <strong>ALGORITHMS • END OF CLASSES CHECKLIST</strong><br/>
        1. Syllabus covered. Lecture slides uploaded.<br/>
        2. Prepare for the final exam.<br/>
        3. Pack up and move on to the next semester.
      </div>
      <p style="font-size:13px;color:var(--muted);">
        This class was never just a checklist before finals. Tear up the page and leave a final message on the board.
      </p>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button id="dp-rip-btn" class="rpg-btn rpg-btn-gold" type="button">✂️ Tear Up Page &amp; Write “Carpe Diem”</button>
      </div>
    `;

    els.modal.querySelector('#dp-modal-close').addEventListener('click', closeModal);
    els.modal.querySelector('#dp-rip-btn').addEventListener('click', () => {
      const page = els.modal.querySelector('#dp-closure');
      const ripBtn = els.modal.querySelector('#dp-rip-btn');
      page.classList.add('ripped');
      ripBtn.disabled = true;
      state.carpeDiemUnlocked = true;
      window.SoundFX?.correct();
      spawnCelebration(320, 76, 14);
      els.hintToast.textContent = 'Walk to the glowing doorway';

      setTimeout(() => {
        closeModal();
        openDialogue({
          speaker: getTeacherLabel(),
          portraitSrc: window.PixelSprites.poses.excited.src,
          text: '“Carpe Diem.” A semester is never just exams and checklists—it is the people who shared the classroom.',
          onNext: () => {
            state.dialogueOpen = false;
            els.dialogue.classList.add('hidden');
          }
        });
      }, 650);
    });
  }

  // ---- Personal Note ----
  function openNotebookModal() {
    state.modalOpen = true;
    els.modalBackdrop.classList.remove('hidden');

    els.modal.innerHTML = `
      <div class="dp-modal-header">
        <h3 class="dp-modal-title">📖 A Note</h3>
        <button id="dp-modal-close" class="rpg-btn" type="button">Close</button>
      </div>
      <div class="dp-closure-page" style="border-left-color: var(--gold);">
        <p style="margin-bottom:8px;">Dear Ma'am,</p>
        <p style="margin-bottom:8px;">
          Thank you for making our learning journey a little more meaningful and memorable. I genuinely appreciate your patience, guidance, and all the little moments along the way.
        </p>
        <p style="margin-bottom:10px;">
          Here's a little something to remind you that you make a difference.
        </p>
        <div style="text-align:right;font-weight:600;color:#5c3c24;">— Nirjhor</div>
      </div>
    `;

    els.modal.querySelector('#dp-modal-close').addEventListener('click', closeModal);
  }

  function closeModal() {
    state.modalOpen = false;
    els.modalBackdrop.classList.add('hidden');
  }

  // ---- Cinematic "O Captain! My Captain!" Finale ----
  function startStandingOnDesksFinale() {
    if (state.farewellStarted) return;
    closeModal();
    state.farewellStarted = true;
    els.root.classList.add('dp-cinematic');

    state.player.x = 320;
    state.player.y = 338;
    state.player.dir = 'up';
    state.player.targetX = null;
    state.player.targetY = null;

    const speakerOrder = [10, 0, 1, 5]; // Nirjhor initiates, followed by Nadia, Rafi, Suvo
    let step = 0;

    function nextStudentStand() {
      if (step < speakerOrder.length) {
        const s = state.students[speakerOrder[step]];
        s.sitting = false;
        s.standingOnDesk = true;
        s.cheering = true;
        s.dir = 'down';
        window.SoundFX?.kind();
        spawnCelebration(s.deskX + 17, s.deskY - 12, 8);

        const portrait = s.isNirjhor
          ? 'assets/sprites/nirjhor_portrait.png'
          : s.isSuvo
            ? window.PixelSprites.suvoPoses.excited.src
            : window.PixelSprites.getStudentPortrait(s.hijab ? 'female' : 'male').src;

        openDialogue({
          speaker: `${s.name} (Standing on Desk)`,
          portraitSrc: portrait,
          text: s.tribute,
          onNext: () => {
            step++;
            nextStudentStand();
          }
        });
      } else {
        state.students.forEach((s) => {
          s.sitting = false;
          s.standingOnDesk = true;
          s.cheering = true;
          s.dir = 'down';
          spawnCelebration(s.deskX + 17, s.deskY - 10, 4);
        });
        window.SoundFX?.bell();
        els.finaleBanner.classList.remove('hidden');

        openDialogue({
          speaker: 'The Class',
          portraitSrc: window.PixelSprites.poses.kind.src,
          text: "“O Captain! My Captain!” — Thank you for everything, Ma'am.",
          onNext: () => {
            state.dialogueOpen = false;
            els.dialogue.classList.add('hidden');
            if (state.onStoryComplete) {
              const cb = state.onStoryComplete;
              state.onStoryComplete = null;
              exitEpilogue();
              cb();
            }
          }
        });
      }
    }

    openDialogue({
      speaker: getTeacherLabel(),
      portraitSrc: window.PixelSprites.poses.neutral.src,
      text: 'As I step toward the doorway one last time, I hear the scrape of chairs behind me...',
      onNext: nextStudentStand
    });
  }

  function getNearestInteractable() {
    if (state.farewellStarted) return null;
    const p = state.player;
    if (Math.hypot(p.x - 320, p.y - 98) < 62) {
      return { type: 'chalkboard', label: state.carpeDiemUnlocked ? 'Read “Carpe Diem” Board' : 'Inspect Closure Form' };
    }
    if (Math.hypot(p.x - 566, p.y - 94) < 56) {
      return { type: 'notebook', label: 'Open Dead Poets Notebook' };
    }
    if (p.y > 304 && Math.abs(p.x - 320) < 66) {
      return { type: 'doorway', label: 'Step to Doorway' };
    }
    return null;
  }

  function triggerNearestInteraction() {
    const target = getNearestInteractable();
    if (!target) return;
    if (target.type === 'chalkboard') openCarpeDiemModal();
    else if (target.type === 'notebook') openNotebookModal();
    else if (target.type === 'doorway') startStandingOnDesksFinale();
  }

  function isBlocked(x, y) {
    if (x < 34 || x > WORLD_W - 34 || y < 86 || y > 356) return true;
    for (const d of DESKS) {
      if (x > d.x - 10 && x < d.x + 44 && y > d.y - 4 && y < d.y + 34) return true;
    }
    return false;
  }

  function updatePlayer(dt) {
    if (state.dialogueOpen || state.modalOpen || state.farewellStarted) {
      state.player.moving = false;
      return;
    }

    let ix = 0;
    let iy = 0;
    if (state.keys.has('w') || state.keys.has('arrowup')) iy -= 1;
    if (state.keys.has('s') || state.keys.has('arrowdown')) iy += 1;
    if (state.keys.has('a') || state.keys.has('arrowleft')) ix -= 1;
    if (state.keys.has('d') || state.keys.has('arrowright')) ix += 1;

    let dx = ix;
    let dy = iy;
    if (dx !== 0 || dy !== 0) {
      state.player.targetX = null;
      state.player.targetY = null;
    } else if (state.player.targetX !== null && state.player.targetY !== null) {
      const tx = state.player.targetX - state.player.x;
      const ty = state.player.targetY - state.player.y;
      const dist = Math.hypot(tx, ty);
      if (dist > 4) {
        dx = tx / dist;
        dy = ty / dist;
      } else {
        state.player.targetX = null;
        state.player.targetY = null;
      }
    }

    const len = Math.hypot(dx, dy);
    if (len > 0.01) {
      dx /= len;
      dy /= len;
      state.player.moving = true;
      state.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      const nx = state.player.x + dx * state.player.speed * dt;
      const ny = state.player.y + dy * state.player.speed * dt;
      if (!isBlocked(nx, state.player.y)) state.player.x = nx;
      if (!isBlocked(state.player.x, ny)) state.player.y = ny;

      state.player.frameTimer += dt;
      if (state.player.frameTimer >= 0.14) {
        state.player.frameTimer = 0;
        state.player.frame = (state.player.frame + 1) % 4;
      }
    } else {
      state.player.moving = false;
      state.player.frame = 0;
    }

    const targetCamY = Math.max(0, Math.min(WORLD_H - VIEW_H, state.player.y - VIEW_H * 0.54));
    state.cameraY += (targetCamY - state.cameraY) * Math.min(1, dt * 6);
  }

  function renderScene(time) {
    const ctx = els.ctx;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    ctx.save();
    const camY = state.farewellStarted ? 24 : Math.round(state.cameraY);
    ctx.translate(0, -camY);

    // Warm golden-hour Room 302 walls & floor
    ctx.fillStyle = '#2d2320';
    ctx.fillRect(0, 0, WORLD_W, 74);
    ctx.fillStyle = '#4a3525';
    ctx.fillRect(0, 74, WORLD_W, WORLD_H - 74);

    ctx.fillStyle = '#3d2b1e';
    for (let y = 78; y < WORLD_H; y += 16) {
      ctx.fillRect(0, y, WORLD_W, 1);
    }

    // Chalkboard
    ctx.fillStyle = '#2b1b12';
    ctx.fillRect(216, 12, 208, 60);
    ctx.fillStyle = '#1b382a';
    ctx.fillRect(222, 18, 196, 48);
    ctx.fillStyle = state.carpeDiemUnlocked ? '#f5df9c' : '#d8dfd4';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    if (state.carpeDiemUnlocked) {
      ctx.fillText('CARPE DIEM', 320, 38);
      ctx.font = '9px monospace';
      ctx.fillText('Seize the day', 320, 54);
    } else {
      ctx.fillText('LAST CLASS', 320, 38);
      ctx.font = '9px monospace';
      ctx.fillText('Algorithms', 320, 54);
    }

    // Notebook corner table (top-right)
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(540, 62, 52, 24);
    ctx.fillStyle = '#f2e8cf';
    ctx.fillRect(558, 66, 16, 12);
    ctx.fillStyle = '#c4963c';
    ctx.fillRect(558, 66, 3, 12);

    // Doorway glow at bottom
    const doorPulse = 0.22 + 0.14 * Math.sin(time * 0.004);
    ctx.fillStyle = state.carpeDiemUnlocked ? `rgba(245, 223, 156, ${doorPulse + 0.12})` : 'rgba(228, 188, 90, 0.16)';
    ctx.fillRect(284, 344, 72, 22);

    // Podium & Plants
    window.PixelSprites.drawPodium(ctx, 274, 78);
    window.PixelSprites.drawPlant(ctx, 48, 86);
    window.PixelSprites.drawPlant(ctx, 592, 86);

    // Objective beacon (podium first, then doorway)
    if (!state.farewellStarted && !state.dialogueOpen && !state.modalOpen) {
      const bob = Math.sin(time * 0.005) * 3;
      const bx = 320;
      const by = state.carpeDiemUnlocked ? 334 + bob : 74 + bob;
      ctx.fillStyle = '#f5df9c';
      ctx.beginPath();
      ctx.moveTo(bx, by + 6);
      ctx.lineTo(bx - 5, by);
      ctx.lineTo(bx + 5, by);
      ctx.closePath();
      ctx.fill();
    }

    // Desks + Students
    DESKS.forEach((desk) => {
      window.PixelSprites.drawDesk(ctx, desk.x, desk.y);
      if (desk.studentIdx !== null) {
        const s = state.students[desk.studentIdx];
        if (s) {
          const drawObj = s.standingOnDesk
            ? { ...s, x: desk.x + 17, y: desk.y - 2, sitting: false }
            : s;
          if (s.isNirjhor && s.standingOnDesk && NIRJHOR_SPRITES.front.complete && NIRJHOR_SPRITES.front.naturalWidth > 0) {
            const bounce = drawObj.cheering ? Math.round(Math.abs(Math.sin(time * 0.014 + drawObj.x)) * -2) : 0;
            ctx.drawImage(NIRJHOR_SPRITES.front, Math.round(drawObj.x - 10), Math.round(drawObj.y - 34 + bounce), 20, 34);
          } else {
            window.PixelSprites.drawStudent(ctx, drawObj, time);
          }
          if (s.standingOnDesk) {
            ctx.fillStyle = '#f5df9c';
            ctx.font = 'bold 8px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(s.name, desk.x + 17, desk.y - 38);
          }
        }
      }
    });

    // Player (Nuzhat Ma'am)
    window.PixelSprites.drawTeacher(ctx, state.player.x, state.player.y, state.player.dir, state.player.frame, state.player.moving);

    // Dusk sunbeams & floating dust motes
    ctx.fillStyle = 'rgba(245, 198, 110, 0.09)';
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.lineTo(290, 360);
    ctx.lineTo(150, 360);
    ctx.lineTo(0, 170);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(245, 223, 156, 0.35)';
    DUST_MOTES.forEach((m) => {
      const mx = (m.x + Math.sin(time * 0.0008 + m.phase) * 10 + (time * 0.004 * m.speed)) % 300;
      const my = (m.y + Math.cos(time * 0.0006 + m.phase) * 8) % 340;
      ctx.fillRect(Math.round(mx), Math.round(my), 1, 1);
    });

    // Celebration particles
    state.particles.forEach((p) => {
      ctx.fillStyle = p.kind === 'heart' ? '#ff6d9c' : p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.kind === 'heart' ? 3 : 2, p.kind === 'heart' ? 3 : 2);
    });

    ctx.restore();
  }

  function drawSilentBubble(ctx, x, y, time, dotCount = 3) {
    ctx.fillStyle = 'rgba(244, 238, 223, 0.94)';
    ctx.fillRect(x - 13, y - 14, 26, 12);
    ctx.fillStyle = '#1d1f30';
    ctx.fillRect(x - 12, y - 13, 24, 10);
    ctx.fillStyle = '#f5df9c';
    const activeDots = 1 + (Math.floor(time / 320) % dotCount);
    for (let i = 0; i < activeDots; i++) {
      ctx.fillRect(x - 6 + i * 5, y - 9, 2, 2);
    }
  }

  function renderMidtermFlashback(time) {
    const ctx = els.ctx;
    const t = Math.max(0, state.flashbackTime - 1.6);
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    ctx.save();
    ctx.translate(0, -18);

    // Quiet empty classroom in warm sepia memory tone
    ctx.fillStyle = '#26201c';
    ctx.fillRect(0, 0, WORLD_W, 74);
    ctx.fillStyle = '#403124';
    ctx.fillRect(0, 74, WORLD_W, WORLD_H - 74);
    ctx.fillStyle = '#36281d';
    for (let y = 78; y < WORLD_H; y += 16) ctx.fillRect(0, y, WORLD_W, 1);

    // Chalkboard ("An exam day unlike any other")
    ctx.fillStyle = '#2b1b12';
    ctx.fillRect(196, 12, 248, 60);
    ctx.fillStyle = '#1b382a';
    ctx.fillRect(202, 18, 236, 48);
    ctx.fillStyle = '#e7ece4';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('An exam day unlike any other', 320, 44);

    DESKS.forEach((desk) => {
      // Draw Nirjhor seated behind desk d5 facing right toward Ma'am
      if (desk.id === 'd5') {
        if (NIRJHOR_SPRITES.side.complete && NIRJHOR_SPRITES.side.naturalWidth > 0) {
          ctx.drawImage(NIRJHOR_SPRITES.side, 230, 170, 18, 32);
        } else {
          window.PixelSprites.drawStudent(ctx, {
            ...STUDENT_PROFILES[10],
            x: 239,
            y: 200,
            sitting: true,
            chatting: true,
            dir: 'right'
          }, time);
        }
      }
      // Draw Nuzhat Ma'am seated at the front-right table (d6) facing left toward Nirjhor
      if (desk.id === 'd6') {
        window.PixelSprites.drawTeacher(ctx, 396, 198, 'left', 0, false);
      }
      window.PixelSprites.drawDesk(ctx, desk.x, desk.y);
    });

    // Midterm exam paper on Nirjhor's desk (d5)
    ctx.fillStyle = '#f4eedf';
    ctx.fillRect(234, 189, 10, 7);

    // Back-and-forth wordless conversation bubbles (8s scene)
    if ((t >= 0.8 && t < 2.2) || (t >= 3.8 && t < 5.2)) {
      drawSilentBubble(ctx, 239, 164, time);
    } else if ((t >= 2.3 && t < 3.7) || (t >= 5.3 && t < 6.8)) {
      drawSilentBubble(ctx, 396, 166, time);
    }

    // Little golden sparkles twinkling gently
    if (t >= 3.6) {
      for (let i = 0; i < 6; i++) {
        const twinkle = Math.sin(time * 0.008 + i * 1.4);
        if (twinkle > 0) {
          const sx = 252 + i * 14 + Math.round(Math.sin(t + i) * 3);
          const sy = 152 - Math.round((t - 3.6) * 6) + (i % 3) * 8;
          ctx.fillStyle = i % 2 === 0 ? '#f5df9c' : '#fffaf0';
          ctx.fillRect(sx, sy, 2, 2);
        }
      }
    }

    // Warm nostalgic sepia vignette + fade in/out
    ctx.fillStyle = 'rgba(232, 180, 100, 0.08)';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.restore();

    if (t < 0.7) {
      ctx.fillStyle = `rgba(8, 10, 18, ${1 - t / 0.7})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    } else if (t > 7.1) {
      const fade = Math.min(1, (t - 7.1) / 0.9);
      ctx.fillStyle = `rgba(8, 10, 18, ${fade})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  function tick(now) {
    if (!state.active) return;
    const dt = Math.min(0.05, (now - state.lastTime) / 1000);
    state.lastTime = now;

    if (state.mode === 'midterm_flashback') {
      state.flashbackTime += dt;
      renderMidtermFlashback(now);
      if (state.flashbackTime >= 9.6) {
        finishMidtermFlashback();
        return;
      }
      state.rafId = requestAnimationFrame(tick);
      return;
    }

    updatePlayer(dt);

    // Auto-trigger farewell if player walks into doorway after Carpe Diem
    if (!state.farewellStarted && !state.dialogueOpen && !state.modalOpen && state.carpeDiemUnlocked && state.player.y > 332 && Math.abs(state.player.x - 320) < 42) {
      startStandingOnDesksFinale();
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    const showUi = !state.dialogueOpen && !state.modalOpen && !state.farewellStarted;
    els.hud.classList.toggle('hidden', !showUi);
    els.hintToast.classList.toggle('hidden', !showUi);

    const nearest = showUi ? getNearestInteractable() : null;
    if (nearest) {
      els.interactLabel.textContent = nearest.label;
      els.interactPill.classList.remove('hidden');
    } else {
      els.interactPill.classList.add('hidden');
    }

    renderScene(now);
    state.rafId = requestAnimationFrame(tick);
  }

  window.addEventListener('keydown', (e) => {
    if (!state.active) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    const k = e.key.toLowerCase();
    state.keys.add(k);

    if (k === 'e' || k === ' ' || k === 'enter') {
      e.preventDefault();
      if (state.dialogueOpen) {
        advanceDialogue();
        return;
      }
      if (!state.modalOpen) {
        triggerNearestInteraction();
      }
    } else if (k === 'escape' && state.modalOpen) {
      closeModal();
    }
  });

  window.addEventListener('keyup', (e) => {
    state.keys.delete(e.key.toLowerCase());
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildUI);
  } else {
    buildUI();
  }

  window.DeadPoetsEpilogue = {
    runInStory: (onDone) => startEpilogue(onDone),
    runMidtermFlashback: (onDone) => startMidtermFlashback(onDone)
  };
})();
