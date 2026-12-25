/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la23_homeb_duergar_quench_hammer_forge.js
 * Unified Single Gold Version (Batch L2-Arch #33) — Duergar Quench-Hammer Forge:
 * `c7_homeb_duergar_quench_hammer_forge` (灰矮人淬火重锤锻造厂 / Duergar Quench-Hammer Forge).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `silk`, `iron`, `forged_metal`, `brass`, `emissive_lamp`,
 *   `emissive_rune`).
 * - Orthogonal face-tangent dark-basalt masonry, cobbled forge paving, riveted-iron strapping,
 *   and stepped dark-slate roof painters (`plane: 'xy' | 'zy' | 'xz'`) replacing legacy `lockRoof`
 *   with `semanticLockRoof` (`0` untagged roof/gable cells).
 * - Slope-ready dark-basalt foundation skirt (`GRADE = 14`, `ORIGIN_Y = -0.875m` single-shift
 *   guard), heavy stepped basalt buttresses, corner quoins, wide arched front (`+Z`) hot-forging
 *   bay (`3.0m x 3.0m` clear walkthrough) crowned by a glowing `emissive_rune` duergar rune
 *   lintel, riveted iron canopy hood & twin forge braziers, West (`-X`) roaring blast furnace
 *   with tall iron-banded chimney & TRUE unobstructed hollow flue, East (`+X`) ore hopper & crane
 *   beam, Rear (`-Z`) riveted-iron service gate & ingot stacks, and raised ventilated clerestory
 *   monitor ridge.
 * - 100% dry closed-shell front-east black-basalt quenching basin (`ZERO static water voxels!`,
 *   co-exported `fluidContainers` + `fluidSources`).
 * - Zero occluded glass (`0` occluded across all 16 grated forge & clerestory monitor windows
 *   via proper signed wall clearing + asymmetric `+0.5 + sign * d` glazing).
 * - Zero floating/dropped/shifted cloth (`0.00` vox pin gap via iron crossbars + contrasting
 *   `brass` collars at `t = -0.4, 0, +0.4` mounted strictly on solid basalt wall piers above
 *   window lintels).
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`duergar_trip_hammer_arm`,
 *   `duergar_forge_bellows`, `duergar_forge_portcullis`) with canonical materials, valid
 *   `SurfaceSpec` + pack modes, and exact integer voxel offsets to `ctx.inspectGrid`.
 * - Reconciled 8-socket / 8-port union (`storageProfile.slots = 16 === sum(storage ports)`),
 *   `roomKit`, and frozen 10-field `frontageSpec` across all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports, zero static water.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_homeb_duergar_quench_hammer_forge';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft pitch
const DIM_X = 208;
const DIM_Y = 200;
const DIM_Z = 180;
const GRADE = 14; // 0.875m slope-ready dark-basalt foundation skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const HAMMER_NODE = 'duergar_trip_hammer_arm';
const BELLOWS_NODE = 'duergar_forge_bellows';
const GATE_NODE = 'duergar_forge_portcullis';

const A = 36;
const B = 172;
const C = 32;
const D = 126;
const MID_X = 104;
const FLOOR1 = GRADE + 4; // 18 (+0.25m)
const PLATE = GRADE + 80; // 94 (+5.00m)
const RISE = 36;
const RIDGE_Y = PLATE + RISE; // 130 (+7.25m)

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Symmetric occupied footprint: X = 18..190 (173 vox -> cx = 104.5), Z = 22..154 (133 vox -> cz = 88.5)
const NOM_CX = 104.5;
const NOM_CZ = 88.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = nomY(FLOOR1); // +0.25m
const PLATE_M = nomY(PLATE); // +5.00m
const STORY1_H = r4((PLATE - FLOOR1) * VS); // 4.75m

// Dry-masonry black-basalt quenching basin (ZERO static water voxels!)
// Cavity voxel bounds: x = 144..176, y = 21..29 (watertight rim up to y = 29, lip at 30), z = 134..146
const QUENCH_BASIN = Object.freeze({
  id: 'duergar_basalt_quench_trough',
  kind: 'dry_masonry_quench_trough',
  floorY: nomY(21),
  rimY: nomY(29),
  waterLevelY: nomY(28),
  centerMeters: Object.freeze([nomX(160.5), nomY(25), nomZ(140.5)]),
  sizeMeters: Object.freeze([r4(32 * VS), r4(8 * VS), r4(12 * VS)]),
  boundsMeters: Object.freeze({
    minX: nomX(144),
    maxX: nomX(177),
    minY: nomY(21),
    maxY: nomY(29),
    minZ: nomZ(134),
    maxZ: nomZ(147),
  }),
  outlet: Object.freeze({
    positionMeters: Object.freeze([nomX(160.5), nomY(29), nomZ(149)]),
    direction: Object.freeze([0, 0, 1]),
    widthMeters: 0.25,
  }),
  bakedWaterVoxels: 0,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'duergar_basalt_quench_trough',
    kind: QUENCH_BASIN.kind,
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 1600,
    spillRimY: QUENCH_BASIN.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'duergar_basalt_quench_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: nomX(160.5), y: QUENCH_BASIN.rimY, z: nomZ(140.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: 'duergar_basalt_quench_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: nomX(160.5), y: nomY(38), z: nomZ(136.5) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.125,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'duergar_basalt_quench_trough_source',
    kind: 'spout_inlet',
    containerId: 'duergar_basalt_quench_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: nomX(160.5), y: nomY(38), z: nomZ(136.5) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.125,
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.8125,
  depthM: 8.3125,
  storeyHeightsM: Object.freeze([STORY1_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_hot_forging_bay_and_quench_trough_front',
      planeCoordM: 4.1563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.8125,
      flushFace: false,
      cornerType: 'iron_shod_basalt_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'riveted_iron_service_gate_and_ingot_yard_rear',
      planeCoordM: -4.1563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.8125,
      flushFace: false,
      cornerType: 'iron_shod_basalt_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_blast_furnace_chimney_and_bellows_flank',
      planeCoordM: -5.4063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.3125,
      flushFace: false,
      cornerType: 'iron_banded_smokestack',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_ore_hopper_and_crane_hoist_flank',
      planeCoordM: 5.4063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.3125,
      flushFace: false,
      cornerType: 'ore_hopper_chute',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'forge_iron_gate',
      portId: 'forge_iron_gate',
      role: 'front_hot_forging_portal',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.0,
      clearHeightM: 3.0,
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_duergar_quench_hammer_forge',
      minX: -5.4063,
      maxX: 5.4063,
      minZ: -4.1563,
      maxZ: 4.1563,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'slope_ready_dark_basalt_apron_skirt',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'duergar_basalt_foundation_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 1.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'duergar_riveted_basalt_forge_walls',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_dressed_basalt',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([1.5, PLATE_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_duergar_trip_hammer',
      kind: 'trip_hammer',
      at: Object.freeze([nomX(94), nomY(47), nomZ(101)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: nomY(47),
    }),
    Object.freeze({
      id: 'fix_duergar_forge_bellows',
      kind: 'bellows',
      at: Object.freeze([nomX(34.5), nomY(29.5), nomZ(110.5)]),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: nomY(29.5),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '灰矮人淬火重锤锻造厂',
  nameEn: 'Duergar Quench-Hammer Forge',
  lore: '暗黑玄武岩与铆接铁板筑成的灰矮人工业重锻厂，前厅立有巨型机械落锤架与厚重铁砧，西翼炽热锻造主炉直连铁箍高烟囱贯通烟道，东侧配铁矿料仓与干砌黑石大型淬火池，日夜回荡重锤落铁轰鸣。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  homelandGroup: 'duergar_deepforge',
  premisesCategory: 'smithy_workshop',
  buildingRole: 'duergar_quench_hammer_forge',
  weeklyRentGp: 72,
  landlordNpcId: 'npc_duergar_hammer_thane',
  polityId: 'commonwealth_copperanvil',
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([173, 179, 133]),
  minY: ORIGIN_Y,
  stories: 1,
  doorW: 3.0,
  doorH: 3.0,
  doorClearWidthM: 3.0,
  doorClearHeightM: 3.0,
  waterBasin: QUENCH_BASIN,
  tags: Object.freeze(['buildings_rural', 'homeland', 'duergar', 'smithy', 'forge', 'quench_hammer', 'leasable']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  hasInterior: true,
  passable: true,
  walkable: true,
  stories: 1,
  floors: Object.freeze([0]),
  storyHeightsMeters: Object.freeze([STORY1_H]),
  doorBaseY: F1_M,
  doorClearanceMeters: Object.freeze({ width: 3.0, height: 3.0 }),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D,
    widthCells: 48,
    heightCells: 48,
  }),
  waterBasins: Object.freeze([QUENCH_BASIN]),
  fluidContainers,
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR1,
    plate: PLATE,
    rise: RISE,
    doorHalf: 24,
    doorH: 48,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'duergar_hot_forging_hall_1f',
      name: '主热锻车间与重锤砧台',
      floor: 0,
      boundsMeters: Object.freeze({ minX: -3.9375, maxX: 3.9375, minY: F1_M, maxY: PLATE_M, minZ: -3.1875, maxZ: 2.0625 }),
      features: Object.freeze(['巨型机械落锤架与厚重铁砧', '西墙贯通烟道炽热锻造主炉', '东侧铁矿料仓投料口', '前东干砌黑石大型淬火池']),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: HAMMER_NODE,
    node: HAMMER_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(94), nomY(47), nomZ(101)]),
    amplitude: 0.24,
    speed: 2.2,
    phase: 0.0,
  }),
  Object.freeze({
    id: BELLOWS_NODE,
    node: BELLOWS_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(34.5), nomY(29.5), nomZ(110.5)]),
    amplitude: 0.16,
    speed: 1.8,
    phase: 0.8,
  }),
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(81.5), F1_M, nomZ(119.5)]),
    range: 1.48,
    speed: 1.9,
    defaultState: 'open',
  }),
]);

function makeSocket(socketId, kind, label, pos, facing, part) {
  const [x, y, z] = pos;
  const dx = facing === '+X' ? 0.6 : facing === '-X' ? -0.6 : 0;
  const dz = facing === '+Z' ? 0.6 : facing === '-Z' ? -0.6 : 0;
  const rec = {
    id: socketId,
    kind,
    label,
    position: Object.freeze([x, y, z]),
    facing,
    approachLocal: Object.freeze({ position: Object.freeze({ x: r3(x + dx), y, z: r3(z + dz) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: r3(x + dx * 1.2), y, z: r3(z + dz * 1.2) }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  makeSocket('forge_iron_gate', 'door', '铆铁锻坊大门', [nomX(MID_X), F1_M, nomZ(D)], '+Z', GATE_NODE),
  makeSocket('rune_anvil_station', 'station', '符文重铁砧锻台', [nomX(MID_X + 14), F1_M, nomZ(D - 25)], '+Z'),
  makeSocket('blast_furnace_smelter', 'station', '西侧深炉熔铁炉', [nomX(A + 16), F1_M, nomZ(75)], '+X'),
  makeSocket('basalt_quench_trough', 'water', '前东侧玄武岩淬火槽', [nomX(160), F1_M, nomZ(148)], '+Z'),
  makeSocket('duergar_ingot_vault', 'storage', '铆铁钢锭保险箱', [nomX(MID_X + 36), F1_M, nomZ(C + 24)], '+Z'),
  makeSocket('smith_iron_stool', 'seat', '锻匠铁箍木凳', [nomX(MID_X + 26), F1_M, nomZ(D - 44)], '-X'),
  makeSocket('forge_order_slate', 'text', '重甲锻造委托石板', [nomX(A + 22), nomY(FLOOR1 + 18), nomZ(D + 2)], '+Z'),
  makeSocket('trip_hammer_lever', 'control', '机械落锤制动拉杆', [nomX(MID_X - 18), F1_M, nomZ(D - 22)], '+Z', HAMMER_NODE),
]);

export const furnishingMeta = Object.freeze({
  style: 'duergar_heavy_forge_workshop',
  storageProfile: Object.freeze({
    kind: 'duergar_ingot_vault',
    slots: 16,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'forge_iron_gate',
      kind: 'door',
      socket: 'forge_iron_gate',
      node: GATE_NODE,
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D)]),
    }),
    Object.freeze({
      id: 'rune_anvil_station',
      kind: 'station',
      socket: 'rune_anvil_station',
      domain: 'smithing',
      at: Object.freeze([nomX(MID_X + 14), F1_M, nomZ(D - 25)]),
    }),
    Object.freeze({
      id: 'blast_furnace_smelter',
      kind: 'station',
      socket: 'blast_furnace_smelter',
      domain: 'smelting',
      at: Object.freeze([nomX(A + 16), F1_M, nomZ(75)]),
    }),
    Object.freeze({
      id: 'basalt_quench_trough',
      kind: 'water',
      socket: 'basalt_quench_trough',
      at: Object.freeze([nomX(160), F1_M, nomZ(148)]),
    }),
    Object.freeze({
      id: 'duergar_ingot_vault',
      kind: 'storage',
      socket: 'duergar_ingot_vault',
      at: Object.freeze([nomX(MID_X + 36), F1_M, nomZ(C + 24)]),
      accepts: Object.freeze(['ingot', 'ore', 'coal', 'armor']),
      slots: 16,
    }),
    Object.freeze({
      id: 'smith_iron_stool',
      kind: 'seat',
      socket: 'smith_iron_stool',
      at: Object.freeze([nomX(MID_X + 26), F1_M, nomZ(D - 44)]),
    }),
    Object.freeze({
      id: 'forge_order_slate',
      kind: 'text',
      socket: 'forge_order_slate',
      at: Object.freeze([nomX(A + 22), nomY(FLOOR1 + 18), nomZ(D + 2)]),
    }),
    Object.freeze({
      id: 'trip_hammer_lever',
      kind: 'control',
      socket: 'trip_hammer_lever',
      node: HAMMER_NODE,
      at: Object.freeze([nomX(MID_X - 18), F1_M, nomZ(D - 22)]),
    }),
  ]),
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeForgePainters() {
  const basaltWallBrush = paint('ashlar', 0x565b68);
  const basaltDarkBrush = paint('ashlar', 0x3c404b);
  const basaltDeepBrush = paint('ashlar', 0x2c2f38);
  const basaltTrimBrush = paint('ashlar', 0x737988);
  const cobbleBrush = paint('tile', 0x3e4047);
  const firebrickBrush = paint('ashlar', 0x6f3b2c);
  const ironDarkBrush = paint('metal', 0x23252b);
  const ironPlateBrush = paint('metal', 0x3b3f4a);
  const steelBrush = paint('metal', 0x9aa4b0);
  const copperBrush = paint('metal', 0xa86c3d);
  const slateBrush = paint('tile', 0x353841);
  const slateAltBrush = paint('tile', 0x454954);
  const timberBrush = paint('timber', 0x5b422d);
  const timberDarkBrush = paint('timber', 0x3d2b1c);

  const makeBasalt = (plane, brush, hexB, courseH = 6, blockW = 12) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const row = Math.floor(y / courseH);
    const col = Math.floor((u + (row & 1) * (blockW >> 1)) / blockW);
    const isMortar = y % courseH === 0;
    const damp = y <= 26 ? 0.90 + 0.10 * Math.max(0, (y - 14) / 12) : 1.0;
    if (isMortar) return shadeColorHex(hexB, 0.84 * damp);
    const qx = plane === 'xy' ? (x & ~1) : (x & ~3);
    const qz = plane === 'zy' ? (z & ~1) : (z & ~3);
    const qy = y & ~1;
    const blockShade = 0.94 + hash3(col, row, plane === 'xy' ? 11 : 23) * 0.12;
    return shadeColorHex(brush(qx, qy, qz), blockShade * damp);
  };

  return {
    basaltDeep: (x, y, z) => basaltDeepBrush(x & ~1, y & ~1, z & ~1),
    basaltDarkXY: makeBasalt('xy', basaltDarkBrush, 0x2c2f38, 6, 12),
    basaltDarkZY: makeBasalt('zy', basaltDarkBrush, 0x2c2f38, 6, 12),
    basaltWallXY: makeBasalt('xy', basaltWallBrush, 0x3e424e, 6, 12),
    basaltWallZY: makeBasalt('zy', basaltWallBrush, 0x3e424e, 6, 12),
    basaltTrim: (x, y, z) => basaltTrimBrush(x & ~1, y & ~1, z & ~1),
    cobbleXZ: (x, y, z) => {
      const tx = Math.floor(x / 6);
      const tz = Math.floor(z / 6);
      const shade = ((tx + tz) & 1) === 0 ? 1.04 : 0.92;
      return shadeColorHex(cobbleBrush(x & ~1, 0, z & ~1), shade);
    },
    firebrick: (x, y, z) => firebrickBrush(x & ~1, y & ~1, z & ~1),
    ironDark: (x, y, z) => ironDarkBrush(x & ~1, y & ~1, z & ~1),
    ironPlate: (x, y, z) => ironPlateBrush(x & ~1, y & ~1, z & ~1),
    steelBright: (x, y, z) => steelBrush(x & ~1, y & ~1, z & ~1),
    copperTrim: (x, y, z) => copperBrush(x & ~1, y & ~1, z & ~1),
    timber: (x, y, z) => timberBrush(x & ~1, y & ~1, z & ~1),
    timberDark: (x, y, z) => timberDarkBrush(x & ~1, y & ~1, z & ~1),
    leatherRust: (x, y, z) => shadeColorHex(0x8f3e24, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.1),
    slate: (x, y, z) => {
      const course = Math.floor(y / 3);
      return (course & 1) === 0
        ? slateBrush(x & ~1, y & ~1, z & ~1)
        : slateAltBrush(x & ~1, y & ~1, z & ~1);
    },
    oreChunk: (x, y, z) => shadeColorHex(0x6e5446, 0.90 + hash3(x >> 1, y >> 1, z >> 1) * 0.2),
    forgeGlow: 0xff6e1f,
    lanternGlow: 0xff8c2b,
    runeEmber: 0xff5a2a,
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function semanticLockRoof(g, opts, coverMat, wallMat) {
  const { x0, x1, z0, z1, plate, rise, cover, wall, over = 6 } = opts;
  const cz = (z0 + z1) * 0.5;
  const halfZ = (z1 - z0) * 0.5 + over;
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const t = Math.min(1, Math.abs(z - cz) / Math.max(1, halfZ));
    const h = plate + Math.round(rise * Math.max(0, 1 - t));
    // Solid stepped roof slope (3 vox thick for zero leaks)
    g.box(x0 - over, Math.max(plate, h - 2), z, x1 + over, h, z, cover, coverMat);
    // Solid West & East gable walls up to roof slope
    if (z >= z0 && z <= z1 && h > plate + 1) {
      g.box(x0, plate + 1, z, x0 + 5, h - 2, z, wall, wallMat);
      g.box(x1 - 5, plate + 1, z, x1, h - 2, z, wall, wallMat);
    }
  }
}

function addCorniceBand(g, x0, x1, z0, z1, y, h, proj, col, mat) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + h - 1, z0, col, mat);
  g.box(x0 - proj, y, z1, x1 + proj, y + h - 1, z1 + proj, col, mat);
  g.box(x0 - proj, y, z0, x0, y + h - 1, z1, col, mat);
  g.box(x1, y, z0, x1 + proj, y + h - 1, z1, col, mat);
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, col) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = ((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    g.box(x0, y, z0, x1, Math.min(y + 4, y1), z1, col, MAT_ASHLAR);
  }
}

function addForgeBrazier(g, cx, cy, cz, P) {
  g.box(cx - 2, cy, cz - 2, cx + 2, cy + 1, cz + 2, P.ironDark, MAT_FORGED);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 4, cz + 1, P.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, P.ironDark, MAT_FORGED);
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, P.ironDark, MAT_FORGED);
}

// Signed wall-clearing & asymmetric +0.5 + outDir * (-2.6) glazing -> ZERO occluded glass on all 4 faces!
function addForgeWindowZ(g, x0, x1, y0, y1, wallZ, outDir, P, glassSpecs, withBacking = true) {
  const face = outDir > 0 ? 'front' : 'rear';
  const zIn = wallZ - outDir * 6;
  const zOut = wallZ + outDir * 2;
  const zMin = Math.min(zIn, zOut);
  const zMax = Math.max(zIn, zOut);
  // Outer iron jambs, basalt sill & riveted iron lintel first
  const frameZ0 = Math.min(wallZ - outDir * 5, wallZ + outDir);
  const frameZ1 = Math.max(wallZ - outDir * 5, wallZ + outDir);
  g.box(x0, y0, frameZ0, x0 + 1, y1, frameZ1, P.ironDark, MAT_FORGED);
  g.box(x1 - 1, y0, frameZ0, x1, y1, frameZ1, P.ironDark, MAT_FORGED);
  g.box(x0, y1 - 1, frameZ0, x1, y1, frameZ1, P.ironDark, MAT_FORGED);
  const sillZ0 = Math.min(wallZ - outDir, wallZ + outDir * 3);
  const sillZ1 = Math.max(wallZ - outDir, wallZ + outDir * 3);
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, P.basaltTrim, MAT_ASHLAR);
  g.box(x0 - 3, y1 + 1, sillZ0, x1 + 3, y1 + 3, sillZ1, P.ironPlate, MAT_FORGED);
  // Clear full window cavity cleanly AFTER frames
  g.clearBox(x0 + 2, y0 + 1, zMin, x1 - 2, y1 - 2, zMax);
  // Warm interior backing at d = -5 (if wall window; clerestory stays open-lit)
  if (withBacking) {
    const backZ = wallZ - outDir * 5;
    g.box(x0 + 2, y0 + 1, backZ, x1 - 2, y1 - 2, backZ, P.lanternGlow, MAT_LAMP);
  }
  // Flush iron security bars at d = +1 (strictly in front of glassPane at d = -2.6!)
  const barZ = wallZ + outDir;
  for (let bx = x0 + 5; bx <= x1 - 5; bx += 5) {
    g.box(bx, y0 + 1, barZ, bx, y1 - 2, barZ, P.ironDark, MAT_IRON);
  }
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(x0 + 2, midY, barZ, x1 - 2, midY, barZ, P.ironDark, MAT_IRON);
  glassSpecs.push({
    face,
    plane: wallZ,
    u: (x0 + x1 + 1) * 0.5,
    v: (y0 + y1) * 0.5,
    d: -2.6,
    size: [r4((x1 - x0 - 4) * VS), r4((y1 - y0 - 3) * VS)],
    tint: 0xf27d2e,
  });
}

function addForgeWindowX(g, z0, z1, y0, y1, wallX, outDir, P, glassSpecs) {
  const face = outDir > 0 ? 'right' : 'left';
  const xIn = wallX - outDir * 6;
  const xOut = wallX + outDir * 2;
  const xMin = Math.min(xIn, xOut);
  const xMax = Math.max(xIn, xOut);
  const frameX0 = Math.min(wallX - outDir * 5, wallX + outDir);
  const frameX1 = Math.max(wallX - outDir * 5, wallX + outDir);
  g.box(frameX0, y0, z0, frameX1, y1, z0 + 1, P.ironDark, MAT_FORGED);
  g.box(frameX0, y0, z1 - 1, frameX1, y1, z1, P.ironDark, MAT_FORGED);
  g.box(frameX0, y1 - 1, z0, frameX1, y1, z1, P.ironDark, MAT_FORGED);
  const sillX0 = Math.min(wallX - outDir, wallX + outDir * 3);
  const sillX1 = Math.max(wallX - outDir, wallX + outDir * 3);
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, P.basaltTrim, MAT_ASHLAR);
  g.box(sillX0, y1 + 1, z0 - 3, sillX1, y1 + 3, z1 + 3, P.ironPlate, MAT_FORGED);
  g.clearBox(xMin, y0 + 1, z0 + 2, xMax, y1 - 2, z1 - 2);
  const backX = wallX - outDir * 5;
  g.box(backX, y0 + 1, z0 + 2, backX, y1 - 2, z1 - 2, P.lanternGlow, MAT_LAMP);
  const barX = wallX + outDir;
  for (let bz = z0 + 5; bz <= z1 - 5; bz += 5) {
    g.box(barX, y0 + 1, bz, barX, y1 - 2, bz, P.ironDark, MAT_IRON);
  }
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(barX, midY, z0 + 2, barX, midY, z1 - 2, P.ironDark, MAT_IRON);
  glassSpecs.push({
    face,
    plane: wallX,
    u: (z0 + z1 + 1) * 0.5,
    v: (y0 + y1) * 0.5,
    d: -2.6,
    size: [r4((z1 - z0 - 4) * VS), r4((y1 - y0 - 3) * VS)],
    tint: 0xf27d2e,
  });
}

function buildDuergarForgeVoxels(g, P, glassSpecs, clothSpecs) {
  // =========================================================================
  // 1. SYMMETRIC SOLID BASALT FOUNDATION SKIRT & HEAVY STONE FORGE APRON
  // =========================================================================
  g.box(18, 0, 22, 190, GRADE - 1, 154, P.basaltDeep, MAT_STONE);
  g.box(20, GRADE, 24, 188, GRADE + 2, 152, P.cobbleXZ, MAT_STONE);
  g.box(A - 3, GRADE + 3, C - 3, B + 3, FLOOR1 - 1, D + 5, P.basaltDarkXY, MAT_STONE);
  g.box(A + 5, FLOOR1 - 1, C + 5, B - 5, FLOOR1 - 1, D - 5, P.cobbleXZ, MAT_STONE);
  // Heavy front forged-iron entry threshold ramp
  g.box(MID_X - 26, GRADE + 3, D + 5, MID_X + 26, GRADE + 4, D + 12, P.basaltTrim, MAT_ASHLAR);
  g.box(MID_X - 24, GRADE + 2, D + 12, MID_X + 24, GRADE + 3, D + 17, P.ironPlate, MAT_FORGED);

  // =========================================================================
  // 2. INDUSTRIAL BASALT & RIVETED-IRON FORGE HALL SHELL (4-FACADE RELIEF)
  // =========================================================================
  // Lower dark basalt dado & upper dressed basalt walls with orthogonal XY/ZY painters
  g.box(A, FLOOR1, C, B, FLOOR1 + 20, C + 5, P.basaltDarkXY, MAT_STONE);
  g.box(A, FLOOR1, D - 5, B, FLOOR1 + 20, D, P.basaltDarkXY, MAT_STONE);
  g.box(A, FLOOR1, C, A + 5, FLOOR1 + 20, D, P.basaltDarkZY, MAT_STONE);
  g.box(B - 5, FLOOR1, C, B, FLOOR1 + 20, D, P.basaltDarkZY, MAT_STONE);

  g.box(A, FLOOR1 + 21, C, B, PLATE, C + 5, P.basaltWallXY, MAT_ASHLAR);
  g.box(A, FLOOR1 + 21, D - 5, B, PLATE, D, P.basaltWallXY, MAT_ASHLAR);
  g.box(A, FLOOR1 + 21, C, A + 5, PLATE, D, P.basaltWallZY, MAT_ASHLAR);
  g.box(B - 5, FLOOR1 + 21, C, B, PLATE, D, P.basaltWallZY, MAT_ASHLAR);

  // Riveted iron armor plating bands around hall perimeter
  addCorniceBand(g, A, B, C, D, FLOOR1 + 20, 3, 2, P.ironPlate, MAT_FORGED);
  addCorniceBand(g, A, B, C, D, FLOOR1 + 48, 3, 2, P.ironDark, MAT_FORGED);
  addCorniceBand(g, A, B, C, D, PLATE - 3, 3, 3, P.ironPlate, MAT_FORGED);

  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  // Heavy corner quoins & stepped iron-shod basalt buttresses on all 4 facades
  addQuoinColumn(g, A, C, FLOOR1, PLATE - 4, -1, -1, P.basaltTrim);
  addQuoinColumn(g, B, C, FLOOR1, PLATE - 4, 1, -1, P.basaltTrim);
  addQuoinColumn(g, A, D, FLOOR1, PLATE - 4, -1, 1, P.basaltTrim);
  addQuoinColumn(g, B, D, FLOOR1, PLATE - 4, 1, 1, P.basaltTrim);

  for (const bx of [A + 8, MID_X - 30, MID_X + 30, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 4, stone: P.basaltDarkXY, trim: P.ironPlate });
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 4, stone: P.basaltDarkXY, trim: P.ironPlate });
  }
  for (const bz of [C + 10, D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 4, stone: P.basaltDarkZY, trim: P.ironPlate });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 4, stone: P.basaltDarkZY, trim: P.ironPlate });
  }

  // =========================================================================
  // 3. FRONT (+Z) WIDE ARCHED FORGE BAY, RUNE LINTEL & TRIP-HAMMER STANCHION
  // =========================================================================
  archRing(frontStamp, { center: MID_X, spring: FLOOR1 + 26, radius: 24, thickness: 4, depth: 4, stone: P.basaltTrim, joint: P.ironDark, key: P.copperTrim });
  g.clearBox(MID_X - 24, FLOOR1, D - 7, MID_X + 24, FLOOR1 + 48, D + 4);
  // Glowing forged duergar rune inlay in front portal lintel (`emissive_rune`)
  g.box(MID_X - 10, FLOOR1 + 52, D + 1, MID_X + 10, FLOOR1 + 56, D + 3, P.ironDark, MAT_FORGED);
  g.box(MID_X - 7, FLOOR1 + 53, D + 2, MID_X + 7, FLOOR1 + 55, D + 4, P.runeEmber, MAT_RUNE);
  // Forge commission order slate on front-west wall
  g.box(A + 17, FLOOR1 + 10, D + 1, A + 27, FLOOR1 + 21, D + 2, P.ironDark, MAT_FORGED);
  g.box(A + 18, FLOOR1 + 11, D + 2, A + 26, FLOOR1 + 20, D + 2, P.basaltTrim, MAT_ASHLAR);

  // Riveted iron lintel canopy hood above front forge archway
  for (let dz = 0; dz <= 12; dz += 1) {
    const cy = FLOOR1 + 60 - Math.floor((dz * 5) / 12);
    g.box(MID_X - 32, cy, D + dz, MID_X + 32, cy + 2, D + dz, dz % 3 === 0 ? P.ironDark : P.ironPlate, MAT_FORGED);
  }
  // Support struts for twin front braziers (100% 6-connected!)
  for (const bx of [MID_X - 28, MID_X + 28]) {
    g.box(bx, FLOOR1 + 42, D, bx, FLOOR1 + 43, D + 6, P.ironDark, MAT_FORGED);
    addForgeBrazier(g, bx, FLOOR1 + 42, D + 6, P);
  }

  // Two Rust-Red Duergar Clan Forge Banners mounted on solid front upper basalt bays above windows
  // Windows occupy y = 40..62 (lintel y = 65); banners sit at y = 70..86 (rodY = 86, banH = 16 vox = 1.0m) -> 100% solid wall backing!
  const banW = r4(8 * VS); // 0.50m
  const banH = r4(16 * VS); // 1.00m
  const rodY = 86;
  const barZ = D + 1;
  for (const [bx, idx] of [[A + 21, 0], [B - 21, 1]]) {
    g.box(bx - 4, rodY, barZ, bx + 4, rodY + 1, barZ, P.ironDark, MAT_FORGED);
    g.box(bx - 3, rodY, D, bx - 3, rodY + 1, barZ, P.ironDark, MAT_FORGED);
    g.box(bx + 3, rodY, D, bx + 3, rodY + 1, barZ, P.ironDark, MAT_FORGED);
    for (const dx of [-3, 0, 3]) {
      g.box(bx + dx, rodY, barZ, bx + dx, rodY + 1, barZ, P.copperTrim, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, rodY - (banH * 0.5) / VS, D + 1.72],
      rotation: [0, 0, 0],
      size: [banW, banH],
      tint: 0x8f3e24,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.06,
      phase: r3(idx * 0.8 + 0.3),
    });
  }

  // GIANT MECHANICAL TRIP-HAMMER A-FRAME STANCHION & HEAVY FORGED-IRON RUNE ANVIL
  // (The oscillating trip-hammer lever beam & iron head live in separable kinetic `HAMMER_NODE`!)
  for (const sx of [MID_X - 16, MID_X + 4]) {
    g.box(sx - 2, FLOOR1, D - 28, sx + 2, FLOOR1 + 42, D - 22, P.ironDark, MAT_FORGED);
    g.box(sx - 3, FLOOR1 + 14, D - 29, sx + 3, FLOOR1 + 17, D - 21, P.copperTrim, MAT_BRASS);
  }
  g.box(MID_X - 18, FLOOR1 + 40, D - 29, MID_X + 6, FLOOR1 + 44, D - 21, P.ironPlate, MAT_FORGED);
  // Heavy basalt anvil pedestal + forged steel horned anvil + glowing rune ingot (`emissive_rune`)
  g.box(MID_X + 7, FLOOR1, D - 30, MID_X + 21, FLOOR1 + 7, D - 20, P.basaltDarkXY, MAT_STONE);
  g.box(MID_X + 9, FLOOR1 + 8, D - 29, MID_X + 19, FLOOR1 + 13, D - 21, P.steelBright, MAT_FORGED);
  g.box(MID_X + 11, FLOOR1 + 14, D - 27, MID_X + 17, FLOOR1 + 15, D - 23, P.runeEmber, MAT_RUNE);

  // =========================================================================
  // 4. FRONT-EAST DRY-MASONRY BLACK-BASALT QUENCHING BASIN (ZERO STATIC WATER!)
  // =========================================================================
  // Outer heavy basalt curb: x = 140..180, z = 130..150, y = 17..30 (solid floor y = 17..20, watertight walls up to y = 29!)
  g.box(B - 32, GRADE + 3, D + 4, B + 8, GRADE + 15, D + 24, P.basaltDarkXY, MAT_STONE);
  g.box(B - 33, GRADE + 15, D + 3, B + 9, GRADE + 16, D + 25, P.basaltTrim, MAT_ASHLAR);
  for (const [cx, cz] of [[B - 33, D + 3], [B + 8, D + 3], [B - 33, D + 24], [B + 8, D + 24]]) {
    g.box(cx, GRADE + 4, cz, cx + 1, GRADE + 16, cz + 1, P.ironDark, MAT_FORGED);
  }
  // Carve CLEAN EMPTY dry-masonry closed-shell basin cavity (x = 144..176, y = 21..31, z = 134..146)
  g.clearBox(B - 28, GRADE + 7, D + 8, B + 4, GRADE + 18, D + 20);
  // Overhead iron & bronze quench-water supply pipe feeding from front wall (`D`) over basin (`z = 136`)
  g.box(159, 40, D, 162, 42, 138, P.ironDark, MAT_FORGED);
  g.box(159, 37, 135, 162, 40, 138, P.copperTrim, MAT_BRASS);

  // =========================================================================
  // 5. WEST (-X) MAIN BLAST FURNACE, IRON-BANDED CHIMNEY & TRUE HOLLOW FLUE
  // =========================================================================
  g.box(A - 16, GRADE + 3, 54, A + 14, PLATE - 8, 96, P.basaltDarkZY, MAT_STONE);
  g.box(A - 14, FLOOR1 + 4, 58, A + 12, FLOOR1 + 46, 92, P.firebrick, MAT_ASHLAR);
  for (const cy of [FLOOR1 + 14, FLOOR1 + 30, FLOOR1 + 46, PLATE - 10]) {
    g.box(A - 17, cy, 53, A + 15, cy + 2, 97, P.ironDark, MAT_FORGED);
  }
  // Tall tapering iron-banded chimney stack rising to y = 178
  g.box(A - 14, PLATE - 7, 62, A + 6, 172, 88, P.basaltWallZY, MAT_ASHLAR);
  for (const cy of [PLATE + 8, PLATE + 28, PLATE + 48, PLATE + 68]) {
    g.box(A - 15, cy, 61, A + 7, cy + 2, 89, P.ironDark, MAT_FORGED);
  }
  g.box(A - 16, 172, 60, A + 8, 175, 90, P.basaltTrim, MAT_ASHLAR);
  g.box(A - 15, 176, 61, A + 7, 178, 89, P.ironDark, MAT_FORGED);

  // Carve roaring firebox mouth facing +X into hall & TRUE UNINTERRUPTED HOLLOW FLUE straight to sky!
  g.clearBox(A - 8, FLOOR1 + 4, 66, A + 15, FLOOR1 + 28, 84);
  g.clearBox(A - 8, FLOOR1 + 14, 70, A, 182, 80);
  g.box(A - 7, FLOOR1 + 2, 68, A + 8, FLOOR1 + 6, 82, P.forgeGlow, MAT_LAMP);

  // North-West covered coal & coke bunker (x = A-16..A, z = C+2..52)
  g.box(A - 16, GRADE + 3, C + 2, A - 1, FLOOR1 + 16, 52, P.basaltDarkZY, MAT_STONE);
  g.box(A - 14, FLOOR1 + 16, C + 4, A - 2, FLOOR1 + 22, 50, P.basaltDeep, MAT_STONE);
  for (let dx = 0; dx <= 16; dx += 1) {
    const cy = FLOOR1 + 38 - Math.floor((dx * 8) / 16);
    g.box(A - dx, cy, C, A - dx, cy + 1, 53, dx % 3 === 0 ? P.ironDark : P.slate, dx % 3 === 0 ? MAT_FORGED : MAT_TILE);
  }
  // South-West mechanical forge bellows base & canopy (top leaf is separable kinetic `BELLOWS_NODE`!)
  g.box(A - 12, GRADE + 3, 100, A - 1, 26, D - 6, P.timberDark, MAT_TIMBER);
  for (let dx = 0; dx <= 14; dx += 1) {
    const cy = FLOOR1 + 38 - Math.floor((dx * 7) / 14);
    g.box(A - dx, cy, 98, A - dx, cy + 1, D - 4, dx % 3 === 0 ? P.ironDark : P.slate, dx % 3 === 0 ? MAT_FORGED : MAT_TILE);
  }
  g.box(A - 7, FLOOR1 + 42, 110, A, FLOOR1 + 43, 110, P.ironDark, MAT_FORGED);
  addForgeBrazier(g, A - 7, FLOOR1 + 42, 110, P);
  for (const fz of [56, 68, 82, 94]) {
    g.box(A - 18, FLOOR1, fz - 1, A - 16, PLATE - 10, fz + 1, P.ironPlate, MAT_FORGED);
  }
  g.clearBox(A - 16, FLOOR1 + 5, 70, A - 13, FLOOR1 + 20, 80);
  g.box(A - 14, FLOOR1 + 6, 71, A - 13, FLOOR1 + 12, 79, P.forgeGlow, MAT_LAMP);
  for (let bz = 72; bz <= 78; bz += 2) {
    g.box(A - 16, FLOOR1 + 5, bz, A - 16, FLOOR1 + 20, bz, P.ironDark, MAT_IRON);
  }
  g.box(A - 17, FLOOR1 + 21, 68, A - 14, FLOOR1 + 23, 82, P.copperTrim, MAT_BRASS);
  for (let lz = C + 6; lz <= D - 6; lz += 8) {
    g.box(A - 4, PLATE - 4, lz - 1, A - 1, PLATE - 2, lz + 1, P.ironDark, MAT_FORGED);
  }

  // =========================================================================
  // 6. EAST (+X) HEAVY IRON ORE HOPPER, CHUTE & OVERHEAD CRANE HOIST
  // =========================================================================
  g.box(B + 1, GRADE + 3, 46, B + 16, FLOOR1 + 32, 92, P.basaltDarkZY, MAT_STONE);
  g.clearBox(B + 3, FLOOR1 + 10, 50, B + 14, FLOOR1 + 34, 88);
  g.box(B + 3, FLOOR1 + 10, 50, B + 14, FLOOR1 + 26, 88, P.oreChunk, MAT_STONE);
  g.box(B + 5, FLOOR1 + 27, 54, B + 12, FLOOR1 + 33, 84, P.basaltDeep, MAT_STONE);
  for (const hz of [48, 62, 76, 90]) {
    g.box(B + 15, FLOOR1, hz - 1, B + 17, FLOOR1 + 34, hz + 1, P.ironDark, MAT_FORGED);
  }
  for (let dx = 0; dx <= 16; dx += 1) {
    const cy = PLATE - 12 - Math.floor((dx * 7) / 16);
    g.box(B + dx, cy, 44, B + dx, cy + 1, 94, dx % 3 === 0 ? P.ironDark : P.slate, dx % 3 === 0 ? MAT_FORGED : MAT_TILE);
  }
  g.box(B, PLATE - 6, 68, B + 18, PLATE - 3, 72, P.ironDark, MAT_FORGED);
  g.box(B + 14, PLATE - 14, 69, B + 16, PLATE - 7, 71, P.copperTrim, MAT_BRASS);
  g.box(B, FLOOR1 + 40, 106, B + 8, FLOOR1 + 41, 106, P.ironDark, MAT_FORGED);
  addForgeBrazier(g, B + 8, FLOOR1 + 40, 106, P);
  g.clearBox(B + 14, FLOOR1 + 4, 62, B + 17, FLOOR1 + 18, 76);
  g.box(B + 15, FLOOR1 + 18, 60, B + 18, FLOOR1 + 20, 78, P.copperTrim, MAT_BRASS);
  g.box(B + 16, FLOOR1 + 3, 62, B + 18, FLOOR1 + 8, 76, P.ironPlate, MAT_FORGED);
  for (let rz = C + 6; rz <= D - 6; rz += 8) {
    g.box(B + 1, PLATE - 4, rz - 1, B + 4, PLATE - 2, rz + 1, P.ironDark, MAT_FORGED);
  }

  // =========================================================================
  // 7. REAR (-Z) ARCHED RIVETED-IRON SERVICE GATE, AWNING & INGOT STACKS
  // =========================================================================
  archRing(rearStamp, { center: MID_X, spring: FLOOR1 + 26, radius: 12, thickness: 3, depth: 3, stone: P.basaltTrim, joint: P.ironDark, key: P.copperTrim });
  g.clearBox(MID_X - 12, FLOOR1, C - 2, MID_X + 12, FLOOR1 + 38, C + 6);
  g.box(MID_X - 12, FLOOR1, C + 2, MID_X + 12, FLOOR1 + 38, C + 4, P.ironDark, MAT_FORGED);
  g.box(MID_X - 10, FLOOR1 + 10, C + 1, MID_X + 10, FLOOR1 + 12, C + 2, P.ironPlate, MAT_FORGED);
  g.box(MID_X - 10, FLOOR1 + 24, C + 1, MID_X + 10, FLOOR1 + 26, C + 2, P.ironPlate, MAT_FORGED);
  for (let dz = 0; dz <= 10; dz += 1) {
    const cy = FLOOR1 + 48 - Math.floor((dz * 5) / 10);
    g.box(MID_X - 20, cy, C - dz, MID_X + 20, cy + 1, C - dz, dz % 3 === 0 ? P.ironDark : P.slate, dz % 3 === 0 ? MAT_FORGED : MAT_TILE);
  }
  for (const bx of [A + 20, B - 20]) {
    g.box(bx - 8, GRADE + 3, C - 9, bx + 8, GRADE + 12, C - 2, P.ironPlate, MAT_FORGED);
    g.box(bx - 6, GRADE + 13, C - 8, bx + 6, GRADE + 18, C - 3, P.steelBright, MAT_FORGED);
  }
  for (const bx of [MID_X - 22, MID_X + 22]) {
    g.box(bx, FLOOR1 + 36, C - 5, bx, FLOOR1 + 37, C, P.ironDark, MAT_FORGED);
    addForgeBrazier(g, bx, FLOOR1 + 36, C - 5, P);
  }

  // =========================================================================
  // 8. STEPPED DARK-SLATE ROOF & RAISED HEAT-EXHAUST CLERESTORY MONITOR
  // =========================================================================
  semanticLockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    cover: P.slate,
    wall: P.basaltWallZY,
    over: 6,
  }, MAT_TILE, MAT_ASHLAR);
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 4, C - 5, rx + 1, PLATE - 2, C - 1, P.ironDark, MAT_FORGED);
    g.box(rx - 1, PLATE - 4, D + 1, rx + 1, PLATE - 2, D + 5, P.ironDark, MAT_FORGED);
  }

  // Raised Roof Monitor Clerestory Vent Ridge (x = MID_X-36..MID_X+36, z = 68..90)
  const MON_X0 = MID_X - 36;
  const MON_X1 = MID_X + 36;
  const MON_Z0 = 68;
  const MON_Z1 = 90;
  const MON_Y0 = RIDGE_Y - 4;
  const MON_Y1 = RIDGE_Y + 14;
  g.box(MON_X0, MON_Y0, MON_Z0, MON_X1, MON_Y1, MON_Z1, P.ironDark, MAT_FORGED);
  g.clearBox(MON_X0 + 3, MON_Y0 + 2, MON_Z0 + 3, MON_X1 - 3, MON_Y1 - 2, MON_Z1 - 3);
  addForgeWindowZ(g, MID_X - 28, MID_X - 8, MON_Y0 + 3, MON_Y1 - 2, MON_Z1, 1, P, glassSpecs, false);
  addForgeWindowZ(g, MID_X + 8, MID_X + 28, MON_Y0 + 3, MON_Y1 - 2, MON_Z1, 1, P, glassSpecs, false);
  addForgeWindowZ(g, MID_X - 28, MID_X - 8, MON_Y0 + 3, MON_Y1 - 2, MON_Z0, -1, P, glassSpecs, false);
  addForgeWindowZ(g, MID_X + 8, MID_X + 28, MON_Y0 + 3, MON_Y1 - 2, MON_Z0, -1, P, glassSpecs, false);
  semanticLockRoof(g, {
    x0: MON_X0,
    x1: MON_X1,
    z0: MON_Z0,
    z1: MON_Z1,
    plate: MON_Y1,
    rise: 10,
    cover: P.copperTrim,
    wall: P.ironPlate,
    over: 4,
  }, MAT_BRASS, MAT_FORGED);

  // =========================================================================
  // 9. RECESSED GRATED FORGE WINDOWS ON ALL 4 FACADES (12 + 4 MONITOR = 16)
  // =========================================================================
  // Front (+Z) flanking grated forge windows
  addForgeWindowZ(g, A + 14, A + 28, FLOOR1 + 22, FLOOR1 + 44, D, 1, P, glassSpecs);
  addForgeWindowZ(g, B - 28, B - 14, FLOOR1 + 22, FLOOR1 + 44, D, 1, P, glassSpecs);
  // Rear (-Z) 4 balanced grated windows (lower + upper clerestory)
  addForgeWindowZ(g, A + 14, A + 30, FLOOR1 + 22, FLOOR1 + 42, C, -1, P, glassSpecs);
  addForgeWindowZ(g, B - 30, B - 14, FLOOR1 + 22, FLOOR1 + 42, C, -1, P, glassSpecs);
  addForgeWindowZ(g, A + 14, A + 30, FLOOR1 + 52, FLOOR1 + 68, C, -1, P, glassSpecs);
  addForgeWindowZ(g, B - 30, B - 14, FLOOR1 + 52, FLOOR1 + 68, C, -1, P, glassSpecs);
  // West (-X) upper clerestory windows flanking blast-furnace chimney
  addForgeWindowX(g, C + 10, C + 24, FLOOR1 + 50, FLOOR1 + 68, A, -1, P, glassSpecs);
  addForgeWindowX(g, D - 24, D - 10, FLOOR1 + 50, FLOOR1 + 68, A, -1, P, glassSpecs);
  // East (+X) lower & upper grated forge windows
  addForgeWindowX(g, C + 10, C + 24, FLOOR1 + 22, FLOOR1 + 42, B, 1, P, glassSpecs);
  addForgeWindowX(g, D - 24, D - 10, FLOOR1 + 22, FLOOR1 + 42, B, 1, P, glassSpecs);
  addForgeWindowX(g, C + 10, C + 24, FLOOR1 + 50, FLOOR1 + 68, B, 1, P, glassSpecs);
  addForgeWindowX(g, D - 24, D - 10, FLOOR1 + 50, FLOOR1 + 68, B, 1, P, glassSpecs);

  // Interior heavy weapon workbench, 16-slot riveted iron ingot vault & smith stool
  g.box(MID_X + 20, FLOOR1, C + 14, B - 16, FLOOR1 + 14, C + 28, P.timberDark, MAT_TIMBER);
  g.box(MID_X + 19, FLOOR1 + 15, C + 13, B - 15, FLOOR1 + 16, C + 29, P.ironPlate, MAT_FORGED);
  g.box(MID_X + 24, FLOOR1 + 17, C + 16, MID_X + 46, FLOOR1 + 25, C + 25, P.ironDark, MAT_FORGED);
  g.box(MID_X + 32, FLOOR1 + 20, C + 25, MID_X + 38, FLOOR1 + 22, C + 26, P.copperTrim, MAT_BRASS);
  // Smith's iron-banded stool
  g.box(MID_X + 22, FLOOR1, D - 48, MID_X + 29, FLOOR1 + 6, D - 41, P.timberDark, MAT_TIMBER);
  g.box(MID_X + 21, FLOOR1 + 7, D - 49, MID_X + 30, FLOOR1 + 8, D - 40, P.timber, MAT_TIMBER);

  // Final re-clear pass on front forge portal, quench basin & chimney flue
  g.clearBox(MID_X - 24, FLOOR1, D - 7, MID_X + 24, FLOOR1 + 48, D + 4);
  g.clearBox(B - 28, GRADE + 7, D + 8, B + 4, GRADE + 18, D + 20);
  g.clearBox(A - 8, FLOOR1 + 14, 70, A, 182, 80);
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
// Separable Compact Canonical Kinetic Submeshes
// =========================================================================

function buildTripHammerGrid(P) {
  // Heavy oak-and-iron mechanical trip-hammer lever beam & massive drop-hammer head
  // Root coords: x = 80..124 (45), y = 34..50 (17), z = 97..105 (9) -> offset [80, 34, 97]
  const sg = new VoxelCraftGrid(45, 17, 9, { voxelSizeMeters: VS });
  sg.box(0, 10, 3, 42, 15, 5, P.timberDark, MAT_TIMBER);
  sg.box(12, 9, 2, 36, 16, 6, P.ironPlate, MAT_FORGED);
  sg.box(13, 11, 1, 16, 14, 7, P.copperTrim, MAT_BRASS);
  // Massive drop-hammer head directly over the horned rune anvil
  sg.box(32, 0, 0, 44, 14, 8, P.ironDark, MAT_FORGED);
  sg.box(33, 0, 1, 43, 2, 7, P.steelBright, MAT_FORGED);
  sg.box(33, 6, 0, 43, 8, 8, P.copperTrim, MAT_BRASS);
  return sg;
}

function buildForgeBellowsGrid(P) {
  // Hinged leather-and-iron blast furnace bellows leaf on SW bellows housing
  // Root coords: x = 24..35 (12), y = 27..35 (9), z = 101..119 (19) -> offset [24, 27, 101]
  const sg = new VoxelCraftGrid(12, 9, 19, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 10, 5, 17, P.leatherRust, MAT_SILK);
  sg.box(0, 6, 0, 11, 8, 18, P.ironPlate, MAT_FORGED);
  sg.box(9, 2, 7, 11, 5, 11, P.copperTrim, MAT_BRASS);
  sg.box(0, 4, 8, 2, 6, 10, P.ironDark, MAT_FORGED);
  return sg;
}

function buildForgeGateGrid(P) {
  // Heavy riveted-iron workshop gate leaf parked cleanly along interior West portal jamb
  // Root coords: x = 80..82 (3), y = 18..58 (41), z = 105..119 (15) -> offset [80, 18, 105]
  const sg = new VoxelCraftGrid(3, 41, 15, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 40, 14, P.ironDark, MAT_FORGED);
  sg.box(1, 2, 2, 1, 38, 12, P.basaltDarkZY, MAT_STONE);
  for (const sy of [6, 20, 34]) {
    sg.box(0, sy, 0, 2, sy + 2, 14, P.steelBright, MAT_FORGED);
    sg.box(2, sy + 1, 3, 2, sy + 1, 4, P.copperTrim, MAT_BRASS);
    sg.box(2, sy + 1, 10, 2, sy + 1, 11, P.copperTrim, MAT_BRASS);
  }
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

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makeForgePainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildDuergarForgeVoxels(g, P, glassSpecs, clothSpecs);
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

  const hammerBuilt = buildKineticSubmesh(HAMMER_NODE, buildTripHammerGrid(P), [80, 34, 97], [94.5, 47.5, 101.5], occ, lodLevel, ctx);
  const bellowsBuilt = buildKineticSubmesh(BELLOWS_NODE, buildForgeBellowsGrid(P), [24, 27, 101], [34.5, 29.5, 110.5], occ, lodLevel, ctx);
  const gateBuilt = buildKineticSubmesh(GATE_NODE, buildForgeGateGrid(P), [80, 18, 105], [81.5, 18, 119.5], occ, lodLevel, ctx);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: hammerBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: bellowsBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: gateBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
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
    h.object3D.children.push(hammerBuilt.node, bellowsBuilt.node, gateBuilt.node);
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
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.roomKit = roomKit;
  delete h.waterLayout;
  delete h.waterFeatures;
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = 'partial';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.8125,11.1875,8.3125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.25,"hz":3.45,"floorY":0,"ceiling":7.8625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.atomicSpec = atomicSpec;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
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
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
