/**
 * @file src/content/packs/cultures/marches_ironthorn/la32_it_bld_smoked_larch_pelt_storehouse.js
 * Unified Single Gold Version (Batch L2-Arch #29) — Frostgate Commercial Landmark:
 * `c3_it_bld_smoked_larch_pelt_storehouse` (北境烟熏落叶松皮毛军需库 / Northern Smoked-Larch Pelt and Quartermaster Storehouse).
 *
 * Craft & Engineering Guarantees (`0.0625m` Teardown/SoD Parity):
 * - Zero `matte_voxel` (ID 29): 100% canonical semantic materials (`stone`, `ashlar`, `timber`,
 *   `endgrain`, `tile`, `fur`, `forged_metal`, `iron`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent painters (`plane: 'xy'|'zy'|'xz'`, `stepU=1, stepV=1`) with horizontal
 *   smoked-larch saddle-notched log courses, golden projecting endgrain log butts, frost-granite
 *   pier plinth with recessed iron frost-vent grates, and steep snow-shedding iron-slate roofs.
 * - Slope-ready frost-granite damp-proof plinth (`GRADE = 16`, `ORIGIN_Y = -1.0m`), zero-drift
 *   LOD0/LOD1 Y-shift, and proper LOD1 downsampling (`_buildRoomKitBase(idArg, ctx)`).
 * - Walkable two-story quartermaster interior with unobstructed South cargo portal, East lean-to
 *   doorway, 2F loft loading bay, continuous 16-tread red-pine staircase, tally counter, fur bales,
 *   West pelt-smoking drying hearth with continuous vertical hollow iron chimney flue, East lean-to
 *   with snow-wolf & grizzly-bear pelt drying racks, firewood cordwood, and 100% dry closed-shell
 *   pelt-tanning stone trough (`fluidContainers`, 0 baked water voxels).
 * - Zero occluded glazing (`plane + 0.5 + sign * -3.0`, zero `__arch46SanitizeHandle` hack), zero
 *   floating/dropped/shifted/declipped cloth (2 garrison banners on solid 2F larch piers with brass
 *   collars at `t = -0.4, 0, +0.4` + East lean-to wolf-pelt drape `kind: 'bunting'`).
 * - Three separable canonical-material kinetic submeshes (`storehouse_gable_hoist_arm` oscillating,
 *   `storehouse_cargo_shutter_leaf` rotating actuator, `storehouse_roof_wind_vane` rotating without
 *   `amplitude`) registered with exact voxel offsets.
 * - Reconciled 9-socket union (`p5b + la32`), `storageProfile.slots === 24` matching
 *   `storage_pelt_crates`, `roomKit`, and frozen 10-field `frontageSpec` exposed on all 5 sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_it_bld_smoked_larch_pelt_storehouse';
export const entryId = id;
export const ASSET_ID = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.0m frost-granite damp-proof foundation skirt
const ORIGIN_Y = -(GRADE * VS); // -1.0m

const GX = 188;
const GY = 172;
const GZ = 152;

// Main smoked-larch log storehouse footprint (128 x 94 vox = 8.0m x 5.875m)
const A = 20;
const B = 148;
const C = 20;
const D = 114;
const MID_X = 84;
const WALL_T = 5;
const FL1_Y = GRADE + 48; // 64 (+3.0m)
const PLATE_Y = 108; // +5.75m
const RIDGE_Y = 152; // +8.5m
const Z_CENTER = Math.round((C + D) * 0.5); // 67

// South double iron-bound cargo portal (26 vox = 1.625m wide, 38 vox = 2.375m tall)
const DOOR_X0 = MID_X - 13; // 71
const DOOR_X1 = MID_X + 13; // 97
const DOOR_Y1 = GRADE + 38;

// West pelt-smoking drying hearth & continuous vertical hollow iron chimney flue
const CHIM_X0 = 7;
const CHIM_X1 = 21;
const CHIM_Z0 = 56;
const CHIM_Z1 = 76;
const FLUE_X0 = 11;
const FLUE_X1 = 15;
const FLUE_Z0 = 63;
const FLUE_Z1 = 69;
const CHIM_TOP_Y = 160;

// East lean-to dry-masonry pelt-tanning stone trough (0 baked water voxels)
const BASIN_X0 = 154;
const BASIN_X1 = 174;
const BASIN_Z0 = 84;
const BASIN_Z1 = 104;
const BASIN_FLOOR_Y = GRADE + 2; // 18 -> +0.125m
const BASIN_RIM_Y = GRADE + 9; // 25 -> +0.5625m
const BASIN_WATER_Y = GRADE + 7; // 23 -> +0.4375m

// Occupied envelope: X = 6..184 (179 vox = 11.1875m, cx = 95.5), Z = 14..146 (133 vox = 8.3125m, cz = 80.5)
const REF_CX = 95.5;
const REF_CZ = 80.5;
const r3 = (n) => +n.toFixed(3);
const r4 = (n) => +n.toFixed(4);
const toX = (gx) => r4((gx - REF_CX) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - REF_CZ) * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_FUR = 'fur';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const HOIST_NODE = 'storehouse_gable_hoist_arm';
const SHUTTER_NODE = 'storehouse_cargo_shutter_leaf';
const VANE_NODE = 'storehouse_roof_wind_vane';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
  voxelSizeMeters: VS,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'east_pelt_tanning_stone_trough',
    kind: 'dry_masonry_tanning_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 180,
    spillRimY: toY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'tanning_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toX((BASIN_X0 + BASIN_X1) * 0.5), y: toY(BASIN_RIM_Y), z: toZ((BASIN_Z0 + BASIN_Z1) * 0.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: HOIST_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.22,
    speed: 0.65,
    pivot: Object.freeze([toX(MID_X + 0.5), toY(PLATE_Y + 14), toZ(130.5)]),
  }),
  Object.freeze({
    node: SHUTTER_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.35,
    duration: 0.9,
    pivot: Object.freeze([toX(MID_X - 11), toY(FL1_Y + 19), toZ(D + 2.5)]),
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.0,
    pivot: Object.freeze([toX(MID_X + 0.5), toY(RIDGE_Y + 4), toZ(Z_CENTER + 0.5)]),
  }),
]);

function makeSocket(sockId, approach, contact, exit, opts = {}) {
  const rec = {
    id: sockId,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (opts.label) rec.label = opts.label;
  if (opts.part) rec.part = opts.part;
  return Object.freeze(rec);
}

const PORTAL_X = toX(MID_X + 0.5);
const PORTAL_Z = toZ(D);

export const interactionSockets = Object.freeze([
  // Reconciled union of p5b + la32 sockets
  makeSocket('sock_south_portal', [PORTAL_X, 0, toZ(142)], [PORTAL_X, 0, PORTAL_Z], [PORTAL_X, 0, toZ(100)], { label: '南侧包铁军需双开主门' }),
  makeSocket('sock_tally_counter', [toX(104), 0, toZ(92)], [toX(118), toY(GRADE + 14), toZ(88)], [toX(100), 0, toZ(96)], { label: '一层军需官毛皮点验木柜台' }),
  makeSocket('sock_pelt_crate_stack', [toX(96), 0, toZ(52)], [toX(106), toY(GRADE + 12), toZ(38)], [toX(92), 0, toZ(56)], { label: '一层东隅铁箍毛皮军需箱堆' }),
  makeSocket('sock_smoking_hearth', [toX(32), 0, toZ(66)], [toX(20), toY(GRADE + 10), toZ(66)], [toX(36), 0, toZ(66)], { label: '西侧熏皮烘干炉膛口' }),
  makeSocket('sock_gable_hoist', [PORTAL_X, 0, toZ(140)], [PORTAL_X, toY(PLATE_Y + 14), toZ(130.5)], [PORTAL_X, 0, toZ(144)], { label: '南山墙悬臂毛皮吊机', part: HOIST_NODE }),
  makeSocket('sock_loft_shutter', [PORTAL_X, toY(FL1_Y), toZ(104)], [toX(MID_X - 11), toY(FL1_Y + 19), toZ(D + 2.5)], [PORTAL_X, toY(FL1_Y), toZ(96)], { label: '二层南立面货口木闸门扇', part: SHUTTER_NODE }),
  makeSocket('sock_roof_vane', [PORTAL_X, toY(FL1_Y), toZ(Z_CENTER)], [PORTAL_X, toY(RIDGE_Y + 8), toZ(Z_CENTER + 0.5)], [PORTAL_X, toY(FL1_Y), toZ(Z_CENTER)], { label: '铁脊鹿角风向标', part: VANE_NODE }),
  makeSocket('sock_east_drying_rack', [toX(154), 0, toZ(64)], [toX(159), toY(GRADE + 18), toZ(49)], [toX(152), 0, toZ(68)], { label: '东侧披屋狼熊毛皮晾晒架' }),
  makeSocket('south_quartermaster_cargo_portal', [PORTAL_X, 0, toZ(144)], [PORTAL_X, 0, PORTAL_Z], [PORTAL_X, 0, toZ(146)], { label: '军需库南向装卸正门' }),
]);

export const furnishingMeta = Object.freeze({
  category: 'quartermaster_pelt_storehouse',
  functionalSlotType: 'quartermaster_pelt_storehouse',
  storageProfile: Object.freeze({
    kind: 'quartermaster_pelt_store',
    slots: 24,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door_storehouse_main', kind: 'door', socket: 'sock_south_portal', at: Object.freeze([PORTAL_X, 0, PORTAL_Z]) }),
    Object.freeze({ id: 'counter_quartermaster_tally', kind: 'counter', socket: 'sock_tally_counter', at: Object.freeze([toX(118), toY(GRADE + 14), toZ(88)]) }),
    Object.freeze({ id: 'storage_pelt_crates', kind: 'storage', slots: 24, accepts: Object.freeze(['pelt', 'fur', 'ration', 'arrow', 'crate']), socket: 'sock_pelt_crate_stack', at: Object.freeze([toX(106), toY(GRADE + 12), toZ(38)]) }),
    Object.freeze({ id: 'light_smoking_hearth', kind: 'light', socket: 'sock_smoking_hearth', at: Object.freeze([toX(20), toY(GRADE + 10), toZ(66)]) }),
    Object.freeze({ id: 'control_gable_hoist', kind: 'control', socket: 'sock_gable_hoist', node: HOIST_NODE, at: Object.freeze([PORTAL_X, toY(PLATE_Y + 14), toZ(130.5)]) }),
    Object.freeze({ id: 'door_loft_cargo_shutter', kind: 'door', socket: 'sock_loft_shutter', node: SHUTTER_NODE, at: Object.freeze([toX(MID_X - 11), toY(FL1_Y + 19), toZ(D + 2.5)]) }),
    Object.freeze({ id: 'control_roof_vane', kind: 'control', socket: 'sock_roof_vane', node: VANE_NODE, at: Object.freeze([PORTAL_X, toY(RIDGE_Y + 8), toZ(Z_CENTER + 0.5)]) }),
    Object.freeze({ id: 'display_east_pelt_rack', kind: 'display', socket: 'sock_east_drying_rack', at: Object.freeze([toX(159), toY(GRADE + 18), toZ(49)]), clearanceM: Object.freeze([1.4, 1.8, 0.5]), accepts: Object.freeze(['pelt', 'fur', 'cloak', 'herb_bundle', 'rope_coil', 'burlap_sack', 'lantern_small', 'crate']) }),
    Object.freeze({ id: 'quartermaster_entry_station', kind: 'station', domain: 'storehouse_receiving', socket: 'south_quartermaster_cargo_portal', at: Object.freeze([PORTAL_X, 0, PORTAL_Z]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.1875,
  depthM: 8.3125,
  storeyHeightsM: Object.freeze([r3((FL1_Y - GRADE) * VS), r3((PLATE_Y - FL1_Y) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'loading_porch_loft_hatch_and_gable_hoist_facade',
      planeCoordM: 4.1563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.1875,
      flushFace: false,
      cornerType: 'saddle_notched_smoked_larch_log_butt_corner',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'iron_grated_log_wall_and_buttress_facade',
      planeCoordM: -4.1563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.1875,
      flushFace: false,
      cornerType: 'saddle_notched_smoked_larch_log_butt_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_smokehouse_iron_chimney_elevation',
      planeCoordM: -5.5938,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.3125,
      flushFace: false,
      cornerType: 'saddle_notched_smoked_larch_log_butt_corner',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_pelt_drying_leanto_and_tanning_trough_elevation',
      planeCoordM: 5.5938,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.3125,
      flushFace: false,
      cornerType: 'saddle_notched_smoked_larch_log_butt_corner',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_south_portal',
      portId: 'door_storehouse_main',
      role: 'south_quartermaster_cargo_portal',
      at: Object.freeze([PORTAL_X, 0, PORTAL_Z]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.625,
      clearHeightM: 2.375,
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'south_quartermaster_cargo_portal',
      portId: 'quartermaster_entry_station',
      role: 'east_lean_to_shed_door',
      at: Object.freeze([toX(B), 0, toZ(66)]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: 1.25,
      clearHeightM: 2.25,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_ironthorn_smoked_larch_storehouse',
      minX: -5.5938,
      maxX: 5.5938,
      minZ: -4.1563,
      maxZ: 4.1563,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'frost_granite_damp_proof_pier_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'frost_granite_pier_plinth_base',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironthorn_frost_granite',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'saddle_notched_smoked_larch_logs',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironthorn_smoked_larch_log',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([0, 5.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_porch_storm_lantern_west',
      kind: 'forged_iron_storm_lantern',
      at: Object.freeze([toX(MID_X - 18), toY(GRADE + 32), toZ(130)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.875,
    }),
    Object.freeze({
      id: 'fix_porch_storm_lantern_east',
      kind: 'forged_iron_storm_lantern',
      at: Object.freeze([toX(MID_X + 18), toY(GRADE + 32), toZ(130)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.875,
    }),
    Object.freeze({
      id: 'fix_south_gable_pelt_hoist',
      kind: 'cantilevered_pelt_bale_hoist',
      at: Object.freeze([PORTAL_X, toY(PLATE_Y + 14), toZ(130.5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 5.5,
    }),
  ]),
});

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '北境烟熏落叶松皮毛军需库',
  nameEn: 'Northern Smoked-Larch Pelt and Quartermaster Storehouse',
  lore: '铁荆边军囤积越冬狼熊毛皮大氅、风干肉条与军需箭矢的烟熏落叶松原木高台库房，下承防潮黑花岗岩高墩地基，上覆防雪重铁陡坡板岩瓦顶，东侧披屋檐下设外挂晾皮木架、劈柴垛与干砌硝皮石槽，西侧配贯通铁烟囱熏皮烘干炉。',
  category: 'building',
  polityId: 'marches_ironthorn',
  buildingRole: 'quartermaster_pelt_storehouse',
  tags: Object.freeze(['culture', 'marches_ironthorn', 'building', 'storehouse', 'lean_to_shed', 'smoked_larch']),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'smoked_larch_pelt_storehouse',
  name: ASSET_META.name,
  nameEn: ASSET_META.nameEn,
  polityId: 'marches_ironthorn',
  category: 'building',
  buildingRole: 'quartermaster_pelt_storehouse',
  massingTopology: 'lean_to_shed',
  defaultConditionGrade: 'weathered_commoner',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  span: Object.freeze([179, 164, 133]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  foundationDepthM: 1.0,
  doorClearWidthM: 1.625,
  doorClearHeightM: 2.375,
  buildingMotif: 'smoked_larch_pelt_racks',
  useSmokedLarchWalls: true,
  fluidContainers,
  frontageSpec,
  waterBasin: Object.freeze({
    id: 'east_pelt_tanning_stone_trough',
    kind: 'dry_masonry_tanning_trough',
    floorY: toY(BASIN_FLOOR_Y),
    rimY: toY(BASIN_RIM_Y),
    waterLevelY: toY(BASIN_WATER_Y),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(BASIN_X0 + 2), y: toY(BASIN_FLOOR_Y), z: toZ(BASIN_Z0 + 2) }),
      max: Object.freeze({ x: toX(BASIN_X1 - 2), y: toY(BASIN_RIM_Y), z: toZ(BASIN_Z1 - 2) }),
    }),
  }),
  lore: ASSET_META.lore,
  tags: ASSET_META.tags,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  polityId: spec.polityId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  entryId,
  walkable: true,
  stories: 2,
  floorCount: 2,
  floors: Object.freeze([0, toY(FL1_Y)]),
  groundFloorY: 0,
  upperFloorY: toY(FL1_Y),
  ceilingClearHeightM: 2.75,
  storyHeightsMeters: Object.freeze([r4((FL1_Y - GRADE) * VS), r4((PLATE_Y - FL1_Y) * VS)]),
  plan: facadePlan,
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_quartermaster_cargo_portal',
      facing: 'south',
      position: Object.freeze({ x: PORTAL_X, y: 0, z: PORTAL_Z }),
      widthM: 1.625,
      heightM: 2.375,
    }),
    Object.freeze({
      id: 'east_lean_to_shed_door',
      facing: 'east',
      position: Object.freeze({ x: toX(B), y: 0, z: toZ(66) }),
      widthM: 1.25,
      heightM: 2.25,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_pelt_receiving_hall',
      label: '一层毛皮分拣与军需收发厅',
      floor: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(A + WALL_T), y: 0, z: toZ(C + WALL_T) }),
        max: Object.freeze({ x: toX(B - WALL_T), y: toY(FL1_Y - 2), z: toZ(D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_pelt_curing_loft',
      label: '二层熏制毛皮风干阁楼',
      floor: 2,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(A + WALL_T), y: toY(FL1_Y), z: toZ(C + WALL_T) }),
        max: Object.freeze({ x: toX(B - WALL_T), y: toY(PLATE_Y - 2), z: toZ(D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'east_drying_rack_lean_to',
      label: '东侧披屋晾皮架与硝皮区',
      floor: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(B + 1), y: 0, z: toZ(26) }),
        max: Object.freeze({ x: toX(180), y: toY(62), z: toZ(110) }),
      }),
    }),
  ]),
  waterBasins: Object.freeze([spec.waterBasin]),
  fluidContainers,
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_pelt_smoking_drying_hearth',
        kind: 'smokehouse_drying_hearth',
        flueHollow: true,
        hearthCenter: Object.freeze({ x: toX((FLUE_X0 + FLUE_X1) * 0.5), y: toY(GRADE + 4), z: toZ((FLUE_Z0 + FLUE_Z1) * 0.5) }),
        chimneyCrown: Object.freeze({ x: toX((FLUE_X0 + FLUE_X1) * 0.5), y: toY(CHIM_TOP_Y), z: toZ((FLUE_Z0 + FLUE_Z1) * 0.5) }),
        flueBounds: Object.freeze({
          min: Object.freeze({ x: toX(FLUE_X0), y: toY(GRADE + 6), z: toZ(FLUE_Z0) }),
          max: Object.freeze({ x: toX(FLUE_X1), y: toY(CHIM_TOP_Y), z: toZ(FLUE_Z1) }),
        }),
      }),
    ]),
    hoistCrane: Object.freeze({ id: 'south_gable_pelt_hoist_crane', position: Object.freeze({ x: PORTAL_X, y: toY(130), z: toZ(128) }) }),
    tallyCounter: Object.freeze({ id: 'quartermaster_larch_tally_counter', position: Object.freeze({ x: toX(118), y: 0, z: toZ(88) }) }),
  }),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'northwest_redpine_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      treads: 16,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(28), y: 0, z: toZ(28) }),
        max: Object.freeze({ x: toX(44), y: toY(FL1_Y), z: toZ(92) }),
      }),
    }),
  ]),
});

const PAL = Object.freeze({
  granitePlinth: 0x3a414d,
  graniteSole: 0x313742,
  graniteCoping: 0x4c5461,
  larchLower: 0x573a26,
  larchUpper: 0x66452e,
  darkLarch: 0x3b2618,
  redPine: 0x885f3f,
  endgrainPine: 0xb88456,
  slateRoof: 0x3a434f,
  slateDark: 0x222933,
  blackIron: 0x242830,
  ironMid: 0x38404d,
  brass: 0xc29240,
  brassBright: 0xdca94e,
  wolfLight: 0xe2e8f0,
  wolfMid: 0x9aa5b5,
  bearFur: 0x594233,
  crimsonBanner: 0x8c2323,
  lanternAmber: 0xffb838,
  emberGlow: 0xe85d22,
});

function orthoPaint(kind, base, plane, stepU = 1, stepV = 1) {
  const fn = paint(kind, base, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
    if (plane === 'zy') return fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
  };
}

function buildPainters() {
  const larchLowXY = orthoPaint('timber', PAL.larchLower, 'xy', 1, 1);
  const larchLowZY = orthoPaint('timber', PAL.larchLower, 'zy', 1, 1);
  const larchUpXY = orthoPaint('timber', PAL.larchUpper, 'xy', 1, 1);
  const larchUpZY = orthoPaint('timber', PAL.larchUpper, 'zy', 1, 1);
  const addLogSeams = (fn) => (x, y, z) => ((y % 6) === 0 ? PAL.darkLarch : fn(x, y, z));
  const slateA = orthoPaint('tile', PAL.slateRoof, 'xz', 2, 2);
  const slateB = orthoPaint('tile', PAL.slateDark, 'xz', 2, 2);
  return {
    graniteXY: orthoPaint('ashlar', PAL.granitePlinth, 'xy', 1, 1),
    graniteZY: orthoPaint('ashlar', PAL.granitePlinth, 'zy', 1, 1),
    graniteSoleXZ: orthoPaint('ashlar', PAL.graniteSole, 'xz', 2, 2),
    graniteCapXZ: orthoPaint('ashlar', PAL.graniteCoping, 'xz', 2, 2),
    graniteCapXY: orthoPaint('ashlar', PAL.graniteCoping, 'xy', 2, 2),
    larchLowXY: addLogSeams(larchLowXY),
    larchLowZY: addLogSeams(larchLowZY),
    larchUpXY: addLogSeams(larchUpXY),
    larchUpZY: addLogSeams(larchUpZY),
    darkLarch: orthoPaint('timber', PAL.darkLarch, 'xy', 2, 2),
    redPineXZ: orthoPaint('timber', PAL.redPine, 'xz', 2, 2),
    redPineXY: orthoPaint('timber', PAL.redPine, 'xy', 2, 2),
    endgrain: orthoPaint('timber', PAL.endgrainPine, 'xy', 2, 2),
    slate: (x, y, z) => (Math.floor(y / 4) % 2 === 0 ? slateA(x, y, z) : slateB(x, y, z)),
    wolfLight: orthoPaint('fur', PAL.wolfLight, 'xy', 1, 1),
    wolfMid: orthoPaint('fur', PAL.wolfMid, 'xy', 1, 1),
    bearFur: orthoPaint('fur', PAL.bearFur, 'xy', 1, 1),
    blackIron: orthoPaint('metal', PAL.blackIron, 'xy', 2, 2),
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colOrFn, mat = MAT_TIMBER) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(GX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(GY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(GZ - 1, Math.max(z0, z1));
  g.box(xa, ya, za, xb, yb, zb, colOrFn, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(GX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(GY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(GZ - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      clearBox(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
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

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, PAL.blackIron, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, PAL.blackIron, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, PAL.blackIron, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, PAL.brass, MAT_BRASS);
  }
}

function buildGranitePierPlinth(g, P) {
  // Main storehouse elevated damp-proof frost-granite plinth
  fillBox(g, A - 3, 0, C - 3, B + 3, GRADE - 4, D + 3, P.graniteXY, MAT_STONE);
  fillBox(g, A - 3, 0, C - 3, A + 1, GRADE - 4, D + 3, P.graniteZY, MAT_STONE);
  fillBox(g, B - 1, 0, C - 3, B + 3, GRADE - 4, D + 3, P.graniteZY, MAT_STONE);
  fillBox(g, A - 4, GRADE - 3, C - 4, B + 4, GRADE - 1, D + 4, P.graniteCapXZ, MAT_ASHLAR);
  clearBox(g, A + 5, 3, C + 5, B - 5, GRADE - 3, D - 5);
  fillBox(g, A, GRADE - 2, C, B, GRADE - 1, D, P.redPineXZ, MAT_TIMBER);

  // Damp-proof granite stone pier relief recesses & forged-iron frost grates
  for (let x = A + 10; x <= B - 16; x += 22) {
    clearBox(g, x, 4, C - 3, x + 8, GRADE - 5, C - 2);
    clearBox(g, x, 4, D + 2, x + 8, GRADE - 5, D + 3);
    fillBox(g, x + 4, 4, C - 2, x + 4, GRADE - 5, C - 2, PAL.blackIron, MAT_IRON);
    fillBox(g, x + 4, 4, D + 2, x + 4, GRADE - 5, D + 2, PAL.blackIron, MAT_IRON);
  }
  for (let z = C + 10; z <= D - 16; z += 22) {
    clearBox(g, A - 3, 4, z, A - 2, GRADE - 5, z + 8);
    fillBox(g, A - 2, 4, z + 4, A - 2, GRADE - 5, z + 4, PAL.blackIron, MAT_IRON);
  }

  // South covered loading porch plinth & wide granite loading steps
  fillBox(g, MID_X - 26, 0, D + 1, MID_X + 26, GRADE - 4, 134, P.graniteXY, MAT_STONE);
  fillBox(g, MID_X - 27, GRADE - 3, D + 1, MID_X + 27, GRADE - 1, 135, P.graniteCapXZ, MAT_ASHLAR);
  clearBox(g, MID_X - 18, 3, D + 5, MID_X + 18, GRADE - 3, 128);
  fillBox(g, MID_X - 25, GRADE - 2, D + 1, MID_X + 25, GRADE - 1, 133, P.redPineXZ, MAT_TIMBER);
  fillBox(g, MID_X - 18, 0, 136, MID_X + 18, GRADE - 4, 141, P.graniteCapXZ, MAT_ASHLAR);
  fillBox(g, MID_X - 16, 0, 142, MID_X + 16, GRADE - 8, 146, P.graniteSoleXZ, MAT_STONE);

  // East lean-to pelt-drying & firewood shed plinth
  fillBox(g, B + 1, 0, 26, 181, GRADE - 4, 110, P.graniteZY, MAT_STONE);
  fillBox(g, B + 1, GRADE - 3, 25, 182, GRADE - 1, 111, P.graniteCapXZ, MAT_ASHLAR);
  clearBox(g, B + 6, 3, 32, 174, GRADE - 3, 104);
  fillBox(g, B + 1, GRADE - 2, 27, 180, GRADE - 1, 109, P.graniteSoleXZ, MAT_STONE);

  // West smokehouse hearth stone footing
  fillBox(g, CHIM_X0 - 1, 0, CHIM_Z0 - 1, A - 1, GRADE - 1, CHIM_Z1 + 1, P.graniteZY, MAT_STONE);
}

// Zero-occlusion iron-grated frost window (surround FIRST -> clearBox -> iron grate d=-1..0 -> glass d=-3.0)
function buildIronGratedWindow(g, face, uCenter, y0, y1, halfW, P, glassSpecs, opts = {}) {
  const { shutters = true, ironGrate = true } = opts;
  const plane = face === 'front' ? D : face === 'rear' ? C : face === 'left' ? A : B;
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // 1. Heavy smoked-larch window casing, projecting sill, iron lintel & red-pine shutters FIRST
  stamp(u0 - 2, y0 - 2, -2, u1 + 2, y0 - 1, 3, P.darkLarch, MAT_TIMBER);
  stamp(u0 - 2, y0, -2, u0 - 1, y1 + 1, 2, P.darkLarch, MAT_TIMBER);
  stamp(u1 + 1, y0, -2, u1 + 2, y1 + 1, 2, P.darkLarch, MAT_TIMBER);
  stamp(u0 - 3, y1 + 1, -1, u1 + 3, y1 + 3, 3, PAL.blackIron, MAT_IRON);

  if (shutters) {
    const shW = Math.max(4, Math.floor(halfW * 0.72));
    for (const dir of [-1, 1]) {
      const su0 = dir < 0 ? u0 - 2 - shW : u1 + 3;
      const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shW;
      stamp(su0, y0, 1, su1, y1, 2, P.redPineXY, MAT_TIMBER);
      stamp(dir < 0 ? su1 - 2 : su0, y0 + 3, 2, dir < 0 ? su1 : su0 + 2, y0 + 4, 2, PAL.blackIron, MAT_IRON);
      stamp(dir < 0 ? su1 - 2 : su0, y1 - 4, 2, dir < 0 ? su1 : su0 + 2, y1 - 3, 2, PAL.blackIron, MAT_IRON);
    }
  }

  // 2. Carve deep unobstructed aperture AFTER surround
  const c0 = side ? [plane + sign * -8, y0, u0] : [u0, y0, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);

  // 3. Exterior forged-iron security cross-grate at d = -1..0
  if (ironGrate) {
    const yMid = Math.floor((y0 + y1) * 0.5);
    stamp(uCenter, y0, -1, uCenter, y1, 0, PAL.blackIron, MAT_IRON);
    stamp(u0, yMid, -1, u1, yMid, 0, PAL.blackIron, MAT_IRON);
  }

  // 4. Translucent glass pane cleanly inside open air reveal at d = -3.0 with +0.5 center offset
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (y0 + y1 + 1) * 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((y1 - y0 - 1) * VS)],
    tint: 0xd0e2eb,
    opacity: 0.44,
  });
}

function buildSmokedLarchWallsPorchAndLeanTo(g, P, glassSpecs, clothSpecs) {
  // 1. Two-story saddle-notched smoked-larch log shell (orthogonal xy/zy skins)
  fillBox(g, A, GRADE, C, B, FL1_Y, C + WALL_T - 1, P.larchLowXY, MAT_TIMBER);
  fillBox(g, A, GRADE, D - WALL_T + 1, B, FL1_Y, D, P.larchLowXY, MAT_TIMBER);
  fillBox(g, A, GRADE, C, A + WALL_T - 1, FL1_Y, D, P.larchLowZY, MAT_TIMBER);
  fillBox(g, B - WALL_T + 1, GRADE, C, B, FL1_Y, D, P.larchLowZY, MAT_TIMBER);

  fillBox(g, A, FL1_Y + 1, C, B, PLATE_Y, C + WALL_T - 1, P.larchUpXY, MAT_TIMBER);
  fillBox(g, A, FL1_Y + 1, D - WALL_T + 1, B, PLATE_Y, D, P.larchUpXY, MAT_TIMBER);
  fillBox(g, A, FL1_Y + 1, C, A + WALL_T - 1, PLATE_Y, D, P.larchUpZY, MAT_TIMBER);
  fillBox(g, B - WALL_T + 1, FL1_Y + 1, C, B, PLATE_Y, D, P.larchUpZY, MAT_TIMBER);

  // 2. Saddle-notched charred-larch corner log pilasters & projecting golden endgrain log butts
  for (const qx of [A, B - 4]) {
    for (const qz of [C, D - 4]) {
      fillBox(g, qx - 4, GRADE, qz, qx + 8, PLATE_Y - 1, qz + 4, P.darkLarch, MAT_TIMBER);
      fillBox(g, qx, GRADE, qz - 4, qx + 4, PLATE_Y - 1, qz + 8, P.darkLarch, MAT_TIMBER);
      for (let ly = GRADE + 3; ly <= PLATE_Y - 5; ly += 10) {
        fillBox(g, qx - 4, ly, qz + 1, qx - 4, ly + 3, qz + 3, P.endgrain, MAT_ENDGRAIN);
        fillBox(g, qx + 8, ly, qz + 1, qx + 8, ly + 3, qz + 3, P.endgrain, MAT_ENDGRAIN);
        fillBox(g, qx + 1, ly + 4, qz - 4, qx + 3, ly + 7, qz - 4, P.endgrain, MAT_ENDGRAIN);
        fillBox(g, qx + 1, ly + 4, qz + 8, qx + 3, ly + 7, qz + 8, P.endgrain, MAT_ENDGRAIN);
      }
    }
  }

  // Vertical timber buttress pilasters & forged black-iron tie-strap bands
  for (const bx of [A + 28, A + 56, B - 56, B - 28]) {
    fillBox(g, bx - 2, GRADE, C - 4, bx + 2, PLATE_Y - 1, C - 1, P.darkLarch, MAT_TIMBER);
    fillBox(g, bx - 3, GRADE, C - 5, bx + 3, GRADE + 10, C - 1, P.graniteXY, MAT_STONE);
    fillBox(g, bx - 2, GRADE + 16, C - 5, bx + 2, GRADE + 18, C - 1, PAL.blackIron, MAT_IRON);
    fillBox(g, bx - 2, FL1_Y - 1, C - 5, bx + 2, FL1_Y + 1, C - 1, PAL.blackIron, MAT_IRON);
  }
  for (const bx of [A + 26, B - 26]) {
    fillBox(g, bx - 2, GRADE, D + 1, bx + 2, PLATE_Y - 1, D + 4, P.darkLarch, MAT_TIMBER);
    fillBox(g, bx - 3, GRADE, D + 1, bx + 3, GRADE + 10, D + 5, P.graniteXY, MAT_STONE);
  }
  for (const wz of [C + 20, D - 20]) {
    fillBox(g, A - 4, GRADE, wz - 2, A - 1, PLATE_Y - 1, wz + 2, P.darkLarch, MAT_TIMBER);
    fillBox(g, A - 5, GRADE, wz - 3, A - 1, GRADE + 10, wz + 3, P.graniteZY, MAT_STONE);
    fillBox(g, A - 5, FL1_Y - 1, wz - 2, A - 1, FL1_Y + 1, wz + 2, PAL.blackIron, MAT_IRON);
  }
  for (const ez of [C + 24, D - 24]) {
    fillBox(g, B + 1, FL1_Y + 4, ez - 2, B + 4, PLATE_Y - 1, ez + 2, P.darkLarch, MAT_TIMBER);
  }

  // Continuous forged black-iron girth straps & timber corbel brackets at floor & eaves
  for (const yBand of [FL1_Y - 1, PLATE_Y - 3]) {
    fillBox(g, A - 2, yBand, C - 2, B + 2, yBand + 1, C, PAL.blackIron, MAT_IRON);
    fillBox(g, A - 2, yBand, D, B + 2, yBand + 1, D + 2, PAL.blackIron, MAT_IRON);
    fillBox(g, A - 2, yBand, C - 2, A, yBand + 1, D + 2, PAL.blackIron, MAT_IRON);
    fillBox(g, B, yBand, C - 2, B + 2, yBand + 1, D + 2, PAL.blackIron, MAT_IRON);
  }
  for (let x = A + 10; x <= B - 10; x += 12) {
    fillBox(g, x, PLATE_Y - 5, C - 3, x + 2, PLATE_Y - 3, C - 1, P.darkLarch, MAT_TIMBER);
    fillBox(g, x, PLATE_Y - 5, D + 1, x + 2, PLATE_Y - 3, D + 3, P.darkLarch, MAT_TIMBER);
  }
  for (let z = C + 10; z <= D - 10; z += 12) {
    fillBox(g, A - 3, PLATE_Y - 5, z, A - 1, PLATE_Y - 3, z + 2, P.darkLarch, MAT_TIMBER);
    fillBox(g, B + 1, PLATE_Y - 5, z, B + 3, PLATE_Y - 3, z + 2, P.darkLarch, MAT_TIMBER);
  }

  // 3. Clear South double cargo portal, East lean-to doorway & 2F South loft hoist hatch
  clearBox(g, DOOR_X0, GRADE, D - WALL_T - 1, DOOR_X1, DOOR_Y1, D + 3);
  fillBox(g, DOOR_X0 - 3, GRADE, D - 1, DOOR_X0 - 1, DOOR_Y1 + 2, D + 3, P.darkLarch, MAT_TIMBER);
  fillBox(g, DOOR_X1 + 1, GRADE, D - 1, DOOR_X1 + 3, DOOR_Y1 + 2, D + 3, P.darkLarch, MAT_TIMBER);
  fillBox(g, DOOR_X0 - 4, DOOR_Y1 + 1, D - 1, DOOR_X1 + 4, DOOR_Y1 + 4, D + 3, PAL.blackIron, MAT_IRON);

  clearBox(g, B - WALL_T - 1, GRADE, 56, B + 3, GRADE + 36, 76);
  fillBox(g, B - 1, GRADE, 54, B + 2, GRADE + 38, 55, P.darkLarch, MAT_TIMBER);
  fillBox(g, B - 1, GRADE, 77, B + 2, GRADE + 38, 78, P.darkLarch, MAT_TIMBER);

  // 2F South loft loading hatch (left leaf is separable kinetic SHUTTER_NODE; right leaf folded open)
  clearBox(g, MID_X - 10, FL1_Y + 4, D - WALL_T - 1, MID_X + 10, FL1_Y + 34, D + 3);
  fillBox(g, MID_X + 11, FL1_Y + 4, D + 1, MID_X + 18, FL1_Y + 34, D + 3, P.redPineXY, MAT_TIMBER);
  fillBox(g, MID_X + 11, FL1_Y + 10, D + 3, MID_X + 17, FL1_Y + 12, D + 4, PAL.blackIron, MAT_IRON);
  fillBox(g, MID_X + 11, FL1_Y + 26, D + 3, MID_X + 17, FL1_Y + 28, D + 4, PAL.blackIron, MAT_IRON);

  // 4. Recessed zero-occlusion iron-grated storehouse windows across all 4 facades (16 glass panes)
  buildIronGratedWindow(g, 'front', 34, GRADE + 18, GRADE + 34, 5, P, glassSpecs);
  buildIronGratedWindow(g, 'front', 134, GRADE + 18, GRADE + 34, 5, P, glassSpecs);
  buildIronGratedWindow(g, 'front', 34, FL1_Y + 12, FL1_Y + 28, 5, P, glassSpecs);
  buildIronGratedWindow(g, 'front', 134, FL1_Y + 12, FL1_Y + 28, 5, P, glassSpecs);

  buildIronGratedWindow(g, 'rear', 36, GRADE + 18, GRADE + 34, 5, P, glassSpecs);
  buildIronGratedWindow(g, 'rear', 84, GRADE + 18, GRADE + 34, 6, P, glassSpecs);
  buildIronGratedWindow(g, 'rear', 132, GRADE + 18, GRADE + 34, 5, P, glassSpecs);
  buildIronGratedWindow(g, 'rear', 36, FL1_Y + 12, FL1_Y + 28, 5, P, glassSpecs);
  buildIronGratedWindow(g, 'rear', 84, FL1_Y + 12, FL1_Y + 28, 6, P, glassSpecs);
  buildIronGratedWindow(g, 'rear', 132, FL1_Y + 12, FL1_Y + 28, 5, P, glassSpecs);

  buildIronGratedWindow(g, 'left', 32, GRADE + 18, GRADE + 34, 5, P, glassSpecs);
  buildIronGratedWindow(g, 'left', 100, GRADE + 18, GRADE + 34, 5, P, glassSpecs);
  buildIronGratedWindow(g, 'left', 32, FL1_Y + 12, FL1_Y + 28, 5, P, glassSpecs);
  buildIronGratedWindow(g, 'left', 100, FL1_Y + 12, FL1_Y + 28, 5, P, glassSpecs);

  buildIronGratedWindow(g, 'right', 46, FL1_Y + 16, FL1_Y + 30, 5, P, glassSpecs);
  buildIronGratedWindow(g, 'right', 88, FL1_Y + 16, FL1_Y + 30, 5, P, glassSpecs);

  // 5. South Covered Loading Porch with heavy posts, snow hood & forged-iron storm lanterns
  for (const px of [MID_X - 24, MID_X + 20]) {
    fillBox(g, px, GRADE, 129, px + 4, GRADE + 42, 133, P.darkLarch, MAT_TIMBER);
    fillBox(g, px - 1, GRADE, 128, px + 5, GRADE + 6, 134, P.graniteCapXY, MAT_ASHLAR);
    fillBox(g, px + 1, GRADE + 38, D + 1, px + 3, GRADE + 42, 133, P.darkLarch, MAT_TIMBER);
  }
  for (let k = 0; k < 10; k += 1) {
    const zf = 135 - Math.floor(k * 1.6);
    fillBox(g, MID_X - 27, GRADE + 42 + k, Math.max(D + 1, zf - 3), MID_X + 27, GRADE + 42 + k, zf, P.slate, MAT_TILE);
  }
  fillBox(g, MID_X - 27, GRADE + 42, 134, MID_X + 27, GRADE + 43, 136, PAL.blackIron, MAT_IRON);
  for (const lx of [MID_X - 18, MID_X + 18]) {
    fillBox(g, lx, GRADE + 34, 130, lx + 1, GRADE + 41, 131, PAL.blackIron, MAT_IRON);
    fillBox(g, lx - 1, GRADE + 28, 129, lx + 2, GRADE + 34, 132, PAL.blackIron, MAT_METAL);
    fillBox(g, lx, GRADE + 29, 130, lx + 1, GRADE + 33, 131, PAL.lanternAmber, MAT_LAMP);
  }

  // 2 Ironthorn Crimson Garrison Banners mounted strictly on solid 2F smoked-larch piers (x=55, x=113)
  // Completely clear of 2F loft shutters (66..102), 2F windows (23..45 / 123..145), and porch roof (y<=68)!
  const banW = 0.5; // 8 vox
  const banH = 1.0; // 16 vox -> hangs y = 84..100
  const banRodY = 100;
  for (const [bId, bx, phase] of [
    ['ironthorn_garrison_banner_west', 55, 0.2],
    ['ironthorn_garrison_banner_east', 113, 1.7],
  ]) {
    addBannerMount(g, 'front', D, bx, banRodY, 4, 3);
    clothSpecs.push({
      id: bId,
      pos: [bx + 0.5, banRodY + 0.5 - (banH * 0.5) / VS, D + 4.5],
      rotation: [0, 0, 0],
      size: [banW, banH],
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.055,
      phase,
    });
  }

  // 6. West Pelt-Smoking Drying Hearth & Continuous Vertical Hollow Iron Chimney Flue
  fillBox(g, CHIM_X0, GRADE, CHIM_Z0, CHIM_X1, FL1_Y + 4, CHIM_Z1, P.graniteZY, MAT_STONE);
  fillBox(g, CHIM_X0 - 1, GRADE + 22, CHIM_Z0 - 1, CHIM_X1, GRADE + 24, CHIM_Z1 + 1, PAL.blackIron, MAT_IRON);
  fillBox(g, CHIM_X0 - 1, FL1_Y + 2, CHIM_Z0 - 1, CHIM_X1, FL1_Y + 4, CHIM_Z1 + 1, P.graniteCapXY, MAT_ASHLAR);
  fillBox(g, CHIM_X0 + 2, FL1_Y + 5, CHIM_Z0 + 3, CHIM_X1 - 2, CHIM_TOP_Y, CHIM_Z1 - 3, P.blackIron, MAT_IRON);
  for (const ry of [FL1_Y + 24, PLATE_Y, PLATE_Y + 24, CHIM_TOP_Y - 3]) {
    fillBox(g, CHIM_X0 + 1, ry, CHIM_Z0 + 2, CHIM_X1 - 1, ry + 1, CHIM_Z1 - 2, PAL.brass, MAT_BRASS);
  }
  clearBox(g, FLUE_X0, GRADE + 2, CHIM_Z0 + 4, CHIM_X1 + 6, GRADE + 20, CHIM_Z1 - 4);
  fillBox(g, FLUE_X0 + 1, GRADE + 2, CHIM_Z0 + 5, FLUE_X1 + 1, GRADE + 3, CHIM_Z1 - 5, PAL.emberGlow, MAT_LAMP);
  clearBox(g, FLUE_X0, GRADE + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

  // 7. East Sheltered Lean-To Shed: Pelt-Drying Racks, Firewood Cordwood & Dry Tanning Stone Trough
  for (const pz of [28, 66, 104]) {
    fillBox(g, 175, GRADE, pz, 179, GRADE + 42, pz + 4, P.darkLarch, MAT_TIMBER);
    fillBox(g, 174, GRADE, pz - 1, 180, GRADE + 6, pz + 5, P.graniteCapXY, MAT_ASHLAR);
  }
  fillBox(g, 175, GRADE + 40, 28, 179, GRADE + 43, 108, P.darkLarch, MAT_TIMBER);
  for (let x = B + 1; x <= 183; x += 1) {
    const t = (x - (B + 1)) / (183 - (B + 1));
    const yRoof = Math.round(80 - t * 22);
    fillBox(g, x, yRoof, 24, x, yRoof + 2, 112, P.slate, MAT_TILE);
  }
  fillBox(g, 182, 57, 24, 184, 60, 112, PAL.blackIron, MAT_IRON);

  // Exterior wooden pelt-drying racks draped with snow-wolf & grizzly bear hides (`MAT_FUR`)
  fillBox(g, 158, GRADE, 38, 160, GRADE + 28, 40, P.darkLarch, MAT_TIMBER);
  fillBox(g, 158, GRADE, 58, 160, GRADE + 28, 60, P.darkLarch, MAT_TIMBER);
  fillBox(g, 158, GRADE + 26, 36, 160, GRADE + 28, 62, P.redPineXY, MAT_TIMBER);
  fillBox(g, 156, GRADE + 10, 41, 162, GRADE + 25, 48, P.wolfLight, MAT_FUR);
  fillBox(g, 157, GRADE + 12, 42, 161, GRADE + 22, 47, P.wolfMid, MAT_FUR);
  fillBox(g, 156, GRADE + 11, 50, 162, GRADE + 25, 57, P.bearFur, MAT_FUR);

  // Split red-pine firewood cordwood stack along North lean-to bay
  fillBox(g, 152, GRADE, 27, 172, GRADE + 16, 34, P.redPineXY, MAT_TIMBER);
  for (let ly = GRADE + 2; ly <= GRADE + 14; ly += 4) {
    for (let lx = 154; lx <= 170; lx += 4) {
      fillBox(g, lx, ly, 34, lx + 2, ly + 2, 35, P.endgrain, MAT_ENDGRAIN);
    }
  }

  // 100% Dry-Masonry Pelt-Tanning Stone Trough (0 baked water voxels)
  fillBox(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, P.graniteZY, MAT_STONE);
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z0, P.graniteCapXZ, MAT_ASHLAR);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, P.graniteCapXZ, MAT_ASHLAR);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, P.graniteCapXZ, MAT_ASHLAR);
  fillBox(g, BASIN_X1, BASIN_RIM_Y, BASIN_Z0, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1, P.graniteCapXZ, MAT_ASHLAR);

  // Hanging wolf-pelt curing hide under East lean-to beam (`kind: 'bunting'`, `pin: 'top'`, dedicated brass collars)
  const hideRodY = GRADE + 38; // 54
  const hideZCenter = 85;
  const hideW = 0.625; // 10 vox (z = 80..90)
  const hideH = 0.875; // 14 vox (y = 40..54, well above trough rim y=25)
  fillBox(g, 179, hideRodY, hideZCenter - 6, 181, hideRodY + 1, hideZCenter + 6, PAL.blackIron, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cz = Math.round(hideZCenter + frac * 10);
    fillBox(g, 179, hideRodY, cz - 1, 181, hideRodY + 1, cz + 1, PAL.brass, MAT_BRASS);
  }
  clothSpecs.push({
    id: 'east_leanto_wolf_pelt_hide',
    kind: 'bunting',
    pos: [181.5, hideRodY + 0.5 - (hideH * 0.5) / VS, hideZCenter + 0.5],
    rotation: [0, Math.PI * 0.5, 0],
    size: [hideW, hideH],
    tint: PAL.wolfLight,
    pin: 'top',
    amplitude: 0.04,
    phase: 2.4,
  });
}

function buildSteepIronSlateRoofAndHoist(g, P) {
  const overX = 7;
  const overZ = 6;
  const rx0 = A - overX;
  const rx1 = B + overX;
  const rz0 = C - overZ;
  const rz1 = D + overZ;
  const halfSpanZ = Z_CENTER - rz0; // 53
  const rise = RIDGE_Y - PLATE_Y; // 44

  // 1. Steep East-West smoked-larch gable end walls
  for (let y = PLATE_Y + 1; y <= RIDGE_Y - 2; y += 1) {
    const t = (y - PLATE_Y) / rise;
    const halfW = Math.max(2, Math.round((1 - t) * ((D - C) * 0.5)));
    fillBox(g, A, y, Z_CENTER - halfW, A + WALL_T - 1, y, Z_CENTER + halfW, P.larchUpZY, MAT_TIMBER);
    fillBox(g, B - WALL_T + 1, y, Z_CENTER - halfW, B, y, Z_CENTER + halfW, P.larchUpZY, MAT_TIMBER);
  }
  fillBox(g, A - 2, PLATE_Y + 14, Z_CENTER - 6, A, PLATE_Y + 26, Z_CENTER + 6, PAL.blackIron, MAT_IRON);
  fillBox(g, B, PLATE_Y + 14, Z_CENTER - 6, B + 2, PLATE_Y + 26, Z_CENTER + 6, PAL.blackIron, MAT_IRON);

  // 2. Steep snow-shedding iron-slate pitched roof
  for (let y = PLATE_Y - 1; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE_Y) / rise);
    const span = Math.max(1, Math.round((1 - t) * halfSpanZ));
    const zn = Z_CENTER - span;
    const zs = Z_CENTER + span;
    fillBox(g, rx0, y, zn, rx1, y, zn + 3, P.slate, MAT_TILE);
    fillBox(g, rx0, y, zs - 3, rx1, y, zs, P.slate, MAT_TILE);
  }
  // Heavy riveted black-iron ridge beam, snow-guard cleats & ridge finials (central vane is separable kinetic child!)
  fillBox(g, rx0 - 1, RIDGE_Y - 1, Z_CENTER - 2, rx1 + 1, RIDGE_Y + 3, Z_CENTER + 2, P.blackIron, MAT_IRON);
  fillBox(g, MID_X - 2, RIDGE_Y + 3, Z_CENTER - 2, MID_X + 2, RIDGE_Y + 4, Z_CENTER + 2, PAL.brass, MAT_BRASS);
  for (let x = rx0 + 10; x <= rx1 - 10; x += 20) {
    fillBox(g, x, PLATE_Y + 8, rz0 + 9, x + 6, PLATE_Y + 11, rz0 + 11, PAL.blackIron, MAT_IRON);
    fillBox(g, x, PLATE_Y + 8, rz1 - 11, x + 6, PLATE_Y + 11, rz1 - 9, PAL.blackIron, MAT_IRON);
  }
  for (const fx of [rx0, rx1]) {
    fillBox(g, fx - 1, RIDGE_Y + 3, Z_CENTER - 1, fx + 1, RIDGE_Y + 11, Z_CENTER + 1, PAL.blackIron, MAT_IRON);
    fillBox(g, fx, RIDGE_Y + 9, Z_CENTER - 3, fx, RIDGE_Y + 11, Z_CENTER + 3, PAL.brass, MAT_BRASS);
  }

  // 3. South Cantilevered Dormer Hoist Gable & Boom (hanging pulley + fur bale attached as separable kinetic HOIST_NODE!)
  for (let y = PLATE_Y + 2; y <= PLATE_Y + 26; y += 1) {
    const t = (y - (PLATE_Y + 2)) / 24;
    const halfX = Math.max(2, Math.round((1 - t) * 16));
    fillBox(g, MID_X - halfX, y, D - 10, MID_X - halfX + 2, y, D + 14, P.slate, MAT_TILE);
    fillBox(g, MID_X + halfX - 2, y, D - 10, MID_X + halfX, y, D + 14, P.slate, MAT_TILE);
  }
  fillBox(g, MID_X - 2, PLATE_Y + 25, D - 10, MID_X + 2, PLATE_Y + 28, D + 16, PAL.blackIron, MAT_IRON);
  fillBox(g, MID_X - 2, PLATE_Y + 18, D - 6, MID_X + 2, PLATE_Y + 22, 134, P.darkLarch, MAT_TIMBER);
  fillBox(g, MID_X - 2, PLATE_Y + 13, 128, MID_X + 2, PLATE_Y + 18, 132, PAL.blackIron, MAT_IRON);

  // Exposed dark-larch rafter tails under North & South eaves
  for (let x = A; x <= B; x += 12) {
    fillBox(g, x, PLATE_Y - 4, D + 1, x + 1, PLATE_Y - 2, D + overZ - 1, P.darkLarch, MAT_TIMBER);
    fillBox(g, x, PLATE_Y - 4, C - overZ + 1, x + 1, PLATE_Y - 2, C - 1, P.darkLarch, MAT_TIMBER);
  }
}

function buildQuartermasterInterior(g, P) {
  // 2F red-pine loft floor deck + heavy smoked-larch joists
  fillBox(g, A + WALL_T, FL1_Y - 2, C + WALL_T, B - WALL_T, FL1_Y, D - WALL_T, P.redPineXZ, MAT_TIMBER);
  for (let z = C + 16; z <= D - 16; z += 18) {
    fillBox(g, A + WALL_T, FL1_Y - 4, z, B - WALL_T, FL1_Y - 3, z + 2, P.darkLarch, MAT_TIMBER);
  }

  // 16-tread red-pine loft staircase along NW bay
  const stX0 = 28;
  const stX1 = 44;
  clearBox(g, stX0, FL1_Y - 2, 28, stX1, FL1_Y + 2, 94);
  for (let i = 0; i < 16; i += 1) {
    const ty = GRADE + (i + 1) * 3;
    const tz0 = 32 + i * 4;
    fillBox(g, stX0, Math.max(GRADE, ty - 3), tz0, stX1, ty, tz0 + 3, P.redPineXZ, MAT_TIMBER);
  }
  fillBox(g, stX1 + 1, FL1_Y + 1, 28, stX1 + 2, FL1_Y + 12, 94, P.darkLarch, MAT_TIMBER);

  // 1F Quartermaster smoked-larch tally counter & stacked wolf/bear pelt bales
  fillBox(g, 108, GRADE, 82, 136, GRADE + 14, 92, P.darkLarch, MAT_TIMBER);
  fillBox(g, 107, GRADE + 14, 81, 137, GRADE + 15, 93, P.redPineXZ, MAT_TIMBER);
  fillBox(g, 118, GRADE + 16, 85, 126, GRADE + 19, 89, PAL.brass, MAT_BRASS);

  fillBox(g, 56, GRADE, 28, 72, GRADE + 12, 42, P.bearFur, MAT_FUR);
  fillBox(g, 76, GRADE, 28, 92, GRADE + 14, 42, P.wolfLight, MAT_FUR);
  fillBox(g, 96, GRADE, 28, 112, GRADE + 12, 42, P.redPineXY, MAT_TIMBER);
  fillBox(g, 116, GRADE, 28, 134, GRADE + 16, 42, P.wolfMid, MAT_FUR);

  // 2F Pelt-curing overhead hanging rack & bundled winter furs
  fillBox(g, 56, FL1_Y + 1, 32, 134, FL1_Y + 14, 44, P.bearFur, MAT_FUR);
  fillBox(g, 60, FL1_Y + 14, 34, 130, FL1_Y + 20, 42, P.wolfLight, MAT_FUR);
}

// Separable canonical-material kinetic submeshes
function buildHoistArmSubGrid() {
  const sg = new VoxelCraftGrid(14, 34, 12, { voxelSizeMeters: VS });
  // Iron hoist pulley & taut chain (y = 14..33)
  sg.box(6, 14, 5, 7, 33, 6, PAL.blackIron, MAT_IRON);
  sg.box(5, 29, 4, 8, 33, 7, PAL.ironMid, MAT_METAL);
  sg.box(6, 30, 5, 7, 32, 6, PAL.brass, MAT_BRASS);
  // Bundled snow-wolf & grizzly-bear fur bale (y = 0..13)
  sg.box(1, 0, 1, 12, 13, 10, PAL.bearFur, MAT_FUR);
  sg.box(2, 3, 0, 11, 10, 11, PAL.wolfLight, MAT_FUR);
  sg.box(1, 6, 0, 12, 7, 11, PAL.crimsonBanner, MAT_METAL);
  return sg;
}

function buildCargoShutterSubGrid() {
  const sg = new VoxelCraftGrid(8, 30, 4, { voxelSizeMeters: VS });
  const pine = orthoPaint('timber', PAL.redPine, 'xy', 2, 2);
  sg.box(0, 0, 0, 7, 29, 2, pine, MAT_TIMBER);
  sg.box(0, 0, 0, 7, 1, 2, PAL.darkLarch, MAT_TIMBER);
  sg.box(0, 28, 0, 7, 29, 2, PAL.darkLarch, MAT_TIMBER);
  sg.box(0, 6, 2, 7, 8, 3, PAL.blackIron, MAT_IRON);
  sg.box(0, 22, 2, 7, 24, 3, PAL.blackIron, MAT_IRON);
  sg.box(5, 14, 2, 6, 16, 3, PAL.brass, MAT_BRASS);
  return sg;
}

function buildRoofWindVaneSubGrid() {
  const sg = new VoxelCraftGrid(14, 10, 4, { voxelSizeMeters: VS });
  sg.box(6, 0, 1, 7, 9, 2, PAL.blackIron, MAT_IRON);
  sg.box(1, 5, 1, 12, 6, 2, PAL.ironMid, MAT_METAL);
  sg.box(10, 4, 1, 13, 7, 2, PAL.brassBright, MAT_BRASS);
  sg.box(0, 4, 1, 3, 7, 2, PAL.blackIron, MAT_IRON);
  sg.box(3, 8, 1, 4, 9, 2, PAL.brass, MAT_BRASS);
  sg.box(9, 8, 1, 10, 9, 2, PAL.brass, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, centerWorldMeters, pivotMeters, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'center',
  });
  const [cx, cy, cz] = centerWorldMeters;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += cx;
      pos[i + 1] += cy;
      pos[i + 2] += cz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + cx);
      buf.bounds.min.y = r4(buf.bounds.min.y + cy);
      buf.bounds.min.z = r4(buf.bounds.min.z + cz);
      buf.bounds.max.x = r4(buf.bounds.max.x + cx);
      buf.bounds.max.y = r4(buf.bounds.max.y + cy);
      buf.bounds.max.z = r4(buf.bounds.max.z + cz);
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
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(GX, GY, GZ, VS);
  const P = buildPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildGranitePierPlinth(g, P);
  buildSmokedLarchWallsPorchAndLeanTo(g, P, glassSpecs, clothSpecs);
  buildSteepIronSlateRoofAndHoist(g, P);
  buildQuartermasterInterior(g, P);

  // Semantic ArchitecturalRelief facade articulation on storehouse wall planes
  const frontF = semanticWallFrame(g, 'front', D, MAT_TIMBER);
  const rearF = semanticWallFrame(g, 'rear', C, MAT_TIMBER);
  const leftF = semanticWallFrame(g, 'left', A, MAT_TIMBER);
  const rightF = semanticWallFrame(g, 'right', B, MAT_TIMBER);
  for (const px of [A + 6, B - 6]) {
    steppedPier(frontF, { center: px, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: P.darkLarch, trim: P.graniteCapXY });
    steppedPier(rearF, { center: px, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: P.darkLarch, trim: P.graniteCapXY });
  }
  for (const pz of [C + 6, D - 6]) {
    steppedPier(leftF, { center: pz, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: P.darkLarch, trim: P.graniteCapXY });
    steppedPier(rightF, { center: pz, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: P.darkLarch, trim: P.graniteCapXY });
  }
  archRing(frontF, {
    center: MID_X,
    spring: DOOR_Y1 - 4,
    radius: 13,
    thickness: 2,
    depth: 2,
    stone: P.graniteCapXY,
    joint: PAL.blackIron,
    key: PAL.brass,
  });

  // Final safety re-clear on South portal, East lean-to door, 2F loft bay, chimney flue & dry tanning trough
  clearBox(g, DOOR_X0, GRADE, D - WALL_T - 1, DOOR_X1, DOOR_Y1, D + 3);
  clearBox(g, B - WALL_T - 1, GRADE, 56, B + 3, GRADE + 36, 76);
  clearBox(g, MID_X - 10, FL1_Y + 4, D - WALL_T - 1, MID_X + 10, FL1_Y + 34, D + 3);
  clearBox(g, FLUE_X0, GRADE + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);

  // Measure post-sculpt occupied bounds for exact 0.0000m channel alignment
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const occCx = (minVX + maxVX + 1) * 0.5;
  const occCz = (minVZ + maxVZ + 1) * 0.5;
  const local = (vx, vy, vz) =>
    Object.freeze([
      r4((vx - occCx) * VS),
      r4((vy - minVY) * VS + ORIGIN_Y),
      r4((vz - occCz) * VS),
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
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
        opacity: gs.opacity,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      };
      if (cs.kind) part.kind = cs.kind;
      return Object.freeze(part);
    }),
  );

  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
  });

  // Shift root buffers directly by ORIGIN_Y (-1.0m) with zero drift across LOD0 & LOD1
  const bufs = h.object3D?.buffers || [];
  for (let bi = 0; bi < bufs.length; bi += 1) {
    const pos = bufs[bi]?.positions;
    if (pos) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
    }
    if (bufs[bi]?.bounds) {
      bufs[bi].bounds.min.y = r4(bufs[bi].bounds.min.y + ORIGIN_Y);
      bufs[bi].bounds.max.y = r4(bufs[bi].bounds.max.y + ORIGIN_Y);
    }
  }
  if (h.bounds) {
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = r4(h.bounds.max.y + ORIGIN_Y);
    if (h.object3D) h.object3D.bounds = h.bounds;
  }
  h.groundOffsetY = 0;

  // Attach 3 separable canonical-material kinetic submeshes in ORIGIN_Y-shifted world coordinates
  attachKineticChild(
    h,
    HOIST_NODE,
    buildHoistArmSubGrid(),
    local(MID_X + 0.5, FL1_Y + 39, 130.5),
    local(MID_X + 0.5, PLATE_Y + 14, 130.5),
    [MID_X - 6, FL1_Y + 22, 125],
    effectiveCtx,
  );
  attachKineticChild(
    h,
    SHUTTER_NODE,
    buildCargoShutterSubGrid(),
    local(MID_X - 14.5, FL1_Y + 19, D + 2.5),
    local(MID_X - 11, FL1_Y + 19, D + 2.5),
    [MID_X - 18, FL1_Y + 4, D + 1],
    effectiveCtx,
  );
  attachKineticChild(
    h,
    VANE_NODE,
    buildRoofWindVaneSubGrid(),
    local(MID_X + 0.5, RIDGE_Y + 9, Z_CENTER + 0.5),
    local(MID_X + 0.5, RIDGE_Y + 4, Z_CENTER + 0.5),
    [MID_X - 6, RIDGE_Y + 4, Z_CENTER - 1],
    effectiveCtx,
  );

  // Sync overall max.y to include ridge wind vane tip
  const vaneMaxY = r4((RIDGE_Y + 14 - minVY) * VS + ORIGIN_Y);
  if (h.bounds.max.y < vaneMaxY) {
    h.bounds.max.y = vaneMaxY;
    h.object3D.bounds = h.bounds;
  }

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.glassPanes = glassPanes;
  h.clothParts = clothParts;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan_slot', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.1875, 10.25, 8.3125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-0.5, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'main_pelt_receiving_hall', floorId: 0, floorY: 0, ceiling: 2.75, kind: 'storehouse_hall', x: -0.5, z: 0, hx: 3.2, hz: 2.4 },
        { roomId: 'east_drying_rack_lean_to', floorId: 0, floorY: 0, ceiling: 2.5, kind: 'lean_to_shed', x: 3.6, z: 0, hx: 0.9, hz: 2.2 },
      ],
      connectors: [{ id: 'east_lean_to_door', kind: 'door', from: 'main_pelt_receiving_hall', to: 'east_drying_rack_lean_to', points: [[2.5, 0, 0], [2.9, 0, 0]] }],
      targets: [
        { id: 'target_main_hall', kind: 'receiving', at: [-0.5, 0, 0] },
        { id: 'target_east_shed', kind: 'drying', at: [3.6, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'main_pelt_receiving_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'main_pelt_receiving_hall', floorId: 0, floorY: 0, ceiling: 2.75, kind: 'storehouse_hall', x: 0.5, z: 0, hx: 3.2, hz: 2.4 },
        { roomId: 'east_drying_rack_lean_to', floorId: 0, floorY: 0, ceiling: 2.5, kind: 'lean_to_shed', x: -3.6, z: 0, hx: 0.9, hz: 2.2 },
      ],
      connectors: [{ id: 'east_lean_to_door_alt', kind: 'door', from: 'main_pelt_receiving_hall', to: 'east_drying_rack_lean_to', points: [[-2.5, 0, 0], [-2.9, 0, 0]] }],
      targets: [
        { id: 'target_main_hall', kind: 'receiving', at: [0.5, 0, 0] },
        { id: 'target_east_shed', kind: 'drying', at: [-3.6, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'main_pelt_receiving_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan_slot' && s?.variantId === 'plan_alt'));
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
  fluidContainers,
  build,
  buildVisual,
});
