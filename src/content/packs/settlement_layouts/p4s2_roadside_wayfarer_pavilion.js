/**
 * @file src/content/packs/settlement_layouts/p4s2_roadside_wayfarer_pavilion.js
 * Phase 4 (Wave P4B09 Seat neon03) Building Upgrade:
 * `c1_settle_landmark_roadside_wayfarer_pavilion` - Roadside Six-Column Wayfarer Pavilion & Milestone
 * (官道歇脚六柱石亭与指路碑).
 *
 * Architectural & Engineering Guarantees:
 *  - Grounded bluestone kingdom highway resting apron and stepped hexagonal podium flush at
 *    y = 0 (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1) with unobstructed
 *    cardinal approach steps (`+Z` main face) and openwork stone-and-oak benches on the four
 *    diagonal bays.
 *  - Six-column chamfered stone-and-oak colonnade with forged-iron collar bands, 3-tier
 *    dougong bracket capitals, solid overlapping double-tier upturned hexagonal blue-tile
 *    roofs, recessed glazed clerestory drum (`glassPanes`), bronze finial spire, hanging
 *    pavilion lantern (`emissive_glow >= 2x2x2`), and royal highway emerald/gold pennants
 *    (`clothParts`).
 *  - East highway court: dressed granite milestone stele with bronze plaque, multi-directional
 *    oak signpost mast, and roadside notice kiosk.
 *  - West hitching & watering bay: dry-stone recessed horse watering trough (ZERO baked water
 *    voxels) backed by strict `waterLayout` v2 (pool + roadside spring spout cascade) and
 *    forged-iron hitching posts with bronze tie-rings (`detached_cells = 0`).
 *  - Two separable movable child submeshes (`wayfarer_notice_shutter` actuator/rotate,
 *    `wayfarer_road_lantern` oscillate) with strictly local vertices centered around pivot
 *    (zero double offset), `position`/`pivot`/`rotation`/`isBone`, and `buf.name = buf.materialKey`.
 *  - Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *    `waterLayout`, `atomicSpec`, `furnishingMeta`, `kineticParts`, `build`) passing
 *    `readAtomicSpec(entry)` without calling `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_landmark_roadside_wayfarer_pavilion';

// Exact grid lattice & even-aligned architectural datums
const VS = 0.08; // 0.08m voxel scale (12.5 cells/m)
const GRID_W = 152; // 12.16m X
const GRID_H = 116; // 9.28m Y
const GRID_D = 124; // 9.92m Z

// Outer grounded bluestone highway apron footprint (strictly occupied -> exact tight bbox)
// X spans 10..142 (center = 76.5), Z spans 14..110 (center = 62.5), Y spans 0..108
const EXT_X0 = 10;
const EXT_X1 = 142;
const EXT_Z0 = 14;
const EXT_Z1 = 110;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 76.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 62.5

// Hexagonal pavilion center & datums
const PLAN_A = 16;
const PLAN_B = 136;
const PLAN_C = 18;
const PLAN_D = 106;
const PAV_CX = 74;
const PAV_CZ = 62;

// Vertical levels (all even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const APRON_TOP = 2; // 0.16m highway bluestone apron
const FLOOR1_TOP = 6; // 0.48m hexagonal bluestone resting podium
const PLATE = 64; // 5.12m lower blue-tile roof eave plate

// West dry-stone horse watering trough bounds
const TROUGH_X0 = 18;
const TROUGH_X1 = 34;
const TROUGH_Z0 = 54;
const TROUGH_Z1 = 70;

// Material keys
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Named kinetic child nodes
const NOTICE_SHUTTER_NODE = 'wayfarer_notice_shutter';
const ROAD_LANTERN_NODE = 'wayfarer_road_lantern';

// Static coordinate helpers aligned with exact occupied bbox center
const toStaticX = (gx) => +((gx - STATIC_CX) * VS).toFixed(4);
const toStaticY = (gy) => +(gy * VS).toFixed(4);
const toStaticZ = (gz) => +((gz - STATIC_CZ) * VS).toFixed(4);

// Kingdom Highway Bluestone, Oak & Blue-Tile Palette (distinctColorCount >> 6, zero colorHex=0)
const PAL = Object.freeze({
  plinth: 0x484f5a,
  bluestone: 0x6a7380,
  bluestoneLight: 0x8d96a3,
  carvedStone: 0xb1b7bf,
  paving: 0x7b828d,
  graniteStele: 0x87837a,
  slateTrough: 0x424c54,
  oakDark: 0x452c1b,
  oak: 0x6b4528,
  signWood: 0x91643a,
  blueTile: 0x2c455c,
  blueTileDark: 0x1e3142,
  iron: 0x2b3037,
  bronze: 0xc79744,
  bannerEmerald: 0x2e6b4e,
  bannerGold: 0xd49c3d,
  parchment: 0xe6dac0,
  lanternGlow: 0xffd275,
  clerestoryGlass: 0xdbe9f0,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PAV_CX,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - FLOOR1_TOP) * VS).toFixed(4); // 4.64m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(28 * VS).toFixed(4), // 2.24m
    height: +(46 * VS).toFixed(4), // 3.68m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: PAV_CX,
    cellY: FLOOR1_TOP,
    cellZ: PAV_CZ + 28,
    widthCells: 28,
    heightCells: 46,
  }),
  footprintMeters: Object.freeze([
    +((EXT_X1 - EXT_X0 + 1) * VS).toFixed(4),
    +((EXT_Z1 - EXT_Z0 + 1) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'hexagonal_wayfarer_pavilion_podium',
      name: '中央六柱歇脚石亭台与石凳区',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'wayfarer_pavilion_podium',
    }),
    Object.freeze({
      id: 'west_watering_trough_hitching_bay',
      name: '西侧饮马石槽与拴马桩区',
      floor: 0,
      floorY: toStaticY(APRON_TOP),
      ceilingM: STORY1_M,
      kind: 'horse_watering_bay',
    }),
    Object.freeze({
      id: 'east_highway_milestone_court',
      name: '东侧官道指路碑与驿路告示亭',
      floor: 0,
      floorY: toStaticY(APRON_TOP),
      ceilingM: STORY1_M,
      kind: 'milestone_court',
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({
      id: 'pavilion_bench_seating',
      floor: 0,
      bounds: Object.freeze([toStaticX(PAV_CX - 22), toStaticZ(PAV_CZ - 22), toStaticX(PAV_CX + 22), toStaticZ(PAV_CZ + 22)]),
      tag: 'wayfarer_stone_benches',
    }),
  ]),
});

// Strict WaterLayout v2 (roadside dry-stone horse watering trough + spring spout cascade)
function createWaterLayout(toX, toZ) {
  const px0 = toX(TROUGH_X0 + 2);
  const px1 = toX(TROUGH_X1 - 1);
  const pz0 = toZ(TROUGH_Z0 + 2);
  const pz1 = toZ(TROUGH_Z1 - 1);
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'roadside_horse_watering_trough',
        outlineXZ: Object.freeze([
          Object.freeze([px0, pz0]),
          Object.freeze([px0, pz1]),
          Object.freeze([px1, pz1]),
          Object.freeze([px1, pz0]),
        ]),
        bottomY: 0.32,
        levelY: 0.72,
        rimY: 0.88,
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'roadside_spring_spout_cascade',
        kind: 'cascade',
        source: Object.freeze([toX(TROUGH_X0 + 1.5), 1.28, toZ(PAV_CZ + 0.5)]),
        receiver: 'roadside_horse_watering_trough',
        landingXZ: Object.freeze([toX(TROUGH_X0 + 6.5), toZ(PAV_CZ + 0.5)]),
        widthM: 0.24,
        spanXZ: Object.freeze([0, 1]),
      }),
    ]),
  });
}

export const waterLayout = createWaterLayout(toStaticX, toStaticZ);

// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: NOTICE_SHUTTER_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(128), toStaticY(14), toStaticZ(78)]),
    angleRad: 1.45,
    speed: 1.35,
  }),
  Object.freeze({
    node: ROAD_LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toStaticX(120.5), toStaticY(42), toStaticZ(71.5)]),
    amplitude: 0.16,
    speed: 1.25,
  }),
]);

// Top-level lazy static furnishingMeta (strictly aligned with atomicSpec sockets)
export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'wayfarer_supply_box',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'highway_notice_board_socket',
      part: NOTICE_SHUTTER_NODE,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(130), y: toStaticY(APRON_TOP), z: toStaticZ(88) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(130), y: toStaticY(18), z: toStaticZ(80) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(130), y: toStaticY(APRON_TOP), z: toStaticZ(90) }),
      }),
    }),
    Object.freeze({
      id: 'pavilion_rest_bench_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ + 12) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX - 18), y: toStaticY(FLOOR1_TOP + 6), z: toStaticZ(PAV_CZ + 10) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ + 14) }),
      }),
    }),
    Object.freeze({
      id: 'wayfarer_supply_box_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX + 12), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ - 8) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX + 18), y: toStaticY(FLOOR1_TOP + 6), z: toStaticZ(PAV_CZ - 12) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX + 10), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ - 6) }),
      }),
    }),
    Object.freeze({
      id: 'pavilion_beacon_lantern_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX), y: toStaticY(54), z: toStaticZ(PAV_CZ) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ + 6) }),
      }),
    }),
  ]),
});

// Top-level lazy static atomicSpec v1 (passes readAtomicSpec without calling build())
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'highway_notice_station',
      kind: 'station',
      domain: 'trade',
      node: NOTICE_SHUTTER_NODE,
      socket: 'highway_notice_board_socket',
      at: Object.freeze([toStaticX(130), toStaticY(18), toStaticZ(78)]),
    }),
    Object.freeze({
      id: 'pavilion_wayfarer_seat',
      kind: 'seat',
      socket: 'pavilion_rest_bench_socket',
      at: Object.freeze([toStaticX(PAV_CX - 18), toStaticY(FLOOR1_TOP + 6), toStaticZ(PAV_CZ + 10)]),
    }),
    Object.freeze({
      id: 'wayfarer_supply_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['ration', 'water', 'torch', 'map']),
      socket: 'wayfarer_supply_box_socket',
      at: Object.freeze([toStaticX(PAV_CX + 18), toStaticY(FLOOR1_TOP + 6), toStaticZ(PAV_CZ - 12)]),
    }),
    Object.freeze({
      id: 'pavilion_hearth_lantern_light',
      kind: 'light',
      socket: 'pavilion_beacon_lantern_socket',
      at: Object.freeze([toStaticX(PAV_CX), toStaticY(54), toStaticZ(PAV_CZ)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'settle_landmark_roadside_wayfarer_pavilion',
  name: '官道歇脚六柱石亭与指路碑',
  nameEn: 'Roadside Six-Column Wayfarer Pavilion & Milestone',
  category: 'building',
  stories: 1,
  floors: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: 0,
  groundOffsetY: 0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  facadePlan,
  interiorMeta,
  waterLayout,
  palette: PAL,
});

// =========================================================================
// Helper builders (immediate integer color evaluation + 2x2x2 lattice sampling)
// =========================================================================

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

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = null) {
  const fn = getPainter(surface, hex);
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const quant = surface === 'ashlar' || surface === 'timber' || surface === 'tile';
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

function hexMetric(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az * 1.1547, ax + az * 0.57735);
}

function fillHexLayer(g, cx, y, cz, radOuter, radInner, surface, hex, mat = null) {
  if (y < 0 || y >= g.dimY) return;
  const fn = getPainter(surface, hex);
  const quant = surface === 'ashlar' || surface === 'timber' || surface === 'tile';
  const sy = quant ? (y & ~1) : y;
  const bound = Math.ceil(radOuter) + 2;
  for (let dz = -bound; dz <= bound; dz += 1) {
    const z = cz + dz;
    if (z < 0 || z >= g.dimZ) continue;
    const sz = quant ? (z & ~1) : z;
    for (let dx = -bound; dx <= bound; dx += 1) {
      const x = cx + dx;
      if (x < 0 || x >= g.dimX) continue;
      const h = hexMetric(dx, dz);
      if (h <= radOuter && h >= radInner) {
        const c = fn(quant ? (x & ~1) : x, sy, sz);
        if (mat) g.set(x, y, z, c, mat);
        else g.set(x, y, z, c);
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
  // 1. GROUNDED BLUESTONE HIGHWAY APRON & STEPPED HEXAGONAL PODIUM (y = 0..6)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 1, EXT_Z1, 'ashlar', PAL.plinth);
  fillBox(g, EXT_X0 + 1, APRON_TOP, EXT_Z0 + 1, EXT_X1 - 1, APRON_TOP, EXT_Z1 - 1, 'ashlar', PAL.paving);

  // Two-step carved hexagonal bluestone pavilion podium (y = 3..6)
  fillHexLayer(g, PAV_CX, 3, PAV_CZ, 36, 0, 'ashlar', PAL.bluestone);
  fillHexLayer(g, PAV_CX, 4, PAV_CZ, 36, 0, 'ashlar', PAL.bluestoneLight);
  fillHexLayer(g, PAV_CX, 5, PAV_CZ, 33, 0, 'ashlar', PAL.bluestone);
  fillHexLayer(g, PAV_CX, FLOOR1_TOP, PAV_CZ, 33, 0, 'ashlar', PAL.paving);
  fillHexLayer(g, PAV_CX, FLOOR1_TOP, PAV_CZ, 33, 31, 'ashlar', PAL.carvedStone);

  // Four cardinal stone approach steps ascending smoothly onto the hexagonal podium
  for (const [sx0, sz0, sx1, sz1, axis, dir] of [
    [PAV_CX - 10, PAV_CZ + 28, PAV_CX + 10, PAV_CZ + 36, 'z', 1],
    [PAV_CX - 10, PAV_CZ - 36, PAV_CX + 10, PAV_CZ - 28, 'z', -1],
    [PAV_CX - 38, PAV_CZ - 9, PAV_CX - 30, PAV_CZ + 9, 'x', -1],
    [PAV_CX + 30, PAV_CZ - 9, PAV_CX + 38, PAV_CZ + 9, 'x', 1],
  ]) {
    for (let s = 0; s < 2; s += 1) {
      const sy = 5 - s * 2;
      if (axis === 'z') {
        const za = dir > 0 ? sz0 + s * 4 : sz1 - s * 4 - 3;
        const zb = dir > 0 ? sz0 + s * 4 + 3 : sz1 - s * 4;
        fillBox(g, sx0, APRON_TOP + 1, za, sx1, sy, zb, 'ashlar', PAL.carvedStone);
      } else {
        const xa = dir > 0 ? sx0 + s * 4 : sx1 - s * 4 - 3;
        const xb = dir > 0 ? sx0 + s * 4 + 3 : sx1 - s * 4;
        fillBox(g, xa, APRON_TOP + 1, sz0, xb, sy, sz1, 'ashlar', PAL.carvedStone);
      }
    }
  }

  // -------------------------------------------------------------------------
  // 2. SIX-COLUMN STONE-AND-TIMBER COLONNADE, DOUGONG CAPITALS & BENCHES
  // -------------------------------------------------------------------------
  const colRad = 28;
  const colPts = [];
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const px = PAV_CX + Math.round(Math.cos(ang) * colRad);
    const pz = PAV_CZ + Math.round(Math.sin(ang) * colRad);
    colPts.push([px, pz]);
    // Carved stone drum plinth base
    fillBox(g, px - 3, FLOOR1_TOP + 1, pz - 3, px + 3, FLOOR1_TOP + 4, pz + 3, 'ashlar', PAL.carvedStone);
    fillBox(g, px - 2, FLOOR1_TOP + 5, pz - 2, px + 2, FLOOR1_TOP + 9, pz + 2, 'ashlar', PAL.bluestoneLight);
    // Seasoned oak column shaft (y = 16..56)
    fillBox(g, px - 2, FLOOR1_TOP + 10, pz - 2, px + 2, 56, pz + 2, 'timber', PAL.oak);
    if (!isFar) {
      fillBox(g, px - 3, FLOOR1_TOP + 11, pz - 3, px + 3, FLOOR1_TOP + 12, pz + 3, 'metal', PAL.iron, MAT_METAL);
      fillBox(g, px - 3, 53, pz - 3, px + 3, 54, pz + 3, 'metal', PAL.iron, MAT_METAL);
    }
    // 3-tier carved timber dougong bracket capital
    fillBox(g, px - 3, 55, pz - 3, px + 3, 56, pz + 3, 'timber', PAL.oakDark);
    fillBox(g, px - 4, 57, pz - 4, px + 4, 58, pz + 4, 'timber', PAL.oak);
    fillBox(g, px - 5, 59, pz - 5, px + 5, 60, pz + 5, 'timber', PAL.oakDark);
  }

  // Openwork stone-and-oak benches on the 4 diagonal hexagonal sides (keeping +Z & -Z bays wide open!)
  for (const [i0, i1] of [[0, 1], [2, 3], [3, 4], [5, 0]]) {
    const [x0, z0] = colPts[i0];
    const [x1, z1] = colPts[i1];
    for (let s = 2; s <= 12; s += 1) {
      const t = s / 14;
      const x = Math.round(x0 + (x1 - x0) * t);
      const z = Math.round(z0 + (z1 - z0) * t);
      fillBox(g, x - 2, FLOOR1_TOP + 1, z - 2, x + 2, FLOOR1_TOP + 4, z + 2, 'ashlar', PAL.bluestoneLight);
      fillBox(g, x - 2, FLOOR1_TOP + 5, z - 2, x + 2, FLOOR1_TOP + 6, z + 2, 'ashlar', PAL.carvedStone);
      // Outer timber backrest rail strictly connected to bench seat by solid uprights
      const dx = x - PAV_CX;
      const dz = z - PAV_CZ;
      const len = Math.hypot(dx, dz) || 1;
      const ox = x + Math.round((dx / len) * 2.0);
      const oz = z + Math.round((dz / len) * 2.0);
      fillBox(g, ox - 1, FLOOR1_TOP + 11, oz - 1, ox + 1, FLOOR1_TOP + 12, oz + 1, 'timber', PAL.oak);
      if (s % 2 === 0) {
        fillBox(g, ox, FLOOR1_TOP + 5, oz, ox, FLOOR1_TOP + 11, oz, 'timber', PAL.oakDark);
      }
    }
  }

  // Wayfarer supply coffer tucked neatly beside NE diagonal bench (x = 89..95, z = 47..53)
  fillBox(g, 89, FLOOR1_TOP + 1, 47, 95, FLOOR1_TOP + 5, 53, 'timber', PAL.oakDark);
  fillBox(g, 89, FLOOR1_TOP + 3, 47, 95, FLOOR1_TOP + 4, 53, 'metal', PAL.bronze, MAT_METAL);

  // Hexagonal timber tie-beam ring & frieze (y = 59..64)
  for (let y = 59; y <= 64; y += 1) {
    fillHexLayer(g, PAV_CX, y, PAV_CZ, 30, 26, 'timber', y === 64 ? PAL.oakDark : PAL.oak);
  }
  // Central oak ceiling tie-beams supporting the hanging central pavilion lantern (zero detached cells)
  fillBox(g, PAV_CX - 28, 61, PAV_CZ - 1, PAV_CX + 28, 62, PAV_CZ + 1, 'timber', PAL.oakDark);
  fillBox(g, PAV_CX - 1, 61, PAV_CZ - 26, PAV_CX + 1, 62, PAV_CZ + 26, 'timber', PAL.oakDark);
  // Central hanging bronze wayfarer pavilion lantern (emissive_glow >= 2x2x2)
  fillBox(g, PAV_CX, 57, PAV_CZ, PAV_CX, 61, PAV_CZ, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, PAV_CX - 2, 56, PAV_CZ - 2, PAV_CX + 2, 57, PAV_CZ + 2, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, PAV_CX - 1, 53, PAV_CZ - 1, PAV_CX + 1, 55, PAV_CZ + 1, 'metal', PAL.lanternGlow, MAT_GLOW);
  fillBox(g, PAV_CX - 2, 52, PAV_CZ - 2, PAV_CX + 2, 52, PAV_CZ + 2, 'metal', PAL.iron, MAT_METAL);

  // -------------------------------------------------------------------------
  // 3. DOUBLE-TIER SWEPT HEXAGONAL BLUE-TILE ROOF & CLERESTORY DRUM (y = 63..108)
  // -------------------------------------------------------------------------
  const tileFn = getPainter('tile', PAL.blueTile);
  const tileDarkFn = getPainter('tile', PAL.blueTileDark);

  // Solid timber eaves soffit bridging tie-beam ring (r=26..30) to lower roof eaves (r=38..44)
  fillHexLayer(g, PAV_CX, 63, PAV_CZ, 39, 26, 'timber', PAL.oakDark);
  fillHexLayer(g, PAV_CX, 64, PAV_CZ, 38, 26, 'timber', PAL.oak);

  // Lower swept hexagonal blue-tile roof (y = 63..78, solid overlapping 5-cell shell)
  for (let dy = 0; dy <= 15; dy += 1) {
    const t = dy / 15;
    const rOuter = 44 - t * 20;
    const rInner = Math.max(19, rOuter - 6);
    const y = 63 + dy;
    const bound = Math.ceil(rOuter) + 2;
    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const h = hexMetric(dx, dz);
        if (h <= rOuter && h >= rInner) {
          const ang = Math.atan2(dz, dx);
          const ridgeDist = Math.abs(((ang + Math.PI) % (Math.PI / 3)) - Math.PI / 6);
          const isHip = ridgeDist > 0.44;
          const kick = dy <= 2 && isHip ? 1 : 0;
          const x = PAV_CX + dx;
          const z = PAV_CZ + dz;
          const ry = y + kick;
          g.set(x, ry, z, (isHip ? tileDarkFn : tileFn)(x & ~1, ry & ~1, z & ~1));
        }
      }
    }
  }

  // Recessed glazed clerestory drum between roof tiers (y = 77..86, 4 glassPanes!)
  for (let y = 77; y <= 86; y += 1) {
    const rOut = y === 86 ? 26 : (y === 85 ? 24 : 22);
    fillHexLayer(g, PAV_CX, y, PAV_CZ, rOut, 19, 'timber', y === 77 || y >= 85 ? PAL.oakDark : PAL.oak);
  }
  for (const [gx, gz, rotY] of [
    [PAV_CX, PAV_CZ + 19, 0],
    [PAV_CX, PAV_CZ - 19, 0],
    [PAV_CX - 21, PAV_CZ, Math.PI * 0.5],
    [PAV_CX + 21, PAV_CZ, Math.PI * 0.5],
  ]) {
    if (rotY === 0) {
      clearBox(g, gx - 6, 79, gz - 2, gx + 6, 84, gz + 2);
      if (!isFar) fillBox(g, gx, 79, gz, gx, 84, gz, 'timber', PAL.oakDark);
    } else {
      clearBox(g, gx - 2, 79, gz - 6, gx + 2, 84, gz + 6);
      if (!isFar) fillBox(g, gx, 79, gz, gx, 84, gz, 'timber', PAL.oakDark);
    }
    glassSpecs.push({
      cellX: gx + 0.5,
      cellY: 81.5,
      cellZ: gz + 0.5,
      rot: [0, rotY, 0],
      wCells: 12,
      hCells: 6,
      tint: PAL.clerestoryGlass,
    });
  }

  // Upper swept hexagonal blue-tile roof (y = 85..102, solid overlapping spire)
  for (let dy = 0; dy <= 17; dy += 1) {
    const t = dy / 17;
    const rOuter = 29 * (1 - t * 0.88);
    const rInner = dy >= 13 ? 0 : (dy <= 2 ? 20 : Math.max(0, rOuter - 5));
    const y = 85 + dy;
    const bound = Math.ceil(rOuter) + 2;
    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const h = hexMetric(dx, dz);
        if (h <= rOuter && h >= rInner) {
          const ang = Math.atan2(dz, dx);
          const ridgeDist = Math.abs(((ang + Math.PI) % (Math.PI / 3)) - Math.PI / 6);
          const isHip = ridgeDist > 0.44;
          const x = PAV_CX + dx;
          const z = PAV_CZ + dz;
          g.set(x, y, z, (isHip ? tileDarkFn : tileFn)(x & ~1, y & ~1, z & ~1));
        }
      }
    }
  }
  // Bronze finial lotus & spire crowning the upper roof (y = 102..108)
  fillBox(g, PAV_CX - 2, 102, PAV_CZ - 2, PAV_CX + 2, 103, PAV_CZ + 2, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, PAV_CX - 1, 104, PAV_CZ - 1, PAV_CX + 1, 105, PAV_CZ + 1, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, PAV_CX, 106, PAV_CZ, PAV_CX, 108, PAV_CZ, 'metal', PAL.bronze, MAT_METAL);

  // Forged-iron pennant arms on front (+Z) & rear (-Z) pavilion columns
  for (const [px, pz, dirZ] of [
    [colPts[1][0], colPts[1][1], 1],
    [colPts[2][0], colPts[2][1], 1],
    [colPts[4][0], colPts[4][1], -1],
    [colPts[5][0], colPts[5][1], -1],
  ]) {
    fillBox(g, px - 1, 56, pz, px + 1, 57, pz + dirZ * 4, 'metal', PAL.iron, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 4. WEST DRY-STONE HORSE WATERING TROUGH (waterLayout v2) & HITCHING POSTS
  // -------------------------------------------------------------------------
  // Solid stone trough base & outer walls (x = 18..34, z = 54..70, floor y = 4, rim y = 11)
  fillBox(g, TROUGH_X0, APRON_TOP + 1, TROUGH_Z0, TROUGH_X1, 11, TROUGH_Z1, 'ashlar', PAL.bluestone);
  // Carve dry empty inner trough cavity (ZERO baked water voxels!)
  clearBox(g, TROUGH_X0 + 2, 5, TROUGH_Z0 + 2, TROUGH_X1 - 2, 12, TROUGH_Z1 - 2);
  fillBox(g, TROUGH_X0 + 2, 4, TROUGH_Z0 + 2, TROUGH_X1 - 2, 4, TROUGH_Z1 - 2, 'ashlar', PAL.slateTrough);
  // Chamfered carved stone trough rim coping
  fillBox(g, TROUGH_X0, 11, TROUGH_Z0, TROUGH_X1, 11, TROUGH_Z0 + 1, 'ashlar', PAL.carvedStone);
  fillBox(g, TROUGH_X0, 11, TROUGH_Z1 - 1, TROUGH_X1, 11, TROUGH_Z1, 'ashlar', PAL.carvedStone);
  fillBox(g, TROUGH_X0, 11, TROUGH_Z0, TROUGH_X0 + 1, 11, TROUGH_Z1, 'ashlar', PAL.carvedStone);
  fillBox(g, TROUGH_X1 - 1, 11, TROUGH_Z0, TROUGH_X1, 11, TROUGH_Z1, 'ashlar', PAL.carvedStone);

  // Carved stone roadside spring headwall & bronze pouring spout on West edge of trough
  fillBox(g, TROUGH_X0 - 3, APRON_TOP + 1, PAV_CZ - 4, TROUGH_X0, 21, PAV_CZ + 4, 'ashlar', PAL.bluestoneLight);
  fillBox(g, TROUGH_X0 - 4, 22, PAV_CZ - 5, TROUGH_X0 + 1, 23, PAV_CZ + 5, 'ashlar', PAL.carvedStone);
  fillBox(g, TROUGH_X0 - 1, 16, PAV_CZ - 1, TROUGH_X0 + 2, 17, PAV_CZ + 1, 'metal', PAL.bronze, MAT_METAL);

  // Forged-iron hitching posts with bronze tie-rings flanking the watering bay
  for (const hz of [38, 86]) {
    fillBox(g, 24, APRON_TOP + 1, hz - 1, 26, 15, hz + 1, 'metal', PAL.iron, MAT_METAL);
    fillBox(g, 23, 16, hz - 2, 27, 17, hz + 2, 'metal', PAL.bronze, MAT_METAL);
  }
  // Horizontal iron hitching rail connecting the two posts behind the trough? No, keep trough walkable!
  fillBox(g, 24, 13, 38, 26, 14, 48, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, 24, APRON_TOP + 1, 47, 26, 14, 48, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, 24, 13, 76, 26, 14, 86, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, 24, APRON_TOP + 1, 76, 26, 14, 77, 'metal', PAL.iron, MAT_METAL);

  // -------------------------------------------------------------------------
  // 5. EAST CARVED GRANITE MILESTONE STELE, SIGNPOST MAST & NOTICE KIOSK
  // -------------------------------------------------------------------------
  // Dressed granite milestone stele with bronze mileage plaque & stone cap (x = 128..136, z = 48..58)
  fillBox(g, 127, APRON_TOP + 1, 47, 137, 6, 59, 'ashlar', PAL.bluestone);
  fillBox(g, 129, 7, 49, 135, 25, 57, 'ashlar', PAL.graniteStele);
  fillBox(g, 128, 26, 48, 136, 28, 58, 'ashlar', PAL.carvedStone);
  fillBox(g, 130, 13, 57, 134, 21, 58, 'metal', PAL.bronze, MAT_METAL);

  // Multi-directional oak signpost mast & 3 directional signboards (x = 119..122, z = 61..64)
  fillBox(g, 118, APRON_TOP + 1, 60, 123, 6, 65, 'ashlar', PAL.carvedStone);
  fillBox(g, 119, 7, 61, 122, 46, 64, 'timber', PAL.oakDark);
  fillBox(g, 118, 47, 60, 123, 48, 65, 'metal', PAL.bronze, MAT_METAL);
  // Three wooden directional signboards + south cantilever arm for kinetic hanging road lantern
  fillBox(g, 119, 36, 51, 122, 40, 61, 'timber', PAL.signWood);
  fillBox(g, 122, 31, 61, 133, 35, 64, 'timber', PAL.signWood);
  fillBox(g, 108, 28, 61, 119, 32, 64, 'timber', PAL.signWood);
  // Forged-iron south lantern bracket arm (z = 64..72, y = 42..43)
  fillBox(g, 120, 42, 64, 121, 43, 72, 'metal', PAL.iron, MAT_METAL);

  // East roadside notice kiosk (x = 126..136, z = 73..79) housing kinetic hinged shutter
  fillBox(g, 126, APRON_TOP + 1, 73, 136, 13, 78, 'ashlar', PAL.bluestone);
  fillBox(g, 126, 14, 73, 136, 28, 77, 'timber', PAL.oakDark);
  fillBox(g, 128, 16, 77, 134, 26, 77, 'plaster', PAL.parchment); // posted royal highway notices
  // Pitched blue-tile notice kiosk rain hood (y = 29..33)
  for (let dy = 0; dy <= 3; dy += 1) {
    fillBox(g, 124 + dy, 29 + dy, 71 + dy, 138 - dy, 29 + dy, 81 - dy, 'tile', dy % 2 === 0 ? PAL.blueTile : PAL.blueTileDark);
  }

  // Required inspection hook BEFORE meshWithBakedAO
  effectiveCtx.inspectGrid?.(g, 'root');

  // -------------------------------------------------------------------------
  // 6. TIGHT-BBOX ALIGNED OVERLAYS, WATERLAYOUT V2 & KINETIC CHILDREN
  // -------------------------------------------------------------------------
  const mapper = computeTightMapper(g);
  const builtWaterLayout = createWaterLayout(mapper.toX, mapper.toZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(gs.cellX), mapper.toY(gs.cellY), mapper.toZ(gs.cellZ)]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([+(gs.wCells * VS).toFixed(4), +(gs.hCells * VS).toFixed(4)]),
        tint: gs.tint,
      }),
    ),
  );

  // 4 Royal highway emerald & gold pennants on the front & rear pavilion columns
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([mapper.toX(colPts[1][0] + 0.5), mapper.toY(49), mapper.toZ(colPts[1][1] + 3.8)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([0.48, 1.12]), tint: PAL.bannerEmerald, pin: 'top', amplitude: 0.065, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([mapper.toX(colPts[2][0] + 0.5), mapper.toY(49), mapper.toZ(colPts[2][1] + 3.8)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([0.48, 1.12]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.065, phase: 0.9 }),
    Object.freeze({ position: Object.freeze([mapper.toX(colPts[4][0] + 0.5), mapper.toY(49), mapper.toZ(colPts[4][1] - 3.2)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([0.48, 1.12]), tint: PAL.bannerEmerald, pin: 'top', amplitude: 0.065, phase: 0.5 }),
    Object.freeze({ position: Object.freeze([mapper.toX(colPts[5][0] + 0.5), mapper.toY(49), mapper.toZ(colPts[5][1] - 3.2)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([0.48, 1.12]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.065, phase: 1.3 }),
  ]);

  // Child 1: `wayfarer_notice_shutter` (actuator, rotate around Y hinge at left edge of notice kiosk)
  const gShutter = new VoxelCraftGrid(8, 12, 2, { voxelSizeMeters: VS });
  fillBox(gShutter, 0, 0, 0, 7, 11, 1, 'timber', PAL.oak);
  clearBox(gShutter, 1, 2, 0, 6, 9, 1);
  // Vertical oak mullion & bronze latch
  fillBox(gShutter, 3, 2, 0, 4, 9, 1, 'timber', PAL.oakDark);
  fillBox(gShutter, 6, 5, 1, 7, 6, 1, 'metal', PAL.bronze, MAT_METAL);
  const shutterPos = Object.freeze([
    mapper.toX(127.5),
    mapper.toY(15),
    mapper.toZ(78.2),
  ]);
  const shutterChild = buildKineticChild(NOTICE_SHUTTER_NODE, gShutter, 0, 0, 0.5, shutterPos, lodLevel);

  // Child 2: `wayfarer_road_lantern` (oscillate around Z from signpost cantilever arm, emissive_glow >= 2x2x2)
  const gLantern = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  fillBox(gLantern, 2, 8, 2, 3, 9, 3, 'metal', PAL.iron, MAT_METAL);
  fillBox(gLantern, 1, 6, 1, 4, 7, 4, 'metal', PAL.bronze, MAT_METAL);
  fillBox(gLantern, 2, 2, 2, 3, 5, 3, 'metal', PAL.lanternGlow, MAT_GLOW);
  fillBox(gLantern, 1, 0, 1, 4, 1, 4, 'metal', PAL.iron, MAT_METAL);
  const lanternPos = Object.freeze([
    mapper.toX(120.5),
    mapper.toY(42),
    mapper.toZ(71.5),
  ]);
  const lanternChild = buildKineticChild(ROAD_LANTERN_NODE, gLantern, 3, 9.5, 3, lanternPos, lodLevel);

  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: shutterPos }),
    Object.freeze({ ...kineticParts[1], pivot: lanternPos }),
  ]);

  // -------------------------------------------------------------------------
  // 7. FINALIZE STATIC MESH & ATTACH KINETIC CHILDREN + METADATA
  // -------------------------------------------------------------------------
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    waterLayout: builtWaterLayout,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: builtKineticParts,
  });

  for (const buf of handle.object3D?.buffers ?? []) {
    if (buf?.materialKey && !buf.name) buf.name = buf.materialKey;
  }

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(shutterChild, lanternChild);
    const origGet = handle.object3D.getObjectByName;
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children || []) {
        if (ch?.name === targetName) return ch;
      }
      return typeof origGet === 'function' ? origGet.call(this, targetName) : undefined;
    };
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.waterLayout = builtWaterLayout;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = builtKineticParts;
  return handle;
}
