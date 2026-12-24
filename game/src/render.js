// render.js — draws the valley: terrain, animated water, y-sorted sprites,
// route wisps to the next lantern, sky tint from dawn to deep night,
// additive lantern glow, speech bubbles and interaction prompts.

import { WORLD_W, WORLD_H, BRIDGE, shoreY, nearestUnlit, makeRng } from './world-data.js';
import { TERRAIN_SCALE } from './terrain-paint.js';
import { nightFactor, skyTint, nearestInteractable } from './game-state.js';
import * as S from './sprites.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

export function worldToScreen(state, x, y) {
  const z = state.cam.zoom;
  return [(x - state.cam.x) * z + VIEW_W / 2, (y - state.cam.y) * z + VIEW_H / 2];
}

export function screenToWorld(state, sx, sy) {
  const z = state.cam.zoom;
  return [(sx - VIEW_W / 2) / z + state.cam.x, (sy - VIEW_H / 2) / z + state.cam.y];
}

const sparkleRng = makeRng(4242);
const SEA_SPARKLES = Array.from({ length: 130 }, () => ({
  x: sparkleRng() * WORLD_W, y: 3350 + sparkleRng() * 520, p: sparkleRng() * 9,
}));
const CLOUDS = Array.from({ length: 9 }, (_, i) => ({
  x: sparkleRng() * WORLD_W, y: 300 + sparkleRng() * 3200, r: 260 + sparkleRng() * 380, v: 14 + i * 2.2,
}));

function drawEntity(ctx, state, e, sx, sy, z, night) {
  const t = state.time;
  switch (e.kind) {
    case 'tree': S.drawRoundTree(ctx, sx, sy, e.s * z, e.tone); break;
    case 'pine': S.drawPineTree(ctx, sx, sy, e.s * z); break;
    case 'palm': S.drawPalmTree(ctx, sx, sy, e.s * z, e.lean, t); break;
    case 'bamboo': S.drawBamboo(ctx, sx, sy, e.s * z); break;
    case 'rock': S.drawRock(ctx, sx, sy, e.s * z, e.grey); break;
    case 'house': S.drawHouse(ctx, sx, sy, e.s * z, e.roof, e.wall, night > 0.3); break;
    case 'stall': S.drawStall(ctx, sx, sy, e.s * z, e.canopy, e.goods); break;
    case 'fence': S.drawFenceRun(ctx, sx, sy, e.len, e.s * z, e.horizontal); break;
    case 'lamp': S.drawLampPost(ctx, sx, sy, e.s * z, night, t); break;
    case 'lantern': {
      const lantern = state.lanterns.find((l) => l.id === e.id);
      S.drawLanternTower(ctx, sx, sy, e.s * z, lantern && lantern.lit, t, night);
      break;
    }
    case 'lighthouse': S.drawLighthouse(ctx, sx, sy, e.s * z, t, night); break;
    case 'waterfall': S.drawWaterfall(ctx, sx, sy, e.s * z, t); break;
    case 'ford': S.drawFord(ctx, sx, sy, e.s * z, e.angle); break;
    case 'windmill': S.drawWindmill(ctx, sx, sy, e.s * z, t); break;
    case 'shrine': S.drawShrine(ctx, sx, sy, e.s * z, t, night); break;
    case 'cave': S.drawCave(ctx, sx, sy, e.s * z, t); break;
    case 'volcano': S.drawVolcano(ctx, sx, sy, e.s * z, t); break;
    case 'mountain': S.drawMountain(ctx, sx, sy, e.s * z, e.snow); break;
    case 'bridge': {
      const [bx1, by] = worldToScreen(state, BRIDGE.x1, BRIDGE.y);
      const [bx2] = worldToScreen(state, BRIDGE.x2, BRIDGE.y);
      S.drawBridge(ctx, bx1, bx2, by, z, t);
      break;
    }
  }
}

function sortYOf(e) {
  if (e.kind === 'volcano') return 780;
  if (e.kind === 'mountain') return 360;
  if (e.kind === 'waterfall') return 875;
  if (e.kind === 'bridge') return 1562;
  return e.y;
}

export function drawWorld(ctx, state, terrain) {
  const z = state.cam.zoom;
  const night = nightFactor(state.hour);
  const viewL = state.cam.x - VIEW_W / 2 / z, viewR = state.cam.x + VIEW_W / 2 / z;
  const viewT = state.cam.y - VIEW_H / 2 / z, viewB = state.cam.y + VIEW_H / 2 / z;

  // Backdrop beyond the valley edge: deep sea south, hazy sky elsewhere.
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#9fd4e8');
  bg.addColorStop(0.55, '#cfe8d8');
  bg.addColorStop(1, '#14608e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Terrain.
  const [tx, ty] = worldToScreen(state, 0, 0);
  ctx.drawImage(terrain, tx, ty, WORLD_W * z, WORLD_H * z);

  // Animated sea sparkle and a breathing foam line.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = Math.max(1.4, 3.4 * z);
  ctx.lineCap = 'round';
  for (const sp of SEA_SPARKLES) {
    if (sp.x < viewL || sp.x > viewR || sp.y < viewT || sp.y > viewB) continue;
    const tw = Math.sin(state.time * 2.2 + sp.p);
    if (tw < 0.25) continue;
    const [sx, sy] = worldToScreen(state, sp.x + Math.sin(state.time * 0.7 + sp.p) * 16, sp.y);
    ctx.globalAlpha = (tw - 0.25) * 0.8;
    ctx.beginPath();
    ctx.moveTo(sx - 17 * z, sy);
    ctx.lineTo(sx + 17 * z, sy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (viewB > 3250) {
    ctx.strokeStyle = `rgba(255,255,255,${0.4 + Math.sin(state.time * 1.6) * 0.22})`;
    ctx.lineWidth = Math.max(1.6, 6 * z);
    ctx.beginPath();
    for (let x = Math.max(0, viewL); x <= Math.min(WORLD_W, viewR); x += 70) {
      const [sx, sy] = worldToScreen(state, x, shoreY(x) + 16 + Math.sin(state.time * 1.6 + x * 0.004) * 9);
      if (x <= Math.max(0, viewL) + 1) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }

  // Route wisps: a dashed gold trail from the keeper toward the next lantern.
  const next = state.phase === 'play' ? nearestUnlit(state.lanterns, state.player.x, state.player.y) : null;
  if (next && !state.mapOpen) {
    const p = state.player;
    const dx = next.lantern.x - p.x, dy = next.lantern.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    const reach = Math.min(d - 60, 760);
    ctx.strokeStyle = 'rgba(255,197,66,0.85)';
    ctx.lineWidth = Math.max(2, 4.6 * z);
    ctx.setLineDash([16 * z + 4, 15 * z + 4]);
    ctx.lineDashOffset = -state.time * 66 * z;
    ctx.beginPath();
    const [ax, ay] = worldToScreen(state, p.x, p.y - 6);
    const [bx, by] = worldToScreen(state, p.x + dx / d * reach, p.y + dy / d * reach - 6);
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (state.clickTarget) {
    const [cx, cy] = worldToScreen(state, state.clickTarget.x, state.clickTarget.y);
    const pulse = 1 + Math.sin(state.time * 6) * 0.18;
    ctx.strokeStyle = 'rgba(255,215,110,0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy, 17 * pulse, 8 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, 6, 3, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // Everything standing in the valley, painter-sorted by base line.
  const drawList = [];
  for (const e of state.ents) {
    const margin = e.kind === 'volcano' || e.kind === 'mountain' ? 900 : e.kind === 'bridge' ? 900 : 340;
    if (e.kind !== 'bridge' && (e.x < viewL - margin || e.x > viewR + margin || e.y < viewT - margin || e.y > viewB + margin)) continue;
    if (e.kind === 'bridge' && (viewB < 1150 || viewT > 1850)) continue;
    drawList.push({ sortY: sortYOf(e), draw: () => {
      const [sx, sy] = worldToScreen(state, e.x, e.y);
      drawEntity(ctx, state, e, sx, sy, z, night);
    } });
  }
  for (const star of state.stars) {
    if (star.taken || star.x < viewL - 90 || star.x > viewR + 90 || star.y < viewT - 90 || star.y > viewB + 90) continue;
    drawList.push({ sortY: star.y, draw: () => {
      const [sx, sy] = worldToScreen(state, star.x, star.y);
      S.drawStar(ctx, sx, sy, Math.max(0.62, z), state.time);
    } });
  }
  for (const npc of state.npcs) {
    drawList.push({ sortY: npc.y, draw: () => {
      const [sx, sy] = worldToScreen(state, npc.x, npc.y);
      S.drawVillager(ctx, sx, sy, Math.max(0.66, z), npc.dress, npc.skin, npc.phase, npc.moving, npc.elder, state.time);
      if (npc.elder && state.phase === 'play') {
        const bounce = Math.sin(state.time * 3.4) * 5;
        ctx.fillStyle = '#ffb52e';
        ctx.strokeStyle = 'rgba(90,50,10,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sx, sy - 96 * Math.max(0.66, z) + bounce, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5a3208';
        ctx.font = '900 19px Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', sx, sy - 96 * Math.max(0.66, z) + bounce + 7);
      }
    } });
  }
  for (const animal of state.animals) {
    if (animal.x < viewL - 120 || animal.x > viewR + 120 || animal.y < viewT - 120 || animal.y > viewB + 120) continue;
    drawList.push({ sortY: animal.y, draw: () => {
      const [sx, sy] = worldToScreen(state, animal.x, animal.y);
      const s = Math.max(0.62, z);
      if (animal.kind === 'goat') S.drawGoat(ctx, sx, sy, s, animal.flip || 1, state.time);
      else if (animal.kind === 'chicken') S.drawChicken(ctx, sx, sy, s, animal.flip || 1, state.time);
      else S.drawCrab(ctx, sx, sy, s, state.time);
    } });
  }
  // Parked vehicles wait where they were left.
  if (state.mode !== 'bike') {
    drawList.push({ sortY: state.bike.y, draw: () => {
      const [sx, sy] = worldToScreen(state, state.bike.x, state.bike.y);
      S.drawBike(ctx, sx, sy, Math.max(0.7, z), state.bike.angle, 0, state.time, false, night);
    } });
  }
  if (state.mode !== 'boat') {
    drawList.push({ sortY: state.boat.y, draw: () => {
      const [sx, sy] = worldToScreen(state, state.boat.x, state.boat.y);
      S.drawBoat(ctx, sx, sy, Math.max(0.7, z), state.boat.angle, state.time, false, night);
    } });
  }
  // The keeper, on foot or riding.
  drawList.push({ sortY: state.player.y + 2, draw: () => {
    const p = state.player;
    const [sx, sy] = worldToScreen(state, p.x, p.y);
    const s = state.phase === 'cover' ? 0.95 : Math.max(0.72, z);
    if (state.phase === 'cover') {
      const pulse = 1 + Math.sin(state.time * 3) * 0.14;
      ctx.strokeStyle = 'rgba(255,197,66,0.95)';
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.ellipse(sx, sy + 4, 30 * pulse, 12 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (state.mode === 'bike') {
      S.drawBike(ctx, sx, sy, s, state.bike.angle, state.bike.speed, state.time, true, night);
    } else if (state.mode === 'boat') {
      S.drawBoat(ctx, sx, sy, s, state.boat.angle, state.time, true, night);
    } else {
      S.drawKeeper(ctx, sx, sy, s, p.dirX, p.dirY, p.walkPhase, p.moving, p.jumpZ * s, state.time, night);
    }
  } });
  drawList.sort((a, b) => a.sortY - b.sortY);
  for (const item of drawList) item.draw();

  // Drifting cloud shadows.
  ctx.fillStyle = 'rgba(20,50,60,0.13)';
  for (const cloud of CLOUDS) {
    const cx = ((cloud.x + state.time * cloud.v) % (WORLD_W + 900)) - 450;
    if (cx < viewL - cloud.r || cx > viewR + cloud.r || cloud.y < viewT - 300 || cloud.y > viewB + 300) continue;
    const [sx, sy] = worldToScreen(state, cx, cloud.y);
    ctx.beginPath();
    ctx.ellipse(sx, sy, cloud.r * z, cloud.r * 0.42 * z, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Birds crossing the valley.
  ctx.strokeStyle = 'rgba(30,50,60,0.75)';
  ctx.lineWidth = Math.max(1.6, 2.6 * z);
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = ((state.time * (46 + i * 5) + i * 830) % (WORLD_W + 600)) - 300;
    const by = 620 + i * 330 + Math.sin(state.time * 0.8 + i * 2) * 60;
    if (bx < viewL - 80 || bx > viewR + 80 || by < viewT - 80 || by > viewB + 80) continue;
    const [sx, sy] = worldToScreen(state, bx, by);
    const flap = Math.sin(state.time * 9 + i * 1.7) * 7 * Math.max(0.6, z);
    const w = 13 * Math.max(0.6, z);
    ctx.beginPath();
    ctx.moveTo(sx - w, sy + flap);
    ctx.quadraticCurveTo(sx - w * 0.4, sy - 4, sx, sy);
    ctx.quadraticCurveTo(sx + w * 0.4, sy - 4, sx + w, sy + flap);
    ctx.stroke();
  }

  // Particles.
  for (const pt of state.particles) {
    const [sx, sy] = worldToScreen(state, pt.x, pt.y);
    if (sx < -30 || sx > VIEW_W + 30 || sy < -30 || sy > VIEW_H + 30) continue;
    const alpha = Math.max(0, 1 - pt.t / pt.life);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(1.2, pt.size * z), 0, Math.PI * 2);
    ctx.fill();
    if (pt.glow) {
      ctx.globalAlpha = alpha * 0.3;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(3, pt.size * 3.2 * z), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Sky tint: dawn gold, dusk ember, deep blue night.
  const [tr, tg, tb, ta] = skyTint(state.hour);
  if (ta > 0.01) {
    ctx.fillStyle = `rgba(${tr | 0},${tg | 0},${tb | 0},${ta})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  // Additive glow pass so lit lanterns burn through the dusk.
  if (night > 0.08) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of state.lanterns) {
      if (!l.lit) continue;
      const [sx, sy] = worldToScreen(state, l.x, l.y - 96);
      if (sx < -260 || sx > VIEW_W + 260 || sy < -260 || sy > VIEW_H + 260) continue;
      const r = (150 + night * 130) * Math.max(0.5, z);
      const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, r);
      g.addColorStop(0, `rgba(255,190,80,${0.34 * night})`);
      g.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }
    const [px, py] = worldToScreen(state, state.player.x, state.player.y - 30);
    const pr = 130 * Math.max(0.55, z);
    const pg = ctx.createRadialGradient(px, py, 4, px, py, pr);
    pg.addColorStop(0, `rgba(255,205,100,${0.3 * night})`);
    pg.addColorStop(1, 'rgba(255,205,100,0)');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Next-lantern marker: bouncing diamond over the tower, or an edge arrow.
  if (next && !state.mapOpen) {
    const l = next.lantern;
    const [sx, sy] = worldToScreen(state, l.x, l.y - 168);
    const dist = Math.round(next.dist / 10);
    ctx.font = '900 19px Verdana, sans-serif';
    ctx.textAlign = 'center';
    if (sx > 50 && sx < VIEW_W - 50 && sy > 84 && sy < VIEW_H - 40) {
      const bounce = Math.sin(state.time * 3.6) * 7;
      drawDiamond(ctx, sx, sy + bounce, 15);
      labelPill(ctx, sx, sy + bounce + 34, `${l.name} · ${dist} m`, 18);
    } else {
      const cx = VIEW_W / 2, cy = VIEW_H / 2;
      const angle = Math.atan2(sy - cy, sx - cx);
      const ex = cx + Math.cos(angle) * (VIEW_W / 2 - 86);
      const ey = Math.max(104, Math.min(VIEW_H - 76, cy + Math.sin(angle) * (VIEW_H / 2 - 96)));
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(angle);
      ctx.fillStyle = '#ffb52e';
      ctx.strokeStyle = 'rgba(90,50,10,0.95)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(24, 0); ctx.lineTo(-12, -15); ctx.lineTo(-4, 0); ctx.lineTo(-12, 15);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      labelPill(ctx, ex, ey + 34, `${dist} m`, 18);
    }
  }

  // Interaction prompt above the keeper.
  if (state.phase === 'play' && !state.mapOpen) {
    const near = nearestInteractable(state);
    const tooFast = near && near.kind === 'dismount' && state.player.speed > 95;
    if (near && !tooFast) {
      const [sx, sy] = worldToScreen(state, state.player.x, state.player.y);
      const key = near.kind === 'mount-bike' || near.kind === 'mount-boat' || near.kind === 'dismount' ? 'E' : 'F';
      promptPill(ctx, sx, sy - 104 * Math.max(0.72, z), key, near.label);
    }
  }

  // Villager speech bubble.
  if (state.speech) {
    const npc = state.speech.npc;
    const [sx, sy] = worldToScreen(state, npc.x, npc.y);
    speechBubble(ctx, sx, sy - 108 * Math.max(0.66, z), npc.name, state.speech.text);
  }

  // Gentle vignette.
  const vg = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.52, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.98);
  vg.addColorStop(0, 'rgba(6,20,26,0)');
  vg.addColorStop(1, 'rgba(6,20,26,0.34)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

export function drawDiamond(ctx, x, y, r) {
  ctx.fillStyle = '#ffb52e';
  ctx.strokeStyle = 'rgba(90,50,10,0.95)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.78, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.78, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.45);
  ctx.lineTo(x + r * 0.36, y);
  ctx.lineTo(x, y + r * 0.45);
  ctx.lineTo(x - r * 0.36, y);
  ctx.closePath();
  ctx.fill();
}

export function labelPill(ctx, x, y, text, fontSize) {
  ctx.font = `800 ${fontSize}px Verdana, sans-serif`;
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = 'rgba(10,32,40,0.82)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - fontSize * 0.86, w, fontSize * 1.62, fontSize * 0.8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,197,66,0.75)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

function promptPill(ctx, x, y, key, label) {
  ctx.font = '800 18px Verdana, sans-serif';
  const labelW = ctx.measureText(label).width;
  const w = labelW + 74;
  const bounce = Math.sin(performance.now() / 280) * 2.4;
  ctx.fillStyle = 'rgba(10,32,40,0.88)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 21 + bounce, w, 42, 21);
  ctx.fill();
  ctx.strokeStyle = '#ffb52e';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = '#ffb52e';
  ctx.beginPath();
  ctx.roundRect(x - w / 2 + 8, y - 14 + bounce, 30, 28, 7);
  ctx.fill();
  ctx.fillStyle = '#4a2c06';
  ctx.font = '900 18px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(key, x - w / 2 + 23, y + 1 + bounce);
  ctx.fillStyle = '#fff6e0';
  ctx.textAlign = 'left';
  ctx.fillText(label, x - w / 2 + 48, y + 1 + bounce);
  ctx.textBaseline = 'alphabetic';
}

function speechBubble(ctx, x, y, name, text) {
  ctx.font = '700 17px Verdana, sans-serif';
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if (ctx.measureText(line + ' ' + word).width > 300 && line) { lines.push(line); line = word; }
    else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width), ctx.measureText(name).width) + 34;
  const h = 34 + lines.length * 23;
  const bx = Math.max(14, Math.min(VIEW_W - w - 14, x - w / 2));
  const by = Math.max(84, y - h);
  ctx.fillStyle = 'rgba(255,250,236,0.97)';
  ctx.strokeStyle = 'rgba(122,82,38,0.9)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 10, by + h - 2);
  ctx.lineTo(x + 10, by + h - 2);
  ctx.lineTo(x, by + h + 14);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,250,236,0.97)';
  ctx.fill();
  ctx.fillStyle = '#a85f2e';
  ctx.font = '900 15px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(name.toUpperCase(), bx + 17, by + 24);
  ctx.fillStyle = '#2e3a2a';
  ctx.font = '700 17px Verdana, sans-serif';
  lines.forEach((l, i) => ctx.fillText(l, bx + 17, by + 50 + i * 23));
}

export { TERRAIN_SCALE };
