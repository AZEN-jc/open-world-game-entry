// Embervale world data: one big explorable valley with landmarks, a road
// route, a river, a town, and a crystal quest scattered across it.
export const WORLD = { w: 4200, h: 3000 };
export const LANDMARKS = [
  { name: "Ember Keep", x: 3350, y: 620, kind: "castle" },
  { name: "Port Lantern", x: 620, y: 2380, kind: "lighthouse" },
  { name: "Millbrook Town", x: 1500, y: 1650, kind: "town" },
  { name: "Sunspire Tower", x: 2250, y: 520, kind: "tower" },
  { name: "Whisperwood", x: 820, y: 760, kind: "forest" },
  { name: "Dragonfall Peak", x: 3650, y: 2350, kind: "mountain" },
  { name: "Crystal Falls", x: 2650, y: 2050, kind: "falls" },
  { name: "Old Windmill", x: 1850, y: 1050, kind: "windmill" },
];
// The golden route: a road the player can follow across the whole map.
export const ROAD = [
  [620, 2380], [1050, 2050], [1500, 1650], [1850, 1050],
  [2250, 720], [2900, 640], [3350, 620],
];
export const ROAD2 = [[1500, 1650], [2050, 1850], [2650, 2050], [3300, 2280], [3650, 2350]];
export const RIVER = [[2400, 0], [2550, 700], [2400, 1300], [2650, 2050], [2500, 3000]];
export const CRYSTALS = [
  [900, 900], [1500, 1400], [2250, 800], [3100, 700], [3350, 900],
  [2650, 1800], [3650, 2100], [700, 2150], [1850, 1300], [1200, 1900],
].map(([x, y], i) => ({ x, y, id: i, taken: false }));
// Deterministic scatter so every visit sees the same valley.
export function scatter(seed, n, fn) {
  let s = seed;
  const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < n; i++) fn(rnd() * WORLD.w, rnd() * WORLD.h, rnd);
}
export const TREES = [], ROCKS = [], FLOWERS = [], HOUSES = [];
scatter(12345, 420, (x, y, r) => TREES.push({ x, y, s: 0.7 + r() * 0.9, hue: r() }));
scatter(777, 90, (x, y, r) => ROCKS.push({ x, y, s: 0.5 + r() * 1.2 }));
scatter(4242, 500, (x, y, r) => FLOWERS.push({ x, y, c: ["#ffd166", "#ff8fab", "#c77dff", "#ffffff"][i4(r)] }));
function i4(r) { return Math.floor(r() * 4) % 4; }
for (let i = 0; i < 26; i++) {
  const a = (i / 26) * Math.PI * 2, d = 90 + (i % 5) * 55;
  HOUSES.push({ x: 1500 + Math.cos(a) * d * 1.5, y: 1650 + Math.sin(a) * d, c: ["#e07a5f", "#f2cc8f", "#81b29a", "#e9c46a"][i % 4], r: (i % 7) * 0.2 });
}
