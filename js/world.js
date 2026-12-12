window.ClassroomWorld = (() => {
  const WORLD_W = 640;
  const WORLD_H = 400;
  const VIEW_W = 640;
  const VIEW_H = 360;

  // 3 rows x 4 columns of desks inside Room 302
  const desks = [
    { id: 'd0',  x: 108, y: 132, studentIdx: 0 },
    { id: 'd1',  x: 222, y: 132, studentIdx: 1 },
    { id: 'd2',  x: 380, y: 132, studentIdx: 2 },
    { id: 'd3',  x: 494, y: 132, studentIdx: 3 },

    { id: 'd4',  x: 108, y: 188, studentIdx: 4 },
    { id: 'd5',  x: 222, y: 188, studentIdx: 5 },
    { id: 'd6',  x: 380, y: 188, studentIdx: 6 },
    { id: 'd7',  x: 494, y: 188, studentIdx: 7 },

    { id: 'd8',  x: 108, y: 244, studentIdx: 8 },
    { id: 'd9',  x: 222, y: 244, studentIdx: null },
    { id: 'd10', x: 380, y: 244, studentIdx: 9 },
    { id: 'd11', x: 494, y: 244, studentIdx: null }
  ];

  const studentProfiles = [
    { name: 'Nadia',   shirt: '#4d73a8', hair: '#261a15', skin: '#e0a272', hijab: '#c7b2de', chatterLine: 'Did Fahim Sir really leave?' },
    { name: 'Rafi',    shirt: '#b85a5a', hair: '#1d181a', skin: '#cf8e5f', hijab: null,      chatterLine: 'Who is teaching Algo now?' },
    { name: 'Sadia',   shirt: '#4c9476', hair: '#2d1c16', skin: '#e6ae82', hijab: '#e8cd82', chatterLine: "I hope they don't yell at us..." },
    { name: 'Tanvir',  shirt: '#c78342', hair: '#231c1a', skin: '#c98658', hijab: null,      chatterLine: 'Bro did you copy the pseudocode?' },
    { name: 'Mim',     shirt: '#a35c96', hair: '#2b1b18', skin: '#dfa070', hijab: null,      chatterLine: 'Algorithms is so scary...' },
    { name: 'Suvo',    shirt: '#1f273b', hair: '#241a17', skin: '#cf8e5f', hijab: null,      isSuvo: true, chatterLine: 'Ma\'am explains everything so clearly!' },
    { name: 'Farhana', shirt: '#7562b3', hair: '#291a16', skin: '#e3a678', hijab: '#8abfb1', chatterLine: 'Wait look at the door!' },
    { name: 'Arif',    shirt: '#598c4f', hair: '#211917', skin: '#c68356', hijab: null,      chatterLine: 'No way, another pop quiz?' },
    { name: 'Tania',   shirt: '#b56379', hair: '#2b1d17', skin: '#e1a475', hijab: '#e0a8b6', chatterLine: 'Haha wait what did you say?' },
    { name: 'Mahir',   shirt: '#5b67ab', hair: '#1e1918', skin: '#d19062', hijab: null,      chatterLine: 'I forgot my notebook again...' }
  ];

  const students = [];
  const particles = [];
  const speechBubbles = [];

  const player = {
    x: 320,
    y: 374,
    dir: 'up',
    frame: 0,
    frameTimer: 0,
    moving: false,
    speed: 112,
    targetX: null,
    targetY: null
  };

  const camera = { x: 0, y: 40 };

  let sceneMode = 'classroom'; // 'classroom' | 'lounge' | 'hirl_lab' | 'writing_desk'
  let chalkboardMode = 'day1';
  let dayMode = 'morning'; // 'morning' | 'afternoon' | 'dusk'

  // Cutscene actors for HIRL & Writing scenes
  const cutsceneState = {
    hirlStudentX: 320,
    hirlStudentY: 310,
    hirlStudentSitting: false,
    hirlStudentGender: 'male',
    hirlProgress: 0,
    writingProgress: 0,
    loungePhoneBuzz: false
  };

  // Deterministic pseudo-random helper for pixel textures
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function initStudents(stateMode = 'chatter') {
    students.length = 0;
    desks.forEach((d) => {
      if (d.studentIdx === null) return;
      const prof = studentProfiles[d.studentIdx];
      const seatX = d.x + 19;
      const seatY = d.y + 24;
      const offsetX = stateMode === 'chatter' ? (d.studentIdx % 2 === 0 ? 14 : -14) : 0;
      const offsetY = stateMode === 'chatter' ? 4 : 0;
      students.push({
        idx: d.studentIdx,
        ...prof,
        desk: d,
        seatX,
        seatY,
        x: seatX + offsetX,
        y: seatY + offsetY,
        sitting: stateMode !== 'chatter',
        chatting: stateMode === 'chatter',
        handRaised: false,
        cheering: false,
        dir: 'up'
      });
    });
  }

  function sitAllStudents() {
    students.forEach((s) => {
      s.x = s.seatX;
      s.y = s.seatY;
      s.sitting = true;
      s.chatting = false;
      s.dir = 'up';
    });
    speechBubbles.length = 0;
  }

  function setStudentState(idx, patch) {
    const s = students.find((st) => st.idx === idx);
    if (s) Object.assign(s, patch);
  }

  function cheerAll(durationMs = 2400) {
    students.forEach((s) => { s.cheering = true; });
    spawnConfetti(320, 175, 28);
    setTimeout(() => {
      students.forEach((s) => { s.cheering = false; });
    }, durationMs);
  }

  function spawnHearts(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      particles.push({
        kind: 'heart',
        x: x + (Math.random() * 34 - 17),
        y: y - 12 + (Math.random() * 12 - 6),
        vx: Math.random() * 20 - 10,
        vy: -24 - Math.random() * 18,
        life: 1.5 + Math.random() * 0.5
      });
    }
  }

  function spawnConfetti(x, y, count = 26) {
    const colors = ['#e8be5a', '#b894e6', '#89e0b0', '#ff8fb1', '#fff8eb'];
    for (let i = 0; i < count; i++) {
      particles.push({
        kind: 'confetti',
        x: x + (Math.random() * 280 - 140),
        y: y + (Math.random() * 90 - 45),
        vx: Math.random() * 48 - 24,
        vy: -38 - Math.random() * 36,
        color: colors[i % colors.length],
        life: 1.8 + Math.random() * 0.8
      });
    }
  }

  function spawnPaperSparkles(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      particles.push({
        kind: 'sparkle',
        x: x + (Math.random() * 36 - 18),
        y: y - 8 + (Math.random() * 10 - 5),
        vx: Math.random() * 12 - 6,
        vy: -16 - Math.random() * 14,
        color: '#ffe394',
        life: 1.1 + Math.random() * 0.5
      });
    }
  }

  function addBubble(x, y, text, ttl = 2.1) {
    speechBubbles.push({ x, y, text, ttl });
  }

  function isBlocked(nx, ny) {
    if (sceneMode !== 'classroom') return true;
    if (nx < 62 || nx > 578 || ny < 58 || ny > 382) return true;

    // Bottom classroom wall with doorway gap x: 288..352
    if (ny > 282 && ny < 304 && (nx < 288 || nx > 352)) {
      return true;
    }
    // Corridor side limits outside doorway
    if (ny >= 300 && (nx < 276 || nx > 364)) {
      return true;
    }
    // Podium at (254, 70, 38, 19)
    if (nx > 248 && nx < 298 && ny > 66 && ny < 94) return true;
    // Corner plants
    if (nx > 68 && nx < 98 && ny > 54 && ny < 84) return true;
    if (nx > 540 && nx < 570 && ny > 54 && ny < 84) return true;

    for (const d of desks) {
      if (nx > d.x - 6 && nx < d.x + 44 && ny > d.y - 2 && ny < d.y + 26) {
        return true;
      }
    }
    return false;
  }

  function movePlayer(dt, inputVec) {
    let dx = inputVec.x;
    let dy = inputVec.y;

    if (dx === 0 && dy === 0 && player.targetX !== null && player.targetY !== null) {
      const tx = player.targetX - player.x;
      const ty = player.targetY - player.y;
      const dist = Math.hypot(tx, ty);
      if (dist > 4) {
        dx = tx / dist;
        dy = ty / dist;
      } else {
        player.targetX = null;
        player.targetY = null;
      }
    } else if (dx !== 0 || dy !== 0) {
      player.targetX = null;
      player.targetY = null;
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    if (dx !== 0 || dy !== 0) {
      player.moving = true;
      player.dir = Math.abs(dx) > Math.abs(dy)
        ? (dx > 0 ? 'right' : 'left')
        : (dy > 0 ? 'down' : 'up');

      const nextX = player.x + dx * player.speed * dt;
      const nextY = player.y + dy * player.speed * dt;
      if (!isBlocked(nextX, player.y)) player.x = nextX;
      if (!isBlocked(player.x, nextY)) player.y = nextY;

      player.frameTimer += dt;
      if (player.frameTimer >= 0.14) {
        player.frameTimer = 0;
        player.frame = (player.frame + 1) % 4;
        if (player.frame === 1 || player.frame === 3) {
          window.SoundFX.step();
        }
      }
    } else {
      player.moving = false;
      player.frame = 0;
    }

    const targetCamY = sceneMode === 'classroom'
      ? Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H * 0.56))
      : 0;
    camera.y += (targetCamY - camera.y) * Math.min(1, dt * 6);
  }

  function getNearestInteractable(phase) {
    if (phase === 'CLASS_DAY1_CHATTER' || phase === 'CLASS_STACK_DAY') {
      const distPodium = Math.hypot(player.x - 274, player.y - 98);
      if (distPodium < 66) {
        return {
          type: 'podium',
          label: phase === 'CLASS_DAY1_CHATTER' ? 'Speak to Class' : 'Teach Stack Lesson'
        };
      }
    }
    return null;
  }

  function update(dt, time, phase) {
    if (sceneMode === 'classroom' && phase === 'CLASS_DAY1_CHATTER' && Math.random() < dt * 2.1 && speechBubbles.length < 3) {
      const s = students[Math.floor(Math.random() * students.length)];
      if (s) {
        addBubble(s.x, s.y - 26, s.chatterLine, 2.2);
        window.SoundFX.blip(340 + Math.random() * 120);
      }
    }

    if (sceneMode === 'hirl_lab') {
      cutsceneState.hirlProgress += dt;
      if (cutsceneState.hirlStudentY > 192) {
        cutsceneState.hirlStudentY = Math.max(192, cutsceneState.hirlStudentY - 46 * dt);
        cutsceneState.hirlStudentX += (278 - cutsceneState.hirlStudentX) * Math.min(1, dt * 2.5);
      } else {
        cutsceneState.hirlStudentSitting = true;
        if (Math.random() < dt * 2.4) {
          spawnPaperSparkles(286, 168, 1);
        }
      }
    }

    if (sceneMode === 'writing_desk') {
      cutsceneState.writingProgress = Math.min(1, cutsceneState.writingProgress + dt * 0.14);
    }

    for (let i = speechBubbles.length - 1; i >= 0; i--) {
      speechBubbles[i].ttl -= dt;
      if (speechBubbles[i].ttl <= 0) speechBubbles.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'confetti') p.vy += 58 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  // ---- Textured 16-bit Pixel Surfaces (inspired by uploaded screenshot) ----

  function drawBrickPath(ctx, x, y, w, h) {
    px(ctx, x, y, w, h, '#75463e');
    const bw = 12;
    const bh = 6;
    for (let row = 0; row * bh < h; row++) {
      const offset = (row % 2) * 6;
      for (let col = -1; col * bw < w; col++) {
        const bx = x + col * bw + offset;
        const by = y + row * bh;
        const rx = Math.max(x, bx);
        const rw = Math.min(x + w, bx + bw - 1) - rx;
        const rh = Math.min(y + h, by + bh - 1) - by;
        if (rw <= 0 || rh <= 0) continue;
        const v = hash(col + 13, row + 7);
        const color = v < 0.33 ? '#9a5d52' : v < 0.66 ? '#8b5148' : '#a6685b';
        px(ctx, rx, by, rw, rh, color);
      }
    }
  }

  function drawMossyGrass(ctx, x, y, w, h) {
    px(ctx, x, y, w, h, '#527345');
    for (let gx = x; gx < x + w; gx += 10) {
      for (let gy = y; gy < y + h; gy += 10) {
        const v = hash(gx, gy);
        if (v < 0.45) {
          px(ctx, gx + 2, gy + 3, 2, 2, '#628751');
          px(ctx, gx + 4, gy + 2, 1, 2, '#415d36');
        } else if (v < 0.72) {
          px(ctx, gx + 5, gy + 5, 2, 1, '#3d5732');
        }
      }
    }
  }

  function drawWoodFloor(ctx, x, y, w, h, dark = false) {
    const base = dark ? '#7e553b' : '#b48258';
    const alt = dark ? '#734d35' : '#a8764d';
    const seam = dark ? '#5b3c28' : '#8d5f3b';
    px(ctx, x, y, w, h, base);
    const plankH = 12;
    for (let fy = y; fy < y + h; fy += plankH) {
      const row = Math.floor(fy / plankH);
      for (let fx = x; fx < x + w; fx += 44) {
        const shift = (row % 2) * 22;
        const pxStart = Math.max(x, fx + shift - 22);
        const pw = Math.min(x + w, pxStart + 44) - pxStart;
        if (pw > 0 && hash(pxStart, fy) > 0.55) {
          px(ctx, pxStart, fy, pw, plankH - 1, alt);
        }
        px(ctx, pxStart, fy, 1, plankH, seam);
      }
      px(ctx, x, fy, w, 1, seam);
    }
  }

  function drawWindow(ctx, x, y, mode) {
    px(ctx, x, y, 74, 30, '#593b27');
    const glass = mode === 'dusk' ? '#eb9b6c' : mode === 'afternoon' ? '#f2bf85' : '#a6cde0';
    const glint = mode === 'dusk' ? '#ffd0a1' : '#dcf0fa';
    px(ctx, x + 3, y + 3, 32, 24, glass);
    px(ctx, x + 39, y + 3, 32, 24, glass);
    px(ctx, x + 6, y + 6, 10, 14, glint);
    px(ctx, x + 42, y + 6, 10, 14, glint);
  }

  function renderAtmosphere(ctx, lights = []) {
    // Subtle dusk/warm wash like reference image
    const tint = sceneMode === 'writing_desk' ? 'rgba(10, 10, 22, 0.42)'
               : sceneMode === 'lounge' ? 'rgba(14, 15, 28, 0.28)'
               : sceneMode === 'hirl_lab' ? 'rgba(12, 18, 32, 0.22)'
               : 'rgba(18, 15, 28, 0.14)';
    ctx.fillStyle = tint;
    ctx.fillRect(0, camera.y, VIEW_W, VIEW_H);

    // Warm golden radial pools
    lights.forEach((l) => {
      window.PixelSprites.drawLampGlow(ctx, l.x, l.y, l.r, l.c || 'rgba(255, 206, 122, 0.23)');
    });

    // Soft vignette around frame edges
    const vGrad = ctx.createRadialGradient(
      VIEW_W / 2, camera.y + VIEW_H / 2, VIEW_H * 0.36,
      VIEW_W / 2, camera.y + VIEW_H / 2, VIEW_W * 0.65
    );
    vGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vGrad.addColorStop(1, 'rgba(8, 8, 16, 0.46)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, camera.y, VIEW_W, VIEW_H);
  }

  // ---- Scene 1: Classroom + Brick Entryway ----
  function renderClassroom(ctx, time, state) {
    // Exterior muted grass courtyard & brick path leading to Room 302
    drawMossyGrass(ctx, 0, 0, WORLD_W, WORLD_H);
    drawBrickPath(ctx, 268, 294, 104, 106);

    // Subtle stone curbing beside brick path
    px(ctx, 264, 294, 4, 106, '#5c5863');
    px(ctx, 372, 294, 4, 106, '#5c5863');

    // Classroom interior wood floor
    drawWoodFloor(ctx, 54, 54, 532, 238, false);

    // Classroom walls (warm cream plaster + timber trim)
    px(ctx, 54, 8, 532, 46, '#dcd2c0');
    px(ctx, 54, 50, 532, 4, '#b8ab96');
    px(ctx, 46, 8, 8, 290, '#3a324a');
    px(ctx, 586, 8, 8, 290, '#3a324a');
    px(ctx, 46, 290, 240, 10, '#3a324a');
    px(ctx, 354, 290, 240, 10, '#3a324a');

    // Windows
    drawWindow(ctx, 84, 14, dayMode);
    drawWindow(ctx, 482, 14, dayMode);

    // Door mat
    px(ctx, 294, 286, 52, 12, '#734a62');
    px(ctx, 297, 288, 46, 8, '#966581');

    if (state.phase === 'ENTERING_HALLWAY') {
      const pulse = 0.45 + 0.5 * Math.sin(time * 0.008);
      ctx.fillStyle = `rgba(232, 190, 90, ${0.4 + pulse * 0.5})`;
      px(ctx, 318, 272, 4, 10, ctx.fillStyle);
      px(ctx, 315, 275, 10, 2, ctx.fillStyle);
      px(ctx, 312, 277, 16, 2, ctx.fillStyle);
    }

    // Chalkboard
    window.PixelSprites.drawChalkboard(ctx, 236, 10, chalkboardMode, time);

    if (state.phase === 'CLASS_DAY1_CHATTER' || state.phase === 'CLASS_STACK_DAY') {
      const pulse = 0.35 + 0.4 * Math.sin(time * 0.007);
      ctx.strokeStyle = `rgba(232, 190, 90, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(250, 66, 46, 27);
    }

    // Plants & Podium
    window.PixelSprites.drawPlant(ctx, 74, 58);
    window.PixelSprites.drawPlant(ctx, 546, 58);
    window.PixelSprites.drawPodium(ctx, 254, 70);

    // Y-sorted entities
    const renderList = [];
    desks.forEach((d) => {
      renderList.push({
        y: d.y + 14,
        draw: () => window.PixelSprites.drawDesk(ctx, d.x, d.y, true)
      });
    });

    students.forEach((s) => {
      renderList.push({
        y: s.y,
        draw: () => {
          if (s.isSuvo) {
            window.PixelSprites.drawSuvo(ctx, s.x, s.y, s.dir, false, 0, null, s.sitting);
          } else {
            window.PixelSprites.drawStudent(ctx, s, time);
          }
          if (s.handRaised) {
            const bob = Math.round(Math.sin(time * 0.01) * 2);
            px(ctx, s.x - 5, s.y - 34 + bob, 10, 11, '#e8be5a');
            px(ctx, s.x - 1, s.y - 32 + bob, 2, 5, '#1b1826');
            px(ctx, s.x - 1, s.y - 26 + bob, 2, 2, '#1b1826');
          }
        }
      });
    });

    renderList.push({
      y: player.y,
      draw: () => {
        window.PixelSprites.drawTeacher(ctx, player.x, player.y, player.dir, player.frame, player.moving);
        if (state.teacherName) {
          ctx.font = 'bold 8px sans-serif';
          ctx.textAlign = 'center';
          const tag = `${state.teacherName} Ma'am`;
          const w = ctx.measureText(tag).width + 8;
          px(ctx, player.x - w / 2, player.y - 40, w, 11, 'rgba(18, 21, 36, 0.85)');
          ctx.fillStyle = '#f5df9c';
          ctx.fillText(tag, Math.round(player.x), Math.round(player.y - 32));
        }
      }
    });

    renderList.sort((a, b) => a.y - b.y);
    renderList.forEach((item) => item.draw());

    // Sunlight shafts
    const shaftColor = dayMode === 'afternoon' ? 'rgba(255, 198, 128, 0.11)' : 'rgba(255, 240, 195, 0.09)';
    ctx.fillStyle = shaftColor;
    ctx.beginPath();
    ctx.moveTo(84, 54); ctx.lineTo(158, 54); ctx.lineTo(205, 195); ctx.lineTo(125, 195);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(482, 54); ctx.lineTo(556, 54); ctx.lineTo(585, 185); ctx.lineTo(510, 185);
    ctx.closePath();
    ctx.fill();

    // Floating dust motes
    for (let i = 0; i < 10; i++) {
      const mx = 90 + ((i * 53 + time * 0.012) % 460);
      const my = 70 + ((i * 31 + Math.sin(time * 0.002 + i) * 14) % 190);
      px(ctx, mx, my, 1, 1, 'rgba(255, 244, 210, 0.35)');
    }

    // Speech bubbles during Day 1 chatter
    speechBubbles.forEach((b) => {
      ctx.font = '8px sans-serif';
      const pad = 5;
      const tw = Math.min(165, ctx.measureText(b.text).width + pad * 2);
      const bx = Math.max(60, Math.min(580 - tw, Math.round(b.x - tw / 2)));
      const by = Math.round(b.y - 14);
      px(ctx, bx, by, tw, 14, 'rgba(20, 23, 40, 0.94)');
      ctx.strokeStyle = '#e4bc5a';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, tw - 1, 13);
      ctx.fillStyle = '#f4eedf';
      ctx.textAlign = 'left';
      ctx.fillText(b.text, bx + pad, by + 10, tw - pad * 2);
    });

    renderAtmosphere(ctx, [
      { x: 320, y: 288, r: 78, c: 'rgba(255, 210, 130, 0.22)' },
      { x: player.x, y: player.y - 12, r: 58, c: 'rgba(255, 216, 148, 0.16)' }
    ]);
  }

  // ---- Scene 2: Teachers' Lounge ----
  function renderTeachersLounge(ctx, time, state) {
    px(ctx, 0, 0, VIEW_W, VIEW_H, '#12131f');

    // Warm dark wood floor & woven lounge carpet
    drawWoodFloor(ctx, 76, 62, 488, 246, true);
    px(ctx, 180, 130, 280, 130, '#4f3548');
    px(ctx, 188, 138, 264, 114, '#634359');
    ctx.strokeStyle = '#c49b56';
    ctx.lineWidth = 1;
    ctx.strokeRect(184.5, 134.5, 271, 121);

    // Walls
    px(ctx, 76, 16, 488, 46, '#2b2d42');
    px(ctx, 76, 58, 488, 4, '#453f59');
    px(ctx, 68, 16, 8, 296, '#1f2030');
    px(ctx, 564, 16, 8, 296, '#1f2030');
    px(ctx, 68, 304, 504, 8, '#1f2030');

    // Evening window
    drawWindow(ctx, 430, 22, 'dusk');

    // Bookshelves along top wall
    for (let bx = 100; bx <= 200; bx += 48) {
      px(ctx, bx, 20, 42, 38, '#4a3122');
      px(ctx, bx + 3, 24, 36, 12, '#241812');
      px(ctx, bx + 3, 40, 36, 12, '#241812');
      const bookCols = ['#c25c5c', '#5e88b8', '#62a37a', '#d4a656'];
      for (let i = 0; i < 5; i++) {
        px(ctx, bx + 5 + i * 6, 26, 4, 10, bookCols[i % 4]);
        px(ctx, bx + 6 + i * 6, 42, 4, 10, bookCols[(i + 2) % 4]);
      }
    }

    // Sign: TEACHERS' LOUNGE
    px(ctx, 270, 24, 120, 20, '#181b2c');
    ctx.strokeStyle = '#e4bc5a';
    ctx.strokeRect(270.5, 24.5, 119, 19);
    ctx.fillStyle = '#f5df9c';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("TEACHERS' LOUNGE", 330, 37);

    // Lounge sofa & coffee table on left
    px(ctx, 102, 160, 26, 76, '#5c3c4c');
    px(ctx, 108, 166, 18, 64, '#7a5065');
    px(ctx, 146, 182, 24, 36, '#5c3d28');
    px(ctx, 152, 190, 10, 12, '#e6dcc8'); // stack of papers

    // Ma'am's desk on right with warm lamp, mug & glowing phone
    px(ctx, 366, 148, 96, 44, '#4e3322');
    px(ctx, 369, 151, 90, 36, '#8c5c3a');
    // Grading notebooks
    px(ctx, 380, 160, 22, 16, '#f4eedf');
    px(ctx, 384, 164, 14, 2, '#96a2b8');
    px(ctx, 384, 169, 10, 2, '#96a2b8');
    // Steaming mug
    px(ctx, 414, 164, 8, 8, '#ebe3d3');
    const steam = Math.round(Math.sin(time * 0.006) * 2);
    px(ctx, 417 + steam, 156, 2, 4, 'rgba(255,255,255,0.45)');
    // Glowing smartphone on desk
    const phoneGlow = 0.5 + 0.5 * Math.sin(time * 0.01);
    px(ctx, 434, 164, 10, 15, '#141724');
    px(ctx, 435, 166, 8, 11, cutsceneState.loungePhoneBuzz ? `rgba(110, 231, 183, ${0.5 + phoneGlow * 0.5})` : '#4d658a');
    // Desk lamp
    px(ctx, 444, 150, 10, 10, '#e8be5a');
    px(ctx, 448, 160, 2, 6, '#705832');

    window.PixelSprites.drawPlant(ctx, 524, 68);
    window.PixelSprites.drawPlant(ctx, 90, 68);

    // Ma'am standing quietly by her desk
    window.PixelSprites.drawTeacher(ctx, 408, 212, 'up', 0, false);
    if (state.teacherName) {
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f5df9c';
      ctx.fillText(`${state.teacherName} Ma'am`, 408, 174);
    }

    renderAtmosphere(ctx, [
      { x: 448, y: 156, r: 120, c: 'rgba(255, 204, 118, 0.30)' },
      { x: 465, y: 55, r: 90, c: 'rgba(235, 155, 108, 0.16)' }
    ]);
  }

  // ---- Scene 3: HIRL Lab with Renowned Jahid Sir ----
  function renderHirlLab(ctx, time) {
    px(ctx, 0, 0, VIEW_W, VIEW_H, '#0f121e');

    // Clean slate lab tile floor
    px(ctx, 64, 58, 512, 250, '#2a3142');
    for (let tx = 64; tx < 576; tx += 24) {
      for (let ty = 58; ty < 308; ty += 24) {
        if (((tx / 24) + (ty / 24)) % 2 === 0) {
          px(ctx, tx, ty, 24, 24, '#30384c');
        }
      }
    }

    // Walls
    px(ctx, 64, 14, 512, 44, '#d8dde8');
    px(ctx, 64, 54, 512, 4, '#9ea8bd');
    px(ctx, 56, 14, 8, 298, '#232838');
    px(ctx, 576, 14, 8, 298, '#232838');
    px(ctx, 56, 304, 232, 8, '#232838');
    px(ctx, 352, 304, 232, 8, '#232838');

    // "HIRL LAB" banner sign on back wall
    px(ctx, 100, 22, 130, 22, '#161a2b');
    ctx.strokeStyle = '#e4bc5a';
    ctx.strokeRect(100.5, 22.5, 129, 21);
    ctx.fillStyle = '#f5df9c';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIRL RESEARCH LAB', 165, 36);

    // Research whiteboard on wall
    px(ctx, 258, 16, 150, 34, '#eef2f7');
    ctx.strokeStyle = '#58627a';
    ctx.strokeRect(258.5, 16.5, 149, 33);
    // Graph nodes & edges on whiteboard
    px(ctx, 276, 26, 4, 4, '#4c72b0');
    px(ctx, 304, 22, 4, 4, '#c44e52');
    px(ctx, 304, 34, 4, 4, '#55a868');
    px(ctx, 334, 28, 4, 4, '#4c72b0');
    ctx.strokeStyle = '#4c72b0';
    ctx.beginPath();
    ctx.moveTo(278, 28); ctx.lineTo(306, 24); ctx.lineTo(336, 30);
    ctx.moveTo(278, 28); ctx.lineTo(306, 36); ctx.lineTo(336, 30);
    ctx.stroke();
    px(ctx, 352, 24, 44, 2, '#58627a');
    px(ctx, 352, 30, 36, 2, '#8b95ad');
    px(ctx, 352, 36, 40, 2, '#55a868');

    // Server rack on top right
    px(ctx, 494, 24, 44, 54, '#1c2030');
    px(ctx, 498, 28, 36, 46, '#272c40');
    for (let sy = 32; sy < 70; sy += 8) {
      px(ctx, 502, sy, 28, 4, '#141722');
      const blink = Math.sin(time * 0.008 + sy) > 0;
      px(ctx, 524, sy + 1, 2, 2, blink ? '#6ee7b7' : '#e4bc5a');
    }

    window.PixelSprites.drawPlant(ctx, 78, 62);
    window.PixelSprites.drawPlant(ctx, 546, 62);

    // Central Research Table + Monitors + Research Paper Drafts
    px(ctx, 220, 142, 200, 46, '#4f3524');
    px(ctx, 224, 145, 192, 38, '#8c5e3c');
    // Monitor 1 (student workstation)
    px(ctx, 256, 146, 34, 20, '#181c2b');
    px(ctx, 259, 148, 28, 14, '#7ec8e3');
    px(ctx, 261, 151, 16, 2, '#181c2b');
    px(ctx, 261, 155, 22, 2, '#181c2b');
    px(ctx, 270, 166, 6, 4, '#3c445c');
    // Research paper sheets on desk
    px(ctx, 304, 156, 24, 18, '#f7f3e8');
    px(ctx, 307, 160, 16, 2, '#7d8aa6');
    px(ctx, 307, 164, 18, 2, '#7d8aa6');
    px(ctx, 307, 168, 12, 2, '#c44e52');
    // Monitor 2 (Jahid Sir's side)
    px(ctx, 356, 146, 34, 20, '#181c2b');
    px(ctx, 359, 148, 28, 14, '#9fe3b4');
    px(ctx, 370, 166, 6, 4, '#3c445c');
    // Desk lamp
    px(ctx, 336, 144, 10, 8, '#e8be5a');

    // Renowned Jahid Sir standing beside research desk
    window.PixelSprites.drawJahidSir(ctx, 374, 134, 'down');
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    px(ctx, 346, 94, 56, 11, 'rgba(18, 21, 36, 0.88)');
    ctx.fillStyle = '#f5df9c';
    ctx.fillText('Jahid Sir', 374, 102);

    // Suvo walking in and working on the research paper under Jahid Sir
    window.PixelSprites.drawSuvo(
      ctx,
      cutsceneState.hirlStudentX,
      cutsceneState.hirlStudentY,
      'up',
      !cutsceneState.hirlStudentSitting,
      Math.floor(time / 140) % 4,
      null,
      false
    );
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    px(ctx, cutsceneState.hirlStudentX - 18, cutsceneState.hirlStudentY - 36, 36, 11, 'rgba(18, 21, 36, 0.88)');
    ctx.fillStyle = '#f5df9c';
    ctx.fillText('Suvo', Math.round(cutsceneState.hirlStudentX), Math.round(cutsceneState.hirlStudentY - 28));

    renderAtmosphere(ctx, [
      { x: 340, y: 150, r: 120, c: 'rgba(255, 214, 138, 0.25)' },
      { x: 273, y: 155, r: 70, c: 'rgba(126, 200, 227, 0.16)' }
    ]);
  }

  // ---- Scene 4: Suvo Writing the Letter in a Quiet Study Room ----
  function renderWritingDesk(ctx, time) {
    px(ctx, 0, 0, VIEW_W, VIEW_H, '#10111c');

    // Cozy study room floor & woven rug (matching world pixel scale)
    drawWoodFloor(ctx, 130, 88, 380, 196, true);
    px(ctx, 210, 148, 220, 112, '#3d2e47');
    px(ctx, 218, 156, 204, 96, '#4f3a59');
    ctx.strokeStyle = '#c49b56';
    ctx.lineWidth = 1;
    ctx.strokeRect(214.5, 152.5, 211, 103);

    // Walls
    px(ctx, 130, 42, 380, 46, '#26283b');
    px(ctx, 130, 84, 380, 4, '#413b54');
    px(ctx, 122, 42, 8, 248, '#1b1d2b');
    px(ctx, 510, 42, 8, 248, '#1b1d2b');
    px(ctx, 122, 284, 396, 8, '#1b1d2b');

    // Evening window & bookshelf on back wall
    drawWindow(ctx, 388, 48, 'dusk');
    for (let bx = 154; bx <= 206; bx += 52) {
      px(ctx, bx, 46, 44, 38, '#4a3122');
      px(ctx, bx + 3, 50, 38, 12, '#241812');
      px(ctx, bx + 3, 66, 38, 12, '#241812');
      const cols = ['#c25c5c', '#5e88b8', '#62a37a', '#d4a656'];
      for (let i = 0; i < 5; i++) {
        px(ctx, bx + 6 + i * 6, 52, 4, 10, cols[i % 4]);
        px(ctx, bx + 7 + i * 6, 68, 4, 10, cols[(i + 2) % 4]);
      }
    }

    // Potted plant in corner
    window.PixelSprites.drawPlant(ctx, 144, 92);

    // Normal-sized oak study desk in center of room
    px(ctx, 248, 174, 144, 4, 'rgba(10, 8, 18, 0.35)');
    px(ctx, 246, 134, 148, 40, '#4a2f1d');
    px(ctx, 248, 136, 144, 34, '#8c5c3a');
    px(ctx, 250, 136, 140, 3, '#a6714b');

    // Warm desk lamp on left side of desk
    px(ctx, 260, 138, 12, 10, '#e4bc5a');
    px(ctx, 265, 148, 2, 6, '#6e5630');

    // Normal-sized sheet of cream paper right in front of Suvo
    px(ctx, 298, 148, 28, 18, '#f7f1e3');
    const p = cutsceneState.writingProgress;
    const inkLines = Math.min(4, Math.floor(p * 5));
    for (let i = 0; i < inkLines; i++) {
      const col = i === 2 ? '#c43b48' : '#63564f';
      px(ctx, 302, 152 + i * 3, i === 2 ? 16 : 20, 1, col);
    }

    // Coffee mug on right side of desk
    px(ctx, 366, 148, 8, 8, '#ebe3d3');
    const steam = Math.round(Math.sin(time * 0.006) * 1.5);
    px(ctx, 369 + steam, 141, 2, 3, 'rgba(255,255,255,0.45)');

    // Chair & Suvo seated naturally right at the desk writing
    px(ctx, 302, 184, 20, 8, '#593922');
    const writeOffset = Math.round(Math.sin(time * 0.014) * 1);
    window.PixelSprites.drawSuvo(ctx, 312, 192, 'up', false, 0, writeOffset, true);

    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    px(ctx, 294, 198, 36, 11, 'rgba(18, 21, 36, 0.85)');
    ctx.fillStyle = '#f5df9c';
    ctx.fillText('Suvo', 312, 206);

    // Floating dust motes in lamplight
    for (let i = 0; i < 10; i++) {
      const mx = 180 + ((i * 39 + time * 0.01) % 260);
      const my = 96 + ((i * 27 + Math.sin(time * 0.002 + i) * 10) % 140);
      px(ctx, mx, my, 1, 1, 'rgba(255, 232, 180, 0.35)');
    }

    renderAtmosphere(ctx, [
      { x: 266, y: 144, r: 120, c: 'rgba(255, 202, 118, 0.32)' },
      { x: 312, y: 162, r: 78, c: 'rgba(255, 224, 165, 0.16)' }
    ]);
  }

  function render(ctx, time, state) {
    ctx.save();
    ctx.translate(0, -Math.round(camera.y));

    if (sceneMode === 'lounge') {
      renderTeachersLounge(ctx, time, state);
    } else if (sceneMode === 'hirl_lab') {
      renderHirlLab(ctx, time);
    } else if (sceneMode === 'writing_desk') {
      renderWritingDesk(ctx, time);
    } else {
      renderClassroom(ctx, time, state);
    }

    // Shared particles (hearts, confetti, lab sparkles)
    particles.forEach((p) => {
      if (p.kind === 'heart') {
        const hx = Math.round(p.x);
        const hy = Math.round(p.y);
        ctx.fillStyle = '#ff6d9c';
        ctx.fillRect(hx - 2, hy, 2, 2);
        ctx.fillRect(hx + 1, hy, 2, 2);
        ctx.fillRect(hx - 3, hy + 1, 7, 2);
        ctx.fillRect(hx - 2, hy + 3, 5, 1);
        ctx.fillRect(hx - 1, hy + 4, 3, 1);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
    });

    ctx.restore();
  }

  return {
    WORLD_W,
    WORLD_H,
    VIEW_W,
    VIEW_H,
    player,
    camera,
    students,
    cutsceneState,
    initStudents,
    sitAllStudents,
    setStudentState,
    cheerAll,
    spawnHearts,
    spawnConfetti,
    movePlayer,
    getNearestInteractable,
    update,
    render,
    setScene: (mode) => {
      sceneMode = mode;
      camera.y = mode === 'classroom' ? 40 : 0;
      if (mode === 'hirl_lab') {
        cutsceneState.hirlStudentX = 320;
        cutsceneState.hirlStudentY = 304;
        cutsceneState.hirlStudentSitting = false;
        cutsceneState.hirlProgress = 0;
      } else if (mode === 'writing_desk') {
        cutsceneState.writingProgress = 0;
      }
    },
    setChalkboard: (m) => { chalkboardMode = m; },
    setDayMode: (m) => { dayMode = m; },
    setPlayerPos: (x, y, dir = 'up') => {
      player.x = x;
      player.y = y;
      player.dir = dir;
      player.targetX = null;
      player.targetY = null;
    }
  };
})();
