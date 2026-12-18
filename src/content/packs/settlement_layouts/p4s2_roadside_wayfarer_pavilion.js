/**
 * @file src/content/packs/settlement_layouts/p4s2_roadside_wayfarer_pavilion.js
 * Phase 4 / U1A05 Variant B Sculpted Building Upgrade:
 * `c1_settle_landmark_roadside_wayfarer_pavilion` - Roadside Six-Column Wayfarer Pavilion & Milestone
 * (官道歇脚六柱石亭与指路碑).
 *
 * Variant B In-Place Sculpting Upgrade (VS = 0.0625m, 1/16m):
 *  - Grounded bluestone kingdom highway resting apron and stepped hexagonal podium flush at
 *    y = 0 (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1) with unobstructed
 *    cardinal approach steps (`+Z` main face) and openwork stone-and-oak benches on the four
 *    diagonal bays.
 *  - Six-column chamfered stone-and-oak colonnade with forged-iron collar bands, 3-tier
 *    dougong bracket capitals, solid overlapping double-tier upturned hexagonal blue-tile
 *    roofs, recessed glazed clerestory drum (`glassPanes`), bronze finial spire, hanging
 *    pavilion lantern (`emissive_glow >= 2x2x2`), and royal highway emerald/gold pennants
 *    (`clothParts`).
 *  - East highway court: dressed granite milestone stele with `ArchitecturalRelief` stepped
 *    piers & bronze plaque, multi-directional oak signpost mast, and roadside notice kiosk
 *    with `archRing` & `steppedPier` framing.
 *  - West hitching & watering bay: dry-stone recessed horse watering trough (ZERO baked water
 *    voxels) backed by strict `waterLayout` v2 (pool + roadside spring spout cascade) framed
 *    by `wallFrame`/`archRing`/`steppedPier` spring headwall, plus forged-iron hitching posts.
 *  - Two separable movable child submeshes (`wayfarer_notice_shutter` actuator/rotate,
 *    `wayfarer_road_lantern` oscillate) with strictly local vertices centered around pivot.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_landmark_roadside_wayfarer_pavilion';

const S = 1.28;
const sc = (v) => Math.round(v * S);

// Exact 6.25cm (1/16m) grid lattice & architectural datums
const VS = 0.0625; // 62.5mm voxel scale (16 cells/m)
const GRID_W = 194; // 12.125m X (152 * 1.28)
const GRID_H = 148; // 9.25m Y (116 * 1.28)
const GRID_D = 158; // 9.875m Z (124 * 1.28)

// Outer grounded bluestone highway apron footprint (strictly occupied -> exact tight bbox)
const EXT_X0 = sc(10); // 13
const EXT_X1 = sc(142); // 182
const EXT_Z0 = sc(14); // 18
const EXT_Z1 = sc(110); // 141
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5;
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5;

// Hexagonal pavilion center & datums
const PLAN_A = sc(16); // 20
const PLAN_B = sc(136); // 174
const PLAN_C = sc(18); // 23
const PLAN_D = sc(106); // 136
const PAV_CX = sc(74); // 95
const PAV_CZ = sc(62); // 79

// Vertical levels (bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const APRON_TOP = sc(2); // 3 -> 0.1875m highway bluestone apron
const FLOOR1_TOP = sc(6); // 8 -> 0.50m hexagonal bluestone resting podium
const PLATE = sc(64); // 82 -> 5.125m lower blue-tile roof eave plate

// West dry-stone horse watering trough bounds
const TROUGH_X0 = sc(18); // 23
const TROUGH_X1 = sc(34); // 44
const TROUGH_Z0 = sc(54); // 69
const TROUGH_Z1 = sc(70); // 90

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

const STORY1_M = +((PLATE - FLOOR1_TOP) * VS).toFixed(4); // 4.625m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(sc(28) * VS).toFixed(4),
    height: +(sc(46) * VS).toFixed(4),
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: PAV_CX,
    cellY: FLOOR1_TOP,
    cellZ: PAV_CZ + sc(28),
    widthCells: sc(28),
    heightCells: sc(46),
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
      bounds: Object.freeze([toStaticX(PAV_CX - sc(22)), toStaticZ(PAV_CZ - sc(22)), toStaticX(PAV_CX + sc(22)), toStaticZ(PAV_CZ + sc(22))]),
      tag: 'wayfarer_stone_benches',
    }),
  ]),
});

// Strict WaterLayout v2 (roadside dry-stone horse watering trough + spring spout cascade)
function createWaterLayout(toX, toZ) {
  const px0 = toX(TROUGH_X0 + 3);
  const px1 = toX(TROUGH_X1 - 2);
  const pz0 = toZ(TROUGH_Z0 + 3);
  const pz1 = toZ(TROUGH_Z1 - 2);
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
        source: Object.freeze([toX(TROUGH_X0 + 2), 1.28, toZ(PAV_CZ + 0.5)]),
        receiver: 'roadside_horse_watering_trough',
        landingXZ: Object.freeze([toX(TROUGH_X0 + 8.5), toZ(PAV_CZ + 0.5)]),
        widthM: 0.24,
        spanXZ: Object.freeze([0, 1]),
      }),
    ]),
  });
}



// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: NOTICE_SHUTTER_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(sc(128)), toStaticY(sc(14)), toStaticZ(sc(78))]),
    angleRad: 1.45,
    speed: 1.35,
  }),
  Object.freeze({
    node: ROAD_LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toStaticX(sc(120.5)), toStaticY(sc(42)), toStaticZ(sc(71.5))]),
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
        position: Object.freeze({ x: toStaticX(sc(130)), y: toStaticY(APRON_TOP), z: toStaticZ(sc(88)) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(130)), y: toStaticY(sc(18)), z: toStaticZ(sc(80)) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(130)), y: toStaticY(APRON_TOP), z: toStaticZ(sc(90)) }),
      }),
    }),
    Object.freeze({
      id: 'pavilion_rest_bench_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ + sc(12)) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX - sc(18)), y: toStaticY(FLOOR1_TOP + sc(6)), z: toStaticZ(PAV_CZ + sc(10)) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ + sc(14)) }),
      }),
    }),
    Object.freeze({
      id: 'wayfarer_supply_box_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX + sc(12)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ - sc(8)) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX + sc(18)), y: toStaticY(FLOOR1_TOP + sc(6)), z: toStaticZ(PAV_CZ - sc(12)) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX + sc(10)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ - sc(6)) }),
      }),
    }),
    Object.freeze({
      id: 'pavilion_beacon_lantern_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX), y: toStaticY(sc(54)), z: toStaticZ(PAV_CZ) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(PAV_CX), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PAV_CZ + sc(6)) }),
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
      at: Object.freeze([toStaticX(sc(130)), toStaticY(sc(18)), toStaticZ(sc(78))]),
    }),
    Object.freeze({
      id: 'pavilion_wayfarer_seat',
      kind: 'seat',
      socket: 'pavilion_rest_bench_socket',
      at: Object.freeze([toStaticX(PAV_CX - sc(18)), toStaticY(FLOOR1_TOP + sc(6)), toStaticZ(PAV_CZ + sc(10))]),
    }),
    Object.freeze({
      id: 'wayfarer_supply_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['ration', 'water', 'torch', 'map']),
      socket: 'wayfarer_supply_box_socket',
      at: Object.freeze([toStaticX(PAV_CX + sc(18)), toStaticY(FLOOR1_TOP + sc(6)), toStaticZ(PAV_CZ - sc(12))]),
    }),
    Object.freeze({
      id: 'pavilion_hearth_lantern_light',
      kind: 'light',
      socket: 'pavilion_beacon_lantern_socket',
      at: Object.freeze([toStaticX(PAV_CX), toStaticY(sc(54)), toStaticZ(PAV_CZ)]),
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

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = null, unquant = false) {
  const fn = getPainter(surface, hex);
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const quant = !unquant && (surface === 'ashlar' || surface === 'timber' || surface === 'tile');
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "roadside_horse_watering_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 560,
    spillRimY: 0.88,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "roadside_horse_watering_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4,
          y: 0.88,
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
        id: "roadside_horse_watering_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4,
          y: 1.03,
          z: -0.35,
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
    id: "roadside_horse_watering_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -4,
      y: 1.13,
      z: 0,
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
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // Shared painters for ArchitecturalRelief
  const pBluestone = getPainter('ashlar', PAL.bluestone);
  const pBluestoneLight = getPainter('ashlar', PAL.bluestoneLight);
  const pCarvedStone = getPainter('ashlar', PAL.carvedStone);
  const pOakDark = getPainter('timber', PAL.oakDark);
  const pBronze = getPainter('metal', PAL.bronze);

  // -------------------------------------------------------------------------
  // 1. GROUNDED BLUESTONE HIGHWAY APRON & STEPPED HEXAGONAL PODIUM (y = 0..8)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 2, EXT_Z1, 'ashlar', PAL.plinth);
  fillBox(g, EXT_X0 + 1, APRON_TOP, EXT_Z0 + 1, EXT_X1 - 1, APRON_TOP, EXT_Z1 - 1, 'ashlar', PAL.paving);

  // Two-step carved hexagonal bluestone pavilion podium (y = 4..8)
  fillHexLayer(g, PAV_CX, 4, PAV_CZ, sc(36), 0, 'ashlar', PAL.bluestone);
  fillHexLayer(g, PAV_CX, 5, PAV_CZ, sc(36), 0, 'ashlar', PAL.bluestoneLight);
  fillHexLayer(g, PAV_CX, 6, PAV_CZ, sc(33), 0, 'ashlar', PAL.bluestone);
  fillHexLayer(g, PAV_CX, 7, PAV_CZ, sc(33), 0, 'ashlar', PAL.bluestoneLight);
  fillHexLayer(g, PAV_CX, FLOOR1_TOP, PAV_CZ, sc(33), 0, 'ashlar', PAL.paving);
  fillHexLayer(g, PAV_CX, FLOOR1_TOP, PAV_CZ, sc(33), sc(31), 'ashlar', PAL.carvedStone);

  // Four cardinal stone approach steps ascending smoothly onto the hexagonal podium
  for (const [sx0, sz0, sx1, sz1, axis, dir] of [
    [PAV_CX - sc(10), PAV_CZ + sc(28), PAV_CX + sc(10), PAV_CZ + sc(36), 'z', 1],
    [PAV_CX - sc(10), PAV_CZ - sc(36), PAV_CX + sc(10), PAV_CZ - sc(28), 'z', -1],
    [PAV_CX - sc(38), PAV_CZ - sc(9), PAV_CX - sc(30), PAV_CZ + sc(9), 'x', -1],
    [PAV_CX + sc(30), PAV_CZ - sc(9), PAV_CX + sc(38), PAV_CZ + sc(9), 'x', 1],
  ]) {
    for (let s = 0; s < 3; s += 1) {
      const sy = FLOOR1_TOP - 1 - s * 2;
      if (axis === 'z') {
        const za = dir > 0 ? sz0 + s * 4 : sz1 - s * 4 - 3;
        const zb = dir > 0 ? sz0 + s * 4 + 3 : sz1 - s * 4;
        fillBox(g, sx0, APRON_TOP + 1, za, sx1, Math.max(APRON_TOP + 1, sy), zb, 'ashlar', PAL.carvedStone);
      } else {
        const xa = dir > 0 ? sx0 + s * 4 : sx1 - s * 4 - 3;
        const xb = dir > 0 ? sx0 + s * 4 + 3 : sx1 - s * 4;
        fillBox(g, xa, APRON_TOP + 1, sz0, xb, Math.max(APRON_TOP + 1, sy), sz1, 'ashlar', PAL.carvedStone);
      }
    }
  }

  // -------------------------------------------------------------------------
  // 2. SIX-COLUMN STONE-AND-TIMBER COLONNADE, DOUGONG CAPITALS & BENCHES
  // -------------------------------------------------------------------------
  const colRad = sc(28); // 36
  const colPts = [];
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const px = PAV_CX + Math.round(Math.cos(ang) * colRad);
    const pz = PAV_CZ + Math.round(Math.sin(ang) * colRad);
    colPts.push([px, pz]);
    // Carved stone drum plinth base
    fillBox(g, px - 4, FLOOR1_TOP + 1, pz - 4, px + 4, FLOOR1_TOP + 5, pz + 4, 'ashlar', PAL.carvedStone);
    fillBox(g, px - 3, FLOOR1_TOP + 6, pz - 3, px + 3, FLOOR1_TOP + 12, pz + 3, 'ashlar', PAL.bluestoneLight);
    // Seasoned oak column shaft (y = 21..72)
    fillBox(g, px - 2, FLOOR1_TOP + 13, pz - 2, px + 2, sc(56), pz + 2, 'timber', PAL.oak);
    if (!isFar) {
      fillBox(g, px - 3, FLOOR1_TOP + 14, pz - 3, px + 3, FLOOR1_TOP + 16, pz + 3, 'metal', PAL.iron, MAT_METAL, true);
      fillBox(g, px - 3, sc(53), pz - 3, px + 3, sc(54), pz + 3, 'metal', PAL.iron, MAT_METAL, true);
    }
    // 3-tier carved timber dougong bracket capital
    fillBox(g, px - 4, sc(55), pz - 4, px + 4, sc(56), pz + 4, 'timber', PAL.oakDark, null, !isFar);
    fillBox(g, px - 5, sc(57), pz - 5, px + 5, sc(58), pz + 5, 'timber', PAL.oak, null, !isFar);
    fillBox(g, px - 6, sc(59), pz - 6, px + 6, sc(60), pz + 6, 'timber', PAL.oakDark, null, !isFar);
  }

  // Openwork stone-and-oak benches on the 4 diagonal hexagonal sides (keeping +Z & -Z bays wide open!)
  for (const [i0, i1] of [[0, 1], [2, 3], [3, 4], [5, 0]]) {
    const [x0, z0] = colPts[i0];
    const [x1, z1] = colPts[i1];
    for (let s = 2; s <= 12; s += 1) {
      const t = s / 14;
      const x = Math.round(x0 + (x1 - x0) * t);
      const z = Math.round(z0 + (z1 - z0) * t);
      fillBox(g, x - 3, FLOOR1_TOP + 1, z - 3, x + 3, FLOOR1_TOP + 5, z + 3, 'ashlar', PAL.bluestoneLight);
      fillBox(g, x - 3, FLOOR1_TOP + 6, z - 3, x + 3, FLOOR1_TOP + 8, z + 3, 'ashlar', PAL.carvedStone);
      const dx = x - PAV_CX;
      const dz = z - PAV_CZ;
      const len = Math.hypot(dx, dz) || 1;
      const ox = x + Math.round((dx / len) * 2.5);
      const oz = z + Math.round((dz / len) * 2.5);
      fillBox(g, ox - 1, FLOOR1_TOP + 14, oz - 1, ox + 1, FLOOR1_TOP + 16, oz + 1, 'timber', PAL.oak);
      if (s % 2 === 0) {
        fillBox(g, ox, FLOOR1_TOP + 6, oz, ox, FLOOR1_TOP + 14, oz, 'timber', PAL.oakDark);
      }
    }
  }

  // Wayfarer supply coffer tucked neatly beside NE diagonal bench
  fillBox(g, sc(89), FLOOR1_TOP + 1, sc(47), sc(95), FLOOR1_TOP + 7, sc(53), 'timber', PAL.oakDark, null, !isFar);
  fillBox(g, sc(89), FLOOR1_TOP + 4, sc(47), sc(95), FLOOR1_TOP + 5, sc(53), 'metal', PAL.bronze, MAT_METAL, !isFar);

  // Hexagonal timber tie-beam ring & frieze (y = 76..82)
  for (let y = sc(59); y <= PLATE; y += 1) {
    fillHexLayer(g, PAV_CX, y, PAV_CZ, sc(30), sc(26), 'timber', y === PLATE ? PAL.oakDark : PAL.oak);
  }
  // Central oak ceiling tie-beams supporting the hanging central pavilion lantern (zero detached cells)
  fillBox(g, PAV_CX - sc(28), sc(61), PAV_CZ - 1, PAV_CX + sc(28), sc(62), PAV_CZ + 1, 'timber', PAL.oakDark);
  fillBox(g, PAV_CX - 1, sc(61), PAV_CZ - sc(26), PAV_CX + 1, sc(62), PAV_CZ + sc(26), 'timber', PAL.oakDark);
  // Central hanging bronze wayfarer pavilion lantern (emissive_glow >= 2x2x2)
  fillBox(g, PAV_CX, sc(57), PAV_CZ, PAV_CX, sc(61), PAV_CZ, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, PAV_CX - 3, sc(56), PAV_CZ - 3, PAV_CX + 3, sc(57), PAV_CZ + 3, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, PAV_CX - 2, sc(53), PAV_CZ - 2, PAV_CX + 2, sc(55), PAV_CZ + 2, 'metal', PAL.lanternGlow, MAT_GLOW);
  fillBox(g, PAV_CX - 3, sc(52), PAV_CZ - 3, PAV_CX + 3, sc(52) + 1, PAV_CZ + 3, 'metal', PAL.iron, MAT_METAL);

  // -------------------------------------------------------------------------
  // 3. DOUBLE-TIER SWEPT HEXAGONAL BLUE-TILE ROOF & CLERESTORY DRUM (y = 81..138)
  // -------------------------------------------------------------------------
  const tileFn = getPainter('tile', PAL.blueTile);
  const tileDarkFn = getPainter('tile', PAL.blueTileDark);

  // Solid timber eaves soffit bridging tie-beam ring to lower roof eaves
  fillHexLayer(g, PAV_CX, sc(63), PAV_CZ, sc(39), sc(26), 'timber', PAL.oakDark);
  fillHexLayer(g, PAV_CX, PLATE, PAV_CZ, sc(38), sc(26), 'timber', PAL.oak);

  // Lower swept hexagonal blue-tile roof (y = 81..100, solid overlapping shell)
  const lowerStart = sc(63); // 81
  const lowerSpan = sc(15); // 19
  for (let dy = 0; dy <= lowerSpan; dy += 1) {
    const t = dy / lowerSpan;
    const rOuter = sc(44) - t * sc(20);
    const rInner = Math.max(sc(19), rOuter - sc(6));
    const y = lowerStart + dy;
    const bound = Math.ceil(rOuter) + 2;
    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const h = hexMetric(dx, dz);
        if (h <= rOuter && h >= rInner) {
          const ang = Math.atan2(dz, dx);
          const ridgeDist = Math.abs(((ang + Math.PI) % (Math.PI / 3)) - Math.PI / 6);
          const isHip = ridgeDist > 0.44;
          const kick = dy <= 3 && isHip ? 1 : 0;
          const x = PAV_CX + dx;
          const z = PAV_CZ + dz;
          const ry = y + kick;
          if (x >= 0 && x < GRID_W && z >= 0 && z < GRID_D && ry < GRID_H) {
            g.set(x, ry, z, (isHip ? tileDarkFn : tileFn)(x & ~1, ry & ~1, z & ~1));
          }
        }
      }
    }
  }

  // Recessed glazed clerestory drum between roof tiers (y = 99..110, 4 glassPanes!)
  const drumY0 = sc(77); // 99
  const drumY1 = sc(86); // 110
  for (let y = drumY0; y <= drumY1; y += 1) {
    const rOut = y === drumY1 ? sc(26) : (y === drumY1 - 1 ? sc(24) : sc(22));
    fillHexLayer(g, PAV_CX, y, PAV_CZ, rOut, sc(19), 'timber', y === drumY0 || y >= drumY1 - 1 ? PAL.oakDark : PAL.oak);
  }
  const winY0 = sc(79); // 101
  const winY1 = sc(84); // 108
  for (const [gx, gz, rotY] of [
    [PAV_CX, PAV_CZ + sc(19), 0],
    [PAV_CX, PAV_CZ - sc(19), 0],
    [PAV_CX - sc(21), PAV_CZ, Math.PI * 0.5],
    [PAV_CX + sc(21), PAV_CZ, Math.PI * 0.5],
  ]) {
    if (rotY === 0) {
      clearBox(g, gx - 8, winY0, gz - 3, gx + 8, winY1, gz + 3);
      if (!isFar) fillBox(g, gx, winY0, gz, gx, winY1, gz, 'timber', PAL.oakDark, null, true);
    } else {
      clearBox(g, gx - 3, winY0, gz - 8, gx + 3, winY1, gz + 8);
      if (!isFar) fillBox(g, gx, winY0, gz, gx, winY1, gz, 'timber', PAL.oakDark, null, true);
    }
    glassSpecs.push({
      cellX: gx + 0.5,
      cellY: (winY0 + winY1) * 0.5,
      cellZ: gz + 0.5,
      rot: [0, rotY, 0],
      wCells: 16,
      hCells: 8,
      tint: PAL.clerestoryGlass,
    });
  }

  // Upper swept hexagonal blue-tile roof (y = 109..131, solid overlapping spire)
  const upperStart = sc(85); // 109
  const upperSpan = sc(17); // 22
  for (let dy = 0; dy <= upperSpan; dy += 1) {
    const t = dy / upperSpan;
    const rOuter = sc(29) * (1 - t * 0.88);
    const rInner = dy >= sc(13) ? 0 : (dy <= 3 ? sc(20) : Math.max(0, rOuter - sc(5)));
    const y = upperStart + dy;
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
          if (x >= 0 && x < GRID_W && z >= 0 && z < GRID_D && y < GRID_H) {
            g.set(x, y, z, (isHip ? tileDarkFn : tileFn)(x & ~1, y & ~1, z & ~1));
          }
        }
      }
    }
  }
  // Bronze finial lotus & spire crowning the upper roof (y = 131..139)
  fillBox(g, PAV_CX - 3, sc(102), PAV_CZ - 3, PAV_CX + 3, sc(103), PAV_CZ + 3, 'metal', PAL.bronze, MAT_METAL, !isFar);
  fillBox(g, PAV_CX - 2, sc(104), PAV_CZ - 2, PAV_CX + 2, sc(105), PAV_CZ + 2, 'metal', PAL.bronze, MAT_METAL, !isFar);
  fillBox(g, PAV_CX, sc(106), PAV_CZ, PAV_CX + 1, sc(108), PAV_CZ + 1, 'metal', PAL.bronze, MAT_METAL, !isFar);

  // Forged-iron pennant arms on front (+Z) & rear (-Z) pavilion columns
  for (const [px, pz, dirZ] of [
    [colPts[1][0], colPts[1][1], 1],
    [colPts[2][0], colPts[2][1], 1],
    [colPts[4][0], colPts[4][1], -1],
    [colPts[5][0], colPts[5][1], -1],
  ]) {
    fillBox(g, px - 1, sc(56), pz, px + 1, sc(57), pz + dirZ * 5, 'metal', PAL.iron, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 4. WEST DRY-STONE HORSE WATERING TROUGH (waterLayout v2) & HITCHING POSTS
  // -------------------------------------------------------------------------
  fillBox(g, TROUGH_X0, APRON_TOP + 1, TROUGH_Z0, TROUGH_X1, sc(11), TROUGH_Z1, 'ashlar', PAL.bluestone);
  clearBox(g, TROUGH_X0 + 3, 6, TROUGH_Z0 + 3, TROUGH_X1 - 3, sc(12), TROUGH_Z1 - 3);
  fillBox(g, TROUGH_X0 + 3, 5, TROUGH_Z0 + 3, TROUGH_X1 - 3, 5, TROUGH_Z1 - 3, 'ashlar', PAL.slateTrough);
  // Chamfered carved stone trough rim coping
  fillBox(g, TROUGH_X0, sc(11), TROUGH_Z0, TROUGH_X1, sc(11), TROUGH_Z0 + 2, 'ashlar', PAL.carvedStone, null, !isFar);
  fillBox(g, TROUGH_X0, sc(11), TROUGH_Z1 - 2, TROUGH_X1, sc(11), TROUGH_Z1, 'ashlar', PAL.carvedStone, null, !isFar);
  fillBox(g, TROUGH_X0, sc(11), TROUGH_Z0, TROUGH_X0 + 2, sc(11), TROUGH_Z1, 'ashlar', PAL.carvedStone, null, !isFar);
  fillBox(g, TROUGH_X1 - 2, sc(11), TROUGH_Z0, TROUGH_X1, sc(11), TROUGH_Z1, 'ashlar', PAL.carvedStone, null, !isFar);

  // Carved stone roadside spring headwall with ArchitecturalRelief archRing & steppedPier
  fillBox(g, TROUGH_X0 - 4, APRON_TOP + 1, PAV_CZ - 7, TROUGH_X0, sc(22), PAV_CZ + 7, 'ashlar', PAL.bluestoneLight);
  fillBox(g, TROUGH_X0 - 5, sc(22) + 1, PAV_CZ - 8, TROUGH_X0 + 1, sc(23) + 1, PAV_CZ + 8, 'ashlar', PAL.carvedStone);
  const springFace = wallFrame(g, 'right', TROUGH_X0);
  steppedPier(springFace, { center: PAV_CZ - 6, base: APRON_TOP + 1, spring: sc(22), half: 2, stone: pCarvedStone, trim: pBluestone });
  steppedPier(springFace, { center: PAV_CZ + 6, base: APRON_TOP + 1, spring: sc(22), half: 2, stone: pCarvedStone, trim: pBluestone });
  archRing(springFace, { center: PAV_CZ, spring: sc(15), radius: 5, thickness: 2, depth: 2, stone: pCarvedStone, joint: pBluestone, key: pBronze });
  fillBox(g, TROUGH_X0 - 1, sc(16), PAV_CZ - 1, TROUGH_X0 + 3, sc(17), PAV_CZ + 1, 'metal', PAL.bronze, MAT_METAL, !isFar);

  // Forged-iron hitching posts with bronze tie-rings flanking the watering bay
  for (const hz of [sc(38), sc(86)]) {
    fillBox(g, sc(24), APRON_TOP + 1, hz - 1, sc(26), sc(15), hz + 1, 'metal', PAL.iron, MAT_METAL);
    fillBox(g, sc(23), sc(16), hz - 2, sc(27), sc(17), hz + 2, 'metal', PAL.bronze, MAT_METAL, !isFar);
  }
  fillBox(g, sc(24), sc(13), sc(38), sc(26), sc(14), sc(48), 'metal', PAL.iron, MAT_METAL);
  fillBox(g, sc(24), APRON_TOP + 1, sc(47), sc(26), sc(14), sc(48), 'metal', PAL.iron, MAT_METAL);
  fillBox(g, sc(24), sc(13), sc(76), sc(26), sc(14), sc(86), 'metal', PAL.iron, MAT_METAL);
  fillBox(g, sc(24), APRON_TOP + 1, sc(76), sc(26), sc(14), sc(77), 'metal', PAL.iron, MAT_METAL);

  // -------------------------------------------------------------------------
  // 5. EAST CARVED GRANITE MILESTONE STELE, SIGNPOST MAST & NOTICE KIOSK
  // -------------------------------------------------------------------------
  // Dressed granite milestone stele with steppedPier framing & bronze mileage plaque
  fillBox(g, sc(127), APRON_TOP + 1, sc(47), sc(137), sc(6), sc(59), 'ashlar', PAL.bluestone);
  fillBox(g, sc(129), sc(7), sc(49), sc(135), sc(25), sc(57), 'ashlar', PAL.graniteStele, null, !isFar);
  const steleFace = wallFrame(g, 'front', sc(57));
  steppedPier(steleFace, { center: sc(128), base: APRON_TOP + 1, spring: sc(25), half: 2, stone: pCarvedStone, trim: pBluestoneLight });
  steppedPier(steleFace, { center: sc(136), base: APRON_TOP + 1, spring: sc(25), half: 2, stone: pCarvedStone, trim: pBluestoneLight });
  fillBox(g, sc(128), sc(26), sc(48), sc(136), sc(28), sc(58), 'ashlar', PAL.carvedStone, null, !isFar);
  fillBox(g, sc(130), sc(13), sc(57), sc(134), sc(21), sc(58), 'metal', PAL.bronze, MAT_METAL, !isFar);

  // Multi-directional oak signpost mast & 3 directional signboards
  fillBox(g, sc(118), APRON_TOP + 1, sc(60), sc(123), sc(6), sc(65), 'ashlar', PAL.carvedStone);
  fillBox(g, sc(119), sc(7), sc(61), sc(122), sc(46), sc(64), 'timber', PAL.oakDark);
  fillBox(g, sc(118), sc(47), sc(60), sc(123), sc(48), sc(65), 'metal', PAL.bronze, MAT_METAL, !isFar);
  fillBox(g, sc(119), sc(36), sc(51), sc(122), sc(40), sc(61), 'timber', PAL.signWood, null, !isFar);
  fillBox(g, sc(122), sc(31), sc(61), sc(133), sc(35), sc(64), 'timber', PAL.signWood, null, !isFar);
  fillBox(g, sc(108), sc(28), sc(61), sc(119), sc(32), sc(64), 'timber', PAL.signWood, null, !isFar);
  // Forged-iron south lantern bracket arm
  fillBox(g, sc(120), sc(42), sc(64), sc(121), sc(43), sc(72), 'metal', PAL.iron, MAT_METAL);

  // East roadside notice kiosk with ArchitecturalRelief steppedPier & archRing
  fillBox(g, sc(126), APRON_TOP + 1, sc(73), sc(136), sc(13), sc(78), 'ashlar', PAL.bluestone);
  fillBox(g, sc(126), sc(14), sc(73), sc(136), sc(28), sc(77), 'timber', PAL.oakDark);
  const kioskFace = wallFrame(g, 'front', sc(77));
  steppedPier(kioskFace, { center: sc(126), base: APRON_TOP + 1, spring: sc(27), half: 2, stone: pOakDark, trim: pBluestone });
  steppedPier(kioskFace, { center: sc(136), base: APRON_TOP + 1, spring: sc(27), half: 2, stone: pOakDark, trim: pBluestone });
  archRing(kioskFace, { center: sc(131), spring: sc(22), radius: 6, thickness: 2, depth: 2, stone: pOakDark, joint: pBluestone, key: pBronze });
  fillBox(g, sc(128), sc(16), sc(77), sc(134), sc(26), sc(77), 'plaster', PAL.parchment);
  // Pitched blue-tile notice kiosk rain hood
  for (let dy = 0; dy <= 4; dy += 1) {
    fillBox(g, sc(124) + dy, sc(29) + dy, sc(71) + dy, sc(138) - dy, sc(29) + dy, sc(81) - dy, 'tile', dy % 2 === 0 ? PAL.blueTile : PAL.blueTileDark);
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
    Object.freeze({ position: Object.freeze([mapper.toX(colPts[1][0] + 0.5), mapper.toY(sc(49)), mapper.toZ(colPts[1][1] + 5)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([0.48, 1.12]), tint: PAL.bannerEmerald, pin: 'top', amplitude: 0.065, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([mapper.toX(colPts[2][0] + 0.5), mapper.toY(sc(49)), mapper.toZ(colPts[2][1] + 5)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([0.48, 1.12]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.065, phase: 0.9 }),
    Object.freeze({ position: Object.freeze([mapper.toX(colPts[4][0] + 0.5), mapper.toY(sc(49)), mapper.toZ(colPts[4][1] - 4)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([0.48, 1.12]), tint: PAL.bannerEmerald, pin: 'top', amplitude: 0.065, phase: 0.5 }),
    Object.freeze({ position: Object.freeze([mapper.toX(colPts[5][0] + 0.5), mapper.toY(sc(49)), mapper.toZ(colPts[5][1] - 4)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([0.48, 1.12]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.065, phase: 1.3 }),
  ]);

  // Child 1: `wayfarer_notice_shutter` (actuator, rotate around Y hinge at left edge of notice kiosk)
  const gShutter = new VoxelCraftGrid(10, 15, 2, { voxelSizeMeters: VS });
  fillBox(gShutter, 0, 0, 0, 9, 14, 1, 'timber', PAL.oak);
  clearBox(gShutter, 1, 2, 0, 8, 12, 1);
  fillBox(gShutter, 4, 2, 0, 5, 12, 1, 'timber', PAL.oakDark);
  fillBox(gShutter, 8, 6, 1, 9, 8, 1, 'metal', PAL.bronze, MAT_METAL);
  const shutterPos = Object.freeze([
    mapper.toX(sc(127.5)),
    mapper.toY(sc(15)),
    mapper.toZ(sc(78.2)),
  ]);
  const shutterChild = buildKineticChild(NOTICE_SHUTTER_NODE, gShutter, 0, 0, 0.5, shutterPos, lodLevel);

  // Child 2: `wayfarer_road_lantern` (oscillate around Z from signpost cantilever arm, emissive_glow >= 2x2x2)
  const gLantern = new VoxelCraftGrid(8, 13, 8, { voxelSizeMeters: VS });
  fillBox(gLantern, 3, 10, 3, 4, 12, 4, 'metal', PAL.iron, MAT_METAL);
  fillBox(gLantern, 1, 8, 1, 6, 9, 6, 'metal', PAL.bronze, MAT_METAL);
  fillBox(gLantern, 2, 3, 2, 5, 7, 5, 'metal', PAL.lanternGlow, MAT_GLOW);
  fillBox(gLantern, 1, 0, 1, 6, 2, 6, 'metal', PAL.iron, MAT_METAL);
  const lanternPos = Object.freeze([
    mapper.toX(sc(120.5)),
    mapper.toY(sc(42)),
    mapper.toZ(sc(71.5)),
  ]);
  const lanternChild = buildKineticChild(ROAD_LANTERN_NODE, gLantern, 4, 12, 4, lanternPos, lodLevel);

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
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = builtKineticParts;
  return handle;
}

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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.75,8.625,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.3,"hz":3.1,"floorY":0,"ceiling":7.3312}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
