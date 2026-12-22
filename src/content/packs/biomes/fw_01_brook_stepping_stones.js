/**
 * @file src/content/packs/biomes/fw_01_brook_stepping_stones.js
 * Skill 15 Mastercraft freshwater biome-wonder module (FW-01 Seat 4):
 * `c5_bio_brook_stepping_stones_driftwood`
 * (浅溪青石跳礅、鹅卵石滩与搁浅浮木 / Shallow Brook Bluestone Stepping Ford and Driftwood).
 *
 * Scenic woodland stream ford and shingle bar:
 * - Grounded at y = 0 with a carved dry cobble-and-shingle riverbed channel meandering between
 *   mossy woodland stream banks (zero baked static flat water voxels; driven at runtime by
 *   `waterFeatures`, `spec.waterBasin`, and `interiorMeta.waterCavities`).
 * - Seven flat-topped mossy bluestone stepping piers arranged in a gentle S-curve across the ford.
 * - Sun-bleached twisted driftwood root-log stranded on the east shingle bar with splayed root
 *   fan and bracket shelf-fungi.
 * - Mossy bank boulders, arching woodland stream-bank ferns, sedge tufts, and clusters of wild
 *   yellow marsh marigolds blooming along the wet bank margins.
 */

import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_bio_brook_stepping_stones_driftwood';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.05m flora_and_landforms V3 standard
const DIM_X = 148; // 5.92m west bank -> brook ford -> east shingle bank
const DIM_Y = 56; // 2.24m cobble bed to driftwood root fan and bank ferns
const DIM_Z = 112; // 4.48m upstream to downstream channel span

const BED_VY = 4;
const BANK_LIP_VY = 14;
const WATER_VY = 9.2;

export const facadePlan = Object.freeze({
  a: 10,
  b: 138,
  c: 10,
  d: 102,
  grade: 0,
  plate: 36,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds span x = 4..143 (cx = 74), z = 4..107 (cz = 56), y = 0..48 (minY = 0)
const NOMINAL_CX = 74;
const NOMINAL_CZ = 56;
const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const BROOK_CHANNEL_BASIN = Object.freeze({
  id: 'woodland_brook_stepping_ford_channel',
  kind: 'shallow_brook_channel',
  bedY: r4(BED_VY * VOXEL_SIZE),
  lipY: r4(BANK_LIP_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 36, y0: BED_VY, z0: 6, x1: 110, y1: BANK_LIP_VY - 1, z1: 105 }),
  min: localNominal(36, BED_VY, 6),
  max: localNominal(111, BANK_LIP_VY, 106),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'woodland_brook_stepping_ford_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 18500,
    bedY: r4(BED_VY * VOXEL_SIZE),
    lipY: r4(BANK_LIP_VY * VOXEL_SIZE),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'brook_ford_current',
    thicknessM: 0.6,
    aeratedCore: true,
    flowVelocityMps: 1.35,
    causticDepthAbsorption: 0.42,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: localNominal(64, WATER_VY, 48), radiusM: 0.45 }),
      Object.freeze({ position: localNominal(86, WATER_VY, 68), radiusM: 0.4 }),
    ]),
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.012,
    mistLayerHeightM: 0.65,
    sprayIntensity: 0.18,
    windDriftMps: 0.85,
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'spate_brook_mist_surge',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_west_bank_ford',
    role: 'ford_entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localNominal(26, 13, 56)[0], y: r4(13 * VOXEL_SIZE), z: localNominal(26, 13, 56)[2] }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localNominal(36, 13, 56)[0], y: r4(13 * VOXEL_SIZE), z: localNominal(36, 13, 56)[2] }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localNominal(22, 13, 56)[0], y: r4(13 * VOXEL_SIZE), z: localNominal(22, 13, 56)[2] }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_east_driftwood_bank',
    role: 'driftwood_survey',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localNominal(118, 12, 52)[0], y: r4(12 * VOXEL_SIZE), z: localNominal(118, 12, 52)[2] }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localNominal(108, 12, 52)[0], y: r4(12 * VOXEL_SIZE), z: localNominal(108, 12, 52)[2] }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localNominal(122, 12, 52)[0], y: r4(12 * VOXEL_SIZE), z: localNominal(122, 12, 52)[2] }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_brook_water_draw',
    role: 'water_collection',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localNominal(68, 13, 56)[0], y: r4(13 * VOXEL_SIZE), z: localNominal(68, 13, 56)[2] }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localNominal(72, WATER_VY, 56)[0], y: r4(WATER_VY * VOXEL_SIZE), z: localNominal(72, WATER_VY, 56)[2] }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localNominal(64, 13, 56)[0], y: r4(13 * VOXEL_SIZE), z: localNominal(64, 13, 56)[2] }), yaw: Math.PI }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water_brook_channel',
      kind: 'water',
      socket: 'sock_brook_water_draw',
      at: localNominal(72, WATER_VY, 56),
    }),
    Object.freeze({
      id: 'surface_stepping_stone_mid',
      kind: 'surface',
      socket: 'sock_west_bank_ford',
      at: localNominal(60, 13, 56),
      accepts: Object.freeze(['lantern', 'basket', 'supply_pack']),
      clearanceM: Object.freeze([0.5, 0.8, 0.5]),
    }),
    Object.freeze({
      id: 'resource_driftwood_log',
      kind: 'resource',
      socket: 'sock_east_driftwood_bank',
      at: localNominal(108, 12, 52),
    }),
  ]),
});

const WATER_CAVITIES = Object.freeze([BROOK_CHANNEL_BASIN]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((BANK_LIP_VY - BED_VY) * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'bluestone_stepping_ford_crossing',
      name: '青石跳礅涉溪步道',
      floor: 1,
      floorYMeters: r3(13 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 122, y0: 13, y1: 48, z0: 40, z1: 70 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  waterCavities: WATER_CAVITIES,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '浅溪青石跳礅、鹅卵石滩与搁浅浮木',
  nameZh: '浅溪青石跳礅、鹅卵石滩与搁浅浮木',
  nameEn: 'Shallow Brook Bluestone Stepping Ford and Driftwood',
  lore: '林间浅溪蜿蜒流过卵石砾滩，七方平顶青石跳礅呈S形踏步横跨溪心，东岸浅滩搁浅一段日晒泛白的盘根浮木，溪畔覆满青苔巨石、垂叶蕨丛与金黄沼泽驴蹄草。',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 0,
  footprintW: r3(140 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  totalHeightM: r3(49 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: BROOK_CHANNEL_BASIN,
  tags: Object.freeze(['freshwater', 'brook', 'stepping_stones', 'driftwood', 'biome_wonder', 'flora']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function addOrganicLimb(g, p0, p1, r0, r1, color) {
  const [x0, y0, z0] = p0;
  const [x1, y1, z1] = p1;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    const r = Math.max(0, Math.round(r0 + (r1 - r0) * t));
    clampBox(g, x - r, y - r, z - r, x + r, y + r, z + r, color);
  }
}

// Flat-topped mossy bluestone stepping pier rising cleanly above the brook water line
function addSteppingPier(g, cx, cz, rx, rz, topY, P) {
  for (let dx = -rx - 1; dx <= rx + 1; dx += 1) {
    for (let dz = -rz - 1; dz <= rz + 1; dz += 1) {
      const n = (dx * dx) / ((rx + 0.4) * (rx + 0.4)) + (dz * dz) / ((rz + 0.4) * (rz + 0.4));
      if (n > 1.05) continue;
      // Slightly wider battered wet-stone footing below water level
      clampBox(g, cx + dx, 3, cz + dz, cx + dx, 8, cz + dz, P.bluestoneWet);
      if (n <= 0.88) {
        clampBox(g, cx + dx, 9, cz + dz, cx + dx, topY - 1, cz + dz, P.bluestoneBody);
        clampBox(g, cx + dx, topY, cz + dz, cx + dx, topY, cz + dz, P.bluestoneTop);
      }
      // Organic moss rim clinging to upstream (-Z) flank of the stepping stone
      if (dz <= -rz + 2 && n <= 0.96 && fbm2D(cx + dx * 1.4, cz + dz * 1.4) > 0.44) {
        clampBox(g, cx + dx, topY - 1, cz + dz, cx + dx, topY, cz + dz, P.mossBright);
      }
      // Subtle weathered chisel relief along pier flanks
      if (n > 0.62 && n <= 0.88 && hash2D(cx + dx * 5, cz + dz * 7) > 0.72) {
        clampBox(g, cx + dx, 10, cz + dz, cx + dx, topY - 2, cz + dz, P.bluestoneWet);
      }
    }
  }
}

// Mossy rounded bank boulder with organic lichen/moss cap & mineral grain
function addMossyBoulder(g, cx, baseY, cz, rx, ry, rz, P) {
  for (let dx = -rx; dx <= rx; dx += 1) {
    for (let dy = 0; dy <= ry; dy += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        const wx = cx + dx;
        const wz = cz + dz;
        const warp = (fbm2D(wx * 1.2 + dy * 0.7, wz * 1.2 - dy * 0.5) - 0.5) * 0.16;
        const d =
          (dx * dx) / (rx * rx) +
          ((dy - ry * 0.35) * (dy - ry * 0.35)) / (ry * ry * 0.65) +
          (dz * dz) / (rz * rz) +
          warp;
        if (d > 1.0) continue;
        const nCap = fbm2D(wx * 1.6, wz * 1.6);
        const isCap = dy >= ry - 3 && d > 0.48 && nCap > 0.38;
        const col = isCap
          ? (nCap > 0.60 ? P.mossBright : P.mossMid)
          : dy < 4
            ? P.boulderDark
            : P.boulderMid;
        clampBox(g, wx, baseY + dy, wz, wx, baseY + dy, wz, col);
      }
    }
  }
}

// Arching woodland stream-bank fern rosette
function addFernClump(g, cx, baseY, cz, radius, height, P) {
  const fronds = 6;
  for (let f = 0; f < fronds; f += 1) {
    const ang = (f * Math.PI * 2) / fronds + ((cx + cz) % 5) * 0.25;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const midX = Math.round(cx + cosA * radius * 0.55);
    const midZ = Math.round(cz + sinA * radius * 0.55);
    const tipX = Math.round(cx + cosA * radius);
    const tipZ = Math.round(cz + sinA * radius);
    const col = f % 2 === 0 ? P.fernMid : P.fernBright;
    strand(
      g,
      [
        [cx, baseY, cz],
        [midX, baseY + height, midZ],
        [tipX, baseY + Math.round(height * 0.55), tipZ],
      ],
      col,
      0
    );
    // Tiny side pinnae leaflets along mid-frond
    const px = Math.round(-sinA * 1.4);
    const pz = Math.round(cosA * 1.4);
    clampBox(g, midX + px, baseY + height - 1, midZ + pz, midX + px, baseY + height - 1, midZ + pz, P.fernDark);
    clampBox(g, midX - px, baseY + height - 1, midZ - pz, midX - px, baseY + height - 1, midZ - pz, P.fernDark);
  }
}

// Slender stream-bank sedge grass tuft
function addSedgeTuft(g, cx, baseY, cz, height, P) {
  for (const [dx, dz, dh] of [[0, 0, 0], [-2, 1, -3], [2, -1, -2], [-1, -2, -4], [1, 2, -2]]) {
    const h = Math.max(6, height + dh);
    strand(
      g,
      [
        [cx + dx, baseY, cz + dz],
        [cx + dx + (dx >= 0 ? 1 : -1), baseY + Math.floor(h * 0.65), cz + dz],
        [cx + dx + (dx >= 0 ? 2 : -2), baseY + h, cz + dz + (dz >= 0 ? 1 : -1)],
      ],
      P.sedgeDark,
      0
    );
    clampBox(
      g,
      cx + dx + (dx >= 0 ? 2 : -2),
      baseY + h - 1,
      cz + dz + (dz >= 0 ? 1 : -1),
      cx + dx + (dx >= 0 ? 2 : -2),
      baseY + h,
      cz + dz + (dz >= 0 ? 1 : -1),
      P.sedgeTip
    );
  }
}

// Wild yellow marsh marigold cluster along wet bank margins
function addMarshMarigold(g, cx, baseY, cz, P) {
  clampBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 1, cz + 2, P.marigoldLeaf);
  for (const [dx, dz, dy] of [[-1, 0, 2], [1, 1, 3], [0, -1, 2], [2, -1, 2], [-1, 2, 2]]) {
    clampBox(g, cx + dx, baseY + 1, cz + dz, cx + dx, baseY + dy, cz + dz, P.fernDark);
    clampBox(
      g,
      cx + dx,
      baseY + dy + 1,
      cz + dz,
      cx + dx,
      baseY + dy + 1,
      cz + dz,
      hash2D(cx + dx * 11, cz + dz * 13) > 0.45 ? P.marigoldBright : P.marigoldGold
    );
  }
}

function hash2D(x, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2D(x, z, scale) {
  const sx = x / scale;
  const sz = z / scale;
  const x0 = Math.floor(sx);
  const z0 = Math.floor(sz);
  const fx = sx - x0;
  const fz = sz - z0;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const n00 = hash2D(x0, z0);
  const n10 = hash2D(x0 + 1, z0);
  const n01 = hash2D(x0, z0 + 1);
  const n11 = hash2D(x0 + 1, z0 + 1);
  return (n00 * (1 - ux) + n10 * ux) * (1 - uz) + (n01 * (1 - ux) + n11 * ux) * uz;
}

function fbm2D(x, z) {
  return (
    valueNoise2D(x, z, 12) * 0.52 +
    valueNoise2D(x + 31.7, z - 19.3, 5.5) * 0.32 +
    valueNoise2D(x - 11.1, z + 47.9, 2.6) * 0.16
  );
}

// Organic irregular jittered-Voronoi river cobble sampler (zero periodic grid!)
function cobbleVoronoi2D(x, z, cellSize = 4.6) {
  const gx = Math.floor(x / cellSize);
  const gz = Math.floor(z / cellSize);
  let bestD2 = 1e9;
  let secondD2 = 1e9;
  let bestId = 0;
  for (let oz = -1; oz <= 1; oz += 1) {
    for (let ox = -1; ox <= 1; ox += 1) {
      const cx = gx + ox;
      const cz = gz + oz;
      const jx = (cx + 0.15 + hash2D(cx * 17 + 3, cz * 31 + 7) * 0.70) * cellSize;
      const jz = (cz + 0.15 + hash2D(cx * 29 + 11, cz * 13 + 19) * 0.70) * cellSize;
      const dx = x - jx;
      const dz = z - jz;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD2) {
        secondD2 = bestD2;
        bestD2 = d2;
        bestId = hash2D(cx * 41 + 5, cz * 53 + 23);
      } else if (d2 < secondD2) {
        secondD2 = d2;
      }
    }
  }
  const edgeDist = Math.sqrt(secondD2) - Math.sqrt(bestD2);
  return { id: bestId, dist: Math.sqrt(bestD2) / cellSize, edgeDist: edgeDist / cellSize };
}

function shadeHex(hex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function organicMineralPaint(baseHex, scale = 4.2, seed = 0) {
  const tones = Array.from({ length: 9 }, (_, i) => shadeHex(baseHex, 0.78 + i * 0.045));
  return (x, y, z) => {
    const n = valueNoise2D(x + seed + y * 0.6, z - seed * 0.7 + y * 0.4, scale);
    const fine = hash2D(Math.floor(x / 2) + seed, Math.floor(z / 2) + y * 3) * 0.18;
    const idx = Math.max(0, Math.min(8, Math.floor((n * 0.82 + fine) * 9)));
    return tones[idx];
  };
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    riverClay: organicMineralPaint(0x45413a, 5.5, 11),
    cobbleDark: organicMineralPaint(0x4c5259, 3.6, 23),
    cobbleMid: organicMineralPaint(0x6c737a, 3.6, 37),
    cobbleLight: organicMineralPaint(0x8e959c, 3.8, 51),
    cobbleWet: organicMineralPaint(0x3f474f, 3.4, 67),
    cobbleOchre: organicMineralPaint(0x7e725e, 3.6, 83),
    shingleWarm: organicMineralPaint(0x928571, 3.8, 97),
    bankLoam: organicMineralPaint(0x524234, 4.4, 113),
    bluestoneWet: paint('plaster', 0x4a5761),
    bluestoneBody: paint('ashlar', 0x677782),
    bluestoneTop: paint('plaster', 0x8c9ca6),
    boulderDark: organicMineralPaint(0x52575d, 3.5, 131),
    boulderMid: organicMineralPaint(0x71787f, 3.5, 149),
    driftwoodBark: paint('timber', 0x7a6c5d),
    driftwoodPale: paint('timber', 0xa69b8d),
    driftwoodLight: paint('timber', 0xc2b8aa),
    fungusCream: 0xd9cbb0,
    mossDark: paint('fur', 0x35542d),
    mossMid: paint('fur', 0x4d733c),
    mossBright: paint('fur', 0x6e944e),
    fernDark: 0x2d592b,
    fernMid: 0x427a39,
    fernBright: 0x5e9c49,
    sedgeDark: 0x4b6e35,
    sedgeTip: 0x949c52,
    marigoldLeaf: 0x34612b,
    marigoldGold: 0xe3b124,
    marigoldBright: 0xffd942,
  };

  // =========================================================================
  // 1. CARVED DRY RIVERBED COBBLE-AND-SHINGLE CHANNEL & MOSSY STREAM BANKS
  // =========================================================================
  // Grounded riverbed slab at y = 0..2 (x = 4..143, z = 4..107)
  clampBox(g, 4, 0, 4, 143, 2, 107, P.riverClay);

  // Sculpt sinuous dry brook channel & rising mossy banks using organic Voronoi river cobbles + fBM (zero periodic grid!)
  for (let z = 4; z <= 107; z += 1) {
    const channelCenter = 72 + Math.round(7 * Math.sin((z - 56) / 22));
    for (let x = 4; x <= 143; x += 1) {
      const dx = x - channelCenter;
      const dist = Math.abs(dx);
      const nBed = fbm2D(x, z);
      const cob = cobbleVoronoi2D(x, z, 4.4);
      const shingleNoise = valueNoise2D(x + 19, z - 7, 10);
      const isEastShingle = dx > 12 + shingleNoise * 5 && dx < 46 && z >= 12 && z <= 62;
      if (dist <= 30) {
        // Sunken dry riverbed with irregular rounded river cobbles & shingle gravel (y = 2..5, open air above!)
        const isInterstice = cob.edgeDist < 0.14;
        const isCobbleDome = cob.dist < 0.36 && cob.id > 0.34;
        const cobbleH = isInterstice ? 2 : isCobbleDome ? (cob.id > 0.72 && nBed > 0.45 ? 5 : 4) : 3;
        const bedCol = isInterstice
          ? P.cobbleWet
          : isEastShingle
            ? (cob.id > 0.58 ? P.shingleWarm : cob.id > 0.28 ? P.cobbleOchre : P.cobbleMid)
            : cob.id > 0.78
              ? P.cobbleLight
              : cob.id > 0.54
                ? P.cobbleMid
                : cob.id > 0.34
                  ? P.cobbleOchre
                  : cob.id > 0.16
                    ? P.cobbleDark
                    : P.cobbleWet;
        clampBox(g, x, 2, z, x, cobbleH, z, bedCol);
      } else if (dist <= 44) {
        // Sloping cobble & shingle bank margin rising from y = 5 to y = 14
        const t = (dist - 30) / 14;
        const microRelief = cob.dist < 0.34 && t < 0.65 ? 1 : 0;
        const topY = Math.round(4 + t * 10 + (nBed - 0.5) * 1.6) + microRelief;
        const col = isEastShingle
          ? (cob.id > 0.45 ? P.shingleWarm : P.cobbleOchre)
          : t > 0.65
            ? P.bankLoam
            : cob.id > 0.62
              ? P.cobbleLight
              : cob.id > 0.30
                ? P.cobbleMid
                : P.cobbleDark;
        clampBox(g, x, 3, z, x, topY, z, col);
        if (t > 0.68 + (nBed - 0.5) * 0.14) {
          clampBox(g, x, topY, z, x, topY + 1, z, nBed > 0.54 ? P.mossBright : nBed > 0.38 ? P.mossMid : P.mossDark);
        }
      } else {
        // Mossy woodland stream banks on West & East flanks (y = 14..18)
        const undul = Math.round(1.5 * Math.sin(x * 0.12) + 1.5 * Math.cos(z * 0.14) + (nBed - 0.5) * 2.4);
        const topY = Math.max(14, 15 + undul);
        clampBox(g, x, 3, z, x, topY - 1, z, P.bankLoam);
        const mossCol = nBed > 0.62 ? P.mossBright : nBed > 0.38 ? P.mossMid : P.mossDark;
        clampBox(g, x, topY, z, x, topY + 1, z, mossCol);
      }
    }
  }

  // Organic jittered larger river cobbles & stream stones resting naturally along the recessed ford bed (y = 4..6)
  for (let gy = 0; gy < 9; gy += 1) {
    for (let gx = 0; gx < 7; gx += 1) {
      const h1 = hash2D(gx * 19 + 5, gy * 23 + 11);
      const h2 = hash2D(gx * 29 + 3, gy * 17 + 41);
      const px = Math.round(37 + gx * 11 + (h1 - 0.5) * 8.5);
      const pz = Math.round(10 + gy * 11 + (h2 - 0.5) * 8.5);
      const rx = h1 > 0.55 ? 2 : 1;
      const rz = h2 > 0.50 ? 2 : 1;
      const col = h1 > 0.72 ? P.cobbleLight : h1 > 0.44 ? P.cobbleOchre : h1 > 0.22 ? P.cobbleMid : P.cobbleDark;
      clampBox(g, px - rx, 4, pz - rz, px + rx, 4 + (h2 > 0.55 ? 1 : 0), pz + rz, col);
    }
  }

  // Flat bluestone trailhead threshold stones descending onto the ford from both banks
  clampBox(g, 16, 13, 48, 28, 15, 60, P.bluestoneBody);
  clampBox(g, 17, 16, 49, 27, 16, 59, P.bluestoneTop);
  clampBox(g, 120, 13, 55, 132, 15, 67, P.bluestoneBody);
  clampBox(g, 121, 16, 56, 131, 16, 66, P.bluestoneTop);

  // =========================================================================
  // 2. SEVEN FLAT-TOPPED MOSSY BLUESTONE STEPPING PIERS IN AN S-CURVE
  // =========================================================================
  const steppingStones = [
    { x: 32, z: 54, rx: 5, rz: 6, y: 13 },
    { x: 46, z: 48, rx: 6, rz: 5, y: 13 },
    { x: 60, z: 44, rx: 5, rz: 6, y: 13 },
    { x: 74, z: 51, rx: 6, rz: 6, y: 13 },
    { x: 88, z: 59, rx: 6, rz: 5, y: 13 },
    { x: 102, z: 63, rx: 5, rz: 6, y: 13 },
    { x: 115, z: 61, rx: 5, rz: 5, y: 13 },
  ];
  for (const st of steppingStones) {
    addSteppingPier(g, st.x, st.z, st.rx, st.rz, st.y, P);
  }

  // =========================================================================
  // 3. SUN-BLEACHED TWISTED DRIFTWOOD ROOT-LOG STRANDED ON THE SHINGLE BAR
  // =========================================================================
  // Main stranded bleached trunk resting diagonally across east shingle bar (z = 16..42)
  addOrganicLimb(g, [120, 16, 18], [102, 12, 31], 4, 3, P.driftwoodPale);
  addOrganicLimb(g, [102, 12, 31], [82, 10, 42], 3, 2, P.driftwoodLight);
  // Twisted sun-bleached upper limbs & forked snags arcing out over the brook
  addOrganicLimb(g, [106, 14, 28], [94, 26, 22], 2, 1, P.driftwoodPale);
  addOrganicLimb(g, [96, 12, 34], [80, 19, 36], 2, 1, P.driftwoodLight);
  // Dramatic splayed uprooted driftwood root-crown fan rising up to y = 46 on the northeast bank!
  addOrganicLimb(g, [120, 16, 18], [128, 36, 14], 3, 1, P.driftwoodBark);
  addOrganicLimb(g, [120, 16, 18], [124, 44, 22], 3, 1, P.driftwoodPale);
  addOrganicLimb(g, [120, 16, 18], [114, 38, 12], 2, 1, P.driftwoodLight);
  addOrganicLimb(g, [120, 16, 18], [130, 28, 26], 2, 1, P.driftwoodBark);
  addOrganicLimb(g, [124, 32, 18], [121, 47, 17], 1, 0, P.driftwoodLight);
  // Small pale bracket shelf-fungi & moss patches clinging to the stranded driftwood
  clampBox(g, 104, 15, 29, 108, 16, 32, P.mossBright);
  clampBox(g, 95, 13, 35, 98, 13, 37, P.fungusCream);
  clampBox(g, 112, 16, 23, 115, 16, 25, P.fungusCream);

  // =========================================================================
  // 4. MOSSY BANK BOULDERS, STREAM-BANK FERNS, SEDGE & WILD MARSH MARIGOLDS
  // =========================================================================
  // Mossy boulders anchoring the West & East woodland banks
  addMossyBoulder(g, 18, 12, 24, 10, 16, 11, P);
  addMossyBoulder(g, 16, 12, 84, 11, 18, 12, P);
  addMossyBoulder(g, 28, 10, 96, 8, 12, 8, P);
  addMossyBoulder(g, 128, 12, 82, 11, 17, 12, P);
  addMossyBoulder(g, 118, 10, 94, 8, 12, 9, P);

  // Woodland stream-bank arching ferns along both mossy banks
  for (const [fx, fy, fz, rad, h] of [
    [14, 16, 40, 10, 14],
    [24, 15, 36, 9, 12],
    [20, 16, 68, 11, 15],
    [12, 16, 72, 9, 13],
    [130, 16, 44, 11, 15],
    [122, 15, 48, 9, 12],
    [134, 16, 66, 10, 14],
    [124, 15, 72, 9, 12],
  ]) {
    addFernClump(g, fx, fy, fz, rad, h, P);
  }

  // Slender sedge grass tufts along the damp bank margins
  for (const [sx, sy, sz, h] of [
    [32, 10, 22, 16],
    [34, 10, 32, 14],
    [30, 10, 74, 16],
    [36, 9, 88, 15],
    [110, 10, 28, 15],
    [112, 10, 48, 14],
    [114, 10, 76, 16],
    [108, 9, 92, 14],
  ]) {
    addSedgeTuft(g, sx, sy, sz, h, P);
  }

  // Vibrant yellow wild marsh marigolds blooming along wet bank edges & driftwood roots
  for (const [mx, my, mz] of [
    [31, 12, 42],
    [29, 12, 64],
    [35, 10, 80],
    [114, 12, 34],
    [116, 12, 52],
    [112, 12, 70],
    [106, 10, 84],
  ]) {
    addMarshMarigold(g, mx, my, mz, P);
  }

  // =========================================================================
  // 5. LOCAL WORLD-SPACE MAPPING FOR RUNTIME `waterFeatures`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: local(72, WATER_VY, 56),
      size: Object.freeze([r3(72 * VOXEL_SIZE), r3(100 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI * 0.5), 0, 0]),
      tint: 0x3b8ea5,
      amplitude: 0.02,
      phase: 0,
    }),
  ]);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 175 && b > 130 && r > gr + 15) return 'blossom';
    if (gr > r + 8 && gr > b + 6) return y <= 12 ? 'moss' : 'foliage';
    if (r > gr + 14 && r > 80 && r < 155 && b < 95) return 'bark';
    if (y <= 5 && r < 95 && gr < 82) return 'soil';
    return 'stone';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    weatherCurtainSpec,
    interactionSockets,
    atomicSpec,
    waterFeatures,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;


function _w22aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
