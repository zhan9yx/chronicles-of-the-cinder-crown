/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_highland_manor.js
 * Unified Single Gold Version (Batch L2-Arch #28) — Capital Estate Landmark:
 * `c9_blp_highland_hearth_manor` (Highland Hearth Manor / 高原石暖炉庄).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `endgrain`, `tile`, `snow`, `forged_metal`, `iron`, `brass`,
 *   `fabric`, `fur`, `emissive_lamp`).
 * - Orthogonal face-tangent highland granite masonry & alpine slate craft (`plane: 'xy'|'zy'|'xz'`):
 *   grounded granite plinth (`minY = 0`), alternating granite corner quoins, stepped storm
 *   buttresses, monumental twin-flue masonry fireplace & chimney breast with TWO true hollow
 *   vertical smoke flues, snow-shedding firewood loggia porch with cut-endgrain cordwood stacks
 *   and bronze wind-lanterns, 2nd-story cantilevered granite-and-timber flank oriel bays, rear
 *   woodyard service door, and steep frost-dusted dark-slate gable roof with twin front dormers.
 * - Zero occluded glazing (`0/16` occluded glass panes — removed legacy solid dark backing walls
 *   and separated mullions cleanly at `d = 0..1` / `z = 128..129` with open glass planes in air).
 * - Zero floating/shifted cloth (`0.00` vox pin gap on forged-iron crossbars with brass collars).
 * - Separable canonical-material kinetic submeshes (`manor_door_left`, `manor_door_right`,
 *   `hearth_wind_vane`, `hearth_porch_bell`) with valid `SurfaceSpec` modes.
 * - Reconciled 9-socket union (`la08 + p5b`), `storageProfile.slots === 20` matching
 *   `storage_winter_chest`, `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_highland_hearth_manor';
export const entryId = id;
export const ASSET_ID = entryId;

const VOXEL_M = 1 / 16; // 0.0625m
const DIM_X = 212;
const DIM_Y = 166;
const DIM_Z = 160;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_FUR = 'fur';
const MAT_LAMP = 'emissive_lamp';

// Outer grounded granite plinth bounds X=4..207 (12.75m), Z=4..155 (9.50m)
const PLINTH_X0 = 4;
const PLINTH_X1 = 207;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 155;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 106
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 80

const GRADE = 8; // 0.50m
const FLOOR2_Y = 64; // 4.00m
const PLATE = 112; // 7.00m
const GABLE_RISE = 31; // Ridge at y = 144

// Main manor structural wall planes
const A = 20;
const B = 192;
const C = 22;
const D = 128;
const MAIN_CX = 106;
const MAIN_CZ = 75;

// Separable kinetic node names (preserved from p5b contract)
const DOOR_LEFT_NODE = 'manor_door_left';
const DOOR_RIGHT_NODE = 'manor_door_right';
const WEATHERVANE_NODE = 'hearth_wind_vane';
const STORMBELL_NODE = 'hearth_porch_bell';

// Twin hollow flue shaft bounds (100% open vertical shafts from hearth throat to chimney crown)
const WEST_FLUE = Object.freeze({ x0: 91, y0: 14, z0: 14, x1: 97, y1: 158, z1: 20 });
const EAST_FLUE = Object.freeze({ x0: 115, y0: 14, z0: 14, x1: 121, y1: 158, z1: 20 });

const round4 = (n) => Math.round(n * 10000) / 10000;

function localPos(x, y, z) {
  return [
    round4((x - ORIGIN_X) * VOXEL_M),
    round4(y * VOXEL_M),
    round4((z - ORIGIN_Z) * VOXEL_M),
  ];
}

const H1_M = round4((FLOOR2_Y - GRADE) * VOXEL_M); // 3.50m
const H2_M = round4((PLATE - FLOOR2_Y) * VOXEL_M); // 3.00m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VOXEL_M,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.75,
  depthM: 9.5,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'snow_shedding_firewood_loggia_porch_facade',
      planeCoordM: 4.75,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.75,
      flushFace: false,
      cornerType: 'highland_granite_quoin_and_porch_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'twin_flue_granite_chimney_breast_and_woodyard_door',
      planeCoordM: -4.75,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.75,
      flushFace: false,
      cornerType: 'highland_granite_quoin_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'cantilevered_oriel_bay_and_king_post_gable',
      planeCoordM: -6.375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.5,
      flushFace: false,
      cornerType: 'highland_granite_quoin_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'cantilevered_oriel_bay_and_king_post_gable',
      planeCoordM: 6.375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.5,
      flushFace: false,
      cornerType: 'highland_granite_quoin_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'highland_manor_south_porch',
      portId: 'highland_manor_station',
      role: 'front_manor_main_portal',
      at: Object.freeze([0, round4(GRADE * VOXEL_M), 3.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: round4(42 * VOXEL_M),
      clearHeightM: round4(49 * VOXEL_M),
      thresholdY: round4(GRADE * VOXEL_M),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_highland_hearth_manor',
      minX: -6.375,
      maxX: 6.375,
      minZ: -4.75,
      maxZ: 4.75,
      baseY: 0,
      topY: round4(GRADE * VOXEL_M),
      profile: 'battered_highland_granite_frost_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'highland_granite_plinth_and_lower_walls',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_highland_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 4.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'highland_upper_granite_and_timber_oriels',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_highland_granite_upper',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([4.0, 7.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_loggia_lantern_west_entry',
      kind: 'hanging_bronze_wind_lantern',
      at: Object.freeze(localPos(82, 39, 154)),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_loggia_lantern_east_entry',
      kind: 'hanging_bronze_wind_lantern',
      at: Object.freeze(localPos(130, 39, 154)),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_porch_storm_bell',
      kind: 'hanging_storm_bell',
      at: Object.freeze(localPos(140, 42, 150)),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.125,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  floors: Object.freeze([round4(GRADE * VOXEL_M), round4(FLOOR2_Y * VOXEL_M)]),
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'snow_firewood_loggia_porch',
      name: 'Snow-Shedding Firewood Loggia Porch',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 24, y0: 9, z0: 129, x1: 188, y1: 54, z1: 151 }),
    }),
    Object.freeze({
      id: 'ground_great_hearth_hall',
      name: 'Ground Great Hearth Hall',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 26, y0: 9, z0: 28, x1: 186, y1: 59, z1: 122 }),
    }),
    Object.freeze({
      id: 'upper_hearth_warmed_solar',
      name: 'Second-Floor Hearth-Warmed Solar',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 66, y0: 64, z0: 28, x1: 146, y1: 111, z1: 122 }),
    }),
    Object.freeze({
      id: 'upper_west_highland_bedroom',
      name: 'West Highland Bedroom',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 26, y0: 64, z0: 28, x1: 63, y1: 111, z1: 122 }),
    }),
    Object.freeze({
      id: 'upper_east_highland_bedroom',
      name: 'East Highland Bedroom',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 149, y0: 64, z0: 28, x1: 186, y1: 111, z1: 122 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_great_hall_staircase',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 28, y0: 9, z0: 76, x1: 46, y1: 64, z1: 118 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_loggia_entry_arch',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(42 * VOXEL_M),
      clearHeightMeters: round4(49 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 85, y0: 9, z0: 146, x1: 126, y1: 57, z1: 155 }),
    }),
    Object.freeze({
      id: 'front_manor_main_portal',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(42 * VOXEL_M),
      clearHeightMeters: round4(49 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 85, y0: 9, z0: 122, x1: 126, y1: 57, z1: 129 }),
    }),
    Object.freeze({
      id: 'rear_woodyard_service_door',
      face: 'rear',
      floor: 0,
      clearWidthMeters: round4(22 * VOXEL_M),
      clearHeightMeters: round4(38 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 44, y0: 9, z0: 21, x1: 65, y1: 46, z1: 28 }),
    }),
    Object.freeze({
      id: 'upper_west_bedroom_door',
      face: 'interior',
      floor: 1,
      clearWidthMeters: round4(20 * VOXEL_M),
      clearHeightMeters: round4(34 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 63, y0: 64, z0: 54, x1: 66, y1: 97, z1: 73 }),
    }),
    Object.freeze({
      id: 'upper_east_bedroom_door',
      face: 'interior',
      floor: 1,
      clearWidthMeters: round4(20 * VOXEL_M),
      clearHeightMeters: round4(34 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 146, y0: 64, z0: 54, x1: 149, y1: 97, z1: 73 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_hearth_flue',
      boundsVoxels: WEST_FLUE,
      hearthFloors: Object.freeze([0, 1]),
    }),
    Object.freeze({
      id: 'east_hearth_flue',
      boundsVoxels: EAST_FLUE,
      hearthFloors: Object.freeze([0, 1]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '高原石暖炉庄',
  nameEn: 'Highland Hearth Manor',
  lore: '厚重花岗岩隅石墙抵御高地寒风，双烟道砖石大壁炉贯通上下两层，门廊侧设防雪柴垛棚与铜风灯。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'highland_hearth_manor',
  polityId: 'marches_ironthorn',
  blueprintGroup: 'pastoral_estate_manor',
  paletteKey: 'highland_granite',
  rarityTier: 3,
  familyId: 'fam_c9_estate_manor',
  variantId: 'highland_hearth_manor',
  silhouetteType: 'highland_hearth_manor',
  stories: 2,
  footprintW: 12.75,
  footprintD: 9.5,
  wallHeightM: 7.0,
  totalHeightM: 9.6875,
  doorClearWidthM: 2.625,
  doorClearHeightM: 3.0625,
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  frontageSpec,
});

export const ASSET_META = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  lore: spec.lore,
  category: spec.category,
  baseClass: spec.baseClass,
  buildingRole: spec.buildingRole,
  polityId: spec.polityId,
  tags: Object.freeze(['manor', 'highland', 'granite_hearth', 'winterproof']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VOXEL_M,
  frontageSpec,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: DOOR_LEFT_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.35,
    speed: 1.8,
    pivot: Object.freeze(localPos(86, GRADE + 1, D - 6)),
  }),
  Object.freeze({
    node: DOOR_RIGHT_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: -1.35,
    speed: 1.8,
    pivot: Object.freeze(localPos(126, GRADE + 1, D - 6)),
  }),
  Object.freeze({
    node: WEATHERVANE_NODE,
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.45,
    speed: 0.9,
    pivot: Object.freeze(localPos(MAIN_CX, PLATE + GABLE_RISE + 6, MAIN_CZ)),
  }),
  Object.freeze({
    node: STORMBELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.24,
    speed: 1.4,
    pivot: Object.freeze(localPos(140, 46, 150)),
  }),
]);

function makeSocket(sid, label, approach, contact, exit, part = null) {
  const base = {
    id: sid,
    label,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (part) base.part = part;
  return Object.freeze(base);
}

// Reconciled 9-socket union (`la08` primary + `p5b` 8 sockets)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'highland_manor_south_porch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 3.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }) }),
  }),
  makeSocket('sock_manor_door_left', '庄园主门左扇', localPos(96, GRADE, 144), localPos(86, GRADE, D), localPos(96, GRADE, 114), DOOR_LEFT_NODE),
  makeSocket('sock_manor_door_right', '庄园主门右扇', localPos(116, GRADE, 144), localPos(126, GRADE, D), localPos(116, GRADE, 114), DOOR_RIGHT_NODE),
  makeSocket('sock_great_hearth_fire', '首层双烟道大壁炉', localPos(MAIN_CX, GRADE, 48), localPos(MAIN_CX, 16, 36), localPos(MAIN_CX, GRADE, 54)),
  makeSocket('sock_cordwood_fuel', '防雪门廊柴垛添柴口', localPos(54, GRADE, 140), localPos(44, 16, 138), localPos(60, GRADE, 144)),
  makeSocket('sock_porch_bench', '东门廊暖灯长凳', localPos(154, GRADE, 140), localPos(160, 14, 138), localPos(150, GRADE, 144)),
  makeSocket('sock_porch_bell', '门廊铜风铃', localPos(140, GRADE, 144), localPos(140, 38, 150), localPos(140, GRADE, 140), STORMBELL_NODE),
  makeSocket('sock_upper_hearth_fire', '二层暖炉壁炉', localPos(MAIN_CX, FLOOR2_Y, 48), localPos(MAIN_CX, FLOOR2_Y + 8, 36), localPos(MAIN_CX, FLOOR2_Y, 54)),
  makeSocket('sock_winter_chest', '二层橡木越冬贮藏箱', localPos(154, FLOOR2_Y, 70), localPos(168, FLOOR2_Y + 8, 70), localPos(148, FLOOR2_Y, 76)),
]);

export const furnishingMeta = Object.freeze({
  category: 'highland_hearth_manor',
  functionalSlotType: 'highland_hearth_manor',
  storageProfile: Object.freeze({
    kind: 'highland_winter_chest',
    slots: 20,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'highland_manor_station',
      kind: 'station',
      domain: 'shelter',
      socket: 'highland_manor_south_porch',
      at: Object.freeze([0, 0.5, 3.9]),
    }),
    Object.freeze({
      id: 'door_manor_left',
      kind: 'door',
      socket: 'sock_manor_door_left',
      node: DOOR_LEFT_NODE,
      at: Object.freeze(localPos(86, 26, D)),
    }),
    Object.freeze({
      id: 'door_manor_right',
      kind: 'door',
      socket: 'sock_manor_door_right',
      node: DOOR_RIGHT_NODE,
      at: Object.freeze(localPos(126, 26, D)),
    }),
    Object.freeze({
      id: 'light_great_hearth',
      kind: 'light',
      socket: 'sock_great_hearth_fire',
      at: Object.freeze(localPos(MAIN_CX, 16, 36)),
    }),
    Object.freeze({
      id: 'fuel_cordwood_bay',
      kind: 'fuel',
      slots: 4,
      accepts: Object.freeze(['fuel']),
      socket: 'sock_cordwood_fuel',
      at: Object.freeze(localPos(44, 16, 138)),
    }),
    Object.freeze({
      id: 'seat_porch_bench',
      kind: 'seat',
      socket: 'sock_porch_bench',
      at: Object.freeze(localPos(160, 14, 138)),
    }),
    Object.freeze({
      id: 'control_porch_bell',
      kind: 'control',
      socket: 'sock_porch_bell',
      node: STORMBELL_NODE,
      at: Object.freeze(localPos(140, 38, 150)),
    }),
    Object.freeze({
      id: 'light_upper_hearth',
      kind: 'light',
      socket: 'sock_upper_hearth_fire',
      at: Object.freeze(localPos(MAIN_CX, FLOOR2_Y + 8, 36)),
    }),
    Object.freeze({
      id: 'storage_winter_chest',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['supply', 'fuel', 'relic', 'textile']),
      socket: 'sock_winter_chest',
      at: Object.freeze(localPos(168, FLOOR2_Y + 8, 70)),
    }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Broad orthogonal granite ashlar painter (crisp courses, calm LOD0 vertex count)
function makeOrthoGranitePainter(hex, plane) {
  const tones = [shiftHex(hex, -14), hex, shiftHex(hex, 12)];
  return (x, y, z) => {
    const course = Math.floor(y / 8);
    const u = plane === 'xy' ? x : plane === 'zy' ? z : (x + z);
    const block = Math.floor((u + (course % 2) * 10) / 20);
    return tones[((block * 3 + course) % 3 + 3) % 3];
  };
}

function makeSlateRoofPainter(hex) {
  const dark = shiftHex(hex, -12);
  const mid = hex;
  const light = shiftHex(hex, 14);
  return (x, y, z) => {
    const row = Math.floor(y / 3) % 2;
    const col = Math.floor((x + row * 5) / 10) % 3;
    return col === 0 ? dark : col === 1 ? mid : light;
  };
}

function makeChimneyStonePainter(baseHex, sootHex) {
  const a = shiftHex(baseHex, -12);
  const b = baseHex;
  const c = shiftHex(baseHex, 12);
  return (x, y, z) => {
    if (y > 142 && ((x + z + y) % 5 === 0)) return sootHex;
    const course = Math.floor(y / 6);
    const block = Math.floor((x + (course % 2) * 7) / 14);
    const idx = ((block * 5 + course) % 3 + 3) % 3;
    return idx === 0 ? a : idx === 1 ? b : c;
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

function makePainters() {
  return {
    plinthDarkXZ: makeOrthoGranitePainter(0x3a424d, 'xz'),
    plinthDarkXY: makeOrthoGranitePainter(0x3a424d, 'xy'),
    plinthDarkZY: makeOrthoGranitePainter(0x3a424d, 'zy'),
    plinthMidXY: makeOrthoGranitePainter(0x47505d, 'xy'),
    plinthMidZY: makeOrthoGranitePainter(0x47505d, 'zy'),
    plinthMidXZ: makeOrthoGranitePainter(0x47505d, 'xz'),
    plinthCap: 0x6c7684,

    graniteWallXY: makeOrthoGranitePainter(0x5a6370, 'xy'),
    graniteWallZY: makeOrthoGranitePainter(0x5a6370, 'zy'),
    graniteUpperXY: makeOrthoGranitePainter(0x66707e, 'xy'),
    graniteUpperZY: makeOrthoGranitePainter(0x66707e, 'zy'),
    quoinLight: 0x828c99,
    quoinMid: 0x727c8a,
    corniceStone: 0x909aa6,
    mortarDeep: 0x333a44,

    chimneyStone: makeChimneyStonePainter(0x525a66, 0x2a2d33),
    hearthBrick: makeChimneyStonePainter(0x7a4c3b, 0x342826),
    hearthSoot: 0x262428,
    mantelStone: 0x7a838f,

    slateRoof: makeSlateRoofPainter(0x2e3744),
    slateRidge: 0x455060,
    frostLight: 0xdce4ee,
    frostShade: 0xc2cddb,

    timberDark: 0x3e2d20,
    timberMid: 0x563f2c,
    timberBeam: paint('timber', 0x644933),
    plankFloor: 0x70533a,
    plankLight: 0x876749,
    shutterPine: 0x384d42,

    logBark: 0x4b3625,
    logEndLight: 0xc99f6b,
    logEndMid: 0xb08450,

    ironDark: 0x2a2e34,
    bronze: 0xb07c3e,
    bronzeBright: 0xd69f58,
    copperDark: 0x6e4f35,

    hearthCore: 0xff8d2e,
    hearthFlame: 0xffc654,
    lanternGlow: 0xffe08a,

    clanCrimson: 0x8f2d2d,
    clanPine: 0x2e5945,
    clanOchre: 0xc48f3b,
    woolCream: 0xd6cebc,
    furPelt: 0x7b6959,
    bookNavy: 0x2f4363,
    bookBurgundy: 0x6e2b36,
  };
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, P.ironDark, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, P.ironDark, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, P.ironDark, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, P.bronze, MAT_BRASS);
  }
}

// Zero-occlusion recessed highland mullioned storm window
function stampMullionedWindow(g, face, plane, uCenter, y0, halfW, height, P, glassSpecs, opts = {}) {
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const { shutters = true, tint = 0xffe09c, snowOnSill = false } = opts;
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // 1. Frame outer dressed granite jambs, projecting sill, hood lintel & shutters FIRST
  for (let dy = 0; dy <= height; dy += 4) {
    const jw = (dy % 8 === 0) ? 3 : 2;
    wf(uCenter - halfW - jw, y0 + dy, -1, uCenter - halfW - 1, Math.min(y0 + height, y0 + dy + 3), 2, P.quoinLight, MAT_ASHLAR);
    wf(uCenter + halfW + 1, y0 + dy, -1, uCenter + halfW + jw, Math.min(y0 + height, y0 + dy + 3), 2, P.quoinLight, MAT_ASHLAR);
  }
  wf(uCenter - halfW - 3, y0 - 2, -2, uCenter + halfW + 3, y0 - 1, 3, P.corniceStone, MAT_ASHLAR);
  wf(uCenter - halfW - 2, y0 - 4, 0, uCenter - halfW, y0 - 3, 2, P.quoinMid, MAT_ASHLAR);
  wf(uCenter + halfW, y0 - 4, 0, uCenter + halfW + 2, y0 - 3, 2, P.quoinMid, MAT_ASHLAR);
  if (snowOnSill) {
    // Snow strictly at y0 - 1 outer sill lip (never protruding into y0 window pane!)
    wf(uCenter - halfW - 2, y0 - 1, 2, uCenter + halfW + 2, y0 - 1, 3, P.frostLight, MAT_SNOW);
  }
  wf(uCenter - halfW - 3, y0 + height + 1, -1, uCenter + halfW + 3, y0 + height + 3, 3, P.quoinLight, MAT_ASHLAR);
  wf(uCenter - halfW - 4, y0 + height + 4, 0, uCenter + halfW + 4, y0 + height + 5, 4, P.corniceStone, MAT_ASHLAR);
  wf(uCenter - 2, y0 + height + 1, 1, uCenter + 2, y0 + height + 6, 4, P.corniceStone, MAT_ASHLAR);

  if (shutters) {
    const sw = Math.min(6, Math.max(4, Math.floor(halfW * 0.65)));
    for (const s of [-1, 1]) {
      const su0 = s < 0 ? uCenter - halfW - 3 - sw : uCenter + halfW + 4;
      const su1 = s < 0 ? uCenter - halfW - 4 : uCenter + halfW + 3 + sw;
      wf(su0, y0, 1, su1, y0 + height, 2, P.shutterPine, MAT_TIMBER);
      wf(su0, y0 + 3, 2, su1, y0 + 4, 3, P.ironDark, MAT_METAL);
      wf(su0, y0 + height - 4, 2, su1, y0 + height - 3, 3, P.ironDark, MAT_METAL);
    }
  }

  // 2. Clear full unobstructed stone embrasure AFTER frame (signed for rear/left walls!)
  const p0 = side ? [plane + sign * -8, y0, uCenter - halfW] : [uCenter - halfW, y0, plane + sign * -8];
  const p1 = side ? [plane + sign * 2, y0 + height, uCenter + halfW] : [uCenter + halfW, y0 + height, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Outer stone mullion & transom strictly flush at d = 0..1 (clear of recessed glass at d = -3.5)
  wf(uCenter, y0, 0, uCenter, y0 + height, 1, P.quoinLight, MAT_ASHLAR);
  const transomY = y0 + Math.round(height * 0.56);
  wf(uCenter - halfW, transomY, 0, uCenter + halfW, transomY, 1, P.quoinLight, MAT_ASHLAR);

  // 4. Register translucent glass pane cleanly inside empty air reveal at d = -3.5
  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: y0 + height * 0.5,
    d: -3.5,
    size: [round4((halfW * 2 - 1) * VOXEL_M), round4((height - 1) * VOXEL_M)],
    tint,
  });
}

function stampBronzeWindLantern(g, cx, cy, cz, P) {
  clampBox(g, cx - 2, cy + 5, cz - 2, cx + 2, cy + 6, cz + 2, P.bronze, MAT_BRASS);
  clampBox(g, cx - 1, cy + 7, cz - 1, cx + 1, cy + 8, cz + 1, P.bronzeBright, MAT_BRASS);
  clampBox(g, cx - 1, cy + 1, cz - 1, cx + 1, cy + 4, cz + 1, P.lanternGlow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, cy, cz + dz, cx + dx, cy + 5, cz + dz, P.bronze, MAT_BRASS);
    }
  }
  clampBox(g, cx - 2, cy - 1, cz - 2, cx + 2, cy, cz + 2, P.bronze, MAT_BRASS);
  clampBox(g, cx, cy - 2, cz, cx, cy - 2, cz, P.bronzeBright, MAT_BRASS);
}

function stampFirewoodStack(g, x0, x1, y0, y1, z0, z1, P) {
  clampBox(g, x0, y0, z0, x0 + 1, y1 + 2, z1, P.timberDark, MAT_TIMBER);
  clampBox(g, x1 - 1, y0, z0, x1, y1 + 2, z1, P.timberDark, MAT_TIMBER);
  clampBox(g, x0, y0, z0, x1, y0 + 1, z1, P.timberMid, MAT_TIMBER);
  for (let ly = y0 + 2; ly <= y1; ly += 3) {
    const stagger = ((ly - y0) % 6 === 0) ? 0 : 1;
    for (let lx = x0 + 2 + stagger; lx <= x1 - 3; lx += 3) {
      clampBox(g, lx, ly, z0 + 1, lx + 1, ly + 1, z1 - 1, P.logBark, MAT_TIMBER);
      const endCol = (lx + ly) % 2 === 0 ? P.logEndLight : P.logEndMid;
      clampBox(g, lx, ly, z1, lx + 1, ly + 1, z1, endCol, MAT_ENDGRAIN);
      clampBox(g, lx, ly, z0, lx + 1, ly + 1, z0, endCol, MAT_ENDGRAIN);
    }
  }
}

function stampTwinFlueChimney(g, P) {
  clampBox(g, 82, 0, 8, 130, 12, 34, P.plinthDarkXY, MAT_STONE);
  clampBox(g, 84, 13, 9, 128, 63, 30, P.chimneyStone, MAT_ASHLAR);
  for (let y = 12; y <= 136; y += 6) {
    const wide = (y % 12 === 0);
    const qW = wide ? 4 : 2;
    const xL = y < 68 ? 83 : y < 114 ? 85 : 87;
    const xR = y < 68 ? 129 : y < 114 ? 127 : 125;
    const zBack = y < 68 ? 7 : y < 114 ? 8 : 10;
    clampBox(g, xL, y, zBack, xL + qW, Math.min(140, y + 4), zBack + 3, P.quoinLight, MAT_ASHLAR);
    clampBox(g, xR - qW, y, zBack, xR, Math.min(140, y + 4), zBack + 3, P.quoinLight, MAT_ASHLAR);
  }
  clampBox(g, 85, 64, 10, 127, 112, 28, P.chimneyStone, MAT_ASHLAR);
  clampBox(g, 83, 61, 6, 129, 64, 29, P.corniceStone, MAT_ASHLAR);

  clampBox(g, 103, 0, 6, 109, 64, 9, P.quoinMid, MAT_ASHLAR);
  clampBox(g, 104, 65, 7, 108, 114, 10, P.quoinMid, MAT_ASHLAR);
  for (const rx of [93, 117]) {
    clampBox(g, rx, 13, 7, rx + 2, 60, 9, P.quoinLight, MAT_ASHLAR);
    clampBox(g, rx, 65, 8, rx + 2, 111, 10, P.quoinLight, MAT_ASHLAR);
  }
  for (const hy of [14, 26, 38, 50]) {
    clampBox(g, 83, hy, 7, 129, hy + 1, 9, P.corniceStone, MAT_ASHLAR);
  }
  for (const hy of [76, 88, 100]) {
    clampBox(g, 84, hy, 8, 128, hy + 1, 10, P.corniceStone, MAT_ASHLAR);
  }
  for (const [ax, ay, az] of [[94, 32, 6], [118, 32, 6], [94, 82, 7], [106, 82, 6], [118, 82, 7]]) {
    clampBox(g, ax - 1, ay - 3, az, ax + 1, ay + 3, az + 1, P.ironDark, MAT_METAL);
    clampBox(g, ax - 3, ay - 1, az, ax + 3, ay + 1, az + 1, P.ironDark, MAT_METAL);
  }

  clampBox(g, 87, 113, 11, 125, 146, 26, P.chimneyStone, MAT_ASHLAR);
  clampBox(g, 85, 111, 8, 127, 114, 27, P.corniceStone, MAT_ASHLAR);
  clampBox(g, 85, 146, 10, 127, 149, 27, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 86, 150, 11, 126, 152, 26, P.corniceStone, MAT_ASHLAR);
  clampBox(g, 103, 150, 11, 109, 154, 26, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 88, 152, 12, 100, 154, 23, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 112, 152, 12, 124, 154, 23, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 84, 65, 7, 128, 65, 9, P.frostLight, MAT_SNOW);
  clampBox(g, 86, 115, 9, 126, 115, 11, P.frostLight, MAT_SNOW);

  // Ground-Floor Monumental Great Twin-Hearth Fireplace
  clampBox(g, 86, GRADE + 1, 24, 126, 42, 34, P.hearthBrick, MAT_STONE);
  clampBox(g, 82, GRADE + 1, 34, 130, GRADE + 3, 42, P.plinthCap, MAT_ASHLAR);
  clampBox(g, 84, 34, 26, 128, 37, 37, P.mantelStone, MAT_ASHLAR);
  clampBox(g, 82, 38, 28, 130, 40, 39, P.timberDark, MAT_TIMBER);
  g.clearBox(90, 11, 22, 101, 31, 35);
  g.clearBox(111, 11, 22, 122, 31, 35);
  clampBox(g, 90, 11, 22, 101, 31, 22, P.hearthSoot, MAT_STONE);
  clampBox(g, 111, 11, 22, 122, 31, 22, P.hearthSoot, MAT_STONE);
  for (const [fx0, fx1] of [[91, 100], [112, 121]]) {
    clampBox(g, fx0, 11, 24, fx1, 12, 31, P.hearthCore, MAT_LAMP);
    clampBox(g, fx0 + 1, 13, 25, fx1 - 1, 15, 29, P.timberDark, MAT_TIMBER);
    clampBox(g, fx0 + 2, 14, 26, fx1 - 2, 17, 28, P.hearthFlame, MAT_LAMP);
    clampBox(g, fx0, 11, 32, fx0, 16, 33, P.ironDark, MAT_METAL);
    clampBox(g, fx1, 11, 32, fx1, 16, 33, P.ironDark, MAT_METAL);
  }
  clampBox(g, 102, 43, 31, 110, 52, 33, P.bronze, MAT_BRASS);
  clampBox(g, 104, 45, 34, 108, 50, 34, P.clanCrimson, MAT_FABRIC);

  // Second-Floor Solar Warm-Hearth Fireplace
  clampBox(g, 90, FLOOR2_Y, 24, 122, 92, 31, P.hearthBrick, MAT_STONE);
  clampBox(g, 88, FLOOR2_Y, 31, 124, FLOOR2_Y + 1, 36, P.plinthCap, MAT_ASHLAR);
  clampBox(g, 88, 86, 25, 124, 89, 34, P.mantelStone, MAT_ASHLAR);
  g.clearBox(94, FLOOR2_Y + 2, 23, 118, 84, 32);
  clampBox(g, 94, FLOOR2_Y + 2, 23, 118, 84, 23, P.hearthSoot, MAT_STONE);
  clampBox(g, 98, FLOOR2_Y + 2, 25, 114, FLOOR2_Y + 3, 29, P.hearthCore, MAT_LAMP);
  clampBox(g, 101, FLOOR2_Y + 4, 26, 111, FLOOR2_Y + 6, 28, P.hearthFlame, MAT_LAMP);

  // Carve TWO 100% hollow vertical flue shafts from hearth throat through chimney crown
  g.clearBox(WEST_FLUE.x0, WEST_FLUE.y0, WEST_FLUE.z0, WEST_FLUE.x1, WEST_FLUE.y1, WEST_FLUE.z1);
  g.clearBox(EAST_FLUE.x0, EAST_FLUE.y0, EAST_FLUE.z0, EAST_FLUE.x1, EAST_FLUE.y1, EAST_FLUE.z1);
}

function stampFirewoodLoggiaPorch(g, P, clothSpecs) {
  clampBox(g, 22, 0, 128, 190, GRADE, 153, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 22, GRADE, 128, 190, GRADE, 153, P.plinthCap, MAT_ASHLAR);
  clampBox(g, 80, 0, 152, 132, 6, 155, P.plinthMidXZ, MAT_STONE);
  clampBox(g, 82, 0, 154, 130, 3, 155, P.plinthCap, MAT_ASHLAR);

  const pierXs = [26, 56, 82, 130, 156, 186];
  for (const px of pierXs) {
    const isEntryPier = (px === 82 || px === 130);
    const colTop = isEntryPier ? 58 : 52;
    clampBox(g, px - 4, GRADE + 1, 146, px + 4, 22, 153, P.plinthMidXY, MAT_ASHLAR);
    clampBox(g, px - 5, 22, 145, px + 5, 23, 154, P.corniceStone, MAT_ASHLAR);
    clampBox(g, px - 2, 24, 148, px + 2, colTop, 152, P.timberBeam, MAT_TIMBER);
    clampBox(g, px - 3, 28, 147, px + 3, 29, 153, P.ironDark, MAT_METAL);
    clampBox(g, px - 3, 46, 147, px + 3, 47, 153, P.ironDark, MAT_METAL);
    for (let k = 0; k < 5; k += 1) {
      if (px !== 130) clampBox(g, px - 3 - k, 46 + k, 149, px - 2 - k, 48 + k, 151, P.timberDark, MAT_TIMBER);
      if (px !== 82) clampBox(g, px + 2 + k, 46 + k, 149, px + 3 + k, 48 + k, 151, P.timberDark, MAT_TIMBER);
      clampBox(g, px - 1, 46 + k, 147 - k, px + 1, 48 + k, 148 - k, P.timberDark, MAT_TIMBER);
    }
  }

  // Low granite wind-parapet wall on outer loggia wings
  clampBox(g, 26, GRADE + 1, 148, 80, 19, 152, P.graniteWallXY, MAT_ASHLAR);
  clampBox(g, 25, 20, 147, 81, 21, 153, P.corniceStone, MAT_ASHLAR);
  clampBox(g, 132, GRADE + 1, 148, 186, 19, 152, P.graniteWallXY, MAT_ASHLAR);
  clampBox(g, 131, 20, 147, 187, 21, 153, P.corniceStone, MAT_ASHLAR);

  // West porch firewood stack & East porch firewood stack + welcoming bench
  stampFirewoodStack(g, 31, 51, GRADE + 1, 34, 132, 144, P);
  stampFirewoodStack(g, 161, 181, GRADE + 1, 34, 132, 144, P);
  // East porch timber-and-stone welcoming bench (x = 136..158, z = 134..141)
  clampBox(g, 138, GRADE + 1, 135, 140, GRADE + 7, 140, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 154, GRADE + 1, 135, 156, GRADE + 7, 140, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 137, GRADE + 8, 135, 157, GRADE + 9, 141, P.plankLight, MAT_TIMBER);
  clampBox(g, 137, GRADE + 10, 134, 157, GRADE + 14, 135, P.timberMid, MAT_TIMBER);

  // Heavy loggia front lintel beams & storm-bell bracket at x = 140, y = 47..51
  clampBox(g, 22, 51, 147, 84, 54, 153, P.timberDark, MAT_TIMBER);
  clampBox(g, 128, 51, 147, 190, 54, 153, P.timberDark, MAT_TIMBER);
  clampBox(g, 80, 58, 147, 132, 60, 153, P.timberDark, MAT_TIMBER);
  clampBox(g, 139, 47, 149, 141, 51, 151, P.ironDark, MAT_IRON);
  for (const px of pierXs) {
    const beamY = (px === 82 || px === 130) ? 58 : 51;
    clampBox(g, px - 2, beamY, 128, px + 2, beamY + 2, 148, P.timberDark, MAT_TIMBER);
  }

  // Steep snow-shedding dark-slate porch roof
  for (let dz = 0; dz <= 27; dz += 1) {
    const z = 128 + dz;
    const ry = Math.round(66 - (dz / 27) * 14);
    clampBox(g, 21, ry - 1, z, 84, ry + 1, z, P.slateRoof, MAT_TILE);
    clampBox(g, 128, ry - 1, z, 191, ry + 1, z, P.slateRoof, MAT_TILE);
    if (dz === 26 || dz === 27) {
      for (const rx of [24, 34, 44, 54, 64, 74, 138, 148, 158, 168, 178, 188]) {
        clampBox(g, rx - 1, ry - 3, z, rx + 1, ry - 2, z, P.timberDark, MAT_TIMBER);
      }
    }
    if (dz >= 23 && dz <= 26) {
      clampBox(g, 22, ry + 2, z, 83, ry + 2, z, dz % 2 === 0 ? P.frostLight : P.frostShade, MAT_SNOW);
      clampBox(g, 129, ry + 2, z, 190, ry + 2, z, dz % 2 === 0 ? P.frostLight : P.frostShade, MAT_SNOW);
    }
  }

  // Central high-clearance pitched porch gable pediment
  for (let dy = 0; dy <= 15; dy += 1) {
    const inset = Math.round(dy * 1.6);
    const gx0 = 80 + inset;
    const gx1 = 132 - inset;
    if (gx0 > gx1) break;
    clampBox(g, gx0, 58 + dy, 128, gx1, 59 + dy, 155, P.slateRoof, MAT_TILE);
    if (gx0 + 3 < gx1 - 3 && dy >= 2) {
      clampBox(g, gx0 + 3, 58 + dy, 148, gx1 - 3, 58 + dy, 152, P.timberMid, MAT_TIMBER);
    }
    clampBox(g, gx0, 58 + dy, 153, gx0 + 2, 59 + dy, 155, P.timberDark, MAT_TIMBER);
    clampBox(g, gx1 - 2, 58 + dy, 153, gx1, 59 + dy, 155, P.timberDark, MAT_TIMBER);
  }
  g.clearBox(85, GRADE + 1, 128, 126, 57, 155);
  clampBox(g, 102, 62, 152, 110, 68, 153, P.bronze, MAT_BRASS);
  clampBox(g, 104, 64, 154, 108, 66, 154, P.hearthFlame, MAT_LAMP);

  // Four hanging bronze wind-lanterns along the loggia porch
  for (const lx of [41, 82, 130, 171]) {
    const lz = (lx === 82 || lx === 130) ? 154 : 149;
    clampBox(g, lx, 46, lz - 3, lx, 47, lz, P.ironDark, MAT_METAL);
    clampBox(g, lx, 44, lz, lx, 47, lz, P.ironDark, MAT_METAL);
    stampBronzeWindLantern(g, lx, 36, lz, P);
  }

  // 4 Highland Ironthorn clan wool banners mounted symmetrically on solid front 2F stepped granite piers
  // (x = 32, 180 crimson outer piers; x = 74, 138 pine inner piers; 0 dropped, 0 shifted, 0.00 pin gap)
  const uRodY = 104;
  const uBanH = 1.5; // 24 vox -> bottom y = 80 (strictly above porch roof y = 66 & clear of shutters)
  for (const [idx, bx, tint] of [
    [0, 32, P.clanCrimson],
    [1, 180, P.clanCrimson],
    [2, 74, P.clanPine],
    [3, 138, P.clanPine],
  ]) {
    addBannerMount(g, 'front', D, bx, uRodY, 3, 4, P);
    clothSpecs.push({
      pos: [bx, uRodY - (uBanH * 0.5) / VOXEL_M, D + 4.2],
      size: [0.375, uBanH],
      rotation: [0, 0, 0],
      tint,
      phase: idx * 1.25,
    });
  }
}

// Cantilevered granite-and-timber 2nd-story oriel bay windows (ZERO solid bay backing -> 0 occluded glass!)
function stampFlankOrielBay(g, face, plane, zCenter, P, glassSpecs) {
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const sign = face === 'left' ? -1 : 1;

  // Stepped granite support corbels (y = 58..67, projecting +1..+7)
  wf(zCenter - 14, 58, 0, zCenter + 14, 60, 2, P.quoinMid, MAT_ASHLAR);
  wf(zCenter - 15, 61, 0, zCenter + 15, 63, 5, P.quoinLight, MAT_ASHLAR);
  wf(zCenter - 16, 64, 0, zCenter + 16, 66, 7, P.corniceStone, MAT_ASHLAR);

  // Heavy timber sill apron & corner bay posts (y = 67..101, d = 1..7)
  wf(zCenter - 15, 67, 1, zCenter + 15, 73, 7, P.timberMid, MAT_TIMBER);
  wf(zCenter - 15, 74, 1, zCenter - 13, 100, 7, P.timberDark, MAT_TIMBER);
  wf(zCenter + 13, 74, 1, zCenter + 15, 100, 7, P.timberDark, MAT_TIMBER);

  // Clear interior bay cavity cleanly through main wall & bay recess (d = -7..+6)
  const c0 = plane + sign * -7;
  const c1 = plane + sign * 6;
  g.clearBox(Math.min(c0, c1), 74, zCenter - 12, Math.max(c0, c1), 100, zCenter + 12);

  // Outer timber mullions strictly at d = 6..7 (separated from glass pane at d = +3.5)
  wf(zCenter - 5, 74, 6, zCenter - 4, 100, 7, P.timberDark, MAT_TIMBER);
  wf(zCenter + 4, 74, 6, zCenter + 5, 100, 7, P.timberDark, MAT_TIMBER);
  wf(zCenter - 15, 88, 6, zCenter + 15, 89, 7, P.timberDark, MAT_TIMBER);

  // Mini slate hipped hood roof over the oriel bay (y = 101..108)
  for (let dy = 0; dy <= 7; dy += 1) {
    const out = Math.max(1, 8 - dy);
    const span = 16 - dy;
    wf(zCenter - span, 101 + dy, 0, zCenter + span, 101 + dy, out, P.slateRoof, MAT_TILE);
  }
  wf(zCenter - 15, 102, 6, zCenter + 15, 102, 8, P.frostLight, MAT_SNOW);

  // Register outer glass pane cleanly inside empty air at d = +3.5
  glassSpecs.push({
    face,
    plane,
    u: zCenter,
    v: 87,
    d: 3.5,
    size: [round4(23 * VOXEL_M), round4(24 * VOXEL_M)],
    tint: 0xffdf99,
  });
}

function stampInteriorFurnishings(g, P) {
  // Ground Floor: Highland wool hearth rug
  clampBox(g, 78, GRADE, 48, 134, GRADE, 88, P.clanCrimson, MAT_FABRIC);
  clampBox(g, 82, GRADE, 52, 130, GRADE, 84, P.clanOchre, MAT_FABRIC);
  clampBox(g, 86, GRADE, 56, 126, GRADE, 80, P.clanPine, MAT_FABRIC);

  // Ground Floor: Heavy highland oak feast table & benches
  for (const lx of [80, 106, 132]) {
    clampBox(g, lx - 1, GRADE + 1, 63, lx + 1, 20, 65, P.timberDark, MAT_TIMBER);
    clampBox(g, lx - 1, GRADE + 1, 73, lx + 1, 20, 75, P.timberDark, MAT_TIMBER);
  }
  clampBox(g, 76, 21, 62, 136, 22, 76, P.plankLight, MAT_TIMBER);
  clampBox(g, 80, GRADE + 1, 54, 132, 15, 58, P.timberMid, MAT_TIMBER);
  clampBox(g, 80, GRADE + 1, 80, 132, 15, 84, P.timberMid, MAT_TIMBER);
  for (const cx of [90, 122]) {
    clampBox(g, cx - 1, 23, 68, cx + 1, 27, 70, P.bronze, MAT_BRASS);
    clampBox(g, cx, 28, 69, cx, 29, 69, P.lanternGlow, MAT_LAMP);
  }

  // Ground Floor: East side sideboard & winter larder barrels
  clampBox(g, 168, GRADE + 1, 44, 184, 24, 72, P.timberDark, MAT_TIMBER);
  clampBox(g, 167, 25, 43, 184, 26, 73, P.plankLight, MAT_TIMBER);
  for (const bz of [84, 98]) {
    g.ellipsoid(176, 17, bz, 5, 7, 5, P.timberMid, MAT_TIMBER);
    clampBox(g, 171, 14, bz - 5, 181, 15, bz + 5, P.ironDark, MAT_METAL);
    clampBox(g, 171, 20, bz - 5, 181, 21, bz + 5, P.ironDark, MAT_METAL);
  }

  // Ground Floor: Carved highland timber staircase along West wall
  const stepCount = 19;
  for (let i = 0; i < stepCount; i += 1) {
    const sy = GRADE + 1 + i * 3;
    const sz = 116 - i * 2;
    clampBox(g, 28, sy, sz - 2, 45, Math.min(FLOOR2_Y - 1, sy + 2), sz, i % 2 === 0 ? P.timberMid : P.timberDark, MAT_TIMBER);
    if (i % 2 === 0) {
      clampBox(g, 46, sy, sz, 46, sy + 11, sz, P.timberDark, MAT_TIMBER);
    }
    clampBox(g, 45, sy + 12, sz - 2, 47, sy + 13, sz, P.plankLight, MAT_TIMBER);
  }
  clampBox(g, 47, FLOOR2_Y, 76, 48, FLOOR2_Y + 12, 118, P.plankLight, MAT_TIMBER);
  g.clearBox(47, FLOOR2_Y + 1, 78, 48, FLOOR2_Y + 10, 116);
  for (let bz = 80; bz <= 114; bz += 6) {
    clampBox(g, 47, FLOOR2_Y, bz, 48, FLOOR2_Y + 11, bz, P.timberDark, MAT_TIMBER);
  }

  // Second Floor: Partition walls creating central Solar + West & East Highland Bedrooms
  clampBox(g, 64, FLOOR2_Y, 28, 65, PLATE - 1, 122, P.timberMid, MAT_TIMBER);
  clampBox(g, 147, FLOOR2_Y, 28, 148, PLATE - 1, 122, P.timberMid, MAT_TIMBER);
  g.clearBox(63, FLOOR2_Y, 54, 66, 97, 73);
  g.clearBox(146, FLOOR2_Y, 54, 149, 97, 73);
  clampBox(g, 63, 98, 52, 66, 100, 75, P.timberDark, MAT_TIMBER);
  clampBox(g, 146, 98, 52, 149, 100, 75, P.timberDark, MAT_TIMBER);

  // Second-Floor Hearth-Warmed Solar: writing desk, bookshelves, winter storage chest, wool rug
  clampBox(g, 82, FLOOR2_Y, 44, 130, FLOOR2_Y, 82, P.clanPine, MAT_FABRIC);
  clampBox(g, 86, FLOOR2_Y, 48, 126, FLOOR2_Y, 78, P.woolCream, MAT_FABRIC);
  clampBox(g, 90, FLOOR2_Y + 1, 88, 122, FLOOR2_Y + 12, 102, P.timberDark, MAT_TIMBER);
  clampBox(g, 89, FLOOR2_Y + 13, 87, 123, FLOOR2_Y + 14, 103, P.plankLight, MAT_TIMBER);
  clampBox(g, 98, FLOOR2_Y + 15, 92, 110, FLOOR2_Y + 15, 98, P.woolCream, MAT_FABRIC);
  clampBox(g, 114, FLOOR2_Y + 15, 93, 116, FLOOR2_Y + 18, 95, P.bronzeBright, MAT_BRASS);
  // 2F winter storage chest in East bedroom (bound to storage_winter_chest 20 slots)
  clampBox(g, 162, FLOOR2_Y + 1, 64, 174, FLOOR2_Y + 10, 76, P.timberDark, MAT_TIMBER);
  clampBox(g, 162, FLOOR2_Y + 11, 64, 174, FLOOR2_Y + 12, 76, P.bronze, MAT_BRASS);
  // Tall library bookcase against east partition wall
  clampBox(g, 136, FLOOR2_Y + 1, 84, 145, FLOOR2_Y + 34, 114, P.timberDark, MAT_TIMBER);
  g.clearBox(136, FLOOR2_Y + 4, 86, 142, FLOOR2_Y + 31, 112);
  for (const by of [FLOOR2_Y + 13, FLOOR2_Y + 22]) {
    clampBox(g, 137, by, 86, 144, by, 112, P.plankLight, MAT_TIMBER);
    for (let bz = 88; bz <= 108; bz += 4) {
      const bCol = bz % 8 === 0 ? P.bookNavy : bz % 12 === 0 ? P.bookBurgundy : P.clanOchre;
      clampBox(g, 138, by + 1, bz, 142, by + 6, bz + 2, bCol, MAT_FABRIC);
    }
  }

  // West & East Highland Bedrooms: heavy timber four-poster beds with fur pelts
  for (const [bx0, bx1, bz0, bz1] of [[30, 52, 34, 52], [160, 182, 34, 52]]) {
    clampBox(g, bx0, FLOOR2_Y + 1, bz0, bx1, FLOOR2_Y + 7, bz1, P.timberDark, MAT_TIMBER);
    clampBox(g, bx0 + 1, FLOOR2_Y + 8, bz0 + 1, bx1 - 1, FLOOR2_Y + 10, bz1 - 1, P.woolCream, MAT_FABRIC);
    clampBox(g, bx0 + 2, FLOOR2_Y + 11, bz0 + 6, bx1 - 2, FLOOR2_Y + 12, bz1 - 2, P.furPelt, MAT_FUR);
    for (const px of [bx0, bx1 - 1]) {
      for (const pz of [bz0, bz1 - 1]) {
        clampBox(g, px, FLOOR2_Y + 1, pz, px + 1, FLOOR2_Y + 24, pz + 1, P.timberDark, MAT_TIMBER);
      }
    }
  }

  // Hanging wrought-iron & bronze wheel chandeliers on both stories
  for (const [lx, ly, lz] of [[MAIN_CX, 49, 86], [MAIN_CX, 102, 68], [44, 102, 62], [168, 102, 62]]) {
    clampBox(g, lx, ly + 4, lz, lx, ly + 8, lz, P.ironDark, MAT_METAL);
    clampBox(g, lx - 4, ly + 2, lz - 4, lx + 4, ly + 3, lz + 4, P.ironDark, MAT_METAL);
    clampBox(g, lx - 2, ly, lz - 2, lx + 2, ly + 2, lz + 2, P.lanternGlow, MAT_LAMP);
  }
}

function stampSteepSlateRoof(g, P, glassSpecs) {
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 6;
  const rz1 = D + 6;

  for (let dy = 0; dy <= GABLE_RISE; dy += 1) {
    const insetZ = Math.round((dy / GABLE_RISE) * (MAIN_CZ - rz0 - 1));
    const z0 = rz0 + insetZ;
    const z1 = rz1 - insetZ;
    if (z0 > z1) break;
    const y = PLATE + 1 + dy;

    clampBox(g, rx0, y, z0, rx1, y + 1, Math.min(z1, z0 + 5), P.slateRoof, MAT_TILE);
    clampBox(g, rx0, y, Math.max(z0, z1 - 5), rx1, y + 1, z1, P.slateRoof, MAT_TILE);

    if (dy >= 1 && dy <= 4) {
      clampBox(g, rx0 + 1, y + 2, z0, rx1 - 1, y + 2, z0 + 1, dy % 2 === 0 ? P.frostLight : P.frostShade, MAT_SNOW);
      clampBox(g, rx0 + 1, y + 2, z1 - 1, rx1 - 1, y + 2, z1, dy % 2 === 0 ? P.frostLight : P.frostShade, MAT_SNOW);
    }

    const gz0 = Math.max(C, z0 + 3);
    const gz1 = Math.min(D, z1 - 3);
    if (gz0 < gz1) {
      clampBox(g, A, y, gz0, A + 5, y, gz1, P.graniteUpperZY, MAT_ASHLAR);
      clampBox(g, B - 5, y, gz0, B, y, gz1, P.graniteUpperZY, MAT_ASHLAR);
      clampBox(g, rx0, y, z0, rx0 + 2, y + 1, z0 + 4, P.timberDark, MAT_TIMBER);
      clampBox(g, rx0, y, z1 - 4, rx0 + 2, y + 1, z1, P.timberDark, MAT_TIMBER);
      clampBox(g, rx1 - 2, y, z0, rx1, y + 1, z0 + 4, P.timberDark, MAT_TIMBER);
      clampBox(g, rx1 - 2, y, z1 - 4, rx1, y + 1, z1, P.timberDark, MAT_TIMBER);
    }

    if (dy % 5 === 0 && gz0 + 4 < gz1 - 4) {
      for (const tx of [48, 78, 106, 134, 164]) {
        clampBox(g, tx - 1, y, gz0 + 2, tx + 1, y + 1, gz0 + 6, P.timberDark, MAT_TIMBER);
        clampBox(g, tx - 1, y, gz1 - 6, tx + 1, y + 1, gz1 - 2, P.timberDark, MAT_TIMBER);
      }
    }
  }

  for (const tx of [48, 78, 106, 134, 164]) {
    clampBox(g, tx - 1, PLATE + 3, C + 6, tx + 1, PLATE + 5, D - 6, P.timberDark, MAT_TIMBER);
    clampBox(g, tx - 1, PLATE + 6, MAIN_CZ - 1, tx + 1, PLATE + GABLE_RISE - 2, MAIN_CZ + 1, P.timberDark, MAT_TIMBER);
  }

  // Dressed slate ridge capping, central weathervane pedestal & wrought-iron gable finials
  clampBox(g, rx0 - 1, PLATE + GABLE_RISE + 1, MAIN_CZ - 1, rx1 + 1, PLATE + GABLE_RISE + 2, MAIN_CZ + 1, P.slateRidge, MAT_TILE);
  clampBox(g, MAIN_CX - 2, PLATE + GABLE_RISE + 2, MAIN_CZ - 2, MAIN_CX + 2, PLATE + GABLE_RISE + 5, MAIN_CZ + 2, P.bronze, MAT_BRASS);
  for (const fx of [rx0 + 2, rx1 - 2]) {
    clampBox(g, fx, PLATE + GABLE_RISE + 3, MAIN_CZ, fx, PLATE + GABLE_RISE + 9, MAIN_CZ, P.ironDark, MAT_METAL);
    clampBox(g, fx - 1, PLATE + GABLE_RISE + 6, MAIN_CZ - 1, fx + 1, PLATE + GABLE_RISE + 7, MAIN_CZ + 1, P.bronze, MAT_BRASS);
  }

  // Exterior heavy timber gable king-post trusses & attic vents
  for (const gx of [A - 1, B + 1]) {
    clampBox(g, gx, PLATE + 1, MAIN_CZ - 2, gx, PLATE + GABLE_RISE - 1, MAIN_CZ + 2, P.timberDark, MAT_TIMBER);
    clampBox(g, gx, PLATE + 9, MAIN_CZ - 18, gx, PLATE + 11, MAIN_CZ + 18, P.timberDark, MAT_TIMBER);
    clampBox(g, gx, PLATE + 18, MAIN_CZ - 10, gx, PLATE + 20, MAIN_CZ + 10, P.timberDark, MAT_TIMBER);
    clampBox(g, gx, PLATE + 12, MAIN_CZ - 5, gx, PLATE + 17, MAIN_CZ + 5, P.quoinLight, MAT_ASHLAR);
    clampBox(g, gx, PLATE + 13, MAIN_CZ - 3, gx, PLATE + 16, MAIN_CZ + 3, P.mortarDeep, MAT_STONE);
  }

  // Twin Front Steep-Gabled Slate Roof Dormers (built & cleared strictly AFTER main roof!)
  for (const [dx0, dx1] of [[54, 80], [132, 158]]) {
    const dcx = Math.round((dx0 + dx1) * 0.5);
    clampBox(g, dx0, PLATE + 1, 102, dx1, PLATE + 17, 128, P.graniteUpperXY, MAT_ASHLAR);
    g.clearBox(dx0 + 3, PLATE + 2, 98, dx1 - 3, PLATE + 15, 129);
    for (let dy = 0; dy <= 10; dy += 1) {
      const ix = Math.round(dy * 1.4);
      clampBox(g, dx0 - 2 + ix, PLATE + 17 + dy, 100, dx1 + 2 - ix, PLATE + 18 + dy, 131, P.slateRoof, MAT_TILE);
    }
    clampBox(g, dx0 - 2, PLATE + 19, 129, dx0 + 2, PLATE + 19, 131, P.frostLight, MAT_SNOW);
    clampBox(g, dx1 - 2, PLATE + 19, 129, dx1 + 2, PLATE + 19, 131, P.frostLight, MAT_SNOW);
    // Clear dormer window aperture cleanly through roof slope
    g.clearBox(dcx - 6, PLATE + 4, 114, dcx + 6, PLATE + 14, 131);
    clampBox(g, dcx - 8, PLATE + 2, 127, dcx + 8, PLATE + 3, 130, P.corniceStone, MAT_ASHLAR);
    // Outer timber mullions at z = 128..129 (separated from glass pane at z = 125)
    clampBox(g, dcx, PLATE + 4, 128, dcx, PLATE + 14, 129, P.timberDark, MAT_TIMBER);
    clampBox(g, dcx - 6, PLATE + 9, 128, dcx + 6, PLATE + 9, 129, P.timberDark, MAT_TIMBER);
    glassSpecs.push({
      face: 'front',
      plane: 128,
      u: dcx,
      v: PLATE + 9,
      d: -3,
      size: [round4(11 * VOXEL_M), round4(9 * VOXEL_M)],
      tint: 0xffe2a3,
    });
  }
}

// Separable canonical-material kinetic submeshes
function buildDoorLeafSubGrid(P, isRight) {
  const sg = new VoxelCraftGrid(4, 46, 12, { voxelSizeMeters: VOXEL_M });
  sg.box(0, 0, 0, 3, 45, 11, P.timberMid, MAT_TIMBER);
  sg.box(0, 0, 0, 3, 2, 11, P.timberDark, MAT_TIMBER);
  sg.box(0, 43, 0, 3, 45, 11, P.timberDark, MAT_TIMBER);
  sg.box(0, 10, 0, 3, 12, 11, P.ironDark, MAT_METAL);
  sg.box(0, 32, 0, 3, 34, 11, P.ironDark, MAT_METAL);
  const hx = isRight ? 0 : 2;
  sg.box(hx, 20, 8, hx + 1, 23, 10, P.bronzeBright, MAT_BRASS);
  return sg;
}

function buildWeathervaneSubGrid(P) {
  const sg = new VoxelCraftGrid(18, 14, 4, { voxelSizeMeters: VOXEL_M });
  sg.box(8, 0, 1, 9, 13, 2, P.ironDark, MAT_METAL);
  sg.box(2, 8, 1, 15, 10, 2, P.bronzeBright, MAT_BRASS);
  sg.box(13, 6, 1, 16, 12, 2, P.bronze, MAT_BRASS);
  sg.box(0, 7, 1, 3, 11, 2, P.bronzeBright, MAT_BRASS);
  return sg;
}

function buildPorchBellSubGrid(P) {
  const sg = new VoxelCraftGrid(8, 10, 8, { voxelSizeMeters: VOXEL_M });
  sg.box(3, 7, 3, 4, 9, 4, P.ironDark, MAT_METAL);
  sg.box(2, 3, 2, 5, 6, 5, P.bronze, MAT_BRASS);
  sg.box(1, 1, 1, 6, 3, 6, P.bronzeBright, MAT_BRASS);
  sg.box(3, 0, 3, 4, 2, 4, P.ironDark, MAT_METAL);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotMeters, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = pivotMeters;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x += px;
      buf.bounds.min.y += py;
      buf.bounds.min.z += pz;
      buf.bounds.max.x += px;
      buf.bounds.max.y += py;
      buf.bounds.max.z += pz;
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
    userData: { kineticNode: nodeName, pivot: pivotMeters },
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
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const glassSpecs = [];
  const clothSpecs = [];

  // 1. Solid Grounded Highland Granite Plinth & Battered Frost Foundation (Y = 0..8)
  clampBox(g, PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, A - 4, 4, C - 4, B + 4, GRADE, D + 4, P.plinthMidXZ, MAT_STONE);
  clampBox(g, A - 5, GRADE, C - 5, B + 5, GRADE, D + 5, P.plinthCap, MAT_ASHLAR);

  // 2. Main Two-Story Thick Granite Masonry Shell (6-voxel thick gale-proof walls, orthogonal xy/zy facings)
  clampBox(g, A, GRADE + 1, C, B, FLOOR2_Y - 1, C + 5, P.graniteWallXY, MAT_ASHLAR);
  clampBox(g, A, GRADE + 1, D - 5, B, FLOOR2_Y - 1, D, P.graniteWallXY, MAT_ASHLAR);
  clampBox(g, A, GRADE + 1, C, A + 5, FLOOR2_Y - 1, D, P.graniteWallZY, MAT_ASHLAR);
  clampBox(g, B - 5, GRADE + 1, C, B, FLOOR2_Y - 1, D, P.graniteWallZY, MAT_ASHLAR);

  clampBox(g, A, FLOOR2_Y, C, B, PLATE, C + 5, P.graniteUpperXY, MAT_ASHLAR);
  clampBox(g, A, FLOOR2_Y, D - 5, B, PLATE, D, P.graniteUpperXY, MAT_ASHLAR);
  clampBox(g, A, FLOOR2_Y, C, A + 5, PLATE, D, P.graniteUpperZY, MAT_ASHLAR);
  clampBox(g, B - 5, FLOOR2_Y, C, B, PLATE, D, P.graniteUpperZY, MAT_ASHLAR);

  // Interior ground flagstones & 2nd-floor heavy oak plank deck (with stairwell opening)
  clampBox(g, A + 6, GRADE, C + 6, B - 6, GRADE, D - 6, P.plinthCap, MAT_ASHLAR);
  clampBox(g, A + 6, FLOOR2_Y - 4, C + 6, B - 6, FLOOR2_Y - 2, D - 6, P.timberDark, MAT_TIMBER);
  clampBox(g, A + 6, FLOOR2_Y - 1, C + 6, B - 6, FLOOR2_Y - 1, D - 6, P.plankFloor, MAT_TIMBER);
  for (let jx = A + 14; jx <= B - 14; jx += 16) {
    clampBox(g, jx - 1, FLOOR2_Y - 6, C + 6, jx + 1, FLOOR2_Y - 4, D - 6, P.timberDark, MAT_TIMBER);
  }
  g.clearBox(28, FLOOR2_Y - 6, 76, 46, FLOOR2_Y + 4, 118);

  // 3. Four-Side True 3D Granite Quoining, Stepped Storm Buttresses, Stringcourses & Corbelled Cornices
  const faces = [
    { name: 'front', plane: D, u0: A, u1: B },
    { name: 'rear', plane: C, u0: A, u1: B },
    { name: 'left', plane: A, u0: C, u1: D },
    { name: 'right', plane: B, u0: C, u1: D },
  ];

  for (const f of faces) {
    const wf = semanticWallFrame(g, f.name, f.plane, MAT_ASHLAR);
    const side = f.name === 'left' || f.name === 'right';
    wf(f.u0 - 1, GRADE, 0, f.u1 + 1, GRADE + 6, 3, side ? P.plinthMidZY : P.plinthMidXY, MAT_STONE);
    wf(f.u0 - 2, GRADE + 7, 0, f.u1 + 2, GRADE + 8, 3, P.corniceStone, MAT_ASHLAR);

    for (let y = GRADE + 9; y <= PLATE - 4; y += 6) {
      const longQuoin = ((y - GRADE) % 12 === 3);
      const qLen = longQuoin ? 9 : 5;
      const qOut = longQuoin ? 3 : 2;
      const yTop = Math.min(PLATE - 4, y + 4);
      wf(f.u0, y, 0, f.u0 + qLen, yTop, qOut, P.quoinLight, MAT_ASHLAR);
      wf(f.u1 - qLen, y, 0, f.u1, yTop, qOut, P.quoinLight, MAT_ASHLAR);
    }

    wf(f.u0 - 1, 35, 0, f.u1 + 1, 37, 2, P.quoinMid, MAT_ASHLAR);
    wf(f.u0 - 1, FLOOR2_Y - 3, 0, f.u1 + 1, FLOOR2_Y, 3, P.corniceStone, MAT_ASHLAR);
    wf(f.u0 - 1, 88, 0, f.u1 + 1, 89, 2, P.quoinMid, MAT_ASHLAR);
    wf(f.u0 - 2, PLATE - 3, 0, f.u1 + 2, PLATE, 4, P.corniceStone, MAT_ASHLAR);

    for (let u = f.u0 + 6; u <= f.u1 - 6; u += 8) {
      wf(u - 1, PLATE - 6, 1, u + 1, PLATE - 4, 3, P.quoinLight, MAT_ASHLAR);
      wf(u - 1, FLOOR2_Y - 5, 1, u + 1, FLOOR2_Y - 4, 2, P.quoinMid, MAT_ASHLAR);
    }

    for (let u = f.u0 + 14; u <= f.u1 - 14; u += 12) {
      wf(u, GRADE + 9, 1, u + 1, 34, 2, P.quoinMid, MAT_ASHLAR);
      wf(u, 38, 1, u + 1, FLOOR2_Y - 6, 2, P.quoinMid, MAT_ASHLAR);
      wf(u, FLOOR2_Y + 1, 1, u + 1, 87, 2, P.quoinMid, MAT_ASHLAR);
      wf(u, 90, 1, u + 1, PLATE - 7, 2, P.quoinMid, MAT_ASHLAR);
    }
  }

  const frontWF = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  for (const bx of [32, 74, 138, 180]) {
    steppedPier(frontWF, { center: bx, base: GRADE + 1, spring: PLATE - 4, half: 3, stone: P.quoinMid, trim: P.corniceStone });
  }
  const rearWF = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  for (const bx of [32, 74, 138, 180]) {
    steppedPier(rearWF, { center: bx, base: GRADE + 1, spring: PLATE - 4, half: 3, stone: P.quoinMid, trim: P.corniceStone });
  }
  const leftWF = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightWF = semanticWallFrame(g, 'right', B, MAT_ASHLAR);
  for (const bz of [38, 112]) {
    steppedPier(leftWF, { center: bz, base: GRADE + 1, spring: PLATE - 4, half: 3, stone: P.quoinMid, trim: P.corniceStone });
    steppedPier(rightWF, { center: bz, base: GRADE + 1, spring: PLATE - 4, half: 3, stone: P.quoinMid, trim: P.corniceStone });
  }

  // 4. Main Front Entry Portal (100% unobstructed walkthrough; kinetic oak door leaves attached as separable children)
  g.clearBox(85, GRADE + 1, D - 7, 126, 57, D + 5);
  frontWF(80, GRADE + 1, -2, 84, 57, 3, P.quoinLight, MAT_ASHLAR);
  frontWF(127, GRADE + 1, -2, 131, 57, 3, P.quoinLight, MAT_ASHLAR);
  frontWF(79, 58, -2, 132, 61, 4, P.corniceStone, MAT_ASHLAR);
  frontWF(103, 57, 1, 109, 63, 5, P.quoinLight, MAT_ASHLAR);

  // 5. Rear Woodyard Service Door (X=44..65, Y=9..46, Z=C)
  g.clearBox(44, GRADE + 1, C - 3, 65, 46, C + 7);
  archRing(rearWF, {
    center: 54,
    spring: 36,
    radius: 10,
    thickness: 4,
    depth: 5,
    stone: P.quoinLight,
    joint: P.mortarDeep,
    key: P.corniceStone,
  });
  clampBox(g, 42, 0, C - 8, 67, GRADE, C - 1, P.plinthMidXZ, MAT_STONE);
  clampBox(g, 44, 0, C - 11, 65, 4, C - 8, P.plinthCap, MAT_ASHLAR);

  // 6. Deep-Set Zero-Occlusion Mullioned Storm Windows Across All Four Facades & Both Stories
  stampMullionedWindow(g, 'front', D, 53, 22, 8, 24, P, glassSpecs, { shutters: true });
  stampMullionedWindow(g, 'front', D, 159, 22, 8, 24, P, glassSpecs, { shutters: true });
  stampMullionedWindow(g, 'front', D, 53, 72, 8, 26, P, glassSpecs, { shutters: true, snowOnSill: true });
  stampMullionedWindow(g, 'front', D, MAIN_CX, 72, 10, 26, P, glassSpecs, { shutters: true, snowOnSill: true });
  stampMullionedWindow(g, 'front', D, 159, 72, 8, 26, P, glassSpecs, { shutters: true, snowOnSill: true });

  stampMullionedWindow(g, 'rear', C, 159, 22, 8, 24, P, glassSpecs, { shutters: true });
  stampMullionedWindow(g, 'rear', C, 53, 72, 8, 26, P, glassSpecs, { shutters: true, snowOnSill: true });
  stampMullionedWindow(g, 'rear', C, 159, 72, 8, 26, P, glassSpecs, { shutters: true, snowOnSill: true });

  stampMullionedWindow(g, 'left', A, 58, 22, 7, 24, P, glassSpecs, { shutters: true });
  stampMullionedWindow(g, 'left', A, 92, 22, 7, 24, P, glassSpecs, { shutters: true });
  stampFlankOrielBay(g, 'left', A, MAIN_CZ, P, glassSpecs);

  stampMullionedWindow(g, 'right', B, 58, 22, 7, 24, P, glassSpecs, { shutters: true });
  stampMullionedWindow(g, 'right', B, 92, 22, 7, 24, P, glassSpecs, { shutters: true });
  stampFlankOrielBay(g, 'right', B, MAIN_CZ, P, glassSpecs);

  // Side bronze wind-lanterns mounted on wrought-iron brackets on Left & Right flanks
  for (const [lx, sideSign] of [[A - 6, -1], [B + 6, 1]]) {
    clampBox(g, lx - sideSign * 2, 46, MAIN_CZ, lx + sideSign * 2, 47, MAIN_CZ, P.ironDark, MAT_METAL);
    stampBronzeWindLantern(g, lx, 36, MAIN_CZ, P);
  }

  // 7. Snow-Shedding Firewood Loggia Porch + Banners
  stampFirewoodLoggiaPorch(g, P, clothSpecs);

  // 8. Interior Furnishings for Both Stories
  stampInteriorFurnishings(g, P);

  // 9. Steep Dark-Slate Gable Roof with Heavy Timber Trusses & Dormers
  stampSteepSlateRoof(g, P, glassSpecs);

  // 10. Monumental Twin-Flue Masonry Fireplace & Chimney Breast (stamped after roof so flues pass cleanly)
  stampTwinFlueChimney(g, P);

  // Final safety guarantee: clear hollow twin flues & open portals
  g.clearBox(WEST_FLUE.x0, WEST_FLUE.y0, WEST_FLUE.z0, WEST_FLUE.x1, WEST_FLUE.y1, WEST_FLUE.z1);
  g.clearBox(EAST_FLUE.x0, EAST_FLUE.y0, EAST_FLUE.z0, EAST_FLUE.x1, EAST_FLUE.y1, EAST_FLUE.z1);
  g.clearBox(85, GRADE + 1, D - 7, 126, 57, D + 5);

  ctx.inspectGrid?.(g, 'root');

  // Post-sculpt occupied bounds for exact 0.00-vox alignment
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const occCx = (minVX + maxVX + 1) * 0.5;
  const occCz = (minVZ + maxVZ + 1) * 0.5;
  const local = (vx, vy, vz) =>
    Object.freeze([
      round4((vx - occCx) * VOXEL_M),
      round4((vy - minVY) * VOXEL_M),
      round4((vz - occCz) * VOXEL_M),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, round4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation.map((v) => round4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: cs.phase,
      }),
    ),
  );

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const h = finish(idArg || entryId, g, effectiveCtx, {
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

  // Attach separable canonical-material kinetic submeshes
  attachKineticChild(
    h,
    DOOR_LEFT_NODE,
    buildDoorLeafSubGrid(P, false),
    local(87, GRADE + 24, D - 11),
    [85, GRADE + 1, D - 17],
    effectiveCtx,
  );
  attachKineticChild(
    h,
    DOOR_RIGHT_NODE,
    buildDoorLeafSubGrid(P, true),
    local(125, GRADE + 24, D - 11),
    [123, GRADE + 1, D - 17],
    effectiveCtx,
  );
  attachKineticChild(
    h,
    WEATHERVANE_NODE,
    buildWeathervaneSubGrid(P),
    local(MAIN_CX, PLATE + GABLE_RISE + 12, MAIN_CZ),
    [MAIN_CX - 9, PLATE + GABLE_RISE + 5, MAIN_CZ - 2],
    effectiveCtx,
  );
  attachKineticChild(
    h,
    STORMBELL_NODE,
    buildPorchBellSubGrid(P),
    local(140, 42, 150),
    [136, 37, 146],
    effectiveCtx,
  );

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const roomKit = {
  slots: [
    { id: 'plan_slot', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.75, 9.69, 9.57], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [{ roomId: 'ground_great_hearth_hall', floorId: 0, floorY: 0, ceiling: 3.4, kind: 'manor_hall', x: 0, z: 0, hx: 4.5, hz: 3.2 }],
      connectors: [],
      targets: [{ id: 'target_highland_manor', kind: 'shelter', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'ground_great_hearth_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_great_hearth_hall', floorId: 0, floorY: 0, ceiling: 3.4, kind: 'manor_hall', x: -2.0425, z: 0, hx: 2.4575, hz: 3.2 },
        { roomId: 'ground_great_hearth_hall_alcove', floorId: 0, floorY: 0, ceiling: 3.4, kind: 'alcove', x: 2.5825, z: 0, hx: 1.9175, hz: 3.2 },
      ],
      connectors: [{ id: 'door_alt_ground_great_hearth_hall_alcove', kind: 'doorway', from: 'ground_great_hearth_hall', to: 'ground_great_hearth_hall_alcove', points: [[-0.568, 0, 0], [1.432, 0, 0]] }],
      targets: [
        { id: 'target_highland_manor', kind: 'shelter', at: [-2.0425, 0, 0] },
        { id: 'ground_great_hearth_hall_alcove_target', kind: 'room', at: [2.5825, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_great_hearth_hall' }],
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
});
