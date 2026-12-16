// Small deterministic drawing helpers shared by every scene.
// Classic scripts (not ES modules) so the game also opens from file://.
window.TL = window.TL || {};
TL.primitives = (() => {
// Scenes are drawn twice from the same code, so anything random here
// must come from a fixed seed: both panels then match exactly,
// except for the deliberate differences each scene switches on.

function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function rect(ctx, x, y, w, h, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function glow(ctx, x, y, r, color, alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function star(ctx, x, y, r, fill, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function sparkle(ctx, x, y, r, fill) {
  poly(ctx, [[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y],
    [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22],
    [x - r, y], [x - r * 0.22, y - r * 0.22]], fill);
}

function lantern(ctx, x, y, r, body, trim = '#7a2d1d') {
  glow(ctx, x, y, r * 3.1, body, 0.30);
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.save();
  ctx.strokeStyle = 'rgba(90,30,20,0.45)';
  ctx.lineWidth = 1.4;
  for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * 0.82 * Math.cos(k * Math.PI * 0.8)), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  rect(ctx, x - r * 0.34, y - r - 4, r * 0.68, 6, trim);
  rect(ctx, x - r * 0.34, y + r - 2, r * 0.68, 6, trim);
  line(ctx, x, y + r + 4, x, y + r + 15, '#e8b34b', 2.5);
  circle(ctx, x, y + r + 18, 3, '#e8b34b');
}

function bird(ctx, x, y, s, stroke) {
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.quadraticCurveTo(x - s * 0.45, y - s * 0.75, x, y);
  ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.75, x + s, y);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function catSilhouette(ctx, x, y, s, fill) {
  ellipse(ctx, x, y, s * 0.95, s * 0.62, fill);            // body
  circle(ctx, x + s * 0.82, y - s * 0.52, s * 0.46, fill); // head
  poly(ctx, [[x + s * 0.48, y - s * 0.82], [x + s * 0.62, y - s * 1.25], [x + s * 0.86, y - s * 0.9]], fill);
  poly(ctx, [[x + s * 0.92, y - s * 0.92], [x + s * 1.18, y - s * 1.22], [x + s * 1.24, y - s * 0.78]], fill);
  ctx.beginPath();                                          // tail
  ctx.moveTo(x - s * 0.9, y - s * 0.1);
  ctx.quadraticCurveTo(x - s * 1.7, y - s * 0.5, x - s * 1.55, y - s * 1.25);
  ctx.strokeStyle = fill;
  ctx.lineWidth = s * 0.24;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, x + s * 0.98, y - s * 0.58, s * 0.07, '#ffd97a'); // eye
}

function windowGrid(ctx, x, y, cols, rows, dx, dy, w, h, lit, dark, seed) {
  const rand = seededRandom(seed);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const on = rand() > 0.38;
      roundRect(ctx, x + c * dx, y + r * dy, w, h, 2, on ? lit : dark);
    }
  }
}

function stringLights(ctx, x1, y1, x2, y2, sag, count, colors, t, specialIndex = -1, specialColor = null) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const k = count === 1 ? 0 : i / (count - 1);
    const x = x1 + (x2 - x1) * k;
    const y = y1 + (y2 - y1) * k + Math.sin(k * Math.PI) * sag;
    points.push([x, y]);
  }
  ctx.beginPath();
  ctx.moveTo(x1, y1 - 14);
  for (const [x, y] of points) ctx.lineTo(x, y - 14);
  ctx.lineTo(x2, y2 - 14);
  ctx.strokeStyle = 'rgba(30,20,40,0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
  points.forEach(([x, y], i) => {
    const flicker = 0.92 + 0.08 * Math.sin(t * 2.4 + i * 1.7);
    const color = i === specialIndex && specialColor ? specialColor : colors[i % colors.length];
    line(ctx, x, y - 14, x, y - 6, 'rgba(30,20,40,0.8)', 2);
    glow(ctx, x, y, 26 * flicker, color, 0.4);
    ellipse(ctx, x, y, 8, 10, color);
    ellipse(ctx, x - 2.5, y - 3, 2.6, 3.6, 'rgba(255,255,255,0.75)');
  });
  return points;
}

return { seededRandom, circle, ellipse, roundRect, rect, line, poly, glow, star, sparkle, lantern, bird, catSilhouette, windowGrid, stringLights };
})();
