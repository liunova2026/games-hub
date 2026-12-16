// Level 3 — The Observatory Roof. Eleven differences, the sneakiest set.
(() => {
const {
  seededRandom, circle, ellipse, roundRect, rect, line, poly,
  glow, sparkle, star, lantern, bird, catSilhouette, windowGrid, stringLights,
} = TL.primitives;

const observatoryLevel = {
  id: 'observatory',
  title: 'The Observatory Roof',
  subtitle: 'One clear night above the sleeping city',
  difficulty: 'Hard',
  time: 210,
  differences: [
    { x: 468, y: 92, r: 38, label: 'Saturn traded its rings for a moon' },
    { x: 112, y: 126, r: 52, label: 'The comet grew a second tail' },
    { x: 300, y: 272, r: 42, label: 'The dome slit opened wider' },
    { x: 134, y: 308, r: 36, label: 'The telescope lens turned amber' },
    { x: 84, y: 438, r: 34, label: 'The roof cat opened both eyes' },
    { x: 512, y: 330, r: 32, label: 'A chart constellation lost a star' },
    { x: 392, y: 452, r: 34, label: 'The rocket model changed fins' },
    { x: 238, y: 470, r: 30, label: 'A mug of cocoa appeared' },
    { x: 568, y: 154, r: 30, label: 'One string bulb went violet' },
    { x: 64, y: 252, r: 32, label: 'The weather vane points east' },
    { x: 344, y: 68, r: 32, label: 'A red star joined the cluster' },
  ],
  draw(ctx, twin, t) {
    // Night sky
    const sky = ctx.createLinearGradient(0, 0, 0, 430);
    sky.addColorStop(0, '#0d1230');
    sky.addColorStop(0.55, '#1d2450');
    sky.addColorStop(1, '#3a3468');
    rect(ctx, 0, 0, 600, 540, sky);
    // Milky way band
    ctx.save(); ctx.globalAlpha = 0.16; ctx.translate(300, 150); ctx.rotate(-0.42);
    const band = ctx.createLinearGradient(0, -70, 0, 70);
    band.addColorStop(0, 'rgba(180,200,255,0)');
    band.addColorStop(0.5, 'rgba(210,225,255,0.9)');
    band.addColorStop(1, 'rgba(180,200,255,0)');
    ctx.fillStyle = band; ctx.fillRect(-420, -70, 840, 140);
    ctx.restore();
    const rand = seededRandom(31337);
    for (let i = 0; i < 190; i++) {
      const x = rand() * 600, y = rand() * 330;
      const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.6 + i * 1.3));
      ctx.save(); ctx.globalAlpha = tw;
      if (i % 17 === 0) sparkle(ctx, x, y, 6, '#e8efff');
      else circle(ctx, x, y, rand() * 1.5 + 0.5, '#eef2ff');
      ctx.restore();
    }

    // Difference 11: red star in the cluster near the top
    drawCluster(ctx, 330, 84, twin);
    // Difference 2: comet tail
    drawComet(ctx, 128, 118, twin, t);
    // Difference 1: ringed planet vs planet with a moon
    drawPlanet(ctx, 468, 92, twin);

    // City skyline
    const city = seededRandom(606);
    let cx = -6;
    while (cx < 606) {
      const w = 34 + city() * 44, h = 60 + city() * 96;
      rect(ctx, cx, 430 - h, w, h, '#171c3d');
      windowGrid(ctx, cx + 6, 438 - h, Math.max(1, Math.floor(w / 15)),
        Math.max(1, Math.floor(h / 22)), 15, 20, 7, 9, '#ffd97a', '#232a55', cx * 3 + 9);
      if (city() > 0.72) circle(ctx, cx + w / 2, 424 - h, 3,
        Math.sin(t * 2.4 + cx) > 0 ? '#ff6b6b' : '#7a2d3a');
      cx += w + 4;
    }

    // Roof floor
    poly(ctx, [[0, 430], [600, 430], [600, 540], [0, 540]], '#252048');
    ctx.save(); ctx.strokeStyle = 'rgba(140,150,220,0.22)'; ctx.lineWidth = 2;
    for (let x = 0; x <= 600; x += 60) line(ctx, x, 430, x - 26, 540, 'rgba(140,150,220,0.22)', 2);
    line(ctx, 0, 468, 600, 468, 'rgba(140,150,220,0.22)', 2);
    line(ctx, 0, 504, 600, 504, 'rgba(140,150,220,0.22)', 2);
    ctx.restore();
    // Railing
    line(ctx, 0, 424, 600, 424, '#4a4478', 5);
    for (let x = 14; x < 600; x += 42) line(ctx, x, 424, x, 448, '#4a4478', 4);

    // Observatory dome (difference 3: slit width)
    drawDome(ctx, 300, 430, twin);
    // Telescope poking from the dome side (difference 4: lens colour)
    drawTelescope(ctx, 196, 352, twin);

    // Weather vane (difference 10: arrow direction)
    drawVane(ctx, 64, 252, twin);

    // Star chart board (difference 6: missing star)
    drawChartBoard(ctx, 512, 348, twin);

    // Table with rocket model (7), cocoa (8), books and lantern
    rect(ctx, 212, 486, 230, 10, '#5c4028');
    line(ctx, 228, 496, 222, 536, '#4c3421', 7);
    line(ctx, 426, 496, 432, 536, '#4c3421', 7);
    drawRocket(ctx, 392, 452, twin);
    drawBooks(ctx, 288, 486);
    if (twin) drawCocoa(ctx, 238, 470, t);
    else drawNotebook(ctx, 238, 478);

    // Roof cat (difference 5: one eye vs two, drawn over the silhouette)
    catSilhouette(ctx, 84, 452, 20, '#3a3370');
    if (twin) circle(ctx, 84 + 20 * 0.72, 452 - 20 * 0.6, 1.7, '#ffd97a');
    ellipse(ctx, 84, 476, 42, 7, 'rgba(0,0,0,0.35)');

    // String lights (difference 9: last bulb violet)
    stringLights(ctx, 30, 168, 570, 152, 46, 10,
      ['#ffd97a', '#ffb35c', '#ffe9a8', '#ffcf87'], t, 9, twin ? '#b388ff' : null);
  },
};

TL.observatoryLevel = observatoryLevel;

function drawCluster(ctx, x, y, twin) {
  const pts = [[-26, 8], [-12, -14], [4, -4], [18, -20], [26, 6], [8, 16], [-14, 20]];
  ctx.save(); ctx.strokeStyle = 'rgba(170,190,255,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  pts.forEach(([dx, dy], i) => { if (i === 0) ctx.moveTo(x + dx, y + dy); else ctx.lineTo(x + dx, y + dy); });
  ctx.stroke(); ctx.restore();
  pts.forEach(([dx, dy], i) => {
    const isRed = twin && i === 3;
    glow(ctx, x + dx, y + dy, 20, isRed ? '#ff6b6b' : '#cfe0ff', 0.65);
    sparkle(ctx, x + dx, y + dy, isRed ? 11 : 7, isRed ? '#ff8a7a' : '#eef2ff');
  });
}

function drawComet(ctx, x, y, twin, t) {
  const flick = Math.sin(t * 3) * 3;
  ctx.save(); ctx.globalAlpha = 0.75;
  const tail = ctx.createLinearGradient(x, y, x - 104, y - 46);
  tail.addColorStop(0, 'rgba(190,230,255,0.95)');
  tail.addColorStop(1, 'rgba(120,160,255,0)');
  poly(ctx, [[x, y - 7], [x - 108, y - 52 + flick], [x - 92, y - 18], [x, y + 8]], tail);
  if (twin) {
    const tail2 = ctx.createLinearGradient(x, y, x - 88, y + 34);
    tail2.addColorStop(0, 'rgba(255,210,170,0.9)');
    tail2.addColorStop(1, 'rgba(255,170,120,0)');
    poly(ctx, [[x, y + 2], [x - 92, y + 40 - flick], [x - 74, y + 8], [x, y + 10]], tail2);
  }
  ctx.restore();
  glow(ctx, x, y, 44, '#bfe6ff', 0.8);
  circle(ctx, x, y, 11, '#eaf7ff');
  circle(ctx, x - 3, y - 3, 5, '#ffffff');
}

function drawPlanet(ctx, x, y, twin) {
  glow(ctx, x, y, 76, '#c9a8ff', 0.4);
  if (!twin) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.32);
    ctx.beginPath(); ctx.ellipse(0, 0, 52, 14, 0, Math.PI, Math.PI * 2);
    ctx.strokeStyle = '#e8c98a'; ctx.lineWidth = 7; ctx.stroke();
    ctx.restore();
  }
  const body = ctx.createRadialGradient(x - 12, y - 12, 4, x, y, 34);
  body.addColorStop(0, '#e8d8ff');
  body.addColorStop(0.6, '#a884d8');
  body.addColorStop(1, '#6a4a9a');
  circle(ctx, x, y, 30, body);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.clip();
  for (const [dy, c] of [[-14, 'rgba(255,255,255,0.28)'], [-2, 'rgba(90,60,150,0.35)'], [11, 'rgba(255,255,255,0.22)']]) {
    ellipse(ctx, x, y + dy, 32, 6, c);
  }
  ctx.restore();
  if (!twin) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.32);
    ctx.beginPath(); ctx.ellipse(0, 0, 52, 14, 0, 0, Math.PI);
    ctx.strokeStyle = '#f2dca8'; ctx.lineWidth = 7; ctx.stroke();
    ctx.restore();
  } else {
    glow(ctx, x + 48, y - 30, 30, '#ffe9a8', 0.7);
    circle(ctx, x + 48, y - 30, 11, '#ffe9a8');
    circle(ctx, x + 44, y - 34, 3, '#e8c98a');
    circle(ctx, x + 52, y - 26, 2.2, '#e8c98a');
  }
}

function drawDome(ctx, x, baseY, twin) {
  rect(ctx, x - 92, baseY - 96, 184, 96, '#3a3468');
  windowGrid(ctx, x - 76, baseY - 78, 2, 2, 26, 30, 14, 18, '#ffd97a', '#23204a', 88);
  windowGrid(ctx, x + 42, baseY - 78, 2, 2, 26, 30, 14, 18, '#ffd97a', '#23204a', 89);
  roundRect(ctx, x - 17, baseY - 62, 34, 62, 12, '#2a2456');
  circle(ctx, x + 9, baseY - 32, 3, '#ffd97a');
  // Dome shell
  ctx.beginPath();
  ctx.arc(x, baseY - 96, 98, Math.PI, Math.PI * 2);
  ctx.closePath();
  const shell = ctx.createLinearGradient(x - 98, 0, x + 98, 0);
  shell.addColorStop(0, '#5a548e');
  shell.addColorStop(0.5, '#8a84bc');
  shell.addColorStop(1, '#4a4478');
  ctx.fillStyle = shell; ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(x, baseY - 96, 98, Math.PI, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = 'rgba(30,26,64,0.45)'; ctx.lineWidth = 2.5;
  for (const r of [34, 62, 86]) {
    ctx.beginPath(); ctx.arc(x, baseY - 96, r, Math.PI, Math.PI * 2); ctx.stroke();
  }
  for (let i = 1; i < 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    line(ctx, x, baseY - 96, x + Math.cos(a) * 100, baseY - 96 + Math.sin(a) * 100,
      'rgba(30,26,64,0.4)', 2);
  }
  // The slit: narrow in the original, wide in the twin
  const half = twin ? 27 : 12;
  rect(ctx, x - half, baseY - 198, half * 2, 104, '#141238');
  rect(ctx, x - half, baseY - 198, 4, 104, '#c9c2e8');
  rect(ctx, x + half - 4, baseY - 198, 4, 104, '#c9c2e8');
  sparkle(ctx, x + (twin ? 14 : 0), baseY - 168, 6, '#eef2ff');
  sparkle(ctx, x - (twin ? 15 : 2), baseY - 128, 4.5, '#cfe0ff');
  ctx.restore();
  circle(ctx, x, baseY - 198, 6, '#ffd97a');
  line(ctx, x, baseY - 198, x, baseY - 216, '#c9c2e8', 3);
  poly(ctx, [[x, baseY - 216], [x + 20, baseY - 210], [x, baseY - 203]], '#c6503f');
}

function drawTelescope(ctx, x, y, twin) {
  // Tripod
  line(ctx, x, y + 34, x - 34, y + 86, '#8a6a3a', 6);
  line(ctx, x, y + 34, x + 30, y + 86, '#8a6a3a', 6);
  line(ctx, x, y + 34, x + 2, y + 88, '#75582e', 6);
  circle(ctx, x, y + 32, 10, '#c9a24b');
  // Tube angled up to the left; its lens is the difference
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.62);
  roundRect(ctx, -78, -15, 128, 30, 13, '#b8863b');
  roundRect(ctx, -78, -15, 128, 11, 6, 'rgba(255,240,200,0.55)');
  rect(ctx, -30, -17, 10, 34, '#8a5f24');
  rect(ctx, 22, -17, 10, 34, '#8a5f24');
  ellipse(ctx, -78, 0, 9, 15, twin ? '#f2a33d' : '#7fd4e8');
  ellipse(ctx, -80, -4, 3.5, 6, 'rgba(255,255,255,0.85)');
  roundRect(ctx, 50, -7, 26, 14, 6, '#6a4a1e');
  ctx.restore();
  glow(ctx, x - 62, y - 44, 34, twin ? '#f2a33d' : '#7fd4e8', 0.45);
}

function drawVane(ctx, x, y, twin) {
  line(ctx, x, y + 74, x, y - 34, '#8a84bc', 5);
  circle(ctx, x, y - 40, 7, '#ffd97a');
  const dir = twin ? 1 : -1;
  line(ctx, x - dir * 30, y - 18, x + dir * 30, y - 18, '#c9c2e8', 4);
  poly(ctx, [[x + dir * 44, y - 18], [x + dir * 26, y - 27], [x + dir * 26, y - 9]], '#ffd97a');
  poly(ctx, [[x - dir * 30, y - 18], [x - dir * 44, y - 30], [x - dir * 40, y - 18], [x - dir * 44, y - 6]], '#c6503f');
  // Little crescent finial
  circle(ctx, x, y + 6, 10, '#ffe9a8');
  circle(ctx, x + 5, y + 2, 8.5, '#1d2450');
  line(ctx, x - 22, y + 34, x + 22, y + 34, '#8a84bc', 3);
  star(ctx, x - 22, y + 34, 6, '#cfe0ff');
  star(ctx, x + 22, y + 34, 6, '#cfe0ff');
}

function drawChartBoard(ctx, x, y, twin) {
  line(ctx, x - 34, y + 96, x - 16, y + 34, '#5c4028', 6);
  line(ctx, x + 34, y + 96, x + 16, y + 34, '#5c4028', 6);
  roundRect(ctx, x - 52, y - 46, 104, 84, 6, '#f4e8cc');
  roundRect(ctx, x - 52, y - 46, 104, 84, 6, null);
  ctx.save(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x - 52, y - 46, 104, 84, 6); ctx.stroke(); ctx.restore();
  const pts = [[-36, 22], [-18, -6], [0, 10], [14, -22], [34, -2], [24, 24]];
  ctx.save(); ctx.strokeStyle = 'rgba(90,84,142,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach(([dx, dy], i) => {
    if (twin && i === 3) return; // the missing star breaks the line too
    if (i === 0 || (twin && i === 4)) ctx.moveTo(x + dx, y + dy);
    else ctx.lineTo(x + dx, y + dy);
  });
  ctx.stroke(); ctx.restore();
  pts.forEach(([dx, dy], i) => {
    if (twin && i === 3) return;
    star(ctx, x + dx, y + dy, i === 3 ? 9 : 6.5, '#5a548e');
  });
  rect(ctx, x - 38, y + 28, 52, 4, 'rgba(90,84,142,0.5)');
  rect(ctx, x - 38, y + 34, 34, 4, 'rgba(90,84,142,0.35)');
}

function drawRocket(ctx, x, y, twin) {
  ctx.save(); ctx.translate(x, y);
  const fin = twin ? '#2ec4b6' : '#c6503f';
  poly(ctx, [[-11, 6], [-26, 34], [-9, 34]], fin);
  poly(ctx, [[11, 6], [26, 34], [9, 34]], fin);
  if (twin) poly(ctx, [[-4, 12], [0, 36], [4, 12]], fin);
  const body = ctx.createLinearGradient(-13, 0, 13, 0);
  body.addColorStop(0, '#c9c2e8'); body.addColorStop(0.5, '#fdfaff'); body.addColorStop(1, '#a8a2cc');
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.quadraticCurveTo(14, -18, 13, 12);
  ctx.lineTo(13, 34); ctx.lineTo(-13, 34); ctx.lineTo(-13, 12);
  ctx.quadraticCurveTo(-14, -18, 0, -42);
  ctx.fillStyle = body; ctx.fill();
  poly(ctx, [[0, -42], [10, -20], [-10, -20]], '#c6503f');
  circle(ctx, 0, -4, 8, '#7fd4e8');
  ctx.save(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -4, 8, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  rect(ctx, -13, 24, 26, 6, '#e8b34b');
  ctx.restore();
}

function drawBooks(ctx, x, y) {
  const books = [[64, 13, '#7a4a8c'], [56, 12, '#3f7d8c'], [46, 11, '#c6503f']];
  let by = y;
  for (const [w, h, c] of books) {
    by -= h;
    roundRect(ctx, x - w / 2, by, w, h, 3, c);
    rect(ctx, x - w / 2 + 6, by + 3, w - 20, 3, 'rgba(255,255,255,0.5)');
  }
  star(ctx, x, by - 12, 8, '#ffd97a');
}

function drawCocoa(ctx, x, y, t) {
  roundRect(ctx, x - 15, y - 8, 30, 26, 5, '#c6503f');
  ctx.beginPath(); ctx.arc(x + 19, y + 5, 9, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = '#a83e30'; ctx.lineWidth = 5; ctx.stroke();
  ellipse(ctx, x, y - 8, 15, 5, '#6a3a22');
  ellipse(ctx, x - 4, y - 9, 6, 2.4, '#a86a42');
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const dx of [-7, 4]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 18);
    ctx.quadraticCurveTo(x + dx + Math.sin(t * 2.4 + dx) * 5, y - 30, x + dx, y - 42);
    ctx.stroke();
  }
  ctx.restore();
  star(ctx, x, y + 6, 7, '#ffe9a8');
}

function drawNotebook(ctx, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08);
  roundRect(ctx, -26, -8, 52, 16, 3, '#3f7d8c');
  rect(ctx, -22, -5, 44, 10, '#f4e8cc');
  for (let i = 0; i < 3; i++) rect(ctx, -18, -3 + i * 4, 30 - i * 6, 2, 'rgba(90,84,142,0.6)');
  line(ctx, 8, -12, 30, -20, '#e8b34b', 4);
  ctx.restore();
}
})();
