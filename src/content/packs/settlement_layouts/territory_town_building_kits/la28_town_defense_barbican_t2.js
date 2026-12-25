/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_defense_barbican_t2.js
 * Unified Single Gold Version (Batch L2-Arch #47) - Territory Ashlar Barbican Portcullis Gatehouse (Tier 2):
 * `c7_town_defense_barbican_t2` (领地城镇 T2 防御瓮城门楼 / Ashlar Barbican Portcullis Gatehouse Tier 2).
 *
 * Architectural Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29), zero undeclared keys, zero `three` imports.
 * - Slope-ready solid subterranean granite plinth (`GRADE = 16`, `minY = -1.0m`, `groundOffsetY = 0`),
 *   stepped quoined corner bastion buttresses, orthogonal face-tangent coursed ashlar, and a 3.25m-wide
 *   flagstone through-carriageway vault piercing South-to-North (`>= 2.375m` clear headroom under raised
 *   forged-iron spiked portcullis grilles).
 * - Twin flanking bastion towers (West guardroom with true continuous hollow hearth chimney flue `y=39..183`;
 *   East arsenal with halberd weapon rack), twin solid cut-stone stairs to 2F winch chamber, 1 separable
 *   canonical-material kinetic subgrid (`barbican_portcullis_winch_drum`, `mode: 'rotate'`), crenellated
 *   battlements, and central patinated verdigris-copper hipped watch-hall roof.
 * - 17 zero-occlusion `glassPanes` (13 recessed 2F iron-mullion watch windows with `+0.5` offset on all
 *   4 faces + 4 corner turret signal lantern chambers), 8 zero-defect `clothParts` (4 1F bastion war
 *   banners on `d = +6` iron crossbars with `1x1x1` brass pin rings + 4 turret flagpole `kind: 'bunting'`
 *   pennants, `0.00` pin gap, `0/0/0` sanitizer, RGB <= `0xf0`), reconciled 7-socket union, and frozen
 *   10-field `frontageSpec` on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_defense_barbican_t2';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.00m solid subterranean granite footing -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const DIM_X = 180;
const DIM_Y = 200;
const DIM_Z = 128;

const CX = 90;
const CZ = 64;

const PLAN_A = 16;
const PLAN_B = 164;
const PLAN_C = 16;
const PLAN_D = 112;

const FLOOR1_Y = 20; // +0.250m carriageway & ground guardroom floor
const FLOOR2_Y = 82; // +4.125m upper portcullis winch & watch chamber floor
const PLATE = 132; // +7.250m main parapet eave plate

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const WINCH_DRUM_NODE = 'barbican_portcullis_winch_drum';

// Symmetric occupied center: x = 8..172 (cx = 90.5), z = 8..120 (cz = 64.5)
const NOM_CX = 90.5;
const NOM_CZ = 64.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toX = (gx, cx = NOM_CX) => r4((gx - cx) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz, cz = NOM_CZ) => r4((gz - cz) * VS);

const F1_M = toY(FLOOR1_Y);
const F2_M = toY(FLOOR2_Y);
const PLATE_M = toY(PLATE);

const STORY1_H = r4((FLOOR2_Y - FLOOR1_Y) * VS);
const STORY2_H = r4((PLATE - FLOOR2_Y) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.3125,
  depthM: 7.0625,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.375,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'ashlar_barbican_portcullis_gate_facade', planeCoordM: 3.5313, normal: Object.freeze([0, 0, 1]), spanM: 10.3125, flushFace: false, cornerType: 'stepped_quoined_bastion_buttress' }),
    Object.freeze({ side: 'rear', kind: 'ashlar_barbican_portcullis_gate_facade', planeCoordM: -3.5313, normal: Object.freeze([0, 0, -1]), spanM: 10.3125, flushFace: false, cornerType: 'stepped_quoined_bastion_buttress' }),
    Object.freeze({ side: 'left', kind: 'west_guardroom_hearth_chimney_flank', planeCoordM: -5.1563, normal: Object.freeze([-1, 0, 0]), spanM: 7.0625, flushFace: false, cornerType: 'stepped_quoined_bastion_buttress' }),
    Object.freeze({ side: 'right', kind: 'east_arsenal_bastion_curtain_join_flank', planeCoordM: 5.1563, normal: Object.freeze([1, 0, 0]), spanM: 7.0625, flushFace: false, cornerType: 'stepped_quoined_bastion_buttress' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_barbican_south_gate',
      kind: 'carriageway_portcullis_arch',
      side: 'front',
      clearWidthM: r4(52 * VS),
      clearHeightM: r4(38 * VS),
      localPos: Object.freeze([toX(CX), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      socketId: 'sock_barbican_t2_entry',
      kind: 'carriageway_portal',
      side: 'front',
      clearWidthM: r4(52 * VS),
      clearHeightM: r4(38 * VS),
      localPos: Object.freeze([toX(CX), F1_M, toZ(PLAN_D)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-5.1563, -3.5313]),
    Object.freeze([5.1563, -3.5313]),
    Object.freeze([5.1563, 3.5313]),
    Object.freeze([-5.1563, 3.5313]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'fortress_granite_plinth' }),
    Object.freeze({ zone: 'walls_and_bastions', materialKey: MAT_ASHLAR, surfaceKit: 'coursed_fortress_ashlar' }),
    Object.freeze({ zone: 'watch_roof', materialKey: MAT_TILE, surfaceKit: 'verdigris_copper_standing_seam' }),
    Object.freeze({ zone: 'portcullis', materialKey: MAT_METAL, surfaceKit: 'forged_iron_portcullis' }),
    Object.freeze({ zone: 'heraldry', materialKey: MAT_BRASS, surfaceKit: 'gilded_bronze_keystone_crest' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_portcullis_winch', kind: 'kinetic_mechanism', side: 'interior_2f', localPos: Object.freeze([toX(CX), toY(93), toZ(92)]) }),
    Object.freeze({ id: 'fix_guard_hearth', kind: 'hearth', side: 'left', localPos: Object.freeze([toX(20), F1_M, toZ(CZ)]) }),
    Object.freeze({ id: 'fix_south_gate_torch_l', kind: 'wall_torch', side: 'front', localPos: Object.freeze([toX(58), toY(50), toZ(PLAN_D + 5)]) }),
    Object.freeze({ id: 'fix_south_gate_torch_r', kind: 'wall_torch', side: 'front', localPos: Object.freeze([toX(122), toY(50), toZ(PLAN_D + 5)]) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地城镇 T2 防御瓮城门楼',
  nameEn: 'Ashlar Barbican Portcullis Gatehouse (Tier 2)',
  districtId: 'territory_town_defense_ring',
  paletteKey: 'territory_ashlar_darkiron_copper',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: r4(52 * VS),
  doorH: r4(38 * VS),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'barbican_south_portcullis_arch', side: 'front', x: toX(CX), y: F1_M, z: toZ(PLAN_D), clearWidthM: r4(52 * VS), clearHeightM: r4(38 * VS) }),
    Object.freeze({ id: 'barbican_north_portcullis_arch', side: 'rear', x: toX(CX), y: F1_M, z: toZ(PLAN_C), clearWidthM: r4(52 * VS), clearHeightM: r4(38 * VS) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_barbican_carriageway',
      name: '中央瓮城门洞通道',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(76),
      openAir: false,
      bounds: Object.freeze({ min: Object.freeze({ x: toX(64), y: F1_M, z: toZ(16) }), max: Object.freeze({ x: toX(116), y: toY(76), z: toZ(112) }) }),
    }),
    Object.freeze({
      id: 'west_bastion_guardroom',
      name: '西角台卫兵值守室',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(80),
      openAir: false,
      bounds: Object.freeze({ min: Object.freeze({ x: toX(22), y: F1_M, z: toZ(22) }), max: Object.freeze({ x: toX(58), y: toY(80), z: toZ(106) }) }),
    }),
    Object.freeze({
      id: 'east_bastion_arsenal',
      name: '东角台军械执勤室',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(80),
      openAir: false,
      bounds: Object.freeze({ min: Object.freeze({ x: toX(122), y: F1_M, z: toZ(22) }), max: Object.freeze({ x: toX(158), y: toY(80), z: toZ(106) }) }),
    }),
    Object.freeze({
      id: 'upper_portcullis_winch_watch_hall',
      name: '二层千斤闸绞盘值守大厅',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({ min: Object.freeze({ x: toX(22), y: F2_M, z: toZ(22) }), max: Object.freeze({ x: toX(158), y: PLATE_M, z: toZ(106) }) }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({ id: 'west_bastion_stone_stair', fromFloor: 0, toFloor: 1, start: Object.freeze({ x: toX(44), y: F1_M, z: toZ(98) }), end: Object.freeze({ x: toX(44), y: F2_M, z: toZ(38) }), widthM: r4(12 * VS) }),
    Object.freeze({ id: 'east_bastion_stone_stair', fromFloor: 0, toFloor: 1, start: Object.freeze({ x: toX(136), y: F1_M, z: toZ(98) }), end: Object.freeze({ x: toX(136), y: F2_M, z: toZ(38) }), widthM: r4(12 * VS) }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({ id: 'west_guardroom_warming_hearth', floor: 0, position: Object.freeze([toX(20), F1_M, toZ(CZ)]), flueTopY: toY(182), continuousFlue: true }),
    ]),
  }),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_guard_hearth', role: 'hearth', floor: 0, x: toX(26), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'east_halberd_rack', role: 'weapon_rack', floor: 0, x: toX(150), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'south_portcullis_winch', role: 'winch', floor: 1, x: toX(CX), y: F2_M, z: toZ(92) }),
    Object.freeze({ id: 'north_portcullis_winch', role: 'winch', floor: 1, x: toX(CX), y: F2_M, z: toZ(36) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: WINCH_DRUM_NODE,
    node: WINCH_DRUM_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(CX), toY(93), toZ(92)]),
    speed: 0.42,
    description: 'Oak-and-iron portcullis hoisting windlass drum in 2F winch chamber',
  }),
]);

function makeSock(sockId, role, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id: sockId,
    role,
    approachLocal: Object.freeze({ position: Object.freeze({ x: r4(ax), y: r4(ay), z: r4(az) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: r4(cx), y: r4(cy), z: r4(cz) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: r4(ex), y: r4(ey), z: r4(ez) }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

// Reconciled 7-socket union (la28 2 sockets + p3b 5 sockets)
export const interactionSockets = Object.freeze([
  makeSock('sock_barbican_t2_entry', 'entry', 0, F1_M, 4.4, 0, F1_M, 3.0, 0, F1_M, 4.8),
  makeSock('sock_barbican_t2_station', 'station', 0, F1_M, 1.8, 0, F1_M + 0.65, 1.0, 0, F1_M, 2.2),
  makeSock('sock_barbican_south_gate', 'door', 0, F1_M, 4.2, 0, F1_M, 3.0, 0, F1_M, 4.6),
  makeSock('sock_barbican_portcullis_winch', 'control', 0, F2_M, toZ(82), 0, toY(93), toZ(92), 0, F2_M, toZ(78), WINCH_DRUM_NODE),
  makeSock('sock_barbican_guard_hearth', 'light', toX(32), F1_M, 0, toX(22), F1_M + 0.35, 0, toX(36), F1_M, 0),
  makeSock('sock_barbican_arsenal_rack', 'clue', toX(142), F1_M, 0, toX(148), F1_M + 0.8, 0, toX(138), F1_M, 0),
  makeSock('sock_barbican_garrison_decree', 'text', toX(58), F1_M, 4.2, toX(58), F1_M + 1.2, toZ(PLAN_D + 3), toX(58), F1_M, 4.6),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'town_defense_barbican_t2_station', kind: 'station', domain: 'defense_barbican', socket: 'sock_barbican_t2_station', at: Object.freeze([0, F1_M + 0.65, 1.0]) }),
    Object.freeze({ id: 'barbican_main_portcullis_gate', kind: 'door', socket: 'sock_barbican_south_gate', at: Object.freeze([0, F1_M, 3.0]) }),
    Object.freeze({ id: 'barbican_portcullis_winch_ctrl', kind: 'control', node: WINCH_DRUM_NODE, socket: 'sock_barbican_portcullis_winch', at: Object.freeze([0, toY(93), toZ(92)]) }),
    Object.freeze({ id: 'barbican_guardroom_hearth', kind: 'light', socket: 'sock_barbican_guard_hearth', at: Object.freeze([toX(22), F1_M + 0.35, 0]) }),
    Object.freeze({ id: 'barbican_arsenal_inspection', kind: 'clue', socket: 'sock_barbican_arsenal_rack', at: Object.freeze([toX(148), F1_M + 0.8, 0]) }),
    Object.freeze({ id: 'barbican_garrison_orders', kind: 'text', socket: 'sock_barbican_garrison_decree', at: Object.freeze([toX(58), F1_M + 1.2, toZ(PLAN_D + 3)]) }),
  ]),
});

const PAL = Object.freeze({
  foundDark: 0x3b4047,
  foundMid: 0x525861,
  ashlarA: 0x8d939c,
  ashlarB: 0x79808a,
  ashlarC: 0xa5acb5,
  stoneTrim: 0xc5cbd2,
  flagstoneA: 0x707780,
  flagstoneB: 0x5c626b,
  timberDark: 0x4a3524,
  timberMid: 0x6b4e35,
  floorOakA: 0x997b58,
  floorOakB: 0x7d6344,
  ironDark: 0x242830,
  ironMid: 0x424a54,
  copperDark: 0x3b5954,
  copperMid: 0x4c736c,
  copperTrim: 0x638f86,
  bronzeGold: 0xd4a446,
  bronzeBright: 0xe6c86a,
  flameCore: 0xf0d67a,
  flameMid: 0xeb8428,
  // All cloth tint RGB channels strictly <= 0xf0
  bannerRed: 0x9e2424,
  bannerGold: 0xd4a43c,
});

function makePalette() {
  const mkOrtho = (style, hex, plane, extra = {}) => {
    const fn = paint(style, hex, { plane, ...extra });
    if (plane === 'xy') return (x, y, z) => fn(x, y, z & ~3);
    if (plane === 'zy') return (x, y, z) => fn(x & ~3, y, z);
    return (x, y, z) => fn(x, y & ~3, z);
  };
  return {
    foundDarkXZ: mkOrtho('ashlar', PAL.foundDark, 'xz', { variance: 0.06 }),
    foundMidXY: mkOrtho('ashlar', PAL.foundMid, 'xy', { variance: 0.06 }),
    flagXZ: mkOrtho('ashlar', PAL.flagstoneA, 'xz', { variance: 0.07 }),
    ashlarAXY: mkOrtho('ashlar', PAL.ashlarA, 'xy', { variance: 0.07 }),
    ashlarAZY: mkOrtho('ashlar', PAL.ashlarA, 'zy', { variance: 0.07 }),
    ashlarBXY: mkOrtho('ashlar', PAL.ashlarB, 'xy', { variance: 0.07 }),
    ashlarBZY: mkOrtho('ashlar', PAL.ashlarB, 'zy', { variance: 0.07 }),
    ashlarC: paint('ashlar', PAL.ashlarC, { variance: 0.06 }),
    ashlarB: paint('ashlar', PAL.ashlarB, { variance: 0.06 }),
    stoneTrim: paint('ashlar', PAL.stoneTrim, { variance: 0.05 }),
    timberDark: paint('timber', PAL.timberDark, { variance: 0.06 }),
    timberMid: paint('timber', PAL.timberMid, { variance: 0.06 }),
    floorOakXZ: mkOrtho('timber', PAL.floorOakA, 'xz', { variance: 0.07 }),
    ironDark: paint('metal', PAL.ironDark, { variance: 0.04 }),
    ironMid: paint('metal', PAL.ironMid, { variance: 0.04 }),
    copperDark: paint('tile', PAL.copperDark, { variance: 0.06 }),
    copperMid: paint('tile', PAL.copperMid, { variance: 0.07 }),
    copperTrim: paint('tile', PAL.copperTrim, { variance: 0.05 }),
    bronzeGold: paint('metal', PAL.bronzeGold, { variance: 0.05 }),
    bronzeBright: paint('metal', PAL.bronzeBright, { variance: 0.04 }),
    flameCore: PAL.flameCore,
    flameMid: PAL.flameMid,
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (xa > xb || ya > yb || za > zb) return;
  if (col === 0) {
    g.clearBox(xa, ya, za, xb, yb, zb);
    return;
  }
  g.box(xa, ya, za, xb, yb, zb, col, mat);
}

function semanticWallFrame(g, face, plane, defaultMat) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function measureOccupiedBounds(g) {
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function buildFoundationAndPlinth(g, P) {
  clampBox(g, 10, 0, 10, 170, GRADE - 1, 118, P.foundDarkXZ, MAT_STONE);
  clampBox(g, 12, 16, 12, 168, FLOOR1_Y - 1, 116, P.foundMidXY, MAT_STONE);
  clampBox(g, 12, 19, 12, 168, 19, 116, P.stoneTrim, MAT_ASHLAR);
  clampBox(g, 12, FLOOR1_Y, 12, 168, FLOOR1_Y, 116, P.ashlarBXY, MAT_STONE);
  // Central carriageway flagstone roadbed
  clampBox(g, 62, FLOOR1_Y, 12, 118, FLOOR1_Y, 116, P.flagXZ, MAT_STONE);

  // Four Massive Stepped Corner Ashlar Bastion Buttresses with alternating quoins
  const corners = [
    [PLAN_A, PLAN_C, -1, -1],
    [PLAN_B, PLAN_C, 1, -1],
    [PLAN_A, PLAN_D, -1, 1],
    [PLAN_B, PLAN_D, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = 16; y <= 126; y += 1) {
      const quoin = Math.floor(y / 6) % 2 === 0 ? 1 : 0;
      const reach = (y < 42 ? 7 : y < 82 ? 5 : 4) + quoin;
      const x0 = sx < 0 ? cx - reach : cx - 1;
      const x1 = sx < 0 ? cx + 1 : cx + reach;
      const z0 = sz < 0 ? cz - reach : cz - 1;
      const z1 = sz < 0 ? cz + 1 : cz + reach;
      const isCap = y === 41 || y === 81 || y === 126;
      clampBox(g, x0, y, z0, x1, y, z1, isCap ? P.stoneTrim : (quoin ? P.ashlarC : P.ashlarB), MAT_ASHLAR);
    }
  }
}

function buildGatehouseWallsArchesAndHearth(g, P, glassSpecs, clothSpecs) {
  const x0 = PLAN_A;
  const x1 = PLAN_B;
  const z0 = PLAN_C;
  const z1 = PLAN_D;

  // Perimeter Cut-Stone Orthogonal Ashlar Walls (y = 21..PLATE, 5 vox thick)
  clampBox(g, x0, 21, z0, x1, 79, z0 + 4, P.ashlarBXY, MAT_ASHLAR);
  clampBox(g, x0, 80, z0, x1, PLATE, z0 + 4, P.ashlarAXY, MAT_ASHLAR);
  clampBox(g, x0, 21, z1 - 4, x1, 79, z1, P.ashlarBXY, MAT_ASHLAR);
  clampBox(g, x0, 80, z1 - 4, x1, PLATE, z1, P.ashlarAXY, MAT_ASHLAR);
  clampBox(g, x0, 21, z0, x0 + 4, 79, z1, P.ashlarBZY, MAT_ASHLAR);
  clampBox(g, x0, 80, z0, x0 + 4, PLATE, z1, P.ashlarAZY, MAT_ASHLAR);
  clampBox(g, x1 - 4, 21, z0, x1, 79, z1, P.ashlarBZY, MAT_ASHLAR);
  clampBox(g, x1 - 4, 80, z0, x1, PLATE, z1, P.ashlarAZY, MAT_ASHLAR);

  // Interior Carriageway Flanking Walls + open guardroom doorways
  clampBox(g, 59, 21, z0 + 4, 63, 81, z1 - 4, P.ashlarBZY, MAT_ASHLAR);
  clampBox(g, 117, 21, z0 + 4, 121, 81, z1 - 4, P.ashlarBZY, MAT_ASHLAR);
  g.clearBox(58, 21, 54, 64, 54, 74);
  g.clearBox(116, 21, 54, 122, 54, 74);

  // Projecting Horizontal Molded Stringcourses & Dentil Corbel Friezes on ALL 4 Facades
  for (const [ya, yb, out] of [[41, 42, 3], [80, 82, 4], [122, 124, 4]]) {
    clampBox(g, x0 - out, ya, z0 - out, x1 + out, yb, z0, P.stoneTrim, MAT_ASHLAR);
    clampBox(g, x0 - out, ya, z1, x1 + out, yb, z1 + out, P.stoneTrim, MAT_ASHLAR);
    clampBox(g, x0 - out, ya, z0 - out, x0, yb, z1 + out, P.stoneTrim, MAT_ASHLAR);
    clampBox(g, x1, ya, z0 - out, x1 + out, yb, z1 + out, P.stoneTrim, MAT_ASHLAR);
  }
  for (let i = x0 + 6; i <= x1 - 6; i += 8) {
    clampBox(g, i - 1, 77, z0 - 3, i + 1, 79, z0, P.ashlarC, MAT_ASHLAR);
    clampBox(g, i - 1, 77, z1, i + 1, 79, z1 + 3, P.ashlarC, MAT_ASHLAR);
  }
  for (let i = z0 + 6; i <= z1 - 6; i += 8) {
    clampBox(g, x0 - 3, 77, i - 1, x0, 79, i + 1, P.ashlarC, MAT_ASHLAR);
    clampBox(g, x1, 77, i - 1, x1 + 3, 79, i + 1, P.ashlarC, MAT_ASHLAR);
  }

  // Vertical Ashlar Pilaster Ribs & ArchitecturalRelief Stepped Piers / Heraldic Arch Rings
  for (const px of [58, 122]) {
    clampBox(g, px - 3, 21, z0 - 5, px + 3, 126, z0, P.ashlarC, MAT_ASHLAR);
    clampBox(g, px - 3, 21, z1, px + 3, 126, z1 + 5, P.ashlarC, MAT_ASHLAR);
  }
  for (const [face, plane] of [['front', z1], ['rear', z0]]) {
    const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
    steppedPier(wf, { center: 58, base: 21, spring: 80, half: 3, stone: P.ashlarC, trim: P.stoneTrim });
    steppedPier(wf, { center: 122, base: 21, spring: 80, half: 3, stone: P.ashlarC, trim: P.stoneTrim });
    archRing(wf, { center: CX, spring: 88, radius: 7, thickness: 2, depth: 2, stone: P.stoneTrim, joint: P.ashlarB, key: P.bronzeGold });
  }
  for (const pz of [42, 86]) {
    clampBox(g, x0 - 4, 21, pz - 2, x0, 124, pz + 2, P.ashlarC, MAT_ASHLAR);
    clampBox(g, x1, 21, pz - 2, x1 + 4, 124, pz + 2, P.ashlarC, MAT_ASHLAR);
  }
  // Recessed blind panels on East & West flanks
  for (const [za, zb] of [[24, 38], [90, 104]]) {
    g.clearBox(x0, 46, za, x0 + 1, 74, zb);
    g.clearBox(x1 - 1, 46, za, x1, 74, zb);
    g.clearBox(x0, 88, za, x0 + 1, 114, zb);
    g.clearBox(x1 - 1, 88, za, x1, 114, zb);
  }

  // Monumental South & North Through-Carriageway Arches & Raised Forged-Iron Portcullises (clear height 38 vox = 2.375m >= 2.2m!)
  for (const [az, dir] of [[z1, 1], [z0, -1]]) {
    g.clearBox(64, 21, az - 5, 116, 54, az + 5);
    for (let dx = -26; dx <= 26; dx += 1) {
      const h = Math.round(Math.sqrt(Math.max(0, 676 - dx * dx)) * 0.8);
      g.clearBox(CX + dx, 54, az - 5, CX + dx, 54 + h, az + 5);
      for (let r = 1; r <= 4; r += 1) {
        const ya = 54 + h + r;
        const col = r === 4 ? P.stoneTrim : ((Math.abs(dx) + r) % 3 === 0 ? P.ashlarB : P.ashlarC);
        clampBox(g, CX + dx, ya, az + dir * 1, CX + dx, ya, az + dir * 4, col, MAT_ASHLAR);
      }
      if (Math.abs(dx) <= 22 && dx % 6 === 0) {
        clampBox(g, CX + dx, 58, az - dir * 1, CX + dx, 54 + h, az - dir * 1, P.ironDark, MAT_METAL);
      }
    }
    clampBox(g, 68, 61, az - dir * 1, 112, 62, az - dir * 1, P.ironMid, MAT_METAL);
    clampBox(g, 72, 68, az - dir * 1, 108, 69, az - dir * 1, P.ironMid, MAT_METAL);
    // Gilded-bronze territory heraldic shield keystone
    clampBox(g, CX - 5, 74, az + dir * 3, CX + 5, 81, az + dir * 5, P.bronzeGold, MAT_BRASS);
    clampBox(g, CX - 3, 75, az + dir * 5, CX + 3, 80, az + dir * 6, P.bronzeBright, MAT_BRASS);
    // Garrison notice decree plaque on West-front pier (low, clear of upper banner)
    if (dir > 0) {
      clampBox(g, 55, 32, az + 5, 61, 40, az + 6, P.timberDark, MAT_TIMBER);
      clampBox(g, 56, 33, az + 6, 60, 39, az + 6, P.stoneTrim, MAT_ASHLAR);
    }
  }

  // West-Wall Guardroom Warming Hearth & True Continuous Hollow Through-Flue Chimney (y = 16..184)
  for (let y = 16; y <= 180; y += 1) {
    const reach = y < 82 ? 7 : y < 132 ? 6 : 5;
    const zHalf = y < 82 ? 9 : 7;
    const isBand = y === 42 || y === 81 || y === 124 || y === 156 || y === 178;
    clampBox(g, x0 - reach, y, CZ - zHalf, x0 + 5, y, CZ + zHalf, isBand ? P.stoneTrim : P.ashlarC, MAT_ASHLAR);
  }
  for (const [ox, oz] of [[x0 - 4, CZ - 6], [x0 + 2, CZ - 6], [x0 - 4, CZ + 5], [x0 + 2, CZ + 5]]) {
    clampBox(g, ox, 181, oz, ox + 1, 183, oz + 1, P.stoneTrim, MAT_ASHLAR);
  }
  clampBox(g, x0 - 5, 184, CZ - 7, x0 + 4, 184, CZ + 7, P.stoneTrim, MAT_ASHLAR);
  g.clearBox(16, 21, 58, 25, 40, 70);
  clampBox(g, 17, 21, 60, 21, 25, 68, P.flameMid, MAT_LAMP);
  // True continuous vertical hollow through-flue (y = 39..183)
  g.clearBox(13, 39, 61, 18, 183, 67);

  // Splayed Cruciform Arrow Slits on Floor 0 Bastion Towers
  const arrowSlits = [
    { side: 'front', x: 37, z: z1, cy: 56 },
    { side: 'front', x: 143, z: z1, cy: 56 },
    { side: 'rear', x: 37, z: z0, cy: 56 },
    { side: 'rear', x: 143, z: z0, cy: 56 },
    { side: 'right', x: x1, z: 64, cy: 56 },
  ];
  for (const sl of arrowSlits) {
    if (sl.side === 'front' || sl.side === 'rear') {
      const dir = sl.side === 'front' ? 1 : -1;
      g.clearBox(sl.x - 1, sl.cy - 9, sl.z - 5, sl.x + 1, sl.cy + 9, sl.z + 5);
      g.clearBox(sl.x - 4, sl.cy - 1, sl.z - 2, sl.x + 4, sl.cy + 1, sl.z + 2);
      clampBox(g, sl.x - 4, sl.cy - 11, sl.z, sl.x + 4, sl.cy - 10, sl.z + dir * 3, P.stoneTrim, MAT_ASHLAR);
      clampBox(g, sl.x - 4, sl.cy + 10, sl.z, sl.x + 4, sl.cy + 11, sl.z + dir * 3, P.stoneTrim, MAT_ASHLAR);
    } else {
      g.clearBox(sl.x - 5, sl.cy - 9, sl.z - 1, sl.x + 5, sl.cy + 9, sl.z + 1);
      g.clearBox(sl.x - 2, sl.cy - 1, sl.z - 4, sl.x + 2, sl.cy + 1, sl.z + 4);
      clampBox(g, sl.x, sl.cy - 11, sl.z - 4, sl.x + 3, sl.cy - 10, sl.z + 4, P.stoneTrim, MAT_ASHLAR);
      clampBox(g, sl.x, sl.cy + 10, sl.z - 4, sl.x + 3, sl.cy + 11, sl.z + 4, P.stoneTrim, MAT_ASHLAR);
    }
  }

  // Floor 1 Recessed Iron-Framed Watch Windows on ALL 4 Facades (13 zero-occlusion glassPanes!)
  const watchWins = [
    { side: 'front', plane: z1, u: 37, hw: 5 },
    { side: 'front', plane: z1, u: 76, hw: 5 },
    { side: 'front', plane: z1, u: 104, hw: 5 },
    { side: 'front', plane: z1, u: 143, hw: 5 },
    { side: 'rear', plane: z0, u: 37, hw: 5 },
    { side: 'rear', plane: z0, u: 76, hw: 5 },
    { side: 'rear', plane: z0, u: 104, hw: 5 },
    { side: 'rear', plane: z0, u: 143, hw: 5 },
    { side: 'left', plane: x0, u: 31, hw: 5 },
    { side: 'left', plane: x0, u: 97, hw: 5 },
    { side: 'right', plane: x1, u: 31, hw: 5 },
    { side: 'right', plane: x1, u: 64, hw: 5 },
    { side: 'right', plane: x1, u: 97, hw: 5 },
  ];
  for (const w of watchWins) {
    const y0 = 94;
    const y1 = 112;
    const side = w.side === 'left' || w.side === 'right';
    const sign = w.side === 'left' || w.side === 'rear' ? -1 : 1;
    const wf = semanticWallFrame(g, w.side, w.plane, MAT_ASHLAR);
    // Sill & hood FIRST
    wf(w.u - w.hw - 2, y0 - 2, -1, w.u + w.hw + 2, y0 - 1, 3, P.stoneTrim, MAT_ASHLAR);
    wf(w.u - w.hw - 2, y1 + 1, -1, w.u + w.hw + 2, y1 + 3, 3, P.stoneTrim, MAT_ASHLAR);
    // Clear unobstructed reveal AFTER sill/hood (d = -5..+2)
    const p0 = side ? [w.plane + sign * -5, y0, w.u - w.hw] : [w.u - w.hw, y0, w.plane + sign * -5];
    const p1 = side ? [w.plane + sign * 2, y1, w.u + w.hw] : [w.u + w.hw, y1, w.plane + sign * 2];
    g.clearBox(
      Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
      Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
    );
    // Exterior iron mullion strictly at d = 0
    wf(w.u, y0, 0, w.u, y1, 0, P.ironDark, MAT_METAL);
    // Glass pane at plane + 0.5 + sign * (-3.0) -> 0 occluded on ALL 4 faces!
    const vx = side ? w.plane + 0.5 + sign * -3.0 : w.u + 0.5;
    const vz = side ? w.u + 0.5 : w.plane + 0.5 + sign * -3.0;
    const rotY = w.side === 'front' ? 0 : w.side === 'rear' ? Math.PI : w.side === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
    glassSpecs.push({
      pos: [vx, (y0 + y1) * 0.5 + 0.5, vz],
      rot: [0, r4(rotY), 0],
      size: [r4((w.hw * 2 - 1) * VS), r4((y1 - y0 - 1) * VS)],
      tint: 0xffe4a8,
      opacity: 0.42,
    });
  }

  // 4 Crimson & Gold Territory War Banners on 1F Stepped Bastion Piers (x = 58, 122, >= 17 vox clear of arrow slits!)
  // Mounted at rodY = 74, d = +6 (proud of pilaster rib d = +5 & steppedPier d = +4), 1x1x1 brass pin rings!
  const banW = r4(8 * VS); // 0.50m
  const banH = r4(22 * VS); // 1.375m (spans y = 52..74, cleanly above ground plinth & below stringcourse y = 80)
  const banHalfH = (banH * 0.5) / VS;
  const rodY = 74;
  const wallBanners = [
    { face: 'front', plane: z1, u: 58, outD: 6, rotY: 0, tint: PAL.bannerRed, phase: 0.2 },
    { face: 'front', plane: z1, u: 122, outD: 6, rotY: 0, tint: PAL.bannerGold, phase: 0.9 },
    { face: 'rear', plane: z0, u: 58, outD: 6, rotY: Math.PI, tint: PAL.bannerRed, phase: 1.6 },
    { face: 'rear', plane: z0, u: 122, outD: 6, rotY: Math.PI, tint: PAL.bannerGold, phase: 2.3 },
  ];
  for (const b of wallBanners) {
    const wf = semanticWallFrame(g, b.face, b.plane, MAT_IRON);
    wf(b.u - 3, rodY, 0, b.u - 3, rodY + 1, b.outD, P.ironDark, MAT_IRON);
    wf(b.u + 3, rodY, 0, b.u + 3, rodY + 1, b.outD, P.ironDark, MAT_IRON);
    wf(b.u - 4, rodY, b.outD, b.u + 4, rodY + 1, b.outD, P.ironDark, MAT_IRON);
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(b.u + frac * 8);
      wf(cu, rodY, b.outD, cu, rodY, b.outD, P.bronzeBright, MAT_BRASS);
    }
    const sign = b.face === 'rear' ? -1 : 1;
    const outerVox = b.plane + sign * b.outD;
    const pinZ = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
    clothSpecs.push({
      kind: 'banner',
      pos: [b.u + 0.5, rodY + 0.5 - banHalfH, pinZ],
      rotation: [0, r4(b.rotY), 0],
      size: [banW, banH],
      tint: b.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: b.phase,
    });
  }
}

function buildBarbicanInteriorAndWinch(g, P) {
  // Floor 1 Bridging Watch & Winch Deck (y = 81..82)
  clampBox(g, 21, 81, 21, 159, 81, 107, P.timberDark, MAT_TIMBER);
  clampBox(g, 21, FLOOR2_Y, 21, 159, FLOOR2_Y, 107, P.floorOakXZ, MAT_TIMBER);

  // Twin Solid Cut-Stone Staircases climbing from Floor 0 Guardrooms to Floor 1
  g.clearBox(38, 81, 36, 52, 83, 66);
  g.clearBox(128, 81, 36, 142, 83, 66);
  for (let step = 0; step < 31; step += 1) {
    const sy = 21 + step * 2;
    const sz = 98 - Math.floor(step * 1.9);
    clampBox(g, 39, sy - 1, sz - 2, 50, sy, sz, P.ashlarC, MAT_ASHLAR);
    clampBox(g, 130, sy - 1, sz - 2, 141, sy, sz, P.ashlarC, MAT_ASHLAR);
  }

  // Floor 0 East Bastion Halberd & Shield Weapon Rack
  clampBox(g, 148, 21, 46, 154, 34, 82, P.timberDark, MAT_TIMBER);
  for (let hz = 50; hz <= 78; hz += 7) {
    clampBox(g, 150, 35, hz, 151, 56, hz, P.timberMid, MAT_TIMBER);
    clampBox(g, 149, 53, hz - 1, 152, 58, hz + 1, P.ironMid, MAT_METAL);
  }

  // Floor 1 Portcullis Winch Timber Standards (South z = 92 holds separable kinetic drum; North z = 36 static)
  for (const wz of [36, 92]) {
    clampBox(g, 74, 83, wz - 4, 78, 98, wz + 4, P.timberDark, MAT_TIMBER);
    clampBox(g, 102, 83, wz - 4, 106, 98, wz + 4, P.timberDark, MAT_TIMBER);
  }
  // North static winch drum
  clampBox(g, 78, 90, 33, 102, 96, 39, P.ironDark, MAT_METAL);
  clampBox(g, 106, 88, 31, 108, 98, 41, P.ironMid, MAT_METAL);
}

function buildBattlementsAndCopperRoof(g, P, glassSpecs, clothSpecs) {
  // Triple-tier cantilevered stone machicolation corbels around perimeter
  for (let tier = 0; tier < 3; tier += 1) {
    const ya = 124 + tier * 2;
    const yb = ya + 1;
    const out = 2 + tier * 2;
    for (let i = 18; i <= 162; i += 8) {
      clampBox(g, i - 2, ya, 112, i + 2, yb, 112 + out, P.stoneTrim, MAT_ASHLAR);
      clampBox(g, i - 2, ya, 16 - out, i + 2, yb, 16, P.stoneTrim, MAT_ASHLAR);
    }
    for (let i = 18; i <= 110; i += 8) {
      clampBox(g, 16 - out, ya, i - 2, 16, yb, i + 2, P.stoneTrim, MAT_ASHLAR);
      clampBox(g, 164, ya, i - 2, 164 + out, yb, i + 2, P.stoneTrim, MAT_ASHLAR);
    }
  }

  // Twin Flanking Crenellated Granite Bastion Turrets (y = 130..150)
  for (const [tx0, tx1] of [[10, 56], [124, 170]]) {
    clampBox(g, tx0, 130, 10, tx1, 132, 118, P.flagXZ, MAT_STONE);
    for (let y = 133; y <= 150; y += 1) {
      const isMerlon = y >= 143;
      const isCap = y === 150;
      const col = isCap ? P.stoneTrim : P.ashlarAXY;
      for (let x = tx0; x <= tx1; x += 1) {
        if (!isMerlon || (x - tx0) % 14 < 8 || x <= tx0 + 6 || x >= tx1 - 6) {
          clampBox(g, x, y, 10, x, y, 13, col, MAT_ASHLAR);
          clampBox(g, x, y, 115, x, y, 118, col, MAT_ASHLAR);
        }
      }
      for (let z = 10; z <= 118; z += 1) {
        if (!isMerlon || (z - 10) % 14 < 8 || z <= 16 || z >= 112) {
          clampBox(g, tx0, y, z, tx0 + 3, y, z, col, MAT_ASHLAR);
          clampBox(g, tx1 - 3, y, z, tx1, y, z, col, MAT_ASHLAR);
        }
      }
    }
  }

  // Four Corner Iron-Caged Signal Lanterns (4-vox clear chambers -> 0 occlusion) & 2x2 Flagpoles with brass halyard rings!
  const penW = r4(14 * VS); // 0.875m
  const penH = r4(10 * VS); // 0.625m (multiple of 5 -> exact integer rings at ±4 vox)
  const turretCorners = [
    { x: 13, z: 13 },
    { x: 166, z: 13 },
    { x: 13, z: 114 },
    { x: 166, z: 114 },
  ];
  turretCorners.forEach((tc, idx) => {
    // Signal lantern with 1x1 central flame core and 4-vox clear chamber y = 154..157
    clampBox(g, tc.x - 2, 151, tc.z - 2, tc.x + 2, 153, tc.z + 2, P.ironDark, MAT_METAL);
    clampBox(g, tc.x, 154, tc.z, tc.x, 157, tc.z, P.flameCore, MAT_LAMP);
    clampBox(g, tc.x - 2, 158, tc.z - 2, tc.x + 2, 159, tc.z + 2, P.bronzeGold, MAT_BRASS);
    // 2x2 Flagpole shaft (tc.x..tc.x+1, tc.z..tc.z+1, y = 160..189) + bronze finial
    clampBox(g, tc.x, 160, tc.z, tc.x + 1, 189, tc.z + 1, P.ironMid, MAT_IRON);
    clampBox(g, tc.x, 190, tc.z, tc.x + 1, 193, tc.z + 1, P.bronzeBright, MAT_BRASS);

    // Lantern side glass strictly clear of 1x1 flame core & caps
    const glassZ = tc.z + 0.5 + (tc.z > CZ ? 1.6 : -1.6);
    glassSpecs.push({
      pos: [tc.x + 0.5, 156.0, glassZ],
      rot: [0, tc.z > CZ ? 0 : Math.PI, 0],
      size: [r4(2.4 * VS), r4(2.6 * VS)],
      tint: 0xffefc2,
      opacity: 0.42,
    });

    // Flagpole pennant (`kind: 'bunting'`, `pin: 'left'`, flying East +X) with 1x1x1 brass halyard rings at tc.x+2!
    const penCy = 180;
    for (const dy of [-4, 0, 4]) {
      clampBox(g, tc.x + 2, penCy + dy, tc.z, tc.x + 2, penCy + dy, tc.z, P.bronzeBright, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'bunting',
      pos: [tc.x + 3.05 + (penW * 0.5) / VS, penCy + 0.5, tc.z + 0.5],
      rotation: [0, 0, 0],
      size: [penW, penH],
      tint: idx % 2 === 0 ? PAL.bannerRed : PAL.bannerGold,
      pin: 'left',
      amplitude: 0.08,
      phase: r3(idx * 0.75 + 0.1),
    });
  });

  // Central Patinated Verdigris-Copper Hipped Watch-Hall Roof bridging Twin Bastions (y = 131..171)
  for (let step = 0; step <= 40; step += 1) {
    const ry = 131 + step;
    const rx0 = 50 + Math.floor(step * 0.55);
    const rx1 = 130 - Math.floor(step * 0.55);
    const rz0 = 10 + Math.floor(step * 1.25);
    const rz1 = 118 - Math.floor(step * 1.25);
    if (rx0 >= rx1 || rz0 >= rz1) break;
    const isEave = step <= 2;
    const isRibRow = step % 6 === 0;
    const roofCol = isEave ? P.bronzeGold : (isRibRow ? P.copperTrim : ((step % 4 === 0) ? P.copperDark : P.copperMid));
    const roofMat = isEave ? MAT_BRASS : MAT_TILE;
    clampBox(g, rx0, ry, rz0, rx1, ry, rz1, roofCol, roofMat);
    // Standing copper seams every 10 vox along X
    if (!isEave && rx1 - rx0 > 6) {
      for (let sx = rx0 + 4; sx <= rx1 - 4; sx += 10) {
        clampBox(g, sx, ry, rz0, sx, ry, rz0 + 1, P.copperDark, MAT_TILE);
        clampBox(g, sx, ry, rz1 - 1, sx, ry, rz1, P.copperDark, MAT_TILE);
      }
    }
  }
  // Gilded-bronze watch-hall roof ridge cresting & twin finials
  clampBox(g, 72, 171, CZ - 2, 108, 174, CZ + 2, P.bronzeGold, MAT_BRASS);
  for (const fx of [74, 106]) {
    clampBox(g, fx - 1, 175, CZ - 1, fx + 1, 179, CZ + 1, P.bronzeBright, MAT_BRASS);
  }
}

// Separable canonical-material kinetic subgrid for 2F portcullis winch drum
function buildWinchDrumGrid(P) {
  // Spans X between timber standards x = 79..101 (23 vox), plus crank wheel on East side x = 106..108 -> 30 vox
  const sg = new VoxelCraftGrid(30, 10, 10, { voxelSizeMeters: VS });
  sg.box(0, 4, 4, 27, 5, 5, P.ironDark, MAT_METAL); // iron axle
  sg.box(1, 2, 2, 22, 7, 7, P.timberMid, MAT_TIMBER); // oak drum core
  sg.box(1, 2, 2, 3, 7, 7, P.ironMid, MAT_METAL); // left iron collar
  sg.box(20, 2, 2, 22, 7, 7, P.ironMid, MAT_METAL); // right iron collar
  sg.box(9, 1, 1, 14, 8, 8, P.bronzeGold, MAT_BRASS); // central brass gear ring
  // East spoked hoisting wheel
  sg.box(26, 0, 4, 28, 9, 5, P.ironMid, MAT_METAL);
  sg.box(26, 4, 0, 28, 5, 9, P.ironMid, MAT_METAL);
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
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndPlinth(g, P);
  buildGatehouseWallsArchesAndHearth(g, P, glassSpecs, clothSpecs);
  buildBarbicanInteriorAndWinch(g, P);
  buildBattlementsAndCopperRoof(g, P, glassSpecs, clothSpecs);

  g.pruneFloatingVoxels({ policy: 'ground' });
  effectiveCtx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([lx(gs.pos[0]), ly(gs.pos[1]), lz(gs.pos[2])]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
        opacity: gs.opacity,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        kind: cs.kind,
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze([...cs.rotation]),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Single-shift root buffers & bounds by ORIGIN_Y (-GRADE * VS)
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) pos[i] += ORIGIN_Y;
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: r4(buf.bounds.min.y + ORIGIN_Y), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: r4(buf.bounds.max.y + ORIGIN_Y), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: r4(h.bounds.min.y + ORIGIN_Y), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;

  // Attach separable kinetic winch drum child group
  const kWinch = buildKineticSubmesh(WINCH_DRUM_NODE, buildWinchDrumGrid(P), [79, 88, 87], [CX, 93, 92], occ, lodLevel, effectiveCtx);
  if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
  h.object3D.children.push(kWinch.node);
  h.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of this.children || []) {
      if (ch?.name === name) return ch;
    }
    return null;
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: kWinch.pivotWorld }),
  ]);

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = resolvedKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.paletteAccentHex = shadeColorHex(PAL.copperMid, 1.0);
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.3125, 12.1875, 7.0625], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [{ roomId: 'central_barbican_carriageway', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 4, hz: 2.8, floorY: 0, ceiling: 3.6 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'central_barbican_carriageway' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'central_barbican_carriageway', floorId: 0, kind: 'hall', x: -1.8225, z: 0, hx: 2.1775, hz: 2.8, floorY: 0, ceiling: 3.6 },
        { roomId: 'central_barbican_carriageway_alcove', floorId: 0, floorY: 0, ceiling: 3.6, kind: 'alcove', x: 2.3025, z: 0, hx: 1.6975, hz: 2.8 },
      ],
      connectors: [{ id: 'door_alt_central_barbican_carriageway_alcove', kind: 'doorway', from: 'central_barbican_carriageway', to: 'central_barbican_carriageway_alcove', points: [[-0.516, 0, 0], [1.284, 0, 0]] }],
      targets: [{ id: 'primary_focus', kind: 'room', at: [-1.8225, 0, 0] }, { id: 'central_barbican_carriageway_alcove_target', kind: 'room', at: [2.3025, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'central_barbican_carriageway' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    handle.roomKit = roomKit;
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
  buildVisual,
});
