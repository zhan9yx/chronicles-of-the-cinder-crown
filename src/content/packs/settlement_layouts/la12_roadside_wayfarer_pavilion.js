/**
 * @file src/content/packs/settlement_layouts/la12_roadside_wayfarer_pavilion.js
 * Unified Single Gold Version (Batch L2-Arch #40) — Emerald Bough Highway Landmark:
 * `c1_settle_landmark_roadside_wayfarer_pavilion`
 * (官道歇脚六柱石亭与指路碑 / Roadside Six-Column Wayfarer Pavilion & Milestone).
 *
 * Craft & Engineering Guarantees (`0.0625m` Single-Gold Standard):
 *  1. Zero `matte_voxel` (100% canonical semantic materials: `stone`, `ashlar`, `plaster`,
 *     `timber`, `endgrain`, `tile`, `foliage`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 *  2. Deep slope-ready bluestone foundation (`GRADE = 16`, `ORIGIN_Y = -1.0m`) with mossy damp
 *     plinth courses, three-tier carved hexagonal podium, unobstructed four-way cardinal steps,
 *     six chamfered stone-and-oak columns with forged-iron collars, 3-tier dougong bracket
 *     capitals, openwork diagonal stone-and-oak benches, and double-tier upturned emerald-blue
 *     glazed hexagonal tile roofs crowned by a hammered bronze lotus spire.
 *  3. West Dry-Stone Horse Watering Trough & Spring Headwall (`fluidContainers` + `fluidSources`,
 *     strictly ZERO static water voxels, `solid floor >= 4 vox`, `rim walls >= 3 vox`), flanked by
 *     forged-iron hitching posts with bronze tie rings and living Emerald Bough ivy vines.
 *  4. East Carved Granite Milestone Stele, Multi-Directional Oak Signpost & Notice Kiosk with
 *     two real separable canonical-material kinetic submeshes (`wayfarer_notice_shutter` actuator,
 *     `wayfarer_road_lantern` oscillate) at exact integer voxel offsets.
 *  5. Zero occluded glass (recessed clerestory drum panes + 1-vox-core open-air lantern glazing),
 *     zero floating / declipped / shifted cloth (`maxClothPinGapVoxels === 0.00`, `1x1x1` brass
 *     pin rings at `t = -0.4, 0, +0.4`, all `tint` RGB channels `<= 0xf0`), reconciled socket union
 *     with `storageProfile.slots === 12`, `roomKit`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const id = 'c1_settle_landmark_roadside_wayfarer_pavilion';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const DIM_X = 180;
const DIM_Y = 156;
const DIM_Z = 148;
const GRADE = 16; // 1.000m solid bluestone foundation skirt -> minY = -1.000m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const NOTICE_SHUTTER_NODE = 'wayfarer_notice_shutter';
const ROAD_LANTERN_NODE = 'wayfarer_road_lantern';

const PLAN_A = 22;
const PLAN_B = 158;
const PLAN_C = 26;
const PLAN_D = 122;
const PAV_CX = 86;
const PAV_CZ = 74;
const PODIUM_Y = 22;
const PLATE = 96;

// West dry-stone horse watering trough bounds (x=20..36, z=58..90, floor y=17..21, rim y=31)
const TROUGH_X0 = 20;
const TROUGH_X1 = 36;
const TROUGH_Z0 = 58;
const TROUGH_Z1 = 90;
const TROUGH_FLOOR_Y = GRADE + 5; // 21 (solid floor 17..21 = 5 vox)
const TROUGH_RIM_Y = GRADE + 15; // 31

// East milestone, signpost & notice kiosk coordinates
const MS_X = 148;
const MS_Z = 60;
const KIOSK_X0 = 140;
const KIOSK_X1 = 156;
const KIOSK_Z0 = 84;
const KIOSK_Z1 = 92;

// Occupied envelope reference: X = 14..166 (153 vox, cx = 90.5), Z = 22..126 (105 vox, cz = 74.5)
const REF_CX = 90.5;
const REF_CZ = 74.5;
const r3 = (n) => +n.toFixed(3);
const r4 = (n) => +n.toFixed(4);
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

const PAL = Object.freeze({
  plinth: 0x454d58,
  plinthMoss: 0x3b5446,
  bluestone: 0x67717e,
  bluestoneLight: 0x8d97a4,
  carvedStone: 0xb0b7bf,
  paving: 0x7a828d,
  slateBasin: 0x434d56,
  graniteStele: 0x86837b,
  oakDark: 0x452d1c,
  oak: 0x6c4629,
  signWood: 0x90643b,
  blueTile: 0x264b56,
  blueTileDark: 0x1a353e,
  ivyDeep: 0x24563d,
  ivyMid: 0x357551,
  ivySprout: 0x4d9264,
  parchment: 0xdccfb4,
  iron: 0x2c3138,
  bronze: 0xc69642,
  bannerEmerald: 0x28684b,
  bannerGold: 0xc89234,
  bannerCobalt: 0x264c78,
  bannerCrimson: 0x9e3428,
  lanternGlow: 0xffd275,
  clerestoryGlass: 0xdce8ee,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PAV_CX,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

// Pure-data dry closed-shell horse watering trough (`0` static water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'roadside_horse_watering_trough',
    kind: 'dry_stone_horse_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 560,
    spillRimY: refY(TROUGH_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'roadside_horse_watering_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: refX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: refY(TROUGH_RIM_Y),
          z: refZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: 'roadside_horse_watering_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: refX(TROUGH_X0 + 3),
          y: refY(TROUGH_RIM_Y + 4),
          z: refZ(PAV_CZ + 0.5),
        }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.125,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'roadside_horse_watering_trough_source',
    kind: 'spout_inlet',
    containerId: 'roadside_horse_watering_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: refX(TROUGH_X0 + 3),
      y: refY(TROUGH_RIM_Y + 4),
      z: refZ(PAV_CZ + 0.5),
    }),
    normal: Object.freeze({ x: 0.45, y: -0.893, z: 0 }),
    radiusM: 0.125,
  }),
]);

const SHUTTER_PIVOT_GX = KIOSK_X0 + 2;
const SHUTTER_PIVOT_GY = GRADE + 14;
const SHUTTER_PIVOT_GZ = KIOSK_Z1 + 1;
const LANTERN_PIVOT_GX = MS_X + 0.5;
const LANTERN_PIVOT_GY = 96;
const LANTERN_PIVOT_GZ = MS_Z + 14.5;

export const kineticParts = Object.freeze([
  Object.freeze({
    node: NOTICE_SHUTTER_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([refX(SHUTTER_PIVOT_GX), refY(SHUTTER_PIVOT_GY), refZ(SHUTTER_PIVOT_GZ)]),
    angleRad: 1.45,
    speed: 1.35,
  }),
  Object.freeze({
    node: ROAD_LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([refX(LANTERN_PIVOT_GX), refY(LANTERN_PIVOT_GY), refZ(LANTERN_PIVOT_GZ)]),
    amplitude: 0.16,
    speed: 1.25,
  }),
]);

function makeSocket(sockId, approach, contact, exit, opts = {}) {
  const rec = {
    id: sockId,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (opts.role) rec.role = opts.role;
  if (opts.kind) rec.kind = opts.kind;
  if (opts.part) rec.part = opts.part;
  return Object.freeze(rec);
}

const PODIUM_M = refY(PODIUM_Y);

// Reconciled union of la12 + p4s2 sockets with strict AtomicSpec part <-> control symmetry
export const interactionSockets = Object.freeze([
  makeSocket('sock_wayfarer_pavilion_entry', [refX(PAV_CX), 0, refZ(PAV_CZ + 52)], [refX(PAV_CX), PODIUM_M, refZ(PAV_CZ + 32)], [refX(PAV_CX), 0, refZ(PAV_CZ + 56)], { role: 'rest_under_pavilion' }),
  makeSocket('sock_highway_milestone_read', [refX(MS_X), 0, refZ(MS_Z + 18)], [refX(MS_X), 1.0, refZ(MS_Z + 7)], [refX(MS_X), 0, refZ(MS_Z + 22)], { role: 'read_highway_milestone' }),
  makeSocket('highway_notice_board_socket', [refX(148), 0, refZ(KIOSK_Z1 + 14)], [refX(148), refY(GRADE + 18), refZ(KIOSK_Z1 + 2)], [refX(148), 0, refZ(KIOSK_Z1 + 18)], { part: NOTICE_SHUTTER_NODE }),
  makeSocket('pavilion_rest_bench_socket', [refX(PAV_CX), PODIUM_M, refZ(PAV_CZ + 14)], [refX(PAV_CX - 22), refY(PODIUM_Y + 8), refZ(PAV_CZ + 12)], [refX(PAV_CX), PODIUM_M, refZ(PAV_CZ + 18)]),
  makeSocket('wayfarer_supply_box_socket', [refX(PAV_CX + 14), PODIUM_M, refZ(PAV_CZ - 10)], [refX(PAV_CX + 22), refY(PODIUM_Y + 8), refZ(PAV_CZ - 16)], [refX(PAV_CX + 12), PODIUM_M, refZ(PAV_CZ - 6)]),
  makeSocket('pavilion_beacon_lantern_socket', [refX(PAV_CX), PODIUM_M, refZ(PAV_CZ)], [refX(PAV_CX), refY(68), refZ(PAV_CZ)], [refX(PAV_CX), PODIUM_M, refZ(PAV_CZ + 8)]),
  makeSocket('sock_wayfarer_horse_trough', [refX(TROUGH_X1 + 8), 0, refZ(PAV_CZ)], [refX(TROUGH_X1), refY(TROUGH_RIM_Y), refZ(PAV_CZ)], [refX(TROUGH_X1 + 12), 0, refZ(PAV_CZ)]),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([9.5625, 6.5625]),
  heightM: 8.375,
  storageProfile: Object.freeze({
    kind: 'wayfarer_supply_box',
    slots: 12,
  }),
  interactionSockets,
});

// Clean closed 3-key atomicSpec (strict part <-> kind: 'control' symmetry)
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pavilion_rest_seat',
      kind: 'rest',
      socket: 'sock_wayfarer_pavilion_entry',
      at: Object.freeze([refX(PAV_CX), PODIUM_M, refZ(PAV_CZ + 24)]),
    }),
    Object.freeze({
      id: 'highway_milestone_text',
      kind: 'text',
      socket: 'sock_highway_milestone_read',
      at: Object.freeze([refX(MS_X), 1.0, refZ(MS_Z + 6)]),
    }),
    Object.freeze({
      id: 'highway_notice_shutter_control',
      kind: 'control',
      node: NOTICE_SHUTTER_NODE,
      socket: 'highway_notice_board_socket',
      at: Object.freeze([refX(SHUTTER_PIVOT_GX), refY(SHUTTER_PIVOT_GY + 6), refZ(SHUTTER_PIVOT_GZ)]),
    }),
    Object.freeze({
      id: 'pavilion_wayfarer_seat',
      kind: 'seat',
      socket: 'pavilion_rest_bench_socket',
      at: Object.freeze([refX(PAV_CX - 22), refY(PODIUM_Y + 8), refZ(PAV_CZ + 12)]),
    }),
    Object.freeze({
      id: 'wayfarer_supply_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['ration', 'water', 'torch', 'map']),
      socket: 'wayfarer_supply_box_socket',
      at: Object.freeze([refX(PAV_CX + 22), refY(PODIUM_Y + 8), refZ(PAV_CZ - 16)]),
    }),
    Object.freeze({
      id: 'pavilion_hearth_lantern_light',
      kind: 'light',
      socket: 'pavilion_beacon_lantern_socket',
      at: Object.freeze([refX(PAV_CX), refY(68), refZ(PAV_CZ)]),
    }),
    Object.freeze({
      id: 'wayfarer_horse_trough_water',
      kind: 'water',
      socket: 'sock_wayfarer_horse_trough',
      at: Object.freeze([refX((TROUGH_X0 + TROUGH_X1) * 0.5), refY(TROUGH_RIM_Y - 2), refZ(PAV_CZ)]),
    }),
  ]),
});

const STORY1_M = r4((PLATE - PODIUM_Y) * VS);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.5625,
  depthM: 6.5625,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.25,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'open_highway_pavilion_apron', planeCoordM: 3.2813, normal: Object.freeze([0, 0, 1]), spanM: 9.5625, flushFace: false, cornerType: 'bluestone_apron_chamfer' }),
    Object.freeze({ side: 'rear', kind: 'open_highway_pavilion_apron', planeCoordM: -3.2813, normal: Object.freeze([0, 0, -1]), spanM: 9.5625, flushFace: false, cornerType: 'bluestone_apron_chamfer' }),
    Object.freeze({ side: 'left', kind: 'west_dry_trough_hitching_bay', planeCoordM: -4.7813, normal: Object.freeze([-1, 0, 0]), spanM: 6.5625, flushFace: false, cornerType: 'bluestone_apron_chamfer' }),
    Object.freeze({ side: 'right', kind: 'east_milestone_notice_court', planeCoordM: 4.7813, normal: Object.freeze([1, 0, 0]), spanM: 6.5625, flushFace: false, cornerType: 'bluestone_apron_chamfer' }),
  ]),
  entranceSockets: Object.freeze(['sock_wayfarer_pavilion_entry']),
  foundationFootprint: Object.freeze([
    Object.freeze([-4.7813, -3.2813]),
    Object.freeze([4.7813, -3.2813]),
    Object.freeze([4.7813, 3.2813]),
    Object.freeze([-4.7813, 3.2813]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, paletteHex: PAL.plinth }),
    Object.freeze({ zone: 'podium', materialKey: MAT_ASHLAR, paletteHex: PAL.bluestone }),
    Object.freeze({ zone: 'colonnade', materialKey: MAT_TIMBER, paletteHex: PAL.oak }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, paletteHex: PAL.blueTile }),
  ]),
  fixtureSockets: Object.freeze([
    'sock_highway_milestone_read',
    'highway_notice_board_socket',
    'pavilion_rest_bench_socket',
    'wayfarer_supply_box_socket',
    'pavilion_beacon_lantern_socket',
    'sock_wayfarer_horse_trough',
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  name: '官道歇脚六柱石亭与指路碑',
  nameEn: 'Roadside Six-Column Wayfarer Pavilion & Milestone',
  polityId: 'concord_emerald_bough',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  name: '官道歇脚六柱石亭与指路碑',
  nameEn: 'Roadside Six-Column Wayfarer Pavilion & Milestone',
  isHouse: false,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  podiumY: PODIUM_Y,
  plate: PLATE,
  span: Object.freeze([153, 150, 105]),
  minY: ORIGIN_Y,
  doorW: 36 * VS,
  doorH: 52 * VS,
  fluidContainers,
  fluidSources,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, PODIUM_M]),
  rooms: Object.freeze([
    'hexagonal_wayfarer_pavilion_podium',
    'east_highway_milestone_court',
    'west_dry_trough_hitching_bay',
  ]),
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(36 * VS),
    height: r4(52 * VS),
  }),
  doorBaseY: PODIUM_M,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A) * VS),
    r4((PLAN_D - PLAN_C) * VS),
  ]),
  fluidContainers,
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
  const plinthA = orthoPaint('ashlar', PAL.plinth, 'xy', 2, 2);
  const plinthMoss = orthoPaint('ashlar', PAL.plinthMoss, 'xy', 2, 2);
  const bluestoneA = orthoPaint('ashlar', PAL.bluestone, 'xy', 2, 2);
  const bluestoneB = orthoPaint('ashlar', shadeColorHex(PAL.bluestone, 0.90), 'xy', 2, 2);
  const bluestoneLightA = orthoPaint('ashlar', PAL.bluestoneLight, 'xy', 2, 2);
  const carvedA = orthoPaint('ashlar', PAL.carvedStone, 'xy', 2, 2);
  const pavingA = orthoPaint('ashlar', PAL.paving, 'xz', 2, 2);
  const pavingB = orthoPaint('ashlar', shadeColorHex(PAL.paving, 0.91), 'xz', 2, 2);
  const graniteA = orthoPaint('ashlar', PAL.graniteStele, 'xy', 2, 2);
  const slateA = orthoPaint('ashlar', PAL.slateBasin, 'xz', 2, 2);
  const oakDarkA = orthoPaint('timber', PAL.oakDark, 'xy', 2, 2);
  const oakA = orthoPaint('timber', PAL.oak, 'xy', 2, 2);
  const signA = orthoPaint('timber', PAL.signWood, 'xy', 2, 2);
  const endgrainA = paint('endgrain', PAL.oakDark);
  const tileA = orthoPaint('tile', PAL.blueTile, 'xz', 2, 2);
  const tileDarkA = orthoPaint('tile', PAL.blueTileDark, 'xz', 2, 2);
  const ironA = orthoPaint('metal', PAL.iron, 'xy', 2, 2);
  const bronzeA = orthoPaint('metal', PAL.bronze, 'xy', 2, 2);
  const parchmentA = orthoPaint('plaster', PAL.parchment, 'xy', 2, 2);

  return {
    plinth: (x, y, z) => (y <= GRADE - 4 && ((Math.floor(x / 8) + Math.floor(z / 8)) % 5 === 0) ? plinthMoss(x, y, z) : plinthA(x, y, z)),
    bluestone: (x, y, z) => ((Math.floor(y / 6) % 3 === 0) ? bluestoneB(x, y, z) : bluestoneA(x, y, z)),
    bluestoneLight: bluestoneLightA,
    carvedStone: carvedA,
    paving: (x, y, z) => (((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0 ? pavingA(x, y, z) : pavingB(x, y, z)),
    slateBasin: slateA,
    graniteStele: graniteA,
    oakDark: oakDarkA,
    oak: oakA,
    endgrain: endgrainA,
    signWood: signA,
    blueTile: (x, y, z) => (Math.floor(y / 3) % 2 === 0 ? tileA(x, y, z) : tileDarkA(x, y, z)),
    blueTileDark: tileDarkA,
    iron: ironA,
    bronze: bronzeA,
    parchment: parchmentA,
    ivy: (x, y, z) => {
      const h = Math.abs(Math.floor(Math.sin(y * 0.35 + x * 0.25 + z * 0.25) * 3));
      return h === 0 ? PAL.ivyDeep : h === 1 ? PAL.ivyMid : PAL.ivySprout;
    },
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.floor(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const ya = Math.max(0, Math.floor(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const za = Math.max(0, Math.floor(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.floor(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const ya = Math.max(0, Math.floor(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const za = Math.max(0, Math.floor(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      clearRegion(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function hexMetric(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az * 1.1547, ax + az * 0.57735);
}

function fillHexLayer(g, cx, y, cz, radOuter, radInner, colFn, mat = MAT_ASHLAR) {
  if (y < 0 || y >= g.dimY) return;
  const bound = Math.ceil(radOuter) + 2;
  for (let dz = -bound; dz <= bound; dz += 1) {
    const z = cz + dz;
    if (z < 0 || z >= g.dimZ) continue;
    for (let dx = -bound; dx <= bound; dx += 1) {
      const x = cx + dx;
      if (x < 0 || x >= g.dimX) continue;
      const h = hexMetric(dx, dz);
      if (h <= radOuter && h >= radInner) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
    }
  }
}

// Compact hanging lantern with 1-vox emissive core along glass normal -> 0 occluded glass
function stampWindproofLantern(g, lx, ly, lz, ax, ay, az, m, panes, glassDirZ = 1, isFar = false) {
  fillRegion(g, Math.min(lx, ax), ay, Math.min(lz, az), Math.max(lx, ax), ay + 1, Math.max(lz, az), m.iron, MAT_IRON);
  fillRegion(g, lx, ly + 5, lz, lx, ay, lz, m.iron, MAT_IRON);
  // Roof cap & base (y = ly+4..ly+5, y = ly-1) leaving 4-vox clear chamber y = ly..ly+3
  fillRegion(g, lx - 2, ly + 4, lz - 2, lx + 2, ly + 5, lz + 2, m.iron, MAT_IRON);
  fillRegion(g, lx - 1, ly + 5, lz - 1, lx + 1, ly + 5, lz + 1, m.bronze, MAT_BRASS);
  // 1-vox-deep glowing core strictly inside y = ly+1..ly+2
  fillRegion(g, lx, ly + 1, lz, lx, ly + 2, lz, PAL.lanternGlow, MAT_LAMP);
  fillRegion(g, lx - 2, ly - 1, lz - 2, lx + 2, ly - 1, lz + 2, m.iron, MAT_IRON);
  if (!isFar && panes) {
    panes.push({
      gx: lx + 0.5,
      gy: ly + 2.0,
      gz: lz + 0.5 + glassDirZ * 1.6,
      rot: [0, glassDirZ > 0 ? 0 : Math.PI, 0],
      size: [r3(2.4 * VS), r3(2.0 * VS)],
      tint: 0xffe8b0,
      opacity: 0.38,
    });
  }
}

function stampBracketCapital(g, px, py, pz, m) {
  fillRegion(g, px - 3, py, pz - 3, px + 3, py + 2, pz + 3, m.oakDark, MAT_TIMBER);
  fillRegion(g, px - 5, py + 3, pz - 5, px + 5, py + 5, pz + 5, m.oak, MAT_TIMBER);
  fillRegion(g, px - 7, py + 6, pz - 7, px + 7, py + 8, pz + 7, m.oakDark, MAT_TIMBER);
  fillRegion(g, px - 7, py + 7, pz - 7, px - 7, py + 7, pz + 7, m.endgrain, MAT_ENDGRAIN);
  fillRegion(g, px + 7, py + 7, pz - 7, px + 7, py + 7, pz + 7, m.endgrain, MAT_ENDGRAIN);
}

function stampDiagonalBench(g, x0, z0, x1, z1, baseY, m, isFar = false) {
  const steps = 18;
  for (let i = 2; i <= steps - 2; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    fillRegion(g, x - 2, baseY + 1, z - 2, x + 2, baseY + 6, z + 2, m.bluestoneLight, MAT_ASHLAR);
    fillRegion(g, x - 2, baseY + 7, z - 2, x + 2, baseY + 8, z + 2, m.carvedStone, MAT_ASHLAR);
    if (!isFar || i % 3 === 0) {
      const dx = x - PAV_CX;
      const dz = z - PAV_CZ;
      const len = Math.hypot(dx, dz) || 1;
      const ox = x + Math.round((dx / len) * 2.4);
      const oz = z + Math.round((dz / len) * 2.4);
      fillRegion(g, ox - 1, baseY + 14, oz - 1, ox + 1, baseY + 16, oz + 1, m.oak, MAT_TIMBER);
      if (i % 3 === 0) {
        fillRegion(g, ox, baseY + 8, oz, ox, baseY + 15, oz, m.oakDark, MAT_TIMBER);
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

// Separable kinetic submesh 1: East notice kiosk hinged timber-and-bronze shutter
function buildNoticeShutterSubGrid(m) {
  const sg = new VoxelCraftGrid(12, 16, 2, { voxelSizeMeters: VS });
  fillRegion(sg, 0, 0, 0, 11, 15, 1, m.oak, MAT_TIMBER);
  clearRegion(sg, 2, 2, 0, 9, 13, 1);
  fillRegion(sg, 5, 2, 0, 6, 13, 1, m.oakDark, MAT_TIMBER);
  fillRegion(sg, 2, 7, 0, 9, 8, 1, m.oakDark, MAT_TIMBER);
  fillRegion(sg, 0, 2, 0, 1, 4, 1, m.iron, MAT_IRON);
  fillRegion(sg, 0, 11, 0, 1, 13, 1, m.iron, MAT_IRON);
  fillRegion(sg, 9, 7, 1, 10, 9, 1, m.bronze, MAT_BRASS);
  return sg;
}

// Separable kinetic submesh 2: Hanging windproof road lantern on East signpost arm
function buildRoadLanternSubGrid(m) {
  const sg = new VoxelCraftGrid(8, 13, 8, { voxelSizeMeters: VS });
  fillRegion(sg, 3, 10, 3, 4, 12, 4, m.iron, MAT_IRON);
  fillRegion(sg, 1, 8, 1, 6, 9, 6, m.bronze, MAT_BRASS);
  fillRegion(sg, 2, 3, 2, 5, 7, 5, PAL.lanternGlow, MAT_LAMP);
  fillRegion(sg, 1, 3, 1, 1, 7, 1, m.iron, MAT_IRON);
  fillRegion(sg, 6, 3, 1, 6, 7, 1, m.iron, MAT_IRON);
  fillRegion(sg, 1, 3, 6, 1, 7, 6, m.iron, MAT_IRON);
  fillRegion(sg, 6, 3, 6, 6, 7, 6, m.iron, MAT_IRON);
  fillRegion(sg, 1, 0, 1, 6, 2, 6, m.iron, MAT_IRON);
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
    return {
      ...b,
      positions: pos,
    };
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

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isFar = effectiveCtx.lodLevel >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();

  const cx = PAV_CX; // 86
  const cz = PAV_CZ; // 74
  const podiumY = PODIUM_Y; // 22

  const panes = [];
  const clothRaw = [];

  // 1. Deep Grounded Bluestone Foundation & Highway Resting Apron (y = 0..GRADE -> minY = -1.000m)
  fillRegion(g, 14, 0, 22, 166, GRADE - 1, 126, m.plinth, MAT_STONE);
  fillRegion(g, 14, GRADE, 22, 166, GRADE, 126, m.bluestone, MAT_ASHLAR);
  fillRegion(g, 16, GRADE, 24, 164, GRADE, 124, m.paving, MAT_ASHLAR);
  // Subtle recessed wheel-track drainage border along front & rear apron edges
  fillRegion(g, 16, GRADE, 24, 164, GRADE, 26, m.plinth, MAT_STONE);
  fillRegion(g, 16, GRADE, 122, 164, GRADE, 124, m.plinth, MAT_STONE);

  // 2. Three-Step Carved Hexagonal Bluestone Pavilion Podium (y = GRADE+1..podiumY)
  for (let step = 0; step < 3; step += 1) {
    const rad = 46 - step * 3;
    const y0 = GRADE + 1 + step * 2;
    const y1 = y0 + 1;
    fillHexLayer(g, cx, y0, cz, rad, 0, m.bluestone, MAT_ASHLAR);
    fillHexLayer(g, cx, y1, cz, rad, 0, step === 2 ? m.paving : m.bluestoneLight, MAT_ASHLAR);
  }
  fillHexLayer(g, cx, podiumY, cz, 40, 38, m.carvedStone, MAT_ASHLAR);
  // Central brass compass medallion inlaid flush in the hexagonal podium deck
  fillHexLayer(g, cx, podiumY, cz, 7, 5, m.bronze, MAT_BRASS);
  fillHexLayer(g, cx, podiumY, cz, 2, 0, m.bronze, MAT_BRASS);

  // Four cardinal stone approach staircases stepping up onto the hexagonal podium
  for (const [sx0, sz0, sx1, sz1, axis, dir] of [
    [cx - 12, cz + 34, cx + 12, cz + 46, 'z', 1],
    [cx - 12, cz - 46, cx + 12, cz - 34, 'z', -1],
    [cx - 48, cz - 10, cx - 36, cz + 10, 'x', -1],
    [cx + 36, cz - 10, cx + 48, cz + 10, 'x', 1],
  ]) {
    for (let s = 0; s < 3; s += 1) {
      const sy = GRADE + 1 + (2 - s) * 2;
      if (axis === 'z') {
        const za = dir > 0 ? sz0 + s * 4 : sz1 - s * 4 - 3;
        const zb = dir > 0 ? sz0 + s * 4 + 3 : sz1 - s * 4;
        fillRegion(g, sx0, GRADE + 1, za, sx1, sy + 1, zb, m.carvedStone, MAT_ASHLAR);
      } else {
        const xa = dir > 0 ? sx0 + s * 4 : sx1 - s * 4 - 3;
        const xb = dir > 0 ? sx0 + s * 4 + 3 : sx1 - s * 4;
        fillRegion(g, xa, GRADE + 1, sz0, xb, sy + 1, sz1, m.carvedStone, MAT_ASHLAR);
      }
    }
  }

  // 3. Six Hexagonal Carved Stone-and-Timber Columns + Dougong Bracket Capitals
  const colRad = 36;
  const colPts = [];
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const px = cx + Math.round(Math.cos(ang) * colRad);
    const pz = cz + Math.round(Math.sin(ang) * colRad);
    colPts.push([px, pz]);
    fillRegion(g, px - 4, podiumY + 1, pz - 4, px + 4, podiumY + 5, pz + 4, m.carvedStone, MAT_ASHLAR);
    fillRegion(g, px - 3, podiumY + 6, pz - 3, px + 3, podiumY + 12, pz + 3, m.bluestoneLight, MAT_ASHLAR);
    fillRegion(g, px - 2, podiumY + 13, pz - 2, px + 2, 76, pz + 2, m.oak, MAT_TIMBER);
    if (!isFar) {
      fillRegion(g, px - 3, podiumY + 14, pz - 3, px + 3, podiumY + 15, pz + 3, m.iron, MAT_FORGED);
      fillRegion(g, px - 3, 73, pz - 3, px + 3, 74, pz + 3, m.iron, MAT_FORGED);
    }
    stampBracketCapital(g, px, 75, pz, m);
  }

  // Openwork stone-and-oak benches on the 4 diagonal hexagonal sides
  for (const [i0, i1] of [[0, 1], [2, 3], [3, 4], [5, 0]]) {
    stampDiagonalBench(g, colPts[i0][0], colPts[i0][1], colPts[i1][0], colPts[i1][1], podiumY, m, isFar);
  }

  // Wayfarer supply coffer tucked neatly beside NE diagonal bench (matches storageProfile slots=12)
  fillRegion(g, cx + 18, podiumY + 1, cz - 20, cx + 26, podiumY + 8, cz - 12, m.oakDark, MAT_TIMBER);
  fillRegion(g, cx + 18, podiumY + 5, cz - 20, cx + 26, podiumY + 6, cz - 12, m.bronze, MAT_BRASS);

  // Carved stone portal piers, spandrel brackets & relief arch rings on front (+z) and rear (-z) openings
  const frontWall = semanticWallFrame(g, 'front', cz + 31, MAT_ASHLAR);
  const rearWall = semanticWallFrame(g, 'rear', cz - 31, MAT_ASHLAR);
  for (const [wf, zSp] of [[frontWall, cz + 31], [rearWall, cz - 31]]) {
    steppedPier(wf, { center: cx - 18, base: podiumY + 1, spring: podiumY + 16, half: 3, stone: m.bluestoneLight, trim: m.carvedStone });
    steppedPier(wf, { center: cx + 18, base: podiumY + 1, spring: podiumY + 16, half: 3, stone: m.bluestoneLight, trim: m.carvedStone });
    // Carved timber-and-stone spandrel brackets tying the arch springing cleanly into the flanking columns
    fillRegion(g, cx - 18, 67, zSp - 1, cx - 10, 77, zSp + 1, m.oakDark, MAT_TIMBER);
    fillRegion(g, cx + 10, 67, zSp - 1, cx + 18, 77, zSp + 1, m.oakDark, MAT_TIMBER);
    fillRegion(g, cx - 16, 65, zSp - 1, cx - 11, 67, zSp + 1, m.carvedStone, MAT_ASHLAR);
    fillRegion(g, cx + 11, 65, zSp - 1, cx + 16, 67, zSp + 1, m.carvedStone, MAT_ASHLAR);
    archRing(wf, { center: cx, spring: 67, radius: 9, thickness: 3, depth: 3, stone: m.carvedStone, joint: m.bluestone, key: m.bronze });
  }

  // Hexagonal Timber Tie-Beam Ring, Ceiling Cross-Beams & Central Hanging Pavilion Lantern
  for (let y = 78; y <= 84; y += 1) {
    fillHexLayer(g, cx, y, cz, 38, 33, y === 84 ? m.oakDark : m.oak, MAT_TIMBER);
  }
  fillRegion(g, cx - 34, 80, cz - 1, cx + 34, 82, cz + 1, m.oakDark, MAT_TIMBER);
  fillRegion(g, cx - 1, 80, cz - 32, cx + 1, 82, cz + 32, m.oakDark, MAT_TIMBER);
  // Central bronze pavilion beacon lantern (emissive_lamp >= 2x2x2, hung cleanly at y = 66..79)
  fillRegion(g, cx, 72, cz, cx, 80, cz, m.iron, MAT_IRON);
  fillRegion(g, cx - 3, 71, cz - 3, cx + 3, 72, cz + 3, m.bronze, MAT_BRASS);
  fillRegion(g, cx - 2, 67, cz - 2, cx + 2, 70, cz + 2, PAL.lanternGlow, MAT_LAMP);
  fillRegion(g, cx - 3, 65, cz - 3, cx + 3, 66, cz + 3, m.iron, MAT_IRON);

  // 4. Lower Swept Hexagonal Emerald-Blue Tile Roof Eaves (y = 83..100, upturned corner eaves)
  for (let dy = 0; dy <= 16; dy += 1) {
    const t = dy / 16;
    const rOuter = 54 - t * 24;
    const rInner = Math.max(25, rOuter - 5);
    const y = 83 + dy;
    const bound = Math.ceil(rOuter) + 3;
    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const h = hexMetric(dx, dz);
        if (h <= rOuter && h >= rInner) {
          const ang = Math.atan2(dz, dx);
          const ridgeDist = Math.abs(((ang + Math.PI) % (Math.PI / 3)) - Math.PI / 6);
          const isHip = ridgeDist > 0.44;
          const kick = dy <= 3 && isHip ? 2 : 0;
          const col = isHip ? m.blueTileDark : m.blueTile;
          g.set(cx + dx, y + kick, cz + dz, col(cx + dx, y + kick, cz + dz), MAT_TILE);
        }
      }
    }
  }

  // 5. Recessed Glazed Clerestory Drum Between Double Roof Tiers (y = 99..110, 0 occluded glass)
  for (let y = 99; y <= 110; y += 1) {
    fillHexLayer(g, cx, y, cz, 29, 24, y === 99 || y === 110 ? m.oakDark : m.oak, MAT_TIMBER);
  }
  // Carve 4 cardinal clerestory light-windows; outer mullion at d = 0, glass strictly in empty air inward
  for (const [face, gx, gz, sign, rotY] of [
    ['front', cx, cz + 24, 1, 0],
    ['rear', cx, cz - 24, -1, Math.PI],
    ['left', cx - 27, cz, -1, -Math.PI * 0.5],
    ['right', cx + 27, cz, 1, Math.PI * 0.5],
  ]) {
    if (face === 'front' || face === 'rear') {
      clearRegion(g, gx - 7, 101, gz - 4, gx + 7, 108, gz + 4);
      if (!isFar) {
        fillRegion(g, gx, 101, gz + sign * 2, gx, 108, gz + sign * 2, m.oakDark, MAT_TIMBER);
      }
      panes.push({
        gx: gx + 0.5,
        gy: 105.0,
        gz: gz + 0.5 - sign * 0.5,
        rot: [0, r4(rotY), 0],
        size: [r3(13 * VS), r3(7 * VS)],
        tint: PAL.clerestoryGlass,
        opacity: 0.4,
      });
    } else {
      clearRegion(g, gx - 4, 101, gz - 7, gx + 4, 108, gz + 7);
      if (!isFar) {
        fillRegion(g, gx + sign * 2, 101, gz, gx + sign * 2, 108, gz, m.oakDark, MAT_TIMBER);
      }
      panes.push({
        gx: gx + 0.5 - sign * 0.5,
        gy: 105.0,
        gz: gz + 0.5,
        rot: [0, r4(rotY), 0],
        size: [r3(13 * VS), r3(7 * VS)],
        tint: PAL.clerestoryGlass,
        opacity: 0.4,
      });
    }
  }

  // 6. Upper Pyramidal Hexagonal Swept Tile Roof & Bronze Lotus Spire (y = 110..149)
  for (let dy = 0; dy <= 26; dy += 1) {
    const t = dy / 26;
    const rOuter = Math.max(2, 37 * Math.pow(1 - t, 0.88));
    const rInner = dy >= 22 ? 0 : Math.max(0, rOuter - 4);
    const y = 110 + dy;
    const bound = Math.ceil(rOuter) + 2;
    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const h = hexMetric(dx, dz);
        if (h <= rOuter && h >= rInner) {
          const ang = Math.atan2(dz, dx);
          const ridgeDist = Math.abs(((ang + Math.PI) % (Math.PI / 3)) - Math.PI / 6);
          const isHip = ridgeDist > 0.44;
          const col = isHip ? m.blueTileDark : m.blueTile;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_TILE);
        }
      }
    }
  }
  fillRegion(g, cx - 4, 136, cz - 4, cx + 4, 139, cz + 4, m.carvedStone, MAT_ASHLAR);
  fillRegion(g, cx - 2, 140, cz - 2, cx + 2, 143, cz + 2, m.bronze, MAT_BRASS);
  fillRegion(g, cx - 1, 144, cz - 1, cx + 1, 149, cz + 1, m.bronze, MAT_BRASS);

  // Six Windproof Hanging Eave Lanterns (1-vox core -> 0 occluded glass)
  for (let i = 0; i < 6; i += 1) {
    const [px, pz] = colPts[i];
    const dx = px - cx;
    const dz = pz - cz;
    const len = Math.hypot(dx, dz) || 1;
    const lx = px + Math.round((dx / len) * 9);
    const lz = pz + Math.round((dz / len) * 9);
    stampWindproofLantern(g, lx, 74, lz, px, 82, pz, m, panes, dz >= 0 ? 1 : -1, isFar);
  }

  // Four Royal Highway Emerald & Gold Column Pennants (kind: 'bunting', 1x1x1 brass pin rings at t=-0.4,0,+0.4 -> 0.00 gap)
  const penW = 0.5; // 8 vox
  const penH = 1.25; // 20 vox
  for (const [colIdx, dirZ, tint, phase] of [
    [1, 1, PAL.bannerEmerald, 0.2],
    [2, 1, PAL.bannerGold, 0.9],
    [4, -1, PAL.bannerEmerald, 1.6],
    [5, -1, PAL.bannerGold, 2.3],
  ]) {
    const [px, pz] = colPts[colIdx];
    const rodY = 72;
    const barZ = pz + dirZ * 5;
    // Forged-iron cantilever bracket + crossbar projected to d = +5
    fillRegion(g, px - 1, rodY, Math.min(pz, barZ), px + 1, rodY + 1, Math.max(pz, barZ), m.iron, MAT_IRON);
    fillRegion(g, px - 4, rodY, barZ, px + 4, rodY + 1, barZ, m.iron, MAT_IRON);
    // 1x1x1 contrasting brass pin rings at t = -0.4, 0, +0.4
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(px + frac * 8);
      g.set(cu, rodY, barZ, PAL.bronze, MAT_BRASS);
    }
    clothRaw.push({
      gx: px + 0.5,
      gy: rodY - (penH * 0.5) / VS,
      gz: barZ + 0.5,
      rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
      size: [penW, penH],
      tint,
      kind: 'bunting',
      pin: 'top',
      amplitude: 0.06,
      phase,
    });
  }

  // 7. EAST SIDE: Carved Stone Milestone Stele, Signpost Mast & Notice Kiosk (x = 138..162)
  // Dressed granite milestone obelisk with steppedPier relief & inset bronze mileage plaque
  fillRegion(g, MS_X - 9, GRADE + 1, MS_Z - 9, MS_X + 9, GRADE + 5, MS_Z + 9, m.bluestone, MAT_ASHLAR);
  fillRegion(g, MS_X - 7, GRADE + 6, MS_Z - 7, MS_X + 7, GRADE + 9, MS_Z + 7, m.carvedStone, MAT_ASHLAR);
  fillRegion(g, MS_X - 5, GRADE + 10, MS_Z - 5, MS_X + 5, 76, MS_Z + 5, m.graniteStele, MAT_ASHLAR);
  const steleFace = semanticWallFrame(g, 'front', MS_Z + 5, MAT_ASHLAR);
  steppedPier(steleFace, { center: MS_X - 5, base: GRADE + 6, spring: 74, half: 2, stone: m.carvedStone, trim: m.bluestoneLight });
  steppedPier(steleFace, { center: MS_X + 5, base: GRADE + 6, spring: 74, half: 2, stone: m.carvedStone, trim: m.bluestoneLight });
  fillRegion(g, MS_X - 3, 44, MS_Z + 5, MS_X + 3, 62, MS_Z + 6, m.bronze, MAT_BRASS);
  // Living Emerald Bough ivy trailing up NE corner of milestone pedestal
  fillRegion(g, MS_X + 5, GRADE + 2, MS_Z - 6, MS_X + 7, GRADE + 22, MS_Z - 4, m.ivy, MAT_FOLIAGE);
  fillRegion(g, MS_X - 7, 77, MS_Z - 7, MS_X + 7, 79, MS_Z + 7, m.carvedStone, MAT_ASHLAR);
  fillRegion(g, MS_X - 5, 80, MS_Z - 5, MS_X + 5, 82, MS_Z + 5, m.bluestoneLight, MAT_ASHLAR);
  // Seasoned oak wayfinder signpost mast (y = 83..112) & 3 directional pointer boards
  fillRegion(g, MS_X - 2, 83, MS_Z - 2, MS_X + 2, 112, MS_Z + 2, m.oakDark, MAT_TIMBER);
  fillRegion(g, MS_X - 2, 113, MS_Z - 2, MS_X + 2, 114, MS_Z + 2, m.bronze, MAT_BRASS);
  fillRegion(g, MS_X - 1, 98, MS_Z + 2, MS_X + 1, 103, MS_Z + 17, m.signWood, MAT_TIMBER);
  fillRegion(g, MS_X + 2, 91, MS_Z - 1, MS_X + 15, 96, MS_Z + 1, m.signWood, MAT_TIMBER);
  fillRegion(g, MS_X - 1, 104, MS_Z - 15, MS_X + 1, 109, MS_Z - 2, m.signWood, MAT_TIMBER);
  // Iron hanger stub under front signpost arm for separable kinetic `wayfarer_road_lantern`
  fillRegion(g, MS_X, 96, MS_Z + 14, MS_X + 1, 98, MS_Z + 15, m.iron, MAT_IRON);

  // East Roadside Notice Kiosk (x = 140..156, z = 84..92) backing separable `wayfarer_notice_shutter`
  fillRegion(g, KIOSK_X0, GRADE + 1, KIOSK_Z0, KIOSK_X1, GRADE + 12, KIOSK_Z1, m.bluestone, MAT_ASHLAR);
  fillRegion(g, KIOSK_X0, GRADE + 13, KIOSK_Z0, KIOSK_X1, GRADE + 31, KIOSK_Z1 - 1, m.oakDark, MAT_TIMBER);
  const kioskFace = semanticWallFrame(g, 'front', KIOSK_Z1 - 1, MAT_TIMBER);
  steppedPier(kioskFace, { center: KIOSK_X0, base: GRADE + 1, spring: GRADE + 30, half: 2, stone: m.oakDark, trim: m.bluestoneLight });
  steppedPier(kioskFace, { center: KIOSK_X1, base: GRADE + 1, spring: GRADE + 30, half: 2, stone: m.oakDark, trim: m.bluestoneLight });
  archRing(kioskFace, { center: 148, spring: GRADE + 26, radius: 6, thickness: 2, depth: 2, stone: m.oakDark, joint: m.bluestone, key: m.bronze });
  fillRegion(g, KIOSK_X0 + 3, GRADE + 15, KIOSK_Z1 - 1, KIOSK_X1 - 3, GRADE + 28, KIOSK_Z1 - 1, m.parchment, MAT_PLASTER);
  for (let dy = 0; dy <= 4; dy += 1) {
    fillRegion(g, KIOSK_X0 - 2 + dy, GRADE + 32 + dy, KIOSK_Z0 - 2 + dy, KIOSK_X1 + 2 - dy, GRADE + 32 + dy, KIOSK_Z1 + 3 - dy, dy % 2 === 0 ? m.blueTile : m.blueTileDark, MAT_TILE);
  }

  // 8. WEST SIDE: Dry-Stone Horse Trough (STRICTLY ZERO WATER VOXELS!) & Forged-Iron Hitching Posts
  // Watertight stone shell: solid floor y = 17..21 (5 vox), solid rim walls >= 3 vox thick
  fillRegion(g, TROUGH_X0 - 1, GRADE + 1, TROUGH_Z0 - 1, TROUGH_X1 + 1, GRADE + 3, TROUGH_Z1 + 1, m.bluestone, MAT_STONE);
  fillRegion(g, TROUGH_X0, GRADE + 4, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y - 1, TROUGH_Z1, m.bluestoneLight, MAT_ASHLAR);
  fillRegion(g, TROUGH_X0 - 1, TROUGH_RIM_Y - 1, TROUGH_Z0 - 1, TROUGH_X1 + 1, TROUGH_RIM_Y, TROUGH_Z1 + 1, m.carvedStone, MAT_ASHLAR);
  // Carve clean empty dry-stone interior basin (`ZERO static water voxels`)
  clearRegion(g, TROUGH_X0 + 3, TROUGH_FLOOR_Y + 1, TROUGH_Z0 + 3, TROUGH_X1 - 3, TROUGH_RIM_Y + 2, TROUGH_Z1 - 3);
  fillRegion(g, TROUGH_X0 + 3, TROUGH_FLOOR_Y, TROUGH_Z0 + 3, TROUGH_X1 - 3, TROUGH_FLOOR_Y, TROUGH_Z1 - 3, m.slateBasin, MAT_STONE);
  // Carved stone roadside spring headwall on West flank of trough with bronze spout
  fillRegion(g, TROUGH_X0 - 4, GRADE + 1, cz - 7, TROUGH_X0, GRADE + 24, cz + 7, m.bluestoneLight, MAT_ASHLAR);
  fillRegion(g, TROUGH_X0 - 5, GRADE + 25, cz - 8, TROUGH_X0 + 1, GRADE + 26, cz + 8, m.carvedStone, MAT_ASHLAR);
  const springFace = semanticWallFrame(g, 'right', TROUGH_X0, MAT_ASHLAR);
  steppedPier(springFace, { center: cz - 6, base: GRADE + 1, spring: GRADE + 24, half: 2, stone: m.carvedStone, trim: m.bluestone });
  steppedPier(springFace, { center: cz + 6, base: GRADE + 1, spring: GRADE + 24, half: 2, stone: m.carvedStone, trim: m.bluestone });
  archRing(springFace, { center: cz, spring: GRADE + 18, radius: 5, thickness: 2, depth: 2, stone: m.carvedStone, joint: m.bluestone, key: m.bronze });
  fillRegion(g, TROUGH_X0 - 1, TROUGH_RIM_Y + 3, cz - 1, TROUGH_X0 + 3, TROUGH_RIM_Y + 5, cz + 1, m.bronze, MAT_BRASS);
  // Living ivy accent on north flank of spring headwall
  fillRegion(g, TROUGH_X0 - 5, GRADE + 4, cz - 9, TROUGH_X0 - 2, GRADE + 22, cz - 7, m.ivy, MAT_FOLIAGE);

  // Twin forged-iron horse hitching posts with bronze caps & tie rings
  for (const hz of [46, 102]) {
    fillRegion(g, 26, GRADE + 1, hz - 2, 30, GRADE + 5, hz + 2, m.carvedStone, MAT_ASHLAR);
    fillRegion(g, 27, GRADE + 6, hz - 1, 29, GRADE + 24, hz + 1, m.iron, MAT_FORGED);
    fillRegion(g, 26, GRADE + 25, hz - 2, 30, GRADE + 26, hz + 2, m.bronze, MAT_BRASS);
    if (!isFar) {
      fillRegion(g, 30, GRADE + 17, hz - 1, 32, GRADE + 20, hz + 1, m.iron, MAT_FORGED);
    }
  }
  // West roadside lantern post & highway banner (`kind: 'bunting'`, 1x1x1 brass pin rings)
  fillRegion(g, 26, GRADE + 1, 40, 29, 70, 43, m.oakDark, MAT_TIMBER);
  stampWindproofLantern(g, 20, 62, 41, 26, 69, 41, m, panes, -1, isFar);
  // Banner arm extending west from post at y = 58
  fillRegion(g, 19, 58, 41, 26, 59, 42, m.iron, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const czPin = Math.round(41 + frac * 6);
    g.set(20, 58, czPin, PAL.bronze, MAT_BRASS);
  }
  clothRaw.push({
    gx: 20.5,
    gy: 58 - (1.0 * 0.5) / VS,
    gz: 41.5,
    rot: [0, -Math.PI * 0.5, 0],
    size: [0.375, 1.0],
    tint: PAL.bannerCobalt,
    kind: 'bunting',
    pin: 'top',
    amplitude: 0.06,
    phase: 3.1,
  });

  // Measure post-sculpt occupied bounds strictly after all sculpting
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'hexagonal_wayfarer_pavilion_podium',
        kind: 'open_roadside_pavilion',
        floorId: 0,
        floorY: PODIUM_M,
        ceiling: Math.max(3.0, STORY1_M),
        x: lx(cx),
        z: lz(cz),
        hx: r4(34 * VS),
        hz: r4(34 * VS),
        doors: Object.freeze([
          Object.freeze({ x: lx(cx), z: lz(cz + 38), hx: r4(18 * VS), hz: r4(3 * VS) }),
          Object.freeze({ x: lx(cx), z: lz(cz - 38), hx: r4(18 * VS), hz: r4(3 * VS) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
    ]),
  });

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

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffe8b0,
        ...(p.opacity !== undefined ? { opacity: p.opacity } : {}),
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        kind: cp.kind ?? 'bunting',
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.06,
        phase: cp.phase ?? +(idx * 0.69).toFixed(2),
      }),
    ),
  );

  const builtInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    furnitureZones: [
      { floor: 0, x: cx, z: cz, tag: 'wayfarer_pavilion_central_rest_circle', reservedOnly: true },
      { floor: 0, x: MS_X, z: MS_Z + 12, tag: 'highway_milestone_reading_spot', reservedOnly: true },
      { floor: 0, x: 28, z: 74, tag: 'dry_stone_trough_mount_rest', reservedOnly: true },
    ],
  };

  // Single root inspectGrid capture BEFORE finish(), then omit inspectGrid from finish()!
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    fluidContainers,
    fluidSources,
  });

  shiftRootBuffersY(h, ORIGIN_Y);

  // Attach 2 separable canonical-material kinetic submeshes with exact integer voxel offsets
  const shutterPivot = attachKineticChild(
    h,
    NOTICE_SHUTTER_NODE,
    buildNoticeShutterSubGrid(m),
    KIOSK_X0 + 2,
    GRADE + 14,
    KIOSK_Z1,
    SHUTTER_PIVOT_GX,
    SHUTTER_PIVOT_GY,
    SHUTTER_PIVOT_GZ,
    occ,
    effectiveCtx,
  );
  const lanternPivot = attachKineticChild(
    h,
    ROAD_LANTERN_NODE,
    buildRoadLanternSubGrid(m),
    MS_X - 3,
    84,
    MS_Z + 11,
    LANTERN_PIVOT_GX,
    LANTERN_PIVOT_GY,
    LANTERN_PIVOT_GZ,
    occ,
    effectiveCtx,
  );

  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze(shutterPivot) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze(lanternPivot) }),
  ]);

  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.kineticParts = builtKineticParts;
  h.furnishingMeta = furnishingMeta;
  h.interactionSockets = interactionSockets;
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

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.5625, 9.375, 6.5625], options: ['plan_primary', 'plan_alt'] },
    { id: 'entry_door', kind: 'door', at: [0, 0, 2.5], yaw: 0, sizeM: [2.25, 3.25, 0.5], options: ['pavilion_arch'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'hexagonal_wayfarer_pavilion_podium', floorId: 0, kind: 'pavilion', x: 0, z: 0, hx: 2.25, hz: 2.5, floorY: 0, ceiling: 4.5 },
        { roomId: 'east_highway_milestone_court', floorId: 0, kind: 'court', x: 3.35, z: 0, hx: 1.1, hz: 2.5, floorY: 0, ceiling: 4.5 },
        { roomId: 'west_dry_trough_hitching_bay', floorId: 0, kind: 'bay', x: -3.35, z: 0, hx: 1.1, hz: 2.5, floorY: 0, ceiling: 4.5 },
      ],
      connectors: [
        { id: 'podium_to_east_court', kind: 'door', from: 'hexagonal_wayfarer_pavilion_podium', to: 'east_highway_milestone_court', points: [[1.9, 0, 0], [2.6, 0, 0]] },
        { id: 'podium_to_west_bay', kind: 'door', from: 'hexagonal_wayfarer_pavilion_podium', to: 'west_dry_trough_hitching_bay', points: [[-1.9, 0, 0], [-2.6, 0, 0]] },
      ],
      targets: [
        { id: 'podium_target', kind: 'room', at: [0, 0, 0] },
        { id: 'east_court_target', kind: 'room', at: [3.35, 0, 0] },
        { id: 'west_bay_target', kind: 'room', at: [-3.35, 0, 0] },
      ],
      parts: [
        { id: 'entry_door', roomId: 'hexagonal_wayfarer_pavilion_podium' },
        { id: 'finish_trim', roomId: 'hexagonal_wayfarer_pavilion_podium' },
      ],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'hexagonal_wayfarer_pavilion_podium', floorId: 0, kind: 'pavilion', x: 0, z: 0, hx: 2.25, hz: 2.5, floorY: 0, ceiling: 4.5 },
        { roomId: 'east_highway_milestone_court', floorId: 0, kind: 'court', x: -3.35, z: 0, hx: 1.1, hz: 2.5, floorY: 0, ceiling: 4.5 },
        { roomId: 'west_dry_trough_hitching_bay', floorId: 0, kind: 'bay', x: 3.35, z: 0, hx: 1.1, hz: 2.5, floorY: 0, ceiling: 4.5 },
      ],
      connectors: [
        { id: 'podium_to_east_court_alt', kind: 'door', from: 'hexagonal_wayfarer_pavilion_podium', to: 'east_highway_milestone_court', points: [[-1.9, 0, 0], [-2.6, 0, 0]] },
        { id: 'podium_to_west_bay_alt', kind: 'door', from: 'hexagonal_wayfarer_pavilion_podium', to: 'west_dry_trough_hitching_bay', points: [[1.9, 0, 0], [2.6, 0, 0]] },
      ],
      targets: [
        { id: 'podium_target', kind: 'room', at: [0, 0, 0] },
        { id: 'east_court_target', kind: 'room', at: [-3.35, 0, 0] },
        { id: 'west_bay_target', kind: 'room', at: [3.35, 0, 0] },
      ],
      parts: [
        { id: 'entry_door', roomId: 'hexagonal_wayfarer_pavilion_podium' },
        { id: 'finish_trim', roomId: 'hexagonal_wayfarer_pavilion_podium' },
      ],
    },
    { id: 'pavilion_arch', kind: 'door', frame: 'stone_arch', sizeM: [2.25, 3.25, 0.5] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0, PODIUM_M]);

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
