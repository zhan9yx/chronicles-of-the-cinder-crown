/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la21_shop_tiered_archive_bookhall.js
 * Unified Single Gold Version (Batch L2-Arch #35) — Capital Archive & Scriptorium Shop:
 * `c8_shop_tiered_archive_bookhall` (Stepped Archive Bookhall / 阶梯书库与卷宗藏书楼).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (`stone`, `ashlar`, `plaster`,
 *   `timber`, `tile`, `forged_metal`, `iron`, `brass`, `fabric`, `silk`, `emissive_lamp`).
 *   Books, bindings, and parchment folios author strictly on `'fabric'` / `'silk'` (never `'paper'`).
 * - Orthogonal face-tangent classical craft (`plane: 'xy' | 'zy' | 'xz'`): solid slope-ready
 *   slate-granite plinth (`GRADE = 16`, `minY = -1.0m`, single Y-shift guard), South ceremonial
 *   steps with brass lamp pedestals, cut-stone 1F with rusticated corner quoins, carved dentil
 *   stringcourse, projecting South scroll-pediment portico (`>= 2.25m` clear height), East archive
 *   delivery doorway, jettied dark-walnut half-timbered 2F, West reading fireplace with continuous
 *   unobstructed hollow chimney flue (`y = 40..185`), walkable double-height reading atrium & U-shaped
 *   mezzanine gallery with inset bookcases, navy-slate pitched roof with gilded-brass finials, and
 *   raised glazed clerestory skylight monitor (posts outside glazing envelope, cleared after roof).
 * - One separable compact `VoxelCraftGrid` kinetic submesh (`bookhall_quill_signboard`,
 *   `mode: 'oscillate'`) with canonical semantic materials and exact integer voxel offset forwarded
 *   to `ctx.inspectGrid` (`0.0000m` Three.js + Atlas GLB parity).
 * - Post-sculpt `measureOccupied(g)` native alignment, `+0.5` glazing center offsets on all four
 *   facades (`occludedGlassCount === 0`), cloth tint RGB channels strictly `<= 0xf0`, forged-iron
 *   rods + contrasting brass collars (`t = -0.4, 0, +0.4`, `kind: 'awning'` valances + pier banners,
 *   `maxClothPinGapVoxels === 0.00`, `droppedBlocked === 0`, `shiftedOffOpening === 0`,
 *   `declipped === 0`).
 * - Reconciled `la21 + p3b` 8-socket/8-port union with exact `storageProfile.slots === 16`,
 *   `AtomicSpec` socket-to-port `part` symmetry, `roomKit`, and frozen 10-field pure-data
 *   `frontageSpec` exposed on all 5 required sites (never attached to `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports, zero static water.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c8_shop_tiered_archive_bookhall';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural voxel grain
const GRADE = 16; // 1.00m solid subterranean slate-granite plinth -> minY = -1.00m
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

const SIGN_NODE = 'bookhall_quill_signboard';

const DIM_X = 180;
const DIM_Y = 200;
const DIM_Z = 156;

const CX = 90;
const CZ = 78;

const PLAN_A = 18;
const PLAN_B = 162;
const PLAN_C = 18;
const PLAN_D = 138;

const FLOOR1_Y = 19; // top surface at y=20 -> +0.250m ground reading & archive floor (LOD0/LOD1 parity)
const FLOOR2_Y = 73; // top surface at y=74 -> +3.625m mezzanine wraparound book gallery (LOD0/LOD1 parity)
const PLATE = 124; // +6.750m cornice & roof eave plate
const RIDGE_Y = 162; // +9.125m main navy-slate ridge
const MONITOR_TOP = 187; // +10.6875m brass skylight monitor crest

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const r4 = (n) => Number(n.toFixed(4));
const toX = (gx) => r4((gx - HALF_X) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - HALF_Z) * VS);

const F1_M = toY(FLOOR1_Y + 1);
const F2_M = toY(FLOOR2_Y + 1);
const PLATE_M = toY(PLATE);
const STORY1_H = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.375m
const STORY2_H = r4((PLATE - FLOOR2_Y - 1) * VS); // 3.125m

// Classical Bookhall Palette (all cloth RGB channels strictly <= 0xf0)
const PAL = Object.freeze({
  foundDark: 0x3a3c47,
  foundMid: 0x4e505c,
  quoinStone: 0x7c8091,
  stoneTrim: 0xc2c6cf,
  wallCream: 0xe6ddd0,
  wallWarm: 0xcbbfac,
  walnutDark: 0x4f3524,
  walnutMid: 0x6b4a33,
  floorOakA: 0x9c7a56,
  floorOakB: 0x785c3f,
  shutterNavy: 0x364b69,
  awningNavy: 0x334d73,
  awningCream: 0xe6d8b0,
  roofNavy: 0x394963,
  roofAlt: 0x4a5e7d,
  brassGold: 0xb88f46,
  brassBright: 0xdea94b,
  tomeRed: 0x9c3d47,
  tomeGreen: 0x3b694a,
  tomeBlue: 0x344d73,
  ironDark: 0x2b2e38,
  lampGlow: 0xffcf5e,
  hearthFlame: 0xff8229,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.9375,
  depthM: 8.625,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'classical_scroll_portico_and_reading_hall_facade',
      planeCoordM: 4.3125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.9375,
      flushFace: false,
      cornerType: 'rusticated_slate_quoin_and_jettied_walnut_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'arched_scriptorium_rear_elevation',
      planeCoordM: -4.3125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.9375,
      flushFace: false,
      cornerType: 'rusticated_slate_quoin_and_jettied_walnut_timber',
    }),
    Object.freeze({
      side: 'left',
      kind: 'reading_hearth_chimney_west_gable',
      planeCoordM: -4.9688,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.625,
      flushFace: false,
      cornerType: 'cut_stone_chimney_buttress_and_gable',
    }),
    Object.freeze({
      side: 'right',
      kind: 'archive_side_delivery_door_east_gable',
      planeCoordM: 4.9688,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.625,
      flushFace: false,
      cornerType: 'rusticated_slate_quoin_and_gable',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'bookhall_south_portico_door_socket',
      portId: 'bookhall_south_portico_door',
      role: 'bookhall_south_scroll_portico',
      at: Object.freeze([toX(CX), F1_M, toZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(36 * VS),
      thresholdY: F1_M,
    }),
    Object.freeze({
      socketId: 'bookhall_east_side_door_socket',
      portId: 'bookhall_east_side_door',
      role: 'bookhall_east_archive_delivery_door',
      at: Object.freeze([toX(PLAN_B), F1_M, toZ(110)]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: r4(18 * VS),
      clearHeightM: r4(36 * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_tiered_archive_bookhall',
      minX: -4.9688,
      maxX: 4.9688,
      minZ: -4.3125,
      maxZ: 4.3125,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'classical_slate_granite_plinth_skirt',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'bookhall_slate_dado_and_warm_plaster_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dawncrest_slate_plaster',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'bookhall_jettied_walnut_half_timber_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dawncrest_walnut_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([F2_M, PLATE_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_bookhall_quill_signboard',
      kind: 'hanging_shop_sign',
      at: Object.freeze([toX(119.5), toY(62), toZ(PLAN_D + 4)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: toY(49),
    }),
    Object.freeze({
      id: 'fix_bookhall_step_lamp_w',
      kind: 'brass_pedestal_lantern',
      at: Object.freeze([toX(65), toY(35), toZ(144)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: toY(35),
    }),
    Object.freeze({
      id: 'fix_bookhall_step_lamp_e',
      kind: 'brass_pedestal_lantern',
      at: Object.freeze([toX(115), toY(35), toZ(144)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: toY(35),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '阶梯书库与卷宗藏书楼',
  nameEn: 'Stepped Archive Bookhall',
  lore: '两层古典石基与核桃木挑层半木构藏书楼，南设卷轴山花石拱门廊与黄铜柱灯，挑挂锻铁羽笔典籍招牌，内有双层挑空阅览大厅、U形环廊书阁与珍本讲台，西墙砌直通烟道阅览壁炉，顶冠铜脊海蓝板岩屋面与高窗采光天亭。',
  category: 'building',
  districtId: 'interior_shops_and_guild_rooms',
  premisesCategory: 'street_general_shop',
  paletteKey: 'bookhall_parchment_walnut_slate',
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
  doorW: r4(28 * VS),
  doorH: r4(36 * VS),
  doorClearWidthM: r4(28 * VS),
  doorClearHeightM: r4(36 * VS),
  frontageSpec,
  tags: Object.freeze(['premises', 'shop', 'bookhall', 'archive', 'library', 'leasable']),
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
  interiorMode: 'procedural',
  stories: 2,
  floors: Object.freeze([F1_M, F2_M]),
  plan: Object.freeze({
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: CX,
    grade: GRADE,
    plate: PLATE,
  }),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  doorBaseY: F1_M,
  doorClearanceMeters: Object.freeze({
    width: r4(28 * VS),
    height: r4(36 * VS),
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'bookhall_south_scroll_portico',
      side: 'front',
      x: toX(CX),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(36 * VS),
    }),
    Object.freeze({
      id: 'bookhall_east_archive_door',
      side: 'right',
      x: toX(PLAN_B),
      y: F1_M,
      z: toZ(110),
      clearWidthM: r4(18 * VS),
      clearHeightM: r4(36 * VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tiered_archive_hall',
      name: '一层阅览大厅与通顶书架区',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(72),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: F1_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(156), y: toY(72), z: toZ(132) }),
      }),
    }),
    Object.freeze({
      id: 'upper_mezzanine_scroll_gallery',
      name: '二层悬空环廊卷宗书阁',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: F2_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(156), y: PLATE_M, z: toZ(132) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'archive_mezzanine_walnut_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(38), y: F1_M, z: toZ(114) }),
      end: Object.freeze({ x: toX(38), y: F2_M, z: toZ(48) }),
      widthM: r4(14 * VS),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_reading_hearth', role: 'hearth', floor: 0, x: toX(30), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'central_reading_tables', role: 'reading_table', floor: 0, x: toX(CX), y: F1_M, z: toZ(82) }),
    Object.freeze({ id: 'north_tall_bookstacks', role: 'bookshelf', floor: 0, x: toX(CX), y: F1_M, z: toZ(32) }),
    Object.freeze({ id: 'mezzanine_scroll_desks', role: 'scriptorium', floor: 1, x: toX(CX), y: F2_M, z: toZ(36) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(119.5), toY(62.5), toZ(PLAN_D + 4.5)]),
    amplitude: 0.15,
    speed: 1.4,
  }),
]);

// Reconciled 8-socket union (`la21` primary + `p3b` legacy) with strict AtomicSpec `part` symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'archive_bookhall_station',
    role: 'trade',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: F1_M, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: F1_M, z: 3.375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: F1_M, z: 4.5 }) }),
  }),
  Object.freeze({
    id: 'bookhall_south_portico_door_socket',
    role: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(PLAN_D + 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(PLAN_D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(PLAN_D - 10) }) }),
  }),
  Object.freeze({
    id: 'bookhall_east_side_door_socket',
    role: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B + 10), y: F1_M, z: toZ(110) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B), y: F1_M, z: toZ(110) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B - 10), y: F1_M, z: toZ(110) }) }),
  }),
  Object.freeze({
    id: 'bookhall_quill_signboard_socket',
    role: 'control',
    part: SIGN_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(119.5), y: F1_M, z: toZ(PLAN_D + 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(119.5), y: toY(54), z: toZ(PLAN_D + 4.5) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(119.5), y: F1_M, z: toZ(PLAN_D + 15) }) }),
  }),
  Object.freeze({
    id: 'bookhall_lending_counter_socket',
    role: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(116), y: F1_M, z: toZ(116) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(126), y: F1_M, z: toZ(116) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(112), y: F1_M, z: toZ(116) }) }),
  }),
  Object.freeze({
    id: 'bookhall_rare_codex_lectern_socket',
    role: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: F2_M, z: toZ(78) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: F2_M, z: toZ(78) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(64), y: F2_M, z: toZ(78) }) }),
  }),
  Object.freeze({
    id: 'bookhall_scroll_archive_vault_socket',
    role: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: F2_M, z: toZ(112) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: F2_M, z: toZ(112) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(64), y: F2_M, z: toZ(112) }) }),
  }),
  Object.freeze({
    id: 'bookhall_reading_lamps_socket',
    role: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(90) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: toY(38), z: toZ(98) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(92) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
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
      id: 'archive_bookhall_trade',
      kind: 'station',
      domain: 'trade',
      socket: 'archive_bookhall_station',
      at: Object.freeze([0, F1_M, 3.375]),
    }),
    Object.freeze({
      id: 'bookhall_south_portico_door',
      kind: 'door',
      socket: 'bookhall_south_portico_door_socket',
      at: Object.freeze([toX(CX), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'bookhall_east_side_door',
      kind: 'door',
      socket: 'bookhall_east_side_door_socket',
      at: Object.freeze([toX(PLAN_B), F1_M, toZ(110)]),
    }),
    Object.freeze({
      id: 'bookhall_quill_signboard',
      kind: 'control',
      socket: 'bookhall_quill_signboard_socket',
      node: SIGN_NODE,
      at: Object.freeze([toX(119.5), toY(54), toZ(PLAN_D + 4.5)]),
    }),
    Object.freeze({
      id: 'bookhall_lending_counter',
      kind: 'counter',
      socket: 'bookhall_lending_counter_socket',
      at: Object.freeze([toX(126), F1_M, toZ(116)]),
    }),
    Object.freeze({
      id: 'bookhall_rare_codex_lectern',
      kind: 'text',
      socket: 'bookhall_rare_codex_lectern_socket',
      at: Object.freeze([toX(50), F2_M, toZ(78)]),
    }),
    Object.freeze({
      id: 'bookhall_scroll_archive_vault',
      kind: 'storage',
      socket: 'bookhall_scroll_archive_vault_socket',
      accepts: Object.freeze(['book', 'scroll', 'document', 'parchment']),
      slots: 16,
      at: Object.freeze([toX(50), F2_M, toZ(112)]),
    }),
    Object.freeze({
      id: 'bookhall_reading_lamps',
      kind: 'light',
      socket: 'bookhall_reading_lamps_socket',
      at: Object.freeze([toX(CX), toY(38), toZ(98)]),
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
  const foundDarkXY = makeOrthoPainter('ashlar', PAL.foundDark, 'xy', 6, 4);
  const foundMidXY = makeOrthoPainter('ashlar', PAL.foundMid, 'xy', 6, 4);
  const foundXZ = makeOrthoPainter('ashlar', PAL.foundMid, 'xz', 6, 6);
  const quoinXY = makeOrthoPainter('ashlar', PAL.quoinStone, 'xy', 6, 4);
  const quoinZY = makeOrthoPainter('ashlar', PAL.quoinStone, 'zy', 6, 4);
  const stoneTrimXY = makeOrthoPainter('ashlar', PAL.stoneTrim, 'xy', 4, 4);

  const wallWarmXY = makeOrthoPainter('plaster', PAL.wallWarm, 'xy', 6, 6);
  const wallWarmZY = makeOrthoPainter('plaster', PAL.wallWarm, 'zy', 6, 6);
  const wallCreamXY = makeOrthoPainter('plaster', PAL.wallCream, 'xy', 6, 6);
  const wallCreamZY = makeOrthoPainter('plaster', PAL.wallCream, 'zy', 6, 6);

  const walnutDarkXY = makeOrthoPainter('timber', PAL.walnutDark, 'xy', 4, 4);
  const walnutMidXY = makeOrthoPainter('timber', PAL.walnutMid, 'xy', 4, 4);
  const floorOakAXZ = makeOrthoPainter('timber', PAL.floorOakA, 'xz', 4, 4);
  const floorOakBXZ = makeOrthoPainter('timber', PAL.floorOakB, 'xz', 4, 4);

  const roofNavyXZ = makeOrthoPainter('tile', PAL.roofNavy, 'xz', 4, 4);
  const roofAltXZ = makeOrthoPainter('tile', PAL.roofAlt, 'xz', 4, 4);

  const parquetXZ = (x, y, z) => ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0 ? floorOakAXZ(x, y, z) : floorOakBXZ(x, y, z));

  return {
    foundDarkXY,
    foundMidXY,
    foundXZ,
    quoinXY,
    quoinZY,
    stoneTrimXY,
    wallWarmXY,
    wallWarmZY,
    wallCreamXY,
    wallCreamZY,
    walnutDarkXY,
    walnutMidXY,
    parquetXZ,
    roofNavyXZ,
    roofAltXZ,
  };
}

function setVox(g, x, y, z, color, mat = MAT_ASHLAR) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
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

/**
 * 1. Solid Subterranean Granite Plinth (`minY = -1.0m`), Parquet Floor & South Entry Steps.
 */
function buildFoundationAndPlinth(g, M) {
  fillBox(g, 14, 0, 14, 166, GRADE - 1, 142, (x, y, z) => {
    const outer = x <= 17 || x >= 163 || z <= 17 || z >= 139;
    return outer ? (((y >> 3) & 1) === 0 ? M.foundDarkXY(x, y, z) : M.foundMidXY(x, y, z)) : PAL.foundDark;
  }, MAT_STONE);

  fillBox(g, 16, 16, 16, 164, FLOOR1_Y - 1, 140, M.foundXZ, MAT_STONE);
  fillBox(g, 16, FLOOR1_Y, 16, 164, FLOOR1_Y, 140, M.stoneTrimXY, MAT_ASHLAR);
  fillBox(g, 23, FLOOR1_Y, 23, 157, FLOOR1_Y, 133, M.parquetXZ, MAT_TIMBER);

  // South ceremonial cut-stone entrance steps (`x = 68..112, z = 141..149`, bottom step top=18=+0.125m for LOD0/LOD1 parity)
  for (let s = 0; s < 3; s += 1) {
    const topY = s === 0 ? 19 : s === 1 ? 18 : 17;
    fillBox(g, 68, 16, 141 + s * 3, 112, topY - 1, 143 + s * 3, M.quoinXY, MAT_ASHLAR);
    fillBox(g, 68, topY, 141 + s * 3, 112, topY, 143 + s * 3, PAL.stoneTrim, MAT_ASHLAR);
  }
  for (const lx of [65, 115]) {
    fillBox(g, lx - 2, 16, 141, lx + 2, 29, 147, M.quoinXY, MAT_ASHLAR);
    fillBox(g, lx - 3, 29, 140, lx + 3, 30, 148, PAL.stoneTrim, MAT_ASHLAR);
    fillBox(g, lx - 1, 31, 143, lx + 1, 34, 145, PAL.ironDark, MAT_IRON);
    setVox(g, lx, 35, 144, PAL.lampGlow, MAT_LAMP);
    fillBox(g, lx - 1, 36, 143, lx + 1, 36, 145, PAL.brassGold, MAT_BRASS);
  }
}

/**
 * 2. Two-Story Arched-Stone & Half-Timbered Bookhall Shell, Portico, Windows, Awning Hoods & Hearth.
 */
function buildShellPorticoWindowsAndHearth(g, M, glassRaw, clothRaw, isLod1) {
  const x0 = PLAN_A;
  const x1 = PLAN_B;
  const z0 = PLAN_C;
  const z1 = PLAN_D;

  // Lower Story Cut-Stone Dado (`y = 20..34`) & Cream Plaster Perimeter Walls (`y = 35..71`, 5 vox thick)
  fillBox(g, x0, 20, z0, x1, 33, z0 + 4, M.quoinXY, MAT_ASHLAR);
  fillBox(g, x0, 20, z1 - 4, x1, 33, z1, M.quoinXY, MAT_ASHLAR);
  fillBox(g, x0, 20, z0, x0 + 4, 33, z1, M.quoinZY, MAT_ASHLAR);
  fillBox(g, x1 - 4, 20, z0, x1, 33, z1, M.quoinZY, MAT_ASHLAR);
  fillBox(g, x0, 34, z0, x1, 34, z0 + 4, PAL.stoneTrim, MAT_ASHLAR);
  fillBox(g, x0, 34, z1 - 4, x1, 34, z1, PAL.stoneTrim, MAT_ASHLAR);
  fillBox(g, x0, 34, z0, x0 + 4, 34, z1, PAL.stoneTrim, MAT_ASHLAR);
  fillBox(g, x1 - 4, 34, z0, x1, 34, z1, PAL.stoneTrim, MAT_ASHLAR);

  fillBox(g, x0, 35, z0, x1, 71, z0 + 4, M.wallWarmXY, MAT_PLASTER);
  fillBox(g, x0, 35, z1 - 4, x1, 71, z1, M.wallWarmXY, MAT_PLASTER);
  fillBox(g, x0, 35, z0, x0 + 4, 71, z1, M.wallWarmZY, MAT_PLASTER);
  fillBox(g, x1 - 4, 35, z0, x1, 71, z1, M.wallWarmZY, MAT_PLASTER);

  // Molded Projecting Waist Stringcourse & Carved Dentil Corbel Frieze (`y = 70..73`)
  fillBox(g, x0 - 3, 71, z0 - 3, x1 + 3, 73, z0, PAL.stoneTrim, MAT_ASHLAR);
  fillBox(g, x0 - 3, 71, z1, x1 + 3, 73, z1 + 3, PAL.stoneTrim, MAT_ASHLAR);
  fillBox(g, x0 - 3, 71, z0 - 3, x0, 73, z1 + 3, PAL.stoneTrim, MAT_ASHLAR);
  fillBox(g, x1, 71, z0 - 3, x1 + 3, 73, z1 + 3, PAL.stoneTrim, MAT_ASHLAR);
  for (let i = x0 + 4; i <= x1 - 4; i += 8) {
    fillBox(g, i - 1, 69, z0 - 2, i + 1, 70, z0, PAL.quoinStone, MAT_ASHLAR);
    fillBox(g, i - 1, 69, z1, i + 1, 70, z1 + 2, PAL.quoinStone, MAT_ASHLAR);
  }
  for (let i = z0 + 4; i <= z1 - 4; i += 8) {
    fillBox(g, x0 - 2, 69, i - 1, x0, 70, i + 1, PAL.quoinStone, MAT_ASHLAR);
    fillBox(g, x1, 69, i - 1, x1 + 2, 70, i + 1, PAL.quoinStone, MAT_ASHLAR);
  }

  // Upper Story Jetty-Overhung Half-Timbered Walls (`y = 74..PLATE`, overhung +1 voxel outward)
  const ux0 = x0 - 1;
  const ux1 = x1 + 1;
  const uz0 = z0 - 1;
  const uz1 = z1 + 1;
  for (let y = 74; y <= PLATE; y += 1) {
    const isBeam = y === 74 || y === 75 || y === 98 || y >= PLATE - 2;
    const mat = isBeam ? MAT_TIMBER : MAT_PLASTER;
    fillBox(g, ux0, y, uz0, ux1, y, uz0 + 4, isBeam ? PAL.walnutDark : M.wallCreamXY, mat);
    fillBox(g, ux0, y, uz1 - 4, ux1, y, uz1, isBeam ? PAL.walnutDark : M.wallCreamXY, mat);
    fillBox(g, ux0, y, uz0, ux0 + 4, y, uz1, isBeam ? PAL.walnutDark : M.wallCreamZY, mat);
    fillBox(g, ux1 - 4, y, uz0, ux1, y, uz1, isBeam ? PAL.walnutDark : M.wallCreamZY, mat);
  }

  // Rusticated Corner Quoins (`1F`) & Projecting Walnut Corner Posts (`2F`)
  const corners = [
    [x0, z0, -1, -1], [x1, z0, 1, -1], [x0, z1, -1, 1], [x1, z1, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = 21; y <= 71; y += 1) {
      const alt = Math.floor(y / 6) % 2 === 0 ? 3 : 2;
      fillBox(g, sx < 0 ? cx - alt : cx - 1, y, sz < 0 ? cz - alt : cz - 1,
        sx < 0 ? cx + 1 : cx + alt, y, sz < 0 ? cz + 1 : cz + alt,
        alt === 3 ? PAL.stoneTrim : PAL.quoinStone, MAT_ASHLAR);
    }
    fillBox(g, sx < 0 ? ux0 - 2 : ux1 - 1, 75, sz < 0 ? uz0 - 2 : uz1 - 1,
      sx < 0 ? ux0 + 1 : ux1 + 2, PLATE, sz < 0 ? uz0 + 1 : uz1 + 2, PAL.walnutDark, MAT_TIMBER);
  }

  // Vertical stone pilasters (`1F`) & projecting walnut timber studs (`2F`) across all 4 facades
  const frontStamp = semanticWallFrame(g, 'front', z1, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', z0, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', x1, MAT_ASHLAR);
  for (const px of [44, 68, 112, 136]) {
    steppedPier(frontStamp, { center: px, base: 21, spring: 71, half: 2, stone: M.quoinXY, trim: PAL.stoneTrim });
    steppedPier(rearStamp, { center: px, base: 21, spring: 71, half: 2, stone: M.quoinXY, trim: PAL.stoneTrim });
    fillBox(g, px - 2, 21, z0 - 3, px + 2, 71, z0, PAL.quoinStone, MAT_ASHLAR);
    fillBox(g, px - 2, 21, z1, px + 2, 71, z1 + 3, PAL.quoinStone, MAT_ASHLAR);
    fillBox(g, px - 2, 75, uz0 - 3, px + 2, PLATE, uz0, PAL.walnutDark, MAT_TIMBER);
    fillBox(g, px - 2, 75, uz1, px + 2, PLATE, uz1 + 3, PAL.walnutDark, MAT_TIMBER);
  }
  for (const pz of [46, 78, 110]) {
    fillBox(g, x0 - 3, 21, pz - 2, x0, 71, pz + 2, PAL.quoinStone, MAT_ASHLAR);
    if (pz !== 110) fillBox(g, x1, 21, pz - 2, x1 + 3, 71, pz + 2, PAL.quoinStone, MAT_ASHLAR);
    fillBox(g, ux0 - 3, 75, pz - 2, ux0, PLATE, pz + 2, PAL.walnutDark, MAT_TIMBER);
    fillBox(g, ux1, 75, pz - 2, ux1 + 3, PLATE, pz + 2, PAL.walnutDark, MAT_TIMBER);
  }
  // Carved timber eave corbels around full perimeter (`y = 119..123`)
  for (let i = ux0; i <= ux1; i += 8) {
    fillBox(g, i - 1, 119, uz0 - 3, i + 1, 123, uz0, PAL.walnutMid, MAT_TIMBER);
    fillBox(g, i - 1, 119, uz1, i + 1, 123, uz1 + 3, PAL.walnutMid, MAT_TIMBER);
  }
  for (let i = uz0; i <= uz1; i += 8) {
    fillBox(g, ux0 - 3, 119, i - 1, ux0, 123, i + 1, PAL.walnutMid, MAT_TIMBER);
    fillBox(g, ux1, 119, i - 1, ux1 + 3, 123, i + 1, PAL.walnutMid, MAT_TIMBER);
  }

  // West-Wall Reading-Hall Warming Fireplace & Real Continuous Hollow Through-Flue Chimney (`y = 16..186`)
  for (let y = 16; y <= 182; y += 1) {
    const reach = y < 74 ? 8 : y < 126 ? 6 : 5;
    const zHalf = y < 74 ? 11 : 8;
    const isBand = y === 34 || y === 73 || y === 124 || y === 166 || y === 180;
    fillBox(g, x0 - reach, y, CZ - zHalf, x0 + 5, y, CZ + zHalf,
      isBand ? PAL.stoneTrim : M.quoinZY,
      isBand ? MAT_ASHLAR : MAT_STONE);
  }
  for (const [ox, oz] of [[x0 - 5, CZ - 7], [x0 + 2, CZ - 7], [x0 - 5, CZ + 6], [x0 + 2, CZ + 6]]) {
    fillBox(g, ox, 183, oz, ox + 1, 185, oz + 1, PAL.stoneTrim, MAT_ASHLAR);
  }
  fillBox(g, x0 - 6, 186, CZ - 8, x0 + 4, 186, CZ + 8, PAL.stoneTrim, MAT_ASHLAR);
  clearBox(g, 17, 21, 71, 26, 41, 85);
  fillBox(g, 18, 21, 73, 22, 25, 83, PAL.hearthFlame, MAT_LAMP);
  fillBox(g, 23, 41, 69, 27, 44, 87, PAL.stoneTrim, MAT_ASHLAR);
  clearBox(g, 15, 40, 75, 20, 185, 81);

  // South Ceremonial Scroll-Pediment Portico & Open Semicircular Entrance Archway (`x = 77..103, y = 20..56`)
  for (const px of [66, 114]) {
    fillBox(g, px - 3, 20, z1, px + 3, 64, z1 + 7, PAL.stoneTrim, MAT_ASHLAR);
    fillBox(g, px - 4, 20, z1, px + 4, 24, z1 + 8, M.quoinXY, MAT_ASHLAR);
    fillBox(g, px - 4, 62, z1, px + 4, 65, z1 + 8, M.quoinXY, MAT_ASHLAR);
  }
  fillBox(g, 62, 65, z1, 118, 68, z1 + 9, PAL.stoneTrim, MAT_ASHLAR);
  fillBox(g, 70, 69, z1 + 1, 110, 71, z1 + 8, M.quoinXY, MAT_ASHLAR);
  fillBox(g, 82, 66, z1 + 9, 98, 70, z1 + 10, PAL.brassGold, MAT_BRASS);
  clearBox(g, 77, 20, z1 - 6, 103, 46, z1 + 7);
  archRing(frontStamp, { center: CX, spring: 46, radius: 13, thickness: 3, depth: 4, stone: PAL.stoneTrim, joint: PAL.quoinStone, key: PAL.brassGold });
  for (let dx = -13; dx <= 13; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 169 - dx * dx)) * 0.72);
    clearBox(g, CX + dx, 46, z1 - 6, CX + dx, 46 + h, z1 + 7);
  }

  // East Side Archive Delivery Doorway (`z = 101..119, y = 20..56`, clear 1.125m x 2.25m)
  clearBox(g, x1 - 6, 20, 101, x1 + 4, 56, 119);
  archRing(rightStamp, { center: 110, spring: 47, radius: 9, thickness: 3, depth: 3, stone: PAL.stoneTrim, joint: PAL.quoinStone, key: PAL.brassGold });
  clearBox(g, x1 - 6, 20, 101, x1 + 4, 54, 119);
  fillBox(g, x1, 16, 100, x1 + 4, FLOOR1_Y, 120, PAL.stoneTrim, MAT_ASHLAR);

  // Cantilevered Forged-Iron Arm on SE Portico Pier (holds separable kinetic `bookhall_quill_signboard`)
  fillBox(g, 112, 62, z1 + 3, 126, 64, z1 + 5, PAL.ironDark, MAT_FORGED);
  fillBox(g, 118, 61, z1 + 3, 121, 63, z1 + 5, PAL.brassGold, MAT_BRASS);

  // Sloped Navy-and-Cream Striped Reading Window Awning Hoods flanking South Portico + `kind: 'awning'` valances
  for (const [ax0, ax1, valTint, ph] of [
    [22, 65, PAL.awningNavy, 0.2],
    [115, 158, PAL.awningCream, 0.9],
  ]) {
    const aMid = Math.round((ax0 + ax1) * 0.5);
    for (let dz = 0; dz <= 10; dz += 1) {
      const ay = 68 - Math.floor((dz * 5) / 10);
      for (let sx = ax0; sx <= ax1; sx += 1) {
        const stripeCol = Math.floor((sx - ax0) / 5) % 2 === 0 ? PAL.awningNavy : PAL.awningCream;
        fillBox(g, sx, ay, z1 + 1 + dz, sx, ay + 1, z1 + 1 + dz, stripeCol, MAT_TILE);
      }
    }
    // Forged-iron valance rail (`y = 62, z = z1 + 11`) + brass collars at t = -0.4, 0, +0.4
    const barHalf = 14;
    fillBox(g, aMid - barHalf - 1, 62, z1 + 11, aMid + barHalf + 1, 63, z1 + 12, PAL.ironDark, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const cu = Math.round(aMid + t * (barHalf * 2));
      fillBox(g, cu, 62, z1 + 11, cu, 63, z1 + 12, PAL.brassGold, MAT_BRASS);
    }
    if (!isLod1) {
      const valH = 0.50; // 8 vox -> bottom y = 54 (+2.375m above grade)
      clothRaw.push({
        gx: aMid + 0.5,
        gy: 62.5 - (valH * 0.5) / VS,
        gz: z1 + 12.0,
        rot: [0, 0, 0],
        size: [r4(28 * VS), valH],
        tint: valTint,
        kind: 'awning',
        pin: 'top',
        amplitude: 0.04,
        phase: ph,
      });
    }
  }

  // Tall Classical Reading Windows (`1F`) & Shuttered Gallery Windows (`2F`) on ALL 4 Facades (`0` occluded!)
  const archWindows = [
    // South Floor 0 flanking portico
    { side: 'front', x: 31, z: z1, y0: 36, y1: 58, hw: 7 },
    { side: 'front', x: 56, z: z1, y0: 36, y1: 58, hw: 7 },
    { side: 'front', x: 124, z: z1, y0: 36, y1: 58, hw: 7 },
    { side: 'front', x: 149, z: z1, y0: 36, y1: 58, hw: 7 },
    // South Floor 1 gallery windows
    { side: 'front', x: 31, z: uz1, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'front', x: 56, z: uz1, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'front', x: 90, z: uz1, y0: 84, y1: 112, hw: 10, shutter: false },
    { side: 'front', x: 124, z: uz1, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'front', x: 149, z: uz1, y0: 84, y1: 108, hw: 7, shutter: true },
    // North Floor 0 & Floor 1
    { side: 'rear', x: 31, z: z0, y0: 36, y1: 58, hw: 7 },
    { side: 'rear', x: 56, z: z0, y0: 36, y1: 58, hw: 7 },
    { side: 'rear', x: 90, z: z0, y0: 36, y1: 60, hw: 10 },
    { side: 'rear', x: 124, z: z0, y0: 36, y1: 58, hw: 7 },
    { side: 'rear', x: 149, z: z0, y0: 36, y1: 58, hw: 7 },
    { side: 'rear', x: 31, z: uz0, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'rear', x: 90, z: uz0, y0: 84, y1: 112, hw: 10, shutter: false },
    { side: 'rear', x: 149, z: uz0, y0: 84, y1: 108, hw: 7, shutter: true },
    // East Floor 0 (skip z = 110 where East side door sits!) & Floor 1
    { side: 'right', x: x1, z: 32, y0: 36, y1: 58, hw: 7 },
    { side: 'right', x: x1, z: 62, y0: 36, y1: 58, hw: 7 },
    { side: 'right', x: x1, z: 88, y0: 36, y1: 58, hw: 7 },
    { side: 'right', x: ux1, z: 32, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'right', x: ux1, z: 62, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'right', x: ux1, z: 94, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'right', x: ux1, z: 124, y0: 84, y1: 108, hw: 7, shutter: true },
    // West Floor 0 & Floor 1 flanking chimney stack
    { side: 'left', x: x0, z: 32, y0: 36, y1: 58, hw: 7 },
    { side: 'left', x: x0, z: 124, y0: 36, y1: 58, hw: 7 },
    { side: 'left', x: ux0, z: 32, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'left', x: ux0, z: 124, y0: 84, y1: 108, hw: 7, shutter: true },
  ];

  for (const w of archWindows) {
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      const zIn = w.z - dir * 7;
      const zOut = w.z + dir * 2;
      clearBox(g, w.x - w.hw, w.y0, Math.min(zIn, zOut), w.x + w.hw, w.y1, Math.max(zIn, zOut));
      fillBox(g, w.x - w.hw - 2, w.y0 - 2, w.z, w.x + w.hw + 2, w.y0 - 1, w.z + dir * 3, PAL.stoneTrim, MAT_ASHLAR);
      fillBox(g, w.x - w.hw - 2, w.y1 + 1, w.z, w.x + w.hw + 2, w.y1 + 3, w.z + dir * 3, PAL.stoneTrim, MAT_ASHLAR);
      // Flush outer mullions at w.z .. w.z + dir (glass sits cleanly at w.z + 0.5 - dir * 2.5)
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z + dir, PAL.walnutDark, MAT_TIMBER);
      fillBox(g, w.x - w.hw, Math.round((w.y0 + w.y1) * 0.5), w.z, w.x + w.hw, Math.round((w.y0 + w.y1) * 0.5), w.z + dir, PAL.walnutDark, MAT_TIMBER);
      if (w.shutter) {
        fillBox(g, w.x - w.hw - 4, w.y0, w.z + dir, w.x - w.hw - 1, w.y1, w.z + dir * 2, PAL.shutterNavy, MAT_TIMBER);
        fillBox(g, w.x + w.hw + 1, w.y0, w.z + dir, w.x + w.hw + 4, w.y1, w.z + dir * 2, PAL.shutterNavy, MAT_TIMBER);
      }
      if (!isLod1) {
        glassRaw.push({
          gx: w.x + 0.5,
          gy: (w.y0 + w.y1 + 1) * 0.5,
          gz: w.z + 0.5 - dir * 2.5,
          rot: [0, dir > 0 ? 0 : Math.PI, 0],
          size: [r4((w.hw * 2 - 1) * VS), r4((w.y1 - w.y0 - 1) * VS)],
          tint: 0xdcf0ff,
        });
      }
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      const xIn = w.x - dir * 7;
      const xOut = w.x + dir * 2;
      clearBox(g, Math.min(xIn, xOut), w.y0, w.z - w.hw, Math.max(xIn, xOut), w.y1, w.z + w.hw);
      fillBox(g, w.x, w.y0 - 2, w.z - w.hw - 2, w.x + dir * 3, w.y0 - 1, w.z + w.hw + 2, PAL.stoneTrim, MAT_ASHLAR);
      fillBox(g, w.x, w.y1 + 1, w.z - w.hw - 2, w.x + dir * 3, w.y1 + 3, w.z + w.hw + 2, PAL.stoneTrim, MAT_ASHLAR);
      fillBox(g, w.x, w.y0, w.z, w.x + dir, w.y1, w.z, PAL.walnutDark, MAT_TIMBER);
      fillBox(g, w.x, Math.round((w.y0 + w.y1) * 0.5), w.z - w.hw, w.x + dir, Math.round((w.y0 + w.y1) * 0.5), w.z + w.hw, PAL.walnutDark, MAT_TIMBER);
      if (w.shutter) {
        fillBox(g, w.x + dir, w.y0, w.z - w.hw - 4, w.x + dir * 2, w.y1, w.z - w.hw - 1, PAL.shutterNavy, MAT_TIMBER);
        fillBox(g, w.x + dir, w.y0, w.z + w.hw + 1, w.x + dir * 2, w.y1, w.z + w.hw + 4, PAL.shutterNavy, MAT_TIMBER);
      }
      if (!isLod1) {
        glassRaw.push({
          gx: w.x + 0.5 - dir * 2.5,
          gy: (w.y0 + w.y1 + 1) * 0.5,
          gz: w.z + 0.5,
          rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
          size: [r4((w.hw * 2 - 1) * VS), r4((w.y1 - w.y0 - 1) * VS)],
          tint: 0xdcf0ff,
        });
      }
    }
  }

  // 2 Anchored Archive Guild Banners on Solid Window-Free 2F Walnut Piers (`x = 68, 112` at `uz1`)
  if (!isLod1) {
    const banRodY = PLATE - 8; // 116
    const banH = 1.375; // 22 vox -> bottom y = 94
    const banW = 0.4375; // 7 vox
    for (const [u, tint, ph] of [
      [68, PAL.awningNavy, 1.4],
      [112, PAL.tomeRed, 2.1],
    ]) {
      addBannerMount(g, 'front', uz1, u, banRodY, 3, 4);
      clothRaw.push({
        gx: u + 0.5,
        gy: banRodY + 0.5 - (banH * 0.5) / VS,
        gz: uz1 + 4.5,
        rot: [0, 0, 0],
        size: [banW, banH],
        tint,
        pin: 'top',
        amplitude: 0.055,
        phase: ph,
      });
    }
  }
}

/**
 * 3. Double-Height Bookhall Interior: Inset Walnut Bookstacks, Reading Tables, Mezzanine & Stairs.
 *    All interior shelves are inset >= 9 vox from outer wall faces so recessed glazing stays 0-occluded!
 */
function buildBookhallInteriorAndMezzanine(g, M) {
  // Floor 1 Cantilevered U-Shaped Mezzanine Wraparound Gallery Deck (`y = 72..73`, top = 74 = +3.625m)
  fillBox(g, 23, 72, 23, 157, 72, 56, PAL.walnutDark, MAT_TIMBER);
  fillBox(g, 23, FLOOR2_Y, 23, 157, FLOOR2_Y, 56, M.parquetXZ, MAT_TIMBER);
  fillBox(g, 23, 72, 57, 55, 72, 133, PAL.walnutDark, MAT_TIMBER);
  fillBox(g, 23, FLOOR2_Y, 57, 55, FLOOR2_Y, 133, M.parquetXZ, MAT_TIMBER);
  fillBox(g, 125, 72, 57, 157, 72, 133, PAL.walnutDark, MAT_TIMBER);
  fillBox(g, 125, FLOOR2_Y, 57, 157, FLOOR2_Y, 133, M.parquetXZ, MAT_TIMBER);

  // Mezzanine Turned Walnut Balustrades & Gilded Brass Handrails overlooking the Atrium (`y = 74..88`)
  fillBox(g, 55, 87, 55, 125, 88, 57, PAL.brassGold, MAT_BRASS);
  fillBox(g, 55, 87, 55, 57, 88, 132, PAL.brassGold, MAT_BRASS);
  fillBox(g, 123, 87, 55, 125, 88, 132, PAL.brassGold, MAT_BRASS);
  for (let bx = 56; bx <= 124; bx += 6) {
    fillBox(g, bx, 74, 55, bx + 1, 86, 56, PAL.walnutDark, MAT_TIMBER);
  }
  for (let bz = 60; bz <= 128; bz += 6) {
    fillBox(g, 55, 74, bz, 56, 86, bz + 1, PAL.walnutDark, MAT_TIMBER);
    fillBox(g, 124, 74, bz, 125, 86, bz + 1, PAL.walnutDark, MAT_TIMBER);
  }

  // Solid Walnut Staircase climbing from Floor 0 (`top = 20`) to Floor 1 Mezzanine (`top = 74`) along West Gallery
  // 26 steps alternating 2 & 3 voxel run (2.5 vox/step, 38.7 deg) with even voxel tops for LOD0/LOD1 parity
  clearBox(g, 30, 71, 56, 45, 88, 124);
  // Solid landing fascia beam at north stairwell lip (z=51..55) so top treads never see an undercut overhang
  fillBox(g, 30, 68, 51, 46, 71, 55, PAL.walnutDark, MAT_TIMBER);
  let stairZ = 120;
  for (let step = 0; step < 26; step += 1) {
    const sy = 21 + step * 2; // top = 22, 24, ..., 72 (even voxel tops; 2F floor top = 74)
    const run = step % 2 === 0 ? 2 : 3;
    const zMin = stairZ - run + 1;
    fillBox(g, 31, Math.max(20, sy - 6), zMin, 44, sy, stairZ, PAL.walnutMid, MAT_TIMBER);
    fillBox(g, 45, sy, zMin, 46, sy + 11, stairZ, PAL.walnutDark, MAT_TIMBER);
    stairZ -= run;
  }

  // Inset Walnut Bookstacks filled with Colorful Silk/Fabric-Bound Tomes (inset >= 10 vox from outer windows!)
  const tomeColors = [PAL.tomeRed, PAL.tomeBlue, PAL.tomeGreen, PAL.brassGold];
  // North Ground & Mezzanine Free-Standing Reading Stacks (`x = 56..124, z = 30..36`, 12 vox clear of North windows!)
  for (const [ya, yb] of [[20, 68], [74, 114]]) {
    for (let y = ya; y <= yb; y += 1) {
      for (let z = 30; z <= 36; z += 1) {
        for (let x = 56; x <= 124; x += 1) {
          const isWood = z <= 31 || x % 14 === 0 || (y - ya) % 10 === 0;
          if (isWood) {
            setVox(g, x, y, z, PAL.walnutDark, MAT_TIMBER);
          } else {
            const col = tomeColors[(Math.floor(x / 3) + Math.floor(y / 10)) % tomeColors.length];
            setVox(g, x, y, z, col, MAT_FABRIC);
          }
        }
      }
    }
    fillBox(g, 56, yb - 4, 37, 124, yb - 3, 37, PAL.brassBright, MAT_BRASS);
  }
  // East Ground & Mezzanine Inset Bookstacks (`x = 142..148, z = 44..94`, 14 vox clear of East windows!)
  for (const [ya, yb] of [[20, 68], [74, 114]]) {
    for (let y = ya; y <= yb; y += 1) {
      for (let z = 44; z <= 94; z += 1) {
        for (let x = 142; x <= 148; x += 1) {
          const isWood = x >= 147 || z % 14 === 0 || (y - ya) % 10 === 0;
          if (isWood) {
            setVox(g, x, y, z, PAL.walnutDark, MAT_TIMBER);
          } else {
            const col = tomeColors[(Math.floor(z / 3) + Math.floor(y / 10)) % tomeColors.length];
            setVox(g, x, y, z, col, MAT_FABRIC);
          }
        }
      }
    }
  }

  // Two Long Oak Reading Tables in Central Ground Atrium with Brass Banker's Lamps (`y = 20..38`)
  for (const tz of [66, 98]) {
    fillBox(g, 66, 33, tz - 6, 114, 34, tz + 6, PAL.walnutMid, MAT_TIMBER);
    for (const lx of [70, 110]) {
      fillBox(g, lx, 20, tz - 5, lx + 2, 32, tz - 3, PAL.walnutDark, MAT_TIMBER);
      fillBox(g, lx, 20, tz + 3, lx + 2, 32, tz + 5, PAL.walnutDark, MAT_TIMBER);
      fillBox(g, lx + 8, 35, tz - 1, lx + 10, 37, tz + 1, PAL.brassGold, MAT_BRASS);
      setVox(g, lx + 9, 38, tz, PAL.lampGlow, MAT_LAMP);
    }
  }
  // Lending Counter (`SE`) & 2F Rare-Codex Lectern + 16-Slot Scroll Vault Chest (`W Mezzanine`)
  fillBox(g, 122, 20, 112, 134, 34, 122, PAL.walnutDark, MAT_TIMBER);
  fillBox(g, 121, 35, 111, 135, 36, 123, PAL.walnutMid, MAT_TIMBER);
  fillBox(g, 125, 37, 114, 131, 37, 120, PAL.awningCream, MAT_SILK);
  // 2F Lectern (`x = 46..52, z = 74..82`)
  fillBox(g, 48, 74, 76, 50, 88, 80, PAL.walnutDark, MAT_TIMBER);
  fillBox(g, 46, 89, 74, 52, 90, 82, PAL.walnutMid, MAT_TIMBER);
  fillBox(g, 47, 91, 75, 51, 91, 81, PAL.awningCream, MAT_SILK);
  // 2F Scroll Archive Vault Chest (`x = 47..54, z = 122..130`, clear of stairwell)
  fillBox(g, 47, 74, 122, 54, 85, 130, PAL.walnutDark, MAT_TIMBER);
  fillBox(g, 47, 79, 122, 54, 80, 130, PAL.brassGold, MAT_BRASS);
}

/**
 * 4. Navy-Slate Pitched Gable Roof & Raised Central Clerestory Skylight Monitor (0 occluded glass!).
 */
function buildRoofAndSkylightMonitor(g, M, glassRaw, isLod1) {
  const rx0 = 12;
  const rx1 = 168;
  const ridgeZ = CZ;

  // Main Navy-Slate Pitched Gable Roof (`z = 12..144, y = 122..164`)
  for (let dz = -66; dz <= 66; dz += 1) {
    const gz = ridgeZ + dz;
    const adz = Math.abs(dz);
    const ry = RIDGE_Y - Math.floor(adz * 0.62);
    for (let gx = rx0; gx <= rx1; gx += 1) {
      // Open light-well in roof center for raised clerestory skylight monitor (`x = 64..116, z = 64..92`)
      if (gx >= 64 && gx <= 116 && gz >= 64 && gz <= 92) continue;
      setVox(g, gx, ry - 1, gz, PAL.walnutDark, MAT_TIMBER);
      const isBarge = gx <= rx0 + 2 || gx >= rx1 - 2;
      const isRib = (gx - rx0) % 12 === 0;
      const col = isBarge ? PAL.brassGold : (isRib ? M.roofAltXZ(gx, ry, gz) : M.roofNavyXZ(gx, ry, gz));
      const mat = isBarge ? MAT_BRASS : MAT_TILE;
      setVox(g, gx, ry, gz, col, mat);
      if (isRib || adz === 66) {
        setVox(g, gx, ry + 1, gz, M.roofAltXZ(gx, ry + 1, gz), MAT_TILE);
      }
    }
  }

  // Sculpted Half-Timbered East & West Gable End Pediments (`x = 17..21` and `x = 159..163`)
  for (const gx of [17, 159]) {
    for (let dz = -60; dz <= 60; dz += 1) {
      const gz = ridgeZ + dz;
      const topY = 160 - Math.floor(Math.abs(dz) * 0.62);
      for (let y = PLATE + 1; y <= topY; y += 1) {
        const isTimber = Math.abs(dz) <= 2 || Math.abs(dz) % 18 <= 1 || y === 138;
        fillBox(g, gx, y, gz, gx + 3, y, gz, isTimber ? PAL.walnutDark : M.wallCreamZY, isTimber ? MAT_TIMBER : MAT_PLASTER);
      }
    }
  }

  // Gilded-Brass Roof Ridge Beam & Finial Spires (`y = 162..173`)
  fillBox(g, rx0, RIDGE_Y, ridgeZ - 2, 62, RIDGE_Y + 3, ridgeZ + 2, PAL.brassGold, MAT_BRASS);
  fillBox(g, 118, RIDGE_Y, ridgeZ - 2, rx1, RIDGE_Y + 3, ridgeZ + 2, PAL.brassGold, MAT_BRASS);
  for (const fx of [rx0 + 2, rx1 - 2]) {
    fillBox(g, fx - 1, 166, ridgeZ - 1, fx + 1, 173, ridgeZ + 1, PAL.brassBright, MAT_BRASS);
  }

  // Central Raised Glazed Clerestory Skylight Monitor (`x = 62..118, z = 62..94, y = 150..187`)
  // Stamp corner posts strictly OUTSIDE the glazing envelope (`62..64` / `116..118`, `62..64` / `92..94`)
  // and clear the entire monitor cavity AFTER posts & roof slopes so glazing stays 0% occluded!
  fillBox(g, 62, 148, 62, 118, 154, 94, PAL.walnutDark, MAT_TIMBER);
  for (const [px, pz] of [
    [63, 63], [117, 63], [63, 93], [117, 93],
  ]) {
    fillBox(g, px - 1, 148, pz - 1, px + 1, 174, pz + 1, PAL.walnutDark, MAT_TIMBER);
  }
  // Outer flush center mullions on South/North monitor faces (strictly outside glazing plane `93` & `63`)
  fillBox(g, 89, 155, 93, 91, 172, 94, PAL.walnutDark, MAT_TIMBER);
  fillBox(g, 89, 155, 62, 91, 172, 63, PAL.walnutDark, MAT_TIMBER);
  // Top brass cornice frame (`y = 172..174`)
  fillBox(g, 62, 172, 62, 118, 174, 94, PAL.brassGold, MAT_BRASS);
  // Pitched Brass-Crested Skylight Monitor Roof (`y = 175..187`)
  for (let dz = -17; dz <= 17; dz += 1) {
    const gz = ridgeZ + dz;
    const ry = 185 - Math.floor(Math.abs(dz) * 0.62);
    fillBox(g, 61, ry, gz, 119, ry + 1, gz, Math.abs(dz) % 3 === 0 ? M.roofAltXZ : M.roofNavyXZ, MAT_TILE);
  }
  fillBox(g, 61, 186, ridgeZ - 1, 119, MONITOR_TOP, ridgeZ + 1, PAL.brassBright, MAT_BRASS);

  // CRITICAL: Clear full clerestory skylight interior cavity strictly AFTER posts & roof slopes!
  clearBox(g, 65, 150, 65, 115, 171, 91);

  if (!isLod1) {
    // Clerestory Skylight Glass Panes strictly inset inside cleared air cavity (`z = 90.5 / 65.5`, `x = 114.5 / 65.5`)
    glassRaw.push(
      { gx: CX + 0.5, gy: 163.5, gz: 90.5, rot: [0, 0, 0], size: [r4(46 * VS), r4(14 * VS)], tint: 0xdcf0ff },
      { gx: CX + 0.5, gy: 163.5, gz: 65.5, rot: [0, Math.PI, 0], size: [r4(46 * VS), r4(14 * VS)], tint: 0xdcf0ff },
      { gx: 114.5, gy: 163.5, gz: CZ + 0.5, rot: [0, Math.PI * 0.5, 0], size: [r4(22 * VS), r4(14 * VS)], tint: 0xdcf0ff },
      { gx: 65.5, gy: 163.5, gz: CZ + 0.5, rot: [0, -Math.PI * 0.5, 0], size: [r4(22 * VS), r4(14 * VS)], tint: 0xdcf0ff }
    );
  }
}

/**
 * Separable Kinetic Submesh: Cantilevered Forged-Iron Feather-Quill & Open-Tome Signboard (`bookhall_quill_signboard`).
 */
function buildQuillSignSubGrid() {
  const sg = new VoxelCraftGrid(12, 14, 5, { voxelSizeMeters: VS });
  fillBox(sg, 2, 8, 2, 3, 13, 2, PAL.ironDark, MAT_IRON);
  fillBox(sg, 8, 8, 2, 9, 13, 2, PAL.ironDark, MAT_IRON);
  fillBox(sg, 0, 0, 1, 11, 8, 3, PAL.shutterNavy, MAT_TIMBER);
  fillBox(sg, 2, 2, 0, 9, 6, 4, PAL.brassBright, MAT_BRASS);
  fillBox(sg, 4, 3, 0, 7, 5, 4, PAL.awningCream, MAT_SILK);
  return sg;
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

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.9688, y: -1, z: -4.3438 }),
      max: Object.freeze({ x: 4.9688, y: 0, z: 4.3438 }),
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
    tag: 'slate_gable_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.875, y: 6.875, z: -4.125 }),
      max: Object.freeze({ x: 4.875, y: 10.75, z: 4.125 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 98231,
      domainId: 0,
      floorId: 0,
      ownerId: 9823,
      bottomY: -1,
      topY: 0.25,
      y: 0.25,
      minX: -4.125,
      maxX: 4.125,
      minZ: -3.375,
      maxZ: 3.375,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 98232,
      domainId: 0,
      floorId: 1,
      ownerId: 9823,
      bottomY: 3.5,
      topY: 3.625,
      y: 3.625,
      minX: -4.125,
      maxX: 4.125,
      minZ: -3.375,
      maxZ: 3.375,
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
      id: 'south_portico_street',
      kind: 'street',
      at: Object.freeze([0, 0.125, 4.1875]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'north_reading_table_top',
      kind: 'decorative',
      at: Object.freeze([1.5625, 1.1875, -0.5625]),
    }),
    Object.freeze({
      id: 'north_reading_table_top_lod1',
      kind: 'decorative',
      at: Object.freeze([1.4375, 1.25, -0.5625]),
    }),
    Object.freeze({
      id: 'south_reading_table_top',
      kind: 'decorative',
      at: Object.freeze([1.5625, 1.1875, 1.4375]),
    }),
    Object.freeze({
      id: 'south_reading_table_top_lod1',
      kind: 'decorative',
      at: Object.freeze([1.4375, 1.25, 1.4375]),
    }),
    Object.freeze({
      id: 'lending_counter_top_lod1',
      kind: 'decorative',
      at: Object.freeze([2.8125, 1.375, 2.5625]),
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
            Object.freeze([-3.5, 0.25, -3.75]),
            Object.freeze([0.0, 0.25, -3.75]),
            Object.freeze([3.5, 0.25, -3.75]),
          ]),
        }),
        Object.freeze({
          id: 'south_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.5, 0.25, 3.4375]),
            Object.freeze([3.5, 0.25, 3.4375]),
          ]),
        }),
        Object.freeze({
          id: 'west_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.375, 0.25, -2.5]),
            Object.freeze([-4.375, 0.25, 2.5]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.9376, 10.75, 8.625], options: ['plan_primary', 'plan_alt'] },
    { id: 'archive_mezzanine_walnut_stair', kind: 'stair', at: [-3.25, 0.25, 0.375], yaw: 0, sizeM: [1.5, 3.75, 6.25], options: ['stair_walnut'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.25, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_oak', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_tiered_archive_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 4.125, hz: 3.375, floorY: 0.25, ceiling: 3.25 },
        { roomId: 'upper_mezzanine_scroll_gallery', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 4.125, hz: 3.375, floorY: 3.625, ceiling: 3.125 },
      ],
      connectors: [
        { id: 'archive_mezzanine_walnut_stair', kind: 'stair', from: 'ground_tiered_archive_hall', to: 'upper_mezzanine_scroll_gallery' },
      ],
      targets: [
        { id: 'archive_hall_focus', kind: 'room', at: [0, 0.25, 0] },
        { id: 'scroll_gallery_focus', kind: 'room', at: [0, 3.625, -2.1875] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_tiered_archive_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_tiered_archive_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 4, hz: 3.375, floorY: 0.25, ceiling: 3.25 },
        { roomId: 'upper_mezzanine_scroll_gallery', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 4.125, hz: 3.375, floorY: 3.625, ceiling: 3.125 },
      ],
      connectors: [
        { id: 'archive_mezzanine_walnut_stair', kind: 'stair', from: 'ground_tiered_archive_hall', to: 'upper_mezzanine_scroll_gallery' },
      ],
      targets: [
        { id: 'archive_hall_focus', kind: 'room', at: [0.25, 0.25, 0] },
        { id: 'scroll_gallery_focus', kind: 'room', at: [0, 3.625, -2.1875] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_tiered_archive_hall' }],
    },
    { id: 'stair_walnut', kind: 'stair', widthM: 0.875, points: [[0, 0, 2.375], [0, 3.375, -2.375]] },
    { id: 'trim_oak', kind: 'wall', material: 'timber' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const rawCtx = idArg && typeof idArg === 'object' ? idArg : (ctx || {});
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const effectiveCtx = { ...rawCtx, lodLevel };
  const isLod1 = lodLevel >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const M = createPainters();
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndPlinth(g, M);
  buildShellPorticoWindowsAndHearth(g, M, glassRaw, clothRaw, isLod1);
  buildBookhallInteriorAndMezzanine(g, M);
  buildRoofAndSkylightMonitor(g, M, glassRaw, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xdcf0ff,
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
        amplitude: cp.amplitude ?? 0.05,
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
      const buf = h.object3D.buffers[bi];
      if (!buf?.positions) continue;
      for (let i = 1; i < buf.positions.length; i += 3) {
        buf.positions[i] += ORIGIN_Y;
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

  // Attach separable kinetic signboard with exact Three.js + Atlas GLB parity
  const signPivot = attachSeparableKineticChild(
    h,
    SIGN_NODE,
    buildQuillSignSubGrid(),
    [114, 49, PLAN_D + 2],
    [119.5, 62.5, PLAN_D + 4.5],
    occ,
    ORIGIN_Y,
    effectiveCtx
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signPivot }),
  ]);

  if (h.object3D) {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  h.paletteAccentHex = shadeColorHex(PAL.brassGold, 1.0);
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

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
