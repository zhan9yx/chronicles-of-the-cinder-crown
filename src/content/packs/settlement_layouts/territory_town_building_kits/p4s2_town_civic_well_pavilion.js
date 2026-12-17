/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_civic_well_pavilion.js
 * Phase 4 Stage 2 Building Upgrade:
 * `c7_town_civic_well_pavilion` (领地城镇公共石砌水井亭 / Town Square Bronze-Eave Well Pavilion)
 *
 * Civic Town-Square Well Pavilion:
 *  - Grounded dressed-granite civic plaza plinth & two-step raised terrace (`bufMinY === 0`,
 *    `groundOffsetY === 0`) with four walkable cardinal stairs and carved corner balustrades.
 *  - Dry-masonry octagonal central well shaft and east-side granite horse-watering trough
 *    (strictly ZERO baked water voxels; mounted via `waterLayout` v2 pools & pouring spout cascade).
 *  - Four stone-shoed oak columns with forged-iron collars, dougong bracket capitals, arched portal
 *    beams, solid double-tier sweeping blue-slate roofs with bronze hip ridges, glazed oak
 *    clerestory drum (`glassPanes: 4`), and four civic banners (`clothParts: 4`).
 *  - Separable kinetic submeshes (`well_windlass_drum` rotating on X-axis; `well_weathervane_spire`
 *    turning gently in wind on Y-axis) strictly centered on local `(0, 0, 0)` with zero double offset.
 *  - Central and four-corner warm bronze hanging lanterns (`emissive_glow >= 2x2x2`).
 *  - Lazy build (no module-top-level build execution), `ctx?.inspectGrid?.(g, 'root')` hook, and
 *    top-level static `atomicSpec` v1, `furnishingMeta`, `kineticParts`, and `waterLayout` v2.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_civic_well_pavilion';

const VS = 0.08;
const GRID_W = 136;
const GRID_H = 124;
const GRID_D = 136;

// Outer grounded dressed-granite plaza apron bounds (symmetrical around x=68, z=68)
const EXT_X0 = 8;
const EXT_X1 = 128;
const EXT_Z0 = 8;
const EXT_Z1 = 128;
const PAV_CX = 68;
const PAV_CZ = 68;

const GRADE = 0;
const APRON_TOP = 2; // 0.24m outer curb
const FLOOR1_TOP = 6; // 0.48m raised civic plaza terrace
const EAVES_PLATE = 69;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 68.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 68.5
const staticToX = (gx) => +((gx - TIGHT_CX) * VS).toFixed(4);
const staticToY = (gy) => +(gy * VS).toFixed(4);
const staticToZ = (gz) => +((gz - TIGHT_CZ) * VS).toFixed(4);

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Town-Square Granite, Oak, Blue-Slate & Bronze Palette
const PAL = Object.freeze({
  graniteDeep: 0x454b54,
  graniteMid: 0x69707a,
  graniteLight: 0x8d95a0,
  graniteCap: 0xb1b7bf,
  paverWarm: 0x9c998f,
  wellLining: 0x4c525c,
  oakDark: 0x4b331f,
  oakMid: 0x6e4b2d,
  oakLight: 0x936943,
  slateTile: 0x3b4d63,
  slateDark: 0x2b394b,
  bronzeDark: 0x634f2c,
  bronzeMid: 0xa6833e,
  bronzeBright: 0xd0a952,
  ironDark: 0x2c323a,
  ropeTan: 0xb09062,
  bannerAzure: 0x2b5d8a,
  bannerGold: 0xc99635,
  clerestoryGlass: 0xdcebf7,
  lanternGlow: 0xffe7a8,
});

const PAINTER_CACHE = new Map();
function getPainter(surface, hex) {
  const key = `${surface}:${hex}`;
  let fn = PAINTER_CACHE.get(key);
  if (!fn) {
    fn = paint(surface, hex);
    PAINTER_CACHE.set(key, fn);
  }
  return fn;
}

// Well & East Trough coordinates (grid units)
const WELL_INNER_R = 9;
const WELL_OUTER_R = 14;
const WELL_FLOOR_Y = 2; // top of floor = gy 3 -> 0.24m
const WELL_RIM_Y = 19; // top of rim = gy 20 -> 1.60m

const TROUGH_X0 = 98;
const TROUGH_X1 = 114;
const TROUGH_Z0 = 56;
const TROUGH_Z1 = 80;

// =========================================================================
// Top-Level Static Exports (No Synchronous Build Calls)
// =========================================================================

export const facadePlan = Object.freeze({
  a: EXT_X0,
  b: EXT_X1,
  c: EXT_Z0,
  d: EXT_Z1,
  mid: PAV_CX,
  grade: GRADE,
  plate: EAVES_PLATE,
});

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'central_civic_well_shaft',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(PAV_CX - 8), staticToZ(PAV_CZ - 4)]),
        Object.freeze([staticToX(PAV_CX - 4), staticToZ(PAV_CZ - 8)]),
        Object.freeze([staticToX(PAV_CX + 4), staticToZ(PAV_CZ - 8)]),
        Object.freeze([staticToX(PAV_CX + 8), staticToZ(PAV_CZ - 4)]),
        Object.freeze([staticToX(PAV_CX + 8), staticToZ(PAV_CZ + 4)]),
        Object.freeze([staticToX(PAV_CX + 4), staticToZ(PAV_CZ + 8)]),
        Object.freeze([staticToX(PAV_CX - 4), staticToZ(PAV_CZ + 8)]),
        Object.freeze([staticToX(PAV_CX - 8), staticToZ(PAV_CZ + 4)]),
      ]),
      bottomY: staticToY(WELL_FLOOR_Y + 1), // 0.24m
      levelY: staticToY(12), // 0.96m
      rimY: staticToY(WELL_RIM_Y + 1), // 1.60m
      waveM: 0.03,
    }),
    Object.freeze({
      id: 'east_horse_watering_trough',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(TROUGH_X0 + 2), staticToZ(TROUGH_Z0 + 2)]),
        Object.freeze([staticToX(TROUGH_X1 - 1), staticToZ(TROUGH_Z0 + 2)]),
        Object.freeze([staticToX(TROUGH_X1 - 1), staticToZ(TROUGH_Z1 - 1)]),
        Object.freeze([staticToX(TROUGH_X0 + 2), staticToZ(TROUGH_Z1 - 1)]),
      ]),
      bottomY: staticToY(8), // 0.64m
      levelY: staticToY(12.5), // 1.00m
      rimY: staticToY(15), // 1.20m
      waveM: 0.025,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'trough_bronze_spout_cascade',
      kind: 'cascade',
      source: Object.freeze([staticToX(TROUGH_X0 + 1.5), staticToY(17), staticToZ(PAV_CZ + 0.5)]),
      receiver: 'east_horse_watering_trough',
      landingXZ: Object.freeze([staticToX(TROUGH_X0 + 4.5), staticToZ(PAV_CZ + 0.5)]),
      widthM: 0.24,
      spanXZ: Object.freeze([0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'well_windlass_drum',
    node: 'well_windlass_drum',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speedRadPerSec: 0.45,
    description: 'Oak windlass hoisting drum and forged-iron crank spanning the well standards',
  }),
  Object.freeze({
    id: 'well_weathervane_spire',
    node: 'well_weathervane_spire',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitudeRad: 0.55,
    speedRadPerSec: 0.35,
    description: 'Bronze civic weathervane turning gently atop the upper slate spire',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'well_draw_socket',
      part: 'well_windlass_drum',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ + 22) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ + 16) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ + 26) }),
      }),
    }),
    Object.freeze({
      id: 'horse_trough_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(TROUGH_X1 + 6), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(TROUGH_X1 + 2), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(TROUGH_X1 + 8), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ) }),
      }),
    }),
    Object.freeze({
      id: 'west_bench_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(35), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(29), y: staticToY(FLOOR1_TOP + 6), z: staticToZ(PAV_CZ) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(37), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ) }),
      }),
    }),
    Object.freeze({
      id: 'fire_bucket_rack_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(35), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(44) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(29), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(44) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(38), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(44) }),
      }),
    }),
    Object.freeze({
      id: 'pavilion_beacon_light_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ + 18) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(60), z: staticToZ(PAV_CZ) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ + 22) }),
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'well_draw_station',
      kind: 'station',
      domain: 'civic_water',
      node: 'well_windlass_drum',
      socket: 'well_draw_socket',
      at: Object.freeze([staticToX(PAV_CX), staticToY(FLOOR1_TOP + 1), staticToZ(PAV_CZ + 16)]),
    }),
    Object.freeze({
      id: 'horse_trough_station',
      kind: 'station',
      domain: 'watering',
      socket: 'horse_trough_socket',
      at: Object.freeze([staticToX(TROUGH_X1 + 2), staticToY(FLOOR1_TOP + 1), staticToZ(PAV_CZ)]),
    }),
    Object.freeze({
      id: 'west_rest_bench',
      kind: 'seat',
      socket: 'west_bench_socket',
      at: Object.freeze([staticToX(29), staticToY(FLOOR1_TOP + 6), staticToZ(PAV_CZ)]),
    }),
    Object.freeze({
      id: 'fire_bucket_rack',
      kind: 'storage',
      slots: 4,
      accepts: Object.freeze(['bucket', 'water_vessel']),
      socket: 'fire_bucket_rack_socket',
      at: Object.freeze([staticToX(29), staticToY(FLOOR1_TOP + 1), staticToZ(44)]),
    }),
    Object.freeze({
      id: 'pavilion_beacon_light',
      kind: 'light',
      socket: 'pavilion_beacon_light_socket',
      at: Object.freeze([staticToX(PAV_CX), staticToY(60), staticToZ(PAV_CZ)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地城镇公共石砌水井亭',
  nameEn: 'Town Square Bronze-Eave Well Pavilion',
  buildingRole: 'territory_civic_well_pavilion',
  tier: 1,
  plan: Object.freeze([EXT_X0, EXT_X1, EXT_Z0, EXT_Z1]),
  grade: GRADE,
  plate: EAVES_PLATE,
  span: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  doorW: +(28 * VS).toFixed(4),
  doorH: +(48 * VS).toFixed(4),
  waterLayout,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([EXT_X0, EXT_X1, EXT_Z0, EXT_Z1]),
  grade: GRADE,
  plate: EAVES_PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([+((EAVES_PLATE - FLOOR1_TOP) * VS).toFixed(4)]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_plaza_stair',
      side: 'front',
      x: staticToX(PAV_CX),
      y: staticToY(FLOOR1_TOP + 1),
      z: staticToZ(EXT_Z1 - 6),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(48 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_plaza_stair',
      side: 'rear',
      x: staticToX(PAV_CX),
      y: staticToY(FLOOR1_TOP + 1),
      z: staticToZ(EXT_Z0 + 6),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(48 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_plaza_stair',
      side: 'left',
      x: staticToX(EXT_X0 + 6),
      y: staticToY(FLOOR1_TOP + 1),
      z: staticToZ(PAV_CZ),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(48 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_plaza_stair',
      side: 'right',
      x: staticToX(EXT_X1 - 6),
      y: staticToY(FLOOR1_TOP + 1),
      z: staticToZ(PAV_CZ),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(48 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'well_pavilion_ambulatory',
      name: '城镇水井亭环绕步道',
      floor: 0,
      floorY: staticToY(FLOOR1_TOP + 1),
      ceilingY: staticToY(EAVES_PLATE),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: staticToX(20), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(20) }),
        max: Object.freeze({ x: staticToX(116), y: staticToY(EAVES_PLATE), z: staticToZ(116) }),
      }),
    }),
  ]),
  waterLayout,
});

// =========================================================================
// Voxel Geometry Helpers
// =========================================================================

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = null) {
  const fn = getPainter(surface, hex);
  const quant = surface === 'ashlar' || surface === 'timber' || surface === 'tile';
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    const sy = quant ? (y & ~1) : y;
    for (let z = za; z <= zb; z += 1) {
      const sz = quant ? (z & ~1) : z;
      for (let x = xa; x <= xb; x += 1) {
        const c = fn(quant ? (x & ~1) : x, sy, sz);
        if (mat) g.set(x, y, z, c, mat);
        else g.set(x, y, z, c);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function octMetric(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function fillOctRing(g, cx, y, cz, radOuter, radInner, surface, hex, mat = null) {
  const fn = getPainter(surface, hex);
  const quant = surface === 'ashlar' || surface === 'timber' || surface === 'tile';
  const sy = quant ? (y & ~1) : y;
  const bound = Math.ceil(radOuter) + 1;
  for (let dz = -bound; dz <= bound; dz += 1) {
    const z = cz + dz;
    if (z < 0 || z >= g.dimZ) continue;
    const sz = quant ? (z & ~1) : z;
    for (let dx = -bound; dx <= bound; dx += 1) {
      const x = cx + dx;
      if (x < 0 || x >= g.dimX) continue;
      const d = octMetric(dx, dz);
      if (d <= radOuter && d >= radInner) {
        const c = fn(quant ? (x & ~1) : x, sy, sz);
        if (mat) g.set(x, y, z, c, mat);
        else g.set(x, y, z, c);
      }
    }
  }
}

function clearOctDisk(g, cx, y0, y1, cz, rad) {
  const bound = Math.ceil(rad) + 1;
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -bound; dz <= bound; dz += 1) {
      const z = cz + dz;
      if (z < 0 || z >= g.dimZ) continue;
      for (let dx = -bound; dx <= bound; dx += 1) {
        const x = cx + dx;
        if (x < 0 || x >= g.dimX) continue;
        if (octMetric(dx, dz) <= rad) {
          g.clear(x, y, z);
        }
      }
    }
  }
}

function computeTightMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z) !== 0) {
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
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return {
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +((gy - minY) * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
  };
}

// Build separable kinetic child submesh strictly centered around local (0, 0, 0) - ZERO double offset
function buildKineticChild(name, gChild, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const childRes = buildCraftAssetHandle(`${entryId}_${name}`, gChild, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = childRes?.object3D?.buffers ?? [];
  const offX = +(pivotGX * VS);
  const offY = +(pivotGY * VS);
  const offZ = +(pivotGZ * VS);

  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - offX;
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2] - offZ;
    }
    return {
      ...b,
      name: b.materialKey,
      positions: pos,
    };
  });

  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

// =========================================================================
// Main Lazy Builder
// =========================================================================

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED GRANITE CIVIC PLAZA PLINTH, TERRACE & FOUR CARDINAL STAIRS
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 1, EXT_Z1, 'ashlar', PAL.graniteDeep);
  fillBox(g, EXT_X0 + 1, APRON_TOP, EXT_Z0 + 1, EXT_X1 - 1, APRON_TOP, EXT_Z1 - 1, 'ashlar', PAL.graniteMid);

  // Two-stepped dressed granite civic plaza terrace (y = 3..6)
  fillBox(g, 14, 3, 14, 122, 4, 122, 'ashlar', PAL.graniteMid);
  fillBox(g, 18, 5, 18, 118, FLOOR1_TOP, 118, 'ashlar', PAL.graniteLight);
  fillBox(g, 20, FLOOR1_TOP, 20, 116, FLOOR1_TOP, 116, 'ashlar', PAL.paverWarm);
  // Decorative granite border around plaza deck
  fillBox(g, 18, FLOOR1_TOP, 18, 118, FLOOR1_TOP, 19, 'ashlar', PAL.graniteCap);
  fillBox(g, 18, FLOOR1_TOP, 117, 118, FLOOR1_TOP, 118, 'ashlar', PAL.graniteCap);
  fillBox(g, 18, FLOOR1_TOP, 18, 19, FLOOR1_TOP, 118, 'ashlar', PAL.graniteCap);
  fillBox(g, 117, FLOOR1_TOP, 18, 118, FLOOR1_TOP, 118, 'ashlar', PAL.graniteCap);

  // Four wide walkable cardinal staircases ascending onto the plaza terrace
  for (const [sx0, sz0, sx1, sz1, axis, dir] of [
    [PAV_CX - 14, 118, PAV_CX + 14, 126, 'z', 1],
    [PAV_CX - 14, 10, PAV_CX + 14, 18, 'z', -1],
    [10, PAV_CZ - 14, 18, PAV_CZ + 14, 'x', -1],
    [118, PAV_CZ - 14, 126, PAV_CZ + 14, 'x', 1],
  ]) {
    for (let s = 0; s < 2; s += 1) {
      const sy = 5 - s * 2;
      if (axis === 'z') {
        const za = dir > 0 ? sz0 + s * 4 : sz1 - s * 4 - 3;
        const zb = dir > 0 ? sz0 + s * 4 + 3 : sz1 - s * 4;
        fillBox(g, sx0, APRON_TOP + 1, za, sx1, sy, zb, 'ashlar', PAL.graniteCap);
      } else {
        const xa = dir > 0 ? sx0 + s * 4 : sx1 - s * 4 - 3;
        const xb = dir > 0 ? sx0 + s * 4 + 3 : sx1 - s * 4;
        fillBox(g, xa, APRON_TOP + 1, sz0, xb, sy, sz1, 'ashlar', PAL.graniteCap);
      }
    }
  }

  // Carved corner balustrades & 4 corner stone lantern bollards with bronze caps
  for (const [bx, bz] of [[20, 20], [116, 20], [20, 116], [116, 116]]) {
    const dx = bx < PAV_CX ? 1 : -1;
    const dz = bz < PAV_CZ ? 1 : -1;
    // Corner stone bollard post
    fillBox(g, bx - 2, FLOOR1_TOP + 1, bz - 2, bx + 2, FLOOR1_TOP + 11, bz + 2, 'ashlar', PAL.graniteLight);
    fillBox(g, bx - 3, FLOOR1_TOP + 12, bz - 3, bx + 3, FLOOR1_TOP + 13, bz + 3, 'ashlar', PAL.graniteCap);
    fillBox(g, bx - 2, FLOOR1_TOP + 14, bz - 2, bx + 2, FLOOR1_TOP + 15, bz + 2, 'metal', PAL.bronzeMid, MAT_METAL);
    // Low stone balustrade arms framing the stairs
    fillBox(g, bx, FLOOR1_TOP + 1, bz - 1, bx + dx * 26, FLOOR1_TOP + 6, bz + 1, 'ashlar', PAL.graniteMid);
    fillBox(g, bx, FLOOR1_TOP + 7, bz - 1, bx + dx * 26, FLOOR1_TOP + 7, bz + 1, 'ashlar', PAL.graniteCap);
    fillBox(g, bx - 1, FLOOR1_TOP + 1, bz, bx + 1, FLOOR1_TOP + 6, bz + dz * 26, 'ashlar', PAL.graniteMid);
    fillBox(g, bx - 1, FLOOR1_TOP + 7, bz, bx + 1, FLOOR1_TOP + 7, bz + dz * 26, 'ashlar', PAL.graniteCap);
  }

  // -------------------------------------------------------------------------
  // 2. DRY-MASONRY OCTAGONAL CENTRAL WELL & OAK WINDLASS STANDARDS
  // -------------------------------------------------------------------------
  // Stepped octagonal well apron & raised curb (y = 7..19)
  fillOctRing(g, PAV_CX, 7, PAV_CZ, WELL_OUTER_R + 3, WELL_INNER_R, 'ashlar', PAL.graniteCap);
  for (let y = 8; y <= WELL_RIM_Y - 1; y += 1) {
    fillOctRing(g, PAV_CX, y, PAV_CZ, WELL_OUTER_R, WELL_INNER_R, 'ashlar', y % 3 === 0 ? PAL.graniteMid : PAL.graniteLight);
  }
  fillOctRing(g, PAV_CX, WELL_RIM_Y, PAV_CZ, WELL_OUTER_R + 1, WELL_INNER_R - 1, 'ashlar', PAL.graniteCap);

  // Carve hollow dry-masonry octagonal well shaft down to y = 3 (ZERO baked water voxels!)
  clearOctDisk(g, PAV_CX, WELL_FLOOR_Y + 1, WELL_RIM_Y + 2, PAV_CZ, WELL_INNER_R - 0.5);
  // Dark stone well shaft floor at y = 2
  fillOctRing(g, PAV_CX, WELL_FLOOR_Y, PAV_CZ, WELL_INNER_R, 0, 'ashlar', PAL.wellLining);

  // Pair of carved oak windlass A-frame standards anchored onto West & East well curb (x = 55, 81)
  for (const sx of [PAV_CX - 13, PAV_CX + 13]) {
    fillBox(g, sx - 1, WELL_RIM_Y, PAV_CZ - 2, sx + 1, 38, PAV_CZ + 2, 'timber', PAL.oakDark);
    fillBox(g, sx - 2, WELL_RIM_Y + 1, PAV_CZ - 3, sx + 2, WELL_RIM_Y + 3, PAV_CZ + 3, 'metal', PAL.ironDark, MAT_METAL);
    // Bronze bearing saddle at windlass axle height (y = 35..36)
    fillBox(g, sx - 2, 34, PAV_CZ - 2, sx + 2, 37, PAV_CZ + 2, 'metal', PAL.bronzeMid, MAT_METAL);
    // Carved oak finial cap above each standard
    fillBox(g, sx - 2, 39, PAV_CZ - 3, sx + 2, 40, PAV_CZ + 3, 'timber', PAL.oakLight);
  }

  // -------------------------------------------------------------------------
  // 3. EAST DRY-STONE HORSE WATERING TROUGH (waterLayout v2) & WEST REST BENCH
  // -------------------------------------------------------------------------
  // East horse-watering trough (x = 98..114, z = 56..80, floor y = 7, rim y = 14)
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 1, TROUGH_Z0, TROUGH_X1, 14, TROUGH_Z1, 'ashlar', PAL.graniteMid);
  clearBox(g, TROUGH_X0 + 2, 8, TROUGH_Z0 + 2, TROUGH_X1 - 2, 16, TROUGH_Z1 - 2);
  fillBox(g, TROUGH_X0 + 2, 7, TROUGH_Z0 + 2, TROUGH_X1 - 2, 7, TROUGH_Z1 - 2, 'ashlar', PAL.wellLining);
  // Chamfered granite coping along trough rim
  fillBox(g, TROUGH_X0, 14, TROUGH_Z0, TROUGH_X1, 14, TROUGH_Z0 + 1, 'ashlar', PAL.graniteCap);
  fillBox(g, TROUGH_X0, 14, TROUGH_Z1 - 1, TROUGH_X1, 14, TROUGH_Z1, 'ashlar', PAL.graniteCap);
  fillBox(g, TROUGH_X0, 14, TROUGH_Z0, TROUGH_X0 + 1, 14, TROUGH_Z1, 'ashlar', PAL.graniteCap);
  fillBox(g, TROUGH_X1 - 1, 14, TROUGH_Z0, TROUGH_X1, 14, TROUGH_Z1, 'ashlar', PAL.graniteCap);

  // Carved stone spout pillar & bronze water spout on West edge of trough (feeding cascade)
  fillBox(g, TROUGH_X0 - 3, FLOOR1_TOP + 1, PAV_CZ - 3, TROUGH_X0, 21, PAV_CZ + 3, 'ashlar', PAL.graniteLight);
  fillBox(g, TROUGH_X0 - 4, 22, PAV_CZ - 4, TROUGH_X0 + 1, 23, PAV_CZ + 4, 'ashlar', PAL.graniteCap);
  fillBox(g, TROUGH_X0 - 1, 16, PAV_CZ - 1, TROUGH_X0 + 2, 18, PAV_CZ + 1, 'metal', PAL.bronzeBright, MAT_METAL);

  // West carved stone & oak resting bench (x = 24..32, z = 54..82)
  fillBox(g, 25, FLOOR1_TOP + 1, 56, 31, FLOOR1_TOP + 4, 59, 'ashlar', PAL.graniteMid);
  fillBox(g, 25, FLOOR1_TOP + 1, 77, 31, FLOOR1_TOP + 4, 80, 'ashlar', PAL.graniteMid);
  fillBox(g, 24, FLOOR1_TOP + 5, 54, 32, FLOOR1_TOP + 6, 82, 'timber', PAL.oakLight);
  // Solid connected bench backrest on outer west edge
  for (const bz of [56, 68, 80]) {
    fillBox(g, 24, FLOOR1_TOP + 6, bz - 1, 25, FLOOR1_TOP + 13, bz + 1, 'timber', PAL.oakDark);
  }
  fillBox(g, 24, FLOOR1_TOP + 11, 55, 25, FLOOR1_TOP + 13, 81, 'timber', PAL.oakMid);

  // NW Town Fire-Safety Bucket Rack (x = 25..31, z = 36..50)
  fillBox(g, 25, FLOOR1_TOP + 1, 38, 30, FLOOR1_TOP + 14, 40, 'timber', PAL.oakDark);
  fillBox(g, 25, FLOOR1_TOP + 1, 48, 30, FLOOR1_TOP + 14, 50, 'timber', PAL.oakDark);
  fillBox(g, 26, FLOOR1_TOP + 13, 38, 29, FLOOR1_TOP + 14, 50, 'timber', PAL.oakMid);
  for (const bz of [41, 45]) {
    fillBox(g, 26, FLOOR1_TOP + 1, bz, 29, FLOOR1_TOP + 5, bz + 2, 'timber', PAL.oakLight);
    fillBox(g, 26, FLOOR1_TOP + 3, bz, 29, FLOOR1_TOP + 3, bz + 2, 'metal', PAL.ironDark, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 4. FOUR STONE-SHOED OAK COLUMNS, PORTAL BEAMS & HANGING BRONZE LANTERNS
  // -------------------------------------------------------------------------
  const colOff = 26;
  const colCoords = [
    [PAV_CX - colOff, PAV_CZ - colOff],
    [PAV_CX + colOff, PAV_CZ - colOff],
    [PAV_CX - colOff, PAV_CZ + colOff],
    [PAV_CX + colOff, PAV_CZ + colOff],
  ];

  for (const [cx, cz] of colCoords) {
    // Stepped granite drum plinth shoe
    fillBox(g, cx - 4, FLOOR1_TOP + 1, cz - 4, cx + 4, FLOOR1_TOP + 4, cz + 4, 'ashlar', PAL.graniteCap);
    fillBox(g, cx - 3, FLOOR1_TOP + 5, cz - 3, cx + 3, FLOOR1_TOP + 11, cz + 3, 'ashlar', PAL.graniteLight);
    // Seasoned oak column shaft (y = 18..62)
    fillBox(g, cx - 2, FLOOR1_TOP + 12, cz - 2, cx + 2, 62, cz + 2, 'timber', PAL.oakMid);
    if (!isFar) {
      fillBox(g, cx - 3, 20, cz - 3, cx + 3, 21, cz + 3, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, cx - 3, 58, cz - 3, cx + 3, 59, cz + 3, 'metal', PAL.bronzeDark, MAT_METAL);
    }
    // 3-tier carved timber dougong bracket capital
    fillBox(g, cx - 4, 61, cz - 4, cx + 4, 62, cz + 4, 'timber', PAL.oakDark);
    fillBox(g, cx - 5, 63, cz - 5, cx + 5, 64, cz + 5, 'timber', PAL.oakMid);
    fillBox(g, cx - 6, 65, cz - 6, cx + 6, 66, cz + 6, 'timber', PAL.oakDark);

    // Corner hanging bronze lantern bracket & glowing lantern (emissive_glow >= 2x2x2)
    const dirX = cx < PAV_CX ? -1 : 1;
    const dirZ = cz < PAV_CZ ? -1 : 1;
    const lx = cx + dirX * 5;
    const lz = cz + dirZ * 5;
    fillBox(g, cx, 57, cz, lx, 58, lz, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx, 55, lz, lx, 57, lz, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 1, 54, lz - 1, lx + 1, 54, lz + 1, 'metal', PAL.bronzeMid, MAT_METAL);
    fillBox(g, lx - 1, 51, lz - 1, lx + 1, 53, lz + 1, 'metal', PAL.lanternGlow, MAT_GLOW);
    fillBox(g, lx - 1, 50, lz - 1, lx + 1, 50, lz + 1, 'metal', PAL.ironDark, MAT_METAL);
  }

  // Four-sided perimeter oak tie-beams & carved portal arches (y = 64..70)
  fillBox(g, PAV_CX - colOff - 2, 64, PAV_CZ - colOff - 2, PAV_CX + colOff + 2, 70, PAV_CZ - colOff + 2, 'timber', PAL.oakDark);
  fillBox(g, PAV_CX - colOff - 2, 64, PAV_CZ + colOff - 2, PAV_CX + colOff + 2, 70, PAV_CZ + colOff + 2, 'timber', PAL.oakDark);
  fillBox(g, PAV_CX - colOff - 2, 64, PAV_CZ - colOff - 2, PAV_CX - colOff + 2, 70, PAV_CZ + colOff + 2, 'timber', PAL.oakDark);
  fillBox(g, PAV_CX + colOff - 2, 64, PAV_CZ - colOff - 2, PAV_CX + colOff + 2, 70, PAV_CZ + colOff + 2, 'timber', PAL.oakDark);

  // Diagonal knee braces tying columns into the perimeter beam ring
  for (const [cx, cz] of colCoords) {
    const ix = cx < PAV_CX ? 1 : -1;
    const iz = cz < PAV_CZ ? 1 : -1;
    for (let k = 0; k < 6; k += 1) {
      fillBox(g, cx + ix * (2 + k), 58 + k, cz - 1, cx + ix * (3 + k), 59 + k, cz + 1, 'timber', PAL.oakLight);
      fillBox(g, cx - 1, 58 + k, cz + iz * (2 + k), cx + 1, 59 + k, cz + iz * (3 + k), 'timber', PAL.oakLight);
    }
  }

  // Crossed central ceiling beams & central hanging bronze pavilion lantern
  fillBox(g, PAV_CX - colOff, 67, PAV_CZ - 1, PAV_CX + colOff, 69, PAV_CZ + 1, 'timber', PAL.oakMid);
  fillBox(g, PAV_CX - 1, 67, PAV_CZ - colOff, PAV_CX + 1, 69, PAV_CZ + colOff, 'timber', PAL.oakMid);
  fillBox(g, PAV_CX, 63, PAV_CZ, PAV_CX, 67, PAV_CZ, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, PAV_CX - 2, 62, PAV_CZ - 2, PAV_CX + 2, 63, PAV_CZ + 2, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, PAV_CX - 1, 59, PAV_CZ - 1, PAV_CX + 1, 61, PAV_CZ + 1, 'metal', PAL.lanternGlow, MAT_GLOW);
  fillBox(g, PAV_CX - 2, 58, PAV_CZ - 2, PAV_CX + 2, 58, PAV_CZ + 2, 'metal', PAL.ironDark, MAT_METAL);

  // Forged-iron banner arms on front (+Z) and rear (-Z) columns for 4 civic banners
  for (const [cx, cz, dirZ] of [
    [PAV_CX - colOff, PAV_CZ + colOff, 1],
    [PAV_CX + colOff, PAV_CZ + colOff, 1],
    [PAV_CX - colOff, PAV_CZ - colOff, -1],
    [PAV_CX + colOff, PAV_CZ - colOff, -1],
  ]) {
    fillBox(g, cx - 1, 61, cz, cx + 1, 62, cz + dirZ * 4, 'metal', PAL.ironDark, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 5. DOUBLE-TIER BRONZE-EAVE PYRAMIDAL SLATE ROOF & GLAZED CLERESTORY DRUM
  // -------------------------------------------------------------------------
  const tileFn = getPainter('tile', PAL.slateTile);
  const tileDarkFn = getPainter('tile', PAL.slateDark);
  const bronzeFn = getPainter('metal', PAL.bronzeBright);

  // Solid oak eaves soffit bridging perimeter beams (half=28) out to overhanging eaves (half=38)
  fillBox(g, PAV_CX - 38, 69, PAV_CZ - 38, PAV_CX + 38, 70, PAV_CZ + 38, 'timber', PAL.oakDark);
  clearBox(g, PAV_CX - 23, 69, PAV_CZ - 23, PAV_CX + 23, 70, PAV_CZ + 23);

  // Lower sweeping pyramidal blue-slate roof with bronze hip ridges (y = 70..86)
  for (let dy = 0; dy <= 16; dy += 1) {
    const t = dy / 16;
    const rOut = Math.round(40 - t * 20);
    const rIn = Math.max(15, rOut - 6);
    const y = 70 + dy;
    for (let dz = -rOut; dz <= rOut; dz += 1) {
      for (let dx = -rOut; dx <= rOut; dx += 1) {
        const m = Math.max(Math.abs(dx), Math.abs(dz));
        if (m <= rOut && m >= rIn) {
          const isHip = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && m >= rOut - 2;
          const isEaveTrim = dy === 0 && m >= rOut - 1;
          const kick = dy <= 2 && isHip ? 1 : 0;
          const x = PAV_CX + dx;
          const z = PAV_CZ + dz;
          const ry = y + kick;
          if (isHip || isEaveTrim) {
            g.set(x, ry, z, bronzeFn(x, ry, z), MAT_METAL);
          } else {
            const c = (dy % 2 === 0 ? tileFn : tileDarkFn)(x & ~1, ry & ~1, z & ~1);
            g.set(x, ry, z, c);
          }
        }
      }
    }
  }

  // Glazed oak clerestory lantern drum between roof tiers (y = 85..95, 4 glassPanes!)
  for (let y = 85; y <= 95; y += 1) {
    const rOut = y >= 94 ? 22 : 18;
    const rIn = 15;
    fillBox(g, PAV_CX - rOut, y, PAV_CZ - rOut, PAV_CX + rOut, y, PAV_CZ + rOut, 'timber', y === 85 || y >= 94 ? PAL.oakDark : PAL.oakMid);
    clearBox(g, PAV_CX - rIn, y, PAV_CZ - rIn, PAV_CX + rIn, y, PAV_CZ + rIn);
  }
  for (const [gx, gz, rotY] of [
    [PAV_CX, PAV_CZ + 17, 0],
    [PAV_CX, PAV_CZ - 17, 0],
    [PAV_CX - 17, PAV_CZ, Math.PI * 0.5],
    [PAV_CX + 17, PAV_CZ, Math.PI * 0.5],
  ]) {
    if (rotY === 0) {
      clearBox(g, gx - 6, 87, gz - 2, gx + 6, 92, gz + 2);
      if (!isFar) fillBox(g, gx, 87, gz, gx, 92, gz, 'timber', PAL.oakDark);
    } else {
      clearBox(g, gx - 2, 87, gz - 6, gx + 2, 92, gz + 6);
      if (!isFar) fillBox(g, gx, 87, gz, gx, 92, gz, 'timber', PAL.oakDark);
    }
    glassSpecs.push({
      cellX: gx + 0.5,
      cellY: 89.5,
      cellZ: gz + 0.5,
      rot: [0, rotY, 0],
      wCells: 12,
      hCells: 6,
      tint: PAL.clerestoryGlass,
    });
  }

  // Upper sweeping pyramidal blue-slate roof with bronze hip ridges (y = 94..111)
  for (let dy = 0; dy <= 17; dy += 1) {
    const t = dy / 17;
    const rOut = Math.max(2, Math.round(25 * (1 - t * 0.9)));
    const rIn = dy >= 13 ? 0 : (dy <= 2 ? 15 : Math.max(0, rOut - 5));
    const y = 94 + dy;
    for (let dz = -rOut; dz <= rOut; dz += 1) {
      for (let dx = -rOut; dx <= rOut; dx += 1) {
        const m = Math.max(Math.abs(dx), Math.abs(dz));
        if (m <= rOut && m >= rIn) {
          const isHip = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && m >= rOut - 1;
          const isEaveTrim = dy === 0 && m >= rOut - 1;
          const x = PAV_CX + dx;
          const z = PAV_CZ + dz;
          if (isHip || isEaveTrim) {
            g.set(x, y, z, bronzeFn(x, y, z), MAT_METAL);
          } else {
            const c = (dy % 2 === 0 ? tileFn : tileDarkFn)(x & ~1, y & ~1, z & ~1);
            g.set(x, y, z, c);
          }
        }
      }
    }
  }

  // Bronze lotus finial pedestal crowning the upper roof (y = 112..114)
  fillBox(g, PAV_CX - 2, 112, PAV_CZ - 2, PAV_CX + 2, 113, PAV_CZ + 2, 'metal', PAL.bronzeMid, MAT_METAL);
  fillBox(g, PAV_CX - 1, 114, PAV_CZ - 1, PAV_CX + 1, 114, PAV_CZ + 1, 'metal', PAL.bronzeBright, MAT_METAL);

  // -------------------------------------------------------------------------
  // 6. TIGHT BBOX MAPPER, CHANNEL REGISTRATION & FINISH HOOK
  // -------------------------------------------------------------------------
  const map = computeTightMapper(g);

  const glassPanes = glassSpecs.map((sp) => ({
    position: [map.toX(sp.cellX), map.toY(sp.cellY), map.toZ(sp.cellZ)],
    rotation: sp.rot,
    size: [+(sp.wCells * VS).toFixed(4), +(sp.hCells * VS).toFixed(4)],
    tint: sp.tint,
    opacity: 0.34,
  }));

  const clothParts = [
    {
      id: 'front_left_civic_banner',
      position: [map.toX(PAV_CX - colOff + 0.5), map.toY(60.5), map.toZ(PAV_CZ + colOff + 4.5)],
      rotation: [0, 0, 0],
      size: [+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerAzure,
    },
    {
      id: 'front_right_civic_banner',
      position: [map.toX(PAV_CX + colOff + 0.5), map.toY(60.5), map.toZ(PAV_CZ + colOff + 4.5)],
      rotation: [0, 0, 0],
      size: [+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerGold,
    },
    {
      id: 'rear_left_civic_banner',
      position: [map.toX(PAV_CX - colOff + 0.5), map.toY(60.5), map.toZ(PAV_CZ - colOff - 4.5)],
      rotation: [0, Math.PI, 0],
      size: [+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerGold,
    },
    {
      id: 'rear_right_civic_banner',
      position: [map.toX(PAV_CX + colOff + 0.5), map.toY(60.5), map.toZ(PAV_CZ - colOff - 4.5)],
      rotation: [0, Math.PI, 0],
      size: [+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerAzure,
    },
  ];

  // MANDATORY inspectGrid hook invoked via finish() prior to meshWithBakedAO
  const res = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    waterLayout,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // -------------------------------------------------------------------------
  // 7. SEPARABLE KINETIC CHILD SUBMESHES (ZERO DOUBLE-OFFSET)
  // -------------------------------------------------------------------------
  // Child 1: `well_windlass_drum` (horizontal oak hoisting drum + coiled rope + east iron crank)
  // buildCraftAssetHandle centers tight X/Z on 0 and shifts tight minY to 0.
  const gDrum = new VoxelCraftGrid(36, 12, 10, { voxelSizeMeters: VS });
  // Iron axle spanning across both standards (x = 4..31, centered at y = 2..3 -> 3.0 cells from bottom)
  fillBox(gDrum, 4, 2, 4, 31, 3, 5, 'metal', PAL.ironDark, MAT_METAL);
  // Lathe-turned oak drum (x = 7..28, y = 1..4, z = 3..6)
  fillBox(gDrum, 7, 1, 3, 28, 4, 6, 'timber', PAL.oakLight);
  // Coiled hemp rope bands around the middle of the drum (y = 0..5, z = 2..7)
  fillBox(gDrum, 13, 0, 2, 22, 5, 7, 'timber', PAL.ropeTan);
  // Forged-iron end flanges on drum
  fillBox(gDrum, 7, 0, 2, 8, 5, 7, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(gDrum, 27, 0, 2, 28, 5, 7, 'metal', PAL.bronzeDark, MAT_METAL);
  // Forged-iron crank arm & oak grip handle on East end (x = 30..34)
  fillBox(gDrum, 30, 2, 4, 31, 8, 5, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gDrum, 31, 7, 4, 34, 8, 5, 'timber', PAL.oakDark);

  const windlassWorldPos = [map.toX(PAV_CX + 1.5), map.toY(35.5), map.toZ(PAV_CZ + 0.5)];
  const windlassChild = buildKineticChild(
    'well_windlass_drum',
    gDrum,
    0,
    3,
    0,
    windlassWorldPos,
    lodLevel
  );

  // Child 2: `well_weathervane_spire` (bronze weathervane arrow & town crest pennant atop spire)
  // buildCraftAssetHandle centers tight X/Z on 0 and shifts tight minY to 0.
  const gVane = new VoxelCraftGrid(16, 12, 16, { voxelSizeMeters: VS });
  fillBox(gVane, 7, 0, 7, 8, 9, 8, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(gVane, 2, 5, 7, 13, 6, 8, 'metal', PAL.bronzeMid, MAT_METAL);
  // Arrowhead pointing +X and swallowtail pennant at -X
  fillBox(gVane, 12, 4, 7, 14, 7, 8, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(gVane, 2, 4, 7, 4, 8, 8, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(gVane, 7, 9, 7, 8, 10, 8, 'metal', PAL.bronzeBright, MAT_METAL);

  const vaneWorldPos = [map.toX(PAV_CX + 0.5), map.toY(114.5), map.toZ(PAV_CZ + 0.5)];
  const vaneChild = buildKineticChild(
    'well_weathervane_spire',
    gVane,
    0,
    0,
    0,
    vaneWorldPos,
    lodLevel
  );

  for (const buf of res.object3D?.buffers ?? []) {
    if (buf?.materialKey && !buf.name) buf.name = buf.materialKey;
  }

  if (res?.object3D) {
    if (!Array.isArray(res.object3D.children)) res.object3D.children = [];
    res.object3D.children.push(windlassChild, vaneChild);
    const origGet = res.object3D.getObjectByName;
    res.object3D.getObjectByName = function getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children || []) {
        if (ch?.name === targetName) return ch;
      }
      return typeof origGet === 'function' ? origGet.call(this, targetName) : undefined;
    };
  }

  res.groundOffsetY = 0;
  res.spec = spec;
  res.facadePlan = facadePlan;
  res.interiorMeta = interiorMeta;
  res.waterLayout = waterLayout;
  res.atomicSpec = atomicSpec;
  res.furnishingMeta = furnishingMeta;
  res.kineticParts = kineticParts;
  return res;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  waterLayout,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};
