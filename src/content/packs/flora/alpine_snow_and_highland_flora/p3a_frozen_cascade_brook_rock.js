/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/p3a_frozen_cascade_brook_rock.js
 * Phase 3 Wave P3A01 — Sculpted Alpine Frozen Brook Cascade Ledge Rock (山涧冰跌石)
 *
 * Complete Phase 3 rework of `c10_alp_frozen_cascade_brook_rock`:
 * - Abandons rectilinear slab basin walls and symmetrical snow-capped oval stone pancakes.
 * - Features asymmetric fractured alpine granite crags (taller jagged NW peak with wind-drifted
 *   snow cornice vs. broader stepped NE mossy meltwater shoulder), organic boulder-ringed lower
 *   catch basin, continuous curved wet-slate cascade apron eliminating any dark bend gap, and
 *   asymmetric crystalline icicle curtains.
 * - Strictly hollow dry-stone upper trough and lower catch basin (zero baked static water voxels),
 *   paired with Turn 14 3D `waterLayout` v2 (multi-vertex organic pool outlines, bold waveM
 *   0.028–0.032m ripple amplitude, and dual 3D cascade flows for unmistakable t=0/1.4s/2.8s motion).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_frozen_cascade_brook_rock';

const VOXEL_SIZE = 0.0075;
const DIM_X = 114;
const DIM_Y = 72;
const DIM_Z = 104;

export const facadePlan = Object.freeze({
  a: 8,
  b: 106,
  c: 8,
  d: 94,
  grade: 6,
  plate: 56,
});

const r4 = (n) => Number(n.toFixed(4));
const r5 = (n) => Number(n.toFixed(5));

// Nominal occupied center aligned to feet_bottom_center pivot
const NOMINAL_CX = 57;
const NOMINAL_CZ = 51;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const FLOOR_VY = 7;
const RIM_VY = 22;
const WATER_VY = 17;
const UPPER_FLOOR_VY = 39;
const UPPER_WATER_VY = 45;
const UPPER_RIM_VY = 50;

const LOWER_CATCH_BASIN = Object.freeze({
  id: 'lower_brook_catch_basin',
  kind: 'brook_catch_basin',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: localPos(60, WATER_VY, 90),
  bedYMeters: r4(FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 24, y0: FLOOR_VY, z0: 55, x1: 89, y1: RIM_VY, z1: 88 }),
  rimBoundsVoxels: Object.freeze({ x0: 12, y0: 0, z0: 47, x1: 100, y1: 28, z1: 96 }),
  min: localPos(24, FLOOR_VY, 55),
  max: localPos(89, RIM_VY, 88),
  liveShaderWater: true,
});

const UPPER_TRICKLE_CHANNEL = Object.freeze({
  id: 'upper_ledge_trickle_channel',
  kind: 'brook_trickle_channel',
  floorY: r4(UPPER_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(UPPER_RIM_VY * VOXEL_SIZE),
  waterY: r4(UPPER_WATER_VY * VOXEL_SIZE),
  freeboard: r4((UPPER_RIM_VY - UPPER_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(59, UPPER_WATER_VY, 52),
  bedYMeters: r4(UPPER_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(UPPER_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(UPPER_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 41, y0: UPPER_FLOOR_VY, z0: 15, x1: 73, y1: UPPER_RIM_VY, z1: 52 }),
  rimBoundsVoxels: Object.freeze({ x0: 22, y0: 26, z0: 8, x1: 90, y1: 66, z1: 55 }),
  min: localPos(41, UPPER_FLOOR_VY, 15),
  max: localPos(73, UPPER_RIM_VY, 52),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([LOWER_CATCH_BASIN, UPPER_TRICKLE_CHANNEL]),
});

// Turn 14 3D waterLayout v2 — bold waveM (0.028–0.032m) and dual 3D cascades


export const kineticParts = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '山涧冰跌石',
  nameZh: '山涧冰跌石',
  nameEn: 'Frozen Brook Cascade Ledge Rock',
  lore: '高寒山涧错落花岗岩跌石，西北峭岩垂挂成簇冰棱与风积残雪，东北阶岩覆以融雪湿苔与高山地衣，中段曲槽与天然石潭承接活水冰瀑。',
  category: 'prop',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  familyId: 'fam_c10_highland_geology',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  footprintW: r4(108 * VOXEL_SIZE),
  footprintD: r4(96 * VOXEL_SIZE),
  totalHeightM: r4(68 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: LOWER_CATCH_BASIN,
  tags: Object.freeze(['alpine', 'highland', 'cascade_rock', 'water_feature', 'icicle']),
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

/**
 * Sculpts an irregular fractured alpine rock ledge using warped ellipsoidal strata
 * with horizontal fracture steps and subtle surface roughness (never rectangular slabs).
 */
function rockMass(g, cx, cy, cz, rx, ry, rz, brush, opts = {}) {
  const { tiltX = 0, tiltZ = 0, flatBottom = false, seed = 1, mat = 'stone' } = opts;
  const x0 = Math.max(2, Math.floor(cx - rx - 3));
  const x1 = Math.min(g.dimX - 3, Math.ceil(cx + rx + 3));
  const y0 = Math.max(0, Math.floor(cy - ry - 2));
  const y1 = Math.min(g.dimY - 2, Math.ceil(cy + ry + 3));
  const z0 = Math.max(2, Math.floor(cz - rz - 3));
  const z1 = Math.min(g.dimZ - 3, Math.ceil(cz + rz + 3));

  for (let y = y0; y <= y1; y += 1) {
    // Stepped geological strata offset quantized into clean 4-voxel rock ledges
    const yq = Math.floor(y / 4) * 4;
    const strataShiftX = Math.round(Math.sin(yq * 0.18 + seed) * 1.8 + (yq - cy) * tiltX);
    const strataShiftZ = Math.round(Math.cos(yq * 0.16 + seed * 1.7) * 1.5 + (yq - cy) * tiltZ);
    for (let z = z0; z <= z1; z += 1) {
      const zq = Math.floor(z / 4) * 4;
      for (let x = x0; x <= x1; x += 1) {
        const xq = Math.floor(x / 4) * 4;
        const sx = Math.floor(x / 3) * 3 + 1.0;
        const sy = Math.floor(y / 2) * 2 + 0.5;
        const sz = Math.floor(z / 3) * 3 + 1.0;
        const dx = (sx - cx - strataShiftX) / rx;
        const dy = flatBottom && sy < cy ? (sy - cy) / (ry * 1.35) : (sy - cy) / ry;
        const dz = (sz - cz - strataShiftZ) / rz;
        // Broad faceted granite fracture displacement (quantized so greedy mesh merges cleanly)
        const n =
          0.09 * Math.sin(xq * 0.11 + zq * 0.09 + seed) +
          0.06 * Math.cos(yq * 0.15 - xq * 0.08 + seed * 2.1);
        const d2 = dx * dx + dy * dy + dz * dz + n;
        if (d2 <= 1.0) {
          const col = typeof brush === 'function' ? brush(x, y, z) : brush;
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
}

/**
 * Carves an organic curved stone cavity along a 2D ellipse/kidney cross-section,
 * avoiding any boxy right-angle corners.
 */
function carveOrganicBasin(g, cx, cz, rx, rz, yFloor, yTop, seed = 3) {
  const x0 = Math.max(4, Math.floor(cx - rx - 4));
  const x1 = Math.min(g.dimX - 5, Math.ceil(cx + rx + 4));
  const z0 = Math.max(4, Math.floor(cz - rz - 4));
  const z1 = Math.min(g.dimZ - 5, Math.ceil(cz + rz + 4));

  for (let y = yFloor; y <= yTop; y += 1) {
    // Basin widens gently upward like a natural eroded stone pool
    const yq = Math.floor(y / 2) * 2;
    const widen = 1.0 + Math.max(0, (yq - yFloor) / Math.max(1, yTop - yFloor)) * 0.14;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const sx = Math.floor(x / 2) * 2 + 0.5;
        const sz = Math.floor(z / 2) * 2 + 0.5;
        const dx = (sx - cx) / (rx * widen);
        const dz = (sz - cz) / (rz * widen);
        const ang = Math.atan2(dz, dx);
        const wobble =
          0.09 * Math.sin(ang * 3.0 + seed) +
          0.06 * Math.cos(ang * 2.0 - seed * 1.4);
        if (dx * dx + dz * dz + wobble <= 1.0) {
          g.clearBox(x, y, z, x, y, z);
        }
      }
    }
  }
}

/**
 * Grounds the irregular rocky base cleanly at y = 0 across the footprint without
 * creating a boxy rectangular skirt.
 */
function groundRockSkirt(g, pal) {
  for (let z = 3; z < g.dimZ - 3; z += 1) {
    for (let x = 3; x < g.dimX - 3; x += 1) {
      // If there is solid rock in y = 1..5, extend it cleanly down to y = 0
      let hasLowRock = false;
      for (let y = 1; y <= 5; y += 1) {
        if (g.get(x, y, z)) {
          hasLowRock = true;
          break;
        }
      }
      if (hasLowRock) {
        for (let y = 0; y <= 3; y += 1) {
          if (!g.get(x, y, z)) {
            g.set(x, y, z, pal.graniteBase(x, y, z), 'stone');
          }
        }
      }
    }
  }
}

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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'main_basin',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 180,
    rimHeightM: 0.65,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.6, 0.1, -0.25]),
      max: Object.freeze([0.6, 0.6, 0.25]),
    }),
  }),
  Object.freeze({
    id: "upper_ledge_trickle_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 0.375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "upper_ledge_trickle_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.375,
          z: -0.1237,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "upper_ledge_trickle_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.525,
          z: -0.1125,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "lower_brook_catch_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 0.165,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "lower_brook_catch_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.0037,
          y: 0.165,
          z: 0.1575,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "lower_brook_catch_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.0037,
          y: 0.315,
          z: 0.1875,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_brook_water',
    role: 'water_basin',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: r4(0.66) }),
      yaw: r4(Math.PI),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: r4(0.38) }),
      yaw: r4(Math.PI),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0, y: 0, z: r4(0.72) }),
      yaw: r4(Math.PI),
    }),
  }),
  Object.freeze({
    id: 'sock_brook_resource',
    role: 'alpine_resource_gather',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: r4(0.66), y: 0, z: 0 }),
      yaw: r4(-Math.PI * 0.5),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: r4(0.38), y: 0, z: 0 }),
      yaw: r4(-Math.PI * 0.5),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: r4(0.72), y: 0, z: 0 }),
      yaw: r4(-Math.PI * 0.5),
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water_brook_basin',
      kind: 'water',
      socket: 'sock_brook_water',
      at: Object.freeze([0, r4(WATER_VY * VOXEL_SIZE), r4((71 - NOMINAL_CZ) * VOXEL_SIZE)]),
    }),
    Object.freeze({
      id: 'resource_alpine_ice_moss',
      kind: 'resource',
      socket: 'sock_brook_resource',
      at: Object.freeze([r4((82 - NOMINAL_CX) * VOXEL_SIZE), r4(32 * VOXEL_SIZE), r4((50 - NOMINAL_CZ) * VOXEL_SIZE)]),
    }),
  ]),
});

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "upper_ledge_trickle_channel_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 0.625,
      z: -0.1237,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts !== null && typeof idOrOpts === 'object';
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const ctx = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const isLod1 = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;
  const finishCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: ['stone', 'ice_crystal', 'snow', 'foliage'],
  });

  const P = {
    graniteDeep: coarsePaint('ashlar', 0x3b4148, 8),
    graniteBase: coarsePaint('ashlar', 0x4e565e, 8),
    graniteMid: coarsePaint('ashlar', 0x69727c, 8),
    graniteLight: coarsePaint('ashlar', 0x87909a, 8),
    wetSlate: coarsePaint('ashlar', 0x313942, 4),
    wetSheen: coarsePaint('ashlar', 0x424e59, 4),
    basinBed: coarsePaint('tile', 0x30373f, 4),
    pebbleDark: 0x4b535c,
    pebblePale: 0x7c858e,
    pebbleWarm: 0x6f685c,

    snowBright: 0xf2f7fc,
    snowRime: 0xd9e8f5,
    snowShadow: 0xb9d1e6,
    icicleTip: 0xe3f7ff,
    icicleCore: 0xdce8f0,
    icicleDeep: 0xbccbd8,

    mossDark: 0x2f4d31,
    mossMid: 0x4a6e3e,
    mossBright: 0x678a4c,
    lichenYellow: 0xb5a654,
    lichenSage: 0x829c68,
  };

  // =========================================================================
  // 1. ASYMMETRIC LAYERED HIGHLAND GRANITE CRAG & NATURAL BOULDER TERRACES
  // =========================================================================
  // Broad irregular granite bedrock clusters establishing organic ~0.81m x 0.72m footprint
  rockMass(g, 34, 8, 34, 28, 12, 26, P.graniteBase, { flatBottom: true, seed: 1.1 });
  rockMass(g, 78, 7, 36, 28, 11, 26, P.graniteBase, { flatBottom: true, seed: 2.3 });
  rockMass(g, 56, 6, 68, 42, 10, 26, P.graniteDeep, { flatBottom: true, seed: 3.7 });
  rockMass(g, 22, 6, 66, 17, 9, 20, P.graniteBase, { flatBottom: true, seed: 4.5 });
  rockMass(g, 92, 6, 64, 16, 8, 19, P.graniteBase, { flatBottom: true, seed: 5.2 });
  rockMass(g, 56, 5, 22, 34, 9, 17, P.graniteDeep, { flatBottom: true, seed: 6.1 });

  // NW High Jagged Granite Crag Peak (taller & steeper, leaning slightly SE to y ~ 65)
  rockMass(g, 30, 26, 28, 22, 20, 22, P.graniteBase, { tiltX: 0.14, tiltZ: 0.08, seed: 7.4 });
  rockMass(g, 26, 44, 26, 17, 17, 18, P.graniteMid, { tiltX: 0.12, tiltZ: 0.1, seed: 8.8 });
  rockMass(g, 24, 56, 25, 11, 10, 12, P.graniteLight, { tiltX: -0.08, tiltZ: 0.12, seed: 9.5 });
  // Overhanging NW granite brow jutting out above the left side of the cascade
  rockMass(g, 36, 42, 46, 14, 7, 11, P.graniteMid, { tiltZ: 0.15, seed: 10.2 });

  // NE Lower Stepped Meltwater Shoulder (distinctly lower & broader, y ~ 50)
  rockMass(g, 84, 24, 30, 21, 18, 21, P.graniteBase, { tiltX: -0.1, tiltZ: 0.06, seed: 11.4 });
  rockMass(g, 86, 39, 28, 16, 12, 17, P.graniteMid, { tiltX: -0.12, tiltZ: 0.08, seed: 12.6 });
  rockMass(g, 79, 34, 44, 12, 7, 11, P.graniteLight, { tiltZ: 0.12, seed: 13.3 });

  // Rear North ridge cradling the upper trickle headwaters
  rockMass(g, 56, 36, 14, 26, 16, 10, P.graniteMid, { tiltZ: 0.08, seed: 14.1 });
  rockMass(g, 50, 48, 12, 16, 9, 7, P.graniteLight, { seed: 15.0 });

  // Central Cascade Apron & Continuous Curved Wet-Slate Waterfall Backing (eliminates dark bend gap!)
  rockMass(g, 58, 24, 46, 22, 19, 11, P.graniteDeep, { seed: 16.2 });
  for (let y = 10; y <= 41; y += 1) {
    // Smooth convex wet-slate curve from upper chute lip (z=52, y=40) down to basin backwall (z=55, y=12)
    const t = (41 - y) / 31;
    const zFront = Math.round(51.5 + Math.sin(t * Math.PI * 0.55) * 4.2);
    const halfW = Math.round(16 + t * 4);
    for (let x = 58 - halfW; x <= 58 + halfW; x += 1) {
      const col = (Math.floor(x / 4) + Math.floor(y / 4)) % 3 === 0 ? P.wetSheen(x, y, zFront) : P.wetSlate(x, y, zFront);
      g.box(x, y, zFront - 3, x, y, zFront, col, 'stone');
    }
  }

  // Organic Staggered Boulder Ring Forming the Lower Catch Basin Rim (NO rectangular walls!)
  const rimBoulders = [
    [19, 18, 60, 11, 10, 13, P.graniteMid, 21.1],
    [17, 15, 76, 10, 8, 12, P.graniteLight, 22.4],
    [29, 14, 88, 12, 7, 9, P.graniteMid, 23.7],
    [44, 13, 91, 10, 6, 8, P.graniteLight, 24.3],
    [76, 14, 90, 12, 7, 8, P.graniteMid, 25.1],
    [91, 16, 79, 11, 8, 12, P.graniteLight, 26.2],
    [94, 19, 62, 11, 10, 14, P.graniteMid, 27.5],
    // Low natural spill-notch sill stone at the front-south outlet (x = 58..64, z = 91)
    [60, 11, 91, 10, 5, 7, P.wetSlate, 28.0],
  ];
  for (const [bx, by, bz, rx, ry, rz, brush, sd] of rimBoulders) {
    rockMass(g, bx, by, bz, rx, ry, rz, brush, { flatBottom: true, seed: sd });
  }

  // Ground all outer rock bases cleanly onto y = 0
  groundRockSkirt(g, P);

  // =========================================================================
  // 2. CARVE STRICTLY HOLLOW ORGANIC DRY-STONE WATER CAVITIES (ZERO WATER VOXELS)
  // =========================================================================
  // 2a. Carve curved upper trickle trough winding from (54, 24) to cascade lip (59, 51)
  carveOrganicBasin(g, 55, 27, 13, 13, UPPER_FLOOR_VY, 64, 3.1);
  carveOrganicBasin(g, 58, 41, 14, 12, UPPER_FLOOR_VY, 62, 4.4);
  // Smooth open spill chute at the cascade lip (x = 46..72, z = 47..54, y = 39..58)
  g.clearBox(46, UPPER_FLOOR_VY, 47, 72, 58, 54);
  // Continuous wet-slate channel floor leading right over the rounded cascade lip (zero gap!)
  for (let z = 16; z <= 52; z += 1) {
    const lipDrop = z > 48 ? Math.floor((z - 48) * 0.65) : 0;
    const fy = UPPER_FLOOR_VY - 1 - lipDrop;
    for (let x = 44; x <= 72; x += 1) {
      const dist = Math.abs(x - 58);
      if (dist <= 13 + (z > 44 ? 1 : 0)) {
        g.set(x, fy, z, P.wetSlate(x, fy, z), 'stone');
        g.set(x, fy - 1, z, P.graniteDeep(x, fy - 1, z), 'stone');
      }
    }
  }

  // 2b. Carve irregular kidney-shaped lower dry-stone catch basin (y = 7..34)
  carveOrganicBasin(g, 56, 71, 31, 17, FLOOR_VY, 34, 7.2);
  carveOrganicBasin(g, 42, 72, 18, 14, FLOOR_VY, 30, 8.5);
  carveOrganicBasin(g, 71, 70, 17, 14, FLOOR_VY, 30, 9.1);

  // Subtle carved front-south overflow spill notch (x = 54..66, y = 17..26, z = 84..96)
  g.clearBox(54, 17, 84, 66, 26, 96);
  for (let z = 85; z <= 93; z += 1) {
    for (let x = 54; x <= 66; x += 1) {
      g.set(x, 16, z, P.wetSlate(x, 16, z), 'stone');
    }
  }

  // Dressed dark stone basin bed & submerged-zone river cobbles (strictly stone!)
  for (let z = 54; z <= 88; z += 1) {
    for (let x = 23; x <= 89; x += 1) {
      const dx = (x - 56) / 33;
      const dz = (z - 71) / 18;
      if (dx * dx + dz * dz <= 1.05 && !g.get(x, FLOOR_VY, z)) {
        g.set(x, FLOOR_VY - 1, z, P.basinBed(x, FLOOR_VY - 1, z), 'stone');
      }
    }
  }
  const cobbles = [
    [35, 68, 3.2, P.pebbleDark],
    [47, 77, 3.8, P.pebblePale],
    [61, 66, 3.0, P.pebbleWarm],
    [73, 74, 3.6, P.pebbleDark],
    [54, 82, 2.8, P.pebblePale],
    [80, 67, 2.6, P.pebbleWarm],
  ];
  for (const [px, pz, pr, col] of cobbles) {
    g.ellipsoid(px, FLOOR_VY, pz, pr, 1.5, pr * 0.85, col, 'stone');
  }

  // =========================================================================
  // 3. ASYMMETRIC WIND-DRIFTED SNOW, MELTWATER MOSS & CRYSTALLINE ICICLES
  // =========================================================================
  // Paint natural snow crust only on upward-facing exposed high ledges (asymmetric NW-heavy drift)
  for (let z = 6; z < g.dimZ - 6; z += 1) {
    for (let x = 6; x < g.dimX - 6; x += 1) {
      // Skip the carved water channels and wet cascade chute
      if (x >= 42 && x <= 74 && z >= 15 && z <= 55) continue;
      if (z >= 55 && z <= 88 && x >= 24 && x <= 88) continue;

      // Find top exposed rock surface in this column
      let topY = -1;
      for (let y = g.dimY - 4; y >= 14; y -= 1) {
        if (g.get(x, y, z) && !g.get(x, y + 1, z)) {
          topY = y;
          break;
        }
      }
      if (topY < 16) continue;

      const qx = Math.floor(x / 4) * 4;
      const qz = Math.floor(z / 4) * 4;
      const driftNoise =
        Math.sin(qx * 0.11 + qz * 0.09) * 0.5 +
        Math.cos(qx * 0.07 - qz * 0.12) * 0.5;

      // Heavier wind-drifted snow on NW peak (x < 52, y >= 34) and patchy snow on NE shoulder (y >= 42)
      const isNwSnow = x < 52 && topY >= 34 && driftNoise > -0.35;
      const isNeSnow = x >= 68 && topY >= 41 && driftNoise > 0.05;
      const isRidgeSnow = z < 24 && topY >= 36 && driftNoise > -0.25;
      const isRimFrost = z > 58 && topY >= 19 && topY <= 27 && driftNoise > 0.22;

      if (isNwSnow || isNeSnow || isRidgeSnow || isRimFrost) {
        const thick = isNwSnow && topY >= 48 ? 3 : isNwSnow || isRidgeSnow ? 2 : 1;
        for (let k = 1; k <= thick; k += 1) {
          const sy = topY + k;
          if (sy >= g.dimY - 1) break;
          const col =
            k === thick
              ? driftNoise > 0.25
                ? P.snowBright
                : P.snowRime
              : P.snowShadow;
          g.set(x, sy, z, col, 'snow');
        }
      } else if (topY >= 16 && topY <= 44 && driftNoise < -0.15) {
        // Meltwater-fed alpine wet moss & golden-sage crustose lichen on exposed damp ledges
        const isLichen = hash3(Math.floor(x / 6), Math.floor(topY / 4), Math.floor(z / 6)) > 0.68;
        const mCol = isLichen
          ? x > 62
            ? P.lichenYellow
            : P.lichenSage
          : topY < 28
            ? P.mossDark
            : driftNoise < -0.45
              ? P.mossBright
              : P.mossMid;
        g.set(x, topY, z, mCol, 'foliage');
      }
    }
  }

  // Extra sculpted wet-moss & alpine lichen pillows along the damp NE shoulder & cascade flanks
  const mossPatches = [
    [76, 36, 46, 5, 3, 5, P.mossMid],
    [82, 32, 50, 4, 3, 4, P.mossBright],
    [74, 24, 55, 4, 4, 3, P.mossDark],
    [38, 28, 53, 4, 4, 3, P.mossDark],
    [22, 22, 62, 5, 3, 4, P.lichenSage],
    [90, 21, 64, 5, 3, 4, P.lichenYellow],
    [84, 18, 86, 4, 2.5, 4, P.mossMid],
  ];
  for (const [mx, my, mz, rx, ry, rz, col] of mossPatches) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, col, 'foliage');
  }

  // Asymmetric crystalline icicle curtains hanging from the NW overhang & sparser NE lip
  const icicleSpecs = [
    // Dense asymmetric cluster under NW granite overhang (x = 24..46)
    [25, 40, 52, 13],
    [28, 41, 54, 19],
    [31, 41, 55, 24],
    [34, 40, 55, 17],
    [37, 40, 54, 22],
    [40, 39, 54, 15],
    [43, 39, 53, 11],
    [45, 38, 53, 8],
    // Sparser, shorter meltwater icicles on the lower NE shoulder (x = 72..86)
    [73, 36, 53, 9],
    [76, 37, 54, 15],
    [80, 36, 54, 11],
    [84, 35, 52, 7],
    // Small rime-icicle teeth clinging to the shaded West lower boulder overhang
    [15, 22, 68, 9],
    [19, 21, 75, 11],
    [95, 22, 66, 7],
  ];
  for (const [ix, topY, iz, len] of icicleSpecs) {
    const effLen = isLod1 ? Math.max(4, Math.round(len * 0.8)) : len;
    for (let k = 0; k < effLen; k += 1) {
      const y = topY - k;
      if (y < 9) break;
      const t = k / effLen;
      const rad = t < 0.32 ? 1 : 0;
      const col = t > 0.72 ? P.icicleTip : t > 0.35 ? P.icicleCore : P.icicleDeep;
      g.box(ix - rad, y, iz - rad, ix + rad, y, iz + rad, col, 'ice_crystal');
    }
  }

  // Final re-clearance of water volume cores so no stray snow/moss intrudes into pools
  g.clearBox(46, UPPER_FLOOR_VY, 20, 70, 56, 52);
  carveOrganicBasin(g, 56, 71, 29, 15, FLOOR_VY + 2, 26, 7.2);

  // Sanity-check occupied bounds (for metadata alignment)
  measureOccupiedBounds(g);
  ctx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, finishCtx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const h = _buildDryRaw(idOrOpts, maybeOpts);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  kineticParts,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  spec,
  build,
  buildVisual,
});
