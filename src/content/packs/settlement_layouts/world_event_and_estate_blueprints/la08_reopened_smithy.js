/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_reopened_smithy.js
 * Unified Single Gold Version (Batch L2-Arch #38) — Reopened Hearth Smithy:
 * `c9_blp_reopened_hearth_smithy` (重开张铁匠铺 / Reopened Hearth Smithy).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `hide`, `fabric`, `forged_metal`, `iron`, `brass`,
 *   `emissive_lamp`).
 * - Preserves flush grounded fieldstone plinth (`minY === 0`, `groundOffsetY = 0`), original east
 *   weathered stone masonry + half-collapsed west gable rebuilt in fresh kiln-fired red brick
 *   (`tile` with orthogonal brick courses) along a toothed masonry scar line, forged-iron tie-rods
 *   and X-shaped pattress anchor plates, rebuilt bellows forge hearth (`hide` + `timber`), TRUE
 *   hollow vertical chimney flue, heavy anvil on iron-banded stump, dry closed-shell carved granite
 *   quench trough (`fluidContainers`, ZERO static water voxels), 2-story walkable interior with east
 *   oak staircase, front forge porch canopy, and freestanding anvil signboard gallows.
 * - 2 separable canonical-material kinetic child groups (`hearth_smithy_flue_damper` atop the
 *   brick chimney crown + `hearth_smithy_swing_sign` hanging from the front-east gallows beam)
 *   registered via exact integer voxel offsets to `ctx.inspectGrid()`.
 * - Zero occluded glass (`0/17` panes, `+0.5` voxel-center offset inside cleared reveals), zero
 *   floating/dropped/shifted/declipped cloth (`7` brass-collared reopening banners & porch valances,
 *   `0.00` pin gap, RGB `<= 0xf0`), reconciled sockets with `AtomicSpec` socket-to-port `part`
 *   symmetry, `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_reopened_hearth_smithy';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const VS = VOXEL_SIZE;
const DIM_X = 212; // 13.25m
const DIM_Y = 152; // 9.50m
const DIM_Z = 168; // 10.50m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_HIDE = 'hide';
const MAT_FABRIC = 'fabric';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const DAMPER_KEY = 'hearth_smithy_flue_damper';
const SIGN_KEY = 'hearth_smithy_swing_sign';

export const facadePlan = Object.freeze({
  a: 20,
  b: 192,
  c: 24,
  d: 126,
  grade: 10,
  plate: 102,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 60; // 3.75m
const PLATE_Y = facadePlan.plate; // 102 -> 6.375m
const CHIMNEY_TOP_Y = 141; // crown at 8.8125m; kinetic damper reaches 9.375m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds: x = 4..207 (cx = 106), y = 0..149, z = 4..163 (cz = 84)
const OCC_CX = 106;
const OCC_CZ = 84;
const toWorldX = (x, cx = OCC_CX) => r4((x - cx) * VS);
const toWorldY = (y) => r4(y * VS);
const toWorldZ = (z, cz = OCC_CZ) => r4((z - cz) * VS);
const localPos = (x, y, z) => Object.freeze([toWorldX(x), toWorldY(y), toWorldZ(z)]);

// Pure-data dry closed-shell carved granite quench trough (ZERO baked water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'hearth_stone_quench_trough',
    kind: 'quench_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 245,
    spillRimY: toWorldY(20),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'hearth_stone_quench_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toWorldX(137.5),
          y: toWorldY(20),
          z: toWorldZ(84.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.24,
      }),
    ]),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.75,
  depthM: 10.0,
  storeyHeightsM: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'reopened_smithy_porch_and_signboard_courtyard_facade',
      planeCoordM: 5.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.75,
      flushFace: false,
      cornerType: 'weathered_stone_and_brick_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'chimney_stack_and_coal_yard_service_facade',
      planeCoordM: -5.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.75,
      flushFace: false,
      cornerType: 'weathered_stone_and_brick_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'rebuilt_red_brick_tie_rod_gable_facade',
      planeCoordM: -6.375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'brick_repair_quoin',
    }),
    Object.freeze({
      side: 'right',
      kind: 'original_fieldstone_stock_rack_gable_facade',
      planeCoordM: 6.375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'fieldstone_quoin',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_smithy_main_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r3(44 * VS),
      clearHeightM: r3(45 * VS),
      localPos: Object.freeze([toWorldX(106), toWorldY(FLOOR1_Y), toWorldZ(126)]),
    }),
    Object.freeze({
      socketId: 'sock_smithy_rear_door',
      kind: 'service_door',
      side: 'rear',
      clearWidthM: r3(24 * VS),
      clearHeightM: r3(39 * VS),
      localPos: Object.freeze([toWorldX(148), toWorldY(FLOOR1_Y), toWorldZ(24)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.375, -5.0]),
    Object.freeze([6.375, -5.0]),
    Object.freeze([6.375, 5.0]),
    Object.freeze([-6.375, 5.0]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'weathered_fieldstone_plinth' }),
    Object.freeze({ zone: 'original_wall', materialKey: MAT_ASHLAR, surfaceKit: 'copperanvil_ashlar_soot' }),
    Object.freeze({ zone: 'rebuilt_wall', materialKey: MAT_TILE, surfaceKit: 'fresh_kiln_red_brick_repair' }),
    Object.freeze({ zone: 'frame', materialKey: MAT_TIMBER, surfaceKit: 'charred_and_new_oak_smithy' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'patched_slate_and_terracotta' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_flue_damper', kind: 'chimney_damper', side: 'roof', localPos: Object.freeze([toWorldX(61), toWorldY(CHIMNEY_TOP_Y + 4), toWorldZ(20)]) }),
    Object.freeze({ id: 'fix_swing_anvil_sign', kind: 'hanging_sign', side: 'front', localPos: Object.freeze([toWorldX(161), toWorldY(62), toWorldZ(153)]) }),
    Object.freeze({ id: 'fix_quench_trough', kind: 'fluid_container', side: 'interior', localPos: Object.freeze([toWorldX(137.5), toWorldY(20), toWorldZ(84.5)]) }),
    Object.freeze({ id: 'fix_porch_lantern_l', kind: 'wall_lantern', side: 'front', localPos: Object.freeze([toWorldX(82), toWorldY(52), toWorldZ(142)]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'commonwealth_copperanvil',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_forge_hall',
      name: '一楼重砌铁匠锻造厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 26, x1: 186, y0: 11, y1: 57, z0: 30, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_smith_loft',
      name: '二楼工匠起居与图样阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 26, x1: 186, y0: 61, y1: 101, z0: 30, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'front_reopening_forge_porch',
      name: '门前开张锻造廊棚',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 76, x1: 136, y0: 11, y1: 56, z0: 127, z1: 146 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 164, x1: 184, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 34, z1: 90 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_smithy_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(44 * VS),
      clearHeightMeters: r3(45 * VS),
      boundsVoxels: Object.freeze({ x0: 84, x1: 127, y0: 11, y1: 55, z0: 120, z1: 132 }),
    }),
    Object.freeze({
      id: 'rear_coal_yard_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(39 * VS),
      boundsVoxels: Object.freeze({ x0: 136, x1: 159, y0: 11, y1: 49, z0: 20, z1: 30 }),
    }),
    Object.freeze({
      id: 'second_hoist_loft_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(32 * VS),
      boundsVoxels: Object.freeze({ x0: 94, x1: 117, y0: 61, y1: 92, z0: 120, z1: 130 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'rebuilt_bellows_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 46, x1: 76, y0: 11, y1: 42, z0: 24, z1: 46 }),
      boundsVoxels: Object.freeze({ x0: 58, x1: 64, y0: 16, y1: CHIMNEY_TOP_Y, z0: 17, z1: 23 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'hearth_stone_quench_trough',
      kind: 'quench_trough',
      bedY: r4(13 * VS),
      lipY: r4(20 * VS),
      surfaceY: r4(18.2 * VS),
      boundsVoxels: Object.freeze({ x0: 129, x1: 145, y0: 13, y1: 20, z0: 81, z1: 87 }),
      min: localPos(129, 13, 81),
      max: localPos(146, 20.5, 88),
    }),
  ]),
  fluidContainers,
});

export const spec = Object.freeze({
  id: entryId,
  name: '重开张铁匠铺',
  nameZh: '重开张铁匠铺',
  nameEn: 'Reopened Hearth Smithy',
  lore: '坍塌半边山墙以新烧红砖与锻铁拉杆补齐，重砌风箱炉膛与直通烟囱，门前新挂红绸开张铁砧木牌。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'commonwealth_copperanvil',
  stories: 2,
  floors: 2,
  footprintW: 12.75,
  footprintD: 10.0,
  wallHeightM: 9.375,
  roofStyle: 'repaired_gable',
  massingTopology: 'repaired_brick_gable_smithy',
  signatureFeature: 'red_brick_tie_rod_repair_and_reopening_anvil_sign',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DAMPER_KEY,
    node: DAMPER_KEY,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toWorldX(61.5), toWorldY(CHIMNEY_TOP_Y + 4), toWorldZ(20.5)]),
    amplitude: 0.35,
    speed: 0.38,
  }),
  Object.freeze({
    id: SIGN_KEY,
    node: SIGN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(161.5), toWorldY(62), toWorldZ(153.5)]),
    amplitude: 0.14,
    speed: 0.68,
  }),
]);

// Reconciled sockets (`r18` 4 sockets + quench trough & anvil station sockets) with strict AtomicSpec part symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_smithy_main_door',
    role: 'smithy_main_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(106), y: 0, z: toWorldZ(154) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(106), y: toWorldY(FLOOR1_Y), z: toWorldZ(128) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(106), y: 0, z: toWorldZ(158) }), facingRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_smithy_rear_door',
    role: 'smithy_rear_coal_yard_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(148), y: 0, z: toWorldZ(10) }), facingRad: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(148), y: toWorldY(FLOOR1_Y), z: toWorldZ(22) }), facingRad: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(148), y: 0, z: toWorldZ(6) }), facingRad: 0 }),
  }),
  Object.freeze({
    id: 'sock_flue_damper',
    role: 'forge_chimney_damper_control',
    part: DAMPER_KEY,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(61), y: 0, z: toWorldZ(8) }), facingRad: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(61), y: toWorldY(FLOOR1_Y), z: toWorldZ(14) }), facingRad: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(61), y: 0, z: toWorldZ(4) }), facingRad: 0 }),
  }),
  Object.freeze({
    id: 'sock_swing_sign',
    role: 'smithy_anvil_sign_control',
    part: SIGN_KEY,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(161), y: 0, z: toWorldZ(162) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(161), y: toWorldY(16), z: toWorldZ(156) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(161), y: 0, z: toWorldZ(165) }), facingRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_smithy_anvil_station',
    role: 'forge_anvil_craft',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(104), y: toWorldY(FLOOR1_Y), z: toWorldZ(96) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(104), y: toWorldY(26), z: toWorldZ(84) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(104), y: toWorldY(FLOOR1_Y), z: toWorldZ(100) }), facingRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_smithy_quench_trough',
    role: 'forge_quench_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(137), y: toWorldY(FLOOR1_Y), z: toWorldZ(96) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(137), y: toWorldY(20), z: toWorldZ(87) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(137), y: toWorldY(FLOOR1_Y), z: toWorldZ(100) }), facingRad: Math.PI }),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_smithy_main',
      kind: 'door',
      socket: 'sock_smithy_main_door',
      at: Object.freeze([toWorldX(106), toWorldY(FLOOR1_Y + 18), toWorldZ(126)]),
    }),
    Object.freeze({
      id: 'door_smithy_rear',
      kind: 'door',
      socket: 'sock_smithy_rear_door',
      at: Object.freeze([toWorldX(148), toWorldY(FLOOR1_Y + 16), toWorldZ(24)]),
    }),
    Object.freeze({
      id: 'control_flue_damper',
      kind: 'control',
      socket: 'sock_flue_damper',
      at: Object.freeze([toWorldX(61.5), toWorldY(CHIMNEY_TOP_Y + 4), toWorldZ(20.5)]),
      node: DAMPER_KEY,
    }),
    Object.freeze({
      id: 'control_swing_sign',
      kind: 'control',
      socket: 'sock_swing_sign',
      at: Object.freeze([toWorldX(161.5), toWorldY(54), toWorldZ(153.5)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'text_smithy_plaque',
      kind: 'text',
      socket: 'sock_smithy_main_door',
      at: Object.freeze([toWorldX(106), toWorldY(58), toWorldZ(128)]),
    }),
    Object.freeze({
      id: 'station_smithy_anvil',
      kind: 'station',
      domain: 'blacksmithing',
      socket: 'sock_smithy_anvil_station',
      at: Object.freeze([toWorldX(104), toWorldY(26), toWorldZ(82)]),
    }),
    Object.freeze({
      id: 'water_smithy_quench',
      kind: 'water',
      socket: 'sock_smithy_quench_trough',
      at: Object.freeze([toWorldX(137.5), toWorldY(20), toWorldZ(84.5)]),
    }),
  ]),
});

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
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function orthoPaint(kind, hex, plane, opts = {}) {
  const step = opts.step ?? 2;
  const qNorm = opts.quantizeNormal ?? 4;
  const fn = paint(kind, hex, { plane, ...opts });
  return (x, y, z) => {
    const qx = plane === 'zy' ? Math.floor(x / qNorm) * qNorm : Math.floor(x / step) * step;
    const qy = plane === 'xz' ? Math.floor(y / qNorm) * qNorm : Math.floor(y / step) * step;
    const qz = plane === 'xy' ? Math.floor(z / qNorm) * qNorm : Math.floor(z / step) * step;
    return fn(qx, qy, qz);
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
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

function addForgeLantern(g, cx, topY, cz, iron, brass, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_IRON);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, iron, MAT_IRON);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_IRON);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, brass, MAT_BRASS);
}

function addIronAnchorPlate(stamp, uCenter, vCenter, P) {
  stamp(uCenter - 1, vCenter - 1, 1, uCenter + 1, vCenter + 1, 4, P.ironDark, MAT_METAL);
  for (let k = -4; k <= 4; k += 1) {
    stamp(uCenter + k, vCenter + k, 1, uCenter + k, vCenter + k, 3, P.iron, MAT_METAL);
    stamp(uCenter + k, vCenter - k, 1, uCenter + k, vCenter - k, 3, P.iron, MAT_METAL);
  }
  for (const du of [-4, 4]) {
    for (const dv of [-4, 4]) {
      stamp(uCenter + du, vCenter + dv, 1, uCenter + du, vCenter + dv, 3, P.ironLight, MAT_METAL);
    }
  }
}

// Recessed smithy window with iron security bars at d = -1..0 & glass in empty air at d = -3.0 (+0.5 center offset!)
function addSmithyWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, isBrickRepair = false) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const trimColor = isBrickRepair ? P.freshBrickTrim : P.stoneQuoin;
  const trimMat = isBrickRepair ? MAT_TILE : MAT_ASHLAR;
  const keyColor = isBrickRepair ? P.stoneQuoin : P.freshBrickFlat;

  // 1. Jambs, projecting stone sill, corbels & arch lintel FIRST
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, trimColor, trimMat);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, trimColor, trimMat);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.stoneQuoin, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, trimColor, trimMat);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, trimColor, trimMat);

  if (halfW >= 7) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: trimColor,
      joint: P.mortarJoint,
      key: keyColor,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, trimColor, trimMat);
    stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 3, 2, P.timberDarkFlat, MAT_TIMBER);
  }

  // 2. Carve unobstructed reveal cavity strictly AFTER outer frame (d = -6..+2)
  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2])
  );

  // 3. Recessed warm interior glazing glow at d = -5 (strictly behind glass at d = -3.0!)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // 4. Forged iron vertical bars & cross-bars at d = -1..0 (strictly in front of glass at d = -3.0!)
  for (let u = u0 + 3; u <= u1 - 3; u += 4) {
    stamp(u, vBase, -1, u, v1, 0, P.iron, MAT_METAL);
  }
  for (let v = vBase + 6; v <= v1 - 4; v += 7) {
    stamp(u0, v, -1, u1, v, -1, P.ironDark, MAT_METAL);
  }

  // 5. Heavy iron-strapped oak shutters flanking both sides
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.timberDarkFlat, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.timberOakFlat, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.timberOakFlat, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 4) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.timberOakFlat, MAT_TIMBER);
    }
    stamp(su0, vBase + 4, 3, su1, vBase + 5, 3, P.iron, MAT_METAL);
    stamp(su0, v1 - 5, 3, su1, v1 - 4, 3, P.iron, MAT_METAL);
  }

  // 6. Register translucent glass pane cleanly inside empty air at d = -3.0 with +0.5 center offset
  const rectH = halfW >= 7 ? height - 3 : height - 1;
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + rectH * 0.5 + 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VS), r3(Math.max(6, rectH - 1) * VS)],
    tint: 0xffdf9e,
  });
}

function addBlindReliefArch(stamp, uCenter, vBase, halfW, height, P, isBrick = false) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  const frameCol = isBrick ? P.freshBrickTrim : P.stoneQuoin;
  const frameMat = isBrick ? MAT_TILE : MAT_ASHLAR;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, frameCol, frameMat);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, frameCol, frameMat);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.stoneQuoin, MAT_ASHLAR);
  for (let v = vBase + 4; v <= v1 - 4; v += 5) {
    stamp(u0, v, 1, u1, v + 1, 2, isBrick ? P.freshBrickFlat : P.wallStoneAltFlat, frameMat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  addIronAnchorPlate(stamp, uCenter, vm, P);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: frameCol,
      joint: P.mortarJoint,
      key: isBrick ? P.stoneQuoin : P.freshBrickFlat,
    });
  }
}

function addMasonryBelt(stamp, u0, u1, y, P, dentils = true, isBrick = false) {
  const cap = isBrick ? P.freshBrickTrim : P.stoneQuoin;
  const body = isBrick ? P.freshBrickFlat : P.plinthTrim;
  const mat = isBrick ? MAT_TILE : MAT_ASHLAR;
  stamp(u0, y, 1, u1, y + 1, 2, body, mat);
  stamp(u0, y + 2, 1, u1, y + 3, 3, cap, mat);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, cap, mat);
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P, isBrick = false) {
  const col = isBrick ? P.freshBrickTrim : P.stoneQuoin;
  const mat = isBrick ? MAT_TILE : MAT_ASHLAR;
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, col, mat);
  }
}

// Separable kinetic submesh 1: Hinged forged-iron & brass chimney flue damper hood
function buildFlueDamperSubGrid(P) {
  const sg = new VoxelCraftGrid(20, 8, 13, { voxelSizeMeters: VS });
  // Forged-iron exhaust damper cowl hood (x = 0..14, y = 0..2, z = 0..12)
  sg.box(0, 0, 0, 14, 2, 12, P.ironDark, MAT_IRON);
  sg.box(2, 3, 2, 12, 4, 10, P.brass, MAT_BRASS);
  sg.box(6, 5, 5, 8, 7, 7, P.iron, MAT_METAL);
  // Counterweight lever arm projecting east (x = 14..19, y = 0..2, z = 5..7)
  sg.box(14, 0, 5, 19, 2, 7, P.iron, MAT_METAL);
  sg.box(18, 0, 4, 19, 3, 8, P.brass, MAT_BRASS);
  return sg;
}

// Separable kinetic submesh 2: Carved oak & forged-iron anvil swinging signboard
function buildSwingSignSubGrid(P) {
  const sg = new VoxelCraftGrid(23, 22, 5, { voxelSizeMeters: VS });
  // Iron hanging chains (y = 15..21, x = 4 & 18)
  sg.box(4, 15, 2, 4, 21, 2, P.ironLight, MAT_IRON);
  sg.box(18, 15, 2, 18, 21, 2, P.ironLight, MAT_IRON);
  // Carved oak signboard plaque (x = 0..22, y = 0..15, z = 1..3)
  sg.box(0, 0, 1, 22, 15, 3, P.timberDarkFlat, MAT_TIMBER);
  sg.box(1, 1, 1, 21, 14, 3, P.timberNewOakFlat, MAT_TIMBER);
  // Gilded brass border trim on both faces
  for (const ez of [0, 4]) {
    sg.box(1, 1, ez, 21, 2, ez, P.goldTrim, MAT_BRASS);
    sg.box(1, 13, ez, 21, 14, ez, P.goldTrim, MAT_BRASS);
    // Raised Forged Iron Anvil Emblem
    sg.box(6, 4, ez, 16, 5, ez, P.ironDark, MAT_IRON);
    sg.box(8, 6, ez, 14, 8, ez, P.iron, MAT_METAL);
    sg.box(4, 9, ez, 18, 11, ez, P.steelAnvil, MAT_METAL);
    sg.box(2, 10, ez, 4, 11, ez, P.ironLight, MAT_METAL);
  }
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minVY - occ.minVY) * VS;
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

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : (ctx || {});
  const lod = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDarkXZ: orthoPaint('ashlar', 0x4b4844, 'xz', { blockW: 12, blockD: 12, step: 4 }),
    plinthDarkXY: orthoPaint('ashlar', 0x4b4844, 'xy', { courseH: 6, blockW: 12, step: 4 }),
    plinthStoneXZ: orthoPaint('ashlar', 0x625e57, 'xz', { blockW: 12, blockD: 12, step: 4 }),
    plinthStoneXY: orthoPaint('ashlar', 0x625e57, 'xy', { courseH: 6, blockW: 12, step: 4 }),
    plinthStoneZY: orthoPaint('ashlar', 0x625e57, 'zy', { courseH: 6, blockW: 12, step: 4 }),
    plinthTrim: 0x7b756b,
    cobbleFloor: orthoPaint('ashlar', 0x746f67, 'xz', { blockW: 8, blockD: 8, step: 4 }),
    wetStoneBed: 0x3b3d3f,
    wallStoneXY: orthoPaint('ashlar', 0x878073, 'xy', { courseH: 6, blockW: 12, step: 4 }),
    wallStoneZY: orthoPaint('ashlar', 0x878073, 'zy', { courseH: 6, blockW: 12, step: 4 }),
    wallStoneAltFlat: 0x767064,
    stoneQuoin: 0x9c9484,
    mortarJoint: 0x575249,
    sootStoneXY: orthoPaint('ashlar', 0x4d4945, 'xy', { courseH: 6, blockW: 12, step: 4 }),
    sootStoneZY: orthoPaint('ashlar', 0x4d4945, 'zy', { courseH: 6, blockW: 12, step: 4 }),
    freshBrickXY: orthoPaint('ashlar', 0xb64a34, 'xy', { courseH: 4, blockW: 8, step: 4 }),
    freshBrickZY: orthoPaint('ashlar', 0xb64a34, 'zy', { courseH: 4, blockW: 8, step: 4 }),
    freshBrickAltXY: orthoPaint('ashlar', 0xc95a3f, 'xy', { courseH: 4, blockW: 8, step: 4 }),
    freshBrickAltZY: orthoPaint('ashlar', 0xc95a3f, 'zy', { courseH: 4, blockW: 8, step: 4 }),
    freshBrickFlat: 0xb64a34,
    freshBrickTrim: 0x933927,
    firebrickXY: orthoPaint('ashlar', 0x8f3e2d, 'xy', { courseH: 4, blockW: 8, step: 4 }),
    oldRoofSlate: orthoPaint('tile', 0x4c5258, 'xz', { courseH: 6, blockW: 12, step: 4 }),
    oldRoofSlateAlt: orthoPaint('tile', 0x5c636a, 'xz', { courseH: 6, blockW: 12, step: 4 }),
    newRoofTile: orthoPaint('tile', 0xb85236, 'xz', { courseH: 6, blockW: 12, step: 4 }),
    newRoofTileAlt: orthoPaint('tile', 0xce6243, 'xz', { courseH: 6, blockW: 12, step: 4 }),
    timberDarkXZ: orthoPaint('timber', 0x4a3322, 'xz', { step: 4 }),
    timberDarkFlat: 0x4a3322,
    timberOakXZ: orthoPaint('timber', 0x7d5738, 'xz', { step: 4 }),
    timberOakFlat: 0x7d5738,
    timberNewOakFlat: 0xa6784b,
    bellowsLeather: paint('plaster', 0x693a24, { variance: 0.06 }),
    ironDark: 0x282d33,
    iron: 0x3b424b,
    ironLight: 0x66707c,
    steelAnvil: 0x4e5762,
    brass: 0xc9963e,
    goldTrim: 0xdfa93e,
    charcoalDark: 0x232426,
    redSilk: 0xc92424,
    redSilkBright: 0xde3530,
    windowGlow: 0xffd77d,
    lanternGlow: 0xffe49c,
    parchment: 0xe6d7b4,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FIELDSTONE PLINTH & FORGE COURTYARD APRON (y = 0..10)
  // =========================================================================
  clampBox(g, 8, 0, 12, 203, 4, 136, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 14, 4, 18, 198, grade, 132, P.plinthStoneXZ, MAT_STONE);

  clampBox(g, 4, 0, 22, 14, 5, 126, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 6, 5, 26, 16, 9, 122, P.plinthStoneZY, MAT_STONE);
  clampBox(g, 198, 0, 22, 207, 5, 126, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 196, 5, 26, 205, 9, 122, P.plinthStoneZY, MAT_STONE);

  clampBox(g, 20, 0, 4, 192, 4, 18, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 24, 4, 8, 188, 8, 22, P.plinthStoneXZ, MAT_STONE);

  clampBox(g, 22, 0, 132, 190, 4, 163, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 26, 4, 132, 186, 7, 158, P.cobbleFloor, MAT_ASHLAR);
  clampBox(g, 74, 0, 126, 138, 10, 146, P.plinthStoneXZ, MAT_STONE);
  clampBox(g, 78, 0, 147, 134, 7, 151, P.cobbleFloor, MAT_ASHLAR);
  clampBox(g, 82, 0, 152, 130, 5, 156, P.cobbleFloor, MAT_ASHLAR);

  for (const ax of [38, 62, 150, 174]) {
    g.clearBox(ax - 6, 2, 129, ax + 6, 7, 135);
    clampBox(g, ax - 7, 7, 130, ax + 7, 9, 133, P.plinthTrim, MAT_ASHLAR);
    g.clearBox(ax - 6, 2, 10, ax + 6, 6, 18);
    clampBox(g, ax - 7, 6, 14, ax + 7, 8, 18, P.plinthTrim, MAT_ASHLAR);
  }

  // =========================================================================
  // 2. MAIN TWO-STORY SHELL: ORIGINAL WEATHERED STONE + RED BRICK REPAIR
  // =========================================================================
  clampBox(g, a, grade, c, b, plate, c + 6, P.wallStoneXY, MAT_ASHLAR);
  clampBox(g, a, grade, d - 6, b, plate, d, P.wallStoneXY, MAT_ASHLAR);
  clampBox(g, a, grade, c, a + 6, plate, d, P.wallStoneZY, MAT_ASHLAR);
  clampBox(g, b - 6, grade, c, b, plate, d, P.wallStoneZY, MAT_ASHLAR);

  // Toothed stepped masonry scar line rebuilt in fresh kiln-fired red brick (`MAT_TILE`)
  for (let y = 22; y <= plate; y += 4) {
    const band = Math.floor((y - 22) / 4);
    const tooth = (band % 2) * 5;
    const scarZ = Math.min(d, Math.max(c, Math.round(98 + (y - 22) * 0.45) + tooth));
    clampBox(g, a, y, c, a + 6, Math.min(plate, y + 3), scarZ, band % 2 === 0 ? P.freshBrickZY : P.freshBrickAltZY, MAT_TILE);
    const scarXFront = Math.min(80, Math.round(38 + (y - 22) * 0.46) + tooth);
    clampBox(g, a, y, d - 6, scarXFront, Math.min(plate, y + 3), d, band % 2 === 0 ? P.freshBrickXY : P.freshBrickAltXY, MAT_TILE);
    const scarXRear = Math.min(86, Math.round(44 + (y - 22) * 0.48) + tooth);
    clampBox(g, a, y, c, scarXRear, Math.min(plate, y + 3), c + 6, band % 2 === 0 ? P.freshBrickXY : P.freshBrickAltXY, MAT_TILE);
  }
  clampBox(g, a, 52, c, a + 6, plate, d, P.freshBrickZY, MAT_TILE);

  // Carve walkable 1F & 2F interiors
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F compacted forge flagstone floor
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 7), grade, Math.min(d - 6, z + 7), alt ? P.cobbleFloor : P.plinthStoneXZ, MAT_STONE);
    }
  }

  // 2F oak floor slab & timber joists
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberOakXZ, MAT_TIMBER);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat, MAT_TIMBER);
  }

  for (const [px, pz] of [[76, 62], [138, 62], [138, 96]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 4, pz + 2, P.stoneQuoin, MAT_ASHLAR);
    clampBox(g, px - 1, grade + 5, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, px - 2, FLOOR2_Y - 4, pz - 2, px + 2, FLOOR2_Y - 3, pz + 2, P.iron, MAT_METAL);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF & FORGED IRON TIE-RODS
  // =========================================================================
  const fFront = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_TILE);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [stamp, u0, u1, isLeftBrick, side] of [
    [fFront, a, b, false, false],
    [fRear, a, b, false, false],
    [fLeft, c, d, true, true],
    [fRight, c, d, false, true],
  ]) {
    stamp(u0, grade, 1, u1, grade + 3, 2, side ? P.plinthStoneZY : P.plinthStoneXY, MAT_STONE);
    addMasonryBelt(stamp, u0, u1, grade + 3, P, false, false);
    stamp(u0, 24, 1, u1, 25, 2, isLeftBrick ? P.freshBrickTrim : P.stoneQuoin, isLeftBrick ? MAT_TILE : MAT_ASHLAR);
    stamp(u0, 68, 1, u1, 69, 2, isLeftBrick ? P.freshBrickTrim : P.stoneQuoin, isLeftBrick ? MAT_TILE : MAT_ASHLAR);
    addMasonryBelt(stamp, u0, u1, 56, P, true, isLeftBrick);
    addMasonryBelt(stamp, u0, u1, 97, P, true, isLeftBrick);
    addCornerQuoins(stamp, u0, 1, grade + 7, plate - 5, P, isLeftBrick);
    addCornerQuoins(stamp, u1, -1, grade + 7, plate - 5, P, isLeftBrick);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [30, 74, 82, 130, 140, 182]) {
    const brickPier = px <= 74;
    const pFrame = brickPier ? semanticWallFrame(g, 'front', d, MAT_TILE) : fFront;
    steppedPier(pFrame, { center: px, base: grade, spring: 55, half: 3, stone: brickPier ? P.freshBrickTrim : P.stoneQuoin, trim: brickPier ? P.stoneQuoin : P.freshBrickFlat });
    steppedPier(pFrame, { center: px, base: 61, spring: 96, half: 3, stone: brickPier ? P.freshBrickTrim : P.stoneQuoin, trim: brickPier ? P.stoneQuoin : P.freshBrickFlat });
  }
  g.clearBox(84, grade + 1, d - 6, 127, 55, d + 6);
  archRing(fFront, { center: 106, spring: 36, radius: 21, thickness: 4, depth: 5, stone: P.stoneQuoin, joint: P.mortarJoint, key: P.freshBrickFlat });
  fFront(81, grade + 1, -2, 83, 55, 3, P.stoneQuoin, MAT_ASHLAR);
  fFront(128, grade + 1, -2, 130, 55, 3, P.stoneQuoin, MAT_ASHLAR);
  fFront(76, grade + 2, 1, 80, 48, 2, P.timberDarkFlat, MAT_TIMBER);
  fFront(131, grade + 2, 1, 135, 48, 2, P.timberDarkFlat, MAT_TIMBER);
  for (const hy of [18, 30, 42]) {
    fFront(76, hy, 2, 82, hy + 1, 3, P.iron, MAT_METAL);
    fFront(129, hy, 2, 135, hy + 1, 3, P.iron, MAT_METAL);
  }

  addSmithyWindowBay(g, fFront, 'front', d, 52, 22, 8, 26, P, glassSpecs, true);
  addSmithyWindowBay(g, fFront, 'front', d, 52, 68, 8, 22, P, glassSpecs, true);
  addSmithyWindowBay(g, fFront, 'front', d, 161, 22, 8, 26, P, glassSpecs, false);
  addSmithyWindowBay(g, fFront, 'front', d, 161, 68, 8, 22, P, glassSpecs, false);

  fFront(22, 53, 1, 80, 54, 2, P.ironDark, MAT_METAL);
  fFront(22, 92, 1, 84, 93, 2, P.ironDark, MAT_METAL);
  addIronAnchorPlate(fFront, 34, 53, P);
  addIronAnchorPlate(fFront, 72, 53, P);
  addIronAnchorPlate(fFront, 34, 92, P);
  addIronAnchorPlate(fFront, 72, 92, P);

  // 2F Hoist Loft Door & projecting oak hoist beam (with brass collars for pennant!)
  g.clearBox(94, FLOOR2_Y + 1, d - 6, 117, 92, d + 4);
  fFront(91, FLOOR2_Y + 1, -2, 93, 93, 3, P.timberDarkFlat, MAT_TIMBER);
  fFront(118, FLOOR2_Y + 1, -2, 120, 93, 3, P.timberDarkFlat, MAT_TIMBER);
  fFront(90, 93, -2, 121, 95, 3, P.timberNewOakFlat, MAT_TIMBER);
  fFront(94, FLOOR2_Y + 1, 1, 117, FLOOR2_Y + 3, 2, P.timberOakFlat, MAT_TIMBER);
  fFront(94, FLOOR2_Y + 10, 1, 117, FLOOR2_Y + 11, 2, P.timberOakFlat, MAT_TIMBER);
  for (let u = 97; u <= 114; u += 4) {
    fFront(u, FLOOR2_Y + 3, 1, u + 1, FLOOR2_Y + 10, 1, P.iron, MAT_METAL);
  }
  clampBox(g, 104, 94, d - 4, 108, 97, d + 16, P.timberNewOakFlat, MAT_TIMBER);
  // Contrasting brass suspension collars along hoist beam at z = d+8, d+11, d+15 (t = -0.4, 0, +0.4)
  for (const czCol of [d + 7, d + 11, d + 15]) {
    clampBox(g, 104, 94, czCol, 108, 97, czCol + 1, P.brass, MAT_BRASS);
  }
  clampBox(g, 105, 86, d + 12, 107, 93, d + 14, P.iron, MAT_IRON);
  clampBox(g, 106, 74, d + 13, 106, 86, d + 13, P.ironLight, MAT_IRON);

  // --- REAR (NORTH) FACADE ---
  for (const px of [30, 84, 124, 168, 182]) {
    const brickPier = px <= 84;
    const pFrame = brickPier ? semanticWallFrame(g, 'rear', c, MAT_TILE) : fRear;
    steppedPier(pFrame, { center: px, base: grade, spring: 55, half: 3, stone: brickPier ? P.freshBrickTrim : P.stoneQuoin, trim: P.stoneQuoin });
    steppedPier(pFrame, { center: px, base: 61, spring: 96, half: 3, stone: brickPier ? P.freshBrickTrim : P.stoneQuoin, trim: P.stoneQuoin });
  }
  g.clearBox(136, grade + 1, c - 4, 159, 49, c + 6);
  archRing(fRear, { center: 148, spring: 37, radius: 12, thickness: 3, depth: 4, stone: P.stoneQuoin, joint: P.mortarJoint, key: P.freshBrickFlat });
  addSmithyWindowBay(g, fRear, 'rear', c, 104, 22, 8, 26, P, glassSpecs, false);
  addSmithyWindowBay(g, fRear, 'rear', c, 104, 68, 8, 22, P, glassSpecs, false);
  addSmithyWindowBay(g, fRear, 'rear', c, 148, 68, 8, 22, P, glassSpecs, false);
  addBlindReliefArch(fRear, 38, 22, 6, 24, P, true);
  addBlindReliefArch(fRear, 38, 68, 6, 22, P, true);
  fRear(22, 53, 1, 86, 54, 2, P.ironDark, MAT_METAL);
  fRear(22, 92, 1, 86, 93, 2, P.ironDark, MAT_METAL);
  addIronAnchorPlate(fRear, 32, 53, P);
  addIronAnchorPlate(fRear, 82, 92, P);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [34, 62, 88, 116]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 55, half: 3, stone: pz <= 88 ? P.freshBrickTrim : P.stoneQuoin, trim: P.stoneQuoin });
    steppedPier(fLeft, { center: pz, base: 61, spring: 96, half: 3, stone: P.freshBrickTrim, trim: P.stoneQuoin });
  }
  addSmithyWindowBay(g, fLeft, 'left', a, 48, 22, 7, 25, P, glassSpecs, true);
  addSmithyWindowBay(g, fLeft, 'left', a, 48, 68, 7, 22, P, glassSpecs, true);
  addBlindReliefArch(fLeft, 75, 22, 6, 25, P, true);
  addSmithyWindowBay(g, fLeft, 'left', a, 75, 68, 7, 22, P, glassSpecs, true);
  addSmithyWindowBay(g, fLeft, 'left', a, 102, 22, 7, 25, P, glassSpecs, false);
  addSmithyWindowBay(g, fLeft, 'left', a, 102, 68, 7, 22, P, glassSpecs, true);

  for (const ty of [40, 58, 86, 98]) {
    fLeft(c + 4, ty, 2, d - 4, ty + 1, 3, P.ironDark, MAT_METAL);
  }
  for (const tz of [38, 62, 88, 112]) {
    addIronAnchorPlate(fLeft, tz, 58, P);
    addIronAnchorPlate(fLeft, tz, 94, P);
  }
  for (const tz of [32, 118]) {
    fLeft(tz - 1, 20, 2, tz, 96, 3, P.iron, MAT_METAL);
  }

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [34, 62, 88, 116]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 55, half: 3, stone: P.stoneQuoin, trim: P.plinthTrim });
    steppedPier(fRight, { center: pz, base: 61, spring: 96, half: 3, stone: P.stoneQuoin, trim: P.plinthTrim });
  }
  addSmithyWindowBay(g, fRight, 'right', b, 48, 22, 7, 25, P, glassSpecs, false);
  addSmithyWindowBay(g, fRight, 'right', b, 48, 68, 7, 22, P, glassSpecs, false);
  addBlindReliefArch(fRight, 75, 22, 6, 25, P, false);
  addSmithyWindowBay(g, fRight, 'right', b, 75, 68, 7, 22, P, glassSpecs, false);
  addSmithyWindowBay(g, fRight, 'right', b, 102, 22, 7, 25, P, glassSpecs, false);
  addSmithyWindowBay(g, fRight, 'right', b, 102, 68, 7, 22, P, glassSpecs, false);

  // Exterior firewood & iron-stock rack
  clampBox(g, b + 2, grade, 66, b + 10, grade + 2, 84, P.timberDarkFlat, MAT_TIMBER);
  for (const rz of [67, 83]) {
    clampBox(g, b + 8, grade + 2, rz, b + 9, grade + 14, rz + 1, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, b + 3, grade + 3, 68, b + 8, grade + 8, 82, P.timberOakFlat, MAT_TIMBER);
  clampBox(g, b + 3, grade + 9, 68, b + 7, grade + 12, 82, P.iron, MAT_METAL);

  // =========================================================================
  // 4. REBUILT BELLOWS FORGE HEARTH + HOLLOW CHIMNEY FLUE + DRY QUENCH TROUGH
  // =========================================================================
  clampBox(g, 46, grade + 1, 24, 76, 24, 46, P.firebrickXY, MAT_TILE);
  clampBox(g, 45, 25, 24, 77, 27, 47, P.stoneQuoin, MAT_ASHLAR);
  for (let hy = 28; hy <= 42; hy += 1) {
    const shrink = Math.round(((hy - 28) / 14) * 6);
    clampBox(g, 46 + shrink, hy, 24, 76 - shrink, hy, 46 - shrink, hy % 3 === 0 ? P.freshBrickTrim : P.sootStoneXY, hy % 3 === 0 ? MAT_TILE : MAT_STONE);
  }
  g.clearBox(52, 16, 30, 70, 34, 48);
  clampBox(g, 53, 16, 31, 69, 18, 43, P.charcoalDark, MAT_STONE);
  clampBox(g, 56, 18, 33, 66, 18, 40, 0xd45b1f, MAT_LAMP);
  for (let gx = 54; gx <= 68; gx += 3) {
    clampBox(g, gx, 19, 32, gx, 19, 43, P.ironDark, MAT_METAL);
  }

  // Dual-chamber blacksmith oak-and-hide bellows (`MAT_HIDE` with `paint('plaster', ...)`!)
  clampBox(g, 80, grade + 1, 32, 82, 26, 34, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 92, grade + 1, 32, 94, 26, 34, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 80, grade + 1, 42, 82, 26, 44, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 92, grade + 1, 42, 94, 26, 44, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 79, 20, 33, 95, 22, 43, P.timberNewOakFlat, MAT_TIMBER);
  clampBox(g, 81, 23, 34, 94, 27, 42, P.bellowsLeather, MAT_HIDE);
  clampBox(g, 79, 28, 33, 95, 30, 43, P.timberNewOakFlat, MAT_TIMBER);
  clampBox(g, 71, 22, 37, 79, 24, 39, P.iron, MAT_METAL);
  clampBox(g, 84, 30, 38, 86, 42, 39, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 82, 40, 38, 102, 42, 39, P.timberOakFlat, MAT_TIMBER);
  clampBox(g, 101, 26, 38, 102, 40, 39, P.iron, MAT_METAL);

  // Rebuilt brick-and-stone exterior chimney stack rising to CHIMNEY_TOP_Y = 141
  clampBox(g, 52, grade, 12, 70, 56, 28, P.sootStoneXY, MAT_STONE);
  clampBox(g, 53, 57, 13, 69, CHIMNEY_TOP_Y - 5, 27, P.freshBrickXY, MAT_TILE);
  for (const cy of [66, 88, 112, 128]) {
    clampBox(g, 52, cy, 12, 70, cy + 1, 28, P.ironDark, MAT_IRON);
  }
  clampBox(g, 51, CHIMNEY_TOP_Y - 4, 11, 71, CHIMNEY_TOP_Y - 2, 29, P.freshBrickTrim, MAT_TILE);
  clampBox(g, 52, CHIMNEY_TOP_Y - 1, 12, 70, CHIMNEY_TOP_Y, 28, P.stoneQuoin, MAT_ASHLAR);
  // 4 static iron damper corner support posts on chimney rim (kinetic damper cowl rests atop at y = CHIMNEY_TOP_Y + 3)
  for (const [dxP, dzP] of [[55, 15], [67, 15], [55, 25], [67, 25]]) {
    clampBox(g, dxP, CHIMNEY_TOP_Y + 1, dzP, dxP + 1, CHIMNEY_TOP_Y + 4, dzP + 1, P.ironDark, MAT_IRON);
  }
  g.clearBox(58, 16, 17, 64, CHIMNEY_TOP_Y + 2, 23);
  g.clearBox(58, 18, 23, 64, 32, 32);

  // Heavy Blacksmith Anvil on Iron-Banded Oak Stump
  clampBox(g, 99, grade + 1, 78, 109, 20, 86, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 98, 13, 77, 110, 14, 87, P.ironDark, MAT_METAL);
  clampBox(g, 98, 18, 77, 110, 19, 87, P.ironDark, MAT_METAL);
  clampBox(g, 99, 21, 79, 109, 22, 85, P.ironDark, MAT_METAL);
  clampBox(g, 101, 23, 80, 107, 25, 84, P.iron, MAT_METAL);
  clampBox(g, 97, 26, 79, 111, 28, 85, P.steelAnvil, MAT_METAL);
  clampBox(g, 94, 27, 81, 97, 28, 83, P.ironLight, MAT_METAL);

  // Dry Closed-Shell Granite Quench Trough (ZERO painted water!)
  clampBox(g, 126, grade + 1, 78, 148, 20, 90, P.plinthStoneXZ, MAT_STONE);
  clampBox(g, 125, 19, 77, 149, 20, 91, P.stoneQuoin, MAT_ASHLAR);
  clampBox(g, 129, grade + 1, 81, 145, 12, 87, P.wetStoneBed, MAT_STONE);
  g.clearBox(129, 13, 81, 145, 20, 87);

  // =========================================================================
  // 5. INTERIOR STAIRCASE (1F -> 2F) & WALKABLE FURNISHINGS
  // =========================================================================
  g.clearBox(164, FLOOR2_Y - 2, 34, 185, FLOOR2_Y + 1, 88);
  const stairSteps = 25;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 86 - s * 2;
    clampBox(g, 166, FLOOR1_Y + 1, sz - 1, 184, sy, sz, P.timberOakFlat, MAT_TIMBER);
    clampBox(g, 165, sy + 1, sz, 166, sy + 10, sz, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, 165, sy + 10, sz - 1, 166, sy + 11, sz + 1, P.timberNewOakFlat, MAT_TIMBER);
  }
  clampBox(g, 163, FLOOR2_Y + 1, 34, 164, FLOOR2_Y + 12, 88, P.timberDarkFlat, MAT_TIMBER);
  for (let z = 38; z <= 84; z += 6) {
    g.clearBox(163, FLOOR2_Y + 3, z, 164, FLOOR2_Y + 10, z + 3);
  }

  clampBox(g, 28, grade + 1, 64, 40, 22, 102, P.timberOakFlat, MAT_TIMBER);
  g.clearBox(30, grade + 1, 68, 38, 19, 98);
  clampBox(g, 28, 23, 72, 34, 24, 94, P.ironLight, MAT_METAL);

  clampBox(g, 88, FLOOR2_Y + 1, 56, 122, FLOOR2_Y + 9, 74, P.timberNewOakFlat, MAT_TIMBER);
  g.clearBox(91, FLOOR2_Y + 1, 59, 119, FLOOR2_Y + 7, 71);
  clampBox(g, 94, FLOOR2_Y + 10, 60, 116, FLOOR2_Y + 10, 70, P.parchment, MAT_FABRIC);
  clampBox(g, 36, FLOOR2_Y + 1, 44, 54, FLOOR2_Y + 10, 56, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 36, FLOOR2_Y + 5, 44, 54, FLOOR2_Y + 6, 56, P.iron, MAT_METAL);
  clampBox(g, 44, FLOOR2_Y + 7, 56, 46, FLOOR2_Y + 9, 57, P.brass, MAT_BRASS);

  // =========================================================================
  // 6. FRONT FORGE PORCH CANOPY & GALLOWS POST (Signboard is separable kinetic!)
  // =========================================================================
  for (const px of [78, 134]) {
    clampBox(g, px - 2, grade, 141, px + 2, grade + 5, 145, P.stoneQuoin, MAT_ASHLAR);
    clampBox(g, px - 1, grade + 6, 142, px + 1, 56, 144, P.timberDarkFlat, MAT_TIMBER);
    for (let k = 0; k <= 8; k += 1) {
      clampBox(g, px - 1, 46 + k, 142 - k, px + 1, 47 + k, 143 - k, P.timberNewOakFlat, MAT_TIMBER);
    }
  }
  // Porch header beam at y = 55..58 (with iron valance rod & 1-vox brass collars at exact pin sample coords!)
  clampBox(g, 74, 55, 141, 138, 58, 145, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 77, 56, 145, 135, 57, 146, P.iron, MAT_IRON);
  for (const bx of [82, 85, 88, 93, 106, 119, 124, 127, 130]) {
    clampBox(g, bx, 56, 145, bx, 57, 146, P.brass, MAT_BRASS);
  }
  for (let z = 127; z <= 147; z += 1) {
    const rise = Math.round(((147 - z) / 20) * 7);
    clampBox(g, 72, 57 + rise, z, 140, 59 + rise, z, z % 4 === 0 ? P.newRoofTile : P.newRoofTileAlt, MAT_TILE);
  }
  addForgeLantern(g, 82, 54, 142, P.iron, P.brass, P.lanternGlow);
  addForgeLantern(g, 130, 54, 142, P.iron, P.brass, P.lanternGlow);

  // Freestanding Reopening Anvil Signboard Gallows Post (static post + arm + brass collars)
  clampBox(g, 170, 4, 148, 180, 14, 158, P.plinthStoneXZ, MAT_STONE);
  clampBox(g, 171, 15, 149, 179, 17, 157, P.stoneQuoin, MAT_ASHLAR);
  clampBox(g, 174, 18, 152, 176, 68, 154, P.timberNewOakFlat, MAT_TIMBER);
  clampBox(g, 173, 68, 151, 177, 70, 155, P.iron, MAT_IRON);
  clampBox(g, 147, 62, 152, 176, 65, 154, P.timberNewOakFlat, MAT_TIMBER);
  clampBox(g, 145, 62, 152, 147, 66, 154, P.iron, MAT_IRON);
  // Contrasting brass collars on gallows arm for left/right ribbons & front valance (0.00 pin gap!)
  clampBox(g, 146, 62, 152, 149, 64, 154, P.brass, MAT_BRASS);
  clampBox(g, 172, 62, 152, 175, 64, 154, P.brass, MAT_BRASS);
  clampBox(g, 150, 62, 154, 172, 64, 155, P.iron, MAT_IRON);
  for (const vx of [152, 161, 170]) {
    clampBox(g, vx - 1, 62, 154, vx + 1, 64, 155, P.brass, MAT_BRASS);
  }
  for (let k = 0; k <= 10; k += 1) {
    clampBox(g, 163 + k, 52 + k, 153, 164 + k, 53 + k, 153, P.iron, MAT_IRON);
  }

  // Front courtyard decorative coal bin
  clampBox(g, 34, grade, 130, 56, grade + 11, 144, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(36, grade + 2, 132, 54, grade + 11, 142);
  clampBox(g, 36, grade + 2, 132, 54, grade + 8, 142, P.charcoalDark, MAT_STONE);

  // =========================================================================
  // 7. REPAIRED GABLE ROOF (OLD WEATHERED SLATE EAST + FRESH TERRACOTTA WEST)
  // =========================================================================
  const overX = 8;
  const overZ = 8;
  const rx0 = a - overX; // 12
  const rx1 = b + overX; // 200
  const rz0 = c - overZ; // 16
  const rz1 = d + overZ; // 134
  const rcz = (c + d) * 0.5; // 75
  const halfSpanZ = (d - c) * 0.5 + overZ; // 59
  const roofRise = 34; // ridge peaks at y = 136

  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    const rafterCol = x <= 84 ? P.timberNewOakFlat : P.timberDarkFlat;
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, rafterCol, MAT_TIMBER);
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, rafterCol, MAT_TIMBER);
  }

  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    if (h <= plate) continue;
    clampBox(g, a, plate, z, a + 5, h - 1, z, z % 6 < 3 ? P.freshBrickZY : P.freshBrickAltZY, MAT_TILE);
    clampBox(g, b - 5, plate, z, b, h - 1, z, P.wallStoneZY, MAT_ASHLAR);
  }
  clampBox(g, a - 2, 112, 46, a - 1, 113, 104, P.ironDark, MAT_METAL);
  addIronAnchorPlate(fLeft, 52, 112, P);
  addIronAnchorPlate(fLeft, 98, 112, P);
  for (const [gx, col] of [[a, P.stoneQuoin], [b, P.stoneQuoin]]) {
    g.clearBox(gx - 2, 114, 71, gx + 2, 122, 79);
    clampBox(g, gx - 1, 113, 71, gx + 1, 114, 79, col, MAT_ASHLAR);
    clampBox(g, gx - 1, 122, 71, gx + 1, 123, 79, col, MAT_ASHLAR);
    clampBox(g, gx - 1, 114, 70, gx + 1, 122, 71, col, MAT_ASHLAR);
    clampBox(g, gx - 1, 114, 79, gx + 1, 122, 80, col, MAT_ASHLAR);
    clampBox(g, gx, 114, 75, gx, 122, 75, P.iron, MAT_METAL);
    clampBox(g, gx, 118, 71, gx, 118, 79, P.iron, MAT_METAL);
  }

  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    for (let x = rx0; x <= rx1; x += 1) {
      // Dynamic chimney cutout so roof deck never plugs the hollow flue (x = 53..69, z = 13..27)
      if (x >= 53 && x <= 69 && z >= 13 && z <= 27) continue;
      const patchLine = 84 + ((Math.floor(z / 5) % 2) * 8);
      const isRepaired = x <= patchLine;
      const rib = Math.floor(x / 8) % 2 === 0 ? 1 : 0;
      const col = isRepaired
        ? (rib ? P.newRoofTile : P.newRoofTileAlt)
        : (rib ? P.oldRoofSlate : P.oldRoofSlateAlt);
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, col, MAT_TILE);
    }
  }

  clampBox(g, rx0, plate + roofRise, rcz - 2, 88, plate + roofRise + 2, rcz + 2, P.freshBrickTrim, MAT_TILE);
  clampBox(g, 89, plate + roofRise, rcz - 2, rx1, plate + roofRise + 2, rcz + 2, P.plinthDarkXY, MAT_STONE);
  clampBox(g, rx0 + 2, plate + roofRise + 3, rcz - 1, rx1 - 2, plate + roofRise + 3, rcz + 1, P.iron, MAT_IRON);
  clampBox(g, rx0 + 6, plate + roofRise + 3, rcz, rx0 + 6, plate + roofRise + 9, rcz, P.ironDark, MAT_IRON);
  clampBox(g, rx0 + 3, plate + roofRise + 7, rcz, rx0 + 9, plate + roofRise + 8, rcz, P.brass, MAT_BRASS);

  // Re-assert clear portals, 2F hoist door, hollow flue, and dry quench trough cavity
  g.clearBox(84, grade + 1, d - 6, 127, 55, d + 6);
  g.clearBox(136, grade + 1, c - 4, 159, 49, c + 6);
  g.clearBox(94, FLOOR2_Y + 1, d - 6, 117, 92, d + 4);
  g.clearBox(58, 16, 17, 64, CHIMNEY_TOP_Y + 2, 23);
  g.clearBox(58, 18, 23, 64, 32, 32);
  g.clearBox(129, 13, 81, 145, 20, 87);

  // =========================================================================
  // 8. REOPENING RED SILK RIBBONS & PORCH VALANCES (0.00 pin gap, RGB <= 0xf0)
  // =========================================================================
  clothSpecs.push(
    // Left & right reopening silk ribbons hanging flush from gallows beam underside y = 62 (kind: 'bunting')
    {
      kind: 'bunting',
      pos: [147.5, 62.0 - (1.125 * 0.5) / VS, 153.5],
      size: [0.25, 1.125],
      rotation: [0, 0, 0],
      tint: P.redSilkBright,
      pin: 'top',
      amplitude: 0.085,
    },
    {
      kind: 'bunting',
      pos: [173.5, 62.0 - (1.125 * 0.5) / VS, 153.5],
      size: [0.25, 1.125],
      rotation: [0, 0, 0],
      tint: P.redSilk,
      pin: 'top',
      amplitude: 0.08,
    },
    // Festive reopening crimson silk garland valance across front of gallows beam (y = 62, z = 155.5)
    {
      kind: 'bunting',
      pos: [161.5, 62.0 - (0.375 * 0.5) / VS, 155.5],
      size: [1.375, 0.375],
      rotation: [0, 0, 0],
      tint: P.redSilkBright,
      pin: 'top',
      amplitude: 0.055,
    },
    // Paired red silk reopening valances hanging flush from porch canopy crossbar y = 56 (kind: 'awning', >= 2.375m clearance)
    {
      kind: 'awning',
      pos: [85.5, 56.0 - (0.5 * 0.5) / VS, 146.5],
      size: [0.5, 0.5],
      rotation: [0, 0, 0],
      tint: P.redSilk,
      pin: 'top',
      amplitude: 0.07,
    },
    {
      kind: 'awning',
      pos: [127.5, 56.0 - (0.5 * 0.5) / VS, 146.5],
      size: [0.5, 0.5],
      rotation: [0, 0, 0],
      tint: P.redSilk,
      pin: 'top',
      amplitude: 0.07,
    },
    // Central reopening crimson silk festoon valance over main forge doorway (y = 56, h = 0.4375m -> 2.4375m headroom)
    {
      kind: 'awning',
      pos: [106.5, 56.0 - (0.4375 * 0.5) / VS, 146.5],
      size: [2.0, 0.4375],
      rotation: [0, 0, 0],
      tint: P.redSilkBright,
      pin: 'top',
      amplitude: 0.055,
    },
    // Reopening red silk pennant streaming from 2F hoist beam underside y = 94 (kind: 'bunting')
    {
      kind: 'bunting',
      pos: [106.5, 94.0 - (0.875 * 0.5) / VS, d + 11.5],
      size: [0.625, 0.875],
      rotation: [0, Math.PI * 0.5, 0],
      tint: P.redSilkBright,
      pin: 'top',
      amplitude: 0.09,
    }
  );

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING, SINGLE inspectGrid & SEPARABLE KINETIC CHILDREN
  // =========================================================================
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VS),
      r4((y - occ.minVY) * VS),
      r4((z - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        kind: cs.kind,
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.83),
      })
    )
  );

  effectiveCtx.inspectGrid?.(g, 'root');
  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel: lod, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  // Attach 2 separable canonical-material kinetic child groups with exact integer voxel offsets
  attachKineticChild(handle, DAMPER_KEY, buildFlueDamperSubGrid(P), kineticParts[0].pivot, [54, CHIMNEY_TOP_Y + 4, 14], occ, { ...effectiveCtx, lodLevel: lod });
  attachKineticChild(handle, SIGN_KEY, buildSwingSignSubGrid(P), kineticParts[1].pivot, [150, 40, 151], occ, { ...effectiveCtx, lodLevel: lod });

  // Expand handle bounds cleanly to encompass the chimney flue damper crown (+0.5m maxY)
  if (handle.bounds?.max) {
    const newMaxY = Math.max(handle.bounds.max.y, r4((CHIMNEY_TOP_Y + 12) * VS));
    const updatedBounds = {
      min: { ...handle.bounds.min },
      max: { ...handle.bounds.max, y: newMaxY },
    };
    handle.bounds = updatedBounds;
    handle.object3D.bounds = updatedBounds;
  }

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.75,9.5,10],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0.625,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_f1_to_f2_east","kind":"stair","at":[3.25,0.625,0],"yaw":0,"sizeM":[1.25,3.125,4.0],"options":["smithy_loft_stair"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"ground_forge_hall","floorId":0,"kind":"smithy","x":0,"z":0,"hx":4.9,"hz":2.8,"floorY":0.625,"ceiling":3.0},{"roomId":"second_smith_loft","floorId":1,"kind":"loft","x":0,"z":0,"hx":4.9,"hz":2.8,"floorY":3.75,"ceiling":2.625}],"connectors":[{"id":"stair_f1_to_f2_east","kind":"stair","from":"ground_forge_hall","to":"second_smith_loft"}],"targets":[{"id":"primary_focus","kind":"room","at":[0,0.625,0]},{"id":"loft_focus","kind":"room","at":[0,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"ground_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"smithy_loft_stair","kind":"stair","widthM":1.0,"points":[[0,0,1.375],[0,3.125,-1.375]]}]};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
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
  fluidContainers,
  build,
  buildVisual,
});
