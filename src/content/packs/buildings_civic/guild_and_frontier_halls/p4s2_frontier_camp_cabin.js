/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_frontier_camp_cabin.js
 * Phase 4 (Wave P4B04 Seat neon03) Building Upgrade:
 * `c6_guild_frontier_camp_cabin` - Frontier Camp Log Cabin (边疆开拓营地木屋).
 *
 * Architectural & Engineering Guarantees:
 *  - Authentic 2-story notched red-pine round-log frontier guild cabin grounded flush at y = 0
 *    (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1):
 *    fieldstone foundation plinth & dado with +Z/-Z stepped approaches,
 *    interlocking projecting notched corner log ends (`十字井干木头`),
 *    covered +Z timber veranda porch with stacked firewood rack & ranger map counter,
 *    massive West fieldstone fireplace with continuous hollow chimney flue to y = 112,
 *    East covered firewood & gear lean-to shed,
 *    steep solid overlapping cedar-shingle gable roof with twin East/West lookout dormers,
 *    forest-green louvered-shutter lattice windows (`glassPanes`) on all 4 facades,
 *    and walkable 1F Council/Hearth Hall + 2F Ranger Bunk Loft connected by a wide 1:2 switchback stair.
 *  - Continuous even-aligned 1:2 timber staircase connecting 1F (0.48m) to 2F (3.68m)
 *    with >= 2.8m clear headroom, unobstructed clearBox doorways (zero glass in passages),
 *    `levels_disconnected = false`, `detached_cells = 0`.
 *  - Two separable movable child submeshes (`cabin_dispatch_shutter` actuator,
 *    `cabin_guild_signboard` oscillate) with strictly local vertices around pivot (zero double offset),
 *    `position`/`pivot`/`rotation`/`isBone`, and `buf.name = buf.materialKey`.
 *  - Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *    `furnishingMeta`, `kineticParts`, `build`) passing `readAtomicSpec(entry)` without calling `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_frontier_camp_cabin';

// Exact grid lattice & even-aligned architectural datums
const VS = 0.08; // 0.08m voxel scale (12.5 cells/m)
const GRID_W = 136; // 10.88m X
const GRID_H = 124; // 9.92m Y
const GRID_D = 156; // 12.48m Z

// Main cabin outer log-wall envelope (even-aligned for clean LOD1 downsampling)
const PLAN_A = 20;
const PLAN_B = 116;
const PLAN_C = 20;
const PLAN_D = 116;
const MID_X = 68;
const MID_Z = 68;
const WALL_T = 4;

// Outer occupied footprint extremes (strictly occupied by chimney, lean-to & steps -> exact tight bbox)
// X spans 10..126 (center = 68.5), Z spans 12..144 (center = 78.5), Y spans 0..115
const EXT_X0 = 10;
const EXT_X1 = 126;
const EXT_Z0 = 12;
const EXT_Z1 = 144;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 68.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 78.5

// Vertical levels (all even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 6; // 0.48m oak cabin & porch deck
const FLOOR2_SLAB_Y0 = 44;
const FLOOR2_SLAB_Y1 = 45;
const FLOOR2_TOP = 46; // 3.68m 2F ranger bunk & lookout loft (3.04m clear 1F)
const PLATE = 76; // 6.08m gable eave plate (2.40m side wall, 5.20m gable ridge height)

// Material keys
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Named kinetic child nodes
const DISPATCH_SHUTTER_NODE = 'cabin_dispatch_shutter';
const GUILD_SIGN_NODE = 'cabin_guild_signboard';

// Static coordinate helpers aligned with exact occupied bbox center
const toStaticX = (gx) => +((gx - STATIC_CX) * VS).toFixed(4);
const toStaticY = (gy) => +(gy * VS).toFixed(4);
const toStaticZ = (gz) => +((gz - STATIC_CZ) * VS).toFixed(4);

// Palette hex constants (distinctColorCount >> 6, zero colorHex=0)
const PAL = Object.freeze({
  foundation: 0x56544f,
  fieldstone: 0x827c72,
  stoneLight: 0xa49d90,
  stoneDark: 0x625d56,
  logMid: 0x8c5c34,
  logLight: 0xa36e42,
  logDark: 0x58371d,
  chink: 0xc9beaa,
  floorOak: 0x7e5a3b,
  shingle: 0x5b4433,
  shingleDark: 0x423023,
  shingleRidge: 0x745d4a,
  shutterGreen: 0x3b5947,
  bannerGreen: 0x355843,
  bannerOchre: 0xc99a3c,
  iron: 0x2f3238,
  brassGold: 0xc89a3b,
  emberGlow: 0xff7626,
  lanternGlow: 0xffd272,
  windowGlass: 0xb8d4e0,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4); // 3.04m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 2.40m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(20 * VS).toFixed(4), // 1.60m
    height: +(30 * VS).toFixed(4), // 2.40m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 20,
    heightCells: 30,
  }),
  footprintMeters: Object.freeze([
    +((EXT_X1 - EXT_X0 + 1) * VS).toFixed(4),
    +((EXT_Z1 - EXT_Z0 + 1) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'frontier_cabin_hearth_hall',
      name: '一层开拓营地壁炉议事与地图大厅',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'frontier_guild_hall',
    }),
    Object.freeze({
      id: 'frontier_cabin_veranda_porch',
      name: '南向木檐廊、劈柴垛与巡林地图台',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: +((42 - FLOOR1_TOP) * VS).toFixed(4),
      kind: 'covered_porch',
    }),
    Object.freeze({
      id: 'frontier_cabin_ranger_loft',
      name: '二层巡林员卧铺与老虎窗瞭望阁楼',
      floor: 1,
      floorY: toStaticY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'ranger_bunk_loft',
    }),
  ]),
});

// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: DISPATCH_SHUTTER_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(96), toStaticY(24), toStaticZ(PLAN_D + 2)]),
    angleRad: 1.45,
    speed: 1.2,
  }),
  Object.freeze({
    node: GUILD_SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(38), toStaticZ(136)]),
    amplitude: 0.22,
    speed: 0.8,
  }),
]);

// Top-level lazy static furnishingMeta (strictly aligned with atomicSpec sockets)
export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'provision_chest',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'dispatch_shutter_socket',
      part: DISPATCH_SHUTTER_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(96), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(96), y: toStaticY(24), z: toStaticZ(PLAN_D + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(96), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 10) }) }),
    }),
    Object.freeze({
      id: 'ranger_map_table_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(64), y: toStaticY(FLOOR1_TOP), z: toStaticZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(64), y: toStaticY(FLOOR1_TOP + 9), z: toStaticZ(68) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(64), y: toStaticY(FLOOR1_TOP), z: toStaticZ(84) }) }),
    }),
    Object.freeze({
      id: 'quartermaster_chest_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(36), y: toStaticY(FLOOR1_TOP), z: toStaticZ(40) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(36), y: toStaticY(FLOOR1_TOP + 7), z: toStaticZ(31) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(40), y: toStaticY(FLOOR1_TOP), z: toStaticZ(42) }) }),
    }),
    Object.freeze({
      id: 'cabin_hearth_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(32), y: toStaticY(FLOOR1_TOP), z: toStaticZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(22), y: toStaticY(FLOOR1_TOP + 6), z: toStaticZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(34), y: toStaticY(FLOOR1_TOP), z: toStaticZ(66) }) }),
    }),
    Object.freeze({
      id: 'ranger_loft_bunk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(44), y: toStaticY(FLOOR2_TOP), z: toStaticZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(36), y: toStaticY(FLOOR2_TOP + 6), z: toStaticZ(34) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(48), y: toStaticY(FLOOR2_TOP), z: toStaticZ(46) }) }),
    }),
  ]),
});

// Top-level lazy static atomicSpec v1 (passes readAtomicSpec without calling build())
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dispatch_board_station',
      kind: 'station',
      domain: 'guild',
      node: DISPATCH_SHUTTER_NODE,
      socket: 'dispatch_shutter_socket',
      at: Object.freeze([toStaticX(96), toStaticY(24), toStaticZ(PLAN_D + 2)]),
    }),
    Object.freeze({
      id: 'ranger_map_table_station',
      kind: 'station',
      domain: 'planning',
      socket: 'ranger_map_table_socket',
      at: Object.freeze([toStaticX(64), toStaticY(FLOOR1_TOP + 9), toStaticZ(68)]),
    }),
    Object.freeze({
      id: 'quartermaster_provision_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['ration', 'pelt', 'tool', 'supply']),
      socket: 'quartermaster_chest_socket',
      at: Object.freeze([toStaticX(36), toStaticY(FLOOR1_TOP + 7), toStaticZ(31)]),
    }),
    Object.freeze({
      id: 'cabin_hearth_light',
      kind: 'light',
      socket: 'cabin_hearth_light_socket',
      at: Object.freeze([toStaticX(22), toStaticY(FLOOR1_TOP + 6), toStaticZ(66)]),
    }),
    Object.freeze({
      id: 'ranger_loft_rest_station',
      kind: 'station',
      domain: 'rest',
      socket: 'ranger_loft_bunk_socket',
      at: Object.freeze([toStaticX(36), toStaticY(FLOOR2_TOP + 6), toStaticZ(34)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'frontier_camp_cabin',
  name: '边疆开拓营地木屋',
  nameEn: 'Frontier Camp Log Cabin',
  category: 'building',
  stories: 2,
  floors: 2,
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

// Helper: clamp & fill box with immediate color function or integer hex
function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const isFn = typeof colorOrFn === 'function';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const hex = isFn ? colorOrFn(x, y, z) : colorOrFn;
        if (mat) g.set(x, y, z, hex, mat);
        else g.set(x, y, z, hex);
      }
    }
  }
}

// Helper: wrought-iron cabin wall lantern with >= 2x2x2 emissive_glow core
function placeCabinLantern(g, x, y, z, ironFn, brassFn, glowHex) {
  fillBox(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironFn, MAT_METAL);
  fillBox(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, glowHex, MAT_GLOW);
  fillBox(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, brassFn, MAT_METAL);
}

// Helper: recessed shuttered log-cabin lattice window along Z-wall
function carveCabinWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, logDarkFn, logLightFn, shutterFn, ironFn, glassSpecs, isLod1 } = opts;
  const zIn0 = dirZ > 0 ? zWall - WALL_T - 1 : zWall - 1;
  const zIn1 = dirZ > 0 ? zWall + 1 : zWall + WALL_T + 1;
  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Heavy notched timber sill, jambs & lintel hood
  fillBox(g, wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zWall + dirZ * 2, logDarkFn);
  fillBox(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height, zWall + dirZ, logLightFn);
  fillBox(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height, zWall + dirZ, logLightFn);
  fillBox(g, wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zWall + dirZ * 2, logDarkFn);

  // Hinged forest-green louvered shutters flanking the opening
  const shW = Math.max(3, Math.floor(halfW * 0.65));
  fillBox(g, wx - halfW - 2 - shW, wy, zWall + dirZ, wx - halfW - 3, wy + height, zWall + dirZ, shutterFn);
  fillBox(g, wx + halfW + 3, wy, zWall + dirZ, wx + halfW + 2 + shW, wy + height, zWall + dirZ, shutterFn);

  if (!isLod1) {
    fillBox(g, wx, wy, zWall, wx, wy + height, zWall, logDarkFn);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zWall, logDarkFn);
    fillBox(g, wx - halfW - 2 - shW, wy + 2, zWall + dirZ, wx - halfW - 3, wy + 2, zWall + dirZ, ironFn, MAT_METAL);
    fillBox(g, wx + halfW + 3, wy + 2, zWall + dirZ, wx + halfW + 2 + shW, wy + 2, zWall + dirZ, ironFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zWall - dirZ * 1.2,
    wCells: Math.max(2, halfW * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirZ > 0 ? 0 : +Math.PI.toFixed(6), 0],
    tint: PAL.windowGlass,
  });
}

// Helper: recessed shuttered log-cabin lattice window along X-wall
function carveCabinWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, logDarkFn, logLightFn, shutterFn, ironFn, glassSpecs, isLod1 } = opts;
  const xIn0 = dirX > 0 ? xWall - WALL_T - 1 : xWall - 1;
  const xIn1 = dirX > 0 ? xWall + 1 : xWall + WALL_T + 1;
  g.clearBox(xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  fillBox(g, xWall, wy - 2, wz - halfD - 2, xWall + dirX * 2, wy - 1, wz + halfD + 2, logDarkFn);
  fillBox(g, xWall, wy, wz - halfD - 2, xWall + dirX, wy + height, wz - halfD - 1, logLightFn);
  fillBox(g, xWall, wy, wz + halfD + 1, xWall + dirX, wy + height, wz + halfD + 2, logLightFn);
  fillBox(g, xWall, wy + height + 1, wz - halfD - 2, xWall + dirX * 2, wy + height + 2, wz + halfD + 2, logDarkFn);

  const shD = Math.max(3, Math.floor(halfD * 0.65));
  fillBox(g, xWall + dirX, wy, wz - halfD - 2 - shD, xWall + dirX, wy + height, wz - halfD - 3, shutterFn);
  fillBox(g, xWall + dirX, wy, wz + halfD + 3, xWall + dirX, wy + height, wz + halfD + 2 + shD, shutterFn);

  if (!isLod1) {
    fillBox(g, xWall, wy, wz, xWall, wy + height, wz, logDarkFn);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5), wz + halfD, logDarkFn);
    fillBox(g, xWall + dirX, wy + 2, wz - halfD - 2 - shD, xWall + dirX, wy + 2, wz - halfD - 3, ironFn, MAT_METAL);
    fillBox(g, xWall + dirX, wy + 2, wz + halfD + 3, xWall + dirX, wy + 2, wz + halfD + 2 + shD, ironFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.2,
    cellY: wy + height * 0.5,
    cellZ: wz + 0.5,
    wCells: Math.max(2, halfD * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirX > 0 ? +(Math.PI * 0.5).toFixed(6) : -(Math.PI * 0.5).toFixed(6), 0],
    tint: PAL.windowGlass,
  });
}

// Compute exact non-empty tight bounding box center of a VoxelCraftGrid
function computeTightMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[zOff + x] !== 0) {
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx,
    cz,
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +(gy * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
  };
}

// Build a separable kinetic child submesh whose vertices are strictly LOCAL around (0,0,0)
// and whose world placement is given solely by `position`/`pivot` (ZERO double offset!).
function buildLocalKineticChild(name, subGrid, worldPivot, lodLevel) {
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    lodLevel,
    pivotOrigin: 'center',
  });
  const rawBufs = subHandle.object3D?.buffers ?? [];
  let bMinX = Infinity;
  let bMaxX = -Infinity;
  let bMinY = Infinity;
  let bMaxY = -Infinity;
  let bMinZ = Infinity;
  let bMaxZ = -Infinity;
  for (const buf of rawBufs) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < bMinX) bMinX = pos[i];
      if (pos[i] > bMaxX) bMaxX = pos[i];
      if (pos[i + 1] < bMinY) bMinY = pos[i + 1];
      if (pos[i + 1] > bMaxY) bMaxY = pos[i + 1];
      if (pos[i + 2] < bMinZ) bMinZ = pos[i + 2];
      if (pos[i + 2] > bMaxZ) bMaxZ = pos[i + 2];
    }
  }
  const midX = Number.isFinite(bMinX) ? (bMinX + bMaxX) * 0.5 : 0;
  const midY = Number.isFinite(bMinY) ? (bMinY + bMaxY) * 0.5 : 0;
  const midZ = Number.isFinite(bMinZ) ? (bMinZ + bMaxZ) * 0.5 : 0;

  const localBufs = rawBufs.map((buf) => {
    const src = buf.positions;
    const centered = new Float32Array(src.length);
    for (let i = 0; i < src.length; i += 3) {
      centered[i] = +(src[i] - midX).toFixed(5);
      centered[i + 1] = +(src[i + 1] - midY).toFixed(5);
      centered[i + 2] = +(src[i + 2] - midZ).toFixed(5);
    }
    return {
      ...buf,
      name: buf.materialKey || 'default',
      positions: centered,
    };
  });

  const px = worldPivot[0];
  const py = worldPivot[1];
  const pz = worldPivot[2];
  return {
    isGroup: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: px, y: py, z: pz },
    pivot: { x: px, y: py, z: pz },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: localBufs,
    children: [],
    userData: {
      kineticNode: name,
      pivotLocal: worldPivot,
    },
  };
}

function sculptCabin(g, glassSpecs, isLod1) {
  const foundation = paint('ashlar', PAL.foundation);
  const fieldstone = paint('ashlar', PAL.fieldstone);
  const stoneLight = paint('ashlar', PAL.stoneLight);
  const stoneDark = paint('ashlar', PAL.stoneDark);
  const logMid = paint('timber', PAL.logMid);
  const logLight = paint('timber', PAL.logLight);
  const logDark = paint('timber', PAL.logDark);
  const chink = paint('plaster', PAL.chink);
  const floorOak = paint('timber', PAL.floorOak);
  const shingle = paint('tile', PAL.shingle);
  const shingleDark = paint('tile', PAL.shingleDark);
  const shingleRidge = paint('tile', PAL.shingleRidge);
  const shutterGreen = paint('plaster', PAL.shutterGreen);
  const iron = paint('metal', PAL.iron);
  const brassGold = paint('metal', PAL.brassGold);

  // =========================================================================
  // 1. GROUNDED FIELDSTONE FOUNDATION PLINTH (y = 0..6) & +Z/-Z APPROACH STEPS
  // =========================================================================
  // Main cabin + covered South porch plinth (x = 18..118, z = 18..138, y = 0..6)
  fillBox(g, 18, 0, 18, 118, FLOOR1_TOP - 1, 138, foundation);
  fillBox(g, 19, FLOOR1_TOP, 19, 117, FLOOR1_TOP, 137, floorOak);
  // Fieldstone perimeter sill cap
  fillBox(g, 18, FLOOR1_TOP, 18, 118, FLOOR1_TOP, 19, stoneLight);
  fillBox(g, 18, FLOOR1_TOP, 137, 118, FLOOR1_TOP, 138, stoneLight);
  fillBox(g, 18, FLOOR1_TOP, 18, 19, FLOOR1_TOP, 138, stoneLight);
  fillBox(g, 117, FLOOR1_TOP, 18, 118, FLOOR1_TOP, 138, stoneLight);

  // Broad +Z porch entry stairs (z = 139..144 -> grounds EXT_Z1 = 144!)
  fillBox(g, 54, 0, 139, 82, 5, 140, fieldstone);
  fillBox(g, 54, 0, 141, 82, 3, 142, fieldstone);
  fillBox(g, 54, 0, 143, 82, 1, 144, fieldstone);
  fillBox(g, 50, 0, 139, 53, 7, 144, stoneDark);
  fillBox(g, 83, 0, 139, 86, 7, 144, stoneDark);

  // Rear -Z stone exit stairs (z = 12..17 -> grounds EXT_Z0 = 12!)
  fillBox(g, 58, 0, 16, 78, 5, 17, fieldstone);
  fillBox(g, 58, 0, 14, 78, 3, 15, fieldstone);
  fillBox(g, 58, 0, 12, 78, 1, 13, fieldstone);

  // =========================================================================
  // 2. FIELDSTONE DADO & HORIZONTAL NOTCHED RED-PINE ROUND-LOG WALLS (y=7..76)
  // =========================================================================
  // Fieldstone masonry dado base (y = 7..13) & light stone sill cap (y = 14..15)
  for (let y = FLOOR1_TOP + 1; y <= 13; y += 1) {
    const stFn = y % 2 === 0 ? fieldstone : stoneDark;
    fillBox(g, PLAN_A - 1, y, PLAN_D - WALL_T + 1, PLAN_B + 1, y, PLAN_D + 1, stFn);
    fillBox(g, PLAN_A - 1, y, PLAN_C - 1, PLAN_B + 1, y, PLAN_C + WALL_T - 1, stFn);
    fillBox(g, PLAN_A - 1, y, PLAN_C - 1, PLAN_A + WALL_T - 1, y, PLAN_D + 1, stFn);
    fillBox(g, PLAN_B - WALL_T + 1, y, PLAN_C - 1, PLAN_B + 1, y, PLAN_D + 1, stFn);
  }
  fillBox(g, PLAN_A - 2, 14, PLAN_D - WALL_T + 1, PLAN_B + 2, 15, PLAN_D + 2, stoneLight);
  fillBox(g, PLAN_A - 2, 14, PLAN_C - 2, PLAN_B + 2, 15, PLAN_C + WALL_T - 1, stoneLight);
  fillBox(g, PLAN_A - 2, 14, PLAN_C - 2, PLAN_A + WALL_T - 1, 15, PLAN_D + 2, stoneLight);
  fillBox(g, PLAN_B - WALL_T + 1, 14, PLAN_C - 2, PLAN_B + 2, 15, PLAN_D + 2, stoneLight);

  // Stacked Horizontal Round-Log Walls with Interlocking Corner Log Tails (y = 16..PLATE)
  for (let y = 16; y <= PLATE; y += 1) {
    const course = (y - 16) % 4;
    const isChink = course === 0;
    const isCrown = course === 2;
    const wallFn = isChink ? chink : (isCrown ? logLight : logMid);
    const out = isCrown ? 1 : 0;

    fillBox(g, PLAN_A, y, PLAN_D - WALL_T + 1, PLAN_B, y, PLAN_D + out, wallFn);
    fillBox(g, PLAN_A, y, PLAN_C - out, PLAN_B, y, PLAN_C + WALL_T - 1, wallFn);
    fillBox(g, PLAN_A - out, y, PLAN_C, PLAN_A + WALL_T - 1, y, PLAN_D, wallFn);
    fillBox(g, PLAN_B - WALL_T + 1, y, PLAN_C, PLAN_B + out, y, PLAN_D, wallFn);

    // Interlocking projecting notched corner log ends (四角交错出头十字井干木头)
    if (!isChink) {
      const pair = Math.floor((y - 16) / 4) % 2;
      const tail = 5;
      if (pair === 0) {
        fillBox(g, PLAN_A - tail, y, PLAN_C, PLAN_A - 1, y, PLAN_C + 3, logDark);
        fillBox(g, PLAN_B + 1, y, PLAN_C, PLAN_B + tail, y, PLAN_C + 3, logDark);
        fillBox(g, PLAN_A - tail, y, PLAN_D - 3, PLAN_A - 1, y, PLAN_D, logDark);
        fillBox(g, PLAN_B + 1, y, PLAN_D - 3, PLAN_B + tail, y, PLAN_D, logDark);
      } else {
        fillBox(g, PLAN_A, y, PLAN_C - tail, PLAN_A + 3, y, PLAN_C - 1, logDark);
        fillBox(g, PLAN_B - 3, y, PLAN_C - tail, PLAN_B, y, PLAN_C - 1, logDark);
        fillBox(g, PLAN_A, y, PLAN_D + 1, PLAN_A + 3, y, PLAN_D + tail, logDark);
        fillBox(g, PLAN_B - 3, y, PLAN_D + 1, PLAN_B, y, PLAN_D + tail, logDark);
      }
    }
  }

  // 2F Ranger Loft Floor Slab (y = 44..46)
  fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y1, PLAN_D - WALL_T, logDark);
  fillBox(g, PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_TOP, PLAN_D - WALL_T, floorOak);

  // =========================================================================
  // 3. FRONT (+Z) & REAR (-Z) CLEARBOX DOORWAYS & COVERED SOUTH VERANDA PORCH
  // =========================================================================
  // +Z Main Frontier Cabin Doorway (x = 58..78, y = 7..36, clear 1.60m x 2.40m)
  g.clearBox(58, FLOOR1_TOP + 1, PLAN_D - WALL_T - 1, 78, 36, PLAN_D + 3);
  fillBox(g, 55, FLOOR1_TOP + 1, PLAN_D - 1, 57, 38, PLAN_D + 2, logDark);
  fillBox(g, 79, FLOOR1_TOP + 1, PLAN_D - 1, 81, 38, PLAN_D + 2, logDark);
  fillBox(g, 54, 37, PLAN_D - 1, 82, 40, PLAN_D + 3, logDark);
  fillBox(g, 56, 38, PLAN_D + 3, 80, 39, PLAN_D + 3, brassGold, MAT_METAL);

  // -Z Rear Cabin Service Doorway (x = 60..76, y = 7..34)
  g.clearBox(60, FLOOR1_TOP + 1, PLAN_C - 3, 76, 34, PLAN_C + WALL_T + 1);
  fillBox(g, 57, FLOOR1_TOP + 1, PLAN_C - 2, 59, 36, PLAN_C + 1, logDark);
  fillBox(g, 77, FLOOR1_TOP + 1, PLAN_C - 2, 79, 36, PLAN_C + 1, logDark);
  fillBox(g, 56, 35, PLAN_C - 3, 80, 38, PLAN_C + 1, logDark);

  // Covered South Timber Veranda Porch (x = 20..116, z = 117..136)
  for (const px of [21, 51, 85, 115]) {
    fillBox(g, px - 1, FLOOR1_TOP + 1, 134, px + 1, 41, 136, logDark);
    fillBox(g, px - 2, FLOOR1_TOP + 1, 133, px + 2, FLOOR1_TOP + 4, 137, fieldstone);
  }
  // Porch top crossbeam & diagonal timber braces
  fillBox(g, 20, 40, 133, 116, 42, 137, logDark);
  fillBox(g, 20, 40, 117, 22, 42, 136, logDark);
  fillBox(g, 114, 40, 117, 116, 42, 136, logDark);
  // Porch timber railings (flanking center entrance x=54..82)
  fillBox(g, 22, FLOOR1_TOP + 7, 134, 50, FLOOR1_TOP + 9, 136, logLight);
  fillBox(g, 86, FLOOR1_TOP + 7, 134, 114, FLOOR1_TOP + 9, 136, logLight);
  for (const bx of [28, 35, 42, 92, 99, 106]) {
    fillBox(g, bx, FLOOR1_TOP + 1, 135, bx + 1, FLOOR1_TOP + 7, 135, logDark);
  }
  // Solid sloped cedar-shingle porch lean-to roof (y = 42..51, 2-cell thick overlap)
  for (let step = 0; step < 10; step += 1) {
    const sy = 42 + step;
    const sz1 = 138 - step * 2;
    const sz0 = Math.max(PLAN_D, sz1 - 3);
    fillBox(g, 18, sy, sz0, 118, sy + 1, sz1, step % 2 === 0 ? shingle : shingleDark);
  }
  // Iron bracket under porch beam supporting the swinging guild signboard (x = 68, y = 39..41, z = 136)
  fillBox(g, MID_X - 4, 39, 135, MID_X + 4, 40, 137, iron, MAT_METAL);

  // Under-porch Frontier Props: Stacked Split Firewood Rack (West) & Ranger Map/Barrel Counter (East)
  fillBox(g, 25, FLOOR1_TOP + 1, 119, 45, FLOOR1_TOP + 10, 125, logMid);
  for (let fx = 26; fx <= 44; fx += 3) {
    fillBox(g, fx, FLOOR1_TOP + 2, 125, fx + 1, FLOOR1_TOP + 9, 126, logLight);
  }
  fillBox(g, 24, FLOOR1_TOP + 1, 119, 25, FLOOR1_TOP + 12, 126, logDark);
  fillBox(g, 45, FLOOR1_TOP + 1, 119, 46, FLOOR1_TOP + 12, 126, logDark);
  // East porch dispatch cabinet frame (behind kinetic dispatch shutter at x = 96, y = 24, z = 118)
  fillBox(g, 90, 16, PLAN_D + 1, 102, 32, PLAN_D + 2, logDark);
  fillBox(g, 92, 18, PLAN_D + 1, 100, 30, PLAN_D + 1, chink);
  // East porch marching water barrel
  fillBox(g, 106, FLOOR1_TOP + 1, 121, 112, FLOOR1_TOP + 10, 127, logMid);
  fillBox(g, 106, FLOOR1_TOP + 3, 121, 112, FLOOR1_TOP + 3, 127, iron, MAT_METAL);
  fillBox(g, 106, FLOOR1_TOP + 8, 121, 112, FLOOR1_TOP + 8, 127, iron, MAT_METAL);

  // =========================================================================
  // 4. WEST MASSIVE FIELDSTONE FIREPLACE & CONTINUOUS HOLLOW CHIMNEY (y=0..115)
  // =========================================================================
  // Grounded chimney footing & lower breast (x = 10..24, z = 56..78, y = 0..48 -> grounds EXT_X0 = 10!)
  fillBox(g, EXT_X0, 0, 56, 24, 48, 78, fieldstone);
  fillBox(g, EXT_X0, 0, 56, EXT_X0 + 1, 20, 78, stoneDark);
  // Tapered upper stone chimney stack rising to y = 111
  fillBox(g, 11, 49, 59, 21, 80, 75, fieldstone);
  fillBox(g, 12, 81, 61, 20, 111, 73, stoneDark);
  fillBox(g, 11, 110, 60, 21, 111, 74, stoneLight);
  // Carve interior 1F fireplace firebox & continuous hollow smoke flue (y = 8..112)
  g.clearBox(15, FLOOR1_TOP + 2, 62, 25, FLOOR1_TOP + 16, 72);
  g.clearBox(14, FLOOR1_TOP + 14, 65, 18, 112, 69);
  // Glowing hearth ember logs (>= 3x3x3 emissive_glow) & stone mantelpiece
  fillBox(g, 17, FLOOR1_TOP + 2, 65, 20, FLOOR1_TOP + 5, 69, PAL.emberGlow, MAT_GLOW);
  fillBox(g, 20, FLOOR1_TOP + 17, 58, 26, FLOOR1_TOP + 19, 76, logDark);
  // Chimney crown piers & forged-iron spark hood (y = 112..115)
  fillBox(g, 12, 112, 61, 13, 113, 62, stoneLight);
  fillBox(g, 19, 112, 61, 20, 113, 62, stoneLight);
  fillBox(g, 12, 112, 72, 13, 113, 73, stoneLight);
  fillBox(g, 19, 112, 72, 20, 113, 73, stoneLight);
  fillBox(g, 11, 114, 60, 21, 115, 74, iron, MAT_METAL);

  // =========================================================================
  // 5. EAST COVERED FIREWOOD & GEAR LEAN-TO SHED (x = 117..126 -> grounds EXT_X1 = 126!)
  // =========================================================================
  fillBox(g, 117, 0, 48, EXT_X1, FLOOR1_TOP, 88, foundation);
  fillBox(g, 124, FLOOR1_TOP + 1, 49, 125, 31, 50, logDark);
  fillBox(g, 124, FLOOR1_TOP + 1, 86, 125, 31, 87, logDark);
  // Stacked split-log cordwood under East lean-to
  fillBox(g, 118, FLOOR1_TOP + 1, 54, 123, FLOOR1_TOP + 14, 82, logMid);
  for (let fz = 56; fz <= 80; fz += 4) {
    fillBox(g, 123, FLOOR1_TOP + 2, fz, 124, FLOOR1_TOP + 12, fz + 1, logLight);
  }
  // Solid sloped shingle lean-to roof (y = 31..38)
  for (let step = 0; step < 6; step += 1) {
    const sy = 31 + step;
    const sx1 = 126 - step;
    fillBox(g, Math.max(PLAN_B, sx1 - 3), sy, 46, sx1, sy + 1, 90, step % 2 === 0 ? shingle : shingleDark);
  }

  // =========================================================================
  // 6. 1F INTERIOR FURNISHINGS & 1F -> 2F WIDE 1:2 SWITCHBACK TIMBER STAIRCASE
  // =========================================================================
  // Central Ranger Expedition Map Table (x = 54..74, z = 62..76) with brass oil lamp
  fillBox(g, 55, FLOOR1_TOP + 1, 63, 57, FLOOR1_TOP + 7, 65, logDark);
  fillBox(g, 71, FLOOR1_TOP + 1, 63, 73, FLOOR1_TOP + 7, 65, logDark);
  fillBox(g, 55, FLOOR1_TOP + 1, 73, 57, FLOOR1_TOP + 7, 75, logDark);
  fillBox(g, 71, FLOOR1_TOP + 1, 73, 73, FLOOR1_TOP + 7, 75, logDark);
  fillBox(g, 54, FLOOR1_TOP + 8, 62, 74, FLOOR1_TOP + 9, 76, logLight);
  fillBox(g, 57, FLOOR1_TOP + 10, 65, 71, FLOOR1_TOP + 10, 73, chink);
  fillBox(g, 63, FLOOR1_TOP + 11, 68, 65, FLOOR1_TOP + 13, 70, PAL.lanternGlow, MAT_GLOW);
  fillBox(g, 63, FLOOR1_TOP + 14, 68, 65, FLOOR1_TOP + 14, 70, brassGold, MAT_METAL);

  // North-West Quartermaster Provision Chests (storageProfile socket)
  fillBox(g, 28, FLOOR1_TOP + 1, 26, 44, FLOOR1_TOP + 8, 35, logDark);
  fillBox(g, 28, FLOOR1_TOP + 5, 26, 44, FLOOR1_TOP + 5, 35, iron, MAT_METAL);
  fillBox(g, 34, FLOOR1_TOP + 6, 35, 38, FLOOR1_TOP + 7, 36, brassGold, MAT_METAL);

  // STAIRCASE: 1F (y = 6) -> 2F RANGER LOFT (y = 46), 1:2 Switchback Timber Stair (x = 92..111)
  // Carve 2F slab stairwell cutout FIRST (leaving z >= 86 uncut for smooth 2F exit!)
  g.clearBox(92, FLOOR2_SLAB_Y0, 26, 111, FLOOR2_TOP + 30, 85);
  // Flight 1 (x = 92..101): 20 continuous 1:2 steps climbing North z = 85 -> 46, y = 7 -> 26
  for (let step = 0; step < 20; step += 1) {
    const sy = FLOOR1_TOP + 1 + step; // 7..26
    const sz1 = 85 - step * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 92, FLOOR1_TOP + 1, sz0, 101, sy, sz1, logDark);
    fillBox(g, 92, sy, sz0, 101, sy, sz1, floorOak);
  }
  // Mid-Landing (x = 92..111, z = 26..45, y = 7..26)
  fillBox(g, 92, FLOOR1_TOP + 1, 26, 111, 25, 45, logDark);
  fillBox(g, 92, 26, 26, 111, 26, 45, floorOak);
  // Flight 2 (x = 102..111): 20 continuous 1:2 steps climbing South z = 46 -> 85, y = 27 -> 46
  for (let step = 0; step < 20; step += 1) {
    const sy = 27 + step; // 27..46
    const sz0 = 46 + step * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 102, FLOOR1_TOP + 1, sz0, 111, sy, sz1, logDark);
    fillBox(g, 102, sy, sz0, 111, sy, sz1, floorOak);
  }
  // 2F Timber Stairwell Guardrails (West x=91, North z=25, South of Flight 1 z=86; Flight 2 exit open!)
  fillBox(g, 91, FLOOR2_TOP + 1, 25, 91, FLOOR2_TOP + 7, 86, logDark);
  fillBox(g, 91, FLOOR2_TOP + 8, 25, 91, FLOOR2_TOP + 8, 86, logLight);
  fillBox(g, 91, FLOOR2_TOP + 1, 86, 101, FLOOR2_TOP + 7, 86, logDark);
  fillBox(g, 91, FLOOR2_TOP + 8, 86, 101, FLOOR2_TOP + 8, 86, logLight);

  // 2F Ranger Loft Bunk Bed & Lantern Desk (x = 28..44, z = 28..40)
  fillBox(g, 28, FLOOR2_TOP + 1, 28, 44, FLOOR2_TOP + 6, 38, logDark);
  fillBox(g, 29, FLOOR2_TOP + 7, 29, 43, FLOOR2_TOP + 8, 37, shutterGreen);
  fillBox(g, 30, FLOOR2_TOP + 9, 29, 34, FLOOR2_TOP + 10, 37, chink);
  fillBox(g, 48, FLOOR2_TOP + 1, 28, 56, FLOOR2_TOP + 7, 36, logLight);
  fillBox(g, 51, FLOOR2_TOP + 8, 31, 53, FLOOR2_TOP + 10, 33, PAL.lanternGlow, MAT_GLOW);

  // =========================================================================
  // 7. STEEP SOLID CEDAR-SHINGLE GABLE ROOF (y = 75..114) & TWIN DORMERS
  // =========================================================================
  // Triangular stacked-log gable pediments on +Z (PLAN_D) and -Z (PLAN_C) walls (y = 77..110)
  const gableHalf = Math.floor((PLAN_B - PLAN_A) * 0.5); // 48
  const roofRise = 35;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const sy = PLATE + dy;
    const inset = Math.floor((dy / roofRise) * gableHalf);
    const gx0 = PLAN_A + inset;
    const gx1 = PLAN_B - inset;
    if (gx0 > gx1) break;
    const gFn = dy % 4 === 0 ? chink : (dy % 2 === 0 ? logLight : logMid);
    fillBox(g, gx0, sy, PLAN_D - WALL_T + 1, gx1, sy, PLAN_D, gFn);
    fillBox(g, gx0, sy, PLAN_C, gx1, sy, PLAN_C + WALL_T - 1, gFn);
  }

  // Thick solid overlapping cedar-shingle roof slopes (4-cell eaves overhang in X and Z!)
  const eaveZ0 = PLAN_C - 5;
  const eaveZ1 = PLAN_D + 5;
  for (let step = 0; step <= roofRise + 2; step += 1) {
    const sy = PLATE - 2 + step;
    const inset = Math.floor((step / (roofRise + 2)) * (gableHalf + 5));
    const lx0 = PLAN_A - 5 + inset;
    const rx1 = PLAN_B + 5 - inset;
    const sFn = step % 3 === 0 ? shingleDark : shingle;
    if (lx0 <= MID_X) {
      fillBox(g, lx0, sy, eaveZ0, Math.min(MID_X, lx0 + 4), sy + 1, eaveZ1, sFn);
    }
    if (rx1 >= MID_X) {
      fillBox(g, Math.max(MID_X, rx1 - 4), sy, eaveZ0, rx1, sy + 1, eaveZ1, sFn);
    }
  }
  // Solid ridge cap beam crowning the gable roof (y = PLATE + roofRise..PLATE + roofRise + 2)
  const ridgeY = PLATE + roofRise;
  fillBox(g, MID_X - 3, ridgeY - 1, eaveZ0 - 1, MID_X + 3, ridgeY + 2, eaveZ1 + 1, shingleRidge);
  fillBox(g, MID_X - 1, ridgeY + 3, eaveZ0, MID_X + 1, ridgeY + 3, eaveZ1, iron, MAT_METAL);

  // =========================================================================
  // 8. 4-FACADE LOUVERED-SHUTTER LATTICE WINDOWS (10 glassPanes)
  // =========================================================================
  // Front (+Z) 1F flanking door & 2F gable loft windows
  carveCabinWindowZ(g, {
    zWall: PLAN_D, wx: 36, wy: FLOOR1_TOP + 14, dirZ: 1, halfW: 5, height: 13,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowZ(g, {
    zWall: PLAN_D, wx: 38, wy: FLOOR2_TOP + 10, dirZ: 1, halfW: 5, height: 13,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowZ(g, {
    zWall: PLAN_D, wx: 98, wy: FLOOR2_TOP + 10, dirZ: 1, halfW: 5, height: 13,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowZ(g, {
    zWall: PLAN_D, wx: MID_X, wy: PLATE + 4, dirZ: 1, halfW: 5, height: 12,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  // Rear (-Z) 1F & 2F windows
  carveCabinWindowZ(g, {
    zWall: PLAN_C, wx: 38, wy: FLOOR1_TOP + 14, dirZ: -1, halfW: 5, height: 13,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowZ(g, {
    zWall: PLAN_C, wx: 68, wy: FLOOR2_TOP + 10, dirZ: -1, halfW: 6, height: 13,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  // West (-X) 1F & 2F windows (clear of chimney z=56..78)
  carveCabinWindowX(g, {
    xWall: PLAN_A, wy: FLOOR1_TOP + 14, wz: 38, dirX: -1, halfD: 5, height: 13,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowX(g, {
    xWall: PLAN_A, wy: FLOOR2_TOP + 10, wz: 96, dirX: -1, halfD: 5, height: 13,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  // East (+X) 2F windows (above East lean-to roof)
  carveCabinWindowX(g, {
    xWall: PLAN_B, wy: FLOOR2_TOP + 10, wz: 68, dirX: 1, halfD: 5, height: 13,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowX(g, {
    xWall: PLAN_B, wy: FLOOR2_TOP + 10, wz: 98, dirX: 1, halfD: 5, height: 13,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });

  // =========================================================================
  // 9. NIGHT WALL LANTERNS (emissive_glow >= 2x2x2) & BANNER ARMS
  // =========================================================================
  // Flanking +Z porch entrance posts (flush-seated at z = 137)
  placeCabinLantern(g, 51, 28, 137, iron, brassGold, PAL.lanternGlow);
  placeCabinLantern(g, 85, 28, 137, iron, brassGold, PAL.lanternGlow);
  // Flanking -Z rear cabin doorway (flush-seated at z = PLAN_C - 2)
  placeCabinLantern(g, 55, 26, PLAN_C - 2, iron, brassGold, PAL.lanternGlow);
  placeCabinLantern(g, 81, 26, PLAN_C - 2, iron, brassGold, PAL.lanternGlow);

  // Solid timber banner cross-arms anchoring all 4 clothParts
  for (const bx of [51, 85]) {
    fillBox(g, bx - 3, 39, 136, bx + 3, 40, 139, logDark);
  }
  for (const bx of [46, 90]) {
    fillBox(g, bx - 3, 72, PLAN_C - 4, bx + 3, 73, PLAN_C - 1, logDark);
  }

  // Final pass guaranteeing +Z and -Z doorways stay 100% unobstructed
  g.clearBox(58, FLOOR1_TOP + 1, PLAN_D - WALL_T - 1, 78, 36, PLAN_D + 3);
  g.clearBox(60, FLOOR1_TOP + 1, PLAN_C - 3, 76, 34, PLAN_C + WALL_T + 1);
}

// Kinetic Child 1: Hinged Ranger Dispatch Cabinet Shutter (strictly local grid)
function sculptDispatchShutterGrid() {
  const sg = new VoxelCraftGrid(10, 14, 4, { voxelSizeMeters: VS });
  const oak = paint('timber', PAL.logLight);
  const dark = paint('timber', PAL.logDark);
  const green = paint('plaster', PAL.shutterGreen);
  const iron = paint('metal', PAL.iron);
  fillBox(sg, 1, 1, 1, 8, 12, 2, green);
  fillBox(sg, 1, 1, 1, 8, 2, 2, dark);
  fillBox(sg, 1, 11, 1, 8, 12, 2, dark);
  fillBox(sg, 1, 1, 1, 2, 12, 2, oak);
  fillBox(sg, 7, 1, 1, 8, 12, 2, oak);
  fillBox(sg, 1, 3, 2, 8, 4, 2, iron, MAT_METAL);
  fillBox(sg, 1, 9, 2, 8, 10, 2, iron, MAT_METAL);
  return sg;
}

// Kinetic Child 2: Swinging Frontier Guild Hanging Signboard (strictly local grid)
function sculptGuildSignboardGrid() {
  const bg = new VoxelCraftGrid(14, 10, 4, { voxelSizeMeters: VS });
  const dark = paint('timber', PAL.logDark);
  const green = paint('plaster', PAL.bannerGreen);
  const gold = paint('metal', PAL.brassGold);
  const iron = paint('metal', PAL.iron);
  // Hanging iron chains/straps at top
  fillBox(bg, 3, 7, 1, 4, 9, 2, iron, MAT_METAL);
  fillBox(bg, 9, 7, 1, 10, 9, 2, iron, MAT_METAL);
  // Carved timber signboard & gilded frontier compass crest
  fillBox(bg, 1, 1, 1, 12, 7, 2, dark);
  fillBox(bg, 2, 2, 1, 11, 6, 2, green);
  fillBox(bg, 5, 3, 1, 8, 5, 2, gold, MAT_METAL);
  return bg;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];
  sculptCabin(g, glassSpecs, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');

  // Align all overlays & movable children strictly to the actual tight bounding box center
  const mapper = computeTightMapper(g);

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

  const clothRaw = [
    // Twin +Z porch guild pennants
    { gx: 51, gy: 39, gz: 139, size: [0.56, 1.45], rot: [0, 0, 0], tint: PAL.bannerGreen, phase: 0.2 },
    { gx: 85, gy: 39, gz: 139, size: [0.56, 1.45], rot: [0, 0, 0], tint: PAL.bannerOchre, phase: 1.1 },
    // Twin -Z rear gable banners
    { gx: 46, gy: 72, gz: PLAN_C - 4, size: [0.60, 1.55], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.bannerOchre, phase: 0.6 },
    { gx: 90, gy: 72, gz: PLAN_C - 4, size: [0.60, 1.55], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.bannerGreen, phase: 1.5 },
  ];

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.12,
        phase: cp.phase,
      }),
    ),
  );

  const shutterPivot = Object.freeze([mapper.toX(96), mapper.toY(24), mapper.toZ(PLAN_D + 2)]);
  const signPivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(35), mapper.toZ(136)]);
  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: shutterPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
  ]);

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

  // Tag root buffers with buf.name = buf.materialKey
  for (const buf of handle.object3D?.buffers ?? []) {
    if (buf?.materialKey && !buf.name) buf.name = buf.materialKey;
  }

  // Attach the 2 real separable movable child submeshes (strictly local vertices -> ZERO double offset)
  const shutterChild = buildLocalKineticChild(DISPATCH_SHUTTER_NODE, sculptDispatchShutterGrid(), shutterPivot, lodLevel);
  const signChild = buildLocalKineticChild(GUILD_SIGN_NODE, sculptGuildSignboardGrid(), signPivot, lodLevel);

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(shutterChild, signChild);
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
