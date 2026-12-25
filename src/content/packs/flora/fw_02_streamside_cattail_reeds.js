/**
 * @file src/content/packs/flora/fw_02_streamside_cattail_reeds.js
 * Skill 15 Mastercraft Flora, Wonders & Biomes module (FW-02 Seat 3):
 * `c5_flr_streamside_cattail_reed_bed` (溪边香蒲棒与摇曳芦苇群 /
 * Streamside Cattail Spike and Swaying Reed Bed).
 *
 * Streamside riparian flora & bank cluster:
 * - Grounded damp streamside silt-and-pebble bank at y = 0 with moss-flecked river
 *   boulders and a weathered driftwood stub jutting from the east bank (zero baked water).
 * - Dense arching clusters of slender olive-and-sage reed blades bending organically
 *   in a creek breeze, tall upright velvety dark-brown cattail seed spikes with slender
 *   green tips, golden-tan feathery reed plumes, and bright yellow marsh marigold &
 *   sedge tufts nestled along the damp bank margin.
 */

import { finish, grid } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_flr_streamside_cattail_reed_bed';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.05m flora_and_landforms standard
const DIM_X = 104; // 4.16m
const DIM_Y = 96; // 3.84m
const DIM_Z = 88; // 3.52m
const CX = 52;
const CZ = 44;

export const facadePlan = Object.freeze({
  a: 4,
  b: 100,
  c: 4,
  d: 84,
  grade: 0,
  plate: 88,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..99, z = 4..83, y = 0..91 -> center (52, 0, 44)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(92 * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  hasRiparianBank: true,
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'cattail_spikes_breeze_sway',
    kind: 'riparian_wind_sway',
    pivot: localPos(48, 12, 40),
    axis: Object.freeze([0.3, 0, 1]),
    maxAngleRad: 0.08,
    cycleSeconds: 3.4,
  }),
  Object.freeze({
    id: 'feathery_reed_plumes_sway',
    kind: 'riparian_wind_sway',
    pivot: localPos(58, 12, 46),
    axis: Object.freeze([0.25, 0, 1]),
    maxAngleRad: 0.14,
    cycleSeconds: 2.8,
  }),
]);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '溪边香蒲棒与摇曳芦苇群',
  nameZh: '溪边香蒲棒与摇曳芦苇群',
  nameEn: 'Streamside Cattail Spike and Swaying Reed Bed',
  archetype: 'BiomeAndLandformBase',
  category: 'flora',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'flora_and_landforms',
  dimensionsMeters: Object.freeze({
    width: r3(96 * VOXEL_SIZE),
    height: r3(92 * VOXEL_SIZE),
    depth: r3(80 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  siltWet: 0x383229,
  siltMid: 0x4d4437,
  siltWarm: 0x635746,
  pebbleDark: 0x52575c,
  pebbleMid: 0x6e7375,
  pebbleLight: 0x8e918a,
  mossDeep: 0x33522a,
  mossMid: 0x4b7038,
  mossBright: 0x678f48,
  driftDark: 0x5c4f41,
  driftMid: 0x7d6e5c,
  driftPale: 0xa39785,
  reedDark: 0x3d592e,
  reedOlive: 0x56753c,
  reedSage: 0x769458,
  reedTip: 0x99ad78,
  cattailDeep: 0x422315,
  cattailVelvet: 0x5e341f,
  cattailWarm: 0x7a472a,
  plumeGold: 0xc29e5c,
  plumeTan: 0xd9bb7c,
  plumeCream: 0xede2c0,
  marigoldDeep: 0xc98a1a,
  marigoldYellow: 0xebbd2f,
  marigoldBright: 0xffe066,
});

function hash2(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function setSafe(g, x, y, z, col, mat = 'foliage') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'foliage') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

/**
 * 1. Grounded damp streamside silt-and-pebble bank with moss-flecked boulders & driftwood.
 */
function buildStreamsideBank(g) {
  for (let x = 4; x <= 99; x++) {
    for (let z = 4; z <= 83; z++) {
      const nx = (x - CX) / 47.5;
      const nz = (z - CZ) / 39.5;
      const d = Math.hypot(nx, nz);
      const bankEdge = 1.0 + Math.sin(x * 0.16 + z * 0.13) * 0.08;
      if (d > bankEdge) continue;

      // Gently terraced bank sloping down toward the south (+z) streamside margin
      const southSlope = Math.max(0, (z - 34) / 48) * 5.5;
      const moundH = Math.round(Math.max(2, (1.05 - d * 0.72) * 14 - southSlope));
      const h = hash2(x >> 1, z >> 1);

      for (let y = 0; y <= moundH; y++) {
        let col = y < moundH - 1 ? PAL.siltWet : h < 0.4 ? PAL.siltMid : PAL.siltWarm;
        let mat = 'soil';
        if (y === moundH) {
          if (z > 58 && h < 0.55) {
            col = h < 0.2 ? PAL.pebbleDark : h < 0.4 ? PAL.pebbleMid : PAL.pebbleLight;
            mat = 'stone';
          } else if (h > 0.65 && z < 60) {
            col = h > 0.85 ? PAL.mossBright : PAL.mossMid;
            mat = 'foliage';
          } else if (h < 0.25) {
            col = PAL.mossDeep;
            mat = 'foliage';
          }
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Moss-flecked rounded river boulders nestled on the west and east bank shoulders
  const boulders = [
    [20, 7, 54, 8, 6, 7],
    [29, 6, 62, 6, 5, 5],
    [78, 7, 28, 7, 6, 6],
    [66, 6, 64, 5, 4, 5],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    for (let ox = -rx; ox <= rx; ox++) {
      for (let oy = 0; oy <= ry; oy++) {
        for (let oz = -rz; oz <= rz; oz++) {
          const e = (ox / rx) ** 2 + (oy / ry) ** 2 + (oz / rz) ** 2;
          if (e > 1.0) continue;
          const h = hash2((bx + ox) >> 1, (bz + oz) >> 1);
          let col = oy < 2 ? PAL.pebbleDark : h < 0.5 ? PAL.pebbleMid : PAL.pebbleLight;
          let mat = 'stone';
          if (oy >= ry - 2 && h > 0.42) {
            col = h > 0.72 ? PAL.mossBright : PAL.mossMid;
            mat = 'foliage';
          }
          setSafe(g, bx + ox, by + oy, bz + oz, col, mat);
        }
      }
    }
  }

  // Weathered driftwood stub jutting diagonally from the east silt bank
  for (let s = 0; s <= 24; s++) {
    const x = Math.round(70 + s * 0.85);
    const y = Math.round(8 + s * 0.52);
    const z = Math.round(52 + s * 0.22);
    const r = s < 14 ? 2 : 1;
    const col = s % 3 === 0 ? PAL.driftDark : s % 2 === 0 ? PAL.driftMid : PAL.driftPale;
    boxSafe(g, x - r, y - 1, z - r, x + r, y + 1, z + r, col, 'timber');
    if (s === 12) {
      for (let b = 1; b <= 6; b++) {
        setSafe(g, x - b, y + b, z - 1, PAL.driftPale, 'timber');
        setSafe(g, x - b, y + b - 1, z - 1, PAL.driftMid, 'timber');
      }
    }
  }
}

/**
 * 2. Draw a gracefully arching slender reed blade bending in the creek breeze.
 */
function drawReedBlade(g, bx, by, bz, height, dirX, dirZ, bend) {
  for (let s = 0; s <= height; s++) {
    const t = s / height;
    const arch = t * t * bend;
    const x = Math.round(bx + dirX * arch);
    const z = Math.round(bz + dirZ * arch);
    const y = by + Math.round(s * (1.0 - t * 0.22));
    const col = t < 0.25 ? PAL.reedDark : t < 0.65 ? PAL.reedOlive : t < 0.88 ? PAL.reedSage : PAL.reedTip;
    setSafe(g, x, y, z, col, 'foliage');
    if (t < 0.55) {
      setSafe(g, x + 1, y, z, PAL.reedOlive, 'foliage');
    }
  }
}

/**
 * 3. Build tall upright velvety dark-brown cattail seed spikes with slender green tips.
 */
function buildCattailSpikes(g) {
  const cattails = [
    [32, 11, 34, 78, 3.5],
    [38, 12, 28, 84, 4.0],
    [43, 12, 38, 91, 4.5], // Tallest spike reaching y = 91
    [48, 12, 30, 82, 3.8],
    [54, 12, 36, 87, 4.2],
    [60, 11, 40, 76, 3.6],
    [28, 10, 44, 72, 3.2],
    [46, 11, 48, 79, 4.0],
    [64, 11, 30, 81, 3.8],
    [71, 10, 42, 74, 3.4],
    [36, 10, 50, 70, 3.0],
  ];

  for (let i = 0; i < cattails.length; i++) {
    const [cx, cy, cz, topY, lean] = cattails[i];
    const h = topY - cy;
    const spikeStart = Math.round(h * 0.64);
    const spikeEnd = Math.round(h * 0.87);

    for (let s = 0; s <= h; s++) {
      const t = s / h;
      const px = Math.round(cx + t * t * lean);
      const pz = Math.round(cz + t * t * (lean * 0.45));
      const py = cy + s;

      if (s >= spikeStart && s <= spikeEnd) {
        // Plump velvety dark-brown cattail cylinder (3x3 rounded cross section)
        const isCap = s === spikeStart || s === spikeEnd;
        const colCore = s % 3 === 0 ? PAL.cattailDeep : s % 2 === 0 ? PAL.cattailVelvet : PAL.cattailWarm;
        setSafe(g, px, py, pz, colCore, 'foliage');
        setSafe(g, px - 1, py, pz, PAL.cattailVelvet, 'foliage');
        setSafe(g, px + 1, py, pz, PAL.cattailWarm, 'foliage');
        setSafe(g, px, py, pz - 1, PAL.cattailDeep, 'foliage');
        setSafe(g, px, py, pz + 1, PAL.cattailVelvet, 'foliage');
        if (!isCap) {
          setSafe(g, px - 1, py, pz - 1, PAL.cattailDeep, 'foliage');
          setSafe(g, px + 1, py, pz + 1, PAL.cattailVelvet, 'foliage');
        }
      } else if (s > spikeEnd) {
        // Slender tapered pale-green / straw tip above the velvet spike
        setSafe(g, px, py, pz, s > h - 3 ? PAL.reedTip : PAL.reedSage, 'foliage');
      } else {
        // Sturdy upright olive-green stalk
        const col = t < 0.25 ? PAL.reedDark : PAL.reedOlive;
        setSafe(g, px, py, pz, col, 'foliage');
        if (s < spikeStart * 0.6) {
          setSafe(g, px + 1, py, pz, PAL.reedDark, 'foliage');
        }
      }
    }
  }
}

/**
 * 4. Build tall golden-tan feathery reed plumes curving gracefully in the breeze.
 */
function buildFeatheryReedPlumes(g) {
  const plumes = [
    [24, 10, 32, 68, 12],
    [35, 11, 22, 74, 14],
    [52, 12, 22, 76, 15],
    [66, 11, 22, 70, 13],
    [56, 11, 50, 72, 14],
    [40, 10, 56, 64, 12],
    [74, 10, 36, 66, 12],
    [62, 10, 54, 65, 13],
    [22, 10, 42, 62, 11],
  ];

  for (const [rx, ry, rz, len, bend] of plumes) {
    const plumeStart = Math.round(len * 0.72);
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = Math.round(rx + t * t * bend);
      const pz = Math.round(rz + t * t * (bend * 0.42));
      const py = ry + Math.round(s * (1.0 - t * 0.14));

      if (s >= plumeStart) {
        // Soft feathery golden-tan & cream reed plume trailing downwind
        const pt = (s - plumeStart) / Math.max(1, len - plumeStart);
        const w = pt < 0.55 ? 2 : 1;
        const col = pt > 0.65 ? PAL.plumeCream : pt > 0.3 ? PAL.plumeTan : PAL.plumeGold;
        boxSafe(g, px - w + 1, py, pz - 1, px + w, py + 1, pz + 1, col, 'foliage');
        setSafe(g, px + w + 1, py, pz, PAL.plumeCream, 'foliage');
      } else {
        setSafe(g, px, py, pz, t < 0.3 ? PAL.reedDark : PAL.reedSage, 'foliage');
      }
    }
  }
}

/**
 * 5. Dense arching olive-and-sage reed blades & bright yellow marsh marigold sedge tufts.
 */
function buildReedBladesAndMarigolds(g) {
  // 42 arching reed blades distributed organically across the reed bed
  for (let i = 0; i < 42; i++) {
    const angle = (i * 2.39996) % (Math.PI * 2); // Golden-angle spiral spread
    const rad = 6 + (i / 42) * 30;
    const bx = Math.round(CX + Math.cos(angle) * rad * 1.12);
    const bz = Math.round(CZ + Math.sin(angle) * rad * 0.85 - 2);
    const h = 28 + Math.floor(hash2(bx, bz) * 32);
    // Unified breeze drift (+x, +z) blended with slight radial splay
    const dirX = 0.72 + Math.cos(angle) * 0.45;
    const dirZ = 0.35 + Math.sin(angle) * 0.45;
    const bend = 8 + Math.floor(hash2(bz, bx) * 10);
    drawReedBlade(g, bx, 9, bz, h, dirX, dirZ, bend);
  }

  // Marsh marigold & low sedge tufts along the damp front bank margin
  const marigoldSpots = [
    [35, 9, 63],
    [45, 9, 66],
    [55, 8, 65],
    [26, 9, 56],
    [68, 8, 56],
    [76, 9, 46],
    [18, 9, 44],
  ];
  for (const [mx, my, mz] of marigoldSpots) {
    // Radiating dark-green sedge cushion
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      for (let s = 1; s <= 5; s++) {
        const vx = Math.round(mx + Math.cos(a) * s);
        const vz = Math.round(mz + Math.sin(a) * s);
        const vy = my + (s <= 3 ? s : 6 - s);
        setSafe(g, vx, vy, vz, s <= 2 ? PAL.mossDeep : PAL.mossBright, 'foliage');
      }
    }
    // Bright butter-yellow marsh marigold blossoms
    boxSafe(g, mx - 2, my + 3, mz - 1, mx - 1, my + 4, mz, PAL.marigoldYellow, 'foliage');
    setSafe(g, mx - 1, my + 5, mz, PAL.marigoldBright, 'foliage');
    boxSafe(g, mx + 1, my + 3, mz + 1, mx + 2, my + 4, mz + 2, PAL.marigoldDeep, 'foliage');
    setSafe(g, mx + 2, my + 5, mz + 1, PAL.marigoldBright, 'foliage');
    setSafe(g, mx, my + 4, mz - 2, PAL.marigoldYellow, 'foliage');
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // 1. Damp streamside silt-and-pebble bank, mossy boulders & driftwood stub
  buildStreamsideBank(g);

  // 2. Tall upright velvety dark-brown cattail seed spikes
  buildCattailSpikes(g);

  // 3. Golden-tan feathery reed plumes curving in the breeze
  buildFeatheryReedPlumes(g);

  // 4. Dense arching olive-and-sage reed blades & marsh marigold sedge tufts
  buildReedBladesAndMarigolds(g);

  const kineticParts = Object.freeze([]);

  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const buildFw02StreamsideCattailReeds = build;
export default build;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4,3.68,3.2]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4,3.68,3.2]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.65,
  amplitudeM: 0.08,
  freqHz: 0.9,
  gustResponse: 0.85,
  phaseSeed: 58,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c5_flr_streamside_cattail_reed_bed_bed',
    kind: 'aquatic_flora_bed',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 48.0,
    floorY: 0.045,
    rimY: 0.18,
    innerBoundsM: { min: [-0.85, 0.045, -0.85], max: [0.85, 0.18, 0.85] },
    fillPort: { localPos: [0, 0.18, 0], normal: [0, 1, 0], radiusM: 0.72 },
    pourPort: { localPos: [0.78, 0.18, 0], normal: [0.707, 0.707, 0], radiusM: 0.28 },
  }),
]);
