window.PixelSprites = (() => {
  // Preload portrait poses from the uploaded sprite sheet
  const poses = {};
  const poseNames = {
    neutral: 'assets/sprites/pose_0.png',
    welcome: 'assets/sprites/pose_1.png',
    present: 'assets/sprites/pose_2.png',
    kind: 'assets/sprites/pose_3.png',
    thinking: 'assets/sprites/pose_4.png',
    explain: 'assets/sprites/pose_5.png',
    excited: 'assets/sprites/pose_6.png',
    wave: 'assets/sprites/pose_7.png'
  };

  Object.entries(poseNames).forEach(([key, src]) => {
    const img = new Image();
    img.src = src;
    poses[key] = img;
  });

  // Preload student portraits separated by gender (4 male, 4 female)
  const studentPortraits = {
    male: [
      'assets/sprites/student_m0.png',
      'assets/sprites/student_m1.png',
      'assets/sprites/student_m2.png',
      'assets/sprites/student_m3.png'
    ].map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    }),
    female: [
      'assets/sprites/student_f0.png',
      'assets/sprites/student_f1.png',
      'assets/sprites/student_f2.png',
      'assets/sprites/student_f3.png'
    ].map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    })
  };

  function getStudentPortrait(gender = 'any') {
    let pool;
    if (gender === 'male') {
      pool = studentPortraits.male;
    } else if (gender === 'female') {
      pool = studentPortraits.female;
    } else {
      pool = [...studentPortraits.male, ...studentPortraits.female];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // Preload Suvo's dedicated portrait poses
  const suvoPoses = {};
  const suvoPoseNames = {
    neutral: 'assets/sprites/suvo_0.png',
    ask: 'assets/sprites/suvo_1.png',
    point: 'assets/sprites/suvo_2.png',
    think: 'assets/sprites/suvo_3.png',
    excited: 'assets/sprites/suvo_4.png',
    shy: 'assets/sprites/suvo_5.png',
    crossed: 'assets/sprites/suvo_6.png',
    wave: 'assets/sprites/suvo_7.png'
  };

  Object.entries(suvoPoseNames).forEach(([key, src]) => {
    const img = new Image();
    img.src = src;
    suvoPoses[key] = img;
  });

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function shadow(ctx, cx, cy, rx = 7, ry = 3) {
    ctx.fillStyle = 'rgba(12, 10, 20, 0.38)';
    ctx.fillRect(Math.round(cx - rx), Math.round(cy - 1), Math.round(rx * 2), Math.round(ry));
    ctx.fillStyle = 'rgba(12, 10, 20, 0.22)';
    ctx.fillRect(Math.round(cx - rx - 1), Math.round(cy), Math.round(rx * 2 + 2), 1);
  }

  /**
   * 16-bit style detailed Nuzhat Ma'am sprite (~30px tall, anchor at feet center).
   * Matches the warm painterly pixel-RPG style: layered dark brown hair,
   * lavender saree with shaded folds and gold border, pearls, white clutch.
   */
  function drawTeacher(ctx, cx, cy, dir = 'down', frame = 0, moving = false) {
    const x = Math.round(cx - 9);
    const y = Math.round(cy - 28);
    const step = moving ? (frame % 4) : 0;
    const bob = moving && (step === 1 || step === 3) ? -1 : 0;
    const footL = moving && step === 1 ? -1 : 0;
    const footR = moving && step === 3 ? -1 : 0;

    shadow(ctx, cx, cy, 7, 3);

    // Shoes
    px(ctx, x + 5, y + 26 + footL, 3, 2, '#d8c3a5');
    px(ctx, x + 10, y + 26 + footR, 3, 2, '#d8c3a5');

    // Saree lower drape (rich shaded lavender + gold border)
    px(ctx, x + 4, y + 17 + bob, 10, 9, '#7d5aa8');
    px(ctx, x + 5, y + 17 + bob, 8, 8, '#a682d6');
    px(ctx, x + 6, y + 18 + bob, 3, 6, '#b998e6');
    px(ctx, x + 4, y + 25 + bob, 10, 1, '#e8be5a'); // gold hem
    px(ctx, x + 4, y + 24 + bob, 10, 1, '#c4963c');

    // Torso / Blouse + Pallu
    px(ctx, x + 4, y + 11 + bob, 10, 7, '#9f79cf');
    if (dir === 'down') {
      px(ctx, x + 5, y + 11 + bob, 8, 6, '#b894e6');
      // Diagonal pallu with gold trim
      px(ctx, x + 5, y + 12 + bob, 2, 2, '#e8be5a');
      px(ctx, x + 7, y + 14 + bob, 2, 2, '#e8be5a');
      px(ctx, x + 9, y + 16 + bob, 2, 3, '#e8be5a');
      // Pearl necklace
      px(ctx, x + 7, y + 11 + bob, 4, 1, '#fffaf0');
      // Arms & white clutch
      px(ctx, x + 2, y + 12 + bob, 2, 5, '#d79867');
      px(ctx, x + 14, y + 12 + bob, 2, 5, '#d79867');
      px(ctx, x + 6, y + 16 + bob, 6, 3, '#eef1f7');
      px(ctx, x + 7, y + 16 + bob, 4, 1, '#bfc8d6');
    } else if (dir === 'up') {
      px(ctx, x + 5, y + 11 + bob, 5, 11, '#c4a3ef');
      px(ctx, x + 5, y + 11 + bob, 1, 11, '#e8be5a');
      px(ctx, x + 9, y + 11 + bob, 1, 11, '#e8be5a');
      px(ctx, x + 2, y + 12 + bob, 2, 5, '#d79867');
      px(ctx, x + 14, y + 12 + bob, 2, 5, '#d79867');
    } else if (dir === 'left') {
      px(ctx, x + 5, y + 11 + bob, 7, 7, '#b894e6');
      px(ctx, x + 6, y + 11 + bob, 1, 11, '#e8be5a');
      px(ctx, x + 3, y + 14 + bob, 3, 3, '#eef1f7');
    } else if (dir === 'right') {
      px(ctx, x + 6, y + 11 + bob, 7, 7, '#b894e6');
      px(ctx, x + 11, y + 11 + bob, 1, 11, '#e8be5a');
      px(ctx, x + 12, y + 14 + bob, 3, 3, '#eef1f7');
    }

    // Head & layered hair
    const hy = y + 1 + bob;
    px(ctx, x + 4, hy + 1, 10, 10, '#362118'); // dark outline hair
    px(ctx, x + 5, hy, 8, 2, '#4b2f23');
    px(ctx, x + 6, hy + 1, 5, 1, '#684433'); // warm sheen

    if (dir === 'down') {
      px(ctx, x + 5, hy + 4, 8, 6, '#e0a272'); // face
      px(ctx, x + 4, hy + 2, 2, 8, '#362118');
      px(ctx, x + 12, hy + 2, 2, 8, '#362118');
      px(ctx, x + 6, hy + 6, 2, 2, '#241612'); // left eye
      px(ctx, x + 10, hy + 6, 2, 2, '#241612'); // right eye
      px(ctx, x + 8, hy + 8, 2, 1, '#b46656'); // warm smile
      px(ctx, x + 4, hy + 7, 1, 1, '#fff8eb'); // pearl earrings
      px(ctx, x + 13, hy + 7, 1, 1, '#fff8eb');
    } else if (dir === 'up') {
      px(ctx, x + 4, hy + 1, 10, 10, '#362118');
      px(ctx, x + 6, hy + 3, 6, 5, '#4b2f23');
    } else if (dir === 'left') {
      px(ctx, x + 4, hy + 4, 5, 6, '#e0a272');
      px(ctx, x + 7, hy + 1, 7, 10, '#362118');
      px(ctx, x + 5, hy + 6, 1, 2, '#241612');
      px(ctx, x + 8, hy + 7, 1, 1, '#fff8eb');
    } else if (dir === 'right') {
      px(ctx, x + 9, hy + 4, 5, 6, '#e0a272');
      px(ctx, x + 4, hy + 1, 7, 10, '#362118');
      px(ctx, x + 12, hy + 6, 1, 2, '#241612');
      px(ctx, x + 9, hy + 7, 1, 1, '#fff8eb');
    }
  }

  /**
   * 16-bit style student sprite (~26px tall).
   */
  function drawStudent(ctx, student, time) {
    const { x, y, shirt, hair, skin, hijab, sitting, chatting, handRaised, cheering, dir = 'up', moving = false, frame = 0 } = student;
    const bounce = chatting ? Math.round(Math.sin(time * 0.008 + x) * 0.7) :
                   cheering ? Math.round(Math.abs(Math.sin(time * 0.014 + x)) * -2) :
                   (moving && (frame % 2 === 1) ? -1 : 0);

    const sx = Math.round(x - 8);
    const sy = Math.round(y - 23 + bounce);

    if (!sitting) {
      shadow(ctx, x, y, 6, 2.5);
      // Trousers & shoes
      px(ctx, sx + 5, sy + 18, 2, 4, '#2d3347');
      px(ctx, sx + 9, sy + 18, 2, 4, '#2d3347');
      px(ctx, sx + 5, sy + 22, 2, 1, '#181a24');
      px(ctx, sx + 9, sy + 22, 2, 1, '#181a24');
    }

    // Shirt / Torso with shading
    px(ctx, sx + 4, sy + 11, 8, 8, shirt);
    px(ctx, sx + 5, sy + 11, 6, 7, shirt);
    px(ctx, sx + 4, sy + 17, 8, 2, 'rgba(0,0,0,0.2)');

    // Arms
    if (handRaised) {
      px(ctx, sx + 12, sy + 4, 2, 8, skin);
      px(ctx, sx + 12, sy + 10, 2, 3, shirt);
      px(ctx, sx + 2, sy + 12, 2, 5, shirt);
    } else if (cheering) {
      px(ctx, sx + 2, sy + 6, 2, 6, skin);
      px(ctx, sx + 12, sy + 6, 2, 6, skin);
    } else {
      px(ctx, sx + 2, sy + 12, 2, 5, shirt);
      px(ctx, sx + 12, sy + 12, 2, 5, shirt);
      px(ctx, sx + 2, sy + 16, 2, 2, skin);
      px(ctx, sx + 12, sy + 16, 2, 2, skin);
    }

    // Head
    if (hijab) {
      px(ctx, sx + 4, sy + 2, 8, 9, hijab);
      px(ctx, sx + 5, sy + 4, 6, 5, skin);
    } else {
      px(ctx, sx + 4, sy + 2, 8, 8, hair);
      px(ctx, sx + 5, sy + 4, 6, 6, skin);
      px(ctx, sx + 5, sy + 2, 6, 2, hair);
    }

    const showFace = (!sitting && dir !== 'up') || chatting;
    if (showFace) {
      px(ctx, sx + 6, sy + 6, 1, 2, '#241612');
      px(ctx, sx + 9, sy + 6, 1, 2, '#241612');
    } else if (sitting || dir === 'up') {
      if (hijab) {
        px(ctx, sx + 4, sy + 2, 8, 9, hijab);
      } else {
        px(ctx, sx + 4, sy + 2, 8, 8, hair);
      }
    }
  }

  /**
   * Dedicated 16-bit top-down sprite for Suvo (dark navy racing polo with red/gold trim, messy hair).
   */
  function drawSuvo(ctx, cx, cy, dir = 'up', moving = false, frame = 0, writeOffset = null, sitting = false) {
    const bounce = moving && (frame % 2 === 1) ? -1 : 0;
    const sx = Math.round(cx - 8);
    const sy = Math.round(cy - 24 + bounce);

    if (!sitting) {
      shadow(ctx, cx, cy, 6, 2.5);
      px(ctx, sx + 5, sy + 18, 2, 4, '#242b3d');
      px(ctx, sx + 9, sy + 18, 2, 4, '#242b3d');
      px(ctx, sx + 5, sy + 22, 2, 1, '#1a1e29');
      px(ctx, sx + 9, sy + 22, 2, 1, '#1a1e29');
    }

    // Dark navy polo shirt + subtle racing red/gold trim
    px(ctx, sx + 4, sy + 11, 8, 8, '#1f273b');
    px(ctx, sx + 4, sy + 11, 2, 2, '#d14343'); // shoulder red accent
    px(ctx, sx + 10, sy + 11, 2, 2, '#e8be5a'); // shoulder gold accent

    if (writeOffset !== null) {
      // Natural seated writing pose: left hand steady, right hand gently moving pen on paper ahead
      px(ctx, sx + 2, sy + 11, 2, 4, '#1f273b');
      px(ctx, sx + 2, sy + 9, 2, 2, '#cf8e5f');
      px(ctx, sx + 12, sy + 11, 2, 4, '#1f273b');
      px(ctx, sx + 11 + writeOffset, sy + 8, 2, 3, '#cf8e5f');
      px(ctx, sx + 11 + writeOffset, sy + 6, 1, 2, '#e8be5a'); // tiny pen tip
    } else {
      px(ctx, sx + 2, sy + 12, 2, 4, '#1f273b');
      px(ctx, sx + 12, sy + 12, 2, 4, '#1f273b');
      px(ctx, sx + 2, sy + 16, 2, 2, '#cf8e5f');
      px(ctx, sx + 12, sy + 16, 2, 2, '#cf8e5f');
    }

    // Messy dark hair & face
    px(ctx, sx + 4, sy + 2, 8, 8, '#241a17');
    px(ctx, sx + 5, sy + 1, 6, 2, '#241a17');
    if (dir !== 'up') {
      px(ctx, sx + 5, sy + 4, 6, 6, '#cf8e5f');
      px(ctx, sx + 6, sy + 6, 1, 2, '#1f1410');
      px(ctx, sx + 9, sy + 6, 1, 2, '#1f1410');
    }
  }

  /**
   * Renowned Jahid Sir sprite at HIRL Lab (dignified blazer, glasses, neat hair).
   */
  function drawJahidSir(ctx, cx, cy, dir = 'down') {
    const x = Math.round(cx - 9);
    const y = Math.round(cy - 28);
    shadow(ctx, cx, cy, 7, 3);

    // Shoes & trousers
    px(ctx, x + 5, y + 26, 3, 2, '#1a1820');
    px(ctx, x + 10, y + 26, 3, 2, '#1a1820');
    px(ctx, x + 5, y + 19, 3, 7, '#272c3d');
    px(ctx, x + 10, y + 19, 3, 7, '#272c3d');

    // Crisp blazer & collared shirt
    px(ctx, x + 4, y + 11, 10, 9, '#2c3652');
    px(ctx, x + 7, y + 11, 4, 7, '#eef2f7'); // white shirt
    px(ctx, x + 8, y + 12, 2, 5, '#8c3b4a'); // tie
    px(ctx, x + 2, y + 12, 2, 6, '#2c3652');
    px(ctx, x + 14, y + 12, 2, 6, '#2c3652');
    px(ctx, x + 2, y + 17, 2, 2, '#d89a6c');
    px(ctx, x + 14, y + 17, 2, 2, '#d89a6c');

    // Head + glasses
    px(ctx, x + 5, y + 2, 8, 9, '#231d20');
    px(ctx, x + 5, y + 4, 8, 6, '#d89a6c');
    px(ctx, x + 5, y + 1, 8, 3, '#231d20');
    if (dir !== 'up') {
      // Glasses frame & eyes
      px(ctx, x + 5, y + 6, 3, 2, '#1c2030');
      px(ctx, x + 10, y + 6, 3, 2, '#1c2030');
      px(ctx, x + 8, y + 6, 2, 1, '#b8a26a');
      px(ctx, x + 6, y + 6, 1, 1, '#9de0ff');
      px(ctx, x + 11, y + 6, 1, 1, '#9de0ff');
      px(ctx, x + 8, y + 9, 2, 1, '#8c5346');
    }
  }

  function drawDesk(ctx, x, y, hasNotebook = true) {
    // Soft shadow
    px(ctx, x + 2, y + 16, 34, 4, 'rgba(12, 10, 20, 0.28)');
    // Chair behind desk
    px(ctx, x + 10, y + 13, 18, 6, '#4f3524');
    px(ctx, x + 11, y + 13, 16, 3, '#6e4a32');
    // Desk legs
    px(ctx, x + 3, y + 10, 3, 7, '#452d1d');
    px(ctx, x + 32, y + 10, 3, 7, '#452d1d');
    // Warm textured oak desk top
    px(ctx, x, y, 38, 12, '#5c3c26');
    px(ctx, x + 1, y + 1, 36, 9, '#9e6c45');
    px(ctx, x + 2, y + 1, 34, 2, '#b88256');
    px(ctx, x + 2, y + 6, 34, 1, '#8a5b38');

    if (hasNotebook) {
      px(ctx, x + 7, y + 3, 10, 6, '#f2ece0');
      px(ctx, x + 8, y + 4, 8, 1, '#8d9cb8');
      px(ctx, x + 8, y + 6, 5, 1, '#8d9cb8');
      px(ctx, x + 21, y + 4, 4, 1, '#e6b44c');
    }
  }

  function drawPodium(ctx, x, y) {
    px(ctx, x + 2, y + 18, 34, 4, 'rgba(12, 10, 20, 0.32)');
    px(ctx, x, y, 38, 19, '#4a2f1d');
    px(ctx, x + 1, y + 1, 36, 13, '#845534');
    px(ctx, x + 2, y + 1, 34, 3, '#a06a44');
    // Lesson book & chalk box
    px(ctx, x + 6, y + 4, 12, 8, '#f5efe2');
    px(ctx, x + 12, y + 4, 1, 8, '#cfc4b0');
    px(ctx, x + 23, y + 5, 9, 5, '#2b324a');
    px(ctx, x + 25, y + 6, 2, 2, '#ffffff');
    px(ctx, x + 28, y + 6, 2, 2, '#e8be5a');
  }

  function drawChalkboard(ctx, x, y, mode = 'empty', time = 0) {
    px(ctx, x, y, 168, 34, '#4e3220');
    px(ctx, x + 3, y + 3, 162, 28, '#1e3c30');
    px(ctx, x + 5, y + 5, 158, 24, '#24483a');

    // Chalk tray
    px(ctx, x + 16, y + 32, 136, 3, '#6b452b');
    px(ctx, x + 28, y + 31, 8, 2, '#f5f2ea');
    px(ctx, x + 124, y + 31, 9, 2, '#e8be5a');

    if (mode === 'day1') {
      px(ctx, x + 24, y + 10, 62, 2, '#e6f2eb');
      px(ctx, x + 24, y + 16, 40, 2, '#9ec9b5');
    } else if (mode === 'stack') {
      px(ctx, x + 18, y + 7, 36, 2, '#e8be5a');
      px(ctx, x + 18, y + 12, 2, 14, '#e6f2eb');
      px(ctx, x + 44, y + 12, 2, 14, '#e6f2eb');
      px(ctx, x + 18, y + 25, 28, 2, '#e6f2eb');
      px(ctx, x + 21, y + 20, 22, 3, '#b894e6');
      px(ctx, x + 21, y + 16, 22, 3, '#89e0b0');
      const popY = Math.round(Math.sin(time * 0.005) * 1.5);
      px(ctx, x + 21, y + 10 + popY, 22, 3, '#e8be5a');
      px(ctx, x + 64, y + 10, 56, 2, '#e6f2eb');
      px(ctx, x + 64, y + 16, 72, 2, '#9ec9b5');
      px(ctx, x + 64, y + 22, 48, 2, '#e8be5a');
    } else if (mode === 'stack_solved') {
      px(ctx, x + 18, y + 9, 44, 3, '#89e0b0');
      px(ctx, x + 18, y + 15, 22, 3, '#b894e6');
      px(ctx, x + 18, y + 20, 22, 3, '#e8be5a');
      px(ctx, x + 70, y + 10, 68, 2, '#e6f2eb');
      px(ctx, x + 70, y + 16, 54, 2, '#89e0b0');
      px(ctx, x + 70, y + 22, 74, 2, '#e8be5a');
    }
  }

  function drawPlant(ctx, x, y) {
    shadow(ctx, x + 9, y + 16, 7, 2.5);
    px(ctx, x + 4, y + 9, 10, 8, '#9d533c');
    px(ctx, x + 3, y + 8, 12, 2, '#b86449');
    px(ctx, x + 6, y + 2, 6, 6, '#396f48');
    px(ctx, x + 3, y + 4, 4, 4, '#4c8e5d');
    px(ctx, x + 11, y + 4, 4, 4, '#4c8e5d');
    px(ctx, x + 7, y, 4, 3, '#67ab77');
  }

  function drawLampGlow(ctx, x, y, radius, color = 'rgba(255, 204, 118, 0.22)') {
    const grad = ctx.createRadialGradient(x, y, 4, x, y, radius);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(255, 204, 118, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    poses,
    studentPortraits,
    suvoPoses,
    getStudentPortrait,
    drawTeacher,
    drawStudent,
    drawSuvo,
    drawJahidSir,
    drawDesk,
    drawPodium,
    drawChalkboard,
    drawPlant,
    drawLampGlow
  };
})();
