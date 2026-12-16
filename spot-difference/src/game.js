// Twin Lanterns — game state, input, timer, markers and the lens.
// The two pictures are painted by the scene modules; this file owns
// everything a player can do to them.
(() => {
const { LEVELS, SCENE_WIDTH, SCENE_HEIGHT } = TL;
const {
  playFound, playWrong, playHint, playClick, playTick, playWin, playLose,
  setMuted, isMuted,
} = TL.audio;

const $ = (id) => document.getElementById(id);
const sceneCanvases = [$('canvas-left'), $('canvas-right')];
const overlayCanvases = [$('overlay-left'), $('overlay-right')];
const sceneCtx = sceneCanvases.map((c) => c.getContext('2d'));
const overlayCtx = overlayCanvases.map((c) => c.getContext('2d'));

const state = {
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  combo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  mode: 'playing', // playing | paused | won | lost
  lensOn: false,
  hintIndex: -1,
  hintUntil: 0,
  reticle: { panel: 0, x: 300, y: 270 },
  mouse: { panel: 1, x: 300, y: 270, inside: false },
  particles: [],
  wrongMarks: [],
  completed: new Set(),
  lastWholeSecond: -1,
  staged: false,
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().differences.length - state.found.size; }

// ------------------------------------------------------------------ setup
function buildLevelTabs() {
  const nav = $('level-tabs');
  nav.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'level-tab' + (i === state.levelIndex ? ' active' : '')
      + (state.completed.has(i) ? ' done' : '');
    btn.innerHTML = `${i + 1}. ${lv.title}<small>${lv.difficulty} &middot; ${lv.differences.length} differences</small>`;
    btn.addEventListener('click', () => { playClick(); startLevel(i); });
    nav.appendChild(btn);
  });
}

function startLevel(index, keepScore = false) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  if (!keepScore) state.score = 0;
  state.combo = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.timeLeft = level().time;
  state.mode = 'playing';
  state.hintIndex = -1;
  state.particles = [];
  state.wrongMarks = [];
  state.reticle = { panel: 0, x: 300, y: 270 };
  state.lastWholeSecond = -1;
  $('veil').hidden = true;
  buildLevelTabs();
  buildProgressDots();
  setMessage(`Find ${level().differences.length} differences — click either picture.`);
  updateHud();
}

function buildProgressDots() {
  const row = $('progress-dots');
  row.innerHTML = '';
  level().differences.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'dot' + (state.found.has(i) ? ' found' : '');
    row.appendChild(dot);
  });
}

function setMessage(text, bad = false) {
  const el = $('message');
  el.textContent = text;
  el.className = bad ? 'bad' : '';
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function updateHud() {
  const lv = level();
  $('scene-difficulty').textContent = `${lv.difficulty} · Scene ${state.levelIndex + 1} of ${LEVELS.length}`;
  $('scene-title').textContent = lv.title;
  $('scene-subtitle').textContent = lv.subtitle;
  $('remaining-count').textContent = String(remaining());
  $('found-text').textContent = `${state.found.size} of ${lv.differences.length} found`;
  $('timer-text').textContent = formatTime(state.timeLeft);
  $('timer-card').classList.toggle('urgent', state.mode === 'playing' && state.timeLeft <= 20);
  $('mistakes-text').textContent = state.mistakes === 1 ? '1 mistake' : `${state.mistakes} mistakes`;
  $('score-text').textContent = String(state.score);
  $('combo-text').textContent = state.combo >= 2
    ? `Combo x${state.combo} — keep it alive!`
    : 'Find one to start a combo';
  $('hints-left').textContent = `${state.hintsLeft} left`;
  $('hint-btn').disabled = state.hintsLeft <= 0 || state.mode !== 'playing' || remaining() === 0;
  $('lens-btn').setAttribute('aria-pressed', String(state.lensOn));
  $('pause-btn').innerHTML = state.mode === 'paused' ? 'Resume <kbd>P</kbd>' : 'Pause <kbd>P</kbd>';
  buildProgressDots();
}

// ------------------------------------------------------------------ play
function attemptMark(x, y, panel) {
  if (state.mode !== 'playing') return;
  const diffs = level().differences;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  if (best >= 0 && bestDist <= diffs[best].r + 10) {
    if (state.found.has(best)) {
      setMessage('That one is already ringed — keep hunting.');
      return;
    }
    registerFind(best);
  } else {
    registerMistake(x, y, panel);
  }
}

function registerFind(index) {
  const d = level().differences[index];
  state.found.add(index);
  state.foundAt.set(index, performance.now());
  state.combo += 1;
  const points = 100 + (state.combo - 1) * 25;
  state.score += points;
  if (state.hintIndex === index) state.hintIndex = -1;
  burst(d.x, d.y, 0);
  burst(d.x, d.y, 1);
  playFound(state.combo);
  setMessage(`Found it — ${d.label}. +${points}${remaining() ? ` · ${remaining()} to go` : ''}`);
  updateHud();
  if (remaining() === 0) winLevel();
}

function registerMistake(x, y, panel) {
  state.mistakes += 1;
  state.combo = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMarks.push({ x, y, panel, at: performance.now() });
  const board = panel === 0 ? $('board-left') : $('board-right');
  board.classList.remove('shake');
  void board.offsetWidth;
  board.classList.add('shake');
  playWrong();
  setMessage('Not a difference — 5 seconds gone. Look again…', true);
  updateHud();
  if (state.timeLeft <= 0) loseLevel();
}

function useHint(longPulse = false) {
  if (state.mode !== 'playing' || state.hintsLeft <= 0 || remaining() === 0) return;
  const unfound = level().differences
    .map((_, i) => i)
    .filter((i) => !state.found.has(i));
  state.hintIndex = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + (longPulse ? 60000 : 2800);
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 40);
  if (!state.staged) playHint();
  setMessage('The lanterns are pointing… watch for the pulsing ring.');
  updateHud();
}

function winLevel() {
  state.mode = 'won';
  setMessage(`All ${level().differences.length} differences found — scene complete!`);
  state.completed.add(state.levelIndex);
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  const stars = state.mistakes <= 1 && state.hintsUsed === 0 ? 3
    : state.mistakes <= 4 ? 2 : 1;
  $('veil-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  const last = state.levelIndex === LEVELS.length - 1;
  $('veil-title').textContent = last ? 'Every lantern matched!' : 'Scene complete!';
  $('veil-body').innerHTML =
    `All ${level().differences.length} differences found in <strong>${level().title}</strong> ` +
    `with ${formatTime(state.timeLeft)} to spare.<br>` +
    `Time bonus +${timeBonus} · Mistakes ${state.mistakes} · Hints used ${state.hintsUsed} · ` +
    `<strong>Score ${state.score}</strong>` +
    (last ? '<br>You have a truly sharp eye. The harbour lights are yours.' : '');
  $('veil-primary').textContent = last ? 'Play from the harbour' : 'Next scene';
  $('veil-secondary').textContent = 'Play this scene again';
  $('veil').hidden = false;
  buildLevelTabs();
  updateHud();
  if (!state.staged) playWin();
}

function loseLevel() {
  state.mode = 'lost';
  setMessage('Time up — the blue rings show what was hiding.', true);
  $('veil-stars').textContent = '☆☆☆';
  $('veil-title').textContent = 'The lanterns dim…';
  $('veil-body').innerHTML =
    `Time ran out in <strong>${level().title}</strong> with ${remaining()} ` +
    `difference${remaining() === 1 ? '' : 's'} still hiding. ` +
    `The blue rings show where they were.<br><strong>Score ${state.score}</strong>`;
  $('veil-primary').textContent = 'Try this scene again';
  $('veil-secondary').textContent = 'Back to scene 1';
  $('veil').hidden = false;
  updateHud();
  if (!state.staged) playLose();
}

function togglePause() {
  if (state.mode === 'playing') {
    state.mode = 'paused';
    $('veil-stars').textContent = '❚❚';
    $('veil-title').textContent = 'Paused';
    $('veil-body').textContent = 'The pictures are covered while you rest your eyes. No peeking, no timer.';
    $('veil-primary').textContent = 'Keep hunting';
    $('veil-secondary').textContent = 'Restart scene';
    $('veil').hidden = false;
  } else if (state.mode === 'paused') {
    state.mode = 'playing';
    $('veil').hidden = true;
  }
  updateHud();
}

// ------------------------------------------------------------------ drawing
function burst(x, y, panel) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 40 + Math.random() * 90;
    state.particles.push({
      panel, x, y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 26,
      born: performance.now(), life: 750 + Math.random() * 450,
      hue: [42, 168, 350][i % 3],
    });
  }
}

function drawMarker(ctx, d, now, foundAt, revealed) {
  const age = foundAt ? Math.min(1, (now - foundAt) / 380) : 1;
  const scale = 1.55 - 0.55 * (1 - Math.pow(1 - age, 3));
  const r = Math.max(24, d.r * 0.92) * scale;
  ctx.save();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = revealed ? '#6ab8ff' : '#ffb35c';
  ctx.shadowColor = revealed ? 'rgba(106,184,255,0.9)' : 'rgba(255,179,92,0.95)';
  ctx.shadowBlur = 13;
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath(); ctx.arc(d.x, d.y, r - 4.5, 0, Math.PI * 2); ctx.stroke();
  // tick badge
  const bx = d.x + r * 0.72, by = d.y - r * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = revealed ? '#3a7bd8' : '#2ec4b6'; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1.5, by + 4);
  ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawOverlay(panel, now) {
  const ctx = overlayCtx[panel];
  ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  if (state.mode === 'paused') return;
  const diffs = level().differences;

  diffs.forEach((d, i) => {
    if (state.found.has(i)) drawMarker(ctx, d, now, state.foundAt.get(i), false);
    else if (state.mode === 'lost') drawMarker(ctx, d, now, null, true);
  });

  if (state.hintIndex >= 0 && now < state.hintUntil && state.mode === 'playing') {
    const d = diffs[state.hintIndex];
    const pulse = 1 + 0.16 * Math.sin(now / 160);
    ctx.save();
    ctx.setLineDash([9, 7]);
    ctx.lineDashOffset = -now / 28;
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#2ec4b6';
    ctx.shadowColor = 'rgba(46,196,182,0.9)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(d.x, d.y, Math.max(34, d.r + 12) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const mark of state.wrongMarks) {
    if (mark.panel !== panel) continue;
    const age = (now - mark.at) / 650;
    if (age >= 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#ff5c72';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const s = 13 + age * 7;
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s); ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s); ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
    ctx.restore();
  }

  state.particles = state.particles.filter((p) => now - p.born < p.life);
  for (const p of state.particles) {
    if (p.panel !== panel) continue;
    const dt = (now - p.born) / 1000;
    const x = p.x + p.vx * dt;
    const y = p.y + p.vy * dt + 130 * dt * dt;
    ctx.save();
    ctx.globalAlpha = 1 - (now - p.born) / p.life;
    ctx.fillStyle = `hsl(${p.hue} 95% 68%)`;
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  if (state.lensOn && state.mouse.inside && state.mouse.panel === panel && state.mode === 'playing') {
    drawLens(ctx, panel);
  }

  if (state.reticle.panel === panel && state.mode === 'playing') {
    drawReticle(ctx, state.reticle.x, state.reticle.y, now);
  }
}

function drawLens(ctx, panel) {
  const { x, y } = state.mouse;
  const radius = 88;
  const zoom = 2.1;
  const srcW = (radius * 2) / zoom;
  const sx = Math.min(Math.max(x - srcW / 2, 0), SCENE_WIDTH - srcW);
  const sy = Math.min(Math.max(y - srcW / 2, 0), SCENE_HEIGHT - srcW);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(sceneCanvases[panel], sx, sy, srcW, srcW, x - radius, y - radius, radius * 2, radius * 2);
  // markers inside the lens stay visible, magnified with the picture
  level().differences.forEach((d, i) => {
    if (!state.found.has(i)) return;
    const lx = x + (d.x - x) * zoom;
    const ly = y + (d.y - y) * zoom;
    ctx.beginPath(); ctx.arc(lx, ly, Math.max(24, d.r * 0.92) * zoom, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffb35c'; ctx.lineWidth = 4; ctx.stroke();
  });
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(42,28,16,0.65)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + radius * 0.72, y + radius * 0.72);
  ctx.lineTo(x + radius * 1.18, y + radius * 1.18);
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,217,122,0.95)';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LENS x2', x, y - radius - 12);
  ctx.restore();
}

function drawReticle(ctx, x, y, now) {
  const r = 19 + 2.5 * Math.sin(now / 240);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 2.6;
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    ctx.moveTo(x + dx * (r + 3), y + dy * (r + 3));
    ctx.lineTo(x + dx * (r + 12), y + dy * (r + 12));
  }
  ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd97a'; ctx.fill();
  ctx.restore();
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;
  if (state.mode === 'playing') {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== state.lastWholeSecond) {
      state.lastWholeSecond = whole;
      if (whole <= 10 && whole > 0 && !state.staged) playTick();
      updateHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      loseLevel();
    }
  }
  const lv = level();
  lv.draw(sceneCtx[0], false, t);
  lv.draw(sceneCtx[1], true, t);
  drawOverlay(0, now);
  drawOverlay(1, now);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ input
function toSceneCoords(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_HEIGHT,
  };
}

overlayCanvases.forEach((canvas, panel) => {
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toSceneCoords(event, canvas);
    state.mouse = { panel, x, y, inside: true };
    state.reticle = { panel, x, y };
  });
  canvas.addEventListener('pointerleave', () => { state.mouse.inside = false; });
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toSceneCoords(event, canvas);
    state.reticle = { panel, x, y };
    attemptMark(x, y, panel);
  });
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 26 : 11;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    state.reticle.x = Math.min(SCENE_WIDTH - 8, Math.max(8, state.reticle.x + moves[key][0]));
    state.reticle.y = Math.min(SCENE_HEIGHT - 8, Math.max(8, state.reticle.y + moves[key][1]));
    state.mouse = { ...state.reticle, inside: true };
  } else if (key === 'enter' || key === ' ') {
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
    event.preventDefault();
    attemptMark(state.reticle.x, state.reticle.y, state.reticle.panel);
  } else if (key === 'tab') {
    event.preventDefault();
    state.reticle.panel = 1 - state.reticle.panel;
    state.mouse = { ...state.reticle, inside: true };
    setMessage(state.reticle.panel === 0 ? 'Reticle on the Original.' : 'Reticle on the Twin.');
  } else if (key === 'h') useHint();
  else if (key === 'l') { state.lensOn = !state.lensOn; updateHud(); }
  else if (key === 'p' || key === 'escape') {
    if (!$('help-modal').hidden) $('help-modal').hidden = true;
    else togglePause();
  } else if (key === 'r') startLevel(state.levelIndex);
  else if (key === 'm') toggleSound();
  else if (key === '?') $('help-modal').hidden = false;
  else if (['1', '2', '3'].includes(key)) startLevel(Number(key) - 1);
});

function toggleSound() {
  setMuted(!isMuted());
  $('sound-btn').setAttribute('aria-pressed', String(!isMuted()));
  $('sound-btn').innerHTML = isMuted() ? 'Muted <kbd>M</kbd>' : 'Sound <kbd>M</kbd>';
  if (!isMuted()) playClick();
}

$('hint-btn').addEventListener('click', () => useHint());
$('lens-btn').addEventListener('click', () => { state.lensOn = !state.lensOn; playClick(); updateHud(); });
$('pause-btn').addEventListener('click', togglePause);
$('restart-btn').addEventListener('click', () => { playClick(); startLevel(state.levelIndex); });
$('sound-btn').addEventListener('click', toggleSound);
$('help-btn').addEventListener('click', () => { $('help-modal').hidden = false; });
$('help-close').addEventListener('click', () => { $('help-modal').hidden = true; playClick(); });
$('help-modal').addEventListener('click', (event) => {
  if (event.target === $('help-modal')) $('help-modal').hidden = true;
});
$('veil-primary').addEventListener('click', () => {
  playClick();
  if (state.mode === 'paused') togglePause();
  else if (state.mode === 'won' && state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1, true);
  } else if (state.mode === 'won') startLevel(0);
  else startLevel(state.levelIndex);
});
$('veil-secondary').addEventListener('click', () => {
  playClick();
  if (state.mode === 'lost') startLevel(0);
  else startLevel(state.levelIndex);
});

// ------------------------------------------------------------------ boot
// Shareable scene links: #level=2 opens the conservatory, and
// #level=1&found=3 replays a moment mid-hunt for a screenshot.
function applyHash() {
  const params = new URLSearchParams(location.hash.replace(/^#/, ''));
  state.staged = [...params.keys()].length > 0;
  if (!state.staged) { startLevel(0); return; }
  const index = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level') || 1) - 1));
  startLevel(index);
  const foundCount = Math.min(level().differences.length, Math.max(0, Number(params.get('found') || 0)));
  for (let i = 0; i < foundCount; i++) {
    state.found.add(i);
    state.foundAt.set(i, performance.now() - 900);
    state.combo += 1;
    state.score += 100 + (state.combo - 1) * 25;
  }
  if (params.has('time')) state.timeLeft = Number(params.get('time'));
  if (params.has('mistakes')) state.mistakes = Number(params.get('mistakes'));
  const focus = level().differences[Math.min(foundCount, level().differences.length - 1)];
  state.reticle = { panel: 1, x: focus.x + 46, y: focus.y + 38 };
  state.mouse = { panel: 1, x: focus.x + 30, y: focus.y + 24, inside: true };
  if (params.get('lens') === '1') {
    state.lensOn = true;
    state.mouse = { panel: 1, x: 352, y: 318, inside: true };
    state.reticle = { panel: 1, x: 352, y: 318 };
  }
  if (params.get('hint') === '1' && remaining() > 0) useHint(true);
  if (remaining() === 0 && foundCount > 0) winLevel();
  else if (foundCount > 0) {
    setMessage(`Found it — ${level().differences[foundCount - 1].label}. ${remaining()} to go`);
  }
  updateHud();
}

applyHash();
window.addEventListener('hashchange', applyHash);
requestAnimationFrame(frame);
})();
