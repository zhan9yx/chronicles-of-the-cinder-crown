/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/wt_02_weathered_wellhead_steps.js
 * Skill 15 Mastercraft Phase 1 procedural wonder module (WT-02 Seat 10, Wave S2W7B-W11 upgraded):
 * `c7_dw_weathered_wellhead_steps` (风化井口阶 / Weathered Deepwell Entry Steps).
 *
 * Subterranean deepwell entry architecture:
 * - Eroded semicircular stepped basalt-and-limestone subterranean wellhead landing
 *   descending in five weathered tiers around a deep recessed hollow dry-stone
 *   catchment well-pool (100% dry closed-wall shell; runtime fluid driven via
 *   `fluidContainers` and `fluidSources`).
 * - South ceremonial descending entry stair flanked by stepped cheek-walls and
 *   recessed mossy drainage runnels channeling seepage toward the catchment rim.
 * - Worn forged-iron chain stanchions with sagging catenary chains ringing the
 *   inner wellhead landing, weathered carved rune milestone obelisks on the upper
 *   terrace, and four warm expedition guide-lantern bollards (`emissive_glass`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_weathered_wellhead_steps';

const VOXEL_SIZE = 0.04; // <= 0.05m flora_and_landforms standard
const DIM_X = 128; // 5.12m
const DIM_Y = 76; // 3.04m
const DIM_Z = 128; // 5.12m
const CX = 64;
const CZ = 64;

const FLOOR_VY = 6; // 0.24m recessed catchment stone floor
const FILL_LEVEL_VY = 16; // 0.64m target runtime fluid level
const RIM_VY = 22; // 0.88m inner catchment coping rim

export const facadePlan = Object.freeze({
  a: 6,
  b: 122,
  c: 6,
  d: 122,
  grade: 6,
  plate: 42,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint is symmetric x = 2..125, z = 2..125, y = 0..71 -> center (64, 0, 64)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

// Central hollow dry-stone catchment well-pool cavity (r = 23 inner shaft)
const WELL_POOL_CAVITY = Object.freeze({
  id: 'deepwell_catchment_pool',
  kind: 'subterranean_well_pool',
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(FILL_LEVEL_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 46,
    y0: FLOOR_VY,
    z0: 46,
    x1: 82,
    y1: RIM_VY - 1,
    z1: 82,
  }),
  min: localPos(46, FLOOR_VY, 46),
  max: localPos(83, RIM_VY, 83),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'deepwell_catchment_pool',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: WELL_POOL_CAVITY.min,
      max: WELL_POOL_CAVITY.max,
    }),
    maxDepthM: r4((RIM_VY - FLOOR_VY) * VOXEL_SIZE),
    capacityL: 1380,
    fluidKind: 'subterranean_seep_water',
    temperatureC: 11,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "deepwell_runnel_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "deepwell_catchment_pool",
    position: Object.freeze([0, 0.84, -0.8]),
    normal: Object.freeze([0, -0.3489, 0.9372]),
    thicknessM: 0.64,
    aeratedCore: true,
    flowVelocityMps: 1.15,
    causticDepthAbsorption: 0.34,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.64, -0.4]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.2, 0.64, 0]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.2, 0.64, 0]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_wellhead_steps',
  mood: 'skylight_weathered_shaft',
  ambientTint: 0x5c6862,
  keyLightWarmth: 0.52,
  hazeDensity: 0.24,
  dustMotes: true,
  emissiveAccentHex: 0x7cb8c9,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'wellhead_steps_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 1.75 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 1.15 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 1.95 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 1.48 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.64, z: 0.92 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 1.68 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wellhead_steps_clue',
      kind: 'clue',
      socket: 'wellhead_steps_inspect',
      at: Object.freeze([0, 0.92, 1.15]),
    }),
    Object.freeze({
      id: 'wellhead_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 0.64, 0.92]),
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((RIM_VY - FLOOR_VY) * VOXEL_SIZE),
    r3((42 - RIM_VY) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  hasWalkableLanding: true,
  hasHollowWellPool: true,
});

export const spec = Object.freeze({
  id: entryId,
  nameZh: '风化井口阶',
  nameEn: 'Weathered Deepwell Entry Steps',
  archetype: 'SubterraneanStratumBiomeBase',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'flora_and_landforms',
  dimensionsMeters: Object.freeze({
    width: r3(124 * VOXEL_SIZE),
    height: r3(72 * VOXEL_SIZE),
    depth: r3(124 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  basaltDeep: 0x2c3036,
  basaltMid: 0x3b414a,
  basaltLight: 0x4c535e,
  basaltWet: 0x22272d,
  limestoneDark: 0x696d68,
  limestoneMid: 0x84877e,
  limestoneLight: 0x9fa196,
  limestonePale: 0xb6b5a8,
  siltBed: 0x4b463d,
  pebbleGrey: 0x626059,
  mossDeep: 0x2d4a28,
  mossMid: 0x436835,
  mossBright: 0x5c8444,
  lichenPale: 0x8ea077,
  ironDark: 0x292d33,
  ironMid: 0x3e444d,
  ironRust: 0x6c442d,
  ironHighlight: 0x5d6570,
  runeCarve: 0x537a87,
  runeGlow: 0x7cb8c9,
  lanternWarm: 0xffb84d,
  lanternCore: 0xffe494,
  lanternRim: 0xe68a2e,
});

function hash2(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 1442695041) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function pickBasalt(x, y, z, wet = false) {
  const h = hash3(x, y, z);
  if (wet) return h < 0.55 ? PAL.basaltWet : PAL.basaltDeep;
  if (h < 0.34) return PAL.basaltDeep;
  if (h < 0.74) return PAL.basaltMid;
  return PAL.basaltLight;
}

function pickLimestone(x, y, z) {
  const h = hash3(x, y, z);
  if (h < 0.22) return PAL.limestoneDark;
  if (h < 0.62) return PAL.limestoneMid;
  if (h < 0.88) return PAL.limestoneLight;
  return PAL.limestonePale;
}

function pickMoss(x, y, z) {
  const h = hash3(x, y, z);
  if (h < 0.4) return PAL.mossDeep;
  if (h < 0.8) return PAL.mossMid;
  return PAL.mossBright;
}

function setSafe(g, x, y, z, col, mat = 'stone') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'stone') {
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
 * Compute target terrace height at (x, z) for the eroded semicircular stepped landing.
 */
function buildSteppedWellheadBase(g) {
  const INNER_SHAFT_R = 23.2;
  const OUTER_BASE_R = 61.5;

  for (let x = 2; x <= 125; x++) {
    for (let z = 2; z <= 125; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const angle = Math.atan2(dz, dx); // +PI/2 is south (+z), -PI/2 is north (-z)

      // Irregular eroded outer cliff boundary
      const edgeNoise =
        Math.sin(angle * 5) * 1.4 +
        Math.cos(angle * 9 + 0.7) * 0.9 +
        (hash2(x >> 2, z >> 2) - 0.5) * 1.2;
      const maxR = OUTER_BASE_R + edgeNoise;

      // South ceremonial approach causeway footprint (x in 46..82, z in 70..125)
      const inSouthApproach = dz >= 20 && Math.abs(dx) <= 18 && z <= 125;

      if (dist > maxR && !inSouthApproach) continue;

      // 1. Central catchment well-pool bed (hollow above FLOOR_VY - 1)
      if (dist < INNER_SHAFT_R) {
        const bedTop = FLOOR_VY - 1;
        for (let y = 0; y <= bedTop; y++) {
          let col = pickBasalt(x, y, z, true);
          let mat = 'stone';
          if (y === bedTop) {
            const h = hash2(x, z);
            if (h < 0.38) {
              col = PAL.siltBed;
              mat = 'soil';
            } else if (h < 0.72) col = PAL.pebbleGrey;
            else col = PAL.basaltWet;
          }
          g.set(x, y, z, col, mat);
        }
        continue;
      }

      // 2. Determine stepped tier top height
      let topY = RIM_VY;
      let isCopedLimestone = false;
      let isRunnel = false;

      // Check radial mossy drainage runnels at 5 angles: W, NW, NE, E, and S overflow
      const runnelAngles = [
        -Math.PI * 0.98,
        -Math.PI * 0.72,
        -Math.PI * 0.28,
        0.02,
        Math.PI * 0.5,
      ];
      for (const ra of runnelAngles) {
        let diff = Math.abs(angle - ra);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        const arcW = dist > 0 ? diff * dist : 99;
        if (arcW <= 1.35 && dist >= INNER_SHAFT_R + 1.5 && dist <= 57) {
          isRunnel = true;
          break;
        }
      }

      // South ceremonial entry stairs descending toward the wellhead rim
      if (dz > 22 && Math.abs(dx) <= 13) {
        // Steps descend from z = 123 (y = 30) down to z = 88 (y = 22)
        if (z <= 92) {
          topY = RIM_VY;
        } else if (z <= 100) {
          topY = RIM_VY + 2;
        } else if (z <= 108) {
          topY = RIM_VY + 4;
        } else if (z <= 116) {
          topY = RIM_VY + 6;
        } else {
          topY = RIM_VY + 8;
        }
        isCopedLimestone = true;
        // Center south overflow drainage groove
        if (Math.abs(dx) <= 1.5 && z >= 86 && z <= 102) {
          isRunnel = true;
        }
      } else if (dz > 22 && Math.abs(dx) > 13 && Math.abs(dx) <= 18 && z <= 124) {
        // Flanking stepped stone cheek-walls along south entry
        if (z <= 96) topY = RIM_VY + 6;
        else if (z <= 110) topY = RIM_VY + 9;
        else topY = RIM_VY + 12;
        isCopedLimestone = true;
        isRunnel = false;
      } else {
        // Semicircular tiered basalt-and-limestone amphitheater steps around N/W/E
        if (dist < 34.5) {
          topY = RIM_VY; // Tier 1: inner wellhead landing
          isCopedLimestone = true;
        } else if (dist < 42.5) {
          topY = RIM_VY + 5; // Tier 2 (27)
          isCopedLimestone = true;
        } else if (dist < 49.5) {
          topY = RIM_VY + 10; // Tier 3 (32)
          isCopedLimestone = true;
        } else if (dist < 55.5) {
          topY = RIM_VY + 15; // Tier 4 (37)
          isCopedLimestone = true;
        } else {
          topY = RIM_VY + 20; // Tier 5 (42): upper bastion terrace
          // Broken weathered parapet arc along the outer northern perimeter
          if (dist >= 58.2 && dz < 16) {
            const merlon = Math.sin(angle * 11) > -0.25;
            topY = merlon ? RIM_VY + 25 : RIM_VY + 21;
          }
        }

        // Taper outer southern flanks smoothly down near z > 90 outside cheek-walls
        if (dz > 24 && Math.abs(dx) > 18) {
          const southDrop = Math.floor((dz - 24) * 0.35);
          topY = Math.max(10, topY - southDrop);
        }
      }

      // Erosion chips on outer rim and occasional cracked tread edges
      const hCell = hash2(x, z);
      if (dist > maxR - 2.2 && !inSouthApproach) {
        topY = Math.max(4, topY - Math.floor(hCell * 6) - 2);
      } else if (isRunnel) {
        topY = Math.max(RIM_VY - 2, topY - 2);
      } else if (hCell > 0.965 && dist > INNER_SHAFT_R + 3) {
        topY = Math.max(FLOOR_VY + 2, topY - 1);
      }

      // Fill column from y = 0 up to topY (solid grounding at y = 0)
      for (let y = 0; y <= topY; y++) {
        const isInnerWall = dist < INNER_SHAFT_R + 2.4;
        const isWetZone = isInnerWall && y <= FILL_LEVEL_VY + 2;
        let col;

        if (y === topY) {
          if (isRunnel) {
            col = hCell < 0.48 ? pickMoss(x, y, z) : PAL.basaltWet;
          } else if (isInnerWall && dist < INNER_SHAFT_R + 2.1) {
            // Dressed limestone wellhead coping stones with radial mortar joints
            const radialJoint = Math.abs(Math.sin(angle * 16)) < 0.08;
            col = radialJoint ? PAL.basaltDeep : pickLimestone(x, y, z);
          } else if (isCopedLimestone) {
            const flagNoise = hash2(Math.floor(x / 6), Math.floor(z / 6));
            const flagJoint = flagNoise > 0.84 && hCell < 0.65;
            if (flagJoint && hCell < 0.28) col = pickMoss(x, y, z);
            else if (flagJoint) col = PAL.basaltDeep;
            else col = pickLimestone(x, y, z);
          } else {
            col = hCell < 0.22 ? pickMoss(x, y, z) : pickBasalt(x, y, z, false);
          }
        } else if (y === topY - 1 && isCopedLimestone && !isRunnel) {
          col = pickLimestone(x, y, z);
        } else if (isWetZone) {
          col = pickBasalt(x, y, z, true);
        } else {
          // Layered subterranean basalt and limestone courses
          const band = hash3(0, y >> 2, 0) > 0.62;
          col = band ? PAL.basaltLight : pickBasalt(x, y, z, false);
        }

        g.set(x, y, z, col, isCopedLimestone && y >= topY - 1 && !isRunnel ? 'ashlar' : 'stone');
      }

      // Mossy tufts along runnel banks and lower stair crevices
      if (isRunnel && hCell < 0.35 && topY + 1 < DIM_Y) {
        setSafe(g, x, topY + 1, z, pickMoss(x, topY + 1, z), 'foliage');
      }
    }
  }

  // Carve clean south overflow spillway notch into inner wellhead coping
  for (let z = CZ + 22; z <= CZ + 36; z++) {
    for (let x = CX - 2; x <= CX + 2; x++) {
      g.clearBox(x, RIM_VY - 2, z, x, RIM_VY + 2, z);
      setSafe(g, x, RIM_VY - 3, z, PAL.basaltWet, 'stone');
    }
  }
}

/**
 * Build a forged-iron chain stanchion post at (px, baseY, pz).
 */
function buildStanchion(g, px, baseY, pz, height = 14) {
  // Base flange plate
  boxSafe(g, px - 1, baseY, pz - 1, px + 1, baseY + 1, pz + 1, PAL.ironDark, 'metal');
  // Tapered wrought-iron shaft
  for (let dy = 2; dy <= height; dy++) {
    const h = hash3(px, baseY + dy, pz);
    const col = h > 0.72 ? PAL.ironRust : h > 0.36 ? PAL.ironMid : PAL.ironDark;
    setSafe(g, px, baseY + dy, pz, col, 'metal');
    if (dy <= 4) {
      setSafe(g, px - 1, baseY + dy, pz, PAL.ironDark, 'metal');
      setSafe(g, px + 1, baseY + dy, pz, PAL.ironDark, 'metal');
    }
  }
  // Ringed finial head
  boxSafe(g, px - 1, baseY + height - 2, pz - 1, px + 1, baseY + height - 1, pz + 1, PAL.ironMid, 'metal');
  setSafe(g, px, baseY + height + 1, pz, PAL.ironHighlight, 'metal');
}

/**
 * Drape a sagging catenary wrought-iron chain between two stanchion heads.
 */
function buildCatenaryChain(g, a, b, sag = 4.2) {
  const steps = Math.max(12, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) * 1.5));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(a[0] + (b[0] - a[0]) * t);
    const z = Math.round(a[2] + (b[2] - a[2]) * t);
    const droop = 4 * t * (1 - t) * sag;
    const y = Math.round(a[1] + (b[1] - a[1]) * t - droop);
    const h = hash2(x + i, z - i);
    const col = h > 0.68 ? PAL.ironRust : h > 0.34 ? PAL.ironMid : PAL.ironDark;
    setSafe(g, x, y, z, col, 'metal');
  }
}

/**
 * Build a weathered carved rune milestone obelisk on the upper terrace.
 */
function buildRuneMilestone(g, cx, baseY, cz, height = 28) {
  // Stepped mossy plinth
  boxSafe(g, cx - 4, baseY, cz - 4, cx + 4, baseY + 2, cz + 4, PAL.basaltMid, 'stone');
  boxSafe(g, cx - 3, baseY + 3, cz - 3, cx + 3, baseY + 5, cz + 3, PAL.limestoneDark, 'ashlar');

  // Tapered weathered monolith shaft
  for (let dy = 6; dy <= height; dy++) {
    const t = (dy - 6) / Math.max(1, height - 6);
    const hw = t > 0.78 ? 1 : 2;
    const hd = t > 0.85 ? 1 : 2;
    for (let ox = -hw; ox <= hw; ox++) {
      for (let oz = -hd; oz <= hd; oz++) {
        // Eroded diagonal crown chip near the top
        if (dy > height - 4 && ox === hw && oz === hd) continue;
        let col = hash3(cx + ox, baseY + (dy >> 1), cz + oz) > 0.6 ? pickLimestone(cx + ox, baseY + dy, cz + oz) : pickBasalt(cx + ox, baseY + dy, cz + oz, false);
        // Mossy cap ledges
        let mat = 'stone';
        if (dy === 6 && Math.abs(ox) === hw && hash2(cx + ox, cz + oz) < 0.55) {
          col = pickMoss(cx + ox, baseY + dy, cz + oz);
          mat = 'foliage';
        }
        setSafe(g, cx + ox, baseY + dy, cz + oz, col, mat);
      }
    }

    // Carved rune glyph strip on front (+z) and back (-z) faces
    if (dy >= 9 && dy <= height - 5) {
      const glyphWave = Math.sin(dy * 1.45);
      const isRuneLine = glyphWave > 0.3;
      if (isRuneLine) {
        const isBrightGlyph = glyphWave > 0.78;
        const glyphCol = isBrightGlyph ? PAL.runeGlow : PAL.runeCarve;
        const mat = isBrightGlyph ? 'emissive_glass' : 'stone';
        setSafe(g, cx, baseY + dy, cz + hd, glyphCol, mat);
        if (isBrightGlyph) {
          setSafe(g, cx - 1, baseY + dy, cz + hd, PAL.runeCarve, 'stone');
          setSafe(g, cx + 1, baseY + dy, cz + hd, PAL.runeCarve, 'stone');
        }
        setSafe(g, cx, baseY + dy, cz - hd, PAL.runeCarve, 'stone');
      }
    }
  }
}

/**
 * Build a warm expedition guide-lantern bollard with `emissive_glass` core.
 */
function buildLanternBollard(g, cx, baseY, cz) {
  // Carved basalt bollard pedestal
  boxSafe(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 2, cz + 2, PAL.basaltMid, 'stone');
  boxSafe(g, cx - 1, baseY + 3, cz - 1, cx + 1, baseY + 10, cz + 1, PAL.limestoneMid, 'ashlar');
  boxSafe(g, cx - 2, baseY + 11, cz - 2, cx + 2, baseY + 12, cz + 2, PAL.ironDark, 'metal');

  // Forged iron lantern corner posts
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    boxSafe(g, cx + ox, baseY + 13, cz + oz, cx + ox, baseY + 18, cz + oz, PAL.ironMid, 'metal');
  }

  // Warm expedition lantern glass core (`emissive_glass`)
  boxSafe(g, cx - 1, baseY + 13, cz - 1, cx + 1, baseY + 18, cz + 1, PAL.lanternWarm, 'emissive_glass');
  boxSafe(g, cx, baseY + 14, cz, cx, baseY + 17, cz, PAL.lanternCore, 'emissive_glass');
  setSafe(g, cx - 1, baseY + 13, cz, PAL.lanternRim, 'emissive_glass');
  setSafe(g, cx + 1, baseY + 13, cz, PAL.lanternRim, 'emissive_glass');

  // Pitched wrought-iron rain hood & finial
  boxSafe(g, cx - 2, baseY + 19, cz - 2, cx + 2, baseY + 19, cz + 2, PAL.ironDark, 'metal');
  boxSafe(g, cx - 1, baseY + 20, cz - 1, cx + 1, baseY + 21, cz + 1, PAL.ironMid, 'metal');
  setSafe(g, cx, baseY + 22, cz, PAL.ironHighlight, 'metal');
}

/**
 * Scatter mossy rubble stones and subterranean lichen tufts on ledges.
 */
function buildMossAndRubble(g) {
  const rubbleSpots = [
    [22, 33, 44],
    [106, 33, 46],
    [30, 28, 86],
    [98, 28, 84],
    [52, 43, 12],
    [76, 43, 14],
    [14, 43, 62],
    [114, 43, 66],
  ];
  for (const [rx, ry, rz] of rubbleSpots) {
    boxSafe(g, rx - 1, ry, rz - 1, rx + 1, ry + 1, rz + 1, PAL.limestoneDark, 'stone');
    setSafe(g, rx, ry + 2, rz, PAL.mossMid, 'foliage');
    setSafe(g, rx + 2, ry, rz, PAL.basaltLight, 'stone');
    setSafe(g, rx - 2, ry, rz + 1, PAL.lichenPale, 'foliage');
  }
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // 1. Eroded semicircular stepped basalt-and-limestone wellhead & south entry stairs
  buildSteppedWellheadBase(g);

  // 2. Worn iron chain stanchions & catenary iron chains around the inner wellhead landing
  const stanchionAngles = [
    Math.PI * 0.72,
    Math.PI * 0.94,
    -Math.PI * 0.82,
    -Math.PI * 0.58,
    -Math.PI * 0.34,
    -Math.PI * 0.08,
    Math.PI * 0.16,
    Math.PI * 0.28,
  ];
  const STANCHION_R = 30.5;
  const stanchionHeads = [];
  for (const ang of stanchionAngles) {
    const px = Math.round(CX + Math.cos(ang) * STANCHION_R);
    const pz = Math.round(CZ + Math.sin(ang) * STANCHION_R);
    buildStanchion(g, px, RIM_VY + 1, pz, 13);
    stanchionHeads.push([px, RIM_VY + 12, pz]);
  }
  for (let i = 0; i < stanchionHeads.length - 1; i++) {
    buildCatenaryChain(g, stanchionHeads[i], stanchionHeads[i + 1], 3.8);
  }

  // 3. Weathered carved rune milestone markers on the upper semicircular bastion
  buildRuneMilestone(g, CX, 42, 10, 29); // North central tall milestone (top y = 71)
  buildRuneMilestone(g, 20, 42, 26, 25); // North-west milestone
  buildRuneMilestone(g, 108, 42, 26, 24); // North-east milestone

  // 4. Four warm expedition guide-lantern bollards (`emissive_glass`)
  buildLanternBollard(g, CX - 16, RIM_VY + 10, 114); // South-west entry cheek-wall
  buildLanternBollard(g, CX + 16, RIM_VY + 10, 114); // South-east entry cheek-wall
  buildLanternBollard(g, 26, RIM_VY + 6, CZ + 2); // West mid-terrace
  buildLanternBollard(g, 102, RIM_VY + 6, CZ + 2); // East mid-terrace

  // 5. Mossy rubble & subterranean lichen details
  buildMossAndRubble(g);

  // 6. Strict zero-baked-fluid enforcement inside the recessed catchment well-pool cavity
  g.clearBox(
    WELL_POOL_CAVITY.boundsVoxels.x0,
    WELL_POOL_CAVITY.boundsVoxels.y0,
    WELL_POOL_CAVITY.boundsVoxels.z0,
    WELL_POOL_CAVITY.boundsVoxels.x1,
    WELL_POOL_CAVITY.boundsVoxels.y1,
    WELL_POOL_CAVITY.boundsVoxels.z1
  );

  // Keep reference to paint import active per VoxelV3SurfaceCraft contract
  void paint;

  const kineticParts = Object.freeze([]);

  return finish(entryId, g, ctx, {
    entryId,
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  interactionSockets,
  atmosphereProfile,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
};
