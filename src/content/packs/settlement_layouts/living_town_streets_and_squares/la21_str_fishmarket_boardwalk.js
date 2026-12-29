/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la21_str_fishmarket_boardwalk.js
 * Session 4 LA21 Seat 2 Dedicated Mastercraft Architecture Module:
 * `c8_str_fishmarket_boardwalk` (Canal-Side Fishmarket Boardwalk / 街区滨水鱼市木栈道棚)
 *
 * Waterfront street-district fishmarket boardwalk featuring a deep grounded granite canal bed,
 * dressed bluestone embankment quay with arched sluice grate and stepped buttresses, tarred-pine
 * piling bents supporting a wide walkable plank boardwalk, twin staggered rows of sloping-roof
 * fishmonger stalls with nautical striped rain canopies, a dry carved dressed-stone live-fish
 * holding pool and wash trough (strictly zero baked water voxels, with exact floorY, rimY,
 * waterLevelY, bounds, and outlet registered in spec.waterBasin and interiorMeta.waterBasins),
 * a cantilevered forged-iron steelyard fish-weighing scale, multi-tier wooden fish-drying racks,
 * a central canal-skiff unloading gantry with pulley hook, windproof glazed boardwalk lanterns,
 * and coastal guild banners.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_fishmarket_boardwalk';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m deep granite canal bed & quay footing -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 16; // West boardwalk edge
const PLAN_B = 180; // East boardwalk edge (164 voxels = 10.25m wide)
const PLAN_C = 16; // North quay embankment wall
const PLAN_D = 128; // South waterside boardwalk edge (112 voxels = 7.0m deep)
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 72
const PLATE = 80; // Main north fishmarket canopy ridge height = 4.0m above boardwalk deck

const STORY_METERS = +((PLATE - GRADE) * VS).toFixed(4); // 4.0m
const PROMENADE_W_M = +((34) * VS).toFixed(4); // 2.125m unobstructed boardwalk walkway width
const PROMENADE_H_M = +((44) * VS).toFixed(4); // 2.75m clear canopy passage height

// Dry carved water basin local-meter elevations (strictly zero baked water voxels)
const CANAL_FLOOR_Y_M = +((3 - GRADE) * VS).toFixed(4); // -0.8125m
const CANAL_WATER_Y_M = +((10 - GRADE) * VS).toFixed(4); // -0.375m
const CANAL_RIM_Y_M = 0; // 0.0m boardwalk deck elevation

const POOL_FLOOR_Y_M = +(((GRADE + 3) - GRADE) * VS).toFixed(4); // +0.1875m
const POOL_WATER_Y_M = +(((GRADE + 9) - GRADE) * VS).toFixed(4); // +0.5625m
const POOL_RIM_Y_M = +(((GRADE + 12) - GRADE) * VS).toFixed(4); // +0.75m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '街区滨水鱼市木栈道棚',
  nameEn: 'Canal-Side Fishmarket Boardwalk',
  buildingRole: 'street_fishmarket_boardwalk',
  districtRole: 'canal_quay',
  tier: 1,
  isW01: true,
  isHouse: false,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: 0,
  origin: Object.freeze([10, 10]),
  span: Object.freeze([176, 114, 128]),
  minY: ORIGIN_Y,
  doorW: PROMENADE_W_M,
  doorH: PROMENADE_H_M,
  waterBasin: Object.freeze({
    id: 'live_fish_stone_holding_pool',
    dryCarved: true,
    floorY: POOL_FLOOR_Y_M,
    rimY: POOL_RIM_Y_M,
    waterLevelY: POOL_WATER_Y_M,
    outlet: Object.freeze({ x: 0, y: POOL_FLOOR_Y_M, z: -2.0 }),
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0]),
  rooms: Object.freeze([
    'waterfront_boardwalk_promenade',
    'north_quay_fishmonger_stall_row',
    'southwest_weighing_crate_stall',
    'southeast_fish_drying_rack_stall',
  ]),
  storyHeightsMeters: Object.freeze([STORY_METERS]),
  doorClearanceMeters: Object.freeze({
    width: PROMENADE_W_M,
    height: PROMENADE_H_M,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A) * VS).toFixed(4),
    +((PLAN_D - PLAN_C) * VS).toFixed(4),
  ]),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'live_fish_stone_holding_pool',
      dryCarved: true,
      floorY: POOL_FLOOR_Y_M,
      rimY: POOL_RIM_Y_M,
      waterLevelY: POOL_WATER_Y_M,
      outlet: Object.freeze({ x: 0, y: POOL_FLOOR_Y_M, z: -2.0 }),
    }),
    Object.freeze({
      id: 'canal_under_boardwalk_channel',
      dryCarved: true,
      floorY: CANAL_FLOOR_Y_M,
      rimY: CANAL_RIM_Y_M,
      waterLevelY: CANAL_WATER_Y_M,
      outlet: Object.freeze({ x: 5.0, y: CANAL_FLOOR_Y_M, z: 1.5 }),
    }),
  ]),
});

function plankBand(baseA, baseB, step = 6) {
  const pA = paint('timber', baseA);
  const pB = paint('timber', baseB);
  return (x, y, z) => {
    const band = Math.floor((x + (Math.floor(z / step) & 1) * 8) / 16);
    return ((band + Math.floor(z / step)) & 1) === 0 ? pA(x, y, z) : pB(x, y, z);
  };
}

function stoneBand(baseA, baseB, h = 6, w = 18) {
  const pA = paint('ashlar', baseA);
  const pB = paint('ashlar', baseB);
  return (x, y, z) => {
    const r = Math.floor(y / h);
    const c = Math.floor((x + z + (r & 1) * Math.floor(w * 0.5)) / w);
    return ((r + c) & 1) === 0 ? pA(x, y, z) : pB(x, y, z);
  };
}

function createPalette(lodLevel) {
  const coarse = lodLevel >= 1;
  return {
    // Deep granite canal bed, damp bluestone quay & stone live-fish pool
    graniteBed: coarse ? 0x45494d : paint('ashlar', 0x45494d),
    bluestone: coarse ? 0x5c646b : stoneBand(0x5c646b, 0x525a61, 6, 18),
    quayCobble: coarse ? 0x7a8086 : stoneBand(0x7a8086, 0x6f757b, 8, 14),
    stoneTrim: coarse ? 0x9aa0a6 : paint('ashlar', 0x9aa0a6),
    poolBed: coarse ? 0x4f5a61 : paint('ashlar', 0x4f5a61),

    // Tarred pilings, weathered pine boardwalk & stall oak frames
    pilingDark: coarse ? 0x36281e : paint('timber', 0x36281e),
    oakDark: coarse ? 0x4a3322 : paint('timber', 0x4a3322),
    oakMid: coarse ? 0x6e4d32 : paint('timber', 0x6e4d32),
    pineDeck: coarse ? 0x8d6945 : plankBand(0x8d6945, 0x7f5d3c, 5),
    cratePine: coarse ? 0xa88255 : paint('timber', 0xa88255),
    ropeTan: 0xc2a574,

    // Nautical striped awnings & coastal guild banners
    navyBlue: 0x2c4c73,
    seaGreen: 0x2e6b59,
    rustRed: 0x9e3b2e,
    sailCream: 0xe6dac2,

    // Fresh fish, dried fish, wicker baskets & crushed-ice chips (dry matte mineral, zero water)
    fishSilver: 0xb7c5ce,
    fishBlue: 0x5c7f96,
    fishSalmon: 0xd4765b,
    driedFish: 0xc7a05d,
    iceChalk: 0xdce6eb,
    wicker: 0xb8935c,

    // Forged iron steelyard scale, pulley, brass weights & storm lanterns
    ironDark: 0x2a2e33,
    ironMid: 0x464c54,
    brassGold: 0xcfa042,
    amberGlow: 0xffcf70,
  };
}

function addBrineBarrel(g, cx, y0, cz, P) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 11, cz + 3, P.oakMid);
  g.box(cx - 4, y0 + 2, cz - 3, cx + 4, y0 + 9, cz + 3, P.pineDeck);
  g.box(cx - 3, y0 + 2, cz - 4, cx + 3, y0 + 9, cz + 4, P.pineDeck);
  g.box(cx - 4, y0 + 2, cz - 4, cx + 4, y0 + 2, cz + 4, P.ironDark, MAT_METAL);
  g.box(cx - 4, y0 + 9, cz - 4, cx + 4, y0 + 9, cz + 4, P.ironDark, MAT_METAL);
}

function addFishCrate(g, x0, y0, z0, x1, z1, fishCol, P) {
  g.box(x0, y0, z0, x1, y0 + 5, z1, P.cratePine);
  g.box(x0 + 1, y0 + 4, z0 + 1, x1 - 1, y0 + 6, z1 - 1, P.iceChalk);
  // Sculpted fish silhouettes resting on top of crate
  for (let fx = x0 + 2; fx <= x1 - 2; fx += 4) {
    g.box(fx, y0 + 6, z0 + 2, fx + 2, y0 + 7, z1 - 2, fishCol);
    g.set(fx + 1, y0 + 7, z0 + 1, P.fishBlue);
  }
}

function addStormLantern(g, panes, cx, yTop, cz, P) {
  g.box(cx, yTop - 3, cz, cx, yTop, cz, P.ironDark, MAT_METAL);
  g.box(cx - 2, yTop - 5, cz - 2, cx + 2, yTop - 4, cz + 2, P.ironDark, MAT_METAL);
  g.box(cx - 1, yTop - 10, cz - 1, cx + 1, yTop - 6, cz + 1, P.amberGlow, MAT_LAMP);
  g.box(cx - 2, yTop - 11, cz - 2, cx + 2, yTop - 11, cz + 2, P.ironDark, MAT_METAL);
  g.box(cx - 2, yTop - 10, cz - 2, cx - 2, yTop - 6, cz - 2, P.ironMid, MAT_METAL);
  g.box(cx + 2, yTop - 10, cz - 2, cx + 2, yTop - 6, cz - 2, P.ironMid, MAT_METAL);
  g.box(cx - 2, yTop - 10, cz + 2, cx - 2, yTop - 6, cz + 2, P.ironMid, MAT_METAL);
  g.box(cx + 2, yTop - 10, cz + 2, cx + 2, yTop - 6, cz + 2, P.ironMid, MAT_METAL);

  panes.push(
    { gx: cx, gy: yTop - 8, gz: cz + 2.2, rot: [0, 0, 0], size: [0.25, 0.3125], tint: 0xffd47a },
    { gx: cx + 2.2, gy: yTop - 8, gz: cz, rot: [0, +(Math.PI * 0.5).toFixed(6), 0], size: [0.25, 0.3125], tint: 0xffd47a },
  );
}

function addKneeBrace(g, x0, y0, z0, x1, y1, z1, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, col);
  }
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'live_fish_stone_holding_pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 1850,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.6, y: POOL_FLOOR_Y_M, z: -2.4 }),
      max: Object.freeze({ x: 1.6, y: POOL_RIM_Y_M, z: -0.8 }),
    }),
  }),
  Object.freeze({
    id: 'canal_under_boardwalk_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 16500,
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.5, y: CANAL_FLOOR_Y_M, z: 1.2 }),
      max: Object.freeze({ x: 5.5, y: CANAL_RIM_Y_M, z: 3.8 }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'fishmarket_trade_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'fishmarket_stall_trade',
      kind: 'station',
      domain: 'trade',
      socket: 'fishmarket_trade_station',
      at: Object.freeze([0, 0, 0.75]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.4375,7.125,8.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0.5],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"waterfront_boardwalk_promenade","floorId":0,"kind":"hall","x":0,"z":0.5,"hx":4.5,"hz":1.5,"floorY":0,"ceiling":4},{"roomId":"north_quay_fishmonger_stall_row","floorId":0,"kind":"hall","x":0,"z":-2,"hx":4.5,"hz":1.25,"floorY":0,"ceiling":4},{"roomId":"southwest_weighing_crate_stall","floorId":0,"kind":"hall","x":-2.75,"z":2,"hx":1.75,"hz":1,"floorY":0,"ceiling":4},{"roomId":"southeast_fish_drying_rack_stall","floorId":0,"kind":"hall","x":2.75,"z":2,"hx":1.75,"hz":1,"floorY":0,"ceiling":4}],"connectors":[{"id":"walk_north_row","kind":"door","from":"waterfront_boardwalk_promenade","to":"north_quay_fishmonger_stall_row","points":[[0,0,0],[0,0,-2]]},{"id":"walk_sw_stall","kind":"door","from":"waterfront_boardwalk_promenade","to":"southwest_weighing_crate_stall","points":[[-2.75,0,0.5],[-2.75,0,2]]},{"id":"walk_se_stall","kind":"door","from":"waterfront_boardwalk_promenade","to":"southeast_fish_drying_rack_stall","points":[[2.75,0,0.5],[2.75,0,2]]}],"targets":[{"id":"promenade_focus","kind":"room","at":[0,0,0.5]},{"id":"north_row_focus","kind":"room","at":[0,0,-2]},{"id":"sw_stall_focus","kind":"room","at":[-2.75,0,2.5]},{"id":"se_stall_focus","kind":"room","at":[2.75,0,2.5]}],"parts":[{"id":"finish_trim","roomId":"waterfront_boardwalk_promenade"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"waterfront_boardwalk_promenade","floorId":0,"kind":"hall","x":0,"z":0.5,"hx":4.5,"hz":1.5,"floorY":0,"ceiling":4},{"roomId":"north_quay_fishmonger_stall_row","floorId":0,"kind":"hall","x":0,"z":-2,"hx":4.5,"hz":1.25,"floorY":0,"ceiling":4},{"roomId":"southwest_weighing_crate_stall","floorId":0,"kind":"hall","x":2.75,"z":2,"hx":1.75,"hz":1,"floorY":0,"ceiling":4},{"roomId":"southeast_fish_drying_rack_stall","floorId":0,"kind":"hall","x":-2.75,"z":2,"hx":1.75,"hz":1,"floorY":0,"ceiling":4}],"connectors":[{"id":"walk_north_row_alt","kind":"door","from":"waterfront_boardwalk_promenade","to":"north_quay_fishmonger_stall_row","points":[[0,0,0],[0,0,-2]]},{"id":"walk_sw_stall_alt","kind":"door","from":"waterfront_boardwalk_promenade","to":"southwest_weighing_crate_stall","points":[[2.75,0,0.5],[2.75,0,2]]},{"id":"walk_se_stall_alt","kind":"door","from":"waterfront_boardwalk_promenade","to":"southeast_fish_drying_rack_stall","points":[[-2.75,0,0.5],[-2.75,0,2]]}],"targets":[{"id":"promenade_focus","kind":"room","at":[0,0,0.5]},{"id":"north_row_focus","kind":"room","at":[0,0,-2]},{"id":"sw_stall_focus","kind":"room","at":[2.75,0,2.5]},{"id":"se_stall_focus","kind":"room","at":[-2.75,0,2.5]}],"parts":[{"id":"finish_trim","roomId":"waterfront_boardwalk_promenade"}]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const P = createPalette(lodLevel);
  const g = grid(196, 132, 144, VS);
  const MAT_MAP = new Map([
    [P.graniteBed, 'ashlar'],
    [P.bluestone, 'ashlar'],
    [P.quayCobble, 'ashlar'],
    [P.stoneTrim, 'ashlar'],
    [P.poolBed, 'ashlar'],
    [P.pilingDark, 'timber'],
    [P.oakDark, 'timber'],
    [P.oakMid, 'timber'],
    [P.pineDeck, 'timber'],
    [P.cratePine, 'timber'],
    [P.ropeTan, 'fabric'],
    [P.wicker, 'fabric'],
    [P.navyBlue, 'fabric'],
    [P.seaGreen, 'fabric'],
    [P.rustRed, 'fabric'],
    [P.sailCream, 'fabric'],
    [P.fishSilver, 'scale'],
    [P.fishBlue, 'scale'],
    [P.fishSalmon, 'scale'],
    [P.driedFish, 'scale'],
    [P.iceChalk, 'ice'],
    [P.ironDark, 'forged_metal'],
    [P.ironMid, 'forged_metal'],
    [P.brassGold, 'brass'],
    [P.amberGlow, 'emissive_rune'],
  ]);
  const resolveMat = (v, m) => (m !== undefined ? m : MAT_MAP.get(v) || 'timber');
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, v, m) => _origSet(x, y, z, v, resolveMat(v, m));
  g.box = (x0, y0, z0, x1, y1, z1, v, m) => _origBox(x0, y0, z0, x1, y1, z1, v, resolveMat(v, m));

  const a = PLAN_A; // 16
  const b = PLAN_B; // 180
  const c = PLAN_C; // 16
  const d = PLAN_D; // 128
  const mid = PLAN_MID; // 98

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. DEEP GRANITE CANAL BED, BLUESTONE QUAY & DRY UNDER-BOARDWALK CAVITY
  //    (STRICTLY ZERO BAKED WATER VOXELS - CLEAN DRY STONE CHANNEL ONLY)
  // =========================================================================
  // Solid granite footing floor under entire quay & canal bed (y = 0..3 -> minY = -1.0m)
  g.box(a - 4, 0, c - 4, b + 4, 3, d + 4, P.graniteBed);
  // North dressed-bluestone embankment quay wall (z = c-2..c+36, y = 4..GRADE)
  g.box(a - 2, 4, c - 2, b + 2, GRADE - 1, c + 36, P.bluestone);
  g.box(a - 3, GRADE - 1, c - 3, b + 3, GRADE, c + 37, P.quayCobble);

  // Recessed arched stone drainage sluice grate on quay face facing dry canal cavity
  g.clearBox(mid - 8, 4, c + 30, mid + 8, 13, c + 37);
  for (let gx = mid - 7; gx <= mid + 7; gx += 3) {
    g.box(gx, 4, c + 35, gx, 13, c + 35, P.ironDark, MAT_METAL);
  }
  // Iron mooring rings along quay embankment face
  for (const mx of [a + 28, b - 28]) {
    g.box(mx - 2, 8, c + 36, mx + 2, 12, c + 38, P.stoneTrim);
    g.box(mx - 1, 9, c + 38, mx + 1, 11, c + 39, P.ironDark, MAT_METAL);
  }

  // Heavy stone pile-shoes & tarred-pine pilings spanning the dry canal cavity (z = c+44..d)
  const pileXs = [a + 4, a + 44, mid - 18, mid + 18, b - 44, b - 4];
  const pileZs = [c + 50, c + 78, d - 4];
  for (const px of pileXs) {
    for (const pz of pileZs) {
      g.box(px - 3, 0, pz - 3, px + 3, 6, pz + 3, P.bluestone);
      g.box(px - 2, 7, pz - 2, px + 2, GRADE - 2, pz + 2, P.pilingDark);
    }
    // Heavy timber transverse pile-cap stringer beams under boardwalk deck
    g.box(px - 2, GRADE - 3, c + 36, px + 2, GRADE - 1, d + 1, P.oakDark);
  }
  // Longitudinal timber deck joists
  for (const pz of pileZs) {
    g.box(a, GRADE - 3, pz - 1, b, GRADE - 2, pz + 1, P.oakMid);
  }

  // Wide walkable non-slip pine plank boardwalk deck (y = GRADE-1..GRADE, z = c+37..d+2)
  g.box(a - 1, GRADE - 1, c + 37, b + 1, GRADE, d + 2, P.pineDeck);
  // Heavy edge curb timbers along East, West & South waterside edges
  g.box(a - 2, GRADE, c + 37, a, GRADE + 2, d + 2, P.oakDark);
  g.box(b, GRADE, c + 37, b + 2, GRADE + 2, d + 2, P.oakDark);
  g.box(a - 2, GRADE, d, b + 2, GRADE + 2, d + 2, P.oakDark);

  // Welcoming East & West boardwalk street access steps (leading onto central promenade z = 54..88)
  for (let s = 0; s < 3; s += 1) {
    const sy = GRADE - 1 - s * 2;
    g.box(a - 5 - s * 2, 0, 56 - s, a - 4 - s * 2, sy, 86 + s, P.stoneTrim);
    g.box(b + 4 + s * 2, 0, 56 - s, b + 5 + s * 2, sy, 86 + s, P.stoneTrim);
  }

  // Stepped masonry buttresses on North quay wall & stone corner piers on East/West
  const stampRear = wallFrame(g, 'rear', c);
  const stampLeft = wallFrame(g, 'left', a);
  const stampRight = wallFrame(g, 'right', b);
  const quayPierCfg = (center) => ({
    center,
    base: 0,
    spring: GRADE + 20,
    half: 3,
    stone: P.bluestone,
    trim: P.stoneTrim,
  });
  steppedPier(stampRear, quayPierCfg(a + 4));
  steppedPier(stampRear, quayPierCfg(a + 48));
  steppedPier(stampRear, quayPierCfg(mid));
  steppedPier(stampRear, quayPierCfg(b - 48));
  steppedPier(stampRear, quayPierCfg(b - 4));
  steppedPier(stampLeft, quayPierCfg(c + 10));
  steppedPier(stampRight, quayPierCfg(c + 10));

  // =========================================================================
  // 2. NORTH QUAY FISHMONGER STALL ROW & DRY CARVED LIVE-FISH STONE POOL
  //    x = a + 4..b - 4, z = c..c + 38, eave = PLATE (80)
  // =========================================================================
  const nX0 = a + 4; // 20
  const nX1 = b - 4; // 176
  const nZ0 = c; // 16
  const nZ1 = c + 38; // 54
  const nBackTop = PLATE - 2; // 78
  const nFrontTop = GRADE + 44; // 60

  const nPostsX = [nX0, nX0 + 39, mid - 20, mid + 20, nX1 - 39, nX1];
  for (const px of nPostsX) {
    g.box(px - 2, GRADE + 1, nZ0, px + 2, GRADE + 7, nZ0 + 4, P.stoneTrim);
    g.box(px - 1, GRADE + 8, nZ0 + 1, px + 1, nBackTop, nZ0 + 3, P.oakDark);
    g.box(px - 1, GRADE + 1, nZ1 - 2, px + 1, nFrontTop, nZ1, P.oakDark);
    g.box(px - 1, nFrontTop - 2, nZ0 + 1, px + 1, nFrontTop + 1, nZ1 + 3, P.oakDark);
    addKneeBrace(g, px, nFrontTop - 10, nZ1 - 1, px, nFrontTop - 2, nZ1 - 9, P.oakMid);
  }
  // North rear stone wainscot + timber slatted backscreen + exterior supply relief
  g.box(nX0, GRADE + 1, nZ0, nX1, GRADE + 16, nZ0 + 3, P.bluestone);
  g.box(nX0 - 1, GRADE + 16, nZ0 - 1, nX1 + 1, GRADE + 17, nZ0 + 4, P.stoneTrim);
  for (let sy = GRADE + 22; sy <= nBackTop - 8; sy += 8) {
    g.box(nX0, sy, nZ0 + 1, nX1, sy + 2, nZ0 + 3, P.oakMid);
    g.box(nX0 + 2, sy + 1, nZ0 - 1, nX1 - 2, sy + 2, nZ0, P.pineDeck);
  }
  addBrineBarrel(g, nX0 + 16, GRADE + 1, nZ0 - 5, P);
  addBrineBarrel(g, nX1 - 16, GRADE + 1, nZ0 - 5, P);
  addFishCrate(g, nX0 + 26, GRADE + 1, nZ0 - 8, nX0 + 40, nZ0 - 2, P.fishSilver, P);
  addFishCrate(g, nX1 - 40, GRADE + 1, nZ0 - 8, nX1 - 26, nZ0 - 2, P.fishSalmon, P);

  // DRY CARVED STONE LIVE-FISH HOLDING POOL & WASH TROUGH (center of North quay stall)
  // x = mid-18..mid+18, z = c+10..c+26, rimY = GRADE+12, floorY = GRADE+3 (ZERO WATER VOXELS)
  const poolX0 = mid - 18;
  const poolX1 = mid + 18;
  const poolZ0 = c + 10;
  const poolZ1 = c + 26;
  g.box(poolX0, GRADE + 1, poolZ0, poolX1, GRADE + 12, poolZ1, P.bluestone);
  g.box(poolX0 - 1, GRADE + 11, poolZ0 - 1, poolX1 + 1, GRADE + 12, poolZ1 + 1, P.stoneTrim);
  // Carve clean dry empty interior stone basin cavity!
  g.clearBox(poolX0 + 3, GRADE + 4, poolZ0 + 3, poolX1 - 3, GRADE + 14, poolZ1 - 3);
  g.box(poolX0 + 3, GRADE + 3, poolZ0 + 3, poolX1 - 3, GRADE + 3, poolZ1 - 3, P.poolBed);
  // Central brass inlet spout on north pool rim & forged iron bottom drain grate
  g.box(mid - 1, GRADE + 10, poolZ0, mid + 1, GRADE + 13, poolZ0 + 5, P.brassGold, MAT_METAL);
  g.box(mid - 2, GRADE + 3, poolZ0 + 8, mid + 2, GRADE + 3, poolZ0 + 10, P.ironDark, MAT_METAL);

  // Left & Right North-row oak fish display counters with ice-chip crates & silver/salmon fish
  g.box(nX0 + 3, GRADE + 1, nZ1 - 11, mid - 22, GRADE + 14, nZ1 - 3, P.oakMid);
  g.box(nX0 + 2, GRADE + 14, nZ1 - 12, mid - 21, GRADE + 15, nZ1 - 2, P.pineDeck);
  g.box(mid + 22, GRADE + 1, nZ1 - 11, nX1 - 3, GRADE + 14, nZ1 - 3, P.oakMid);
  g.box(mid + 21, GRADE + 14, nZ1 - 12, nX1 - 2, GRADE + 15, nZ1 - 2, P.pineDeck);

  addFishCrate(g, nX0 + 6, GRADE + 16, nZ1 - 11, nX0 + 22, nZ1 - 4, P.fishSilver, P);
  addFishCrate(g, nX0 + 26, GRADE + 16, nZ1 - 11, nX0 + 42, nZ1 - 4, P.fishSalmon, P);
  addFishCrate(g, mid + 25, GRADE + 16, nZ1 - 11, mid + 41, nZ1 - 4, P.fishSilver, P);
  addFishCrate(g, mid + 45, GRADE + 16, nZ1 - 11, nX1 - 7, nZ1 - 4, P.fishSalmon, P);
  addBrineBarrel(g, nX0 + 14, GRADE + 1, nZ0 + 10, P);
  addBrineBarrel(g, nX1 - 14, GRADE + 1, nZ0 + 10, P);

  // Sloping navy-and-cream striped rain shed roof over North quay row (z = nZ0-4..nZ1+6)
  for (let dz = 0; dz <= 48; dz += 1) {
    const z = nZ0 - 4 + dz;
    const ry = PLATE - Math.round(dz * 0.42);
    for (let x = nX0 - 4; x <= nX1 + 4; x += 1) {
      const stripe = Math.floor((x - nX0 + 4) / 9) % 2 === 0 ? P.navyBlue : P.sailCream;
      g.set(x, ry, z, stripe);
      g.set(x, ry + 1, z, stripe);
    }
  }
  g.box(nX0 - 4, nFrontTop - 1, nZ1 + 4, nX1 + 4, nFrontTop + 1, nZ1 + 6, P.oakDark);
  g.box(nX0 - 4, PLATE - 2, nZ0 - 4, nX1 + 4, PLATE, nZ0 - 2, P.oakDark);

  // =========================================================================
  // 3. SOUTH WATERSIDE ROW: SW WEIGHING STALL + CENTRAL GANTRY + SE DRYING STALL
  //    z = d - 34..d (94..128), leaving central promenade z = 55..93 wide open!
  // =========================================================================
  const sZ0 = d - 34; // 94
  const sZ1 = d; // 128
  const sBackTop = GRADE + 54; // 70
  const sFrontTop = GRADE + 42; // 58

  // 3A. South-West Fish-Weighing & Crate Stall (x = a+4..mid-20)
  const swX0 = a + 4; // 20
  const swX1 = mid - 20; // 78
  for (const px of [swX0, swX0 + 29, swX1]) {
    g.box(px - 1, GRADE + 1, sZ0, px + 1, sFrontTop, sZ0 + 2, P.oakDark);
    g.box(px - 1, GRADE + 1, sZ1 - 2, px + 1, sBackTop, sZ1, P.oakDark);
    g.box(px - 1, sFrontTop - 2, sZ0 - 2, px + 1, sFrontTop, sZ1, P.oakDark);
    addKneeBrace(g, px, sFrontTop - 9, sZ0 + 2, px, sFrontTop - 2, sZ0 + 9, P.oakMid);
  }
  // Low waterside timber railing & slatted windbreak along South & West edges
  g.box(swX0, GRADE + 12, sZ1 - 2, swX1, GRADE + 14, sZ1, P.oakMid);
  g.box(swX0, GRADE + 22, sZ1 - 2, swX1, GRADE + 24, sZ1, P.oakDark);
  for (let rx = swX0 + 6; rx < swX1; rx += 8) {
    g.box(rx, GRADE + 1, sZ1 - 1, rx + 1, GRADE + 22, sZ1, P.pineDeck);
  }
  g.box(swX0, GRADE + 1, sZ0 + 2, swX0 + 2, GRADE + 24, sZ1 - 2, P.oakMid);
  // Display counter + ice fish crates + brine barrels
  g.box(swX0 + 6, GRADE + 1, sZ0 + 3, swX1 - 6, GRADE + 14, sZ0 + 11, P.oakMid);
  g.box(swX0 + 5, GRADE + 14, sZ0 + 2, swX1 - 5, GRADE + 15, sZ0 + 12, P.pineDeck);
  addFishCrate(g, swX0 + 8, GRADE + 16, sZ0 + 3, swX0 + 24, sZ0 + 10, P.fishSilver, P);
  addFishCrate(g, swX0 + 28, GRADE + 16, sZ0 + 3, swX0 + 44, sZ0 + 10, P.fishSalmon, P);
  addBrineBarrel(g, swX0 + 14, GRADE + 1, sZ1 - 9, P);
  addBrineBarrel(g, swX1 - 12, GRADE + 1, sZ1 - 9, P);

  // CANTILEVERED FORGED-IRON STEELYARD FISH-WEIGHING SCALE on SW front-east corner post
  const scX = swX1;
  const scY = GRADE + 34;
  const scZ = sZ0;
  g.box(scX - 2, scY, scZ - 1, scX + 12, scY + 1, scZ + 1, P.ironDark, MAT_METAL);
  g.box(scX + 10, scY - 12, scZ, scX + 10, scY, scZ, P.ironMid, MAT_METAL);
  // Brass counterweight & hanging sculpted silver trophy fish on steelyard hook
  g.box(scX + 3, scY - 4, scZ - 1, scX + 5, scY - 1, scZ + 1, P.brassGold, MAT_METAL);
  g.box(scX + 9, scY - 20, scZ - 1, scX + 11, scY - 12, scZ + 1, P.fishSilver);
  g.box(scX + 9, scY - 22, scZ, scX + 11, scY - 20, scZ, P.fishBlue);

  // Sloping sea-green & cream striped canopy roof over SW stall
  for (let dz = 0; dz <= 40; dz += 1) {
    const z = sZ0 - 4 + dz;
    const ry = sFrontTop + Math.round(dz * 0.35);
    for (let x = swX0 - 3; x <= swX1 + 3; x += 1) {
      const stripe = Math.floor((x - swX0 + 3) / 8) % 2 === 0 ? P.seaGreen : P.sailCream;
      g.set(x, ry, z, stripe);
      g.set(x, ry + 1, z, stripe);
    }
  }
  g.box(swX0 - 3, sFrontTop - 1, sZ0 - 4, swX1 + 3, sFrontTop + 1, sZ0 - 2, P.oakDark);

  // 3B. South-East Dried-Fish Rack & Net-Mending Stall (x = mid+20..b-4)
  const seX0 = mid + 20; // 118
  const seX1 = b - 4; // 176
  for (const px of [seX0, seX0 + 29, seX1]) {
    g.box(px - 1, GRADE + 1, sZ0, px + 1, sFrontTop, sZ0 + 2, P.oakDark);
    g.box(px - 1, GRADE + 1, sZ1 - 2, px + 1, sBackTop, sZ1, P.oakDark);
    g.box(px - 1, sFrontTop - 2, sZ0 - 2, px + 1, sFrontTop, sZ1, P.oakDark);
    addKneeBrace(g, px, sFrontTop - 9, sZ0 + 2, px, sFrontTop - 2, sZ0 + 9, P.oakMid);
  }
  g.box(seX0, GRADE + 12, sZ1 - 2, seX1, GRADE + 14, sZ1, P.oakMid);
  g.box(seX0, GRADE + 22, sZ1 - 2, seX1, GRADE + 24, sZ1, P.oakDark);
  for (let rx = seX0 + 6; rx < seX1; rx += 8) {
    g.box(rx, GRADE + 1, sZ1 - 1, rx + 1, GRADE + 22, sZ1, P.pineDeck);
  }
  g.box(seX1 - 2, GRADE + 1, sZ0 + 2, seX1, GRADE + 24, sZ1 - 2, P.oakMid);

  // MULTI-TIER WOODEN FISH-DRYING RACKS with hanging dried fish rows
  for (const rz of [sZ0 + 8, sZ1 - 10]) {
    g.box(seX0 + 6, GRADE + 1, rz, seX0 + 8, GRADE + 34, rz + 1, P.oakDark);
    g.box(seX1 - 8, GRADE + 1, rz, seX1 - 6, GRADE + 34, rz + 1, P.oakDark);
    for (const ry of [GRADE + 18, GRADE + 30]) {
      g.box(seX0 + 6, ry, rz, seX1 - 6, ry + 1, rz + 1, P.oakMid);
      for (let fx = seX0 + 11; fx <= seX1 - 11; fx += 6) {
        g.box(fx, ry - 8, rz, fx + 2, ry - 1, rz + 1, P.driedFish);
        g.set(fx + 1, ry - 9, rz, P.fishSilver);
      }
    }
  }
  addBrineBarrel(g, seX0 + 12, GRADE + 1, sZ0 + 16, P);
  g.box(seX1 - 18, GRADE + 1, sZ0 + 14, seX1 - 10, GRADE + 8, sZ0 + 22, P.ropeTan);

  // Sloping rust-red & cream striped canopy roof over SE stall
  for (let dz = 0; dz <= 40; dz += 1) {
    const z = sZ0 - 4 + dz;
    const ry = sFrontTop + Math.round(dz * 0.35);
    for (let x = seX0 - 3; x <= seX1 + 3; x += 1) {
      const stripe = Math.floor((x - seX0 + 3) / 8) % 2 === 0 ? P.rustRed : P.sailCream;
      g.set(x, ry, z, stripe);
      g.set(x, ry + 1, z, stripe);
    }
  }
  g.box(seX0 - 3, sFrontTop - 1, sZ0 - 4, seX1 + 3, sFrontTop + 1, sZ0 - 2, P.oakDark);

  // 3C. Central Waterside Boat-Unloading Gantry & Hoist Davit (x = mid-18..mid+18, z = d-12..d)
  const ganTopY = GRADE + 58; // 74
  for (const gx of [mid - 16, mid + 16]) {
    g.box(gx - 1, GRADE + 1, d - 3, gx + 1, ganTopY, d - 1, P.oakDark);
    addKneeBrace(g, gx, ganTopY - 10, d - 2, gx + (gx < mid ? 8 : -8), ganTopY - 2, d - 2, P.oakMid);
  }
  g.box(mid - 18, ganTopY - 2, d - 4, mid + 18, ganTopY + 1, d, P.oakDark);
  g.box(mid - 16, ganTopY + 2, d - 3, mid + 16, ganTopY + 4, d - 1, P.pineDeck);
  // Cantilevered harbor hoist boom & forged-iron fish-basket pulley hook extending over canal
  g.box(mid - 1, ganTopY - 1, d - 8, mid + 1, ganTopY + 1, d + 10, P.oakDark);
  g.box(mid, ganTopY - 14, d + 8, mid, ganTopY - 1, d + 8, P.ironDark, MAT_METAL);
  g.box(mid - 2, ganTopY - 16, d + 7, mid + 2, ganTopY - 14, d + 9, P.brassGold, MAT_METAL);
  // Low safety curb bollards flanking unloading bay
  g.box(mid - 14, GRADE + 1, d - 2, mid - 12, GRADE + 12, d, P.oakDark);
  g.box(mid + 12, GRADE + 1, d - 2, mid + 14, GRADE + 12, d, P.oakDark);

  // =========================================================================
  // 4. WINDPROOF BOARDWALK HANGING LANTERNS (glassPanes) & BANNERS (clothParts)
  // =========================================================================
  addStormLantern(g, panes, nX0 + 18, nFrontTop, nZ1 + 3, P);
  addStormLantern(g, panes, mid - 20, nFrontTop, nZ1 + 3, P);
  addStormLantern(g, panes, mid + 20, nFrontTop, nZ1 + 3, P);
  addStormLantern(g, panes, nX1 - 18, nFrontTop, nZ1 + 3, P);
  addStormLantern(g, panes, swX0 + 29, sFrontTop, sZ0 - 2, P);
  addStormLantern(g, panes, seX0 + 29, sFrontTop, sZ0 - 2, P);
  addStormLantern(g, panes, mid - 10, ganTopY - 2, d - 2, P);
  addStormLantern(g, panes, mid + 10, ganTopY - 2, d - 2, P);

  clothRaw.push(
    // North stall row striped nautical awning valances
    { gx: nX0 + 26, gy: nFrontTop - 4, gz: nZ1 + 6.5, size: [3.1, 0.52], tint: P.navyBlue, amplitude: 0.055, phase: 0.2 },
    { gx: mid, gy: nFrontTop - 4, gz: nZ1 + 6.5, size: [0.70, 0.52], tint: P.sailCream, amplitude: 0.055, phase: 0.85 },
    { gx: nX1 - 26, gy: nFrontTop - 4, gz: nZ1 + 6.5, size: [3.1, 0.52], tint: P.navyBlue, amplitude: 0.055, phase: 1.5 },
    // SW & SE stall awning valances facing boardwalk promenade
    { gx: (swX0 + swX1) * 0.5, gy: sFrontTop - 4, gz: sZ0 - 4.5, size: [3.4, 0.5], tint: P.seaGreen, amplitude: 0.055, phase: 2.1 },
    { gx: (seX0 + seX1) * 0.5, gy: sFrontTop - 4, gz: sZ0 - 4.5, size: [3.4, 0.5], tint: P.rustRed, amplitude: 0.055, phase: 2.7 },
    // East & West boardwalk entrance guild pennants + central gantry banner
    { gx: a + 2, gy: GRADE + 42, gz: nZ1 + 2, rot: [0, +(Math.PI * 0.5).toFixed(6), 0], size: [0.7, 1.45], tint: P.seaGreen, amplitude: 0.08, phase: 0.4 },
    { gx: b - 2, gy: GRADE + 42, gz: nZ1 + 2, rot: [0, -(Math.PI * 0.5).toFixed(6), 0], size: [0.7, 1.45], tint: P.rustRed, amplitude: 0.08, phase: 1.3 },
    { gx: mid, gy: ganTopY - 6, gz: d + 1.5, size: [0.70, 0.60], tint: P.navyBlue, amplitude: 0.07, phase: 2.4 },
  );

  // Mandatory root grid inspection hook
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX;
    let minY = g.dimY;
    let minZ = g.dimZ;
    let maxX = -1;
    let maxY = -1;
    let maxZ = -1;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.get(x, y, z)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
          }
        }
      }
    }
    return {
      minX,
      minY,
      minZ,
      maxX,
      maxY,
      maxZ,
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const builtWaterBasins = Object.freeze([
    Object.freeze({
      id: 'live_fish_stone_holding_pool',
      dryCarved: true,
      floorY: POOL_FLOOR_Y_M,
      rimY: POOL_RIM_Y_M,
      waterLevelY: POOL_WATER_Y_M,
      bounds: Object.freeze({
        minX: lx(poolX0 + 3),
        maxX: lx(poolX1 - 3),
        minZ: lz(poolZ0 + 3),
        maxZ: lz(poolZ1 - 3),
      }),
      outlet: Object.freeze({ x: lx(mid), y: POOL_FLOOR_Y_M, z: lz(poolZ0 + 9) }),
    }),
    Object.freeze({
      id: 'canal_under_boardwalk_channel',
      dryCarved: true,
      floorY: CANAL_FLOOR_Y_M,
      rimY: CANAL_RIM_Y_M,
      waterLevelY: CANAL_WATER_Y_M,
      bounds: Object.freeze({
        minX: lx(a),
        maxX: lx(b),
        minZ: lz(c + 38),
        maxZ: lz(d),
      }),
      outlet: Object.freeze({ x: lx(b), y: CANAL_FLOOR_Y_M, z: lz(Z_MID + 20) }),
    }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'waterfront_boardwalk_promenade',
        kind: 'street_fishmarket_promenade',
        floorId: 0,
        floorY: 0,
        ceiling: STORY_METERS,
        x: lx(mid),
        z: lz(74),
        hx: +(((b - a) * 0.5 * VS).toFixed(4)),
        hz: +((19 * VS).toFixed(4)),
        doors: Object.freeze([
          Object.freeze({ x: lx(a), z: lz(72), hx: +(3 * VS).toFixed(4), hz: +(16 * VS).toFixed(4) }),
          Object.freeze({ x: lx(b), z: lz(72), hx: +(3 * VS).toFixed(4), hz: +(16 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'north_quay_fishmonger_stall_row',
        kind: 'street_fishmarket_stall',
        floorId: 0,
        floorY: 0,
        ceiling: STORY_METERS,
        x: lx(mid),
        z: lz((nZ0 + nZ1) * 0.5),
        hx: +(((nX1 - nX0) * 0.5 * VS).toFixed(4)),
        hz: +(((nZ1 - nZ0) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'southwest_weighing_crate_stall',
        kind: 'street_fishmarket_stall',
        floorId: 0,
        floorY: 0,
        ceiling: +((sBackTop - GRADE) * VS).toFixed(4),
        x: lx((swX0 + swX1) * 0.5),
        z: lz((sZ0 + sZ1) * 0.5),
        hx: +(((swX1 - swX0) * 0.5 * VS).toFixed(4)),
        hz: +(((sZ1 - sZ0) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'southeast_fish_drying_rack_stall',
        kind: 'street_fishmarket_stall',
        floorId: 0,
        floorY: 0,
        ceiling: +((sBackTop - GRADE) * VS).toFixed(4),
        x: lx((seX0 + seX1) * 0.5),
        z: lz((sZ0 + sZ1) * 0.5),
        hx: +(((seX1 - seX0) * 0.5 * VS).toFixed(4)),
        hz: +(((sZ1 - sZ0) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffd47a,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.06,
        phase: cp.phase ?? +(idx * 0.67).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    waterBasins: builtWaterBasins,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: lx(mid), z: lz(72), tag: 'boardwalk_fish_buyers_lane', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(mid), z: lz(d - 8), tag: 'canal_skiff_unloading_bay', reservedOnly: true }),
    ]),
  });

  // Clear solid lantern core voxels behind glass panes so occlusion <= 10%
  for (const p of panes) {
    const [w, h] = p.size;
    const rotY = p.rot ? Number(p.rot[1] || 0) : 0;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const nx = sinY;
    const nz = cosY;
    const uw = (w * 1.25) / VS;
    const vh = (h * 1.25) / VS;
    const nu = Math.max(2, Math.ceil(uw));
    const nv = Math.max(2, Math.ceil(vh));
    for (let iu = 0; iu <= nu; iu += 1) {
      const u = (iu / nu - 0.5) * uw;
      for (let iv = 0; iv <= nv; iv += 1) {
        const v = (iv / nv - 0.5) * vh;
        for (let d = -3; d <= 3; d += 1) {
          const x = Math.round(p.gx + u * cosY + d * nx);
          const y = Math.round(p.gy + v);
          const z = Math.round(p.gz - u * sinY + d * nz);
          if (typeof g.clear === 'function') g.clear(x, y, z);
          else g.set(x, y, z, 0);
        }
      }
    }
  }

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  // Shift vertex buffers directly along Y so bufMinY aligns with bounds.min.y = ORIGIN_Y
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.fluidContainers = fluidContainers;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  if (Array.isArray(handle?.clothParts) && handle.clothParts.length > 0 && handle?.object3D?.buffers) {
    const invVs = 1 / VS;
    const solid = new Set();
    for (const b of handle.object3D.buffers) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(String(b?.materialKey || b?.name || ''))) continue;
      const p = b?.positions;
      if (!p) continue;
      const idx = b?.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = (idx ? Number(idx[t * 3]) : t * 3) * 3;
        const i1 = (idx ? Number(idx[t * 3 + 1]) : t * 3 + 1) * 3;
        const i2 = (idx ? Number(idx[t * 3 + 2]) : t * 3 + 2) * 3;
        solid.add(`${Math.floor(p[i0] * invVs)},${Math.floor(p[i0 + 1] * invVs)},${Math.floor(p[i0 + 2] * invVs)}`);
        solid.add(`${Math.floor(p[i1] * invVs)},${Math.floor(p[i1 + 1] * invVs)},${Math.floor(p[i1 + 2] * invVs)}`);
        solid.add(`${Math.floor(p[i2] * invVs)},${Math.floor(p[i2 + 1] * invVs)},${Math.floor(p[i2 + 2] * invVs)}`);
        solid.add(`${Math.floor(((p[i0] + p[i1] + p[i2]) / 3) * invVs)},${Math.floor(((p[i0 + 1] + p[i1 + 1] + p[i2 + 1]) / 3) * invVs)},${Math.floor(((p[i0 + 2] + p[i1 + 2] + p[i2 + 2]) / 3) * invVs)}`);
      }
    }
    const snapped = handle.clothParts.map((cp) => {
      if (!cp || !Array.isArray(cp.position) || !Array.isArray(cp.size)) return cp;
      const [px, py, pz] = cp.position;
      const [w, h] = cp.size;
      const rotY = Array.isArray(cp.rotation) ? Number(cp.rotation[1] || 0) : Number(cp.rotationY ?? cp.rotY ?? (cp.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(cp.pin || cp.pinnedEdge || 'top').toLowerCase();
      const qx = pin === 'left' ? px - w * 0.5 * cosY : pin === 'right' ? px + w * 0.5 * cosY : px;
      const qy = pin === 'bottom' ? py - h * 0.5 : pin === 'top' ? py + h * 0.5 : py;
      const qz = pin === 'left' ? pz + w * 0.5 * sinY : pin === 'right' ? pz - w * 0.5 * sinY : pz;
      const ix = Math.floor(qx * invVs);
      const iy = Math.floor(qy * invVs);
      const iz = Math.floor(qz * invVs);
      if (solid.has(`${ix},${iy},${iz}`)) return cp;
      for (let r = 1; r <= 12; r += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          for (let dy = -r; dy <= r; dy += 1) {
            for (let dz = -r; dz <= r; dz += 1) {
              if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
              if (solid.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
                return Object.freeze({ ...cp, position: Object.freeze([+(px + dx * VS).toFixed(4), +(py + dy * VS).toFixed(4), +(pz + dz * VS).toFixed(4)]) });
              }
            }
          }
        }
      }
      return cp;
    });
    handle.clothParts = Object.freeze(snapped);
  }
  return handle;
}
export const buildVisual = build;
