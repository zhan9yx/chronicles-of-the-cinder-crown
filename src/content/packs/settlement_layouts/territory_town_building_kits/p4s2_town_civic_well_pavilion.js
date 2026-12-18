/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_civic_well_pavilion.js
 * Phase 4 Stage 2 Building Upgrade (Unified Standard Variant B, 6.25cm micro-voxel relief):
 * `c7_town_civic_well_pavilion` (领地城镇公共石砌水井亭 / Town Square Bronze-Eave Well Pavilion)
 *
 * Civic Town-Square Well Pavilion:
 *  - Grounded dressed-granite civic plaza plinth & two-step raised terrace (`bufMinY === 0`,
 *    `groundOffsetY === 0`) with four walkable cardinal stairs and carved corner balustrades.
 *  - Dry-masonry octagonal central well shaft and east-side granite horse-watering trough
 *    (strictly ZERO baked water voxels; mounted via `waterLayout` v2 pools & pouring spout cascade).
 *  - Four stone-shoed oak columns with ArchitecturalRelief `steppedPier` plinths, forged-iron collars,
 *    dougong bracket capitals, carved `archRing` portal arches, solid double-tier sweeping blue-slate
 *    roofs with bronze hip ridges, glazed oak clerestory drum (`glassPanes: 4`) framed by `archRing`
 *    mouldings, and four civic banners (`clothParts: 4`).
 *  - Separable kinetic submeshes (`well_windlass_drum` rotating on X-axis; `well_weathervane_spire`
 *    turning gently in wind on Y-axis) strictly centered on local `(0, 0, 0)` with zero double offset.
 *  - Central and four-corner warm bronze hanging lanterns (`emissive_glow >= 2x2x2`).
 *  - Lazy build (no module-top-level build execution), `ctx?.inspectGrid?.(g, 'root')` hook, and
 *    top-level static `atomicSpec` v1, `furnishingMeta`, `kineticParts`, and `waterLayout` v2.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_civic_well_pavilion';

const VS = 0.0625;
const GRID_W = 174;
const GRID_H = 160;
const GRID_D = 174;

// Outer grounded dressed-granite plaza apron bounds (symmetrical around x=87, z=87 -> 9.6875m)
const EXT_X0 = 10;
const EXT_X1 = 164;
const EXT_Z0 = 10;
const EXT_Z1 = 164;
const PAV_CX = 87;
const PAV_CZ = 87;

const GRADE = 0;
const APRON_TOP = 3; // 0.25m outer curb
const FLOOR1_TOP = 8; // 0.5625m raised civic plaza terrace
const EAVES_PLATE = 88; // 5.50m eaves plate

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 87.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 87.5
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

function shadeHex(hex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function weatherFactor(surface, x, y, z) {
  const wave = Math.sin(x * 0.13 + z * 0.11) * 0.025 + Math.cos(y * 0.17 - x * 0.07) * 0.02;
  if (surface === 'ashlar') {
    const damp = y <= 14 ? -0.06 * (1 - y / 14) : 0;
    const sun = y > 20 ? Math.min(0.05, (y - 20) * 0.0012) : 0;
    return 1 + damp + sun + wave;
  }
  if (surface === 'timber') {
    const heightTint = (y / GRID_H - 0.35) * 0.07;
    return 1 + heightTint + wave;
  }
  if (surface === 'tile') {
    const slopeSun = Math.max(0, (y - 88) / 56) * 0.11;
    return 0.96 + slopeSun + wave * 1.15;
  }
  return 1 + wave * 0.85;
}

// Well & East Trough coordinates (6.25cm grid units, 1.28x scaled)
const WELL_INNER_R = 12;
const WELL_OUTER_R = 18;
const WELL_FLOOR_Y = 3; // top of floor = gy 4 -> 0.25m
const WELL_RIM_Y = 24; // top of rim = gy 25 -> 1.5625m

const TROUGH_X0 = 125;
const TROUGH_X1 = 146;
const TROUGH_Z0 = 72;
const TROUGH_Z1 = 102;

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
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ + 28) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ + 20) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ + 33) }),
      }),
    }),
    Object.freeze({
      id: 'horse_trough_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(TROUGH_X1 + 8), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(TROUGH_X1 + 3), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(TROUGH_X1 + 10), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ) }),
      }),
    }),
    Object.freeze({
      id: 'west_bench_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(45), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(37), y: staticToY(FLOOR1_TOP + 8), z: staticToZ(PAV_CZ) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(47), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ) }),
      }),
    }),
    Object.freeze({
      id: 'fire_bucket_rack_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(45), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(56) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(37), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(56) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(49), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(56) }),
      }),
    }),
    Object.freeze({
      id: 'pavilion_beacon_light_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ + 23) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(77), z: staticToZ(PAV_CZ) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(PAV_CX), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(PAV_CZ + 28) }),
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
      at: Object.freeze([staticToX(PAV_CX), staticToY(FLOOR1_TOP + 1), staticToZ(PAV_CZ + 20)]),
    }),
    Object.freeze({
      id: 'horse_trough_station',
      kind: 'station',
      domain: 'watering',
      socket: 'horse_trough_socket',
      at: Object.freeze([staticToX(TROUGH_X1 + 3), staticToY(FLOOR1_TOP + 1), staticToZ(PAV_CZ)]),
    }),
    Object.freeze({
      id: 'west_rest_bench',
      kind: 'seat',
      socket: 'west_bench_socket',
      at: Object.freeze([staticToX(37), staticToY(FLOOR1_TOP + 8), staticToZ(PAV_CZ)]),
    }),
    Object.freeze({
      id: 'fire_bucket_rack',
      kind: 'storage',
      slots: 4,
      accepts: Object.freeze(['bucket', 'water_vessel']),
      socket: 'fire_bucket_rack_socket',
      at: Object.freeze([staticToX(37), staticToY(FLOOR1_TOP + 1), staticToZ(56)]),
    }),
    Object.freeze({
      id: 'pavilion_beacon_light',
      kind: 'light',
      socket: 'pavilion_beacon_light_socket',
      at: Object.freeze([staticToX(PAV_CX), staticToY(77), staticToZ(PAV_CZ)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地城镇公共石砌水井亭',
  nameEn: 'Town Square Bronze-Eave Well Pavilion',
  buildingRole: 'territory_civic_well_pavilion',
  tier: 1,
  voxelSizeMeters: VS,
  plan: Object.freeze([EXT_X0, EXT_X1, EXT_Z0, EXT_Z1]),
  grade: GRADE,
  plate: EAVES_PLATE,
  span: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  doorW: +(36 * VS).toFixed(4),
  doorH: +(61 * VS).toFixed(4),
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
      z: staticToZ(EXT_Z1 - 8),
      clearWidthM: +(36 * VS).toFixed(4),
      clearHeightM: +(61 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_plaza_stair',
      side: 'rear',
      x: staticToX(PAV_CX),
      y: staticToY(FLOOR1_TOP + 1),
      z: staticToZ(EXT_Z0 + 8),
      clearWidthM: +(36 * VS).toFixed(4),
      clearHeightM: +(61 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_plaza_stair',
      side: 'left',
      x: staticToX(EXT_X0 + 8),
      y: staticToY(FLOOR1_TOP + 1),
      z: staticToZ(PAV_CZ),
      clearWidthM: +(36 * VS).toFixed(4),
      clearHeightM: +(61 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_plaza_stair',
      side: 'right',
      x: staticToX(EXT_X1 - 8),
      y: staticToY(FLOOR1_TOP + 1),
      z: staticToZ(PAV_CZ),
      clearWidthM: +(36 * VS).toFixed(4),
      clearHeightM: +(61 * VS).toFixed(4),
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
        min: Object.freeze({ x: staticToX(26), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(26) }),
        max: Object.freeze({ x: staticToX(148), y: staticToY(EAVES_PLATE), z: staticToZ(148) }),
      }),
    }),
  ]),
});

// =========================================================================
// Voxel Geometry Helpers
// =========================================================================

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = null) {
  const fn = getPainter(surface, hex);
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const applyWeather = mat !== MAT_GLOW;
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const base = fn(x, y, z);
        const c = applyWeather ? shadeHex(base, weatherFactor(surface, x, y, z)) : base;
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
  const bound = Math.ceil(radOuter) + 1;
  for (let dz = -bound; dz <= bound; dz += 1) {
    const z = cz + dz;
    if (z < 0 || z >= g.dimZ) continue;
    for (let dx = -bound; dx <= bound; dx += 1) {
      const x = cx + dx;
      if (x < 0 || x >= g.dimX) continue;
      const d = octMetric(dx, dz);
      if (d <= radOuter && d >= radInner) {
        const c = shadeHex(fn(x, y, z), weatherFactor(surface, x, y, z));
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "central_civic_well_shaft",
    closedShell: true,
    initialMass: 0,
    capacityL: 2051,
    spillRimY: 1.5625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "central_civic_well_shaft_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.0313,
          y: 1.5625,
          z: -0.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.5,
      }),
      Object.freeze({
        id: "central_civic_well_shaft_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.0313,
          y: 1.7125,
          z: -0.5063,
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
    id: "east_horse_watering_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 879,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_horse_watering_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.0313,
          y: 1.1875,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: "east_horse_watering_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.0313,
          y: 1.3375,
          z: -0.6313,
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
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "central_civic_well_shaft_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -0.0313,
      y: 1.8125,
      z: -0.0313,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const isCtxOnly = id && typeof id === 'object';
  const resolvedId = isCtxOnly ? entryId : (id || entryId);
  const resolvedCtx = isCtxOnly ? id : (ctx || {});
  const lodLevel = resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...resolvedCtx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED GRANITE CIVIC PLAZA PLINTH, TERRACE & FOUR CARDINAL STAIRS
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 2, EXT_Z1, 'ashlar', PAL.graniteDeep);
  fillBox(g, EXT_X0 + 1, APRON_TOP, EXT_Z0 + 1, EXT_X1 - 1, APRON_TOP, EXT_Z1 - 1, 'ashlar', PAL.graniteMid);

  // Two-stepped dressed granite civic plaza terrace (y = 4..8)
  fillBox(g, 18, 4, 18, 156, 5, 156, 'ashlar', PAL.graniteMid);
  fillBox(g, 23, 6, 23, 151, FLOOR1_TOP, 151, 'ashlar', PAL.graniteLight);
  fillBox(g, 26, FLOOR1_TOP, 26, 148, FLOOR1_TOP, 148, 'ashlar', PAL.paverWarm);
  // Decorative granite coping border around plaza deck
  fillBox(g, 23, FLOOR1_TOP, 23, 151, FLOOR1_TOP, 25, 'ashlar', PAL.graniteCap);
  fillBox(g, 23, FLOOR1_TOP, 149, 151, FLOOR1_TOP, 151, 'ashlar', PAL.graniteCap);
  fillBox(g, 23, FLOOR1_TOP, 23, 25, FLOOR1_TOP, 151, 'ashlar', PAL.graniteCap);
  fillBox(g, 149, FLOOR1_TOP, 23, 151, FLOOR1_TOP, 151, 'ashlar', PAL.graniteCap);

  // Four wide walkable cardinal staircases ascending onto the plaza terrace
  for (const [sx0, sz0, sx1, sz1, axis, dir] of [
    [PAV_CX - 18, 151, PAV_CX + 18, 161, 'z', 1],
    [PAV_CX - 18, 13, PAV_CX + 18, 23, 'z', -1],
    [13, PAV_CZ - 18, 23, PAV_CZ + 18, 'x', -1],
    [151, PAV_CZ - 18, 161, PAV_CZ + 18, 'x', 1],
  ]) {
    for (let s = 0; s < 3; s += 1) {
      const sy = 7 - s * 2;
      if (axis === 'z') {
        const za = dir > 0 ? sz0 + s * 3 : sz1 - s * 3 - 3;
        const zb = dir > 0 ? sz0 + s * 3 + 3 : sz1 - s * 3;
        fillBox(g, sx0, APRON_TOP + 1, za, sx1, Math.max(APRON_TOP + 1, sy), zb, 'ashlar', PAL.graniteCap);
      } else {
        const xa = dir > 0 ? sx0 + s * 3 : sx1 - s * 3 - 3;
        const xb = dir > 0 ? sx0 + s * 3 + 3 : sx1 - s * 3;
        fillBox(g, xa, APRON_TOP + 1, sz0, xb, Math.max(APRON_TOP + 1, sy), sz1, 'ashlar', PAL.graniteCap);
      }
    }
  }

  // Carved corner balustrades & 4 corner stone lantern bollards with bronze caps
  for (const [bx, bz] of [[26, 26], [148, 26], [26, 148], [148, 148]]) {
    const dx = bx < PAV_CX ? 1 : -1;
    const dz = bz < PAV_CZ ? 1 : -1;
    // Stepped corner stone bollard post
    fillBox(g, bx - 3, FLOOR1_TOP + 1, bz - 3, bx + 3, FLOOR1_TOP + 3, bz + 3, 'ashlar', PAL.graniteMid);
    fillBox(g, bx - 2, FLOOR1_TOP + 4, bz - 2, bx + 2, FLOOR1_TOP + 14, bz + 2, 'ashlar', PAL.graniteLight);
    fillBox(g, bx - 4, FLOOR1_TOP + 15, bz - 4, bx + 4, FLOOR1_TOP + 17, bz + 4, 'ashlar', PAL.graniteCap);
    fillBox(g, bx - 2, FLOOR1_TOP + 18, bz - 2, bx + 2, FLOOR1_TOP + 20, bz + 2, 'metal', PAL.bronzeMid, MAT_METAL);
    // Low stone balustrade arms framing the stairs with carved recessed panels
    fillBox(g, bx, FLOOR1_TOP + 1, bz - 1, bx + dx * 33, FLOOR1_TOP + 8, bz + 1, 'ashlar', PAL.graniteMid);
    fillBox(g, bx, FLOOR1_TOP + 9, bz - 2, bx + dx * 33, FLOOR1_TOP + 10, bz + 2, 'ashlar', PAL.graniteCap);
    fillBox(g, bx - 1, FLOOR1_TOP + 1, bz, bx + 1, FLOOR1_TOP + 8, bz + dz * 33, 'ashlar', PAL.graniteMid);
    fillBox(g, bx - 2, FLOOR1_TOP + 9, bz, bx + 2, FLOOR1_TOP + 10, bz + dz * 33, 'ashlar', PAL.graniteCap);
    if (!isFar) {
      for (let b = 8; b <= 28; b += 7) {
        fillBox(g, bx + dx * b, FLOOR1_TOP + 2, bz - 2, bx + dx * (b + 1), FLOOR1_TOP + 8, bz + 2, 'ashlar', PAL.graniteLight);
        fillBox(g, bx - 2, FLOOR1_TOP + 2, bz + dz * b, bx + 2, FLOOR1_TOP + 8, bz + dz * (b + 1), 'ashlar', PAL.graniteLight);
      }
    }
  }

  // -------------------------------------------------------------------------
  // 2. DRY-MASONRY OCTAGONAL CENTRAL WELL & OAK WINDLASS STANDARDS
  // -------------------------------------------------------------------------
  // Stepped octagonal well apron & raised curb (y = 9..24)
  fillOctRing(g, PAV_CX, FLOOR1_TOP + 1, PAV_CZ, WELL_OUTER_R + 4, WELL_INNER_R, 'ashlar', PAL.graniteCap);
  fillOctRing(g, PAV_CX, FLOOR1_TOP + 2, PAV_CZ, WELL_OUTER_R + 2, WELL_INNER_R, 'ashlar', PAL.graniteLight);
  for (let y = FLOOR1_TOP + 3; y <= WELL_RIM_Y - 2; y += 1) {
    fillOctRing(g, PAV_CX, y, PAV_CZ, WELL_OUTER_R, WELL_INNER_R, 'ashlar', y % 4 === 0 ? PAL.graniteMid : PAL.graniteLight);
  }
  fillOctRing(g, PAV_CX, WELL_RIM_Y - 1, PAV_CZ, WELL_OUTER_R + 1, WELL_INNER_R - 1, 'ashlar', PAL.graniteLight);
  fillOctRing(g, PAV_CX, WELL_RIM_Y, PAV_CZ, WELL_OUTER_R + 2, WELL_INNER_R - 1, 'ashlar', PAL.graniteCap);

  // Carve hollow dry-masonry octagonal well shaft down to y = 4 (ZERO baked water voxels!)
  clearOctDisk(g, PAV_CX, WELL_FLOOR_Y + 1, WELL_RIM_Y + 2, PAV_CZ, WELL_INNER_R - 0.5);
  // Dark stone well shaft floor at y = 3
  fillOctRing(g, PAV_CX, WELL_FLOOR_Y, PAV_CZ, WELL_INNER_R, 0, 'ashlar', PAL.wellLining);

  // Pair of carved oak windlass A-frame standards anchored onto West & East well curb
  for (const sx of [PAV_CX - 17, PAV_CX + 17]) {
    fillBox(g, sx - 2, WELL_RIM_Y, PAV_CZ - 3, sx + 2, 49, PAV_CZ + 3, 'timber', PAL.oakDark);
    fillBox(g, sx - 3, WELL_RIM_Y + 1, PAV_CZ - 4, sx + 3, WELL_RIM_Y + 4, PAV_CZ + 4, 'metal', PAL.ironDark, MAT_METAL);
    // Bronze bearing saddle at windlass axle height (y = 43..47)
    fillBox(g, sx - 3, 43, PAV_CZ - 3, sx + 3, 47, PAV_CZ + 3, 'metal', PAL.bronzeMid, MAT_METAL);
    // Carved oak finial cap above each standard
    fillBox(g, sx - 3, 50, PAV_CZ - 4, sx + 3, 52, PAV_CZ + 4, 'timber', PAL.oakLight);
  }

  // -------------------------------------------------------------------------
  // 3. EAST DRY-STONE HORSE WATERING TROUGH (waterLayout v2) & WEST REST BENCH
  // -------------------------------------------------------------------------
  // East horse-watering trough (x = 125..146, z = 72..102, floor y = 9, rim y = 18)
  fillBox(g, TROUGH_X0, FLOOR1_TOP + 1, TROUGH_Z0, TROUGH_X1, 18, TROUGH_Z1, 'ashlar', PAL.graniteMid);
  clearBox(g, TROUGH_X0 + 3, 10, TROUGH_Z0 + 3, TROUGH_X1 - 3, 21, TROUGH_Z1 - 3);
  fillBox(g, TROUGH_X0 + 3, 9, TROUGH_Z0 + 3, TROUGH_X1 - 3, 9, TROUGH_Z1 - 3, 'ashlar', PAL.wellLining);
  // Chamfered granite coping along trough rim
  fillBox(g, TROUGH_X0, 18, TROUGH_Z0, TROUGH_X1, 18, TROUGH_Z0 + 2, 'ashlar', PAL.graniteCap);
  fillBox(g, TROUGH_X0, 18, TROUGH_Z1 - 2, TROUGH_X1, 18, TROUGH_Z1, 'ashlar', PAL.graniteCap);
  fillBox(g, TROUGH_X0, 18, TROUGH_Z0, TROUGH_X0 + 2, 18, TROUGH_Z1, 'ashlar', PAL.graniteCap);
  fillBox(g, TROUGH_X1 - 2, 18, TROUGH_Z0, TROUGH_X1, 18, TROUGH_Z1, 'ashlar', PAL.graniteCap);

  // Carved stone spout pillar & bronze water spout on West edge of trough (feeding cascade)
  fillBox(g, TROUGH_X0 - 4, FLOOR1_TOP + 1, PAV_CZ - 4, TROUGH_X0, 27, PAV_CZ + 4, 'ashlar', PAL.graniteLight);
  fillBox(g, TROUGH_X0 - 5, 28, PAV_CZ - 5, TROUGH_X0 + 1, 29, PAV_CZ + 5, 'ashlar', PAL.graniteCap);
  fillBox(g, TROUGH_X0 - 1, 20, PAV_CZ - 1, TROUGH_X0 + 3, 23, PAV_CZ + 1, 'metal', PAL.bronzeBright, MAT_METAL);

  // West carved stone & oak resting bench (x = 31..41, z = 69..105)
  fillBox(g, 32, FLOOR1_TOP + 1, 72, 40, FLOOR1_TOP + 5, 76, 'ashlar', PAL.graniteMid);
  fillBox(g, 32, FLOOR1_TOP + 1, 98, 40, FLOOR1_TOP + 5, 102, 'ashlar', PAL.graniteMid);
  fillBox(g, 31, FLOOR1_TOP + 6, 69, 41, FLOOR1_TOP + 8, 105, 'timber', PAL.oakLight);
  // Solid connected bench backrest on outer west edge
  for (const bz of [72, 87, 102]) {
    fillBox(g, 31, FLOOR1_TOP + 8, bz - 1, 33, FLOOR1_TOP + 17, bz + 1, 'timber', PAL.oakDark);
  }
  fillBox(g, 31, FLOOR1_TOP + 14, 70, 33, FLOOR1_TOP + 17, 104, 'timber', PAL.oakMid);

  // NW Town Fire-Safety Bucket Rack (x = 32..40, z = 46..64)
  fillBox(g, 32, FLOOR1_TOP + 1, 48, 39, FLOOR1_TOP + 18, 51, 'timber', PAL.oakDark);
  fillBox(g, 32, FLOOR1_TOP + 1, 61, 39, FLOOR1_TOP + 18, 64, 'timber', PAL.oakDark);
  fillBox(g, 33, FLOOR1_TOP + 16, 48, 38, FLOOR1_TOP + 18, 64, 'timber', PAL.oakMid);
  for (const bz of [52, 57]) {
    fillBox(g, 33, FLOOR1_TOP + 1, bz, 38, FLOOR1_TOP + 7, bz + 3, 'timber', PAL.oakLight);
    fillBox(g, 33, FLOOR1_TOP + 4, bz, 38, FLOOR1_TOP + 4, bz + 3, 'metal', PAL.ironDark, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 4. FOUR STONE-SHOED OAK COLUMNS, ARCHITECTURAL RELIEF PIERS & PORTAL ARCHES
  // -------------------------------------------------------------------------
  const colOff = 33;
  const colCoords = [
    [PAV_CX - colOff, PAV_CZ - colOff],
    [PAV_CX + colOff, PAV_CZ - colOff],
    [PAV_CX - colOff, PAV_CZ + colOff],
    [PAV_CX + colOff, PAV_CZ + colOff],
  ];

  // ArchitecturalRelief stepped granite piers + carved cardinal portal arches on all 4 bays
  const graniteStonePaint = getPainter('ashlar', PAL.graniteLight);
  const graniteTrimPaint = getPainter('ashlar', PAL.graniteCap);
  const archOakPaint = getPainter('timber', PAL.oakMid);
  const archJointPaint = getPainter('timber', PAL.oakDark);
  const archKeyPaint = getPainter('metal', PAL.bronzeBright);

  for (const [face, plane, centerU, pierU0, pierU1] of [
    ['front', PAV_CZ + colOff, PAV_CX, PAV_CX - colOff, PAV_CX + colOff],
    ['rear', PAV_CZ - colOff, PAV_CX, PAV_CX - colOff, PAV_CX + colOff],
    ['left', PAV_CX - colOff, PAV_CZ, PAV_CZ - colOff, PAV_CZ + colOff],
    ['right', PAV_CX + colOff, PAV_CZ, PAV_CZ - colOff, PAV_CZ + colOff],
  ]) {
    const wf = wallFrame(g, face, plane);
    steppedPier(wf, {
      center: pierU0,
      base: FLOOR1_TOP + 1,
      spring: 23,
      half: 3,
      stone: graniteStonePaint,
      trim: graniteTrimPaint,
    });
    steppedPier(wf, {
      center: pierU1,
      base: FLOOR1_TOP + 1,
      spring: 23,
      half: 3,
      stone: graniteStonePaint,
      trim: graniteTrimPaint,
    });
    archRing(wf, {
      center: centerU,
      spring: 67,
      radius: 17,
      thickness: 3,
      depth: 3,
      stone: archOakPaint,
      joint: archJointPaint,
      key: archKeyPaint,
    });
  }

  for (const [cx, cz] of colCoords) {
    // Seasoned oak column shaft rising cleanly from stepped granite piers (y = 24..79)
    fillBox(g, cx - 3, 24, cz - 3, cx + 3, 79, cz + 3, 'timber', PAL.oakMid);
    if (!isFar) {
      fillBox(g, cx - 4, 26, cz - 4, cx + 4, 28, cz + 4, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, cx - 4, 50, cz - 4, cx + 4, 51, cz + 4, 'metal', PAL.bronzeDark, MAT_METAL);
      fillBox(g, cx - 4, 74, cz - 4, cx + 4, 76, cz + 4, 'metal', PAL.bronzeDark, MAT_METAL);
    }
    // 3-tier carved timber dougong bracket capital
    fillBox(g, cx - 5, 78, cz - 5, cx + 5, 80, cz + 5, 'timber', PAL.oakDark);
    fillBox(g, cx - 6, 81, cz - 6, cx + 6, 83, cz + 6, 'timber', PAL.oakMid);
    fillBox(g, cx - 8, 84, cz - 8, cx + 8, 86, cz + 8, 'timber', PAL.oakDark);

    // Corner hanging bronze lantern bracket & glowing lantern (emissive_glow >= 2x2x2)
    const dirX = cx < PAV_CX ? -1 : 1;
    const dirZ = cz < PAV_CZ ? -1 : 1;
    const lx = cx + dirX * 6;
    const lz = cz + dirZ * 6;
    fillBox(g, cx, 73, cz, lx, 75, lz, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx, 70, lz, lx, 73, lz, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, 69, lz - 2, lx + 2, 69, lz + 2, 'metal', PAL.bronzeMid, MAT_METAL);
    fillBox(g, lx - 1, 65, lz - 1, lx + 1, 68, lz + 1, 'metal', PAL.lanternGlow, MAT_GLOW);
    fillBox(g, lx - 2, 64, lz - 2, lx + 2, 64, lz + 2, 'metal', PAL.ironDark, MAT_METAL);
  }

  // Four-sided perimeter oak tie-beams & carved cornice frieze (y = 82..90)
  fillBox(g, PAV_CX - colOff - 3, 82, PAV_CZ - colOff - 3, PAV_CX + colOff + 3, 90, PAV_CZ - colOff + 3, 'timber', PAL.oakDark);
  fillBox(g, PAV_CX - colOff - 3, 82, PAV_CZ + colOff - 3, PAV_CX + colOff + 3, 90, PAV_CZ + colOff + 3, 'timber', PAL.oakDark);
  fillBox(g, PAV_CX - colOff - 3, 82, PAV_CZ - colOff - 3, PAV_CX - colOff + 3, 90, PAV_CZ + colOff + 3, 'timber', PAL.oakDark);
  fillBox(g, PAV_CX + colOff - 3, 82, PAV_CZ - colOff - 3, PAV_CX + colOff + 3, 90, PAV_CZ + colOff + 3, 'timber', PAL.oakDark);

  // Diagonal knee braces tying columns into the perimeter beam ring
  for (const [cx, cz] of colCoords) {
    const ix = cx < PAV_CX ? 1 : -1;
    const iz = cz < PAV_CZ ? 1 : -1;
    for (let k = 0; k < 8; k += 1) {
      fillBox(g, cx + ix * (3 + k), 74 + k, cz - 1, cx + ix * (4 + k), 75 + k, cz + 1, 'timber', PAL.oakLight);
      fillBox(g, cx - 1, 74 + k, cz + iz * (3 + k), cx + 1, 75 + k, cz + iz * (4 + k), 'timber', PAL.oakLight);
    }
  }

  // Crossed central ceiling beams & central hanging bronze pavilion lantern
  fillBox(g, PAV_CX - colOff, 86, PAV_CZ - 2, PAV_CX + colOff, 89, PAV_CZ + 2, 'timber', PAL.oakMid);
  fillBox(g, PAV_CX - 2, 86, PAV_CZ - colOff, PAV_CX + 2, 89, PAV_CZ + colOff, 'timber', PAL.oakMid);
  fillBox(g, PAV_CX, 80, PAV_CZ, PAV_CX, 86, PAV_CZ, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, PAV_CX - 3, 79, PAV_CZ - 3, PAV_CX + 3, 80, PAV_CZ + 3, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, PAV_CX - 2, 75, PAV_CZ - 2, PAV_CX + 2, 78, PAV_CZ + 2, 'metal', PAL.lanternGlow, MAT_GLOW);
  fillBox(g, PAV_CX - 3, 74, PAV_CZ - 3, PAV_CX + 3, 74, PAV_CZ + 3, 'metal', PAL.ironDark, MAT_METAL);

  // Forged-iron banner arms on front (+Z) and rear (-Z) columns for 4 civic banners
  for (const [cx, cz, dirZ] of [
    [PAV_CX - colOff, PAV_CZ + colOff, 1],
    [PAV_CX + colOff, PAV_CZ + colOff, 1],
    [PAV_CX - colOff, PAV_CZ - colOff, -1],
    [PAV_CX + colOff, PAV_CZ - colOff, -1],
  ]) {
    fillBox(g, cx - 1, 78, cz, cx + 1, 79, cz + dirZ * 5, 'metal', PAL.ironDark, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 5. DOUBLE-TIER BRONZE-EAVE PYRAMIDAL SLATE ROOF & GLAZED CLERESTORY DRUM
  // -------------------------------------------------------------------------
  const tileFn = getPainter('tile', PAL.slateTile);
  const tileDarkFn = getPainter('tile', PAL.slateDark);
  const bronzeFn = getPainter('metal', PAL.bronzeBright);

  // Solid oak eaves soffit bridging perimeter beams (half=36) out to overhanging eaves (half=49)
  fillBox(g, PAV_CX - 49, 88, PAV_CZ - 49, PAV_CX + 49, 90, PAV_CZ + 49, 'timber', PAL.oakDark);
  clearBox(g, PAV_CX - 29, 88, PAV_CZ - 29, PAV_CX + 29, 90, PAV_CZ + 29);

  // Lower sweeping pyramidal blue-slate roof with bronze hip ridges (y = 90..110)
  for (let dy = 0; dy <= 20; dy += 1) {
    const t = dy / 20;
    const rOut = Math.round(51 - t * 25);
    const rIn = Math.max(19, rOut - 7);
    const y = 90 + dy;
    for (let dz = -rOut; dz <= rOut; dz += 1) {
      for (let dx = -rOut; dx <= rOut; dx += 1) {
        const m = Math.max(Math.abs(dx), Math.abs(dz));
        if (m <= rOut && m >= rIn) {
          const isHip = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && m >= rOut - 2;
          const isEaveTrim = dy === 0 && m >= rOut - 1;
          const kick = dy <= 3 && isHip ? 1 : 0;
          const x = PAV_CX + dx;
          const z = PAV_CZ + dz;
          const ry = y + kick;
          if (isHip || isEaveTrim) {
            g.set(x, ry, z, shadeHex(bronzeFn(x, ry, z), weatherFactor('metal', x, ry, z)), MAT_METAL);
          } else {
            const base = (dy % 2 === 0 ? tileFn : tileDarkFn)(x, ry, z);
            g.set(x, ry, z, shadeHex(base, weatherFactor('tile', x, ry, z)));
          }
        }
      }
    }
  }

  // Glazed oak clerestory lantern drum between roof tiers (y = 109..122, 4 glassPanes!)
  for (let y = 109; y <= 122; y += 1) {
    const rOut = y >= 120 ? 28 : 23;
    const rIn = 19;
    fillBox(g, PAV_CX - rOut, y, PAV_CZ - rOut, PAV_CX + rOut, y, PAV_CZ + rOut, 'timber', y === 109 || y >= 120 ? PAL.oakDark : PAL.oakMid);
    clearBox(g, PAV_CX - rIn, y, PAV_CZ - rIn, PAV_CX + rIn, y, PAV_CZ + rIn);
  }
  const clerestoryStonePaint = getPainter('timber', PAL.oakLight);
  const clerestoryJointPaint = getPainter('timber', PAL.oakDark);
  const clerestoryKeyPaint = getPainter('metal', PAL.bronzeMid);

  for (const [face, plane, gx, gz, rotY] of [
    ['front', PAV_CZ + 22, PAV_CX, PAV_CZ + 22, 0],
    ['rear', PAV_CZ - 22, PAV_CX, PAV_CZ - 22, 0],
    ['left', PAV_CX - 22, PAV_CX - 22, PAV_CZ, Math.PI * 0.5],
    ['right', PAV_CX + 22, PAV_CX + 22, PAV_CZ, Math.PI * 0.5],
  ]) {
    if (rotY === 0) {
      clearBox(g, gx - 8, 111, gz - 3, gx + 8, 118, gz + 3);
      if (!isFar) fillBox(g, gx, 111, gz, gx, 118, gz, 'timber', PAL.oakDark);
    } else {
      clearBox(g, gx - 3, 111, gz - 8, gx + 3, 118, gz + 8);
      if (!isFar) fillBox(g, gx, 111, gz, gx, 118, gz, 'timber', PAL.oakDark);
    }
    const cwf = wallFrame(g, face, plane);
    archRing(cwf, {
      center: rotY === 0 ? PAV_CX : PAV_CZ,
      spring: 112,
      radius: 6,
      thickness: 2,
      depth: 2,
      stone: clerestoryStonePaint,
      joint: clerestoryJointPaint,
      key: clerestoryKeyPaint,
    });
    glassSpecs.push({
      cellX: gx + 0.5,
      cellY: 114.5,
      cellZ: gz + 0.5,
      rot: [0, rotY, 0],
      wCells: 15,
      hCells: 8,
      tint: PAL.clerestoryGlass,
    });
  }

  // Upper sweeping pyramidal blue-slate roof with bronze hip ridges (y = 120..142)
  for (let dy = 0; dy <= 22; dy += 1) {
    const t = dy / 22;
    const rOut = Math.max(3, Math.round(32 * (1 - t * 0.9)));
    const rIn = dy >= 17 ? 0 : (dy <= 3 ? 19 : Math.max(0, rOut - 6));
    const y = 120 + dy;
    for (let dz = -rOut; dz <= rOut; dz += 1) {
      for (let dx = -rOut; dx <= rOut; dx += 1) {
        const m = Math.max(Math.abs(dx), Math.abs(dz));
        if (m <= rOut && m >= rIn) {
          const isHip = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && m >= rOut - 1;
          const isEaveTrim = dy === 0 && m >= rOut - 1;
          const x = PAV_CX + dx;
          const z = PAV_CZ + dz;
          if (isHip || isEaveTrim) {
            g.set(x, y, z, shadeHex(bronzeFn(x, y, z), weatherFactor('metal', x, y, z)), MAT_METAL);
          } else {
            const base = (dy % 2 === 0 ? tileFn : tileDarkFn)(x, y, z);
            g.set(x, y, z, shadeHex(base, weatherFactor('tile', x, y, z)));
          }
        }
      }
    }
  }

  // Bronze lotus finial pedestal crowning the upper roof (y = 143..146 -> 9.1875m total height)
  fillBox(g, PAV_CX - 3, 143, PAV_CZ - 3, PAV_CX + 3, 144, PAV_CZ + 3, 'metal', PAL.bronzeMid, MAT_METAL);
  fillBox(g, PAV_CX - 2, 145, PAV_CZ - 2, PAV_CX + 2, 145, PAV_CZ + 2, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, PAV_CX - 1, 146, PAV_CZ - 1, PAV_CX + 1, 146, PAV_CZ + 1, 'metal', PAL.bronzeBright, MAT_METAL);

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
      position: [map.toX(PAV_CX - colOff + 0.5), map.toY(77.5), map.toZ(PAV_CZ + colOff + 5.5)],
      rotation: [0, 0, 0],
      size: [+(8 * VS).toFixed(4), +(23 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerAzure,
    },
    {
      id: 'front_right_civic_banner',
      position: [map.toX(PAV_CX + colOff + 0.5), map.toY(77.5), map.toZ(PAV_CZ + colOff + 5.5)],
      rotation: [0, 0, 0],
      size: [+(8 * VS).toFixed(4), +(23 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerGold,
    },
    {
      id: 'rear_left_civic_banner',
      position: [map.toX(PAV_CX - colOff + 0.5), map.toY(77.5), map.toZ(PAV_CZ - colOff - 5.5)],
      rotation: [0, Math.PI, 0],
      size: [+(8 * VS).toFixed(4), +(23 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerGold,
    },
    {
      id: 'rear_right_civic_banner',
      position: [map.toX(PAV_CX + colOff + 0.5), map.toY(77.5), map.toZ(PAV_CZ - colOff - 5.5)],
      rotation: [0, Math.PI, 0],
      size: [+(8 * VS).toFixed(4), +(23 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerAzure,
    },
  ];

  // MANDATORY inspectGrid hook invoked via finish() prior to meshWithBakedAO
  const res = finish(resolvedId, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // -------------------------------------------------------------------------
  // 7. SEPARABLE KINETIC CHILD SUBMESHES (ZERO DOUBLE-OFFSET)
  // -------------------------------------------------------------------------
  // Child 1: `well_windlass_drum` (horizontal oak hoisting drum + coiled rope + east iron crank)
  const gDrum = new VoxelCraftGrid(46, 16, 14, { voxelSizeMeters: VS });
  // Iron axle spanning across both standards (x = 5..40, centered at y = 3..4 -> 4.0 cells from bottom)
  fillBox(gDrum, 5, 3, 5, 40, 4, 7, 'metal', PAL.ironDark, MAT_METAL);
  // Lathe-turned oak drum (x = 9..36, y = 1..6, z = 4..8)
  fillBox(gDrum, 9, 1, 4, 36, 6, 8, 'timber', PAL.oakLight);
  // Coiled hemp rope bands around the middle of the drum (y = 0..7, z = 3..9)
  fillBox(gDrum, 17, 0, 3, 28, 7, 9, 'timber', PAL.ropeTan);
  // Forged-iron end flanges on drum
  fillBox(gDrum, 9, 0, 3, 10, 7, 9, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(gDrum, 35, 0, 3, 36, 7, 9, 'metal', PAL.bronzeDark, MAT_METAL);
  // Forged-iron crank arm & oak grip handle on East end (x = 38..44)
  fillBox(gDrum, 38, 3, 5, 40, 11, 7, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gDrum, 40, 9, 5, 44, 11, 7, 'timber', PAL.oakDark);

  const windlassWorldPos = [map.toX(PAV_CX + 2), map.toY(45.5), map.toZ(PAV_CZ + 0.5)];
  const windlassChild = buildKineticChild(
    'well_windlass_drum',
    gDrum,
    0,
    4,
    0,
    windlassWorldPos,
    lodLevel
  );

  // Child 2: `well_weathervane_spire` (bronze weathervane arrow & town crest pennant atop spire)
  const gVane = new VoxelCraftGrid(20, 16, 20, { voxelSizeMeters: VS });
  fillBox(gVane, 9, 0, 9, 10, 12, 10, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(gVane, 3, 6, 9, 16, 8, 10, 'metal', PAL.bronzeMid, MAT_METAL);
  // Arrowhead pointing +X and swallowtail pennant at -X
  fillBox(gVane, 15, 5, 9, 18, 9, 10, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(gVane, 2, 5, 9, 5, 10, 10, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(gVane, 9, 12, 9, 10, 13, 10, 'metal', PAL.bronzeBright, MAT_METAL);

  const vaneWorldPos = [map.toX(PAV_CX + 0.5), map.toY(146.5), map.toZ(PAV_CZ + 0.5)];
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
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,9.25,9.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":3.9,"hz":3.9,"floorY":0,"ceiling":7.8625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
