/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_huntgear_tannery.js
 * Unified Single Gold Version (Batch L2-Arch #36) — Capital Commercial Branch Landmark:
 * `c9_blp_huntgear_tannery_branch` (猎具鞣革分号 / Huntgear Tannery Branch).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `ashlar`, `stone`, `plaster`, `timber`, `endgrain`, `tile`, `fabric`, `iron`, `brass`,
 *   `forged_metal`, `emissive_lamp`).
 * - Orthogonal face-tangent highland granite masonry (`plane: 'xy'|'zy'|'xz'`), seasoned oak
 *   timber framing, recessed 6-pane shopfront bow windows, deeply louvered 2F hide-drying bays,
 *   west firewood lean-to (`endgrain`), dry closed-shell rear stone tanning soak vat (`fluidContainers`
 *   + `waterCavities`, zero static water), and hollow rear brick curing chimney flue (`flueChannels`).
 * - Continuous even-aligned 2-flight L-shaped solid timber staircase (`rise=2, run=4`, width 16)
 *   linking F1 showroom/workroom and F2 hide-drying loft across LOD0 and LOD1 (`lod1Verts < lod0Verts`).
 * - Zero occluded glazing (`+0.5` voxel-center offset on all 4 faces, open air panes behind mullions).
 * - Zero floating/shifted cloth (`0.00` vox pin gap via brass collars at `t = -0.4, 0, +0.4`;
 *   hanging hides tagged `kind: 'bunting'` with explicit 4-direction `rotation: [0, rotY, 0]`;
 *   all `clothParts[].tint` RGB channels strictly <= `0xf0`).
 * - Separable canonical-material kinetic antler-and-boot hanging sign (`tannery_antler_sign`).
 * - Reconciled 6-socket union (`p4b + la08`), `storageProfile.slots === 12` matching `supply_storage_chest`,
 *   `roomKit`, and frozen 10-field `frontageSpec` exposed on all 5 required sites (not on `atomicSpec`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_huntgear_tannery_branch';
export const entryId = id;
export const ASSET_ID = entryId;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 210; // 13.125m
const DIM_Y = 152; // 9.5m
const DIM_Z = 148; // 9.25m

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'tannery_antler_sign';

export const facadePlan = Object.freeze({
  a: 18,
  b: 190,
  c: 24,
  d: 122,
  grade: 10,
  plate: 102,
  voxelSizeMeters: VOXEL_SIZE,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 62; // 3.875m (slab y = 60..62, rise = 52 = 26 * 2)
const PLATE_Y = facadePlan.plate; // 102 -> 6.375m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const H1_M = r4((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE); // 3.125m
const H2_M = r4((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE); // 2.50m

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.625,
  depthM: 8.9375,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'granite_portico_bow_shopfront_and_louver_loft',
      planeCoordM: 4.4688,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.625,
      flushFace: false,
      cornerType: 'highland_granite_quoin_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'covered_dry_tanning_vat_apron_and_curing_chimney',
      planeCoordM: -4.4688,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.625,
      flushFace: false,
      cornerType: 'highland_granite_quoin_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'louvered_hide_drying_flank_and_firewood_lean_to',
      planeCoordM: -6.3125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.9375,
      flushFace: false,
      cornerType: 'highland_granite_quoin_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'louvered_hide_drying_flank_and_antler_sign',
      planeCoordM: 6.3125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.9375,
      flushFace: false,
      cornerType: 'highland_granite_quoin_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'front_tannery_portico_portal',
      at: Object.freeze([0, 0.625, 4.3188]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(39 * VOXEL_SIZE),
      clearHeightM: r4(49 * VOXEL_SIZE),
      thresholdY: 0.625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_huntgear_tannery_branch',
      minX: -6.3125,
      maxX: 6.3125,
      minZ: -4.4688,
      maxZ: 4.4688,
      baseY: 0,
      topY: r4(FLOOR1_Y * VOXEL_SIZE),
      profile: 'highland_granite_workshop_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ground_highland_granite_masonry',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_highland_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.625, 3.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_louvered_plaster_drying_loft',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_timber_plaster_loft',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([3.875, 6.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_portico_lantern_west',
      kind: 'hanging_forged_lantern',
      at: Object.freeze([-1.5625, 3.3125, 3.875]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_portico_lantern_east',
      kind: 'hanging_forged_lantern',
      at: Object.freeze([1.5625, 3.3125, 3.875]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_antler_boot_sign',
      kind: 'cantilever_antler_signboard',
      at: Object.freeze([5.625, 3.0, 2.9375]),
      normal: Object.freeze([1, 0, 0]),
      clearanceM: 2.4,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  floors: Object.freeze([r3(FLOOR1_Y * VOXEL_SIZE), r3(FLOOR2_Y * VOXEL_SIZE)]),
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_huntgear_showroom',
      name: '一楼猎具陈列厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 184, y0: 11, y1: 59, z0: 66, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_tannery_workroom',
      name: '一楼后间熟革工坊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 184, y0: 11, y1: 59, z0: 30, z1: 65 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'rear_tanning_vat_apron',
      name: '后檐石砌浸皮槽廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 98, x1: 184, y0: 11, y1: 52, z0: 6, z1: 23 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_hide_drying_loft',
      name: '二楼百叶晾革阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 184, y0: 63, y1: 101, z0: 30, z1: 116 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_west_lshape',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 24, x1: 93, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 42, z1: 103 }),
      direction: 'north_then_east',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portico_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(39 * VOXEL_SIZE),
      clearHeightMeters: r3(49 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 85, x1: 123, y0: 11, y1: 59, z0: 116, z1: 138 }),
    }),
    Object.freeze({
      id: 'rear_tanning_vat_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 76, x1: 99, y0: 11, y1: 52, z0: 18, z1: 30 }),
    }),
    Object.freeze({
      id: 'second_hoist_loft_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(32 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 92, x1: 115, y0: 64, y1: 95, z0: 116, z1: 126 }),
    }),
  ]),
  // Dry closed stone shell cavity for runtime physics fluid fill (zero baked static water)
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'rear_stone_tanning_soak_vat',
      kind: 'tanning_soak_vat',
      bedYMeters: r4(4 * VOXEL_SIZE),
      rimYMeters: r4(16 * VOXEL_SIZE),
      surfaceYMeters: r4(13.5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 118, x1: 168, y0: 4, y1: 15, z0: 8, z1: 20 }),
      rimBoundsVoxels: Object.freeze({ x0: 112, x1: 174, y0: 4, y1: 17, z0: 4, z1: 24 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'rear_curing_stove_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 42, x1: 62, y0: 11, y1: 32, z0: 25, z1: 40 }),
      boundsVoxels: Object.freeze({ x0: 50, x1: 54, y0: 16, y1: 146, z0: 16, z1: 20 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '猎具鞣革分号',
  nameZh: '猎具鞣革分号',
  nameEn: 'Huntgear Tannery Branch',
  lore: '通风百叶阁楼专供悬挂熟革晾晒，底层石砌门廊陈列桦木弓架与鞍具木柜，门侧立鹿角猎靴铁艺招牌，后檐设浸皮石槽与烘干炉烟道。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'artisan_workshop',
  polityId: 'marches_ironthorn',
  stories: 2,
  footprintW: 12.625,
  footprintD: 8.9375,
  wallHeightM: 9.5,
  roofStyle: 'gable_louvered_eaves',
  massingTopology: 'rectangular_portico_rear_vat',
  signatureFeature: 'louvered_hide_drying_attic',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VOXEL_SIZE,
  frontageSpec,
});

export const ASSET_META = moduleMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: 'z',
    amplitude: 0.08,
    speed: 1.0,
  }),
]);

// Reconciled 6-socket union (`p4b` 4 sockets + `la08` 2 sockets)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 5.2188 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 4.3188 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 5.2188 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1362, y: 0.9, z: 0.1637 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1362, y: 0.9, z: -0.5363 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1362, y: 0.9, z: 0.1637 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0.625, z: -0.1044 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0.625, z: -0.8044 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0.625, z: -0.1044 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_huntgear_tannery_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_huntgear_tannery_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 2.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({ slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, 0.625, 4.3188]),
    }),
    Object.freeze({
      id: 'site_inscription_clue',
      kind: 'clue',
      socket: 'sock_site_inscription_clue',
      at: Object.freeze([-1.1362, 0.9, -0.5363]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.3256, 0.625, -0.8044]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.4, 0]),
    }),
    Object.freeze({
      id: 'huntgear_tannery_branch_station',
      kind: 'station',
      domain: 'leather_tannery',
      socket: 'sock_huntgear_tannery_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoGranitePainter(hex, plane, courseH = 8, blockW = 16) {
  const dark = shiftHex(hex, -14);
  const mid = hex;
  const light = shiftHex(hex, 12);
  return (x, y, z) => {
    const course = Math.floor(y / courseH);
    const u = plane === 'xy' ? x : plane === 'zy' ? z : (x + z);
    const block = Math.floor((u + (course % 2) * Math.floor(blockW * 0.5)) / blockW);
    const idx = ((block * 3 + course) % 3 + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? mid : light;
  };
}

function makeOrthoPlasterPainter(hex, plane) {
  const lo = shiftHex(hex, -8);
  const hi = shiftHex(hex, 6);
  return (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const band = Math.floor(y / 12);
    const cell = Math.floor(u / 18);
    if (y < 68) return lo;
    return ((band + cell) % 2 === 0) ? hex : hi;
  };
}

function makeSlateRoofPainter(hex) {
  const dark = shiftHex(hex, -10);
  const light = shiftHex(hex, 12);
  return (x, y, z) => {
    const row = Math.floor(z / 4) % 2;
    const col = Math.floor((x + row * 5) / 10) % 3;
    return col === 0 ? dark : col === 1 ? hex : light;
  };
}

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minVX = X;
  let minVY = Y;
  let minVZ = Z;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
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

function addHangingLantern(g, cx, topY, cz, iron, brass, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_IRON);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, iron, MAT_IRON);
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 5, cz + 2, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_IRON);
    }
  }
  clampBox(g, cx - 2, topY - 11, cz - 2, cx + 2, topY - 11, cz + 2, brass, MAT_BRASS);
  clampBox(g, cx, topY - 12, cz, cx, topY - 12, cz, brass, MAT_BRASS);
}

function addLouverBay(g, stamp, face, plane, u0, u1, v0, v1, P) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  const c0 = side ? [plane + sign * -5, v0 + 1, u0 + 1] : [u0 + 1, v0 + 1, plane + sign * -5];
  const c1 = side ? [plane + sign * 2, v1 - 1, u1 - 1] : [u1 - 1, v1 - 1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );

  // Dark inner shadow backing anchored to surrounding wall & frame
  stamp(u0, v0, -4, u1, v1, -4, P.timberDeep, MAT_TIMBER);

  // Outer timber frame posts, sill, and header
  stamp(u0 - 1, v0, -3, u0 + 1, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1 - 1, v0, -3, u1 + 1, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 2, v0 - 2, -3, u1 + 2, v0, 3, P.timberMidFlat, MAT_TIMBER);
  stamp(u0 - 2, v1, -3, u1 + 2, v1 + 2, 3, P.timberDarkFlat, MAT_TIMBER);

  // Center vertical mullion post
  const uMid = Math.round((u0 + u1) * 0.5);
  stamp(uMid - 1, v0 + 1, -3, uMid, v1 - 1, 1, P.timberDarkFlat, MAT_TIMBER);

  // Deeply projecting horizontal louver slats angled outward every 4 voxels
  for (let v = v0 + 3; v <= v1 - 3; v += 4) {
    stamp(u0 + 1, v + 1, -2, u1 - 1, v + 1, 0, P.timberWarmFlat, MAT_TIMBER);
    stamp(u0 + 1, v, 0, u1 - 1, v, 2, P.louverCedar, MAT_TIMBER);
  }
}

function addShopBowWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // Clear full through-wall bow window opening
  const c0 = side ? [plane + sign * -7, vBase, u0] : [u0, vBase, plane + sign * -7];
  const c1 = side ? [plane + sign * 4, v1, u1] : [u1, v1, plane + sign * 4];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );

  // Bow projection stone apron and timber sill
  stamp(u0 - 2, vBase - 4, -2, u1 + 2, vBase - 2, 3, P.stoneTrim, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 4, P.timberDarkFlat, MAT_TIMBER);
  for (const cu of [u0 - 1, uCenter, u1 + 1]) {
    stamp(cu - 1, vBase - 7, 0, cu + 1, vBase - 4, 2, P.stoneTrim, MAT_ASHLAR);
  }

  // Projecting bow window hood lintel with slate drip cap
  stamp(u0 - 3, v1 + 1, -2, u1 + 3, v1 + 3, 4, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 4, v1 + 4, 0, u1 + 4, v1 + 5, 5, P.roofSlateFlat, MAT_TILE);

  // Side timber jambs & projecting bow cheeks
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 3, P.timberDarkFlat, MAT_TIMBER);

  // Exterior projecting 6-pane bow timber mullions at d = +1..+2 so open glazing sits cleanly at d = -2.0
  const vMid = Math.round((vBase + v1) * 0.5);
  const stepU = Math.max(6, Math.round((u1 - u0) / 3));
  for (let u = u0 + stepU; u < u1 - 2; u += stepU) {
    stamp(u, vBase, 1, u + 1, v1, 2, P.timberMidFlat, MAT_TIMBER);
  }
  stamp(u0, vMid, 1, u1, vMid + 1, 2, P.timberMidFlat, MAT_TIMBER);
  stamp(u0, vBase, 1, u1, vBase + 1, 3, P.timberWarmFlat, MAT_TIMBER);
  stamp(u0, v1 - 1, 1, u1, v1, 3, P.timberWarmFlat, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -2.0,
    size: [r3((u1 - u0 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xd8d0b8,
  });
}

function addSideWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // Full through-wall clear
  const c0 = side ? [plane + sign * -7, vBase, u0] : [u0, vBase, plane + sign * -7];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );

  // Deep timber frame, stone sill, and lintel
  stamp(u0 - 2, vBase - 2, -2, u1 + 2, vBase - 1, 3, P.stoneTrim, MAT_ASHLAR);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 3, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.timberDarkFlat, MAT_TIMBER);

  // Exterior mullions at d = 0..1 so glazing at d = -3.0 stays 100% open air on all 4 faces
  stamp(uCenter, vBase, 0, uCenter, v1, 1, P.timberMidFlat, MAT_TIMBER);
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vMid, 0, u1, vMid, 1, P.timberMidFlat, MAT_TIMBER);

  // Hinged dark-leather-brown wooden shutters flanking the jambs
  for (const s of [-1, 1]) {
    const su0 = s < 0 ? u0 - 6 : u1 + 3;
    const su1 = s < 0 ? u0 - 3 : u1 + 6;
    stamp(su0, vBase + 1, 1, su1, v1 - 1, 2, P.shutterBark, MAT_TIMBER);
    stamp(su0, vBase + 3, 2, su1, vBase + 4, 3, P.ironDark, MAT_IRON);
    stamp(su0, v1 - 4, 2, su1, v1 - 3, 3, P.ironDark, MAT_IRON);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((u1 - u0 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xd4c9ae,
  });
}

function addAntlerBracketRoot(g, anchorX, anchorY, anchorZ, P) {
  clampBox(g, anchorX - 2, anchorY - 5, anchorZ - 1, anchorX + 1, anchorY + 9, anchorZ + 2, P.ironDark, MAT_METAL);
  clampBox(g, anchorX + 1, anchorY + 5, anchorZ, anchorX + 16, anchorY + 7, anchorZ + 1, P.ironDark, MAT_IRON);
  clampBox(g, anchorX + 15, anchorY + 4, anchorZ, anchorX + 17, anchorY + 8, anchorZ + 1, P.brassAccent, MAT_BRASS);
  for (let i = 0; i <= 10; i += 1) {
    clampBox(g, anchorX + 1 + i, anchorY - 4 + i, anchorZ, anchorX + 2 + i, anchorY - 3 + i, anchorZ + 1, P.ironDark, MAT_IRON);
  }
  const midX = anchorX + 9;
  clampBox(g, midX - 1, anchorY + 7, anchorZ, midX + 1, anchorY + 9, anchorZ + 1, P.antlerBone, MAT_ASHLAR);
  for (const dir of [-1, 1]) {
    for (let s = 1; s <= 6; s += 1) {
      const ax = midX + dir * (1 + s);
      const ay = anchorY + 8 + Math.round(s * 0.9);
      clampBox(g, ax, ay, anchorZ, ax, ay + 1, anchorZ + 1, P.antlerBone, MAT_ASHLAR);
      if (s === 3 || s === 5) {
        clampBox(g, ax, ay + 1, anchorZ, ax, ay + 4, anchorZ + 1, P.antlerTip, MAT_ASHLAR);
      }
    }
  }
}

function buildAntlerSignSubGrid(P) {
  // Local subgrid: X = 0..14 (gx anchorX+2..anchorX+16), Y = 0..26 (gy anchorY-20..anchorY+6), Z = 0..1
  const sg = new VoxelCraftGrid(15, 27, 2, VOXEL_SIZE);
  // Two iron hanging rings locked cleanly onto the cantilever arm (y = 22..26 -> gy = 50..54)
  sg.box(3, 22, 0, 3, 26, 1, P.ironDark, MAT_IRON);
  sg.box(11, 22, 0, 11, 26, 1, P.ironDark, MAT_IRON);
  // Carved oak signboard plaque (y = 12..22)
  sg.box(1, 13, 0, 13, 21, 1, P.timberWarmFlat, MAT_TIMBER);
  sg.box(0, 12, 0, 14, 13, 1, P.ironDark, MAT_IRON);
  sg.box(0, 21, 0, 14, 22, 1, P.ironDark, MAT_IRON);
  // Brass clasp & sculpted leather hunting boot motif (y = 0..11)
  sg.box(6, 10, 0, 8, 12, 1, P.brassAccent, MAT_BRASS);
  sg.box(5, 3, 0, 8, 9, 1, P.leatherTan, MAT_FABRIC);
  sg.box(5, 1, 0, 12, 4, 1, P.leatherDark, MAT_FABRIC);
  sg.box(4, 0, 0, 12, 1, 1, P.timberDeep, MAT_TIMBER);
  return sg;
}

function stampCrossbarCollars(g, axis, outerVox, uCenter, rodY, widthVox, P, inwardDir = -1) {
  const halfU = Math.max(2, Math.floor(widthVox * 0.5) + 1);
  const collarUs = [-0.4, 0, 0.4].map((t) => Math.round(uCenter + t * widthVox));
  const innerVox = outerVox + inwardDir;
  if (axis === 'x') {
    clampBox(g, uCenter - halfU, rodY, Math.min(outerVox, innerVox), uCenter + halfU, rodY + 1, Math.max(outerVox, innerVox), P.ironDark, MAT_IRON);
    for (const cu of collarUs) {
      g.set(cu, rodY, outerVox, P.brassAccent, MAT_BRASS);
    }
  } else {
    clampBox(g, Math.min(outerVox, innerVox), rodY, uCenter - halfU, Math.max(outerVox, innerVox), rodY + 1, uCenter + halfU, P.ironDark, MAT_IRON);
    for (const cu of collarUs) {
      g.set(outerVox, rodY, cu, P.brassAccent, MAT_BRASS);
    }
  }
}

function attachKineticChild(handle, nodeName, subGrid, rootOcc, pivotGX, pivotGY, pivotGZ, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const pivotWorld = [
    r4((pivotGX - rootOcc.cx) * VOXEL_SIZE),
    r4((pivotGY - rootOcc.minVY) * VOXEL_SIZE),
    r4((pivotGZ - rootOcc.cz) * VOXEL_SIZE),
  ];
  const dx = (ox + subOcc.cx - pivotGX) * VOXEL_SIZE;
  const dy = (oy + subOcc.minVY - pivotGY) * VOXEL_SIZE;
  const dz = (oz + subOcc.cz - pivotGZ) * VOXEL_SIZE;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x += dx;
      buf.bounds.min.y += dy;
      buf.bounds.min.z += dz;
      buf.bounds.max.x += dx;
      buf.bounds.max.y += dy;
      buf.bounds.max.z += dz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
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
  const effectiveCtx = (typeof idArg === 'object' && idArg !== null)
    ? { ...idArg, lodLevel: idArg.lodLevel ?? idArg.lod ?? 0 }
    : { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const resolvedId = typeof idArg === 'string' ? idArg : entryId;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    graniteXY: makeOrthoGranitePainter(0x6f6e68, 'xy', 8, 16),
    graniteZY: makeOrthoGranitePainter(0x6f6e68, 'zy', 8, 16),
    graniteXZ: makeOrthoGranitePainter(0x6f6e68, 'xz', 8, 16),
    graniteDarkXZ: makeOrthoGranitePainter(0x4f4e49, 'xz', 8, 16),
    graniteFlat: 0x6a6963,
    graniteDarkFlat: 0x4f4e49,
    stoneTrim: 0x87847a,
    mortar: 0x3f3e3a,
    keystone: 0x9c9688,
    plasterXY: makeOrthoPlasterPainter(0xd7ccb6, 'xy'),
    plasterZY: makeOrthoPlasterPainter(0xd7ccb6, 'zy'),
    plasterFlat: 0xd4c8b2,
    timberDarkFlat: 0x422e20,
    timberMidFlat: 0x5c3f2a,
    timberWarmFlat: 0x785234,
    louverCedar: 0x8d633f,
    timberDeep: 0x2a1d15,
    shutterBark: 0x563924,
    logEndgrain: 0xcab084,
    floorFlag: makeOrthoGranitePainter(0x615d55, 'xz', 6, 12),
    floorPlank: paint('timber', 0x6f4d32)(6, 6, 6),
    birchWood: 0xc9b084,
    leatherTan: 0xa66f3a,
    leatherSaddle: 0x874c26,
    leatherDark: 0x5d321c,
    hideCream: 0xd8c39b,
    roofSlate: makeSlateRoofPainter(0x424a52),
    roofSlateFlat: 0x404850,
    roofRidge: 0x2f353b,
    ironDark: 0x2d3035,
    brassAccent: 0xb98c3e,
    copperTrim: 0x627c72,
    antlerBone: 0xe2d8c2,
    antlerTip: 0xeae2cc,
    hearthBrickXY: makeOrthoGranitePainter(0x874937, 'xy', 6, 12),
    emberGlow: 0xff8a30,
    warmGlow: 0xffcf78,
    // Strictly <= 0xf0 per RGB channel for clothParts[]
    bannerForest: 0x2e5339,
    bannerRusset: 0x8c3c28,
    hideBannerOchre: 0xb57d3e,
  };

  const { a, b, c, d, grade, plate } = facadePlan;
  const frontWall = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearWall = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftWall = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightWall = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED FOUNDATION (y = 0..grade) & DRY STONE TANNING SOAK VAT
  // =========================================================================
  clampBox(g, a - 4, 0, c - 4, b + 4, 4, d + 4, P.graniteDarkXZ, MAT_STONE);
  clampBox(g, a - 2, 5, c - 2, b + 2, grade, d + 2, P.graniteXZ, MAT_ASHLAR);

  // Front stone portico podium and stepped granite entry stairs (z = d+2..145)
  clampBox(g, 72, 0, d + 2, 136, grade, 137, P.graniteXZ, MAT_ASHLAR);
  clampBox(g, 76, 0, 138, 132, 7, 140, P.graniteDarkXZ, MAT_STONE);
  clampBox(g, 80, 0, 141, 128, 4, 143, P.graniteXZ, MAT_ASHLAR);
  clampBox(g, 82, 0, 144, 126, 2, 145, P.stoneTrim, MAT_ASHLAR);

  // Flanking stone garden plinths beneath front bow windows
  clampBox(g, 20, 0, d + 2, 70, 6, d + 6, P.graniteDarkXZ, MAT_STONE);
  clampBox(g, 138, 0, d + 2, 188, 6, d + 6, P.graniteDarkXZ, MAT_STONE);

  // Rear stone tanning soak-vat apron foundation & DRY CLOSED SHELL VAT (zero static water)
  clampBox(g, 96, 0, 4, 184, grade, c, P.graniteDarkXZ, MAT_STONE);
  g.clearBox(118, 4, 8, 168, 22, 20);
  // Solid watertight granite vat bed at y = 0..3 already exists under clearBox y >= 4
  clampBox(g, 112, 4, 4, 174, 15, 7, P.graniteXY, MAT_ASHLAR);
  clampBox(g, 112, 4, 21, 174, 15, 24, P.graniteXY, MAT_ASHLAR);
  clampBox(g, 112, 4, 4, 117, 15, 24, P.graniteZY, MAT_ASHLAR);
  clampBox(g, 169, 4, 4, 174, 15, 24, P.graniteZY, MAT_ASHLAR);
  clampBox(g, 111, 16, 4, 175, 17, 7, P.stoneTrim, MAT_ASHLAR);
  clampBox(g, 111, 16, 21, 175, 17, 23, P.stoneTrim, MAT_ASHLAR);
  clampBox(g, 111, 16, 4, 117, 17, 23, P.stoneTrim, MAT_ASHLAR);
  clampBox(g, 169, 16, 4, 175, 17, 23, P.stoneTrim, MAT_ASHLAR);

  // Rear left chimney & curing stove foundation pad
  clampBox(g, 38, 0, 11, 66, grade, c, P.graniteDarkXZ, MAT_STONE);

  // =========================================================================
  // 2. MAIN STRUCTURAL SHELL (1F ORTHOGONAL GRANITE + 2F TIMBER-PLASTER LOFT)
  // =========================================================================
  clampBox(g, a, grade, c, b, FLOOR2_Y, c + 4, P.graniteXY, MAT_ASHLAR);
  clampBox(g, a, grade, d - 4, b, FLOOR2_Y, d, P.graniteXY, MAT_ASHLAR);
  clampBox(g, a, grade, c + 5, a + 4, FLOOR2_Y, d - 5, P.graniteZY, MAT_ASHLAR);
  clampBox(g, b - 4, grade, c + 5, b, FLOOR2_Y, d - 5, P.graniteZY, MAT_ASHLAR);

  clampBox(g, a, FLOOR2_Y, c, b, plate, c + 4, P.plasterXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, d - 4, b, plate, d, P.plasterXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, c + 5, a + 4, plate, d - 5, P.plasterZY, MAT_PLASTER);
  clampBox(g, b - 4, FLOOR2_Y, c + 5, b, plate, d - 5, P.plasterZY, MAT_PLASTER);

  // Interior floor finishes
  clampBox(g, a + 5, grade - 1, c + 5, b - 5, grade, d - 5, P.floorFlag, MAT_ASHLAR);
  clampBox(g, a + 5, FLOOR2_Y - 2, c + 5, b - 5, FLOOR2_Y, d - 5, P.floorPlank, MAT_TIMBER);
  for (let jx = a + 12; jx <= b - 12; jx += 18) {
    clampBox(g, jx - 1, FLOOR2_Y - 4, c + 5, jx + 1, FLOOR2_Y - 3, d - 5, P.timberDarkFlat, MAT_TIMBER);
  }

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF, PIERS, RUSTICATION & LOUVERED ATTIC
  // =========================================================================
  for (const [wall, uMin, uMax] of [
    [frontWall, a, b],
    [rearWall, a, b],
    [leftWall, c, d],
    [rightWall, c, d],
  ]) {
    wall(uMin, grade, 1, uMax, grade + 2, 3, P.stoneTrim, MAT_ASHLAR);
    wall(uMin, grade + 5, 1, uMax, grade + 7, 2, P.graniteDarkFlat, MAT_STONE);
    wall(uMin, grade + 11, 1, uMax, grade + 13, 2, P.stoneTrim, MAT_ASHLAR);

    wall(uMin - 1, FLOOR2_Y - 3, 1, uMax + 1, FLOOR2_Y - 2, 2, P.stoneTrim, MAT_ASHLAR);
    wall(uMin - 2, FLOOR2_Y - 1, 1, uMax + 2, FLOOR2_Y + 2, 4, P.timberDarkFlat, MAT_TIMBER);
    for (let u = uMin + 6; u <= uMax - 6; u += 16) {
      wall(u - 1, FLOOR2_Y - 6, 1, u + 1, FLOOR2_Y - 2, 3, P.timberMidFlat, MAT_TIMBER);
    }

    wall(uMin - 2, plate - 3, 1, uMax + 2, plate, 4, P.timberDarkFlat, MAT_TIMBER);
    for (let u = uMin + 6; u <= uMax - 6; u += 14) {
      wall(u - 1, plate - 7, 1, u + 1, plate - 4, 3, P.timberMidFlat, MAT_TIMBER);
    }

    for (const cu of [uMin, uMax]) {
      const s = cu === uMin ? 1 : -1;
      for (let qy = grade + 2; qy < FLOOR2_Y - 6; qy += 8) {
        wall(cu, qy, 1, cu + s * 6, qy + 3, 3, P.stoneTrim, MAT_ASHLAR);
        wall(cu, qy + 4, 1, cu + s * 4, qy + 7, 2, P.graniteFlat, MAT_ASHLAR);
      }
      wall(cu, FLOOR2_Y + 2, 1, cu + s * 4, plate - 3, 3, P.timberDarkFlat, MAT_TIMBER);
    }
  }

  // --- FRONT FACADE (South, z = d = 122) ---
  steppedPier(frontWall, { center: 79, base: grade, spring: 46, half: 4, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(frontWall, { center: 129, base: grade, spring: 46, half: 4, stone: P.graniteFlat, trim: P.stoneTrim });

  const porticoWall = semanticWallFrame(g, 'front', 134, MAT_ASHLAR);
  steppedPier(porticoWall, { center: 79, base: grade, spring: 44, half: 4, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(porticoWall, { center: 129, base: grade, spring: 44, half: 4, stone: P.graniteFlat, trim: P.stoneTrim });
  archRing(porticoWall, {
    center: 104,
    spring: 40,
    radius: 20,
    thickness: 5,
    depth: 5,
    stone: P.graniteFlat,
    joint: P.mortar,
    key: P.keystone,
  });
  clampBox(g, 74, 46, 130, 134, 62, 135, P.graniteXY, MAT_ASHLAR);
  for (let dx = -19; dx <= 19; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, 19 * 19 - dx * dx)));
    g.clearBox(104 + dx, 11, 116, 104 + dx, 40 + hArc, 138);
  }
  clampBox(g, 72, 60, d, 136, 63, 138, P.timberDarkFlat, MAT_TIMBER);
  for (let step = 0; step < 5; step += 1) {
    clampBox(g, 72 + step * 2, 64 + step, d, 136 - step * 2, 64 + step, 139 - step * 2, P.roofSlate, MAT_TILE);
  }
  clampBox(g, 75, 48, d + 1, 82, 60, 132, P.graniteZY, MAT_ASHLAR);
  clampBox(g, 126, 48, d + 1, 133, 60, 132, P.graniteZY, MAT_ASHLAR);

  archRing(frontWall, {
    center: 104,
    spring: 41,
    radius: 20,
    thickness: 4,
    depth: 4,
    stone: P.graniteFlat,
    joint: P.mortar,
    key: P.keystone,
  });

  // Flanking front recessed shopfront bow windows
  addShopBowWindow(g, frontWall, 'front', d, 46, 22, 17, 29, P, glassSpecs);
  addShopBowWindow(g, frontWall, 'front', d, 162, 22, 17, 29, P, glassSpecs);

  steppedPier(frontWall, { center: 24, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(frontWall, { center: 68, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(frontWall, { center: 140, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(frontWall, { center: 184, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });

  // Front 2F: Deeply louvered hide-drying bays flanking central hoist loft door
  addLouverBay(g, frontWall, 'front', d, 28, 74, 68, 95, P);
  addLouverBay(g, frontWall, 'front', d, 134, 180, 68, 95, P);

  // Central 2F hoist loft double-door opening (x = 92..115, y = 64..95)
  g.clearBox(92, 64, d - 5, 115, 95, d + 4);
  frontWall(89, 63, -1, 91, 96, 3, P.timberDarkFlat, MAT_TIMBER);
  frontWall(116, 63, -1, 118, 96, 3, P.timberDarkFlat, MAT_TIMBER);
  frontWall(87, 96, -1, 120, 99, 4, P.timberDarkFlat, MAT_TIMBER);
  frontWall(79, 65, 1, 88, 94, 2, P.shutterBark, MAT_TIMBER);
  frontWall(119, 65, 1, 128, 94, 2, P.shutterBark, MAT_TIMBER);
  for (const hy of [70, 88]) {
    frontWall(79, hy, 2, 89, hy + 1, 3, P.ironDark, MAT_IRON);
    frontWall(118, hy, 2, 128, hy + 1, 3, P.ironDark, MAT_IRON);
  }
  clampBox(g, 102, 100, d - 2, 106, 103, d + 16, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 103, 94, d + 12, 105, 99, d + 14, P.ironDark, MAT_IRON);
  clampBox(g, 104, 80, d + 13, 104, 94, d + 13, P.hideCream, MAT_FABRIC);
  addHangingLantern(g, 79, 59, 136, P.ironDark, P.brassAccent, P.warmGlow);
  addHangingLantern(g, 129, 59, 136, P.ironDark, P.brassAccent, P.warmGlow);

  // Forged-iron antler bracket on root grid (sign plaque + boot attached as separable kinetic child)
  addAntlerBracketRoot(g, b + 1, 48, d - 2, P);

  // --- REAR FACADE (North, z = c = 24) ---
  for (const px of [24, 68, 106, 148, 184]) {
    steppedPier(rearWall, { center: px, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
  }
  g.clearBox(76, 11, c - 4, 99, 52, c + 6);
  rearWall(73, 11, -1, 75, 53, 3, P.stoneTrim, MAT_ASHLAR);
  rearWall(100, 11, -1, 102, 53, 3, P.stoneTrim, MAT_ASHLAR);
  archRing(rearWall, {
    center: 88,
    spring: 44,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: P.graniteFlat,
    joint: P.mortar,
    key: P.keystone,
  });

  addSideWindowBay(g, rearWall, 'rear', c, 128, 28, 10, 22, P, glassSpecs);
  addSideWindowBay(g, rearWall, 'rear', c, 166, 28, 9, 22, P, glassSpecs);

  addLouverBay(g, rearWall, 'rear', c, 28, 62, 68, 95, P);
  addLouverBay(g, rearWall, 'rear', c, 76, 132, 68, 95, P);
  addLouverBay(g, rearWall, 'rear', c, 142, 180, 68, 95, P);

  // Rear timber lean-to shelter roof over dry stone tanning soak vat
  for (const sx of [108, 142, 178]) {
    clampBox(g, sx - 2, 16, 4, sx + 2, 42, 8, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, sx - 3, 10, 3, sx + 3, 16, 9, P.stoneTrim, MAT_ASHLAR);
    for (let k = 0; k < 6; k += 1) {
      clampBox(g, sx - 1, 35 + k, 8 + k, sx + 1, 36 + k, 9 + k, P.timberMidFlat, MAT_TIMBER);
    }
  }
  clampBox(g, 105, 42, 4, 181, 45, 8, P.timberDarkFlat, MAT_TIMBER);
  for (let z = 3; z <= c; z += 1) {
    const ry = 44 + Math.round(((z - 3) / (c - 3)) * 12);
    clampBox(g, 104, ry, z, 182, ry + 2, z, P.roofSlate, MAT_TILE);
  }
  clampBox(g, 102, 11, 10, 109, 24, 18, P.timberWarmFlat, MAT_TIMBER);
  clampBox(g, 102, 14, 10, 109, 15, 18, P.ironDark, MAT_IRON);
  clampBox(g, 102, 21, 10, 109, 22, 18, P.ironDark, MAT_IRON);

  // Rear curing stove chimney stack (hollow vertical flue channel x=50..54, z=16..20, y=16..146)
  clampBox(g, 44, 0, 12, 60, 62, 24, P.graniteXY, MAT_ASHLAR);
  clampBox(g, 45, 63, 13, 59, 104, 23, P.hearthBrickXY, MAT_TILE);
  clampBox(g, 46, 105, 13, 58, 142, 23, P.hearthBrickXY, MAT_TILE);
  clampBox(g, 44, 102, 12, 60, 104, 24, P.stoneTrim, MAT_ASHLAR);
  clampBox(g, 45, 141, 12, 59, 144, 24, P.stoneTrim, MAT_ASHLAR);
  clampBox(g, 46, 145, 13, 58, 146, 23, P.graniteDarkFlat, MAT_STONE);
  g.clearBox(50, 16, 16, 54, 148, 20);
  for (const cx of [47, 57]) {
    for (const cz of [14, 22]) {
      clampBox(g, cx, 146, cz, cx, 149, cz, P.ironDark, MAT_IRON);
    }
  }
  clampBox(g, 46, 150, 13, 58, 151, 23, P.ironDark, MAT_IRON);

  // --- LEFT (West) & RIGHT (East) FACADES ---
  for (const [wall, face, plane] of [
    [leftWall, 'left', a],
    [rightWall, 'right', b],
  ]) {
    for (const pz of [30, 73, 116]) {
      steppedPier(wall, { center: pz, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
    }
    addSideWindowBay(g, wall, face, plane, 51, 24, 11, 24, P, glassSpecs);
    addSideWindowBay(g, wall, face, plane, 95, 24, 11, 24, P, glassSpecs);

    addLouverBay(g, wall, face, plane, 31, 68, 68, 95, P);
    addLouverBay(g, wall, face, plane, 78, 115, 68, 95, P);
    wall(71, FLOOR2_Y + 2, 1, 75, plate - 3, 3, P.timberDarkFlat, MAT_TIMBER);

    // Exterior hide-drying rack beam projecting from side wall under 2F eaves
    wall(34, 96, 3, 112, 98, 5, P.timberWarmFlat, MAT_TIMBER);
    for (const bz of [38, 73, 108]) {
      wall(bz - 1, 90, 1, bz + 1, 96, 4, P.timberDarkFlat, MAT_TIMBER);
    }
  }

  // Timber firewood lean-to rack stacked against west ground wall with cut endgrain log faces
  clampBox(g, 11, 0, 66, 17, 6, 80, P.graniteDarkXZ, MAT_STONE);
  clampBox(g, 12, 7, 68, 17, 18, 78, P.timberWarmFlat, MAT_TIMBER);
  for (let fy = 8; fy <= 16; fy += 4) {
    for (let fz = 69; fz <= 76; fz += 4) {
      clampBox(g, 11, fy, fz, 11, fy + 2, fz + 2, P.logEndgrain, MAT_ENDGRAIN);
    }
  }
  clampBox(g, 11, 19, 66, 17, 21, 80, P.roofSlateFlat, MAT_TILE);

  // =========================================================================
  // 4. TRUE TWO-STORY WALKABLE INTERIOR WITH EVEN-ALIGNED L-STAIRCASE
  // =========================================================================
  for (const bx of [54, 70, 152, 172]) {
    clampBox(g, bx - 6, 11, 108, bx + 6, 15, 114, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 5, 16, 110, bx - 4, 38, 112, P.birchWood, MAT_TIMBER);
    clampBox(g, bx + 4, 16, 110, bx + 5, 38, 112, P.birchWood, MAT_TIMBER);
    for (const ry of [22, 30, 37]) {
      clampBox(g, bx - 5, ry, 110, bx + 5, ry + 1, 112, P.birchWood, MAT_TIMBER);
    }
    clampBox(g, bx - 3, 24, 111, bx + 3, 25, 111, P.leatherSaddle, MAT_FABRIC);
    clampBox(g, bx - 3, 32, 111, bx + 3, 33, 111, P.leatherTan, MAT_FABRIC);
  }

  clampBox(g, 138, 11, 70, 176, 25, 80, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 136, 26, 69, 178, 28, 81, P.timberWarmFlat, MAT_TIMBER);
  clampBox(g, 150, 29, 73, 164, 34, 77, P.leatherSaddle, MAT_FABRIC);
  clampBox(g, 154, 35, 74, 160, 36, 76, P.brassAccent, MAT_BRASS);

  clampBox(g, 42, 11, 25, 62, 32, 38, P.hearthBrickXY, MAT_TILE);
  g.clearBox(46, 14, 29, 58, 26, 39);
  clampBox(g, 47, 13, 30, 57, 15, 36, P.emberGlow, MAT_LAMP);
  clampBox(g, 44, 33, 25, 60, 44, 34, P.graniteXY, MAT_ASHLAR);
  g.clearBox(50, 16, 16, 54, 48, 28);

  clampBox(g, 118, 11, 34, 168, 24, 46, P.timberWarmFlat, MAT_TIMBER);
  clampBox(g, 122, 25, 36, 142, 27, 44, P.leatherTan, MAT_FABRIC);
  clampBox(g, 146, 25, 36, 162, 27, 44, P.hideCream, MAT_FABRIC);

  // Even-aligned 2-flight L-shaped solid timber staircase (FLOOR1_Y=10 -> FLOOR2_Y=62)
  const midY = 34;
  for (let s = 0; s < 12; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2;
    const sz1 = 103 - s * 4;
    const sz0 = sz1 - 3;
    clampBox(g, 24, FLOOR1_Y + 1, sz0, 39, syTop, sz1, P.timberMidFlat, MAT_TIMBER);
    clampBox(g, 24, syTop - 1, sz0, 39, syTop, sz1, P.timberWarmFlat, MAT_TIMBER);
    g.clearBox(24, syTop + 1, sz0, 39, Math.min(PLATE_Y - 1, syTop + 46), sz1);
  }
  g.clearBox(24, FLOOR1_Y + 1, 104, 46, FLOOR2_Y - 3, 116);

  clampBox(g, 24, FLOOR1_Y + 1, 40, 41, midY, 55, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 24, midY - 1, 40, 41, midY, 55, P.timberWarmFlat, MAT_TIMBER);
  g.clearBox(24, midY + 1, 40, 41, PLATE_Y - 1, 55);

  for (let s = 0; s < 14; s += 1) {
    const syTop = midY + (s + 1) * 2;
    const sx0 = 42 + s * 4;
    const sx1 = sx0 + 3;
    clampBox(g, sx0, FLOOR1_Y + 1, 40, sx1, syTop, 55, P.timberMidFlat, MAT_TIMBER);
    clampBox(g, sx0, syTop - 1, 40, sx1, syTop, 55, P.timberWarmFlat, MAT_TIMBER);
    g.clearBox(sx0, syTop + 1, 40, sx1, PLATE_Y - 1, 55);
  }
  g.clearBox(98, FLOOR2_Y + 1, 38, 126, PLATE_Y - 1, 62);

  clampBox(g, 40, FLOOR2_Y + 1, 56, 41, FLOOR2_Y + 11, 86, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 40, FLOOR2_Y + 12, 56, 41, FLOOR2_Y + 12, 86, P.timberWarmFlat, MAT_TIMBER);
  clampBox(g, 40, FLOOR2_Y + 1, 56, 93, FLOOR2_Y + 11, 57, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 40, FLOOR2_Y + 12, 56, 93, FLOOR2_Y + 12, 57, P.timberWarmFlat, MAT_TIMBER);

  // 2F louvered hide-drying loft curing racks
  for (const [rx, rz0, rz1] of [
    [68, 66, 98],
    [104, 68, 98],
    [142, 44, 98],
    [166, 44, 98],
  ]) {
    clampBox(g, rx - 1, FLOOR2_Y + 1, rz0, rx + 1, FLOOR2_Y + 32, rz0 + 2, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx - 1, FLOOR2_Y + 1, rz1 - 2, rx + 1, FLOOR2_Y + 32, rz1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx - 1, FLOOR2_Y + 29, rz0, rx + 1, FLOOR2_Y + 31, rz1, P.timberWarmFlat, MAT_TIMBER);
    clampBox(g, rx, FLOOR2_Y + 14, rz0 + 6, rx, FLOOR2_Y + 28, Math.min(rz1 - 6, rz0 + 22), P.leatherTan, MAT_FABRIC);
    if (rz1 - rz0 > 40) {
      clampBox(g, rx, FLOOR2_Y + 14, rz0 + 28, rx, FLOOR2_Y + 28, rz1 - 8, P.hideCream, MAT_FABRIC);
    }
  }

  // =========================================================================
  // 5. STEEP GABLE SLATE ROOF WITH PROJECTING HIDE-CURING EAVES & FRONT DORMER
  // =========================================================================
  const roofCz = Math.round((c + d) * 0.5); // 73
  const halfSpanZ = roofCz - c; // 49
  const roofRise = 40;
  const overX = 10;
  const overZ = 11;

  for (let z = c; z <= d; z += 1) {
    const dist = Math.abs(z - roofCz);
    const h = plate + Math.round(roofRise * Math.max(0, 1 - dist / halfSpanZ));
    if (h > plate + 1) {
      clampBox(g, a, plate, z, a + 4, h, z, P.plasterZY, MAT_PLASTER);
      clampBox(g, b - 4, plate, z, b, h, z, P.plasterZY, MAT_PLASTER);
      if (Math.abs(z - roofCz) <= 2) {
        clampBox(g, a - 1, plate, z, a + 1, h, z, P.timberDarkFlat, MAT_TIMBER);
        clampBox(g, b - 1, plate, z, b + 1, h, z, P.timberDarkFlat, MAT_TIMBER);
      }
    }
  }
  for (const [wall, face, plane] of [
    [leftWall, 'left', a],
    [rightWall, 'right', b],
  ]) {
    wall(roofCz - 26, plate + 14, 1, roofCz + 26, plate + 16, 3, P.timberDarkFlat, MAT_TIMBER);
    addLouverBay(g, wall, face, plane, roofCz - 12, roofCz + 12, plate + 17, plate + 30, P);
  }

  for (let z = c - overZ; z <= d + overZ; z += 1) {
    const dist = Math.abs(z - roofCz);
    const t = dist / halfSpanZ;
    const h = plate + 1 + Math.round(roofRise * (1 - t));
    const ridgeKick = t > 0.92 ? Math.round((t - 0.92) * 14) : 0;
    const roofY = Math.max(plate - 7, h + ridgeKick);
    const courseStep = Math.floor(dist) % 5 === 0 ? 1 : 0;
    clampBox(g, a - overX, roofY - 2, z, b + overX, roofY + courseStep, z, P.roofSlate, MAT_TILE);
  }

  for (let rx = a - 6; rx <= b + 6; rx += 8) {
    clampBox(g, rx, plate - 6, d + 2, rx + 1, plate - 3, d + overZ - 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx, plate - 6, c - overZ + 1, rx + 1, plate - 3, c - 2, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let z = c - overZ; z <= d + overZ; z += 1) {
    const dist = Math.abs(z - roofCz);
    const roofY = Math.max(plate - 7, plate + 1 + Math.round(roofRise * (1 - dist / halfSpanZ)));
    clampBox(g, a - overX, roofY - 4, z, a - overX + 2, roofY + 1, z, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, b + overX - 2, roofY - 4, z, b + overX, roofY + 1, z, P.timberDarkFlat, MAT_TIMBER);
  }

  const dormCx = 104;
  const dormHalf = 24;
  for (let x = dormCx - dormHalf; x <= dormCx + dormHalf; x += 1) {
    const dx = Math.abs(x - dormCx);
    const dh = plate + 2 + Math.round(24 * (1 - dx / dormHalf));
    clampBox(g, x, dh - 2, roofCz + 6, x, dh + 1, d + 10, P.roofSlate, MAT_TILE);
    if (dx < dormHalf - 2 && dh > plate + 1) {
      clampBox(g, x, plate, d - 3, x, dh - 2, d, P.plasterXY, MAT_PLASTER);
    }
  }
  clampBox(g, dormCx - 1, plate + 18, d + 8, dormCx + 1, plate + 30, d + 10, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, dormCx, plate + 29, d + 9, dormCx, plate + 33, d + 9, P.brassAccent, MAT_BRASS);

  clampBox(g, a - overX - 1, 142, roofCz - 2, b + overX + 1, 145, roofCz + 2, P.roofRidge, MAT_METAL);
  clampBox(g, a - overX, 145, roofCz - 1, b + overX, 146, roofCz + 1, P.copperTrim, MAT_BRASS);
  for (const fx of [a - overX + 2, b + overX - 2]) {
    clampBox(g, fx, 145, roofCz, fx, 149, roofCz, P.ironDark, MAT_IRON);
    clampBox(g, fx - 1, 147, roofCz, fx + 1, 147, roofCz, P.brassAccent, MAT_BRASS);
  }

  // Re-assert clear main portal, hollow chimney flue, and clean dry stone soak-vat cavity
  g.clearBox(85, 11, 116, 123, 59, 138);
  g.clearBox(50, 16, 16, 54, 148, 20);
  g.clearBox(118, 4, 8, 168, 32, 20);

  // =========================================================================
  // 6. CURED HIDE DRAPES & GUILD SHOP PENNANTS (`clothParts`, 0.00-vox pin collars)
  // =========================================================================
  // 2 front guild banners mounted cleanly proud of solid portico piers (x = 79 and 129, z = 139, strictly below lanterns)
  for (const [bx, tint] of [[79, P.bannerForest], [129, P.bannerRusset]]) {
    const wM = 0.50;
    const hM = 1.25;
    clampBox(g, bx - 4, 43, 134, bx + 4, 44, 139, P.ironDark, MAT_IRON);
    stampCrossbarCollars(g, 'x', 139, bx, 43, 8, P, -1);
    clothSpecs.push({
      pos: [bx + 0.5, 43.5 - (hM * 0.5) / VOXEL_SIZE, 139.5],
      size: [wM, hM],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.045,
    });
  }
  // 8 cured leather hides hanging from west/east exterior timber drying rack beams with brass clamp collars
  for (const [idx, hz] of [48, 62, 86, 100].entries()) {
    const wM = 0.625;
    const hM = 1.00;
    stampCrossbarCollars(g, 'z', a - 6, hz, 96, 10, P, 1);
    clothSpecs.push({
      pos: [a - 5.5, 96.5 - (hM * 0.5) / VOXEL_SIZE, hz + 0.5],
      size: [wM, hM],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: idx % 2 === 0 ? P.hideBannerOchre : P.leatherSaddle,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.045,
    });
    stampCrossbarCollars(g, 'z', b + 6, hz, 96, 10, P, -1);
    clothSpecs.push({
      pos: [b + 6.5, 96.5 - (hM * 0.5) / VOXEL_SIZE, hz + 0.5],
      size: [wM, hM],
      rotation: [0, Math.PI * 0.5, 0],
      tint: idx % 2 === 0 ? P.leatherTan : P.hideCream,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.045,
    });
  }
  // 2 cured hides hanging from solid front exterior timber drying racks under front eaves
  for (const [hx, tint] of [[46, P.hideBannerOchre], [162, P.leatherSaddle]]) {
    const wM = 0.75;
    const hM = 0.9375;
    clampBox(g, hx - 7, 96, d + 1, hx + 7, 98, d + 5, P.timberWarmFlat, MAT_TIMBER);
    stampCrossbarCollars(g, 'x', d + 6, hx, 96, 12, P, -1);
    clothSpecs.push({
      pos: [hx + 0.5, 96.5 - (hM * 0.5) / VOXEL_SIZE, d + 6.5],
      size: [wM, hM],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.04,
    });
  }

  // =========================================================================
  // 7. POST-SCULPT OCCUPIED BOUNDS & EXACT WORLD-SPACE MAPPING
  // =========================================================================
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VOXEL_SIZE),
      r4((y - occ.minVY) * VOXEL_SIZE),
      r4((z - occ.cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        rotation: Object.freeze([0, r4(rotY), 0]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.79),
      }),
    ),
  );

  const h = finish(resolvedId, g, effectiveCtx, {
    interiorMode: 'procedural',
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  // Attach separable kinetic antler-and-boot hanging sign pivoted at cantilever arm (b + 10, 52, d - 1.5)
  attachKineticChild(
    h,
    SIGN_NODE,
    buildAntlerSignSubGrid(P),
    occ,
    b + 10.0,
    52.0,
    d - 1.5,
    [b + 3, 28, d - 2],
    effectiveCtx,
  );

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.roomKit = roomKit;
  h.kineticParts = kineticParts;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.75, 9.5, 9], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.964, 0.625, 0], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-2.542, 0.625, 0], yaw: 0, sizeM: [1.0, 3.875, 3.5], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.964, 0.625, 0], yaw: 0, sizeM: [1.0, 3.875, 3.5], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 1.0, points: [[0, 0, -1.14], [0, 3.25, 1.14]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_huntgear_showroom', floorId: 0, kind: 'shop', x: -2.542, z: 0, hx: 2.733, hz: 3.4, floorY: 0.625, ceiling: 3.125 },
        { roomId: 'ground_tannery_workroom', floorId: 0, kind: 'workshop', x: 2.753, z: 0, hx: 2.522, hz: 3.4, floorY: 0.625, ceiling: 3.125 },
        { roomId: 'second_hide_drying_loft', floorId: 1, kind: 'loft', x: 0, z: 0, hx: 5.0, hz: 3.4, floorY: 3.875, ceiling: 2.5 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0_0_1', kind: 'doorway', from: 'ground_huntgear_showroom', to: 'ground_tannery_workroom', points: [[-0.9022, 0.625, 0], [1.2398, 0.625, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'ground_huntgear_showroom', to: 'second_hide_drying_loft' },
      ],
      targets: [
        { id: 'target_ground_huntgear_showroom', kind: 'room', at: [-2.542, 0.625, 0] },
        { id: 'target_ground_tannery_workroom', kind: 'room', at: [2.753, 0.625, 0] },
        { id: 'target_second_hide_drying_loft', kind: 'room', at: [0, 3.875, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_huntgear_showroom' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 1.0, points: [[0, 0, -1.14], [0, 3.25, 1.14]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_huntgear_showroom', floorId: 0, kind: 'shop', x: -2.964, z: 0, hx: 2.311, hz: 3.4, floorY: 0.625, ceiling: 3.125 },
        { roomId: 'ground_tannery_workroom', floorId: 0, kind: 'workshop', x: 2.331, z: 0, hx: 2.944, hz: 3.4, floorY: 0.625, ceiling: 3.125 },
        { roomId: 'second_hide_drying_loft', floorId: 1, kind: 'loft', x: 0, z: 0, hx: 5.0, hz: 3.4, floorY: 3.875, ceiling: 2.5 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0_0_1', kind: 'doorway', from: 'ground_huntgear_showroom', to: 'ground_tannery_workroom', points: [[-1.5774, 0.625, 0], [0.5646, 0.625, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'ground_huntgear_showroom', to: 'second_hide_drying_loft' },
      ],
      targets: [
        { id: 'target_ground_huntgear_showroom', kind: 'room', at: [-2.964, 0.625, 0] },
        { id: 'target_ground_tannery_workroom', kind: 'room', at: [2.331, 0.625, 0] },
        { id: 'target_second_hide_drying_loft', kind: 'room', at: [0, 3.875, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_huntgear_showroom' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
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
  ASSET_ID,
  ASSET_META,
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
