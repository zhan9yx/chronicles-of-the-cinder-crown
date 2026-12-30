/**
 * @file src/content/packs/settlement_layouts/la12_twin_tower_barbican_gatehouse.js
 * Unified Single Gold Version (Batch L2-Arch #40) — Ironthorn Fortress Landmark:
 * `c1_settle_landmark_twin_tower_barbican_gatehouse`
 * (双塔吊闸瓮城大城门 / Twin-Tower Portcullis Barbican Gatehouse).
 *
 * Craft & Engineering Guarantees (`0.0625m` Single-Gold Standard):
 *  1. Zero `matte_voxel` (100% canonical semantic materials: `stone`, `ashlar`, `plaster`,
 *     `timber`, `tile`, `iron`, `forged_metal`, `brass`, `fabric`, `emissive_lamp`).
 *  2. Deep anti-sapping bluestone foundation (`GRADE = 16`, `ORIGIN_Y = -1.0m`), cobbled
 *     through-carriageway with dark wheel ruts, monumental `3.50m x 3.875m` vaulted portal
 *     with 3D stone voussoir arch rings (`semanticWallFrame` + `archRing` + `steppedPier`),
 *     transverse interior vault ribs, and twin half-raised spiked iron portcullis grilles
 *     preserving `>= 2.875m` unobstructed headroom.
 *  3. Twin 3-story hollow octagonal bastion towers with rusticated corner quoins, cross-shaped
 *     arrow loops, zero-occlusion recessed leaded watch windows (`plane + 0.5 + sign * -3.0`),
 *     corbelled machicolations, crenellated battlements, steep blue-slate spires, and brass finials.
 *  4. Dry closed-shell stone horse watering trough on East forecourt (`fluidContainers` +
 *     `fluidSources`, strictly ZERO static water voxels, `solid floor >= 4 vox`, `rim walls >= 3 vox`),
 *     switchback interior stone staircases clearing all window cavities, guardrooms, and 2F windlass.
 *  5. Four separable canonical-material kinetic submeshes (`barbican_gate_leaf`, `west_winch_gear`,
 *     `east_winch_gear`, `barbican_watch_sign`), zero floating / declipped / shifted cloth (`1x1x1`
 *     brass pin rings at `t = -0.4, 0, +0.4` on `d = +5` crossbars, `tint` RGB `<= 0xf0`),
 *     reconciled socket union with `storageProfile.slots === 12`, `roomKit`, and 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const id = 'c1_settle_landmark_twin_tower_barbican_gatehouse';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 1.00m solid anti-sapping stone plinth -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const GATE_NODE = 'barbican_gate_leaf';
const WEST_GEAR_NODE = 'west_winch_gear';
const EAST_GEAR_NODE = 'east_winch_gear';
const SIGN_NODE = 'barbican_watch_sign';

const DIM_X = 248;
const DIM_Y = 232;
const DIM_Z = 148;

// Central fortified gatehouse curtain block
const GATE_X0 = 76;
const GATE_X1 = 172;
const GATE_Z0 = 32;
const GATE_Z1 = 116;
const PLAN_MID = 124;
const PLAN_ZMID = 74;

// Twin octagonal bastion tower centers
const WEST_CX = 50;
const EAST_CX = 198;

// Vertical milestones
const FLOOR2_Y = 82; // +4.125m winch chamber floor
const FLOOR3_Y = 132; // +7.25m rampart wall-walk
const TOWER_CROWN_Y = 174; // +9.875m tower machicolation parapet
const SPIRE_TOP_Y = 224; // +13.00m finial peak

// Overall compound footprint
const PLAN_A = 14;
const PLAN_B = 234;
const PLAN_C = 32;
const PLAN_D = 116;

// Exterior East Forecourt Guardhouse Water Trough (strictly dry closed shell)
const TROUGH = Object.freeze({
  x0: 184,
  x1: 206,
  z0: 112,
  z1: 124,
  floorY: GRADE + 4, // solid floor 17..20 (4 vox)
  rimY: GRADE + 14, // 30
});

// Occupied envelope reference: X = 9..239 (231 vox, cx = 124.5), Z = 24..125 (102 vox, cz = 75.0)
const REF_CX = 124.5;
const REF_CZ = 75.0;
const r4 = (n) => +n.toFixed(4);
const toLocalX = (gx) => r4((gx - REF_CX) * VS);
const toLocalY = (gy) => r4((gy - GRADE) * VS);
const toLocalZ = (gz) => r4((gz - REF_CZ) * VS);

const PAL = Object.freeze({
  plinthBlue: 0x333942,
  plinthMoss: 0x36443d,
  ashlarMid: 0x676f78,
  ashlarWarm: 0x7b8086,
  stoneQuoin: 0x97968d,
  stoneFloor: 0x4d5259,
  cobbleRoad: 0x575c63,
  cobbleRut: 0x41464d,
  slateRoof: 0x2d3b4c,
  slateDark: 0x202c3b,
  ironDark: 0x282d35,
  ironSteel: 0x49515d,
  brassGold: 0xc69e46,
  brassDark: 0x98742a,
  timberOak: 0x553b26,
  timberDark: 0x3b281b,
  parchment: 0xd6ccb4,
  torchGlow: 0xffa43c,
  torchCore: 0xffd268,
  bannerBlue: 0x224478,
  bannerCrimson: 0x9b2a26,
  windowGlass: 0xd4e8f0,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: FLOOR3_Y,
  stories: 3,
  floors: 3,
});

// Pure-data dry closed-shell guardhouse water trough (`0` static water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'barbican_guard_trough',
    kind: 'dry_stone_guard_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 718,
    spillRimY: toLocalY(TROUGH.rimY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'barbican_guard_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toLocalX((TROUGH.x0 + TROUGH.x1 + 1) * 0.5),
          y: toLocalY(TROUGH.rimY),
          z: toLocalZ((TROUGH.z0 + TROUGH.z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: 'barbican_guard_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toLocalX(195),
          y: toLocalY(TROUGH.rimY + 4),
          z: toLocalZ(TROUGH.z0 + 1),
        }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.125,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'barbican_guard_trough_source',
    kind: 'spout_inlet',
    containerId: 'barbican_guard_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: toLocalX(195),
      y: toLocalY(TROUGH.rimY + 4),
      z: toLocalZ(TROUGH.z0 + 1),
    }),
    normal: Object.freeze({ x: 0, y: -0.893, z: 0.45 }),
    radiusM: 0.125,
  }),
]);

// Kinetic pivot coordinates in root voxel space
const GATE_PIVOT_GX = 97;
const GATE_PIVOT_GY = GRADE + 1;
const GATE_PIVOT_GZ = GATE_Z0 + 16;

const WEST_GEAR_PIVOT_GX = PLAN_MID - 20;
const WEST_GEAR_PIVOT_GY = FLOOR2_Y + 17;
const WEST_GEAR_PIVOT_GZ = GATE_Z1 - 12;

const EAST_GEAR_PIVOT_GX = PLAN_MID + 20;
const EAST_GEAR_PIVOT_GY = FLOOR2_Y + 17;
const EAST_GEAR_PIVOT_GZ = GATE_Z0 + 12;

const SIGN_PIVOT_GX = 80;
const SIGN_PIVOT_GY = 50;
const SIGN_PIVOT_GZ = GATE_Z1 + 7;

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.45,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_PIVOT_GX), toLocalY(GATE_PIVOT_GY), toLocalZ(GATE_PIVOT_GZ)]),
  }),
  Object.freeze({
    node: WEST_GEAR_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.55,
    pivot: Object.freeze([toLocalX(WEST_GEAR_PIVOT_GX), toLocalY(WEST_GEAR_PIVOT_GY), toLocalZ(WEST_GEAR_PIVOT_GZ)]),
  }),
  Object.freeze({
    node: EAST_GEAR_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: -0.55,
    pivot: Object.freeze([toLocalX(EAST_GEAR_PIVOT_GX), toLocalY(EAST_GEAR_PIVOT_GY), toLocalZ(EAST_GEAR_PIVOT_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.35,
    pivot: Object.freeze([toLocalX(SIGN_PIVOT_GX), toLocalY(SIGN_PIVOT_GY), toLocalZ(SIGN_PIVOT_GZ)]),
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

// Reconciled union of la12 + p4s2 sockets with strict AtomicSpec part <-> control symmetry
export const interactionSockets = Object.freeze([
  makeSocket('barbican_gatehouse_station', [0, 0, 3.75], [0, 0, 2.625], [0, 0, 3.75]),
  makeSocket('sock_outer_carriageway_portal', [0, 0, toLocalZ(GATE_Z1 + 14)], [0, 0, toLocalZ(GATE_Z1)], [0, 0, toLocalZ(GATE_Z1 - 14)], { label: '瓮城南向主券洞城门' }),
  makeSocket('sock_barbican_gate_actuator', [toLocalX(106), 0, toLocalZ(GATE_Z0 + 24)], [toLocalX(GATE_PIVOT_GX), toLocalY(GRADE + 16), toLocalZ(GATE_PIVOT_GZ)], [toLocalX(108), 0, toLocalZ(GATE_Z0 + 26)], { label: '内闸铁木城门栓柄', part: GATE_NODE }),
  makeSocket('sock_portcullis_winch_control', [0, toLocalY(FLOOR2_Y + 4), toLocalZ(PLAN_ZMID)], [toLocalX(WEST_GEAR_PIVOT_GX), toLocalY(WEST_GEAR_PIVOT_GY), toLocalZ(WEST_GEAR_PIVOT_GZ)], [0, toLocalY(FLOOR2_Y + 4), toLocalZ(PLAN_ZMID - 6)], { label: '二层千斤吊闸绞盘机括', part: WEST_GEAR_NODE }),
  makeSocket('sock_east_toll_checkpoint', [toLocalX(EAST_CX - 6), 0, toLocalZ(PLAN_ZMID + 6)], [toLocalX(EAST_CX + 6), toLocalY(GRADE + 14), toLocalZ(PLAN_ZMID + 6)], [toLocalX(EAST_CX - 8), 0, toLocalZ(PLAN_ZMID + 6)], { label: '东塔卫戍关税查验台' }),
  makeSocket('sock_west_munition_chest', [toLocalX(WEST_CX), 0, toLocalZ(PLAN_ZMID - 10)], [toLocalX(WEST_CX), toLocalY(GRADE + 9), toLocalZ(PLAN_ZMID - 18)], [toLocalX(WEST_CX), 0, toLocalZ(PLAN_ZMID - 8)], { label: '西塔城防军械补给箱' }),
  makeSocket('sock_guard_water_trough', [toLocalX(195), 0, toLocalZ(TROUGH.z1 + 8)], [toLocalX(195), toLocalY(TROUGH.rimY), toLocalZ(TROUGH.z1)], [toLocalX(195), 0, toLocalZ(TROUGH.z1 + 10)], { label: '东侧卫戍饮马石水槽' }),
  makeSocket('sock_checkpoint_herald_sign', [toLocalX(SIGN_PIVOT_GX), 0, toLocalZ(GATE_Z1 + 14)], [toLocalX(SIGN_PIVOT_GX), toLocalY(44), toLocalZ(SIGN_PIVOT_GZ)], [toLocalX(SIGN_PIVOT_GX), 0, toLocalZ(GATE_Z1 + 16)], { label: '铁棘瓮城关防徽牌' }),
]);

export const furnishingMeta = Object.freeze({
  category: 'infrastructure_barbican_gatehouse',
  storageProfile: Object.freeze({
    kind: 'barbican_munition_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'barbican_gate_passage',
      kind: 'station',
      domain: 'traversal',
      socket: 'barbican_gatehouse_station',
      at: Object.freeze([0, 0, 2.625]),
    }),
    Object.freeze({
      id: 'door_outer_carriageway',
      kind: 'door',
      socket: 'sock_outer_carriageway_portal',
      at: Object.freeze([0, toLocalY(GRADE + 20), toLocalZ(GATE_Z1)]),
    }),
    Object.freeze({
      id: 'control_barbican_gate',
      kind: 'control',
      socket: 'sock_barbican_gate_actuator',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_PIVOT_GX), toLocalY(GRADE + 16), toLocalZ(GATE_PIVOT_GZ)]),
    }),
    Object.freeze({
      id: 'control_portcullis_winch',
      kind: 'control',
      socket: 'sock_portcullis_winch_control',
      node: WEST_GEAR_NODE,
      at: Object.freeze([toLocalX(WEST_GEAR_PIVOT_GX), toLocalY(WEST_GEAR_PIVOT_GY), toLocalZ(WEST_GEAR_PIVOT_GZ)]),
    }),
    Object.freeze({
      id: 'station_east_toll_post',
      kind: 'station',
      domain: 'guard_post',
      socket: 'sock_east_toll_checkpoint',
      at: Object.freeze([toLocalX(EAST_CX + 6), toLocalY(GRADE + 14), toLocalZ(PLAN_ZMID + 6)]),
    }),
    Object.freeze({
      id: 'storage_west_munitions',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['weapon', 'ammo', 'supply']),
      socket: 'sock_west_munition_chest',
      at: Object.freeze([toLocalX(WEST_CX), toLocalY(GRADE + 9), toLocalZ(PLAN_ZMID - 18)]),
    }),
    Object.freeze({
      id: 'water_guard_trough',
      kind: 'water',
      socket: 'sock_guard_water_trough',
      at: Object.freeze([toLocalX(195), toLocalY(TROUGH.rimY - 2), toLocalZ(118)]),
    }),
    Object.freeze({
      id: 'text_ironthorn_sign',
      kind: 'text',
      socket: 'sock_checkpoint_herald_sign',
      at: Object.freeze([toLocalX(SIGN_PIVOT_GX), toLocalY(44), toLocalZ(SIGN_PIVOT_GZ)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.4375,
  depthM: 6.375,
  storeyHeightsM: Object.freeze([4.125, 3.125, 2.625]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'barbican_portcullis_portal_facade', planeCoordM: 3.1875, normal: Object.freeze([0, 0, 1]), spanM: 14.4375, flushFace: false, cornerType: 'octagonal_bastion_tower' }),
    Object.freeze({ side: 'rear', kind: 'barbican_inner_courtyard_facade', planeCoordM: -3.1875, normal: Object.freeze([0, 0, -1]), spanM: 14.4375, flushFace: false, cornerType: 'octagonal_bastion_tower' }),
    Object.freeze({ side: 'left', kind: 'west_bastion_curtain_tie', planeCoordM: -7.2188, normal: Object.freeze([-1, 0, 0]), spanM: 6.375, flushFace: false, cornerType: 'octagonal_bastion_tower' }),
    Object.freeze({ side: 'right', kind: 'east_bastion_curtain_tie', planeCoordM: 7.2188, normal: Object.freeze([1, 0, 0]), spanM: 6.375, flushFace: false, cornerType: 'octagonal_bastion_tower' }),
  ]),
  entranceSockets: Object.freeze(['sock_outer_carriageway_portal', 'barbican_gatehouse_station']),
  foundationFootprint: Object.freeze([
    Object.freeze([-7.2188, -3.1875]),
    Object.freeze([7.2188, -3.1875]),
    Object.freeze([7.2188, 3.1875]),
    Object.freeze([-7.2188, 3.1875]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, paletteHex: PAL.plinthBlue }),
    Object.freeze({ zone: 'walls', materialKey: MAT_ASHLAR, paletteHex: PAL.ashlarMid }),
    Object.freeze({ zone: 'spires', materialKey: MAT_TILE, paletteHex: PAL.slateRoof }),
    Object.freeze({ zone: 'portcullis', materialKey: MAT_IRON, paletteHex: PAL.ironDark }),
  ]),
  fixtureSockets: Object.freeze([
    'sock_barbican_gate_actuator',
    'sock_portcullis_winch_control',
    'sock_east_toll_checkpoint',
    'sock_west_munition_chest',
    'sock_guard_water_trough',
    'sock_checkpoint_herald_sign',
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  name: '双塔吊闸瓮城大城门',
  nameEn: 'Twin-Tower Portcullis Barbican Gatehouse',
  polityId: 'ironthorn_dominion',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  name: '双塔吊闸瓮城大城门',
  nameEn: 'Twin-Tower Portcullis Barbican Gatehouse',
  polityId: 'ironthorn_dominion',
  buildingRole: 'infrastructure_barbican_gatehouse',
  throughPassage: true,
  stories: 3,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  floor3Y: FLOOR3_Y,
  towerCrownY: TOWER_CROWN_Y,
  spireTopY: SPIRE_TOP_Y,
  plate: FLOOR3_Y,
  minY: ORIGIN_Y,
  doorW: 56 / 16,
  doorH: 62 / 16,
  fluidContainers,
  fluidSources,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  entryId,
  mode: 'procedural',
  stories: 3,
  storyHeightsMeters: Object.freeze([4.125, 3.125, 2.625]),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  throughPassage: true,
  shellSpec: Object.freeze({
    voxelSizeMeters: VS,
    gradeVoxels: GRADE,
    wallThicknessMeters: r4(6 * VS),
    portalClearWidthMeters: r4(56 * VS),
    portalClearHeightMeters: r4(62 * VS),
    portcullisClearHeadroomMeters: r4(46 * VS),
  }),
  fluidContainers,
  rooms: Object.freeze([
    Object.freeze({
      id: 'barbican_carriageway_passage',
      nameZh: '瓮城中央吊闸主道',
      nameEn: 'Barbican Central Portcullis Carriageway',
      floor: 1,
      boundsMeters: Object.freeze({ minX: toLocalX(96), maxX: toLocalX(152), minY: 0, maxY: toLocalY(78), minZ: toLocalZ(GATE_Z0), maxZ: toLocalZ(GATE_Z1) }),
    }),
    Object.freeze({
      id: 'west_bastion_guardroom',
      nameZh: '西敌楼一层守卫值室',
      nameEn: 'West Bastion Tower Ground Guardroom',
      floor: 1,
      boundsMeters: Object.freeze({ minX: toLocalX(WEST_CX - 26), maxX: toLocalX(WEST_CX + 26), minY: 0, maxY: toLocalY(FLOOR2_Y), minZ: toLocalZ(PLAN_ZMID - 26), maxZ: toLocalZ(PLAN_ZMID + 26) }),
    }),
    Object.freeze({
      id: 'east_bastion_guardroom',
      nameZh: '东敌楼一层守卫值室',
      nameEn: 'East Bastion Tower Ground Guardroom',
      floor: 1,
      boundsMeters: Object.freeze({ minX: toLocalX(EAST_CX - 26), maxX: toLocalX(EAST_CX + 26), minY: 0, maxY: toLocalY(FLOOR2_Y), minZ: toLocalZ(PLAN_ZMID - 26), maxZ: toLocalZ(PLAN_ZMID + 26) }),
    }),
    Object.freeze({
      id: 'portcullis_winch_chamber',
      nameZh: '二层吊闸绞盘与机关室',
      nameEn: 'Second-Floor Portcullis Winch Chamber',
      floor: 2,
      boundsMeters: Object.freeze({ minX: toLocalX(GATE_X0 + 4), maxX: toLocalX(GATE_X1 - 4), minY: toLocalY(FLOOR2_Y + 4), maxY: toLocalY(FLOOR3_Y), minZ: toLocalZ(GATE_Z0 + 6), maxZ: toLocalZ(GATE_Z1 - 6) }),
    }),
    Object.freeze({
      id: 'rampart_machicolation_walk',
      nameZh: '三层瓮城堞口连廊箭道',
      nameEn: 'Third-Floor Machicolated Rampart Wall-Walk',
      floor: 3,
      boundsMeters: Object.freeze({ minX: toLocalX(WEST_CX - 24), maxX: toLocalX(EAST_CX + 24), minY: toLocalY(FLOOR3_Y + 4), maxY: toLocalY(TOWER_CROWN_Y), minZ: toLocalZ(GATE_Z0), maxZ: toLocalZ(GATE_Z1) }),
    }),
  ]),
});

function orthoPaint(kind, baseHex, plane, stepU = 2, stepV = 2) {
  const fn = paint(kind, baseHex, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
    if (plane === 'zy') return fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
  };
}

function makeMaterials() {
  const plinthA = orthoPaint('ashlar', PAL.plinthBlue, 'xy', 4, 4);
  const plinthMoss = orthoPaint('ashlar', PAL.plinthMoss, 'xy', 4, 4);
  const ashlarMidA = orthoPaint('ashlar', PAL.ashlarMid, 'xy', 4, 4);
  const ashlarMidB = orthoPaint('ashlar', shadeColorHex(PAL.ashlarMid, 0.90), 'xy', 4, 4);
  const ashlarWarmA = orthoPaint('ashlar', PAL.ashlarWarm, 'xy', 4, 4);
  const quoinA = orthoPaint('ashlar', PAL.stoneQuoin, 'xy', 4, 4);
  const floorA = orthoPaint('ashlar', PAL.stoneFloor, 'xz', 4, 4);
  const cobbleA = orthoPaint('ashlar', PAL.cobbleRoad, 'xz', 2, 2);
  const cobbleRutA = orthoPaint('ashlar', PAL.cobbleRut, 'xz', 2, 2);
  const slateA = orthoPaint('tile', PAL.slateRoof, 'xz', 4, 4);
  const slateB = orthoPaint('tile', PAL.slateDark, 'xz', 4, 4);
  const timberA = orthoPaint('timber', PAL.timberOak, 'xy', 2, 2);
  const timberDarkA = orthoPaint('timber', PAL.timberDark, 'xy', 2, 2);
  const ironDarkA = orthoPaint('metal', PAL.ironDark, 'xy', 2, 2);
  const ironSteelA = orthoPaint('metal', PAL.ironSteel, 'xy', 2, 2);
  const brassA = orthoPaint('metal', PAL.brassGold, 'xy', 2, 2);
  const brassDarkA = orthoPaint('metal', PAL.brassDark, 'xy', 2, 2);

  return {
    plinthBlue: (x, y, z) => (y <= GRADE - 4 && ((Math.floor(x / 10) + Math.floor(z / 10)) % 5 === 0) ? plinthMoss(x, y, z) : plinthA(x, y, z)),
    ashlarMid: (x, y, z) => ((Math.floor(y / 12) % 4 === 0) ? ashlarMidB(x, y, z) : ashlarMidA(x, y, z)),
    ashlarWarm: ashlarWarmA,
    stoneQuoin: quoinA,
    stoneFloor: floorA,
    cobbleRoad: cobbleA,
    cobbleRut: cobbleRutA,
    slateRoof: (x, y, z) => (Math.floor(y / 5) % 3 === 0 ? slateB(x, y, z) : slateA(x, y, z)),
    ironDark: ironDarkA,
    ironSteel: ironSteelA,
    brassGold: brassA,
    brassDark: brassDarkA,
    timberOak: timberA,
    timberDark: timberDarkA,
    parchment: orthoPaint('plaster', PAL.parchment, 'xy', 2, 2),
    torchGlow: () => PAL.torchGlow,
    torchCore: () => PAL.torchCore,
    bannerBlue: PAL.bannerBlue,
    bannerCrimson: PAL.bannerCrimson,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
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

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && (((ax >> 2) + (az >> 2)) << 2) <= Math.round(r * 1.414);
}

function fillOctagon(g, cx, cz, y0, y1, r, colFn, mat = MAT_ASHLAR) {
  const iy0 = Math.max(0, Math.floor(y0));
  const iy1 = Math.min(g.dimY - 1, Math.floor(y1));
  const ir = Math.ceil(r);
  for (let y = iy0; y <= iy1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const z = cz + dz;
      if (z < 0 || z >= g.dimZ) continue;
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (!inOctagon(dx, dz, r)) continue;
        const x = cx + dx;
        if (x < 0 || x >= g.dimX) continue;
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function fillOctagonRing(g, cx, cz, y0, y1, rOuter, rInner, colFn, mat = MAT_ASHLAR) {
  const iy0 = Math.max(0, Math.floor(y0));
  const iy1 = Math.min(g.dimY - 1, Math.floor(y1));
  const ir = Math.ceil(rOuter);
  for (let y = iy0; y <= iy1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const z = cz + dz;
      if (z < 0 || z >= g.dimZ) continue;
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (!inOctagon(dx, dz, rOuter)) continue;
        if (rInner > 0 && inOctagon(dx, dz, rInner)) continue;
        const x = cx + dx;
        if (x < 0 || x >= g.dimX) continue;
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

// Recessed zero-occlusion watch window: surround first, clear full cavity, mullion at d=-1..0, glass at d=-3.0
function addWatchWindow(g, face, plane, uCenter, v0, v1, hw, m, glassRaw, arched = false, stamp = null) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const wf = stamp || semanticWallFrame(g, face, plane, MAT_ASHLAR);

  // Projecting stone sill & hood/arch BEFORE clearing
  wf(u0 - 2, v0 - 2, -2, u1 + 2, v0 - 1, 3, m.stoneQuoin, MAT_ASHLAR);
  if (arched) {
    const winSpring = v1 - hw;
    archRing(wf, {
      center: uCenter,
      spring: winSpring,
      radius: hw + 1,
      thickness: 2,
      depth: 2,
      stone: m.stoneQuoin,
      joint: m.ashlarMid,
      key: m.brassGold,
    });
  } else {
    wf(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 2, 3, m.stoneQuoin, MAT_ASHLAR);
  }

  // Carve unobstructed cavity strictly AFTER surround
  const clearTop = arched ? v1 - hw : v1;
  const c0 = side ? [plane + sign * -9, v0, u0] : [u0, v0, plane + sign * -9];
  const c1 = side ? [plane + sign * 2, clearTop, u1] : [u1, clearTop, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);
  if (arched) {
    const winSpring = v1 - hw;
    for (let dy = 1; dy <= hw; dy += 1) {
      const dxMax = Math.floor(Math.sqrt(Math.max(0, hw * hw - dy * dy)));
      const a0 = side ? [plane + sign * -9, winSpring + dy, uCenter - dxMax] : [uCenter - dxMax, winSpring + dy, plane + sign * -9];
      const a1 = side ? [plane + sign * 2, winSpring + dy, uCenter + dxMax] : [uCenter + dxMax, winSpring + dy, plane + sign * 2];
      clearBox(g, a0[0], a0[1], a0[2], a1[0], a1[1], a1[2]);
    }
  }

  // Exterior forged-iron cross-mullion at d = -1..0
  const vMid = Math.floor((v0 + clearTop) * 0.5);
  wf(uCenter, v0, -1, uCenter, clearTop, 0, m.ironDark, MAT_IRON);
  wf(u0, vMid, -1, u1, vMid, 0, m.ironDark, MAT_IRON);

  // Glass pane strictly inside open air at d = -3.0 with +0.5 center offset (0 occluded!)
  const paneH = clearTop - v0;
  const gx = side ? plane + 0.5 + sign * -3.0 : uCenter + 0.5;
  const gz = side ? uCenter + 0.5 : plane + 0.5 + sign * -3.0;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
  glassRaw.push({
    gx,
    gy: (v0 + clearTop + 1) * 0.5,
    gz,
    rot: [0, r4(rotY), 0],
    size: [r4((hw * 2 - 1) * VS), r4((paneH - 1) * VS)],
    tint: PAL.windowGlass,
    opacity: 0.42,
  });
}

function buildAntiSappingFoundation(g, m) {
  fillBox(g, GATE_X0 - 4, 0, GATE_Z0 - 8, GATE_X1 + 4, GRADE - 2, GATE_Z1 + 8, m.plinthBlue, MAT_STONE);
  fillBox(g, GATE_X0 - 2, GRADE - 1, GATE_Z0 - 6, GATE_X1 + 2, GRADE, GATE_Z1 + 6, m.cobbleRoad, MAT_ASHLAR);
  // Wheel-rut cobble tracks & curbstones through carriageway
  fillBox(g, 108, GRADE, GATE_Z0 - 6, 111, GRADE, GATE_Z1 + 6, m.cobbleRut, MAT_STONE);
  fillBox(g, 137, GRADE, GATE_Z0 - 6, 140, GRADE, GATE_Z1 + 6, m.cobbleRut, MAT_STONE);
  fillBox(g, 92, GRADE, GATE_Z0 - 6, 95, GRADE + 2, GATE_Z1 + 6, m.stoneQuoin, MAT_ASHLAR);
  fillBox(g, 153, GRADE, GATE_Z0 - 6, 156, GRADE + 2, GATE_Z1 + 6, m.stoneQuoin, MAT_ASHLAR);

  for (const tcx of [WEST_CX, EAST_CX]) {
    fillOctagon(g, tcx, PLAN_ZMID, 0, 8, 41, m.plinthBlue, MAT_STONE);
    fillOctagon(g, tcx, PLAN_ZMID, 9, GRADE, 39, m.plinthBlue, MAT_STONE);
    fillOctagon(g, tcx, PLAN_ZMID, GRADE, GRADE + 1, 29, m.stoneFloor, MAT_ASHLAR);
    fillOctagonRing(g, tcx, PLAN_ZMID, GRADE + 1, GRADE + 5, 38, 28, m.plinthBlue, MAT_STONE);
    fillOctagonRing(g, tcx, PLAN_ZMID, GRADE + 6, GRADE + 10, 37, 28, m.stoneQuoin, MAT_ASHLAR);
  }

  // East forecourt plinth apron under dry-carved guardhouse horse watering trough
  fillBox(g, TROUGH.x0 - 4, 0, TROUGH.z0 - 4, TROUGH.x1 + 4, GRADE, TROUGH.z1 + 1, m.plinthBlue, MAT_STONE);
  fillBox(g, TROUGH.x0 - 3, GRADE, TROUGH.z0 - 3, TROUGH.x1 + 3, GRADE, TROUGH.z1, m.cobbleRoad, MAT_ASHLAR);
}

function buildCentralGatehouse(g, m, glassRaw, clothRaw) {
  const wallT = 6;
  fillBox(g, GATE_X0, GRADE, GATE_Z0, GATE_X1, FLOOR3_Y, GATE_Z0 + wallT - 1, m.ashlarMid, MAT_ASHLAR);
  fillBox(g, GATE_X0, GRADE, GATE_Z1 - wallT + 1, GATE_X1, FLOOR3_Y, GATE_Z1, m.ashlarMid, MAT_ASHLAR);
  fillBox(g, 84, GRADE, GATE_Z0 + wallT, 95, FLOOR2_Y, GATE_Z1 - wallT, m.ashlarWarm, MAT_ASHLAR);
  fillBox(g, 153, GRADE, GATE_Z0 + wallT, 164, FLOOR2_Y, GATE_Z1 - wallT, m.ashlarWarm, MAT_ASHLAR);

  fillBox(g, GATE_X0, FLOOR2_Y, GATE_Z0 + 2, GATE_X1, FLOOR2_Y + 3, GATE_Z1 - 2, m.stoneFloor, MAT_ASHLAR);
  fillBox(g, GATE_X0, FLOOR3_Y, GATE_Z0 - 2, GATE_X1, FLOOR3_Y + 3, GATE_Z1 + 2, m.stoneFloor, MAT_ASHLAR);

  // Carve Central Vaulted Carriageway Passage (x = 96..152, 3.50m x 3.875m)
  const archHalf = 28;
  const springY = 50;
  for (let z = GATE_Z0 - 2; z <= GATE_Z1 + 2; z += 1) {
    clearBox(g, PLAN_MID - archHalf, GRADE + 1, z, PLAN_MID + archHalf, springY, z);
    for (let dy = 1; dy <= archHalf; dy += 1) {
      const y = springY + dy;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      clearBox(g, PLAN_MID - dxMax, y, z, PLAN_MID + dxMax, y, z);
    }
  }

  // Interior transverse stone vault ribs inside carriageway
  for (const rz of [50, 74, 98]) {
    for (let dy = 0; dy <= archHalf; dy += 2) {
      const y = springY + dy;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      for (const sx of [-1, 1]) {
        const rx = PLAN_MID + sx * Math.max(0, dxMax - 1);
        fillBox(g, rx, y, rz - 1, rx + sx * 1, y + 1, rz + 1, m.stoneQuoin, MAT_ASHLAR);
      }
    }
    fillBox(g, 96, GRADE + 1, rz - 1, 97, springY, rz + 1, m.stoneQuoin, MAT_ASHLAR);
    fillBox(g, 151, GRADE + 1, rz - 1, 152, springY, rz + 1, m.stoneQuoin, MAT_ASHLAR);
  }

  // Twin Half-Raised Heavy Iron-and-Oak Portcullis Grilles (y = 62..78, >= 2.875m headroom)
  for (const pz of [GATE_Z0 + 10, GATE_Z1 - 10]) {
    fillBox(g, PLAN_MID - 24, 65, pz, PLAN_MID + 24, 67, pz, m.timberOak, MAT_TIMBER);
    fillBox(g, PLAN_MID - 24, 72, pz, PLAN_MID + 24, 74, pz, m.ironDark, MAT_FORGED);
    for (let px = PLAN_MID - 22; px <= PLAN_MID + 22; px += 6) {
      fillBox(g, px, 64, pz, px + 1, 78, pz, m.ironDark, MAT_FORGED);
      fillBox(g, px, 62, pz, px, 63, pz, m.ironSteel, MAT_IRON);
    }
  }

  const frontStamp = semanticWallFrame(g, 'front', GATE_Z1, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', GATE_Z0, MAT_ASHLAR);

  for (const [face, stamp, zFace, dir] of [
    ['front', frontStamp, GATE_Z1, 1],
    ['rear', rearStamp, GATE_Z0, -1],
  ]) {
    for (const px of [90, 158]) {
      steppedPier(stamp, {
        center: px,
        base: GRADE,
        spring: FLOOR3_Y - 8,
        half: 4,
        stone: m.ashlarWarm,
        trim: m.stoneQuoin,
      });
    }

    archRing(stamp, {
      center: PLAN_MID,
      spring: springY,
      radius: archHalf,
      thickness: 6,
      depth: 4,
      stone: m.stoneQuoin,
      joint: m.stoneFloor,
      key: m.brassGold,
    });
    fillBox(g, PLAN_MID - 5, 78, zFace + dir * 1, PLAN_MID + 5, 88, zFace + dir * 5, m.stoneQuoin, MAT_ASHLAR);
    fillBox(g, PLAN_MID - 3, 81, zFace + dir * 6, PLAN_MID + 3, 85, zFace + dir * 6, m.brassGold, MAT_BRASS);

    // Flanking portal iron wall torches
    for (const tx of [90, 158]) {
      fillBox(g, tx - 1, 44, zFace + dir * 5, tx + 1, 47, zFace + dir * 8, m.ironDark, MAT_FORGED);
      fillBox(g, tx - 2, 48, zFace + dir * 6, tx + 2, 52, zFace + dir * 9, m.torchGlow, MAT_LAMP);
      fillBox(g, tx - 1, 53, zFace + dir * 7, tx + 1, 54, zFace + dir * 8, m.torchCore, MAT_LAMP);
    }

    // 2F Winch Chamber Arched Glazed Windows (0 occluded glass!)
    for (const wx of [106, PLAN_MID, 142]) {
      const hw = wx === PLAN_MID ? 7 : 5;
      addWatchWindow(g, face, zFace, wx, FLOOR2_Y + 12, FLOOR3_Y - 14, hw, m, glassRaw, true, stamp);
    }

    // Overhanging Corbelled Stone Machicolations & Crenellations
    for (let cx = GATE_X0 + 6; cx <= GATE_X1 - 6; cx += 12) {
      fillBox(g, cx, FLOOR3_Y - 8, zFace + dir * 1, cx + 4, FLOOR3_Y - 5, zFace + dir * 2, m.stoneQuoin, MAT_ASHLAR);
      fillBox(g, cx, FLOOR3_Y - 5, zFace + dir * 1, cx + 4, FLOOR3_Y - 2, zFace + dir * 4, m.stoneQuoin, MAT_ASHLAR);
      fillBox(g, cx, FLOOR3_Y - 2, zFace + dir * 1, cx + 4, FLOOR3_Y + 2, zFace + dir * 6, m.ashlarWarm, MAT_ASHLAR);
    }
    fillBox(g, GATE_X0 + 2, FLOOR3_Y + 2, zFace + dir * 3, GATE_X1 - 2, FLOOR3_Y + 10, zFace + dir * 6, m.ashlarWarm, MAT_ASHLAR);
    fillBox(g, GATE_X0 + 2, FLOOR3_Y + 2, zFace + dir * 6, GATE_X1 - 2, FLOOR3_Y + 4, zFace + dir * 7, m.stoneQuoin, MAT_ASHLAR);
    for (let mx = GATE_X0 + 4; mx <= GATE_X1 - 12; mx += 16) {
      fillBox(g, mx, FLOOR3_Y + 11, zFace + dir * 3, mx + 9, FLOOR3_Y + 18, zFace + dir * 6, m.ashlarMid, MAT_ASHLAR);
      fillBox(g, mx - 1, FLOOR3_Y + 19, zFace + dir * 2, mx + 10, FLOOR3_Y + 20, zFace + dir * 7, m.stoneQuoin, MAT_ASHLAR);
    }
  }

  // Hanging checkpoint sign bracket on South-West curtain pier (for separable `barbican_watch_sign`)
  fillBox(g, SIGN_PIVOT_GX - 1, SIGN_PIVOT_GY, GATE_Z1, SIGN_PIVOT_GX + 1, SIGN_PIVOT_GY + 2, SIGN_PIVOT_GZ + 2, m.ironDark, MAT_FORGED);
  fillBox(g, SIGN_PIVOT_GX - 1, SIGN_PIVOT_GY - 4, GATE_Z1, SIGN_PIVOT_GX + 1, SIGN_PIVOT_GY - 1, GATE_Z1 + 3, m.ironSteel, MAT_IRON);

  // Four Tall Ironthorn Heraldic Gatehouse Banners on solid stepped piers (`d = +5`, 1x1x1 brass pins, `0.00` gap, `declipped: 0`)
  const banW = 0.5; // 8 vox (<= pierWidth 9 vox)
  const banH = 2.0; // 32 vox (y = 84..116, clear of machicolation corbels y=124 and 1F torches y=54!)
  const rodY = 116;
  for (const [bx, zFace, dir, rotY, tint, phase] of [
    [90, GATE_Z1, 1, 0, m.bannerBlue, 0.0],
    [158, GATE_Z1, 1, 0, m.bannerCrimson, 0.8],
    [90, GATE_Z0, -1, Math.PI, m.bannerBlue, 1.6],
    [158, GATE_Z0, -1, Math.PI, m.bannerCrimson, 2.4],
  ]) {
    const outerVox = zFace + dir * 5;
    fillBox(g, bx - 1, rodY, Math.min(zFace, outerVox), bx + 1, rodY + 1, Math.max(zFace, outerVox), m.ironDark, MAT_FORGED);
    fillBox(g, bx - 4, rodY, outerVox, bx + 4, rodY + 1, outerVox, m.ironDark, MAT_FORGED);
    // 1x1x1 contrasting brass pin rings strictly at t = -0.4, 0, +0.4 on outerVox
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(bx + frac * 8);
      g.set(cu, rodY, outerVox, PAL.brassGold, MAT_BRASS);
    }
    // Backing pier outer face sits at zFace + dir * 4 -> outerVox = zFace + dir * 5; banner top at rodY, Z at outerVox + 0.5
    clothRaw.push({
      gx: bx + 0.5,
      gy: rodY - (banH * 0.5) / VS,
      gz: outerVox + 0.5 + dir * 0.22,
      rot: [0, r4(rotY), 0],
      size: [banW, banH],
      tint,
      pin: 'top',
      amplitude: 0.055,
      phase,
    });
  }
}

function buildBastionTowers(g, m, glassRaw) {
  const towers = [
    { cx: WEST_CX, side: -1 },
    { cx: EAST_CX, side: 1 },
  ];

  for (const tw of towers) {
    const cx = tw.cx;
    const cz = PLAN_ZMID;

    fillOctagonRing(g, cx, cz, GRADE + 1, FLOOR2_Y, 36, 27, m.ashlarMid, MAT_ASHLAR);
    fillOctagonRing(g, cx, cz, FLOOR2_Y, FLOOR3_Y, 35, 26, m.ashlarMid, MAT_ASHLAR);
    fillOctagonRing(g, cx, cz, FLOOR3_Y, TOWER_CROWN_Y, 34, 25, m.ashlarWarm, MAT_ASHLAR);

    // Rusticated corner quoins on all 8 octagonal corners
    const qOff = 15;
    for (const [qx, qz] of [
      [35, qOff], [35, -qOff], [-35, qOff], [-35, -qOff],
      [qOff, 35], [-qOff, 35], [qOff, -35], [-qOff, -35],
    ]) {
      for (let qy = GRADE + 12; qy <= TOWER_CROWN_Y - 12; qy += 16) {
        fillBox(g, cx + qx - 2, qy, cz + qz - 2, cx + qx + 2, qy + 7, cz + qz + 2, m.stoneQuoin, MAT_ASHLAR);
      }
    }

    // Horizontal stone stringcourses & iron tie-rings around tower
    for (const [sy, sr] of [[FLOOR2_Y - 2, 37], [FLOOR3_Y - 2, 36]]) {
      fillOctagonRing(g, cx, cz, sy, sy + 3, sr, sr - 6, m.stoneQuoin, MAT_ASHLAR);
      fillOctagonRing(g, cx, cz, sy + 1, sy + 2, sr + 1, sr - 1, m.ironDark, MAT_FORGED);
    }

    // Full walkable octagonal floor slabs at 2F & 3F inside each tower
    fillOctagon(g, cx, cz, FLOOR2_Y, FLOOR2_Y + 3, 28, m.stoneFloor, MAT_ASHLAR);
    fillOctagon(g, cx, cz, FLOOR3_Y, FLOOR3_Y + 3, 27, m.stoneFloor, MAT_ASHLAR);
    fillOctagon(g, cx, cz, TOWER_CROWN_Y - 2, TOWER_CROWN_Y + 1, 28, m.stoneFloor, MAT_ASHLAR);

    // Arched interior connecting doorways between each Bastion Tower and the Central Gatehouse
    const doorX0 = tw.side < 0 ? cx + 24 : GATE_X1 - 6;
    const doorX1 = tw.side < 0 ? 96 : cx - 24;
    clearBox(g, doorX0, GRADE + 2, cz - 8, doorX1, GRADE + 34, cz + 8);
    clearBox(g, doorX0, FLOOR2_Y + 4, cz - 9, doorX1, FLOOR2_Y + 36, cz + 9);
    clearBox(g, doorX0, FLOOR3_Y + 4, cz - 9, doorX1, FLOOR3_Y + 34, cz + 9);

    // Outer stepped stone buttresses on West & East tower flanks
    const outerX = cx + tw.side * 36;
    const outerStamp = semanticWallFrame(g, tw.side < 0 ? 'left' : 'right', outerX, MAT_ASHLAR);
    for (const pz of [cz - 14, cz + 14]) {
      steppedPier(outerStamp, {
        center: pz,
        base: GRADE,
        spring: FLOOR3_Y - 4,
        half: 3,
        stone: m.ashlarWarm,
        trim: m.stoneQuoin,
      });
    }

    // 1F Cross-Shaped Arrow Loops & 2F/3F Zero-Occlusion Glazed Watch Windows
    for (const [face, dirZ, wallZ] of [['front', 1, cz + 35], ['rear', -1, cz - 35]]) {
      const z0 = dirZ > 0 ? wallZ - 9 : wallZ - 1;
      const z1 = dirZ > 0 ? wallZ + 1 : wallZ + 9;
      clearBox(g, cx - 2, GRADE + 24, z0, cx + 2, GRADE + 48, z1);
      clearBox(g, cx - 6, GRADE + 35, z0, cx + 6, GRADE + 38, z1);
      fillBox(g, cx - 4, GRADE + 22, wallZ + dirZ, cx + 4, GRADE + 23, wallZ + dirZ * 2, m.stoneQuoin, MAT_ASHLAR);
      fillBox(g, cx - 4, GRADE + 49, wallZ + dirZ, cx + 4, GRADE + 50, wallZ + dirZ * 2, m.stoneQuoin, MAT_ASHLAR);

      for (const [wy0, wy1] of [[FLOOR2_Y + 14, FLOOR2_Y + 38], [FLOOR3_Y + 12, FLOOR3_Y + 32]]) {
        addWatchWindow(g, face, wallZ, cx, wy0, wy1, 5, m, glassRaw, false);
      }
    }

    const wallX = cx + tw.side * 35;
    const x0 = tw.side > 0 ? wallX - 9 : wallX - 1;
    const x1 = tw.side > 0 ? wallX + 1 : wallX + 9;
    clearBox(g, x0, GRADE + 24, cz - 2, x1, GRADE + 48, cz + 2);
    clearBox(g, x0, GRADE + 35, cz - 6, x1, GRADE + 38, cz + 6);
    for (const [wy0, wy1] of [[FLOOR2_Y + 14, FLOOR2_Y + 38], [FLOOR3_Y + 12, FLOOR3_Y + 32]]) {
      addWatchWindow(g, tw.side > 0 ? 'right' : 'left', wallX, cz, wy0, wy1, 5, m, glassRaw, false);
    }

    // Cantilevered Octagonal Machicolation Crown & Crenellated Battlements
    fillOctagonRing(g, cx, cz, TOWER_CROWN_Y - 6, TOWER_CROWN_Y - 4, 37, 25, m.stoneQuoin, MAT_ASHLAR);
    fillOctagonRing(g, cx, cz, TOWER_CROWN_Y - 3, TOWER_CROWN_Y + 1, 40, 26, m.ashlarWarm, MAT_ASHLAR);
    fillOctagonRing(g, cx, cz, TOWER_CROWN_Y + 2, TOWER_CROWN_Y + 7, 40, 36, m.ashlarMid, MAT_ASHLAR);
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 2;
      const mx = cx + Math.round(Math.cos(ang) * 38);
      const mz = cz + Math.round(Math.sin(ang) * 38);
      fillBox(g, mx - 4, TOWER_CROWN_Y + 8, mz - 4, mx + 4, TOWER_CROWN_Y + 14, mz + 4, m.ashlarMid, MAT_ASHLAR);
      fillBox(g, mx - 5, TOWER_CROWN_Y + 15, mz - 5, mx + 5, TOWER_CROWN_Y + 16, mz + 5, m.stoneQuoin, MAT_ASHLAR);
    }

    // Steep Pitched Octagonal Blue-Slate Spire Roof
    const spireBaseY = TOWER_CROWN_Y + 4;
    const spireCourses = [
      { dy0: 0, dy1: 4, r: 32 },
      { dy0: 5, dy1: 9, r: 28 },
      { dy0: 10, dy1: 14, r: 24 },
      { dy0: 15, dy1: 19, r: 20 },
      { dy0: 20, dy1: 24, r: 16 },
      { dy0: 25, dy1: 29, r: 12 },
      { dy0: 30, dy1: 34, r: 8 },
      { dy0: 35, dy1: 39, r: 4 },
    ];
    for (const sc of spireCourses) {
      fillOctagon(g, cx, cz, spireBaseY + sc.dy0, spireBaseY + sc.dy1, sc.r, m.slateRoof, MAT_TILE);
    }
    // Mid-spire brass ornamental collar ring & apex finial
    fillOctagonRing(g, cx, cz, spireBaseY + 19, spireBaseY + 20, 17, 14, m.brassGold, MAT_BRASS);
    fillBox(g, cx - 2, spireBaseY + 40, cz - 2, cx + 2, spireBaseY + 43, cz + 2, m.brassGold, MAT_BRASS);
    fillBox(g, cx, spireBaseY + 44, cz, cx + 1, SPIRE_TOP_Y, cz + 1, m.brassGold, MAT_BRASS);
  }
}

function buildInteriorStairsWinchAndTrough(g, m) {
  // Clean orthogonal switchback stone staircases inside BOTH towers (inset safely clear of all window cavities!)
  for (const tcx of [WEST_CX, EAST_CX]) {
    clearBox(g, tcx - 15, FLOOR2_Y - 1, PLAN_ZMID - 21, tcx + 15, FLOOR2_Y + 4, PLAN_ZMID - 11);
    const steps1 = 14;
    for (let s = 0; s < steps1; s += 1) {
      const sy = GRADE + 2 + Math.round(((s + 1) / steps1) * (FLOOR2_Y + 2 - GRADE));
      const sx = tcx - 14 + s * 2;
      fillBox(g, sx, Math.max(GRADE + 2, sy - 5), PLAN_ZMID - 20, sx + 2, sy, PLAN_ZMID - 12, m.stoneQuoin, MAT_ASHLAR);
    }

    clearBox(g, tcx - 15, FLOOR3_Y - 1, PLAN_ZMID + 11, tcx + 15, FLOOR3_Y + 4, PLAN_ZMID + 21);
    const steps2 = 14;
    for (let s = 0; s < steps2; s += 1) {
      const sy = FLOOR2_Y + 4 + Math.round(((s + 1) / steps2) * (FLOOR3_Y - FLOOR2_Y));
      const sx = tcx + 12 - s * 2;
      fillBox(g, sx, Math.max(FLOOR2_Y + 4, sy - 5), PLAN_ZMID + 12, sx + 2, sy, PLAN_ZMID + 20, m.stoneQuoin, MAT_ASHLAR);
    }
  }

  // 1F West Guardroom: Munition chest (`slots: 12`)
  fillBox(g, WEST_CX - 6, GRADE + 2, PLAN_ZMID - 22, WEST_CX + 6, GRADE + 10, PLAN_ZMID - 15, m.timberOak, MAT_TIMBER);
  fillBox(g, WEST_CX - 6, GRADE + 9, PLAN_ZMID - 22, WEST_CX + 6, GRADE + 10, PLAN_ZMID - 15, m.ironDark, MAT_FORGED);
  fillBox(g, WEST_CX - 1, GRADE + 6, PLAN_ZMID - 15, WEST_CX + 1, GRADE + 9, PLAN_ZMID - 14, m.brassGold, MAT_BRASS);

  // 1F East Guardroom: Toll checkpoint desk & ledger
  fillBox(g, EAST_CX + 2, GRADE + 2, PLAN_ZMID, EAST_CX + 12, GRADE + 13, PLAN_ZMID + 14, m.timberDark, MAT_TIMBER);
  fillBox(g, EAST_CX + 1, GRADE + 14, PLAN_ZMID - 1, EAST_CX + 13, GRADE + 15, PLAN_ZMID + 15, m.timberOak, MAT_TIMBER);
  fillBox(g, EAST_CX + 4, GRADE + 16, PLAN_ZMID + 4, EAST_CX + 9, GRADE + 16, PLAN_ZMID + 10, m.parchment, MAT_PLASTER);

  // 2F Heavy Oak-and-Iron Portcullis Windlass Drums (rotating brass gears are separable kinetic children!)
  for (const wz of [GATE_Z1 - 12, GATE_Z0 + 12]) {
    fillBox(g, PLAN_MID - 18, FLOOR2_Y + 4, wz - 3, PLAN_MID - 15, FLOOR2_Y + 22, wz + 3, m.timberOak, MAT_TIMBER);
    fillBox(g, PLAN_MID + 15, FLOOR2_Y + 4, wz - 3, PLAN_MID + 18, FLOOR2_Y + 22, wz + 3, m.timberOak, MAT_TIMBER);
    fillBox(g, PLAN_MID - 16, FLOOR2_Y + 15, wz - 2, PLAN_MID + 16, FLOOR2_Y + 19, wz + 2, m.timberDark, MAT_TIMBER);
    fillBox(g, PLAN_MID - 20, FLOOR2_Y + 16, wz - 1, PLAN_MID + 20, FLOOR2_Y + 18, wz + 1, m.ironDark, MAT_FORGED);
    fillBox(g, PLAN_MID - 12, FLOOR2_Y + 3, wz, PLAN_MID - 11, FLOOR2_Y + 16, wz, m.ironSteel, MAT_IRON);
    fillBox(g, PLAN_MID + 11, FLOOR2_Y + 3, wz, PLAN_MID + 12, FLOOR2_Y + 16, wz, m.ironSteel, MAT_IRON);
  }

  // Dry-Carved Guardhouse Horse Watering Trough on East Forecourt (ZERO static water voxels!)
  fillBox(g, TROUGH.x0, GRADE + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimY - 1, TROUGH.z1, m.ashlarMid, MAT_STONE);
  fillBox(g, TROUGH.x0 - 1, TROUGH.rimY - 1, TROUGH.z0 - 1, TROUGH.x1 + 1, TROUGH.rimY, TROUGH.z1 + 1, m.stoneQuoin, MAT_ASHLAR);
  clearBox(g, TROUGH.x0 + 3, TROUGH.floorY + 1, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.rimY + 2, TROUGH.z1 - 3);
  fillBox(g, TROUGH.x0 + 3, TROUGH.floorY, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.floorY, TROUGH.z1 - 3, m.plinthBlue, MAT_STONE);
  // Bronze spout pedestal bonded to East Tower base
  fillBox(g, 191, GRADE + 1, TROUGH.z0 - 6, 199, TROUGH.rimY + 8, TROUGH.z0, m.ashlarWarm, MAT_ASHLAR);
  fillBox(g, 193, TROUGH.rimY + 3, TROUGH.z0 - 1, 197, TROUGH.rimY + 5, TROUGH.z0 + 2, m.brassGold, MAT_BRASS);
}

// Separable kinetic submeshes (100% canonical materials!)
function buildGateLeafSubGrid(m) {
  const sg = new VoxelCraftGrid(4, 34, 24, { voxelSizeMeters: VS });
  fillBox(sg, 1, 0, 1, 2, 33, 22, m.timberDark, MAT_TIMBER);
  for (const y of [4, 15, 27]) {
    fillBox(sg, 0, y, 1, 3, y + 1, 22, m.ironDark, MAT_FORGED);
  }
  fillBox(sg, 0, 0, 1, 3, 33, 3, m.ironSteel, MAT_IRON);
  fillBox(sg, 0, 0, 20, 3, 33, 22, m.ironSteel, MAT_IRON);
  for (const z of [6, 12, 18]) {
    fillBox(sg, 3, 15, z, 3, 16, z + 1, m.brassGold, MAT_BRASS);
  }
  return sg;
}

function buildWinchGearSubGrid(m) {
  const sg = new VoxelCraftGrid(5, 16, 16, { voxelSizeMeters: VS });
  const c = 7.5;
  for (let y = 0; y < 16; y += 1) {
    for (let z = 0; z < 16; z += 1) {
      const dy = y - c;
      const dz = z - c;
      const r = Math.hypot(dy, dz);
      if (r <= 2.4) {
        fillBox(sg, 0, y, z, 4, y, z, m.ironDark, MAT_FORGED);
      } else if (r >= 4.5 && r <= 6.5) {
        fillBox(sg, 1, y, z, 3, y, z, m.brassGold, MAT_BRASS);
      } else if (r > 6.5 && r <= 7.8 && (Math.abs(dy) < 1.5 || Math.abs(dz) < 1.5 || Math.abs(Math.abs(dy) - Math.abs(dz)) < 1.5)) {
        fillBox(sg, 1, y, z, 3, y, z, m.brassDark, MAT_BRASS);
      } else if (r < 4.5 && (Math.abs(dy) < 1.1 || Math.abs(dz) < 1.1)) {
        fillBox(sg, 1, y, z, 3, y, z, m.ironSteel, MAT_IRON);
      }
    }
  }
  return sg;
}

function buildWatchSignSubGrid(m) {
  const sg = new VoxelCraftGrid(13, 12, 3, { voxelSizeMeters: VS });
  fillBox(sg, 2, 10, 1, 3, 11, 1, m.ironDark, MAT_IRON);
  fillBox(sg, 9, 10, 1, 10, 11, 1, m.ironDark, MAT_IRON);
  fillBox(sg, 0, 0, 0, 12, 9, 2, m.ironDark, MAT_FORGED);
  fillBox(sg, 2, 1, 0, 10, 8, 2, PAL.bannerCrimson, MAT_FABRIC);
  fillBox(sg, 5, 2, 0, 7, 7, 2, m.brassGold, MAT_BRASS);
  fillBox(sg, 3, 4, 0, 9, 5, 2, m.brassGold, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, ox, oy, oz, pivotGX, pivotGY, pivotGZ, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, [ox, oy, oz]);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const pivotWorld = [
    r4((pivotGX - rootOcc.cx) * VS),
    r4((pivotGY - GRADE) * VS),
    r4((pivotGZ - rootOcc.cz) * VS),
  ];
  const shiftX = (ox + subOcc.cx - pivotGX) * VS;
  const shiftY = (oy + subOcc.minY - pivotGY) * VS;
  const shiftZ = (oz + subOcc.cz - pivotGZ) * VS;
  const buffers = (subHandle.object3D?.buffers ?? []).map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + shiftX;
      pos[i + 1] = b.positions[i + 1] + shiftY;
      pos[i + 2] = b.positions[i + 2] + shiftZ;
    }
    return { ...b, positions: pos };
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
    buffers,
    children: [],
    userData: { kineticNode: nodeName, pivot: pivotWorld },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(targetName) {
    if (!targetName) return null;
    if (this.name === targetName) return this;
    for (const ch of this.children || []) {
      if (ch?.name === targetName) return ch;
    }
    return null;
  };
  return pivotWorld;
}

function shiftRootBuffersY(handle, deltaY) {
  for (let bi = 0; bi < (handle.object3D?.buffers?.length || 0); bi += 1) {
    const buf = handle.object3D.buffers[bi];
    const pos = buf?.positions;
    if (pos) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += deltaY;
      }
    }
    if (buf?.bounds?.min && buf?.bounds?.max) {
      buf.bounds.min.y = r4(buf.bounds.min.y + deltaY);
      buf.bounds.max.y = r4(buf.bounds.max.y + deltaY);
    }
  }
  if (handle.bounds) {
    handle.bounds.min.y = r4(handle.bounds.min.y + deltaY);
    handle.bounds.max.y = r4(handle.bounds.max.y + deltaY);
  }
  if (handle.object3D?.bounds && handle.object3D.bounds !== handle.bounds) {
    handle.object3D.bounds.min.y = r4(handle.object3D.bounds.min.y + deltaY);
    handle.object3D.bounds.max.y = r4(handle.object3D.bounds.max.y + deltaY);
  }
  if (handle.object3D) handle.object3D.bounds = handle.bounds;
  handle.groundOffsetY = 0;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [14.4375, 14.0625, 6.375], options: ['plan_primary', 'plan_alt'] },
    { id: 'bg_stair_1_2', kind: 'stair', at: [0, 0, 0], yaw: 0, sizeM: [1.25, 4.75, 3], options: ['stair_1_2'] },
    { id: 'bg_stair_2_3', kind: 'stair', at: [0, 4.375, 0], yaw: 0, sizeM: [1.25, 3.5, 3], options: ['stair_2_3'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_stone', 'trim_weathered'] },
    { id: 'bg_stair_1_2_alt', kind: 'stair', at: [0, 0, 0], yaw: 0, sizeM: [1.25, 4.75, 3], options: ['stair_1_2_alt'] },
    { id: 'bg_stair_2_3_alt', kind: 'stair', at: [0, 4.375, 0], yaw: 0, sizeM: [1.25, 3.5, 3], options: ['stair_2_3_alt'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'barbican_carriageway_passage', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 1.75, hz: 2.625, floorY: 0, ceiling: 3.875 },
        { roomId: 'west_bastion_guardroom', floorId: 0, kind: 'gallery', x: -4.625, z: 0, hx: 1.625, hz: 1.625, floorY: 0, ceiling: 4.125 },
        { roomId: 'east_bastion_guardroom', floorId: 0, kind: 'gallery', x: 4.625, z: 0, hx: 1.625, hz: 1.625, floorY: 0, ceiling: 4.125 },
        { roomId: 'portcullis_winch_chamber', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 2.75, hz: 2.25, floorY: 4.375, ceiling: 2.875 },
        { roomId: 'rampart_machicolation_walk', floorId: 2, kind: 'gallery', x: 0, z: 0, hx: 6.125, hz: 2.625, floorY: 7.5, ceiling: 2.375 },
      ],
      connectors: [
        { id: 'west_guard_door', kind: 'doorway', from: 'barbican_carriageway_passage', to: 'west_bastion_guardroom', points: [[-1.5, 0, 0], [-3.25, 0, 0]] },
        { id: 'east_guard_door', kind: 'doorway', from: 'barbican_carriageway_passage', to: 'east_bastion_guardroom', points: [[1.5, 0, 0], [3.25, 0, 0]] },
        { id: 'bg_stair_1_2', kind: 'stair', from: 'barbican_carriageway_passage', to: 'portcullis_winch_chamber' },
        { id: 'bg_stair_2_3', kind: 'stair', from: 'portcullis_winch_chamber', to: 'rampart_machicolation_walk' },
      ],
      targets: [
        { id: 'carriageway_focus', kind: 'room', at: [0, 0, 0] },
        { id: 'west_guard_focus', kind: 'room', at: [-4.625, 0, 0] },
        { id: 'east_guard_focus', kind: 'room', at: [4.625, 0, 0] },
        { id: 'winch_focus', kind: 'room', at: [0, 4.375, 0] },
        { id: 'rampart_focus', kind: 'room', at: [0, 7.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'barbican_carriageway_passage' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'barbican_carriageway_passage', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 1.75, hz: 2.625, floorY: 0, ceiling: 3.875 },
        { roomId: 'west_bastion_guardroom', floorId: 0, kind: 'gallery', x: 4.625, z: 0, hx: 1.625, hz: 1.625, floorY: 0, ceiling: 4.125 },
        { roomId: 'east_bastion_guardroom', floorId: 0, kind: 'gallery', x: -4.625, z: 0, hx: 1.625, hz: 1.625, floorY: 0, ceiling: 4.125 },
        { roomId: 'portcullis_winch_chamber', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 2.75, hz: 2.25, floorY: 4.375, ceiling: 2.875 },
        { roomId: 'rampart_machicolation_walk', floorId: 2, kind: 'gallery', x: 0, z: 0, hx: 6.125, hz: 2.625, floorY: 7.5, ceiling: 2.375 },
      ],
      connectors: [
        { id: 'west_guard_door_alt', kind: 'doorway', from: 'barbican_carriageway_passage', to: 'west_bastion_guardroom', points: [[1.5, 0, 0], [3.25, 0, 0]] },
        { id: 'east_guard_door_alt', kind: 'doorway', from: 'barbican_carriageway_passage', to: 'east_bastion_guardroom', points: [[-1.5, 0, 0], [-3.25, 0, 0]] },
        { id: 'bg_stair_1_2_alt', kind: 'stair', from: 'barbican_carriageway_passage', to: 'portcullis_winch_chamber' },
        { id: 'bg_stair_2_3_alt', kind: 'stair', from: 'portcullis_winch_chamber', to: 'rampart_machicolation_walk' },
      ],
      targets: [
        { id: 'carriageway_focus', kind: 'room', at: [0, 0, 0] },
        { id: 'west_guard_focus', kind: 'room', at: [4.625, 0, 0] },
        { id: 'east_guard_focus', kind: 'room', at: [-4.625, 0, 0] },
        { id: 'winch_focus', kind: 'room', at: [0, 4.375, 0] },
        { id: 'rampart_focus', kind: 'room', at: [0, 7.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'barbican_carriageway_passage' }],
    },
    { id: 'stair_1_2', kind: 'stair', widthM: 0.625, points: [[0, 0, -0.75], [0, 4.375, 0.75]] },
    { id: 'stair_2_3', kind: 'stair', widthM: 0.625, points: [[0, 0, -0.75], [0, 3.125, 0.75]] },
    { id: 'trim_stone', kind: 'wall', material: 'ashlar' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'stair_1_2_alt', kind: 'stair', widthM: 0.625, points: [[0, 0, -0.75], [0, 4.375, 0.75]] },
    { id: 'stair_2_3_alt', kind: 'stair', widthM: 0.625, points: [[0, 0, -0.75], [0, 3.125, 0.75]] },
  ],
};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const glassRaw = [];
  const clothRaw = [];

  buildAntiSappingFoundation(g, m);
  buildCentralGatehouse(g, m, glassRaw, clothRaw);
  buildBastionTowers(g, m, glassRaw);
  buildInteriorStairsWinchAndTrough(g, m);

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
        tint: p.tint ?? PAL.windowGlass,
        opacity: p.opacity ?? 0.42,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: cp.phase ?? +(idx * 0.8).toFixed(2),
      }),
    ),
  );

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

  // Single root inspectGrid capture BEFORE finish(), then omit inspectGrid from finish()!
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(idArg || entryId, g, finishCtx, {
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
    fluidContainers,
    fluidSources,
  });

  shiftRootBuffersY(h, ORIGIN_Y);

  // Attach 4 separable canonical-material kinetic submeshes with exact integer voxel offsets
  const pGate = attachKineticChild(
    h,
    GATE_NODE,
    buildGateLeafSubGrid(m),
    GATE_PIVOT_GX,
    GATE_PIVOT_GY,
    GATE_PIVOT_GZ,
    GATE_PIVOT_GX,
    GATE_PIVOT_GY,
    GATE_PIVOT_GZ,
    occ,
    effectiveCtx,
  );
  const pWestGear = attachKineticChild(
    h,
    WEST_GEAR_NODE,
    buildWinchGearSubGrid(m),
    WEST_GEAR_PIVOT_GX - 2,
    WEST_GEAR_PIVOT_GY - 8,
    WEST_GEAR_PIVOT_GZ - 8,
    WEST_GEAR_PIVOT_GX,
    WEST_GEAR_PIVOT_GY,
    WEST_GEAR_PIVOT_GZ,
    occ,
    effectiveCtx,
  );
  const pEastGear = attachKineticChild(
    h,
    EAST_GEAR_NODE,
    buildWinchGearSubGrid(m),
    EAST_GEAR_PIVOT_GX - 2,
    EAST_GEAR_PIVOT_GY - 8,
    EAST_GEAR_PIVOT_GZ - 8,
    EAST_GEAR_PIVOT_GX,
    EAST_GEAR_PIVOT_GY,
    EAST_GEAR_PIVOT_GZ,
    occ,
    effectiveCtx,
  );
  const pSign = attachKineticChild(
    h,
    SIGN_NODE,
    buildWatchSignSubGrid(m),
    SIGN_PIVOT_GX - 6,
    SIGN_PIVOT_GY - 12,
    SIGN_PIVOT_GZ - 1,
    SIGN_PIVOT_GX,
    SIGN_PIVOT_GY,
    SIGN_PIVOT_GZ,
    occ,
    effectiveCtx,
  );

  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze(pGate) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze(pWestGear) }),
    Object.freeze({ ...kineticParts[2], pivot: Object.freeze(pEastGear) }),
    Object.freeze({ ...kineticParts[3], pivot: Object.freeze(pSign) }),
  ]);

  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.kineticParts = builtKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.roomKit = roomKit;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 4.125, 7.25]);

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
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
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
  fluidSources,
  build,
  buildVisual,
});
