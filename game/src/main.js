// main.js — boots LENTERA VALLEY, runs the loop, wires input, audio and
// clicks, and stages the four screenshot scenes (?shot=cover|map|boat|win)
// so the entry's pictures are real renders of this exact game.

import { createState, update, startGame, resetGame, interact, nearestInteractable } from './game-state.js';
import { paintTerrain } from './terrain-paint.js';
import { drawWorld, screenToWorld, VIEW_W, VIEW_H } from './render.js';
import { drawHud, drawBigMap, drawCover, drawWin, START_BUTTON, AGAIN_BUTTON, MINIMAP } from './hud.js';
import { createInput } from './input.js';
import * as audio from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const speedScale = Math.max(0.25, Math.min(4, parseFloat(params.get('speed') || '1') || 1));

const state = createState();
const terrain = paintTerrain();
window.LENTERA = state;

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

const input = createInput(canvas, {
  onFirstGesture: () => audio.initAudio(),
  onMapToggle: () => {
    if (state.phase === 'play') state.mapOpen = !state.mapOpen;
  },
  onEscape: () => { state.mapOpen = false; },
  onEnter: () => {
    if (state.phase === 'cover') startGame(state);
    else if (state.phase === 'win') resetGame(state);
  },
  onClick: (x, y) => {
    if (state.phase === 'cover') {
      if (inRect(x, y, START_BUTTON)) startGame(state);
      return;
    }
    if (state.phase === 'win') {
      if (inRect(x, y, AGAIN_BUTTON)) resetGame(state);
      else {
        state.phase = 'play';
        state.toasts.push({ title: 'The valley is yours', sub: 'Every lantern burns gold', t: 0 });
      }
      return;
    }
    if (state.mapOpen) { state.mapOpen = false; return; }
    if (Math.hypot(x - MINIMAP.x, y - MINIMAP.y) < MINIMAP.r + 6) {
      state.mapOpen = true;
      return;
    }
    const [wx, wy] = screenToWorld(state, x, y);
    const near = nearestInteractable(state);
    if (near && Math.hypot(wx - state.player.x, wy - state.player.y) < 190) {
      interact(state);
      return;
    }
    state.clickTarget = { x: wx, y: wy };
  },
});

function playEvents() {
  for (const ev of state.events) {
    if (ev.type === 'step') audio.sfxStep(ev.run);
    else if (ev.type === 'jump') audio.sfxJump();
    else if (ev.type === 'star') audio.sfxStar();
    else if (ev.type === 'discover') audio.sfxDiscover();
    else if (ev.type === 'lantern') audio.sfxLantern(ev.count);
    else if (ev.type === 'win') audio.sfxWin();
    else if (ev.type === 'talk') audio.sfxTalk();
    else if (ev.type === 'mount') audio.sfxMount();
    else if (ev.type === 'deny') audio.sfxDeny();
    else if (ev.type === 'splash') audio.sfxSplash();
  }
}

// Screenshot staging: arrange a real moment of the game, then hold it still.
function stageShot(name) {
  state.time = 14.2;
  state.toasts.length = 0;
  if (name === 'cover') {
    state.phase = 'cover';
    state.hour = 9.1;
    state.cam = { x: 2880, y: 1890, zoom: 0.305 };
  } else if (name === 'map') {
    state.phase = 'play';
    state.hour = 10.2;
    state.mapOpen = true;
    state.player.x = 2550; state.player.y = 2420;
    state.lanterns[0].lit = true;
    state.lanterns[1].lit = true;
    state.starCount = 6;
    state.stars.slice(0, 6).forEach((s) => { s.taken = true; });
    ['village', 'terraces', 'dock'].forEach((id) => state.found.add(id));
    state.cam = { x: 2550, y: 2380, zoom: 1 };
  } else if (name === 'boat') {
    state.phase = 'play';
    state.hour = 16.7;
    state.mode = 'boat';
    state.boat.x = 1120; state.boat.y = 1040;
    state.boat.angle = -0.62;
    state.boat.speed = 310;
    state.player.speed = 310;
    state.player.x = state.boat.x; state.player.y = state.boat.y;
    state.player.dirX = Math.cos(state.boat.angle);
    state.player.dirY = Math.sin(state.boat.angle);
    state.lanterns[0].lit = true;
    state.lanterns[1].lit = true;
    state.starCount = 9;
    state.cam = { x: 1120, y: 900, zoom: 0.92 };
    for (let i = 0; i < 26; i++) {
      state.particles.push({
        x: state.boat.x - Math.cos(state.boat.angle) * (40 + i * 9) + (Math.random() - 0.5) * 44,
        y: state.boat.y - Math.sin(state.boat.angle) * (40 + i * 9) + 10 + (Math.random() - 0.5) * 26,
        vx: 0, vy: 0, t: i * 0.03, life: 1.4,
        color: 'rgba(240,252,255,0.9)', size: 5.5, gravity: 0,
      });
    }
  } else if (name === 'win') {
    state.phase = 'win';
    state.hour = 19.3;
    state.elapsed = 372;
    state.lanterns.forEach((l) => { l.lit = true; });
    state.starCount = 23;
    ['village', 'terraces', 'beach', 'waterfall', 'bridge', 'lighthouse', 'shrine', 'windmill', 'dock']
      .forEach((id) => state.found.add(id));
    state.player.x = 4620; state.player.y = 3120;
    state.player.dirX = -0.4; state.player.dirY = 1;
    state.bike.x = 4460; state.bike.y = 3110; state.bike.angle = 0.4;
    state.cam = { x: 4250, y: 2820, zoom: 0.88 };
    const colors = ['#ffd76e', '#ff8c42', '#7fe3e0', '#e86aa8', '#fff3c4'];
    for (let burstI = 0; burstI < 4; burstI++) {
      const fx = [3850, 4750, 3980, 4880][burstI], fy = [2480, 2520, 2400, 2580][burstI];
      for (let i = 0; i < 34; i++) {
        const a = i / 34 * Math.PI * 2;
        const v = 130 + (i % 5) * 26;
        state.particles.push({
          x: fx + Math.cos(a) * v * 0.55, y: fy + Math.sin(a) * v * 0.55,
          vx: Math.cos(a) * v * 0.4, vy: Math.sin(a) * v * 0.4 + 40,
          t: 0.2, life: 1.6, color: colors[(burstI + i) % colors.length],
          size: 4.6, gravity: 120,
        });
      }
    }
  } else {
    return;
  }
  state.frozen = true;
}

const shot = params.get('shot');
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000) * speedScale;
  last = now;
  const polled = input.poll();
  // Space talks/lights when a prompt is showing, otherwise it jumps.
  if (polled.jump && state.phase === 'play' && !state.mapOpen) {
    const near = nearestInteractable(state);
    if (near && (near.kind === 'lantern' || near.kind === 'talk')) {
      polled.interact = true;
      polled.jump = false;
    }
  }
  update(state, polled, dt);
  playEvents();
  audio.setEngine(state.mode === 'bike' && state.phase === 'play',
    Math.min(1, Math.abs(state.bike.speed) / 650));
  audio.updateAmbient(dt, state.hour > 19.4 || state.hour < 5.4 ? 1 : 0);

  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawWorld(ctx, state, terrain);
  if (state.phase === 'cover') drawCover(ctx, state);
  else {
    if (state.mapOpen) drawBigMap(ctx, state, terrain);
    else drawHud(ctx, state, terrain);
    if (state.phase === 'win') drawWin(ctx, state);
  }
}
requestAnimationFrame(frame);
window.__lenteraReady = true;
