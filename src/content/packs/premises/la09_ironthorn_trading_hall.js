/**
 * @file src/content/packs/premises/la09_ironthorn_trading_hall.js
 * Unified Single Gold Version (Batch L2-Arch #30) — Ironthorn Fur Armory Trading Hall:
 * `c1_prem_ironthorn_fur_armory_trading_hall` (铁荆厚松木皮毛军械商行 / Ironthorn Fur Armory Trading Hall).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `brass`, `iron`, `fur`, `silk`,
 *   `emissive_lamp`).
 * - Fixes legacy 1-arg `_buildRoomKitBase(ctx)` LOD1 arity bug (`lod1Verts < lod0Verts`),
 *   keeping LOD0 cleanly <= 335k verts with orthogonal face-tangent black-basalt, red-pine
 *   timber, and steep snow-shedding slate-shingle craft (`plane: 'xy'|'zy'|'xz'`).
 * - Northern T-wing massing on grounded black-basalt plinth (`minY = 0`) with stepped entry
 *   stairs, grated cellar vents, recessed courtyard fur/armory yards, crossed forged-iron
 *   halberd corner signboard, 21 deeply recessed windproof mullion windows (`0` occluded glass),
 *   sloped striped weather-curtain awnings with vertical valances + solid-pier wool banners
 *   (`0.00 vox` pin gap, `0` sanitizer drops/shifts), walkable 2-story interior with east pine
 *   staircase, pelt/weapon racks, merchant loft, and hollow north stone hearth chimney flue.
 * - Reconciled 7-socket / 7-port union (`la09 + p3b`), `fluidContainers: []` (0 static water),
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_ironthorn_fur_armory_trading_hall';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 215; // 13.4375m
const DIM_Y = 169; // 10.5625m
const DIM_Z = 150; // 9.375m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_FUR = 'fur';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

export const facadePlan = Object.freeze({
  a: 16,
  b: 198,
  c: 16,
  d: 126,
  mid: 107,
  grade: 10,
  plate: 108,
  stories: 2,
  floors: 2,
});

// T-wing coordinates:
// Main East-West bar: x = 16..198, z = 16..88
// Projecting South-facing central T-stem: x = 66..148, z = 88..126
const MAIN_Z1 = 88;
const STEM_X0 = 66;
const STEM_X1 = 148;
const STEM_CX = 107;

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 62; // 3.875m (slab y = 60..62, clear 1F height y = 11..59 = 3.0625m)
const PLATE_Y = facadePlan.plate; // 108 -> 6.75m

const NOMINAL_CX = DIM_X * 0.5; // 107.5
const NOMINAL_CZ = DIM_Z * 0.5; // 75.0

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));
const toNomX = (gx) => r4((gx - NOMINAL_CX) * VOXEL_SIZE);
const toNomY = (gy) => r4(gy * VOXEL_SIZE);
const toNomZ = (gz) => r4((gz - NOMINAL_CZ) * VOXEL_SIZE);

export const fluidContainers = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  door: Object.freeze({
    id: 'main_front_trading_portal',
    face: 'front',
    x: toNomX(STEM_CX),
    y: toNomY(FLOOR1_Y),
    z: toNomZ(facadePlan.d),
    widthMeters: r3(27 * VOXEL_SIZE),
    heightMeters: r3(44 * VOXEL_SIZE),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_fur_armory_showroom',
      name: '一楼皮毛与军械正厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 192, y0: 11, y1: 59, z0: 22, z1: 82 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_front_trading_vestibule',
      name: '一楼南翼前厅展陈区',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 72, x1: 142, y0: 11, y1: 59, z0: 83, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_merchant_loft',
      name: '二楼商行掌柜阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 192, y0: 63, y1: 107, z0: 22, z1: 82 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_front_pelt_archive_bay',
      name: '二楼南翼皮毛货栈阁间',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 72, x1: 142, y0: 63, y1: 107, z0: 83, z1: 120 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 168, x1: 190, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 28, z1: 80 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_front_trading_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(27 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 120, y0: 11, y1: 54, z0: 120, z1: 132 }),
    }),
    Object.freeze({
      id: 'rear_cargo_loading_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 148, x1: 171, y0: 11, y1: 52, z0: 12, z1: 22 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_hearth_chimney_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 42, x1: 64, y0: 11, y1: 38, z0: 14, z1: 30 }),
      boundsVoxels: Object.freeze({ x0: 50, x1: 56, y0: 16, y1: 168, z0: 14, z1: 20 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
});

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toNomX(gx),
      y: toNomY(gy),
      z: toNomZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

// Reconciled 7-socket union (`la09` primary + `p3b` legacy)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'trading_hall_entrance_threshold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.7 }) }),
  }),
  Object.freeze({
    id: 'sock_main_trading_portal',
    kind: 'door_entry',
    label: '铁荆商行南翼正门',
    approachLocal: makePose(STEM_CX, FLOOR1_Y, facadePlan.d + 18, Math.PI),
    contactLocal: makePose(STEM_CX, FLOOR1_Y, facadePlan.d, Math.PI),
    exitLocal: makePose(STEM_CX, FLOOR1_Y, facadePlan.d - 12, 0),
  }),
  Object.freeze({
    id: 'sock_armory_repair_bench',
    kind: 'workstation',
    label: '一楼军械整备与皮甲台',
    approachLocal: makePose(107, FLOOR1_Y, 68, Math.PI),
    contactLocal: makePose(107, FLOOR1_Y + 14, 58, Math.PI),
    exitLocal: makePose(107, FLOOR1_Y, 72, 0),
  }),
  Object.freeze({
    id: 'sock_north_hearth_light',
    kind: 'hearth_light',
    label: '西北厚石壁炉与炉火',
    approachLocal: makePose(53, FLOOR1_Y, 42, Math.PI),
    contactLocal: makePose(53, FLOOR1_Y + 10, 28, Math.PI),
    exitLocal: makePose(53, FLOOR1_Y, 46, 0),
  }),
  Object.freeze({
    id: 'sock_halberd_signboard',
    kind: 'text_lectern',
    label: '交叉锻铁戟商行招牌',
    approachLocal: makePose(STEM_X1 + 18, FLOOR1_Y, facadePlan.d + 12, Math.PI),
    contactLocal: makePose(STEM_X1 + 18, 68, facadePlan.d + 3, Math.PI),
    exitLocal: makePose(STEM_X1 + 18, FLOOR1_Y, facadePlan.d + 16, 0),
  }),
  Object.freeze({
    id: 'sock_merchant_accounting_ledger',
    kind: 'clue_desk',
    label: '二楼掌柜账房货单名册',
    approachLocal: makePose(107, FLOOR2_Y, 66, Math.PI),
    contactLocal: makePose(107, FLOOR2_Y + 10, 52, Math.PI),
    exitLocal: makePose(107, FLOOR2_Y, 70, 0),
  }),
  Object.freeze({
    id: 'sock_loft_guard_cot',
    kind: 'bed_rest',
    label: '二楼守夜掌柜行军木榻',
    approachLocal: makePose(60, FLOOR2_Y, 62, -Math.PI * 0.5),
    contactLocal: makePose(42, FLOOR2_Y + 8, 62, -Math.PI * 0.5),
    exitLocal: makePose(64, FLOOR2_Y, 62, Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  stories: 2,
  floors: 2,
  culture: 'ironthorn',
  wealthTier: 3,
  theme: 'ironthorn_fur_armory_trading_hall',
  functionalSlotType: 'trading_hall',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'trading_hall_station',
      kind: 'station',
      domain: 'trade',
      socket: 'trading_hall_entrance_threshold',
      at: Object.freeze([0, 0, 3.8]),
    }),
    Object.freeze({
      id: 'main_trading_portal',
      kind: 'door',
      socket: 'sock_main_trading_portal',
      at: Object.freeze([toNomX(STEM_CX), toNomY(FLOOR1_Y + 16), toNomZ(facadePlan.d)]),
    }),
    Object.freeze({
      id: 'armory_repair_bench',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_armory_repair_bench',
      at: Object.freeze([toNomX(107), toNomY(FLOOR1_Y + 14), toNomZ(58)]),
    }),
    Object.freeze({
      id: 'north_hearth_light',
      kind: 'light',
      socket: 'sock_north_hearth_light',
      at: Object.freeze([toNomX(53), toNomY(FLOOR1_Y + 10), toNomZ(26)]),
    }),
    Object.freeze({
      id: 'halberd_signboard',
      kind: 'text',
      socket: 'sock_halberd_signboard',
      at: Object.freeze([toNomX(STEM_X1 + 18), toNomY(68), toNomZ(facadePlan.d + 2)]),
    }),
    Object.freeze({
      id: 'merchant_accounting_ledger',
      kind: 'clue',
      socket: 'sock_merchant_accounting_ledger',
      at: Object.freeze([toNomX(107), toNomY(FLOOR2_Y + 10), toNomZ(52)]),
    }),
    Object.freeze({
      id: 'loft_guard_cot',
      kind: 'rest',
      socket: 'sock_loft_guard_cot',
      at: Object.freeze([toNomX(42), toNomY(FLOOR2_Y + 8), toNomZ(62)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.4375,
  depthM: 9.375,
  storeyHeightsM: Object.freeze([3.125, 2.875]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 't_wing_basalt_red_pine_fur_armory_storefront',
      planeCoordM: 4.6875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.4375,
      flushFace: false,
      cornerType: 'black_basalt_quoins_and_corbelled_red_pine_jetty',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'cargo_loading_arch_and_north_stone_hearth_chimney',
      planeCoordM: -4.6875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.4375,
      flushFace: false,
      cornerType: 'black_basalt_quoins_and_corbelled_red_pine_jetty',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_windproof_mullion_log_wall_and_fur_yard',
      planeCoordM: -6.7188,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.375,
      flushFace: false,
      cornerType: 'steep_snow_shedding_timber_gable_verge',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_armory_yard_and_halberd_signboard_return',
      planeCoordM: 6.7188,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.375,
      flushFace: false,
      cornerType: 'steep_snow_shedding_timber_gable_verge',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_trading_portal',
      portId: 'main_trading_portal',
      role: 'south_t_stem_arched_trading_portal',
      at: Object.freeze([toNomX(STEM_CX), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.6875,
      clearHeightM: 2.75,
      thresholdY: 0.625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_ironthorn_fur_armory_t_wing',
      minX: -6.7188,
      maxX: 6.7188,
      minZ: -4.6875,
      maxZ: 4.6875,
      baseY: 0,
      topY: 0.625,
      profile: 'grounded_black_basalt_northern_trading_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ironthorn_ground_basalt_dado_and_red_pine_logs',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frostgate_basalt_pine_log',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([0, 3.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ironthorn_upper_board_and_batten_pine_loft',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostgate_timber_batten',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([3.875, 6.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_ironthorn_halberd_signboard',
      kind: 'crossed_iron_halberd_sign',
      at: Object.freeze([toNomX(STEM_X1 + 18), toNomY(68), toNomZ(facadePlan.d)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 3.75,
    }),
    Object.freeze({
      id: 'fix_ironthorn_portal_lantern_w',
      kind: 'forged_iron_wall_lantern',
      at: Object.freeze([toNomX(89), toNomY(48), toNomZ(facadePlan.d + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_ironthorn_portal_lantern_e',
      kind: 'forged_iron_wall_lantern',
      at: Object.freeze([toNomX(125), toNomY(48), toNomZ(facadePlan.d + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铁荆厚松木皮毛军械商行',
  nameZh: '铁荆厚松木皮毛军械商行',
  nameEn: 'Ironthorn Fur Armory Trading Hall',
  lore: '坐落于北境商道的T翼双层黑玄武岩隅石与厚红松原木皮毛军械商行，立面设防风深凹窄格棂窗与交叉锻铁戟悬招，北墙筑有贯通烟囱顶冠的真实中空石壁炉烟道，内含皮毛军械正厅与二楼掌柜阁楼。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'fur_armory_trading_hall',
  polityId: 'ironthorn_march',
  stories: 2,
  floors: 2,
  footprintW: r4(DIM_X * VOXEL_SIZE),
  footprintD: r4(DIM_Z * VOXEL_SIZE),
  wallHeightM: r4(DIM_Y * VOXEL_SIZE),
  roofStyle: 'intersecting_steep_gable',
  massingTopology: 'T_wing',
  wingSide: 'center',
  signatureFeature: 'crossed_iron_halberd_sign_and_basalt_quoin_red_pine_logs',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VOXEL_SIZE,
  singleGoldVersion: true,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan_slot', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [13.44, 10.57, 9.38], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_fur_armory_showroom', floorId: 0, floorY: 0, ceiling: 3.5, kind: 'showroom', x: 0, z: 0, hx: 5, hz: 3 },
      ],
      connectors: [],
      targets: [{ id: 'target_trading_hall_counter', kind: 'trade', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'ground_fur_armory_showroom' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_fur_armory_showroom', floorId: 0, floorY: 0, ceiling: 3.5, kind: 'showroom', x: -2.2625, z: 0, hx: 2.7375, hz: 3 },
        { roomId: 'ground_fur_armory_showroom_alcove', floorId: 0, floorY: 0, ceiling: 3.5, kind: 'alcove', x: 2.8625, z: 0, hx: 2.1375, hz: 3 },
      ],
      connectors: [
        { id: 'door_alt_ground_fur_armory_showroom_alcove', kind: 'doorway', from: 'ground_fur_armory_showroom', to: 'ground_fur_armory_showroom_alcove', points: [[-0.62, 0, 0], [1.58, 0, 0]] },
      ],
      targets: [
        { id: 'target_trading_hall_counter', kind: 'trade', at: [-2.2625, 0, 0] },
        { id: 'ground_fur_armory_showroom_alcove_target', kind: 'room', at: [2.8625, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_fur_armory_showroom' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  const cells = g.cells;
  const sy = g._strideY;
  const sz = g._strideZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!cells[bz + x]) continue;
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
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, color, typeof mat === 'string' ? mat : MAT_ASHLAR);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => {
    if (color === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const pA = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const pB = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(pA[0], pB[0]), Math.min(pA[1], pB[1]), Math.min(pA[2], pB[2]),
        Math.max(pA[0], pB[0]), Math.max(pA[1], pB[1]), Math.max(pA[2], pB[2]),
      );
      return;
    }
    base(u0, v0, d0, u1, v1, d1, color, typeof key === 'string' ? key : defaultMat);
  };
}

function orthoPaint(kind, base, plane, opts = {}) {
  return paint(kind, base, { plane, ...opts });
}

function addWallLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_FORGED);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_FORGED);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, MAT_BRASS);
}

// Narrow windproof deep-recessed mullion window (1F, `0` occluded glass across all 4 cardinal faces)
function addWindproofMullionWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const pIn = plane + sign * -7;
  const pOut = plane + sign * 3;
  if (side) {
    g.clearBox(Math.min(pIn, pOut), vBase, u0, Math.max(pIn, pOut), v1, u1);
  } else {
    g.clearBox(u0, vBase, Math.min(pIn, pOut), u1, v1, Math.max(pIn, pOut));
  }

  // Deeply recessed warm amber glass backing at d = -5 (leaves d = -4..-2 clear air)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Heavy pine inner surround & iron-reinforced cross-mullions flush at d = -1..0
  const vMid = Math.round((vBase + v1) * 0.5);
  const vUpper = Math.round(vBase + height * 0.72);
  stamp(u0, vBase, -3, u0 + 1, v1, 0, P.pineDarkFlat, MAT_TIMBER);
  stamp(u1 - 1, vBase, -3, u1, v1, 0, P.pineDarkFlat, MAT_TIMBER);
  stamp(u0, vBase, -3, u1, vBase + 1, 0, P.pineDarkFlat, MAT_TIMBER);
  stamp(u0, v1 - 1, -3, u1, v1, 0, P.pineDarkFlat, MAT_TIMBER);
  stamp(uCenter, vBase, -1, uCenter, v1, 0, P.iron, MAT_FORGED);
  stamp(u0 + 1, vMid, -1, u1 - 1, vMid, 0, P.iron, MAT_FORGED);
  stamp(u0 + 1, vUpper, -1, u1 - 1, vUpper, 0, P.pineDarkFlat, MAT_TIMBER);

  // Thick beveled basalt jambs, projecting stone sill, and heavy timber storm hood
  stamp(u0 - 3, vBase, -2, u0 - 1, v1, 3, P.basaltQuoin, MAT_ASHLAR);
  stamp(u1 + 1, vBase, -2, u1 + 3, v1, 3, P.basaltQuoin, MAT_ASHLAR);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 4, P.basaltLight, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 3, P.basaltMidFlat, MAT_ASHLAR);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 3, P.basaltMidFlat, MAT_ASHLAR);

  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 3, 4, P.pineDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, v1 + 4, 1, u1 + 3, v1 + 5, 3, P.basaltLight, MAT_ASHLAR);
  stamp(uCenter - 2, v1 + 1, 2, uCenter + 2, v1 + 5, 5, P.basaltAccent, MAT_ASHLAR);
  stamp(u0 - 2, v1 + 1, 4, u0 - 1, v1 + 3, 5, P.iron, MAT_FORGED);
  stamp(u1 + 1, v1 + 1, 4, u1 + 2, v1 + 3, 5, P.iron, MAT_FORGED);

  // Heavy iron-strapped storm shutters folded open alongside the jambs
  const shutterW = 4;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 3 - shutterW : u1 + 4;
    const su1 = dir < 0 ? u0 - 4 : u1 + 3 + shutterW;
    stamp(su0, vBase + 1, 1, su1, v1 - 1, 2, P.shutterPine, MAT_TIMBER);
    stamp(su0, vBase + 3, 3, su1, vBase + 4, 3, P.iron, MAT_FORGED);
    stamp(su0, v1 - 4, 3, su1, v1 - 3, 3, P.iron, MAT_FORGED);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xffd996,
  });
}

// 2F narrow northern loft casement window (`0` occluded glass)
function addUpperLoftWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const pIn = plane + sign * -7;
  const pOut = plane + sign * 3;
  if (side) {
    g.clearBox(Math.min(pIn, pOut), vBase, u0, Math.max(pIn, pOut), v1, u1);
  } else {
    g.clearBox(u0, vBase, Math.min(pIn, pOut), u1, v1, Math.max(pIn, pOut));
  }

  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -1, uCenter, v1, 0, P.iron, MAT_FORGED);
  stamp(u0, vMid, -1, u1, vMid, 0, P.iron, MAT_FORGED);

  stamp(u0 - 2, vBase, -2, u0, v1, 3, P.pineDarkFlat, MAT_TIMBER);
  stamp(u1, vBase, -2, u1 + 2, v1, 3, P.pineDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 4, P.pineLightFlat, MAT_TIMBER);
  stamp(u0 - 2, vBase - 5, 1, u0, vBase - 3, 3, P.pineDarkFlat, MAT_TIMBER);
  stamp(u1, vBase - 5, 1, u1 + 2, vBase - 3, 3, P.pineDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 4, P.pineDarkFlat, MAT_TIMBER);
  stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 4, 3, P.slateRoofFlat, MAT_TILE);

  const shutterW = 4;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 2, P.shutterPine, MAT_TIMBER);
    stamp(su0, vBase + 2, 3, su1, vBase + 3, 3, P.iron, MAT_FORGED);
    stamp(su0, v1 - 3, 3, su1, v1 - 2, 3, P.iron, MAT_FORGED);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xffd584,
  });
}

function addBasaltCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 9 : 6;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(
      Math.min(ua, ub),
      y,
      1,
      Math.max(ua, ub),
      y + 3,
      longCourse ? 4 : 3,
      longCourse ? P.basaltQuoin : P.basaltMidFlat,
      MAT_ASHLAR,
    );
  }
}

function addRedPineLogCourses(stamp, u0, u1, y0, y1, P) {
  for (let y = y0; y <= y1 - 4; y += 5) {
    const alt = Math.floor((y - y0) / 5) % 2 === 0;
    stamp(u0 + 2, y, 1, u1 - 2, y + 2, 2, alt ? P.redPineFlatA : P.redPineFlatB, MAT_TIMBER);
    stamp(u0 + 2, y + 3, 1, u1 - 2, y + 3, 1, P.pineDarkFlat, MAT_TIMBER);
  }
  for (let u = u0 + 18; u <= u1 - 18; u += 24) {
    stamp(u, y0, 2, u + 1, y1, 3, P.pineDarkFlat, MAT_TIMBER);
    stamp(u - 1, y0 + 10, 3, u + 2, y0 + 12, 4, P.iron, MAT_FORGED);
    stamp(u - 1, y1 - 10, 3, u + 2, y1 - 8, 4, P.iron, MAT_FORGED);
  }
}

function addNorthernTimberFrame(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  stamp(u0, y0, 1, u1, y0 + 2, 3, P.pineDarkFlat, MAT_TIMBER);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 3, P.pineDarkFlat, MAT_TIMBER);
  stamp(u0, y1 - 2, 1, u1, y1, 3, P.pineDarkFlat, MAT_TIMBER);

  for (let u = u0 + 4; u <= u1 - 4; u += 6) {
    stamp(u, y0 + 3, 1, u + 1, y1 - 3, 2, P.redPineFlatB, MAT_TIMBER);
  }

  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 3, P.pineDarkFlat, MAT_TIMBER);
  }
  if (studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 3, P.pineDarkFlat, MAT_TIMBER);
  }

  for (let idx = 0; idx < studs.length - 1; idx += 1) {
    const sa = studs[idx];
    const sb = studs[idx + 1];
    const span = sb - sa;
    if (span < 8) continue;
    const diagH = yMid - y0 - 2;
    const steps = Math.min(span - 2, diagH);
    const dir = idx % 2 === 0 ? 1 : -1;
    for (let s = 0; s <= steps; s += 2) {
      const su =
        dir > 0
          ? sa + 1 + Math.round((s / steps) * (span - 3))
          : sb - 1 - Math.round((s / steps) * (span - 3));
      const sv = y0 + 2 + Math.round((s / steps) * (diagH - 2));
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 3, P.pineDarkFlat, MAT_TIMBER);
    }
  }
}

function addPineJettyCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.basaltLight, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 4, 4, P.pineDarkFlat, MAT_TIMBER);
  stamp(u0, y + 5, 1, u1, y + 5, 3, P.pineLightFlat, MAT_TIMBER);
  for (let u = u0 + 3; u <= u1 - 3; u += 8) {
    stamp(u - 1, y - 3, 1, u + 1, y + 1, 4, P.pineDarkFlat, MAT_TIMBER);
    stamp(u, y - 4, 1, u, y - 2, 3, P.pineLightFlat, MAT_TIMBER);
    stamp(u, y + 3, 4, u, y + 3, 4, P.iron, MAT_FORGED);
  }
}

function addBasaltBlindArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 3, P.basaltQuoin, MAT_ASHLAR);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 3, P.basaltQuoin, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 4, P.basaltLight, MAT_ASHLAR);
  for (let v = vBase + 4; v <= v1 - 4; v += 5) {
    stamp(u0, v, 1, u1, v + 1, 2, P.pineDarkFlat, MAT_TIMBER);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 3, 2, uCenter + 2, vm + 3, 4, P.iron, MAT_FORGED);
  stamp(uCenter - 1, vm - 2, 4, uCenter + 1, vm + 2, 5, P.brass, MAT_BRASS);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.basaltQuoin,
      joint: P.mortarDark,
      key: P.basaltAccent,
    });
  }
}

function addArmoryCrate(g, x0, baseY, z0, w, h, d, P) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.cratePineFlat, MAT_TIMBER);
  clampBox(g, x0, baseY, z0, x0 + w, baseY + 1, z0 + d, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, x0, baseY + h - 1, z0, x0 + w, baseY + h, z0 + d, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, x0, baseY, z0, x0 + 1, baseY + h, z0 + 1, P.iron, MAT_FORGED);
  clampBox(g, x0 + w - 1, baseY, z0, x0 + w, baseY + h, z0 + 1, P.iron, MAT_FORGED);
  clampBox(g, x0, baseY, z0 + d - 1, x0 + 1, baseY + h, z0 + d, P.iron, MAT_FORGED);
  clampBox(g, x0 + w - 1, baseY, z0 + d - 1, x0 + w, baseY + h, z0 + d, P.iron, MAT_FORGED);
}

function addIronBarrel(g, cx, baseY, cz, r, h, P) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.barrelWood, MAT_TIMBER);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 3, cz + r - 1, P.iron, MAT_FORGED);
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 3, cz + r, P.iron, MAT_FORGED);
  clampBox(g, cx - r, baseY + h - 3, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.iron, MAT_FORGED);
  clampBox(g, cx - r + 1, baseY + h - 3, cz - r, cx + r - 1, baseY + h - 2, cz + r, P.iron, MAT_FORGED);
}

function addPeltRack(g, x0, baseY, z0, width, P) {
  clampBox(g, x0, baseY, z0 - 2, x0 + 2, baseY + 22, z0 + 2, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, x0 + width - 2, baseY, z0 - 2, x0 + width, baseY + 22, z0 + 2, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, x0 - 2, baseY + 19, z0 - 1, x0 + width + 2, baseY + 21, z0 + 1, P.pineLightFlat, MAT_TIMBER);
  const peltW = Math.max(4, Math.floor((width - 8) / 3));
  const pelts = [P.furWolf, P.furSnow, P.furFox];
  for (let i = 0; i < 3; i += 1) {
    const px = x0 + 3 + i * (peltW + 1);
    clampBox(g, px, baseY + 6, z0 - 2, px + peltW - 1, baseY + 20, z0 + 2, pelts[i], MAT_FUR);
  }
}

function addWeaponRack(g, x0, baseY, z0, width, P) {
  clampBox(g, x0, baseY, z0, x0 + width, baseY + 2, z0 + 5, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, x0, baseY + 2, z0, x0 + 1, baseY + 22, z0 + 2, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, x0 + width - 1, baseY + 2, z0, x0 + width, baseY + 22, z0 + 2, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, x0, baseY + 14, z0 + 1, x0 + width, baseY + 15, z0 + 2, P.pineLightFlat, MAT_TIMBER);
  for (let sx = x0 + 4; sx <= x0 + width - 4; sx += 5) {
    clampBox(g, sx, baseY + 3, z0 + 2, sx, baseY + 24, z0 + 2, P.pineLightFlat, MAT_TIMBER);
    clampBox(g, sx - 1, baseY + 21, z0 + 2, sx + 1, baseY + 27, z0 + 2, P.steelBright, MAT_FORGED);
  }
}

// Sloped crimson-and-leather northern awning canopy + vertical valance (`0.00 vox` pin gap)
function addNorthernAwning(g, x0, x1, topY, wallZ, projZ, P, clothSpecs, valanceH = 0.34) {
  clampBox(g, x0, topY, wallZ + 1, x1, topY + 2, wallZ + 2, P.pineDarkFlat, MAT_TIMBER);
  const midX = Math.round((x0 + x1) * 0.5);
  for (const ax of [x0 + 2, midX, x1 - 2]) {
    clampBox(g, ax, topY - 4, wallZ + 1, ax, topY, wallZ + 2, P.pineDarkFlat, MAT_TIMBER);
    clampBox(g, ax, topY - 2, wallZ + 1, ax, topY - 1, wallZ + projZ, P.iron, MAT_FORGED);
  }
  for (let dz = 1; dz <= projZ; dz += 1) {
    const sy = topY + 1 - Math.floor((dz / projZ) * 4);
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 5) % 2 === 0;
      g.box(x, sy, wallZ + dz, x, sy + 1, wallZ + dz, stripe ? P.bannerCrimson : P.leatherDark, MAT_TILE);
    }
  }
  const eaveY = topY - 3;
  const eaveZ = wallZ + projZ;
  const widthVox = x1 - x0 - 2;
  const centerX = (x0 + x1) * 0.5;
  clampBox(g, x0, eaveY, eaveZ - 1, x1, eaveY + 1, eaveZ, P.pineDarkFlat, MAT_TIMBER);
  for (const t of [-0.4, 0, 0.4]) {
    const bx = Math.round(centerX + t * widthVox);
    clampBox(g, bx, eaveY, eaveZ, bx, eaveY + 1, eaveZ + 1, P.brass, MAT_BRASS);
  }
  clothSpecs.push({
    pos: [centerX + 0.5, eaveY + 0.5 - (valanceH * 0.5) / VOXEL_SIZE, eaveZ + 0.5],
    size: [r3(widthVox * VOXEL_SIZE), valanceH],
    rotation: [0, 0, 0],
    tint: P.bannerCrimson,
    pin: 'top',
    kind: 'awning',
    amplitude: 0.032,
  });
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    basaltDeep: orthoPaint('ashlar', 0x262930, 'xz', { courseH: 8, blockW: 16, mortar: false, variance: 0.05 }),
    basaltWallXY: orthoPaint('ashlar', 0x343942, 'xy', { courseH: 8, blockW: 14, mortar: false, variance: 0.055 }),
    basaltWallZY: orthoPaint('ashlar', 0x343942, 'zy', { courseH: 8, blockW: 14, mortar: false, variance: 0.055 }),
    basaltMidFlat: 0x3b414c,
    basaltQuoin: 0x525a68,
    basaltLight: 0x6c7584,
    basaltAccent: 0x8a93a3,
    cobbleApron: orthoPaint('ashlar', 0x4b515c, 'xz', { courseH: 8, blockW: 14, mortar: false, variance: 0.055 }),
    mortarDark: 0x1e2126,
    redPineWallXY: orthoPaint('timber', 0x7c4128, 'xy', { plankW: 5, plankLen: 20, variance: 0.05 }),
    redPineWallZY: orthoPaint('timber', 0x7c4128, 'zy', { plankW: 5, plankLen: 20, variance: 0.05 }),
    redPineFlatA: 0x7c4128,
    redPineFlatB: 0x8f4c2f,
    redPineLoftXY: orthoPaint('timber', 0x6d3b26, 'xy', { plankW: 5, plankLen: 20, variance: 0.05 }),
    redPineLoftZY: orthoPaint('timber', 0x6d3b26, 'zy', { plankW: 5, plankLen: 20, variance: 0.05 }),
    pineDarkFlat: 0x3b2217,
    pineLightFlat: 0xa4623d,
    pinePlank: orthoPaint('timber', 0x8c5534, 'xz', { plankW: 5, plankLen: 20, variance: 0.05 }),
    cratePineFlat: 0xa67448,
    barrelWood: 0x593420,
    shutterPine: 0x2f3b33,
    slateRoofA: orthoPaint('tile', 0x2c333d, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.05 }),
    slateRoofB: orthoPaint('tile', 0x3a4350, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.05 }),
    slateRoofFlat: 0x333b47,
    slateRidge: 0x1f242c,
    iron: 0x252a31,
    ironMid: 0x444c57,
    steelBright: 0x9aa6b4,
    brass: 0xc5933c,
    brassBright: 0xdfb156,
    furWolf: 0x787c82,
    furSnow: 0xe6e3dc,
    furFox: 0xb6592d,
    furBear: 0x452d21,
    bannerCrimson: 0x8f2428,
    bannerForest: 0x274d3b,
    parchment: 0xe2d2ad,
    leatherDark: 0x542c1d,
    windowGlow: 0xffd27d,
    lanternGlow: 0xffe4a0,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED BLACK-BASALT FOUNDATION PAD & T-WING PLINTH (y = 0..10)
  // =========================================================================
  clampBox(g, 0, 0, 0, DIM_X - 1, 2, DIM_Z - 1, P.basaltDeep, MAT_STONE);
  clampBox(g, 4, 2, 4, DIM_X - 5, 5, DIM_Z - 5, P.cobbleApron, MAT_STONE);
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.basaltWallXY, MAT_STONE);
  clampBox(g, STEM_X0 - 4, 0, MAIN_Z1, STEM_X1 + 4, grade, d + 4, P.basaltWallXY, MAT_STONE);

  // Front T-stem grand basalt entry steps
  clampBox(g, 84, 0, d + 1, 130, grade, 134, P.basaltWallXY, MAT_STONE);
  clampBox(g, 86, 0, 135, 128, 7, 140, P.basaltQuoin, MAT_ASHLAR);
  clampBox(g, 88, 0, 141, 126, 4, 146, P.cobbleApron, MAT_STONE);
  for (const cx of [82, 132]) {
    clampBox(g, cx - 2, 2, d + 1, cx + 2, 13, 144, P.basaltQuoin, MAT_ASHLAR);
    clampBox(g, cx - 1, 14, 141, cx + 1, 16, 143, P.iron, MAT_FORGED);
  }

  // Side recessed courtyard aprons
  clampBox(g, a - 2, 0, MAIN_Z1 + 2, STEM_X0 - 4, 7, d, P.cobbleApron, MAT_STONE);
  clampBox(g, STEM_X1 + 4, 0, MAIN_Z1 + 2, b + 2, 7, d, P.cobbleApron, MAT_STONE);

  for (const [bx, bz] of [[10, 142], [60, 142], [154, 142], [204, 142], [10, 10], [204, 10]]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 11, bz + 2, P.basaltQuoin, MAT_ASHLAR);
    clampBox(g, bx - 1, 12, bz - 1, bx + 1, 14, bz + 1, P.iron, MAT_FORGED);
  }

  // Iron-grated basalt cellar vents
  for (const ax of [38, 86, 128, 178]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.basaltLight, MAT_ASHLAR);
    clampBox(g, ax - 2, 2, c - 3, ax - 2, 7, c - 3, P.iron, MAT_FORGED);
    clampBox(g, ax + 2, 2, c - 3, ax + 2, 7, c - 3, P.iron, MAT_FORGED);
  }
  for (const az of [36, 68]) {
    g.clearBox(a - 4, 2, az - 5, a, 7, az + 5);
    clampBox(g, a - 4, 7, az - 6, a, 8, az + 6, P.basaltLight, MAT_ASHLAR);
    clampBox(g, a - 3, 2, az, a - 3, 7, az, P.iron, MAT_FORGED);
    g.clearBox(b, 2, az - 5, b + 4, 7, az + 5);
    clampBox(g, b, 7, az - 6, b + 4, 8, az + 6, P.basaltLight, MAT_ASHLAR);
    clampBox(g, b + 3, 2, az, b + 3, 7, az, P.iron, MAT_FORGED);
  }

  // =========================================================================
  // 2. T-WING TWO-STORY ORTHOGONAL SHELL: BASALT DADO + RED-PINE LOGS + LOFT
  // =========================================================================
  clampBox(g, a, grade, c, b, 23, MAIN_Z1, P.basaltWallXY, MAT_ASHLAR);
  clampBox(g, STEM_X0, grade, MAIN_Z1, STEM_X1, 23, d, P.basaltWallXY, MAT_ASHLAR);
  clampBox(g, a, grade, c, a + 2, 23, MAIN_Z1, P.basaltWallZY, MAT_ASHLAR);
  clampBox(g, b - 2, grade, c, b, 23, MAIN_Z1, P.basaltWallZY, MAT_ASHLAR);
  clampBox(g, STEM_X0, grade, MAIN_Z1, STEM_X0 + 2, 23, d, P.basaltWallZY, MAT_ASHLAR);
  clampBox(g, STEM_X1 - 2, grade, MAIN_Z1, STEM_X1, 23, d, P.basaltWallZY, MAT_ASHLAR);

  clampBox(g, a, 24, c, b, FLOOR2_Y - 1, MAIN_Z1, P.redPineWallXY, MAT_TIMBER);
  clampBox(g, STEM_X0, 24, MAIN_Z1, STEM_X1, FLOOR2_Y - 1, d, P.redPineWallXY, MAT_TIMBER);
  clampBox(g, a, 24, c, a + 2, FLOOR2_Y - 1, MAIN_Z1, P.redPineWallZY, MAT_TIMBER);
  clampBox(g, b - 2, 24, c, b, FLOOR2_Y - 1, MAIN_Z1, P.redPineWallZY, MAT_TIMBER);
  clampBox(g, STEM_X0, 24, MAIN_Z1, STEM_X0 + 2, FLOOR2_Y - 1, d, P.redPineWallZY, MAT_TIMBER);
  clampBox(g, STEM_X1 - 2, 24, MAIN_Z1, STEM_X1, FLOOR2_Y - 1, d, P.redPineWallZY, MAT_TIMBER);

  clampBox(g, a, FLOOR2_Y, c, b, plate, MAIN_Z1, P.redPineLoftXY, MAT_TIMBER);
  clampBox(g, STEM_X0, FLOOR2_Y, MAIN_Z1, STEM_X1, plate, d, P.redPineLoftXY, MAT_TIMBER);
  clampBox(g, a, FLOOR2_Y, c, a + 2, plate, MAIN_Z1, P.redPineLoftZY, MAT_TIMBER);
  clampBox(g, b - 2, FLOOR2_Y, c, b, plate, MAIN_Z1, P.redPineLoftZY, MAT_TIMBER);
  clampBox(g, STEM_X0, FLOOR2_Y, MAIN_Z1, STEM_X0 + 2, plate, d, P.redPineLoftZY, MAT_TIMBER);
  clampBox(g, STEM_X1 - 2, FLOOR2_Y, MAIN_Z1, STEM_X1, plate, d, P.redPineLoftZY, MAT_TIMBER);

  // Carve walkable 1F & 2F interiors
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(STEM_X0 + 6, grade + 1, MAIN_Z1 - 6, STEM_X1 - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(STEM_X0 + 6, FLOOR2_Y + 1, MAIN_Z1 - 6, STEM_X1 - 6, plate - 1, d - 6);

  // 1F Floor finish
  for (let z = c + 6; z <= d - 6; z += 12) {
    for (let x = a + 6; x <= b - 6; x += 12) {
      if (z > MAIN_Z1 - 6 && (x < STEM_X0 + 6 || x > STEM_X1 - 6)) continue;
      const alt = (Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0;
      const xMax = z > MAIN_Z1 - 6 ? STEM_X1 - 6 : b - 6;
      const zMax = x < STEM_X0 + 6 || x > STEM_X1 - 6 ? MAIN_Z1 - 6 : d - 6;
      clampBox(g, x, grade, z, Math.min(xMax, x + 11), grade, Math.min(zMax, z + 11), alt ? P.cobbleApron : P.pinePlank, alt ? MAT_STONE : MAT_TIMBER);
    }
  }

  // 2F Structural red-pine floor slab & beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.pinePlank, MAT_TIMBER);
  clampBox(g, STEM_X0 + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, STEM_X1 - 6, FLOOR2_Y, d - 6, P.pinePlank, MAT_TIMBER);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    const zEnd = bx >= STEM_X0 + 6 && bx <= STEM_X1 - 6 ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.pineDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.pineDarkFlat, MAT_TIMBER);
  }
  for (const [px, pz] of [[76, 78], [138, 78], [76, 48], [138, 48]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 4, pz + 2, P.basaltQuoin, MAT_ASHLAR);
    clampBox(g, px - 1, grade + 5, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.pineDarkFlat, MAT_TIMBER);
  }

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF ON T-WING FACADES
  // =========================================================================
  const fFrontStem = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fFrontLeft = semanticWallFrame(g, 'front', MAIN_Z1, MAT_ASHLAR);
  const fFrontRight = semanticWallFrame(g, 'front', MAIN_Z1, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeftMain = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fLeftStem = semanticWallFrame(g, 'left', STEM_X0, MAT_ASHLAR);
  const fRightMain = semanticWallFrame(g, 'right', b, MAT_ASHLAR);
  const fRightStem = semanticWallFrame(g, 'right', STEM_X1, MAT_ASHLAR);

  const segments = [
    [fFrontStem, STEM_X0, STEM_X1],
    [fFrontLeft, a, STEM_X0],
    [fFrontRight, STEM_X1, b],
    [fRear, a, b],
    [fLeftMain, c, MAIN_Z1],
    [fLeftStem, MAIN_Z1, d],
    [fRightMain, c, MAIN_Z1],
    [fRightStem, MAIN_Z1, d],
  ];
  for (const [stamp, u0, u1] of segments) {
    stamp(u0, grade, 1, u1, grade + 4, 3, P.basaltMidFlat, MAT_STONE);
    stamp(u0, grade + 5, 1, u1, grade + 6, 4, P.basaltLight, MAT_ASHLAR);
    stamp(u0, 22, 1, u1, 23, 3, P.basaltLight, MAT_ASHLAR);
    addRedPineLogCourses(stamp, u0, u1, 24, 57, P);
    addPineJettyCornice(stamp, u0, u1, 58, P);
    addNorthernTimberFrame(stamp, u0, u1, 64, 103, 14, P);
    addPineJettyCornice(stamp, u0, u1, 103, P);
    addBasaltCornerQuoins(stamp, u0, 1, grade + 6, 56, P);
    addBasaltCornerQuoins(stamp, u1, -1, grade + 6, 56, P);
  }

  // --- FRONT CENTRAL T-STEM ---
  for (const px of [78, 136]) {
    steppedPier(fFrontStem, { center: px, base: grade, spring: 57, half: 3, stone: P.basaltQuoin, trim: P.basaltMidFlat });
  }
  g.clearBox(94, grade + 1, d - 6, 120, 54, d + 5);
  archRing(fFrontStem, {
    center: 107,
    spring: 40,
    radius: 13,
    thickness: 3,
    depth: 5,
    stone: P.basaltQuoin,
    joint: P.mortarDark,
    key: P.basaltAccent,
  });
  fFrontStem(91, grade + 1, -2, 93, 54, 4, P.basaltQuoin, MAT_ASHLAR);
  fFrontStem(121, grade + 1, -2, 123, 54, 4, P.basaltQuoin, MAT_ASHLAR);
  clampBox(g, 94, grade + 1, d - 5, 95, 44, d - 1, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, 119, grade + 1, d - 5, 120, 44, d - 1, P.pineDarkFlat, MAT_TIMBER);
  addWallLantern(g, 89, 53, d + 5, P.brass, P.iron, P.lanternGlow);
  addWallLantern(g, 125, 53, d + 5, P.brass, P.iron, P.lanternGlow);
  addUpperLoftWindow(g, fFrontStem, 'front', d, 88, 72, 6, 22, P, glassSpecs);
  addUpperLoftWindow(g, fFrontStem, 'front', d, 126, 72, 6, 22, P, glassSpecs);

  // --- FRONT LEFT & RIGHT RECESSED WINGS ---
  steppedPier(fFrontLeft, { center: 26, base: grade, spring: 57, half: 3, stone: P.basaltQuoin, trim: P.basaltMidFlat });
  steppedPier(fFrontLeft, { center: 26, base: 64, spring: 102, half: 3, stone: P.basaltQuoin, trim: P.pineDarkFlat });
  addWindproofMullionWindow(g, fFrontLeft, 'front', MAIN_Z1, 45, 22, 7, 26, P, glassSpecs);
  addUpperLoftWindow(g, fFrontLeft, 'front', MAIN_Z1, 45, 72, 6, 22, P, glassSpecs);

  steppedPier(fFrontRight, { center: 188, base: grade, spring: 57, half: 3, stone: P.basaltQuoin, trim: P.basaltMidFlat });
  steppedPier(fFrontRight, { center: 188, base: 64, spring: 102, half: 3, stone: P.basaltQuoin, trim: P.pineDarkFlat });
  addWindproofMullionWindow(g, fFrontRight, 'front', MAIN_Z1, 170, 22, 7, 26, P, glassSpecs);
  addUpperLoftWindow(g, fFrontRight, 'front', MAIN_Z1, 170, 72, 6, 22, P, glassSpecs);

  // --- LEFT WALLS ---
  for (const pz of [26, 52, 78]) {
    steppedPier(fLeftMain, { center: pz, base: grade, spring: 57, half: 3, stone: P.basaltQuoin, trim: P.basaltMidFlat });
  }
  addWindproofMullionWindow(g, fLeftMain, 'left', a, 39, 22, 6, 26, P, glassSpecs);
  addWindproofMullionWindow(g, fLeftMain, 'left', a, 65, 22, 6, 26, P, glassSpecs);
  addUpperLoftWindow(g, fLeftMain, 'left', a, 39, 72, 6, 22, P, glassSpecs);
  addUpperLoftWindow(g, fLeftMain, 'left', a, 65, 72, 6, 22, P, glassSpecs);
  addWindproofMullionWindow(g, fLeftStem, 'left', STEM_X0, 107, 22, 6, 26, P, glassSpecs);
  addUpperLoftWindow(g, fLeftStem, 'left', STEM_X0, 107, 72, 5, 22, P, glassSpecs);

  // --- RIGHT WALLS ---
  for (const pz of [26, 52, 78]) {
    steppedPier(fRightMain, { center: pz, base: grade, spring: 57, half: 3, stone: P.basaltQuoin, trim: P.basaltMidFlat });
  }
  addWindproofMullionWindow(g, fRightMain, 'right', b, 39, 22, 6, 26, P, glassSpecs);
  addBasaltBlindArch(fRightMain, 65, 22, 6, 26, P);
  addUpperLoftWindow(g, fRightMain, 'right', b, 39, 72, 6, 22, P, glassSpecs);
  addUpperLoftWindow(g, fRightMain, 'right', b, 65, 72, 6, 22, P, glassSpecs);
  addWindproofMullionWindow(g, fRightStem, 'right', STEM_X1, 107, 22, 6, 26, P, glassSpecs);
  addUpperLoftWindow(g, fRightStem, 'right', STEM_X1, 107, 72, 5, 22, P, glassSpecs);

  // --- REAR WALL ---
  for (const px of [28, 78, 130, 186]) {
    steppedPier(fRear, { center: px, base: grade, spring: 57, half: 3, stone: P.basaltQuoin, trim: P.basaltMidFlat });
  }
  g.clearBox(148, grade + 1, c - 4, 171, 52, c + 6);
  archRing(fRear, {
    center: 160,
    spring: 40,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.basaltQuoin,
    joint: P.mortarDark,
    key: P.basaltAccent,
  });
  addWindproofMullionWindow(g, fRear, 'rear', c, 104, 22, 7, 26, P, glassSpecs);
  addBasaltBlindArch(fRear, 34, 22, 5, 24, P);
  addUpperLoftWindow(g, fRear, 'rear', c, 104, 72, 6, 22, P, glassSpecs);
  addUpperLoftWindow(g, fRear, 'rear', c, 160, 72, 6, 22, P, glassSpecs);
  addUpperLoftWindow(g, fRear, 'rear', c, 34, 72, 5, 22, P, glassSpecs);

  // =========================================================================
  // 4. CROSSED IRON HALBERD HANGING SIGNBOARD (FRONT T-WING CORNER SIGNATURE)
  // =========================================================================
  clampBox(g, STEM_X1 + 1, 60, d - 2, STEM_X1 + 2, 86, d + 2, P.iron, MAT_FORGED);
  clampBox(g, STEM_X1 + 2, 83, d - 1, STEM_X1 + 32, 85, d + 1, P.iron, MAT_FORGED);
  for (let s = 0; s <= 18; s += 1) {
    clampBox(g, STEM_X1 + 2 + s, 65 + s, d, STEM_X1 + 3 + s, 66 + s, d, P.iron, MAT_FORGED);
  }
  clampBox(g, STEM_X1 + 33, 83, d, STEM_X1 + 36, 84, d, P.steelBright, MAT_FORGED);
  clampBox(g, STEM_X1 + 29, 86, d, STEM_X1 + 31, 88, d, P.iron, MAT_FORGED);
  for (const cx of [STEM_X1 + 11, STEM_X1 + 25]) {
    clampBox(g, cx, 78, d, cx, 82, d, P.iron, MAT_FORGED);
  }
  clampBox(g, STEM_X1 + 7, 60, d - 1, STEM_X1 + 29, 77, d + 1, P.iron, MAT_FORGED);
  clampBox(g, STEM_X1 + 9, 62, d, STEM_X1 + 27, 75, d, P.pineDarkFlat, MAT_TIMBER);
  const hcx = STEM_X1 + 18;
  const hcy = 68;
  for (let s = -6; s <= 6; s += 1) {
    clampBox(g, hcx + s, hcy + s, d - 2, hcx + s, hcy + s, d + 2, P.steelBright, MAT_FORGED);
    clampBox(g, hcx + s, hcy - s, d - 2, hcx + s, hcy - s, d + 2, P.steelBright, MAT_FORGED);
  }
  clampBox(g, hcx - 8, hcy + 3, d - 2, hcx - 6, hcy + 6, d + 2, P.steelBright, MAT_FORGED);
  clampBox(g, hcx + 6, hcy + 3, d - 2, hcx + 8, hcy + 6, d + 2, P.steelBright, MAT_FORGED);
  clampBox(g, hcx - 2, hcy - 2, d - 2, hcx + 2, hcy + 2, d + 2, P.brassBright, MAT_BRASS);
  clampBox(g, hcx - 1, hcy - 1, d - 2, hcx + 1, hcy + 1, d + 2, P.iron, MAT_FORGED);
  addWallLantern(g, STEM_X1 + 4, 62, d + 4, P.brass, P.iron, P.lanternGlow);

  // =========================================================================
  // 5. EXTERIOR NORTHERN COURTYARD FUR RACKS, ARMORY CRATES & BARRELS
  // =========================================================================
  addPeltRack(g, 24, 8, 108, 28, P);
  addArmoryCrate(g, 22, 8, 91, 11, 9, 9, P);
  addArmoryCrate(g, 35, 8, 91, 10, 8, 9, P);
  addIronBarrel(g, 53, 8, 96, 4, 10, P);

  addArmoryCrate(g, 156, 8, 91, 12, 9, 9, P);
  addArmoryCrate(g, 158, 17, 92, 8, 7, 8, P);
  addIronBarrel(g, 176, 8, 96, 4, 10, P);
  addIronBarrel(g, 186, 8, 96, 4, 10, P);
  addPeltRack(g, 162, 8, 112, 26, P);

  // =========================================================================
  // 6. WALKABLE 2-STORY INTERIOR: SHOWROOM, ARMORY RACKS, HEARTH & 2F LOFT
  // =========================================================================
  clampBox(g, 76, grade + 1, 54, 138, grade + 12, 61, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, 75, grade + 13, 53, 139, grade + 14, 62, P.pinePlank, MAT_TIMBER);
  clampBox(g, 92, grade + 15, 56, 96, grade + 15, 59, P.brass, MAT_BRASS);
  clampBox(g, 94, grade + 16, 57, 94, grade + 20, 57, P.brass, MAT_BRASS);
  clampBox(g, 90, grade + 20, 57, 98, grade + 20, 57, P.brassBright, MAT_BRASS);
  clampBox(g, 106, grade + 15, 55, 115, grade + 15, 60, P.parchment, MAT_SILK);
  clampBox(g, 122, grade + 15, 55, 132, grade + 18, 60, P.furFox, MAT_FUR);

  addWeaponRack(g, 74, grade + 1, 24, 34, P);
  addWeaponRack(g, 112, grade + 1, 24, 30, P);
  addPeltRack(g, 28, grade + 1, 58, 32, P);
  addPeltRack(g, 76, grade + 1, 96, 22, P);

  clampBox(g, 128, grade + 1, 98, 132, grade + 3, 102, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, 130, grade + 4, 100, 130, grade + 20, 100, P.pineLightFlat, MAT_TIMBER);
  clampBox(g, 127, grade + 11, 99, 133, grade + 18, 101, P.ironMid, MAT_IRON);
  clampBox(g, 128, grade + 19, 99, 132, grade + 22, 101, P.steelBright, MAT_FORGED);

  // East red-pine timber staircase
  g.clearBox(168, FLOOR2_Y - 2, 26, 191, FLOOR2_Y + 1, 78);
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 78 - s * 2;
    clampBox(g, 170, FLOOR1_Y + 1, sz - 1, 190, sy, sz, P.pinePlank, MAT_TIMBER);
    clampBox(g, 169, sy + 1, sz, 170, sy + 10, sz, P.pineDarkFlat, MAT_TIMBER);
    clampBox(g, 169, sy + 10, sz - 1, 170, sy + 11, sz + 1, P.pineLightFlat, MAT_TIMBER);
  }
  clampBox(g, 167, FLOOR2_Y + 1, 26, 168, FLOOR2_Y + 12, 78, P.pineDarkFlat, MAT_TIMBER);
  for (let z = 30; z <= 74; z += 6) {
    g.clearBox(167, FLOOR2_Y + 3, z, 168, FLOOR2_Y + 10, z + 3);
  }

  // North stone hearth & chimney with TRUE HOLLOW FLUE
  clampBox(g, 42, grade + 1, 12, 64, 38, 28, P.basaltWallXY, MAT_STONE);
  g.clearBox(47, grade + 2, 18, 59, 30, 30);
  clampBox(g, 44, grade + 1, 28, 62, grade + 2, 31, P.basaltLight, MAT_ASHLAR);
  clampBox(g, 49, grade + 2, 22, 57, grade + 2, 25, P.iron, MAT_FORGED);
  clampBox(g, 40, 32, 19, 66, 35, 30, P.basaltLight, MAT_ASHLAR);
  clampBox(g, 46, 38, 10, 60, 162, 24, P.basaltWallXY, MAT_STONE);
  clampBox(g, 44, 161, 8, 62, 164, 26, P.basaltQuoin, MAT_ASHLAR);
  clampBox(g, 45, 165, 9, 61, 166, 25, P.slateRidge, MAT_TILE);
  g.clearBox(50, 16, 14, 56, 168, 20);

  // 2F Merchant loft desk, guard cot, iron strongbox, fur bales & crates
  clampBox(g, 92, FLOOR2_Y + 1, 44, 122, FLOOR2_Y + 9, 60, P.pineDarkFlat, MAT_TIMBER);
  g.clearBox(95, FLOOR2_Y + 1, 47, 119, FLOOR2_Y + 7, 57);
  clampBox(g, 98, FLOOR2_Y + 10, 48, 114, FLOOR2_Y + 10, 56, P.parchment, MAT_SILK);
  clampBox(g, 126, FLOOR2_Y + 1, 46, 136, FLOOR2_Y + 8, 54, P.iron, MAT_FORGED);
  clampBox(g, 127, FLOOR2_Y + 8, 47, 135, FLOOR2_Y + 9, 53, P.brass, MAT_BRASS);
  // 2F Guard cot
  clampBox(g, 32, FLOOR2_Y + 1, 56, 52, FLOOR2_Y + 6, 70, P.pineDarkFlat, MAT_TIMBER);
  clampBox(g, 33, FLOOR2_Y + 7, 57, 50, FLOOR2_Y + 9, 69, P.furWolf, MAT_FUR);
  clampBox(g, 33, FLOOR2_Y + 7, 57, 38, FLOOR2_Y + 10, 69, P.bannerCrimson, MAT_SILK);
  // Fur bales
  clampBox(g, 78, FLOOR2_Y + 1, 96, 94, FLOOR2_Y + 8, 110, P.furBear, MAT_FUR);
  clampBox(g, 80, FLOOR2_Y + 9, 98, 92, FLOOR2_Y + 14, 108, P.furWolf, MAT_FUR);
  clampBox(g, 118, FLOOR2_Y + 1, 96, 134, FLOOR2_Y + 8, 110, P.furSnow, MAT_FUR);

  // =========================================================================
  // 7. INTERSECTING STEEP NORTHERN SLATE T-WING GABLE ROOFS, DORMERS & FINIALS
  // =========================================================================
  const over = 7;
  for (let x = a - over + 4; x <= b + over - 4; x += 8) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.pineDarkFlat, MAT_TIMBER);
    const zSouth = x >= STEM_X0 && x <= STEM_X1 ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.pineDarkFlat, MAT_TIMBER);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 8) {
    const xWest = z <= MAIN_Z1 ? a : STEM_X0;
    const xEast = z <= MAIN_Z1 ? b : STEM_X1;
    clampBox(g, xWest - over + 1, plate - 2, z, xWest, plate - 1, z + 1, P.pineDarkFlat, MAT_TIMBER);
    clampBox(g, xEast, plate - 2, z, xEast + over - 1, plate - 1, z + 1, P.pineDarkFlat, MAT_TIMBER);
  }

  const mainCz = (c + MAIN_Z1) * 0.5; // 52
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 43
  const mainRise = 48; // peaks at y = 156
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mainCz) / mainHalfZ;
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
    const col = Math.floor(Math.abs(z - mainCz) / 6) % 2 === 0 ? P.slateRoofA : P.slateRoofB;
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.redPineLoftZY, MAT_TIMBER);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.redPineLoftZY, MAT_TIMBER);
      if (Math.abs(z - mainCz) <= 1 || Math.abs(z - mainCz) === 14) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.pineDarkFlat, MAT_TIMBER);
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.pineDarkFlat, MAT_TIMBER);
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h, z, col, MAT_TILE);
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.pineDarkFlat, MAT_TIMBER);
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.pineDarkFlat, MAT_TIMBER);
  }
  clampBox(g, a - over, 156, mainCz - 2, b + over, 158, mainCz + 2, P.slateRidge, MAT_TILE);
  clampBox(g, a - over + 1, 159, mainCz, b + over - 1, 159, mainCz, P.iron, MAT_FORGED);

  const stemCx = STEM_CX;
  const stemHalfX = (STEM_X1 - STEM_X0) * 0.5 + over; // 48
  const stemRise = 46; // peaks at y = 154
  for (let x = STEM_X0 - over; x <= STEM_X1 + over; x += 1) {
    const u = Math.abs(x - stemCx) / stemHalfX;
    const h = plate + Math.round(stemRise * Math.max(0, 1 - u));
    const col = Math.floor(Math.abs(x - stemCx) / 6) % 2 === 0 ? P.slateRoofA : P.slateRoofB;
    if (x >= STEM_X0 && x <= STEM_X1) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.redPineLoftXY, MAT_TIMBER);
      if (Math.abs(x - stemCx) <= 1 || Math.abs(x - stemCx) === 15) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.pineDarkFlat, MAT_TIMBER);
      }
    }
    clampBox(g, x, Math.max(plate, h - 2), mainCz, x, h, d + over, col, MAT_TILE);
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.pineDarkFlat, MAT_TIMBER);
  }
  clampBox(g, stemCx - 2, 154, mainCz, stemCx + 2, 156, d + over, P.slateRidge, MAT_TILE);
  clampBox(g, stemCx - 4, 122, d - 2, stemCx + 4, 130, d + 2, P.iron, MAT_FORGED);
  clampBox(g, stemCx - 2, 124, d - 1, stemCx + 2, 128, d + 1, P.windowGlow, MAT_LAMP);

  // Forged-iron northern spire finials reaching y = 168
  clampBox(g, stemCx, 156, d + 4, stemCx, 168, d + 4, P.iron, MAT_FORGED);
  clampBox(g, stemCx - 5, 162, d + 4, stemCx + 5, 163, d + 4, P.brassBright, MAT_BRASS);
  clampBox(g, stemCx - 1, 166, d + 3, stemCx + 1, 167, d + 5, P.steelBright, MAT_FORGED);
  for (const fx of [a - 4, b + 4]) {
    clampBox(g, fx, 158, mainCz, fx, 166, mainCz, P.iron, MAT_FORGED);
    clampBox(g, fx - 1, 165, mainCz - 1, fx + 1, 166, mainCz + 1, P.brass, MAT_BRASS);
  }

  // Symmetric south-facing gabled dormers flanking the T-stem
  for (const dcx of [42, 172]) {
    clampBox(g, dcx - 10, 110, 66, dcx + 10, 128, 88, P.redPineLoftXY, MAT_TIMBER);
    clampBox(g, dcx - 10, 110, 87, dcx - 8, 128, 89, P.pineDarkFlat, MAT_TIMBER);
    clampBox(g, dcx + 8, 110, 87, dcx + 10, 128, 89, P.pineDarkFlat, MAT_TIMBER);
    clampBox(g, dcx - 6, 114, 86, dcx + 6, 124, 87, P.windowGlow, MAT_LAMP);
    clampBox(g, dcx, 114, 87, dcx, 124, 88, P.iron, MAT_FORGED);
    clampBox(g, dcx - 6, 119, 87, dcx + 6, 119, 88, P.iron, MAT_FORGED);
    for (let x = dcx - 12; x <= dcx + 12; x += 1) {
      const du = Math.abs(x - dcx) / 12;
      const dh = 127 + Math.round(10 * Math.max(0, 1 - du));
      clampBox(g, x, dh - 2, 64, x, dh, 92, P.slateRoofA, MAT_TILE);
    }
    clampBox(g, dcx - 1, 137, 64, dcx + 1, 138, 92, P.slateRidge, MAT_TILE);
  }

  // =========================================================================
  // 8. SOLID-PIER NORTHERN WOOL BANNERS & SLOPED WEATHER-CURTAIN AWNINGS
  // =========================================================================
  // 2 Vertical wool banners on solid outer 2F front piers (x=26, x=188 — strictly clear of all shutters!)
  for (const [bx, tint] of [[26, P.bannerCrimson], [188, P.bannerForest]]) {
    const rodY = 96;
    const banW = 0.44;
    const banH = 1.35;
    clampBox(g, bx - 4, rodY, MAIN_Z1 + 1, bx + 4, rodY + 1, MAIN_Z1 + 4, P.iron, MAT_FORGED);
    for (const dx of [-3, 0, 3]) {
      clampBox(g, bx + dx, rodY, MAIN_Z1 + 4, bx + dx, rodY + 1, MAIN_Z1 + 4, P.brass, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, rodY + 0.5 - (banH * 0.5) / VOXEL_SIZE, MAIN_Z1 + 4.6],
      size: [banW, banH],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.045,
    });
  }
  // 2 Sloped weather-shield awning canopies over left & right recessed 1F windows
  addNorthernAwning(g, 33, 57, 56, MAIN_Z1, 9, P, clothSpecs, 0.34);
  addNorthernAwning(g, 158, 182, 56, MAIN_Z1, 9, P, clothSpecs, 0.34);

  // Re-assert clear portals and TRUE hollow unobstructed chimney flue
  g.clearBox(94, grade + 1, d - 6, 120, 54, d + 5);
  g.clearBox(148, grade + 1, c - 4, 171, 52, c + 6);
  g.clearBox(50, 16, 14, 56, 168, 20);

  // =========================================================================
  // 9. POST-SCULPT `measureOccupiedBounds` & RUNTIME HANDLE ASSEMBLY
  // =========================================================================
  ctx?.inspectGrid?.(g, 'root');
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
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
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
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin || 'top',
        kind: cs.kind || 'banner',
        amplitude: cs.amplitude ?? 0.04,
        phase: r3(idx * 0.71),
      })
    )
  );

  const effectiveCtx = { ...ctx, lodLevel };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  if (h.object3D) {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
});
