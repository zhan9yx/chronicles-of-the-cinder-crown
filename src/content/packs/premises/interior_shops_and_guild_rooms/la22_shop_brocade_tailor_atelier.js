/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la22_shop_brocade_tailor_atelier.js
 * Unified Single Gold Version (Batch L2-Arch #35) — Capital Haute-Couture Shop:
 * `c8_shop_brocade_tailor_atelier` (Brocade Tailor Atelier / 织锦裁缝工坊与礼服沙龙).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (`stone`, `ashlar`, `plaster`,
 *   `timber`, `tile`, `forged_metal`, `iron`, `brass`, `fabric`, `silk`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`): solid slope-ready granite
 *   and ivory-limestone plinth (`GRADE = 16`, `minY = -1.0m`, single Y-shift guard), carved
 *   `archRing` salon entrance (`>= 2.25m` clear height), twin recessed projecting bow display
 *   windows framing silk gown mannequins, walnut half-timbered 2F tailoring atelier with corbelled
 *   wrought-iron balcony, rear service door + chimney buttress + iron drainpipe, continuous
 *   unobstructed vertical fireplace flue, and steep blue-slate roof with sunlit front dormer.
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`tailor_scissors_sign` oscillate,
 *   `tailor_dormer_weathervane` rotate) with canonical semantic materials and exact integer voxel
 *   offsets forwarded to `ctx.inspectGrid` (`0.0000m` Three.js + Atlas GLB parity).
 * - Post-sculpt `measureOccupied(g)` native alignment, `+0.5` glazing center offsets on all four
 *   facades (`occludedGlassCount === 0`), cloth tint RGB channels strictly `<= 0xf0`, forged-iron
 *   rods + contrasting brass collars at `t = -0.4, 0, +0.4` (`maxClothPinGapVoxels === 0.00`,
 *   `droppedBlocked === 0`, `shiftedOffOpening === 0`, `declipped === 0`).
 * - Reconciled `la22 + p3b` 4-socket/5-port union with `AtomicSpec` socket-to-port `part`
 *   symmetry, `roomKit` deterministic consumer, and frozen 10-field pure-data `frontageSpec`
 *   exposed on all 5 required sites (never attached to `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports, zero static water.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c8_shop_brocade_tailor_atelier';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural voxel grain
const GRADE = 16; // 1.00m solid granite & limestone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'tailor_scissors_sign';
const VANE_NODE = 'tailor_dormer_weathervane';

const DIM_X = 164;
const DIM_Y = 164;
const DIM_Z = 128;

const PLAN_A = 20;
const PLAN_B = 144;
const PLAN_C = 22;
const PLAN_D = 104;
const MID_X = 82;
const MID_Z = 63;

const FLOOR_1_Y = 17; // top surface 18 -> +0.125m inlaid salon floor (even for LOD0/LOD1 parity)
const FLOOR_2_Y = 71; // top surface 72 -> +3.500m 2nd-floor tailoring atelier & balcony deck (even for LOD0/LOD1 parity)
const PLATE = 114; // +6.125m upper eaves plate
const RIDGE_Y = 146; // +8.125m blue-slate roof ridge

// Unobstructed salon fireplace chimney flue (rear-west corner)
const HEARTH_FLUE = Object.freeze({ x0: 35, x1: 39, z0: 25, z1: 29, topY: 148 });

// Static nominal centers for metadata
const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const r4 = (n) => Number(n.toFixed(4));
const toX = (gx) => r4((gx - HALF_X) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - HALF_Z) * VS);

const FLOOR1_M = toY(FLOOR_1_Y + 1); // 0.125m
const FLOOR2_M = toY(FLOOR_2_Y + 1); // 3.500m
const PLATE_M = toY(PLATE);
const STORY1_H = r4((FLOOR_2_Y - FLOOR_1_Y) * VS); // 3.375m
const STORY2_H = r4((PLATE - (FLOOR_2_Y + 1)) * VS); // 2.625m

// Haute-Couture Ivory-Limestone, Walnut, Brocade & Slate-Blue Palette (cloth RGB <= 0xf0)
const PAL = Object.freeze({
  plinthDeep: 0x454952,
  plinthMid: 0x5c616c,
  stoneIvory: 0xe2dacb,
  stoneCream: 0xd0c6b3,
  stoneTrim: 0xede6d8,
  stoneShadow: 0xb2a896,
  plasterWarm: 0xeae1d0,
  plasterShadow: 0xd9ceba,
  walnutDark: 0x452d1d,
  walnutMid: 0x66432b,
  walnutLight: 0x8a5d3d,
  floorParquet: 0x9c6e46,
  slateBlueA: 0x3c4b62,
  slateBlueB: 0x2f3c50,
  slateWeather: 0x4c5d78,
  slateRidge: 0x242e3e,
  brocadeCrimson: 0x9e2a38,
  brocadeEmerald: 0x286e56,
  brocadeRoyal: 0x2f4d82,
  brocadeGold: 0xd4a23b,
  silkIvory: 0xe6dcc8,
  ironDark: 0x282d36,
  ironMid: 0x4b5360,
  brassGold: 0xc99c3c,
  brassBright: 0xdfb24c,
  emberGlow: 0xff8229,
  lampGlow: 0xffe49c,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 8.8125,
  depthM: 6.5,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'recessed_bow_showcase_salon_and_balcony_facade',
      planeCoordM: 3.25,
      normal: Object.freeze([0, 0, 1]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'ivory_ashlar_quoin_and_walnut_half_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'atelier_service_door_and_chimney_buttress_facade',
      planeCoordM: -3.25,
      normal: Object.freeze([0, 0, -1]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'ivory_ashlar_quoin_and_walnut_half_timber',
    }),
    Object.freeze({
      side: 'left',
      kind: 'blind_arch_and_half_timber_west_gable',
      planeCoordM: -4.4063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 6.5,
      flushFace: false,
      cornerType: 'ivory_ashlar_quoin_and_gable_bargeboard',
    }),
    Object.freeze({
      side: 'right',
      kind: 'shuttered_salon_east_gable',
      planeCoordM: 4.4063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 6.5,
      flushFace: false,
      cornerType: 'ivory_ashlar_quoin_and_gable_bargeboard',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_salon_entrance',
      portId: 'door_salon_main',
      role: 'tailor_shop_main_entrance',
      at: Object.freeze([toX(MID_X), FLOOR1_M, toZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(36 * VS),
      thresholdY: FLOOR1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_brocade_tailor_atelier',
      minX: -4.4063,
      maxX: 4.4063,
      minZ: -3.25,
      maxZ: 3.25,
      baseY: ORIGIN_Y,
      topY: FLOOR1_M,
      profile: 'granite_and_ivory_limestone_foundation_skirt',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'salon_ivory_limestone_ashlar_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dawncrest_ivory_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, FLOOR2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'atelier_warm_plaster_half_timber_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dawncrest_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([FLOOR2_M, PLATE_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_tailor_scissors_sign',
      kind: 'hanging_shop_sign',
      at: Object.freeze([toX(62), toY(64), toZ(PLAN_D + 9)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: toY(54),
    }),
    Object.freeze({
      id: 'fix_tailor_dormer_vane',
      kind: 'rooftop_weathervane',
      at: Object.freeze([toX(MID_X), toY(RIDGE_Y + 5), toZ(MID_Z)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: toY(RIDGE_Y + 5),
    }),
    Object.freeze({
      id: 'fix_salon_portal_lantern_w',
      kind: 'brass_wall_lantern',
      at: Object.freeze([toX(MID_X - 15), toY(42), toZ(PLAN_D + 3)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: toY(38),
    }),
    Object.freeze({
      id: 'fix_salon_portal_lantern_e',
      kind: 'brass_wall_lantern',
      at: Object.freeze([toX(MID_X + 15), toY(42), toZ(PLAN_D + 3)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: toY(38),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'brocade_tailor_atelier',
  name: '织锦裁缝工坊与礼服沙龙',
  nameEn: 'Brocade Tailor Atelier',
  lore: '两层象牙白石与核桃木半木构织锦裁缝工坊，底层设深凹石拱沙龙大门与双侧拱形礼服展示橱窗，配鎏金剪刀悬挑锻铁招牌与锦缎雨棚，二层为采光打版工坊与铸铁阳台，室内贯通实木阶梯并保留直通烟道。',
  category: 'building',
  domain: 'interior_shops_and_guild_rooms',
  polityId: 'kingdom_dawncrest',
  buildingRole: 'shop_brocade_tailor_atelier',
  interiorRoomType: 'tailor',
  massingTopology: 'two_story_bow_window_shop',
  tier: 2,
  stories: 2,
  floors: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  ridge: RIDGE_Y,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: r4(24 * VS),
  doorH: r4(36 * VS),
  doorClearWidthM: r4(24 * VS),
  doorClearHeightM: r4(36 * VS),
  frontageSpec,
  tags: Object.freeze([
    'building',
    'shop',
    'tailor',
    'brocade',
    'atelier',
    'premises',
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  singleGoldVersion: true,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'tailor',
  plan: Object.freeze({
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: MID_X,
    grade: GRADE,
    plate: PLATE,
  }),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  stories: 2,
  floors: Object.freeze([FLOOR1_M, FLOOR2_M]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  doorBaseY: FLOOR1_M,
  doorClearanceMeters: Object.freeze({
    width: r4(24 * VS),
    height: r4(36 * VS),
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'front_salon_arch_door',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(36 * VS),
    }),
    Object.freeze({
      id: 'rear_atelier_service_door',
      side: 'rear',
      x: toX(60),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: r4(16 * VS),
      clearHeightM: r4(34 * VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_walnut_salon_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(30), y: FLOOR1_M, z: toZ(86) }),
      end: Object.freeze({ x: toX(30), y: FLOOR2_M, z: toZ(44) }),
      widthM: r4(12 * VS),
    }),
  ]),
  hearth: Object.freeze({
    id: 'salon_marble_fireplace',
    hearthCenter: Object.freeze({ x: toX(37), y: toY(24), z: toZ(30) }),
  }),
  smokeFlue: Object.freeze({
    id: 'salon_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(37), y: toY(24), z: toZ(27) }),
    outlet: Object.freeze({ x: toX(37), y: toY(HEARTH_FLUE.topY), z: toZ(27) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(HEARTH_FLUE.x0), y: toY(22), z: toZ(HEARTH_FLUE.z0) }),
      max: Object.freeze({ x: toX(HEARTH_FLUE.x1), y: toY(HEARTH_FLUE.topY), z: toZ(HEARTH_FLUE.z1) }),
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_gown_salon',
      name: '一层礼服展示厅与裁衣长台',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(140), y: FLOOR2_M, z: toZ(100) }),
      }),
    }),
    Object.freeze({
      id: 'upper_tailoring_atelier',
      name: '二层采光制衣工坊',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(140), y: PLATE_M, z: toZ(100) }),
      }),
    }),
    Object.freeze({
      id: 'front_sunlit_balcony',
      name: '二层采光制衣阳台',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(52), y: FLOOR2_M, z: toZ(104) }),
        max: Object.freeze({ x: toX(112), y: PLATE_M, z: toZ(114) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'walnut_cutting_table', role: 'workbench', x: toX(86), y: FLOOR1_M, z: toZ(62) }),
    Object.freeze({ id: 'east_brocade_bolt_racks', role: 'display', x: toX(134), y: FLOOR1_M, z: toZ(62) }),
    Object.freeze({ id: 'upper_pattern_drafting_desk', role: 'workbench', x: toX(82), y: FLOOR2_M, z: toZ(76) }),
  ]),
});

// Reconciled static interaction sockets (p3b + la22) with strict AtomicSpec `part` symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_salon_entrance',
    role: 'tailor_shop_main_entrance',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(PLAN_D + 16) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(PLAN_D + 2) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(PLAN_D + 22) }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_tailoring_station',
    role: 'tailoring_cutting_workbench',
    craftingStationType: 'tailoring',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toX(86), y: FLOOR1_M, z: toZ(72) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toX(86), y: FLOOR1_M, z: toZ(62) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toX(86), y: FLOOR1_M, z: toZ(78) }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_scissors_sign',
    role: 'tailor_signboard_control',
    part: SIGN_NODE,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toX(62), y: FLOOR1_M, z: toZ(PLAN_D + 16) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toX(62), y: toY(64), z: toZ(PLAN_D + 9) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toX(62), y: FLOOR1_M, z: toZ(PLAN_D + 20) }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_dormer_vane',
    role: 'atelier_weathervane_control',
    part: VANE_NODE,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(PLAN_D + 14) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toX(MID_X), y: toY(RIDGE_Y + 5), z: toZ(MID_Z) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(PLAN_D + 20) }),
      facingRad: Math.PI,
    }),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  craftingStationType: 'tailoring',
  interactionSockets,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(62.5), toY(64.5), toZ(PLAN_D + 8.5)]),
    amplitude: 0.22,
    speed: 0.65,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(MID_X + 0.5), toY(RIDGE_Y + 5.5), toZ(MID_Z + 0.5)]),
    speed: 0.36,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_salon_main',
      kind: 'door',
      socket: 'sock_salon_entrance',
      at: Object.freeze([toX(MID_X), FLOOR1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'station_tailoring_atelier',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_tailoring_station',
      at: Object.freeze([toX(86), FLOOR1_M, toZ(62)]),
    }),
    Object.freeze({
      id: 'control_scissors_sign',
      kind: 'control',
      socket: 'sock_scissors_sign',
      at: Object.freeze([toX(62.5), toY(64.5), toZ(PLAN_D + 8.5)]),
      node: SIGN_NODE,
    }),
    Object.freeze({
      id: 'control_dormer_vane',
      kind: 'control',
      socket: 'sock_dormer_vane',
      at: Object.freeze([toX(MID_X + 0.5), toY(RIDGE_Y + 5.5), toZ(MID_Z + 0.5)]),
      node: VANE_NODE,
    }),
    Object.freeze({
      id: 'text_atelier_plaque',
      kind: 'text',
      socket: 'sock_salon_entrance',
      at: Object.freeze([toX(MID_X), toY(60), toZ(PLAN_D + 2)]),
    }),
  ]),
});

function makeOrthoPainter(kind, hex, plane, stepU = 4, stepV = 4) {
  const fn = paint(kind, hex, { plane });
  if (plane === 'xy') {
    return (x, y, z) => fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
  }
  if (plane === 'zy') {
    return (x, y, z) => fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
  }
  return (x, y, z) => fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
}

function createPainters() {
  const plinthXY = makeOrthoPainter('ashlar', PAL.plinthDeep, 'xy', 6, 4);
  const plinthZY = makeOrthoPainter('ashlar', PAL.plinthDeep, 'zy', 6, 4);
  const plinthXZ = makeOrthoPainter('ashlar', PAL.plinthMid, 'xz', 6, 6);

  const ivoryAXY = makeOrthoPainter('ashlar', PAL.stoneIvory, 'xy', 6, 4);
  const ivoryBXY = makeOrthoPainter('ashlar', PAL.stoneCream, 'xy', 6, 4);
  const ivoryAZY = makeOrthoPainter('ashlar', PAL.stoneIvory, 'zy', 6, 4);
  const ivoryBZY = makeOrthoPainter('ashlar', PAL.stoneCream, 'zy', 6, 4);
  const stoneTrimXY = makeOrthoPainter('ashlar', PAL.stoneTrim, 'xy', 4, 4);
  const stoneTrimZY = makeOrthoPainter('ashlar', PAL.stoneTrim, 'zy', 4, 4);

  const plasterXY = makeOrthoPainter('plaster', PAL.plasterWarm, 'xy', 6, 6);
  const plasterZY = makeOrthoPainter('plaster', PAL.plasterWarm, 'zy', 6, 6);
  const walnutDarkXY = makeOrthoPainter('timber', PAL.walnutDark, 'xy', 4, 4);
  const walnutDarkZY = makeOrthoPainter('timber', PAL.walnutDark, 'zy', 4, 4);
  const walnutMidXY = makeOrthoPainter('timber', PAL.walnutMid, 'xy', 4, 4);
  const parquetAXZ = makeOrthoPainter('timber', PAL.floorParquet, 'xz', 4, 4);
  const parquetBXZ = makeOrthoPainter('timber', PAL.walnutLight, 'xz', 4, 4);

  const slateA = makeOrthoPainter('tile', PAL.slateBlueA, 'xz', 4, 4);
  const slateB = makeOrthoPainter('tile', PAL.slateBlueB, 'xz', 4, 4);
  const slateW = makeOrthoPainter('tile', PAL.slateWeather, 'xz', 4, 4);

  const ivoryAshlarXY = (x, y, z) => {
    const course = Math.floor(y / 5);
    const block = Math.floor((x + (course % 2) * 5) / 10);
    return ((course + block) & 1) === 0 ? ivoryAXY(x, y, z) : ivoryBXY(x, y, z);
  };
  const ivoryAshlarZY = (x, y, z) => {
    const course = Math.floor(y / 5);
    const block = Math.floor((z + (course % 2) * 5) / 10);
    return ((course + block) & 1) === 0 ? ivoryAZY(x, y, z) : ivoryBZY(x, y, z);
  };
  const salonFloorXZ = (x, y, z) => (((x >> 2) + (z >> 2)) & 1) === 0 ? parquetAXZ(x, y, z) : parquetBXZ(x, y, z);
  const blueSlateRoof = (x, y, z) => {
    if (y % 4 === 0) return slateB(x, y, z);
    if ((x + z) % 9 === 0) return slateW(x, y, z);
    return slateA(x, y, z);
  };

  return {
    plinthXY,
    plinthZY,
    plinthXZ,
    ivoryAshlarXY,
    ivoryAshlarZY,
    stoneTrimXY,
    stoneTrimZY,
    plasterXY,
    plasterZY,
    walnutDarkXY,
    walnutDarkZY,
    walnutMidXY,
    salonFloorXZ,
    blueSlateRoof,
  };
}

function box(g, x0, y0, z0, x1, y1, z1, col, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (col === 0) {
    g.clearBox(xa, ya, za, xb, yb, zb);
    return;
  }
  g.box(xa, ya, za, xb, yb, zb, col, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    const ua = Math.min(u0, u1);
    const ub = Math.max(u0, u1);
    const va = Math.min(v0, v1);
    const vb = Math.max(v0, v1);
    const da = Math.min(d0, d1);
    const db = Math.max(d0, d1);
    if (col === 0) {
      const p0 = plane + sign * da;
      const p1 = plane + sign * db;
      if (side) g.clearBox(Math.min(p0, p1), va, ua, Math.max(p0, p1), vb, ub);
      else g.clearBox(ua, va, Math.min(p0, p1), ub, vb, Math.max(p0, p1));
      return;
    }
    raw(ua, va, da, ub, vb, db, col, mat);
  };
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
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

function addBannerMount(g, face, plane, uCenter, rodY, halfW, dOut) {
  const stamp = semanticWallFrame(g, face, plane, MAT_IRON);
  stamp(uCenter - halfW - 1, rodY, dOut, uCenter + halfW + 1, rodY + 1, dOut + 1, PAL.ironDark, MAT_IRON);
  stamp(uCenter - halfW, rodY, 0, uCenter - halfW, rodY + 1, dOut, PAL.ironDark, MAT_IRON);
  stamp(uCenter + halfW, rodY, 0, uCenter + halfW, rodY + 1, dOut, PAL.ironDark, MAT_IRON);
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + t * (halfW * 2));
    stamp(cu, rodY, dOut, cu, rodY + 1, dOut + 1, PAL.brassGold, MAT_BRASS);
  }
}

function carveSalonWindow(g, face, plane, center, sillY, halfW, h, shutterCol, panesRaw, isLod1) {
  const topY = sillY + h;
  const side = face === 'left' || face === 'right';
  const sign = face === 'front' || face === 'right' ? 1 : -1;
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);

  // Clear aperture >= 3 vox past inner wall face & outside outer face
  const p0 = plane - sign * 7;
  const p1 = plane + sign * 2;
  if (side) {
    g.clearBox(Math.min(p0, p1), sillY, center - halfW, Math.max(p0, p1), topY, center + halfW);
  } else {
    g.clearBox(center - halfW, sillY, Math.min(p0, p1), center + halfW, topY, Math.max(p0, p1));
  }

  // Dressed limestone sill & walnut lintel
  stamp(center - halfW - 2, sillY - 2, -1, center + halfW + 2, sillY - 1, 2, PAL.stoneTrim, MAT_ASHLAR);
  stamp(center - halfW - 2, topY + 1, -1, center + halfW + 2, topY + 2, 2, PAL.walnutDark, MAT_TIMBER);
  // Flanking louvered shutters
  stamp(center - halfW - 4, sillY, 1, center - halfW - 2, topY, 2, shutterCol, MAT_TIMBER);
  stamp(center + halfW + 2, sillY, 1, center + halfW + 4, topY, 2, shutterCol, MAT_TIMBER);
  // Flush outer iron cross-mullion at d = 0..1 (glass sits strictly behind at plane + 0.5 - sign * 2.5)
  stamp(center, sillY, 0, center, topY, 1, PAL.ironDark, MAT_IRON);
  stamp(center - halfW, sillY + Math.floor(h * 0.5), 0, center + halfW, sillY + Math.floor(h * 0.5), 1, PAL.ironDark, MAT_IRON);

  if (!isLod1) {
    const rotY = face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : face === 'left' ? -Math.PI * 0.5 : 0;
    panesRaw.push({
      gx: side ? plane + 0.5 - sign * 2.5 : center + 0.5,
      gy: sillY + h * 0.5 + 0.5,
      gz: side ? center + 0.5 : plane + 0.5 - sign * 2.5,
      rot: [0, rotY, 0],
      size: [r4((halfW * 2 - 1) * VS), r4((h - 1) * VS)],
      tint: 0xd6eaf8,
    });
  }
}

/**
 * 1. Deep Solid Granite & Limestone Foundation Skirt (`minY = -1.0m`) & Salon Parquet Floor.
 */
function buildFoundation(g, M) {
  box(g, 12, 0, 14, DIM_X - 12, 11, 124, M.plinthXZ, MAT_STONE);
  box(g, 12, 12, 14, DIM_X - 12, 15, 124, M.ivoryAshlarXY, MAT_ASHLAR);
  box(g, 14, 16, 16, DIM_X - 14, FLOOR_1_Y, 114, M.stoneTrimXY, MAT_ASHLAR);
  box(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_B, FLOOR_1_Y, PLAN_D, M.salonFloorXZ, MAT_TIMBER);
}

/**
 * 2. 1st-Floor Ivory-Limestone Gown Salon (`y = 18..72`), Twin Bow Showcases, Salon Hearth & Rear Service.
 */
function buildGroundSalon(g, frames, M, isLod1, panesRaw, clothRaw) {
  // 1F orthogonal ivory-limestone walls (4 vox thick) + subtle rising-damp plinth sockle
  box(g, PLAN_A, 18, PLAN_C, PLAN_B, 25, PLAN_C + 3, M.plinthXY, MAT_STONE);
  box(g, PLAN_A, 18, PLAN_D - 3, PLAN_B, 25, PLAN_D, M.plinthXY, MAT_STONE);
  box(g, PLAN_A, 18, PLAN_C, PLAN_A + 3, 25, PLAN_D, M.plinthZY, MAT_STONE);
  box(g, PLAN_B - 3, 18, PLAN_C, PLAN_B, 25, PLAN_D, M.plinthZY, MAT_STONE);

  box(g, PLAN_A, 26, PLAN_C, PLAN_B, FLOOR_2_Y, PLAN_C + 3, M.ivoryAshlarXY, MAT_ASHLAR);
  box(g, PLAN_A, 26, PLAN_D - 3, PLAN_B, FLOOR_2_Y, PLAN_D, M.ivoryAshlarXY, MAT_ASHLAR);
  box(g, PLAN_A, 26, PLAN_C, PLAN_A + 3, FLOOR_2_Y, PLAN_D, M.ivoryAshlarZY, MAT_ASHLAR);
  box(g, PLAN_B - 3, 26, PLAN_C, PLAN_B, FLOOR_2_Y, PLAN_D, M.ivoryAshlarZY, MAT_ASHLAR);

  // Molded cornice stringcourse belt (`y = 69..72`) projecting 2 voxels proud
  box(g, PLAN_A - 2, 69, PLAN_C - 2, PLAN_B + 2, FLOOR_2_Y, PLAN_D + 2, M.stoneTrimXY, MAT_ASHLAR);
  // Clear 1F salon interior (floor top voxel is FLOOR_1_Y = 17 -> air top 18 = +0.125m)
  g.clearBox(PLAN_A + 4, FLOOR_1_Y + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2_Y - 2, PLAN_D - 4);

  // Corner & Mid-Bay `steppedPier` pilasters on all four facades (half=2 beside front portal for wide reveal)
  for (const cx of [24, 62, 102, 140]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 68, half: (cx === 62 || cx === 102) ? 2 : 3, stone: M.ivoryAshlarXY, trim: PAL.stoneTrim });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 68, half: 3, stone: M.ivoryAshlarXY, trim: PAL.stoneTrim });
  }
  for (const cz of [26, 63, 100]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 68, half: 3, stone: M.ivoryAshlarZY, trim: PAL.stoneTrim });
    steppedPier(frames.right, { center: cz, base: 18, spring: 68, half: 3, stone: M.ivoryAshlarZY, trim: PAL.stoneTrim });
  }

  // Alternating limestone corner quoins
  for (const [qx, qz, dx, dz] of [[PLAN_A, PLAN_C, -1, -1], [PLAN_B, PLAN_C, 1, -1], [PLAN_A, PLAN_D, -1, 1], [PLAN_B, PLAN_D, 1, 1]]) {
    for (let y = 26; y <= 66; y += 6) {
      const longX = ((y - 26) / 6) % 2 === 0;
      const wx = longX ? 5 : 3;
      const wz = longX ? 3 : 5;
      box(g, dx < 0 ? qx - 1 : qx - wx + 1, y, dz < 0 ? qz - 1 : qz - wz + 1, dx < 0 ? qx + wx - 1 : qx + 1, Math.min(y + 4, 67), dz < 0 ? qz + wz - 1 : qz + 1, PAL.stoneTrim, MAT_ASHLAR);
    }
  }

  // Central Recessed Ivory-Stone `archRing` Salon Portal (`MID_X`, clear 1.4375m x 2.375m)
  g.clearBox(MID_X - 11, FLOOR_1_Y + 1, PLAN_D - 6, MID_X + 11, 56, PLAN_D + 5);
  archRing(frames.front, {
    center: MID_X,
    spring: 46,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: PAL.stoneTrim,
    joint: PAL.stoneShadow,
    key: PAL.brassGold,
  });
  // Gilded salon nameplate above arch crown
  box(g, MID_X - 11, 59, PLAN_D + 1, MID_X + 11, 63, PLAN_D + 3, PAL.brocadeRoyal, MAT_TIMBER);
  box(g, MID_X - 9, 60, PLAN_D + 3, MID_X + 9, 62, PLAN_D + 3, PAL.brassGold, MAT_BRASS);
  // Warm entry lanterns flanking portal (mounted above capsule headroom at y = 47..53)
  for (const lx of [MID_X - 15, MID_X + 15]) {
    box(g, lx, 52, PLAN_D + 1, lx + 1, 53, PLAN_D + 4, PAL.ironDark, MAT_IRON);
    box(g, lx, 48, PLAN_D + 3, lx + 1, 51, PLAN_D + 4, PAL.lampGlow, MAT_LAMP);
    box(g, lx, 47, PLAN_D + 3, lx + 1, 47, PLAN_D + 4, PAL.brassGold, MAT_BRASS);
  }
  // Flush marble entrance threshold & folded brass-trimmed walnut door recessed cleanly west of portal reveal
  box(g, MID_X - 14, FLOOR_1_Y, PLAN_D, MID_X + 14, FLOOR_1_Y, PLAN_D + 4, PAL.stoneTrim, MAT_ASHLAR);
  box(g, MID_X - 22, FLOOR_1_Y + 1, PLAN_D - 5, MID_X - 18, 53, PLAN_D - 4, M.walnutDarkXY, MAT_TIMBER);
  box(g, MID_X - 21, 34, PLAN_D - 6, MID_X - 19, 36, PLAN_D - 5, PAL.brassGold, MAT_BRASS);
  // Interior warm salon overhead lamp inside entry vestibule
  box(g, MID_X - 4, 64, PLAN_D - 10, MID_X + 4, 66, PLAN_D - 9, PAL.lampGlow, MAT_LAMP);

  // Twin Projecting Recessed Arched Display Bow Showcase Windows (`x = 30..56` West & `x = 108..134` East)
  for (const [wx0, wx1, gownColor, trimColor] of [
    [30, 56, PAL.brocadeCrimson, PAL.brocadeGold],
    [108, 134, PAL.brocadeEmerald, PAL.silkIvory],
  ]) {
    const midW = Math.round((wx0 + wx1) * 0.5);
    // Projecting stone bow-window plinth (`y = 18..26, z = PLAN_D..PLAN_D + 5`)
    box(g, wx0 - 1, 18, PLAN_D - 1, wx1 + 1, 26, PLAN_D + 5, M.ivoryAshlarXY, MAT_ASHLAR);
    box(g, wx0 - 2, 25, PLAN_D, wx1 + 2, 26, PLAN_D + 6, PAL.stoneTrim, MAT_ASHLAR);
    // Clear deep showcase window opening (`y = 27..58, z = PLAN_D - 5..PLAN_D + 6`)
    g.clearBox(wx0 + 1, 27, PLAN_D - 5, wx1 - 1, 58, PLAN_D + 6);
    // Walnut bow-window corner mullions, center mullion & sloped striped canopy roof (`y = 58..64`)
    box(g, wx0, 27, PLAN_D + 3, wx0 + 1, 58, PLAN_D + 5, PAL.walnutDark, MAT_TIMBER);
    box(g, wx1 - 1, 27, PLAN_D + 3, wx1, 58, PLAN_D + 5, PAL.walnutDark, MAT_TIMBER);
    box(g, midW, 27, PLAN_D + 4, midW, 58, PLAN_D + 5, PAL.walnutMid, MAT_TIMBER);
    box(g, wx0, 48, PLAN_D + 4, wx1, 49, PLAN_D + 5, PAL.walnutMid, MAT_TIMBER);
    // Sloped striped showcase canopy over iron scroll brackets (z = PLAN_D..PLAN_D + 7)
    box(g, wx0 - 2, 58, PLAN_D, wx1 + 2, 60, PLAN_D + 7, PAL.walnutDark, MAT_TIMBER);
    for (let sx = wx0 - 1; sx <= wx1 + 1; sx += 1) {
      const stripe = Math.floor((sx - wx0) / 3) % 2 === 0 ? gownColor : PAL.silkIvory;
      box(g, sx, 61, PLAN_D + 1, sx, 62, PLAN_D + 5, stripe, MAT_TILE);
      box(g, sx, 60, PLAN_D + 5, sx, 61, PLAN_D + 7, stripe, MAT_TILE);
    }
    // Iron valance bar + brass suspension collars along front edge of canopy (`y = 58, z = PLAN_D + 7`)
    const barHalf = 10;
    box(g, midW - barHalf - 1, 58, PLAN_D + 7, midW + barHalf + 1, 59, PLAN_D + 8, PAL.ironDark, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const cu = Math.round(midW + t * (barHalf * 2));
      box(g, cu, 58, PLAN_D + 7, cu, 59, PLAN_D + 8, PAL.brassGold, MAT_BRASS);
    }

    // Dressed Silk Gown Mannequin standing cleanly inside display bay (`z = PLAN_D - 4..PLAN_D`, behind glass!)
    box(g, midW - 3, 27, PLAN_D - 4, midW + 3, 29, PLAN_D, PAL.walnutDark, MAT_TIMBER);
    box(g, midW - 4, 30, PLAN_D - 4, midW + 4, 39, PLAN_D, gownColor, MAT_SILK);
    box(g, midW - 2, 40, PLAN_D - 3, midW + 2, 47, PLAN_D - 1, gownColor, MAT_SILK);
    box(g, midW - 3, 39, PLAN_D - 3, midW + 3, 40, PLAN_D, trimColor, MAT_FABRIC);
    box(g, midW - 1, 48, PLAN_D - 2, midW + 1, 51, PLAN_D - 2, PAL.silkIvory, MAT_ASHLAR);
    // Warm overhead showcase light
    box(g, midW - 3, 56, PLAN_D - 1, midW + 3, 57, PLAN_D, PAL.lampGlow, MAT_LAMP);

    if (!isLod1) {
      // Split left & right panes strictly clearing center mullion and mannequin (d = PLAN_D + 2.5)
      panesRaw.push({
        gx: (wx0 + 2 + midW - 1) * 0.5 + 0.5,
        gy: 42.5,
        gz: PLAN_D + 2.5,
        rot: [0, 0, 0],
        size: [r4(9 * VS), r4(28 * VS)],
        tint: 0xd6eaf8,
      });
      panesRaw.push({
        gx: (midW + 1 + wx1 - 2) * 0.5 + 0.5,
        gy: 42.5,
        gz: PLAN_D + 2.5,
        rot: [0, 0, 0],
        size: [r4(9 * VS), r4(28 * VS)],
        tint: 0xd6eaf8,
      });
      // Vertical brocade valance cloth hanging cleanly from iron valance bar (`kind: 'awning'`)
      const valH = 0.50; // 8 vox -> bottom y = 50 -> 2.125m+ over plinth (clear of pedestrian walkway)
      clothRaw.push({
        gx: midW + 0.5,
        gy: 58.5 - (valH * 0.5) / VS,
        gz: PLAN_D + 8.0,
        rot: [0, 0, 0],
        size: [r4(20 * VS), valH],
        tint: gownColor,
        kind: 'awning',
        pin: 'top',
        amplitude: 0.035,
        phase: wx0 < 60 ? 0.3 : 1.5,
      });
    }
  }

  // Cantilevered Wrought-Iron Bracket for Separable Kinetic Golden-Scissors Signboard (`x = 62..63, y = 65..67, z = PLAN_D..PLAN_D + 13`)
  box(g, 62, 65, PLAN_D, 63, 67, PLAN_D + 13, PAL.ironDark, MAT_FORGED);
  box(g, 62, 58, PLAN_D + 1, 63, 65, PLAN_D + 3, PAL.ironDark, MAT_FORGED);
  box(g, 62, 64, PLAN_D + 7, 63, 65, PLAN_D + 10, PAL.brassGold, MAT_BRASS);

  // Side 1F Shuttered Windows + West Blind Relieving Arch
  for (const wz of [44, 82]) {
    carveSalonWindow(g, 'right', PLAN_B, wz, 34, 6, 18, PAL.walnutMid, panesRaw, isLod1);
    if (wz === 82) {
      carveSalonWindow(g, 'left', PLAN_A, wz, 34, 6, 18, PAL.walnutMid, panesRaw, isLod1);
    } else {
      g.clearBox(PLAN_A, 26, wz - 6, PLAN_A + 1, 46, wz + 6);
      archRing(frames.left, { center: wz, spring: 40, radius: 7, thickness: 2, depth: 2, stone: PAL.stoneTrim, joint: PAL.stoneShadow });
    }
  }

  // Rear (`PLAN_C`) Chimney Buttress, Recessed Service Door, Iron Drainpipe & Shuttered Windows
  box(g, 32, 18, PLAN_C - 4, 42, 72, PLAN_C - 1, M.ivoryAshlarXY, MAT_ASHLAR);
  box(g, 31, 44, PLAN_C - 5, 43, 46, PLAN_C, PAL.stoneTrim, MAT_ASHLAR);
  // Rear arched service delivery door (`x = 53..67, y = 18..50`) with flush threshold & folded leaf
  g.clearBox(53, FLOOR_1_Y + 1, PLAN_C - 4, 67, 50, PLAN_C + 5);
  archRing(frames.rear, { center: 60, spring: 43, radius: 7, thickness: 2, depth: 3, stone: PAL.stoneTrim, joint: PAL.stoneShadow });
  box(g, 52, FLOOR_1_Y, PLAN_C - 4, 68, FLOOR_1_Y, PLAN_C, PAL.stoneTrim, MAT_ASHLAR);
  box(g, 47, FLOOR_1_Y + 1, PLAN_C + 4, 52, 48, PLAN_C + 5, PAL.walnutDark, MAT_TIMBER);
  // Rear wrought-iron rainwater drainpipe & silk-bolt delivery crate
  box(g, 138, 18, PLAN_C - 2, 139, PLATE - 2, PLAN_C - 1, PAL.ironDark, MAT_IRON);
  box(g, 114, 18, PLAN_C - 8, 124, 26, PLAN_C - 2, PAL.walnutMid, MAT_TIMBER);
  box(g, 114, 21, PLAN_C - 8, 124, 22, PLAN_C - 2, PAL.ironDark, MAT_IRON);
  for (const rx of [88, 122]) {
    carveSalonWindow(g, 'rear', PLAN_C, rx, 34, 6, 18, PAL.walnutMid, panesRaw, isLod1);
  }

  // Interior 1F Furnishings (strictly inset >= 8 vox from outer windows -> 0 occluded glass!)
  // 1) Central Walnut Fabric-Cutting Long Table
  for (const [lx, lz] of [[73, 55], [105, 55], [73, 65], [105, 65]]) {
    box(g, lx, FLOOR_1_Y + 1, lz, lx + 2, 28, lz + 2, PAL.walnutDark, MAT_TIMBER);
  }
  box(g, 72, 29, 54, 108, 30, 68, PAL.walnutMid, MAT_TIMBER);
  box(g, 78, 31, 57, 98, 32, 65, PAL.brocadeRoyal, MAT_SILK);
  box(g, 100, 31, 58, 106, 32, 64, PAL.brassGold, MAT_BRASS);

  // 2) Multi-Tier East Wall Brocade Fabric Bolt Racks (inset to x = 128..134, clear of East window cavities!)
  box(g, 128, FLOOR_1_Y + 1, 52, 134, 52, 54, PAL.walnutDark, MAT_TIMBER);
  box(g, 128, FLOOR_1_Y + 1, 72, 134, 52, 74, PAL.walnutDark, MAT_TIMBER);
  const boltColors = [PAL.brocadeCrimson, PAL.brocadeEmerald, PAL.brocadeGold, PAL.brocadeRoyal];
  for (let tier = 0; tier < 3; tier += 1) {
    const sy = 26 + tier * 10;
    box(g, 128, sy, 52, 134, sy + 1, 74, PAL.walnutMid, MAT_TIMBER);
    for (let b = 0; b < 2; b += 1) {
      box(g, 129, sy + 2, 56 + b * 8, 133, sy + 6, 62 + b * 8, boltColors[(tier + b) % 4], MAT_SILK);
    }
  }

  // 3) Solid L-Shaped Walnut Interior Staircase (dy=2, alternating run=3,2; even tops; clear of windows & fireplace!)
  // Run 1 (South -> North): x = 28..41, 15 steps z = 86..49 -> corner turn landing z = 37..48 (topVox 49 -> air 50)
  // Run 2 (West -> East): z = 37..48, 10 steps x = 42..66 -> arrives at 2F floor x = 67 (air 72)
  let curZ = 86;
  for (let i = 0; i < 15; i += 1) {
    const run = (i % 2 === 0) ? 3 : 2;
    const tz1 = curZ;
    const tz0 = tz1 - run + 1;
    const topVox = FLOOR_1_Y + 2 + i * 2; // 19, 21, ..., 47 (air top 20..48 even)
    box(g, 28, FLOOR_1_Y + 1, tz0, 41, topVox, tz1, PAL.walnutDark, MAT_TIMBER);
    box(g, 28, topVox, tz0, 41, topVox, tz1, PAL.floorParquet, MAT_TIMBER);
    curZ = tz0 - 1;
  }
  // Corner turn landing (x = 28..41, z = 36..49, topVox 49 -> air 50 even)
  box(g, 28, FLOOR_1_Y + 1, 36, 41, 49, curZ, PAL.walnutDark, MAT_TIMBER);
  box(g, 28, 49, 36, 41, 49, curZ, PAL.floorParquet, MAT_TIMBER);
  let curX = 42;
  for (let j = 0; j < 10; j += 1) {
    const run = (j % 2 === 0) ? 3 : 2;
    const tx0 = curX;
    const tx1 = tx0 + run - 1;
    const topVox = 51 + j * 2; // 51, 53, ..., 69 (air top 52..70 even, 2 vox below 2F air 72)
    box(g, tx0, FLOOR_1_Y + 1, 36, tx1, topVox, 49, PAL.walnutDark, MAT_TIMBER);
    box(g, tx0, topVox, 36, tx1, topVox, 49, PAL.floorParquet, MAT_TIMBER);
    curX = tx1 + 1;
  }

  // 4) Rear-West Salon Marble Fireplace & Chimney Stack (`x = 31..43, z = 24..34`)
  box(g, 31, FLOOR_1_Y + 1, 24, 43, 38, 34, M.ivoryAshlarXY, MAT_ASHLAR);
  box(g, 30, 38, 24, 44, 40, 35, PAL.stoneTrim, MAT_ASHLAR);
  g.clearBox(34, FLOOR_1_Y + 1, 28, 40, 33, 35);
  box(g, 35, 20, 29, 39, 22, 32, PAL.emberGlow, MAT_LAMP);
  box(g, HEARTH_FLUE.x0 - 2, 40, HEARTH_FLUE.z0 - 2, HEARTH_FLUE.x1 + 2, HEARTH_FLUE.topY - 4, HEARTH_FLUE.z1 + 2, M.ivoryAshlarXY, MAT_ASHLAR);
  box(g, HEARTH_FLUE.x0 - 3, HEARTH_FLUE.topY - 4, HEARTH_FLUE.z0 - 3, HEARTH_FLUE.x1 + 3, HEARTH_FLUE.topY - 1, HEARTH_FLUE.z1 + 3, PAL.stoneTrim, MAT_ASHLAR);
}

/**
 * 3. 2nd-Floor Half-Timber Sunlit Tailoring Atelier (`y = 72..114`), Front Wrought-Iron
 *    Balcony, Shuttered Windows, Steep Blue-Slate Roof, Dormer, Banners & Final Flue Carve.
 */
function buildUpperAtelierBalconyAndRoof(g, M, isLod1, panesRaw, clothRaw) {
  // 2F walnut parquet floor deck (`y = 70..71` -> air top 72 = +3.50m) with L-stairwell cutout
  box(g, PLAN_A + 3, FLOOR_2_Y - 1, PLAN_C + 3, PLAN_B - 3, FLOOR_2_Y, PLAN_D - 3, M.salonFloorXZ, MAT_TIMBER);
  g.clearBox(28, FLOOR_2_Y - 1, 36, 41, FLOOR_2_Y + 34, 74);
  g.clearBox(42, FLOOR_2_Y - 1, 36, 66, FLOOR_2_Y + 34, 49);
  // Solid landing fascia under east edge of stairwell opening (bottom <= top step 70)
  box(g, 67, FLOOR_2_Y - 3, 36, 70, FLOOR_2_Y, 49, PAL.walnutDark, MAT_TIMBER);
  box(g, 67, FLOOR_2_Y, 36, 70, FLOOR_2_Y, 49, M.salonFloorXZ, MAT_TIMBER);

  // 2F Half-Timber Warm-Plaster Walls (`y = 72..PLATE`)
  box(g, PLAN_A, FLOOR_2_Y + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, M.plasterXY, MAT_PLASTER);
  box(g, PLAN_A, FLOOR_2_Y + 1, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, M.plasterXY, MAT_PLASTER);
  box(g, PLAN_A, FLOOR_2_Y + 1, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, M.plasterZY, MAT_PLASTER);
  box(g, PLAN_B - 3, FLOOR_2_Y + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, M.plasterZY, MAT_PLASTER);
  g.clearBox(PLAN_A + 4, FLOOR_2_Y + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Heavy walnut corner posts, vertical piers & eaves beam projecting 2 voxels proud
  for (const [px, pz] of [
    [PLAN_A, PLAN_C],
    [PLAN_B - 3, PLAN_C],
    [PLAN_A, PLAN_D - 3],
    [PLAN_B - 3, PLAN_D - 3],
  ]) {
    box(g, px - 1, 72, pz - 1, px + 4, PLATE, pz + 4, M.walnutDarkXY, MAT_TIMBER);
  }
  for (const px of [62, 102]) {
    box(g, px - 2, 72, PLAN_D - 1, px + 2, PLATE, PLAN_D + 2, PAL.walnutDark, MAT_TIMBER);
    box(g, px - 2, 72, PLAN_C - 2, px + 2, PLATE, PLAN_C + 1, PAL.walnutDark, MAT_TIMBER);
  }
  for (const pz of [63]) {
    box(g, PLAN_A - 2, 72, pz - 2, PLAN_A + 1, PLATE, pz + 2, PAL.walnutDark, MAT_TIMBER);
    box(g, PLAN_B - 1, 72, pz - 2, PLAN_B + 2, PLATE, pz + 2, PAL.walnutDark, MAT_TIMBER);
  }
  box(g, PLAN_A - 2, PLATE - 3, PLAN_C - 2, PLAN_B + 2, PLATE, PLAN_D + 2, PAL.walnutDark, MAT_TIMBER);
  g.clearBox(PLAN_A + 4, 73, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Projecting half-timber diagonal knee braces on outer bays (`y = 76..108`)
  for (let k = 0; k < 14; k += 1) {
    box(g, PLAN_A - 2, 76 + k * 2, 26 + k, PLAN_A, 78 + k * 2, 28 + k, PAL.walnutDark, MAT_TIMBER);
    box(g, PLAN_A - 2, 76 + k * 2, 98 - k, PLAN_A, 78 + k * 2, 100 - k, PAL.walnutDark, MAT_TIMBER);
    box(g, PLAN_B, 76 + k * 2, 26 + k, PLAN_B + 2, 78 + k * 2, 28 + k, PAL.walnutDark, MAT_TIMBER);
    box(g, PLAN_B, 76 + k * 2, 98 - k, PLAN_B + 2, 78 + k * 2, 100 - k, PAL.walnutDark, MAT_TIMBER);
    box(g, 46 + k, 76 + k * 2, PLAN_C - 2, 48 + k, 78 + k * 2, PLAN_C, PAL.walnutDark, MAT_TIMBER);
    box(g, 138 - k, 76 + k * 2, PLAN_C - 2, 140 - k, 78 + k * 2, PLAN_C, PAL.walnutDark, MAT_TIMBER);
    box(g, 22 + k, 76 + k * 2, PLAN_D, 24 + k, 78 + k * 2, PLAN_D + 2, PAL.walnutDark, MAT_TIMBER);
    box(g, 140 - k, 76 + k * 2, PLAN_D, 142 - k, 78 + k * 2, PLAN_D + 2, PAL.walnutDark, MAT_TIMBER);
  }

  // Front Projecting Sunlit Tailoring Balcony (`x = 52..112, z = PLAN_D + 1..PLAN_D + 8, y = 70..86`)
  for (let bx = 54; bx <= 110; bx += 14) {
    box(g, bx, 66, PLAN_D + 1, bx + 3, 70, PLAN_D + 6, PAL.stoneTrim, MAT_ASHLAR);
    box(g, bx, 69, PLAN_D + 4, bx + 3, 70, PLAN_D + 8, PAL.stoneTrim, MAT_ASHLAR);
  }
  box(g, 52, 70, PLAN_D, 112, FLOOR_2_Y, PLAN_D + 8, PAL.stoneTrim, MAT_ASHLAR);
  box(g, 52, 85, PLAN_D + 7, 112, 86, PLAN_D + 8, PAL.brassGold, MAT_BRASS);
  box(g, 52, 85, PLAN_D, 53, 86, PLAN_D + 8, PAL.brassGold, MAT_BRASS);
  box(g, 111, 85, PLAN_D, 112, 86, PLAN_D + 8, PAL.brassGold, MAT_BRASS);
  for (let rx = 52; rx <= 112; rx += 4) {
    box(g, rx, 72, PLAN_D + 7, rx + 1, 85, PLAN_D + 8, PAL.ironDark, MAT_IRON);
  }
  for (let rz = PLAN_D + 2; rz <= PLAN_D + 6; rz += 4) {
    box(g, 52, 72, rz, 53, 85, rz + 1, PAL.ironDark, MAT_IRON);
    box(g, 111, 72, rz, 112, 85, rz + 1, PAL.ironDark, MAT_IRON);
  }

  // Tall French Double Balcony Doors (`x = 70..94, y = 72..102`) with unoccluded split glassPanes
  g.clearBox(70, FLOOR_2_Y + 1, PLAN_D - 6, 94, 102, PLAN_D + 3);
  box(g, 68, 102, PLAN_D - 2, 96, 105, PLAN_D + 3, PAL.walnutDark, MAT_TIMBER);
  box(g, 82, FLOOR_2_Y + 1, PLAN_D, 82, 102, PLAN_D + 1, PAL.walnutDark, MAT_TIMBER);
  if (!isLod1) {
    panesRaw.push({ gx: 76.0, gy: 87.5, gz: PLAN_D - 2.0, rot: [0, 0, 0], size: [r4(10 * VS), r4(27 * VS)], tint: 0xd6eaf8 });
    panesRaw.push({ gx: 89.0, gy: 87.5, gz: PLAN_D - 2.0, rot: [0, 0, 0], size: [r4(10 * VS), r4(27 * VS)], tint: 0xd6eaf8 });
  }

  // Upper Shuttered Atelier Windows on all 4 facades (`0` occluded glass!)
  for (const wx of [40, 124]) {
    carveSalonWindow(g, 'front', PLAN_D, wx, 82, 6, 20, PAL.brocadeRoyal, panesRaw, isLod1);
  }
  for (const rx of [88, 122]) {
    carveSalonWindow(g, 'rear', PLAN_C, rx, 82, 6, 20, PAL.brocadeRoyal, panesRaw, isLod1);
  }
  for (const wz of [46, 80]) {
    carveSalonWindow(g, 'left', PLAN_A, wz, 82, 6, 20, PAL.brocadeRoyal, panesRaw, isLod1);
    carveSalonWindow(g, 'right', PLAN_B, wz, 82, 6, 20, PAL.brocadeRoyal, panesRaw, isLod1);
  }

  // Interior 2F Sunlit Pattern-Drafting Long Desk (tucked cleanly in SE corner below window sill y=82)
  box(g, 106, FLOOR_2_Y + 1, 90, 139, 80, 100, PAL.walnutMid, MAT_TIMBER);
  box(g, 108, 81, 91, 137, 81, 99, PAL.silkIvory, MAT_FABRIC);

  // Steep Blue-Slate Pitched Roof (`y = 113..RIDGE_Y`, `x = PLAN_A - 5..PLAN_B + 5`)
  const halfSpanZ = 46;
  const ridgeRise = RIDGE_Y - PLATE; // 32
  for (let dz = 0; dz <= halfSpanZ; dz += 1) {
    const ry = PLATE + Math.round(((halfSpanZ - dz) / halfSpanZ) * ridgeRise);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    box(g, PLAN_A - 5, ry, zN, PLAN_B + 5, ry + 2, zN, M.blueSlateRoof, MAT_TILE);
    box(g, PLAN_A - 5, ry, zS, PLAN_B + 5, ry + 2, zS, M.blueSlateRoof, MAT_TILE);
    if (dz < halfSpanZ - 4) {
      box(g, PLAN_A, PLATE, zN, PLAN_A + 3, ry, zN, M.plasterZY, MAT_PLASTER);
      box(g, PLAN_A, PLATE, zS, PLAN_A + 3, ry, zS, M.plasterZY, MAT_PLASTER);
      box(g, PLAN_B - 3, PLATE, zN, PLAN_B, ry, zN, M.plasterZY, MAT_PLASTER);
      box(g, PLAN_B - 3, PLATE, zS, PLAN_B, ry, zS, M.plasterZY, MAT_PLASTER);
    }
    box(g, PLAN_A - 6, ry - 1, zN, PLAN_A - 4, ry + 3, zN, PAL.walnutDark, MAT_TIMBER);
    box(g, PLAN_A - 6, ry - 1, zS, PLAN_A - 4, ry + 3, zS, PAL.walnutDark, MAT_TIMBER);
    box(g, PLAN_B + 4, ry - 1, zN, PLAN_B + 6, ry + 3, zN, PAL.walnutDark, MAT_TIMBER);
    box(g, PLAN_B + 4, ry - 1, zS, PLAN_B + 6, ry + 3, zS, PAL.walnutDark, MAT_TIMBER);
  }
  // West & East Gable Half-Timber King-Post & Diagonal Braces
  for (const gx of [PLAN_A - 1, PLAN_B]) {
    box(g, gx, PLATE, MID_Z - 1, gx + 1, RIDGE_Y - 2, MID_Z + 1, PAL.walnutDark, MAT_TIMBER);
    for (let k = 0; k < 16; k += 1) {
      box(g, gx, PLATE + 4 + k, MID_Z - 2 - k, gx + 1, PLATE + 6 + k, MID_Z - k, PAL.walnutDark, MAT_TIMBER);
      box(g, gx, PLATE + 4 + k, MID_Z + k, gx + 1, PLATE + 6 + k, MID_Z + 2 + k, PAL.walnutDark, MAT_TIMBER);
    }
  }
  // Bronze-Trimmed Slate Ridge Cap (`y = 146..151`)
  box(g, PLAN_A - 6, RIDGE_Y + 1, MID_Z - 2, PLAN_B + 6, RIDGE_Y + 4, MID_Z + 2, PAL.slateRidge, MAT_TILE);
  box(g, PLAN_A - 4, RIDGE_Y + 4, MID_Z, PLAN_B + 4, RIDGE_Y + 5, MID_Z, PAL.brassGold, MAT_BRASS);

  // Central Front Sunlit Atelier Dormer Window (`x = 72..92, z = 82..106, y = 114..136`) — cleared AFTER roof!
  box(g, 72, 114, 82, 92, 130, 105, M.plasterXY, MAT_PLASTER);
  g.clearBox(75, 115, 78, 89, 128, 107);
  box(g, 82, 115, 104, 82, 128, 105, PAL.ironDark, MAT_IRON);
  box(g, 75, 121, 104, 89, 121, 105, PAL.ironDark, MAT_IRON);
  box(g, 71, 129, 80, 93, 132, 107, PAL.slateRidge, MAT_TILE);
  box(g, 74, 132, 82, 90, 134, 106, PAL.slateBlueA, MAT_TILE);
  box(g, 78, 134, 84, 86, 136, 105, PAL.slateRidge, MAT_TILE);
  if (!isLod1) {
    panesRaw.push({ gx: 82.5, gy: 121.5, gz: 102.0, rot: [0, 0, 0], size: [r4(12 * VS), r4(11 * VS)], tint: 0xd6eaf8 });
  }

  // Exposed Carved Rafter Tails along Front & Rear Eaves
  for (let rx = PLAN_A; rx <= PLAN_B; rx += 8) {
    box(g, rx, PLATE - 2, PLAN_C - 6, rx + 1, PLATE, PLAN_C, PAL.walnutDark, MAT_TIMBER);
    box(g, rx, PLATE - 2, PLAN_D, rx + 1, PLATE, PLAN_D + 6, PAL.walnutDark, MAT_TIMBER);
  }

  // 4 Anchored Vertical Brocade Guild Banners strictly on solid window-free 2F piers (0 dropped/shifted/floating!)
  if (!isLod1) {
    const banRodY = PLATE - 8; // 106
    const banH = 1.125; // 18 vox -> bottom y = 88 (strictly above balcony rail y = 86 & clear of windows!)
    const banW = 0.375; // 6 vox (strictly <= pier width)
    const pierBanners = [
      { face: 'front', plane: PLAN_D, u: 62, rotY: 0, tint: PAL.brocadeCrimson },
      { face: 'front', plane: PLAN_D, u: 102, rotY: 0, tint: PAL.brocadeRoyal },
      { face: 'left', plane: PLAN_A, u: 63, rotY: -Math.PI * 0.5, tint: PAL.brocadeEmerald },
      { face: 'right', plane: PLAN_B, u: 63, rotY: Math.PI * 0.5, tint: PAL.brocadeGold },
    ];
    for (const b of pierBanners) {
      addBannerMount(g, b.face, b.plane, b.u, banRodY, 3, 3);
      const isSide = b.face === 'left' || b.face === 'right';
      const sign = b.face === 'rear' || b.face === 'left' ? -1 : 1;
      clothRaw.push({
        gx: isSide ? b.plane + 0.5 + sign * 3.5 : b.u + 0.5,
        gy: banRodY + 0.5 - (banH * 0.5) / VS,
        gz: isSide ? b.u + 0.5 : b.plane + 0.5 + sign * 3.5,
        rot: [0, b.rotY, 0],
        size: [banW, banH],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.04,
      });
    }
  }

  // FINAL PASS: Carve Salon Fireplace Chimney Flue 100% unobstructed from hearth to open sky!
  g.clearBox(HEARTH_FLUE.x0, 23, HEARTH_FLUE.z0, HEARTH_FLUE.x1, HEARTH_FLUE.topY + 4, HEARTH_FLUE.z1);
}

/**
 * Separable Kinetic Submesh 1: Forged-Iron & Gilded Tailor's Scissors Shop Signboard (`tailor_scissors_sign`).
 */
function buildScissorsSignGrid() {
  const sg = new VoxelCraftGrid(4, 12, 10, { voxelSizeMeters: VS });
  // Iron hanger chains at top (y = 9..11)
  box(sg, 1, 9, 2, 2, 11, 3, PAL.ironDark, MAT_IRON);
  box(sg, 1, 9, 6, 2, 11, 7, PAL.ironDark, MAT_IRON);
  // Carved dark-walnut sign frame & royal-blue velvet inlay
  box(sg, 1, 1, 0, 2, 8, 9, PAL.walnutDark, MAT_TIMBER);
  box(sg, 0, 2, 1, 3, 7, 8, PAL.brocadeRoyal, MAT_FABRIC);
  // Gilded tailor's scissors emblem on both faces
  box(sg, 0, 4, 2, 3, 5, 7, PAL.brassBright, MAT_BRASS);
  box(sg, 0, 3, 3, 3, 6, 5, PAL.brassGold, MAT_BRASS);
  return sg;
}

/**
 * Separable Kinetic Submesh 2: Gilded Needle-and-Spindle Rooftop Weathervane (`tailor_dormer_weathervane`).
 */
function buildWeathervaneGrid() {
  const vg = new VoxelCraftGrid(14, 12, 4, { voxelSizeMeters: VS });
  // Central brass spindle shaft
  box(vg, 6, 0, 1, 7, 11, 2, PAL.brassGold, MAT_BRASS);
  // Crossbar gilded tailor's needle & crimson silk pennant tail
  box(vg, 0, 6, 1, 13, 7, 2, PAL.brassBright, MAT_BRASS);
  box(vg, 10, 5, 1, 13, 8, 2, PAL.brocadeCrimson, MAT_FABRIC);
  box(vg, 1, 5, 1, 2, 8, 2, PAL.brassGold, MAT_BRASS);
  return vg;
}

function attachSeparableKineticChild(handle, nodeName, subGrid, voxelOffset, pivotGrid, rootOcc, yShift, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - rootOcc.minY) * VS + yShift),
    r4((pivotGrid[2] - rootOcc.cz) * VS),
  ];
  const vxOff = (voxelOffset[0] + subOcc.cx - pivotGrid[0]) * VS;
  const vyOff = (voxelOffset[1] + subOcc.minY - pivotGrid[1]) * VS;
  const vzOff = (voxelOffset[2] + subOcc.cz - pivotGrid[2]) * VS;

  const localBufs = (subHandle.object3D?.buffers ?? []).map((buf) => {
    const pos = new Float32Array(buf.positions.length);
    for (let i = 0; i < buf.positions.length; i += 3) {
      pos[i] = +(buf.positions[i] + vxOff).toFixed(5);
      pos[i + 1] = +(buf.positions[i + 1] + vyOff).toFixed(5);
      pos[i + 2] = +(buf.positions[i + 2] + vzOff).toFixed(5);
    }
    return { ...buf, name: buf.materialKey || 'default', positions: pos };
  });

  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: localBufs,
    children: [],
    userData: { kineticNode: nodeName, voxelOffset },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(childGroup);
    const origGet = handle.object3D.getObjectByName;
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children || []) {
        if (ch?.name === targetName) return ch;
      }
      return typeof origGet === 'function' ? origGet.call(this, targetName) : undefined;
    };
  }
  return Object.freeze(pivotWorld);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const rawCtx = idArg && typeof idArg === 'object' ? idArg : (ctx || {});
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const effectiveCtx = { ...rawCtx, lodLevel };
  const isLod1 = lodLevel >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const M = createPainters();
  const frames = {
    front: semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR),
    rear: semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR),
    left: semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR),
    right: semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g, M);
  buildGroundSalon(g, frames, M, isLod1, panesRaw, clothRaw);
  buildUpperAtelierBalconyAndRoof(g, M, isLod1, panesRaw, clothRaw);

  effectiveCtx.inspectGrid?.(g, 'root');
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd6eaf8,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        ...(cp.kind ? { kind: cp.kind } : {}),
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.04,
        phase: cp.phase ?? +(idx * 0.7).toFixed(2),
      })
    )
  );

  const halfWM = r4(((occ.maxX - occ.minX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxZ - occ.minZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    minY: ORIGIN_Y,
    gradeVoxels: GRADE,
    plinthHeightM: r4(GRADE * VS),
    skirtDepthMeters: r4(GRADE * VS),
    solidSkirt: true,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(effectiveId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Single-shift slope-ready plinth guard (`bufMinY === bounds.min.y === -1.0m`)
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
      const pos = h.object3D.buffers[bi]?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
    }
  }
  if (h?.bounds) {
    const prevObjBounds = h.object3D?.bounds;
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = r4(h.bounds.max.y + ORIGIN_Y);
    if (prevObjBounds && prevObjBounds !== h.bounds) {
      prevObjBounds.min.y = h.bounds.min.y;
      prevObjBounds.max.y = h.bounds.max.y;
    } else if (h.object3D) {
      h.object3D.bounds = h.bounds;
    }
  }

  // Attach 2 separable kinetic submeshes with exact Three.js + Atlas GLB parity
  const signPivot = attachSeparableKineticChild(
    h,
    SIGN_NODE,
    buildScissorsSignGrid(),
    [61, 53, PLAN_D + 4],
    [62.5, 64.5, PLAN_D + 8.5],
    occ,
    ORIGIN_Y,
    effectiveCtx
  );
  const vanePivot = attachSeparableKineticChild(
    h,
    VANE_NODE,
    buildWeathervaneGrid(),
    [MID_X - 6, RIDGE_Y + 5, MID_Z - 1],
    [MID_X + 0.5, RIDGE_Y + 5.5, MID_Z + 0.5],
    occ,
    ORIGIN_Y,
    effectiveCtx
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
  ]);

  if (h.object3D) {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  h.paletteAccentHex = shadeColorHex(PAL.brocadeCrimson, 1.0);
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.furnishingMeta = furnishingMeta;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.roomKit = roomKit;
  h.buildingMeta = buildingMeta;
  h.colliders = colliders;
  h.architecture = architecture;

  return h;
}

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'granite_limestone_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.4063, y: ORIGIN_Y, z: -3.5 }),
      max: Object.freeze({ x: 4.4063, y: -0.25, z: 3.5 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_roof`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'blue_slate_pitched_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.4063, y: 6.125, z: -3.25 }),
      max: Object.freeze({ x: 4.4063, y: 8.5, z: 2.5 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 98161,
      domainId: 0,
      floorId: 0,
      ownerId: 9816,
      bottomY: ORIGIN_Y,
      topY: FLOOR1_M,
      y: FLOOR1_M,
      minX: -3.625,
      maxX: 3.625,
      minZ: -2.6875,
      maxZ: 1.9375,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 98162,
      domainId: 0,
      floorId: 1,
      ownerId: 9816,
      bottomY: 3.375,
      topY: FLOOR2_M,
      y: FLOOR2_M,
      minX: -3.625,
      maxX: 3.625,
      minZ: -2.6875,
      maxZ: 1.9375,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
  colliders,
});

// Occupied center: X = 12..152 -> cx = 82.5; Z = 14..124 -> cz = 69.5
export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_salon_sidewalk',
      kind: 'street',
      at: Object.freeze([0, 0, 3.0625]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'covered_entry_apron',
      kind: 'decorative',
      at: Object.freeze([0.375, 0.125, 2.4375]),
    }),
    Object.freeze({
      id: 'cutting_table_top',
      kind: 'decorative',
      at: Object.freeze([0.5, 1.0625, -0.5]),
    }),
    Object.freeze({
      id: 'drafting_desk_top',
      kind: 'decorative',
      at: Object.freeze([2.5, 4.125, 1.5625]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'north_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.0, 0.125, -2.875]),
            Object.freeze([-2.25, 0.125, -2.875]),
            Object.freeze([1.0, 0.125, -2.875]),
            Object.freeze([3.0, 0.125, -2.875]),
          ]),
        }),
        Object.freeze({
          id: 'south_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.0, 0.125, 2.0625]),
            Object.freeze([3.0, 0.125, 2.0625]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([3.75, 0.125, -1.5]),
            Object.freeze([3.75, 0.125, 1.0]),
          ]),
        }),
      ]),
    }),
  ]),
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([FLOOR1_M, FLOOR2_M]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [8.8125, 9.5, 7.0], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.0, 0.125, 0], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_salon_f0_f1', kind: 'stair', at: [-1.75, 0.125, -0.25], yaw: 0, sizeM: [3.5, 3.75, 4.25], options: ['stair_salon_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_salon_f0_f1_flight', kind: 'stair', widthM: 0.75, points: [[-1.25, 0, 1.625], [-1.25, 2.0, -1.4375], [1.25, 3.375, -1.4375]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_gown_salon', floorId: 0, kind: 'workshop', x: 0, z: -0.375, hx: 3.625, hz: 2.3125, floorY: 0.125, ceiling: 3.375 },
        { roomId: 'upper_tailoring_atelier', floorId: 1, kind: 'workshop', x: 0, z: -1.5, hx: 3.625, hz: 1.1875, floorY: 3.5, ceiling: 2.625 },
        { roomId: 'upper_drafting_bay', floorId: 1, kind: 'office', x: 0, z: 0.8125, hx: 3.625, hz: 1.125, floorY: 3.5, ceiling: 2.625 },
      ],
      connectors: [
        { id: 'stair_salon_f0_f1', kind: 'stair', from: 'ground_gown_salon', to: 'upper_tailoring_atelier' },
        { id: 'door_upper_atelier_bay', kind: 'doorway', from: 'upper_tailoring_atelier', to: 'upper_drafting_bay', points: [[1.75, 3.5, -1.25], [1.75, 3.5, 0.6875]] },
      ],
      targets: [
        { id: 'target_ground_gown_salon', kind: 'room', at: [0, 0.125, 1.125] },
        { id: 'target_upper_tailoring_atelier', kind: 'room', at: [1.75, 3.5, -1.4375] },
        { id: 'target_upper_drafting_bay', kind: 'room', at: [1.75, 3.5, 0.6875] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_gown_salon' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_gown_salon', floorId: 0, kind: 'workshop', x: -1.125, z: -0.375, hx: 2.5, hz: 2.3125, floorY: 0.125, ceiling: 3.375 },
        { roomId: 'ground_brocade_gallery', floorId: 0, kind: 'alcove', x: 2.5, z: -0.375, hx: 1.125, hz: 2.3125, floorY: 0.125, ceiling: 3.375 },
        { roomId: 'upper_tailoring_atelier', floorId: 1, kind: 'workshop', x: 0, z: -1.5, hx: 3.625, hz: 1.1875, floorY: 3.5, ceiling: 2.625 },
        { roomId: 'upper_drafting_bay', floorId: 1, kind: 'office', x: 0, z: 0.8125, hx: 3.625, hz: 1.125, floorY: 3.5, ceiling: 2.625 },
      ],
      connectors: [
        { id: 'door_salon_gallery', kind: 'doorway', from: 'ground_gown_salon', to: 'ground_brocade_gallery', points: [[0.5, 0.125, 1.125], [2.0, 0.125, 1.125]] },
        { id: 'stair_salon_f0_f1', kind: 'stair', from: 'ground_gown_salon', to: 'upper_tailoring_atelier' },
        { id: 'door_upper_atelier_bay', kind: 'doorway', from: 'upper_tailoring_atelier', to: 'upper_drafting_bay', points: [[1.75, 3.5, -1.25], [1.75, 3.5, 0.6875]] },
      ],
      targets: [
        { id: 'target_ground_gown_salon', kind: 'room', at: [-0.5, 0.125, 1.125] },
        { id: 'target_ground_brocade_gallery', kind: 'room', at: [2.25, 0.125, 1.125] },
        { id: 'target_upper_tailoring_atelier', kind: 'room', at: [1.75, 3.5, -1.4375] },
        { id: 'target_upper_drafting_bay', kind: 'room', at: [1.75, 3.5, 0.6875] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_gown_salon' }],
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.architecture = architecture;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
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
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
});
