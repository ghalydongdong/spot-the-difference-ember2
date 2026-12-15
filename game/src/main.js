// Spot the Difference, Ember Edition: game shell and interaction.
//
// Two copies of a picture sit side by side; the right-hand copy carries seven
// small alterations. Clicking either copy near an alteration marks it found.
// Three scenes, a start screen, scoring, a hint with cooldown, a win overlay,
// keyboard shortcuts and soft beeps round it out. Adding ?shot=harbor (or
// kitchen / garden / start) stages a frozen frame for screenshots instead of
// starting interactive play. No libraries and no network calls are involved.

import { SCENES, PW, PH } from './scenes.js';

const STAGE_W = 1280;
const STAGE_H = 800;
const PANEL_TOP = 150;
const LEFT_PANEL_X = 40;
const RIGHT_PANEL_X = 680;
const HIT_RADIUS = 42;

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');

const shotMode = new URLSearchParams(location.search).get('shot');

// Everything the game remembers between frames lives in this one object.
const game = {
  screen: 'play',
  sceneIndex: 0,
  found: new Set(),
  completed: new Set(),
  score: 0,
  mistakes: 0,
  hintsUsed: 0,
  won: false,
  startedAt: performance.now(),
  elapsed: 0,
  frozen: false,
  hintIndex: -1,
  hintUntil: 0,
  hintReadyAt: 0,
  flash: null,
  message: 'Find the 7 differences. Click either picture!',
  audio: undefined,
};

const currentScene = () => SCENES[game.sceneIndex];
const stillHidden = () => currentScene().diffs.length - game.found.size;

function clockText(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(Math.floor(seconds % 60)).padStart(2, '0');
  return `${minutes}:${rest}`;
}

function announce() {
  statusLine.textContent =
    `${currentScene().name}. ${game.found.size} of 7 found, ` +
    `${stillHidden()} remaining. Score ${game.score}. ${game.message}`;
}

// Load a scene. Score, mistakes, hints and completions survive unless the
// caller asks for a clean slate (a fresh game from the start screen).
function loadScene(index, keepScore = true) {
  game.sceneIndex = index;
  game.found = new Set();
  game.won = false;
  game.hintIndex = -1;
  game.hintUntil = 0;
  game.flash = null;
  if (!keepScore) {
    game.score = 0;
    game.mistakes = 0;
    game.hintsUsed = 0;
    game.completed = new Set();
  }
  game.startedAt = performance.now() - game.elapsed * 1000;
  game.message = `${currentScene().name} — find the 7 differences!`;
  announce();
}

// Short synthesized blips; audio is a garnish, so failures are swallowed.
function beep(frequency, duration = 0.12, type = 'sine', gain = 0.06) {
  try {
    game.audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const now = game.audio.currentTime;
    const osc = game.audio.createOscillator();
    const amp = game.audio.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp).connect(game.audio.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // No sound available; the game plays on silently.
  }
}

// Translate a stage click into picture coordinates, or null when the click
// landed outside both panels.
function picturePoint(px, py) {
  for (const originX of [LEFT_PANEL_X, RIGHT_PANEL_X]) {
    const x = px - originX;
    const y = py - PANEL_TOP;
    if (x >= 0 && x < PW && y >= 0 && y < PH) return { x, y };
  }
  return null;
}

function useHint() {
  const now = performance.now();
  if (game.won || stillHidden() === 0) return;
  if (now < game.hintReadyAt) {
    game.message = `Hint recharging… ${Math.ceil((game.hintReadyAt - now) / 1000)}s`;
    announce();
    return;
  }
  const candidates = currentScene().diffs
    .map((_, i) => i)
    .filter((i) => !game.found.has(i));
  game.hintIndex = candidates[Math.floor(Math.random() * candidates.length)];
  game.hintUntil = now + 2200;
  game.hintReadyAt = now + 20000;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 75);
  game.message = 'Hint ring shown (−75). Next hint in 20s.';
  beep(520);
  announce();
}

function registerGuess(point) {
  // Nearest still-hidden difference within reach of the click wins.
  let bestIndex = -1;
  let bestDistance = HIT_RADIUS;
  currentScene().diffs.forEach(([x, y], i) => {
    if (game.found.has(i)) return;
    const distance = Math.hypot(point.x - x, point.y - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = i;
    }
  });

  if (bestIndex < 0) {
    game.mistakes += 1;
    game.score = Math.max(0, game.score - 50);
    game.flash = { x: point.x, y: point.y, ok: false, until: performance.now() + 650 };
    game.message = 'Not a difference — minus 50 points.';
    beep(180, 0.16, 'square', 0.04);
    announce();
    return;
  }

  game.found.add(bestIndex);
  const gained = Math.max(40, 120 - Math.floor(bestDistance));
  game.score += gained;
  game.flash = { x: point.x, y: point.y, ok: true, until: performance.now() + 650 };
  game.message = `Found: ${currentScene().diffs[bestIndex][2]} (+${gained})`;
  beep(880);
  setTimeout(() => beep(1318), 90);

  if (stillHidden() === 0) {
    game.won = true;
    game.completed.add(game.sceneIndex);
    const bonus = Math.max(0, 600 - Math.floor(game.elapsed) * 2);
    game.score += bonus;
    game.message = `Scene complete! Time bonus +${bonus}.`;
    [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.18), i * 120));
  }
  announce();
}

function handleClick(px, py) {
  if (game.screen === 'start') {
    for (let i = 0; i < 3; i++) {
      const cardX = 70 + i * 400;
      if (px > cardX && px < cardX + 370 && py > 300 && py < 640) {
        game.screen = 'play';
        loadScene(i, false);
      }
    }
    return;
  }

  if (game.won) {
    if (py > 470 && py < 526) {
      if (px > 430 && px < 620) loadScene((game.sceneIndex + 1) % SCENES.length);
      else if (px > 660 && px < 850) loadScene(game.sceneIndex);
    }
    return;
  }

  if (py > 668 && py < 716) {
    if (px > 40 && px < 220) return useHint();
    if (px > 240 && px < 420) return loadScene(game.sceneIndex);
    for (let i = 0; i < 3; i++) {
      const btnX = 700 + i * 170;
      if (px > btnX && px < btnX + 150) return loadScene(i);
    }
    return;
  }

  const point = picturePoint(px, py);
  if (point) registerGuess(point);
}

/* ------------------------------ drawing ------------------------------ */

function roundedPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function write(s, x, y, size, colour, align = 'center', weight = 800) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px system-ui,sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawButton(x, y, w, label, active = false, disabled = false) {
  roundedPath(x, y, w, 48, 14);
  ctx.fillStyle = disabled ? '#3a4356' : active ? '#f4a261' : '#274156';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const ink = disabled ? '#8b95a7' : active ? '#3b2412' : '#ffffff';
  write(label, x + w / 2, y + 25, 19, ink);
}

// Dark backdrop with a scatter of drifting ember dots, shared by both screens.
function paintBackdrop() {
  const gradient = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  gradient.addColorStop(0, '#17293c');
  gradient.addColorStop(1, '#0e1a28');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = `rgba(244,162,97,${0.10 + (i % 5) * 0.05})`;
    ctx.beginPath();
    ctx.arc((i * 173) % STAGE_W, (i * 97) % STAGE_H, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPanel(originX, altered, caption) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  roundedPath(originX, PANEL_TOP, PW, PH, 18);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundedPath(originX, PANEL_TOP, PW, PH, 18);
  ctx.clip();
  ctx.translate(originX, PANEL_TOP);
  currentScene().draw(ctx, altered);

  // Gentle vignette so the picture edges settle into the frame.
  const vignette = ctx.createRadialGradient(
    PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PH * 0.95);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(10,20,35,.20)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, PW, PH);

  const now = performance.now();

  // Every found difference is ringed on both panels.
  for (const i of game.found) {
    const [x, y] = currentScene().diffs[i];
    ctx.save();
    ctx.shadowColor = 'rgba(230,57,70,.85)';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 37, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(x + 26, y - 26, 13, 0, Math.PI * 2);
    ctx.fill();
    write('✓', x + 26, y - 25, 16, '#fff');
  }

  // Pulsing dashed hint ring while a hint is showing.
  if (game.hintIndex >= 0 && now < game.hintUntil && !game.found.has(game.hintIndex)) {
    const [x, y] = currentScene().diffs[game.hintIndex];
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 6;
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.arc(x, y, 46 + Math.sin(now / 130) * 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Brief feedback at the click point: a ring for a hit, a cross for a miss.
  if (game.flash && now < game.flash.until) {
    const { x, y, ok } = game.flash;
    ctx.strokeStyle = ok ? '#2a9d8f' : '#e63946';
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (ok) {
      ctx.arc(x, y, 20, 0, Math.PI * 2);
    } else {
      ctx.moveTo(x - 14, y - 14);
      ctx.lineTo(x + 14, y + 14);
      ctx.moveTo(x + 14, y - 14);
      ctx.lineTo(x - 14, y + 14);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Caption chip in the panel's top-left corner.
  roundedPath(originX + 14, PANEL_TOP + 12, 118, 34, 17);
  ctx.fillStyle = 'rgba(20,32,44,.78)';
  ctx.fill();
  write(caption, originX + 73, PANEL_TOP + 30, 17, '#fff');
}

function drawStartScreen() {
  paintBackdrop();
  write('SPOT THE DIFFERENCE', 640, 110, 56, '#ffffff', 'center', 900);
  write('Ember Edition', 640, 162, 30, '#f4a261', 'center', 800);
  write('Two near-identical pictures. Seven differences hiding in each scene.',
    640, 214, 22, '#a8c3d9', 'center', 600);
  write('Click either picture to mark one · wrong clicks −50 · hint −75 (20s cooldown)',
    640, 250, 19, '#7e97ad', 'center', 600);

  SCENES.forEach((scene, i) => {
    const cardX = 70 + i * 400;
    const cardY = 300;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    roundedPath(cardX, cardY, 370, 340, 22);
    ctx.fillStyle = '#fff8ec';
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundedPath(cardX + 15, cardY + 15, 340, (340 * PH) / PW, 14);
    ctx.clip();
    ctx.translate(cardX + 15, cardY + 15);
    ctx.scale(340 / PW, 340 / PW);
    scene.draw(ctx, false);
    ctx.restore();

    write(`${i + 1}. ${scene.name}`, cardX + 185, cardY + (340 * PH) / PW + 48,
      24, '#274156', 'center', 900);
    write('7 differences · click to play', cardX + 185, cardY + (340 * PH) / PW + 80,
      17, '#5b6b7c', 'center', 700);
  });

  write('Keys 1–3 pick a scene · H hint · R restart', 640, 716, 18, '#7e97ad', 'center', 600);
}

function drawWinOverlay() {
  ctx.fillStyle = 'rgba(10,18,28,.72)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  roundedPath(340, 210, 600, 340, 26);
  ctx.fillStyle = '#fff8ec';
  ctx.fill();
  ctx.strokeStyle = '#f4a261';
  ctx.lineWidth = 5;
  ctx.stroke();
  write('🎉', 640, 272, 54, '#000');
  write('All 7 differences found!', 640, 330, 36, '#274156', 'center', 900);
  write(`${currentScene().name} · time ${clockText(game.elapsed)} · ` +
    `mistakes ${game.mistakes} · hints ${game.hintsUsed}`,
    640, 376, 20, '#5b6b7c', 'center', 700);
  write(`Score ${game.score}`, 640, 420, 34, '#c75146', 'center', 900);
  drawButton(430, 470, 190, 'Next scene ▶', true);
  drawButton(660, 470, 190, 'Play again');
}

function drawPlayScreen() {
  paintBackdrop();
  write('SPOT THE DIFFERENCE', 40, 46, 38, '#ffffff', 'left', 900);
  write('Ember Edition · 3 scenes · 7 differences each', 42, 84, 19, '#a8c3d9', 'left', 600);

  // Status pills, laid out right-aligned along the top edge.
  const pills = [
    [currentScene().name, '#f4a261'],
    [`Found ${game.found.size} / 7`, '#2a9d8f'],
    [`${stillHidden()} remaining`, '#e63946'],
    [`Score ${game.score}`, '#ffd23f'],
    [`⏱ ${clockText(game.elapsed)}`, '#a8dadc'],
  ];
  let pillRight = 1240;
  for (const [label, colour] of [...pills].reverse()) {
    ctx.font = '800 19px system-ui,sans-serif';
    const width = ctx.measureText(label).width + 34;
    pillRight -= width;
    roundedPath(pillRight, 24, width, 44, 22);
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.fill();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2;
    ctx.stroke();
    write(label, pillRight + width / 2, 47, 19, '#ffffff');
    pillRight -= 12;
  }

  // Seven progress dots under the header.
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(560 + i * 27, 108, 10, 0, Math.PI * 2);
    ctx.fillStyle = game.found.has(i) ? '#2a9d8f' : 'rgba(255,255,255,.22)';
    ctx.fill();
    if (game.found.has(i)) write('✓', 560 + i * 27, 109, 12, '#fff');
  }

  drawPanel(LEFT_PANEL_X, false, 'ORIGINAL');
  drawPanel(RIGHT_PANEL_X, true, 'CHANGED');

  write(game.message, 640, 640, 22, '#fdeecb', 'center', 700);

  const cooldown = Math.max(0, Math.ceil((game.hintReadyAt - performance.now()) / 1000));
  drawButton(40, 668, 180, cooldown > 0 ? `Hint (${cooldown}s)` : 'Hint  [H]',
    false, cooldown > 0);
  drawButton(240, 668, 180, 'Restart  [R]');
  write('Scene:', 660, 692, 19, '#a8c3d9', 'right', 700);
  SCENES.forEach((scene, i) => {
    const label = `${i + 1} ${scene.name.split(' ')[1]}${game.completed.has(i) ? ' ✓' : ''}`;
    drawButton(700 + i * 170, 668, 150, label, i === game.sceneIndex);
  });
  write('Click either picture to mark a difference · wrong clicks −50 · ' +
    'hint −75 (20s cooldown) · keys 1–3 scenes, H hint, R restart',
    640, 752, 16, '#7e97ad', 'center', 600);

  if (game.won) drawWinOverlay();
}

function draw() {
  if (game.screen === 'start') drawStartScreen();
  else drawPlayScreen();
}

/* ------------------------------ wiring ------------------------------- */

// Scale the fixed-size stage to fit the window while keeping its shape.
function fitStage() {
  const scale = Math.min(innerWidth / STAGE_W, innerHeight / STAGE_H);
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  canvas.style.width = `${STAGE_W * scale}px`;
  canvas.style.height = `${STAGE_H * scale}px`;
}
addEventListener('resize', fitStage);
fitStage();

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  handleClick(
    ((event.clientX - rect.left) * STAGE_W) / rect.width,
    ((event.clientY - rect.top) * STAGE_H) / rect.height,
  );
});

addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '3') {
    game.screen = 'play';
    loadScene(Number(event.key) - 1, game.screen !== 'start');
  } else if (event.key.toLowerCase() === 'h') {
    useHint();
  } else if (event.key.toLowerCase() === 'r') {
    loadScene(game.sceneIndex);
  } else if (event.key === 'Enter' && game.won) {
    loadScene((game.sceneIndex + 1) % SCENES.length);
  }
});

// Paint twice, then flag readiness, so screenshot tooling captures a settled
// frame rather than a half-drawn one.
function paintFrozenFrame() {
  let painted = 0;
  const paint = () => {
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
}

if (shotMode === 'start') {
  game.screen = 'start';
  game.frozen = true;
  paintFrozenFrame();
} else if (shotMode) {
  // Stage a believable mid-game moment through the game's own state: three
  // differences already ringed, a hint glowing on a fourth.
  const index = Math.max(0, SCENES.findIndex((s) => s.id === shotMode));
  game.sceneIndex = index;
  game.frozen = true;
  game.found = new Set([0, 3, 5]);
  game.score = 340;
  game.elapsed = 45;
  game.hintIndex = 1;
  game.hintUntil = performance.now() + 60000;
  game.message = `Found: ${currentScene().diffs[5][2]} (+112) — 4 remaining!`;
  announce();
  paintFrozenFrame();
} else {
  game.screen = 'start';
  loadScene(0, false);
  game.screen = 'start';
  const loop = () => {
    if (!game.won) game.elapsed = (performance.now() - game.startedAt) / 1000;
    draw();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
