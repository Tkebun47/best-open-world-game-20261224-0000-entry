// hud.js — everything the keeper reads: quest card with seven lantern pips,
// compass strip, circular minimap, the big parchment map (M), toasts,
// the cover vista title and the win panel.

import { WORLD_W, WORLD_H, DISCOVERIES, nearestUnlit } from './world-data.js';
import { litCount, nightFactor } from './game-state.js';
import { VIEW_W, VIEW_H, drawDiamond, labelPill } from './render.js';

export const START_BUTTON = { x: VIEW_W / 2 - 170, y: 548, w: 340, h: 72 };
export const AGAIN_BUTTON = { x: VIEW_W / 2 - 160, y: 512, w: 320, h: 68 };
export const MINIMAP = { x: VIEW_W - 104, y: 104, r: 84 };

function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = 'rgba(9,30,38,0.84)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,197,66,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function lanternGlyph(ctx, x, y, s, lit) {
  ctx.fillStyle = lit ? '#ffb52e' : '#33565e';
  ctx.beginPath();
  ctx.moveTo(x - 8 * s, y - 9 * s);
  ctx.lineTo(x + 8 * s, y - 9 * s);
  ctx.lineTo(x + 6 * s, y + 10 * s);
  ctx.lineTo(x - 6 * s, y + 10 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? '#fff3c4' : 'rgba(190,220,225,0.75)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1 * s, 3.4 * s, 5.4 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#8a4a2b' : '#c98a1e';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(x, y - 9 * s); ctx.lineTo(x, y + 10 * s);
  ctx.stroke();
  ctx.fillStyle = lit ? '#8a4a2b' : '#a86a14';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y - 9 * s);
  ctx.lineTo(x, y - 17 * s);
  ctx.lineTo(x + 11 * s, y - 9 * s);
  ctx.closePath();
  ctx.fill();
}

function drawQuestCard(ctx, state) {
  const lit = litCount(state);
  const next = nearestUnlit(state.lanterns, state.player.x, state.player.y);
  panel(ctx, 18, 16, 404, 112);
  lanternGlyph(ctx, 52, 52, 1.5, lit > 0);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff6e0';
  ctx.font = '900 22px Verdana, sans-serif';
  ctx.fillText('Light the 7 lanterns', 84, 48);
  ctx.font = '800 19px Verdana, sans-serif';
  ctx.fillStyle = '#ffd76e';
  ctx.fillText(`${lit} / 7 lit`, 84, 76);
  ctx.fillStyle = 'rgba(230,242,240,0.92)';
  ctx.font = '700 15px Verdana, sans-serif';
  const sub = next ? `Next: ${next.lantern.name} · ${Math.round(next.dist / 10)} m` : 'Every lantern burns gold';
  ctx.fillText(sub, 162, 76);
  for (let i = 0; i < 7; i++) {
    lanternGlyph(ctx, 50 + i * 52, 102, 0.95, state.lanterns[i].lit);
  }
}

function drawCompass(ctx, state) {
  const w = 430, x = VIEW_W / 2 - w / 2, y = 16;
  panel(ctx, x, y, w, 46, 23);
  const heading = Math.atan2(state.player.dirX, -state.player.dirY); // 0 = north
  const pxPerRad = w / (Math.PI * 1.15);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 4, w - 12, 38, 19);
  ctx.clip();
  const points = [
    [0, 'N'], [Math.PI / 4, 'NE'], [Math.PI / 2, 'E'], [3 * Math.PI / 4, 'SE'],
    [Math.PI, 'S'], [-3 * Math.PI / 4, 'SW'], [-Math.PI / 2, 'W'], [-Math.PI / 4, 'NW'],
  ];
  ctx.textAlign = 'center';
  for (const [angle, label] of points) {
    let diff = angle - heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const px = VIEW_W / 2 + diff * pxPerRad;
    if (px < x + 24 || px > x + w - 24) continue;
    ctx.fillStyle = label === 'N' ? '#ff8c6a' : '#eaf4f2';
    ctx.font = label.length === 1 ? '900 21px Verdana, sans-serif' : '800 15px Verdana, sans-serif';
    ctx.fillText(label, px, y + 31);
  }
  for (let i = -8; i <= 8; i++) {
    const px = VIEW_W / 2 + i * 26 - ((heading * pxPerRad) % 26);
    ctx.fillStyle = 'rgba(230,242,240,0.4)';
    ctx.fillRect(px, y + 36, 2.4, 6);
  }
  const next = nearestUnlit(state.lanterns, state.player.x, state.player.y);
  if (next) {
    const targetAngle = Math.atan2(next.lantern.x - state.player.x, -(next.lantern.y - state.player.y));
    let diff = targetAngle - heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const px = Math.max(x + 26, Math.min(x + w - 26, VIEW_W / 2 + diff * pxPerRad));
    drawDiamond(ctx, px, y + 22, 11);
  }
  ctx.restore();
  ctx.fillStyle = '#ffb52e';
  ctx.beginPath();
  ctx.moveTo(VIEW_W / 2 - 8, y + 2);
  ctx.lineTo(VIEW_W / 2 + 8, y + 2);
  ctx.lineTo(VIEW_W / 2, y + 13);
  ctx.closePath();
  ctx.fill();
}

function drawMinimap(ctx, state, terrain) {
  const { x: cx, y: cy, r } = MINIMAP;
  const span = 2100; // world units across the minimap
  const scale = (r * 2) / span;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#1d5c46';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const srcW = span * 0.5, srcH = span * 0.5;
  const srcX = (state.player.x - span / 2) * 0.5;
  const srcY = (state.player.y - span / 2) * 0.5;
  ctx.drawImage(terrain, srcX, srcY, srcW, srcH, cx - r, cy - r, r * 2, r * 2);
  // route to next lantern
  const next = nearestUnlit(state.lanterns, state.player.x, state.player.y);
  if (next) {
    ctx.strokeStyle = 'rgba(255,197,66,0.95)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([6, 5]);
    ctx.lineDashOffset = -state.time * 26;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + (next.lantern.x - state.player.x) * scale, cy + (next.lantern.y - state.player.y) * scale);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const l of state.lanterns) {
    const lx = cx + (l.x - state.player.x) * scale;
    const ly = cy + (l.y - state.player.y) * scale;
    if (Math.hypot(lx - cx, ly - cy) > r - 8) continue;
    lanternGlyph(ctx, lx, ly, 0.85, l.lit);
  }
  for (const spot of DISCOVERIES) {
    const lx = cx + (spot.x - state.player.x) * scale;
    const ly = cy + (spot.y - state.player.y) * scale;
    if (Math.hypot(lx - cx, ly - cy) > r - 8) continue;
    ctx.fillStyle = state.found.has(spot.id) ? '#7fe3e0' : 'rgba(230,242,240,0.65)';
    ctx.beginPath(); ctx.arc(lx, ly, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  // keeper arrow
  const angle = Math.atan2(state.player.dirY, state.player.dirX);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(10,32,40,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(13, 0); ctx.lineTo(-8, -8); ctx.lineTo(-4, 0); ctx.lineTo(-8, 8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,197,66,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(9,30,38,0.88)';
  ctx.beginPath(); ctx.arc(cx, cy - r - 2, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff8c6a';
  ctx.font = '900 17px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - r + 4);
  labelPill(ctx, cx, cy + r + 24, 'M · MAP', 15);
}

function drawStatusChips(ctx, state) {
  // stars + valley clock, bottom right
  panel(ctx, VIEW_W - 252, VIEW_H - 66, 234, 50, 25);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76e';
  ctx.font = '900 22px Verdana, sans-serif';
  ctx.fillText('★', VIEW_W - 232, VIEW_H - 32);
  ctx.fillStyle = '#fff6e0';
  ctx.font = '800 19px Verdana, sans-serif';
  ctx.fillText(`${state.starCount} / ${state.stars.length}`, VIEW_W - 204, VIEW_H - 32);
  const hh = Math.floor(state.hour);
  const mm = Math.floor((state.hour - hh) * 60);
  const night = nightFactor(state.hour);
  ctx.fillStyle = night > 0.5 ? '#bcd6ff' : '#ffe9a8';
  ctx.font = '900 20px Verdana, sans-serif';
  ctx.fillText(night > 0.5 ? '☾' : '☀', VIEW_W - 128, VIEW_H - 32);
  ctx.fillStyle = '#fff6e0';
  ctx.font = '800 19px Verdana, sans-serif';
  ctx.fillText(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, VIEW_W - 100, VIEW_H - 32);
  // controls, bottom left
  panel(ctx, 18, VIEW_H - 66, 556, 50, 25);
  ctx.fillStyle = 'rgba(240,248,246,0.95)';
  ctx.font = '700 16px Verdana, sans-serif';
  const modeText = state.mode === 'bike' ? 'Riding · E hop off' : state.mode === 'boat' ? 'Sailing · E step ashore' : 'E bike / boat · F light / talk';
  ctx.fillText(`WASD move · Shift run · Space jump · ${modeText}`, 38, VIEW_H - 34);
}

function drawToasts(ctx, state) {
  state.toasts.forEach((toast, i) => {
    const slide = Math.min(1, toast.t * 4);
    const fade = toast.t > 3.7 ? Math.max(0, 1 - (toast.t - 3.7) / 0.7) : 1;
    const w = 560, h = toast.sub ? 84 : 58;
    const x = VIEW_W / 2 - w / 2;
    const y = 84 + i * 94 - (1 - slide) * 26;
    ctx.save();
    ctx.globalAlpha = fade;
    panel(ctx, x, y, w, h, 16);
    lanternGlyph(ctx, x + 40, y + h / 2, 1.25, true);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff6e0';
    ctx.font = '900 23px Verdana, sans-serif';
    ctx.fillText(toast.title, x + 74, y + (toast.sub ? 38 : h / 2 + 8));
    if (toast.sub) {
      ctx.fillStyle = 'rgba(230,242,240,0.92)';
      ctx.font = '700 16.5px Verdana, sans-serif';
      ctx.fillText(toast.sub, x + 74, y + 64);
    }
    ctx.restore();
  });
}

export function drawHud(ctx, state, terrain) {
  if (state.phase === 'cover') return;
  if (state.phase === 'play') drawQuestCard(ctx, state);
  drawMinimap(ctx, state, terrain);
  if (state.phase === 'play') {
    drawCompass(ctx, state);
    drawStatusChips(ctx, state);
  }
  drawToasts(ctx, state);
}

// The big parchment map: whole valley, named landmarks, dashed route.
export function drawBigMap(ctx, state, terrain) {
  ctx.fillStyle = 'rgba(7,22,30,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const mx = 92, my = 52, mw = VIEW_W - 184, mh = VIEW_H - 104;
  ctx.fillStyle = '#f0dfba';
  ctx.beginPath();
  ctx.roundRect(mx - 14, my - 14, mw + 28, mh + 28, 22);
  ctx.fill();
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 14);
  ctx.clip();
  ctx.drawImage(terrain, 0, 0, terrain.width, terrain.height, mx, my, mw, mh);
  ctx.fillStyle = 'rgba(240,223,186,0.16)';
  ctx.fillRect(mx, my, mw, mh);
  const px = (wx) => mx + wx / WORLD_W * mw;
  const py = (wy) => my + wy / WORLD_H * mh;
  for (const e of state.ents) {
    if (e.kind === 'tree' || e.kind === 'pine' || e.kind === 'palm' || e.kind === 'bamboo') {
      ctx.fillStyle = e.kind === 'pine' ? 'rgba(24,84,48,0.55)' : 'rgba(38,110,56,0.5)';
      ctx.beginPath(); ctx.arc(px(e.x), py(e.y), 2.6, 0, Math.PI * 2); ctx.fill();
    } else if (e.kind === 'house') {
      ctx.fillStyle = 'rgba(150,84,44,0.9)';
      ctx.fillRect(px(e.x) - 3.4, py(e.y) - 3.4, 6.8, 6.8);
    } else if (e.kind === 'mountain') {
      ctx.fillStyle = 'rgba(93,114,128,0.85)';
      ctx.beginPath();
      ctx.moveTo(px(e.x) - 34, py(e.y) + 8);
      ctx.lineTo(px(e.x), py(e.y) - 34);
      ctx.lineTo(px(e.x) + 34, py(e.y) + 8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(248,252,255,0.95)';
      ctx.beginPath();
      ctx.moveTo(px(e.x) - 9, py(e.y) - 23);
      ctx.lineTo(px(e.x), py(e.y) - 34);
      ctx.lineTo(px(e.x) + 9, py(e.y) - 23);
      ctx.closePath(); ctx.fill();
    }
  }
  // volcano cone, waterfall streaks, lighthouse and windmill marks
  ctx.fillStyle = 'rgba(76,90,99,0.92)';
  ctx.beginPath();
  ctx.moveTo(px(4480) - 62, py(760));
  ctx.lineTo(px(4480) - 14, py(300));
  ctx.lineTo(px(4480) + 16, py(300));
  ctx.lineTo(px(4480) + 66, py(760));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f06a28';
  ctx.beginPath(); ctx.ellipse(px(4480), py(300), 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(240,252,255,0.95)';
  ctx.lineWidth = 4;
  for (const off of [-9, 0, 9]) {
    ctx.beginPath();
    ctx.moveTo(px(870) + off, py(560));
    ctx.lineTo(px(870) + off * 1.4, py(850));
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#f2e4c4' : '#c8452c';
    ctx.fillRect(px(4660) - 6, py(2960) - 40 + i * 10, 12, 10);
  }
  ctx.strokeStyle = '#6b4a22';
  ctx.lineWidth = 3;
  for (const a of [0.6, 0.6 + Math.PI / 2, 0.6 + Math.PI, 0.6 + 3 * Math.PI / 2]) {
    ctx.beginPath();
    ctx.moveTo(px(3550), py(1780));
    ctx.lineTo(px(3550) + Math.cos(a) * 17, py(1780) + Math.sin(a) * 17);
    ctx.stroke();
  }
  // route: keeper to nearest dark lantern
  const next = nearestUnlit(state.lanterns, state.player.x, state.player.y);
  if (next) {
    ctx.strokeStyle = '#c47a12';
    ctx.lineWidth = 5;
    ctx.setLineDash([13, 10]);
    ctx.lineDashOffset = -state.time * 42;
    ctx.beginPath();
    ctx.moveTo(px(state.player.x), py(state.player.y));
    ctx.lineTo(px(next.lantern.x), py(next.lantern.y));
    ctx.stroke();
    ctx.setLineDash([]);
    const midX = px(state.player.x) + (px(next.lantern.x) - px(state.player.x)) * 0.36;
    const midY = py(state.player.y) + (py(next.lantern.y) - py(state.player.y)) * 0.36;
    labelPill(ctx, midX + 44, midY, `${Math.round(next.dist / 10)} m`, 18);
  }
  // landmark names with lantern state
  ctx.textAlign = 'center';
  const labelOff = { village: [-86, 20], bridge: [0, 26], waterfall: [-30, 16], lighthouse: [-16, 16] };
  for (const l of state.lanterns) {
    const lx = px(l.x), ly = py(l.y);
    const [lox, loy] = labelOff[l.id] || [0, 16];
    if (l.lit) {
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 44);
      g.addColorStop(0, 'rgba(255,190,80,0.75)');
      g.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lx, ly, 44, 0, Math.PI * 2); ctx.fill();
    }
    lanternGlyph(ctx, lx, ly, 1.35, l.lit);
    if (!l.lit && next && next.lantern.id === l.id) drawDiamond(ctx, lx, ly - 34 + Math.sin(state.time * 3.6) * 4, 11);
    ctx.font = '900 20px Verdana, sans-serif';
    const tw = ctx.measureText(l.name).width;
    ctx.fillStyle = 'rgba(255,250,236,0.92)';
    ctx.beginPath();
    ctx.roundRect(lx + lox - tw / 2 - 10, ly + loy, tw + 20, 30, 15);
    ctx.fill();
    ctx.strokeStyle = l.lit ? '#c98a1e' : 'rgba(122,82,38,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#3a2a14';
    ctx.fillText(l.name, lx + lox, ly + loy + 22);
    if (l.lit) {
      ctx.fillStyle = '#2e7d46';
      ctx.font = '900 19px Verdana, sans-serif';
      ctx.fillText('✓', lx + lox + tw / 2 + 2, ly + loy + 22);
    }
  }
  const spotOff = { cave: [26, -46], dock: [72, 4], windmill: [0, 14], grove: [0, 14] };
  for (const spot of DISCOVERIES) {
    const lx = px(spot.x), ly = py(spot.y);
    const [sox, soy] = spotOff[spot.id] || [0, 12];
    ctx.fillStyle = state.found.has(spot.id) ? '#177e7a' : 'rgba(90,80,60,0.75)';
    ctx.beginPath(); ctx.arc(lx, ly, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,250,236,0.95)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.font = '800 15.5px Verdana, sans-serif';
    const tw = ctx.measureText(spot.name).width;
    ctx.fillStyle = 'rgba(255,250,236,0.85)';
    ctx.beginPath();
    ctx.roundRect(lx + sox - tw / 2 - 8, ly + soy, tw + 16, 25, 12);
    ctx.fill();
    ctx.fillStyle = '#4a3a20';
    ctx.fillText(spot.name, lx + sox, ly + soy + 18);
  }
  // keeper marker
  const kx = px(state.player.x), ky = py(state.player.y);
  const pulse = 1 + Math.sin(state.time * 4) * 0.16;
  ctx.strokeStyle = '#c8452c';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(kx, ky, 17 * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c8452c';
  ctx.beginPath(); ctx.arc(kx, ky, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fffaf0';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  labelPill(ctx, kx, ky - 34, 'YOU', 16);
  ctx.restore();

  // map header and legend
  ctx.fillStyle = 'rgba(255,250,236,0.9)';
  ctx.beginPath();
  ctx.roundRect(mx + 2, my + 6, 436, 68, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(122,82,38,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(58,42,20,0.95)';
  ctx.font = '900 27px Georgia, serif';
  ctx.fillText('LENTERA VALLEY', mx + 18, my + 38);
  ctx.font = '800 17px Verdana, sans-serif';
  ctx.fillStyle = '#6b4a22';
  ctx.fillText(`Lanterns lit ${litCount(state)} of 7 · Stars ${state.starCount} of ${state.stars.length}`, mx + 18, my + 64);
  labelPill(ctx, VIEW_W - 196, my + 30, 'M / ESC · CLOSE MAP', 16);
  const legendY = my + mh - 24;
  ctx.fillStyle = 'rgba(255,250,236,0.93)';
  ctx.beginPath();
  ctx.roundRect(mx + 4, legendY - 26, 836, 38, 19);
  ctx.fill();
  ctx.strokeStyle = 'rgba(122,82,38,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = '800 15.5px Verdana, sans-serif';
  ctx.fillStyle = 'rgba(58,42,20,0.95)';
  const legendText = (text, lx) => {
    ctx.fillStyle = 'rgba(58,42,20,0.95)';
    ctx.fillText(text, lx, legendY);
  };
  lanternGlyph(ctx, mx + 26, legendY - 5, 0.9, true);
  legendText('lit lantern', mx + 46);
  lanternGlyph(ctx, mx + 196, legendY - 5, 0.9, false);
  legendText('dark lantern', mx + 216);
  drawDiamond(ctx, mx + 382, legendY - 6, 9);
  legendText('next goal', mx + 400);
  ctx.strokeStyle = '#c47a12';
  ctx.lineWidth = 4;
  ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.moveTo(mx + 520, legendY - 6); ctx.lineTo(mx + 580, legendY - 6); ctx.stroke();
  ctx.setLineDash([]);
  legendText('your route', mx + 590);
  ctx.fillStyle = '#177e7a';
  ctx.beginPath(); ctx.arc(mx + 716, legendY - 6, 6, 0, Math.PI * 2); ctx.fill();
  legendText('place to discover', mx + 730);
}

function goldButton(ctx, rect, label, time) {
  const pulse = 1 + Math.sin(time * 3.2) * 0.016;
  const w = rect.w * pulse, h = rect.h * pulse;
  const x = rect.x + (rect.w - w) / 2, y = rect.y + (rect.h - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(255,170,40,0.65)';
  ctx.shadowBlur = 26;
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#ffc94d');
  grad.addColorStop(1, '#f08c1e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(122,66,8,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.stroke();
  lanternGlyph(ctx, x + 40, y + h / 2, 1.3, true);
  ctx.fillStyle = '#4a2c06';
  ctx.font = '900 24px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2 + 24, y + h / 2 + 11);
}

export function drawCover(ctx, state) {
  // soft bands so the vista stays the hero
  const top = ctx.createLinearGradient(0, 0, 0, 300);
  top.addColorStop(0, 'rgba(7,26,36,0.62)');
  top.addColorStop(1, 'rgba(7,26,36,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, VIEW_W, 300);
  const bottom = ctx.createLinearGradient(0, VIEW_H - 250, 0, VIEW_H);
  bottom.addColorStop(0, 'rgba(7,26,36,0)');
  bottom.addColorStop(1, 'rgba(7,26,36,0.66)');
  ctx.fillStyle = bottom;
  ctx.fillRect(0, VIEW_H - 250, VIEW_W, 250);

  ctx.textAlign = 'center';
  ctx.font = '900 96px Georgia, serif';
  ctx.fillStyle = 'rgba(60,32,4,0.85)';
  ctx.fillText('LENTERA VALLEY', VIEW_W / 2 + 4, 124);
  const titleGrad = ctx.createLinearGradient(0, 40, 0, 128);
  titleGrad.addColorStop(0, '#fff3c4');
  titleGrad.addColorStop(0.55, '#ffd76e');
  titleGrad.addColorStop(1, '#f08c1e');
  ctx.fillStyle = titleGrad;
  ctx.fillText('LENTERA VALLEY', VIEW_W / 2, 120);
  ctx.font = '800 27px Verdana, sans-serif';
  ctx.fillStyle = '#fff6e0';
  ctx.shadowColor = 'rgba(7,26,36,0.9)';
  ctx.shadowBlur = 9;
  ctx.fillText('Cross the valley on foot, by bike and by boat — light the 7 lanterns', VIEW_W / 2, 166);
  ctx.shadowBlur = 0;

  // quest chip under the subtitle
  panel(ctx, VIEW_W / 2 - 220, 186, 440, 54, 27);
  for (let i = 0; i < 7; i++) lanternGlyph(ctx, VIEW_W / 2 - 178 + i * 40, 214, 1.05, false);
  ctx.fillStyle = '#ffd76e';
  ctx.font = '900 22px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('0 / 7 lit', VIEW_W / 2 + 112, 222);

  goldButton(ctx, START_BUTTON, 'START EXPLORING', state.time);

  // controls row
  const chips = ['WASD · walk', 'Shift · run', 'Space · jump', 'E · bike / boat', 'F · light lantern', 'M · map'];
  ctx.font = '800 16.5px Verdana, sans-serif';
  const widths = chips.map((c) => ctx.measureText(c).width + 30);
  const total = widths.reduce((a, b) => a + b, 0) + (chips.length - 1) * 10;
  let cx = VIEW_W / 2 - total / 2;
  chips.forEach((chip, i) => {
    panel(ctx, cx, VIEW_H - 58, widths[i], 40, 20);
    ctx.fillStyle = '#fff6e0';
    ctx.textAlign = 'center';
    ctx.fillText(chip, cx + widths[i] / 2, VIEW_H - 32);
    cx += widths[i] + 10;
  });
}

export function drawWin(ctx, state) {
  const mins = Math.floor(state.elapsed / 60);
  const secs = Math.floor(state.elapsed % 60);
  const w = 560, h = 292;
  const x = VIEW_W / 2 - w / 2, y = 92;
  ctx.save();
  ctx.shadowColor = 'rgba(255,170,40,0.5)';
  ctx.shadowBlur = 40;
  panel(ctx, x, y, w, h, 26);
  ctx.restore();
  ctx.textAlign = 'center';
  for (let i = 0; i < 7; i++) lanternGlyph(ctx, VIEW_W / 2 - 132 + i * 44, y + 52, 1.25, true);
  ctx.font = '900 37px Georgia, serif';
  const grad = ctx.createLinearGradient(0, y + 70, 0, y + 132);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(1, '#ffb52e');
  ctx.fillStyle = grad;
  ctx.fillText('THE VALLEY GLOWS AGAIN', VIEW_W / 2, y + 124);
  ctx.font = '800 20.5px Verdana, sans-serif';
  ctx.fillStyle = '#fff6e0';
  ctx.fillText('All 7 lanterns burn gold — the keeper\'s work is done', VIEW_W / 2, y + 162);
  ctx.font = '900 30px Verdana, sans-serif';
  ctx.fillStyle = '#ffd76e';
  ctx.fillText(`Time ${mins}:${String(secs).padStart(2, '0')}  ·  ★ ${state.starCount} / ${state.stars.length}  ·  ${state.found.size} places found`, VIEW_W / 2, y + 214);
  ctx.font = '700 18px Verdana, sans-serif';
  ctx.fillStyle = 'rgba(230,242,240,0.9)';
  ctx.fillText('Keep exploring, or start a fresh evening', VIEW_W / 2, y + 252);
  goldButton(ctx, AGAIN_BUTTON, 'PLAY AGAIN', state.time);
}
