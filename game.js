/* ==========================================
   GAME.JS — Snake Neon Game Logic
   ========================================== */

(function () {
  'use strict';

  // ── Canvas Setup ──────────────────────────────────────────────────
  const canvas  = document.getElementById('gameCanvas');
  const ctx     = canvas.getContext('2d');
  const COLS    = 20;
  const ROWS    = 20;
  const CELL    = canvas.width / COLS;  // 24px per cell on 480 canvas

  // ── Game State ────────────────────────────────────────────────────
  let snake, direction, nextDir, food, bonusFood;
  let score, level, gameLoop;
  let isRunning = false;
  let isPaused  = false;
  let speed     = 100;    // ms per tick
  let baseSpeed = 100;
  let highScore = parseInt(localStorage.getItem('snakeNeonHS') || '0', 10);

  // ── DOM References ────────────────────────────────────────────────
  const scoreDisplay     = document.getElementById('scoreDisplay');
  const levelDisplay     = document.getElementById('levelDisplay');
  const lengthDisplay    = document.getElementById('lengthDisplay');
  const highScoreDisplay = document.getElementById('highScoreDisplay');
  const finalScoreEl     = document.getElementById('finalScore');
  const newHighScorePanel= document.getElementById('newHighScorePanel');

  const startScreen   = document.getElementById('startScreen');
  const pauseScreen   = document.getElementById('pauseScreen');
  const gameOverScreen= document.getElementById('gameOverScreen');

  const startBtn          = document.getElementById('startBtn');
  const resumeBtn         = document.getElementById('resumeBtn');
  const restartFromPause  = document.getElementById('restartFromPauseBtn');
  const playAgainBtn      = document.getElementById('playAgainBtn');
  const mainMenuBtn       = document.getElementById('mainMenuBtn');
  const mobilePause       = document.getElementById('mobilePause');

  // Difficulty buttons
  const diffBtns = document.querySelectorAll('.diff-btn');
  diffBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      diffBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      baseSpeed = parseInt(btn.dataset.speed, 10);
      speed     = baseSpeed;
    });
  });

  // ── High Score Init ───────────────────────────────────────────────
  highScoreDisplay.textContent = highScore;

  // ── Background Particles ──────────────────────────────────────────
  (function spawnParticles() {
    const container = document.getElementById('bgParticles');
    const colors = ['#00ff88', '#00e5ff', '#bf00ff', '#ff006e'];
    for (let i = 0; i < 25; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = Math.random() * 4 + 1;
      p.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}vw;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        box-shadow: 0 0 ${size * 3}px currentColor;
        animation-duration: ${Math.random() * 12 + 8}s;
        animation-delay: ${Math.random() * 8}s;
      `;
      container.appendChild(p);
    }
  })();

  // ── Init Game ─────────────────────────────────────────────────────
  function initGame() {
    snake     = [{ x: 10, y: 10 }];
    direction = { x: 1, y: 0 };
    nextDir   = { x: 1, y: 0 };
    score     = 0;
    level     = 1;
    speed     = baseSpeed;
    bonusFood = null;
    placeFood();
    updateHUD();
  }

  // ── Place Food ────────────────────────────────────────────────────
  function placeFood() {
    do {
      food = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS),
        pulse: 0
      };
    } while (snake.some(s => s.x === food.x && s.y === food.y));
  }

  function placeBonusFood() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS),
        ttl: 80,   // ticks before disappearing
        pulse: 0
      };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y) ||
             (food && pos.x === food.x && pos.y === food.y));
    bonusFood = pos;
  }

  // ── Game Tick ─────────────────────────────────────────────────────
  function tick() {
    direction = { ...nextDir };

    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y
    };

    // Wall collision
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
      endGame(); return;
    }

    // Self collision
    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      endGame(); return;
    }

    snake.unshift(head);

    let ate = false;

    // Regular food
    if (head.x === food.x && head.y === food.y) {
      score  += 10 * level;
      ate     = true;
      spawnParticlesBurst(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, '#00ff88');
      placeFood();
      bumpScoreUI();

      // Bonus food chance
      if (!bonusFood && Math.random() < 0.3) {
        placeBonusFood();
      }

      // Level up every 5 foods
      if (snake.length % 5 === 0) {
        level++;
        speed = Math.max(baseSpeed - (level - 1) * 8, 50);
        restartLoop();
      }
    }

    // Bonus food
    if (bonusFood) {
      bonusFood.ttl--;
      if (head.x === bonusFood.x && head.y === bonusFood.y) {
        score += 50 * level;
        spawnParticlesBurst(bonusFood.x * CELL + CELL / 2, bonusFood.y * CELL + CELL / 2, '#ffd700');
        bonusFood = null;
        bumpScoreUI();
        ate = true;
      } else if (bonusFood.ttl <= 0) {
        bonusFood = null;
      }
    }

    if (!ate) snake.pop();

    updateHUD();
    draw();
  }

  // ── Draw ──────────────────────────────────────────────────────────
  function draw() {
    // Clear
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.025)';
    ctx.lineWidth   = 0.5;
    for (let i = 0; i <= COLS; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, canvas.height);
      ctx.stroke();
    }
    for (let j = 0; j <= ROWS; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * CELL);
      ctx.lineTo(canvas.width, j * CELL);
      ctx.stroke();
    }

    // Draw snake
    snake.forEach((seg, i) => {
      const ratio  = i / snake.length;
      const alpha  = 1 - ratio * 0.5;
      const radius = i === 0 ? 7 : 5;

      ctx.save();
      ctx.globalAlpha = alpha;

      if (i === 0) {
        // Head — bright neon green
        ctx.shadowBlur  = 20;
        ctx.shadowColor = '#00ff88';
        drawRoundRect(ctx, seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2, radius);
        const grad = ctx.createLinearGradient(seg.x * CELL, seg.y * CELL, seg.x * CELL + CELL, seg.y * CELL + CELL);
        grad.addColorStop(0, '#00ff88');
        grad.addColorStop(1, '#00e5ff');
        ctx.fillStyle = grad;
        ctx.fill();

        // Eyes
        ctx.shadowBlur  = 0;
        ctx.fillStyle   = '#050810';
        const ex = seg.x * CELL + (direction.x >= 0 ? CELL * 0.65 : CELL * 0.2);
        const ey = seg.y * CELL + (direction.y >= 0 ? CELL * 0.3  : CELL * 0.65);
        ctx.beginPath();
        ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
        ctx.fill();

      } else {
        // Body — gradient from cyan to purple
        const t = i / snake.length;
        const r1 = Math.round(0  + t * 191);
        const g1 = Math.round(229 - t * 229);
        const b1 = Math.round(255 - t * 255 + t * 255);
        ctx.shadowBlur  = 8;
        ctx.shadowColor = `rgb(${r1},${g1},${255})`;
        drawRoundRect(ctx, seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4, 4);
        ctx.fillStyle   = `rgba(${r1}, ${g1}, 255, 0.9)`;
        ctx.fill();
      }

      ctx.restore();
    });

    // Draw regular food
    if (food) {
      food.pulse = (food.pulse || 0) + 0.08;
      const glow = Math.abs(Math.sin(food.pulse)) * 15 + 5;
      ctx.save();
      ctx.shadowBlur  = glow;
      ctx.shadowColor = '#ff006e';

      const fx = food.x * CELL + CELL / 2;
      const fy = food.y * CELL + CELL / 2;
      const fr = CELL / 2 - 3 + Math.sin(food.pulse) * 1.5;

      const grad = ctx.createRadialGradient(fx, fy, 0, fx, fy, fr);
      grad.addColorStop(0, '#ff006e');
      grad.addColorStop(1, '#ff6d00');

      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Apple stem
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth   = 1.5;
      ctx.beginPath();
      ctx.moveTo(fx, fy - fr);
      ctx.lineTo(fx + 3, fy - fr - 4);
      ctx.stroke();

      ctx.restore();
    }

    // Draw bonus food
    if (bonusFood) {
      bonusFood.pulse = (bonusFood.pulse || 0) + 0.12;
      const alpha = bonusFood.ttl < 20 ? bonusFood.ttl / 20 : 1;
      const glow  = Math.abs(Math.sin(bonusFood.pulse)) * 20 + 10;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowBlur  = glow;
      ctx.shadowColor = '#ffd700';

      const bx = bonusFood.x * CELL + CELL / 2;
      const by = bonusFood.y * CELL + CELL / 2;
      const br = CELL / 2 - 2;

      // Star shape for bonus
      ctx.fillStyle = '#ffd700';
      drawStar(ctx, bx, by, 5, br, br * 0.5);
      ctx.fill();
      ctx.restore();
    }
  }

  // ── Canvas Particle Burst ─────────────────────────────────────────
  const canvasParticles = [];

  function spawnParticlesBurst(x, y, color) {
    for (let i = 0; i < 8; i++) {
      canvasParticles.push({
        x, y, color,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        life: 1, decay: 0.05 + Math.random() * 0.04
      });
    }
  }

  function drawCanvasParticles() {
    for (let i = canvasParticles.length - 1; i >= 0; i--) {
      const p = canvasParticles[i];
      p.x    += p.vx;
      p.y    += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) { canvasParticles.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle   = p.color;
      ctx.shadowBlur  = 6;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ── Helpers ───────────────────────────────────────────────────────
  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
  }

  // ── HUD Update ────────────────────────────────────────────────────
  function updateHUD() {
    scoreDisplay.textContent  = score;
    levelDisplay.textContent  = level;
    lengthDisplay.textContent = snake.length;
  }

  function bumpScoreUI() {
    scoreDisplay.classList.remove('score-bump');
    void scoreDisplay.offsetWidth;
    scoreDisplay.classList.add('score-bump');
    setTimeout(() => scoreDisplay.classList.remove('score-bump'), 300);
  }

  // ── Loop Control ──────────────────────────────────────────────────
  function startLoop() {
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(() => {
      tick();
      drawCanvasParticles();
    }, speed);
  }

  function restartLoop() {
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(() => {
      tick();
      drawCanvasParticles();
    }, speed);
  }

  function stopLoop() {
    if (gameLoop) { clearInterval(gameLoop); gameLoop = null; }
  }

  // ── Screen Management ─────────────────────────────────────────────
  function showScreen(screen) {
    [startScreen, pauseScreen, gameOverScreen].forEach(s => s.classList.add('hidden'));
    if (screen) screen.classList.remove('hidden');
  }

  // ── Game Flow ─────────────────────────────────────────────────────
  function startGame() {
    initGame();
    showScreen(null);
    isRunning = true;
    isPaused  = false;
    startLoop();
    draw();
  }

  function pauseGame() {
    if (!isRunning) return;
    isPaused = true;
    stopLoop();
    showScreen(pauseScreen);
  }

  function resumeGame() {
    if (!isPaused) return;
    isPaused = false;
    showScreen(null);
    startLoop();
  }

  function endGame() {
    isRunning = false;
    stopLoop();

    finalScoreEl.textContent = score;

    if (score > highScore) {
      highScore = score;
      localStorage.setItem('snakeNeonHS', highScore);
      highScoreDisplay.textContent = highScore;
      newHighScorePanel.style.display = 'flex';
    } else {
      newHighScorePanel.style.display = 'none';
    }

    showScreen(gameOverScreen);
    drawDeathFrame();
  }

  function drawDeathFrame() {
    // Flash red before showing game over
    ctx.save();
    ctx.fillStyle = 'rgba(255, 0, 80, 0.25)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  // ── Input: Keyboard ───────────────────────────────────────────────
  const KEY_MAP = {
    ArrowUp:    { x: 0, y: -1 }, w: { x: 0, y: -1 }, W: { x: 0, y: -1 },
    ArrowDown:  { x: 0, y:  1 }, s: { x: 0, y:  1 }, S: { x: 0, y:  1 },
    ArrowLeft:  { x:-1, y:  0 }, a: { x:-1, y:  0 }, A: { x:-1, y:  0 },
    ArrowRight: { x: 1, y:  0 }, d: { x: 1, y:  0 }, D: { x: 1, y:  0 },
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Escape') {
      e.preventDefault();
      if (!isRunning && !isPaused) return;
      isPaused ? resumeGame() : pauseGame();
      return;
    }

    if (!isRunning || isPaused) return;

    const dir = KEY_MAP[e.key];
    if (!dir) return;
    e.preventDefault();

    // Prevent 180° reversal
    if (dir.x !== -direction.x || dir.y !== -direction.y) {
      nextDir = dir;
    }
  });

  // ── Input: Mobile Buttons ─────────────────────────────────────────
  function setMobileDir(dir) {
    if (!isRunning || isPaused) return;
    if (dir.x !== -direction.x || dir.y !== -direction.y) {
      nextDir = dir;
    }
  }

  document.getElementById('mobileUp').addEventListener('click',    () => setMobileDir({ x: 0, y:-1 }));
  document.getElementById('mobileDown').addEventListener('click',  () => setMobileDir({ x: 0, y: 1 }));
  document.getElementById('mobileLeft').addEventListener('click',  () => setMobileDir({ x:-1, y: 0 }));
  document.getElementById('mobileRight').addEventListener('click', () => setMobileDir({ x: 1, y: 0 }));
  mobilePause.addEventListener('click', () => isPaused ? resumeGame() : pauseGame());

  // Touch swipe support
  let touchStartX = 0, touchStartY = 0;
  canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    e.preventDefault();
  }, { passive: false });

  canvas.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      setMobileDir(dx > 0 ? { x: 1, y: 0 } : { x:-1, y: 0 });
    } else {
      setMobileDir(dy > 0 ? { x: 0, y: 1 } : { x: 0, y:-1 });
    }
    e.preventDefault();
  }, { passive: false });

  // ── Button Events ─────────────────────────────────────────────────
  startBtn.addEventListener('click',         startGame);
  resumeBtn.addEventListener('click',        resumeGame);
  restartFromPause.addEventListener('click', startGame);
  playAgainBtn.addEventListener('click',     startGame);
  mainMenuBtn.addEventListener('click',      () => {
    stopLoop();
    isRunning = false;
    isPaused  = false;
    showScreen(startScreen);
    // Draw a cool idle frame
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawIdleGrid();
  });

  // ── Idle Animation (on start screen) ─────────────────────────────
  let idleFrame = 0;
  function drawIdleGrid() {
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(0,255,136,0.04)';
    ctx.lineWidth   = 0.5;
    for (let i = 0; i <= COLS; i++) {
      ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, canvas.height); ctx.stroke();
    }
    for (let j = 0; j <= ROWS; j++) {
      ctx.beginPath(); ctx.moveTo(0, j * CELL); ctx.lineTo(canvas.width, j * CELL); ctx.stroke();
    }

    // Animated snake demo
    idleFrame++;
    const t     = idleFrame / 40;
    const cx    = canvas.width / 2;
    const cy    = canvas.height / 2;
    const r     = 120;
    const count = 12;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + t;
      const x     = cx + Math.cos(angle) * r - CELL / 2;
      const y     = cy + Math.sin(angle) * r - CELL / 2;
      const alpha = 1 - i / count;

      ctx.save();
      ctx.globalAlpha = alpha * 0.8;
      ctx.shadowBlur  = 12;
      ctx.shadowColor = i === 0 ? '#00ff88' : '#00e5ff';
      drawRoundRect(ctx, x, y, CELL - 2, CELL - 2, i === 0 ? 6 : 4);
      ctx.fillStyle = i === 0
        ? '#00ff88'
        : `hsl(${180 + i * 10}, 100%, ${60 - i * 3}%)`;
      ctx.fill();
      ctx.restore();
    }
  }

  let idleAnim;
  function startIdleAnim() {
    idleAnim = requestAnimationFrame(function loop() {
      if (!isRunning && !isPaused) {
        drawIdleGrid();
        idleAnim = requestAnimationFrame(loop);
      }
    });
  }

  // ── Init ──────────────────────────────────────────────────────────
  startIdleAnim();
  highScoreDisplay.textContent = highScore;

})();
