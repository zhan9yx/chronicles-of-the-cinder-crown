/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_frontier_camp_cabin.js
 * Phase 4 (Wave P4B04) / Unified Variant B 0.0625m Architectural Upgrade:
 * `c6_guild_frontier_camp_cabin` - Frontier Camp Log Cabin (边疆开拓营地木屋).
 *
 * Architectural & Engineering Guarantees (6.25cm micro-voxel craft):
 *  - Authentic 2-story notched red-pine round-log frontier guild cabin grounded flush at y = 0
 *    (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1):
 *    fieldstone foundation plinth & dado with +Z/-Z stepped approaches,
 *    interlocking projecting notched corner log ends (`十字井干木头`),
 *    covered +Z timber veranda porch with stacked firewood rack & ranger map counter,
 *    massive West fieldstone fireplace with continuous hollow chimney flue,
 *    East covered firewood & gear lean-to shed,
 *    steep solid overlapping cedar-shingle gable roof with ArchitecturalRelief stepped piers,
 *    gable framing, and arched lookout accents,
 *    forest-green louvered-shutter lattice windows (`glassPanes`) on all 4 facades,
 *    and walkable 1F Council/Hearth Hall + 2F Ranger Bunk Loft connected by a wide 1:2 switchback stair.
 *  - Continuous 1:2 timber staircase connecting 1F (0.50m) to 2F (3.625m)
 *    with unobstructed clearBox doorways (zero glass in passages), `levels_disconnected = false`.
 *  - Two separable movable child submeshes (`cabin_dispatch_shutter` actuator,
 *    `cabin_guild_signboard` oscillate) with strictly local vertices around pivot (zero double offset).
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_frontier_camp_cabin';

// Exact 0.0625m grid lattice (scaled x1.28 from 0.08m)
const VS = 0.0625; // 6.25cm voxel scale (16 cells/m)
const GRID_W = 174; // 10.875m X
const GRID_H = 160; // 10.00m Y
const GRID_D = 200; // 12.50m Z

// Main cabin outer log-wall envelope
const PLAN_A = 26;
const PLAN_B = 148;
const PLAN_C = 26;
const PLAN_D = 148;
const MID_X = 87;
const MID_Z = 87;
const WALL_T = 5;

// Outer occupied footprint extremes (strictly occupied by chimney, lean-to & steps -> exact tight bbox)
const EXT_X0 = 13;
const EXT_X1 = 161;
const EXT_Z0 = 15;
const EXT_Z1 = 184;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5;
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5;

// Vertical levels (bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 8; // 0.50m oak cabin & porch deck
const FLOOR2_SLAB_Y0 = 56;
const FLOOR2_SLAB_Y1 = 57;
const FLOOR2_TOP = 58; // 3.625m 2F ranger bunk & lookout loft (3.00m clear 1F)
const PLATE = 97; // 6.0625m gable eave plate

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

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4); // 3.00m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 2.4375m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(26 * VS).toFixed(4), // 1.625m
    height: +(38 * VS).toFixed(4), // 2.375m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 26,
    heightCells: 38,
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
      ceilingM: +((54 - FLOOR1_TOP) * VS).toFixed(4),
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
    pivot: Object.freeze([toStaticX(123), toStaticY(31), toStaticZ(PLAN_D + 3)]),
    angleRad: 1.45,
    speed: 1.2,
  }),
  Object.freeze({
    node: GUILD_SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(49), toStaticZ(174)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(123), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(123), y: toStaticY(31), z: toStaticZ(PLAN_D + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(123), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 13) }) }),
    }),
    Object.freeze({
      id: 'ranger_map_table_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(82), y: toStaticY(FLOOR1_TOP), z: toStaticZ(105) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(82), y: toStaticY(FLOOR1_TOP + 12), z: toStaticZ(87) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(82), y: toStaticY(FLOOR1_TOP), z: toStaticZ(108) }) }),
    }),
    Object.freeze({
      id: 'quartermaster_chest_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR1_TOP), z: toStaticZ(51) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR1_TOP + 9), z: toStaticZ(40) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(51), y: toStaticY(FLOOR1_TOP), z: toStaticZ(54) }) }),
    }),
    Object.freeze({
      id: 'cabin_hearth_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(41), y: toStaticY(FLOOR1_TOP), z: toStaticZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(28), y: toStaticY(FLOOR1_TOP + 8), z: toStaticZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(44), y: toStaticY(FLOOR1_TOP), z: toStaticZ(84) }) }),
    }),
    Object.freeze({
      id: 'ranger_loft_bunk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(56), y: toStaticY(FLOOR2_TOP), z: toStaticZ(56) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(46), y: toStaticY(FLOOR2_TOP + 8), z: toStaticZ(44) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(61), y: toStaticY(FLOOR2_TOP), z: toStaticZ(59) }) }),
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
      at: Object.freeze([toStaticX(123), toStaticY(31), toStaticZ(PLAN_D + 3)]),
    }),
    Object.freeze({
      id: 'ranger_map_table_station',
      kind: 'station',
      domain: 'planning',
      socket: 'ranger_map_table_socket',
      at: Object.freeze([toStaticX(82), toStaticY(FLOOR1_TOP + 12), toStaticZ(87)]),
    }),
    Object.freeze({
      id: 'quartermaster_provision_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['ration', 'pelt', 'tool', 'supply']),
      socket: 'quartermaster_chest_socket',
      at: Object.freeze([toStaticX(46), toStaticY(FLOOR1_TOP + 9), toStaticZ(40)]),
    }),
    Object.freeze({
      id: 'cabin_hearth_light',
      kind: 'light',
      socket: 'cabin_hearth_light_socket',
      at: Object.freeze([toStaticX(28), toStaticY(FLOOR1_TOP + 8), toStaticZ(84)]),
    }),
    Object.freeze({
      id: 'ranger_loft_rest_station',
      kind: 'station',
      domain: 'rest',
      socket: 'ranger_loft_bunk_socket',
      at: Object.freeze([toStaticX(46), toStaticY(FLOOR2_TOP + 8), toStaticZ(44)]),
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
  fillBox(g, x - 1, y, z - 1, x + 1, y + 3, z + 1, glowHex, MAT_GLOW);
  fillBox(g, x - 1, y + 4, z - 1, x + 1, y + 5, z + 1, brassFn, MAT_METAL);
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
  const shW = Math.max(4, Math.floor(halfW * 0.65));
  fillBox(g, wx - halfW - 2 - shW, wy, zWall + dirZ, wx - halfW - 3, wy + height, zWall + dirZ, shutterFn);
  fillBox(g, wx + halfW + 3, wy, zWall + dirZ, wx + halfW + 2 + shW, wy + height, zWall + dirZ, shutterFn);

  if (!isLod1) {
    fillBox(g, wx, wy, zWall, wx, wy + height, zWall, logDarkFn);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zWall, logDarkFn);
    fillBox(g, wx - halfW - 2 - shW, wy + 3, zWall + dirZ, wx - halfW - 3, wy + 3, zWall + dirZ, ironFn, MAT_METAL);
    fillBox(g, wx + halfW + 3, wy + 3, zWall + dirZ, wx + halfW + 2 + shW, wy + 3, zWall + dirZ, ironFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zWall - dirZ * 1.4,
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

  const shD = Math.max(4, Math.floor(halfD * 0.65));
  fillBox(g, xWall + dirX, wy, wz - halfD - 2 - shD, xWall + dirX, wy + height, wz - halfD - 3, shutterFn);
  fillBox(g, xWall + dirX, wy, wz + halfD + 3, xWall + dirX, wy + height, wz + halfD + 2 + shD, shutterFn);

  if (!isLod1) {
    fillBox(g, xWall, wy, wz, xWall, wy + height, wz, logDarkFn);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5), wz + halfD, logDarkFn);
    fillBox(g, xWall + dirX, wy + 3, wz - halfD - 2 - shD, xWall + dirX, wy + 3, wz - halfD - 3, ironFn, MAT_METAL);
    fillBox(g, xWall + dirX, wy + 3, wz + halfD + 3, xWall + dirX, wy + 3, wz + halfD + 2 + shD, ironFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.4,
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
  const logWarm = paint('timber', 0x99643a);
  const logLight = paint('timber', PAL.logLight);
  const logDark = paint('timber', PAL.logDark);
  const chink = paint('plaster', PAL.chink);
  const floorOak = paint('timber', PAL.floorOak);
  const shingle = paint('tile', PAL.shingle);
  const shingleWarm = paint('tile', 0x674e3b);
  const shingleDark = paint('tile', PAL.shingleDark);
  const shingleRidge = paint('tile', PAL.shingleRidge);
  const shutterGreen = paint('plaster', PAL.shutterGreen);
  const iron = paint('metal', PAL.iron);
  const brassGold = paint('metal', PAL.brassGold);

  // =========================================================================
  // 1. GROUNDED FIELDSTONE FOUNDATION PLINTH (y = 0..8) & +Z/-Z APPROACH STEPS
  // =========================================================================
  fillBox(g, 23, 0, 23, 151, FLOOR1_TOP - 1, 177, foundation);
  fillBox(g, 24, FLOOR1_TOP, 24, 150, FLOOR1_TOP, 176, floorOak);
  // Fieldstone perimeter sill cap
  fillBox(g, 23, FLOOR1_TOP, 23, 151, FLOOR1_TOP, 24, stoneLight);
  fillBox(g, 23, FLOOR1_TOP, 176, 151, FLOOR1_TOP, 177, stoneLight);
  fillBox(g, 23, FLOOR1_TOP, 23, 24, FLOOR1_TOP, 177, stoneLight);
  fillBox(g, 150, FLOOR1_TOP, 23, 151, FLOOR1_TOP, 177, stoneLight);

  // Broad +Z porch entry stairs (z = 178..184 -> grounds EXT_Z1 = 184)
  fillBox(g, 69, 0, 178, 105, 6, 179, fieldstone);
  fillBox(g, 69, 0, 180, 105, 4, 181, fieldstone);
  fillBox(g, 69, 0, 182, 105, 2, 184, fieldstone);
  fillBox(g, 64, 0, 178, 68, 9, 184, stoneDark);
  fillBox(g, 106, 0, 178, 110, 9, 184, stoneDark);

  // Rear -Z stone exit stairs (z = 15..22 -> grounds EXT_Z0 = 15)
  fillBox(g, 74, 0, 20, 100, 6, 22, fieldstone);
  fillBox(g, 74, 0, 18, 100, 4, 19, fieldstone);
  fillBox(g, 74, 0, 15, 100, 2, 17, fieldstone);

  // =========================================================================
  // 2. FIELDSTONE DADO & HORIZONTAL NOTCHED RED-PINE ROUND-LOG WALLS (y=9..97)
  // =========================================================================
  // Fieldstone masonry dado base (y = 9..17) & light stone sill cap (y = 18..19)
  for (let y = FLOOR1_TOP + 1; y <= 17; y += 1) {
    const stFn = y % 2 === 0 ? fieldstone : stoneDark;
    fillBox(g, PLAN_A - 1, y, PLAN_D - WALL_T + 1, PLAN_B + 1, y, PLAN_D + 1, stFn);
    fillBox(g, PLAN_A - 1, y, PLAN_C - 1, PLAN_B + 1, y, PLAN_C + WALL_T - 1, stFn);
    fillBox(g, PLAN_A - 1, y, PLAN_C - 1, PLAN_A + WALL_T - 1, y, PLAN_D + 1, stFn);
    fillBox(g, PLAN_B - WALL_T + 1, y, PLAN_C - 1, PLAN_B + 1, y, PLAN_D + 1, stFn);
  }
  fillBox(g, PLAN_A - 2, 18, PLAN_D - WALL_T + 1, PLAN_B + 2, 19, PLAN_D + 2, stoneLight);
  fillBox(g, PLAN_A - 2, 18, PLAN_C - 2, PLAN_B + 2, 19, PLAN_C + WALL_T - 1, stoneLight);
  fillBox(g, PLAN_A - 2, 18, PLAN_C - 2, PLAN_A + WALL_T - 1, 19, PLAN_D + 2, stoneLight);
  fillBox(g, PLAN_B - WALL_T + 1, 18, PLAN_C - 2, PLAN_B + 2, 19, PLAN_D + 2, stoneLight);

  // Stacked Horizontal Round-Log Walls with Interlocking Corner Log Tails (y = 20..PLATE)
  for (let y = 20; y <= PLATE; y += 1) {
    const course = (y - 20) % 5;
    const isChink = course === 0;
    const isCrown = course === 3;
    const wallFn = isChink ? chink : (isCrown ? logLight : (course === 1 ? logWarm : logMid));
    const out = isCrown ? 1 : 0;

    fillBox(g, PLAN_A, y, PLAN_D - WALL_T + 1, PLAN_B, y, PLAN_D + out, wallFn);
    fillBox(g, PLAN_A, y, PLAN_C - out, PLAN_B, y, PLAN_C + WALL_T - 1, wallFn);
    fillBox(g, PLAN_A - out, y, PLAN_C, PLAN_A + WALL_T - 1, y, PLAN_D, wallFn);
    fillBox(g, PLAN_B - WALL_T + 1, y, PLAN_C, PLAN_B + out, y, PLAN_D, wallFn);

    // Interlocking projecting notched corner log ends (四角交错出头十字井干木头)
    if (!isChink) {
      const pair = Math.floor((y - 20) / 5) % 2;
      const tail = 6;
      if (pair === 0) {
        fillBox(g, PLAN_A - tail, y, PLAN_C, PLAN_A - 1, y, PLAN_C + 4, logDark);
        fillBox(g, PLAN_B + 1, y, PLAN_C, PLAN_B + tail, y, PLAN_C + 4, logDark);
        fillBox(g, PLAN_A - tail, y, PLAN_D - 4, PLAN_A - 1, y, PLAN_D, logDark);
        fillBox(g, PLAN_B + 1, y, PLAN_D - 4, PLAN_B + tail, y, PLAN_D, logDark);
      } else {
        fillBox(g, PLAN_A, y, PLAN_C - tail, PLAN_A + 4, y, PLAN_C - 1, logDark);
        fillBox(g, PLAN_B - 4, y, PLAN_C - tail, PLAN_B, y, PLAN_C - 1, logDark);
        fillBox(g, PLAN_A, y, PLAN_D + 1, PLAN_A + 4, y, PLAN_D + tail, logDark);
        fillBox(g, PLAN_B - 4, y, PLAN_D + 1, PLAN_B, y, PLAN_D + tail, logDark);
      }
    }
  }

  // 2F Ranger Loft Floor Slab (y = 56..58)
  fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y1, PLAN_D - WALL_T, logDark);
  fillBox(g, PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_TOP, PLAN_D - WALL_T, floorOak);

  // =========================================================================
  // 3. FRONT (+Z) & REAR (-Z) CLEARBOX DOORWAYS & COVERED SOUTH VERANDA PORCH
  // =========================================================================
  // +Z Main Frontier Cabin Doorway (x = 74..100, y = 9..46, clear 1.625m x 2.375m)
  g.clearBox(74, FLOOR1_TOP + 1, PLAN_D - WALL_T - 1, 100, 46, PLAN_D + 3);
  fillBox(g, 70, FLOOR1_TOP + 1, PLAN_D - 1, 73, 48, PLAN_D + 2, logDark);
  fillBox(g, 101, FLOOR1_TOP + 1, PLAN_D - 1, 104, 48, PLAN_D + 2, logDark);
  fillBox(g, 69, 47, PLAN_D - 1, 105, 51, PLAN_D + 3, logDark);
  fillBox(g, 72, 48, PLAN_D + 3, 102, 50, PLAN_D + 3, brassGold, MAT_METAL);

  // -Z Rear Cabin Service Doorway (x = 77..97, y = 9..44)
  g.clearBox(77, FLOOR1_TOP + 1, PLAN_C - 3, 97, 44, PLAN_C + WALL_T + 1);
  fillBox(g, 73, FLOOR1_TOP + 1, PLAN_C - 2, 76, 46, PLAN_C + 1, logDark);
  fillBox(g, 98, FLOOR1_TOP + 1, PLAN_C - 2, 101, 46, PLAN_C + 1, logDark);
  fillBox(g, 72, 45, PLAN_C - 3, 102, 49, PLAN_C + 1, logDark);

  // Covered South Timber Veranda Porch (x = 26..148, z = 149..174)
  for (const px of [27, 65, 109, 147]) {
    fillBox(g, px - 1, FLOOR1_TOP + 1, 172, px + 1, 52, 174, logDark);
    if (!isLod1) {
      const porchFrame = wallFrame(g, 'front', 173);
      steppedPier(porchFrame, { center: px, base: FLOOR1_TOP + 1, spring: FLOOR1_TOP + 16, half: 2, stone: fieldstone, trim: stoneLight });
    } else {
      fillBox(g, px - 2, FLOOR1_TOP + 1, 171, px + 2, FLOOR1_TOP + 5, 175, fieldstone);
    }
  }
  // Porch top crossbeam & side tie-beams
  fillBox(g, 26, 51, 171, 148, 54, 175, logDark);
  fillBox(g, 26, 51, 149, 28, 54, 174, logDark);
  fillBox(g, 146, 51, 149, 148, 54, 174, logDark);
  // Porch timber railings (flanking center entrance x=69..105)
  fillBox(g, 28, FLOOR1_TOP + 9, 172, 64, FLOOR1_TOP + 11, 174, logLight);
  fillBox(g, 110, FLOOR1_TOP + 9, 172, 146, FLOOR1_TOP + 11, 174, logLight);
  for (const bx of [36, 45, 54, 118, 127, 136]) {
    fillBox(g, bx, FLOOR1_TOP + 1, 173, bx + 1, FLOOR1_TOP + 9, 173, logDark);
  }
  // Solid sloped cedar-shingle porch lean-to roof (y = 54..66)
  for (let step = 0; step < 13; step += 1) {
    const sy = 54 + step;
    const sz1 = 177 - step * 2;
    const sz0 = Math.max(PLAN_D, sz1 - 4);
    fillBox(g, 23, sy, sz0, 151, sy + 1, sz1, step % 2 === 0 ? shingle : shingleDark);
  }
  // Iron bracket under porch beam supporting the swinging guild signboard
  fillBox(g, MID_X - 5, 50, 173, MID_X + 5, 51, 175, iron, MAT_METAL);

  // Under-porch Frontier Props: Stacked Split Firewood Rack (West) & Ranger Map/Barrel Counter (East)
  fillBox(g, 32, FLOOR1_TOP + 1, 152, 58, FLOOR1_TOP + 13, 160, logMid);
  for (let fx = 33; fx <= 56; fx += 4) {
    fillBox(g, fx, FLOOR1_TOP + 2, 160, fx + 1, FLOOR1_TOP + 11, 161, logLight);
  }
  fillBox(g, 31, FLOOR1_TOP + 1, 152, 32, FLOOR1_TOP + 15, 161, logDark);
  fillBox(g, 58, FLOOR1_TOP + 1, 152, 59, FLOOR1_TOP + 15, 161, logDark);
  // East porch dispatch cabinet frame (behind kinetic dispatch shutter at x = 123, y = 31, z = PLAN_D + 3)
  fillBox(g, 115, 20, PLAN_D + 1, 131, 41, PLAN_D + 3, logDark);
  fillBox(g, 118, 23, PLAN_D + 1, 128, 38, PLAN_D + 2, chink);
  // East porch marching water barrel
  fillBox(g, 136, FLOOR1_TOP + 1, 155, 143, FLOOR1_TOP + 13, 163, logMid);
  fillBox(g, 136, FLOOR1_TOP + 4, 155, 143, FLOOR1_TOP + 4, 163, iron, MAT_METAL);
  fillBox(g, 136, FLOOR1_TOP + 10, 155, 143, FLOOR1_TOP + 10, 163, iron, MAT_METAL);

  // =========================================================================
  // 4. WEST MASSIVE FIELDSTONE FIREPLACE & CONTINUOUS HOLLOW CHIMNEY (y=0..147)
  // =========================================================================
  fillBox(g, EXT_X0, 0, 72, 31, 61, 100, fieldstone);
  fillBox(g, EXT_X0, 0, 72, EXT_X0 + 2, 26, 100, stoneDark);
  if (!isLod1) {
    const chimFrame = wallFrame(g, 'left', EXT_X0 + 4);
    steppedPier(chimFrame, { center: 76, base: 1, spring: 56, half: 2, stone: stoneDark, trim: stoneLight });
    steppedPier(chimFrame, { center: 96, base: 1, spring: 56, half: 2, stone: stoneDark, trim: stoneLight });
  }
  // Tapered upper stone chimney stack rising to y = 142
  fillBox(g, 14, 62, 76, 27, 102, 96, fieldstone);
  fillBox(g, 15, 103, 78, 26, 142, 94, stoneDark);
  fillBox(g, 14, 140, 77, 27, 142, 95, stoneLight);
  // Carve interior 1F fireplace firebox & continuous hollow smoke flue (y = 10..143)
  g.clearBox(19, FLOOR1_TOP + 2, 79, 32, FLOOR1_TOP + 20, 92);
  g.clearBox(18, FLOOR1_TOP + 18, 83, 23, 143, 89);
  // Glowing hearth ember logs & stone mantelpiece
  fillBox(g, 22, FLOOR1_TOP + 2, 83, 26, FLOOR1_TOP + 6, 89, PAL.emberGlow, MAT_GLOW);
  fillBox(g, 26, FLOOR1_TOP + 21, 74, 33, FLOOR1_TOP + 24, 97, logDark);
  // Chimney crown piers & forged-iron spark hood (y = 143..147)
  fillBox(g, 15, 143, 78, 17, 145, 80, stoneLight);
  fillBox(g, 24, 143, 78, 26, 145, 80, stoneLight);
  fillBox(g, 15, 143, 92, 17, 145, 94, stoneLight);
  fillBox(g, 24, 143, 92, 26, 145, 94, stoneLight);
  fillBox(g, 14, 146, 77, 27, 147, 95, iron, MAT_METAL);

  // =========================================================================
  // 5. EAST COVERED FIREWOOD & GEAR LEAN-TO SHED (x = 149..161 -> grounds EXT_X1 = 161)
  // =========================================================================
  fillBox(g, 149, 0, 61, EXT_X1, FLOOR1_TOP, 113, foundation);
  fillBox(g, 159, FLOOR1_TOP + 1, 63, 160, 40, 64, logDark);
  fillBox(g, 159, FLOOR1_TOP + 1, 110, 160, 40, 111, logDark);
  // Stacked split-log cordwood under East lean-to
  fillBox(g, 151, FLOOR1_TOP + 1, 69, 157, FLOOR1_TOP + 18, 105, logMid);
  for (let fz = 72; fz <= 102; fz += 5) {
    fillBox(g, 157, FLOOR1_TOP + 2, fz, 159, FLOOR1_TOP + 15, fz + 1, logLight);
  }
  // Solid sloped shingle lean-to roof (y = 40..48)
  for (let step = 0; step < 8; step += 1) {
    const sy = 40 + step;
    const sx1 = 161 - step;
    fillBox(g, Math.max(PLAN_B, sx1 - 4), sy, 59, sx1, sy + 1, 115, step % 2 === 0 ? shingle : shingleDark);
  }

  // =========================================================================
  // 6. 1F INTERIOR FURNISHINGS & 1F -> 2F WIDE 1:2 SWITCHBACK TIMBER STAIRCASE
  // =========================================================================
  // Central Ranger Expedition Map Table (x = 69..95, z = 79..97) with brass oil lamp
  fillBox(g, 70, FLOOR1_TOP + 1, 81, 73, FLOOR1_TOP + 9, 83, logDark);
  fillBox(g, 91, FLOOR1_TOP + 1, 81, 94, FLOOR1_TOP + 9, 83, logDark);
  fillBox(g, 70, FLOOR1_TOP + 1, 93, 73, FLOOR1_TOP + 9, 96, logDark);
  fillBox(g, 91, FLOOR1_TOP + 1, 93, 94, FLOOR1_TOP + 9, 96, logDark);
  fillBox(g, 69, FLOOR1_TOP + 10, 79, 95, FLOOR1_TOP + 12, 97, logLight);
  fillBox(g, 73, FLOOR1_TOP + 13, 83, 91, FLOOR1_TOP + 13, 93, chink);
  fillBox(g, 81, FLOOR1_TOP + 14, 87, 83, FLOOR1_TOP + 17, 89, PAL.lanternGlow, MAT_GLOW);
  fillBox(g, 81, FLOOR1_TOP + 18, 87, 83, FLOOR1_TOP + 18, 89, brassGold, MAT_METAL);

  // North-West Quartermaster Provision Chests (storageProfile socket)
  fillBox(g, 36, FLOOR1_TOP + 1, 33, 56, FLOOR1_TOP + 10, 45, logDark);
  fillBox(g, 36, FLOOR1_TOP + 6, 33, 56, FLOOR1_TOP + 6, 45, iron, MAT_METAL);
  fillBox(g, 44, FLOOR1_TOP + 7, 45, 49, FLOOR1_TOP + 9, 46, brassGold, MAT_METAL);

  // STAIRCASE: 1F (y = 8) -> 2F RANGER LOFT (y = 58), 1:2 Switchback Timber Stair (x = 118..142)
  g.clearBox(118, FLOOR2_SLAB_Y0, 33, 142, FLOOR2_TOP + 36, 109);
  // Flight 1 (x = 118..130): 25 continuous 1:2 steps climbing North z = 109 -> 60, y = 9 -> 33
  for (let step = 0; step < 25; step += 1) {
    const sy = FLOOR1_TOP + 1 + step; // 9..33
    const sz1 = 109 - step * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 118, FLOOR1_TOP + 1, sz0, 130, sy, sz1, logDark);
    fillBox(g, 118, sy, sz0, 130, sy, sz1, floorOak);
  }
  // Mid-Landing (x = 118..142, z = 33..59, y = 9..33)
  fillBox(g, 118, FLOOR1_TOP + 1, 33, 142, 32, 59, logDark);
  fillBox(g, 118, 33, 33, 142, 33, 59, floorOak);
  // Flight 2 (x = 131..142): 25 continuous 1:2 steps climbing South z = 60 -> 109, y = 34 -> 58
  for (let step = 0; step < 25; step += 1) {
    const sy = 34 + step; // 34..58
    const sz0 = 60 + step * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 131, FLOOR1_TOP + 1, sz0, 142, sy, sz1, logDark);
    fillBox(g, 131, sy, sz0, 142, sy, sz1, floorOak);
  }
  // 2F Timber Stairwell Guardrails (West x=117, South of Flight 1 z=110; Flight 2 exit open!)
  fillBox(g, 116, FLOOR2_TOP + 1, 32, 117, FLOOR2_TOP + 9, 110, logDark);
  fillBox(g, 116, FLOOR2_TOP + 10, 32, 117, FLOOR2_TOP + 10, 110, logLight);
  fillBox(g, 116, FLOOR2_TOP + 1, 110, 130, FLOOR2_TOP + 9, 110, logDark);
  fillBox(g, 116, FLOOR2_TOP + 10, 110, 130, FLOOR2_TOP + 10, 110, logLight);

  // 2F Ranger Loft Bunk Bed & Lantern Desk (x = 36..56, z = 36..51)
  fillBox(g, 36, FLOOR2_TOP + 1, 36, 56, FLOOR2_TOP + 8, 49, logDark);
  fillBox(g, 37, FLOOR2_TOP + 9, 37, 55, FLOOR2_TOP + 10, 47, shutterGreen);
  fillBox(g, 38, FLOOR2_TOP + 11, 37, 44, FLOOR2_TOP + 13, 47, chink);
  fillBox(g, 61, FLOOR2_TOP + 1, 36, 72, FLOOR2_TOP + 9, 46, logLight);
  fillBox(g, 65, FLOOR2_TOP + 10, 40, 68, FLOOR2_TOP + 13, 42, PAL.lanternGlow, MAT_GLOW);

  // =========================================================================
  // 7. STEEP SOLID CEDAR-SHINGLE GABLE ROOF (y = 95..146) & ARCHITECTURAL RELIEF
  // =========================================================================
  const gableHalf = Math.floor((PLAN_B - PLAN_A) * 0.5); // 61
  const roofRise = 45;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const sy = PLATE + dy;
    const inset = Math.floor((dy / roofRise) * gableHalf);
    const gx0 = PLAN_A + inset;
    const gx1 = PLAN_B - inset;
    if (gx0 > gx1) break;
    const gFn = dy % 5 === 0 ? chink : (dy % 2 === 0 ? logLight : logMid);
    fillBox(g, gx0, sy, PLAN_D - WALL_T + 1, gx1, sy, PLAN_D, gFn);
    fillBox(g, gx0, sy, PLAN_C, gx1, sy, PLAN_C + WALL_T - 1, gFn);
  }

  // Thick solid overlapping cedar-shingle roof slopes (6-cell eaves overhang in X and Z)
  const eaveZ0 = PLAN_C - 6;
  const eaveZ1 = PLAN_D + 6;
  for (let step = 0; step <= roofRise + 2; step += 1) {
    const sy = PLATE - 2 + step;
    const inset = Math.floor((step / (roofRise + 2)) * (gableHalf + 6));
    const lx0 = PLAN_A - 6 + inset;
    const rx1 = PLAN_B + 6 - inset;
    const sFn = step % 3 === 0 ? shingleDark : (step % 3 === 1 ? shingleWarm : shingle);
    if (lx0 <= MID_X) {
      fillBox(g, lx0, sy, eaveZ0, Math.min(MID_X, lx0 + 5), sy + 1, eaveZ1, sFn);
    }
    if (rx1 >= MID_X) {
      fillBox(g, Math.max(MID_X, rx1 - 5), sy, eaveZ0, rx1, sy + 1, eaveZ1, sFn);
    }
  }
  const ridgeY = PLATE + roofRise;
  fillBox(g, MID_X - 4, ridgeY - 1, eaveZ0 - 1, MID_X + 4, ridgeY + 2, eaveZ1 + 1, shingleRidge);
  fillBox(g, MID_X - 1, ridgeY + 3, eaveZ0, MID_X + 1, ridgeY + 4, eaveZ1, iron, MAT_METAL);

  if (!isLod1) {
    const rafterPine = paint('timber', 0x734928);
    const mossStone = paint('ashlar', 0x757068);
    const roofMoss = paint('tile', 0x674e3b);
    const shutterAccent = paint('plaster', 0x456652);
    const frontCabin = wallFrame(g, 'front', PLAN_D);
    const rearCabin = wallFrame(g, 'rear', PLAN_C);
    const leftCabin = wallFrame(g, 'left', PLAN_A);
    const rightCabin = wallFrame(g, 'right', PLAN_B);
    // Belt timber framing & relieving arches on 2F and gable
    frontCabin(PLAN_A + 6, FLOOR2_TOP + 1, 0, PLAN_B - 6, FLOOR2_TOP + 3, 2, rafterPine);
    rearCabin(PLAN_A + 6, FLOOR2_TOP + 1, 0, PLAN_B - 6, FLOOR2_TOP + 3, 2, rafterPine);
    leftCabin(PLAN_C + 6, FLOOR2_TOP + 1, 0, PLAN_D - 6, FLOOR2_TOP + 3, 2, rafterPine);
    rightCabin(PLAN_C + 6, FLOOR2_TOP + 1, 0, PLAN_D - 6, FLOOR2_TOP + 3, 2, rafterPine);
    archRing(frontCabin, { center: MID_X, spring: PLATE + 14, radius: 7, thickness: 2, depth: 2, stone: rafterPine, joint: logMid, key: logLight });
    archRing(rearCabin, { center: MID_X, spring: FLOOR2_TOP + 24, radius: 8, thickness: 2, depth: 2, stone: rafterPine, joint: logMid, key: logLight });
    // Stepped stone corner buttress piers on rear & porch flanks
    steppedPier(rearCabin, { center: PLAN_A + 6, base: FLOOR1_TOP + 1, spring: FLOOR1_TOP + 19, half: 2, stone: mossStone, trim: stoneLight });
    steppedPier(rearCabin, { center: PLAN_B - 6, base: FLOOR1_TOP + 1, spring: FLOOR1_TOP + 19, half: 2, stone: mossStone, trim: stoneLight });
    // Exposed timber eaves rafter tails along West & East roof eaves + moss-shingle ridge trim
    for (let rz = PLAN_C - 4; rz <= PLAN_D + 4; rz += 8) {
      fillBox(g, PLAN_A - 6, PLATE - 5, rz, PLAN_A - 1, PLATE - 3, rz + 1, rafterPine);
      fillBox(g, PLAN_B + 1, PLATE - 5, rz, PLAN_B + 6, PLATE - 3, rz + 1, rafterPine);
    }
    fillBox(g, MID_X - 5, ridgeY - 2, eaveZ0, MID_X - 4, ridgeY, eaveZ1, roofMoss);
    fillBox(g, MID_X + 4, ridgeY - 2, eaveZ0, MID_X + 5, ridgeY, eaveZ1, roofMoss);
    // Decorative shuttered guild crest panels flanking 2F front gable
    fillBox(g, PLAN_A + 12, PLATE - 6, PLAN_D + 1, PLAN_A + 18, PLATE - 2, PLAN_D + 1, shutterAccent);
    fillBox(g, PLAN_B - 18, PLATE - 6, PLAN_D + 1, PLAN_B - 12, PLATE - 2, PLAN_D + 1, shutterAccent);
  }

  // =========================================================================
  // 8. 4-FACADE LOUVERED-SHUTTER LATTICE WINDOWS (10 glassPanes)
  // =========================================================================
  carveCabinWindowZ(g, {
    zWall: PLAN_D, wx: 46, wy: FLOOR1_TOP + 18, dirZ: 1, halfW: 6, height: 17,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowZ(g, {
    zWall: PLAN_D, wx: 49, wy: FLOOR2_TOP + 13, dirZ: 1, halfW: 6, height: 17,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowZ(g, {
    zWall: PLAN_D, wx: 125, wy: FLOOR2_TOP + 13, dirZ: 1, halfW: 6, height: 17,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowZ(g, {
    zWall: PLAN_D, wx: MID_X, wy: PLATE + 5, dirZ: 1, halfW: 6, height: 15,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  // Rear (-Z) 1F & 2F windows
  carveCabinWindowZ(g, {
    zWall: PLAN_C, wx: 49, wy: FLOOR1_TOP + 18, dirZ: -1, halfW: 6, height: 17,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowZ(g, {
    zWall: PLAN_C, wx: MID_X, wy: FLOOR2_TOP + 13, dirZ: -1, halfW: 8, height: 17,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  // West (-X) 1F & 2F windows (clear of chimney z=72..100)
  carveCabinWindowX(g, {
    xWall: PLAN_A, wy: FLOOR1_TOP + 18, wz: 49, dirX: -1, halfD: 6, height: 17,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowX(g, {
    xWall: PLAN_A, wy: FLOOR2_TOP + 13, wz: 123, dirX: -1, halfD: 6, height: 17,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  // East (+X) 2F windows (above East lean-to roof)
  carveCabinWindowX(g, {
    xWall: PLAN_B, wy: FLOOR2_TOP + 13, wz: 87, dirX: 1, halfD: 6, height: 17,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });
  carveCabinWindowX(g, {
    xWall: PLAN_B, wy: FLOOR2_TOP + 13, wz: 125, dirX: 1, halfD: 6, height: 17,
    logDarkFn: logDark, logLightFn: logLight, shutterFn: shutterGreen, ironFn: iron, glassSpecs, isLod1,
  });

  // =========================================================================
  // 9. NIGHT WALL LANTERNS (emissive_glow >= 2x2x2) & BANNER ARMS
  // =========================================================================
  placeCabinLantern(g, 65, 36, 175, iron, brassGold, PAL.lanternGlow);
  placeCabinLantern(g, 109, 36, 175, iron, brassGold, PAL.lanternGlow);
  placeCabinLantern(g, 70, 33, PLAN_C - 3, iron, brassGold, PAL.lanternGlow);
  placeCabinLantern(g, 104, 33, PLAN_C - 3, iron, brassGold, PAL.lanternGlow);

  // Solid timber banner cross-arms anchoring all 4 clothParts
  for (const bx of [65, 109]) {
    fillBox(g, bx - 4, 50, 174, bx + 4, 51, 178, logDark);
  }
  for (const bx of [59, 115]) {
    fillBox(g, bx - 4, 92, PLAN_C - 5, bx + 4, 93, PLAN_C - 1, logDark);
  }

  // Final pass guaranteeing +Z and -Z doorways stay 100% unobstructed
  g.clearBox(74, FLOOR1_TOP + 1, PLAN_D - WALL_T - 1, 100, 46, PLAN_D + 3);
  g.clearBox(77, FLOOR1_TOP + 1, PLAN_C - 3, 97, 44, PLAN_C + WALL_T + 1);
}

// Kinetic Child 1: Hinged Ranger Dispatch Cabinet Shutter (strictly local grid, scaled x1.28)
function sculptDispatchShutterGrid() {
  const sg = new VoxelCraftGrid(13, 18, 5, { voxelSizeMeters: VS });
  const oak = paint('timber', PAL.logLight);
  const dark = paint('timber', PAL.logDark);
  const green = paint('plaster', PAL.shutterGreen);
  const iron = paint('metal', PAL.iron);
  fillBox(sg, 1, 1, 1, 11, 16, 3, green);
  fillBox(sg, 1, 1, 1, 11, 3, 3, dark);
  fillBox(sg, 1, 14, 1, 11, 16, 3, dark);
  fillBox(sg, 1, 1, 1, 3, 16, 3, oak);
  fillBox(sg, 9, 1, 1, 11, 16, 3, oak);
  fillBox(sg, 1, 4, 3, 11, 5, 3, iron, MAT_METAL);
  fillBox(sg, 1, 12, 3, 11, 13, 3, iron, MAT_METAL);
  return sg;
}

// Kinetic Child 2: Swinging Frontier Guild Hanging Signboard (strictly local grid, scaled x1.28)
function sculptGuildSignboardGrid() {
  const bg = new VoxelCraftGrid(18, 13, 5, { voxelSizeMeters: VS });
  const dark = paint('timber', PAL.logDark);
  const green = paint('plaster', PAL.bannerGreen);
  const gold = paint('metal', PAL.brassGold);
  const iron = paint('metal', PAL.iron);
  fillBox(bg, 4, 9, 1, 5, 12, 3, iron, MAT_METAL);
  fillBox(bg, 12, 9, 1, 13, 12, 3, iron, MAT_METAL);
  fillBox(bg, 1, 1, 1, 16, 9, 3, dark);
  fillBox(bg, 3, 2, 1, 14, 8, 3, green);
  fillBox(bg, 7, 4, 1, 10, 6, 3, gold, MAT_METAL);
  return bg;
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];
  sculptCabin(g, glassSpecs, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');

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
    { gx: 65, gy: 50, gz: 178, size: [0.56, 1.45], rot: [0, 0, 0], tint: PAL.bannerGreen, phase: 0.2 },
    { gx: 109, gy: 50, gz: 178, size: [0.56, 1.45], rot: [0, 0, 0], tint: PAL.bannerOchre, phase: 1.1 },
    { gx: 59, gy: 92, gz: PLAN_C - 5, size: [0.60, 1.55], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.bannerOchre, phase: 0.6 },
    { gx: 115, gy: 92, gz: PLAN_C - 5, size: [0.60, 1.55], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.bannerGreen, phase: 1.5 },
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

  const shutterPivot = Object.freeze([mapper.toX(123), mapper.toY(31), mapper.toZ(PLAN_D + 3)]);
  const signPivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(45), mapper.toZ(174)]);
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

  for (const buf of handle.object3D?.buffers ?? []) {
    if (buf?.materialKey && !buf.name) buf.name = buf.materialKey;
  }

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.375,9.25,10.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.75,"hz":4.3,"floorY":0,"ceiling":7.8625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
