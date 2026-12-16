// Level 1 — Lantern Harbor at dusk. Seven differences.
(() => {
const {
  seededRandom, circle, ellipse, roundRect, rect, line, poly,
  glow, sparkle, star, lantern, bird, catSilhouette, windowGrid, stringLights,
} = TL.primitives;

const harborLevel = {
  id: 'harbor',
  title: 'Lantern Harbor',
  subtitle: 'Dusk over the old ferry pier',
  difficulty: 'Easy',
  time: 150,
  differences: [
    { x: 502, y: 78, r: 40, label: 'The moon changed its face' },
    { x: 230, y: 179, r: 30, label: 'One string lantern turned teal' },
    { x: 414, y: 344, r: 42, label: 'A sail lost its red stripe' },
    { x: 132, y: 292, r: 28, label: 'A harbour window went dark' },
    { x: 96, y: 466, r: 38, label: 'The pier cat wandered off' },
    { x: 292, y: 104, r: 30, label: 'A third gull joined the sky' },
    { x: 512, y: 452, r: 34, label: 'The fish sign flipped its tail' },
  ],
  draw(ctx, twin, t) {
    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, '#2b2350');
    sky.addColorStop(0.45, '#6b3a6e');
    sky.addColorStop(0.78, '#c65d4e');
    sky.addColorStop(1, '#f2a65a');
    rect(ctx, 0, 0, 600, 540, sky);

    const rand = seededRandom(7101);
    for (let i = 0; i < 90; i++) {
      const x = rand() * 600, y = rand() * 210;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i));
      ctx.save(); ctx.globalAlpha = tw * (1 - y / 260);
      if (i % 9 === 0) sparkle(ctx, x, y, 5, '#ffe9b8');
      else circle(ctx, x, y, rand() * 1.6 + 0.6, '#fff3d6');
      ctx.restore();
    }

    // Difference 1: crescent moon vs full moon
    glow(ctx, 502, 78, 86, '#ffd97a', 0.5);
    circle(ctx, 502, 78, 30, '#ffe9a8');
    circle(ctx, 492, 70, 6, '#f2d488');
    circle(ctx, 514, 90, 4.5, '#f2d488');
    if (!twin) circle(ctx, 520, 66, 27, '#3a2a5c');

    // Difference 6: two gulls vs three
    bird(ctx, 238, 92, 15, '#2e2148');
    bird(ctx, 332, 128, 11, '#2e2148');
    if (twin) bird(ctx, 292, 104, 13, '#2e2148');

    // Far mountains and pagoda hill
    poly(ctx, [[0, 300], [90, 205], [175, 268], [255, 190], [350, 282], [440, 215], [530, 285], [600, 240], [600, 360], [0, 360]], '#4a3062');
    poly(ctx, [[0, 330], [120, 258], [250, 322], [390, 262], [600, 330], [600, 380], [0, 380]], '#38264e');
    drawPagoda(ctx, 74, 262);

    // Harbour buildings
    const buildings = [
      [8, 292, 74, 96, '#5b3350'], [88, 272, 88, 116, '#6e3b52'],
      [182, 300, 66, 88, '#54304e'], [430, 286, 78, 102, '#63374f'],
      [514, 300, 80, 88, '#57324d'],
    ];
    for (const [x, y, w, h, c] of buildings) {
      rect(ctx, x, y, w, h, c);
      poly(ctx, [[x - 5, y], [x + w / 2, y - 22], [x + w + 5, y]], '#33203f');
    }
    windowGrid(ctx, 20, 312, 3, 3, 20, 24, 11, 14, '#ffd97a', '#2c1e3e', 41);
    windowGrid(ctx, 196, 318, 3, 2, 18, 26, 10, 13, '#ffca6a', '#2c1e3e', 42);
    windowGrid(ctx, 444, 306, 3, 3, 20, 24, 11, 14, '#ffd97a', '#2c1e3e', 43);
    windowGrid(ctx, 528, 318, 3, 2, 20, 26, 11, 13, '#ffca6a', '#2c1e3e', 44);
    // Windows of the tall house, with difference 4 as one special pane
    windowGrid(ctx, 100, 292, 3, 3, 24, 28, 13, 16, '#ffd97a', '#2c1e3e', 45);
    roundRect(ctx, 124, 284, 16, 18, 2, twin ? '#241836' : '#ffe9a8');
    if (!twin) glow(ctx, 132, 293, 30, '#ffd97a', 0.45);
    line(ctx, 132, 284, 132, 302, '#6e3b52', 2);
    line(ctx, 124, 293, 140, 293, '#6e3b52', 2);

    // Water
    const water = ctx.createLinearGradient(0, 386, 0, 540);
    water.addColorStop(0, '#7a4460');
    water.addColorStop(0.25, '#4c3565');
    water.addColorStop(1, '#241b40');
    rect(ctx, 0, 386, 600, 154, water);
    const wrand = seededRandom(920);
    for (let i = 0; i < 70; i++) {
      const x = wrand() * 600, y = 394 + wrand() * 138, len = 12 + wrand() * 42;
      const drift = Math.sin(t * 1.6 + i * 2.1) * 4;
      ctx.save(); ctx.globalAlpha = 0.16 + wrand() * 0.3;
      line(ctx, x + drift, y, x + drift + len, y, i % 4 ? '#f2a65a' : '#ffe9a8', 2.2);
      ctx.restore();
    }
    // Moon path on the water
    for (let i = 0; i < 9; i++) {
      const y = 398 + i * 15, w = 16 + i * 7;
      ctx.save(); ctx.globalAlpha = 0.34 - i * 0.028;
      line(ctx, 502 - w / 2 + Math.sin(t * 2 + i) * 3, y, 502 + w / 2, y, '#ffe9a8', 3);
      ctx.restore();
    }

    // Boats
    drawBoat(ctx, 268, 408, 0.82, '#f4e3c2', '#c6503f', t, 0);
    // Difference 3: striped sail vs plain sail
    drawBoat(ctx, 398, 392, 1.12, '#fdf3da', twin ? null : '#c6503f', t, 2.2);
    drawBoat(ctx, 84, 424, 0.6, '#e8d5ae', '#3f7d8c', t, 4.1);

    // Pier foreground
    poly(ctx, [[0, 486], [600, 470], [600, 540], [0, 540]], '#2a1c38');
    for (let x = 6; x < 600; x += 34) line(ctx, x, 492 - x * 0.026, x - 8, 540, 'rgba(0,0,0,0.35)', 3);
    line(ctx, 0, 487, 600, 471, '#8a5a3b', 5);
    for (const x of [40, 180, 330, 470, 565]) {
      rect(ctx, x, 452 - x * 0.026, 9, 44, '#3a2547');
      circle(ctx, x + 4.5, 450 - x * 0.026, 7, '#4c3060');
    }
    // Crates and barrels
    roundRect(ctx, 196, 452, 44, 36, 3, '#7a4a2e');
    line(ctx, 196, 470, 240, 470, '#5c3620', 3);
    line(ctx, 218, 452, 218, 488, '#5c3620', 3);
    roundRect(ctx, 232, 462, 36, 28, 3, '#8a5836');
    ellipse(ctx, 452, 470, 17, 20, '#6e4028');
    line(ctx, 436, 460, 468, 460, '#4c2a18', 3);
    line(ctx, 436, 480, 468, 480, '#4c2a18', 3);

    // Difference 5: the pier cat
    if (!twin) catSilhouette(ctx, 96, 468, 21, '#1d142e');

    // Fish sign on a post (difference 7: tail direction)
    line(ctx, 512, 486, 512, 420, '#3a2547', 7);
    roundRect(ctx, 474, 424, 76, 52, 8, '#f4e3c2');
    roundRect(ctx, 479, 429, 66, 42, 6, '#c65d4e');
    const dir = twin ? -1 : 1;
    ellipse(ctx, 512 - dir * 4, 450, 17, 9, '#ffe9a8');
    poly(ctx, [[512 + dir * 12, 450], [512 + dir * 26, 440], [512 + dir * 26, 460]], '#ffe9a8');
    circle(ctx, 512 - dir * 13, 447, 2.6, '#7a2d1d');

    // String lanterns across the top (difference 2 at index 3)
    stringLights(ctx, 18, 128, 582, 112, 62, 9,
      ['#ff8a5c', '#ffd97a', '#ff6b6b', '#ffb35c'], t, 3, twin ? '#2ec4b6' : null);
    lantern(ctx, 44, 206, 17, '#ff7a59');
    lantern(ctx, 560, 196, 15, '#ffb35c');
    line(ctx, 44, 150, 44, 186, 'rgba(30,20,40,0.8)', 2);
    line(ctx, 560, 142, 560, 178, 'rgba(30,20,40,0.8)', 2);
  },
};

TL.harborLevel = harborLevel;

function drawPagoda(ctx, x, baseY) {
  const tiers = [[46, 0], [38, -34], [30, -64], [21, -90]];
  rect(ctx, x - 15, baseY - 26, 30, 28, '#2c1e3e');
  for (const [w, dy] of tiers) {
    rect(ctx, x - w / 2 + 7, baseY + dy - 22, w - 14, 24, '#3a2850');
    poly(ctx, [[x - w / 2 - 6, baseY + dy - 20], [x, baseY + dy - 38], [x + w / 2 + 6, baseY + dy - 20]], '#1f1533');
    roundRect(ctx, x - 4, baseY + dy - 16, 8, 11, 2, '#ffd97a');
  }
  line(ctx, x, baseY - 128, x, baseY - 146, '#ffd97a', 2.5);
  circle(ctx, x, baseY - 149, 3.5, '#ffd97a');
}

function drawBoat(ctx, x, y, s, sail, stripe, t, phase) {
  const bob = Math.sin(t * 1.4 + phase) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  glow(ctx, 0, 6, 62, '#ffb35c', 0.22);
  line(ctx, 0, 8, 0, -86, '#4c2a18', 4);
  poly(ctx, [[4, -84], [4, -8], [52, -8]], sail);
  poly(ctx, [[-4, -76], [-4, -8], [-40, -8]], '#e8d5ae');
  if (stripe) {
    poly(ctx, [[4, -52], [4, -34], [34, -34], [24, -52]], stripe);
  }
  poly(ctx, [[0, -86], [22, -80], [0, -73]], '#c6503f');
  poly(ctx, [[-56, 6], [58, 6], [42, 26], [-38, 26]], '#5c3620');
  rect(ctx, -56, 2, 114, 7, '#7a4a2e');
  lantern(ctx, 44, -2, 8, '#ffb35c');
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.3;
  ellipse(ctx, x, y + 34 * s, 58 * s, 6, '#f2a65a');
  ctx.restore();
}
})();
