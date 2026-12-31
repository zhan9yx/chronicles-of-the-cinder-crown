/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la22_shop_chord_lute_atelier.js
 * Unified Single Gold Version (Batch L2-Arch #49) — Resonant Lute Atelier:
 * `c8_shop_chord_lute_atelier` (琴弦鲁特琴乐器工坊 / Resonant Lute Atelier).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `glaze`, `silk`, `fabric`, `iron`,
 *   `forged_metal`, `brass`, `endgrain`, `emissive_lamp`).
 * - Classical two-story walnut-and-ashlar luthier workshop with slope-ready 1.00m solid ashlar
 *   plinth (`GRADE = 16`, `ORIGIN_Y = -1.00m` with single-shift guard), twin bow-front display
 *   windows showcasing sculpted pearwood lutes & gilded concert harp, 2F acoustic audition balcony
 *   crowned by a barrel-vaulted verdigris-teal resonance canopy eave, West tonewood-drying kiln
 *   with TRUE continuous hollow chimney flue (+9.75m), rear spruce tonewood rack lean-to, steep
 *   verdigris-teal glazed roof with pure vertical course parity (`Math.floor(y / 3) % 2`), and 4
 *   grounded skylight dormers carved strictly after roof assembly.
 * - 4 separable compact canonical `VoxelCraftGrid` kinetic submeshes (`lute_atelier_door_leaf`,
 *   `lute_shop_signboard`, `lute_drying_rack_frame`, `lute_strings_chest`) with exact integer
 *   voxel offsets forwarded to `ctx.inspectGrid` and single `root` inspectGrid capture.
 * - Zero occluded glass across all 19 bow/tall/dormer windows (`+0.5 + sign * d`, sills extended
 *   inward to `d = -5` for 6-connected `emissive_lamp` backings, interior walnut stair inset >= 12 vox),
 *   zero floating/dropped/shifted/declipped cloth across 3 solid-pier banners + 3 awning valances
 *   (`<= 0xf0` RGB, `1x1x1` brass collars, awning clearance >= 2.50m).
 * - Reconciled 6-socket / 6-port union (`la22 + p3b`, `storageProfile` slots: 16), `roomKit`,
 *   and frozen 10-field `frontageSpec` on all 5 required sites (never attached to `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c8_shop_chord_lute_atelier';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 1.00m solid grounded ashlar plinth -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_GLAZE = 'glaze';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_ENDGRAIN = 'endgrain';
const MAT_LAMP = 'emissive_lamp';

const DOOR_LEAF_NODE = 'lute_atelier_door_leaf';
const SIGNBOARD_NODE = 'lute_shop_signboard';
const DRYING_RACK_NODE = 'lute_drying_rack_frame';
const STRINGS_CHEST_NODE = 'lute_strings_chest';

const DIM_X = 204;
const DIM_Y = 182;
const DIM_Z = 178;

const PLAN_A = 28; // West wall (x = 12..27 reserved for tonewood kiln & chimney stack)
const PLAN_B = 172; // East wall (144 vox = 9.0m wide)
const PLAN_C = 24; // North rear wall
const PLAN_D = 140; // South front wall (116 vox = 7.25m deep)
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 100
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 82

const TREADS = 25;
const STAIR_RISE = 2;
const STAIR_WIDTH = 14;
const FLOOR2_Y = 67; // top surface 68 -> +3.25m (even for exact LOD0/LOD1 parity)
const PLATE = 114; // +6.125m
const ROOF_RISE = 38;
const CHIMNEY_TOP_Y = 172; // +9.75m

const UPPER_METERS = +((FLOOR2_Y + 1 - GRADE) * VS).toFixed(4); // 3.25m
const STORY2_METERS = +((PLATE - (FLOOR2_Y + 1)) * VS).toFixed(4); // 2.875m

const DOOR_HALF = 14; // 28 vox = 1.75m clear width
const DOOR_H = 40; // 40 vox = 2.50m clear height

const BAL_X0 = PLAN_MID - 24; // 76
const BAL_X1 = PLAN_MID + 24; // 124
const BAL_Z1 = PLAN_D + 19; // 159

const SIGN_X = BAL_X1 + 2; // 126
const SIGN_Y = GRADE + 41; // 57
const SIGN_Z = BAL_Z1; // 159

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center (recomputed dynamically after sculpt; X=12..183 -> 98.0, Z=14..170 -> 92.5)
const NOM_CX = 98.0;
const NOM_CZ = 92.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = 0;
const F2_M = UPPER_METERS; // +3.25m

const PAL = Object.freeze({
  plinthDark: 0x48413c,
  plinthMid: 0x615851,
  stoneMain: 0x80756b,
  stoneTrim: 0xa69b8f,
  chimneySoot: 0x35312e,
  kilnBrick: 0x995338,
  kilnBrickAlt: 0x7e422c,
  plasterBase: 0xebdcca,
  plasterWarm: 0xdccbb7,
  walnutDark: 0x52341e,
  walnutMid: 0x704829,
  spruceGold: 0xbf9565,
  pearwood: 0xb55e36,
  parquetDark: 0x967147,
  endgrain: 0xd4aa72,
  roofTeal: 0x425e5c,
  roofDark: 0x2c4240,
  roofLight: 0x537572,
  shutterTeal: 0x3b6e66, // RGB <= 0xf0
  awningCream: 0xe6dac0, // RGB <= 0xf0
  crimsonVelvet: 0x963232, // RGB <= 0xf0
  bannerGold: 0xd8a842, // RGB <= 0xf0
  ironDark: 0x2c2927,
  ironMid: 0x47423f,
  brassGold: 0xe0ad48,
  copperSteam: 0xbf7242,
  amberGlow: 0xffcc57,
  hearthEmber: 0xe86c2c,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.75,
  depthM: 9.8125,
  storeyHeightsM: Object.freeze([UPPER_METERS, STORY2_METERS]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'twin_bow_instrument_showcase_windows_and_vaulted_audition_balcony',
      planeCoordM: 4.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.75,
      flushFace: false,
      cornerType: 'ashlar_and_walnut_half_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'covered_spruce_tonewood_seasoning_rack_and_yard_door',
      planeCoordM: -4.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.75,
      flushFace: false,
      cornerType: 'stepped_ashlar_buttresses',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_tonewood_drying_kiln_and_stone_chimney_stack',
      planeCoordM: -5.375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'kiln_chimney_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_bow_lute_display_window_and_acoustic_gable_medallion',
      planeCoordM: 5.375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'stepped_ashlar_buttresses',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_atelier_door',
      portId: 'atelier_front_door',
      role: 'south_atelier_showroom_portal',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(DOOR_HALF * 2 * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_shop_chord_lute_atelier',
      minX: -5.375,
      maxX: 5.375,
      minZ: -4.9063,
      maxZ: 4.9063,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'grounded_umber_ashlar_luthier_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'atelier_umber_ashlar_ground_story_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'atelier_ivory_plaster_walnut_loft_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([F2_M, nomY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_lute_atelier_signboard',
      kind: 'cantilevered_gilded_lute_signboard',
      at: Object.freeze([nomX(SIGN_X + 9.5), nomY(SIGN_Y), nomZ(SIGN_Z + 0.5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: nomY(SIGN_Y - 16),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'shop_chord_lute_atelier',
  name: '琴弦鲁特琴乐器工坊',
  nameEn: 'Resonant Lute Atelier',
  category: 'building',
  buildingRole: 'premises_lute_atelier',
  premisesCategory: 'street_general_shop',
  tier: 1,
  stories: 2,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([180, 174, 158]),
  voxelSize: VS,
  voxelSizeMeters: VS,
  minY: ORIGIN_Y,
  doorW: r4(DOOR_HALF * 2 * VS),
  doorH: r4(DOOR_H * VS),
  chimneyFlue: Object.freeze({
    continuousHollowFlue: true,
    hearthOpeningFloorY: 0.125,
    chimneyCrownY: 9.75,
  }),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'lute_showroom_and_workbench_1f',
    'acoustic_audition_loft_2f',
    'front_audition_balcony_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: r4(DOOR_HALF * 2 * VS),
    height: r4(DOOR_H * VS),
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 8) * VS),
    r4((PLAN_D - PLAN_C - 8) * VS),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_LEAF_NODE,
    node: DOOR_LEAF_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(PLAN_MID - DOOR_HALF + 1.5), F1_M, nomZ(PLAN_D - 3.5)]),
    bounds: Object.freeze({
      min: Object.freeze([nomX(PLAN_MID - DOOR_HALF), nomY(GRADE + 1), nomZ(PLAN_D - 16)]),
      max: Object.freeze([nomX(PLAN_MID - DOOR_HALF + 3), nomY(GRADE + 39), nomZ(PLAN_D - 3)]),
    }),
    amplitude: 1.48,
    speed: 1.55,
    description: '南主门西侧胡桃木镶铜饰工坊门扉',
  }),
  Object.freeze({
    id: SIGNBOARD_NODE,
    node: SIGNBOARD_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(SIGN_X + 9.5), nomY(SIGN_Y), nomZ(SIGN_Z + 0.5)]),
    amplitude: 0.14,
    speed: 1.45,
    phase: 0.0,
    description: '前廊东柱锻铁悬臂鎏金鲁特琴店招',
  }),
  Object.freeze({
    id: DRYING_RACK_NODE,
    node: DRYING_RACK_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(PLAN_A + 44.5), nomY(PLATE - 2), nomZ(Z_MID + 0.5)]),
    amplitude: 0.08,
    speed: 1.1,
    phase: 0.35,
    description: '二层制琴室梁下梨木琴身悬吊晾漆架',
  }),
  Object.freeze({
    id: STRINGS_CHEST_NODE,
    node: STRINGS_CHEST_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(PLAN_A + 28.5), nomY(FLOOR2_Y + 9), nomZ(PLAN_C + 14.5)]),
    bounds: Object.freeze({
      min: Object.freeze([nomX(PLAN_A + 21), nomY(FLOOR2_Y + 9), nomZ(PLAN_C + 14)]),
      max: Object.freeze([nomX(PLAN_A + 36), nomY(FLOOR2_Y + 12), nomZ(PLAN_C + 27)]),
    }),
    amplitude: 1.22,
    speed: 1.45,
    description: '二层琴弦与风干音木储物箱活页盖',
  }),
]);

function makeSocket(sid, approach, contact, exit, extra = {}) {
  return Object.freeze({
    id: sid,
    ...extra,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  });
}

export const interactionSockets = Object.freeze([
  makeSocket('atelier_counter_threshold', [nomX(PLAN_MID), F1_M, nomZ(BAL_Z1 + 10)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D)], [nomX(PLAN_MID), F1_M, nomZ(BAL_Z1 + 14)]),
  makeSocket('sock_atelier_door', [nomX(PLAN_MID), F1_M, nomZ(BAL_Z1 + 8)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D - 10)], { kind: 'portal' }),
  makeSocket('sock_tuning_counter', [nomX(PLAN_A + 44), F1_M, nomZ(PLAN_C + 28)], [nomX(PLAN_A + 44), F1_M, nomZ(PLAN_C + 20)], [nomX(PLAN_A + 44), F1_M, nomZ(PLAN_C + 32)], { kind: 'counter' }),
  makeSocket('sock_luthier_bench', [nomX(PLAN_A + 44), F2_M, nomZ(Z_MID + 14)], [nomX(PLAN_A + 44), F2_M, nomZ(Z_MID + 6)], [nomX(PLAN_A + 44), F2_M, nomZ(Z_MID + 18)], { kind: 'station' }),
  makeSocket('sock_strings_chest', [nomX(PLAN_A + 28), F2_M, nomZ(PLAN_C + 28)], [nomX(PLAN_A + 28), F2_M, nomZ(PLAN_C + 22)], [nomX(PLAN_A + 28), F2_M, nomZ(PLAN_C + 32)], { kind: 'storage' }),
  makeSocket('sock_audition_dais', [nomX(PLAN_MID), F1_M, nomZ(Z_MID + 16)], [nomX(PLAN_MID), F1_M, nomZ(Z_MID)], [nomX(PLAN_MID), F1_M, nomZ(Z_MID + 20)], { kind: 'seat' }),
]);

export const furnishingMeta = Object.freeze({
  category: 'shop_chord_lute_atelier',
  functionalSlotType: 'lute_atelier_shop',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'luthier_tonewood_and_string_chest',
    slots: 16,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'atelier_station',
      kind: 'station',
      domain: 'craft',
      socket: 'atelier_counter_threshold',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'atelier_front_door',
      kind: 'door',
      socket: 'sock_atelier_door',
      node: DOOR_LEAF_NODE,
      at: Object.freeze([nomX(PLAN_MID), nomY(GRADE + 18), nomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'atelier_tuning_counter',
      kind: 'counter',
      socket: 'sock_tuning_counter',
      at: Object.freeze([nomX(PLAN_A + 44), nomY(GRADE + 14), nomZ(PLAN_C + 20)]),
    }),
    Object.freeze({
      id: 'atelier_luthier_bench',
      kind: 'station',
      domain: 'lute_crafting',
      socket: 'sock_luthier_bench',
      at: Object.freeze([nomX(PLAN_A + 44), nomY(FLOOR2_Y + 12), nomZ(Z_MID + 6)]),
    }),
    Object.freeze({
      id: 'atelier_tonewood_storage',
      kind: 'storage',
      socket: 'sock_strings_chest',
      node: STRINGS_CHEST_NODE,
      accepts: Object.freeze(['tonewood', 'lute_body', 'gut_string', 'varnish']),
      slots: 16,
      at: Object.freeze([nomX(PLAN_A + 28), nomY(FLOOR2_Y + 8), nomZ(PLAN_C + 20)]),
    }),
    Object.freeze({
      id: 'atelier_audition_seat',
      kind: 'seat',
      socket: 'sock_audition_dais',
      at: Object.freeze([nomX(PLAN_MID), nomY(GRADE + 6), nomZ(Z_MID)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters (Umber Ashlar, Ivory Plaster, Walnut, Teal)
// =========================================================================

function makeAtelierPainters() {
  const plinthDk = paint('ashlar', PAL.plinthDark, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.08 });
  const plinthMid = paint('ashlar', PAL.plinthMid, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.08 });
  const stoneXY = paint('ashlar', PAL.stoneMain, { plane: 'xy', courseH: 7, blockW: 14, variance: 0.08 });
  const stoneZY = paint('ashlar', PAL.stoneMain, { plane: 'zy', courseH: 7, blockW: 14, variance: 0.08 });
  const stoneTrim = paint('ashlar', PAL.stoneTrim, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.06 });
  const kilnA = paint('ashlar', PAL.kilnBrick, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.09 });
  const kilnB = paint('ashlar', PAL.kilnBrickAlt, { plane: 'zy', courseH: 3, blockW: 7, variance: 0.09 });
  const plasterXY = paint('plaster', PAL.plasterBase, { plane: 'xy', variance: 0.07 });
  const plasterZY = paint('plaster', PAL.plasterBase, { plane: 'zy', variance: 0.07 });
  const plasterWarm = paint('plaster', PAL.plasterWarm, { plane: 'xy', variance: 0.07 });
  const walnutDk = paint('timber', PAL.walnutDark, { plankW: 4, plankLen: 20, variance: 0.08 });
  const walnutMid = paint('timber', PAL.walnutMid, { plankW: 4, plankLen: 20, variance: 0.08 });
  const spruce = paint('timber', PAL.spruceGold, { plankW: 4, plankLen: 18, variance: 0.07 });
  const parquetDk = paint('timber', PAL.parquetDark, { plankW: 4, plankLen: 18, variance: 0.07 });
  const pearwood = paint('timber', PAL.pearwood, { plankW: 3, plankLen: 14, variance: 0.08 });
  const endgrainBrush = paint('endgrain', PAL.endgrain);
  const roofTeal = paint('tile', PAL.roofTeal, { courseH: 4, blockW: 8, variance: 0.09 });
  const roofDark = paint('tile', PAL.roofDark, { courseH: 4, blockW: 8, variance: 0.08 });
  const roofLight = paint('tile', PAL.roofLight, { courseH: 4, blockW: 8, variance: 0.08 });
  const shutterTeal = paint('timber', PAL.shutterTeal, { plankW: 3, plankLen: 14, variance: 0.07 });
  const velvet = paint('silk', PAL.crimsonVelvet, { variance: 0.06 });
  const ironDk = paint('metal', PAL.ironDark, { variance: 0.06 });
  const ironMid = paint('metal', PAL.ironMid, { variance: 0.06 });
  const brass = paint('metal', PAL.brassGold, { variance: 0.07 });
  const copper = paint('metal', PAL.copperSteam, { variance: 0.07 });

  const liftByY = (hex, y, dampEnd = GRADE + 10) => {
    const damp = y <= dampEnd ? 0.90 + 0.10 * Math.max(0, (y - (GRADE - 4)) / (dampEnd - (GRADE - 4))) : 1.0;
    const lift = 0.96 + Math.min(1, Math.max(0, y / DIM_Y)) * 0.08;
    return shadeColorHex(hex, damp * lift);
  };

  return {
    plinthDark: (x, y, z) => liftByY(plinthDk(x & ~1, y, z & ~1), y),
    plinthMid: (x, y, z) => liftByY(plinthMid(x & ~1, y, z & ~1), y),
    stoneXY: (x, y, z) => {
      const qz = z & ~3;
      const c = Math.floor(y / 7);
      const b = Math.floor((x + (c & 1) * 7) / 14);
      const col = ((c + b) & 1) === 0 ? stoneXY(x, y, qz) : plinthMid(x, y, qz);
      return liftByY(col, y, GRADE + 16);
    },
    stoneZY: (x, y, z) => {
      const qx = x & ~3;
      const c = Math.floor(y / 7);
      const b = Math.floor((z + (c & 1) * 7) / 14);
      const col = ((c + b) & 1) === 0 ? stoneZY(qx, y, z) : plinthMid(qx, y, z);
      return liftByY(col, y, GRADE + 16);
    },
    stoneTrim: (x, y, z) => shadeColorHex(stoneTrim(x & ~1, y & ~1, z & ~1), 0.98),
    chimneySoot: (x, y, z) => shadeColorHex(PAL.chimneySoot, 0.95 + (((x + y + z) & 3) * 0.03)),
    kilnBrick: (x, y, z) => {
      const c = Math.floor(y / 3);
      const b = Math.floor((x + z + (c & 1) * 3) / 6);
      return ((c + b) & 1) === 0 ? kilnA(x & ~1, y, z & ~1) : kilnB(x & ~1, y, z & ~1);
    },
    plasterXY: (x, y, z) => {
      const qz = z & ~3;
      const band = (((x >> 4) + (y >> 4)) % 3) === 0;
      return liftByY(band ? plasterWarm(x, y, qz) : plasterXY(x, y, qz), y, FLOOR2_Y + 6);
    },
    plasterZY: (x, y, z) => {
      const qx = x & ~3;
      const band = (((z >> 4) + (y >> 4)) % 3) === 0;
      return liftByY(band ? plasterWarm(qx, y, z) : plasterZY(qx, y, z), y, FLOOR2_Y + 6);
    },
    walnutDark: (x, y, z) => walnutDk(x & ~1, y & ~1, z & ~1),
    walnutMid: (x, y, z) => walnutMid(x & ~1, y & ~1, z & ~1),
    spruceGold: (x, y, z) => spruce(x & ~1, y & ~1, z & ~1),
    pearwood: (x, y, z) => pearwood(x & ~1, y & ~1, z & ~1),
    endgrain: (x, y, z) => endgrainBrush(x & ~1, y & ~1, z & ~1),
    parquetXZ: (x, y, z) => {
      const qy = y & ~3;
      return ((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0 ? spruce(x, qy, z) : parquetDk(x, qy, z);
    },
    // Pure vertical tile course parity eliminates checkerboard gables
    roofTeal: (x, y, z) => {
      const course = Math.floor(y / 3);
      const col = (Math.floor(x / 8) + Math.floor(z / 8)) % 5;
      if ((course & 1) === 0) return roofDark(x & ~1, y, z & ~1);
      if (col === 0) return roofLight(x & ~1, y, z & ~1);
      return roofTeal(x & ~1, y, z & ~1);
    },
    roofDark: (x, y, z) => roofDark(x & ~1, y & ~1, z & ~1),
    shutterTeal: (x, y, z) => shutterTeal(x & ~1, y & ~1, z & ~1),
    crimsonVelvet: (x, y, z) => velvet(x & ~1, y & ~1, z & ~1),
    ironDark: (x, y, z) => ironDk(x & ~1, y & ~1, z & ~1),
    ironMid: (x, y, z) => ironMid(x & ~1, y & ~1, z & ~1),
    brassGold: (x, y, z) => brass(x & ~1, y & ~1, z & ~1),
    copperSteam: (x, y, z) => copper(x & ~1, y & ~1, z & ~1),
    amberGlow: PAL.amberGlow,
    hearthEmber: PAL.hearthEmber,
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function addWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_FORGED);
  const lx = x + dx * 3;
  const lz = z + dz * 3;
  g.box(lx - 1, y - 4, lz - 1, lx + 1, y - 1, lz + 1, P.amberGlow, MAT_LAMP);
  g.box(lx - 1, y - 5, lz - 1, lx + 1, y - 5, lz + 1, P.ironDark, MAT_FORGED);
}

function addDiagonalBraceZ(g, x0, y0, x1, y1, z0, z1, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x - 1, y - 1, z0, x + 1, y + 1, z1, col, MAT_TIMBER);
  }
}

function addDiagonalBraceX(g, x0, x1, y0, z0, y1, z1, col) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const z = Math.round(z0 + (z1 - z0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x0, y - 1, z - 1, x1, y + 1, z + 1, col, MAT_TIMBER);
  }
}

function addBowInstrumentWindow(g, face, wallPos, centerU, yBot, halfW, height, P, glassSpecs, motif = 'lute') {
  const yTop = yBot + height;
  const stampStone = semanticWallFrame(g, face, wallPos, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, wallPos, MAT_TIMBER);
  const stampTile = semanticWallFrame(g, face, wallPos, MAT_TILE);
  const stampSilk = semanticWallFrame(g, face, wallPos, MAT_SILK);

  // Projecting bow stone base extended inward to d = -5 (keeps velvet podium & instruments grounded)
  stampStone(centerU - halfW - 2, yBot - 3, -5, centerU + halfW + 2, yBot - 1, 4, P.stoneTrim, MAT_ASHLAR);
  stampStone(centerU - halfW + 2, yBot - 2, 4, centerU + halfW - 2, yBot - 1, 5, P.stoneTrim, MAT_ASHLAR);
  stampStone(centerU - halfW - 1, yBot - 6, 0, centerU - halfW + 1, yBot - 4, 3, P.plinthMid, MAT_ASHLAR);
  stampStone(centerU + halfW - 1, yBot - 6, 0, centerU + halfW + 1, yBot - 4, 3, P.plinthMid, MAT_ASHLAR);
  // Curved walnut hood cornice & verdigris cap
  stampTimber(centerU - halfW - 2, yTop + 1, -1, centerU + halfW + 2, yTop + 2, 4, P.walnutDark, MAT_TIMBER);
  stampTimber(centerU - halfW + 2, yTop + 1, 4, centerU + halfW - 2, yTop + 2, 5, P.walnutDark, MAT_TIMBER);
  stampTile(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 3, P.roofDark, MAT_TILE);
  // Walnut bay corner jambs
  stampTimber(centerU - halfW - 1, yBot, -1, centerU - halfW, yTop, 3, P.walnutDark, MAT_TIMBER);
  stampTimber(centerU + halfW, yBot, -1, centerU + halfW + 1, yTop, 3, P.walnutDark, MAT_TIMBER);

  // Carve full bow display recess (`d = -4..+3`) strictly AFTER outer shell
  clearWall(g, face, wallPos, centerU - halfW + 1, yBot, -4, centerU + halfW - 1, yTop, 3);

  // Grounded warm showcase lighting strip along rear sill (`d = -4`, seated directly on `yBot - 1`)
  stampStone(centerU - halfW + 2, yBot, -4, centerU + halfW - 2, yBot + 2, -4, P.amberGlow, MAT_LAMP);

  // Interior crimson velvet display podium & sculpted instruments strictly behind glass (`d = -3..-1`)
  stampSilk(centerU - halfW + 2, yBot, -3, centerU + halfW - 2, yBot + 2, -1, P.crimsonVelvet, MAT_SILK);
  if (motif === 'lute') {
    for (const du of [-5, 5]) {
      stampTimber(centerU + du - 2, yBot + 3, -3, centerU + du + 2, yBot + 9, -2, P.pearwood, MAT_TIMBER);
      stampTimber(centerU + du - 1, yBot + 6, -2, centerU + du + 1, yBot + 7, -1, P.brassGold, MAT_BRASS);
      stampTimber(centerU + du, yBot + 10, -3, centerU + du, yBot + 16, -2, P.walnutDark, MAT_TIMBER);
      stampTimber(centerU + du - 1, yBot + 16, -3, centerU + du + 1, yBot + 17, -2, P.brassGold, MAT_BRASS);
    }
  } else {
    stampTimber(centerU - 5, yBot + 3, -3, centerU - 4, yBot + 16, -2, P.brassGold, MAT_BRASS);
    stampTimber(centerU - 5, yBot + 14, -3, centerU + 2, yBot + 16, -2, P.brassGold, MAT_BRASS);
    stampTimber(centerU + 1, yBot + 3, -3, centerU + 2, yBot + 14, -2, P.pearwood, MAT_TIMBER);
    for (let su = -3; su <= 0; su += 1) {
      stampTimber(centerU + su, yBot + 4, -3, centerU + su, yBot + 13, -3, P.spruceGold, MAT_TIMBER);
    }
    stampTimber(centerU + 5, yBot + 4, -3, centerU + 8, yBot + 9, -2, P.brassGold, MAT_BRASS);
  }

  // Outer bow walnut mullions strictly at `d = +3` (proud of glass at `d = +1.0`)
  const mOff = Math.floor(halfW * 0.45);
  stampTimber(centerU - mOff, yBot, 3, centerU - mOff, yTop, 3, P.walnutDark, MAT_TIMBER);
  stampTimber(centerU + mOff, yBot, 3, centerU + mOff, yTop, 3, P.walnutDark, MAT_TIMBER);
  stampTimber(centerU - halfW + 1, yTop - 5, 3, centerU + halfW - 1, yTop - 5, 3, P.walnutDark, MAT_TIMBER);

  // Translucent showcase glass pane floating cleanly in air at `d = +1.0` (clear air `d = 0..+2`)
  glassSpecs.push({
    face,
    plane: wallPos,
    u: centerU + 0.5,
    v: yBot + height * 0.5,
    d: 1.0,
    size: [r4((halfW * 2 - 2) * VS), r4(height * VS)],
    tint: 0x9fd4dc,
  });
}

function carveTallWindow(g, face, wallPos, centerU, yBot, halfW, height, P, glassSpecs, opts = {}) {
  const { shutters = true, brassBox = true } = opts;
  const yTop = yBot + height;
  const stampTimber = semanticWallFrame(g, face, wallPos, MAT_TIMBER);
  const stampTile = semanticWallFrame(g, face, wallPos, MAT_TILE);
  const stampMetal = semanticWallFrame(g, face, wallPos, MAT_BRASS);

  // Sill extended inward to `d = -5` so recessed emissive_lamp backing stays 6-connected to ground
  stampTimber(centerU - halfW - 2, yBot - 2, -5, centerU + halfW + 2, yBot - 1, 3, P.walnutMid, MAT_TIMBER);
  stampTimber(centerU - halfW - 2, yTop + 1, -1, centerU + halfW + 2, yTop + 2, 3, P.walnutDark, MAT_TIMBER);
  stampTile(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.roofDark, MAT_TILE);
  stampTimber(centerU - halfW - 1, yBot, -1, centerU - halfW, yTop, 2, P.walnutDark, MAT_TIMBER);
  stampTimber(centerU + halfW, yBot, -1, centerU + halfW + 1, yTop, 2, P.walnutDark, MAT_TIMBER);

  if (shutters) {
    const shW = Math.max(4, Math.floor(halfW * 0.6));
    stampTimber(centerU - halfW - shW - 1, yBot + 1, 1, centerU - halfW - 2, yTop - 1, 2, P.shutterTeal, MAT_TIMBER);
    stampTimber(centerU + halfW + 2, yBot + 1, 1, centerU + halfW + shW + 1, yTop - 1, 2, P.shutterTeal, MAT_TIMBER);
    stampTimber(centerU - halfW - shW - 1, yBot + 3, 2, centerU - halfW - 2, yBot + 4, 3, P.ironDark, MAT_FORGED);
    stampTimber(centerU + halfW + 2, yBot + 3, 2, centerU + halfW + shW + 1, yBot + 4, 3, P.ironDark, MAT_FORGED);
  }
  if (brassBox) {
    stampTimber(centerU - halfW + 1, yBot - 4, 1, centerU + halfW - 1, yBot - 3, 3, P.walnutDark, MAT_TIMBER);
    stampMetal(centerU - halfW + 2, yBot - 2, 2, centerU + halfW - 2, yBot - 2, 3, P.brassGold, MAT_BRASS);
  }

  // Carve recessed window opening strictly AFTER outer frame (`d = -4..+2`)
  clearWall(g, face, wallPos, centerU - halfW + 1, yBot, -4, centerU + halfW - 1, yTop, 2);

  // Grounded warm parlor glow backing at `d = -5` seated directly on `yBot - 1`
  stampTimber(centerU - halfW + 2, yBot, -5, centerU + halfW - 2, yTop - 1, -5, P.amberGlow, MAT_LAMP);

  // Flush exterior cruciform walnut mullion at `d = 0` (strictly proud of glass at `d = -2.8`)
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stampTimber(centerU, yBot, 0, centerU, yTop, 0, P.walnutDark, MAT_TIMBER);
  stampTimber(centerU - halfW + 1, yMid, 0, centerU + halfW - 1, yMid, 0, P.walnutDark, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane: wallPos,
    u: centerU + 0.5,
    v: yBot + height * 0.5,
    d: -2.8,
    size: [r4((halfW * 2 - 2) * VS), r4(height * VS)],
    tint: 0xf4dca0,
  });
}

function addDormerZ(g, glassSpecs, cx, zWall, zOut, yBase, wHalf, h, P) {
  const zFace = zWall + zOut * 6;
  const zBack = zWall - zOut * 16;
  const zMin = Math.min(zFace, zBack);
  const zMax = Math.max(zFace, zBack);
  const face = zOut > 0 ? 'front' : 'rear';

  g.box(cx - wHalf, yBase - 4, zMin, cx - wHalf + 2, yBase + h, zMax, P.plasterZY, MAT_PLASTER);
  g.box(cx + wHalf - 2, yBase - 4, zMin, cx + wHalf, yBase + h, zMax, P.plasterZY, MAT_PLASTER);
  g.box(cx - wHalf, yBase - 3, zMin, cx + wHalf, yBase + 2, zMax, P.walnutDark, MAT_TIMBER);
  g.box(cx - wHalf, yBase, Math.min(zFace - zOut, zFace), cx + wHalf, yBase + h, Math.max(zFace - zOut, zFace), P.plasterXY, MAT_PLASTER);
  g.box(cx - wHalf - 1, yBase, Math.min(zFace - zOut, zFace + zOut), cx - wHalf + 1, yBase + h + 1, Math.max(zFace - zOut, zFace + zOut), P.walnutDark, MAT_TIMBER);
  g.box(cx + wHalf - 1, yBase, Math.min(zFace - zOut, zFace + zOut), cx + wHalf + 1, yBase + h + 1, Math.max(zFace - zOut, zFace + zOut), P.walnutDark, MAT_TIMBER);
  g.box(cx - wHalf - 1, yBase + h - 1, Math.min(zFace - zOut, zFace + zOut), cx + wHalf + 1, yBase + h + 1, Math.max(zFace - zOut, zFace + zOut), P.walnutDark, MAT_TIMBER);
  g.box(cx - wHalf - 1, yBase + 1, Math.min(zFace, zFace + zOut * 2), cx + wHalf + 1, yBase + 2, Math.max(zFace, zFace + zOut * 2), P.walnutMid, MAT_TIMBER);

  const dRise = wHalf + 3;
  const zRoofMin = Math.min(zFace + zOut * 3, zBack);
  const zRoofMax = Math.max(zFace + zOut * 3, zBack);
  for (let dy = 0; dy <= dRise; dy += 1) {
    const span = Math.max(0, wHalf + 3 - dy);
    const y = yBase + h + dy;
    g.box(cx - span, y, zRoofMin, cx - span + 1, y, zRoofMax, P.roofTeal, MAT_TILE);
    g.box(cx + span - 1, y, zRoofMin, cx + span, y, zRoofMax, P.roofTeal, MAT_TILE);
    if (span > 1) {
      g.box(cx - span + 2, y, Math.min(zFace - zOut, zFace), cx + span - 2, y, Math.max(zFace - zOut, zFace), P.plasterXY, MAT_PLASTER);
      g.box(cx - span + 2, y, zBack, cx + span - 2, y, zBack, P.walnutDark, MAT_TIMBER);
    }
  }
  g.box(cx, yBase + h + dRise, zFace + zOut * 2, cx, yBase + h + dRise + 4, zFace + zOut * 2, P.brassGold, MAT_BRASS);

  // Carve dormer interior strictly AFTER roof & pediment stamping
  g.clearBox(cx - wHalf + 3, yBase + 3, Math.min(zFace + zOut, zFace - zOut * 4), cx + wHalf - 3, yBase + h - 2, Math.max(zFace + zOut, zFace - zOut * 4));
  const backZ = zFace - zOut * 5;
  g.box(cx - wHalf + 3, yBase + 3, backZ, cx + wHalf - 3, yBase + h - 2, backZ, P.amberGlow, MAT_LAMP);
  g.box(cx, yBase + 3, zFace, cx, yBase + h - 2, zFace, P.walnutDark, MAT_TIMBER);
  g.box(cx - wHalf + 3, yBase + Math.floor(h * 0.5), zFace, cx + wHalf - 3, yBase + Math.floor(h * 0.5), zFace, P.walnutDark, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane: zFace,
    u: cx + 0.5,
    v: yBase + 3 + (h - 5) * 0.5,
    d: -2.8,
    size: [r4((wHalf * 2 - 6) * VS), r4((h - 5) * VS)],
    tint: 0xf4dca0,
  });
}

function mountCloth(g, face, plane, centerU, rodY, banWCells, banHCells, tint, phase, P, clothSpecs, kind = 'banner', outerD = 5) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_FORGED);
  const halfSpan = Math.ceil(banWCells * 0.5) + 1;
  const outerVox = plane + sign * outerD;

  stamp(centerU - halfSpan, rodY, outerD - 1, centerU + halfSpan, rodY + 1, outerD, P.ironDark, MAT_FORGED);
  stamp(centerU - 1, rodY, 0, centerU + 1, rodY + 1, outerD - 1, P.ironDark, MAT_FORGED);

  const uCenter = centerU + 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.floor(uCenter + t * banWCells);
    if (side) {
      g.set(outerVox, rodY, cu, P.brassGold(outerVox, rodY, cu), MAT_BRASS);
    } else {
      g.set(cu, rodY, outerVox, P.brassGold(cu, rodY, outerVox), MAT_BRASS);
    }
  }

  const normalPos = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
  const posY = rodY - banHCells * 0.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;

  clothSpecs.push({
    pos: side ? [normalPos, posY, uCenter] : [uCenter, posY, normalPos],
    rotation: [0, rotY, 0],
    size: [r4(banWCells * VS), r4(banHCells * VS)],
    tint,
    pin: 'top',
    kind,
    amplitude: kind === 'awning' ? 0.045 : 0.065,
    phase,
  });
}

// =========================================================================
// 4 Compact Separable Canonical Kinetic Submeshes (Zero Node-Name Materials)
// =========================================================================

function buildDoorLeafSubGrid(P) {
  // Open walnut showroom door leaf parked inside West portal jamb
  // World offset: [PLAN_MID - DOOR_HALF, GRADE + 1, PLAN_D - 16], size: [3, 38, 13]
  const sg = new VoxelCraftGrid(3, 38, 13, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 37, 12, P.walnutMid, MAT_TIMBER);
  sg.box(0, 0, 0, 2, 2, 12, P.walnutDark, MAT_TIMBER);
  sg.box(0, 35, 0, 2, 37, 12, P.walnutDark, MAT_TIMBER);
  for (const hy of [6, 18, 30]) {
    sg.box(0, hy, 1, 2, hy + 1, 11, P.ironDark, MAT_FORGED);
  }
  sg.box(0, 17, 2, 2, 20, 4, P.brassGold, MAT_BRASS);
  return sg;
}

function buildSignboardSubGrid(P) {
  // Hanging gilded-lute forged-iron signboard beneath cantilever bracket on right balcony post
  // World offset: [SIGN_X + 3, SIGN_Y - 16, SIGN_Z - 1], size: [13, 16, 3]
  const sg = new VoxelCraftGrid(13, 16, 3, { voxelSizeMeters: VS });
  sg.box(2, 12, 1, 2, 15, 1, P.ironMid, MAT_FORGED);
  sg.box(10, 12, 1, 10, 15, 1, P.ironMid, MAT_FORGED);
  sg.box(0, 0, 1, 12, 1, 1, P.ironDark, MAT_FORGED);
  sg.box(0, 12, 1, 12, 13, 1, P.ironDark, MAT_FORGED);
  sg.box(1, 1, 0, 11, 12, 2, P.shutterTeal, MAT_TIMBER);
  // Sculpted gilded brass teardrop lute body + spruce neck
  sg.box(4, 2, 0, 8, 6, 2, P.brassGold, MAT_BRASS);
  sg.box(5, 6, 0, 7, 8, 2, P.brassGold, MAT_BRASS);
  sg.box(6, 8, 0, 6, 11, 2, P.spruceGold, MAT_TIMBER);
  return sg;
}

function buildDryingRackSubGrid(P) {
  // Suspended pearwood lute-body varnish drying rack hanging from 2F ceiling tie-beam
  // World offset: [PLAN_A + 36, PLATE - 18, Z_MID - 2], size: [17, 16, 5]
  const sg = new VoxelCraftGrid(17, 16, 5, { voxelSizeMeters: VS });
  sg.box(8, 8, 2, 8, 15, 2, P.ironDark, MAT_FORGED);
  sg.box(1, 6, 1, 15, 8, 3, P.walnutMid, MAT_TIMBER);
  sg.box(2, 0, 1, 6, 6, 3, P.pearwood, MAT_TIMBER);
  sg.box(10, 0, 1, 14, 6, 3, P.spruceGold, MAT_TIMBER);
  sg.box(4, 3, 0, 4, 4, 4, P.brassGold, MAT_BRASS);
  sg.box(12, 3, 0, 12, 4, 4, P.brassGold, MAT_BRASS);
  return sg;
}

function buildStringsChestLidSubGrid(P) {
  // Hinged walnut-and-brass tonewood/gut-string storage chest lid on 2F
  // World offset: [PLAN_A + 21, FLOOR2_Y + 9, PLAN_C + 14], size: [15, 3, 13]
  const sg = new VoxelCraftGrid(15, 3, 13, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 14, 2, 12, P.walnutDark, MAT_TIMBER);
  sg.box(1, 2, 1, 13, 2, 11, P.walnutMid, MAT_TIMBER);
  sg.box(2, 0, 0, 3, 2, 12, P.ironDark, MAT_FORGED);
  sg.box(11, 0, 0, 12, 2, 12, P.ironDark, MAT_FORGED);
  sg.box(6, 0, 12, 8, 1, 12, P.brassGold, MAT_BRASS);
  return sg;
}

function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - GRADE) * VS),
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
  let bMinX = Infinity, bMinY = Infinity, bMinZ = Infinity;
  let bMaxX = -Infinity, bMaxY = -Infinity, bMaxZ = -Infinity;
  for (const b of buffers) {
    const pos = b.positions;
    for (let i = 0; i < pos.length; i += 3) {
      const wx = pos[i] + pivotWorld[0];
      const wy = pos[i + 1] + pivotWorld[1];
      const wz = pos[i + 2] + pivotWorld[2];
      if (wx < bMinX) bMinX = wx;
      if (wy < bMinY) bMinY = wy;
      if (wz < bMinZ) bMinZ = wz;
      if (wx > bMaxX) bMaxX = wx;
      if (wy > bMaxY) bMaxY = wy;
      if (wz > bMaxZ) bMaxZ = wz;
    }
  }
  const bounds = Number.isFinite(bMinX) && bMinX < bMaxX && bMinY < bMaxY && bMinZ < bMaxZ
    ? Object.freeze({
        min: Object.freeze([r4(bMinX), r4(bMinY), r4(bMinZ)]),
        max: Object.freeze([r4(bMaxX), r4(bMaxY), r4(bMaxZ)]),
      })
    : undefined;
  return {
    pivotWorld: Object.freeze(pivotWorld),
    bounds,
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

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'dressed_stone_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.375, y: ORIGIN_Y, z: -4.9063 }),
      max: Object.freeze({ x: 5.375, y: -0.5, z: 4.9063 }),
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
    tag: 'verdigris_teal_gable_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.375, y: 6.125, z: -4.9063 }),
      max: Object.freeze({ x: 5.375, y: 9.875, z: 4.9063 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 98141,
      domainId: 0,
      floorId: 0,
      ownerId: 9814,
      bottomY: ORIGIN_Y,
      topY: F1_M,
      y: F1_M,
      minX: -4.0,
      maxX: 4.25,
      minZ: -4.0,
      maxZ: 2.75,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 98142,
      domainId: 0,
      floorId: 1,
      ownerId: 9814,
      bottomY: 3.0625,
      topY: F2_M,
      y: F2_M,
      minX: -4.0,
      maxX: 4.25,
      minZ: -4.0,
      maxZ: 2.75,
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
      id: 'south_atelier_street',
      kind: 'street',
      at: Object.freeze([0.125, -0.125, 4.5625]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'covered_porch_apron',
      kind: 'decorative',
      at: Object.freeze([0.5, 0, 3.875]),
    }),
    Object.freeze({
      id: 'audition_dais_platform',
      kind: 'decorative',
      at: Object.freeze([1.0625, 0.125, 0.25]),
    }),
    Object.freeze({
      id: 'planing_bench_top',
      kind: 'decorative',
      at: Object.freeze([-0.6875, 4, 0.25]),
    }),
    Object.freeze({
      id: 'strings_chest_top',
      kind: 'decorative',
      at: Object.freeze([-2.1875, 3.75, -2.5625]),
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
            Object.freeze([-3.5, 0, -4.125]),
            Object.freeze([-1.5, 0, -4.125]),
            Object.freeze([1.5, 0, -4.125]),
            Object.freeze([3.5, 0, -4.125]),
          ]),
        }),
        Object.freeze({
          id: 'south_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.5, 0, 2.875]),
            Object.freeze([3.5, 0, 2.875]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.5, 0, -2.5]),
            Object.freeze([4.5, 0, 1.5]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan_slot', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.75, 10.875, 9.8125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [3.3125, 0, -0.5], yaw: 0, sizeM: [1.5, 3.5, 6.25], options: ['stair_plan_primary_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.875, points: [[0, 0, 2.375], [0, F2_M, -2.375]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'lute_showroom_and_workbench_1f', floorId: 0, floorY: 0, ceiling: F2_M, kind: 'workshop', x: 0.125, z: -0.625, hx: 4.125, hz: 3.375 },
        { roomId: 'acoustic_audition_loft_2f', floorId: 1, floorY: F2_M, ceiling: STORY2_METERS, kind: 'gallery', x: 0.125, z: -0.625, hx: 4.125, hz: 3.375 },
      ],
      connectors: [
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'lute_showroom_and_workbench_1f', to: 'acoustic_audition_loft_2f' },
      ],
      targets: [
        { id: 'target_atelier_counter', kind: 'craft', at: [0.125, 0, 1.25] },
        { id: 'audition_loft_focus', kind: 'room', at: [0.125, F2_M, 1.25] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'lute_showroom_and_workbench_1f' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'lute_showroom_and_workbench_1f', floorId: 0, floorY: 0, ceiling: F2_M, kind: 'workshop', x: 1.5, z: -0.625, hx: 2.75, hz: 3.375 },
        { roomId: 'lute_showroom_and_workbench_1f_alcove', floorId: 0, floorY: 0, ceiling: F2_M, kind: 'alcove', x: -2.625, z: -0.625, hx: 1.375, hz: 3.375 },
        { roomId: 'acoustic_audition_loft_2f', floorId: 1, floorY: F2_M, ceiling: STORY2_METERS, kind: 'gallery', x: 0.125, z: -0.625, hx: 4.125, hz: 3.375 },
      ],
      connectors: [
        { id: 'door_alt_lute_showroom_and_workbench_1f_alcove', kind: 'doorway', from: 'lute_showroom_and_workbench_1f', to: 'lute_showroom_and_workbench_1f_alcove', points: [[-0.75, 0, 1.25], [-1.75, 0, 1.25]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'lute_showroom_and_workbench_1f', to: 'acoustic_audition_loft_2f' },
      ],
      targets: [
        { id: 'target_atelier_counter', kind: 'craft', at: [0.125, 0, 1.25] },
        { id: 'lute_showroom_and_workbench_1f_alcove_target', kind: 'room', at: [-2.25, 0, 1.25] },
        { id: 'audition_loft_focus', kind: 'room', at: [0.125, F2_M, 1.25] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'lute_showroom_and_workbench_1f' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const P = makeAtelierPainters();
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const zMid = Z_MID;

  const glassSpecs = [];
  const clothSpecs = [];

  const stampFront1 = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const stampRear1 = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const stampLeft1 = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const stampRight1 = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  // 1. DEEP GROUNDED DRESSED-STONE PLINTH (y = 0..GRADE+11) -> minY = -1.0m
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.plinthDark, MAT_STONE);
  g.box(a - 2, 7, c - 2, b + 2, GRADE + 9, d + 2, P.plinthMid, MAT_STONE);
  g.box(a - 3, GRADE + 10, c - 3, b + 3, GRADE + 11, d + 3, P.stoneTrim, MAT_ASHLAR);

  g.clearBox(a + 4, GRADE, c + 4, b - 4, FLOOR2_Y - 1, d - 4);
  g.box(a + 4, GRADE - 2, c + 4, b - 4, GRADE - 1, d - 4, P.parquetXZ, MAT_TIMBER);

  // 2. GROUND FLOOR DRESSED-STONE WALLS & STEPPED BUTTRESSES
  g.box(a, GRADE + 12, c, b, FLOOR2_Y - 3, c + 4, P.stoneXY, MAT_ASHLAR);
  g.box(a, GRADE + 12, d - 4, b, FLOOR2_Y - 3, d, P.stoneXY, MAT_ASHLAR);
  g.box(a, GRADE + 12, c, a + 4, FLOOR2_Y - 3, d, P.stoneZY, MAT_ASHLAR);
  g.box(b - 4, GRADE + 12, c, b, FLOOR2_Y - 3, d, P.stoneZY, MAT_ASHLAR);

  stampFront1(a - 1, GRADE + 13, 1, b + 1, GRADE + 14, 2, P.stoneTrim, MAT_ASHLAR);
  stampRear1(a - 1, GRADE + 13, 1, b + 1, GRADE + 14, 2, P.stoneTrim, MAT_ASHLAR);
  stampRight1(c - 1, GRADE + 13, 1, d + 1, GRADE + 14, 2, P.stoneTrim, MAT_ASHLAR);
  stampLeft1(c - 1, GRADE + 13, 1, d + 1, GRADE + 14, 2, P.stoneTrim, MAT_ASHLAR);

  const pierCfg = (center, isSide = false) => ({
    center,
    base: 0,
    spring: FLOOR2_Y - 4,
    half: 3,
    stone: isSide ? P.stoneZY : P.stoneXY,
    trim: P.stoneTrim,
  });
  steppedPier(stampFront1, pierCfg(a + 2, false));
  steppedPier(stampFront1, pierCfg(b - 2, false));
  steppedPier(stampRear1, pierCfg(a + 2, false));
  steppedPier(stampRear1, pierCfg(mid - 38, false));
  steppedPier(stampRear1, pierCfg(mid + 38, false));
  steppedPier(stampRear1, pierCfg(b - 2, false));
  steppedPier(stampRight1, pierCfg(c + 2, true));
  steppedPier(stampRight1, pierCfg(zMid - 30, true));
  steppedPier(stampRight1, pierCfg(zMid + 30, true));
  steppedPier(stampRight1, pierCfg(d - 2, true));
  steppedPier(stampLeft1, pierCfg(c + 4, true));
  steppedPier(stampLeft1, pierCfg(d - 4, true));

  // 3. JETTY BRESSUMMER & CARVED WALNUT CORBELS
  const jA = a;
  const jB = b + 3;
  const jC = c - 3;
  const jD = d + 3;
  g.box(jA - 1, FLOOR2_Y - 2, jC - 1, jB + 1, FLOOR2_Y + 1, jD + 1, P.walnutDark, MAT_TIMBER);
  g.clearBox(a + 4, FLOOR2_Y + 1, c + 4, b - 4, PLATE, d - 4);
  g.box(a + 4, FLOOR2_Y, c + 4, b - 4, FLOOR2_Y, d - 4, P.parquetXZ, MAT_TIMBER);

  for (let x = a + 12; x <= b - 12; x += 16) {
    g.box(x - 1, FLOOR2_Y - 3, c + 4, x + 1, FLOOR2_Y - 1, d - 4, P.walnutDark, MAT_TIMBER);
  }
  for (let x = a + 6; x <= b - 4; x += 12) {
    stampFront1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.walnutMid, MAT_TIMBER);
    stampFront1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.walnutDark, MAT_TIMBER);
    stampRear1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.walnutMid, MAT_TIMBER);
    stampRear1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.walnutDark, MAT_TIMBER);
  }
  for (let z = c + 8; z <= d - 8; z += 12) {
    stampRight1(z - 1, FLOOR2_Y - 8, 0, z + 1, FLOOR2_Y - 2, 2, P.walnutMid, MAT_TIMBER);
    stampRight1(z - 1, FLOOR2_Y - 5, 2, z + 1, FLOOR2_Y - 2, 4, P.walnutDark, MAT_TIMBER);
  }
  for (const z of [c + 12, c + 24, d - 24, d - 12]) {
    stampLeft1(z - 1, FLOOR2_Y - 7, 0, z + 1, FLOOR2_Y - 2, 3, P.walnutDark, MAT_TIMBER);
  }

  // 4. SECOND FLOOR HALF-TIMBERED ACOUSTIC AUDITION LOFT
  g.box(jA, FLOOR2_Y + 2, jC, jB, PLATE, jC + 4, P.plasterXY, MAT_PLASTER);
  g.box(jA, FLOOR2_Y + 2, jD - 4, jB, PLATE, jD, P.plasterXY, MAT_PLASTER);
  g.box(jA, FLOOR2_Y + 2, jC, jA + 4, PLATE, jD, P.plasterZY, MAT_PLASTER);
  g.box(jB - 4, FLOOR2_Y + 2, jC, jB, PLATE, jD, P.plasterZY, MAT_PLASTER);

  const stampFront2 = semanticWallFrame(g, 'front', jD, MAT_TIMBER);
  const stampRear2 = semanticWallFrame(g, 'rear', jC, MAT_TIMBER);
  const stampRight2 = semanticWallFrame(g, 'right', jB, MAT_TIMBER);
  const stampLeft2 = semanticWallFrame(g, 'left', jA, MAT_TIMBER);

  for (let u = jA + 2; u <= jB - 2; u += 18) {
    stampFront2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.walnutDark, MAT_TIMBER);
    stampRear2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.walnutDark, MAT_TIMBER);
  }
  stampFront2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.walnutDark, MAT_TIMBER);
  stampRear2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.walnutDark, MAT_TIMBER);
  for (let u = jC + 2; u <= jD - 2; u += 18) {
    stampRight2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.walnutDark, MAT_TIMBER);
    stampLeft2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.walnutDark, MAT_TIMBER);
  }
  stampRight2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.walnutDark, MAT_TIMBER);
  stampLeft2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.walnutDark, MAT_TIMBER);

  const midRailY = FLOOR2_Y + 24;
  for (const ry of [FLOOR2_Y + 11, midRailY, PLATE - 3]) {
    stampFront2(jA, ry, 0, jB, ry + 2, 2, P.walnutDark, MAT_TIMBER);
    stampRear2(jA, ry, 0, jB, ry + 2, 2, P.walnutDark, MAT_TIMBER);
    stampRight2(jC, ry, 0, jD, ry + 2, 2, P.walnutDark, MAT_TIMBER);
    stampLeft2(jC, ry, 0, jD, ry + 2, 2, P.walnutDark, MAT_TIMBER);
  }

  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jD, jD + 2, P.walnutDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jD, jD + 2, P.walnutDark);
  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jC - 2, jC, P.walnutDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jC - 2, jC, P.walnutDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.walnutDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.walnutDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.walnutDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.walnutDark);

  g.box(jA - 2, PLATE - 2, jC - 2, jB + 2, PLATE + 1, jD + 2, P.walnutDark, MAT_TIMBER);
  g.clearBox(a + 4, PLATE - 2, c + 4, b - 4, PLATE + 1, d - 4);
  // Solid 2F ceiling oak tie-beam spanning East-West at z = zMid (anchors suspended lute drying rack)
  g.box(a + 4, PLATE - 2, zMid - 1, b - 4, PLATE - 1, zMid + 1, P.walnutDark, MAT_TIMBER);

  // 5. VERDIGRIS-TEAL GABLE ROOF, FOUR DORMERS & GILDED LYRE FINIAL
  const halfRoofZ = Math.floor((jD - jC) * 0.5) + 8;
  for (let dy = 0; dy <= ROOF_RISE; dy += 1) {
    const zSpan = Math.max(1, Math.round(halfRoofZ * (1 - dy / ROOF_RISE)));
    const y = PLATE + dy;
    const zNorth = zMid - zSpan;
    const zSouth = zMid + zSpan;
    g.box(jA - 7, y, zNorth, jB + 7, y, zNorth + 2, P.roofTeal, MAT_TILE);
    g.box(jA - 7, y, zSouth - 2, jB + 7, y, zSouth, P.roofTeal, MAT_TILE);

    if (zSpan > 4) {
      const gz0 = Math.max(jC, zNorth + 2);
      const gz1 = Math.min(jD, zSouth - 2);
      g.box(jA, y, gz0, jA + 4, y, gz1, P.plasterZY, MAT_PLASTER);
      g.box(jB - 4, y, gz0, jB, y, gz1, P.plasterZY, MAT_PLASTER);
      g.box(jA - 7, y, zNorth, jA - 5, y + 1, zNorth + 2, P.walnutDark, MAT_TIMBER);
      g.box(jA - 7, y, zSouth - 2, jA - 5, y + 1, zSouth, P.walnutDark, MAT_TIMBER);
      g.box(jB + 5, y, zNorth, jB + 7, y + 1, zNorth + 2, P.walnutDark, MAT_TIMBER);
      g.box(jB + 5, y, zSouth - 2, jB + 7, y + 1, zSouth, P.walnutDark, MAT_TIMBER);
    }
  }
  g.box(jA - 8, PLATE + ROOF_RISE, zMid - 2, jB + 8, PLATE + ROOF_RISE + 3, zMid + 2, P.walnutDark, MAT_TIMBER);
  g.box(jA - 7, PLATE + ROOF_RISE + 2, zMid - 1, jB + 7, PLATE + ROOF_RISE + 4, zMid + 1, P.brassGold, MAT_BRASS);
  g.box(jB + 6, PLATE + ROOF_RISE + 4, zMid, jB + 6, PLATE + ROOF_RISE + 11, zMid, P.brassGold, MAT_BRASS);
  g.box(jB + 5, PLATE + ROOF_RISE + 7, zMid - 2, jB + 7, PLATE + ROOF_RISE + 10, zMid + 2, P.brassGold, MAT_BRASS);

  for (const gx of [jA - 1, jB + 1]) {
    g.box(gx - 1, PLATE + 2, zMid - 2, gx + 1, PLATE + ROOF_RISE - 1, zMid + 2, P.walnutDark, MAT_TIMBER);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid - 18, P.walnutDark);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid + 18, P.walnutDark);
  }
  for (let x = jA - 4; x <= jB + 4; x += 8) {
    g.box(x, PLATE - 2, jD + 2, x + 1, PLATE, jD + 8, P.walnutDark, MAT_TIMBER);
    g.box(x, PLATE - 2, jC - 8, x + 1, PLATE, jC - 2, P.walnutDark, MAT_TIMBER);
  }
  // East gable acoustic rose-louvre medallion
  g.box(jB - 1, PLATE + 8, zMid - 6, jB + 2, PLATE + 20, zMid + 6, P.shutterTeal, MAT_GLAZE);
  g.box(jB, PLATE + 12, zMid - 2, jB + 2, PLATE + 16, zMid + 2, P.brassGold, MAT_BRASS);

  addDormerZ(g, glassSpecs, mid - 34, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, glassSpecs, mid + 34, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, glassSpecs, mid - 34, jC + 6, -1, PLATE + 8, 10, 14, P);
  addDormerZ(g, glassSpecs, mid + 34, jC + 6, -1, PLATE + 8, 10, 14, P);

  // 6. WEST-WING TONEWOOD-DRYING KILN & TRUE CONTINUOUS HOLLOW CHIMNEY FLUE
  const chZ0 = zMid - 13;
  const chZ1 = zMid + 13;
  g.box(12, 0, chZ0 - 2, a + 4, GRADE + 10, chZ1 + 2, P.plinthDark, MAT_STONE);
  g.box(14, GRADE + 11, chZ0, a + 4, FLOOR2_Y - 2, chZ1, P.stoneZY, MAT_ASHLAR);
  g.box(13, GRADE + 26, chZ0 - 1, a + 2, GRADE + 28, chZ1 + 1, P.stoneTrim, MAT_ASHLAR);
  for (let s = 0; s < 5; s += 1) {
    g.box(14 + s, FLOOR2_Y - 2 + s * 2, chZ0 + s, a + 2, FLOOR2_Y + s * 2, chZ1 - s, P.stoneTrim, MAT_ASHLAR);
  }
  g.box(18, FLOOR2_Y + 8, chZ0 + 5, a + 2, PLATE + 14, chZ1 - 5, P.stoneZY, MAT_ASHLAR);
  g.box(17, FLOOR2_Y + 34, chZ0 + 4, a + 2, FLOOR2_Y + 36, chZ1 - 4, P.stoneTrim, MAT_ASHLAR);
  g.box(20, PLATE + 15, chZ0 + 6, a + 1, CHIMNEY_TOP_Y - 4, chZ1 - 6, P.stoneTrim, MAT_ASHLAR);
  g.box(18, CHIMNEY_TOP_Y - 4, chZ0 + 4, a + 3, CHIMNEY_TOP_Y - 1, chZ1 - 4, P.stoneTrim, MAT_ASHLAR);
  g.box(19, CHIMNEY_TOP_Y, chZ0 + 5, a + 2, CHIMNEY_TOP_Y + 1, chZ1 - 5, P.plinthMid, MAT_STONE);

  const flueX0 = 21;
  const flueX1 = 26;
  const flueZ0 = zMid - 3;
  const flueZ1 = zMid + 3;
  g.clearBox(flueX0, GRADE + 14, flueZ0, flueX1, CHIMNEY_TOP_Y + 2, flueZ1);
  g.box(19, GRADE + 2, zMid - 7, 20, GRADE + 18, zMid + 7, P.chimneySoot, MAT_STONE);
  g.clearBox(21, GRADE + 2, zMid - 7, a + 5, GRADE + 20, zMid + 7);
  // 1F Brick Tonewood-Seasoning Kiln & Copper Rib-Bending Steam Box
  g.box(a + 3, GRADE + 1, zMid - 10, a + 11, GRADE + 10, zMid + 10, P.kilnBrick, MAT_TILE);
  g.clearBox(a + 5, GRADE + 2, zMid - 4, a + 12, GRADE + 8, zMid + 4);
  g.box(22, GRADE + 2, zMid - 4, a + 7, GRADE + 4, zMid + 4, P.hearthEmber, MAT_LAMP);
  g.box(a + 4, GRADE + 11, zMid - 8, a + 10, GRADE + 16, zMid + 8, P.copperSteam, MAT_BRASS);
  g.box(a + 3, GRADE + 21, zMid - 12, a + 8, GRADE + 24, zMid + 12, P.walnutDark, MAT_TIMBER);

  // 7. FRONT PORTAL, 2F ACOUSTIC AUDITION BALCONY, VAULTED EAVE & FIXED SIGN BRACKET
  g.clearBox(mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF - 1, GRADE + DOOR_H, d + 4);
  archRing(stampFront1, {
    center: mid,
    spring: GRADE + DOOR_H - 12,
    radius: DOOR_HALF,
    thickness: 4,
    depth: 4,
    stone: P.stoneTrim,
    joint: P.plinthMid,
    key: P.brassGold,
  });
  g.box(mid - DOOR_HALF - 2, GRADE, d - 4, mid - DOOR_HALF - 1, GRADE + DOOR_H, d + 1, P.walnutDark, MAT_TIMBER);
  g.box(mid + DOOR_HALF, GRADE, d - 4, mid + DOOR_HALF + 1, GRADE + DOOR_H, d + 1, P.walnutDark, MAT_TIMBER);
  g.box(mid - DOOR_HALF - 3, GRADE + DOOR_H, d - 4, mid + DOOR_HALF + 2, GRADE + DOOR_H + 3, d + 2, P.walnutDark, MAT_TIMBER);

  g.box(BAL_X0 - 2, 0, d + 1, BAL_X1 + 2, GRADE - 1, BAL_Z1 + 2, P.plinthMid, MAT_STONE);
  g.box(mid - 18, 0, BAL_Z1 + 3, mid + 18, GRADE - 3, BAL_Z1 + 6, P.stoneTrim, MAT_ASHLAR);
  g.box(mid - 20, 0, BAL_Z1 + 7, mid + 20, GRADE - 5, BAL_Z1 + 10, P.stoneXY, MAT_ASHLAR);

  for (const px of [BAL_X0 + 2, BAL_X1 - 2]) {
    g.box(px - 2, GRADE, BAL_Z1 - 2, px + 2, GRADE + 8, BAL_Z1 + 2, P.stoneTrim, MAT_ASHLAR);
    g.box(px - 1, GRADE + 9, BAL_Z1 - 1, px + 1, FLOOR2_Y - 1, BAL_Z1 + 1, P.walnutDark, MAT_TIMBER);
    addDiagonalBraceZ(g, px, FLOOR2_Y - 10, px + (px < mid ? 7 : -7), FLOOR2_Y - 2, BAL_Z1 - 1, BAL_Z1 + 1, P.walnutMid);
  }

  g.box(BAL_X0, FLOOR2_Y - 2, jD, BAL_X1, FLOOR2_Y, BAL_Z1 + 1, P.walnutDark, MAT_TIMBER);
  g.box(BAL_X0 + 1, FLOOR2_Y, jD + 1, BAL_X1 - 1, FLOOR2_Y, BAL_Z1, P.spruceGold, MAT_TIMBER);
  g.box(BAL_X0, FLOOR2_Y + 13, BAL_Z1 - 1, BAL_X1, FLOOR2_Y + 15, BAL_Z1 + 1, P.walnutDark, MAT_TIMBER);
  g.box(BAL_X0, FLOOR2_Y + 13, jD + 1, BAL_X0 + 1, FLOOR2_Y + 15, BAL_Z1, P.walnutDark, MAT_TIMBER);
  g.box(BAL_X1 - 1, FLOOR2_Y + 13, jD + 1, BAL_X1, FLOOR2_Y + 15, BAL_Z1, P.walnutDark, MAT_TIMBER);
  for (let bx = BAL_X0 + 4; bx <= BAL_X1 - 4; bx += 4) {
    g.box(bx, FLOOR2_Y + 1, BAL_Z1, bx + 1, FLOOR2_Y + 13, BAL_Z1, P.spruceGold, MAT_TIMBER);
  }
  for (let bz = jD + 4; bz <= BAL_Z1 - 3; bz += 4) {
    g.box(BAL_X0, FLOOR2_Y + 1, bz, BAL_X0 + 1, FLOOR2_Y + 13, bz, P.spruceGold, MAT_TIMBER);
    g.box(BAL_X1 - 1, FLOOR2_Y + 1, bz, BAL_X1, FLOOR2_Y + 13, bz, P.spruceGold, MAT_TIMBER);
  }
  for (const px of [BAL_X0 + 1, BAL_X1 - 1]) {
    g.box(px - 1, FLOOR2_Y + 15, BAL_Z1 - 1, px + 1, PLATE - 2, BAL_Z1 + 1, P.walnutDark, MAT_TIMBER);
  }
  // Barrel-vaulted acoustic resonance canopy over 2F audition balcony
  const vaultR = 24;
  for (let dx = -vaultR; dx <= vaultR; dx += 1) {
    const vy = PLATE - 3 + Math.round(Math.sqrt(Math.max(0, vaultR * vaultR - dx * dx)) * 0.48);
    g.box(mid + dx, vy, jD, mid + dx, vy + 2, BAL_Z1 + 3, P.roofTeal, MAT_TILE);
    g.box(mid + dx, vy - 1, jD + 1, mid + dx, vy - 1, BAL_Z1 + 1, P.spruceGold, MAT_TIMBER);
  }
  g.box(mid - 2, PLATE + 10, BAL_Z1 + 2, mid + 2, PLATE + 14, BAL_Z1 + 3, P.brassGold, MAT_BRASS);

  // French tall arched balcony doors (flush with 2F floor surface FLOOR2_Y + 1)
  g.clearBox(mid - 10, FLOOR2_Y + 1, jD - 6, mid + 10, FLOOR2_Y + 34, jD + 2);
  g.box(mid - 11, FLOOR2_Y + 1, jD - 4, mid - 10, FLOOR2_Y + 34, jD + 1, P.walnutDark, MAT_TIMBER);
  g.box(mid + 10, FLOOR2_Y + 1, jD - 4, mid + 11, FLOOR2_Y + 34, jD + 1, P.walnutDark, MAT_TIMBER);
  g.box(mid - 11, FLOOR2_Y + 34, jD - 4, mid + 11, FLOOR2_Y + 36, jD + 1, P.walnutDark, MAT_TIMBER);

  // Fixed cantilevered forged-iron signboard bracket (hanging lute signboard is separable kinetic submesh!)
  g.box(SIGN_X - 2, SIGN_Y, SIGN_Z, SIGN_X + 16, SIGN_Y + 1, SIGN_Z, P.ironDark, MAT_FORGED);
  g.box(SIGN_X, SIGN_Y - 6, SIGN_Z, SIGN_X + 1, SIGN_Y, SIGN_Z, P.ironDark, MAT_FORGED);
  for (let i = 0; i <= 6; i += 1) {
    g.set(SIGN_X + i, SIGN_Y - 6 + i, SIGN_Z, P.ironMid(SIGN_X + i, SIGN_Y - 6 + i, SIGN_Z), MAT_FORGED);
  }

  addWallLantern(g, mid - DOOR_HALF - 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, mid + DOOR_HALF + 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, BAL_X0 + 2, GRADE + 34, BAL_Z1 + 2, 0, 1, P);
  addWallLantern(g, BAL_X1 - 2, GRADE + 34, BAL_Z1 + 2, 0, 1, P);

  // Rear covered spruce tonewood seasoning rack lean-to (with semantic endgrain beam ends)
  g.box(mid - 16, 0, c - 9, mid + 16, GRADE, c - 1, P.plinthMid, MAT_STONE);
  for (let ly = 0; ly < 3; ly += 1) {
    g.box(mid - 13, GRADE + 2 + ly * 5, c - 7, mid + 13, GRADE + 4 + ly * 5, c - 2, P.spruceGold, MAT_TIMBER);
    g.box(mid - 14, GRADE + 2 + ly * 5, c - 7, mid - 14, GRADE + 4 + ly * 5, c - 2, P.endgrain, MAT_ENDGRAIN);
    g.box(mid + 14, GRADE + 2 + ly * 5, c - 7, mid + 14, GRADE + 4 + ly * 5, c - 2, P.endgrain, MAT_ENDGRAIN);
  }
  for (let dz = 0; dz <= 10; dz += 1) {
    const ry = GRADE + 33 + Math.round((10 - dz) * 0.45);
    g.box(mid - 16, ry, c - dz, mid + 16, ry + 1, c - dz, P.roofTeal, MAT_TILE);
  }
  addWallLantern(g, mid + 16, GRADE + 26, c - 1, 0, -1, P);

  // 8. BOW INSTRUMENT DISPLAY WINDOWS & UPPER TALL WINDOWS ON ALL FOUR FACADES
  addBowInstrumentWindow(g, 'front', d, a + 24, GRADE + 20, 12, 22, P, glassSpecs, 'lute');
  addBowInstrumentWindow(g, 'front', d, b - 24, GRADE + 20, 12, 22, P, glassSpecs, 'harp');
  carveTallWindow(g, 'front', jD, a + 30, FLOOR2_Y + 14, 7, 18, P, glassSpecs);
  carveTallWindow(g, 'front', jD, b - 30, FLOOR2_Y + 14, 7, 18, P, glassSpecs);

  carveTallWindow(g, 'rear', c, a + 26, GRADE + 18, 7, 18, P, glassSpecs, { shutters: true, brassBox: false });
  carveTallWindow(g, 'rear', c, b - 26, GRADE + 18, 7, 18, P, glassSpecs, { shutters: true, brassBox: false });
  carveTallWindow(g, 'rear', jC, a + 26, FLOOR2_Y + 14, 7, 18, P, glassSpecs);
  carveTallWindow(g, 'rear', jC, mid, FLOOR2_Y + 14, 7, 18, P, glassSpecs);
  carveTallWindow(g, 'rear', jC, b - 26, FLOOR2_Y + 14, 7, 18, P, glassSpecs);

  addBowInstrumentWindow(g, 'right', b, zMid, GRADE + 20, 12, 22, P, glassSpecs, 'lute');
  carveTallWindow(g, 'right', jB, zMid - 28, FLOOR2_Y + 14, 7, 18, P, glassSpecs);
  carveTallWindow(g, 'right', jB, zMid + 28, FLOOR2_Y + 14, 7, 18, P, glassSpecs);

  carveTallWindow(g, 'left', a, c + 22, GRADE + 18, 6, 16, P, glassSpecs, { shutters: true, brassBox: false });
  carveTallWindow(g, 'left', a, d - 22, GRADE + 18, 6, 16, P, glassSpecs, { shutters: true, brassBox: false });
  carveTallWindow(g, 'left', jA, c + 22, FLOOR2_Y + 14, 6, 16, P, glassSpecs);
  carveTallWindow(g, 'left', jA, d - 22, FLOOR2_Y + 14, 6, 16, P, glassSpecs);

  // 9. WALKABLE 1F SHOWROOM, LUTHIER WORKBENCH, AUDITION DAIS, 2F CHEST BASE & INSET STAIR
  g.box(a + 24, GRADE, c + 6, mid + 24, GRADE + 38, c + 7, P.spruceGold, MAT_TIMBER);
  for (let lx = a + 32; lx <= mid + 16; lx += 14) {
    g.box(lx - 2, GRADE + 18, c + 8, lx + 2, GRADE + 25, c + 9, P.pearwood, MAT_TIMBER);
    g.box(lx, GRADE + 26, c + 8, lx, GRADE + 32, c + 9, P.walnutDark, MAT_TIMBER);
  }
  g.box(a + 28, GRADE, c + 14, mid + 18, GRADE + 14, c + 20, P.walnutMid, MAT_TIMBER);
  g.box(a + 27, GRADE + 14, c + 13, mid + 19, GRADE + 15, c + 21, P.spruceGold, MAT_TIMBER);
  g.box(a + 44, GRADE + 16, c + 16, a + 46, GRADE + 18, c + 18, P.amberGlow, MAT_LAMP);
  g.box(mid - 16, GRADE, zMid - 12, mid + 16, GRADE + 1, zMid + 12, P.spruceGold, MAT_TIMBER);
  g.box(mid - 3, GRADE + 2, zMid - 3, mid + 3, GRADE + 6, zMid + 3, P.crimsonVelvet, MAT_SILK);

  // 2F Luthier planing bench & tonewood string chest base (lid is separable kinetic submesh!)
  g.box(a + 30, FLOOR2_Y + 1, zMid - 4, a + 58, FLOOR2_Y + 11, zMid + 12, P.walnutMid, MAT_TIMBER);
  g.box(a + 29, FLOOR2_Y + 11, zMid - 5, a + 59, FLOOR2_Y + 12, zMid + 13, P.spruceGold, MAT_TIMBER);
  g.box(a + 42, FLOOR2_Y + 13, zMid + 2, a + 46, FLOOR2_Y + 15, zMid + 6, P.amberGlow, MAT_LAMP);
  // 2F Tonewood & gut-string chest body (x = a+21..a+35, z = c+14..c+26, y = FLOOR2_Y+1..FLOOR2_Y+8)
  g.box(a + 21, FLOOR2_Y + 1, c + 14, a + 35, FLOOR2_Y + 8, c + 26, P.walnutMid, MAT_TIMBER);
  g.box(a + 21, FLOOR2_Y + 1, c + 14, a + 35, FLOOR2_Y + 2, c + 26, P.ironDark, MAT_FORGED);

  // Solid 25-tread walnut staircase (dy=2, alternating run=3,2; inset >= 14 vox from East wall!)
  const stairX0 = b - 28; // 144
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 157 (15 vox from PLAN_B = 172!)
  const stairStartZ = d - 24; // 116
  let curZ = stairStartZ;
  const stairSteps = [];
  for (let i = 0; i < TREADS; i += 1) {
    const run = (i % 2 === 0) ? 3 : 2;
    const tz1 = curZ;
    const tz0 = tz1 - run + 1;
    const topVox = GRADE + 1 + i * STAIR_RISE; // 17, 19, ..., 65 (air top 18..66 even!)
    stairSteps.push({ tz0, tz1, topVox });
    curZ = tz0 - 1;
  }
  const stairEndZ = stairSteps[stairSteps.length - 1].tz0; // 54

  g.clearBox(stairX0, FLOOR2_Y - 3, stairEndZ, stairX1, FLOOR2_Y + 34, stairStartZ - 12);
  // Solid landing fascia under north edge of 2F slab so top step has full headroom
  g.box(stairX0, FLOOR2_Y - 3, stairEndZ - 4, stairX1, FLOOR2_Y, stairEndZ - 1, P.walnutDark, MAT_TIMBER);
  for (let i = 0; i < stairSteps.length; i += 1) {
    const { tz0, tz1, topVox } = stairSteps[i];
    g.box(stairX0, GRADE, tz0, stairX1, topVox, tz1, P.walnutMid, MAT_TIMBER);
    g.box(stairX0, topVox, tz0, stairX1, topVox, tz1, P.spruceGold, MAT_TIMBER);
  }
  g.box(stairX0 - 2, FLOOR2_Y + 12, stairEndZ - 2, stairX0 - 1, FLOOR2_Y + 14, stairStartZ - 12, P.walnutDark, MAT_TIMBER);
  for (let bz = stairEndZ; bz <= stairStartZ - 12; bz += 6) {
    g.box(stairX0 - 2, FLOOR2_Y + 1, bz, stairX0 - 1, FLOOR2_Y + 12, bz, P.walnutMid, MAT_TIMBER);
  }

  // 10. MUSICIAN GUILD BANNERS & BOW-WINDOW / BALCONY VALANCES (RGB <= 0xf0, 1x1x1 brass collars)
  // 2 front bow-window eave valances (`kind: 'awning'`, width = 15 vox, height = 5 vox, clearance = 2.50m)
  mountCloth(g, 'front', d + 4, a + 24, GRADE + 45, 15, 5, PAL.shutterTeal, 0.2, P, clothSpecs, 'awning', 1);
  mountCloth(g, 'front', d + 4, b - 24, GRADE + 45, 15, 5, PAL.awningCream, 0.9, P, clothSpecs, 'awning', 1);
  // 1 central 2F balcony fascia valance (`kind: 'awning'`, width = 20 vox, height = 5 vox, clearance = 2.75m)
  mountCloth(g, 'front', BAL_Z1 + 1, mid, FLOOR2_Y - 1, 20, 5, PAL.crimsonVelvet, 1.5, P, clothSpecs, 'awning', 1);
  // 3 solid-pier guild banners strictly clear of all windows & shutters
  mountCloth(g, 'front', jD, a + 9, FLOOR2_Y + 38, 8, 22, PAL.shutterTeal, 0.5, P, clothSpecs, 'banner', 5);
  mountCloth(g, 'front', jD, b - 9, FLOOR2_Y + 38, 8, 22, PAL.bannerGold, 1.4, P, clothSpecs, 'banner', 5);
  mountCloth(g, 'right', jB, zMid, FLOOR2_Y + 38, 8, 22, PAL.shutterTeal, 2.2, P, clothSpecs, 'banner', 5);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const doorBuilt = buildKineticSubmesh(
    DOOR_LEAF_NODE,
    buildDoorLeafSubGrid(P),
    [mid - DOOR_HALF, GRADE + 1, d - 16],
    [mid - DOOR_HALF + 1.5, GRADE + 1, d - 3.5],
    occ,
    lodLevel,
    ctx,
  );
  const signBuilt = buildKineticSubmesh(
    SIGNBOARD_NODE,
    buildSignboardSubGrid(P),
    [SIGN_X + 3, SIGN_Y - 16, SIGN_Z - 1],
    [SIGN_X + 9.5, SIGN_Y, SIGN_Z + 0.5],
    occ,
    lodLevel,
    ctx,
  );
  const rackBuilt = buildKineticSubmesh(
    DRYING_RACK_NODE,
    buildDryingRackSubGrid(P),
    [a + 36, PLATE - 18, zMid - 2],
    [a + 44.5, PLATE - 2, zMid + 0.5],
    occ,
    lodLevel,
    ctx,
  );
  const chestBuilt = buildKineticSubmesh(
    STRINGS_CHEST_NODE,
    buildStringsChestLidSubGrid(P),
    [a + 21, FLOOR2_Y + 9, c + 14],
    [a + 28.5, FLOOR2_Y + 9, c + 14.5],
    occ,
    lodLevel,
    ctx,
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: doorBuilt.pivotWorld,
      ...(doorBuilt.bounds ? { bounds: doorBuilt.bounds } : {}),
    }),
    Object.freeze({ ...kineticParts[1], pivot: signBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: rackBuilt.pivotWorld }),
    Object.freeze({
      ...kineticParts[3],
      pivot: chestBuilt.pivotWorld,
      ...(chestBuilt.bounds ? { bounds: chestBuilt.bounds } : {}),
    }),
  ]);

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    chimneyFlue: Object.freeze({
      continuousHollowFlue: true,
      flueCenterX: lx((flueX0 + flueX1) * 0.5),
      flueCenterZ: lz(zMid),
      hearthFloorY: ly(GRADE + 2),
      chimneyCrownY: ly(CHIMNEY_TOP_Y),
    }),
  });

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Single-shift slope-ready plinth (guards against h.bounds === h.object3D.bounds alias)
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      if (buf?.positions) {
        for (let i = 1; i < buf.positions.length; i += 3) {
          buf.positions[i] += ORIGIN_Y;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(doorBuilt.node, signBuilt.node, rackBuilt.node, chestBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.groundOffsetY = 0;
  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = builtInteriorMeta;
  h.paletteAccentHex = shadeColorHex(PAL.roofTeal, 1.0);
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.buildingMeta = buildingMeta;
  h.colliders = colliders;
  h.architecture = architecture;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([F1_M, F2_M]);
const _ROOMKIT_STATUS = 'enterable';
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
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
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.atomicSpec = atomicSpec;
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
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
