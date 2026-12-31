/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_herb_kiln_drying_house.js
 * Unified Single Gold Version (Batch L2-Arch #44) — Emerald Bough Capital Craft Workshop:
 * `c6_guild_herb_kiln_drying_house` (Guild Herb Kiln & Drying House / 药草烘房).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (`stone`, `ashlar`, `plaster`,
 *   `timber`, `tile`, `thatch`, `foliage`, `fabric`, `silk`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`).
 * - Flush-grounded mossy frontier stone plinth (`minY = 0`, `GRADE = 14`), 1F cut-stone herb
 *   sorting & charcoal kiln hall, 2F half-timbered warm plaster ventilated drying loft, steep
 *   slate gable roof (native semantic tile/plaster, zero matte `lockRoof`) with louvered ridge
 *   moisture-exhaust cupola & verdigris copper cresting.
 * - Towering stepped kiln-firebrick chimney (`MAT_TILE`, true continuous hollow vertical flue
 *   from arched firebox through open-sided verdigris & bright copper rain ventilation cowl),
 *   cantilevered side herb-drying racks with semantic `MAT_FOLIAGE` & `MAT_THATCH` dried herb
 *   bundles, organic climbing `MAT_FOLIAGE` ivy vines, and 20 unobstructed timber-lattice
 *   `glassPanes` with below-sill flower boxes (`0` occluded glass).
 * - Six brass-collared Emerald Bough herb guild banners (`kind: 'bunting'`, `pinGap = 0.00`,
 *   `0/0/0` sanitizer, RGB <= `0xf0`), reconciled 10-socket/10-port union (`la13 + p3b`),
 *   2-arg `_buildRoomKitBase(idArg, ctx)`, enterable `roomKit`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_guild_herb_kiln_drying_house';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 228;
const D = 180;

const A = 32;
const B = 192;
const C = 40;
const D_WALL = 146;
const MID = 112;
const MIDZ = 93;

const GRADE = 14; // 0.875m raised stone floor above flush-grounded plinth (minY = 0)
const FLOOR2 = 66; // 2F ventilated drying loft
const PLATE = 114; // Roof eaves plate

const KILN_X = 160;
const KILN_Z = 30;
const KILN_TOP = PLATE + 82; // 196 (cowl reaches 224 -> 14.0m)

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FOLIAGE = 'foliage';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Reference occupied center (x = 22..202 -> cx = 112.5; z = 14..175 -> cz = 95.0)
const REF_CX = 112.5;
const REF_CZ = 95.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4(gy * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({ x: refX(gx), y: refY(gy), z: refZ(gz) }),
    rotation: Object.freeze({ x: 0, y: +Math.sin(half).toFixed(6), z: 0, w: +Math.cos(half).toFixed(6) }),
  });
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  midZ: MIDZ,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  // LA13 canonical sockets
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: refY(GRADE), z: refZ(D_WALL + 22) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: refY(GRADE), z: refZ(D_WALL) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: refY(GRADE), z: refZ(D_WALL - 14) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(80), y: refY(GRADE), z: refZ(MIDZ + 14) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(80), y: refY(GRADE + 12), z: refZ(MIDZ) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(80), y: refY(GRADE), z: refZ(MIDZ + 18) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(132), y: refY(GRADE), z: refZ(MIDZ + 14) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(132), y: refY(GRADE + 10), z: refZ(MIDZ) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(132), y: refY(GRADE), z: refZ(MIDZ + 18) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(KILN_X), y: refY(GRADE), z: refZ(C + 26) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(KILN_X), y: refY(GRADE + 12), z: refZ(C + 14) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(KILN_X), y: refY(GRADE), z: refZ(C + 30) }), yaw: 3.1416 }),
  }),
  // P3B reconciled sockets
  Object.freeze({
    id: 'sock_kiln_south_portal',
    kind: 'door_entry',
    label: '药草烘干房南向收草正门',
    approachLocal: makePose(MID, GRADE, D_WALL + 22, Math.PI),
    contactLocal: makePose(MID, GRADE, D_WALL, Math.PI),
    exitLocal: makePose(MID, GRADE, D_WALL - 14, 0),
  }),
  Object.freeze({
    id: 'sock_charcoal_herb_kiln',
    kind: 'workstation',
    label: '红砖草药烘干炭窑',
    approachLocal: makePose(KILN_X, GRADE, C + 26, Math.PI),
    contactLocal: makePose(KILN_X, GRADE + 12, C + 14, Math.PI),
    exitLocal: makePose(KILN_X, GRADE, C + 30, 0),
  }),
  Object.freeze({
    id: 'sock_kiln_ember_lanterns',
    kind: 'hearth_light',
    label: '炭窑余烬与门廊草药灯笼',
    approachLocal: makePose(MID + 22, GRADE, D_WALL + 20, Math.PI),
    contactLocal: makePose(MID + 22, GRADE + 26, D_WALL + 17, Math.PI),
    exitLocal: makePose(MID + 22, GRADE, D_WALL + 24, 0),
  }),
  Object.freeze({
    id: 'sock_herb_sorting_tally',
    kind: 'text_lectern',
    label: '药草收储分拣牌匾',
    approachLocal: makePose(80, GRADE, MIDZ + 14, Math.PI),
    contactLocal: makePose(80, GRADE + 12, MIDZ, Math.PI),
    exitLocal: makePose(80, GRADE, MIDZ + 18, 0),
  }),
  Object.freeze({
    id: 'sock_loft_drying_ledger',
    kind: 'clue_desk',
    label: '二层草药批次与火候手札案',
    approachLocal: makePose(MID, FLOOR2, 68, Math.PI),
    contactLocal: makePose(MID, FLOOR2 + 12, 56, Math.PI),
    exitLocal: makePose(MID, FLOOR2, 72, 0),
  }),
  Object.freeze({
    id: 'sock_herbalist_loft_cot',
    kind: 'bed_rest',
    label: '二层守窑草药师木榻',
    approachLocal: makePose(72, FLOOR2, 114, -Math.PI * 0.5),
    contactLocal: makePose(58, FLOOR2 + 8, 114, -Math.PI * 0.5),
    exitLocal: makePose(76, FLOOR2, 114, Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  culture: 'emerald_bough',
  wealthTier: 2,
  theme: 'guild_herb_kiln_drying_house',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([refX(MID), refY(GRADE), refZ(D_WALL)]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', domain: 'alchemy', socket: 'sock_primary_work_station', at: Object.freeze([refX(80), refY(GRADE + 12), refZ(MIDZ)]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', accepts: Object.freeze(['goods', 'supplies']), slots: 12, socket: 'sock_supply_storage_chest', at: Object.freeze([refX(132), refY(GRADE + 10), refZ(MIDZ)]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([refX(KILN_X), refY(GRADE + 12), refZ(C + 14)]) }),
    Object.freeze({ id: 'kiln_south_portal', kind: 'door', socket: 'sock_kiln_south_portal', at: Object.freeze([refX(MID), refY(GRADE), refZ(D_WALL)]) }),
    Object.freeze({ id: 'charcoal_herb_kiln', kind: 'station', domain: 'alchemy', socket: 'sock_charcoal_herb_kiln', at: Object.freeze([refX(KILN_X), refY(GRADE + 12), refZ(C + 14)]) }),
    Object.freeze({ id: 'kiln_ember_lanterns', kind: 'light', socket: 'sock_kiln_ember_lanterns', at: Object.freeze([refX(MID + 22), refY(GRADE + 26), refZ(D_WALL + 17)]) }),
    Object.freeze({ id: 'herb_sorting_tally', kind: 'text', socket: 'sock_herb_sorting_tally', at: Object.freeze([refX(80), refY(GRADE + 12), refZ(MIDZ)]) }),
    Object.freeze({ id: 'loft_drying_ledger', kind: 'clue', socket: 'sock_loft_drying_ledger', at: Object.freeze([refX(MID), refY(FLOOR2 + 12), refZ(56)]) }),
    Object.freeze({ id: 'herbalist_loft_cot', kind: 'rest', socket: 'sock_herbalist_loft_cot', at: Object.freeze([refX(58), refY(FLOOR2 + 8), refZ(114)]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.375,
  depthM: 10.125,
  storeyHeightsM: Object.freeze([r4((FLOOR2 - 2 - GRADE) * VS), r4((PLATE - FLOOR2) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'herb_receiving_porch_and_louvered_eave_frontage',
      planeCoordM: 5.0625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.375,
      flushFace: false,
      cornerType: 'emerald_bough_stepped_stone_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'stepped_brick_kiln_chimney_and_service_door_elevation',
      planeCoordM: -5.0625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.375,
      flushFace: false,
      cornerType: 'emerald_bough_stepped_stone_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'cantilevered_west_herb_drying_rack_elevation',
      planeCoordM: -5.6875,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.125,
      flushFace: false,
      cornerType: 'cantilevered_drying_rack',
    }),
    Object.freeze({
      side: 'right',
      kind: 'cantilevered_east_herb_drying_rack_elevation',
      planeCoordM: 5.6875,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.125,
      flushFace: false,
      cornerType: 'cantilevered_drying_rack',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_herb_receiving_portal',
      at: Object.freeze([refX(MID), refY(GRADE), refZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(38 * VS),
      thresholdY: refY(GRADE),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_herb_kiln_drying_house',
      minX: -5.6875,
      maxX: 5.6875,
      minZ: -5.0625,
      maxZ: 5.0625,
      baseY: 0,
      topY: refY(GRADE),
      profile: 'flush_grounded_frontier_kiln_stone_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'frontier_kiln_stone_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_emerald_bough_moss_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, refY(FLOOR2)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'half_timber_herb_loft_plaster_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_emerald_bough_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([refY(FLOOR2), refY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_front_porch_lantern_west',
      kind: 'door_lantern',
      at: Object.freeze([refX(MID - 22), refY(FLOOR2 - 14), refZ(D_WALL + 17)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_front_porch_lantern_east',
      kind: 'door_lantern',
      at: Object.freeze([refX(MID + 22), refY(FLOOR2 - 14), refZ(D_WALL + 17)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_rear_door_lantern_west',
      kind: 'door_lantern',
      at: Object.freeze([refX(A + 50), refY(GRADE + 28), refZ(C - 5)]),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 1.75,
    }),
    Object.freeze({
      id: 'fix_rear_door_lantern_east',
      kind: 'door_lantern',
      at: Object.freeze([refX(A + 70), refY(GRADE + 28), refZ(C - 5)]),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 1.75,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '药草窑烘干房',
  nameEn: 'Guild Herb Kiln Drying House',
  shortName: 'herb_kiln_drying_house',
  category: 'building',
  polityId: 'concord_emerald_bough',
  buildingRole: 'herb_kiln_drying_house',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  doorClearWidthM: r4(24 * VS),
  doorClearHeightM: r4(38 * VS),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([r4((FLOOR2 - 2 - GRADE) * VS), r4((PLATE - FLOOR2) * VS)]),
  door: Object.freeze({
    x: refX(MID),
    y: refY(GRADE),
    z: refZ(D_WALL),
    widthM: r4(24 * VS),
    heightM: r4(38 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      id: 'ground_kiln_sorting_hall',
      name: '一层砖拱热风烘窑室与药草分拣台',
      story: 1,
      floorY: refY(GRADE),
      heightM: r4((FLOOR2 - 2 - GRADE) * VS),
      center: Object.freeze({ x: refX(MID), y: refY(GRADE), z: refZ(MIDZ) }),
      halfExtents: Object.freeze({ x: r4((B - A - 10) * 0.5 * VS), y: r4((FLOOR2 - 2 - GRADE) * 0.5 * VS), z: r4((D_WALL - C - 10) * 0.5 * VS) }),
      features: Object.freeze(['砖拱空腔热风烘窑膛', '贯通净烟道', '重木药草分拣台', '西翼登阁木阶梯']),
    }),
    Object.freeze({
      roomId: 2,
      id: 'second_ventilated_drying_loft',
      name: '二层透风木格烘干阁楼与药包陈列架',
      story: 2,
      floorY: refY(FLOOR2),
      heightM: r4((PLATE - FLOOR2) * VS),
      center: Object.freeze({ x: refX(MID), y: refY(FLOOR2), z: refZ(MIDZ) }),
      halfExtents: Object.freeze({ x: r4((B - A - 10) * 0.5 * VS), y: r4((PLATE - FLOOR2) * 0.5 * VS), z: r4((D_WALL - C - 10) * 0.5 * VS) }),
      features: Object.freeze(['透风木格烘干楼板', '双列药包陈列烘干架', '高窗通风百叶檐', '山墙采光木桁架']),
    }),
  ]),
});

export const colliders = Object.freeze([
  Object.freeze({
    id: 'c6_guild_herb_kiln_drying_house_col_plinth',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.25, y: 0.0, z: -4.25 }),
      max: Object.freeze({ x: 5.25, y: 0.875, z: 3.5 }),
    }),
  }),
  Object.freeze({
    id: 'c6_guild_herb_kiln_drying_house_col_roof',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'slate_gable_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.5, y: 7.25, z: -4.0 }),
      max: Object.freeze({ x: 5.5, y: 14.0, z: 3.75 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 96151,
      domainId: 0,
      floorId: 0,
      ownerId: 9615,
      bottomY: 0,
      topY: 0.9375,
      y: 0.9375,
      minX: -4.6875,
      maxX: 4.6875,
      minZ: -3.125,
      maxZ: 2.9375,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 96152,
      domainId: 0,
      floorId: 1,
      ownerId: 9615,
      bottomY: 4.0625,
      topY: 4.1875,
      y: 4.1875,
      minX: -4.6875,
      maxX: 4.6875,
      minZ: -3.125,
      maxZ: 2.9375,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_kiln_porch_approach',
      kind: 'street',
      at: Object.freeze([0.25, 0.6875, 4.59375]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'south_porch_terrace',
      kind: 'decorative',
      at: Object.freeze([0.25, 0.9375, 4.0]),
    }),
    Object.freeze({
      id: 'west_herb_sorting_table',
      kind: 'decorative',
      at: Object.freeze([-2.0, 1.75, -0.125]),
    }),
    Object.freeze({
      id: 'center_herb_sorting_table',
      kind: 'decorative',
      at: Object.freeze([-0.625, 1.75, -0.125]),
    }),
    Object.freeze({
      id: 'loft_ledger_desk_top',
      kind: 'decorative',
      at: Object.freeze([0.0, 4.9375, -2.5]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'west_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.875, 1.0, -2.0]),
            Object.freeze([-4.875, 1.0, 0.0]),
            Object.freeze([-4.875, 1.0, 2.0]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.875, 1.0, -2.0]),
            Object.freeze([4.875, 1.0, 2.0]),
          ]),
        }),
        Object.freeze({
          id: 'rear_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.0, 1.0, -3.3125]),
            Object.freeze([4.0, 1.0, -3.3125]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.375, 14.0, 10.125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.4, 0.9375, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_to_f1', kind: 'stair', at: [-2.25, 0.9375, 0.5], yaw: 0, sizeM: [5.5, 3.5, 5.5], options: ['kiln_l_stair'] },
  ],
  variants: [
    {
      id: 'kiln_l_stair',
      kind: 'stair',
      widthM: 0.875,
      points: [[-1.9375, 0, -2.0], [-1.9375, 1.6875, 1.9375], [2.0, 3.25, 1.9375]],
    },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_kiln_sorting_hall', floorId: 0, kind: 'hall', x: 0, z: -0.125, hx: 4.6875, hz: 3.125, floorY: 0.9375, ceiling: 3.125 },
        { roomId: 'f1_drying_loft', floorId: 1, kind: 'storage', x: 0, z: -0.125, hx: 4.6875, hz: 3.125, floorY: 4.1875, ceiling: 3.0 },
      ],
      connectors: [
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'f0_kiln_sorting_hall', to: 'f1_drying_loft' },
      ],
      targets: [
        { id: 'target_f0_kiln_sorting_hall', kind: 'room', at: [1.375, 0.9375, 2.25] },
        { id: 'target_f0_kiln_center', kind: 'room', at: [1.5, 0.9375, 0.0] },
        { id: 'target_f1_drying_loft_west', kind: 'room', at: [-0.5, 4.1875, -1.34375] },
        { id: 'target_f1_drying_loft_center', kind: 'room', at: [1.5, 4.1875, 0.25] },
        { id: 'target_f1_drying_loft_east', kind: 'room', at: [2.0, 4.1875, 1.5] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_kiln_sorting_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_kiln_sorting_hall', floorId: 0, kind: 'hall', x: 0, z: -0.125, hx: 4.6875, hz: 3.125, floorY: 0.9375, ceiling: 3.125 },
        { roomId: 'f1_drying_loft', floorId: 1, kind: 'storage', x: 0, z: -0.125, hx: 4.6875, hz: 3.125, floorY: 4.1875, ceiling: 3.0 },
      ],
      connectors: [
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'f0_kiln_sorting_hall', to: 'f1_drying_loft' },
      ],
      targets: [
        { id: 'target_f0_kiln_sorting_hall', kind: 'room', at: [1.375, 0.9375, 2.25] },
        { id: 'target_f0_kiln_center', kind: 'room', at: [1.5, 0.9375, 0.0] },
        { id: 'target_f1_drying_loft_west', kind: 'room', at: [-0.5, 4.1875, -1.34375] },
        { id: 'target_f1_drying_loft_center', kind: 'room', at: [1.5, 4.1875, 0.25] },
        { id: 'target_f1_drying_loft_east', kind: 'room', at: [2.0, 4.1875, 1.5] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_kiln_sorting_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Orthogonal Emerald Bough Surface Craft Painters
// ============================================================================

const PAL = Object.freeze({
  plinthStone: 0x7b776e,
  wallStone: 0xb6ac9b,
  upperPlaster: 0xdcd3c1,
  trimStone: 0xd6cec0,
  jointStone: 0x847d71,
  redBrick: 0x9b503e,
  darkTimber: 0x523926,
  oakTimber: 0x7e593a,
  floorOak: 0x96724e,
  flagStone: 0x89847a,
  slateTile: 0x485159,
  slateDark: 0x374048,
  forgedIron: 0x2d3136,
  verdigrisCopper: 0x4b8072,
  brightCopper: 0xb56d3c,
  brassPin: 0xb88b3a,
  herbGreen: 0x496d43,
  sageHerb: 0x5d8255,
  driedHerbGold: 0xa98b47,
  lavender: 0x7a689e,
  marigold: 0xd29c38,
  lampWarm: 0xffcc66,
  emberGlow: 0xff6e24,
  windowTint: 0xd8e2d8,
  bannerGreen: 0x3b6e47, // RGB <= 0xf0
  bannerGold: 0xb88635, // RGB <= 0xf0
  bannerRust: 0x7c362c, // RGB <= 0xf0
});

// Orthogonal quantized paint() wrappers: rich tonal variation + clean greedy meshing (<= 4 MB GLB)
function makeAshlar(baseHex, plane, { step = 2 } = {}) {
  const fn = paint('ashlar', baseHex, { plane });
  return (x, y, z) => {
    const qx = step > 1 ? Math.floor(x / step) * step : x;
    const qy = step > 1 ? Math.floor(y / step) * step : y;
    const qz = step > 1 ? Math.floor(z / step) * step : z;
    return fn(qx, qy, qz);
  };
}

function makePlaster(baseHex, plane, { step = 2 } = {}) {
  const fn = paint('plaster', baseHex, { plane });
  return (x, y, z) => {
    const qx = step > 1 ? Math.floor(x / step) * step : x;
    const qy = step > 1 ? Math.floor(y / step) * step : y;
    const qz = step > 1 ? Math.floor(z / step) * step : z;
    const col = fn(qx, qy, qz);
    return (y >= PLATE - 5 && y <= PLATE) ? shadeColorHex(col, 0.9) : col;
  };
}

function makeBrick(baseHex, plane) {
  const fn = paint('ashlar', baseHex, { plane });
  return (x, y, z) => fn(Math.floor(x / 2) * 2, Math.floor(y / 2) * 2, Math.floor(z / 2) * 2);
}

function makeSlateRoof(baseHex, altHex) {
  const fnA = paint('tile', baseHex);
  const fnB = paint('tile', altHex);
  return (x, y, z) => {
    const qx = Math.floor(x / 2) * 2;
    const qy = Math.floor(y / 2) * 2;
    const qz = Math.floor(z / 2) * 2;
    return ((Math.floor(y / 3) + Math.floor(z / 4)) & 1) === 0 ? fnA(qx, qy, qz) : fnB(qx, qy, qz);
  };
}

function makeTimber(baseHex, plane = 'xy') {
  const fn = paint('timber', baseHex, { plane });
  return (x, y, z) => fn(Math.floor(x / 2) * 2, Math.floor(y / 2) * 2, Math.floor(z / 2) * 2);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => wf(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function measureOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x]) {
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

// Semantic botanical ivy vine helper (zero matte_voxel, organic clustered leaves)
function stampBotanicalVine(g, x, y0, y1, z, outAxis, outSign, seed = 0) {
  for (let y = y0; y <= y1; y += 2) {
    const sway = Math.round(Math.sin((y + seed) * 0.35) * 1.6);
    const px = outAxis === 'z' ? x + sway : x + outSign;
    const pz = outAxis === 'z' ? z + outSign : z + sway;
    const col = ((y + seed) % 6 === 0) ? PAL.sageHerb : PAL.herbGreen;
    g.box(px - 1, y, pz - 1, px + 1, y + 1, pz + 1, col, MAT_FOLIAGE);
    if ((y + seed) % 10 === 0) {
      g.set(px, y + 1, pz + (outAxis === 'z' ? outSign : 0), PAL.lavender, MAT_FOLIAGE);
    }
  }
}

function stampBracket(g, x0, y0, z0, x1, y1, z1, col, mat = MAT_TIMBER) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, col, mat);
  }
}

function stampDoorLantern(g, cx, topY, cz) {
  g.box(cx, topY - 3, cz, cx, topY, cz, PAL.forgedIron, MAT_IRON);
  g.box(cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, PAL.brightCopper, MAT_BRASS);
  g.box(cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, PAL.lampWarm, MAT_LAMP);
  g.box(cx - 2, topY - 11, cz - 2, cx + 2, topY - 10, cz + 2, PAL.forgedIron, MAT_IRON);
}

// Recessed timber-lattice window with optional flower box strictly <= y0 - 1 (`0` occluded glass!)
function cutTimberLatticeWindow(g, rawPanes, { face, plane, centerU, y0, halfU = 8, height = 22, flower = false, tint = PAL.windowTint }) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height;
  const transomY = y0 + Math.floor(height * 0.52);

  // Outer surround, stone sill & timber lintel
  wf(u0 - 2, y0 - 2, -1, u1 + 2, y0 - 1, 3, PAL.trimStone, MAT_ASHLAR);
  wf(u0 - 2, y1 + 1, -1, u1 + 2, y1 + 3, 3, PAL.darkTimber, MAT_TIMBER);
  wf(u0 - 2, y0, -1, u0 - 1, y1, 2, PAL.darkTimber, MAT_TIMBER);
  wf(u1 + 1, y0, -1, u1 + 2, y1, 2, PAL.darkTimber, MAT_TIMBER);

  // Flower box seated cleanly BELOW sill (`y0 - 5 .. y0 - 2`), foliage capped strictly at `y0 - 1`!
  if (flower) {
    wf(u0 + 1, y0 - 5, 2, u1 - 1, y0 - 3, 5, PAL.darkTimber, MAT_TIMBER);
    wf(u0 + 2, y0 - 2, 2, u1 - 2, y0 - 1, 5, PAL.herbGreen, MAT_FOLIAGE);
    for (let fu = u0 + 3; fu <= u1 - 3; fu += 4) {
      wf(fu, y0 - 1, 4, fu + 1, y0 - 1, 5, fu % 8 === 0 ? PAL.lavender : PAL.marigold, MAT_FOLIAGE);
    }
  }

  // Carve full unobstructed opening strictly AFTER outer trim (`plane - sign*6 .. plane + sign*2`)
  if (isSide) {
    const xA = Math.min(plane - sign * 6, plane + sign * 2);
    const xB = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(xA, y0, u0, xB, y1, u1);
  } else {
    const zA = Math.min(plane - sign * 6, plane + sign * 2);
    const zB = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(u0, y0, zA, u1, y1, zB);
  }

  // Exterior timber mullion & transom strictly at d = 0 (clear of recessed glass at d = -2.5)
  wf(centerU, y0, 0, centerU, y1, 0, PAL.oakTimber, MAT_TIMBER);
  wf(u0, transomY, 0, u1, transomY, 0, PAL.oakTimber, MAT_TIMBER);

  // Recessed glass pane at exact `plane + 0.5 - sign * 2.5` (symmetric on front/rear/left/right!)
  const glassPlane = plane + 0.5 - sign * 2.5;
  const spanW = Math.max(4, u1 - u0 - 1) * VS;
  const spanH = Math.max(4, y1 - y0 - 1) * VS;
  const rotY = isSide ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
  if (isSide) {
    rawPanes.push({ gx: glassPlane, gy: (y0 + y1 + 1) * 0.5, gz: centerU + 0.5, size: [spanW, spanH], rotY, tint });
  } else {
    rawPanes.push({ gx: centerU + 0.5, gy: (y0 + y1 + 1) * 0.5, gz: glassPlane, size: [spanW, spanH], rotY, tint });
  }
}

function stampHerbBannerBar(g, bs) {
  const { x, rodY, barZ, wallZ, wVox } = bs;
  const half = Math.ceil(wVox * 0.5);
  const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * wVox)));
  const zMin = Math.min(wallZ, barZ);
  const zMax = Math.max(wallZ, barZ);
  g.box(x - half + 1, rodY, zMin, x - half + 1, rodY + 1, zMax, PAL.forgedIron, MAT_IRON);
  g.box(x + half - 1, rodY, zMin, x + half - 1, rodY + 1, zMax, PAL.forgedIron, MAT_IRON);
  g.box(x - half, rodY, barZ, x + half, rodY + 1, barZ, PAL.forgedIron, MAT_IRON);
  for (const off of collarOffsets) {
    g.set(x + off, rodY, barZ, PAL.brassPin, MAT_BRASS);
  }
}

// ============================================================================
// Core Sculptor (`_buildRoomKitBase(idArg, ctx)` 2-arg signature)
// ============================================================================

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  const pal = {
    plinthXY: makeAshlar(PAL.plinthStone, 'xy', { courseH: 6, blockW: 14 }),
    plinthZY: makeAshlar(PAL.plinthStone, 'zy', { courseH: 6, blockW: 14 }),
    stoneXY: makeAshlar(PAL.wallStone, 'xy', { courseH: 8, blockW: 16 }),
    stoneZY: makeAshlar(PAL.wallStone, 'zy', { courseH: 8, blockW: 16 }),
    plasterXY: makePlaster(PAL.upperPlaster, 'xy'),
    plasterZY: makePlaster(PAL.upperPlaster, 'zy'),
    brickXY: makeBrick(PAL.redBrick, 'xy'),
    brickZY: makeBrick(PAL.redBrick, 'zy'),
    darkTimber: makeTimber(PAL.darkTimber, 'xy'),
    oakTimber: makeTimber(PAL.oakTimber, 'xy'),
    floorOak: makeTimber(PAL.floorOak, 'xz'),
    flagStone: makeAshlar(PAL.flagStone, 'xy', { courseH: 6, blockW: 12 }),
    slateRoof: makeSlateRoof(PAL.slateTile, PAL.slateDark),
    verdigris: makeSlateRoof(PAL.verdigrisCopper, shadeColorHex(PAL.verdigrisCopper, 0.88)),
    herbGreen: paint('thatch', PAL.herbGreen),
    herbGold: paint('thatch', PAL.driedHerbGold),
  };

  const rawPanes = [];

  // 1. Flush-Grounded Deep Stone Plinth (`y = 0..GRADE`, `minY = 0`)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinthXY, MAT_STONE);
  // Front herb-receiving porch terrace & grounded approach steps
  g.box(MID - 28, 0, D_WALL + 4, MID + 28, GRADE, D_WALL + 20, pal.plinthXY, MAT_STONE);
  g.box(MID - 24, 0, D_WALL + 20, MID + 24, GRADE - 4, D_WALL + 25, pal.plinthXY, MAT_STONE);
  g.box(MID - 22, 0, D_WALL + 25, MID + 22, GRADE - 8, D_WALL + 29, pal.plinthXY, MAT_STONE);
  // Rear service step & kiln chimney stone plinth grounded to y = 0
  g.box(A + 44, 0, C - 14, A + 80, GRADE, C - 4, pal.plinthXY, MAT_STONE);
  g.box(144, 0, 14, 176, GRADE + 6, C + 6, pal.plinthZY, MAT_STONE);

  // 2. Main 2-Story Structural Shell (5-cell thick walls)
  const WT = 5;
  g.box(A, GRADE, C, B, FLOOR2, C + WT - 1, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE, D_WALL - WT + 1, B, FLOOR2, D_WALL, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE, C, A + WT - 1, FLOOR2, D_WALL, pal.stoneZY, MAT_ASHLAR);
  g.box(B - WT + 1, GRADE, C, B, FLOOR2, D_WALL, pal.stoneZY, MAT_ASHLAR);

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT - 1, pal.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, D_WALL - WT + 1, B, PLATE, D_WALL, pal.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, C, A + WT - 1, PLATE, D_WALL, pal.plasterZY, MAT_PLASTER);
  g.box(B - WT + 1, FLOOR2 + 1, C, B, PLATE, D_WALL, pal.plasterZY, MAT_PLASTER);

  // Walkable Story 1 & Story 2 interior floors (with warm-air drying slots over kiln bay!)
  g.box(A + WT, GRADE, C + WT, B - WT, GRADE, D_WALL - WT, pal.flagStone, MAT_STONE);
  g.box(A + WT, FLOOR2 - 1, C + WT, B - WT, FLOOR2, D_WALL - WT, pal.floorOak, MAT_TIMBER);
  for (let gx = B - 48; gx <= B - 16; gx += 6) {
    g.clearBox(gx, FLOOR2 - 1, C + 12, gx + 1, FLOOR2, C + 44);
  }

  // 3. Four-Sided Wall Frames, Timber Framing & Graded Stepped Stone Buttresses
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);
  const frontTimber = semanticWallFrame(g, 'front', D_WALL, MAT_TIMBER);
  const rearTimber = semanticWallFrame(g, 'rear', C, MAT_TIMBER);
  const leftTimber = semanticWallFrame(g, 'left', A, MAT_TIMBER);
  const rightTimber = semanticWallFrame(g, 'right', B, MAT_TIMBER);

  const frontPiers = [A + 4, A + 42, MID - 26, MID + 26, B - 42, B - 4];
  const rearPiers = [A + 4, A + 40, A + 78, A + 108, B - 4];
  const sidePiers = [C + 4, MIDZ - 22, MIDZ + 22, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, PAL.trimStone, MAT_ASHLAR);
    stamp(A, FLOOR2 - 2, 0, B, FLOOR2 + 1, 3, PAL.darkTimber, MAT_TIMBER);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, PAL.darkTimber, MAT_TIMBER);
  }
  for (const u of frontPiers) {
    steppedPier(frontStamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: PAL.wallStone, trim: PAL.trimStone });
    steppedPier(frontTimber, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: PAL.darkTimber, trim: PAL.oakTimber });
  }
  for (const u of rearPiers) {
    steppedPier(rearStamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: PAL.wallStone, trim: PAL.trimStone });
    steppedPier(rearTimber, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: PAL.darkTimber, trim: PAL.oakTimber });
  }
  for (const [stamp, tStamp] of [[leftStamp, leftTimber], [rightStamp, rightTimber]]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, PAL.trimStone, MAT_ASHLAR);
    stamp(C, FLOOR2 - 2, 0, D_WALL, FLOOR2 + 1, 3, PAL.darkTimber, MAT_TIMBER);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, PAL.darkTimber, MAT_TIMBER);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: PAL.wallStone, trim: PAL.trimStone });
      steppedPier(tStamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: PAL.darkTimber, trim: PAL.oakTimber });
    }
  }

  // 4. Front Herb-Receiving Porch & Unobstructed Arched Portal (`24` vox x `38` vox = `1.50m x 2.375m`)
  g.clearBox(MID - 12, GRADE + 1, D_WALL - 6, MID + 12, GRADE + 30, D_WALL + 6);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = (x - MID) / 12;
    const archTop = GRADE + 28 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 10);
    g.clearBox(x, GRADE + 28, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 28,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: PAL.trimStone,
    joint: PAL.jointStone,
    key: PAL.oakTimber,
  });

  for (const px of [MID - 24, MID - 12, MID + 12, MID + 24]) {
    g.box(px - 2, GRADE + 1, D_WALL + 15, px + 2, GRADE + 6, D_WALL + 19, PAL.trimStone, MAT_ASHLAR);
    g.box(px - 1, GRADE + 7, D_WALL + 16, px + 1, FLOOR2 - 6, D_WALL + 18, pal.darkTimber, MAT_TIMBER);
    stampBracket(g, px, FLOOR2 - 14, D_WALL + 16, px, FLOOR2 - 6, D_WALL + 5, PAL.oakTimber, MAT_TIMBER);
  }
  g.box(MID - 26, FLOOR2 - 8, D_WALL + 15, MID + 26, FLOOR2 - 5, D_WALL + 19, pal.darkTimber, MAT_TIMBER);
  for (let step = 0; step <= 16; step += 2) {
    const pz = D_WALL + 20 - step;
    const py = FLOOR2 - 8 + Math.floor(step * 0.65);
    g.box(MID - 28, py, pz - 1, MID + 28, py + 1, pz, pal.slateRoof, MAT_TILE);
  }

  // Rear firewood/herb service arched doorway (`18` vox x `36` vox = `2.25m` tall)
  const rearDoorX = A + 60;
  g.clearBox(rearDoorX - 9, GRADE + 1, C - 6, rearDoorX + 9, GRADE + 36, C + 6);
  archRing(rearStamp, {
    center: rearDoorX,
    spring: GRADE + 26,
    radius: 9,
    thickness: 3,
    depth: 4,
    stone: PAL.trimStone,
    joint: PAL.jointStone,
    key: PAL.redBrick,
  });

  // 5. Towering Stepped Brick-and-Stone Kiln Chimney (`MAT_TILE`) + Open Copper Rain Cowl (`MAT_BRASS`)
  g.box(KILN_X - 14, GRADE, KILN_Z - 14, KILN_X + 14, FLOOR2 + 6, C + 4, pal.brickXY, MAT_TILE);
  g.box(KILN_X - 15, GRADE + 14, KILN_Z - 15, KILN_X + 15, GRADE + 16, C + 2, PAL.trimStone, MAT_ASHLAR);
  g.box(KILN_X - 15, FLOOR2 + 5, KILN_Z - 15, KILN_X + 15, FLOOR2 + 7, C + 2, PAL.trimStone, MAT_ASHLAR);
  g.box(KILN_X - 11, FLOOR2 + 7, KILN_Z - 11, KILN_X + 11, PLATE + 4, KILN_Z + 11, pal.brickXY, MAT_TILE);
  g.box(KILN_X - 12, PLATE + 3, KILN_Z - 12, KILN_X + 12, PLATE + 5, KILN_Z + 12, PAL.trimStone, MAT_ASHLAR);
  g.box(KILN_X - 9, PLATE + 5, KILN_Z - 9, KILN_X + 9, PLATE + 34, KILN_Z + 9, pal.brickXY, MAT_TILE);
  g.box(KILN_X - 10, PLATE + 33, KILN_Z - 10, KILN_X + 10, PLATE + 35, KILN_Z + 10, PAL.trimStone, MAT_ASHLAR);
  g.box(KILN_X - 7, PLATE + 35, KILN_Z - 7, KILN_X + 7, KILN_TOP, KILN_Z + 7, pal.brickXY, MAT_TILE);
  g.box(KILN_X - 9, KILN_TOP - 2, KILN_Z - 9, KILN_X + 9, KILN_TOP + 1, KILN_Z + 9, PAL.trimStone, MAT_ASHLAR);
  g.box(KILN_X - 8, PLATE + 56, KILN_Z - 8, KILN_X + 8, PLATE + 57, KILN_Z + 8, PAL.forgedIron, MAT_IRON);
  for (const [dx, dz] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) {
    g.box(KILN_X + dx - 1, KILN_TOP + 2, KILN_Z + dz - 1, KILN_X + dx + 1, KILN_TOP + 12, KILN_Z + dz + 1, PAL.forgedIron, MAT_IRON);
  }
  for (let dy = 0; dy <= 12; dy += 2) {
    const r = Math.max(1, 10 - Math.floor(dy * 0.75));
    g.box(KILN_X - r, KILN_TOP + 12 + dy, KILN_Z - r, KILN_X + r, KILN_TOP + 13 + dy, KILN_Z + r, dy % 4 === 0 ? PAL.brightCopper : pal.verdigris, MAT_BRASS);
  }
  g.box(KILN_X, KILN_TOP + 24, KILN_Z, KILN_X, KILN_TOP + 29, KILN_Z, PAL.brightCopper, MAT_BRASS);

  // 6. Tiered Louvered Ventilation Eaves & Cantilevered Side Herb-Drying Racks
  for (const [eaveY, proj] of [[FLOOR2 + 2, 7], [PLATE + 1, 8]]) {
    for (let s = 2; s <= proj; s += 2) {
      const yc = eaveY - Math.floor(s * 0.45);
      g.box(A + 2, yc, D_WALL + s, B - 2, yc + 1, D_WALL + s + 1, s % 4 === 0 ? PAL.darkTimber : PAL.oakTimber, MAT_TIMBER);
      g.box(A + 2, yc, C - s - 1, KILN_X - 15, yc + 1, C - s, s % 4 === 0 ? PAL.darkTimber : PAL.oakTimber, MAT_TIMBER);
    }
    for (const px of frontPiers) {
      stampBracket(g, px, eaveY - 8, D_WALL + 1, px, eaveY - 2, D_WALL + proj - 1, PAL.darkTimber, MAT_TIMBER);
    }
    for (const px of [A + 4, A + 40, A + 78, A + 108]) {
      stampBracket(g, px, eaveY - 8, C - 1, px, eaveY - 2, C - proj + 1, PAL.darkTimber, MAT_TIMBER);
    }
  }

  for (const [sx, sDir] of [[A, -1], [B, 1]]) {
    for (const rackY of [FLOOR2 - 2, PLATE - 2]) {
      const rxOut = sx + sDir * 9;
      for (const rz of sidePiers) {
        stampBracket(g, sx + sDir, rackY - 10, rz, rxOut, rackY - 1, rz, PAL.darkTimber, MAT_TIMBER);
      }
      g.box(Math.min(sx + sDir * 2, rxOut), rackY, C + 6, Math.max(sx + sDir * 2, rxOut), rackY + 1, D_WALL - 6, PAL.oakTimber, MAT_TIMBER);
      for (let s = 2; s <= 10; s += 2) {
        const ex = sx + sDir * s;
        const ey = rackY + 8 - Math.floor(s * 0.5);
        g.box(ex, ey, C + 4, ex + sDir, ey + 1, D_WALL - 4, pal.slateRoof, MAT_TILE);
      }
      // Hanging dried herb bundles (`MAT_FOLIAGE` + `MAT_THATCH`!)
      for (let hz = C + 16; hz <= D_WALL - 16; hz += 14) {
        const hx = sx + sDir * 6;
        const isGreen = (hz / 14) % 2 === 0;
        g.box(hx - 1, rackY - 7, hz - 2, hx + 1, rackY - 1, hz + 2, isGreen ? pal.herbGreen : pal.herbGold, isGreen ? MAT_FOLIAGE : MAT_THATCH);
      }
    }
  }

  // Organic Emerald Bough climbing botanical ivy along front/rear stone corners (`MAT_FOLIAGE`)
  if (!isLod1) {
    stampBotanicalVine(g, A + 8, GRADE + 1, FLOOR2 - 6, D_WALL + 2, 'z', 1, 1);
    stampBotanicalVine(g, B - 8, GRADE + 1, FLOOR2 - 6, D_WALL + 2, 'z', 1, 7);
    stampBotanicalVine(g, A + 10, GRADE + 1, FLOOR2 - 8, C - 2, 'z', -1, 13);
  }

  // 7. 20 Deeply Recessed Timber-Lattice Windows across all 4 faces (`0` occluded glass!)
  // Front S1 (2) + S2 (3) = 5
  for (const ux of [A + 23, B - 23]) {
    cutTimberLatticeWindow(g, rawPanes, { face: 'front', plane: D_WALL, centerU: ux, y0: GRADE + 16, halfU: 8, height: 24, flower: true });
  }
  for (const ux of [A + 23, MID, B - 23]) {
    cutTimberLatticeWindow(g, rawPanes, { face: 'front', plane: D_WALL, centerU: ux, y0: FLOOR2 + 12, halfU: 8, height: 22, flower: true });
  }
  // Rear S1 (2) + S2 (3) = 5
  for (const ux of [A + 22, A + 93]) {
    cutTimberLatticeWindow(g, rawPanes, { face: 'rear', plane: C, centerU: ux, y0: GRADE + 16, halfU: 8, height: 24 });
  }
  for (const ux of [A + 22, A + 60, A + 93]) {
    cutTimberLatticeWindow(g, rawPanes, { face: 'rear', plane: C, centerU: ux, y0: FLOOR2 + 12, halfU: 8, height: 22 });
  }
  // Left & Right S1 (2 each) + S2 (3 each) = 10 -> Total = 20 glassPanes
  for (const uz of [C + 26, D_WALL - 26]) {
    cutTimberLatticeWindow(g, rawPanes, { face: 'left', plane: A, centerU: uz, y0: GRADE + 16, halfU: 8, height: 24 });
    cutTimberLatticeWindow(g, rawPanes, { face: 'right', plane: B, centerU: uz, y0: GRADE + 16, halfU: 8, height: 24 });
  }
  for (const uz of [C + 24, MIDZ, D_WALL - 24]) {
    cutTimberLatticeWindow(g, rawPanes, { face: 'left', plane: A, centerU: uz, y0: FLOOR2 + 12, halfU: 8, height: 22 });
    cutTimberLatticeWindow(g, rawPanes, { face: 'right', plane: B, centerU: uz, y0: FLOOR2 + 12, halfU: 8, height: 22 });
  }

  // 8. Authentic 2-Story Walkable Interior (Kiln Hearth, Sorting Tables, Drying Racks, Ledger Desk, Cot, Staircase)
  for (const px of [A + 34, MID, B - 34]) {
    for (const pz of [C + 32, D_WALL - 32]) {
      g.box(px - 2, GRADE + 1, pz - 2, px + 2, PLATE - 1, pz + 2, pal.darkTimber, MAT_TIMBER);
      g.box(px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 4, pz + 3, PAL.trimStone, MAT_ASHLAR);
    }
  }
  g.box(KILN_X - 14, GRADE + 1, C + 5, KILN_X + 14, GRADE + 30, C + 16, pal.brickXY, MAT_TILE);
  g.box(KILN_X - 15, GRADE + 28, C + 4, KILN_X + 15, GRADE + 31, C + 17, PAL.trimStone, MAT_ASHLAR);
  for (const tx of [A + 48, MID - 8]) {
    g.box(tx - 12, GRADE + 1, MIDZ - 8, tx + 12, GRADE + 9, MIDZ + 8, pal.oakTimber, MAT_TIMBER);
    g.box(tx - 9, GRADE + 10, MIDZ - 5, tx + 9, GRADE + 13, MIDZ + 5, pal.herbGreen, MAT_FOLIAGE);
  }
  for (const rx of [A + 48, MID, B - 48]) {
    g.box(rx - 10, FLOOR2 + 1, MIDZ - 14, rx + 10, FLOOR2 + 24, MIDZ - 10, pal.oakTimber, MAT_TIMBER);
    g.box(rx - 8, FLOOR2 + 8, MIDZ - 13, rx + 8, FLOOR2 + 12, MIDZ - 11, pal.herbGold, MAT_THATCH);
    g.box(rx - 8, FLOOR2 + 17, MIDZ - 13, rx + 8, FLOOR2 + 21, MIDZ - 11, pal.herbGreen, MAT_FOLIAGE);
  }
  // 2F Ledger desk & night-watch herbalist cot
  g.box(MID - 8, FLOOR2 + 1, 50, MID + 8, FLOOR2 + 10, 60, pal.darkTimber, MAT_TIMBER);
  g.box(MID - 9, FLOOR2 + 11, 49, MID + 9, FLOOR2 + 12, 61, pal.oakTimber, MAT_TIMBER);
  g.box(50, FLOOR2 + 1, 106, 68, FLOOR2 + 6, 122, pal.darkTimber, MAT_TIMBER);
  g.box(52, FLOOR2 + 7, 108, 66, FLOOR2 + 9, 120, pal.herbGold, MAT_THATCH);
  g.box(56, FLOOR2 + 9, 108, 66, FLOOR2 + 10, 120, PAL.bannerGreen, MAT_FABRIC);

  // Solid continuous 1:2 L-shaped interior oak staircase along West-South wall (full headroom at LOD 0 & LOD 1)
  g.clearBox(A + 5, FLOOR2 - 1, 92, A + 17, FLOOR2 + 2, D_WALL - 5);
  g.clearBox(A + 18, FLOOR2 - 1, 128, 99, FLOOR2 + 2, D_WALL - 5);
  const f1Steps = 26;
  const midY = GRADE + 1 + f1Steps; // 41
  const f2Steps = FLOOR2 - midY; // 25
  for (let s = 0; s < f1Steps; s += 1) {
    const sy = GRADE + 1 + s;
    const sz0 = 77 + s * 2;
    g.box(A + 5, GRADE + 1, sz0, A + 17, sy - 1, sz0 + 1, pal.darkTimber, MAT_TIMBER);
    g.box(A + 5, sy, sz0, A + 17, sy, sz0 + 1, pal.oakTimber, MAT_TIMBER);
  }
  g.box(A + 5, GRADE + 1, 129, A + 17, midY - 1, D_WALL - 5, pal.darkTimber, MAT_TIMBER);
  g.box(A + 5, midY, 129, A + 17, midY, D_WALL - 5, pal.oakTimber, MAT_TIMBER);
  for (let s = 0; s < f2Steps; s += 1) {
    const sy = midY + 1 + s;
    const sx0 = 50 + s * 2;
    g.box(sx0, sy - 2, 129, sx0 + 1, sy - 1, D_WALL - 5, pal.darkTimber, MAT_TIMBER);
    g.box(sx0, sy, 129, sx0 + 1, sy, D_WALL - 5, pal.oakTimber, MAT_TIMBER);
  }

  // 9. Native Semantic Pitched Frontier Slate Roof (`MAT_TILE` + `MAT_PLASTER`) & Ridge Cupola
  const roofRise = 38;
  const halfZ = (D_WALL - C) * 0.5 + 5;
  for (let z = C - 5; z <= D_WALL + 5; z += 1) {
    const dz = Math.abs(z - MIDZ);
    const ry = PLATE + 1 + Math.round((1 - dz / halfZ) * roofRise);
    g.box(A - 4, ry - 2, z, B + 4, ry, z, pal.slateRoof, MAT_TILE);
    // West & East plastered gable pediments + timber verge bargeboards
    if (z >= C && z <= D_WALL && ry > PLATE + 1) {
      g.box(A, PLATE + 1, z, A + 4, ry - 2, z, pal.plasterZY, MAT_PLASTER);
      g.box(B - 4, PLATE + 1, z, B, ry - 2, z, pal.plasterZY, MAT_PLASTER);
    }
    g.box(A - 4, ry - 2, z, A - 3, ry, z, PAL.darkTimber, MAT_TIMBER);
    g.box(B + 3, ry - 2, z, B + 4, ry, z, PAL.darkTimber, MAT_TIMBER);
  }
  const ridgeY = PLATE + roofRise + 1;
  g.box(A - 4, ridgeY, MIDZ - 2, B + 4, ridgeY + 2, MIDZ + 2, PAL.slateDark, MAT_TILE);

  // Ridge ventilation louver cupola (`屋脊通风气楼`) crowned with verdigris copper
  g.box(A + 28, ridgeY - 3, MIDZ - 8, B - 38, ridgeY + 9, MIDZ + 8, pal.darkTimber, MAT_TIMBER);
  g.clearBox(A + 32, ridgeY - 1, MIDZ - 9, B - 42, ridgeY + 6, MIDZ + 9);
  for (let lx = A + 36; lx <= B - 46; lx += 8) {
    g.box(lx, ridgeY - 1, MIDZ - 7, lx + 1, ridgeY + 6, MIDZ + 7, pal.oakTimber, MAT_TIMBER);
  }
  g.box(A + 25, ridgeY + 9, MIDZ - 10, B - 35, ridgeY + 12, MIDZ + 10, pal.verdigris, MAT_BRASS);
  g.box(A + 27, ridgeY + 13, MIDZ - 5, B - 37, ridgeY + 14, MIDZ + 5, PAL.brightCopper, MAT_BRASS);

  // 10. FINAL MANDATORY CLEAR: Continuous Hollow Flue & Arched Kiln Firebox (warm embers at bed)
  g.clearBox(KILN_X - 4, GRADE + 1, KILN_Z - 4, KILN_X + 4, KILN_TOP + 11, KILN_Z + 4);
  for (let fx = KILN_X - 8; fx <= KILN_X + 8; fx += 1) {
    const dx = (fx - KILN_X) / 8;
    const archTop = GRADE + 18 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 6);
    g.clearBox(fx, GRADE + 1, KILN_Z - 4, fx, archTop, C + 17);
  }
  g.box(KILN_X - 4, GRADE + 1, KILN_Z - 2, KILN_X + 4, GRADE + 2, KILN_Z + 4, PAL.forgedIron, MAT_IRON);
  g.box(KILN_X - 3, GRADE + 3, KILN_Z - 1, KILN_X + 3, GRADE + 4, KILN_Z + 3, PAL.emberGlow, MAT_LAMP);

  // 11. Warm Frontier Door Lanterns & 6 Brass-Collared Emerald Bough Guild Banners (`kind: 'bunting'`)
  stampDoorLantern(g, MID - 22, FLOOR2 - 8, D_WALL + 17);
  stampDoorLantern(g, MID + 22, FLOOR2 - 8, D_WALL + 17);
  stampDoorLantern(g, rearDoorX - 10, GRADE + 34, C - 5);
  stampDoorLantern(g, rearDoorX + 10, GRADE + 34, C - 5);
  stampDoorLantern(g, A - 8, FLOOR2 - 2, MIDZ);
  stampDoorLantern(g, B + 8, FLOOR2 - 2, MIDZ);

  // 6 banners strictly on solid window-free piers (`d = +5` outside `steppedPier`, below eaves louvers!)
  const bannerSpecs = [
    { x: A + 4, rodY: PLATE - 12, barZ: D_WALL + 5, wallZ: D_WALL, wVox: 8, hVox: 22, tint: PAL.bannerGreen, phase: 0.2 },
    { x: A + 42, rodY: PLATE - 12, barZ: D_WALL + 5, wallZ: D_WALL, wVox: 8, hVox: 22, tint: PAL.bannerGold, phase: 1.0 },
    { x: B - 42, rodY: PLATE - 12, barZ: D_WALL + 5, wallZ: D_WALL, wVox: 8, hVox: 22, tint: PAL.bannerGold, phase: 1.8 },
    { x: B - 4, rodY: PLATE - 12, barZ: D_WALL + 5, wallZ: D_WALL, wVox: 8, hVox: 22, tint: PAL.bannerGreen, phase: 2.6 },
    { x: MID - 24, rodY: FLOOR2 - 9, barZ: D_WALL + 21, wallZ: D_WALL + 18, wVox: 8, hVox: 20, tint: PAL.bannerRust, phase: 3.4 },
    { x: MID + 24, rodY: FLOOR2 - 9, barZ: D_WALL + 21, wallZ: D_WALL + 18, wVox: 8, hVox: 20, tint: PAL.bannerRust, phase: 4.2 },
  ];
  for (const bs of bannerSpecs) {
    stampHerbBannerBar(g, bs);
  }

  // Exact post-sculpt occupied center for 0.0000m glass & cloth parity
  const occ = measureOccupiedBounds(g);
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx - occ.cx) * VS),
    r4((gy - occ.minY) * VS),
    r4((gz - occ.cz) * VS),
  ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        size: Object.freeze([r4(p.size[0]), r4(p.size[1])]),
        rotation: Object.freeze([0, Number(p.rotY.toFixed(6)), 0]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    bannerSpecs.map((bs) =>
      Object.freeze({
        kind: 'bunting',
        position: toLocal(bs.x + 0.5, bs.rodY - bs.hVox * 0.5, bs.barZ + 0.5),
        size: Object.freeze([r4(bs.wVox * VS), r4(bs.hVox * VS)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: bs.tint,
        pin: 'top',
        amplitude: 0.075,
        phase: bs.phase,
      }),
    ),
  );

  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  handle.entryId = entryId;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.roomKit = roomKit;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0.9375, 4.1875]);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors: _ROOMKIT_FLOORS, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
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
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
