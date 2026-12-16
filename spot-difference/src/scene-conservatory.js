// Level 2 — The Clockwork Conservatory. Nine differences.
(() => {
const {
  seededRandom, circle, ellipse, roundRect, rect, line, poly,
  glow, sparkle, star, lantern, bird, catSilhouette, windowGrid, stringLights,
} = TL.primitives;

const conservatoryLevel = {
  id: 'conservatory',
  title: 'Clockwork Conservatory',
  subtitle: 'Glass, brass and very patient plants',
  difficulty: 'Medium',
  time: 180,
  differences: [
    { x: 300, y: 118, r: 44, label: 'The great clock tells another time' },
    { x: 108, y: 196, r: 32, label: 'A hanging lamp changed colour' },
    { x: 452, y: 210, r: 32, label: 'A butterfly lost its spots' },
    { x: 150, y: 392, r: 36, label: 'The roses bloomed violet' },
    { x: 512, y: 352, r: 34, label: 'A red book became green' },
    { x: 368, y: 480, r: 34, label: 'The watering can vanished' },
    { x: 196, y: 108, r: 30, label: 'A star appeared in the glass' },
    { x: 300, y: 430, r: 38, label: 'The fountain fish jumped out' },
    { x: 94, y: 398, r: 38, label: 'A fern grew a golden frond' },
  ],
  draw(ctx, twin, t) {
    // Glasshouse air
    const air = ctx.createLinearGradient(0, 0, 0, 540);
    air.addColorStop(0, '#bfe3d8');
    air.addColorStop(0.5, '#e9f2d8');
    air.addColorStop(1, '#f7e8c3');
    rect(ctx, 0, 0, 600, 540, air);
    glow(ctx, 300, 90, 300, '#fff3c4', 0.55);

    // Dome ribs and panes
    ctx.save();
    ctx.strokeStyle = 'rgba(46,94,84,0.55)';
    ctx.lineWidth = 3;
    for (const r of [120, 190, 262, 338]) {
      ctx.beginPath(); ctx.arc(300, 330, r, Math.PI, Math.PI * 2); ctx.stroke();
    }
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      line(ctx, 300 + Math.cos(a) * 60, 330 + Math.sin(a) * 60,
        300 + Math.cos(a) * 345, 330 + Math.sin(a) * 345, 'rgba(46,94,84,0.45)', 2.5);
    }
    ctx.restore();
    rect(ctx, 0, 326, 600, 8, '#2e5e54');
    // Sunbeams
    ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = '#fff0b0';
    poly(ctx, [[150, 0], [250, 0], [420, 540], [300, 540]], '#fff0b0');
    poly(ctx, [[360, 0], [430, 0], [600, 470], [540, 540]], '#fff0b0');
    ctx.restore();

    // Arched windows and hanging vines along the back wall
    for (const ax of [86, 214, 386, 514]) {
      ctx.save();
      ctx.strokeStyle = 'rgba(46,94,84,0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ax - 42, 326);
      ctx.lineTo(ax - 42, 252);
      ctx.arc(ax, 252, 42, Math.PI, Math.PI * 2);
      ctx.lineTo(ax + 42, 326);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax, 210); ctx.lineTo(ax, 326);
      ctx.moveTo(ax - 42, 278); ctx.lineTo(ax + 42, 278);
      ctx.strokeStyle = 'rgba(46,94,84,0.25)';
      ctx.stroke();
      ctx.restore();
    }
    const vineRand = seededRandom(2468);
    for (const vx of [34, 158, 442, 566]) {
      const v = vx;
      const vlen = 44 + vineRand() * 40;
      ctx.save();
      ctx.strokeStyle = 'rgba(63,138,82,0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(vx, 150 + vineRand() * 40);
      ctx.quadraticCurveTo(vx + 12, 190 + vlen * 0.4, vx - 4, 196 + vlen);
      ctx.stroke();
      ctx.restore();
      for (let j = 0; j < 6; j++) {
        const k = j / 6;
        ellipse(ctx, vx + Math.sin(k * 5 + v) * 9, 168 + vlen * k, 10, 4.5,
          j % 2 ? '#57a863' : '#3f8a52', 0.7 + k);
      }
    }

    // Difference 7: star in the glass
    if (twin) {
      glow(ctx, 196, 108, 40, '#ffd97a', 0.7);
      star(ctx, 196, 108, 17, '#f2b33d');
      star(ctx, 196, 108, 8, '#ffe9a8');
    } else {
      sparkle(ctx, 196, 108, 7, 'rgba(255,255,255,0.8)');
    }
    bird(ctx, 452, 84, 12, 'rgba(46,94,84,0.7)');
    bird(ctx, 120, 66, 9, 'rgba(46,94,84,0.6)');

    // Great clock (difference 1: hand positions)
    drawClock(ctx, 300, 118, twin);

    // Hanging lamps (difference 2: left lamp colour)
    drawLamp(ctx, 108, 196, twin ? '#2ec4b6' : '#ff8a5c', t, 0);
    drawLamp(ctx, 492, 196, '#ffb35c', t, 2.4);
    drawLamp(ctx, 300, 236, '#ffd97a', t, 4.2);

    // Back shelves of plants and books
    drawShelf(ctx, 24, 300, 150);
    drawShelf(ctx, 426, 300, 150);
    // Difference 5: one book spine
    const bookColors = ['#7a4a8c', '#3f7d8c', twin ? '#4c9a5c' : '#c6503f', '#e8b34b', '#5c6e9a'];
    bookColors.forEach((c, i) => {
      roundRect(ctx, 478 + i * 17, 316, 13, 38, 2, c);
      rect(ctx, 480 + i * 17, 322, 9, 3, 'rgba(255,255,255,0.55)');
    });
    const leftBooks = ['#c6503f', '#e8b34b', '#3f7d8c', '#7a4a8c'];
    leftBooks.forEach((c, i) => roundRect(ctx, 40 + i * 17, 316, 13, 38, 2, c));

    // Floor tiles
    poly(ctx, [[0, 470], [600, 470], [600, 540], [0, 540]], '#cdbb96');
    ctx.save(); ctx.strokeStyle = 'rgba(120,95,60,0.4)'; ctx.lineWidth = 2;
    for (let x = -100; x < 700; x += 62) line(ctx, x, 470, x - 46, 540, 'rgba(120,95,60,0.4)', 2);
    line(ctx, 0, 492, 600, 492, 'rgba(120,95,60,0.4)', 2);
    line(ctx, 0, 518, 600, 518, 'rgba(120,95,60,0.4)', 2);
    ctx.restore();

    // Fountain (difference 8: jumping fish)
    drawFountain(ctx, 300, 452, t);
    if (twin) {
      ctx.save(); ctx.translate(300, 416); ctx.rotate(-0.5);
      ellipse(ctx, 0, 0, 19, 8, '#f28c4b');
      poly(ctx, [[16, 0], [28, -9], [28, 9]], '#e8763a');
      circle(ctx, -11, -2, 2.4, '#5c2e14');
      ctx.restore();
      for (const dx of [-16, -4, 10]) {
        ctx.save(); ctx.globalAlpha = 0.75;
        circle(ctx, 300 + dx, 434 + Math.abs(dx) * 0.4, 3, '#7fd4e8');
        ctx.restore();
      }
    }

    // Plants: fern left (difference 9), roses (difference 4), palms
    drawFern(ctx, 70, 430, twin);
    drawRoses(ctx, 150, 408, twin ? '#9a5ce8' : '#e84a6e');
    drawPalm(ctx, 528, 438, 1);
    drawPalm(ctx, 232, 452, 0.72);
    drawPotPlant(ctx, 428, 466, '#e8763a');
    drawPotPlant(ctx, 96, 486, '#3f7d8c');

    // Difference 6: watering can
    if (!twin) drawWateringCan(ctx, 368, 480);

    // Butterflies (difference 3: spots)
    drawButterfly(ctx, 452, 210 + Math.sin(t * 2) * 5, '#f28c4b', !twin, t);
    drawButterfly(ctx, 168, 252 + Math.cos(t * 1.7) * 5, '#7a9ae8', true, t + 2);
    drawButterfly(ctx, 520, 128 + Math.sin(t * 2.3 + 1) * 4, '#e86aa8', true, t + 4);

    // Drifting pollen
    const rand = seededRandom(515);
    for (let i = 0; i < 36; i++) {
      const x = (rand() * 600 + t * (4 + rand() * 6)) % 600;
      const y = 90 + rand() * 380 + Math.sin(t + i) * 6;
      ctx.save(); ctx.globalAlpha = 0.35;
      circle(ctx, x, y, 1.8, '#fff3c4');
      ctx.restore();
    }
  },
};

TL.conservatoryLevel = conservatoryLevel;

function drawClock(ctx, x, y, twin) {
  glow(ctx, x, y, 84, '#ffd97a', 0.45);
  circle(ctx, x, y, 52, '#8a5a2e');
  circle(ctx, x, y, 46, '#fdf6e0');
  circle(ctx, x, y, 46, null);
  ctx.save();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx, x + Math.cos(a) * (big ? 34 : 38), y + Math.sin(a) * (big ? 34 : 38),
      x + Math.cos(a) * 42, y + Math.sin(a) * 42, '#5c4020', big ? 4 : 2);
  }
  // Original reads ten past ten; the twin reads twenty-five to four.
  const hourAngle = twin ? ((3.58 / 12) * Math.PI * 2 - Math.PI / 2)
    : ((10.17 / 12) * Math.PI * 2 - Math.PI / 2);
  const minuteAngle = twin ? ((35 / 60) * Math.PI * 2 - Math.PI / 2)
    : ((10 / 60) * Math.PI * 2 - Math.PI / 2);
  line(ctx, x, y, x + Math.cos(hourAngle) * 24, y + Math.sin(hourAngle) * 24, '#3a2a14', 6);
  line(ctx, x, y, x + Math.cos(minuteAngle) * 36, y + Math.sin(minuteAngle) * 36, '#3a2a14', 4);
  circle(ctx, x, y, 5, '#c6503f');
  // Pendulum case below
  roundRect(ctx, x - 16, y + 52, 32, 54, 8, '#8a5a2e');
  roundRect(ctx, x - 11, y + 58, 22, 42, 6, '#e9f2d8');
  line(ctx, x, y + 60, x + 7, y + 92, '#5c4020', 3);
  circle(ctx, x + 8, y + 95, 7, '#e8b34b');
}

function drawLamp(ctx, x, y, color, t, phase) {
  line(ctx, x, y - 96, x, y - 18, 'rgba(46,70,60,0.8)', 2.5);
  const sway = Math.sin(t * 1.2 + phase) * 2;
  glow(ctx, x + sway, y, 58, color, 0.5);
  poly(ctx, [[x + sway - 22, y + 12], [x + sway, y - 20], [x + sway + 22, y + 12]], '#2e5e54');
  ellipse(ctx, x + sway, y + 14, 15, 11, color);
  ellipse(ctx, x + sway - 4, y + 10, 4, 5, 'rgba(255,255,255,0.8)');
}

function drawShelf(ctx, x, y, w) {
  rect(ctx, x, y + 54, w, 8, '#7a4a2e');
  rect(ctx, x, y + 118, w, 8, '#7a4a2e');
  line(ctx, x + 8, y + 62, x + 8, y + 118, '#7a4a2e', 6);
  line(ctx, x + w - 8, y + 62, x + w - 8, y + 118, '#7a4a2e', 6);
  const rand = seededRandom(x * 7 + 3);
  for (let i = 0; i < 4; i++) {
    const px = x + 22 + i * 34;
    poly(ctx, [[px - 11, y + 54], [px + 11, y + 54], [px + 8, y + 34], [px - 8, y + 34]], '#b45a36');
    for (let j = 0; j < 6; j++) {
      const a = -Math.PI / 2 + (rand() - 0.5) * 1.7;
      ellipse(ctx, px + Math.cos(a) * 15, y + 30 + Math.sin(a) * 15, 11, 4.5,
        j % 2 ? '#3f8a52' : '#57a863', a);
    }
  }
}

function drawFountain(ctx, x, y, t) {
  ellipse(ctx, x, y + 34, 96, 20, '#9ab8a8');
  ellipse(ctx, x, y + 30, 88, 16, '#7fd4e8');
  ctx.save(); ctx.globalAlpha = 0.55;
  for (let i = 0; i < 5; i++) {
    const w = 20 + i * 15 + Math.sin(t * 2 + i) * 3;
    ctx.beginPath(); ctx.ellipse(x, y + 30, w, w * 0.18, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
  poly(ctx, [[x - 13, y + 30], [x + 13, y + 30], [x + 8, y - 22], [x - 8, y - 22]], '#8aa898');
  ellipse(ctx, x, y - 26, 42, 10, '#9ab8a8');
  ellipse(ctx, x, y - 29, 36, 7, '#a8e4f2');
  poly(ctx, [[x - 6, y - 28], [x + 6, y - 28], [x + 3, y - 56], [x - 3, y - 56]], '#8aa898');
  circle(ctx, x, y - 60, 8, '#c9a24b');
  ctx.save(); ctx.strokeStyle = 'rgba(127,212,232,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 58);
    ctx.quadraticCurveTo(x + dir * 34, y - 66, x + dir * 40, y - 28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + dir * 34, y - 26);
    ctx.quadraticCurveTo(x + dir * 62, y - 18, x + dir * 68, y + 26);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFern(ctx, x, y, golden) {
  poly(ctx, [[x - 26, y + 58], [x + 26, y + 58], [x + 19, y + 18], [x - 19, y + 18]], '#b45a36');
  rect(ctx, x - 28, y + 12, 56, 10, '#c96a42');
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 74 - Math.abs(i - 4) * 7;
    const isGolden = golden && i === 6;
    const color = isGolden ? '#f2b33d' : (i % 2 ? '#2e7a46' : '#3f9a58');
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = isGolden ? 6 : 4.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y + 16);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y + 16 + Math.sin(a) * len * 0.75,
      x + Math.cos(a) * len, y + 16 + Math.sin(a) * len + 16);
    ctx.stroke();
    ctx.restore();
    for (let j = 1; j <= 4; j++) {
      const k = j / 5;
      ellipse(ctx, x + Math.cos(a) * len * k, y + 16 + Math.sin(a) * len * k + k * k * 12,
        12 - j * 1.6, 4, color, a + 0.7);
    }
  }
}

function drawRoses(ctx, x, y, bloom) {
  const rand = seededRandom(777);
  for (let i = 0; i < 26; i++) {
    const px = x + (rand() - 0.5) * 96, py = y + (rand() - 0.5) * 62;
    ellipse(ctx, px, py, 15, 8, i % 2 ? '#2e7a46' : '#3f9a58', rand() * 3);
  }
  const spots = [[-34, -18], [-8, -30], [22, -20], [-22, 8], [6, -2], [34, 6], [-2, 24], [26, 28]];
  for (const [dx, dy] of spots) {
    circle(ctx, x + dx, y + dy, 11, bloom);
    circle(ctx, x + dx, y + dy, 6.5, 'rgba(255,255,255,0.35)');
    circle(ctx, x + dx, y + dy, 3, 'rgba(90,20,50,0.55)');
  }
  poly(ctx, [[x - 42, y + 62], [x + 42, y + 62], [x + 34, y + 30], [x - 34, y + 30]], '#8a5a2e');
  rect(ctx, x - 45, y + 24, 90, 10, '#a06a38');
}

function drawPalm(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 40); ctx.quadraticCurveTo(8, -30, 2, -86);
  ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i - 3.5) * 0.42;
    ctx.beginPath();
    ctx.moveTo(2, -86);
    ctx.quadraticCurveTo(2 + Math.cos(a) * 52, -86 + Math.sin(a) * 46,
      2 + Math.cos(a) * 84, -86 + Math.sin(a) * 62 + 26);
    ctx.strokeStyle = i % 2 ? '#2e7a46' : '#46a35e'; ctx.lineWidth = 6; ctx.stroke();
  }
  poly(ctx, [[-26, 66], [26, 66], [19, 34], [-19, 34]], '#b45a36');
  ctx.restore();
}

function drawPotPlant(ctx, x, y, pot) {
  poly(ctx, [[x - 20, y + 34], [x + 20, y + 34], [x + 15, y + 4], [x - 15, y + 4]], pot);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.4;
    ellipse(ctx, x + Math.cos(a) * 24, y + Math.sin(a) * 24, 16, 6,
      i % 2 ? '#3f9a58' : '#2e7a46', a);
  }
  circle(ctx, x, y - 26, 7, '#ffd97a');
}

function drawWateringCan(ctx, x, y) {
  roundRect(ctx, x - 24, y - 12, 48, 34, 7, '#3f8a9a');
  poly(ctx, [[x - 22, y - 2], [x - 48, y - 22], [x - 42, y - 30], [x - 16, y - 12]], '#35707e');
  circle(ctx, x - 46, y - 27, 8, '#2c5e6a');
  ctx.beginPath();
  ctx.arc(x + 28, y + 2, 15, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = '#35707e'; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 14, 17, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#35707e'; ctx.lineWidth = 5; ctx.stroke();
  ellipse(ctx, x - 4, y + 2, 9, 12, 'rgba(255,255,255,0.35)');
}

function drawButterfly(ctx, x, y, color, spotted, t) {
  const flap = 0.55 + 0.45 * Math.abs(Math.sin(t * 7 + x));
  ctx.save(); ctx.translate(x, y);
  for (const dir of [-1, 1]) {
    ellipse(ctx, dir * 13 * flap, -7, 14 * flap, 10, color, dir * -0.5);
    ellipse(ctx, dir * 11 * flap, 8, 11 * flap, 8, color, dir * 0.55);
    if (spotted) {
      circle(ctx, dir * 15 * flap, -9, 3.4, '#fff3d6');
      circle(ctx, dir * 10 * flap, 7, 2.6, '#fff3d6');
    }
  }
  ellipse(ctx, 0, 0, 3.4, 13, '#4c3421');
  line(ctx, 0, -12, -8, -22, '#4c3421', 2);
  line(ctx, 0, -12, 8, -22, '#4c3421', 2);
  ctx.restore();
}
})();
