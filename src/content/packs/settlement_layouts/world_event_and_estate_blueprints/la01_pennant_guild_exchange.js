/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_pennant_guild_exchange.js
 * Unified Single Gold Version (Batch L2-Arch #38) — Pennant Guild Exchange:
 * `c9_blp_pennant_guild_exchange` (锦旗行会交易所 / Pennant Guild Exchange).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `fabric`, `forged_metal`, `iron`, `brass`,
 *   `emissive_lamp`).
 * - Preserves slope-ready `GRADE = 14` (`ORIGIN_Y = -0.875m`) grounded cut-stone foundation plinth,
 *   separated West/Center pedestrian steps + dividing bollard curb + East sloped freight cart ramp
 *   with oak/iron cleats, vaulted stone bargaining loggia (`steppedPier` + `archRing`) with deeply
 *   recessed contract-sealing counters, brass balance scale, sealing-wax alcove, set-back East
 *   bonded cargo depot annex with 2F cantilevered hoist beam, rear firebrick chimney, and 4-way
 *   glazed mansard clerestory cupola with brass spire.
 * - Even-aligned 24-tread walkable interior staircase (`rise = 2, run = 3, width = 20`) preserved in
 *   both LOD0 and LOD1 with unobstructed main portal (`1.9375m x 2.8125m`).
 * - Zero occluded glass (`0/21` panes, `+0.5` voxel-center offset inside cleared reveals), zero
 *   floating/dropped/shifted/declipped cloth (`6` bunting pennants on brass-collared projecting
 *   flagstaffs & cupola spire, `0.00` pin gap, RGB `<= 0xf0`), reconciled 7-socket union (`la01 + p4b`),
 *   `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, strand, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_pennant_guild_exchange';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS); // -0.875m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const PLAN_BOUNDS = Object.freeze([20, 186, 24, 146]);
const [PLAN_A, PLAN_B, PLAN_C, PLAN_D] = PLAN_BOUNDS;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 103
const PLATE_Y = 114;
const TREADS = 24;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 20;
const FLOOR2 = GRADE + TREADS * STAIR_RISE - 1; // 61 (standing surface y = 62 -> +3.0m)
const STORY_M = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.0m

// Nominal occupied center for static exports: X = 15..240 (cx = 128), Z = 12..169 (cz = 91)
const NOMINAL_CX = 128;
const NOMINAL_CZ = 91;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (gx, cx = NOMINAL_CX) => r4((gx - cx) * VS);
const toWorldY = (gy) => r4((gy - GRADE) * VS);
const toWorldZ = (gz, cz = NOMINAL_CZ) => r4((gz - cz) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.125,
  depthM: 9.875,
  storeyHeightsM: Object.freeze([STORY_M, r4((PLATE_Y - FLOOR2 - 1) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'vaulted_bargaining_loggia_and_freight_ramp_facade',
      planeCoordM: 4.9375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 14.125,
      flushFace: false,
      cornerType: 'cut_stone_quoin_and_depot_setback',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'treasury_buttressed_assay_alley_facade',
      planeCoordM: -4.9375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 14.125,
      flushFace: false,
      cornerType: 'cut_stone_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'treasury_vault_high_window_facade',
      planeCoordM: -7.0625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.875,
      flushFace: false,
      cornerType: 'cut_stone_quoin',
    }),
    Object.freeze({
      side: 'right',
      kind: 'bonded_cargo_depot_annex_facade',
      planeCoordM: 7.0625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.875,
      flushFace: false,
      cornerType: 'cut_stone_quoin',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_guild_exchange_entry',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(31 * VS),
      clearHeightM: r4(45 * VS),
      localPos: Object.freeze([toWorldX(PLAN_MID + 0.5), 0, toWorldZ(PLAN_D)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-7.0625, -4.9375]),
    Object.freeze([7.0625, -4.9375]),
    Object.freeze([7.0625, 4.9375]),
    Object.freeze([-7.0625, 4.9375]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'cut_stone_plinth_weathered' }),
    Object.freeze({ zone: 'dado', materialKey: MAT_ASHLAR, surfaceKit: 'coursed_limestone_ashlar' }),
    Object.freeze({ zone: 'upper_wall', materialKey: MAT_PLASTER, surfaceKit: 'dressed_guild_limestone_plaster' }),
    Object.freeze({ zone: 'frame', materialKey: MAT_TIMBER, surfaceKit: 'seasoned_oak_guild_joinery' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'greyharbor_blue_slate_courses' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_portal_lantern', kind: 'wall_lantern', side: 'front', localPos: Object.freeze([toWorldX(PLAN_MID + 20), toWorldY(GRADE + 27), toWorldZ(PLAN_D + 5)]) }),
    Object.freeze({ id: 'fix_loggia_lantern', kind: 'wall_lantern', side: 'front', localPos: Object.freeze([toWorldX(53), toWorldY(GRADE + 24), toWorldZ(PLAN_D + 4)]) }),
    Object.freeze({ id: 'fix_depot_hoist', kind: 'cargo_hoist', side: 'front', localPos: Object.freeze([toWorldX(208), toWorldY(88), toWorldZ(133)]) }),
    Object.freeze({ id: 'fix_cupola_spire', kind: 'flagstaff_spire', side: 'roof', localPos: Object.freeze([toWorldX(PLAN_MID), toWorldY(215), toWorldZ(85)]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'greyharbor_freeport',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  entryId,
  isW01: true,
  isHouse: true,
  plan: PLAN_BOUNDS,
  grade: GRADE,
  plate: PLATE_Y,
  treads: TREADS,
  origin: Object.freeze([15, 12]),
  span: Object.freeze([226, 223, 158]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorW: 31 / 16,
  doorH: 45 / 16,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, STORY_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_hall',
      name: '一层议价交易大厅与封印柜台',
      floor: 0,
      floorY: 0,
      ceilingM: r4((FLOOR2 - 2 - GRADE) * VS),
      kind: 'festival_or_renewal_hall_1f',
    }),
    Object.freeze({
      id: 'upper_loft',
      name: '二层行会契约阁楼与司库账房',
      floor: 1,
      floorY: STORY_M,
      ceilingM: r4((PLATE_Y - FLOOR2 - 1) * VS),
      kind: 'festival_or_renewal_loft_2f',
    }),
  ]),
  doorClearanceMeters: Object.freeze({ width: 31 / 16, height: 45 / 16 }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: PLAN_MID,
    cellY: GRADE,
    cellZ: PLAN_D,
    widthCells: 31,
    heightCells: 45,
  }),
  storyHeightsMeters: Object.freeze([STORY_M, r4((PLATE_Y - FLOOR2 - 1) * VS)]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 9) * VS),
    r4((PLAN_D - PLAN_C - 9) * VS),
  ]),
});

// Reconciled 7-socket union (`la01` 2 sockets + `p4b` 5 sockets)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_guild_exchange_entry',
    role: 'enter_pennant_guild_exchange',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PLAN_D + 22) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PLAN_D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PLAN_D + 26) }) }),
  }),
  Object.freeze({
    id: 'sock_guild_exchange_counter',
    role: 'trade_guild_contracts',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(39), y: 0, z: toWorldZ(PLAN_D + 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(39), y: 0, z: toWorldZ(PLAN_D + 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(39), y: 0, z: toWorldZ(PLAN_D + 16) }) }),
  }),
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PLAN_D + 20) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PLAN_D + 4) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PLAN_D + 20) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4831, y: 0, z: 0.0094 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.4831, y: 0, z: -0.7406 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4831, y: 0, z: 0.0094 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.4831, y: 0, z: 1.1944 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.4831, y: 0, z: 0.4444 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.4831, y: 0, z: 1.1944 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_ledger_lectern_text',
    kind: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0594, y: 0.85, z: -0.0406 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0594, y: 0.85, z: -0.7406 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0594, y: 0.85, z: -0.0406 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([14.125, 9.875]),
  heightM: 13.9375,
  interactionSockets,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'guild_exchange_main_door',
      kind: 'door',
      socket: 'sock_guild_exchange_entry',
      at: Object.freeze([toWorldX(PLAN_MID), 0, toWorldZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'guild_exchange_trade_station',
      kind: 'station',
      domain: 'trade',
      socket: 'sock_guild_exchange_counter',
      at: Object.freeze([toWorldX(39), 0, toWorldZ(PLAN_D + 4)]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([toWorldX(PLAN_MID), 0, toWorldZ(PLAN_D + 4)]),
    }),
    Object.freeze({
      id: 'primary_work_station',
      kind: 'station',
      socket: 'sock_primary_work_station',
      at: Object.freeze([-1.4831, 0, -0.7406]),
      domain: 'scribing',
    }),
    Object.freeze({
      id: 'service_counter',
      kind: 'counter',
      socket: 'sock_service_counter',
      at: Object.freeze([1.4831, 0, 0.4444]),
    }),
    Object.freeze({
      id: 'ledger_lectern_text',
      kind: 'text',
      socket: 'sock_ledger_lectern_text',
      at: Object.freeze([1.0594, 0.85, -0.7406]),
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.4, 0]),
    }),
  ]),
});

// Orthogonal quantized painters (6x12 / 8x16 + step=2 micro-grain for rich texture & clean GLB)
function orthoPaint(kind, hex, plane, opts = {}) {
  const step = opts.step ?? 2;
  const qNorm = opts.quantizeNormal ?? 4;
  const fn = paint(kind, hex, { plane, ...opts });
  return (x, y, z) => {
    const qx = plane === 'zy' ? Math.floor(x / qNorm) * qNorm : Math.floor(x / step) * step;
    const qy = plane === 'xz' ? Math.floor(y / qNorm) * qNorm : Math.floor(y / step) * step;
    const qz = plane === 'xy' ? Math.floor(z / qNorm) * qNorm : Math.floor(z / step) * step;
    return fn(qx, qy, qz);
  };
}

function makePalette() {
  const wallXYBase = orthoPaint('plaster', 0xd8cfc0, 'xy', { variance: 0.06, step: 2 });
  const wallZYBase = orthoPaint('plaster', 0xd8cfc0, 'zy', { variance: 0.06, step: 2 });
  const wallAltXYBase = orthoPaint('plaster', 0xc6bcab, 'xy', { variance: 0.06, step: 2 });
  const wallAltZYBase = orthoPaint('plaster', 0xc6bcab, 'zy', { variance: 0.06, step: 2 });

  const weatherWall = (fn) => (x, y, z) => {
    const col = fn(x, y, z);
    if (y >= PLATE_Y - 8) {
      const t = Math.min(1, (y - (PLATE_Y - 8)) / 8);
      return shadeColorHex(col, 1 - 0.1 * t);
    }
    if (y <= GRADE + 20) {
      const t = Math.max(0, 1 - (y - GRADE) / 20);
      return shadeColorHex(col, 1 - 0.08 * t);
    }
    return col;
  };

  return {
    plinthXZ: orthoPaint('ashlar', 0x57544f, 'xz', { blockW: 12, blockD: 12, step: 2 }),
    plinthXY: orthoPaint('ashlar', 0x57544f, 'xy', { courseH: 6, blockW: 14, step: 2 }),
    plinthZY: orthoPaint('ashlar', 0x57544f, 'zy', { courseH: 6, blockW: 14, step: 2 }),
    wainscotXY: orthoPaint('ashlar', 0x7c756a, 'xy', { courseH: 6, blockW: 14, step: 2 }),
    wainscotZY: orthoPaint('ashlar', 0x7c756a, 'zy', { courseH: 6, blockW: 14, step: 2 }),
    wainscotFlat: 0x7c756a,
    quoinXY: orthoPaint('ashlar', 0x9a9182, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    quoinZY: orthoPaint('ashlar', 0x9a9182, 'zy', { courseH: 6, blockW: 12, step: 2 }),
    quoinFlat: 0x9a9182,
    trimXY: orthoPaint('ashlar', 0xd9ceb9, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    trimZY: orthoPaint('ashlar', 0xd9ceb9, 'zy', { courseH: 6, blockW: 12, step: 2 }),
    trimFlat: 0xd9ceb9,
    wallXY: weatherWall(wallXYBase),
    wallZY: weatherWall(wallZYBase),
    wallAltXY: weatherWall(wallAltXYBase),
    wallAltZY: weatherWall(wallAltZYBase),
    timberXY: orthoPaint('timber', 0x523724, 'xy', { step: 2 }),
    timberZY: orthoPaint('timber', 0x523724, 'zy', { step: 2 }),
    timberFlat: 0x523724,
    timberDarkFlat: 0x3b2618,
    plankXZ: orthoPaint('timber', 0x8a6140, 'xz', { step: 2 }),
    plankXY: orthoPaint('timber', 0x8a6140, 'xy', { step: 2 }),
    plankZY: orthoPaint('timber', 0x8a6140, 'zy', { step: 2 }),
    floor1: orthoPaint('timber', 0x7d5739, 'xz', { step: 4 }),
    floor2: orthoPaint('timber', 0x8c6443, 'xz', { step: 4 }),
    roofMain: orthoPaint('tile', 0x2f4763, 'xz', { courseH: 4, blockW: 8, step: 2 }),
    roofDark: orthoPaint('tile', 0x23364d, 'xz', { courseH: 4, blockW: 8, step: 2 }),
    roofAlt: orthoPaint('tile', 0x3c5673, 'xz', { courseH: 4, blockW: 8, step: 2 }),
    shutterXY: orthoPaint('timber', 0x2c4c5e, 'xy', { step: 2 }),
    shutterZY: orthoPaint('timber', 0x2c4c5e, 'zy', { step: 2 }),
    brickXY: orthoPaint('ashlar', 0x7f483b, 'xy', { courseH: 4, blockW: 8, step: 2 }),
    brickZY: orthoPaint('ashlar', 0x7f483b, 'zy', { courseH: 4, blockW: 8, step: 2 }),
    cobbleXZ: orthoPaint('ashlar', 0x6d675e, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    cobbleWearXZ: orthoPaint('ashlar', 0x878074, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    iron: paint('metal', 0x3e4550, { variance: 0.05 }),
    ironFlat: 0x3e4550,
    brass: paint('metal', 0xd4a446, { variance: 0.05 }),
    brassFlat: 0xd4a446,
    waxRed: paint('silk', 0xa82830, { variance: 0.05 }),
    lampHex: 0xffd27a,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, colFn, mat);
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(ax, ay, az, bx, by, bz);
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

function sculptHipRoof(g, { x0, x1, z0, z1, plate, rise, kick = 3, over = 5, coverMain, coverDark, wallXY, wallZY }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const at = (x, z) => {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = Math.max(u, v);
    return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4));
  };
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        const isSide = Math.min(x - x0, x1 - x) < Math.min(z - z0, z1 - z);
        const wFn = isSide ? wallZY : wallXY;
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, wFn(x, y, z), MAT_PLASTER);
        }
      }
      const cFn = Math.floor(h / 4) % 2 === 0 ? coverMain : coverDark;
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, cFn(x, y, z), MAT_TILE);
      }
    }
  }
}

// Recessed through-wall window with exterior mullions at d = 0..1 & glass strictly in air at d = -3.0
function carveOpenWindow(g, face, plane, uCenter, wy, halfU, height, m, panes, opts = {}) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const trimFn = side ? m.trimZY : m.trimXY;
  const quoinFn = side ? m.quoinZY : m.quoinXY;
  const shutterFn = side ? m.shutterZY : m.shutterXY;
  const mullionCol = opts.ironGrille ? m.iron : (side ? m.timberZY : m.timberXY);
  const mullionMat = opts.ironGrille ? MAT_METAL : MAT_TIMBER;

  // 1. Frame sill, jambs, shutters & arched hood FIRST
  wf(uCenter - halfU - 3, wy - 2, -2, uCenter + halfU + 3, wy - 1, 3, trimFn, MAT_ASHLAR);
  for (const s of [-1, 1]) {
    const ju = uCenter + s * (halfU + 1);
    wf(ju, wy, -1, ju, wy + height, 2, quoinFn, MAT_ASHLAR);
    if (opts.shutters !== false) {
      const su0 = Math.min(uCenter + s * (halfU + 2), uCenter + s * (halfU + 4));
      const su1 = Math.max(uCenter + s * (halfU + 2), uCenter + s * (halfU + 4));
      wf(su0, wy, 1, su1, wy + height - 1, 2, shutterFn, MAT_TIMBER);
    }
  }
  for (let du = -halfU; du <= halfU; du += 1) {
    const arch = Math.round((du * du) / Math.max(4, halfU * 1.9));
    const topY = wy + height - arch;
    wf(uCenter + du, topY + 1, 0, uCenter + du, topY + 2, 3, trimFn, MAT_ASHLAR);
  }

  // 2. Carve unobstructed reveal cavity strictly AFTER outer frame (d = -6..+2)
  for (let du = -halfU; du <= halfU; du += 1) {
    const arch = Math.round((du * du) / Math.max(4, halfU * 1.9));
    const topY = wy + height - arch;
    const p0 = side ? [plane + sign * -6, wy, uCenter + du] : [uCenter + du, wy, plane + sign * -6];
    const p1 = side ? [plane + sign * 2, topY, uCenter + du] : [uCenter + du, topY, plane + sign * 2];
    clearRegion(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
  }

  // 3. Exterior mullions at d = 0..1 (strictly separated from glass at d = -3.0)
  const midArchTop = wy + height;
  wf(uCenter, wy, 0, uCenter, midArchTop, 0, mullionCol, mullionMat);
  const barY = wy + Math.floor(height * 0.52);
  wf(uCenter - halfU, barY, 0, uCenter + halfU, barY, 0, mullionCol, mullionMat);

  // 4. Register translucent glass pane cleanly inside empty air reveal at d = -3.0 with +0.5 center offset
  const rectH = height - Math.round((halfU * halfU) / Math.max(4, halfU * 1.9)) - 1;
  const gx = side ? plane + 0.5 + sign * -3.0 : uCenter + 0.5;
  const gz = side ? uCenter + 0.5 : plane + 0.5 + sign * -3.0;
  const rotY = face === 'front' ? 0 : (face === 'rear' ? Math.PI : (face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
  panes.push({
    gx,
    gy: wy + rectH * 0.5 + 0.5,
    gz,
    rot: [0, r4(rotY), 0],
    size: [r3((halfU * 2 - 1) * VS), r3(Math.max(4, rectH - 1) * VS)],
    tint: opts.tint ?? 0xd8eff7,
  });
}

function stampBarredVaultHighWindow(stamp, g, face, plane, { center, y0, halfU = 5, height = 16, shuttered = false }, m, isDistant = false) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const quoinFn = side ? m.quoinZY : m.quoinXY;
  const trimFn = side ? m.trimZY : m.trimXY;
  const backFn = shuttered ? (side ? m.shutterZY : m.shutterXY) : m.timberDarkFlat;

  if (side) {
    clearRegion(g, plane - sign * 2, y0, center - halfU, plane + sign * 2, y0 + height, center + halfU);
  } else {
    clearRegion(g, center - halfU, y0, plane - sign * 2, center + halfU, y0 + height, plane + sign * 2);
  }
  stamp(center - halfU, y0, -4, center + halfU, y0 + height, -3, backFn, MAT_TIMBER);

  if (!isDistant) {
    for (let u = center - halfU + 2; u <= center + halfU - 2; u += 3) {
      stamp(u, y0 + 1, -1, u, y0 + height - 1, -1, m.iron, MAT_METAL);
    }
    const midY = y0 + Math.floor(height * 0.5);
    stamp(center - halfU, midY, -2, center + halfU, midY, -1, m.iron, MAT_METAL);
  }

  stamp(center - halfU - 2, y0, -1, center - halfU - 1, y0 + height, 2, quoinFn, MAT_ASHLAR);
  stamp(center + halfU + 1, y0, -1, center + halfU + 2, y0 + height, 2, quoinFn, MAT_ASHLAR);
  stamp(center - halfU - 3, y0 - 2, -1, center + halfU + 3, y0 - 1, 3, trimFn, MAT_ASHLAR);
  stamp(center - halfU - 3, y0 + height + 1, 0, center + halfU + 3, y0 + height + 2, 4, trimFn, MAT_ASHLAR);
  stamp(center - 1, y0 + height + 1, 1, center + 1, y0 + height + 3, 4, quoinFn, MAT_ASHLAR);
}

function stampRainDownspout(stamp, u, grade, plate, m) {
  stamp(u - 2, plate - 9, 1, u + 2, plate - 5, 4, m.iron, MAT_IRON);
  stamp(u - 1, grade + 3, 1, u + 1, plate - 10, 2, m.iron, MAT_IRON);
  for (let cy = grade + 14; cy <= plate - 16; cy += 18) {
    stamp(u - 2, cy, 0, u + 2, cy + 1, 3, m.brass, MAT_BRASS);
  }
  stamp(u - 3, grade, 1, u + 3, grade + 3, 4, m.quoinFlat, MAT_ASHLAR);
}

function stampWallLanternZ(g, x, y, zWall, side, m) {
  const zArm = zWall + side * 3;
  fillBox(g, x, y + 4, Math.min(zWall + side, zArm), x, y + 5, Math.max(zWall + side, zArm), m.iron, MAT_IRON);
  strand(g, [[x, y + 7, zWall + side], [x, y + 5, zArm]], m.iron, 0, MAT_IRON);
  fillBox(g, x - 1, y + 3, zArm - 1, x + 1, y + 3, zArm + 1, m.brass, MAT_BRASS);
  fillBox(g, x - 1, y, zArm - 1, x + 1, y + 2, zArm + 1, m.lampHex, MAT_LAMP);
  fillBox(g, x - 1, y - 1, zArm - 1, x + 1, y - 1, zArm + 1, m.iron, MAT_IRON);
}

function computeOccupiedBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : (ctx || {});
  const lod = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0;
  const isDistant = lod >= 1;

  const g = new VoxelCraftGrid(248, 232, 184, { voxelSizeMeters: VS });
  const m = makePalette();

  const [a, b, c, d] = PLAN_BOUNDS; // [20, 186, 24, 146]
  const mid = PLAN_MID; // 103
  const plate = PLATE_Y; // 114
  const treads = TREADS; // 24
  const stairRise = STAIR_RISE; // 2
  const stairRun = STAIR_RUN; // 3
  const stairWidth = STAIR_WIDTH; // 20
  const floor = FLOOR2; // 61
  const storyM = STORY_M; // 3.0m
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58
  const rise = 34;
  const over = 5;
  const panes = [];

  // ==========================================================================
  // 1. Stepped Grounded Foundation Plinth & Separated Pedestrian / Cart Zones
  // ==========================================================================
  fillBox(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinthXZ, MAT_STONE);
  fillBox(g, a - 4, 0, c - 4, b + 4, GRADE - 1, c - 2, m.plinthXY, MAT_STONE);
  fillBox(g, a - 4, 0, d + 2, b + 4, GRADE - 1, d + 4, m.plinthXY, MAT_STONE);
  fillBox(g, a - 4, 0, c - 4, a - 2, GRADE - 1, d + 4, m.plinthZY, MAT_STONE);
  fillBox(g, b + 2, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinthZY, MAT_STONE);
  clearRegion(g, a + 10, 4, c + 10, b - 10, GRADE - 4, d - 10);

  // West & Center Pedestrian Forecourt Terrace & Broad Cut-Stone Steps
  fillBox(g, 22, 0, d + 1, 124, GRADE - 1, d + 17, m.cobbleWearXZ, MAT_ASHLAR);
  clearRegion(g, 30, 4, d + 5, 116, GRADE - 4, d + 13);
  fillBox(g, 34, 0, d + 18, 122, GRADE - 3, d + 19, m.trimXY, MAT_ASHLAR);
  fillBox(g, 36, 0, d + 20, 120, GRADE - 6, d + 21, m.quoinXY, MAT_ASHLAR);
  fillBox(g, 38, 0, d + 22, 118, GRADE - 9, d + 23, m.plinthXY, MAT_STONE);

  // Pedestrian / Freight Dividing Stone Curb & Iron-Ring Wheel-Guard Bollard
  fillBox(g, 125, 0, d + 1, 129, GRADE + 7, d + 19, m.quoinZY, MAT_ASHLAR);
  fillBox(g, 124, GRADE + 7, d + 1, 130, GRADE + 8, d + 18, m.trimFlat, MAT_ASHLAR);
  fillBox(g, 124, GRADE, d + 18, 130, GRADE + 14, d + 22, m.quoinXY, MAT_ASHLAR);
  fillBox(g, 125, GRADE + 15, d + 19, 129, GRADE + 16, d + 21, m.iron, MAT_IRON);

  // East Set-Back Bonded Cargo Depot Plinth
  const dx1 = 236;
  const dz0 = 52;
  const dz1 = 122;
  fillBox(g, b + 1, 0, dz0 - 3, dx1 + 3, GRADE - 1, dz1 + 3, m.plinthXZ, MAT_STONE);
  clearRegion(g, b + 8, 4, dz0 + 6, dx1 - 8, GRADE - 4, dz1 - 6);

  // Sloped Freight Handcart & Wagon Ramp
  fillBox(g, b + 1, 0, dz1 + 1, 193, GRADE - 1, d + 4, m.cobbleXZ, MAT_STONE);
  for (let rz = d + 17; rz >= dz1 + 1; rz -= 1) {
    const t = Math.max(0, Math.min(1, (d + 17 - rz) / Math.max(1, d + 17 - (dz1 + 1))));
    const topY = Math.round(6 + t * (GRADE + 2 - 6));
    const rx0 = 193;
    const rx1 = 221;
    fillBox(g, rx0, 0, rz, rx1, topY, rz, m.cobbleXZ, MAT_STONE);
    fillBox(g, rx0 - 2, 0, rz, rx0 - 1, topY + 4, rz, m.quoinZY, MAT_ASHLAR);
    fillBox(g, rx1 + 1, 0, rz, rx1 + 2, topY + 4, rz, m.quoinZY, MAT_ASHLAR);
    if ((d + 17 - rz) % 5 === 0 && rz <= d + 15) {
      const isIronCleat = (d + 17 - rz) % 10 === 0;
      fillBox(g, rx0 + 1, topY + 1, rz, rx1 - 1, topY + 1, rz, isIronCleat ? m.iron : m.timberDarkFlat, isIronCleat ? MAT_IRON : MAT_TIMBER);
    }
  }
  fillBox(g, 190, 0, d + 15, 194, GRADE + 6, d + 18, m.trimFlat, MAT_ASHLAR);
  fillBox(g, 220, 0, d + 15, 224, GRADE + 6, d + 18, m.trimFlat, MAT_ASHLAR);
  fillBox(g, 220, 0, dz1 + 1, 224, GRADE + 10, dz1 + 5, m.trimFlat, MAT_ASHLAR);

  // Rear Back-Alley Assay Verification Stoop Plinth
  fillBox(g, 106, 0, c - 10, 131, GRADE + 1, c - 1, m.quoinXY, MAT_ASHLAR);
  fillBox(g, 109, 0, c - 12, 128, GRADE - 3, c - 11, m.plinthXY, MAT_STONE);

  // 1F walkable interior oak floor slab
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1, MAT_TIMBER);

  // ==========================================================================
  // 2. Main Exchange 5-Cell Cut-Stone Shell, 2F Floor Slab & Walkable Staircase
  // ==========================================================================
  const buildWallXY = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 15, z1, m.wainscotXY, MAT_ASHLAR);
    fillBox(g, x0, GRADE + 16, z0, x1, plate, z1, m.wallXY, MAT_PLASTER);
  };
  const buildWallZY = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 15, z1, m.wainscotZY, MAT_ASHLAR);
    fillBox(g, x0, GRADE + 16, z0, x1, plate, z1, m.wallZY, MAT_PLASTER);
  };
  buildWallXY(a, c, b, c + 4);
  buildWallXY(a, d - 4, b, d);
  buildWallZY(a, c, a + 4, d);
  buildWallZY(b - 4, c, b, d);

  // Alternating dressed corner quoins
  for (const [qx, qz] of [
    [a, c],
    [b - 4, c],
    [a, d - 4],
    [b - 4, d - 4],
  ]) {
    fillBox(g, qx - 2, GRADE, qz - 2, qx + 6, plate - 3, qz + 6, m.quoinXY, MAT_ASHLAR);
  }

  fillBox(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2, MAT_TIMBER);

  // Walkable 24-tread even-aligned straight staircase along West interior (built in BOTH LOD0 and LOD1!)
  const sx = a + 8; // 28..47
  const sz = 128;
  const stairEndZ = sz - treads * stairRun; // 56
  const stairs = { x: sx, z: sz, width: stairWidth, treads, rise: stairRise, run: stairRun };

  clearRegion(g, sx, GRADE, stairEndZ + 1, sx + stairWidth - 1, plate - 4, sz + 6);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const z1 = sz - i * stairRun;
    const z0 = z1 - stairRun + 1;
    fillBox(g, sx, GRADE, z0, sx + stairWidth - 1, ty, z1, m.plankXZ, MAT_TIMBER);
    fillBox(g, sx, ty, z1, sx + stairWidth - 1, ty, z1, m.brass, MAT_BRASS);
  }
  fillBox(g, sx + stairWidth, floor + 1, stairEndZ + 1, sx + stairWidth, floor + 13, sz + 2, m.timberZY, MAT_TIMBER);
  fillBox(g, sx, floor + 1, sz + 1, sx + stairWidth, floor + 13, sz + 2, m.timberXY, MAT_TIMBER);

  const partX = mid + 28; // 131
  if (!isDistant) {
    fillBox(g, partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.wallAltZY, MAT_PLASTER);
    clearRegion(g, partX, GRADE, 68, partX + 2, GRADE + 36, 96);
    fillBox(g, partX, GRADE + 37, 67, partX + 2, GRADE + 39, 97, m.timberZY, MAT_TIMBER);
  }

  // ==========================================================================
  // 3. Four-Face Semantic Architectural Relief Frames (0 matte_voxel)
  // ==========================================================================
  const frontFace = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearFace = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftFace = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightFace = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  const stampCornices = (stamp, u0, u1, side) => {
    const wFn = side ? m.wainscotZY : m.wainscotXY;
    const qFn = side ? m.quoinZY : m.quoinXY;
    const tFn = side ? m.trimZY : m.trimXY;
    stamp(u0, GRADE, 0, u1, GRADE + 4, 2, wFn, MAT_ASHLAR);
    stamp(u0, GRADE + 15, 0, u1, GRADE + 16, 2, tFn, MAT_ASHLAR);
    stamp(u0, floor - 2, 0, u1, floor - 1, 2, qFn, MAT_ASHLAR);
    stamp(u0, floor, 0, u1, floor + 1, 3, tFn, MAT_ASHLAR);
    stamp(u0, plate - 6, 0, u1, plate - 5, 2, qFn, MAT_ASHLAR);
    stamp(u0, plate - 4, 0, u1, plate - 3, 3, tFn, MAT_ASHLAR);
  };
  stampCornices(frontFace, a + 2, b - 2, false);
  stampCornices(rearFace, a + 2, b - 2, false);
  stampCornices(leftFace, c + 2, d - 2, true);
  stampCornices(rightFace, c + 2, d - 2, true);

  for (const px of [83, 123, 153, 181]) {
    steppedPier(frontFace, { center: px, base: GRADE, spring: floor - 3, half: 2, stone: m.quoinXY, trim: m.trimXY });
  }
  for (const px of [25, 53, 83, 123, 153, 181]) {
    steppedPier(frontFace, { center: px, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoinXY, trim: m.trimXY });
  }
  for (const px of [25, 52, 79, 105, 132, 158, 181]) {
    steppedPier(rearFace, { center: px, base: GRADE, spring: floor - 3, half: 3, stone: m.quoinXY, trim: m.trimXY });
    steppedPier(rearFace, { center: px, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoinXY, trim: m.trimXY });
  }
  for (const pz of [29, 57, 85, 113, 141]) {
    steppedPier(leftFace, { center: pz, base: GRADE, spring: floor - 3, half: 3, stone: m.quoinZY, trim: m.trimZY });
    steppedPier(leftFace, { center: pz, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoinZY, trim: m.trimZY });
  }
  for (const pz of [29, 48, 126, 141]) {
    steppedPier(rightFace, { center: pz, base: GRADE, spring: floor - 3, half: 2, stone: m.quoinZY, trim: m.trimZY });
    steppedPier(rightFace, { center: pz, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoinZY, trim: m.trimZY });
  }
  for (const pz of [66, 87, 108]) {
    rightFace(pz - 3, 96, 0, pz + 3, plate - 4, 3, m.quoinZY, MAT_ASHLAR);
  }

  // ==========================================================================
  // 4. Hipped Slate Roof & 4-Way Glazed Mansard Clerestory Cupola + Spire Socket
  // ==========================================================================
  sculptHipRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    kick: 3,
    over,
    coverMain: m.roofMain,
    coverDark: m.roofDark,
    wallXY: m.wallXY,
    wallZY: m.wallZY,
  });

  const cupCz = 85;
  const cupX0 = mid - 34; // 69
  const cupX1 = mid + 34; // 137
  const cupZ0 = cupCz - 21; // 64
  const cupZ1 = cupCz + 21; // 106
  fillBox(g, cupX0, 140, cupZ0, cupX1, 175, cupZ1, m.quoinXY, MAT_ASHLAR);
  for (const cxP of [cupX0, cupX1 - 4]) {
    for (const czP of [cupZ0, cupZ1 - 4]) {
      fillBox(g, cxP - 1, 142, czP - 1, cxP + 5, 175, czP + 5, m.trimFlat, MAT_ASHLAR);
    }
  }
  // Clear full cupola interior strictly AFTER posts, then clear 4 window openings
  clearRegion(g, cupX0 + 5, 144, cupZ0 + 5, cupX1 - 5, 173, cupZ1 - 5);
  clearRegion(g, mid - 18, 150, cupZ0 - 2, mid + 18, 166, cupZ0 + 6);
  clearRegion(g, mid - 18, 150, cupZ1 - 6, mid + 18, 166, cupZ1 + 2);
  clearRegion(g, cupX0 - 2, 150, cupCz - 10, cupX0 + 6, 166, cupCz + 10);
  clearRegion(g, cupX1 - 6, 150, cupCz - 10, cupX1 + 2, 166, cupCz + 10);

  // Outer-face cupola mullions (d = 0..1 on exterior, leaving interior cavity air clean for glass!)
  for (const mx of [mid - 9, mid, mid + 9]) {
    fillBox(g, mx, 150, cupZ0, mx, 166, cupZ0 + 1, m.timberXY, MAT_TIMBER);
    fillBox(g, mx, 150, cupZ1 - 1, mx, 166, cupZ1, m.timberXY, MAT_TIMBER);
  }
  fillBox(g, mid - 18, 158, cupZ0, mid + 18, 158, cupZ0 + 1, m.timberXY, MAT_TIMBER);
  fillBox(g, mid - 18, 158, cupZ1 - 1, mid + 18, 158, cupZ1, m.timberXY, MAT_TIMBER);

  for (const mz of [cupCz - 5, cupCz + 5]) {
    fillBox(g, cupX0, 150, mz, cupX0 + 1, 166, mz, m.timberZY, MAT_TIMBER);
    fillBox(g, cupX1 - 1, 150, mz, cupX1, 166, mz, m.timberZY, MAT_TIMBER);
  }
  fillBox(g, cupX0, 158, cupCz - 10, cupX0 + 1, 158, cupCz + 10, m.timberZY, MAT_TIMBER);
  fillBox(g, cupX1 - 1, 158, cupCz - 10, cupX1, 158, cupCz + 10, m.timberZY, MAT_TIMBER);

  // Cupola glass panes strictly inside empty air cavity (3.5 vox behind exterior mullions!)
  panes.push(
    { gx: mid + 0.5, gy: 158.5, gz: cupZ1 - 3.5, rot: [0, 0, 0], size: [2.125, 0.875], tint: 0xdcf0f8 },
    { gx: mid + 0.5, gy: 158.5, gz: cupZ0 + 4.5, rot: [0, r4(Math.PI), 0], size: [2.125, 0.875], tint: 0xdcf0f8 },
    { gx: cupX0 + 4.5, gy: 158.5, gz: cupCz + 0.5, rot: [0, r4(-Math.PI * 0.5), 0], size: [1.125, 0.875], tint: 0xdcf0f8 },
    { gx: cupX1 - 3.5, gy: 158.5, gz: cupCz + 0.5, rot: [0, r4(Math.PI * 0.5), 0], size: [1.125, 0.875], tint: 0xdcf0f8 }
  );

  // Cupola pyramidal slate roof & brass spire with halyard rings for 0.00 pin gap
  for (let i = 0; i <= 17; i += 1) {
    fillBox(g, cupX0 - 3 + i * 2, 176 + i, cupZ0 - 3 + i, cupX1 + 3 - i * 2, 178 + i, cupZ1 + 3 - i, i % 2 === 0 ? m.roofMain : m.roofDark, MAT_TILE);
  }
  fillBox(g, mid - 5, 192, cupCz - 5, mid + 5, 195, cupCz + 5, m.trimFlat, MAT_ASHLAR);
  fillBox(g, mid - 3, 195, cupCz - 3, mid + 3, 198, cupCz + 3, m.iron, MAT_IRON);
  for (const [dxS, dzS] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) {
    strand(g, [[mid + dxS, 194, cupCz + dzS], [mid, 202, cupCz]], m.iron, 0, MAT_IRON);
  }
  fillBox(g, mid - 1, 198, cupCz - 1, mid + 1, 222, cupCz + 1, m.brass, MAT_BRASS);
  // Contrasting iron halyard rings extending 1 vox to mid+2 at pennant pin sample heights (y = 212, 215, 218)
  for (const ry of [212, 215, 218]) {
    fillBox(g, mid + 1, ry, cupCz - 1, mid + 2, ry, cupCz + 1, m.iron, MAT_IRON);
  }

  // ==========================================================================
  // 5. FRONT: Main Portal, Vaulted Bargaining Loggia & Contract-Sealing Counter
  // ==========================================================================
  archRing(frontFace, {
    center: mid,
    spring: GRADE + 28,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: m.quoinXY,
    joint: m.wainscotXY,
    key: m.trimXY,
  });
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 7);
  frontFace(mid - 20, doorTopY + 3, 0, mid + 20, doorTopY + 5, 6, m.trimXY, MAT_ASHLAR);
  frontFace(mid - 16, doorTopY + 1, 2, mid + 16, doorTopY + 2, 5, m.brass, MAT_BRASS);
  stampWallLanternZ(g, mid + doorHalf + 5, GRADE + 27, d + 2, 1, m);

  // West Wing 1F Open Cut-Stone Bargaining Loggia
  const loggiaPlane = d + 15; // 161
  const loggiaFace = semanticWallFrame(g, 'front', loggiaPlane, MAT_ASHLAR);
  fillBox(g, 23, GRADE, loggiaPlane - 3, 83, floor - 2, loggiaPlane, m.wallXY, MAT_PLASTER);
  fillBox(g, 23, GRADE, d + 1, 26, floor - 2, loggiaPlane, m.quoinZY, MAT_ASHLAR);
  clearRegion(g, 22, GRADE, d + 4, 27, GRADE + 30, d + 11);
  for (const lxPier of [25, 53, 81]) {
    steppedPier(loggiaFace, { center: lxPier, base: GRADE, spring: GRADE + 28, half: 2, stone: m.quoinXY, trim: m.trimXY });
    fillBox(g, lxPier - 2, GRADE + 28, d + 1, lxPier + 2, floor - 2, loggiaPlane, m.quoinXY, MAT_ASHLAR);
  }
  for (const archCx of [39, 67]) {
    clearRegion(g, archCx - 10, GRADE, loggiaPlane - 4, archCx + 10, GRADE + 28, loggiaPlane + 4);
    for (let dx = -10; dx <= 10; dx += 1) {
      const archH = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
      clearRegion(g, archCx + dx, GRADE + 28, loggiaPlane - 4, archCx + dx, GRADE + 28 + archH - 1, loggiaPlane + 4);
    }
    archRing(loggiaFace, {
      center: archCx,
      spring: GRADE + 28,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: m.quoinXY,
      joint: m.wainscotXY,
      key: m.trimXY,
    });
  }
  clearRegion(g, 27, GRADE, d + 1, 79, GRADE + 37, loggiaPlane - 4);
  fillBox(g, 22, floor - 2, d + 1, 83, floor, loggiaPlane + 2, m.trimFlat, MAT_ASHLAR);
  fillBox(g, 22, floor + 1, d + 1, 83, floor + 2, loggiaPlane + 1, m.roofAlt, MAT_TILE);
  fillBox(g, 23, floor + 3, loggiaPlane - 1, 82, floor + 10, loggiaPlane + 1, m.quoinXY, MAT_ASHLAR);
  for (let bx = 29; bx <= 75; bx += 8) {
    clearRegion(g, bx, floor + 5, loggiaPlane - 2, bx + 4, floor + 8, loggiaPlane + 2);
  }
  fillBox(g, 22, floor + 10, loggiaPlane - 2, 83, floor + 11, loggiaPlane + 2, m.trimFlat, MAT_ASHLAR);

  // Deep-Recessed Contract-Sealing Counter Windows
  for (const [cxCounter, hasScale] of [[39, true], [67, false]]) {
    clearRegion(g, cxCounter - 7, GRADE + 13, d - 3, cxCounter + 7, GRADE + 34, d + 2);
    frontFace(cxCounter - 7, GRADE + 13, -4, cxCounter + 7, GRADE + 34, -4, m.timberDarkFlat, MAT_TIMBER);
    frontFace(cxCounter - 9, GRADE + 10, -3, cxCounter + 9, GRADE + 12, 4, m.trimXY, MAT_ASHLAR);
    frontFace(cxCounter - 8, GRADE, 0, cxCounter + 8, GRADE + 9, 2, m.wainscotXY, MAT_ASHLAR);
    for (let gxBar = cxCounter - 5; gxBar <= cxCounter + 5; gxBar += 2) {
      frontFace(gxBar, GRADE + 20, 0, gxBar, GRADE + 33, 0, m.iron, MAT_METAL);
    }
    frontFace(cxCounter - 7, GRADE + 20, 0, cxCounter + 7, GRADE + 20, 1, m.iron, MAT_METAL);
    frontFace(cxCounter - 7, GRADE + 27, 0, cxCounter + 7, GRADE + 27, 1, m.iron, MAT_METAL);
    frontFace(cxCounter - 8, GRADE + 34, -1, cxCounter + 8, GRADE + 36, 2, m.quoinXY, MAT_ASHLAR);

    if (hasScale) {
      frontFace(cxCounter, GRADE + 13, 2, cxCounter, GRADE + 18, 2, m.brass, MAT_BRASS);
      frontFace(cxCounter - 3, GRADE + 17, 2, cxCounter + 3, GRADE + 17, 2, m.brass, MAT_BRASS);
      frontFace(cxCounter - 3, GRADE + 14, 2, cxCounter - 2, GRADE + 15, 3, m.brass, MAT_BRASS);
      frontFace(cxCounter + 2, GRADE + 14, 2, cxCounter + 3, GRADE + 15, 3, m.brass, MAT_BRASS);
    } else {
      frontFace(cxCounter - 3, GRADE + 13, 2, cxCounter - 1, GRADE + 15, 3, m.waxRed, MAT_FABRIC);
      frontFace(cxCounter + 1, GRADE + 13, 2, cxCounter + 3, GRADE + 16, 3, m.brass, MAT_BRASS);
    }
  }
  stampWallLanternZ(g, 53, GRADE + 24, d + 1, 1, m);

  // Front Real Glazed Windows (7 panes)
  const y1Win = GRADE + 17; // 31
  const y2Win = floor + 10; // 71
  carveOpenWindow(g, 'front', d, 138, y1Win, 6, 16, m, panes, { ironGrille: true });
  carveOpenWindow(g, 'front', d, 167, y1Win, 6, 16, m, panes, { ironGrille: true });
  for (const wx2 of [39, 68, 138, 167]) {
    carveOpenWindow(g, 'front', d, wx2, y2Win, 7, 17, m, panes);
  }
  carveOpenWindow(g, 'front', d, mid, y2Win, 8, 19, m, panes);

  // 4 Projecting Eave Flagstaffs with Carved Stone Corbel, Iron Braces & Brass Collars at t = -0.4, 0, +0.4
  const flagXs = [39, 71, 137, 169];
  for (const fx of flagXs) {
    frontFace(fx - 2, 97, 1, fx + 2, 100, 3, m.quoinXY, MAT_ASHLAR);
    frontFace(fx - 3, 101, 1, fx + 3, 105, 5, m.trimXY, MAT_ASHLAR);
    frontFace(fx - 2, 106, 1, fx + 2, 109, 6, m.iron, MAT_IRON);
    strand(g, [[fx, 113, d + 1], [fx, 108, d + 12]], m.iron, 0, MAT_IRON);
    fillBox(g, fx - 1, 106, d + 1, fx + 1, 108, d + 20, m.timberZY, MAT_TIMBER);
    // Brass suspension collars directly at pennant pin sample coordinates (gz = d + 10.5 -> d+4, d+10, d+17)
    for (const czCol of [d + 4, d + 10, d + 16]) {
      fillBox(g, fx - 1, 106, czCol, fx + 1, 108, czCol + 1, m.brass, MAT_BRASS);
    }
    fillBox(g, fx - 1, 106, d + 21, fx + 1, 108, d + 22, m.brass, MAT_BRASS);
  }

  // ==========================================================================
  // 6. EAST SIDE: Set-Back Bonded Cargo Depot Annex
  // ==========================================================================
  const depotPlate = 96;
  fillBox(g, b + 1, GRADE, dz0, dx1, GRADE + 14, dz1, m.wainscotZY, MAT_ASHLAR);
  fillBox(g, b + 1, GRADE + 15, dz0, dx1, depotPlate, dz1, m.wallAltZY, MAT_PLASTER);
  fillBox(g, b + 1, GRADE + 15, dz1 - 3, dx1, depotPlate, dz1, m.wallAltXY, MAT_PLASTER);
  fillBox(g, b + 1, GRADE + 15, dz0, dx1, depotPlate, dz0 + 3, m.wallAltXY, MAT_PLASTER);
  clearRegion(g, b - 5, GRADE, 78, b + 10, GRADE + 34, 94);
  fillBox(g, b + 1, GRADE - 2, 76, b + 12, GRADE - 1, 96, m.floor1, MAT_TIMBER);
  for (let z = dz0 - 3; z <= dz1 + 3; z += 1) {
    for (let x = b + 1; x <= dx1 + 4; x += 1) {
      const u = Math.max(0, (x - (b + 1)) / Math.max(1, dx1 - (b + 1)));
      const v = Math.abs(z - (dz0 + dz1) * 0.5) / Math.max(1, (dz1 - dz0) * 0.5);
      const h = depotPlate + 2 + Math.round(13 * Math.max(0, 1 - Math.max(u * 0.85, v)));
      const rFn = Math.floor(h / 3) % 2 === 0 ? m.roofAlt : m.roofDark;
      for (let y = depotPlate + 1; y <= h; y += 1) {
        g.set(x, y, z, rFn(x, y, z), MAT_TILE);
      }
    }
  }

  // South Depot Cargo Entrance
  const depotFront = semanticWallFrame(g, 'front', dz1, MAT_ASHLAR);
  clearRegion(g, 199, GRADE + 3, dz1 - 2, 217, GRADE + 38, dz1 + 2);
  depotFront(199, GRADE + 3, -3, 217, GRADE + 38, -3, m.plankXY, MAT_TIMBER);
  depotFront(208, GRADE + 3, -2, 208, GRADE + 38, -2, m.timberDarkFlat, MAT_TIMBER);
  for (const hy of [GRADE + 10, GRADE + 22, GRADE + 33]) {
    depotFront(199, hy, -2, 217, hy + 1, -2, m.iron, MAT_METAL);
  }
  depotFront(196, GRADE + 2, -1, 198, GRADE + 40, 2, m.quoinXY, MAT_ASHLAR);
  depotFront(218, GRADE + 2, -1, 220, GRADE + 40, 2, m.quoinXY, MAT_ASHLAR);
  depotFront(195, GRADE + 39, 0, 221, GRADE + 42, 4, m.trimXY, MAT_ASHLAR);
  stampWallLanternZ(g, 224, GRADE + 26, dz1 + 1, 1, m);

  // 2F Cantilevered Cargo Hoist Beam & Forged-Iron Hook
  fillBox(g, 207, 88, dz1 - 8, 209, 91, dz1 + 12, m.timberZY, MAT_TIMBER);
  strand(g, [[208, 79, dz1 + 1], [208, 88, dz1 + 9]], m.timberDarkFlat, 1, MAT_TIMBER);
  fillBox(g, 207, 84, dz1 + 10, 209, 87, dz1 + 12, m.iron, MAT_IRON);
  fillBox(g, 208, 62, dz1 + 11, 208, 84, dz1 + 11, m.iron, MAT_IRON);
  fillBox(g, 207, 60, dz1 + 11, 209, 62, dz1 + 12, m.brass, MAT_BRASS);

  // Carved Stone Corbel & Iron-Braced Customs Flagstaff Socket on Depot SW Corner (with brass collars!)
  depotFront(192, 78, 1, 195, 83, 4, m.trimXY, MAT_ASHLAR);
  depotFront(192, 84, 1, 195, 86, 6, m.iron, MAT_IRON);
  fillBox(g, 193, 84, dz1 + 5, 207, 85, dz1 + 6, m.timberXY, MAT_TIMBER);
  for (const cxCol of [195, 200, 205]) {
    fillBox(g, cxCol, 84, dz1 + 5, cxCol + 1, 85, dz1 + 6, m.brass, MAT_BRASS);
  }
  strand(g, [[193, 90, dz1 + 1], [199, 85, dz1 + 5]], m.iron, 0, MAT_IRON);

  // East Exterior Wall of Bonded Cargo Depot
  const depotEast = semanticWallFrame(g, 'right', dx1, MAT_ASHLAR);
  depotEast(dz0 + 1, GRADE + 14, 0, dz1 - 1, GRADE + 15, 2, m.trimZY, MAT_ASHLAR);
  depotEast(dz0 + 1, 56, 0, dz1 - 1, 58, 3, m.trimZY, MAT_ASHLAR);
  depotEast(dz0 + 1, depotPlate - 4, 0, dz1 - 1, depotPlate - 2, 3, m.trimZY, MAT_ASHLAR);
  for (const pz of [56, 76, 97, 117]) {
    steppedPier(depotEast, { center: pz, base: GRADE, spring: 55, half: 2, stone: m.quoinZY, trim: m.trimZY });
    steppedPier(depotEast, { center: pz, base: 59, spring: depotPlate - 5, half: 2, stone: m.quoinZY, trim: m.trimZY });
  }
  for (const vz of [66, 87, 107]) {
    stampBarredVaultHighWindow(depotEast, g, 'right', dx1, { center: vz, y0: 66, halfU: 4, height: 16 }, m, isDistant);
  }
  clearRegion(g, dx1 - 2, GRADE + 2, 81, dx1 + 2, GRADE + 34, 93);
  depotEast(81, GRADE + 2, -3, 93, GRADE + 34, -3, m.plankZY, MAT_TIMBER);
  depotEast(81, GRADE + 12, -2, 93, GRADE + 13, -2, m.iron, MAT_METAL);
  depotEast(81, GRADE + 25, -2, 93, GRADE + 26, -2, m.iron, MAT_METAL);
  depotEast(79, GRADE + 35, 0, 95, GRADE + 37, 4, m.trimZY, MAT_ASHLAR);
  stampBarredVaultHighWindow(depotEast, g, 'right', dx1, { center: 66, y0: GRADE + 18, halfU: 4, height: 16, shuttered: true }, m, isDistant);
  stampBarredVaultHighWindow(depotEast, g, 'right', dx1, { center: 107, y0: GRADE + 18, halfU: 4, height: 16, shuttered: true }, m, isDistant);

  // Exposed North-East & South-East Main Hall East Windows (3 panes)
  carveOpenWindow(g, 'right', b, 38, y1Win, 5, 16, m, panes);
  carveOpenWindow(g, 'right', b, 38, y2Win, 5, 16, m, panes);
  carveOpenWindow(g, 'right', b, 134, y2Win, 5, 16, m, panes);
  stampBarredVaultHighWindow(rightFace, g, 'right', b, { center: 134, y0: GRADE + 19, halfU: 4, height: 15, shuttered: true }, m, isDistant);

  // ==========================================================================
  // 7. WEST (LEFT) & REAR FACADES: Treasury Vault, High Windows & Assay Door
  // ==========================================================================
  stampRainDownspout(leftFace, 51, GRADE, plate, m);
  for (const wz1 of [43, 71, 99, 127]) {
    stampBarredVaultHighWindow(leftFace, g, 'left', a, { center: wz1, y0: GRADE + 22, halfU: 5, height: 16 }, m, isDistant);
    leftFace(wz1 - 6, GRADE + 4, 1, wz1 + 6, GRADE + 11, 2, m.quoinZY, MAT_ASHLAR);
  }
  carveOpenWindow(g, 'left', a, 43, floor + 12, 5, 16, m, panes);
  carveOpenWindow(g, 'left', a, 99, floor + 12, 5, 16, m, panes);
  stampBarredVaultHighWindow(leftFace, g, 'left', a, { center: 71, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);
  stampBarredVaultHighWindow(leftFace, g, 'left', a, { center: 127, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);

  stampRainDownspout(rearFace, 73, GRADE, plate, m);
  stampRainDownspout(rearFace, 152, GRADE, plate, m);

  // Rear counting-house brick chimney (canonical MAT_TILE firebrick, hollow flue!)
  rearFace(59, GRADE, 0, 70, GRADE + 28, 4, m.brickXY, MAT_TILE);
  rearFace(58, GRADE + 29, 0, 71, GRADE + 30, 4, m.trimXY, MAT_ASHLAR);
  rearFace(60, GRADE + 31, 0, 69, plate, 3, m.brickXY, MAT_TILE);
  fillBox(g, 60, plate, c - 3, 69, plate + 42, c + 6, m.brickXY, MAT_TILE);
  fillBox(g, 58, plate + 41, c - 5, 71, plate + 43, c + 8, m.trimFlat, MAT_ASHLAR);
  fillBox(g, 62, plate + 44, c - 1, 67, plate + 48, c + 4, m.roofAlt, MAT_TILE);
  clearRegion(g, 63, plate + 40, c, 66, plate + 50, c + 3);

  clearRegion(g, 112, GRADE + 2, c - 2, 125, GRADE + 36, c + 2);
  rearFace(112, GRADE + 2, -3, 125, GRADE + 36, -3, m.plankXY, MAT_TIMBER);
  rearFace(112, GRADE + 12, -2, 125, GRADE + 13, -2, m.iron, MAT_METAL);
  rearFace(112, GRADE + 28, -2, 125, GRADE + 29, -2, m.iron, MAT_METAL);
  for (const wxBar of [116, 119, 122]) {
    rearFace(wxBar, GRADE + 20, -2, wxBar, GRADE + 27, -2, m.iron, MAT_METAL);
  }
  rearFace(109, GRADE + 1, -1, 111, GRADE + 38, 3, m.quoinXY, MAT_ASHLAR);
  rearFace(126, GRADE + 1, -1, 128, GRADE + 38, 3, m.quoinXY, MAT_ASHLAR);
  rearFace(108, GRADE + 37, 0, 129, GRADE + 40, 4, m.trimXY, MAT_ASHLAR);
  fillBox(g, 108, GRADE + 2, c - 8, 129, GRADE + 2, c - 1, m.cobbleWearXZ, MAT_ASHLAR);
  stampWallLanternZ(g, 129, GRADE + 25, c - 2, -1, m);

  carveOpenWindow(g, 'rear', c, 92, GRADE + 20, 5, 16, m, panes, { ironGrille: true });
  carveOpenWindow(g, 'rear', c, 145, GRADE + 20, 5, 16, m, panes, { ironGrille: true });
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 38, y0: GRADE + 22, halfU: 5, height: 16 }, m, isDistant);
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 170, y0: GRADE + 22, halfU: 5, height: 16 }, m, isDistant);

  carveOpenWindow(g, 'rear', c, 38, floor + 12, 6, 16, m, panes);
  carveOpenWindow(g, 'rear', c, 118, floor + 12, 6, 16, m, panes);
  carveOpenWindow(g, 'rear', c, 170, floor + 12, 6, 16, m, panes);
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 92, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 145, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);

  // ==========================================================================
  // 8. Finalize Main Portal & Stairwell Headroom Clearances (LOD0 & LOD1!)
  // ==========================================================================
  fillBox(g, mid - doorHalf - 1, 0, d - 6, mid + doorHalf + 1, GRADE - 1, d + 7, m.cobbleWearXZ, MAT_ASHLAR);
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 7);

  clearRegion(g, sx, GRADE, sz + 1, sx + stairWidth - 1, floor - 2, d - 5);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const z1 = sz - i * stairRun;
    const z0 = z1 - stairRun + 1;
    clearRegion(g, sx, ty + 1, z0, sx + stairWidth - 1, plate - 4, z1);
  }
  clearRegion(g, sx, floor + 1, c + 5, sx + stairWidth - 1, plate - 4, stairEndZ);

  // ==========================================================================
  // 9. Prune, Measure Occupied Bounds, Map Glass/Cloth & Single Y-Shift
  // ==========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  effectiveCtx.inspectGrid?.(g, 'root');
  const occ = computeOccupiedBounds(g);

  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const ceil1 = r4((floor - 2 - GRADE) * VS);
  const ceil2 = r4((plate - floor - 1) * VS);
  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = r4((rx0 + rx1) * 0.5);
  const roomZ = r4((rz0 + rz1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rx1 - rx0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rz1 - rz0) * 0.5));

  const stairRect = Object.freeze({
    x: r4((sx + stairWidth * 0.5 - occ.cx) * VS),
    z: r4(((stairEndZ + sz) * 0.5 - occ.cz) * VS),
    hx: r4(stairWidth * 0.5 * VS),
    hz: r4(treads * stairRun * 0.5 * VS),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(15.5 * VS),
    hz: r4(3 * VS),
  });

  const winRects = Object.freeze([
    Object.freeze({ x: lx(138.5), z: lz(d - 1), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(167.5), z: lz(d - 1), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(92.5), z: lz(c + 2), hx: r4(5 * VS), hz: r4(2.5 * VS) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall',
        kind: 'festival_or_renewal_hall_1f',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_loft',
        kind: 'festival_or_renewal_loft_2f',
        floorId: 1,
        floorY: storyM,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = r4(occ.span[0] * VS * 0.5);
  const halfDM = r4(occ.span[2] * VS * 0.5);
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
        tint: p.tint ?? 0xd8eff7,
      })
    )
  );

  // 6 guild pennants (all RGB <= 0xf0, kind: 'bunting', top/left edge flush with brass/iron collars -> 0.00 pin gap!)
  const bannerTints = [0xc22d3a, 0x2d548a, 0x2e754c, 0xd99b2e];
  const rawClothParts = [
    ...flagXs.map((fx, i) => ({
      kind: 'bunting',
      gx: fx + 0.5,
      gy: 106.0 - (1.5 * 0.5) / VS, // top edge flush at pole underside y = 106
      gz: d + 10.5,
      rot: [0, r4(Math.PI * 0.5), 0],
      size: [0.95, 1.5],
      tint: bannerTints[i],
      pin: 'top',
      amplitude: 0.11,
      phase: +(i * 0.78).toFixed(2),
    })),
    {
      kind: 'bunting',
      gx: mid + 2.0 + (1.35 * 0.5) / VS, // left edge flush at iron halyard rings x = mid + 2
      gy: 215.0,
      gz: cupCz + 0.5,
      rot: [0, 0, 0],
      size: [1.35, 0.4],
      tint: 0xc22d3a,
      pin: 'left',
      amplitude: 0.14,
      phase: 2.4,
    },
    {
      kind: 'bunting',
      gx: 200.5,
      gy: 84.0 - (1.15 * 0.5) / VS, // top edge flush at depot flagstaff underside y = 84
      gz: dz1 + 6.0,
      rot: [0, 0, 0],
      size: [0.75, 1.15],
      tint: 0x2d548a,
      pin: 'top',
      amplitude: 0.09,
      phase: 3.1,
    },
  ];

  const clothParts = Object.freeze(
    rawClothParts.map((cp, idx) =>
      Object.freeze({
        kind: cp.kind,
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...(cp.rot ?? [0, 0, 0])]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.1,
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid + 16, z: c + 44, reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid + 16, z: c + 44, reservedOnly: true }),
    ]),
  });

  const h = finish(effectiveId, g, { ...effectiveCtx, lodLevel: lod, inspectGrid: undefined }, {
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
    kineticParts,
  });

  // Single-shift guard (never double-shift aliased handle.bounds === handle.object3D.bounds)
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds) {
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
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = builtInteriorMeta;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = kineticParts;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.125,13.9375,9.875],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[-1.5313,0,3.3438],"yaw":0,"sizeM":[1.5,2.625,0.4],"options":["exchange_portal"]},{"id":"stair_1_2","kind":"stair","at":[1.5,0,0],"yaw":0,"sizeM":[1,3.6,4],"options":["exchange_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.875,"hz":3.5,"floorY":0,"ceiling":3.0},{"roomId":"upper_loft","floorId":1,"kind":"loft","x":0,"z":0,"hx":4.875,"hz":3.5,"floorY":3.0,"ceiling":3.25}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_hall","to":"upper_loft"}],"targets":[{"id":"ground_target","kind":"room","at":[0,0,0]},{"id":"loft_target","kind":"room","at":[0,3.0,0]}],"parts":[{"id":"entry_door","roomId":"ground_hall"},{"id":"finish_trim","roomId":"ground_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.75,"hz":3.5,"floorY":0,"ceiling":3.0},{"roomId":"upper_loft","floorId":1,"kind":"loft","x":0,"z":0,"hx":4.875,"hz":3.5,"floorY":3.0,"ceiling":3.25}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_hall","to":"upper_loft"}],"targets":[{"id":"ground_target","kind":"room","at":[0.25,0,0]},{"id":"loft_target","kind":"room","at":[0,3.0,0]}],"parts":[{"id":"entry_door","roomId":"ground_hall"},{"id":"finish_trim","roomId":"ground_hall"}]},{"id":"exchange_portal","kind":"door","frame":"stone_arch","sizeM":[1.5,2.625,0.4]},{"id":"exchange_stair","kind":"stair","widthM":0.95,"points":[[0,0,1.5],[0,3.0,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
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
