window.StoryEngine = (() => {
  const state = {
    phase: 'TITLE',
    teacherName: 'Nuzhat',
    dialogueOpen: false,
    typingTimer: null,
    fullText: '',
    isTyping: false,
    onAdvance: null,
    onTypeComplete: null,
    awaitingChoice: false,
    awaitingName: false,
    memoryAdvanceFn: null,
    phoneAdvanceFn: null,
    memoryTimers: [],
    creditsTimers: []
  };

  const els = {};

  function bindElements() {
    els.hud = document.getElementById('hud');
    els.hudDay = document.getElementById('hud-day');
    els.hudName = document.getElementById('hud-name');
    els.hudObjective = document.getElementById('hud-objective');

    els.screenTitle = document.getElementById('screen-title');
    els.screenBlack = document.getElementById('screen-black');
    els.blackLines = document.getElementById('black-lines');
    els.blackContinue = document.getElementById('black-continue');

    els.screenWhite = document.getElementById('screen-white');
    els.whiteLines = document.getElementById('white-lines');
    els.whiteContinue = document.getElementById('white-continue');

    els.dialogueLayer = document.getElementById('dialogue-layer');
    els.portraitImg = document.getElementById('portrait-img');
    els.speakerTag = document.getElementById('dialogue-speaker');
    els.dialogueText = document.getElementById('dialogue-text');
    els.nameForm = document.getElementById('name-form');
    els.nameInput = document.getElementById('name-input');
    els.choicesBox = document.getElementById('choices-box');
    els.feedback = document.getElementById('dialogue-feedback');
    els.dialogueNext = document.getElementById('dialogue-next');

    els.phoneFeed = document.getElementById('phone-feed');
    els.phoneMessages = document.getElementById('phone-messages');
    els.phoneNext = document.getElementById('phone-next');

    els.screenCredits = document.getElementById('screen-credits');
    els.writingCaption = document.getElementById('writing-caption');
    els.creditsViewport = document.getElementById('credits-viewport');
    els.creditsRoll = document.getElementById('credits-roll');
    els.creditsActions = document.getElementById('credits-actions');
  }

  function clearTimerList(list) {
    while (list.length) {
      clearTimeout(list.pop());
    }
  }

  function teacherLabel() {
    return state.teacherName ? `${state.teacherName} Ma'am` : "Nuzhat Ma'am";
  }

  function updateHUD(dayText, objectiveText) {
    if (dayText) els.hudDay.textContent = dayText;
    if (objectiveText) els.hudObjective.textContent = objectiveText;
    els.hudName.textContent = teacherLabel();
  }

  function setPose(poseKey) {
    const img = window.PixelSprites.poses[poseKey] || window.PixelSprites.poses.neutral;
    els.portraitImg.src = img.src;
  }

  function applyDialoguePortrait(pose, portrait, studentGender) {
    if (portrait) {
      els.portraitImg.src = typeof portrait === 'string' ? portrait : portrait.src;
    } else if (studentGender) {
      const stuImg = window.PixelSprites.getStudentPortrait(studentGender);
      els.portraitImg.src = stuImg.src;
    } else {
      setPose(pose);
    }
  }

  function typeText(text, doneCb) {
    clearInterval(state.typingTimer);
    state.fullText = text;
    state.isTyping = true;
    els.dialogueText.textContent = '';
    els.dialogueNext.classList.add('hidden');

    let i = 0;
    state.typingTimer = setInterval(() => {
      i++;
      els.dialogueText.textContent = text.slice(0, i);
      if (i % 3 === 0) window.SoundFX.blip(560);
      if (i >= text.length) {
        clearInterval(state.typingTimer);
        state.isTyping = false;
        if (doneCb) doneCb();
      }
    }, 20);
  }

  function finishTypingImmediately() {
    if (!state.isTyping) return false;
    clearInterval(state.typingTimer);
    els.dialogueText.textContent = state.fullText;
    state.isTyping = false;
    if (state.onTypeComplete) state.onTypeComplete();
    return true;
  }

  function openDialogue({ speaker, pose = 'neutral', portrait = null, studentGender = null, text, onNext }) {
    state.dialogueOpen = true;
    state.awaitingChoice = false;
    state.awaitingName = false;
    state.onAdvance = onNext || null;
    els.nameForm.classList.add('hidden');
    els.choicesBox.classList.add('hidden');
    els.choicesBox.innerHTML = '';
    els.feedback.classList.add('hidden');
    els.feedback.textContent = '';

    els.speakerTag.textContent = speaker;
    applyDialoguePortrait(pose, portrait, studentGender);
    els.dialogueLayer.classList.remove('hidden');

    state.onTypeComplete = () => {
      if (onNext) els.dialogueNext.classList.remove('hidden');
    };
    typeText(text, state.onTypeComplete);
  }

  function openChoiceDialogue({ speaker, pose = 'explain', portrait = null, studentGender = null, text, choices }) {
    state.dialogueOpen = true;
    state.awaitingChoice = true;
    state.awaitingName = false;
    state.onAdvance = null;
    els.nameForm.classList.add('hidden');
    els.feedback.classList.add('hidden');
    els.feedback.textContent = '';
    els.choicesBox.innerHTML = '';
    els.choicesBox.classList.add('hidden');

    els.speakerTag.textContent = speaker;
    applyDialoguePortrait(pose, portrait, studentGender);
    els.dialogueLayer.classList.remove('hidden');

    state.onTypeComplete = () => {
      els.choicesBox.classList.remove('hidden');
      choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = ch.label;
        btn.addEventListener('click', () => ch.onPick(btn));
        els.choicesBox.appendChild(btn);
      });
    };
    typeText(text, state.onTypeComplete);
  }

  function openNameInputDialogue() {
    state.dialogueOpen = true;
    state.awaitingChoice = false;
    state.awaitingName = true;
    state.onAdvance = null;
    els.choicesBox.classList.add('hidden');
    els.feedback.classList.add('hidden');
    els.nameForm.classList.add('hidden');

    els.speakerTag.textContent = teacherLabel();
    setPose('welcome');
    els.dialogueLayer.classList.remove('hidden');

    state.onTypeComplete = () => {
      els.nameForm.classList.remove('hidden');
      let saved = 'Nuzhat';
      try {
        saved = localStorage.getItem('algoTribute_teacherName') || 'Nuzhat';
      } catch (_) { }
      els.nameInput.value = saved;
      setTimeout(() => els.nameInput.focus(), 40);
    };
    typeText('My name is...', state.onTypeComplete);
  }

  function closeDialogue() {
    clearInterval(state.typingTimer);
    state.dialogueOpen = false;
    state.isTyping = false;
    state.awaitingChoice = false;
    state.awaitingName = false;
    state.onAdvance = null;
    state.onTypeComplete = null;
    els.dialogueLayer.classList.add('hidden');
  }

  function buildLineElement(item) {
    const p = document.createElement('p');
    p.className = 'memory-line' + (item.emphasis ? ' emphasis' : '');
    if (Array.isArray(item.segments)) {
      item.segments.forEach((seg) => {
        if (seg.className) {
          const span = document.createElement('span');
          span.className = seg.className;
          span.textContent = seg.text;
          p.appendChild(span);
        } else {
          p.appendChild(document.createTextNode(seg.text));
        }
      });
    } else {
      p.textContent = item.text;
    }
    return p;
  }

  function showMemoryScreen(kind, lines, onDone) {
    closeDialogue();
    clearTimerList(state.memoryTimers);
    const isBlack = kind === 'black';
    const screen = isBlack ? els.screenBlack : els.screenWhite;
    const container = isBlack ? els.blackLines : els.whiteLines;
    const contBtn = isBlack ? els.blackContinue : els.whiteContinue;

    els.screenBlack.classList.add('hidden');
    els.screenWhite.classList.add('hidden');
    container.innerHTML = '';
    contBtn.classList.add('hidden');
    screen.classList.remove('hidden');

    let index = 0;
    let ready = false;

    function revealNextLine() {
      if (index < lines.length) {
        const item = lines[index];
        container.appendChild(buildLineElement(item));
        window.SoundFX.blip(isBlack ? 440 : 620);
        index++;
        if (index < lines.length) {
          state.memoryTimers.push(setTimeout(revealNextLine, item.delay || 1700));
        } else {
          state.memoryTimers.push(setTimeout(() => {
            ready = true;
            contBtn.classList.remove('hidden');
          }, 800));
        }
      }
    }

    state.memoryAdvanceFn = () => {
      if (!ready) {
        clearTimerList(state.memoryTimers);
        while (index < lines.length) {
          container.appendChild(buildLineElement(lines[index]));
          index++;
        }
        ready = true;
        contBtn.classList.remove('hidden');
        return;
      }
      clearTimerList(state.memoryTimers);
      state.memoryAdvanceFn = null;
      screen.classList.add('hidden');
      if (onDone) onDone();
    };

    state.memoryTimers.push(setTimeout(revealNextLine, 350));
  }

  // ---- Story Flow ----

  function startGame() {
    clearTimerList(state.memoryTimers);
    clearTimerList(state.creditsTimers);
    closeDialogue();
    state.memoryAdvanceFn = null;
    state.phoneAdvanceFn = null;
    state.teacherName = '';

    els.screenTitle.classList.add('hidden');
    els.screenBlack.classList.add('hidden');
    els.screenWhite.classList.add('hidden');
    els.phoneFeed.classList.add('hidden');
    els.screenCredits.classList.add('hidden');
    els.hud.classList.remove('hidden');

    window.SoundFX.unlock();
    window.SoundFX.startMusic();

    enterHallwayPhase();
  }

  function enterHallwayPhase() {
    state.phase = 'ENTERING_HALLWAY';
    window.ClassroomWorld.setScene('classroom');
    window.ClassroomWorld.setDayMode('morning');
    window.ClassroomWorld.setChalkboard('day1');
    window.ClassroomWorld.initStudents('chatter');
    window.ClassroomWorld.setPlayerPos(320, 374, 'up');
    updateHUD('DAY 1', 'Walk through the doorway into Room 302');
  }

  function triggerDoorwayMemory() {
    if (state.phase !== 'ENTERING_HALLWAY') return;
    state.phase = 'BLACK_MEMORY_INTRO';
    updateHUD('MEMORY', '...');
    showMemoryScreen(
      'black',
      [
        { text: 'When Fahim Sir left, we thought it was over...', delay: 1900 },
        { text: "We'd get a teacher who'd constantly yell at us, won't teach us anything, won't try to improve their teaching techniques.......", delay: 2300 },
        { text: 'You were different....', emphasis: true, delay: 1200 }
      ],
      () => startDay1Chatter()
    );
  }

  function startDay1Chatter() {
    state.phase = 'CLASS_DAY1_CHATTER';
    window.ClassroomWorld.setScene('classroom');
    window.ClassroomWorld.setPlayerPos(320, 272, 'up');
    window.ClassroomWorld.initStudents('chatter');
    updateHUD('DAY 1', 'Walk to the podium and speak to the class');
  }

  function handleDay1Podium() {
    openDialogue({
      speaker: teacherLabel(),
      pose: 'wave',
      text: 'Hello class!',
      onNext: () => {
        window.ClassroomWorld.sitAllStudents();
        window.SoundFX.hush();
        openNameInputDialogue();
      }
    });
  }

  function submitTeacherName(rawName) {
    const clean = (rawName || '').trim() || 'Nuzhat';
    state.teacherName = clean;
    try {
      localStorage.setItem('algoTribute_teacherName', clean);
    } catch (_) { }
    updateHUD('DAY 1', 'First lecture');
    window.SoundFX.correct();

    openDialogue({
      speaker: `${clean} Ma'am`,
      pose: 'present',
      text: `My name is ${clean}. Today we'll study...`,
      onNext: () => triggerWhiteMemory1()
    });
  }

  function triggerWhiteMemory1() {
    state.phase = 'WHITE_MEMORY_1';
    updateHUD('MEMORY', '...');
    showMemoryScreen(
      'white',
      [
        { text: 'I remember that first day like it was yesterday...', delay: 1900 },
        { text: 'You said Algorithm was not your forte, but in every class we saw how hard you tried to teach us.', delay: 2000 }
      ],
      () => startStackDay()
    );
  }

  function startStackDay() {
    state.phase = 'CLASS_STACK_DAY';
    window.ClassroomWorld.setScene('classroom');
    window.ClassroomWorld.setDayMode('morning');
    window.ClassroomWorld.setChalkboard('stack');
    window.ClassroomWorld.initStudents('seated');
    window.ClassroomWorld.setPlayerPos(320, 180, 'up');
    updateHUD('ANOTHER DAY', 'Walk to the podium & teach about Stack');
  }

  function handleStackLesson() {
    const speaker = teacherLabel();
    openChoiceDialogue({
      speaker,
      pose: 'explain',
      text: "Class, let's learn about Stack! Stack works on...",
      choices: [
        {
          label: 'LIFO',
          onPick: () => {
            window.SoundFX.correct();
            window.ClassroomWorld.setChalkboard('stack_solved');
            window.ClassroomWorld.cheerAll(2000);
            openDialogue({
              speaker,
              pose: 'excited',
              text: 'Yes! LIFO — Last In, First Out! Just like stacking plates one on top of another.',
              onNext: () => triggerWhiteMemory2()
            });
          }
        },
        {
          label: 'FIFO',
          onPick: (btn) => wrongChoiceFeedback(btn, 'Try again! (FIFO is Queue — Stack takes from the top!)')
        },
        {
          label: 'encode',
          onPick: (btn) => wrongChoiceFeedback(btn, 'Try again! Think about the order items leave a Stack.')
        },
        {
          label: 'decode',
          onPick: (btn) => wrongChoiceFeedback(btn, 'Try again! Think about the order items leave a Stack.')
        }
      ]
    });
  }

  function wrongChoiceFeedback(btn, hint) {
    window.SoundFX.wrong();
    setPose('thinking');
    btn.classList.remove('wrong-shake');
    void btn.offsetWidth;
    btn.classList.add('wrong-shake');
    els.feedback.textContent = hint;
    els.feedback.classList.remove('hidden');
  }

  function triggerWhiteMemory2() {
    state.phase = 'WHITE_MEMORY_2';
    updateHUD('MEMORY', '...');
    showMemoryScreen(
      'white',
      [
        { text: 'You were kind, you were considerate...', emphasis: true, delay: 1400 }
      ],
      () => startQuizDecisionScene()
    );
  }

  function startQuizDecisionScene() {
    state.phase = 'CLASS_QUIZ_DECISION';
    window.ClassroomWorld.setScene('classroom');
    window.ClassroomWorld.setDayMode('afternoon');
    window.ClassroomWorld.setChalkboard('stack_solved');
    window.ClassroomWorld.initStudents('seated');
    window.ClassroomWorld.setPlayerPos(292, 108, 'down');
    window.ClassroomWorld.setStudentState(1, { handRaised: true });
    updateHUD('QUIZ DAY', 'A student has a request...');

    const rafiPortrait = window.PixelSprites.getStudentPortrait('male');
    setTimeout(() => {
      askQuizReschedule(false, rafiPortrait);
    }, 500);
  }

  function askQuizReschedule(afterNo, rafiPortrait) {
    const nameLabel = teacherLabel();
    const promptText = afterNo
      ? `Please ${nameLabel}... we have two lab reports and an assignment tonight! Can the quiz for tomorrow be rescheduled?`
      : `${nameLabel}, can the quiz for tomorrow be rescheduled?`;

    openChoiceDialogue({
      speaker: 'Rafi (Student)',
      portrait: rafiPortrait,
      text: promptText,
      choices: [
        {
          label: 'OK',
          onPick: () => {
            window.SoundFX.kind();
            window.ClassroomWorld.setStudentState(1, { handRaised: false });
            window.ClassroomWorld.cheerAll(2400);
            window.ClassroomWorld.spawnHearts(240, 110, 10);
            openDialogue({
              speaker: 'Class',
              studentGender: 'any',
              text: "THANK YOU SO MUCH MA'AM!! We promise we'll prepare well!",
              onNext: () => {
                openDialogue({
                  speaker: nameLabel,
                  pose: 'kind',
                  text: "Alright, take a breath and do your best. I'll reschedule it for next week.",
                  onNext: () => triggerTakenForGrantedMemory()
                });
              }
            });
          }
        },
        {
          label: 'NO',
          onPick: () => {
            window.SoundFX.wrong();
            openDialogue({
              speaker: 'Class',
              studentGender: 'any',
              text: "Aww please Ma'am! Look at all of us — we didn't sleep trying to finish the lab...",
              onNext: () => askQuizReschedule(true, rafiPortrait)
            });
          }
        }
      ]
    });
  }

  // ---- NEW STORY BEAT 1: "But some took your kindness for granted..." + Teachers' Lounge ----

  function triggerTakenForGrantedMemory() {
    state.phase = 'BLACK_MEMORY_GRANTED';
    updateHUD('MEMORY', '...');
    showMemoryScreen(
      'black',
      [
        { text: 'But some took your kindness for granted...', emphasis: true, delay: 1700 }
      ],
      () => startTeachersLoungeScene()
    );
  }

  function startTeachersLoungeScene() {
    state.phase = 'TEACHERS_LOUNGE';
    closeDialogue();
    window.ClassroomWorld.setScene('lounge');
    window.ClassroomWorld.cutsceneState.loungePhoneBuzz = true;
    updateHUD("TEACHERS' LOUNGE", 'Read incoming messages on your phone');

    const incomingTexts = [
      { sender: 'Student', body: "Ma'am presentation online" },
      { sender: 'Another Student', body: "Ma'am quiz ta cancel den" },
      { sender: 'Another Student', body: "Ma'am kalk class cancel please" }
    ];

    let msgIdx = 0;
    els.phoneMessages.innerHTML = '';
    els.phoneFeed.classList.remove('hidden');

    function pushMessage(idx) {
      const item = incomingTexts[idx];
      const div = document.createElement('div');
      div.className = 'phone-msg';

      const sEl = document.createElement('div');
      sEl.className = 'phone-sender';
      sEl.textContent = item.sender;

      const bEl = document.createElement('div');
      bEl.className = 'phone-body';
      bEl.textContent = item.body;

      div.appendChild(sEl);
      div.appendChild(bEl);
      els.phoneMessages.appendChild(div);
      els.phoneMessages.scrollTop = els.phoneMessages.scrollHeight;
      window.SoundFX.notify();
    }

    pushMessage(msgIdx);
    els.phoneNext.textContent = 'Next Message (1/3)';

    state.phoneAdvanceFn = () => {
      msgIdx++;
      if (msgIdx < incomingTexts.length) {
        pushMessage(msgIdx);
        els.phoneNext.textContent = msgIdx === incomingTexts.length - 1
          ? 'Continue'
          : `Next Message (${msgIdx + 1}/3)`;
      } else {
        window.ClassroomWorld.cutsceneState.loungePhoneBuzz = false;
        els.phoneFeed.classList.add('hidden');
        state.phoneAdvanceFn = null;
        triggerKindnessChangedLivesMemory();
      }
    };
  }

  // ---- NEW STORY BEAT 2: "But your kindness changed some of our lives" + HIRL Permission ----

  function triggerKindnessChangedLivesMemory() {
    state.phase = 'BLACK_MEMORY_CHANGED';
    updateHUD('MEMORY', '...');
    showMemoryScreen(
      'black',
      [
        { text: 'But your kindness changed some of our lives...', emphasis: true, delay: 1700 }
      ],
      () => startHirlPermissionScene()
    );
  }

  function startHirlPermissionScene() {
    state.phase = 'HIRL_PERMISSION';
    const suvoIdx = 5;
    window.ClassroomWorld.setScene('classroom');
    window.ClassroomWorld.setDayMode('afternoon');
    window.ClassroomWorld.setChalkboard('stack_solved');
    window.ClassroomWorld.initStudents('seated');
    window.ClassroomWorld.setPlayerPos(300, 108, 'down');
    window.ClassroomWorld.setStudentState(suvoIdx, { x: 288, y: 146, sitting: false, handRaised: true, dir: 'up' });
    updateHUD('ROOM 302', 'Suvo is asking for your permission');

    setTimeout(() => {
      askHirlPermission(false, suvoIdx);
    }, 450);
  }

  function askHirlPermission(afterNo, suvoIdx) {
    const promptText = afterNo
      ? "Please Ma'am, Jahid Sir is waiting at HIRL Lab for our research work... Ma'am amar HIRL e ektu kaj silo Can I go?"
      : "Ma'am amar HIRL e ektu kaj silo Can I go?";

    openChoiceDialogue({
      speaker: 'Suvo (Student)',
      portrait: afterNo ? window.PixelSprites.suvoPoses.think : window.PixelSprites.suvoPoses.ask,
      text: promptText,
      choices: [
        {
          label: 'OK',
          onPick: () => {
            window.SoundFX.kind();
            window.ClassroomWorld.setStudentState(suvoIdx, { handRaised: false });
            window.ClassroomWorld.spawnHearts(294, 128, 7);
            openDialogue({
              speaker: teacherLabel(),
              pose: 'kind',
              text: 'Of course, Suvo. Go ahead and give it your best!',
              onNext: () => startHirlLabScene()
            });
          }
        },
        {
          label: 'NO',
          onPick: () => {
            window.SoundFX.wrong();
            openDialogue({
              speaker: 'Suvo (Student)',
              portrait: window.PixelSprites.suvoPoses.think,
              text: "Please Ma'am, it's really urgent for our research paper...",
              onNext: () => askHirlPermission(true, suvoIdx)
            });
          }
        }
      ]
    });
  }

  // ---- NEW STORY BEAT 3: HIRL Lab Scene under renowned Jahid Sir ----

  function startHirlLabScene() {
    state.phase = 'HIRL_LAB_SCENE';
    closeDialogue();
    window.ClassroomWorld.setScene('hirl_lab');
    updateHUD('HIRL LAB', 'Suvo working on a research paper under renowned Jahid Sir');

    setTimeout(() => {
      openDialogue({
        speaker: 'Suvo • HIRL Lab',
        portrait: window.PixelSprites.suvoPoses.excited,
        text: 'At the HIRL Lab, I got the opportunity to work on a research paper under renowned Jahid Sir...',
        onNext: () => {
          openDialogue({
            speaker: 'Suvo • HIRL Lab',
            portrait: window.PixelSprites.suvoPoses.shy,
            text: 'Your quiet support and willingness to let us grow made moments like this possible.',
            onNext: () => {
              if (window.DeadPoetsEpilogue?.runMidtermFlashback) {
                window.DeadPoetsEpilogue.runMidtermFlashback(() => triggerFinalApologyScreen());
              } else {
                triggerFinalApologyScreen();
              }
            }
          });
        }
      });
    }, 1500);
  }

  // ---- NEW STORY BEAT 4: Final Blank Screen ("I'M SORRY" in red) + Writing Cutscene + Credits ----

  function triggerFinalApologyScreen() {
    state.phase = 'FINAL_APOLOGY_BLANK';
    updateHUD('A LETTER', '...');
    showMemoryScreen(
      'black',
      [
        {
          text: 'Thank You ma\'am for everything you did this semester , we know how hard it was for you and just so you know we appreciate every bit of it ....',
          delay: 2400
        },
        {
          segments: [
            { text: "that being said we did so many things that you didn't deserve , for that on behalf of the students " },
            { text: '"I\'M SORRY"', className: 'sorry-red' }
          ],
          delay: 2400
        },
        {
          text: 'Hope you forgive us ... Thank you ..',
          emphasis: true,
          delay: 1400
        }
      ],
      () => {
        if (window.DeadPoetsEpilogue?.runInStory) {
          window.DeadPoetsEpilogue.runInStory(() => startWritingCutsceneAndCredits());
        } else {
          startWritingCutsceneAndCredits();
        }
      }
    );
  }

  function startWritingCutsceneAndCredits() {
    state.phase = 'WRITING_CREDITS';
    closeDialogue();
    els.hud.classList.add('hidden');
    window.ClassroomWorld.setScene('writing_desk');
    window.SoundFX.bell();

    els.screenCredits.classList.remove('hidden');
    els.writingCaption.classList.remove('hidden');
    els.creditsViewport.classList.add('hidden');
    els.creditsActions.classList.add('hidden');

    // Restart CSS rolling animation cleanly
    els.creditsRoll.style.animation = 'none';
    void els.creditsRoll.offsetWidth;
    els.creditsRoll.style.animation = '';

    clearTimerList(state.creditsTimers);

    // Watch character write the letter on paper for ~4.8s, then roll credits over it
    state.creditsTimers.push(setTimeout(() => {
      els.writingCaption.classList.add('hidden');
      els.creditsViewport.classList.remove('hidden');
    }, 4800));

    state.creditsTimers.push(setTimeout(() => {
      els.creditsActions.classList.remove('hidden');
    }, 40500));
  }

  function interact(target) {
    if (!target) return;
    if (state.phase === 'CLASS_DAY1_CHATTER' && target.type === 'podium') {
      handleDay1Podium();
      return;
    }
    if (state.phase === 'CLASS_STACK_DAY' && target.type === 'podium') {
      handleStackLesson();
    }
  }

  return {
    state,
    bindElements,
    startGame,
    triggerDoorwayMemory,
    submitTeacherName,
    interact,
    finishTypingImmediately,
    advanceDialogue: () => {
      if (state.isTyping) {
        finishTypingImmediately();
        return;
      }
      if (state.onAdvance) {
        const fn = state.onAdvance;
        state.onAdvance = null;
        fn();
      }
    },
    advanceMemory: () => {
      if (state.memoryAdvanceFn) state.memoryAdvanceFn();
    },
    advancePhone: () => {
      if (state.phoneAdvanceFn) state.phoneAdvanceFn();
    }
  };
})();
