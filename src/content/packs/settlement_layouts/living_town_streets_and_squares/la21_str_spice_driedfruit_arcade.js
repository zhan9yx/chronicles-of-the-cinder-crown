/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la21_str_spice_driedfruit_arcade.js
 * Unified Single Gold Version (Batch L2-Arch #37) — Striped-Awning Spice and Dried-Fruit Arcade:
 * `c8_str_spice_driedfruit_arcade` (香料干果廊 / Striped-Awning Spice and Dried-Fruit Arcade).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `thatch`, `glaze`, `foliage`, `fabric`,
 *   `silk`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent sandstone ashlar, warm lime plaster, cedar half-timbering, striped
 *   woven bazaar canopies (`fabric` over timber rafters), terracotta-and-copper roofing (`tile`),
 *   and glazed celadon/terracotta amphorae (`glaze`) tuned for >= 85% LOD0 retention, <= 5 MB
 *   strict Atlas GLB, and proper LOD1 downsampling (`lod1Verts < lod0Verts`).
 * - Slope-ready 1.0m solid masonry foundation skirt (`GRADE = 16`, `ORIGIN_Y = -1.0m` with
 *   single-shift guard), cobbled street apron, 3-bay vaulted front sandstone arcade (2.0m clear
 *   walkable arches) + twin side end-arches framed via `ArchitecturalRelief` (`steppedPier`,
 *   `archRing` with 8-arg `semanticWallFrame`), 8 heaped spice & dried-fruit hoppers, hanging
 *   chili & garlic garlands, recessed shopfront doorway, and rear storeroom with brass scales.
 * - 4-way jettied 2F spice-merchant drying loft with 3 projecting carved timber oriel bay windows,
 *   verdigris copper bay hoods, rear 1F service canopy & 2F herb-drying balcony, West/East gable
 *   louver dormers, 4 pitched terracotta roof dormers, and solid cedar interior staircase.
 * - Zero occluded glass across all 19 windows/oriels/dormers (`+0.5 + sign * d` offset), zero
 *   floating/dropped/shifted/declipped cloth across 3 vertical eave awning valances (`kind: 'awning'`)
 *   and 4 solid-pier bazaar guild banners (`kind: 'banner'`, all RGB <= 0xf0), plus 1 separable
 *   compact `VoxelCraftGrid` kinetic submesh (`spice_arcade_brass_lantern`).
 * - Reconciled 8-socket / 7-port union (`la21 + p3b`), `storageProfile` (`slots: 16`), `roomKit`,
 *   and frozen 10-field `frontageSpec` on all 5 required sites (never attached onto `atomicSpec`).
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

export const id = 'c8_str_spice_driedfruit_arcade';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft grain
const GRADE = 16; // 1.00m solid masonry foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_GLAZE = 'glaze';
const MAT_FOLIAGE = 'foliage';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const LANTERN_NODE = 'spice_arcade_brass_lantern';

const DIM_X = 216;
const DIM_Y = 172;
const DIM_Z = 164;

const PLAN_A = 32;
const PLAN_B = 184;
const PLAN_C = 32;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 80
const ARCADE_BACK_Z = 84; // Dividing shopfront wall between front colonnade and rear storeroom

const FLOOR1_Y = 18; // +0.125m sandstone arcade paving
const FLOOR2_Y = 72; // +3.50m 2F cantilevered spice-merchant loft
const PLATE_Y = 116; // +6.25m eave plate
const RIDGE_Y = 148; // +8.25m terracotta gable ridge

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 21..195 (175 vox -> cx = 108.5), Z = 20..144 (125 vox -> cz = 82.5)
const NOM_CX = 108.5;
const NOM_CZ = 82.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = nomY(FLOOR1_Y); // +0.125m
const F2_M = nomY(FLOOR2_Y); // +3.50m
const STORY1_M = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.375m
const STORY2_M = r4((PLATE_Y - FLOOR2_Y) * VS); // 2.75m

const PAL = Object.freeze({
  plinthA: 0x6b6154,
  plinthB: 0x544b40,
  plinthTrim: 0x877b6c,
  cobbleA: 0x706c64,
  cobbleB: 0x5c5851,
  sandstoneA: 0xd6c4a3,
  sandstoneB: 0xbfa986,
  sandstoneTrim: 0xe6d7bc,
  wallPrimary: 0xded6c6,
  wallSecondary: 0xc8bea9,
  timberDark: 0x473120,
  timberLight: 0x75543a,
  crateWood: 0x946d49,
  wickerStraw: 0xcca85c,
  terracotta: 0xab593b,
  roofAlt: 0x8c452c,
  roofCopper: 0x3f7066,
  roofRidge: 0xc99a47,
  celadon: 0x7da394,
  shutterBlue: 0x3b5c73,
  clothRed: 0x9c3b36, // RGB <= 0xf0
  clothCream: 0xe4dac4, // RGB <= 0xf0
  clothIndigo: 0x374e78, // RGB <= 0xf0
  clothOchre: 0xcc8c3b, // RGB <= 0xf0
  spiceTurmeric: 0xe2a424,
  spicePaprika: 0xb83728,
  spicePistachio: 0x5c8f4a,
  spiceRaisin: 0x63334d,
  metalIron: 0x343943,
  metalBronze: 0xc99a47,
  windowGlow: 0xffcc73,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.0625,
  depthM: 7.8125,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'three_bay_sandstone_bazaar_colonnade_with_striped_awnings',
      planeCoordM: 3.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.0625,
      flushFace: false,
      cornerType: 'stepped_sandstone_arcade_piers',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'service_alley_canopy_and_drying_balcony_rear',
      planeCoordM: -3.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.0625,
      flushFace: false,
      cornerType: 'stepped_sandstone_buttresses',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_colonnade_end_arch_and_storeroom_flank',
      planeCoordM: -5.5313,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.8125,
      flushFace: false,
      cornerType: 'open_end_arch_colonnade',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_colonnade_end_arch_and_storeroom_flank',
      planeCoordM: 5.5313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.8125,
      flushFace: false,
      cornerType: 'open_end_arch_colonnade',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_spice_arcade_entry',
      portId: 'spice_arcade_shop_door',
      role: 'front_central_bazaar_arcade_arch',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.5,
      thresholdY: F1_M,
    }),
    Object.freeze({
      socketId: 'spice_arcade_north_door_socket',
      portId: 'spice_arcade_north_door',
      role: 'rear_alley_service_arch',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.5,
      clearHeightM: 2.25,
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_spice_driedfruit_arcade',
      minX: -5.5313,
      maxX: 5.5313,
      minZ: -3.9063,
      maxZ: 3.9063,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'slope_ready_sandstone_arcade_plinth_and_street_cobble',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'arcade_masonry_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, F1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'arcade_sandstone_colonnade_storey',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_civic_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([F1_M, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'arcade_half_timber_drying_loft',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([F2_M, nomY(PLATE_Y)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_spice_arcade_brass_lantern',
      kind: 'hanging_bazaar_lantern',
      at: Object.freeze([nomX(PLAN_MID + 0.5), nomY(57.0), nomZ(PLAN_D - 3.0)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(44),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 815,
  name: '香料干果廊',
  nameEn: 'Striped-Awning Spice and Dried-Fruit Arcade',
  category: 'building',
  districtRole: 'bazaar_street',
  paletteKey: 'bazaar_sandstone_saffron_ochre_gold',
  stories: 2,
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.5,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  ridge: RIDGE_Y,
  span: Object.freeze([177, 158, 125]),
  minY: ORIGIN_Y,
  doorW: 2.0,
  doorH: 2.5,
  voxelSize: VS,
  voxelSizeMeters: VS,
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
  floors: Object.freeze([0, F2_M]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({ width: 2.0, height: 2.5 }),
  doorBaseY: F1_M,
  door: Object.freeze({
    cellX: PLAN_MID,
    cellY: FLOOR1_Y,
    cellZ: PLAN_D,
    widthCells: 32,
    heightCells: 40,
  }),
  plan: Object.freeze({
    minX: nomX(PLAN_A + 4),
    maxX: nomX(PLAN_B - 4),
    minZ: nomZ(PLAN_C + 4),
    maxZ: nomZ(PLAN_D - 4),
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: PLAN_MID,
    grade: GRADE,
    plate: PLATE_Y,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_spice_arcade_colonnade_1f',
      name: '一层香料干果拱廊通道',
      floor: 1,
      floorY: F1_M,
      ceilingY: nomY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: nomX(PLAN_A + 4),
        maxX: nomX(PLAN_B - 4),
        minZ: nomZ(ARCADE_BACK_Z + 2),
        maxZ: nomZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'three_bay_sandstone_arcade_walkway',
        'eight_heaped_spice_and_driedfruit_bins',
        'glazed_ceramic_spice_amphorae',
        'hanging_chili_and_garlic_garlands',
      ]),
    }),
    Object.freeze({
      id: 'rear_spice_storeroom_1f',
      name: '一层后部香料库房',
      floor: 1,
      floorY: F1_M,
      ceilingY: nomY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: nomX(PLAN_A + 4),
        maxX: nomX(PLAN_B - 4),
        minZ: nomZ(PLAN_C + 4),
        maxZ: nomZ(ARCADE_BACK_Z - 2),
      }),
      passable: true,
      features: Object.freeze([
        'burlap_spice_sack_stacks',
        'brass_balance_weighing_table',
        'interior_cedar_staircase',
      ]),
    }),
    Object.freeze({
      id: 'upper_merchant_drying_loft_2f',
      name: '二层悬挑商铺与晾晒阁楼',
      floor: 2,
      floorY: F2_M,
      ceilingY: nomY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: nomX(PLAN_A + 4),
        maxX: nomX(PLAN_B - 4),
        minZ: nomZ(PLAN_C + 4),
        maxZ: nomZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'herb_and_fruit_drying_racks',
        'stained_glass_oriel_bay_windows',
        'merchant_ledger_desk',
        'stairwell_balustrade',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(PLAN_MID + 0.5), nomY(57.0), nomZ(PLAN_D - 3.0)]),
    amplitude: 0.14,
    speed: 1.5,
    phase: 0.15,
    description: '中央砂岩拱门下镂空黄铜悬吊市集花灯',
  }),
]);

function makeSocket(sid, approach, contact, exit, extra = {}) {
  return Object.freeze({
    id: sid,
    ...extra,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  });
}

export const interactionSockets = Object.freeze([
  makeSocket(
    'sock_spice_arcade_entry',
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 14)],
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D)],
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 18)],
    { role: 'entry' },
  ),
  makeSocket(
    'sock_spice_arcade_station',
    [nomX(PLAN_MID - 24), F1_M, nomZ(ARCADE_BACK_Z + 18)],
    [nomX(PLAN_MID - 24), nomY(FLOOR1_Y + 14), nomZ(ARCADE_BACK_Z + 8)],
    [nomX(PLAN_MID - 24), F1_M, nomZ(ARCADE_BACK_Z + 22)],
    { role: 'station' },
  ),
  makeSocket(
    'spice_arcade_shop_door_socket',
    [nomX(PLAN_MID), F1_M, nomZ(ARCADE_BACK_Z + 10)],
    [nomX(PLAN_MID), F1_M, nomZ(ARCADE_BACK_Z)],
    [nomX(PLAN_MID), F1_M, nomZ(ARCADE_BACK_Z - 10)],
  ),
  makeSocket(
    'spice_arcade_north_door_socket',
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_C - 10)],
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_C)],
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_C + 10)],
  ),
  makeSocket(
    'spice_arcade_brass_lantern_socket',
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D - 8)],
    [nomX(PLAN_MID), nomY(50), nomZ(PLAN_D - 3)],
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D - 12)],
    { part: LANTERN_NODE },
  ),
  makeSocket(
    'spice_weighing_counter_socket',
    [nomX(PLAN_MID - 16), F1_M, nomZ(PLAN_C + 28)],
    [nomX(PLAN_MID - 24), F1_M, nomZ(PLAN_C + 22)],
    [nomX(PLAN_MID - 12), F1_M, nomZ(PLAN_C + 28)],
  ),
  makeSocket(
    'spice_burlap_storage_socket',
    [nomX(PLAN_A + 28), F1_M, nomZ(PLAN_C + 22)],
    [nomX(PLAN_A + 18), F1_M, nomZ(PLAN_C + 18)],
    [nomX(PLAN_A + 32), F1_M, nomZ(PLAN_C + 22)],
  ),
  makeSocket(
    'spice_arcade_lights_socket',
    [nomX(60), F1_M, nomZ(PLAN_D - 8)],
    [nomX(60), nomY(50), nomZ(PLAN_D - 3)],
    [nomX(60), F1_M, nomZ(PLAN_D - 12)],
  ),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 16,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spice_driedfruit_arcade_station',
      kind: 'station',
      domain: 'spice_arcade',
      socket: 'sock_spice_arcade_station',
      at: Object.freeze([nomX(PLAN_MID - 24), nomY(FLOOR1_Y + 14), nomZ(ARCADE_BACK_Z + 8)]),
    }),
    Object.freeze({
      id: 'spice_arcade_shop_door',
      kind: 'door',
      socket: 'spice_arcade_shop_door_socket',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(ARCADE_BACK_Z)]),
    }),
    Object.freeze({
      id: 'spice_arcade_north_door',
      kind: 'door',
      socket: 'spice_arcade_north_door_socket',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'spice_arcade_brass_lantern',
      kind: 'control',
      socket: 'spice_arcade_brass_lantern_socket',
      node: LANTERN_NODE,
      at: Object.freeze([nomX(PLAN_MID), nomY(50), nomZ(PLAN_D - 3)]),
    }),
    Object.freeze({
      id: 'spice_weighing_counter',
      kind: 'counter',
      socket: 'spice_weighing_counter_socket',
      at: Object.freeze([nomX(PLAN_MID - 24), F1_M, nomZ(PLAN_C + 22)]),
    }),
    Object.freeze({
      id: 'spice_burlap_storage',
      kind: 'storage',
      socket: 'spice_burlap_storage_socket',
      accepts: Object.freeze(['spice', 'fruit', 'food', 'ingredient']),
      slots: 16,
      at: Object.freeze([nomX(PLAN_A + 18), F1_M, nomZ(PLAN_C + 18)]),
    }),
    Object.freeze({
      id: 'spice_arcade_lights',
      kind: 'light',
      socket: 'spice_arcade_lights_socket',
      at: Object.freeze([nomX(60), nomY(50), nomZ(PLAN_D - 3)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters (step = 2 / 6x12-8x16 micro-grain)
// =========================================================================

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeArcadePainters() {
  const sandBrush = paint('ashlar', PAL.sandstoneA);
  const plinthBrush = paint('ashlar', PAL.plinthA);
  const plasterBrush = paint('plaster', PAL.wallPrimary);
  const terraBrush = paint('tile', PAL.terracotta);
  const copperBrush = paint('tile', PAL.roofCopper);

  const makeAshlar = (plane, hexA, hexB, brush, blockW = 16, courseH = 8) => (x, y, z) => {
    const u = plane === 'xy' ? x : plane === 'zy' ? z : x;
    const v = plane === 'xz' ? z : y;
    const cy = Math.floor(v / courseH);
    const shift = (cy & 1) * (blockW >> 1);
    const cx = Math.floor((u + shift) / blockW);
    const base = ((cx + cy) & 1) === 0 ? hexA : hexB;
    const damp = plane !== 'xz' && y <= GRADE + 10 ? 0.91 + 0.09 * Math.max(0, (y - GRADE) / 10) : 1.0;
    const micro = 0.95 + (Math.round(hash3(cx, cy, plane === 'xy' ? 7 : 19) * 3) / 3) * 0.1;
    if ((cx + cy) % 7 === 0) return shadeColorHex(brush(cx * 3, cy * 2, 0), damp * 0.96);
    return shadeColorHex(base, micro * damp);
  };

  const makePlaster = (plane, hexA, hexB, band = 18) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const bu = Math.floor(u / band);
    const by = Math.floor(y / band);
    const base = ((bu + by) & 1) === 0 ? hexA : hexB;
    const micro = 0.97 + hash3(bu, by, plane === 'xy' ? 29 : 41) * 0.06;
    if ((bu + by) % 5 === 0) return shadeColorHex(plasterBrush(bu * 3, by * 3, 0), micro);
    return shadeColorHex(base, micro);
  };

  return {
    plinthXY: makeAshlar('xy', PAL.plinthA, PAL.plinthB, plinthBrush, 16, 8),
    plinthZY: makeAshlar('zy', PAL.plinthA, PAL.plinthB, plinthBrush, 16, 8),
    cobbleXZ: makeAshlar('xz', PAL.cobbleA, PAL.cobbleB, plinthBrush, 10, 10),
    sandstoneXY: makeAshlar('xy', PAL.sandstoneA, PAL.sandstoneB, sandBrush, 16, 8),
    sandstoneZY: makeAshlar('zy', PAL.sandstoneA, PAL.sandstoneB, sandBrush, 16, 8),
    sandstoneXZ: makeAshlar('xz', PAL.sandstoneA, PAL.sandstoneB, sandBrush, 12, 12),
    sandstoneTrim: (x, y, z) => shadeColorHex(PAL.sandstoneTrim, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.09),
    plasterXY: makePlaster('xy', PAL.wallPrimary, PAL.wallSecondary, 18),
    plasterZY: makePlaster('zy', PAL.wallPrimary, PAL.wallSecondary, 18),
    timberDark: (x, y, z) => shadeColorHex(PAL.timberDark, 0.94 + hash3(x >> 3, y >> 3, z >> 3) * 0.11),
    timberLight: (x, y, z) => shadeColorHex(PAL.timberLight, 0.94 + hash3(x >> 3, y >> 3, z >> 3) * 0.11),
    crateWood: (x, y, z) => shadeColorHex(PAL.crateWood, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    wicker: (x, y, z) => shadeColorHex(PAL.wickerStraw, 0.93 + hash3(x >> 2, y >> 2, z >> 2) * 0.12),
    roofTile: (x, y, z) => {
      const course = Math.floor(y / 6);
      const colIdx = Math.floor((x - PLAN_A) / 14);
      if ((colIdx + course) % 9 === 0) return shadeColorHex(copperBrush(colIdx * 2, course * 2, 0), 0.96);
      const base = ((course + colIdx) & 1) === 0 ? PAL.terracotta : PAL.roofAlt;
      if ((course + colIdx) % 6 === 0) return shadeColorHex(terraBrush(colIdx * 2, course * 2, 0), 0.97);
      return shadeColorHex(base, 0.94 + hash3(colIdx, course, 17) * 0.11);
    },
    roofCopper: (x, y, z) => shadeColorHex(PAL.roofCopper, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    terracottaGlaze: (x, y, z) => shadeColorHex(PAL.terracotta, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.1),
    celadonGlaze: (x, y, z) => shadeColorHex(PAL.celadon, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.1),
    shutter: (x, y, z) => shadeColorHex(PAL.shutterBlue, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    iron: (x, y, z) => shadeColorHex(PAL.metalIron, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    bronze: (x, y, z) => shadeColorHex(PAL.metalBronze, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    clothRed: (x, y, z) => shadeColorHex(PAL.clothRed, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    clothCream: (x, y, z) => shadeColorHex(PAL.clothCream, 0.96 + hash3(x >> 2, y >> 2, z >> 2) * 0.07),
    clothIndigo: (x, y, z) => shadeColorHex(PAL.clothIndigo, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    clothOchre: (x, y, z) => shadeColorHex(PAL.clothOchre, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    windowGlow: PAL.windowGlow,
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

function carveBazaarWindow(g, face, plane, center, sillY, wHalf, h, P, glassSpecs, withShutters = true) {
  const topY = sillY + h;
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, plane, MAT_TIMBER);

  // Dressed sandstone sill, corbels & lintel
  stampStone(center - wHalf - 2, sillY - 2, -1, center + wHalf + 2, sillY - 1, 3, P.sandstoneTrim, MAT_ASHLAR);
  stampStone(center - wHalf - 2, topY + 1, -1, center + wHalf + 2, topY + 2, 3, P.sandstoneTrim, MAT_ASHLAR);
  stampTimber(center - wHalf - 2, sillY, -1, center - wHalf - 1, topY, 1, P.timberDark, MAT_TIMBER);
  stampTimber(center + wHalf + 1, sillY, -1, center + wHalf + 2, topY, 1, P.timberDark, MAT_TIMBER);

  // Carve full cavity strictly AFTER outer frame (d = -5..+2)
  clearWall(g, face, plane, center - wHalf, sillY, -5, center + wHalf, topY, 2);

  // Recessed interior warm glow at d = -5 (strictly behind glass at d = -2.6)
  stampStone(center - wHalf + 1, sillY + 1, -5, center + wHalf - 1, topY - 1, -5, P.windowGlow, MAT_LAMP);

  // Flush cedar mullion cross at d = 0
  stampTimber(center, sillY, 0, center, topY, 0, P.timberDark, MAT_TIMBER);
  stampTimber(center - wHalf, sillY + Math.floor(h * 0.5), 0, center + wHalf, sillY + Math.floor(h * 0.5), 0, P.timberDark, MAT_TIMBER);

  if (withShutters) {
    stampTimber(center - wHalf - 5, sillY, 1, center - wHalf - 3, topY, 2, P.shutter, MAT_TIMBER);
    stampTimber(center + wHalf + 3, sillY, 1, center + wHalf + 5, topY, 2, P.shutter, MAT_TIMBER);
  }

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: sillY + h * 0.5,
    d: -2.6,
    size: [r4(wHalf * 2 * VS), r4(h * VS)],
    tint: 0xffd98a,
  });
}

function buildFoundationAndColonnade(g, P, glassSpecs, clothSpecs) {
  // 1. Deep grounded masonry foundation skirt (y = 0..GRADE) + street cobble apron
  g.box(PLAN_A - 10, 0, PLAN_C - 12, PLAN_B + 10, GRADE - 1, PLAN_D + 16, P.plinthXY, MAT_STONE);
  g.box(PLAN_A - 10, GRADE, PLAN_C - 12, PLAN_B + 10, GRADE, PLAN_D + 16, P.cobbleXZ, MAT_STONE);

  // Raised warm sandstone colonnade paving slab (y = GRADE + 1..FLOOR1_Y)
  g.box(PLAN_A - 2, GRADE + 1, PLAN_C - 2, PLAN_B + 2, FLOOR1_Y - 1, PLAN_D + 4, P.plinthXY, MAT_ASHLAR);
  g.box(PLAN_A - 2, FLOOR1_Y, PLAN_C - 2, PLAN_B + 2, FLOOR1_Y, PLAN_D + 4, P.sandstoneXZ, MAT_ASHLAR);

  // 2. Three-Bay Carved Sandstone Arcade (Front z = PLAN_D - 5..PLAN_D)
  g.box(PLAN_A, FLOOR1_Y + 1, PLAN_D - 5, PLAN_B, FLOOR2_Y, PLAN_D, P.sandstoneXY, MAT_ASHLAR);

  const frontStamp = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const archCenters = [60, 108, 156];
  const archR = 16;
  const archSpring = FLOOR1_Y + 26; // 44

  for (const [idx, cx] of archCenters.entries()) {
    archRing(frontStamp, {
      center: cx,
      spring: archSpring,
      radius: archR,
      thickness: 4,
      depth: 4,
      stone: P.sandstoneTrim,
      joint: P.plinthXY,
      key: P.bronze,
    });
    // Carve 3 front vaulted arches strictly AFTER archRing (each 2.0m clear width x 2.5m clear height)
    g.clearBox(cx - archR, FLOOR1_Y + 1, PLAN_D - 7, cx + archR, archSpring, PLAN_D + 3);
    for (let dx = -archR; dx <= archR; dx += 1) {
      const ah = Math.round(Math.sqrt(Math.max(0, archR * archR - dx * dx)) * 0.85);
      g.clearBox(cx + dx, archSpring, PLAN_D - 7, cx + dx, archSpring + ah, PLAN_D + 3);
    }

    // Hanging copper bazaar lantern under West & East arches (central arch holds separable kinetic `LANTERN_NODE`)
    const ly = archSpring + 6;
    if (cx !== PLAN_MID) {
      g.box(cx, ly + 4, PLAN_D - 3, cx, archSpring + 13, PLAN_D - 2, P.iron, MAT_FORGED);
      g.box(cx - 2, ly + 3, PLAN_D - 5, cx + 2, ly + 4, PLAN_D - 1, P.bronze, MAT_BRASS);
      g.box(cx - 1, ly - 1, PLAN_D - 4, cx + 1, ly + 2, PLAN_D - 3, P.windowGlow, MAT_LAMP);
      g.box(cx - 2, ly - 2, PLAN_D - 5, cx + 2, ly - 1, PLAN_D - 1, P.bronze, MAT_BRASS);
    } else {
      // Static ceiling iron hook inside central arch crown for kinetic `LANTERN_NODE`
      g.box(cx, 57, PLAN_D - 3, cx + 1, archSpring + 15, PLAN_D - 2, P.iron, MAT_FORGED);
    }

    // Sloped Striped Woven Bazaar Sun-Canopy (`MAT_FABRIC` over cedar rafters) + Vertical Eave Valance (`clothParts`, `kind: 'awning'`)
    const stripeMain = cx === 108 ? P.clothIndigo : cx === 60 ? P.clothRed : P.clothOchre;
    const valanceTint = cx === 108 ? PAL.clothIndigo : cx === 60 ? PAL.clothRed : PAL.clothOchre;
    for (let step = 0; step <= 9; step += 1) {
      const ay = FLOOR2_Y - 3 - Math.floor(step * 0.55); // 69 down to 64 -> >= 2.875m headroom!
      const az = PLAN_D + 1 + step; // 129..138
      // Timber rafters at outer edges and center
      for (const rx of [cx - 16, cx, cx + 16]) {
        g.box(rx, ay - 1, az, rx, ay - 1, az, P.timberDark, MAT_TIMBER);
      }
      // Alternating woven fabric canopy stripes (3 voxels wide)
      for (let sx = cx - 17; sx <= cx + 17; sx += 1) {
        const isCream = (Math.floor((sx - (cx - 17)) / 4) & 1) === 1;
        g.set(sx, ay, az, (isCream ? P.clothCream : stripeMain)(sx, ay, az), MAT_FABRIC);
      }
    }
    // Front awning eave bar (`z = PLAN_D + 10 = 138`, `y = 63..64`) with bronze suspension collars at t = -0.4, 0, +0.4
    const eaveZ = PLAN_D + 10; // 138
    const eaveY = FLOOR2_Y - 8; // 64
    const valW = r4(30 * VS); // 1.875m
    const valH = r4(8 * VS); // 0.50m
    g.box(cx - 17, eaveY, eaveZ, cx + 17, eaveY + 1, eaveZ, P.timberDark, MAT_TIMBER);
    for (const dx of [-12, 0, 12]) {
      g.box(cx + dx, eaveY, eaveZ, cx + dx, eaveY + 1, eaveZ, P.bronze, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [cx + 0.5, eaveY - (valH * 0.5) / VS, eaveZ + 0.72],
      rotation: [0, 0, 0],
      size: [valW, valH],
      tint: valanceTint,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.045,
      phase: r3(idx * 0.95 + 0.2),
    });
  }

  // Four heavy stepped sandstone arcade piers between/flanking the 3 front arches
  for (const px of [PLAN_A + 4, 84, 132, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.sandstoneXY, trim: P.sandstoneTrim });
  }

  // 3. West (-X), East (+X), Rear (-Z) 1F Sandstone Walls & Dividing Shopfront Wall
  g.box(PLAN_A, FLOOR1_Y + 1, PLAN_C, PLAN_A + 4, FLOOR2_Y, PLAN_D, P.sandstoneZY, MAT_ASHLAR);
  g.box(PLAN_B - 4, FLOOR1_Y + 1, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_D, P.sandstoneZY, MAT_ASHLAR);
  g.box(PLAN_A, FLOOR1_Y + 1, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_C + 4, P.sandstoneXY, MAT_ASHLAR);
  g.box(PLAN_A + 5, FLOOR1_Y + 1, ARCADE_BACK_Z - 3, PLAN_B - 5, FLOOR2_Y, ARCADE_BACK_Z, P.plasterXY, MAT_PLASTER);

  // Carve West & East passable colonnade end-arches (center z = 106, radius 13)
  const sideCz = 106;
  const sideR = 13;
  const leftStamp = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);
  archRing(leftStamp, { center: sideCz, spring: archSpring, radius: sideR, thickness: 4, depth: 4, stone: P.sandstoneTrim, joint: P.plinthZY, key: P.bronze });
  archRing(rightStamp, { center: sideCz, spring: archSpring, radius: sideR, thickness: 4, depth: 4, stone: P.sandstoneTrim, joint: P.plinthZY, key: P.bronze });
  g.clearBox(PLAN_A - 3, FLOOR1_Y + 1, sideCz - sideR, PLAN_A + 6, archSpring, sideCz + sideR);
  g.clearBox(PLAN_B - 6, FLOOR1_Y + 1, sideCz - sideR, PLAN_B + 3, archSpring, sideCz + sideR);
  for (let dz = -sideR; dz <= sideR; dz += 1) {
    const ah = Math.round(Math.sqrt(Math.max(0, sideR * sideR - dz * dz)) * 0.8);
    g.clearBox(PLAN_A - 3, archSpring, sideCz + dz, PLAN_A + 6, archSpring + ah, sideCz + dz);
    g.clearBox(PLAN_B - 6, archSpring, sideCz + dz, PLAN_B + 3, archSpring + ah, sideCz + dz);
  }

  // Inner arched shopfront doorway connecting arcade to rear spice storeroom
  g.clearBox(PLAN_MID - 12, FLOOR1_Y + 1, ARCADE_BACK_Z - 5, PLAN_MID + 12, FLOOR1_Y + 34, ARCADE_BACK_Z + 2);
  g.box(PLAN_MID - 14, FLOOR1_Y + 34, ARCADE_BACK_Z - 4, PLAN_MID + 14, FLOOR1_Y + 36, ARCADE_BACK_Z + 1, P.timberDark, MAT_TIMBER);

  // Rear (-Z) arched service doorway to alley
  const rearStamp = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  archRing(rearStamp, { center: PLAN_MID, spring: FLOOR1_Y + 24, radius: 12, thickness: 3, depth: 4, stone: P.sandstoneTrim, joint: P.plinthXY, key: P.bronze });
  g.clearBox(PLAN_MID - 12, FLOOR1_Y + 1, PLAN_C - 4, PLAN_MID + 12, FLOOR1_Y + 34, PLAN_C + 6);
}

function buildSpiceBinsAndArcadeCounters(g, P) {
  // Eight staggered oak spice & dried-fruit hoppers brimming with heaped colorful spices
  const spiceBins = [
    { x0: 44, x1: 56, col: PAL.spiceTurmeric, mat: MAT_THATCH },
    { x0: 58, x1: 70, col: PAL.spicePaprika, mat: MAT_THATCH },
    { x0: 72, x1: 84, col: PAL.spiceRaisin, mat: MAT_FOLIAGE },
    { x0: 86, x1: 94, col: PAL.spicePistachio, mat: MAT_FOLIAGE },
    { x0: 122, x1: 130, col: PAL.spiceTurmeric, mat: MAT_THATCH },
    { x0: 132, x1: 144, col: PAL.spiceRaisin, mat: MAT_FOLIAGE },
    { x0: 146, x1: 158, col: PAL.spicePaprika, mat: MAT_THATCH },
    { x0: 160, x1: 172, col: PAL.spicePistachio, mat: MAT_FOLIAGE },
  ];
  for (const [idx, bin] of spiceBins.entries()) {
    const zF = ARCADE_BACK_Z + (idx % 2 === 0 ? 12 : 10);
    g.box(bin.x0, FLOOR1_Y + 1, ARCADE_BACK_Z + 2, bin.x1, FLOOR1_Y + 11, zF, P.crateWood, MAT_TIMBER);
    g.box(bin.x0, FLOOR1_Y + 11, ARCADE_BACK_Z + 2, bin.x1, FLOOR1_Y + 12, zF, P.timberDark, MAT_TIMBER);
    g.box(bin.x0 + 1, FLOOR1_Y + 11, ARCADE_BACK_Z + 3, bin.x1 - 1, FLOOR1_Y + 13, zF - 1, bin.col, bin.mat);
    g.box(bin.x0 + 3, FLOOR1_Y + 14, ARCADE_BACK_Z + 5, bin.x1 - 3, FLOOR1_Y + 15, zF - 3, shadeColorHex(bin.col, 1.08), bin.mat);
  }

  // Glazed celadon & terracotta ceramic spice amphorae flanking the front arcade piers
  const jars = [
    { x: 40, z: 118, glaze: P.celadonGlaze },
    { x: 80, z: 118, glaze: P.terracottaGlaze },
    { x: 88, z: 118, glaze: P.celadonGlaze },
    { x: 128, z: 118, glaze: P.terracottaGlaze },
    { x: 136, z: 118, glaze: P.celadonGlaze },
    { x: 176, z: 118, glaze: P.terracottaGlaze },
  ];
  for (const j of jars) {
    g.box(j.x - 2, FLOOR1_Y + 1, j.z - 2, j.x + 2, FLOOR1_Y + 8, j.z + 2, j.glaze, MAT_GLAZE);
    g.box(j.x - 1, FLOOR1_Y + 9, j.z - 1, j.x + 1, FLOOR1_Y + 11, j.z + 1, j.glaze, MAT_GLAZE);
    g.box(j.x - 2, FLOOR1_Y + 11, j.z - 2, j.x + 2, FLOOR1_Y + 11, j.z + 2, P.wicker, MAT_THATCH);
  }

  // Hanging dried red chili peppers & garlic braids suspended from timber arcade cross-beams
  for (let gx = 46; gx <= 170; gx += 12) {
    if (Math.abs(gx - PLAN_MID) < 12) continue;
    const isChili = (gx / 12) % 2 === 0;
    g.box(gx, FLOOR2_Y - 12, ARCADE_BACK_Z + 4, gx + 1, FLOOR2_Y - 5, ARCADE_BACK_Z + 5, isChili ? PAL.spicePaprika : PAL.clothCream, MAT_FOLIAGE);
  }
}

function buildUpperMerchantLoftAndRoof(g, P, glassSpecs, clothSpecs) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // 1. 4-Way Jettied 2F Floor Deck & Carved Cedar Corbels
  g.box(jA, FLOOR2_Y - 3, jC, jB, FLOOR2_Y, jD, P.timberDark, MAT_TIMBER);
  g.box(PLAN_A + 5, FLOOR2_Y, PLAN_C + 5, PLAN_B - 5, FLOOR2_Y, PLAN_D - 5, P.timberLight, MAT_TIMBER);
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? PLAN_C : PLAN_D;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        g.box(x - 1, FLOOR2_Y - 8 + k, Math.min(zBase, zBase + side * proj), x + 1, FLOOR2_Y - 8 + k, Math.max(zBase, zBase + side * proj), P.timberDark, MAT_TIMBER);
      }
    }
  }
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 15) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? PLAN_A : PLAN_B;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        g.box(Math.min(xBase, xBase + side * proj), FLOOR2_Y - 8 + k, z - 1, Math.max(xBase, xBase + side * proj), FLOOR2_Y - 8 + k, z + 1, P.timberDark, MAT_TIMBER);
      }
    }
  }

  // 2. 2F Half-Timbered Spice Merchant Loft Walls (y = FLOOR2_Y + 1..PLATE_Y)
  g.box(jA, FLOOR2_Y + 1, jC, jB, PLATE_Y, jC + 3, P.plasterXY, MAT_PLASTER);
  g.box(jA, FLOOR2_Y + 1, jD - 3, jB, PLATE_Y, jD, P.plasterXY, MAT_PLASTER);
  g.box(jA, FLOOR2_Y + 1, jC, jA + 3, PLATE_Y, jD, P.plasterZY, MAT_PLASTER);
  g.box(jB - 3, FLOOR2_Y + 1, jC, jB, PLATE_Y, jD, P.plasterZY, MAT_PLASTER);

  for (const ry of [FLOOR2_Y + 1, FLOOR2_Y + 22, PLATE_Y - 2]) {
    g.box(jA, ry, jC, jB, ry + 1, jC + 1, P.timberDark, MAT_TIMBER);
    g.box(jA, ry, jD - 1, jB, ry + 1, jD, P.timberDark, MAT_TIMBER);
    g.box(jA, ry, jC, jA + 1, ry + 1, jD, P.timberDark, MAT_TIMBER);
    g.box(jB - 1, ry, jC, jB, ry + 1, jD, P.timberDark, MAT_TIMBER);
  }
  for (let x = jA; x <= jB; x += 19) {
    const x1 = Math.min(jB, x + 2);
    g.box(x, FLOOR2_Y + 1, jC, x1, PLATE_Y, jC + 1, P.timberDark, MAT_TIMBER);
    g.box(x, FLOOR2_Y + 1, jD - 1, x1, PLATE_Y, jD, P.timberDark, MAT_TIMBER);
  }
  for (let z = jC; z <= jD; z += 16) {
    const z1 = Math.min(jD, z + 2);
    g.box(jA, FLOOR2_Y + 1, z, jA + 1, PLATE_Y, z1, P.timberDark, MAT_TIMBER);
    g.box(jB - 1, FLOOR2_Y + 1, z, jB, PLATE_Y, z1, P.timberDark, MAT_TIMBER);
  }
  g.clearBox(jA + 4, FLOOR2_Y + 1, jC + 4, jB - 4, PLATE_Y - 2, jD - 4);

  // 3. Projecting 2F Carved Timber Oriel Bay Windows on Front Facade (x = 60, 108, 156)
  for (const bx of [60, 108, 156]) {
    g.box(bx - 12, FLOOR2_Y + 6, jD, bx + 12, FLOOR2_Y + 8, jD + 6, P.timberDark, MAT_TIMBER);
    g.box(bx - 12, FLOOR2_Y + 34, jD, bx + 12, FLOOR2_Y + 36, jD + 6, P.timberDark, MAT_TIMBER);
    g.box(bx - 12, FLOOR2_Y + 8, jD + 1, bx - 10, FLOOR2_Y + 34, jD + 6, P.timberDark, MAT_TIMBER);
    g.box(bx + 10, FLOOR2_Y + 8, jD + 1, bx + 12, FLOOR2_Y + 34, jD + 6, P.timberDark, MAT_TIMBER);
    // Mini verdigris copper-tile bay hood
    for (let step = 0; step < 6; step += 1) {
      g.box(bx - 13, FLOOR2_Y + 39 - Math.floor(step * 0.5), jD + 1 + step, bx + 13, FLOOR2_Y + 40 - Math.floor(step * 0.5), jD + 1 + step, P.roofCopper, MAT_TILE);
    }
    // Clear full oriel interior strictly AFTER framing & hood
    g.clearBox(bx - 9, FLOOR2_Y + 9, jD - 4, bx + 9, FLOOR2_Y + 33, jD + 6);
    // Warm interior amber backing at jD - 1 & flush outer mullions at jD + 5 (glass at d = -2.4 -> jD + 3.1)
    g.box(bx - 8, FLOOR2_Y + 10, jD, bx + 8, FLOOR2_Y + 32, jD, P.windowGlow, MAT_LAMP);
    g.box(bx, FLOOR2_Y + 9, jD + 5, bx, FLOOR2_Y + 33, jD + 5, P.timberDark, MAT_TIMBER);
    g.box(bx - 9, FLOOR2_Y + 21, jD + 5, bx + 9, FLOOR2_Y + 21, jD + 5, P.timberDark, MAT_TIMBER);
    glassSpecs.push({
      face: 'front',
      plane: jD + 5,
      u: bx + 0.5,
      v: FLOOR2_Y + 21.0,
      d: -2.4,
      size: [r4(16 * VS), r4(21 * VS)],
      tint: bx === 108 ? 0xffd98a : 0xffe49c,
    });
  }

  // 4. Main Terracotta-and-Copper Gable Roof + Twin Front & Rear Dormers
  const eaveA = jA - 7;
  const eaveB = jB + 7;
  const eaveC = jC - 7;
  const eaveD = jD + 7;
  const halfSpanZ = (eaveD - eaveC) * 0.5;
  const rise = RIDGE_Y - PLATE_Y;

  for (let z = eaveC; z <= eaveD; z += 1) {
    const dist = Math.abs(z - PLAN_ZMID);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * rise);
    g.box(eaveA, roofY, z, eaveB, roofY, z, P.roofTile, MAT_TILE);
    g.box(eaveA, roofY - 2, z, eaveB, roofY - 1, z, P.timberDark, MAT_TIMBER);
    if (z >= jC && z <= jD && roofY - 2 > PLATE_Y) {
      g.box(jA, PLATE_Y + 1, z, jA + 2, roofY - 2, z, P.plasterZY, MAT_PLASTER);
      g.box(jB - 2, PLATE_Y + 1, z, jB, roofY - 2, z, P.plasterZY, MAT_PLASTER);
      if (Math.abs((z - PLAN_ZMID) % 14) <= 1) {
        g.box(jA, PLATE_Y + 1, z, jA, roofY - 2, z, P.timberDark, MAT_TIMBER);
        g.box(jB, PLATE_Y + 1, z, jB, roofY - 2, z, P.timberDark, MAT_TIMBER);
      }
    }
  }
  // Exposed cedar rafter tails along South & North eaves
  for (let rx = eaveA + 4; rx <= eaveB - 4; rx += 10) {
    g.box(rx, PLATE_Y - 2, eaveC + 1, rx + 1, PLATE_Y, jC, P.timberDark, MAT_TIMBER);
    g.box(rx, PLATE_Y - 2, jD, rx + 1, PLATE_Y, eaveD - 1, P.timberDark, MAT_TIMBER);
  }
  // Gilded bronze ridge beam & finials
  g.box(eaveA - 1, RIDGE_Y, PLAN_ZMID - 1, eaveB + 1, RIDGE_Y + 2, PLAN_ZMID + 1, P.bronze, MAT_BRASS);
  for (const fx of [eaveA, eaveB]) {
    g.box(fx - 1, RIDGE_Y + 3, PLAN_ZMID - 1, fx + 1, RIDGE_Y + 9, PLAN_ZMID + 1, P.bronze, MAT_BRASS);
  }

  // Twin Front & Twin Rear Pitched Roof Dormer Windows carved strictly AFTER roof loop
  for (const side of [-1, 1]) {
    const face = side > 0 ? 'front' : 'rear';
    const faceZ = side > 0 ? jD - 2 : jC + 2;
    const innerZ = side > 0 ? jD - 18 : jC + 18;
    const za = Math.min(faceZ, innerZ);
    const zb = Math.max(faceZ, innerZ);
    for (const dx of [PLAN_MID - 32, PLAN_MID + 32]) {
      const yBase = PLATE_Y + 4;
      const yTop = PLATE_Y + 19;
      g.box(dx - 9, yBase, za, dx + 9, yTop, zb, P.plasterXY, MAT_PLASTER);
      g.box(dx - 9, yBase, faceZ, dx - 8, yTop, faceZ, P.timberDark, MAT_TIMBER);
      g.box(dx + 8, yBase, faceZ, dx + 9, yTop, faceZ, P.timberDark, MAT_TIMBER);
      for (let rx = -11; rx <= 11; rx += 1) {
        const dy = yTop + 7 - Math.round(Math.abs(rx) * 0.62);
        g.box(dx + rx, dy, Math.min(faceZ + side * 3, innerZ), dx + rx, dy + 1, Math.max(faceZ + side * 3, innerZ), P.roofTile, MAT_TILE);
      }
      clearWall(g, face, faceZ, dx - 5, yBase + 3, -5, dx + 5, yTop - 3, 2);
      const dStamp = semanticWallFrame(g, face, faceZ, MAT_TIMBER);
      dStamp(dx - 4, yBase + 4, -5, dx + 4, yTop - 4, -5, P.windowGlow, MAT_LAMP);
      dStamp(dx, yBase + 3, 0, dx, yTop - 3, 0, P.timberDark, MAT_TIMBER);
      glassSpecs.push({
        face,
        plane: faceZ,
        u: dx + 0.5,
        v: (yBase + yTop) * 0.5,
        d: -2.4,
        size: [r4(10 * VS), r4(9 * VS)],
        tint: 0xffd98a,
      });
    }
  }

  // 4 Vertical Colorful Bazaar Guild Banners mounted strictly on solid window-free 2F wall piers
  // Front piers between oriels (x = 84 & 132); Rear piers between rear windows (x = 82 & 134)
  const banW = r4(8 * VS); // 0.50m
  const banH = r4(22 * VS); // 1.375m
  const banners = [
    { gx: 84, rodY: PLATE_Y - 12, wallZ: jD, dir: 1, tint: PAL.clothOchre },
    { gx: 132, rodY: PLATE_Y - 12, wallZ: jD, dir: 1, tint: PAL.clothCream },
    { gx: 82, rodY: PLATE_Y - 10, wallZ: jC, dir: -1, tint: PAL.clothRed },
    { gx: 134, rodY: PLATE_Y - 10, wallZ: jC, dir: -1, tint: PAL.clothIndigo },
  ];
  banners.forEach((b, idx) => {
    const barZ = b.wallZ + b.dir * 1;
    const backingOuterZ = b.dir > 0 ? b.wallZ + 1 : b.wallZ;
    g.box(b.gx - 4, b.rodY, barZ, b.gx + 4, b.rodY + 1, barZ, P.iron, MAT_FORGED);
    for (const dx of [-3, 0, 3]) {
      g.box(b.gx + dx, b.rodY, barZ, b.gx + dx, b.rodY + 1, barZ, P.bronze, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [b.gx + 0.5, b.rodY - (banH * 0.5) / VS, backingOuterZ + b.dir * 0.72],
      rotation: [0, b.dir > 0 ? 0 : Math.PI, 0],
      size: [banW, banH],
      tint: b.tint,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.055,
      phase: r3(idx * 0.78 + 0.3),
    });
  });
}

function buildRearAndSideRelief(g, P, glassSpecs) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // Stepped sandstone corner & mid-wall buttresses on Rear, West, East
  const rearStamp = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);
  for (const px of [PLAN_A + 4, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 4]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.sandstoneXY, trim: P.sandstoneTrim });
  }
  for (const pz of [PLAN_C + 5, ARCADE_BACK_Z, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.sandstoneZY, trim: P.sandstoneTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.sandstoneZY, trim: P.sandstoneTrim });
  }

  // Rear (-Z) 1F service canopy porch & 2F projecting herb-drying balcony
  for (const px of [PLAN_MID - 16, PLAN_MID + 16]) {
    g.box(px - 2, FLOOR1_Y + 1, PLAN_C - 11, px + 2, FLOOR2_Y - 12, PLAN_C - 8, P.timberDark, MAT_TIMBER);
  }
  for (let step = 0; step <= 12; step += 1) {
    const py = FLOOR2_Y - 3 - Math.floor(step * 0.55);
    g.box(PLAN_MID - 20, py, PLAN_C - step, PLAN_MID + 20, py + 1, PLAN_C - step, P.roofTile, MAT_TILE);
  }
  g.box(PLAN_MID - 18, FLOOR2_Y - 1, jC - 8, PLAN_MID + 18, FLOOR2_Y + 1, jC - 1, P.timberDark, MAT_TIMBER);
  for (let bx = PLAN_MID - 16; bx <= PLAN_MID + 16; bx += 4) {
    g.box(bx, FLOOR2_Y + 2, jC - 8, bx + 1, FLOOR2_Y + 11, jC - 7, P.timberLight, MAT_TIMBER);
  }
  g.box(PLAN_MID - 18, FLOOR2_Y + 11, jC - 8, PLAN_MID + 18, FLOOR2_Y + 13, jC - 6, P.timberDark, MAT_TIMBER);

  // Recessed shuttered windows on Rear, West, East
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    carveBazaarWindow(g, 'rear', PLAN_C, wx, FLOOR1_Y + 18, 7, 20, P, glassSpecs);
    carveBazaarWindow(g, 'rear', jC, wx, FLOOR2_Y + 10, 7, 22, P, glassSpecs);
  }
  carveBazaarWindow(g, 'rear', jC, PLAN_MID, FLOOR2_Y + 10, 8, 22, P, glassSpecs);
  for (const wz of [58, 102]) {
    carveBazaarWindow(g, 'left', jA, wz, FLOOR2_Y + 10, 6, 22, P, glassSpecs);
    carveBazaarWindow(g, 'right', jB, wz, FLOOR2_Y + 10, 6, 22, P, glassSpecs);
  }
  carveBazaarWindow(g, 'left', PLAN_A, 58, FLOOR1_Y + 18, 6, 18, P, glassSpecs);
  carveBazaarWindow(g, 'right', PLAN_B, 58, FLOOR1_Y + 18, 6, 18, P, glassSpecs);

  // Projecting 2F pilasters & horizontal stringcourses on Rear, West, East
  for (const px of [PLAN_A + 4, PLAN_A + 46, PLAN_B - 46, PLAN_B - 4]) {
    g.box(px - 2, FLOOR2_Y + 1, jC - 3, px + 2, PLATE_Y, jC - 1, P.timberDark, MAT_TIMBER);
  }
  for (const pz of [34, 66, 94, 126]) {
    g.box(jA - 3, FLOOR2_Y + 1, pz - 2, jA - 1, PLATE_Y, pz + 2, P.timberDark, MAT_TIMBER);
    g.box(jB + 1, FLOOR2_Y + 1, pz - 2, jB + 3, PLATE_Y, pz + 2, P.timberDark, MAT_TIMBER);
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 36, PLATE_Y - 2]) {
    g.box(jA, sy, jC - 2, jB, sy + 1, jC - 1, P.timberLight, MAT_TIMBER);
    g.box(jA - 2, sy, jC, jA - 1, sy + 1, jD, P.timberLight, MAT_TIMBER);
    g.box(jB + 1, sy, jC, jB + 2, sy + 1, jD, P.timberLight, MAT_TIMBER);
  }

  // Projecting West & East gable louver dormers
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? jA - 6 : jB + 1;
    const gx1 = side < 0 ? jA - 1 : jB + 6;
    g.box(gx0, PLATE_Y + 2, PLAN_ZMID - 10, gx1, PLATE_Y + 15, PLAN_ZMID + 10, P.timberDark, MAT_TIMBER);
    g.clearBox(side < 0 ? gx0 : gx0 + 1, PLATE_Y + 5, PLAN_ZMID - 7, side < 0 ? gx1 - 1 : gx1, PLATE_Y + 12, PLAN_ZMID + 7);
    for (let ly = PLATE_Y + 6; ly <= PLATE_Y + 11; ly += 3) {
      g.box(gx0 + 1, ly, PLAN_ZMID - 7, gx1 - 1, ly, PLAN_ZMID + 7, P.timberLight, MAT_TIMBER);
    }
    for (let dz = -12; dz <= 12; dz += 1) {
      const hy = PLATE_Y + 22 - Math.round(Math.abs(dz) * 0.58);
      g.box(gx0 - (side < 0 ? 1 : 0), hy, PLAN_ZMID + dz, gx1 + (side > 0 ? 1 : 0), hy + 1, PLAN_ZMID + dz, P.roofTile, MAT_TILE);
    }
  }
}

function buildInteriorStoreroomAndStairs(g, P) {
  // 1F Rear Spice Storeroom burlap sack stacks & brass weighing table
  g.box(PLAN_A + 10, FLOOR1_Y + 1, PLAN_C + 10, PLAN_A + 28, FLOOR1_Y + 10, PLAN_C + 24, P.wicker, MAT_FABRIC);
  g.box(PLAN_A + 14, FLOOR1_Y + 11, PLAN_C + 12, PLAN_A + 24, FLOOR1_Y + 17, PLAN_C + 22, P.clothCream, MAT_FABRIC);
  g.box(PLAN_MID - 32, FLOOR1_Y + 1, PLAN_C + 16, PLAN_MID - 16, FLOOR1_Y + 10, PLAN_C + 28, P.timberDark, MAT_TIMBER);
  g.box(PLAN_MID - 25, FLOOR1_Y + 11, PLAN_C + 21, PLAN_MID - 23, FLOOR1_Y + 16, PLAN_C + 23, P.bronze, MAT_BRASS);

  // Solid 6-connected interior cedar staircase in North-East storeroom
  g.clearBox(146, FLOOR2_Y - 4, 40, 172, FLOOR2_Y + 2, 78);
  const steps = 26;
  for (let s = 0; s < steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 76 - Math.floor(s * 1.35);
    g.box(150, FLOOR1_Y + 1, sz - 2, 170, sy - 1, sz, P.timberDark, MAT_TIMBER);
    g.box(150, sy, sz - 2, 170, sy, sz, P.timberLight, MAT_TIMBER);
  }
  for (let bz = 40; bz <= 78; bz += 4) {
    g.box(145, FLOOR2_Y + 1, bz, 146, FLOOR2_Y + 11, bz, P.timberDark, MAT_TIMBER);
  }
  g.box(145, FLOOR2_Y + 11, 40, 147, FLOOR2_Y + 12, 78, P.timberLight, MAT_TIMBER);

  // 2F Herb & Dried-Fruit Drying Racks + Merchant Ledger Desk
  for (const rx of [56, 86]) {
    g.box(rx - 8, FLOOR2_Y + 1, PLAN_C + 12, rx + 8, FLOOR2_Y + 14, PLAN_C + 26, P.timberDark, MAT_TIMBER);
    g.box(rx - 7, FLOOR2_Y + 7, PLAN_C + 13, rx + 7, FLOOR2_Y + 9, PLAN_C + 25, PAL.spicePistachio, MAT_FOLIAGE);
    g.box(rx - 7, FLOOR2_Y + 13, PLAN_C + 13, rx + 7, FLOOR2_Y + 15, PLAN_C + 25, PAL.spiceTurmeric, MAT_THATCH);
  }
  g.box(PLAN_MID - 1, FLOOR2_Y + 18, PLAN_ZMID - 1, PLAN_MID + 1, FLOOR2_Y + 22, PLAN_ZMID + 1, P.windowGlow, MAT_LAMP);
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const W = g.dimX;
  const D = g.dimZ;
  const WD = W * D;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / WD);
    const rem = i - y * WD;
    const z = Math.floor(rem / W);
    const x = rem - z * W;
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

// =========================================================================
// Separable Compact Canonical Kinetic Submesh (`spice_arcade_brass_lantern`)
// =========================================================================

function buildBrassLanternGrid(P) {
  // Root coords: x = 106..110 (5), y = 46..56 (11), z = 123..127 (5) -> offset [106, 46, 123]
  const sg = new VoxelCraftGrid(5, 11, 5, { voxelSizeMeters: VS });
  sg.box(2, 8, 2, 2, 10, 2, P.iron, MAT_FORGED);
  sg.box(0, 7, 0, 4, 7, 4, P.bronze, MAT_BRASS);
  sg.box(1, 2, 1, 3, 6, 3, P.windowGlow, MAT_LAMP);
  sg.box(0, 1, 0, 4, 1, 4, P.bronze, MAT_BRASS);
  sg.box(2, 0, 2, 2, 0, 2, P.iron, MAT_FORGED);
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

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.0625,9.875,7.8125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_spice_arcade_colonnade_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":2.8,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_spice_arcade_colonnade_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_spice_arcade_colonnade_1f","floorId":0,"kind":"hall","x":-1.7345,"z":0,"hx":2.0655,"hz":2.8,"floorY":0,"ceiling":3.5},{"roomId":"ground_spice_arcade_colonnade_1f_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":2.8}],"connectors":[{"id":"door_alt_ground_spice_arcade_colonnade_1f_alcove","kind":"doorway","from":"ground_spice_arcade_colonnade_1f","to":"ground_spice_arcade_colonnade_1f_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.7345,0,0]},{"id":"ground_spice_arcade_colonnade_1f_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_spice_arcade_colonnade_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makeArcadePainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndColonnade(g, P, glassSpecs, clothSpecs);
  buildSpiceBinsAndArcadeCounters(g, P);
  buildUpperMerchantLoftAndRoof(g, P, glassSpecs, clothSpecs);
  buildRearAndSideRelief(g, P, glassSpecs);
  buildInteriorStoreroomAndStairs(g, P);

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

  const lanternBuilt = buildKineticSubmesh(LANTERN_NODE, buildBrassLanternGrid(P), [106, 46, 123], [PLAN_MID + 0.5, 57.0, PLAN_D - 3.0], occ, lodLevel, ctx);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: lanternBuilt.pivotWorld }),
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

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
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
    h.object3D.children.push(lanternBuilt.node);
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
  h.interiorMeta = interiorMeta;
  h.paletteAccentHex = shadeColorHex(PAL.terracotta, 0.94);
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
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
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
