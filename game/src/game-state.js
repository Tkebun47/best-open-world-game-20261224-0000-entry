// game-state.js — the living valley: movement on foot, by trail bike and
// by river boat; the seven-lantern quest; stars, discoveries, villagers,
// animals, particles and the turning day.

import { LANTERNS, DISCOVERIES, START, BIKE_HOME, BOAT_HOME, ROADS, walkable, sailable, isRoad, isWater, nearestUnlit, distToPolyline } from './world-data.js';
import { buildEntities } from './entities.js';

export function createState() {
  const world = buildEntities();
  return {
    phase: 'cover',           // cover | play | win
    time: 0,
    elapsed: 0,               // seconds of play, for the win screen
    hour: 8.4,                // valley clock; a full day lasts nine minutes
    player: {
      x: START.x, y: START.y, vx: 0, vy: 0, dirX: 0, dirY: 1,
      walkPhase: 0, moving: false, jumpZ: 0, jumpV: 0, speed: 0,
    },
    mode: 'foot',             // foot | bike | boat
    bike: { x: BIKE_HOME.x, y: BIKE_HOME.y, angle: -0.5, speed: 0 },
    boat: { x: BOAT_HOME.x, y: BOAT_HOME.y, angle: Math.PI / 2, speed: 0 },
    lanterns: LANTERNS.map((l) => ({ ...l, lit: false, litAt: 0 })),
    stars: world.stars,
    starCount: 0,
    ents: world.ents,
    colliders: world.colliders,
    npcs: world.npcs,
    animals: world.animals,
    found: new Set(),
    particles: [],
    toasts: [],
    speech: null,
    events: [],
    cam: { x: 2880, y: 1890, zoom: 0.305 },
    mapOpen: false,
    clickTarget: null,
    stepTimer: 0,
    wakeTimer: 0,
    fireworkTimer: 0,
    hintIndex: 0,
    frozen: false,            // screenshot staging holds the world still
  };
}

export function litCount(state) {
  return state.lanterns.filter((l) => l.lit).length;
}

// 0 at noon, 1 deep night; dawn and dusk ramp between.
export function nightFactor(hour) {
  if (hour >= 7 && hour <= 17) return 0;
  if (hour > 17 && hour < 19.6) return (hour - 17) / 2.6;
  if (hour >= 19.6 || hour < 5) return 1;
  return 1 - (hour - 5) / 2;
}

export function skyTint(hour) {
  // [r, g, b, alpha] overlay washed over the world
  const stops = [
    [0, 16, 26, 62, 0.52], [5, 16, 26, 62, 0.52], [6.4, 255, 150, 80, 0.20],
    [8, 255, 220, 160, 0.05], [12, 255, 255, 255, 0], [16.4, 255, 210, 140, 0.06],
    [18.2, 255, 120, 60, 0.26], [19.6, 40, 36, 92, 0.44], [21, 14, 24, 60, 0.54],
    [24, 16, 26, 62, 0.52],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i], b = stops[i + 1];
    if (hour >= a[0] && hour <= b[0]) {
      const t = (hour - a[0]) / (b[0] - a[0] || 1);
      return [0, 1, 2, 3].map((k) => a[k + 1] + (b[k + 1] - a[k + 1]) * t);
    }
  }
  return [16, 26, 62, 0.52];
}

function toast(state, title, sub) {
  state.toasts.push({ title, sub, t: 0 });
  if (state.toasts.length > 2) state.toasts.shift();
}

function burst(state, x, y, n, colors, speed, life, size, gravity = 0) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.35,
      t: 0, life: life * (0.6 + Math.random() * 0.7),
      color: colors[(Math.random() * colors.length) | 0],
      size: size * (0.6 + Math.random() * 0.9), gravity,
    });
  }
}

function collide(state, p, radius) {
  for (const c of state.colliders) {
    const dx = p.x - c.x, dy = p.y - c.y;
    const d = Math.hypot(dx, dy);
    const min = c.r + radius;
    if (d > 0.01 && d < min) {
      p.x = c.x + dx / d * min;
      p.y = c.y + dy / d * min;
    }
  }
}

function tryMove(state, p, nx, ny, canStand) {
  if (canStand(nx, ny)) { p.x = nx; p.y = ny; return true; }
  if (canStand(nx, p.y)) { p.x = nx; return true; }
  if (canStand(p.x, ny)) { p.y = ny; return true; }
  return false;
}

const ELDER_LINES = [
  'Seven towers, keeper. Light them all and the valley glows again.',
  'The gold diamond always points to the nearest dark lantern.',
  'Take the red trail bike by the stalls, or my boat at the river dock.',
  'Press M for the big map. The dashed line is your route.',
  'Stars hide where the road bends. Detours pay, keeper.',
];

export function nearestInteractable(state) {
  const p = state.player;
  if (state.mode === 'foot') {
    for (const l of state.lanterns) {
      if (!l.lit && Math.hypot(l.x - p.x, l.y - p.y) < (l.id === 'lighthouse' ? 185 : 126)) {
        return { kind: 'lantern', lantern: l, label: `Light the ${l.name} lantern` };
      }
    }
    const bikeD = Math.hypot(state.bike.x - p.x, state.bike.y - p.y);
    const boatD = Math.hypot(state.boat.x - p.x, state.boat.y - p.y);
    // Standing right at a vehicle means you want the vehicle, not small talk.
    if (bikeD < 92 && bikeD <= boatD) return { kind: 'mount-bike', label: 'Ride the trail bike' };
    if (boatD < 132) return { kind: 'mount-boat', label: 'Sail the river boat' };
    for (const npc of state.npcs) {
      if (Math.hypot(npc.x - p.x, npc.y - p.y) < 92) {
        return { kind: 'talk', npc, label: `Talk to ${npc.name}` };
      }
    }
    if (bikeD < 100 && bikeD <= boatD) return { kind: 'mount-bike', label: 'Ride the trail bike' };
    if (boatD < 148) return { kind: 'mount-boat', label: 'Sail the river boat' };
    return null;
  }
  return { kind: 'dismount', label: state.mode === 'bike' ? 'Hop off the bike' : 'Step ashore' };
}

function lightLantern(state, lantern) {
  lantern.lit = true;
  lantern.litAt = state.time;
  const n = litCount(state);
  state.events.push({ type: 'lantern', count: n });
  burst(state, lantern.x, lantern.y - 96, 46, ['#ffd76e', '#ffb52e', '#fff3c4', '#ff8c42'], 190, 1.15, 5, -60);
  if (n >= 7) {
    state.phase = 'win';
    state.events.push({ type: 'win' });
    toast(state, 'THE VALLEY GLOWS AGAIN', 'All seven lanterns burn gold');
  } else {
    const next = nearestUnlit(state.lanterns, state.player.x, state.player.y);
    toast(state, `${lantern.name} lit — ${n} of 7`,
      next ? `Next: ${next.lantern.name}, ${next.lantern.hint}` : '');
  }
}

function talkTo(state, npc) {
  state.events.push({ type: 'talk' });
  let text;
  if (npc.elder) {
    const next = nearestUnlit(state.lanterns, state.player.x, state.player.y);
    text = next && state.hintIndex % 2 === 1
      ? `The ${next.lantern.name} lantern waits ${next.lantern.hint}.`
      : ELDER_LINES[state.hintIndex % ELDER_LINES.length];
    state.hintIndex++;
  } else {
    const lines = {
      Bimo: 'The bike flies on the dirt road. Off-road, not so much.',
      Laras: 'I saw a star twinkling mid-bridge. Mind the drop!',
      Damar: 'Boat is fastest down-river. The dock is east of the plaza.',
      Nia: 'Fireflies come out when the lanterns glow. So pretty!',
      Titis: 'Goats keep the terrace grass short. Mostly.',
    };
    text = lines[npc.name] || 'Fine day for lanterns, keeper.';
  }
  state.speech = { npc, text, t: 0 };
}

export function interact(state) {
  const near = nearestInteractable(state);
  if (!near) return false;
  const p = state.player;
  if (near.kind === 'lantern') { lightLantern(state, near.lantern); return true; }
  if (near.kind === 'talk') { talkTo(state, near.npc); return true; }
  if (near.kind === 'mount-bike') {
    state.mode = 'bike';
    state.bike.speed = 0;
    state.events.push({ type: 'mount' });
    toast(state, 'Trail bike', 'WASD to ride · Shift for speed · E to hop off');
    return true;
  }
  if (near.kind === 'mount-boat') {
    state.mode = 'boat';
    p.x = state.boat.x; p.y = state.boat.y;
    state.boat.speed = 0;
    state.events.push({ type: 'splash' });
    toast(state, 'River boat', 'WASD to sail · E near a shore to step off');
    return true;
  }
  if (near.kind === 'dismount') {
    if (state.mode === 'bike') {
      state.mode = 'foot';
      p.x = state.bike.x + 34; p.y = state.bike.y + 22;
      if (!walkable(p.x, p.y)) { p.x = state.bike.x - 34; p.y = state.bike.y + 22; }
      state.events.push({ type: 'mount' });
      return true;
    }
    // Boat: step ashore on the bank nearest a road, so you land by a path
    // instead of stranded on the far shore.
    let best = null, bestRoad = Infinity;
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2;
      const tx = state.boat.x + Math.cos(a) * 152;
      const ty = state.boat.y + Math.sin(a) * 152;
      if (!walkable(tx, ty)) continue;
      let roadD = Infinity;
      for (const road of ROADS) roadD = Math.min(roadD, distToPolyline(tx, ty, road));
      if (roadD < bestRoad) { bestRoad = roadD; best = [tx, ty]; }
    }
    if (best) {
      state.mode = 'foot';
      p.x = best[0]; p.y = best[1];
      state.events.push({ type: 'splash' });
      return true;
    }
    state.events.push({ type: 'deny' });
    toast(state, 'Too deep here', 'Sail closer to a bank, then press E');
    return true;
  }
  return false;
}

function updateFoot(state, input, dt) {
  const p = state.player;
  let ix = input.x, iy = input.y;
  if ((ix === 0 && iy === 0) && state.clickTarget) {
    const dx = state.clickTarget.x - p.x, dy = state.clickTarget.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 26) state.clickTarget = null;
    else { ix = dx / d; iy = dy / d; }
  } else if (ix !== 0 || iy !== 0) {
    state.clickTarget = null;
  }
  const len = Math.hypot(ix, iy);
  const maxSpeed = input.run ? 368 : 222;
  if (len > 0.01) {
    ix /= len; iy /= len;
    p.dirX = ix; p.dirY = iy;
    p.vx += (ix * maxSpeed - p.vx) * Math.min(1, dt * 10);
    p.vy += (iy * maxSpeed - p.vy) * Math.min(1, dt * 10);
  } else {
    p.vx *= Math.max(0, 1 - dt * 12);
    p.vy *= Math.max(0, 1 - dt * 12);
  }
  p.speed = Math.hypot(p.vx, p.vy);
  p.moving = p.speed > 24;
  if (p.moving) {
    p.walkPhase += dt * (input.run ? 13.5 : 9.5);
    state.stepTimer -= dt * p.speed / 200;
    if (state.stepTimer <= 0 && p.jumpZ === 0) {
      state.stepTimer = 0.34;
      state.events.push({ type: 'step', run: input.run });
      if (input.run) burst(state, p.x, p.y - 2, 2, ['rgba(220,200,160,0.8)'], 36, 0.5, 4, -30);
    }
  }
  tryMove(state, p, p.x + p.vx * dt, p.y + p.vy * dt, walkable);
  collide(state, p, 20);
  if (input.jump && p.jumpZ === 0) {
    p.jumpV = 330;
    state.events.push({ type: 'jump' });
  }
  if (p.jumpZ > 0 || p.jumpV > 0) {
    p.jumpZ += p.jumpV * dt;
    p.jumpV -= 980 * dt;
    if (p.jumpZ <= 0) {
      p.jumpZ = 0; p.jumpV = 0;
      burst(state, p.x, p.y - 2, 7, ['rgba(220,200,160,0.9)'], 70, 0.45, 4, -40);
    }
  }
}

function updateVehicle(state, input, dt) {
  const p = state.player;
  const v = state.mode === 'bike' ? state.bike : state.boat;
  const onRoad = state.mode === 'bike' && isRoad(v.x, v.y);
  const maxSpeed = state.mode === 'bike' ? (onRoad ? 648 : 452) : 402;
  const boost = input.run ? 1.22 : 1;
  let ix = input.x, iy = input.y;
  if ((ix === 0 && iy === 0) && state.clickTarget) {
    const dx = state.clickTarget.x - v.x, dy = state.clickTarget.y - v.y;
    const d = Math.hypot(dx, dy);
    if (d < 60) state.clickTarget = null;
    else { ix = dx / d; iy = dy / d; }
  } else if (ix !== 0 || iy !== 0) {
    state.clickTarget = null;
  }
  const len = Math.hypot(ix, iy);
  if (len > 0.01) {
    const want = Math.atan2(iy / len, ix / len);
    let diff = want - v.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const turnRate = state.mode === 'bike' ? 5.2 : 2.6;
    v.angle += Math.max(-turnRate * dt, Math.min(turnRate * dt, diff));
    const align = Math.max(0.25, Math.cos(diff));
    v.speed += (maxSpeed * boost * align - v.speed) * Math.min(1, dt * (state.mode === 'bike' ? 2.4 : 1.5));
  } else {
    v.speed *= Math.max(0, 1 - dt * (state.mode === 'bike' ? 1.7 : 0.85));
  }
  const nx = v.x + Math.cos(v.angle) * v.speed * dt;
  const ny = v.y + Math.sin(v.angle) * v.speed * dt;
  const canStand = state.mode === 'bike' ? walkable : sailable;
  const moved = tryMove(state, v, nx, ny, canStand);
  if (!moved) v.speed *= 0.45;
  if (state.mode === 'bike') collide(state, v, 26);
  p.x = v.x; p.y = v.y;
  p.dirX = Math.cos(v.angle); p.dirY = Math.sin(v.angle);
  p.speed = Math.abs(v.speed);
  p.moving = p.speed > 24;
  // dust behind the bike, wake behind the boat
  state.wakeTimer -= dt;
  if (p.speed > 90 && state.wakeTimer <= 0) {
    state.wakeTimer = 0.045;
    const bx = v.x - Math.cos(v.angle) * 34, by = v.y - Math.sin(v.angle) * 34;
    if (state.mode === 'bike') {
      burst(state, bx, by + 6, 2, ['rgba(216,188,130,0.85)', 'rgba(190,160,105,0.8)'], 52, 0.65, 5, -26);
    } else {
      burst(state, bx, by + 8, 3, ['rgba(240,252,255,0.9)', 'rgba(160,225,240,0.85)'], 66, 0.8, 5, 0);
      if (Math.random() < 0.3) state.events.push({ type: 'splash-soft' });
    }
  }
}

function wander(state, actor, dt, speed, radius) {
  actor.wait -= dt;
  const dx = actor.tx - actor.x, dy = actor.ty - actor.y;
  const d = Math.hypot(dx, dy);
  if (d < 14) {
    actor.moving = false;
    if (actor.wait <= 0) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * radius;
      const home = actor.home;
      actor.tx = home[0] + Math.cos(a) * r;
      actor.ty = home[1] + Math.sin(a) * r * 0.75;
      if (!walkable(actor.tx, actor.ty)) { actor.tx = actor.x; actor.ty = actor.y; }
      actor.wait = 1.5 + Math.random() * 4;
    }
    return;
  }
  actor.moving = true;
  actor.phase += dt * 8;
  actor.x += dx / d * speed * dt;
  actor.y += dy / d * speed * dt;
  actor.flip = dx < 0 ? -1 : 1;
}

export function update(state, input, dt) {
  state.events.length = 0;
  if (state.frozen) return;
  state.time += dt;
  if (state.phase === 'play') {
    state.elapsed += dt;
    state.hour = (state.hour + dt * 24 / 540) % 24;
  }
  const p = state.player;

  if (state.phase === 'play' && !state.mapOpen) {
    if (input.interact) interact(state);
    if (state.mode === 'foot') updateFoot(state, input, dt);
    else updateVehicle(state, input, dt);

    // Golden stars.
    for (const star of state.stars) {
      if (!star.taken && Math.hypot(star.x - p.x, star.y - p.y) < 52) {
        star.taken = true;
        state.starCount++;
        state.events.push({ type: 'star' });
        burst(state, star.x, star.y - 18, 16, ['#ffd76e', '#fff3c4', '#ffb52e'], 130, 0.8, 4.4, -50);
        toast(state, `Golden star ${state.starCount} of ${state.stars.length}`, 'The valley thanks you, keeper');
      }
    }
    // Discoveries.
    for (const spot of [...DISCOVERIES, ...state.lanterns]) {
      if (!state.found.has(spot.id) && Math.hypot(spot.x - p.x, spot.y - p.y) < 300) {
        state.found.add(spot.id);
        if (state.found.size > 1) {
          state.events.push({ type: 'discover' });
          toast(state, `Discovered: ${spot.name}`, `${state.found.size} places found`);
        }
      }
    }
  }

  for (const npc of state.npcs) wander(state, npc, dt, npc.elder ? 26 : 52, npc.elder ? 90 : 240);
  for (const animal of state.animals) {
    wander(state, animal, dt, animal.kind === 'crab' ? 66 : 42, animal.r);
  }
  if (state.speech) {
    state.speech.t += dt;
    if (state.speech.t > 5.2) state.speech = null;
  }
  for (const t of state.toasts) t.t += dt;
  state.toasts = state.toasts.filter((t) => t.t < 4.4);

  // Ambient motes: pollen by day, fireflies by night.
  const night = nightFactor(state.hour);
  if (Math.random() < dt * (night > 0.4 ? 7 : 2.4)) {
    const a = Math.random() * Math.PI * 2, r = 120 + Math.random() * 560;
    state.particles.push({
      x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.7 - 30,
      vx: (Math.random() - 0.5) * 26, vy: -8 - Math.random() * 16,
      t: 0, life: 2.6 + Math.random() * 2,
      color: night > 0.4 ? 'rgba(255,224,130,0.95)' : 'rgba(255,246,200,0.7)',
      size: night > 0.4 ? 3.4 : 2.6, gravity: 0, glow: night > 0.4,
    });
  }
  // Win fireworks over the village.
  if (state.phase === 'win') {
    state.fireworkTimer -= dt;
    if (state.fireworkTimer <= 0) {
      state.fireworkTimer = 0.55;
      const fx = 2550 + (Math.random() - 0.5) * 1500;
      const fy = 2050 + (Math.random() - 0.5) * 500;
      burst(state, fx, fy, 42,
        ['#ffd76e', '#ff8c42', '#7fe3e0', '#e86aa8', '#fff3c4'], 260, 1.5, 5, 130);
      state.events.push({ type: 'firework' });
    }
  }
  for (const pt of state.particles) {
    pt.t += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += (pt.gravity || 0) * dt;
    pt.vx *= Math.max(0, 1 - dt * 1.1);
  }
  state.particles = state.particles.filter((pt) => pt.t < pt.life);
  if (state.particles.length > 900) state.particles.splice(0, state.particles.length - 900);

  // Camera: cover vista, follow with lookahead, win pull-back.
  let goalX = p.x + p.vx * 0.32, goalY = p.y + p.vy * 0.32 - 40, goalZoom = input.zoom || 1;
  if (state.phase === 'cover') { goalX = 2880; goalY = 1890; goalZoom = 0.305; }
  if (state.phase === 'win') { goalX = 2620; goalY = 2150; goalZoom = 0.5; }
  const k = Math.min(1, dt * (state.phase === 'play' ? 3.4 : 1.6));
  state.cam.x += (goalX - state.cam.x) * k;
  state.cam.y += (goalY - state.cam.y) * k;
  state.cam.zoom += (goalZoom - state.cam.zoom) * Math.min(1, dt * 2.2);
}

export function startGame(state) {
  state.phase = 'play';
  state.elapsed = 0;
  toast(state, 'Light the 7 lanterns', 'Elder Sari waits by the plaza lantern — WASD to walk');
}

export function resetGame(state) {
  const fresh = createState();
  Object.assign(state, fresh);
  state.phase = 'play';
  toast(state, 'A new evening in the valley', 'Light the 7 lanterns, keeper');
}

export { isWater };
