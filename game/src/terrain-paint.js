// terrain-paint.js — paints the whole valley floor once onto an offscreen
// canvas: grass, rice terraces, sand, sea, lake, river, dirt roads, plaza.
// Sprites (trees, houses, towers) are drawn live on top each frame.

import { WORLD_W, WORLD_H, RIVER, ROADS, LAKE, TERRACE, shoreY, makeRng, inTerraces } from './world-data.js';

export const TERRAIN_SCALE = 0.5;

function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function strokePath(ctx, pts, width, color, dash) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function paintTerrain() {
  const c = document.createElement('canvas');
  c.width = WORLD_W * TERRAIN_SCALE;
  c.height = WORLD_H * TERRAIN_SCALE;
  const ctx = c.getContext('2d');
  ctx.scale(TERRAIN_SCALE, TERRAIN_SCALE);
  const rng = makeRng(20261224);

  // Grass base: deep green north, warm meadow south.
  const base = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  base.addColorStop(0, '#2e6b3e');
  base.addColorStop(0.35, '#3d8547');
  base.addColorStop(0.7, '#57a04b');
  base.addColorStop(1, '#79b356');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Meadow patchwork so no stretch of ground reads flat.
  const patchColors = ['rgba(255,240,170,0.10)', 'rgba(20,70,30,0.13)', 'rgba(140,210,110,0.12)', 'rgba(240,200,110,0.08)'];
  for (let i = 0; i < 520; i++) {
    blob(ctx, rng() * WORLD_W, rng() * WORLD_H, 90 + rng() * 340, 60 + rng() * 200,
      patchColors[(rng() * patchColors.length) | 0]);
  }
  // Crop fields near the village and terraces.
  for (let i = 0; i < 26; i++) {
    const fx = 1750 + rng() * 1750, fy = 2050 + rng() * 950;
    if (inTerraces(fx, fy)) continue;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate((rng() - 0.5) * 0.5);
    ctx.fillStyle = ['#8fbf4d', '#c9b458', '#6fae4a', '#a8c95a'][(rng() * 4) | 0];
    ctx.globalAlpha = 0.55;
    ctx.fillRect(-150, -70, 300, 140);
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#3c5a22';
    for (let r = -60; r < 70; r += 18) ctx.fillRect(-150, r, 300, 5);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Rice terraces: flooded steps stepping down the western slope.
  for (let ring = 7; ring >= 1; ring--) {
    const rx = TERRACE.rx * ring / 7, ry = TERRACE.ry * ring / 7;
    const water = ring % 2 === 0;
    const cx = TERRACE.x + Math.sin(ring * 2.3) * 34;
    const cy = TERRACE.y + (7 - ring) * 12 + Math.cos(ring * 1.7) * 16;
    blob(ctx, cx, cy, rx, ry, water ? '#7fc7bd' : '#69b455');
    ctx.strokeStyle = 'rgba(90,64,32,0.55)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    // bund paths breaking the rings
    ctx.strokeStyle = 'rgba(160,120,70,0.8)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(cx + rx * 0.55, cy + ry * 0.82);
    ctx.lineTo(cx + rx * 0.78, cy + ry * 0.6);
    ctx.stroke();
    if (water) {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 4;
      for (let s = 0; s < 5; s++) {
        const sx = TERRACE.x - rx * 0.7 + rng() * rx * 1.4;
        const sy = TERRACE.y + (rng() - 0.5) * ry * 1.2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 60 + rng() * 90, sy); ctx.stroke();
      }
    }
  }

  // Northern highland shading under the mountains and volcano.
  const high = ctx.createLinearGradient(0, 0, 0, 900);
  high.addColorStop(0, 'rgba(38,52,66,0.55)');
  high.addColorStop(1, 'rgba(38,52,66,0)');
  ctx.fillStyle = high;
  ctx.fillRect(0, 0, WORLD_W, 900);
  blob(ctx, 4480, 620, 780, 430, 'rgba(70,58,52,0.35)');   // volcano apron
  blob(ctx, 860, 560, 560, 330, 'rgba(74,84,80,0.40)');    // waterfall cliff apron

  // Sand: the southern shore, lake rim and river banks.
  ctx.fillStyle = '#ecd29a';
  ctx.beginPath();
  ctx.moveTo(0, WORLD_H);
  for (let x = 0; x <= WORLD_W; x += 90) ctx.lineTo(x, shoreY(x) - 185);
  ctx.lineTo(WORLD_W, WORLD_H);
  ctx.closePath();
  ctx.fill();
  blob(ctx, LAKE.x, LAKE.y, LAKE.rx + 78, LAKE.ry + 66, '#ecd29a');
  strokePath(ctx, RIVER, 232, '#e6cd92');

  // The sea, deepening south, with a foam line on the shore.
  const sea = ctx.createLinearGradient(0, 3250, 0, WORLD_H);
  sea.addColorStop(0, '#2fa8b8');
  sea.addColorStop(0.4, '#1d84a8');
  sea.addColorStop(1, '#14608e');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(0, WORLD_H);
  for (let x = 0; x <= WORLD_W; x += 90) ctx.lineTo(x, shoreY(x));
  ctx.lineTo(WORLD_W, WORLD_H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  for (let x = 0; x <= WORLD_W; x += 90) {
    const y = shoreY(x) + 8;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Lake and river water with a lighter heart.
  const lakeGrad = ctx.createRadialGradient(LAKE.x, LAKE.y, 60, LAKE.x, LAKE.y, LAKE.rx);
  lakeGrad.addColorStop(0, '#46c2c4');
  lakeGrad.addColorStop(1, '#1e87a8');
  ctx.fillStyle = lakeGrad;
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  strokePath(ctx, RIVER, 168, '#2393b2');
  strokePath(ctx, RIVER, 118, '#35aec4');
  strokePath(ctx, RIVER, 46, 'rgba(160,235,240,0.5)');
  // River sparkle strokes.
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 90; i++) {
    const seg = (rng() * (RIVER.length - 1)) | 0;
    const t = rng();
    const x = RIVER[seg][0] + (RIVER[seg + 1][0] - RIVER[seg][0]) * t + (rng() - 0.5) * 90;
    const y = RIVER[seg][1] + (RIVER[seg + 1][1] - RIVER[seg][1]) * t + (rng() - 0.5) * 90;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 + rng() * 46, y + (rng() - 0.5) * 10); ctx.stroke();
  }

  // Dirt roads: dark edge, pale heart, wheel ruts.
  for (const road of ROADS) {
    strokePath(ctx, road, 92, 'rgba(120,88,50,0.85)');
    strokePath(ctx, road, 76, '#c9a86a');
    strokePath(ctx, road, 58, '#d8bc82');
  }
  // Village plaza: packed earth circle with a ring of stones.
  blob(ctx, 2550, 2320, 300, 215, '#d3af74');
  blob(ctx, 2550, 2320, 238, 168, '#dec08a');
  ctx.strokeStyle = 'rgba(120,88,50,0.6)';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.ellipse(2550, 2320, 300, 215, 0, 0, Math.PI * 2); ctx.stroke();

  // Dock planks reaching into the river east of the village.
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(2620, 2472, 150, 34);
  ctx.fillStyle = 'rgba(60,38,18,0.55)';
  for (let px = 2632; px < 2764; px += 24) ctx.fillRect(px, 2472, 5, 34);

  // Scattered ground speckle: stones, tufts, flower dots.
  for (let i = 0; i < 2600; i++) {
    const x = rng() * WORLD_W, y = rng() * WORLD_H;
    const r = rng();
    ctx.fillStyle = r < 0.55 ? 'rgba(30,80,36,0.35)' : r < 0.8 ? 'rgba(255,255,230,0.28)' : 'rgba(255,190,90,0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y, 4 + rng() * 9, 3 + rng() * 5, rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}
