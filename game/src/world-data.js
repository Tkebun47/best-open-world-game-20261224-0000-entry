// world-data.js — the valley itself: size, river, roads, landmarks, terrain queries.
// One continuous open world, 5200 x 3900 units. North is up: volcano and
// waterfall, village in the middle, river running south to the sea.

export const WORLD_W = 5200;
export const WORLD_H = 3900;

// Deterministic seeded RNG so the valley is the same every visit.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The river: waterfall lake in the north-west, under the suspension bridge,
// past the village dock, out to the southern sea.
export const RIVER = [
  [950, 860], [1250, 1150], [1900, 1380], [2620, 1500],
  [2950, 1950], [2780, 2550], [2920, 3150], [3060, 3650],
];
export const RIVER_HALF = 82;
export const LAKE = { x: 950, y: 920, rx: 395, ry: 265 };

// The suspension bridge deck, west bank to east bank over the river bend.
export const BRIDGE = { x1: 2280, x2: 2960, y: 1500, half: 36 };

// Dirt roads joining every landmark; the route the map draws for you.
export const ROADS = [
  [[2550, 2360], [2500, 1980], [2380, 1600], [2320, 1500]],              // village -> bridge west
  [[2920, 1500], [3250, 1680], [3550, 1850], [3980, 1420], [4250, 960]], // bridge east -> windmill -> shrine
  [[2320, 1500], [2150, 1620], [1900, 1580], [1760, 1400], [1600, 1150], [1400, 950]], // bridge west -> ford -> waterfall shore
  [[2500, 2400], [1920, 2400], [1360, 2380]],                            // village -> rice terraces
  [[2420, 2520], [1650, 2920], [900, 3120], [790, 3100]],                // village -> coral beach
  [[2680, 2480], [3520, 2780], [4280, 3010], [4520, 3070]],              // village -> lighthouse
  [[2680, 2480], [3200, 2580], [3620, 2680]],                            // village -> bamboo grove
  [[1360, 2380], [1100, 2750], [900, 3120]],                             // terraces -> beach
];

// Seven lantern towers, one at each great landmark. Light them all.
export const LANTERNS = [
  { id: 'village',    name: 'Lantern Village',   x: 2550, y: 2260, hint: 'the plaza, where the elder waits' },
  { id: 'terraces',   name: 'Rice Terraces',     x: 1280, y: 2300, hint: 'west, above the flooded steps' },
  { id: 'beach',      name: 'Coral Beach',       x: 780,  y: 3040, hint: 'south-west, where crabs dance' },
  { id: 'waterfall',  name: 'Waterfall Lake',    x: 1370, y: 930,  hint: 'north-west, past the bridge' },
  { id: 'bridge',     name: 'Suspension Bridge', x: 2620, y: 1466, hint: 'mid-span, over the river bend' },
  { id: 'lighthouse', name: 'Lighthouse Cliff',  x: 4560, y: 3040, hint: 'south-east, follow the coast road' },
  { id: 'shrine',     name: 'Volcano Shrine',    x: 4250, y: 920,  hint: 'north-east, under the smoking peak' },
];

// Places worth finding even though no lantern waits there.
export const DISCOVERIES = [
  { id: 'windmill', name: 'Old Windmill',  x: 3550, y: 1850 },
  { id: 'cave',     name: 'Crystal Cave',  x: 1680, y: 1020 },
  { id: 'grove',    name: 'Bamboo Grove',  x: 3650, y: 2700 },
  { id: 'dock',     name: 'River Dock',    x: 2660, y: 2460 },
];

export const START = { x: 2180, y: 2600 }; // hill west of the village, valley in view
export const BIKE_HOME = { x: 2360, y: 2505 };
export const BOAT_HOME = { x: 2796, y: 2520 };
export const VOLCANO = { x: 4480, y: 430 };
export const LIGHTHOUSE = { x: 4660, y: 2960 };
export const WATERFALL = { x: 860, y: 600 };
export const TERRACE = { x: 1250, y: 2520, rx: 560, ry: 350 };

export function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + dx * t, cy = ay + dy * t;
  return Math.hypot(px - cx, py - cy);
}

export function distToPolyline(px, py, line) {
  let best = Infinity;
  for (let i = 0; i < line.length - 1; i++) {
    const d = distToSegment(px, py, line[i][0], line[i][1], line[i + 1][0], line[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

export function shoreY(x) {
  return 3400 + 80 * Math.sin(x / 720) + 46 * Math.sin(x / 311 + 1.7);
}

// A low wooden ford where the coast road crosses the river south of the
// village; boats slip under it, feet and wheels cross over it.
export const FORDS = [
  { x: 2845, y: 2565, r: 155, angle: 0.343 },   // coast road crossing
  { x: 1715, y: 1310, r: 165, angle: -1.02 },   // waterfall road crossing
];

export function onBridge(x, y) {
  return x >= BRIDGE.x1 && x <= BRIDGE.x2 && Math.abs(y - BRIDGE.y) <= BRIDGE.half;
}

export function isWater(x, y) {
  if (y > shoreY(x)) return true;                                    // the southern sea
  const lx = (x - LAKE.x) / LAKE.rx, ly = (y - LAKE.y) / LAKE.ry;
  if (lx * lx + ly * ly < 1) return true;                            // waterfall lake
  return distToPolyline(x, y, RIVER) < RIVER_HALF;                   // the river
}

export function isSand(x, y) {
  if (y > shoreY(x) - 190) return true;
  const lx = (x - LAKE.x) / (LAKE.rx + 70), ly = (y - LAKE.y) / (LAKE.ry + 60);
  if (lx * lx + ly * ly < 1) return true;
  return distToPolyline(x, y, RIVER) < RIVER_HALF + 46;
}

export function isRoad(x, y) {
  for (const road of ROADS) if (distToPolyline(x, y, road) < 44) return true;
  return false;
}

export function inTerraces(x, y) {
  const dx = (x - TERRACE.x) / TERRACE.rx, dy = (y - TERRACE.y) / TERRACE.ry;
  return dx * dx + dy * dy < 1;
}

// Walking is allowed on land and on the bridge deck; boats need open water.
export function walkable(x, y) {
  if (x < 60 || y < 60 || x > WORLD_W - 60 || y > WORLD_H - 40) return false;
  if (onBridge(x, y)) return true;
  for (const ford of FORDS) if (Math.hypot(x - ford.x, y - ford.y) < ford.r) return true;
  return !isWater(x, y);
}

export function sailable(x, y) {
  if (x < 40 || y < 40 || x > WORLD_W - 40 || y > WORLD_H - 30) return false;
  return isWater(x, y) && !onBridge(x, y);
}

export function nearestUnlit(lanterns, x, y) {
  let best = null, bestD = Infinity;
  for (const l of lanterns) {
    if (l.lit) continue;
    const d = Math.hypot(l.x - x, l.y - y);
    if (d < bestD) { bestD = d; best = l; }
  }
  return best ? { lantern: best, dist: bestD } : null;
}

export function compassName(angle) {
  const names = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  const idx = Math.round(((angle * 180 / Math.PI) % 360 + 360) % 360 / 45) % 8;
  return names[idx];
}
