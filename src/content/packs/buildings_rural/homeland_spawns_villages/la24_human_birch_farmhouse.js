/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la24_human_birch_farmhouse.js
 * Unified Single Gold Version (Batch L2-Arch #46) — Morningstar Valley White-Birch Farmhouse:
 * `c6_homeland_human_birch_farmhouse` (白桦农舍 / White-Birch Homestead Farmhouse).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `endgrain`, `tile`, `thatch`, `fabric`, `silk`,
 *   `foliage`, `forged_metal`, `iron`, `brass`, `emissive_lamp`, `emissive_glow`).
 * - Grounded river-cobble plinth (`minY === 0`, `GRADE = 14`), alternating corner quoins,
 *   white-birch half-timbering with dark bark flecks, corbelled 2F jetty beams, warm cream
 *   lime-plaster walls, steep golden-thatch gable roof with terracotta ridge & 4 double-sided
 *   skylight dormers, right-gable cobble-and-brick fireplace with continuous hollow chimney flue
 *   (ZERO static flames/smoke), front birch-post porch, and left lean-to firewood & farm-tool shed
 *   with split birch logs (visible `endgrain`).
 * - True 2-story walkable interior with 1F hearth hall, dining table, pantry & grain sacks,
 *   open solid-riser honey-birch staircase (inset clear of side windows!) ascending to 2F loft
 *   bedroom, quilt bed, oak storage chest & hay bales.
 * - 24 recessed green-shuttered mullioned windows with flower boxes strictly below sill (`0`
 *   occluded glass panes), 7 drying-line sheets & porch/shed valances (`0.00` pin gap, `0/0/0`
 *   sanitizer, RGB `<= 0xf0`), and 2 separable canonical-material kinetic submeshes
 *   (`birch_porch_lantern`, `farmhouse_rooster_vane`).
 * - Preserves all 6 `p3b` sockets with exact `AtomicSpec` socket-to-port `part` symmetry,
 *   `storageProfile.slots === 16`, `roomKit`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_homeland_human_birch_farmhouse';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // 0.875m raised cobblestone plinth
const MIN_Y = 0; // Grounded at y = 0

const W = 204;
const H = 186;
const D = 188;

const A = 34;
const B = 166;
const C = 32;
const D_WALL = 152;
const MID_X = 100;
const MID_Z = 92;

const FLOOR1_Y = GRADE; // 14 -> 0.875m walkable 1F hearth hall
const FLOOR2_Y = 66; // 4.125m walkable 2F birch loft
const PLATE = 114; // 7.125m wall eaves plate
const ROOF_PEAK_H = 48; // ridge at 163

// Left side-wing firewood shed
const SHED_X0 = A - 18; // 16
const SHED_X1 = A - 1; // 33
const SHED_Z0 = 56;
const SHED_Z1 = 128;

// Canonical semantic material keys (zero matte_voxel, zero 'brick'/'leather')
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_GLOW = 'emissive_glow';

// Separable kinetic submesh node names (preserving p3b + index.js contract)
const PORCH_LANTERN_KEY = 'birch_porch_lantern';
const ROOSTER_VANE_KEY = 'farmhouse_rooster_vane';

// Nominal occupied center: X = 14..175 (cx = 95.0), Z = 18..183 (cz = 101.0), Y = 0..176
const NOMINAL_CX = 95.0;
const NOMINAL_CZ = 101.0;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (vx, cx = NOMINAL_CX) => r4((vx - cx) * VS);
const toWorldY = (vy) => r4(vy * VS);
const toWorldZ = (vz, cz = NOMINAL_CZ) => r4((vz - cz) * VS);

const STORY1_M = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.25m
const STORY2_M = r4((PLATE - FLOOR2_Y) * VS); // 3.0m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

// Kinetic anchor coordinates
const LANTERN_GX = MID_X;
const LANTERN_GY = FLOOR2_Y - 5; // 61
const LANTERN_GZ = D_WALL + 19; // 171

const VANE_GX = A + 6; // 40
const VANE_GY = PLATE + ROOF_PEAK_H + 5; // 167
const VANE_GZ = MID_Z; // 92

export const kineticParts = Object.freeze([
  Object.freeze({
    id: PORCH_LANTERN_KEY,
    node: PORCH_LANTERN_KEY,
    kind: PORCH_LANTERN_KEY,
    label: '白桦门廊铁艺风灯',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toWorldX(LANTERN_GX), toWorldY(LANTERN_GY), toWorldZ(LANTERN_GZ)]),
    amplitude: 0.16,
    speed: 1.4,
    phase: 0.2,
  }),
  Object.freeze({
    id: ROOSTER_VANE_KEY,
    node: ROOSTER_VANE_KEY,
    kind: ROOSTER_VANE_KEY,
    label: '屋脊黄铜雄鸡风向标',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(VANE_GX), toWorldY(VANE_GY), toWorldZ(VANE_GZ)]),
    speed: 0.52,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.125,
  depthM: 10.375,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'morningstar_birch_porch_and_shuttered_facade',
      planeCoordM: 5.1875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.125,
      flushFace: false,
      cornerType: 'cobble_quoin_and_birch_post',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'garden_doorway_and_clothesline_facade',
      planeCoordM: -5.1875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.125,
      flushFace: false,
      cornerType: 'cobble_quoin_and_birch_post',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_firewood_shed_and_gable_attic_facade',
      planeCoordM: -5.0625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.375,
      flushFace: false,
      cornerType: 'cobble_quoin_and_birch_post',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_brick_hearth_chimney_and_gable_facade',
      planeCoordM: 5.0625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.375,
      flushFace: false,
      cornerType: 'cobble_quoin_and_birch_post',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_farmhouse_south_portal',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(36 * VS),
      localPos: Object.freeze([toWorldX(MID_X), toWorldY(FLOOR1_Y), toWorldZ(D_WALL)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-5.0625, -5.1875]),
    Object.freeze([5.0625, -5.1875]),
    Object.freeze([5.0625, 5.1875]),
    Object.freeze([-5.0625, 5.1875]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'morningstar_cobble_plinth' }),
    Object.freeze({ zone: 'wall', materialKey: MAT_PLASTER, surfaceKit: 'warm_cream_farmhouse_plaster' }),
    Object.freeze({ zone: 'frame', materialKey: MAT_TIMBER, surfaceKit: 'white_birch_half_timber' }),
    Object.freeze({ zone: 'chimney', materialKey: MAT_TILE, surfaceKit: 'kiln_red_chimney_brick' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_THATCH, surfaceKit: 'golden_wheat_thatch_courses' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_porch_lantern', kind: 'hanging_lantern', side: 'front', localPos: Object.freeze([toWorldX(LANTERN_GX), toWorldY(LANTERN_GY), toWorldZ(LANTERN_GZ)]) }),
    Object.freeze({ id: 'fix_rooster_vane', kind: 'weathervane', side: 'roof', localPos: Object.freeze([toWorldX(VANE_GX), toWorldY(VANE_GY), toWorldZ(VANE_GZ)]) }),
  ]),
});

// Exact 6 sockets preserved from p3b + index.js with strict AtomicSpec `part` symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'socket_farmhouse_south_portal',
    role: 'entrance',
    kind: 'door',
    label: '白桦农舍前廊拱门',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: 0, z: toWorldZ(D_WALL + 28) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR1_Y), z: toWorldZ(D_WALL + 4) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR1_Y), z: toWorldZ(D_WALL - 10) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'socket_homestead_hearth_station',
    role: 'station',
    kind: 'station',
    label: '农家暖炉灶台',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 20), y: toWorldY(FLOOR1_Y), z: toWorldZ(MID_Z) }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 10), y: toWorldY(FLOOR1_Y + 8), z: toWorldZ(MID_Z) }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 24), y: toWorldY(FLOOR1_Y), z: toWorldZ(MID_Z) }), yaw: -1.5708 }),
  }),
  Object.freeze({
    id: 'socket_farmhouse_pantry_counter',
    role: 'counter',
    kind: 'counter',
    label: '一层粮袋与餐厨备料台',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(124), y: toWorldY(FLOOR1_Y), z: toWorldZ(C + 24) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(124), y: toWorldY(FLOOR1_Y + 12), z: toWorldZ(C + 14) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(124), y: toWorldY(FLOOR1_Y), z: toWorldZ(C + 28) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'socket_birch_loft_chest_storage',
    role: 'storage',
    kind: 'storage',
    label: '二层白桦阁楼储粮箱',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(118), y: toWorldY(FLOOR2_Y), z: toWorldZ(C + 26) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(118), y: toWorldY(FLOOR2_Y + 8), z: toWorldZ(C + 16) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(118), y: toWorldY(FLOOR2_Y), z: toWorldZ(C + 30) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'socket_birch_porch_lantern',
    role: 'control',
    kind: 'control',
    label: '拨动白桦门廊铁艺风灯',
    part: PORCH_LANTERN_KEY,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR1_Y), z: toWorldZ(D_WALL + 22) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(LANTERN_GX), y: toWorldY(LANTERN_GY - 8), z: toWorldZ(LANTERN_GZ) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR1_Y), z: toWorldZ(D_WALL + 24) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'socket_farmhouse_rooster_vane',
    role: 'control',
    kind: 'control',
    label: '校对屋脊黄铜雄鸡风向标',
    part: ROOSTER_VANE_KEY,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(VANE_GX + 8), y: toWorldY(FLOOR2_Y), z: toWorldZ(MID_Z) }), yaw: -1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(VANE_GX), y: toWorldY(VANE_GY), z: toWorldZ(VANE_GZ) }), yaw: -1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(VANE_GX + 12), y: toWorldY(FLOOR2_Y), z: toWorldZ(MID_Z) }), yaw: 1.5708 }),
  }),
]);

// storageProfile.slots === 16 === sum(atomicSpec.ports where kind === 'storage')
export const furnishingMeta = Object.freeze({
  buildingRole: 'homeland_spawn_dwelling',
  storageProfile: Object.freeze({
    kind: 'homeland_farmhouse_chest',
    slots: 16,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_birch_farmhouse_south',
      kind: 'door',
      socket: 'socket_farmhouse_south_portal',
      at: Object.freeze([toWorldX(MID_X), toWorldY(FLOOR1_Y), toWorldZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'station_homestead_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'socket_homestead_hearth_station',
      at: Object.freeze([toWorldX(B - 10), toWorldY(FLOOR1_Y + 8), toWorldZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'counter_farmhouse_pantry',
      kind: 'counter',
      socket: 'socket_farmhouse_pantry_counter',
      at: Object.freeze([toWorldX(124), toWorldY(FLOOR1_Y + 12), toWorldZ(C + 14)]),
    }),
    Object.freeze({
      id: 'storage_birch_loft_chest',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['food', 'grain', 'material', 'provision']),
      socket: 'socket_birch_loft_chest_storage',
      at: Object.freeze([toWorldX(118), toWorldY(FLOOR2_Y + 8), toWorldZ(C + 16)]),
    }),
    Object.freeze({
      id: 'control_birch_porch_lantern',
      kind: 'control',
      node: PORCH_LANTERN_KEY,
      socket: 'socket_birch_porch_lantern',
      at: Object.freeze([toWorldX(LANTERN_GX), toWorldY(LANTERN_GY - 8), toWorldZ(LANTERN_GZ)]),
    }),
    Object.freeze({
      id: 'control_farmhouse_rooster_vane',
      kind: 'control',
      node: ROOSTER_VANE_KEY,
      socket: 'socket_farmhouse_rooster_vane',
      at: Object.freeze([toWorldX(VANE_GX), toWorldY(VANE_GY), toWorldZ(VANE_GZ)]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'human_village',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'human_birch_farmhouse',
  name: '白桦农舍',
  nameEn: 'White-Birch Homestead Farmhouse',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  frontageSpec,
});

function buildInteriorMeta(mapper) {
  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
    floors: Object.freeze([toWorldY(FLOOR1_Y), toWorldY(FLOOR2_Y)]),
    doorClearanceMeters: Object.freeze({
      width: r4(22 * VS),
      height: r4(36 * VS),
    }),
    door: Object.freeze({
      x: mapper.toX(MID_X),
      y: mapper.toY(FLOOR1_Y),
      z: mapper.toZ(D_WALL),
      widthMeters: r4(22 * VS),
      heightMeters: r4(36 * VS),
    }),
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hearth_living_and_kitchen_hall',
        name: '一层农家壁炉起居餐厨厅',
        story: 1,
        floorY: toWorldY(FLOOR1_Y),
        bounds: Object.freeze({
          minX: r3(mapper.toX(A + 5)),
          maxX: r3(mapper.toX(B - 8)),
          minZ: r3(mapper.toZ(C + 5)),
          maxZ: r3(mapper.toZ(D_WALL - 5)),
        }),
      }),
      Object.freeze({
        id: 'upper_birch_loft_bedroom_and_hay_store',
        name: '二层白桦阁楼卧室与干草储物间',
        story: 2,
        floorY: toWorldY(FLOOR2_Y),
        bounds: Object.freeze({
          minX: r3(mapper.toX(A + 5)),
          maxX: r3(mapper.toX(B - 8)),
          minZ: r3(mapper.toZ(C + 5)),
          maxZ: r3(mapper.toZ(D_WALL - 5)),
        }),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => toWorldX(x),
  toY: (y) => toWorldY(y),
  toZ: (z) => toWorldZ(z),
});

// =============================================================================
// ORTHOGONAL PAINTERS & HELPERS
// =============================================================================

function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 2;
  return (x, y, z) => {
    if (plane === 'xy') return fn(x, y, Math.floor(z / qAxis) * qAxis);
    if (plane === 'zy') return fn(Math.floor(x / qAxis) * qAxis, y, z);
    return fn(x, Math.floor(y / qAxis) * qAxis, z);
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_TIMBER) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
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
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function createGridMapper(occ) {
  return {
    toX: (x) => r4((x - occ.cx) * VS),
    toY: (y) => r4((y - occ.minY) * VS),
    toZ: (z) => r4((z - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
  };
}

function makePalette() {
  return {
    cobbleDarkXY: orthoPaint('ashlar', 0x676661, 'xy', { courseH: 6, blockW: 12 }),
    cobbleDarkZY: orthoPaint('ashlar', 0x676661, 'zy', { courseH: 6, blockW: 12 }),
    cobbleDarkXZ: orthoPaint('ashlar', 0x6c6b66, 'xz', { blockW: 10, blockD: 10 }),
    cobbleMidXY: orthoPaint('ashlar', 0x87847c, 'xy', { courseH: 6, blockW: 12 }),
    cobbleMidZY: orthoPaint('ashlar', 0x87847c, 'zy', { courseH: 6, blockW: 12 }),
    cobbleLightFlat: 0xa49f93,

    chimneyBrickZY: orthoPaint('ashlar', 0x9c5a44, 'zy', { courseH: 4, blockW: 10 }),
    chimneyBrickXY: orthoPaint('ashlar', 0x9c5a44, 'xy', { courseH: 4, blockW: 10 }),
    chimneyMortar: 0xbcb3a4,
    terracottaRidge: orthoPaint('tile', 0xa65038, 'xz', { courseH: 4, blockW: 8 }),
    terracottaFlat: 0xa65038,

    birchBarkXY: orthoPaint('timber', 0xe0dbd0, 'xy'),
    birchBarkZY: orthoPaint('timber', 0xe0dbd0, 'zy'),
    birchBarkFlat: 0xe0dbd0,
    birchFleck: 0x5c5349,
    birchHoneyXZ: orthoPaint('timber', 0xc9a875, 'xz', { blockW: 12, blockD: 6 }),
    birchHoneyXY: orthoPaint('timber', 0xc9a875, 'xy'),
    birchHoneyFlat: 0xc9a875,
    birchEndgrain: paint('endgrain', 0xd6b888),
    birchDarkFlat: 0x8d6a42,
    timberOakXY: orthoPaint('timber', 0x6e4d2e, 'xy'),
    timberOakFlat: 0x6e4d2e,

    plasterCreamXY: orthoPaint('plaster', 0xeee7d7, 'xy', { variance: 0.05 }),
    plasterCreamZY: orthoPaint('plaster', 0xeee7d7, 'zy', { variance: 0.05 }),
    plasterWarmZY: orthoPaint('plaster', 0xe2d8c4, 'zy', { variance: 0.05 }),
    plasterCreamFlat: 0xeee7d7,

    shutterGreen: paint('timber', 0x4b7152),
    shutterGreenFlat: 0x4b7152,
    shutterDark: 0x35523b,

    thatchGold: orthoPaint('thatch', 0xc49c54, 'xz', { courseH: 4, blockW: 10 }),
    thatchMid: orthoPaint('thatch', 0xa88240, 'xz', { courseH: 4, blockW: 10 }),
    thatchDark: orthoPaint('thatch', 0x7d5e2d, 'xz', { courseH: 4, blockW: 10 }),

    foliage: paint('plaster', 0x497b40, { variance: 0.08 }),
    flowerRed: 0xd05252,
    flowerYellow: 0xe4bc44,
    hayBale: paint('thatch', 0xd6b562),
    sackLinen: paint('plaster', 0xc7ba9b, { variance: 0.06 }),
    quiltGreen: paint('silk', 0x4f7854),
    ironDark: paint('metal', 0x36393d, { variance: 0.05 }),
    ironFlat: 0x36393d,
    brassGold: paint('metal', 0xd6a442, { variance: 0.05 }),
    brassFlat: 0xd6a442,
    emberGlow: 0xff8c2b,
    lamp: 0xffd580,
  };
}

function buildBirchShutteredWindow(g, face, plane, centerU, y0, halfW, height, hasFlowerBox, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  // 1. Birch sill, drip lintel & jambs FIRST
  wf(u0 - 2, y0 - 2, -1, u1 + 2, y0 - 1, 3, P.birchHoneyFlat, MAT_TIMBER);
  wf(u0 - 2, y1 + 1, -1, u1 + 2, y1 + 3, 3, P.birchDarkFlat, MAT_TIMBER);
  wf(u0 - 2, y0, -1, u0 - 1, y1, 2, P.birchBarkFlat, MAT_TIMBER);
  wf(u1 + 1, y0, -1, u1 + 2, y1, 2, P.birchBarkFlat, MAT_TIMBER);

  // 2. Carve unobstructed reveal cavity AFTER frame (d = -6..+2)
  const p0 = side ? [plane + sign * -6, y0, u0] : [u0, y0, plane + sign * -6];
  const p1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior birch cross-mullions at d = 0..1 (strictly clear of glass at d = -3.0)
  wf(centerU, y0, 0, centerU, y1, 1, P.birchHoneyFlat, MAT_TIMBER);
  wf(u0, midY, 0, u1, midY, 1, P.birchHoneyFlat, MAT_TIMBER);

  // 4. Louvered forest-green rustic wooden shutters flanking both sides
  for (const sSide of [-1, 1]) {
    const su0 = sSide < 0 ? u0 - 5 : u1 + 2;
    const su1 = su0 + 3;
    wf(su0, y0, 1, su1, y1, 2, P.shutterGreenFlat, MAT_TIMBER);
    for (let sy = y0 + 2; sy < y1 - 1; sy += 3) {
      wf(su0, sy, 2, su1, sy, 2, P.shutterDark, MAT_TIMBER);
    }
    wf(sSide < 0 ? su1 : su0, y0 + 3, 2, sSide < 0 ? su1 : su0, y0 + 4, 2, P.ironFlat, MAT_IRON);
    wf(sSide < 0 ? su1 : su0, y1 - 4, 2, sSide < 0 ? su1 : su0, y1 - 3, 2, P.ironFlat, MAT_IRON);
  }

  // 5. Flower box strictly <= y0 - 1 (ZERO glazing overlap!)
  if (hasFlowerBox) {
    wf(u0 - 1, y0 - 6, 1, u1 + 1, y0 - 3, 4, P.timberOakFlat, MAT_TIMBER);
    wf(u0, y0 - 2, 2, u1, y0 - 1, 4, P.foliage, MAT_FOLIAGE);
    wf(u0 + 2, y0 - 1, 3, centerU - 1, y0 - 1, 4, P.flowerRed, MAT_FOLIAGE);
    wf(centerU + 2, y0 - 1, 3, u1 - 2, y0 - 1, 4, P.flowerYellow, MAT_FOLIAGE);
  }

  // 6. Translucent glass pane inside cleared air cavity at d = -3.0 (0% occlusion)
  glassSpecs.push({
    face,
    plane,
    u: centerU + 0.5,
    v: (y0 + y1 + 1) * 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((height - 1) * VS)],
    tint: 0xdbe9f0,
    opacity: 0.40,
  });
}

function buildLantern(g, cx, cy, cz, P) {
  clampBox(g, cx, cy + 4, cz, cx, cy + 7, cz, P.ironFlat, MAT_IRON);
  clampBox(g, cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, P.ironFlat, MAT_IRON);
  clampBox(g, cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, P.lamp, MAT_LAMP);
  clampBox(g, cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, P.ironFlat, MAT_IRON);
}

// =============================================================================
// SEPARABLE CANONICAL-MATERIAL KINETIC SUBMESHES
// =============================================================================

function buildPorchLanternSubGrid(P) {
  const sg = new VoxelCraftGrid(7, 13, 7, { voxelSizeMeters: VS });
  sg.box(3, 8, 3, 3, 12, 3, P.ironFlat, MAT_IRON);
  sg.box(1, 6, 1, 5, 7, 5, P.ironDark, MAT_METAL);
  sg.box(2, 2, 2, 4, 5, 4, P.lamp, MAT_LAMP);
  for (const dx of [1, 5]) {
    for (const dz of [1, 5]) {
      sg.box(dx, 2, dz, dx, 5, dz, P.ironFlat, MAT_IRON);
    }
  }
  sg.box(1, 0, 1, 5, 1, 5, P.brassFlat, MAT_BRASS);
  return sg;
}

function buildRoosterVaneSubGrid(P) {
  const sg = new VoxelCraftGrid(15, 9, 3, { voxelSizeMeters: VS });
  sg.box(7, 0, 1, 7, 7, 1, P.ironFlat, MAT_IRON);
  sg.box(1, 4, 1, 13, 5, 1, P.brassFlat, MAT_BRASS);
  sg.box(4, 5, 1, 10, 7, 1, P.brassGold, MAT_BRASS);
  sg.box(2, 6, 1, 4, 8, 1, P.terracottaFlat, MAT_TILE); // Rooster comb
  sg.box(10, 6, 1, 13, 8, 1, P.brassFlat, MAT_BRASS); // Rooster tail plume
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minY - occ.minY) * VS;
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + shiftX);
      buf.bounds.min.y = r4(buf.bounds.min.y + shiftY);
      buf.bounds.min.z = r4(buf.bounds.min.z + shiftZ);
      buf.bounds.max.x = r4(buf.bounds.max.x + shiftX);
      buf.bounds.max.y = r4(buf.bounds.max.y + shiftY);
      buf.bounds.max.z = r4(buf.bounds.max.z + shiftZ);
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: pivotWorld },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

// =============================================================================
// MAIN 0.0625M BIRCH FARMHOUSE SCULPTOR
// =============================================================================

function sculptBirchFarmhouse(g, P, glassSpecs, clothSpecs) {
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_TIMBER);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_TIMBER);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_TIMBER);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_TIMBER);

  // 1. Grounded Cobblestone Farmhouse Plinth & Front Porch Stone Steps (100% solid to gy = 0)
  clampBox(g, A - 3, 0, C - 3, B + 3, FLOOR1_Y + 4, D_WALL + 3, P.cobbleDarkXZ, MAT_STONE);
  clampBox(g, A - 3, 0, D_WALL + 1, B + 3, FLOOR1_Y + 4, D_WALL + 3, P.cobbleDarkXY, MAT_STONE);
  clampBox(g, A - 3, 0, C - 3, B + 3, FLOOR1_Y + 4, C - 1, P.cobbleDarkXY, MAT_STONE);
  clampBox(g, A - 3, 0, C - 3, A - 1, FLOOR1_Y + 4, D_WALL + 3, P.cobbleDarkZY, MAT_STONE);
  clampBox(g, B + 1, 0, C - 3, B + 3, FLOOR1_Y + 4, D_WALL + 3, P.cobbleDarkZY, MAT_STONE);
  for (let sy = 2; sy <= FLOOR1_Y + 2; sy += 4) {
    clampBox(g, A - 4, sy, C - 4, B + 4, sy + 1, D_WALL + 4, sy % 8 === 2 ? P.cobbleMidXY : P.cobbleLightFlat, MAT_ASHLAR);
  }

  // Front Porch Deck, Stone Steps & White-Birch Column Piers grounded to gy = 0
  clampBox(g, MID_X - 24, 0, D_WALL + 2, MID_X + 24, FLOOR1_Y - 1, D_WALL + 22, P.cobbleMidXY, MAT_STONE);
  clampBox(g, MID_X - 24, FLOOR1_Y, D_WALL + 2, MID_X + 24, FLOOR1_Y, D_WALL + 22, P.birchHoneyXZ, MAT_TIMBER);
  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR1_Y - 4 + s;
    const sz = D_WALL + 22 + (4 - s) * 2;
    clampBox(g, MID_X - 13, 0, sz, MID_X + 13, sy, sz + 1, P.cobbleLightFlat, MAT_ASHLAR);
  }
  // Porch timber posts (raised to y = 60 for 2.50m valance headroom!)
  for (const px of [MID_X - 22, MID_X - 12, MID_X + 12, MID_X + 22]) {
    clampBox(g, px - 1, 0, D_WALL + 19, px + 1, FLOOR1_Y + 4, D_WALL + 21, P.cobbleLightFlat, MAT_ASHLAR);
    clampBox(g, px - 1, FLOOR1_Y + 5, D_WALL + 19, px + 1, FLOOR2_Y - 5, D_WALL + 21, P.birchBarkXY, MAT_TIMBER);
    for (let fy = FLOOR1_Y + 10; fy < FLOOR2_Y - 7; fy += 7) {
      clampBox(g, px - 1, fy, D_WALL + 21, px + 1, fy, D_WALL + 21, P.birchFleck, MAT_TIMBER);
    }
  }
  // Porch front lintel beam supporting valances & kinetic hanging lantern
  clampBox(g, MID_X - 24, FLOOR2_Y - 6, D_WALL + 18, MID_X + 24, FLOOR2_Y - 4, D_WALL + 21, P.timberOakFlat, MAT_TIMBER);
  // Porch balustrade rails
  clampBox(g, MID_X - 22, FLOOR1_Y + 11, D_WALL + 19, MID_X - 12, FLOOR1_Y + 13, D_WALL + 21, P.birchHoneyFlat, MAT_TIMBER);
  clampBox(g, MID_X + 12, FLOOR1_Y + 11, D_WALL + 19, MID_X + 22, FLOOR1_Y + 13, D_WALL + 21, P.birchHoneyFlat, MAT_TIMBER);
  // Sloped thatch porch roof awning
  for (let step = 0; step < 11; step += 1) {
    const py = FLOOR2_Y - 4 + step;
    const pz0 = D_WALL + 1 + step;
    const pz1 = D_WALL + 23 - step;
    if (pz0 <= pz1) {
      clampBox(g, MID_X - 26, py, pz0, MID_X + 26, py + 1, pz1, step % 3 === 0 ? P.thatchDark : P.thatchGold, MAT_THATCH);
    }
  }
  buildLantern(g, MID_X - 12, FLOOR2_Y - 12, D_WALL + 17, P);
  buildLantern(g, MID_X + 12, FLOOR2_Y - 12, D_WALL + 17, P);

  // 2. Main 2-Story Birch Half-Timbered Farmhouse Shell
  clampBox(g, A, FLOOR1_Y + 5, C, B, PLATE, C + 4, P.plasterCreamXY, MAT_PLASTER);
  clampBox(g, A, FLOOR1_Y + 5, D_WALL - 4, B, PLATE, D_WALL, P.plasterCreamXY, MAT_PLASTER);
  clampBox(g, A, FLOOR1_Y + 5, C, A + 4, PLATE, D_WALL, P.plasterCreamZY, MAT_PLASTER);
  clampBox(g, B - 4, FLOOR1_Y + 5, C, B, PLATE, D_WALL, P.plasterCreamZY, MAT_PLASTER);

  // Carve clean 2-story walkable interiors & install honey-birch plank floors
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  clampBox(g, A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, P.birchHoneyXZ, MAT_TIMBER);
  clampBox(g, A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, P.birchHoneyXZ, MAT_TIMBER);

  // Projecting birch half-timbered belt courses, jetty corbels & eave beams on all 4 facades
  for (const by of [FLOOR1_Y + 5, FLOOR2_Y - 2, PLATE - 3]) {
    clampBox(g, A - 2, by, C - 2, B + 2, by + 3, C + 1, P.birchBarkXY, MAT_TIMBER);
    clampBox(g, A - 2, by, D_WALL - 1, B + 2, by + 3, D_WALL + 2, P.birchBarkXY, MAT_TIMBER);
    clampBox(g, A - 2, by, C - 2, A + 1, by + 3, D_WALL + 2, P.birchBarkZY, MAT_TIMBER);
    clampBox(g, B - 1, by, C - 2, B + 2, by + 3, D_WALL + 2, P.birchBarkZY, MAT_TIMBER);
  }
  for (let fx = A; fx <= B; fx += 8) {
    clampBox(g, fx, FLOOR2_Y - 1, D_WALL + 2, fx + 2, FLOOR2_Y - 1, D_WALL + 2, P.birchFleck, MAT_TIMBER);
    clampBox(g, fx, FLOOR2_Y - 1, C - 2, fx + 2, FLOOR2_Y - 1, C - 2, P.birchFleck, MAT_TIMBER);
  }
  for (let fz = C; fz <= D_WALL; fz += 8) {
    clampBox(g, A - 2, FLOOR2_Y - 1, fz, A - 2, FLOOR2_Y - 1, fz + 2, P.birchFleck, MAT_TIMBER);
    clampBox(g, B + 2, FLOOR2_Y - 1, fz, B + 2, FLOOR2_Y - 1, fz + 2, P.birchFleck, MAT_TIMBER);
  }

  // Alternating cobblestone corner quoins & stepped white-birch piers on all 4 facades
  for (const px of [A + 4, 68, MID_X - 18, MID_X + 18, 132, B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: PLATE - 4, half: 2, stone: P.birchBarkFlat, trim: P.birchDarkFlat });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: PLATE - 4, half: 2, stone: P.birchBarkFlat, trim: P.birchDarkFlat });
    clampBox(g, px - 1, PLATE - 9, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, P.timberOakFlat, MAT_TIMBER);
    clampBox(g, px - 1, PLATE - 9, C - 4, px + 1, PLATE - 2, C - 1, P.timberOakFlat, MAT_TIMBER);
  }
  for (const pz of [C + 4, 64, MID_Z, 120, D_WALL - 4]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: PLATE - 4, half: 2, stone: P.birchBarkFlat, trim: P.birchDarkFlat });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: PLATE - 4, half: 2, stone: P.birchBarkFlat, trim: P.birchDarkFlat });
    clampBox(g, A - 4, PLATE - 9, pz - 1, A - 1, PLATE - 2, pz + 1, P.timberOakFlat, MAT_TIMBER);
    clampBox(g, B + 1, PLATE - 9, pz - 1, B + 4, PLATE - 2, pz + 1, P.timberOakFlat, MAT_TIMBER);
  }

  // Diagonal birch half-timber braces on Left and Right gable facades (high relief)
  for (let d = 0; d < 14; d += 1) {
    clampBox(g, A - 2, FLOOR2_Y + 4 + d, C + 8 + d, A, FLOOR2_Y + 6 + d, C + 10 + d, P.birchDarkFlat, MAT_TIMBER);
    clampBox(g, A - 2, FLOOR2_Y + 4 + d, D_WALL - 8 - d, A, FLOOR2_Y + 6 + d, D_WALL - 10 - d, P.birchDarkFlat, MAT_TIMBER);
    clampBox(g, B, FLOOR2_Y + 4 + d, C + 8 + d, B + 2, FLOOR2_Y + 6 + d, C + 10 + d, P.birchDarkFlat, MAT_TIMBER);
    clampBox(g, B, FLOOR2_Y + 4 + d, D_WALL - 8 - d, B + 2, FLOOR2_Y + 6 + d, D_WALL - 10 - d, P.birchDarkFlat, MAT_TIMBER);
  }

  // 3. Open Walkable Front & Rear Arched Doorways (>= 2.25m clear height)
  for (let dx = -11; dx <= 11; dx += 1) {
    const archH = 27 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 4, MID_X + dx, FLOOR1_Y + archH, C + 6);
  }
  archRing(frontStamp, { center: MID_X, spring: FLOOR1_Y + 27, radius: 11, thickness: 3, depth: 3, stone: P.birchHoneyFlat, joint: P.birchDarkFlat, key: P.shutterGreenFlat });
  archRing(rearStamp, { center: MID_X, spring: FLOOR1_Y + 27, radius: 11, thickness: 3, depth: 3, stone: P.birchHoneyFlat, joint: P.birchDarkFlat, key: P.shutterGreenFlat });

  // 4. Right Gable Masonry Fireplace & Hollow Chimney Stack (canonical `tile` brick, ZERO flames/smoke)
  const chimZ0 = MID_Z - 11;
  const chimZ1 = MID_Z + 11;
  clampBox(g, B - 8, 0, chimZ0, B + 9, FLOOR1_Y + 34, chimZ1, P.cobbleMidZY, MAT_ASHLAR);
  clampBox(g, B - 6, FLOOR1_Y + 35, chimZ0 + 2, B + 8, FLOOR2_Y + 12, chimZ1 - 2, P.chimneyBrickZY, MAT_TILE);
  clampBox(g, B - 4, FLOOR2_Y + 13, chimZ0 + 4, B + 7, 174, chimZ1 - 4, P.chimneyBrickZY, MAT_TILE);
  clampBox(g, B - 5, 170, chimZ0 + 3, B + 8, 172, chimZ1 - 3, P.cobbleLightFlat, MAT_ASHLAR);
  clampBox(g, B - 5, 174, chimZ0 + 3, B + 8, 176, chimZ1 - 3, P.cobbleLightFlat, MAT_ASHLAR);
  for (let cy = FLOOR1_Y + 38; cy < 170; cy += 8) {
    clampBox(g, B + 7, cy, chimZ0 + 4, B + 8, cy, chimZ1 - 4, P.chimneyMortar, MAT_ASHLAR);
  }
  g.clearBox(B - 9, FLOOR1_Y + 2, MID_Z - 6, B + 3, FLOOR1_Y + 20, MID_Z + 6);
  g.clearBox(B - 1, FLOOR1_Y + 20, MID_Z - 3, B + 3, 178, MID_Z + 3);
  clampBox(g, B - 6, FLOOR1_Y + 2, MID_Z - 4, B - 1, FLOOR1_Y + 4, MID_Z + 4, P.emberGlow, MAT_GLOW);
  clampBox(g, B - 10, FLOOR1_Y + 21, MID_Z - 9, B - 7, FLOOR1_Y + 23, MID_Z + 9, P.timberOakFlat, MAT_TIMBER);

  // 5. Left Side-Wing Firewood Shed & Farm-Tool Rack (100% grounded to gy = 0, visible birch endgrain!)
  clampBox(g, SHED_X0, 0, SHED_Z0, SHED_X1, FLOOR1_Y - 1, SHED_Z1, P.cobbleDarkZY, MAT_STONE);
  clampBox(g, SHED_X0, FLOOR1_Y, SHED_Z0, SHED_X1, FLOOR1_Y, SHED_Z1, P.birchDarkFlat, MAT_TIMBER);
  for (const sz of [SHED_Z0 + 2, 80, 104, SHED_Z1 - 2]) {
    clampBox(g, SHED_X0, 0, sz - 1, SHED_X0 + 2, FLOOR1_Y + 4, sz + 1, P.cobbleLightFlat, MAT_ASHLAR);
    clampBox(g, SHED_X0, FLOOR1_Y + 5, sz - 1, SHED_X0 + 2, FLOOR2_Y - 10, sz + 1, P.birchBarkZY, MAT_TIMBER);
  }
  clampBox(g, SHED_X0, FLOOR2_Y - 11, SHED_Z0, SHED_X0 + 2, FLOOR2_Y - 10, SHED_Z1, P.timberOakFlat, MAT_TIMBER);
  for (let i = 0; i <= 18; i += 1) {
    const sy = FLOOR2_Y - 10 + Math.floor(i * 0.65);
    clampBox(g, SHED_X0 - 2 + i, sy, SHED_Z0 - 2, SHED_X0 - 1 + i, sy + 1, SHED_Z1 + 2, i % 3 === 0 ? P.thatchDark : P.thatchMid, MAT_THATCH);
  }
  // Split birch firewood piles with bright endgrain cut faces
  for (let row = 0; row < 4; row += 1) {
    const fy = FLOOR1_Y + 1 + row * 4;
    for (let fz = SHED_Z0 + 6; fz <= 96; fz += 4) {
      clampBox(g, SHED_X0 + 5, fy, fz, SHED_X1 - 2, fy + 2, fz + 2, (fz + row) % 2 === 0 ? P.birchBarkFlat : P.birchHoneyFlat, MAT_TIMBER);
      clampBox(g, SHED_X0 + 4, fy, fz, SHED_X0 + 4, fy + 2, fz + 2, P.birchEndgrain, MAT_ENDGRAIN);
    }
  }
  // Leaning pitchforks & scythes
  for (const tz of [108, 115, 122]) {
    clampBox(g, SHED_X1 - 3, FLOOR1_Y + 1, tz, SHED_X1 - 2, FLOOR1_Y + 26, tz, P.timberOakFlat, MAT_TIMBER);
    clampBox(g, SHED_X1 - 4, FLOOR1_Y + 26, tz - 1, SHED_X1 - 1, FLOOR1_Y + 29, tz + 1, P.ironDark, MAT_IRON);
  }

  // 6. Steep Pitched Golden-Thatch Gable Roof + 4 Double-Sided Skylight Dormers
  const roofStartY = PLATE + 1;
  for (let dy = 0; dy <= ROOF_PEAK_H; dy += 1) {
    const halfD = Math.max(2, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.35));
    const gy = roofStartY + dy;
    const isRidge = dy >= ROOF_PEAK_H - 1;
    const col = isRidge ? P.terracottaRidge : (dy % 4 === 0 ? P.thatchDark : (dy % 2 === 0 ? P.thatchMid : P.thatchGold));
    const mat = isRidge ? MAT_TILE : MAT_THATCH;
    // Pure left/right sloped roof shells (4 vox thick) + gable triangles (pure vertical course parity)
    clampBox(g, A - 5, gy, MID_Z - halfD, B + 5, gy, MID_Z - halfD + 4, col, mat);
    clampBox(g, A - 5, gy, MID_Z + halfD - 4, B + 5, gy, MID_Z + halfD, col, mat);
    if (dy >= ROOF_PEAK_H - 2) {
      clampBox(g, A - 5, gy, MID_Z - halfD, B + 5, gy, MID_Z + halfD, col, mat);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      clampBox(g, A, gy, MID_Z - gableHalf, A + 3, gy, MID_Z + gableHalf, P.plasterWarmZY, MAT_PLASTER);
      clampBox(g, B - 3, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, P.plasterWarmZY, MAT_PLASTER);
      clampBox(g, A - 5, gy, MID_Z - halfD, A - 3, gy, MID_Z - halfD + 3, P.birchDarkFlat, MAT_TIMBER);
      clampBox(g, A - 5, gy, MID_Z + halfD - 3, A - 3, gy, MID_Z + halfD, P.birchDarkFlat, MAT_TIMBER);
      clampBox(g, B + 3, gy, MID_Z - halfD, B + 5, gy, MID_Z - halfD + 3, P.birchDarkFlat, MAT_TIMBER);
      clampBox(g, B + 3, gy, MID_Z + halfD - 3, B + 5, gy, MID_Z + halfD, P.birchDarkFlat, MAT_TIMBER);
    }
  }
  // Terracotta ridge cap beam
  clampBox(g, A - 5, roofStartY + ROOF_PEAK_H, MID_Z - 2, B + 5, roofStartY + ROOF_PEAK_H + 3, MID_Z + 2, P.terracottaRidge, MAT_TILE);
  // Re-clear chimney flue cleanly through roof slope to open sky
  g.clearBox(B - 1, FLOOR1_Y + 20, MID_Z - 3, B + 3, 178, MID_Z + 3);

  // 4 Double-Sided Skylight Dormers (pediments filled cleanly, carved AFTER roof slopes!)
  for (const dx of [66, 134]) {
    for (const [zBase, outDir, face] of [[D_WALL - 10, 1, 'front'], [C + 10, -1, 'rear']]) {
      const zOuter = zBase + outDir * 8;
      const zInner = zBase - outDir * 12;
      const zLo = Math.min(zOuter, zInner);
      const zHi = Math.max(zOuter, zInner);
      clampBox(g, dx - 8, roofStartY + 8, zLo, dx + 8, roofStartY + 24, zHi, P.plasterCreamXY, MAT_PLASTER);
      // Fill dormer pitched roof & gable pediment cleanly
      for (let dy = 0; dy <= 8; dy += 1) {
        const hw = 9 - dy;
        clampBox(g, dx - hw, roofStartY + 24 + dy, zLo - 1, dx + hw, roofStartY + 24 + dy, zHi + 1, dy % 2 === 0 ? P.thatchDark : P.thatchMid, MAT_THATCH);
        if (hw > 1) {
          clampBox(g, dx - hw + 1, roofStartY + 24 + dy, zOuter - outDir, dx + hw - 1, roofStartY + 24 + dy, zOuter, P.plasterWarmZY, MAT_PLASTER);
        }
      }
      // Clear interior cavity & frame dormer window
      g.clearBox(dx - 5, roofStartY + 11, zLo - 1, dx + 5, roofStartY + 21, zHi + 1);
      clampBox(g, dx - 7, roofStartY + 9, zOuter - outDir, dx + 7, roofStartY + 10, zOuter + outDir, P.birchHoneyFlat, MAT_TIMBER);
      clampBox(g, dx - 7, roofStartY + 22, zOuter - outDir, dx + 7, roofStartY + 23, zOuter + outDir, P.birchDarkFlat, MAT_TIMBER);
      clampBox(g, dx, roofStartY + 11, zOuter, dx, roofStartY + 21, zOuter, P.birchHoneyFlat, MAT_TIMBER);
      glassSpecs.push({
        face,
        plane: zOuter,
        u: dx + 0.5,
        v: roofStartY + 16.5,
        d: -2.0,
        size: [r4(9 * VS), r4(9 * VS)],
        tint: 0xdbe9f0,
        opacity: 0.40,
      });
    }
  }

  // 7. Pass-Through Birch-Lattice Shuttered Glazed Windows (20 wall/gable + 4 dormer = 24 glassPanes, 0% occluded!)
  for (const wx of [52, 148]) {
    buildBirchShutteredWindow(g, 'front', D_WALL, wx, FLOOR1_Y + 16, 6, 20, true, P, glassSpecs);
  }
  for (const wx of [52, MID_X, 148]) {
    buildBirchShutteredWindow(g, 'front', D_WALL, wx, FLOOR2_Y + 12, 6, 20, true, P, glassSpecs);
  }
  for (const wx of [52, 148]) {
    buildBirchShutteredWindow(g, 'rear', C, wx, FLOOR1_Y + 16, 6, 20, true, P, glassSpecs);
  }
  for (const wx of [52, MID_X, 148]) {
    buildBirchShutteredWindow(g, 'rear', C, wx, FLOOR2_Y + 12, 6, 20, false, P, glassSpecs);
  }
  for (const wz of [44, 140]) {
    buildBirchShutteredWindow(g, 'left', A, wz, FLOOR1_Y + 16, 5, 18, true, P, glassSpecs);
  }
  for (const wz of [48, MID_Z, 136]) {
    buildBirchShutteredWindow(g, 'left', A, wz, FLOOR2_Y + 12, 6, 20, true, P, glassSpecs);
  }
  for (const wz of [52, 132]) {
    buildBirchShutteredWindow(g, 'right', B, wz, FLOOR1_Y + 16, 6, 20, true, P, glassSpecs);
    buildBirchShutteredWindow(g, 'right', B, wz, FLOOR2_Y + 12, 6, 20, true, P, glassSpecs);
  }
  // Left Gable Attic Window (carved strictly AFTER roof slopes!)
  buildBirchShutteredWindow(g, 'left', A, MID_Z, roofStartY + 10, 5, 12, false, P, glassSpecs);

  // 8. True 2-Story Walkable Interior (staircase & pantry inset strictly clear of all windows!)
  for (const cz of [68, 116]) {
    clampBox(g, 68, FLOOR1_Y + 1, cz - 1, 70, PLATE - 2, cz + 1, P.birchBarkFlat, MAT_TIMBER);
    clampBox(g, 130, FLOOR1_Y + 1, cz - 1, 132, PLATE - 2, cz + 1, P.birchBarkFlat, MAT_TIMBER);
    clampBox(g, A + 4, PLATE - 3, cz - 1, B - 4, PLATE - 1, cz + 1, P.birchDarkFlat, MAT_TIMBER);
  }
  // Story 1: Farmhouse birch dining table, benches & grain-sack pantry (clear of rear window wx=148!)
  clampBox(g, 74, FLOOR1_Y + 1, 82, 114, FLOOR1_Y + 10, 102, P.birchHoneyXY, MAT_TIMBER);
  clampBox(g, 73, FLOOR1_Y + 11, 81, 115, FLOOR1_Y + 12, 103, P.birchBarkFlat, MAT_TIMBER);
  clampBox(g, 78, FLOOR1_Y + 1, 74, 110, FLOOR1_Y + 6, 78, P.birchDarkFlat, MAT_TIMBER);
  clampBox(g, 78, FLOOR1_Y + 1, 106, 110, FLOOR1_Y + 6, 110, P.birchDarkFlat, MAT_TIMBER);
  clampBox(g, 116, FLOOR1_Y + 1, C + 10, 136, FLOOR1_Y + 22, C + 16, P.timberOakXY, MAT_TIMBER);
  for (const sx of [118, 126, 134]) {
    clampBox(g, sx - 3, FLOOR1_Y + 1, C + 18, sx + 3, FLOOR1_Y + 10, C + 23, P.sackLinen, MAT_FABRIC);
  }

  // Open walkable birch timber staircase ascending 1F -> 2F (inset at x = A+12..A+22 clear of left windows!)
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 52 + step * 2;
    if (sz <= 104 && sy <= FLOOR2_Y) {
      clampBox(g, A + 12, FLOOR1_Y + 1, sz, A + 22, sy, sz + 1, P.birchHoneyXY, MAT_TIMBER);
    }
  }
  g.clearBox(A + 12, FLOOR2_Y - 1, 74, A + 23, FLOOR2_Y + 1, 108);
  clampBox(g, A + 24, FLOOR2_Y + 1, 74, A + 25, FLOOR2_Y + 10, 108, P.birchDarkFlat, MAT_TIMBER);

  // Story 2: Loft Bedroom (birch bed, green quilt, storage chest) + Hayloft bales (inset clear of windows!)
  clampBox(g, 114, FLOOR2_Y + 1, 56, 144, FLOOR2_Y + 8, 76, P.birchDarkFlat, MAT_TIMBER);
  clampBox(g, 116, FLOOR2_Y + 9, 58, 142, FLOOR2_Y + 11, 74, P.plasterCreamFlat, MAT_FABRIC);
  clampBox(g, 116, FLOOR2_Y + 10, 58, 134, FLOOR2_Y + 12, 74, P.quiltGreen, MAT_SILK);
  // 2F Grain-storage chest matching socket_birch_loft_chest_storage
  clampBox(g, 112, FLOOR2_Y + 1, C + 12, 126, FLOOR2_Y + 10, C + 20, P.timberOakXY, MAT_TIMBER);
  clampBox(g, 112, FLOOR2_Y + 6, C + 12, 126, FLOOR2_Y + 7, C + 20, P.ironFlat, MAT_IRON);
  clampBox(g, 118, FLOOR2_Y + 7, C + 20, 120, FLOOR2_Y + 9, C + 20, P.brassFlat, MAT_BRASS);
  // Stacked golden hay bales
  clampBox(g, 118, FLOOR2_Y + 1, 112, 142, FLOOR2_Y + 12, 134, P.hayBale, MAT_THATCH);
  clampBox(g, 122, FLOOR2_Y + 13, 116, 138, FLOOR2_Y + 22, 130, P.thatchGold, MAT_THATCH);

  // Warm interior hanging lanterns on Story 1 & Story 2
  for (const lz of [74, 110]) {
    buildLantern(g, MID_X, FLOOR2_Y - 11, lz, P);
    buildLantern(g, MID_X, PLATE - 13, lz, P);
  }

  // 9. 7 Country Linen Drying Sheets & Porch/Shed Valances (0.00 pin gap, 0/0/0 sanitizer, RGB <= 0xf0)
  // Rear wooden clothesline posts clear of rear doorway (x = 42..74, z = C - 14 = 18)
  for (const lx of [42, 74]) {
    clampBox(g, lx, 0, C - 14, lx + 1, FLOOR1_Y + 26, C - 13, P.timberOakFlat, MAT_TIMBER);
  }
  const lineY = FLOOR1_Y + 24; // 38
  clampBox(g, 42, lineY, C - 14, 74, lineY + 1, C - 13, P.birchHoneyFlat, MAT_TIMBER);
  // 3 Rear clothesline drying sheets (`kind: 'bunting'`, RGB <= 0xf0, 1x1x1 brass clothespins on -Z outer face C-14)
  const sheetH = 0.875; // 14 vox
  const sheetHalfV = (sheetH * 0.5) / VS; // 7
  for (const [cx, tint, phase] of [
    [49, 0xe4dcc8, 0.2],
    [58, 0xc86452, 0.9],
    [67, 0x6f94b0, 1.6],
  ]) {
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(cx + frac * 8);
      clampBox(g, cu, lineY, C - 14, cu, lineY, C - 14, P.brassFlat, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'bunting',
      pos: [cx + 0.5, lineY - sheetHalfV, C - 14 + 0.05],
      size: [0.5, sheetH],
      rotation: [0, Math.PI, 0],
      tint,
      phase,
    });
  }

  // 2 Front Porch Side Awning Valances (`kind: 'awning'`, width 10*VS = 0.625m, height 6*VS = 0.375m, clearance 2.50m)
  const valH = 0.375; // 6 vox
  const valHalfV = (valH * 0.5) / VS; // 3
  const porchRodY = FLOOR2_Y - 6; // 60 -> bottom y=54 -> 40 vox = 2.50m above FLOOR1_Y=14!
  for (const [cx, tint, phase] of [
    [MID_X - 17, 0xc86452, 2.2],
    [MID_X + 17, 0xc86452, 2.8],
  ]) {
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(cx + frac * 10);
      clampBox(g, cu, porchRodY, D_WALL + 21, cu, porchRodY, D_WALL + 21, P.brassFlat, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'awning',
      pos: [cx + 0.5, porchRodY - valHalfV, D_WALL + 21 + 1.05],
      size: [0.625, valH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }

  // 2 Left Firewood Shed Eave Valances (`kind: 'awning'`, width 15*VS = 0.9375m, height 6*VS = 0.375m)
  const shedRodY = FLOOR2_Y - 11; // 55
  for (const [cz, tint, phase] of [
    [74, 0xd8c6a2, 0.5],
    [110, 0x6f94b0, 1.3],
  ]) {
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(cz + frac * 15);
      clampBox(g, SHED_X0, shedRodY, cu, SHED_X0, shedRodY, cu, P.brassFlat, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'awning',
      pos: [SHED_X0 + 0.05, shedRodY - valHalfV, cz + 0.5],
      size: [0.9375, valH],
      rotation: [0, -Math.PI * 0.5, 0],
      tint,
      phase,
    });
  }
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  sculptBirchFarmhouse(g, P, glassSpecs, clothSpecs);

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = isLod1
    ? Object.freeze([])
    : Object.freeze(
        glassSpecs.map((gs) => {
          const side = gs.face === 'left' || gs.face === 'right';
          const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
          const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
          const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
          const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
          return Object.freeze({
            position: Object.freeze([mapper.toX(vx), mapper.toY(gs.v), mapper.toZ(vz)]),
            rotation: Object.freeze([0, r4(rotY), 0]),
            size: Object.freeze(gs.size),
            tint: gs.tint,
            opacity: gs.opacity,
          });
        }),
      );

  const clothParts = isLod1
    ? Object.freeze([])
    : Object.freeze(
        clothSpecs.map((cs) => Object.freeze({
          ...(cs.kind ? { kind: cs.kind } : {}),
          position: Object.freeze([mapper.toX(cs.pos[0]), mapper.toY(cs.pos[1]), mapper.toZ(cs.pos[2])]),
          rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
          size: Object.freeze(cs.size),
          tint: cs.tint,
          pin: 'top',
          amplitude: 0.06,
          phase: cs.phase,
        })),
      );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: r4(GRADE * VS),
    plinthDepthM: 0,
    skirtStyle: 'cobblestone_farmhouse_plinth_and_chimney_base',
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: 0, z: -hd }),
      Object.freeze({ x: hw, y: 0, z: -hd }),
      Object.freeze({ x: -hw, y: 0, z: hd }),
      Object.freeze({ x: hw, y: 0, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    id: idArg || entryId,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: glassSpecs.length,
    clothPartCount: clothSpecs.length,
    rooms: resolvedInteriorMeta.rooms,
  });

  // Single root capture before finish()
  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: resolvedInteriorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Attach 2 separable canonical-material kinetic submeshes with exact integer voxel offsets
  attachKineticChild(h, PORCH_LANTERN_KEY, buildPorchLanternSubGrid(P), kineticParts[0].pivot, [LANTERN_GX - 3, LANTERN_GY - 13, LANTERN_GZ - 3], occ, effectiveCtx);
  attachKineticChild(h, ROOSTER_VANE_KEY, buildRoosterVaneSubGrid(P), kineticParts[1].pivot, [VANE_GX - 7, VANE_GY, VANE_GZ - 1], occ, effectiveCtx);

  const vaneTopY = mapper.toY(VANE_GY + 9);
  if (vaneTopY > h.bounds.max.y) {
    h.bounds.max.y = vaneTopY;
    h.object3D.bounds = h.bounds;
  }

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = kineticParts;
  h.groundOffsetY = 0;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0.875, 4.125]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.125, 11.0625, 10.375], options: ['primary_plan', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.875, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'birch_loft_stair', kind: 'stair', at: [-2.5, 0.875, -0.5], yaw: 0, sizeM: [1.0, 3.25, 3.0], options: ['birch_loft_stair_flight'] },
    { id: 'birch_loft_stair_alt', kind: 'stair', at: [-2.5, 0.875, -0.5], yaw: 0, sizeM: [1.0, 3.25, 3.0], options: ['birch_loft_stair_alt_flight'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_hearth_living_and_kitchen_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.8, hz: 3.4, floorY: 0.875, ceiling: 3.25 },
        { roomId: 'upper_birch_loft_bedroom_and_hay_store', floorId: 1, kind: 'bedroom', x: 0, z: 0, hx: 3.8, hz: 3.4, floorY: 4.125, ceiling: 3.0 },
      ],
      connectors: [{ id: 'birch_loft_stair', kind: 'stair', from: 'ground_hearth_living_and_kitchen_hall', to: 'upper_birch_loft_bedroom_and_hay_store' }],
      targets: [{ id: 'target_f0_hearth', kind: 'room', at: [0, 0.875, 0] }, { id: 'target_f1_loft', kind: 'room', at: [0, 4.125, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'ground_hearth_living_and_kitchen_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_hearth_living_and_kitchen_hall', floorId: 0, kind: 'hall', x: -0.2, z: 0, hx: 3.6, hz: 3.4, floorY: 0.875, ceiling: 3.25 },
        { roomId: 'upper_birch_loft_bedroom_and_hay_store', floorId: 1, kind: 'bedroom', x: 0.2, z: 0, hx: 3.6, hz: 3.4, floorY: 4.125, ceiling: 3.0 },
      ],
      connectors: [{ id: 'birch_loft_stair_alt', kind: 'stair', from: 'ground_hearth_living_and_kitchen_hall', to: 'upper_birch_loft_bedroom_and_hay_store' }],
      targets: [{ id: 'target_f0_hearth', kind: 'room', at: [-0.2, 0.875, 0] }, { id: 'target_f1_loft', kind: 'room', at: [0.2, 4.125, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'ground_hearth_living_and_kitchen_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'birch_loft_stair_flight', kind: 'stair', widthM: 0.75, points: [[0, 0, -1.0], [0, 3.25, 1.0]] },
    { id: 'birch_loft_stair_alt_flight', kind: 'stair', widthM: 0.75, points: [[0, 0, -1.0], [0, 3.25, 1.0]] },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
