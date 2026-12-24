// sprites.js — every drawn thing in the valley, procedural canvas art:
// the lantern-keeper, villagers, motorbike, boat, houses, market stalls,
// trees, the lighthouse, waterfall, suspension bridge, windmill and shrine.

export function shadow(ctx, x, y, rx, ry, alpha = 0.28) {
  ctx.fillStyle = `rgba(10,30,20,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function rrect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function drawRoundTree(ctx, x, y, s, tone) {
  shadow(ctx, x + 8 * s, y + 4 * s, 34 * s, 11 * s);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 5 * s, y - 34 * s, 10 * s, 36 * s);
  const greens = tone === 2 ? ['#c96a92', '#e08cae', '#f2b8cc'] : tone ? ['#2c7a3c', '#37934a', '#4cab58'] : ['#256b34', '#2f8542', '#43a050'];
  circle(ctx, x - 22 * s, y - 52 * s, 27 * s, greens[0]);
  circle(ctx, x + 22 * s, y - 54 * s, 29 * s, greens[0]);
  circle(ctx, x, y - 76 * s, 36 * s, greens[1]);
  circle(ctx, x - 14 * s, y - 88 * s, 22 * s, greens[2]);
  circle(ctx, x + 16 * s, y - 70 * s, 18 * s, greens[2]);
  ctx.fillStyle = 'rgba(255,220,120,0.8)';
  for (let i = 0; i < 5; i++) circle(ctx, x + Math.sin(i * 2.4 + x) * 26 * s, y - (58 + (i * 13) % 34) * s, 3.2 * s, 'rgba(255,214,110,0.85)');
}

export function drawPineTree(ctx, x, y, s) {
  shadow(ctx, x + 7 * s, y + 3 * s, 26 * s, 9 * s);
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(x - 4 * s, y - 22 * s, 8 * s, 24 * s);
  const tiers = [[40, -18], [32, -48], [23, -76], [14, -100]];
  tiers.forEach(([w, top], i) => {
    ctx.fillStyle = ['#1e5c38', '#256e42', '#2d814c', '#37955a'][i];
    ctx.beginPath();
    ctx.moveTo(x - w * s, (y + top + 34) * 1);
    ctx.lineTo(x, y + top * s);
    ctx.lineTo(x + w * s, y + (top + 34) * s);
    ctx.closePath();
    ctx.fill();
  });
}

export function drawPalmTree(ctx, x, y, s, lean, time) {
  shadow(ctx, x + 16 * s, y + 4 * s, 30 * s, 9 * s, 0.22);
  const sway = Math.sin(time * 0.9 + x * 0.01) * 3 * s;
  const topX = x + lean * 34 * s + sway, topY = y - 104 * s;
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 9 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 10 * s, y - 56 * s, topX, topY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,58,30,0.6)';
  ctx.lineWidth = 2.4 * s;
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    const px = x + lean * 34 * s * t * t, py = y - 104 * s * t;
    ctx.beginPath(); ctx.moveTo(px - 5 * s, py); ctx.lineTo(px + 5 * s, py - 3 * s); ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const ex = topX + Math.cos(a) * 52 * s, ey = topY + Math.sin(a) * 20 * s + 22 * s;
    ctx.strokeStyle = i % 2 ? '#2f9e4f' : '#27a35c';
    ctx.lineWidth = 6.5 * s;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + Math.cos(a) * 34 * s, topY + Math.sin(a) * 12 * s - 14 * s, ex, ey);
    ctx.stroke();
  }
  circle(ctx, topX - 6 * s, topY + 7 * s, 6 * s, '#7a5226');
  circle(ctx, topX + 7 * s, topY + 8 * s, 5.4 * s, '#8a6238');
}

export function drawBamboo(ctx, x, y, s) {
  shadow(ctx, x + 6 * s, y + 3 * s, 24 * s, 8 * s, 0.2);
  for (let i = -2; i <= 2; i++) {
    const bx = x + i * 11 * s, h = (86 + ((i * 37) % 30 + 30) % 30) * s;
    ctx.strokeStyle = i % 2 ? '#5da24a' : '#6fb457';
    ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + i * 3 * s, y - h); ctx.stroke();
    ctx.strokeStyle = 'rgba(40,90,40,0.7)';
    ctx.lineWidth = 2 * s;
    for (let n = 1; n < 5; n++) {
      const ny = y - h * n / 5;
      ctx.beginPath(); ctx.moveTo(bx - 3 * s, ny); ctx.lineTo(bx + 3 * s + i * 3 * s * n / 5, ny); ctx.stroke();
    }
    ctx.strokeStyle = '#7cc463';
    ctx.lineWidth = 3.4 * s;
    for (let l = 0; l < 3; l++) {
      const ly = y - h + l * 14 * s;
      ctx.beginPath(); ctx.moveTo(bx + i * 3 * s, ly);
      ctx.quadraticCurveTo(bx + (l - 1) * 20 * s, ly - 8 * s, bx + (l - 1) * 30 * s, ly + 6 * s); ctx.stroke();
    }
  }
}

export function drawRock(ctx, x, y, s, grey = '#8b9494') {
  shadow(ctx, x + 5 * s, y + 3 * s, 24 * s, 8 * s, 0.24);
  ctx.fillStyle = grey;
  ctx.beginPath();
  ctx.moveTo(x - 24 * s, y);
  ctx.lineTo(x - 14 * s, y - 22 * s);
  ctx.lineTo(x + 2 * s, y - 30 * s);
  ctx.lineTo(x + 20 * s, y - 16 * s);
  ctx.lineTo(x + 24 * s, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y - 22 * s);
  ctx.lineTo(x + 2 * s, y - 30 * s);
  ctx.lineTo(x + 8 * s, y - 12 * s);
  ctx.lineTo(x - 6 * s, y - 8 * s);
  ctx.closePath();
  ctx.fill();
}

export function drawHouse(ctx, x, y, s, roof, wall, lit) {
  shadow(ctx, x + 12 * s, y + 6 * s, 62 * s, 16 * s);
  rrect(ctx, x - 52 * s, y - 62 * s, 104 * s, 64 * s, 4 * s, wall);
  ctx.fillStyle = 'rgba(120,80,40,0.35)';
  ctx.fillRect(x - 52 * s, y - 16 * s, 104 * s, 16 * s);
  // thatched roof with ridge and eaves
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 66 * s, y - 56 * s);
  ctx.lineTo(x, y - 112 * s);
  ctx.lineTo(x + 66 * s, y - 56 * s);
  ctx.lineTo(x + 52 * s, y - 50 * s);
  ctx.lineTo(x - 52 * s, y - 50 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,35,15,0.45)';
  ctx.lineWidth = 2.4 * s;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 13 * s, y - (104 - Math.abs(i) * 9) * s);
    ctx.lineTo(x + i * 15 * s, y - 54 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#8b9494';
  ctx.fillRect(x + 30 * s, y - 104 * s, 13 * s, 30 * s);
  ctx.fillStyle = '#6e7a7c';
  ctx.fillRect(x + 27 * s, y - 108 * s, 19 * s, 7 * s);
  if (lit) {
    for (let i = 0; i < 3; i++) {
      const puff = (performance.now() / 2600 + i / 3 + x * 0.001) % 1;
      circle(ctx, x + 36 * s + puff * 16 * s, y - 112 * s - puff * 34 * s,
        (4 + puff * 7) * s, `rgba(240,244,246,${0.4 * (1 - puff)})`);
    }
  }
  rrect(ctx, x - 13 * s, y - 44 * s, 26 * s, 46 * s, 8 * s, '#6b4423');
  circle(ctx, x + 7 * s, y - 22 * s, 2.6 * s, '#ffd76e');
  const win = lit ? '#ffca55' : '#bfe3ea';
  rrect(ctx, x - 42 * s, y - 46 * s, 20 * s, 20 * s, 3 * s, win);
  rrect(ctx, x + 22 * s, y - 46 * s, 20 * s, 20 * s, 3 * s, win);
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 2.4 * s;
  ctx.strokeRect(x - 42 * s, y - 46 * s, 20 * s, 20 * s);
  ctx.strokeRect(x + 22 * s, y - 46 * s, 20 * s, 20 * s);
  if (lit) {
    const g = ctx.createRadialGradient(x, y - 34 * s, 6, x, y - 34 * s, 90 * s);
    g.addColorStop(0, 'rgba(255,190,80,0.30)');
    g.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - 34 * s, 90 * s, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawStall(ctx, x, y, s, canopy, goods) {
  shadow(ctx, x + 8 * s, y + 5 * s, 48 * s, 13 * s);
  ctx.fillStyle = '#7a5226';
  ctx.fillRect(x - 44 * s, y - 30 * s, 88 * s, 10 * s);
  ctx.fillRect(x - 40 * s, y - 20 * s, 7 * s, 22 * s);
  ctx.fillRect(x + 33 * s, y - 20 * s, 7 * s, 22 * s);
  for (let i = 0; i < 7; i++) {
    circle(ctx, x - 34 * s + i * 11.5 * s, y - 36 * s - (i % 2) * 5 * s, 7.5 * s, goods[i % goods.length]);
  }
  ctx.fillStyle = canopy;
  ctx.beginPath();
  ctx.moveTo(x - 54 * s, y - 52 * s);
  ctx.lineTo(x, y - 84 * s);
  ctx.lineTo(x + 54 * s, y - 52 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = -2; i <= 2; i += 2) {
    ctx.beginPath();
    ctx.moveTo(x + i * 17 * s - 8 * s, y - 52 * s);
    ctx.lineTo(x + i * 6 * s, y - 84 * s);
    ctx.lineTo(x + i * 17 * s + 8 * s, y - 52 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x - 46 * s, y - 52 * s); ctx.lineTo(x - 46 * s, y - 28 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 46 * s, y - 52 * s); ctx.lineTo(x + 46 * s, y - 28 * s); ctx.stroke();
}

// The quest object: a stone lantern tower. Unlit it is grey and quiet;
// lit, its gold heart glows and throws a pillar of light into the sky.
export function drawLanternTower(ctx, x, y, s, lit, time, night) {
  if (lit) {
    const beamH = 340 * s * (0.45 + night * 0.75);
    const beam = ctx.createLinearGradient(0, y - 118 * s, 0, y - 118 * s - beamH);
    beam.addColorStop(0, `rgba(255,196,64,${0.34 + night * 0.3})`);
    beam.addColorStop(1, 'rgba(255,196,64,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 13 * s, y - 116 * s);
    ctx.lineTo(x - 30 * s, y - 116 * s - beamH);
    ctx.lineTo(x + 30 * s, y - 116 * s - beamH);
    ctx.lineTo(x + 13 * s, y - 116 * s);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(x, y - 96 * s, 4, x, y - 96 * s, (90 + night * 90) * s);
    glow.addColorStop(0, `rgba(255,205,90,${0.5 + night * 0.3})`);
    glow.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 96 * s, (90 + night * 90) * s, 0, Math.PI * 2); ctx.fill();
  }
  shadow(ctx, x + 8 * s, y + 4 * s, 30 * s, 10 * s);
  ctx.fillStyle = '#7d8587';
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y); ctx.lineTo(x - 13 * s, y - 66 * s);
  ctx.lineTo(x + 13 * s, y - 66 * s); ctx.lineTo(x + 20 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#98a1a3';
  ctx.fillRect(x - 17 * s, y - 74 * s, 34 * s, 10 * s);
  // lantern chamber
  rrect(ctx, x - 19 * s, y - 116 * s, 38 * s, 44 * s, 5 * s, '#5d4a33');
  const flicker = lit ? 0.9 + Math.sin(time * 7 + x) * 0.1 : 1;
  rrect(ctx, x - 13 * s, y - 110 * s, 26 * s, 32 * s, 4 * s, lit ? `rgba(255,${196 * flicker | 0},64,1)` : '#3d4a4d');
  if (lit) circle(ctx, x, y - 94 * s, 8 * s, '#fff3c4');
  ctx.strokeStyle = '#43331f';
  ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 110 * s); ctx.lineTo(x, y - 78 * s); ctx.stroke();
  // tiered roof + finial
  ctx.fillStyle = '#8a4a2b';
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, y - 114 * s); ctx.lineTo(x, y - 140 * s); ctx.lineTo(x + 30 * s, y - 114 * s);
  ctx.closePath(); ctx.fill();
  circle(ctx, x, y - 144 * s, 5.5 * s, lit ? '#ffd76e' : '#6e7a7c');
  // moss and carved band
  ctx.fillStyle = 'rgba(70,140,80,0.7)';
  ctx.fillRect(x - 16 * s, y - 30 * s, 10 * s, 26 * s);
  ctx.fillStyle = lit ? '#ffca55' : '#667274';
  ctx.fillRect(x - 14 * s, y - 58 * s, 28 * s, 5 * s);
}

export function drawLighthouse(ctx, x, y, s, time, night) {
  shadow(ctx, x + 14 * s, y + 6 * s, 52 * s, 15 * s);
  // rocky knoll
  ctx.fillStyle = '#7d8587';
  ctx.beginPath();
  ctx.moveTo(x - 86 * s, y + 8 * s); ctx.lineTo(x - 44 * s, y - 34 * s);
  ctx.lineTo(x + 40 * s, y - 38 * s); ctx.lineTo(x + 88 * s, y + 8 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#98a1a3';
  ctx.beginPath();
  ctx.moveTo(x - 44 * s, y - 34 * s); ctx.lineTo(x + 6 * s, y - 52 * s);
  ctx.lineTo(x + 40 * s, y - 38 * s); ctx.lineTo(x - 6 * s, y - 20 * s);
  ctx.closePath(); ctx.fill();
  // striped tower
  const topY = y - 268 * s;
  for (let i = 0; i < 5; i++) {
    const t0 = i / 5, t1 = (i + 1) / 5;
    const w0 = (34 - t0 * 13) * s, w1 = (34 - t1 * 13) * s;
    const y0 = y - 30 * s - t0 * 238 * s, y1 = y - 30 * s - t1 * 238 * s;
    ctx.fillStyle = i % 2 ? '#e8e2d4' : '#c8452c';
    ctx.beginPath();
    ctx.moveTo(x - w0, y0); ctx.lineTo(x - w1, y1); ctx.lineTo(x + w1, y1); ctx.lineTo(x + w0, y0);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.moveTo(x + 6 * s, y - 30 * s); ctx.lineTo(x + 21 * s, topY); ctx.lineTo(x + 34 * s, y - 30 * s);
  ctx.closePath(); ctx.fill();
  rrect(ctx, x - 11 * s, y - 78 * s, 22 * s, 48 * s, 9 * s, '#4a3220');
  rrect(ctx, x - 8 * s, y - 168 * s, 16 * s, 20 * s, 3 * s, night > 0.4 ? '#ffca55' : '#bfe3ea');
  // gallery + lamp room
  ctx.fillStyle = '#3d4a4d';
  ctx.fillRect(x - 30 * s, topY - 8 * s, 60 * s, 10 * s);
  const lampGlow = 0.35 + night * 0.65;
  rrect(ctx, x - 19 * s, topY - 44 * s, 38 * s, 38 * s, 4 * s, '#2e3a3d');
  circle(ctx, x, topY - 25 * s, 13 * s, `rgba(255,214,110,${lampGlow})`);
  circle(ctx, x, topY - 25 * s, 6.5 * s, '#fff6d8');
  ctx.fillStyle = '#c8452c';
  ctx.beginPath();
  ctx.moveTo(x - 27 * s, topY - 42 * s); ctx.lineTo(x, topY - 72 * s); ctx.lineTo(x + 27 * s, topY - 42 * s);
  ctx.closePath(); ctx.fill();
  // rotating beam at dusk and night
  if (night > 0.12) {
    const a = time * 0.55;
    for (const dir of [0, Math.PI]) {
      const bx = x + Math.cos(a + dir) * 560 * s;
      const by = topY - 25 * s + Math.sin(a + dir) * 130 * s;
      const g = ctx.createLinearGradient(x, topY - 25 * s, bx, by);
      g.addColorStop(0, `rgba(255,224,140,${0.34 * night})`);
      g.addColorStop(1, 'rgba(255,224,140,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, topY - 25 * s);
      ctx.lineTo(bx, by - 46 * s);
      ctx.lineTo(bx, by + 46 * s);
      ctx.closePath();
      ctx.fill();
    }
  }
}

export function drawWaterfall(ctx, x, y, s, time) {
  // cliff face
  ctx.fillStyle = '#6e7a76';
  ctx.beginPath();
  ctx.moveTo(x - 300 * s, y + 260 * s);
  ctx.lineTo(x - 250 * s, y - 60 * s);
  ctx.lineTo(x - 90 * s, y - 150 * s);
  ctx.lineTo(x + 150 * s, y - 140 * s);
  ctx.lineTo(x + 270 * s, y - 30 * s);
  ctx.lineTo(x + 310 * s, y + 260 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#87938d';
  ctx.beginPath();
  ctx.moveTo(x - 250 * s, y - 60 * s); ctx.lineTo(x - 90 * s, y - 150 * s);
  ctx.lineTo(x - 30 * s, y + 260 * s); ctx.lineTo(x - 190 * s, y + 260 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(52,64,60,0.5)';
  ctx.lineWidth = 5 * s;
  for (let i = 0; i < 6; i++) {
    const sy = y - 90 * s + i * 56 * s;
    ctx.beginPath();
    ctx.moveTo(x - 272 * s + i * 12 * s, sy);
    ctx.quadraticCurveTo(x - 120 * s, sy + 22 * s, x - 58 * s, sy + 6 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 84 * s, sy + 10 * s);
    ctx.quadraticCurveTo(x + 190 * s, sy + 30 * s, x + 282 * s - i * 10 * s, sy + 4 * s);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(63,125,70,0.75)';
  for (const [mx, my, mr] of [[-190, -40, 52], [196, -16, 60], [-238, 96, 44], [238, 120, 48], [150, -96, 40]]) {
    ctx.beginPath();
    ctx.ellipse(x + mx * s, y + my * s, mr * s, mr * 0.42 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3f7d46';
  ctx.beginPath();
  ctx.ellipse(x, y - 138 * s, 270 * s, 52 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // falling water: layered streaks scrolling down
  const fx = x + 10 * s, fw = 92 * s, top = y - 128 * s, bot = y + 258 * s;
  const grad = ctx.createLinearGradient(0, top, 0, bot);
  grad.addColorStop(0, 'rgba(210,245,250,0.95)');
  grad.addColorStop(1, 'rgba(120,210,230,0.9)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(fx - fw / 2, top);
  ctx.lineTo(fx + fw / 2, top);
  ctx.lineTo(fx + fw * 0.72, bot);
  ctx.lineTo(fx - fw * 0.72, bot);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4 * s;
  for (let i = 0; i < 9; i++) {
    const lx = fx - fw / 2 + (i + 0.5) * fw / 9;
    const off = ((time * 340 + i * 97) % 130) * s;
    for (let yy = top + off - 130 * s; yy < bot; yy += 130 * s) {
      ctx.beginPath(); ctx.moveTo(lx, yy); ctx.lineTo(lx + (lx - fx) * 0.18, yy + 74 * s); ctx.stroke();
    }
  }
  // mist and foam at the plunge pool
  for (let i = 0; i < 7; i++) {
    const mx = fx + Math.sin(time * 1.3 + i * 2.1) * 70 * s;
    const my = bot - 8 * s - (i % 3) * 16 * s;
    circle(ctx, mx, my, (26 + (i * 13) % 22) * s, 'rgba(240,252,255,0.4)');
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  for (const [fr, fy2, a0] of [[130, 14, 0.15], [185, 22, 0.5], [238, 30, 0.05]]) {
    for (let seg = 0; seg < 3; seg++) {
      ctx.beginPath();
      ctx.ellipse(fx, bot + fy2 * s, fr * s, fr * 0.2 * s, 0,
        a0 + seg * 2.1 + Math.sin(time * 1.4 + seg) * 0.06,
        a0 + seg * 2.1 + 1.25);
      ctx.stroke();
    }
  }
}

export function drawBridge(ctx, x1, x2, y, s, time) {
  // A plank deck with a gentle sag, stone towers, parabolic main cables,
  // hangers, rail posts and pennant flags over the river bend.
  const sag = (t) => Math.sin(t * Math.PI) * 24 * s;
  const cableY = (t) => y + sag(t) - (42 + 76 * Math.pow(Math.abs(2 * t - 1), 1.7)) * s;
  ctx.fillStyle = 'rgba(16,60,80,0.32)';
  ctx.beginPath();
  ctx.ellipse((x1 + x2) / 2, y + 78 * s, (x2 - x1) / 2, 28 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // far cable + hangers behind the deck
  ctx.strokeStyle = '#4a3620';
  ctx.lineWidth = 4.6 * s;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const px = x1 + (x2 - x1) * t, py = cableY(t) - 26 * s;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(74,54,32,0.75)';
  ctx.lineWidth = 2.4 * s;
  for (let i = 1; i < 16; i++) {
    const t = i / 16;
    const hx = x1 + (x2 - x1) * t;
    ctx.beginPath();
    ctx.moveTo(hx, cableY(t) - 26 * s);
    ctx.lineTo(hx, y - 30 * s + sag(t));
    ctx.stroke();
  }
  // stone towers
  for (const tx of [x1 + 58 * s, x2 - 58 * s]) {
    ctx.fillStyle = '#7d8587';
    ctx.fillRect(tx - 19 * s, y - 116 * s, 38 * s, 158 * s);
    ctx.fillStyle = '#98a1a3';
    ctx.fillRect(tx - 25 * s, y - 128 * s, 50 * s, 15 * s);
    ctx.fillStyle = 'rgba(70,80,82,0.55)';
    for (let r = 0; r < 5; r++) ctx.fillRect(tx - 19 * s, y - (96 - r * 28) * s, 38 * s, 3.4 * s);
    ctx.fillStyle = '#5d6668';
    ctx.fillRect(tx - 8 * s, y - 88 * s, 16 * s, 54 * s);
  }
  // deck surface: warm planks, worn centre strip, seams across
  const deckTop = (t) => y - 30 * s + sag(t);
  const deckBot = (t) => y + 24 * s + sag(t);
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const px = x1 + (x2 - x1) * t;
    if (i === 0) ctx.moveTo(px, deckTop(t)); else ctx.lineTo(px, deckTop(t));
  }
  for (let i = 24; i >= 0; i--) {
    const t = i / 24;
    ctx.lineTo(x1 + (x2 - x1) * t, deckBot(t));
  }
  ctx.closePath();
  ctx.fillStyle = '#b98a52';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,230,180,0.35)';
  ctx.fillRect(x1, y - 14 * s, x2 - x1, 20 * s);
  ctx.strokeStyle = 'rgba(107,68,35,0.5)';
  ctx.lineWidth = 2.2 * s;
  for (let i = 0; i <= 34; i++) {
    const t = i / 34;
    const px = x1 + (x2 - x1) * t;
    ctx.beginPath();
    ctx.moveTo(px, deckTop(t));
    ctx.lineTo(px, deckBot(t));
    ctx.stroke();
  }
  ctx.restore();
  // front skirt with support posts dropping toward the water
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const px = x1 + (x2 - x1) * t;
    if (i === 0) ctx.moveTo(px, deckBot(t)); else ctx.lineTo(px, deckBot(t));
  }
  for (let i = 24; i >= 0; i--) {
    const t = i / 24;
    ctx.lineTo(x1 + (x2 - x1) * t, deckBot(t) + 17 * s);
  }
  ctx.closePath();
  ctx.fillStyle = '#7a5226';
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,38,18,0.8)';
  ctx.lineWidth = 4 * s;
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const px = x1 + (x2 - x1) * t;
    ctx.beginPath();
    ctx.moveTo(px, deckBot(t) + 15 * s);
    ctx.lineTo(px, deckBot(t) + 44 * s);
    ctx.stroke();
  }
  // edge beams and rail posts, far and near
  for (const [edge, railH] of [[deckTop, 30], [deckBot, 24]]) {
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const px = x1 + (x2 - x1) * t, py = edge(t);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.lineWidth = 3.6 * s;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const px = x1 + (x2 - x1) * t, py = edge(t) - railH * s;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.lineWidth = 3.2 * s;
    for (let i = 0; i <= 17; i++) {
      const t = i / 17;
      const px = x1 + (x2 - x1) * t;
      ctx.beginPath();
      ctx.moveTo(px, edge(t));
      ctx.lineTo(px, edge(t) - railH * s);
      ctx.stroke();
    }
  }
  // near cable over the rail
  ctx.strokeStyle = '#4a3620';
  ctx.lineWidth = 4.6 * s;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const px = x1 + (x2 - x1) * t, py = cableY(t) + 26 * s;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  // pennant flags along the far rail
  const flagColors = ['#e4572e', '#ffb52e', '#2fa8b8', '#e86aa8'];
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const px = x1 + (x2 - x1) * t;
    const py = deckTop(t) - 30 * s + Math.sin(time * 3 + i) * 2 * s;
    ctx.fillStyle = flagColors[i % 4];
    ctx.beginPath();
    ctx.moveTo(px - 11 * s, py); ctx.lineTo(px + 11 * s, py); ctx.lineTo(px, py + 20 * s);
    ctx.closePath(); ctx.fill();
  }
}

export function drawFord(ctx, x, y, s, angle) {
  // Low plank bridge on posts where the coast road crosses the river.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(16,60,80,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 34 * s, 150 * s, 24 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5226';
  for (const px of [-110, -40, 40, 110]) {
    ctx.fillRect(px * s - 5 * s, 6 * s, 10 * s, 44 * s);
  }
  ctx.fillStyle = '#a97a46';
  ctx.beginPath(); ctx.roundRect(-155 * s, -34 * s, 310 * s, 68 * s, 10 * s); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,180,0.3)';
  ctx.fillRect(-155 * s, -12 * s, 310 * s, 22 * s);
  ctx.strokeStyle = 'rgba(107,68,35,0.55)';
  ctx.lineWidth = 2.4 * s;
  for (let px = -140; px <= 140; px += 28) {
    ctx.beginPath(); ctx.moveTo(px * s, -34 * s); ctx.lineTo(px * s, 34 * s); ctx.stroke();
  }
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 5 * s;
  for (const side of [-34, 34]) {
    ctx.beginPath(); ctx.moveTo(-155 * s, side * s); ctx.lineTo(155 * s, side * s); ctx.stroke();
    ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.moveTo(-155 * s, (side - Math.sign(side) * 20) * s);
    ctx.lineTo(155 * s, (side - Math.sign(side) * 20) * s); ctx.stroke();
    ctx.lineWidth = 5 * s;
    for (let px = -140; px <= 140; px += 40) {
      ctx.beginPath();
      ctx.moveTo(px * s, side * s);
      ctx.lineTo(px * s, (side - Math.sign(side) * 20) * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawWindmill(ctx, x, y, s, time) {
  shadow(ctx, x + 12 * s, y + 6 * s, 54 * s, 15 * s);
  ctx.fillStyle = '#e8ddc4';
  ctx.beginPath();
  ctx.moveTo(x - 44 * s, y); ctx.lineTo(x - 26 * s, y - 190 * s);
  ctx.lineTo(x + 26 * s, y - 190 * s); ctx.lineTo(x + 44 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(140,110,70,0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 8 * s, y); ctx.lineTo(x + 14 * s, y - 190 * s);
  ctx.lineTo(x + 26 * s, y - 190 * s); ctx.lineTo(x + 44 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a4a2b';
  ctx.beginPath();
  ctx.moveTo(x - 36 * s, y - 186 * s); ctx.lineTo(x, y - 238 * s); ctx.lineTo(x + 36 * s, y - 186 * s);
  ctx.closePath(); ctx.fill();
  rrect(ctx, x - 12 * s, y - 52 * s, 24 * s, 52 * s, 10 * s, '#6b4423');
  rrect(ctx, x - 9 * s, y - 128 * s, 18 * s, 22 * s, 3 * s, '#bfe3ea');
  const hubY = y - 196 * s;
  for (let i = 0; i < 4; i++) {
    const a = time * 0.7 + i * Math.PI / 2 + 0.5;
    const ex = x + Math.cos(a) * 104 * s, ey = hubY + Math.sin(a) * 104 * s;
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.moveTo(x, hubY); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = 'rgba(250,244,224,0.92)';
    const px = Math.cos(a + Math.PI / 2) * 20 * s, py = Math.sin(a + Math.PI / 2) * 20 * s;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 30 * s, hubY + Math.sin(a) * 30 * s);
    ctx.lineTo(ex, ey);
    ctx.lineTo(ex + px, ey + py);
    ctx.lineTo(x + Math.cos(a) * 30 * s + px, hubY + Math.sin(a) * 30 * s + py);
    ctx.closePath(); ctx.fill();
  }
  circle(ctx, x, hubY, 10 * s, '#8a4a2b');
}

export function drawShrine(ctx, x, y, s, time, night) {
  shadow(ctx, x + 10 * s, y + 6 * s, 76 * s, 18 * s);
  // stepped stone platform
  ctx.fillStyle = '#8b9494';
  ctx.fillRect(x - 92 * s, y - 18 * s, 184 * s, 20 * s);
  ctx.fillStyle = '#9aa4a4';
  ctx.fillRect(x - 72 * s, y - 38 * s, 144 * s, 22 * s);
  ctx.fillStyle = '#aab4b2';
  ctx.fillRect(x - 52 * s, y - 58 * s, 104 * s, 22 * s);
  // gate posts and double roof
  ctx.fillStyle = '#a83c2a';
  ctx.fillRect(x - 56 * s, y - 150 * s, 14 * s, 96 * s);
  ctx.fillRect(x + 42 * s, y - 150 * s, 14 * s, 96 * s);
  ctx.fillRect(x - 66 * s, y - 128 * s, 132 * s, 12 * s);
  ctx.fillStyle = '#5d4a33';
  ctx.beginPath();
  ctx.moveTo(x - 86 * s, y - 146 * s);
  ctx.quadraticCurveTo(x, y - 196 * s, x + 86 * s, y - 146 * s);
  ctx.lineTo(x + 66 * s, y - 138 * s);
  ctx.quadraticCurveTo(x, y - 176 * s, x - 66 * s, y - 138 * s);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 58 * s, y - 178 * s);
  ctx.quadraticCurveTo(x, y - 216 * s, x + 58 * s, y - 178 * s);
  ctx.lineTo(x + 42 * s, y - 172 * s);
  ctx.quadraticCurveTo(x, y - 200 * s, x - 42 * s, y - 172 * s);
  ctx.closePath(); ctx.fill();
  // hanging paper lanterns, warm against the dusk
  for (const off of [-44, 0, 44]) {
    const sway = Math.sin(time * 1.6 + off) * 3 * s;
    ctx.strokeStyle = '#43331f';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.moveTo(x + off * s, y - 122 * s); ctx.lineTo(x + off * s + sway, y - 104 * s); ctx.stroke();
    const g = ctx.createRadialGradient(x + off * s + sway, y - 92 * s, 2, x + off * s + sway, y - 92 * s, 34 * s);
    g.addColorStop(0, `rgba(255,190,90,${0.35 + night * 0.45})`);
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x + off * s + sway, y - 92 * s, 34 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb52e';
    ctx.beginPath();
    ctx.ellipse(x + off * s + sway, y - 92 * s, 11 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,90,20,0.7)';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.ellipse(x + off * s + sway, y - 92 * s, 6 * s, 14 * s, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // offering bowls
  for (const off of [-30, 30]) {
    ctx.fillStyle = '#7d8587';
    ctx.fillRect(x + off * s - 6 * s, y - 84 * s, 12 * s, 28 * s);
    circle(ctx, x + off * s, y - 88 * s, 9 * s, '#e8ddc4');
    circle(ctx, x + off * s, y - 92 * s, 5 * s, '#ffb52e');
  }
}

export function drawCave(ctx, x, y, s, time) {
  shadow(ctx, x + 10 * s, y + 5 * s, 70 * s, 16 * s);
  ctx.fillStyle = '#6e7a76';
  ctx.beginPath();
  ctx.moveTo(x - 96 * s, y);
  ctx.quadraticCurveTo(x - 70 * s, y - 128 * s, x, y - 140 * s);
  ctx.quadraticCurveTo(x + 76 * s, y - 126 * s, x + 96 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#87938d';
  ctx.beginPath();
  ctx.moveTo(x - 96 * s, y);
  ctx.quadraticCurveTo(x - 70 * s, y - 128 * s, x - 10 * s, y - 138 * s);
  ctx.quadraticCurveTo(x - 44 * s, y - 70 * s, x - 40 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14202a';
  ctx.beginPath();
  ctx.moveTo(x - 38 * s, y);
  ctx.quadraticCurveTo(x - 34 * s, y - 84 * s, x + 2 * s, y - 92 * s);
  ctx.quadraticCurveTo(x + 40 * s, y - 82 * s, x + 42 * s, y);
  ctx.closePath(); ctx.fill();
  // crystals glinting in the dark
  const cols = ['#7fe3e0', '#b48ce8', '#7fe3e0', '#ffd76e'];
  for (let i = 0; i < 4; i++) {
    const cx = x - 24 * s + i * 17 * s;
    const ch = (26 + ((i * 29) % 22)) * s;
    const tw = 0.65 + Math.sin(time * 2.4 + i * 1.7) * 0.35;
    ctx.globalAlpha = tw;
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.moveTo(cx - 7 * s, y);
    ctx.lineTo(cx, y - ch);
    ctx.lineTo(cx + 7 * s, y);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  drawRoundTree(ctx, x - 96 * s, y - 6 * s, 0.9 * s, true);
  drawRoundTree(ctx, x + 104 * s, y - 2 * s, 0.8 * s, false);
}

export function drawVolcano(ctx, x, y, s, time) {
  // a broad smoking cone on the north-east horizon
  const baseY = y + 330 * s, peakY = y - 300 * s;
  ctx.fillStyle = '#5d6a72';
  ctx.beginPath();
  ctx.moveTo(x - 620 * s, baseY);
  ctx.quadraticCurveTo(x - 260 * s, y - 60 * s, x - 90 * s, peakY + 40 * s);
  ctx.lineTo(x + 96 * s, peakY + 40 * s);
  ctx.quadraticCurveTo(x + 300 * s, y - 40 * s, x + 640 * s, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4c5a63';
  ctx.beginPath();
  ctx.moveTo(x + 96 * s, peakY + 40 * s);
  ctx.quadraticCurveTo(x + 300 * s, y - 40 * s, x + 640 * s, baseY);
  ctx.lineTo(x + 120 * s, baseY);
  ctx.quadraticCurveTo(x + 90 * s, y - 60 * s, x + 40 * s, peakY + 60 * s);
  ctx.closePath(); ctx.fill();
  // green skirts
  ctx.fillStyle = 'rgba(46,107,62,0.75)';
  ctx.beginPath();
  ctx.moveTo(x - 620 * s, baseY);
  ctx.quadraticCurveTo(x - 330 * s, y + 90 * s, x - 120 * s, baseY);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 640 * s, baseY);
  ctx.quadraticCurveTo(x + 360 * s, y + 110 * s, x + 150 * s, baseY);
  ctx.closePath(); ctx.fill();
  // crater glow and lava seams
  ctx.fillStyle = '#3a3436';
  ctx.beginPath(); ctx.ellipse(x, peakY + 44 * s, 96 * s, 26 * s, 0, 0, Math.PI * 2); ctx.fill();
  const pulse = 0.75 + Math.sin(time * 1.8) * 0.25;
  ctx.fillStyle = `rgba(255,${110 * pulse | 0},40,0.95)`;
  ctx.beginPath(); ctx.ellipse(x, peakY + 44 * s, 62 * s, 15 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,120,40,0.8)';
  ctx.lineWidth = 7 * s;
  ctx.lineCap = 'round';
  for (const off of [-52, 8, 58]) {
    ctx.beginPath();
    ctx.moveTo(x + off * s, peakY + 58 * s);
    ctx.quadraticCurveTo(x + (off * 1.7) * s, y - 90 * s, x + (off * 2.3) * s, y + 60 * s);
    ctx.stroke();
  }
  // smoke puffs drifting east
  for (let i = 0; i < 6; i++) {
    const t = ((time * 0.05 + i / 6) % 1);
    const px = x + t * 330 * s, py = peakY + 20 * s - t * 150 * s;
    circle(ctx, px, py, (26 + t * 58) * s, `rgba(235,238,240,${0.5 * (1 - t)})`);
  }
}

export function drawMountain(ctx, x, y, s, snow) {
  ctx.fillStyle = '#5d7280';
  ctx.beginPath();
  ctx.moveTo(x - 300 * s, y);
  ctx.lineTo(x - 60 * s, y - 300 * s);
  ctx.lineTo(x + 40 * s, y - 210 * s);
  ctx.lineTo(x + 130 * s, y - 330 * s);
  ctx.lineTo(x + 320 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4c5f6d';
  ctx.beginPath();
  ctx.moveTo(x + 130 * s, y - 330 * s);
  ctx.lineTo(x + 320 * s, y);
  ctx.lineTo(x + 90 * s, y);
  ctx.closePath(); ctx.fill();
  if (snow) {
    ctx.fillStyle = 'rgba(248,252,255,0.95)';
    ctx.beginPath();
    ctx.moveTo(x + 92 * s, y - 268 * s);
    ctx.lineTo(x + 130 * s, y - 330 * s);
    ctx.lineTo(x + 172 * s, y - 262 * s);
    ctx.lineTo(x + 146 * s, y - 276 * s);
    ctx.lineTo(x + 124 * s, y - 254 * s);
    ctx.lineTo(x + 106 * s, y - 278 * s);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 92 * s, y - 252 * s);
    ctx.lineTo(x - 60 * s, y - 300 * s);
    ctx.lineTo(x - 26 * s, y - 248 * s);
    ctx.lineTo(x - 48 * s, y - 260 * s);
    ctx.lineTo(x - 68 * s, y - 242 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(46,107,62,0.8)';
  ctx.beginPath();
  ctx.moveTo(x - 300 * s, y);
  ctx.quadraticCurveTo(x - 120 * s, y - 90 * s, x + 60 * s, y);
  ctx.closePath(); ctx.fill();
}

// The lantern-keeper: straw hat, teal tunic, orange scarf, backpack and a
// hand lantern that always burns gold. dirX flips, dirY picks front/back.
export function drawKeeper(ctx, x, y, s, dirX, dirY, walkPhase, moving, jumpZ, time, night) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 3.4 * s : Math.sin(time * 2) * 1.2 * s;
  shadow(ctx, x, y + 3 * s, 17 * s, 6 * s, 0.3 - jumpZ * 0.004);
  const by = y - jumpZ - bob;
  const flip = dirX < -0.2 ? -1 : 1;
  const legSwing = moving ? Math.sin(walkPhase) * 11 * s : 0;
  // legs and boots
  ctx.strokeStyle = '#54402a';
  ctx.lineWidth = 7.5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 5 * s, by - 22 * s); ctx.lineTo(x - 5 * s + legSwing, by - 2 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5 * s, by - 22 * s); ctx.lineTo(x + 5 * s - legSwing, by - 2 * s); ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath(); ctx.ellipse(x - 5 * s + legSwing + 3 * s * flip, by - 1 * s, 6.5 * s, 3.6 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 5 * s - legSwing + 3 * s * flip, by - 1 * s, 6.5 * s, 3.6 * s, 0, 0, Math.PI * 2); ctx.fill();
  // backpack behind the body when walking away or sideways
  if (dirY < 0.35) {
    rrect(ctx, x - 13 * s - 4 * s * flip, by - 52 * s, 26 * s, 30 * s, 7 * s, '#a85f2e');
    rrect(ctx, x - 13 * s - 4 * s * flip, by - 52 * s, 26 * s, 9 * s, 4 * s, '#c47a3e');
    circle(ctx, x - 4 * s * flip, by - 34 * s, 5 * s, '#ffd76e');
  }
  // tunic
  ctx.fillStyle = '#177e7a';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, by - 20 * s);
  ctx.quadraticCurveTo(x - 15 * s, by - 48 * s, x - 9 * s, by - 56 * s);
  ctx.lineTo(x + 9 * s, by - 56 * s);
  ctx.quadraticCurveTo(x + 15 * s, by - 48 * s, x + 13 * s, by - 20 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb52e';
  ctx.fillRect(x - 12.5 * s, by - 30 * s, 25 * s, 5.5 * s);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x - 9 * s, by - 56 * s, 6 * s, 34 * s);
  // arms: far arm swings, near arm carries the lantern forward
  const armSwing = moving ? Math.sin(walkPhase) * 8 * s : 0;
  ctx.strokeStyle = '#12665f';
  ctx.lineWidth = 7 * s;
  ctx.beginPath(); ctx.moveTo(x - 11 * s * flip, by - 50 * s);
  ctx.lineTo(x - 16 * s * flip - armSwing * flip, by - 30 * s); ctx.stroke();
  const handX = x + 19 * s * flip, handY = by - 34 * s + Math.sin(time * 2.6) * 1.6 * s;
  ctx.strokeStyle = '#177e7a';
  ctx.beginPath(); ctx.moveTo(x + 11 * s * flip, by - 50 * s);
  ctx.quadraticCurveTo(x + 18 * s * flip, by - 42 * s, handX, handY); ctx.stroke();
  circle(ctx, handX, handY, 4.4 * s, '#e8a878');
  // hand lantern with its own pool of light
  const lx = handX + 3 * s * flip, ly = handY + 13 * s;
  const glowR = (44 + night * 66) * s;
  const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, glowR);
  g.addColorStop(0, `rgba(255,205,90,${0.42 + night * 0.3})`);
  g.addColorStop(1, 'rgba(255,205,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(lx, ly, glowR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#43331f';
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath(); ctx.moveTo(handX, handY); ctx.lineTo(lx, ly - 10 * s); ctx.stroke();
  rrect(ctx, lx - 7.5 * s, ly - 10 * s, 15 * s, 20 * s, 4 * s, '#5d4a33');
  rrect(ctx, lx - 5 * s, ly - 7 * s, 10 * s, 14 * s, 3 * s, '#ffca55');
  circle(ctx, lx, ly, 3.4 * s, '#fff3c4');
  // scarf tails flutter behind
  ctx.fillStyle = '#e4572e';
  const flut = Math.sin(time * 6 + walkPhase) * 3 * s;
  ctx.beginPath();
  ctx.moveTo(x - 6 * s * flip, by - 54 * s);
  ctx.quadraticCurveTo(x - 20 * s * flip, by - 46 * s + flut, x - 24 * s * flip, by - 32 * s + flut);
  ctx.lineTo(x - 13 * s * flip, by - 36 * s);
  ctx.quadraticCurveTo(x - 10 * s * flip, by - 46 * s, x - 2 * s * flip, by - 50 * s);
  ctx.closePath(); ctx.fill();
  // head and straw hat
  circle(ctx, x, by - 64 * s, 11.5 * s, '#e8a878');
  if (dirY > -0.35) {
    circle(ctx, x - 4 * s + 2 * s * flip, by - 64 * s, 1.7 * s, '#2a1c10');
    circle(ctx, x + 4.5 * s + 2 * s * flip, by - 64 * s, 1.7 * s, '#2a1c10');
    ctx.strokeStyle = '#9a5a34';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.arc(x + 1.5 * s * flip, by - 59.5 * s, 3.6 * s, 0.25, Math.PI - 0.6); ctx.stroke();
    circle(ctx, x - 8 * s, by - 59 * s, 2.8 * s, 'rgba(240,130,110,0.55)');
    circle(ctx, x + 9 * s, by - 59 * s, 2.8 * s, 'rgba(240,130,110,0.55)');
  } else {
    ctx.fillStyle = '#4a3220';
    ctx.beginPath(); ctx.arc(x, by - 63 * s, 11 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  }
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(x, by - 72 * s, 21 * s, 6.5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9b84e';
  ctx.beginPath(); ctx.ellipse(x, by - 76 * s, 12.5 * s, 8 * s, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(x - 12.5 * s, by - 77 * s, 25 * s, 4 * s);
}

export function drawVillager(ctx, x, y, s, dress, skin, walkPhase, moving, elder, time) {
  shadow(ctx, x, y + 3 * s, 14 * s, 5 * s, 0.26);
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 2.6 * s : Math.sin(time * 1.8 + x) * 1 * s;
  const by = y - bob;
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, by);
  ctx.quadraticCurveTo(x - 11 * s, by - 38 * s, x - 7 * s, by - 50 * s);
  ctx.lineTo(x + 7 * s, by - 50 * s);
  ctx.quadraticCurveTo(x + 11 * s, by - 38 * s, x + 13 * s, by);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(x - 10 * s, by - 16 * s, 20 * s, 4 * s);
  ctx.strokeStyle = dress;
  ctx.lineWidth = 6 * s;
  ctx.lineCap = 'round';
  const swing = moving ? Math.sin(walkPhase) * 6 * s : 0;
  ctx.beginPath(); ctx.moveTo(x - 9 * s, by - 44 * s); ctx.lineTo(x - 14 * s - swing, by - 26 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 9 * s, by - 44 * s); ctx.lineTo(x + 14 * s + swing, by - 26 * s); ctx.stroke();
  circle(ctx, x, by - 58 * s, 10.5 * s, skin);
  circle(ctx, x - 3.6 * s, by - 58 * s, 1.5 * s, '#2a1c10');
  circle(ctx, x + 3.6 * s, by - 58 * s, 1.5 * s, '#2a1c10');
  ctx.strokeStyle = '#9a5a34';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(x, by - 54 * s, 3.2 * s, 0.3, Math.PI - 0.3); ctx.stroke();
  if (elder) {
    ctx.fillStyle = '#e8e2d4';
    ctx.beginPath();
    ctx.moveTo(x - 7 * s, by - 54 * s);
    ctx.quadraticCurveTo(x, by - 30 * s, x + 7 * s, by - 54 * s);
    ctx.quadraticCurveTo(x, by - 46 * s, x - 7 * s, by - 54 * s);
    ctx.fill();
    ctx.fillStyle = '#7a4a8c';
    ctx.beginPath(); ctx.ellipse(x, by - 67 * s, 13 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.moveTo(x + 15 * s, by - 52 * s); ctx.lineTo(x + 17 * s, by); ctx.stroke();
    circle(ctx, x + 15 * s, by - 56 * s, 5 * s, '#ffd76e');
  } else {
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath(); ctx.arc(x, by - 61 * s, 10.5 * s, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    circle(ctx, x, by - 70 * s, 4.6 * s, '#3a2a1c');
  }
}

// Trail motorbike drawn side-on, rotated to its heading. Rider optional.
export function drawBike(ctx, x, y, s, angle, speed, time, withRider, night) {
  shadow(ctx, x, y + 8 * s, 40 * s, 10 * s, 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const lean = Math.max(-0.16, Math.min(0.16, speed * 0.00012));
  ctx.rotate(lean);
  // wheels with spinning spokes
  for (const wx of [-30, 32]) {
    circle(ctx, wx * s, 0, 15 * s, '#26303a');
    circle(ctx, wx * s, 0, 9.5 * s, '#c8d2d8');
    ctx.strokeStyle = '#5d6a72';
    ctx.lineWidth = 2.4 * s;
    for (let i = 0; i < 3; i++) {
      const a = time * speed * 0.02 + i * Math.PI / 3;
      ctx.beginPath();
      ctx.moveTo(wx * s - Math.cos(a) * 9 * s, -Math.sin(a) * 9 * s);
      ctx.lineTo(wx * s + Math.cos(a) * 9 * s, Math.sin(a) * 9 * s);
      ctx.stroke();
    }
    circle(ctx, wx * s, 0, 3.4 * s, '#3d4a4d');
  }
  // frame, tank, seat, fenders
  ctx.strokeStyle = '#c8452c';
  ctx.lineWidth = 7 * s;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-30 * s, 0); ctx.lineTo(-6 * s, -22 * s); ctx.lineTo(18 * s, -20 * s); ctx.lineTo(32 * s, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6 * s, -22 * s); ctx.lineTo(2 * s, -4 * s); ctx.lineTo(18 * s, -20 * s); ctx.stroke();
  rrect(ctx, -14 * s, -34 * s, 34 * s, 13 * s, 6 * s, '#e4572e');
  rrect(ctx, -34 * s, -32 * s, 24 * s, 8 * s, 4 * s, '#3a2a1c');
  ctx.strokeStyle = '#e4572e';
  ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.arc(32 * s, 0, 18 * s, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
  ctx.beginPath(); ctx.arc(-30 * s, 0, 18 * s, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke();
  // fork, handlebar, headlamp
  ctx.strokeStyle = '#8b9494';
  ctx.lineWidth = 4.4 * s;
  ctx.beginPath(); ctx.moveTo(32 * s, 0); ctx.lineTo(22 * s, -38 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22 * s, -38 * s); ctx.lineTo(14 * s, -44 * s); ctx.stroke();
  circle(ctx, 27 * s, -34 * s, 6.5 * s, night > 0.25 ? '#ffe9a8' : '#d8e6ea');
  if (night > 0.2) {
    const g = ctx.createLinearGradient(30 * s, -34 * s, 190 * s, -20 * s);
    g.addColorStop(0, `rgba(255,233,168,${0.4 * night})`);
    g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(30 * s, -38 * s); ctx.lineTo(195 * s, -58 * s); ctx.lineTo(195 * s, 22 * s); ctx.lineTo(30 * s, -28 * s);
    ctx.closePath(); ctx.fill();
  }
  // exhaust
  ctx.strokeStyle = '#aab4b2';
  ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(4 * s, -6 * s); ctx.quadraticCurveTo(-18 * s, -2 * s, -36 * s, -12 * s); ctx.stroke();
  if (withRider) {
    const bounce = Math.sin(time * 18) * Math.min(2.2, speed * 0.004) * s;
    ctx.translate(0, bounce - 26 * s);
    ctx.strokeStyle = '#54402a';
    ctx.lineWidth = 8 * s;
    ctx.beginPath(); ctx.moveTo(-8 * s, -6 * s); ctx.lineTo(4 * s, 12 * s); ctx.lineTo(2 * s, 24 * s); ctx.stroke();
    ctx.fillStyle = '#177e7a';
    ctx.beginPath();
    ctx.moveTo(-16 * s, -8 * s);
    ctx.quadraticCurveTo(-14 * s, -34 * s, -2 * s, -40 * s);
    ctx.lineTo(10 * s, -34 * s);
    ctx.quadraticCurveTo(12 * s, -16 * s, 4 * s, -6 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#177e7a';
    ctx.lineWidth = 7 * s;
    ctx.beginPath(); ctx.moveTo(6 * s, -34 * s); ctx.quadraticCurveTo(14 * s, -26 * s, 15 * s, -18 * s); ctx.stroke();
    // scarf streaming
    ctx.fillStyle = '#e4572e';
    const flut = Math.sin(time * 11) * 4 * s;
    ctx.beginPath();
    ctx.moveTo(-4 * s, -40 * s);
    ctx.quadraticCurveTo(-26 * s, -44 * s + flut, -40 * s - speed * 0.03 * s, -34 * s + flut);
    ctx.lineTo(-24 * s, -30 * s);
    ctx.quadraticCurveTo(-12 * s, -32 * s, -2 * s, -34 * s);
    ctx.closePath(); ctx.fill();
    circle(ctx, 2 * s, -48 * s, 11 * s, '#e8a878');
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath(); ctx.ellipse(2 * s, -56 * s, 20 * s, 6 * s, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9b84e';
    ctx.beginPath(); ctx.ellipse(2 * s, -60 * s, 12 * s, 7.5 * s, 0, Math.PI, Math.PI * 2); ctx.fill();
    rrect(ctx, -24 * s, -38 * s, 15 * s, 24 * s, 5 * s, '#a85f2e');
  }
  ctx.restore();
}

// Little wooden river boat with a lantern mast, rotated to heading.
export function drawBoat(ctx, x, y, s, angle, time, withRider, night) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.7) * 2.4 * s);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(10,50,70,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 12 * s, 58 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill();
  // hull
  ctx.fillStyle = '#8a5a30';
  ctx.beginPath();
  ctx.moveTo(-56 * s, -14 * s);
  ctx.quadraticCurveTo(-30 * s, 16 * s, 6 * s, 17 * s);
  ctx.quadraticCurveTo(44 * s, 15 * s, 62 * s, -16 * s);
  ctx.lineTo(48 * s, -20 * s);
  ctx.quadraticCurveTo(0, -8 * s, -44 * s, -20 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a97a46';
  ctx.beginPath();
  ctx.moveTo(-44 * s, -19 * s);
  ctx.quadraticCurveTo(0, -8 * s, 48 * s, -19 * s);
  ctx.quadraticCurveTo(0, -2 * s, -44 * s, -19 * s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,44,20,0.6)';
  ctx.lineWidth = 2.6 * s;
  for (const off of [-6, 2, 10]) {
    ctx.beginPath();
    ctx.moveTo(-48 * s, off * s);
    ctx.quadraticCurveTo(0, (off + 12) * s, 54 * s, (off - 4) * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#c8452c';
  ctx.fillRect(-56 * s, -20 * s, 118 * s, 6 * s);
  // benches and cargo: baskets of oranges, a rolled mat
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(-34 * s, -16 * s, 10 * s, 24 * s);
  ctx.fillRect(16 * s, -16 * s, 10 * s, 24 * s);
  circle(ctx, -44 * s, -6 * s, 10 * s, '#a97a46');
  for (let i = 0; i < 5; i++) circle(ctx, -48 * s + (i % 3) * 8 * s, -12 * s - ((i / 3) | 0) * 7 * s, 4.6 * s, '#f28c28');
  rrect(ctx, 30 * s, -14 * s, 22 * s, 9 * s, 4 * s, '#2fa8b8');
  // lantern mast at the bow
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(46 * s, -16 * s); ctx.lineTo(46 * s, -62 * s); ctx.stroke();
  const sway = Math.sin(time * 2.2) * 3 * s;
  const g = ctx.createRadialGradient(46 * s + sway, -52 * s, 2, 46 * s + sway, -52 * s, (40 + night * 60) * s);
  g.addColorStop(0, `rgba(255,205,90,${0.4 + night * 0.35})`);
  g.addColorStop(1, 'rgba(255,205,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(46 * s + sway, -52 * s, (40 + night * 60) * s, 0, Math.PI * 2); ctx.fill();
  rrect(ctx, 46 * s + sway - 8 * s, -64 * s, 16 * s, 22 * s, 5 * s, '#5d4a33');
  rrect(ctx, 46 * s + sway - 5.5 * s, -61 * s, 11 * s, 16 * s, 3 * s, '#ffca55');
  if (withRider) {
    ctx.translate(-4 * s, -14 * s);
    ctx.fillStyle = '#177e7a';
    ctx.beginPath();
    ctx.moveTo(-12 * s, 2 * s);
    ctx.quadraticCurveTo(-13 * s, -26 * s, -6 * s, -34 * s);
    ctx.lineTo(8 * s, -34 * s);
    ctx.quadraticCurveTo(13 * s, -20 * s, 11 * s, 2 * s);
    ctx.closePath(); ctx.fill();
    // paddle dipping alternately
    const dip = Math.sin(time * 3.4) * 10 * s;
    ctx.strokeStyle = '#8a6238';
    ctx.lineWidth = 4.4 * s;
    ctx.beginPath(); ctx.moveTo(8 * s, -24 * s); ctx.lineTo(26 * s, -2 * s + dip); ctx.stroke();
    ctx.fillStyle = '#a97a46';
    ctx.beginPath(); ctx.ellipse(28 * s, 4 * s + dip, 5 * s, 11 * s, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#177e7a';
    ctx.lineWidth = 6.6 * s;
    ctx.beginPath(); ctx.moveTo(6 * s, -30 * s); ctx.lineTo(16 * s, -16 * s + dip * 0.5); ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.moveTo(-6 * s, -34 * s);
    ctx.quadraticCurveTo(-22 * s, -30 * s + Math.sin(time * 7) * 3 * s, -26 * s, -18 * s);
    ctx.lineTo(-14 * s, -20 * s);
    ctx.quadraticCurveTo(-10 * s, -28 * s, -2 * s, -30 * s);
    ctx.closePath(); ctx.fill();
    circle(ctx, 1 * s, -44 * s, 10.5 * s, '#e8a878');
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath(); ctx.ellipse(1 * s, -52 * s, 19 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9b84e';
    ctx.beginPath(); ctx.ellipse(1 * s, -56 * s, 11.5 * s, 7.5 * s, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawStar(ctx, x, y, s, time) {
  const bob = Math.sin(time * 2.6 + x * 0.02) * 4 * s;
  const g = ctx.createRadialGradient(x, y - 16 * s + bob, 2, x, y - 16 * s + bob, 30 * s);
  g.addColorStop(0, 'rgba(255,215,110,0.55)');
  g.addColorStop(1, 'rgba(255,215,110,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y - 16 * s + bob, 30 * s, 0, Math.PI * 2); ctx.fill();
  shadow(ctx, x, y + 3 * s, 10 * s, 3.6 * s, 0.2);
  ctx.save();
  ctx.translate(x, y - 16 * s + bob);
  ctx.rotate(Math.sin(time * 2 + x) * 0.25);
  ctx.fillStyle = '#ffd76e';
  ctx.strokeStyle = '#c98a1e';
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const r = (i % 2 ? 7.5 : 16) * s;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  circle(ctx, 0, 0, 3.4 * s, '#fff3c4');
  ctx.restore();
}

export function drawGoat(ctx, x, y, s, flip, time) {
  shadow(ctx, x, y + 3 * s, 20 * s, 6 * s, 0.24);
  const graze = Math.sin(time * 0.7 + x) > 0.2;
  ctx.strokeStyle = '#d8d2c4';
  ctx.lineWidth = 4.6 * s;
  ctx.lineCap = 'round';
  for (const lx of [-13, -7, 9, 15]) {
    ctx.beginPath(); ctx.moveTo(x + lx * s, y - 16 * s); ctx.lineTo(x + lx * s, y); ctx.stroke();
  }
  ctx.fillStyle = '#efe9da';
  ctx.beginPath(); ctx.ellipse(x, y - 24 * s, 24 * s, 14 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e2dac6';
  ctx.beginPath(); ctx.ellipse(x - 6 * s, y - 28 * s, 14 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  const hx = x + 26 * s * flip, hy = y - (graze ? 14 : 36) * s;
  ctx.strokeStyle = '#efe9da';
  ctx.lineWidth = 8 * s;
  ctx.beginPath(); ctx.moveTo(x + 16 * s * flip, y - 30 * s); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.fillStyle = '#efe9da';
  ctx.beginPath(); ctx.ellipse(hx + 5 * s * flip, hy, 10 * s, 7 * s, 0.4 * flip, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8a888';
  ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.arc(hx - 2 * s * flip, hy - 8 * s, 7 * s, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
  circle(ctx, hx + 7 * s * flip, hy - 2 * s, 1.8 * s, '#2a1c10');
  ctx.strokeStyle = '#efe9da';
  ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x - 23 * s * flip, y - 30 * s);
  ctx.quadraticCurveTo(x - 30 * s * flip, y - 40 * s, x - 27 * s * flip, y - 44 * s); ctx.stroke();
}

export function drawChicken(ctx, x, y, s, flip, time) {
  shadow(ctx, x, y + 2 * s, 10 * s, 3.4 * s, 0.22);
  const peck = Math.max(0, Math.sin(time * 3.1 + x * 0.05)) * 5 * s;
  ctx.fillStyle = '#f6f0e2';
  ctx.beginPath(); ctx.ellipse(x, y - 11 * s, 13 * s, 9.5 * s, -0.25 * flip, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dcc2';
  ctx.beginPath(); ctx.ellipse(x - 3 * s * flip, y - 12 * s, 8 * s, 6 * s, -0.4 * flip, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8dcc2';
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x - 11 * s * flip, y - 15 * s);
    ctx.quadraticCurveTo(x - 20 * s * flip, y - (24 + i * 4) * s, x - (16 + i * 3) * s * flip, y - (28 + i * 3) * s);
    ctx.stroke();
  }
  circle(ctx, x + 12 * s * flip, y - 20 * s + peck, 6 * s, '#f6f0e2');
  circle(ctx, x + 11 * s * flip, y - 26 * s + peck, 3.4 * s, '#e4572e');
  circle(ctx, x + 15 * s * flip, y - 25 * s + peck, 2.8 * s, '#e4572e');
  ctx.fillStyle = '#ffb52e';
  ctx.beginPath();
  ctx.moveTo(x + 17 * s * flip, y - 21 * s + peck);
  ctx.lineTo(x + 23 * s * flip, y - 19 * s + peck);
  ctx.lineTo(x + 17 * s * flip, y - 17 * s + peck);
  ctx.closePath(); ctx.fill();
  circle(ctx, x + 13.5 * s * flip, y - 21 * s + peck, 1.4 * s, '#2a1c10');
  ctx.strokeStyle = '#e8a83e';
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath(); ctx.moveTo(x - 3 * s, y - 4 * s); ctx.lineTo(x - 3 * s, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4 * s, y - 4 * s); ctx.lineTo(x + 4 * s, y); ctx.stroke();
}

export function drawCrab(ctx, x, y, s, time) {
  shadow(ctx, x, y + 2 * s, 13 * s, 4 * s, 0.2);
  const wave = Math.sin(time * 4 + x) * 3 * s;
  ctx.strokeStyle = '#d8542e';
  ctx.lineWidth = 3 * s;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + side * 10 * s, y - 6 * s);
      ctx.quadraticCurveTo(x + side * 20 * s, y - 12 * s + i * 3 * s, x + side * 24 * s, y - 2 * s + i * 3 * s);
      ctx.stroke();
    }
    circle(ctx, x + side * 17 * s, y - 18 * s + wave * side, 7 * s, '#e4572e');
    ctx.fillStyle = '#f6e8da';
    ctx.beginPath();
    ctx.moveTo(x + side * 17 * s, y - 18 * s + wave * side);
    ctx.lineTo(x + side * 24 * s, y - 24 * s + wave * side);
    ctx.lineTo(x + side * 22 * s, y - 14 * s + wave * side);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.ellipse(x, y - 9 * s, 15 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f07a4a';
  ctx.beginPath(); ctx.ellipse(x, y - 13 * s, 10 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, x - 5 * s, y - 19 * s, 2.6 * s, '#2a1c10');
  circle(ctx, x + 5 * s, y - 19 * s, 2.6 * s, '#2a1c10');
}

export function drawFenceRun(ctx, x, y, len, s, horizontal) {
  ctx.fillStyle = '#8a6238';
  const posts = Math.max(2, Math.round(len / 46));
  for (let i = 0; i <= posts; i++) {
    const px = horizontal ? x + (len * i / posts) * s : x;
    const py = horizontal ? y : y + (len * i / posts) * s;
    ctx.fillRect(px - 3.4 * s, py - 30 * s, 6.8 * s, 32 * s);
    ctx.fillStyle = '#a97a46';
    ctx.fillRect(px - 4.4 * s, py - 34 * s, 8.8 * s, 6 * s);
    ctx.fillStyle = '#8a6238';
  }
  ctx.strokeStyle = '#9a6c3c';
  ctx.lineWidth = 4.6 * s;
  for (const h of [24, 12]) {
    ctx.beginPath();
    if (horizontal) { ctx.moveTo(x, y - h * s); ctx.lineTo(x + len * s, y - h * s); }
    else { ctx.moveTo(x, y - h * s); ctx.lineTo(x, y + len * s - h * s); }
    ctx.stroke();
  }
}

export function drawLampPost(ctx, x, y, s, night, time) {
  shadow(ctx, x + 4 * s, y + 2 * s, 12 * s, 4 * s, 0.22);
  ctx.strokeStyle = '#4a3a26';
  ctx.lineWidth = 4.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 62 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 62 * s); ctx.quadraticCurveTo(x + 16 * s, y - 68 * s, x + 20 * s, y - 56 * s); ctx.stroke();
  const on = night > 0.18;
  if (on) {
    const g = ctx.createRadialGradient(x + 20 * s, y - 46 * s, 2, x + 20 * s, y - 46 * s, 52 * s);
    g.addColorStop(0, `rgba(255,205,90,${0.4 * night})`);
    g.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x + 20 * s, y - 46 * s, 52 * s, 0, Math.PI * 2); ctx.fill();
  }
  rrect(ctx, x + 13 * s, y - 58 * s, 14 * s, 19 * s, 4 * s, '#5d4a33');
  rrect(ctx, x + 15.5 * s, y - 55 * s, 9 * s, 13 * s, 3 * s, on ? '#ffca55' : '#9fb8bc');
}
