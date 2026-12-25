/**
 * @file src/content/packs/premises/la15_vineyard_cellar_suburban_manor.js
 * Unified Single Gold Version (Batch L2-Arch #39) — Vineyard Cellar Suburban Manor:
 * `c1_prem_vineyard_cellar_suburban_manor` (城郊葡萄庄园带酒窖主宅 / Suburban Vineyard Manor with Vaulted Wine Cellar).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `iron`, `brass`,
 *   `foliage`, `fabric`, `silk`, `emissive_lamp`).
 * - Replaces legacy `lockRoof()` with explicit semantic terracotta tile pitched gable roof
 *   + exposed oak rafter tails + bronze ridge cresting, and uses orthogonal face-tangent
 *   Tuscan limestone/stucco/timber/tile painters (`plane: 'xy'|'zy'|'xz'`) with proper LOD1
 *   downsampling (`_buildRoomKitBase(idArg, ctx)` 2-arg arity, `lod1Verts < lod0Verts`).
 * - Slope-ready grounded limestone plinth (`GRADE = 14`, `minY = -0.875m`) via single-shift
 *   `shiftHandleByGrade` (guarded against `handle.object3D.bounds === handle.bounds` alias),
 *   stone-columned front portico with grapevine-carved timber lintel & 2F terrace balcony,
 *   west timber grape-arbor pergola veranda, rear vaulted stone wine cellar entrance with
 *   barrel-rolling ramp (`>= 2.2m` clear walkthrough), east stone hearth chimney with TRUE
 *   hollow unobstructed vertical flue (zero baked fire/smoke), 20 non-occluded shuttered &
 *   dormer windows (`+0.5` offset, inset interior staircase), and sloped vineyard awnings +
 *   pergola valances + solid-pier estate banners (`0.00 vox` pin gap, `0` sanitizer drops/shifts/declips,
 *   RGB <= `0xf0`).
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`vineyard_manor_cellar_door`,
 *   `vineyard_manor_estate_sign`, `vineyard_manor_ridge_vane`) authored directly in grade-shifted
 *   world coordinates, reconciled 6-socket / 6-port union (`la15 + p3b`), 2-floor `roomKit`,
 *   and frozen 10-field pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_vineyard_cellar_suburban_manor';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 240;
const H = 184;
const D = 188;

const A = 44;
const B = 196;
const C = 40;
const D_WALL = 140;
const MID = 120;
const MIDZ = 90;

const GRADE = 14; // 0.875m slope-ready plinth skirt (`minY = -0.875m`)
const FLOOR2 = 66; // Story 1 clear height 15..64 (50 cells = 3.125m)
const PLATE = 114; // Story 2 clear height 67..112 (46 cells = 2.875m)

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const CELLAR_DOOR_NODE = 'vineyard_manor_cellar_door';
const SIGN_NODE = 'vineyard_manor_estate_sign';
const VANE_NODE = 'vineyard_manor_ridge_vane';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint: x = 16..212 (cx = 114.5, span = 197 -> 12.3125m), z = 8..167 (cz = 88, span = 160 -> 10.0m)
const NOMINAL_CX = 114.5;
const NOMINAL_CZ = 88.0;
const toNomX = (gx) => r4((gx - NOMINAL_CX) * VS);
const toNomY = (gy) => r4((gy - GRADE) * VS);
const toNomZ = (gz) => r4((gz - NOMINAL_CZ) * VS);

const CELLAR_DOOR_PIVOT_GRID = [MID + 10.5, GRADE + 1, C - 11.5];
const SIGN_PIVOT_GRID = [MID + 24.5, FLOOR2 - 12, D_WALL + 21.5];
const VANE_PIVOT_GRID = [MID + 0.5, PLATE + 39, MIDZ + 0.5];

const CELLAR_DOOR_PIVOT_NOM = Object.freeze([toNomX(CELLAR_DOOR_PIVOT_GRID[0]), toNomY(CELLAR_DOOR_PIVOT_GRID[1]), toNomZ(CELLAR_DOOR_PIVOT_GRID[2])]);
const SIGN_PIVOT_NOM = Object.freeze([toNomX(SIGN_PIVOT_GRID[0]), toNomY(SIGN_PIVOT_GRID[1]), toNomZ(SIGN_PIVOT_GRID[2])]);
const VANE_PIVOT_NOM = Object.freeze([toNomX(VANE_PIVOT_GRID[0]), toNomY(VANE_PIVOT_GRID[1]), toNomZ(VANE_PIVOT_GRID[2])]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const fluidContainers = Object.freeze([]);

function buildInteriorMeta(toX, toY, toZ) {
  const story1H = r4((FLOOR2 - 2 - GRADE) * VS); // 3.125m
  const story2H = r4((PLATE - FLOOR2) * VS); // 3.0m
  const roomCx = toX(MID);
  const roomCz = toZ(MIDZ);
  const roomHx = r4(((B - A - 10) * 0.5) * VS);
  const roomHz = r4(((D_WALL - C - 10) * 0.5) * VS);

  return Object.freeze({
    plan: facadePlan,
    stories: 2,
    floors: 2,
    walkable: true,
    storyHeightsMeters: Object.freeze([story1H, story2H]),
    door: Object.freeze({
      id: 'main_south_portico_door',
      face: 'front',
      x: toX(MID),
      y: 0,
      z: toZ(D_WALL),
      widthM: r4(25 * VS),
      heightM: r4(38 * VS),
    }),
    entrances: Object.freeze([
      Object.freeze({
        id: 'main_south_portico_door',
        wall: 'south',
        cellX: MID,
        cellY: GRADE,
        cellZ: D_WALL,
        clearWidthM: r4(25 * VS),
        clearHeightM: r4(38 * VS),
      }),
      Object.freeze({
        id: 'north_wine_cellar_door',
        wall: 'north',
        cellX: MID,
        cellY: GRADE,
        cellZ: C - 12,
        clearWidthM: r4(23 * VS),
        clearHeightM: r4(36 * VS),
      }),
    ]),
    flueChannels: Object.freeze([
      Object.freeze({
        id: 'east_manor_hearth_flue',
        boundsVoxels: Object.freeze({ x0: B + 4, x1: B + 8, y0: GRADE + 1, y1: PLATE + 54, z0: MIDZ - 2, z1: MIDZ + 2 }),
        hollow: true,
        hearthFloors: Object.freeze([0]),
      }),
    ]),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        id: 'vineyard_tasting_hall',
        name: '一层品酒接待客厅与酿酒压榨酒窖前厅',
        story: 1,
        floor: 0,
        floorY: 0,
        heightM: story1H,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: r4(story1H * 0.5), z: roomHz }),
        features: Object.freeze(['橡木酒桶陈酿架', '橡木品酒接待长台', '东墙空腔石砌壁炉', '西翼登阁木阶梯']),
      }),
      Object.freeze({
        roomId: 2,
        id: 'upper_manor_suite',
        name: '二层庄园主卧与观景书房',
        story: 2,
        floor: 1,
        floorY: toY(FLOOR2),
        heightM: story2H,
        center: Object.freeze({ x: roomCx, y: toY(FLOOR2), z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: r4(story2H * 0.5), z: roomHz }),
        features: Object.freeze(['庄园橡木四柱主床', '观景书房书桌与书架', '前廊二层观景露台', '室内拱门隔断']),
      }),
    ]),
    fluidContainers,
  });
}

export const interiorMeta = buildInteriorMeta(toNomX, toNomY, toNomZ);

function makeSocket(sockId, approach, contact, exit, opts = {}) {
  const rec = {
    id: sockId,
    ...(opts.role ? { role: opts.role } : {}),
    ...(opts.label ? { label: opts.label } : {}),
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (opts.part) rec.part = opts.part;
  return Object.freeze(rec);
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CELLAR_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: CELLAR_DOOR_PIVOT_NOM,
    amplitude: 1.35,
    speed: 0.45,
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT_NOM,
    amplitude: 0.22,
    speed: 0.6,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT_NOM,
    speed: 0.35,
  }),
]);

// Reconciled 6-socket union (`la15` + `p3b`) with strict AtomicSpec socket-to-port `part` symmetry
export const interactionSockets = Object.freeze([
  makeSocket(
    'manor_entrance_threshold',
    [toNomX(MID), 0, toNomZ(D_WALL + 28)],
    [toNomX(MID), 0, toNomZ(D_WALL + 4)],
    [toNomX(MID), 0, toNomZ(D_WALL + 32)],
    { role: 'shelter' },
  ),
  makeSocket(
    'sock_south_portico_door',
    [toNomX(MID), 0, toNomZ(D_WALL + 22)],
    [toNomX(MID), 0, toNomZ(D_WALL + 2)],
    [toNomX(MID), 0, toNomZ(D_WALL - 12)],
    { role: 'door', label: '庄园门廊主大门' },
  ),
  makeSocket(
    'sock_north_cellar_door',
    [toNomX(MID), 0, toNomZ(C - 26)],
    [toNomX(MID), 0, toNomZ(C - 12)],
    [toNomX(MID), 0, toNomZ(C - 28)],
    { role: 'door', label: '北侧拱顶酒窖橡木门' },
  ),
  makeSocket(
    'sock_estate_sign',
    [toNomX(MID + 24), 0, toNomZ(D_WALL + 28)],
    [toNomX(MID + 24), toNomY(FLOOR2 - 18), toNomZ(D_WALL + 22)],
    [toNomX(MID + 24), 0, toNomZ(D_WALL + 30)],
    { role: 'control', label: '葡萄串锻铁庄园悬牌', part: SIGN_NODE },
  ),
  makeSocket(
    'sock_ridge_vane',
    [toNomX(MID), toNomY(FLOOR2), toNomZ(MIDZ + 12)],
    [toNomX(MID), toNomY(FLOOR2), toNomZ(MIDZ)],
    [toNomX(MID), toNomY(FLOOR2), toNomZ(MIDZ + 16)],
    { role: 'control', label: '庄园屋脊风标', part: VANE_NODE },
  ),
  makeSocket(
    'sock_vintage_plaque',
    [toNomX(MID - 20), 0, toNomZ(D_WALL + 16)],
    [toNomX(MID - 20), toNomY(GRADE + 20), toNomZ(D_WALL + 3)],
    [toNomX(MID - 20), 0, toNomZ(D_WALL + 18)],
    { role: 'text', label: '私酿年份庄园铭牌' },
  ),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'vineyard_manor_premises',
  functionalSlotType: 'vineyard_manor',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'manor_station',
      kind: 'station',
      domain: 'shelter',
      socket: 'manor_entrance_threshold',
      at: Object.freeze([toNomX(MID), 0, toNomZ(D_WALL + 4)]),
    }),
    Object.freeze({
      id: 'manor_south_main_door',
      kind: 'door',
      socket: 'sock_south_portico_door',
      at: Object.freeze([toNomX(MID), toNomY(GRADE + 18), toNomZ(D_WALL + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_wine_cellar_door',
      kind: 'door',
      node: CELLAR_DOOR_NODE,
      socket: 'sock_north_cellar_door',
      at: Object.freeze([toNomX(MID), toNomY(GRADE + 18), toNomZ(C - 12)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_estate_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_estate_sign',
      at: SIGN_PIVOT_NOM,
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_ridge_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_ridge_vane',
      at: VANE_PIVOT_NOM,
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_vintage_plaque',
      kind: 'text',
      socket: 'sock_vintage_plaque',
      at: Object.freeze([toNomX(MID - 20), toNomY(GRADE + 20), toNomZ(D_WALL + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.3125,
  depthM: 10.0,
  storeyHeightsM: Object.freeze([3.125, 3.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4725,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'stone_columned_vineyard_portico_and_2f_terrace_balcony',
      planeCoordM: 5.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.3125,
      flushFace: false,
      cornerType: 'stepped_limestone_pilaster_and_terracotta_eave',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'vaulted_stone_wine_cellar_bulkhead_and_barrel_ramp',
      planeCoordM: -5.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.3125,
      flushFace: false,
      cornerType: 'stepped_limestone_pilaster_and_terracotta_eave',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_timber_grape_arbor_pergola_veranda',
      planeCoordM: -6.1563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'pergola_stone_pier_and_terracotta_gable',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_louvered_bay_windows_and_stone_hearth_chimney',
      planeCoordM: 6.1563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'projecting_chimney_breast_and_terracotta_gable',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_south_portico_door',
      portId: 'manor_south_main_door',
      role: 'south_stone_portico_main_portal',
      at: Object.freeze([toNomX(MID), 0, toNomZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.5625,
      clearHeightM: 2.375,
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'sock_north_cellar_door',
      portId: 'manor_wine_cellar_door',
      role: 'north_vaulted_wine_cellar_portal',
      at: Object.freeze([toNomX(MID), 0, toNomZ(C - 12)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.4375,
      clearHeightM: 2.25,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_vineyard_cellar_manor_slope_skirt',
      minX: -6.1563,
      maxX: 6.1563,
      minZ: -5.0,
      maxZ: 5.0,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_limestone_plinth_with_portico_pergola_and_cellar_ramp',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'manor_ground_warm_limestone_ashlar',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_morningstar_warm_limestone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([-0.875, 3.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'manor_upper_tuscan_cream_stucco',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_morningstar_lime_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([3.25, 6.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_manor_estate_sign',
      kind: 'hanging_grape_cluster_signboard',
      at: SIGN_PIVOT_NOM,
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_manor_ridge_vane',
      kind: 'gilded_grapevine_ridge_weathervane',
      at: VANE_PIVOT_NOM,
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 8.6875,
    }),
    Object.freeze({
      id: 'fix_manor_portico_lantern_w',
      kind: 'brass_manor_lantern',
      at: Object.freeze([toNomX(MID - 16), toNomY(FLOOR2 - 10), toNomZ(D_WALL + 16)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_manor_portico_lantern_e',
      kind: 'brass_manor_lantern',
      at: Object.freeze([toNomX(MID + 16), toNomY(FLOOR2 - 10), toNomZ(D_WALL + 16)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'vineyard_cellar_suburban_manor',
  name: '城郊葡萄庄园带酒窖主宅',
  nameZh: '城郊葡萄庄园带酒窖主宅',
  nameEn: 'Suburban Vineyard Manor with Vaulted Wine Cellar',
  lore: '坐落于晨星城郊葡萄坡地的双层暖石灰岩庄园主宅，坡地深勒脚承托石柱门廊、西翼木梁葡萄架凉廊、北侧石拱酒窖与滚桶坡道，陶瓦坡顶设采光老虎窗与镀金葡萄藤风标，内含品酒大厅与二层观景主卧套房。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  polityId: 'kingdom_morningstar',
  stories: 2,
  floors: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  singleGoldVersion: true,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.3125, 10.5625, 10.0], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.999, 0, 0], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-3.25, 0, 0], yaw: 0, sizeM: [0.99, 3.25, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-3.25, 0, 0], yaw: 0, sizeM: [0.99, 3.25, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.875, points: [[0, 0, -1.14], [0, 3.25, 1.14]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'vineyard_manor_main_hall', floorId: 0, floorY: 0, ceiling: 3.125, kind: 'manor', x: 0, z: 0, hx: 4.4, hz: 2.8 },
        { roomId: 'f1_master_bedroom', floorId: 1, floorY: 3.25, ceiling: 3.0, kind: 'bedroom', x: 0, z: 0, hx: 4.4, hz: 2.8 },
      ],
      connectors: [
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'vineyard_manor_main_hall', to: 'f1_master_bedroom' },
      ],
      targets: [
        { id: 'target_manor_hall', kind: 'shelter', at: [0, 0, 0] },
        { id: 'target_f1_master_bedroom', kind: 'room', at: [0, 3.25, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'vineyard_manor_main_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.875, points: [[0, 0, -1.14], [0, 3.25, 1.14]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'vineyard_manor_main_hall', floorId: 0, floorY: 0, ceiling: 3.125, kind: 'manor', x: -1.9, z: 0, hx: 2.4, hz: 2.8 },
        { roomId: 'vineyard_manor_main_hall_alcove', floorId: 0, floorY: 0, ceiling: 3.125, kind: 'alcove', x: 2.4, z: 0, hx: 1.9, hz: 2.8 },
        { roomId: 'f1_master_bedroom', floorId: 1, floorY: 3.25, ceiling: 3.0, kind: 'bedroom', x: 0, z: 0, hx: 4.4, hz: 2.8 },
      ],
      connectors: [
        { id: 'door_alt_vineyard_manor_main_hall_alcove', kind: 'doorway', from: 'vineyard_manor_main_hall', to: 'vineyard_manor_main_hall_alcove', points: [[-0.5, 0, 0], [1.4, 0, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'vineyard_manor_main_hall', to: 'f1_master_bedroom' },
      ],
      targets: [
        { id: 'target_manor_hall', kind: 'shelter', at: [-1.9, 0, 0] },
        { id: 'vineyard_manor_main_hall_alcove_target', kind: 'room', at: [2.4, 0, 0] },
        { id: 'target_f1_master_bedroom', kind: 'room', at: [0, 3.25, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'vineyard_manor_main_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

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
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const pA = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const pB = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(pA[0], pB[0]),
        Math.min(pA[1], pB[1]),
        Math.min(pA[2], pB[2]),
        Math.max(pA[0], pB[0]),
        Math.max(pA[1], pB[1]),
        Math.max(pA[2], pB[2]),
      );
      return;
    }
    base(u0, v0, d0, u1, v1, d1, col, typeof mat === 'string' ? mat : defaultMat);
  };
}

function orthoPaint(kind, base, plane, opts = {}) {
  const fn = paint(kind, base, { plane, ...opts });
  const step = opts.step ?? 2;
  if (step <= 1) return fn;
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Single-shift grade offset guard (prevents double-shift on handle.bounds === handle.object3D.bounds alias)
function shiftHandleByGrade(handle, gradeMeters) {
  if (!handle || !Number.isFinite(gradeMeters) || Math.abs(gradeMeters) < 1e-7) return;
  if (handle.bounds) {
    handle.bounds.min.y = r4(handle.bounds.min.y - gradeMeters);
    handle.bounds.max.y = r4(handle.bounds.max.y - gradeMeters);
  }
  if (handle.object3D?.bounds && handle.object3D.bounds !== handle.bounds) {
    handle.object3D.bounds.min.y = r4(handle.object3D.bounds.min.y - gradeMeters);
    handle.object3D.bounds.max.y = r4(handle.object3D.bounds.max.y - gradeMeters);
  }
  const seen = new Set();
  const shiftBufList = (bufs) => {
    if (!Array.isArray(bufs)) return;
    for (const buf of bufs) {
      const pos = buf?.positions;
      if (!pos || seen.has(pos)) continue;
      seen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= gradeMeters;
      }
      if (buf.bounds?.min && buf.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y - gradeMeters);
        buf.bounds.max.y = r4(buf.bounds.max.y - gradeMeters);
      }
    }
  };
  shiftBufList(handle.object3D?.buffers);
  shiftBufList(handle.buffers);
  if (handle.object3D) {
    handle.object3D.traverse?.((obj) => {
      const posAttr = obj?.geometry?.attributes?.position;
      if (!posAttr || seen.has(posAttr.array)) return;
      seen.add(posAttr.array);
      const arr = posAttr.array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= gradeMeters;
      }
      posAttr.needsUpdate = true;
      obj.geometry.computeBoundingBox?.();
      obj.geometry.computeBoundingSphere?.();
    });
  }
}

function stampBrace(g, x0, y0, z0, x1, y1, z1, col, mat = MAT_TIMBER) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    clampBox(g, x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, col, mat);
  }
}

function stampManorLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 3, cz, cx, topY, cz, P.iron, MAT_FORGED);
  clampBox(g, cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, P.brass, MAT_BRASS);
  clampBox(g, cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, P.lampGlow, MAT_LAMP);
  clampBox(g, cx - 2, topY - 11, cz - 2, cx + 2, topY - 10, cz + 2, P.iron, MAT_FORGED);
}

// Recessed shuttered Tuscan window with `+0.5` offset on all 4 faces (`0` occluded glass)
function cutShutteredWindow(
  g,
  glassSpecs,
  { face, plane, centerU, y0, halfU = 8, height = 24, P, bayProj = false, tint = 0xd2e4e8 },
) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height;
  const transomY = y0 + Math.floor(height * 0.5);

  const pIn = plane + sign * -7;
  const pOut = plane + sign * 2;
  if (side) {
    g.clearBox(Math.min(pIn, pOut), y0 + 1, u0 + 1, Math.max(pIn, pOut), y1 - 1, u1 - 1);
  } else {
    g.clearBox(u0 + 1, y0 + 1, Math.min(pIn, pOut), u1 - 1, y1 - 1, Math.max(pIn, pOut));
  }

  // Warm interior backlit pane at d = -5 (leaves d = -4..-2 clear air for glassPane)
  stamp(u0 + 1, y0 + 1, -5, u1 - 1, y1 - 1, -5, P.windowWarm, MAT_LAMP);

  // Outer stone sill, header & timber mullions at d = -1..0
  const sillD = bayProj ? 5 : 3;
  stamp(u0 - 2, y0 - 2, -1, u1 + 2, y0 - 1, sillD, P.trimStone, MAT_ASHLAR);
  stamp(u0 - 2, y1 + 1, -1, u1 + 2, y1 + 3, sillD, P.trimStone, MAT_ASHLAR);
  stamp(u0 - 1, y0, 0, u0, y1, 2, P.trimStone, MAT_ASHLAR);
  stamp(u1, y0, 0, u1 + 1, y1, 2, P.trimStone, MAT_ASHLAR);
  stamp(centerU, y0 + 1, -1, centerU, y1 - 1, 0, P.darkOak, MAT_TIMBER);
  stamp(u0 + 1, transomY, -1, u1 - 1, transomY, 0, P.darkOak, MAT_TIMBER);

  // Louvered olive-green shutters flanking opening
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 5 : u1 + 2;
    const su1 = dir < 0 ? u0 - 2 : u1 + 5;
    stamp(su0, y0, 1, su1, y1, 2, P.oliveShutter, MAT_TIMBER);
    for (let lv = y0 + 3; lv <= y1 - 3; lv += 3) {
      stamp(su0, lv, 2, su1, lv, 2, P.oliveShutterDark, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 : su0, y0 + 3, 2, dir < 0 ? su1 : su0, y0 + 4, 3, P.iron, MAT_FORGED);
    stamp(dir < 0 ? su1 : su0, y1 - 4, 2, dir < 0 ? su1 : su0, y1 - 3, 3, P.iron, MAT_FORGED);
  }
  if (bayProj) {
    stamp(u0 - 1, y0 - 4, 1, u1 + 1, y0 - 2, sillD, P.darkOak, MAT_TIMBER);
    stamp(u0 - 3, y1 + 3, 1, u1 + 3, y1 + 5, sillD, P.clayTileFlat, MAT_TILE);
  }

  glassSpecs.push({
    face,
    plane,
    u: centerU + 0.5,
    v: y0 + height * 0.5,
    d: -3.0,
    size: [r3((halfU * 2 - 2) * VS), r3((height - 2) * VS)],
    tint,
  });
}

// Sloped solid burgundy-and-cream striped vineyard window awning with vertical cloth valance (`0.00 vox` pin gap)
function addVineyardAwning(g, x0, x1, topY, wallZ, projZ, P, clothSpecs, valanceHeightM) {
  clampBox(g, x0, topY, wallZ + 1, x1, topY + 2, wallZ + 2, P.darkOak, MAT_TIMBER);
  const midX = Math.round((x0 + x1) * 0.5);
  for (const ax of [x0 + 2, midX, x1 - 2]) {
    clampBox(g, ax, topY - 4, wallZ + 1, ax, topY, wallZ + 2, P.iron, MAT_FORGED);
    clampBox(g, ax, topY - 2, wallZ + 1, ax, topY - 1, wallZ + projZ, P.iron, MAT_FORGED);
  }
  for (let dz = 1; dz <= projZ; dz += 1) {
    const sy = topY + 1 - Math.floor((dz / projZ) * 4);
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 4) % 2 === 0;
      g.box(x, sy, wallZ + dz, x, sy + 1, wallZ + dz, stripe ? P.bannerWine : P.awningCream, MAT_TILE);
    }
  }
  const eaveY = topY - 3;
  const eaveZ = wallZ + projZ;
  clampBox(g, x0, eaveY, eaveZ - 1, x1, eaveY + 1, eaveZ, P.darkOak, MAT_TIMBER);
  const widthVox = x1 - x0 - 2;
  const centerX = (x0 + x1) * 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const bx = Math.round(centerX + t * widthVox);
    clampBox(g, bx, eaveY, eaveZ, bx, eaveY + 1, eaveZ + 1, P.brass, MAT_BRASS);
  }
  clothSpecs.push({
    pos: [centerX + 0.5, eaveY + 0.5 - (valanceHeightM * 0.5) / VS, eaveZ + 0.5],
    size: [r3(widthVox * VS), valanceHeightM],
    rotation: [0, 0, 0],
    tint: P.bannerWine,
    pin: 'top',
    kind: 'awning',
    amplitude: 0.036,
  });
}

// Solid-pier vineyard estate banner (`declipped: 0` + `maxClothPinGapVoxels: 0.00` simultaneously)
function addPierEstateBanner(g, face, plane, uCenter, rodY, pierProj, banW, banH, tint, P, clothSpecs) {
  const dir = face === 'front' ? 1 : -1;
  const backingOuterZ = plane + dir * pierProj;
  const barZ0 = dir > 0 ? backingOuterZ + 1 : backingOuterZ - 2;
  const barZ1 = dir > 0 ? backingOuterZ + 2 : backingOuterZ - 1;
  const halfW = Math.ceil((banW * 0.5) / VS);
  // 2x2 iron crossbar + brackets into stepped pier + brass collars on EXPOSED outer face at t = -0.4, 0, +0.4
  clampBox(g, uCenter - halfW, rodY, barZ0, uCenter + halfW, rodY + 1, barZ1, P.iron, MAT_FORGED);
  clampBox(g, uCenter - halfW + 1, rodY, Math.min(plane, barZ0), uCenter - halfW + 1, rodY + 1, Math.max(plane, barZ1), P.iron, MAT_FORGED);
  clampBox(g, uCenter + halfW - 1, rodY, Math.min(plane, barZ0), uCenter + halfW - 1, rodY + 1, Math.max(plane, barZ1), P.iron, MAT_FORGED);
  const wVox = banW / VS;
  const collarZ = dir > 0 ? barZ1 : barZ0;
  for (const t of [-0.4, 0, 0.4]) {
    const cx = Math.floor(uCenter + 0.5 + t * wVox);
    clampBox(g, cx, rodY, collarZ, cx, rodY + 1, collarZ, P.brass, MAT_BRASS);
  }
  clothSpecs.push({
    pos: [
      uCenter + 0.5,
      rodY - (banH * 0.5) / VS,
      collarZ + 0.5,
    ],
    size: [banW, banH],
    rotation: [0, dir > 0 ? 0 : Math.PI, 0],
    tint,
    pin: 'top',
    kind: 'banner',
    amplitude: 0.05,
  });
}

// Separable compact VoxelCraftGrid kinetic submesh builder in grade-shifted world coordinates
function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, refY, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupied(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}_${nodeName}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - refY) * VS),
    r4((pivotGrid[2] - rootOcc.cz) * VS),
  ];
  const dx = (offset[0] + subOcc.cx - pivotGrid[0]) * VS;
  const dy = (offset[1] + subOcc.minY - pivotGrid[1]) * VS;
  const dz = (offset[2] + subOcc.cz - pivotGrid[2]) * VS;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + dx;
      pos[i + 1] = b.positions[i + 1] + dy;
      pos[i + 2] = b.positions[i + 2] + dz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    pivotWorld: Object.freeze(pivotWorld),
    node: {
      name: nodeName,
      type: 'Group',
      isGroup: true,
      isBone: true,
      position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      rotation: { x: 0, y: 0, z: 0 },
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
      buffers,
      children: [],
    },
  };
}

// Separable iron-banded oak wine cellar door swung open against east cellar jamb (`vineyard_manor_cellar_door`)
function buildCellarDoorGrid(P) {
  const cg = new VoxelCraftGrid(3, 34, 15, { voxelSizeMeters: VS });
  clampBox(cg, 0, 0, 0, 2, 33, 14, P.darkOak, MAT_TIMBER);
  clampBox(cg, 0, 2, 2, 2, 31, 12, P.warmOak, MAT_TIMBER);
  clampBox(cg, 0, 7, 0, 2, 9, 14, P.iron, MAT_FORGED);
  clampBox(cg, 0, 24, 0, 2, 26, 14, P.iron, MAT_FORGED);
  clampBox(cg, 0, 15, 11, 2, 17, 13, P.brass, MAT_BRASS);
  return cg;
}

// Separable hanging grape-cluster estate signboard (`vineyard_manor_estate_sign`)
function buildEstateSignGrid(P) {
  const sg = new VoxelCraftGrid(5, 16, 13, { voxelSizeMeters: VS });
  const cx = 2;
  // Twin iron suspension chains (y = 12..15)
  clampBox(sg, cx, 12, 3, cx, 15, 3, P.iron, MAT_FORGED);
  clampBox(sg, cx, 12, 9, cx, 15, 9, P.iron, MAT_FORGED);
  // Iron-framed oak vineyard signboard (y = 0..11, z = 1..11)
  clampBox(sg, cx - 1, 0, 1, cx + 1, 11, 11, P.iron, MAT_FORGED);
  clampBox(sg, cx - 1, 1, 2, cx + 1, 10, 10, P.warmOak, MAT_TIMBER);
  // Embossed purple grape cluster & vine leaf on both faces
  clampBox(sg, 0, 7, 4, 4, 9, 8, P.vineLeafFlat, MAT_FOLIAGE);
  clampBox(sg, 0, 4, 4, 4, 7, 8, P.grapeCluster, MAT_FOLIAGE);
  clampBox(sg, 0, 2, 5, 4, 4, 7, P.grapeCluster, MAT_FOLIAGE);
  return sg;
}

// Separable gilded grapevine roof ridge weathervane (`vineyard_manor_ridge_vane`)
function buildRidgeVaneGrid(P) {
  const vg = new VoxelCraftGrid(15, 13, 5, { voxelSizeMeters: VS });
  const cx = 7;
  const cz = 2;
  clampBox(vg, cx, 0, cz, cx, 11, cz, P.iron, MAT_FORGED);
  clampBox(vg, 1, 7, cz, 13, 8, cz, P.brass, MAT_BRASS);
  clampBox(vg, 1, 6, cz, 4, 9, cz, P.brass, MAT_BRASS); // arrow tip
  clampBox(vg, 10, 5, cz, 14, 10, cz, P.brass, MAT_BRASS); // grape-leaf fin
  clampBox(vg, cx, 11, cz, cx, 12, cz, P.brass, MAT_BRASS);
  return vg;
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  const P = {
    plinthXY: orthoPaint('ashlar', 0x8a8275, 'xy', { courseH: 8, blockW: 16, mortar: false, variance: 0.055, step: 2 }),
    plinthZY: orthoPaint('ashlar', 0x8a8275, 'zy', { courseH: 8, blockW: 16, mortar: false, variance: 0.055, step: 2 }),
    plinthXZ: orthoPaint('ashlar', 0x8a8275, 'xz', { courseH: 8, blockW: 16, mortar: false, variance: 0.055, step: 2 }),
    limestoneXY: orthoPaint('ashlar', 0xd8cbb4, 'xy', { courseH: 8, blockW: 16, mortar: false, variance: 0.055, step: 2 }),
    limestoneZY: orthoPaint('ashlar', 0xd8cbb4, 'zy', { courseH: 8, blockW: 16, mortar: false, variance: 0.055, step: 2 }),
    upperStuccoXY: orthoPaint('plaster', 0xe5dac4, 'xy', { variance: 0.045, step: 2 }),
    upperStuccoZY: orthoPaint('plaster', 0xe5dac4, 'zy', { variance: 0.045, step: 2 }),
    trimStone: 0xebe3d3,
    jointStone: 0x9b907f,
    clayTile: orthoPaint('tile', 0xb2583d, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    deepClay: orthoPaint('tile', 0x94442d, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    clayTileFlat: 0xb2583d,
    darkOak: 0x5a3e28,
    warmOak: 0x845d3c,
    oliveShutter: 0x4b6848,
    oliveShutterDark: 0x364d34,
    iron: 0x2e3236,
    brass: 0xc29842,
    travertineFloor: orthoPaint('ashlar', 0xc6ba9f, 'xz', { courseH: 8, blockW: 16, mortar: false, variance: 0.05, step: 2 }),
    oakFloor: orthoPaint('timber', 0x9e7750, 'xz', { plankW: 6, plankLen: 24, variance: 0.05, step: 2 }),
    vineLeaf: orthoPaint('plaster', 0x3a6b39, 'xz', { variance: 0.08, step: 2 }),
    vineLeafFlat: 0x3a6b39,
    grapeCluster: 0x5c345a,
    linenCream: 0xe6decb, // RGB <= 0xf0
    awningCream: 0xe6dcc6, // RGB <= 0xf0
    bannerWine: 0x7a2b38,
    bannerPlum: 0x6a2c6e,
    windowWarm: 0xffd584,
    lampGlow: 0xffd578,
  };

  // =========================================================================
  // 1. DEEP SLOPE-READY LIMESTONE PLINTH (y = 0..GRADE, minY = -0.875m)
  // =========================================================================
  clampBox(g, A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, P.plinthXY, MAT_STONE);
  clampBox(g, A - 4, 0, C - 4, A - 2, GRADE, D_WALL + 4, P.plinthZY, MAT_STONE);
  clampBox(g, B + 2, 0, C - 4, B + 4, GRADE, D_WALL + 4, P.plinthZY, MAT_STONE);
  // Front stone portico terrace & approach steps grounded to gy = 0
  clampBox(g, MID - 28, 0, D_WALL + 4, MID + 28, GRADE, D_WALL + 18, P.plinthXZ, MAT_STONE);
  clampBox(g, MID - 24, 0, D_WALL + 18, MID + 24, GRADE - 4, D_WALL + 23, P.plinthXZ, MAT_STONE);
  clampBox(g, MID - 22, 0, D_WALL + 23, MID + 22, GRADE - 8, D_WALL + 27, P.plinthXZ, MAT_STONE);
  // Left grape-arbor pergola patio grounded to gy = 0
  clampBox(g, A - 28, 0, C + 4, A - 4, GRADE, D_WALL - 4, P.plinthXZ, MAT_STONE);
  // Right chimney deep stone foundation grounded to gy = 0
  clampBox(g, B + 4, 0, MIDZ - 12, B + 16, GRADE + 6, MIDZ + 12, P.plinthZY, MAT_STONE);
  // Rear semi-sunken wine cellar bulkhead terrace & barrel-rolling ramp grounded to gy = 0
  clampBox(g, MID - 18, 0, C - 14, MID + 18, GRADE, C - 4, P.plinthXZ, MAT_STONE);
  for (let dz = 1; dz <= 18; dz += 1) {
    const ry = Math.max(1, Math.round(GRADE * (1 - dz / 19)));
    clampBox(g, MID - 14, 0, C - 14 - dz, MID + 14, ry, C - 14 - dz, P.plinthXZ, MAT_STONE);
  }
  clampBox(g, MID - 17, 0, C - 30, MID - 14, GRADE + 2, C - 12, P.trimStone, MAT_ASHLAR);
  clampBox(g, MID + 14, 0, C - 30, MID + 17, GRADE + 2, C - 12, P.trimStone, MAT_ASHLAR);

  // =========================================================================
  // 2. MAIN 2-STORY WARM LIMESTONE & TUSCAN STUCCO MANOR SHELL
  // =========================================================================
  clampBox(g, A, GRADE, C, B, FLOOR2, D_WALL, P.limestoneXY, MAT_ASHLAR);
  clampBox(g, A, GRADE, C, A + 3, FLOOR2, D_WALL, P.limestoneZY, MAT_ASHLAR);
  clampBox(g, B - 3, GRADE, C, B, FLOOR2, D_WALL, P.limestoneZY, MAT_ASHLAR);

  clampBox(g, A, FLOOR2 + 1, C, B, PLATE, D_WALL, P.upperStuccoXY, MAT_PLASTER);
  clampBox(g, A, FLOOR2 + 1, C, A + 3, PLATE, D_WALL, P.upperStuccoZY, MAT_PLASTER);
  clampBox(g, B - 3, FLOOR2 + 1, C, B, PLATE, D_WALL, P.upperStuccoZY, MAT_PLASTER);

  // Carve walkable 2-story interior
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  clampBox(g, A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, P.travertineFloor, MAT_ASHLAR);
  clampBox(g, A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, P.oakFloor, MAT_TIMBER);

  // =========================================================================
  // 3. FOUR-SIDED SEMANTIC WALL FRAMES, STRING COURSES & STEPPED PILASTERS
  // =========================================================================
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  const fbPiers = [A + 4, A + 46, B - 46, B - 4];
  const sidePiers = [C + 4, MIDZ - 22, MIDZ + 22, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, P.trimStone, MAT_ASHLAR);
    stamp(A, FLOOR2 - 2, 0, B, FLOOR2, 3, P.trimStone, MAT_ASHLAR);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, P.trimStone, MAT_ASHLAR);
    for (const u of fbPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: P.limestoneXY, trim: P.trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2, spring: PLATE - 3, half: 4, stone: P.upperStuccoXY, trim: P.trimStone });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, P.trimStone, MAT_ASHLAR);
    stamp(C, FLOOR2 - 2, 0, D_WALL, FLOOR2, 3, P.trimStone, MAT_ASHLAR);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, P.trimStone, MAT_ASHLAR);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: P.limestoneZY, trim: P.trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2, spring: PLATE - 3, half: 3, stone: P.upperStuccoZY, trim: P.trimStone });
    }
  }

  // =========================================================================
  // 4. FRONT STONE-COLUMNED PORTICO, GRAPEVINE LINTEL & 2F TERRACE BALCONY
  // =========================================================================
  // Unobstructed main south doorway (`>= 2.375m` clear height)
  g.clearBox(MID - 12, GRADE + 1, D_WALL - 6, MID + 12, GRADE + 30, D_WALL + 6);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = (x - MID) / 12;
    const archTop = GRADE + 29 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
    g.clearBox(x, GRADE + 29, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 28,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: P.trimStone,
    joint: P.jointStone,
    key: P.warmOak,
  });
  // Vintage estate bronze plaque west of portico door
  clampBox(g, MID - 22, GRADE + 15, D_WALL + 1, MID - 16, GRADE + 23, D_WALL + 2, P.darkOak, MAT_TIMBER);
  clampBox(g, MID - 21, GRADE + 16, D_WALL + 2, MID - 17, GRADE + 22, D_WALL + 3, P.brass, MAT_BRASS);

  for (const cx of [MID - 24, MID - 10, MID + 10, MID + 24]) {
    clampBox(g, cx - 2, GRADE + 1, D_WALL + 13, cx + 2, GRADE + 7, D_WALL + 17, P.trimStone, MAT_ASHLAR);
    clampBox(g, cx - 1, GRADE + 8, D_WALL + 14, cx + 1, FLOOR2 - 6, D_WALL + 16, P.limestoneXY, MAT_ASHLAR);
    clampBox(g, cx - 2, FLOOR2 - 6, D_WALL + 13, cx + 2, FLOOR2 - 4, D_WALL + 17, P.trimStone, MAT_ASHLAR);
  }
  // Fixed wrought-iron estate sign bracket on front-right portico column (holds separable `vineyard_manor_estate_sign`)
  const signColX = MID + 24;
  const signBrY = FLOOR2 - 12;
  clampBox(g, signColX - 1, signBrY - 4, D_WALL + 17, signColX + 1, signBrY + 1, D_WALL + 19, P.iron, MAT_FORGED);
  clampBox(g, signColX, signBrY, D_WALL + 18, signColX, signBrY + 1, D_WALL + 27, P.iron, MAT_FORGED);
  for (let s = 0; s < 6; s += 1) {
    clampBox(g, signColX, signBrY - 4 + s, D_WALL + 19 + s, signColX, signBrY - 3 + s, D_WALL + 19 + s, P.iron, MAT_FORGED);
  }

  // Grapevine-carved timber lintel across portico fascia
  clampBox(g, MID - 26, FLOOR2 - 4, D_WALL + 13, MID + 26, FLOOR2, D_WALL + 18, P.darkOak, MAT_TIMBER);
  for (let gx = MID - 20; gx <= MID + 20; gx += 8) {
    clampBox(g, gx - 2, FLOOR2 - 3, D_WALL + 18, gx + 2, FLOOR2 - 1, D_WALL + 19, P.vineLeafFlat, MAT_FOLIAGE);
    clampBox(g, gx - 1, FLOOR2 - 5, D_WALL + 18, gx + 1, FLOOR2 - 3, D_WALL + 19, P.grapeCluster, MAT_FOLIAGE);
  }
  clampBox(g, MID - 26, FLOOR2 - 1, D_WALL + 1, MID + 26, FLOOR2, D_WALL + 17, P.trimStone, MAT_ASHLAR);
  clampBox(g, MID - 26, FLOOR2 + 10, D_WALL + 16, MID + 26, FLOOR2 + 11, D_WALL + 17, P.iron, MAT_FORGED);
  for (let rx = MID - 24; rx <= MID + 24; rx += 6) {
    clampBox(g, rx, FLOOR2 + 1, D_WALL + 16, rx + 1, FLOOR2 + 10, D_WALL + 17, P.iron, MAT_FORGED);
  }
  // Story 2 French doorway opening onto portico balcony
  g.clearBox(MID - 9, FLOOR2 + 1, D_WALL - 6, MID + 9, FLOOR2 + 36, D_WALL + 6);

  // =========================================================================
  // 5. WEST ATTACHED TIMBER GRAPE-ARBOR PERGOLA VERANDA
  // =========================================================================
  const pergX = A - 24; // 20
  for (const pz of [C + 10, C + 36, D_WALL - 36, D_WALL - 10]) {
    clampBox(g, pergX - 2, 0, pz - 2, pergX + 2, GRADE + 12, pz + 2, P.trimStone, MAT_ASHLAR);
    clampBox(g, pergX - 1, GRADE + 13, pz - 1, pergX + 1, FLOOR2 - 2, pz + 1, P.darkOak, MAT_TIMBER);
    stampBrace(g, pergX + 1, FLOOR2 - 12, pz, pergX + 10, FLOOR2 - 2, pz, P.warmOak, MAT_TIMBER);
    clampBox(g, pergX - 2, FLOOR2 - 2, pz - 1, A, FLOOR2, pz + 1, P.darkOak, MAT_TIMBER);
  }
  clampBox(g, pergX - 2, FLOOR2 - 3, C + 6, pergX + 2, FLOOR2 - 1, D_WALL - 6, P.darkOak, MAT_TIMBER);
  for (let pz = C + 14; pz <= D_WALL - 14; pz += 10) {
    clampBox(g, pergX - 1, FLOOR2, pz, A - 1, FLOOR2 + 1, pz + 1, P.warmOak, MAT_TIMBER);
  }
  clampBox(g, pergX - 1, FLOOR2 + 1, C + 10, A - 2, FLOOR2 + 5, D_WALL - 10, P.vineLeaf, MAT_FOLIAGE);
  for (let gz = C + 18; gz <= D_WALL - 18; gz += 16) {
    clampBox(g, pergX + 4, FLOOR2 - 4, gz - 1, pergX + 6, FLOOR2, gz + 1, P.grapeCluster, MAT_FOLIAGE);
    clampBox(g, pergX + 14, FLOOR2 - 4, gz + 4, pergX + 16, FLOOR2, gz + 6, P.grapeCluster, MAT_FOLIAGE);
  }

  // =========================================================================
  // 6. REAR PROJECTING STONE-ARCHED WINE CELLAR ENTRANCE (`>= 2.25m` CLEAR)
  // =========================================================================
  clampBox(g, MID - 16, GRADE, C - 12, MID + 16, GRADE + 40, C, P.limestoneXY, MAT_ASHLAR);
  for (let s = 0; s <= 12; s += 2) {
    const ry = GRADE + 40 + Math.floor(s * 0.5);
    clampBox(g, MID - 18, ry, C - 14 + s, MID + 18, ry + 1, C - 12 + s, s % 4 === 0 ? P.deepClay : P.clayTile, MAT_TILE);
  }
  const cellarStamp = semanticWallFrame(g, 'rear', C - 12, MAT_ASHLAR);
  archRing(cellarStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: P.trimStone,
    joint: P.jointStone,
    key: P.warmOak,
  });
  // Clear unobstructed walkthrough from cellar bulkhead straight into 1F wine hall
  g.clearBox(MID - 11, GRADE + 1, C - 15, MID + 11, GRADE + 36, C + 6);
  // Oak wine barrels stacked beside rear cellar bulkhead
  for (const bx of [MID - 24, MID + 24]) {
    clampBox(g, bx - 4, GRADE + 1, C - 10, bx + 4, GRADE + 11, C - 4, P.warmOak, MAT_TIMBER);
    clampBox(g, bx - 5, GRADE + 4, C - 11, bx + 5, GRADE + 5, C - 3, P.iron, MAT_FORGED);
    clampBox(g, bx - 5, GRADE + 8, C - 11, bx + 5, GRADE + 9, C - 3, P.iron, MAT_FORGED);
  }

  // =========================================================================
  // 7. RIGHT-GABLE PROJECTING STONE HEARTH CHIMNEY WITH TRUE HOLLOW FLUE
  // =========================================================================
  const chX = B + 6;
  const chZ = MIDZ;
  clampBox(g, B - 2, GRADE, chZ - 10, chX + 8, FLOOR2 + 4, chZ + 10, P.limestoneZY, MAT_ASHLAR);
  clampBox(g, B - 2, FLOOR2 + 3, chZ - 11, chX + 9, FLOOR2 + 5, chZ + 11, P.trimStone, MAT_ASHLAR);
  clampBox(g, B - 1, FLOOR2 + 5, chZ - 8, chX + 6, PLATE + 14, chZ + 8, P.limestoneZY, MAT_ASHLAR);
  clampBox(g, B, PLATE + 15, chZ - 6, chX + 5, PLATE + 48, chZ + 6, P.limestoneZY, MAT_ASHLAR);
  clampBox(g, B - 1, PLATE + 46, chZ - 7, chX + 6, PLATE + 49, chZ + 7, P.trimStone, MAT_ASHLAR);
  clampBox(g, chX - 3, PLATE + 50, chZ - 3, chX + 3, PLATE + 54, chZ + 3, P.clayTileFlat, MAT_TILE);

  // =========================================================================
  // 8. SHUTTERED CASEMENT & LOUVERED BAY WINDOWS (18 WALL + 2 DORMER = 20 PANES)
  // =========================================================================
  for (const ux of [A + 24, B - 24]) {
    cutShutteredWindow(g, glassSpecs, { face: 'front', plane: D_WALL, centerU: ux, y0: GRADE + 14, halfU: 8, height: 24, P });
    cutShutteredWindow(g, glassSpecs, { face: 'front', plane: D_WALL, centerU: ux, y0: FLOOR2 + 12, halfU: 8, height: 22, P });
  }
  for (const ux of [A + 24, B - 24]) {
    cutShutteredWindow(g, glassSpecs, { face: 'rear', plane: C, centerU: ux, y0: GRADE + 14, halfU: 8, height: 24, P });
    cutShutteredWindow(g, glassSpecs, { face: 'rear', plane: C, centerU: ux, y0: FLOOR2 + 12, halfU: 8, height: 22, P });
  }
  cutShutteredWindow(g, glassSpecs, { face: 'rear', plane: C, centerU: MID, y0: FLOOR2 + 12, halfU: 8, height: 22, P });

  // Side windows on West (under pergola) & East (louvered bay projections flanking hearth chimney)
  for (const uz of [C + 24, D_WALL - 24]) {
    cutShutteredWindow(g, glassSpecs, { face: 'left', plane: A, centerU: uz, y0: GRADE + 14, halfU: 8, height: 24, P });
    cutShutteredWindow(g, glassSpecs, { face: 'left', plane: A, centerU: uz, y0: FLOOR2 + 12, halfU: 8, height: 22, P });
    cutShutteredWindow(g, glassSpecs, { face: 'right', plane: B, centerU: uz, y0: GRADE + 14, halfU: 8, height: 24, P, bayProj: true });
    cutShutteredWindow(g, glassSpecs, { face: 'right', plane: B, centerU: uz, y0: FLOOR2 + 12, halfU: 8, height: 22, P, bayProj: true });
  }

  // =========================================================================
  // 9. WALKABLE 2-STORY INTERIOR (TASTING HALL, BARREL RACKS, SUITE & INSET STAIR)
  // =========================================================================
  for (const px of [A + 44, B - 44]) {
    for (const pz of [C + 30, D_WALL - 30]) {
      clampBox(g, px - 2, GRADE + 1, pz - 2, px + 2, PLATE - 1, pz + 2, P.limestoneXY, MAT_ASHLAR);
      clampBox(g, px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 4, pz + 3, P.trimStone, MAT_ASHLAR);
    }
  }

  // Story 1 Oak Wine-Tasting Counter & Oak Barrel Racks
  clampBox(g, MID - 18, GRADE + 1, MIDZ + 4, MID + 18, GRADE + 10, MIDZ + 12, P.darkOak, MAT_TIMBER);
  clampBox(g, MID - 19, GRADE + 10, MIDZ + 3, MID + 19, GRADE + 11, MIDZ + 13, P.trimStone, MAT_ASHLAR);
  for (const bx of [A + 28, MID - 26, MID + 26]) {
    clampBox(g, bx - 7, GRADE + 1, C + 10, bx + 7, GRADE + 16, C + 18, P.warmOak, MAT_TIMBER);
    clampBox(g, bx - 8, GRADE + 6, C + 9, bx + 8, GRADE + 7, C + 19, P.iron, MAT_FORGED);
    clampBox(g, bx - 8, GRADE + 13, C + 9, bx + 8, GRADE + 14, C + 19, P.iron, MAT_FORGED);
  }
  // East interior stone hearth surround (empty inside, connected to hollow flue!)
  clampBox(g, B - 12, GRADE + 1, chZ - 10, B - 5, GRADE + 26, chZ + 10, P.trimStone, MAT_ASHLAR);

  // Story 2 Master Suite Four-Poster Oak Bed & Vineyard Study Desk + Bookshelves (inset clear of windows!)
  clampBox(g, B - 38, FLOOR2 + 1, C + 16, B - 12, FLOOR2 + 8, C + 38, P.darkOak, MAT_TIMBER);
  clampBox(g, B - 36, FLOOR2 + 9, C + 18, B - 14, FLOOR2 + 12, C + 36, P.linenCream, MAT_SILK);
  clampBox(g, A + 34, FLOOR2 + 1, C + 12, A + 58, FLOOR2 + 24, C + 17, P.darkOak, MAT_TIMBER);
  clampBox(g, A + 34, FLOOR2 + 1, C + 26, A + 52, FLOOR2 + 10, C + 36, P.warmOak, MAT_TIMBER);

  // Interior Oak Staircase inset >= 11 vox from West outer wall (`x = A+11..A+22`, clear of west windows!)
  g.clearBox(A + 11, FLOOR2 - 1, C + 24, A + 23, FLOOR2 + 2, D_WALL - 24);
  for (let s = 0; s < 50; s += 2) {
    const sy = GRADE + 1 + s;
    const sz = C + 26 + s;
    clampBox(g, A + 11, sy, sz, A + 22, sy + 1, sz + 2, P.warmOak, MAT_TIMBER);
  }
  clampBox(g, A + 22, FLOOR2 + 1, C + 24, A + 23, FLOOR2 + 10, D_WALL - 24, P.darkOak, MAT_TIMBER);

  // =========================================================================
  // 10. EXPLICIT SEMANTIC TERRACOTTA PITCHED GABLE ROOF + 2 FRONT DORMERS
  // =========================================================================
  const over = 5;
  const rx0 = A - over;
  const rx1 = B + over;
  const rz0 = C - over;
  const rz1 = D_WALL + over;
  const halfSpanZ = (D_WALL - C) * 0.5 + over; // 55
  const roofRise = 36; // ridge peaks at PLATE + 36 = 150

  // Exposed oak eave rafter tails under north & south overhangs
  for (let x = rx0 + 4; x <= rx1 - 4; x += 8) {
    clampBox(g, x, PLATE - 2, rz0 + 1, x + 1, PLATE - 1, C, P.darkOak, MAT_TIMBER);
    clampBox(g, x, PLATE - 2, D_WALL, x + 1, PLATE - 1, rz1 - 1, P.darkOak, MAT_TIMBER);
  }

  // Gable end triangles (warm stucco) & pitched terracotta tile slopes
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - MIDZ) / halfSpanZ;
    const h = PLATE + Math.round(roofRise * Math.max(0, 1 - v));
    if (z >= C && z <= D_WALL && h > PLATE) {
      clampBox(g, A, PLATE, z, A + 4, h - 1, z, P.upperStuccoZY, MAT_PLASTER);
      clampBox(g, B - 4, PLATE, z, B, h - 1, z, P.upperStuccoZY, MAT_PLASTER);
    }
    const courseCol = Math.floor(Math.abs(z - MIDZ) / 4) % 2 === 0 ? P.clayTile : P.deepClay;
    clampBox(g, rx0, Math.max(PLATE, h - 2), z, rx1, h, z, courseCol, MAT_TILE);
    // Timber bargeboard verges
    clampBox(g, rx0, Math.max(PLATE - 1, h - 3), z, rx0 + 1, h + 1, z, P.darkOak, MAT_TIMBER);
    clampBox(g, rx1 - 1, Math.max(PLATE - 1, h - 3), z, rx1, h + 1, z, P.darkOak, MAT_TIMBER);
  }
  // Terracotta ridge beam & bronze ridge cresting + central pedestal for separable `vineyard_manor_ridge_vane`
  clampBox(g, rx0, PLATE + roofRise, MIDZ - 2, rx1, PLATE + roofRise + 2, MIDZ + 2, P.deepClay, MAT_TILE);
  clampBox(g, rx0 + 2, PLATE + roofRise + 3, MIDZ - 1, rx1 - 2, PLATE + roofRise + 3, MIDZ + 1, P.brass, MAT_BRASS);
  clampBox(g, MID - 1, PLATE + roofRise + 3, MIDZ - 1, MID + 1, PLATE + roofRise + 5, MIDZ + 1, P.iron, MAT_FORGED);

  // 2 Front Terracotta Roof Dormers carved strictly AFTER roof slope (20 total glassPanes)
  for (const dx of [A + 34, B - 34]) {
    clampBox(g, dx - 8, PLATE + 8, D_WALL - 14, dx + 8, PLATE + 22, D_WALL - 2, P.upperStuccoXY, MAT_PLASTER);
    g.clearBox(dx - 5, PLATE + 10, D_WALL - 18, dx + 5, PLATE + 19, D_WALL + 2);
    clampBox(g, dx - 5, PLATE + 10, D_WALL - 6, dx + 5, PLATE + 19, D_WALL - 6, P.windowWarm, MAT_LAMP);
    clampBox(g, dx, PLATE + 10, D_WALL - 2, dx, PLATE + 19, D_WALL - 2, P.darkOak, MAT_TIMBER);
    clampBox(g, dx - 5, PLATE + 15, D_WALL - 2, dx + 5, PLATE + 15, D_WALL - 2, P.darkOak, MAT_TIMBER);
    clampBox(g, dx - 9, PLATE + 9, D_WALL - 2, dx + 9, PLATE + 9, D_WALL, P.trimStone, MAT_ASHLAR);
    for (let s = 0; s <= 10; s += 1) {
      const span = 10 - s;
      clampBox(g, dx - span, PLATE + 22 + s, D_WALL - 16, dx + span, PLATE + 22 + s, D_WALL + 1, s % 2 === 0 ? P.deepClay : P.clayTile, MAT_TILE);
    }
    glassSpecs.push({
      face: 'front',
      plane: D_WALL - 2,
      u: dx + 0.5,
      v: PLATE + 14.5,
      d: -2.2,
      size: [r3(9 * VS), r3(8 * VS)],
      tint: 0xd8eaee,
    });
  }

  // FINAL MANDATORY CLEAR: Open portals, continuous hollow flue & empty hearth on East Chimney
  g.clearBox(MID - 12, GRADE + 1, D_WALL - 6, MID + 12, GRADE + 30, D_WALL + 6);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = (x - MID) / 12;
    const archTop = GRADE + 29 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
    g.clearBox(x, GRADE + 29, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  g.clearBox(MID - 11, GRADE + 1, C - 15, MID + 11, GRADE + 36, C + 6);
  g.clearBox(MID - 9, FLOOR2 + 1, D_WALL - 6, MID + 9, FLOOR2 + 36, D_WALL + 6);
  g.clearBox(chX - 2, GRADE + 1, chZ - 2, chX + 2, PLATE + 56, chZ + 2);
  g.clearBox(B - 13, GRADE + 1, chZ - 6, chX + 2, GRADE + 18, chZ + 6);

  // =========================================================================
  // 11. WARM MANOR LANTERNS, SLOPED VINEYARD AWNINGS, PERGOLA VALANCES & PIER BANNERS
  // =========================================================================
  stampManorLantern(g, MID - 16, FLOOR2 - 4, D_WALL + 16, P);
  stampManorLantern(g, MID + 16, FLOOR2 - 4, D_WALL + 16, P);
  stampManorLantern(g, MID - 12, GRADE + 38, C - 12, P);
  stampManorLantern(g, MID + 12, GRADE + 38, C - 12, P);
  stampManorLantern(g, pergX + 6, FLOOR2 - 2, C + 36, P);
  stampManorLantern(g, pergX + 6, FLOOR2 - 2, D_WALL - 36, P);
  stampManorLantern(g, B + 6, FLOOR2 - 2, C + 24, P);
  stampManorLantern(g, B + 6, FLOOR2 - 2, D_WALL - 24, P);

  // 2 Front 1F sloped vineyard window awnings (`kind: 'awning'`)
  addVineyardAwning(g, A + 13, A + 35, FLOOR2 - 3, D_WALL, 9, P, clothSpecs, 0.34);
  addVineyardAwning(g, B - 35, B - 13, FLOOR2 - 3, D_WALL, 9, P, clothSpecs, 0.34);

  // 2 West grape-arbor pergola eave cream valances (`kind: 'awning'`) anchored on brass collars
  const pValY = FLOOR2 - 3;
  const pValX = pergX - 2;
  for (const pz of [C + 23, D_WALL - 23]) {
    const vw = 1.25;
    const vh = 0.38;
    const wVox = Math.round(vw / VS);
    for (const t of [-0.4, 0, 0.4]) {
      const cz = Math.round(pz + t * wVox);
      clampBox(g, pValX - 1, pValY, cz, pValX, pValY + 1, cz, P.brass, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [pValX + 0.5, pValY + 0.5 - (vh * 0.5) / VS, pz + 0.5],
      size: [vw, vh],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: P.awningCream,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.04,
    });
  }

  // 4 Solid-pier vineyard estate banners strictly below 2F pier necking caps (`declipped: 0`, `pinGap: 0.00`)
  const banRodY = PLATE - 18; // 96 (spring = 111 -> 15 vox below pier necking cap!)
  addPierEstateBanner(g, 'front', D_WALL, A + 46, banRodY, 3, 0.44, 1.25, P.bannerWine, P, clothSpecs);
  addPierEstateBanner(g, 'front', D_WALL, B - 46, banRodY, 3, 0.44, 1.25, P.bannerWine, P, clothSpecs);
  addPierEstateBanner(g, 'rear', C, A + 46, banRodY, 3, 0.44, 1.25, P.bannerPlum, P, clothSpecs);
  addPierEstateBanner(g, 'rear', C, B - 46, banRodY, 3, 0.44, 1.25, P.bannerPlum, P, clothSpecs);

  // =========================================================================
  // 12. POST-SCULPT `measureOccupied`, 3 SEPARABLE KINETICS & SINGLE `root` INSPECT
  // =========================================================================
  ctx?.inspectGrid?.(g, 'root');
  const occ = measureOccupied(g);
  const toX = (c) => r4((c - occ.cx) * VS);
  const toY = (c) => r4((c - GRADE) * VS);
  const toZ = (c) => r4((c - occ.cz) * VS);

  const cellarDoorGrid = buildCellarDoorGrid(P);
  const cellarDoorBuilt = buildKineticSubmesh(
    CELLAR_DOOR_NODE,
    cellarDoorGrid,
    [MID + 9, GRADE + 1, C - 12],
    CELLAR_DOOR_PIVOT_GRID,
    occ,
    GRADE,
    lodLevel,
    ctx,
  );

  const signGrid = buildEstateSignGrid(P);
  const signBuilt = buildKineticSubmesh(
    SIGN_NODE,
    signGrid,
    [signColX - 2, signBrY - 15, D_WALL + 16],
    SIGN_PIVOT_GRID,
    occ,
    GRADE,
    lodLevel,
    ctx,
  );

  const vaneGrid = buildRidgeVaneGrid(P);
  const vaneBuilt = buildKineticSubmesh(
    VANE_NODE,
    vaneGrid,
    [MID - 7, PLATE + roofRise + 5, MIDZ - 2],
    VANE_PIVOT_GRID,
    occ,
    GRADE,
    lodLevel,
    ctx,
  );

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY =
        gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([toX(vx), toY(gs.v), toZ(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: Object.freeze([toX(cs.pos[0]), toY(cs.pos[1]), toZ(cs.pos[2])]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin || 'top',
        kind: cs.kind || 'awning',
        amplitude: cs.amplitude ?? 0.045,
        phase: r3(idx * 0.67),
      }),
    ),
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: cellarDoorBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: signBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: vaneBuilt.pivotWorld }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(toX, toY, toZ);
  const sizeW = r4((occ.maxX - occ.minX + 1) * VS);
  const sizeD = r4((occ.maxZ - occ.minZ + 1) * VS);
  const minYM = r4(-(GRADE * VS));
  const hw = r4(sizeW * 0.5);
  const hd = r4(sizeD * 0.5);

  const foundationMeta = Object.freeze({
    plinthDepthM: r4(-minYM),
    gradeVoxels: GRADE,
    minY: minYM,
    slopeSkirt: true,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: minYM, z: -hd }),
      Object.freeze({ x: hw, y: minYM, z: -hd }),
      Object.freeze({ x: -hw, y: minYM, z: hd }),
      Object.freeze({ x: hw, y: minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'heartland',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  // Shift static root buffers & bounds ONCE by GRADE * VS (minY === -0.875m)
  shiftHandleByGrade(handle, GRADE * VS);

  // Mount separable kinetic child groups (already in grade-shifted world coordinates)
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(cellarDoorBuilt.node, signBuilt.node, vaneBuilt.node);
    handle.object3D.getObjectByName = (targetName) =>
      handle.object3D.children.find((ch) => ch?.name === targetName) ?? null;
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = resolvedInteriorMeta;
  handle.kineticParts = runtimeKineticParts;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);

export function build(...args) {
  const ctx =
    args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])
      ? args[0]
      : args[1] && typeof args[1] === 'object'
        ? args[1]
        : {};
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan =
      layout?.planId === 'plan_alt' ||
      (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim =
      Array.isArray(layout?.slots) &&
      layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs =
        Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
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
    const prevMeta = handle.interiorMeta && typeof handle.interiorMeta === 'object' ? handle.interiorMeta : {};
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
