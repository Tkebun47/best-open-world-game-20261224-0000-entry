// entities.js — everything placed in the valley: village houses and stalls,
// forests by biome, lamp posts along the roads, golden stars to collect,
// villagers with somewhere to be, goats, chickens and crabs.

import { WORLD_W, WORLD_H, ROADS, LANTERNS, makeRng, isWater, isSand, isRoad, inTerraces, shoreY } from './world-data.js';

const ROOFS = ['#b8542e', '#8a4a2b', '#c97a3a', '#a83c2a', '#7a5a30'];
const WALLS = ['#f2e4c4', '#ecd9ae', '#f6ecd8', '#e8d3a8'];

export function buildEntities() {
  const rng = makeRng(777001);
  const ents = [];
  const colliders = [];
  const add = (kind, x, y, s, extra = {}) => ents.push({ kind, x, y, s, ...extra });

  // Lantern Village: houses ring the plaza, stalls face the market green.
  const houseSpots = [
    [2220, 2180], [2380, 2080], [2560, 2040], [2740, 2090], [2890, 2200],
    [2180, 2380], [2920, 2400], [2280, 2560], [2820, 2580], [2460, 2680],
    [2050, 2260], [3060, 2280], [2640, 2720], [2320, 1960],
  ];
  houseSpots.forEach(([x, y], i) => {
    add('house', x, y, 0.92 + rng() * 0.25, { roof: ROOFS[i % ROOFS.length], wall: WALLS[i % WALLS.length] });
    colliders.push({ x, y: y - 18, r: 62 });
  });
  const stallSpots = [
    [2380, 2280, '#e4572e', ['#f28c28', '#e4572e', '#ffd76e']],
    [2720, 2270, '#2fa8b8', ['#7fc7bd', '#2fa8b8', '#bfe3ea']],
    [2430, 2440, '#e86aa8', ['#e86aa8', '#ffb52e', '#e4572e']],
    [2680, 2430, '#57a04b', ['#8fbf4d', '#57a04b', '#ffd76e']],
  ];
  for (const [x, y, canopy, goods] of stallSpots) {
    add('stall', x, y, 1, { canopy, goods });
    colliders.push({ x, y: y - 8, r: 44 });
  }
  add('fence', 2060, 2620, 1, { len: 340, horizontal: true });
  add('fence', 2780, 2760, 1, { len: 300, horizontal: true });
  add('fence', 2060, 2620, 1, { len: 260, horizontal: false });
  add('fence', 3080, 2760, 1, { len: 240, horizontal: false });

  // Great landmarks.
  add('lighthouse', 4660, 2960, 1);
  colliders.push({ x: 4660, y: 2930, r: 58 });
  add('waterfall', 860, 600, 1);
  add('bridge', 0, 0, 1);
  add('ford', 2845, 2565, 1, { angle: 0.343 });
  add('ford', 1715, 1310, 1, { angle: -1.02 });
  add('windmill', 3550, 1850, 1);
  colliders.push({ x: 3550, y: 1830, r: 52 });
  add('shrine', 4250, 800, 1);
  colliders.push({ x: 4250, y: 790, r: 70 });
  add('cave', 1680, 1020, 1);
  colliders.push({ x: 1680, y: 1000, r: 66 });
  add('volcano', 4480, 430, 1);
  // Northern mountain wall.
  add('mountain', 420, 330, 1.15, { snow: true });
  add('mountain', 1250, 300, 1.3, { snow: true });
  add('mountain', 2150, 340, 1.05, { snow: false });
  add('mountain', 3000, 310, 1.25, { snow: true });
  add('mountain', 3720, 350, 0.95, { snow: false });
  for (const l of LANTERNS) {
    if (l.id === 'lighthouse') continue; // the lamp room is its lantern
    add('lantern', l.x, l.y, l.id === 'bridge' ? 0.82 : 1, { id: l.id });
    if (l.id !== 'bridge') colliders.push({ x: l.x, y: l.y - 6, r: 30 });
  }

  // Lamp posts follow the roads so night routes stay readable.
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      const steps = Math.floor(len / 430);
      for (let k = 1; k <= steps; k++) {
        const t = k / (steps + 1);
        const side = k % 2 ? 62 : -62;
        const nx = -(by - ay) / len, ny = (bx - ax) / len;
        const x = ax + (bx - ax) * t + nx * side;
        const y = ay + (by - ay) * t + ny * side;
        if (!isWater(x, y)) add('lamp', x, y, 1);
      }
    }
  }

  // Forests by biome: pines north, palms on sand, round trees elsewhere,
  // a bamboo thicket at the grove. Nothing grows in water, on roads,
  // in the plaza or on the flooded terraces.
  const clearOf = (x, y) => {
    if (isWater(x, y) || isRoad(x, y)) return false;
    if (Math.hypot(x - 2550, y - 2320) < 430) return false;
    if (inTerraces(x, y)) return false;
    for (const l of LANTERNS) if (Math.hypot(x - l.x, y - l.y) < 150) return false;
    return true;
  };
  let planted = 0, guard = 0;
  while (planted < 780 && guard++ < 9000) {
    const x = 90 + rng() * (WORLD_W - 180);
    const y = 120 + rng() * (WORLD_H - 240);
    if (!clearOf(x, y)) continue;
    const sand = isSand(x, y);
    if (y > shoreY(x) - 60) continue;
    if (sand && rng() < 0.72) add('palm', x, y, 0.85 + rng() * 0.5, { lean: rng() < 0.5 ? -1 : 1 });
    else if (y < 1150 && rng() < 0.75) add('pine', x, y, 0.85 + rng() * 0.55);
    else if (sand) continue;
    else add('tree', x, y, 0.8 + rng() * 0.55, { tone: rng() < 0.07 ? 2 : rng() < 0.5 ? 1 : 0 });
    planted++;
  }
  for (let i = 0; i < 30; i++) {
    const a = rng() * Math.PI * 2, r = 90 + rng() * 260;
    const x = 3650 + Math.cos(a) * r, y = 2700 + Math.sin(a) * r * 0.72;
    if (!isWater(x, y) && !isRoad(x, y)) add('bamboo', x, y, 0.85 + rng() * 0.5);
  }
  for (let i = 0; i < 130; i++) {
    const x = 90 + rng() * (WORLD_W - 180);
    const y = 140 + rng() * (WORLD_H - 300);
    if (isWater(x, y) || isRoad(x, y)) continue;
    add('rock', x, y, 0.55 + rng() * 1.15, { grey: rng() < 0.4 ? '#7d8587' : '#8b9494' });
  }
  // Coral rocks in the shallows.
  for (let i = 0; i < 22; i++) {
    const x = 200 + rng() * (WORLD_W - 400);
    const y = shoreY(x) + 30 + rng() * 150;
    add('rock', x, y, 0.7 + rng() * 0.9, { grey: '#6e8a8c' });
  }

  // Golden stars: some on the route, some rewarding a detour.
  const stars = [];
  const starSpots = [
    [2550, 2520], [2620, 1500], [2420, 1500], [2820, 1500], [1370, 820], [1080, 1080],
    [1280, 2180], [980, 2520], [780, 2920], [480, 3220], [4560, 2900], [4250, 1040],
    [3550, 1720], [1680, 900], [3650, 2560], [2920, 2050], [2780, 2750], [3050, 3300],
    [1900, 1280], [3250, 1680], [3980, 1420], [1920, 2280], [1650, 2800], [3520, 2660],
    [4280, 2890], [900, 3000], [1100, 2620], [2380, 1720], [2500, 1980], [2680, 2480],
    [620, 700], [1500, 700], [2400, 900], [3300, 800], [4800, 2400], [4600, 1500],
    [600, 1900], [4200, 3300], [1800, 3300], [2550, 2150],
  ];
  starSpots.forEach(([x, y], i) => stars.push({ id: i, x, y, taken: false }));

  // Villagers: the elder by the plaza lantern, others on their rounds.
  const npcs = [
    { name: 'Elder Sari', x: 2480, y: 2320, home: [2480, 2320], dress: '#7a4a8c', skin: '#c98a5a', elder: true, phase: 0, tx: 2480, ty: 2320, wait: 2 },
    { name: 'Bimo', x: 2380, y: 2380, home: [2400, 2400], dress: '#2fa8b8', skin: '#e8a878', elder: false, phase: 1, tx: 2380, ty: 2380, wait: 0 },
    { name: 'Laras', x: 2700, y: 2360, home: [2700, 2380], dress: '#e86aa8', skin: '#f0b888', elder: false, phase: 2, tx: 2700, ty: 2360, wait: 1 },
    { name: 'Damar', x: 2550, y: 2460, home: [2550, 2460], dress: '#57a04b', skin: '#c98a5a', elder: false, phase: 3, tx: 2550, ty: 2460, wait: 0 },
    { name: 'Nia', x: 2300, y: 2280, home: [2320, 2300], dress: '#ffb52e', skin: '#e8a878', elder: false, phase: 4, tx: 2300, ty: 2280, wait: 3 },
    { name: 'Titis', x: 1280, y: 2440, home: [1280, 2440], dress: '#e4572e', skin: '#f0b888', elder: false, phase: 5, tx: 1280, ty: 2440, wait: 0 },
  ];

  const animals = [];
  for (let i = 0; i < 7; i++) animals.push({ kind: 'chicken', x: 2250 + rng() * 600, y: 2400 + rng() * 320, home: [2550, 2550], r: 340, phase: rng() * 9, tx: 0, ty: 0, wait: rng() * 3 });
  for (let i = 0; i < 5; i++) animals.push({ kind: 'goat', x: 950 + rng() * 650, y: 2150 + rng() * 260, home: [1250, 2250], r: 380, phase: rng() * 9, tx: 0, ty: 0, wait: rng() * 3 });
  for (let i = 0; i < 6; i++) animals.push({ kind: 'crab', x: 350 + rng() * 1100, y: 3180 + rng() * 130, home: [900, 3240], r: 620, phase: rng() * 9, tx: 0, ty: 0, wait: rng() * 3 });
  for (const a of animals) { a.tx = a.x; a.ty = a.y; }

  return { ents, colliders, stars, npcs, animals };
}
