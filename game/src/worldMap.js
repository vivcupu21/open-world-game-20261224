// worldMap.js — the geography of Ember Vale: one valley, one lake, one island,
// five landmarks joined by the Lantern Road. Everything the renderer and the
// minimap draw comes from these tables, so the map and the world never disagree.

const WORLD = { width: 3400, height: 2400 };

const landmarkLore = [
  { id: 'village',  name: 'Tallow Village',   x: 620,  y: 1780, kind: 'village',
    lore: 'Home. Elder Marrow keeps the quest ledger by the well.' },
  { id: 'windmill', name: 'Grainwind Mill',   x: 1180, y: 1180, kind: 'windmill',
    lore: 'Miller Saff grinds dawn-wheat; an ember shard sleeps in the sails.' },
  { id: 'grove',    name: 'Whisper Grove',    x: 700,  y: 620,  kind: 'grove',
    lore: 'Old pines hum when the wind crosses the vale. A shard glows here.' },
  { id: 'beacon',   name: 'High Beacon',      x: 1960, y: 640,  kind: 'beacon',
    lore: 'The beacon has been dark for nine winters. Five shards relight it.' },
  { id: 'harbour',  name: 'Lantern Harbour',  x: 2380, y: 1560, kind: 'harbour',
    lore: 'Ferryman Odo lends his sailboat to anyone carrying beacon-light.' },
  { id: 'shrine',   name: 'Isle of First Light', x: 2960, y: 880, kind: 'shrine',
    lore: 'Across Mirror Lake. Ring the shrine bell to finish the road.' },
];

// The Lantern Road: the walkable route ribbon the quest sends you along.
const routeRibbon = [
  [620, 1780], [900, 1520], [1180, 1180], [980, 900], [700, 620],
  [1200, 520], [1620, 560], [1960, 640], [2180, 1050], [2380, 1560],
];

// The sailing lane across Mirror Lake, drawn on the map as a dotted blue route.
const sailingLane = [[2380, 1560], [2620, 1300], [2820, 1080], [2960, 880]];

const lakeShape = { x: 2760, y: 1180, rx: 560, ry: 640 };
const riverPath = [[1620, 2400], [1760, 1960], [2050, 1760], [2380, 1560], [2560, 1400]];

const emberShardSpots = [
  { id: 'shard-mill',   x: 1265, y: 1105, near: 'windmill' },
  { id: 'shard-grove',  x: 700,  y: 545,  near: 'grove' },
  { id: 'shard-bridge', x: 2050, y: 1760, near: 'harbour' },
  { id: 'shard-ruin',   x: 1620, y: 560,  near: 'beacon' },
  { id: 'shard-falls',  x: 980,  y: 900,  near: 'windmill' },
];

const villageHouses = [
  [500, 1700, '#b5533c'], [700, 1680, '#3c6eb5'], [560, 1900, '#c98a2d'],
  [760, 1880, '#6a4a9e'], [620, 1620, '#3f8f5f'], [430, 1830, '#a03d63'],
];

const npcVillagers = [
  { name: 'Elder Marrow', x: 660, y: 1740, coat: '#7a4a21', line: 'Five shards, Wren. Then the beacon. Then the lake.' },
  { name: 'Miller Saff',  x: 1120, y: 1240, coat: '#c98a2d', line: 'Mind the sails — something bright nests up there.' },
  { name: 'Ferryman Odo', x: 2330, y: 1500, coat: '#2d6a8f', line: 'Boat is yours once the beacon burns, lantern-bearer.' },
  { name: 'Pip',          x: 580, y: 1840, coat: '#3f8f5f', line: 'I counted 214 pines in Whisper Grove. Twice!' },
  { name: 'Warden Rue',   x: 1900, y: 720, coat: '#5a3d7a', line: 'The beacon stair is yours when the shards are whole.' },
];

function landmarkById(id) {
  return landmarkLore.find((l) => l.id === id);
}

function isOnWater(x, y) {
  const dx = (x - lakeShape.x) / lakeShape.rx;
  const dy = (y - lakeShape.y) / lakeShape.ry;
  const inLake = dx * dx + dy * dy < 1;
  const onIsland = Math.hypot(x - 2960, y - 880) < 190;
  return inLake && !onIsland;
}

// Deterministic scatter so every visit (and every screenshot) shows the same vale.
function seededScatter(count, seed) {
  let s = seed >>> 0;
  const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({ x: next() * WORLD.width, y: next() * WORLD.height, r: next(), turn: next() * Math.PI * 2 });
  }
  return points;
}

const pineForest = seededScatter(340, 20261224).filter((p) => !isOnWater(p.x, p.y));
const meadowFlowers = seededScatter(520, 977351).filter((p) => !isOnWater(p.x, p.y));
const shoreRocks = seededScatter(90, 424243);
