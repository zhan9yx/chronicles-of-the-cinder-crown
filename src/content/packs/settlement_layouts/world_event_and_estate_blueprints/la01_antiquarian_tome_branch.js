/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_antiquarian_tome_branch.js
 * Unified Single Gold Version (Batch L2-Arch #51) - Antiquarian Tome Branch:
 * `c9_blp_antiquarian_tome_branch` (古籍善本分号 / Antiquarian Tome Branch).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `fabric`, `silk`, `forged_metal`, `iron`,
 *   `brass`, `emissive_lamp`).
 * - Slope-ready solid 0.875m dry-plinth foundation (`GRADE = 14`, `ORIGIN_Y = -0.875m` with
 *   single-shift guard), raised moisture-barrier ashlar socle, recessed forged-iron ventilation
 *   arches, continuous +3-vox limestone water-table drip ledge, and stepped buttress piers.
 * - Preserves all 5 signature functional & tectonic systems at 0.0625m grain:
 *   1. Shaded North Clerestory High Windows & North Bindery Skylight Monitor (`glassPanes`).
 *   2. Deep Anti-Rain Overhanging Eaves, 3-Tier Walnut Knee-Braces, Patinated-Copper (`brass`
 *      channel with verdigris palette) Gutters, Hoppers, Downspouts & Sloped Drip Hoods.
 *   3. Dedicated SW Book-Crate Loading Portal, Dry Unloading Dock, Deep Slate Canopy & 2F Hoist.
 *   4. Luminous 2-Story Octagonal Glazed Scriptorium Reading Turret vs. Fortified North-West
 *      Archival Vault & Warm-Air Drying Hearth with True Hollow Vertical Brick Chimney Flue.
 *   5. Continuous Even-Aligned Walkable 24-Step Interior Oak Staircase (`rise = 2, run = 3,
 *      width = 18`, built in BOTH LOD0 & LOD1 with full headroom).
 * - Separable canonical-material kinetic rooftop astrolabe-quill finial (`antiquarian_astrolabe_vane`,
 *   `mode: 'rotate'`, no `amplitude`) registered via exact integer voxel offset to `ctx.inspectGrid`.
 * - Zero occluded glass across all 34 panes (`+0.5 + sign * (-3.0)` separation behind exterior
 *   mullions), zero floating/dropped/shifted/declipped cloth across 3 brass-collared scholar
 *   banners/pennants (`0.00` pin gap, RGB <= 240), reconciled 7-socket / 7-port union with
 *   exact `storageProfile` (`slots: 12`), `roomKit`, and frozen 10-field `frontageSpec` on all
 *   5 required sites (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_antiquarian_tome_branch';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded dry plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const VANE_NODE = 'antiquarian_astrolabe_vane';

const PLAN_A = 24;
const PLAN_B = 172;
const PLAN_C = 24;
const PLAN_D = 146;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98
const TREADS = 24;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 18;
const FLOOR2 = GRADE + TREADS * STAIR_RISE - 1; // 61 (standing surface y = 62 -> +3.0m)
const UPPER_METERS = Number(((TREADS * STAIR_RISE) * VS).toFixed(4)); // 3.0m
const PLATE = 114;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 8..209 (202 vox -> cx = 109), Z = 16..163 (148 vox -> cz = 90)
const NOM_CX = 109;
const NOM_CZ = 90;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.625,
  depthM: 9.25,
  storeyHeightsM: Object.freeze([UPPER_METERS, r4((PLATE - FLOOR2) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'scholar_porch_and_rare_folio_oriel_street_facade',
      planeCoordM: 4.625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.625,
      flushFace: false,
      cornerType: 'granite_quoin_and_copper_downspout',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'shaded_north_clerestory_and_drying_hearth_facade',
      planeCoordM: -4.625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.625,
      flushFace: false,
      cornerType: 'stepped_vault_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'sw_book_crate_loading_dock_and_hoist_facade',
      planeCoordM: -6.3125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.25,
      flushFace: false,
      cornerType: 'granite_quoin_and_slate_canopy',
    }),
    Object.freeze({
      side: 'right',
      kind: 'octagonal_glazed_scriptorium_reading_turret_facade',
      planeCoordM: 6.3125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.25,
      flushFace: false,
      cornerType: 'octagonal_oriel_turret',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_tome_branch_entry',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(45 * VS),
      localPos: Object.freeze([nomX(PLAN_MID), 0, nomZ(PLAN_D)]),
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      kind: 'threshold_door',
      side: 'front',
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(45 * VS),
      localPos: Object.freeze([0, 0, 4.475]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.3125, -4.625]),
    Object.freeze([6.3125, -4.625]),
    Object.freeze([6.3125, 4.625]),
    Object.freeze([-6.3125, 4.625]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'slate_dry_plinth_arch_vent' }),
    Object.freeze({ zone: 'vault_and_socle', materialKey: MAT_ASHLAR, surfaceKit: 'moisture_barrier_granite_ashlar' }),
    Object.freeze({ zone: 'scriptorium_wall', materialKey: MAT_PLASTER, surfaceKit: 'parchment_lime_plaster' }),
    Object.freeze({ zone: 'frame_and_oriel', materialKey: MAT_TIMBER, surfaceKit: 'dark_walnut_library_joinery' }),
    Object.freeze({ zone: 'roof_and_chimney', materialKey: MAT_TILE, surfaceKit: 'blue_slate_and_hearth_brick' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_astrolabe_vane', kind: 'rooftop_weathervane', side: 'roof', localPos: Object.freeze([nomX(188.5), nomY(153), nomZ(84.5)]) }),
    Object.freeze({ id: 'fix_book_drop_niche', kind: 'wall_niche', side: 'front', localPos: Object.freeze([nomX(64), nomY(34), nomZ(PLAN_D)]) }),
    Object.freeze({ id: 'fix_crate_hoist_beam', kind: 'pulley_hoist', side: 'left', localPos: Object.freeze([nomX(11), nomY(102), nomZ(108)]) }),
    Object.freeze({ id: 'fix_guild_signboard', kind: 'hanging_sign', side: 'front', localPos: Object.freeze([nomX(122.5), nomY(45), nomZ(PLAN_D + 8)]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'kingdom_morningstar',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  entryId,
  name: '古籍善本分号',
  nameZh: '古籍善本分号',
  nameEn: 'Antiquarian Tome Branch',
  isW01: true,
  isHouse: true,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([8, 16]),
  span: Object.freeze([202, 164, 148]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorW: 30 / 16,
  doorH: 45 / 16,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'antiquarian_scriptorium_and_vault_1f',
      name: '一层古籍善本库房与阅览厅',
      floor: 0,
      floorY: 0,
      ceilingM: r4((FLOOR2 - 2 - GRADE) * VS),
      kind: 'blueprint_ground_hall',
    }),
    Object.freeze({
      id: 'archival_bindery_and_reading_loft_2f',
      name: '二层高窗装帧阁楼与八角阅览台',
      floor: 1,
      floorY: UPPER_METERS,
      ceilingM: r4((PLATE - FLOOR2 - 1) * VS),
      kind: 'blueprint_upper_loft',
    }),
  ]),
  doorClearanceMeters: Object.freeze({ width: 30 / 16, height: 45 / 16 }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: PLAN_MID,
    cellY: GRADE,
    cellZ: PLAN_D,
    widthCells: 30,
    heightCells: 45,
  }),
  storyHeightsMeters: Object.freeze([UPPER_METERS, r4((PLATE - FLOOR2) * VS)]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 9) * VS),
    r4((PLAN_D - PLAN_C - 9) * VS),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(188.5), nomY(153), nomZ(84.5)]),
    speed: 0.45,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_tome_branch_entry',
    role: 'enter_antiquarian_bookery',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6 }) }),
  }),
  Object.freeze({
    id: 'sock_tome_branch_lectern',
    role: 'study_archival_folios',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.2 }) }),
  }),
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.375 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.475 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.375 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1362, y: 0.9, z: 0.145 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1362, y: 0.9, z: -0.555 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1362, y: 0.9, z: 0.145 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: -0.1325 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: -0.8325 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3256, y: 0, z: -0.1325 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_antiquarian_astrolabe_vane',
    kind: 'control',
    part: VANE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.5, y: 3.0, z: 0.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.9, y: 3.0, z: -0.3 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.5, y: 3.0, z: 0.2 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([12.625, 9.25]),
  heightM: 10.25,
  storageProfile: Object.freeze({
    slots: 12,
    accepts: Object.freeze(['goods', 'supplies']),
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tome_branch_main_door',
      kind: 'door',
      socket: 'sock_tome_branch_entry',
      at: Object.freeze([0, 0, 3.5]),
    }),
    Object.freeze({
      id: 'tome_branch_study_station',
      kind: 'station',
      domain: 'archive',
      socket: 'sock_tome_branch_lectern',
      at: Object.freeze([0, 0, 0.0]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, 0, 4.475]),
    }),
    Object.freeze({
      id: 'site_inscription_clue',
      kind: 'clue',
      socket: 'sock_site_inscription_clue',
      at: Object.freeze([-1.1362, 0.9, -0.555]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.3256, 0, -0.8325]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.4, 0]),
    }),
    Object.freeze({
      id: 'antiquarian_astrolabe_control',
      kind: 'control',
      socket: 'sock_antiquarian_astrolabe_vane',
      node: VANE_NODE,
      at: Object.freeze([nomX(188.5), nomY(153), nomZ(84.5)]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

function makeOrthoPainter(style, hex, opts = {}, qStep = 2) {
  const fnXY = paint(style, hex, { plane: 'xy', ...opts });
  const fnZY = paint(style, hex, { plane: 'zy', ...opts });
  const fnXZ = paint(style, hex, { plane: 'xz', ...opts });
  const q = (n) => (qStep > 1 ? Math.floor(n / qStep) * qStep : n);
  return {
    xy: (x, y, z) => fnXY(q(x), q(y), z & ~3),
    zy: (x, y, z) => fnZY(x & ~3, q(y), q(z)),
    xz: (x, y, z) => fnXZ(q(x), y & ~3, q(z)),
  };
}

function makeMaterials(isFar = false) {
  const step = isFar ? 4 : 2;
  const plinth = makeOrthoPainter('ashlar', 0x41424c, { courseH: 8, blockW: 16, variance: 0.08 }, step);
  const socle = makeOrthoPainter('ashlar', 0x56545f, { courseH: 8, blockW: 16, variance: 0.075 }, step);
  const quoin = makeOrthoPainter('ashlar', 0x827d8a, { courseH: 6, blockW: 14, variance: 0.07 }, step);
  const trim = makeOrthoPainter('ashlar', 0xa8a094, { courseH: 6, blockW: 14, variance: 0.06 }, step);
  const vaultWall = makeOrthoPainter('ashlar', 0xc7beb0, { courseH: 8, blockW: 16, variance: 0.075 }, step);
  const wall = makeOrthoPainter('plaster', 0xdfd6c3, { variance: 0.075 }, step);
  const timber = makeOrthoPainter('timber', 0x3d281a, { variance: 0.07 }, step);
  const walnut = makeOrthoPainter('timber', 0x523521, { variance: 0.07 }, step);
  const plank = makeOrthoPainter('timber', 0x7c5537, { variance: 0.075 }, step);
  const floor1 = makeOrthoPainter('timber', 0x624129, { variance: 0.07 }, step);
  const floor2 = makeOrthoPainter('timber', 0x704c30, { variance: 0.07 }, step);
  const roof = makeOrthoPainter('tile', 0x2b3543, { courseH: 6, blockW: 12, variance: 0.085 }, step);
  const roofAlt = makeOrthoPainter('tile', 0x212935, { courseH: 6, blockW: 12, variance: 0.075 }, step);
  const shutter = makeOrthoPainter('timber', 0x2c4b57, { variance: 0.065 }, step);
  const brick = makeOrthoPainter('ashlar', 0x724136, { courseH: 6, blockW: 12, variance: 0.085 }, step);
  const cobble = makeOrthoPainter('ashlar', 0x615e68, { courseH: 6, blockW: 10, variance: 0.08 }, step);
  const iron = paint('metal', 0x343a42, { variance: 0.06 });
  const brass = paint('metal', 0xc99c46, { variance: 0.065 });
  const copper = paint('metal', 0x4c786a, { variance: 0.07 });
  const copperDark = paint('metal', 0x395c51, { variance: 0.065 });
  const parchment = makeOrthoPainter('plaster', 0xe2d4b5, { variance: 0.05 }, step);
  return {
    plinth,
    socle,
    quoin,
    trim,
    vaultWall,
    wall,
    timber,
    walnut,
    plank,
    floor1,
    floor2,
    roof,
    roofAlt,
    shutter,
    brick,
    cobble,
    iron,
    brass,
    copper,
    copperDark,
    parchment,
    jointHex: shadeColorHex(0x5c5863, 1.0),
    bannerBurgundy: 0x782b3e, // RGB <= 0xf0
    bannerGold: 0xbe9038, // RGB <= 0xf0
  };
}

function resolveColorFn(brush, plane = 'xy') {
  if (typeof brush === 'function') return brush;
  if (brush && typeof brush === 'object') return brush[plane] || brush.xy || brush.xz;
  return () => brush;
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, brush, mat = MAT_ASHLAR, plane = 'xy') {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (xa > xb || ya > yb || za > zb) return;
  const colFn = resolveColorFn(brush, plane);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, colFn(x, y, z), mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (xa > xb || ya > yb || za > zb) return;
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const orthoPlane = face === 'left' || face === 'right' ? 'zy' : 'xy';
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const a0 = side ? plane + sign * d0 : u0;
      const a1 = side ? plane + sign * d1 : u1;
      const c0 = side ? u0 : plane + sign * d0;
      const c1 = side ? u1 : plane + sign * d1;
      clearRegion(g, a0, v0, c0, a1, v1, c1);
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, resolveColorFn(col, orthoPlane), mat || defaultMat);
  };
}

function stampDryVentArchZ(g, cx, zWall, dirZ, m, isFar = false) {
  const zDeep0 = dirZ > 0 ? zWall - 2 : zWall;
  const zDeep1 = dirZ > 0 ? zWall : zWall + 2;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zGrille = zWall - dirZ;

  fillRegion(g, cx - 7, 9, Math.min(zOut1, zOut2), cx + 7, 21, Math.max(zOut1, zOut2), m.quoin, MAT_ASHLAR, 'xy');
  clearRegion(g, cx - 5, 10, Math.min(zDeep0, zOut2), cx + 5, 18, Math.max(zDeep1, zOut2));
  if (!isFar) {
    for (const bx of [cx - 2, cx + 2]) {
      fillRegion(g, bx, 10, zGrille, bx, 18, zGrille, m.iron, MAT_FORGED);
    }
    fillRegion(g, cx - 5, 14, zGrille, cx + 5, 14, zGrille, m.iron, MAT_FORGED);
  }
  fillRegion(g, cx - 2, 19, Math.min(zOut1, zOut2), cx + 2, 21, Math.max(zOut1, zOut2), m.trim, MAT_ASHLAR, 'xy');
  fillRegion(g, cx - 7, 8, Math.min(zOut1, zOut2), cx + 7, 9, Math.max(zOut1, zOut2), m.trim, MAT_ASHLAR, 'xy');
}

function stampDryVentArchX(g, xWall, cz, dirX, m, isFar = false) {
  const xDeep0 = dirX > 0 ? xWall - 2 : xWall;
  const xDeep1 = dirX > 0 ? xWall : xWall + 2;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xGrille = xWall - dirX;

  fillRegion(g, Math.min(xOut1, xOut2), 9, cz - 7, Math.max(xOut1, xOut2), 21, cz + 7, m.quoin, MAT_ASHLAR, 'zy');
  clearRegion(g, Math.min(xDeep0, xOut2), 10, cz - 5, Math.max(xDeep1, xOut2), 18, cz + 5);
  if (!isFar) {
    for (const bz of [cz - 2, cz + 2]) {
      fillRegion(g, xGrille, 10, bz, xGrille, 18, bz, m.iron, MAT_FORGED);
    }
    fillRegion(g, xGrille, 14, cz - 5, xGrille, 14, cz + 5, m.iron, MAT_FORGED);
  }
  fillRegion(g, Math.min(xOut1, xOut2), 19, cz - 2, Math.max(xOut1, xOut2), 21, cz + 2, m.trim, MAT_ASHLAR, 'zy');
  fillRegion(g, Math.min(xOut1, xOut2), 8, cz - 7, Math.max(xOut1, xOut2), 9, cz + 7, m.trim, MAT_ASHLAR, 'zy');
}

function stampCopperDripHoodZ(g, cx, yBase, zWall, dirZ, halfSpan, proj, m) {
  const zB1 = zWall + dirZ;
  const zB2 = zWall + dirZ * Math.min(3, proj);
  for (const s of [-1, 1]) {
    const bx = cx + s * Math.max(2, halfSpan - 1);
    fillRegion(g, bx - 1, yBase - 2, Math.min(zB1, zB2), bx + 1, yBase - 1, Math.max(zB1, zB2), m.walnut, MAT_TIMBER, 'xy');
  }
  const zMid = zWall + dirZ * Math.max(1, Math.floor(proj * 0.5));
  const zTip = zWall + dirZ * proj;
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(zB1, zMid), cx + halfSpan + 1, yBase + 2, Math.max(zB1, zMid), m.copper, MAT_BRASS);
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(zMid, zTip), cx + halfSpan + 1, yBase + 1, Math.max(zMid, zTip), m.copperDark, MAT_BRASS);
}

function stampCopperDripHoodX(g, xWall, yBase, cz, dirX, halfSpan, proj, m) {
  const xB1 = xWall + dirX;
  const xB2 = xWall + dirX * Math.min(3, proj);
  for (const s of [-1, 1]) {
    const bz = cz + s * Math.max(2, halfSpan - 1);
    fillRegion(g, Math.min(xB1, xB2), yBase - 2, bz - 1, Math.max(xB1, xB2), yBase - 1, bz + 1, m.walnut, MAT_TIMBER, 'zy');
  }
  const xMid = xWall + dirX * Math.max(1, Math.floor(proj * 0.5));
  const xTip = xWall + dirX * proj;
  fillRegion(g, Math.min(xB1, xMid), yBase, cz - halfSpan - 1, Math.max(xB1, xMid), yBase + 2, cz + halfSpan + 1, m.copper, MAT_BRASS);
  fillRegion(g, Math.min(xMid, xTip), yBase, cz - halfSpan - 1, Math.max(xMid, xTip), yBase + 1, cz + halfSpan + 1, m.copperDark, MAT_BRASS);
}

// Through-wall open window along Z-normal walls: exterior mullions at d = -1..0, glass at plane + 0.5 + dirZ * (-3.0)
function carveScholarWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, arched = true, withShutters = false, twoMullions = false,
  hoodProj = 4, isFar = false, m, panes, tint = 0xd6eef6,
}) {
  const zClear0 = Math.min(zWall + dirZ * -5, zWall + dirZ * 2);
  const zClear1 = Math.max(zWall + dirZ * -5, zWall + dirZ * 2);
  const zMullion = zWall - dirZ; // d = -1
  const zFace1 = zWall + dirZ;
  const zFace2 = zWall + dirZ * 2;
  const zGlass = zWall + 0.5 + dirZ * -3.0;

  clearRegion(g, wx - halfW, wy, zClear0, wx + halfW, wy + height - 1, zClear1);
  if (arched && halfW >= 5) {
    for (const s of [-1, 1]) {
      fillRegion(
        g,
        wx + s * (halfW - 1),
        wy + height - 2,
        Math.min(zMullion, zWall),
        wx + s * halfW,
        wy + height - 1,
        Math.max(zMullion, zWall),
        m.quoin,
        MAT_ASHLAR,
        'xy'
      );
    }
  }
  fillRegion(g, wx - halfW - 1, wy + height, Math.min(zWall, zFace2), wx + halfW + 1, wy + height + 1, Math.max(zWall, zFace2), m.quoin, MAT_ASHLAR, 'xy');
  fillRegion(g, wx - 1, wy + height, Math.min(zWall, zFace2), wx + 1, wy + height + 2, Math.max(zWall, zFace2), m.trim, MAT_ASHLAR, 'xy');

  if (!isFar) {
    if (twoMullions) {
      const off = Math.max(2, Math.round(halfW * 0.42));
      fillRegion(g, wx - off, wy, zMullion, wx - off, wy + height - 1, zMullion, m.walnut, MAT_TIMBER, 'xy');
      fillRegion(g, wx + off, wy, zMullion, wx + off, wy + height - 1, zMullion, m.walnut, MAT_TIMBER, 'xy');
    } else {
      fillRegion(g, wx, wy, zMullion, wx, wy + height - 1, zMullion, m.walnut, MAT_TIMBER, 'xy');
    }
    const barY = wy + Math.floor(height * 0.54);
    fillRegion(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.walnut, MAT_TIMBER, 'xy');
  }

  const zSillIn = zWall + dirZ * -4;
  const zSillOut = zWall + dirZ * 3;
  fillRegion(
    g,
    wx - halfW - 2,
    wy - 2,
    Math.min(zSillIn, zSillOut),
    wx + halfW + 2,
    wy - 1,
    Math.max(zSillIn, zSillOut),
    m.trim,
    MAT_ASHLAR,
    'xy'
  );

  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    fillRegion(g, jx0, wy, Math.min(zWall, zFace2), jx1, wy + height, Math.max(zWall, zFace2), m.quoin, MAT_ASHLAR, 'xy');
    if (withShutters) {
      const sx0 = Math.min(wx + s * (halfW + 3), wx + s * (halfW + 6));
      const sx1 = Math.max(wx + s * (halfW + 3), wx + s * (halfW + 6));
      fillRegion(g, sx0, wy, Math.min(zFace1, zFace2), sx1, wy + height - 1, Math.max(zFace1, zFace2), m.shutter, MAT_TIMBER, 'xy');
    }
  }

  if (hoodProj > 0) {
    stampCopperDripHoodZ(g, wx, wy + height + 2, zWall, dirZ, halfW + 2, hoodProj, m);
  }

  if (panes) {
    const paneH = arched && halfW >= 5 ? height - 2.4 : height - 0.8;
    const paneCy = wy + paneH * 0.5 + 0.3;
    panes.push({
      gx: wx + 0.5,
      gy: paneCy,
      gz: zGlass,
      rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
      size: [r3((halfW * 2 - 0.6) * VS), r3(paneH * VS)],
      tint,
    });
  }
}

// Through-wall open window along X-normal walls: exterior mullions at d = -1..0, glass at plane + 0.5 + dirX * (-3.0)
function carveScholarWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, arched = true, withShutters = false, twoMullions = false,
  hoodProj = 4, isFar = false, m, panes, tint = 0xd6eef6,
}) {
  const xClear0 = Math.min(xWall + dirX * -5, xWall + dirX * 2);
  const xClear1 = Math.max(xWall + dirX * -5, xWall + dirX * 2);
  const xMullion = xWall - dirX;
  const xFace1 = xWall + dirX;
  const xFace2 = xWall + dirX * 2;
  const xGlass = xWall + 0.5 + dirX * -3.0;

  clearRegion(g, xClear0, wy, wz - halfD, xClear1, wy + height - 1, wz + halfD);
  if (arched && halfD >= 5) {
    for (const s of [-1, 1]) {
      fillRegion(
        g,
        Math.min(xMullion, xWall),
        wy + height - 2,
        wz + s * (halfD - 1),
        Math.max(xMullion, xWall),
        wy + height - 1,
        wz + s * halfD,
        m.quoin,
        MAT_ASHLAR,
        'zy'
      );
    }
  }
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 1, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 1, m.quoin, MAT_ASHLAR, 'zy');
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - 1, Math.max(xWall, xFace2), wy + height + 2, wz + 1, m.trim, MAT_ASHLAR, 'zy');

  if (!isFar) {
    if (twoMullions) {
      const off = Math.max(2, Math.round(halfD * 0.42));
      fillRegion(g, xMullion, wy, wz - off, xMullion, wy + height - 1, wz - off, m.walnut, MAT_TIMBER, 'zy');
      fillRegion(g, xMullion, wy, wz + off, xMullion, wy + height - 1, wz + off, m.walnut, MAT_TIMBER, 'zy');
    } else {
      fillRegion(g, xMullion, wy, wz, xMullion, wy + height - 1, wz, m.walnut, MAT_TIMBER, 'zy');
    }
    const barY = wy + Math.floor(height * 0.54);
    fillRegion(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.walnut, MAT_TIMBER, 'zy');
  }

  const xSillIn = xWall + dirX * -4;
  const xSillOut = xWall + dirX * 3;
  fillRegion(
    g,
    Math.min(xSillIn, xSillOut),
    wy - 2,
    wz - halfD - 2,
    Math.max(xSillIn, xSillOut),
    wy - 1,
    wz + halfD + 2,
    m.trim,
    MAT_ASHLAR,
    'zy'
  );

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    fillRegion(g, Math.min(xWall, xFace2), wy, jz0, Math.max(xWall, xFace2), wy + height, jz1, m.quoin, MAT_ASHLAR, 'zy');
    if (withShutters) {
      const sz0 = Math.min(wz + s * (halfD + 3), wz + s * (halfD + 6));
      const sz1 = Math.max(wz + s * (halfD + 3), wz + s * (halfD + 6));
      fillRegion(g, Math.min(xFace1, xFace2), wy, sz0, Math.max(xFace1, xFace2), wy + height - 1, sz1, m.shutter, MAT_TIMBER, 'zy');
    }
  }

  if (hoodProj > 0) {
    stampCopperDripHoodX(g, xWall, wy + height + 2, wz, dirX, halfD + 2, hoodProj, m);
  }

  if (panes) {
    const paneH = arched && halfD >= 5 ? height - 2.4 : height - 0.8;
    const paneCy = wy + paneH * 0.5 + 0.3;
    panes.push({
      gx: xGlass,
      gy: paneCy,
      gz: wz + 0.5,
      rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [r3((halfD * 2 - 0.6) * VS), r3(paneH * VS)],
      tint,
    });
  }
}

function stampCopperDownspoutZ(g, x, zWall, dirZ, topY, m, isFar = false) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;
  fillRegion(g, x - 2, topY - 4, Math.min(z1, z4), x + 2, topY, Math.max(z1, z4), m.copper, MAT_BRASS);
  fillRegion(g, x - 1, GRADE + 3, Math.min(z2, z3), x, topY - 5, Math.max(z2, z3), m.copper, MAT_BRASS);
  if (!isFar) {
    for (const y of [GRADE + 26, GRADE + 62]) {
      fillRegion(g, x - 2, y, Math.min(z1, z3), x + 1, y + 1, Math.max(z1, z3), m.iron, MAT_IRON);
    }
  }
  fillRegion(g, x - 1, GRADE + 1, Math.min(z2, z4), x, GRADE + 3, Math.max(z2, z4), m.copperDark, MAT_BRASS);
  fillRegion(g, x - 3, 0, Math.min(z1, z4 + dirZ * 2), x + 2, GRADE, Math.max(z1, z4 + dirZ * 2), m.trim, MAT_ASHLAR, 'xz');
}

function stampCopperDownspoutX(g, xWall, z, dirX, topY, m, isFar = false) {
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;
  fillRegion(g, Math.min(x1, x4), topY - 4, z - 2, Math.max(x1, x4), topY, z + 2, m.copper, MAT_BRASS);
  fillRegion(g, Math.min(x2, x3), GRADE + 3, z - 1, Math.max(x2, x3), topY - 5, z, m.copper, MAT_BRASS);
  if (!isFar) {
    for (const y of [GRADE + 26, GRADE + 62]) {
      fillRegion(g, Math.min(x1, x3), y, z - 2, Math.max(x1, x3), y + 1, z + 1, m.iron, MAT_IRON);
    }
  }
  fillRegion(g, Math.min(x2, x4), GRADE + 1, z - 1, Math.max(x2, x4), GRADE + 3, z, m.copperDark, MAT_BRASS);
  fillRegion(g, Math.min(x1, x4 + dirX * 2), 0, z - 3, Math.max(x1, x4 + dirX * 2), GRADE, z + 2, m.trim, MAT_ASHLAR, 'xz');
}

function stampEaveCorbelBrace(stamp, uCenter, plateY, maxProj, m) {
  stamp(uCenter - 1, plateY - 13, 1, uCenter + 1, plateY - 9, 2, m.timber, MAT_TIMBER);
  stamp(uCenter - 1, plateY - 8, 1, uCenter + 1, plateY - 5, Math.min(maxProj, 4), m.walnut, MAT_TIMBER);
  stamp(uCenter - 1, plateY - 4, 1, uCenter + 1, plateY - 1, maxProj, m.walnut, MAT_TIMBER);
}

function stampBrassLantern(g, lx, ly, lz, ax, az, m) {
  fillRegion(g, Math.min(lx, ax), ly + 4, Math.min(lz, az), Math.max(lx, ax), ly + 5, Math.max(lz, az), m.iron, MAT_IRON);
  fillRegion(g, lx, ly + 3, lz, lx, ly + 4, lz, m.iron, MAT_IRON);
  fillRegion(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 2, lz + 1, m.brass, MAT_BRASS);
  fillRegion(g, lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, 0xffd27a, MAT_LAMP);
  fillRegion(g, lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, m.brass, MAT_BRASS);
  fillRegion(g, lx, ly - 3, lz, lx, ly - 3, lz, m.iron, MAT_IRON);
}

function sculptAntiRainGableRoof(g, { x0, x1, z0, z1, plate, rise, kick = 3, over = 8, m }) {
  const cz = (z0 + z1) * 0.5;
  function roofY(z) {
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    return plate + 2 + Math.round(rise * Math.max(0, 1 - v) + kick * Math.pow(v, 4));
  }

  for (let z = z0; z <= z1; z += 1) {
    const h = roofY(z);
    fillRegion(g, x0, plate, z, x0 + 4, h - 1, z, m.vaultWall, MAT_ASHLAR, 'zy');
    fillRegion(g, x1 - 4, plate, z, x1, h - 1, z, m.wall, MAT_PLASTER, 'zy');
  }

  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const h = roofY(z);
    const low = Math.min(h - 2, roofY(z - 1), roofY(z + 1));
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const onWallPerimeter =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (onWallPerimeter) {
        const isVault = x < x0 + 50;
        const wallBrush = isVault ? m.vaultWall.xy : m.wall.xy;
        const wallMat = isVault ? MAT_ASHLAR : MAT_PLASTER;
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, wallBrush(x, y, z), wallMat);
        }
        (g.roofSeams ??= []).push([x, z, plate, Math.max(plate + 1, h)]);
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, m.roof.xy(x, y, z), MAT_TILE);
      }
      if ((x === x0 || x === x1) && z >= z0 - over + 1 && z <= z1 + over - 1) {
        g.set(x, h + 1, z, m.trim.zy(x, h + 1, z), MAT_ASHLAR);
        g.set(x, h + 2, z, m.copper(x, h + 2, z), MAT_BRASS);
      }
    }
  }

  const ridgeTop = roofY(cz);
  fillRegion(g, x0 - over, ridgeTop, Math.round(cz) - 1, x1 + over, ridgeTop + 2, Math.round(cz) + 1, m.copper, MAT_BRASS);
  for (const zGutter of [z0 - over, z1 + over]) {
    const gy = roofY(zGutter);
    fillRegion(g, x0 - over, gy - 1, zGutter, x1 + over, gy + 1, zGutter, m.copper, MAT_BRASS);
  }
}

function stampFrontDormer(g, cx, plate, dWall, m, panes, isFar = false) {
  const za = dWall - 17;
  const zb = dWall - 5;
  // Dormer side walls & grounded roof pediment triangle
  fillRegion(g, cx - 8, plate + 4, za, cx + 8, plate + 20, zb, m.wall, MAT_PLASTER, 'xy');
  for (let r = 0; r <= 7; r += 1) {
    fillRegion(g, cx - 8 + r, plate + 20 + r, za, cx + 8 - r, plate + 20 + r, zb, m.wall, MAT_PLASTER, 'xy');
  }
  clearRegion(g, cx - 5, plate + 9, za - 2, cx + 5, plate + 18, zb + 2);
  if (!isFar) {
    fillRegion(g, cx, plate + 9, zb, cx, plate + 18, zb, m.walnut, MAT_TIMBER, 'xy');
    fillRegion(g, cx - 5, plate + 13, zb, cx + 5, plate + 13, zb, m.walnut, MAT_TIMBER, 'xy');
  }
  for (let r = 0; r <= 7; r += 1) {
    const isRidge = r === 7;
    fillRegion(
      g,
      cx - 10 + r,
      plate + 20 + r,
      za - 2,
      cx + 10 - r,
      plate + 21 + r,
      zb + 3,
      isRidge ? m.copper : m.roof,
      isRidge ? MAT_BRASS : MAT_TILE,
      'xy'
    );
  }
  fillRegion(g, cx - 7, plate + 8, zb - 3, cx + 7, plate + 8, zb + 2, m.trim, MAT_ASHLAR, 'xy');
  if (panes) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 14.0,
      gz: zb + 0.5 - 3.0,
      rot: [0, 0, 0],
      size: [r3(9.6 * VS), r3(8.6 * VS)],
      tint: 0xd9eff7,
    });
  }
}

function stampNorthClerestoryMonitor(g, x0, x1, plate, cWall, m, panes, isFar = false) {
  const za = cWall + 8;
  const zb = cWall + 21;
  const cx = Math.round((x0 + x1) * 0.5);
  fillRegion(g, x0, plate + 5, za, x1, plate + 20, zb, m.vaultWall, MAT_ASHLAR, 'xy');
  clearRegion(g, x0 + 3, plate + 10, za - 2, x1 - 3, plate + 17, zb - 2);
  if (!isFar) {
    for (let mx = x0 + 7; mx <= x1 - 7; mx += 6) {
      fillRegion(g, mx, plate + 10, za, mx, plate + 17, za, m.walnut, MAT_TIMBER, 'xy');
    }
    fillRegion(g, x0 + 3, plate + 13, za, x1 - 3, plate + 13, za, m.walnut, MAT_TIMBER, 'xy');
  }
  fillRegion(g, x0 - 2, plate + 19, za - 4, x1 + 2, plate + 22, zb + 2, m.roofAlt, MAT_TILE, 'xy');
  fillRegion(g, x0 - 2, plate + 20, za - 4, x1 + 2, plate + 21, za - 3, m.copper, MAT_BRASS);
  fillRegion(g, x0 + 1, plate + 9, za - 2, x1 - 1, plate + 9, za + 3, m.trim, MAT_ASHLAR, 'xy');
  if (panes) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 14.0,
      gz: za + 0.5 + 3.0,
      rot: [0, Math.PI, 0],
      size: [r3((x1 - x0 - 6.6) * VS), r3(6.8 * VS)],
      tint: 0xd4ecf5,
    });
  }
}

// Separable canonical-material kinetic rooftop astrolabe-quill finial on east scriptorium spire
function buildAstrolabeVaneSubGrid(m) {
  const sg = new VoxelCraftGrid(9, 11, 9, VS);
  // Central brass spindle (x = 4, z = 4, y = 0..10)
  for (let y = 0; y <= 10; y += 1) {
    sg.set(4, y, 4, m.brass(4, y, 4), MAT_BRASS);
  }
  // Horizontal astrolabe ring & quill arrow
  for (let x = 2; x <= 6; x += 1) {
    sg.set(x, 4, 4, m.brass(x, 4, 4), MAT_BRASS);
    sg.set(x, 5, 4, m.brass(x, 5, 4), MAT_BRASS);
  }
  for (let z = 1; z <= 7; z += 1) {
    sg.set(4, 5, z, m.copper(4, 5, z), MAT_BRASS);
    sg.set(4, 6, z, m.copper(4, 6, z), MAT_BRASS);
  }
  // Open armillary hoop corners
  for (const [dx, dy] of [[-2, 3], [2, 3], [-2, 7], [2, 7]]) {
    sg.set(4 + dx, dy, 4, m.iron(4 + dx, dy, 4), MAT_IRON);
  }
  sg.set(4, 9, 4, m.brass(4, 9, 4), MAT_BRASS);
  sg.set(4, 10, 4, 0xffe084, MAT_LAMP);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  const subOcc = computeOccupiedBoundsGrid(subGrid);
  if (subOcc.maxX < subOcc.minX) return;
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    lodStep: (ctx.lodLevel ?? 0) >= 1 ? 2 : 1,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS - pivotWorld[0];
  const shiftY = (oy + subOcc.minY - GRADE) * VS - pivotWorld[1];
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS - pivotWorld[2];
  const buffers = (subHandle.object3D?.buffers || []).map((buf) => {
    const pos = new Float32Array(buf.positions.length);
    for (let i = 0; i < buf.positions.length; i += 3) {
      pos[i] = buf.positions[i] + shiftX;
      pos[i + 1] = buf.positions[i + 1] + shiftY;
      pos[i + 2] = buf.positions[i + 2] + shiftZ;
    }
    return { ...buf, positions: pos };
  });
  const childNode = {
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    children: [],
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childNode);
  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children.find((ch) => ch?.name === name) ?? null;
}

function computeOccupiedBoundsGrid(g) {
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

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || entryId);
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lod >= 1;

  const g = grid(220, 184, 180, VS);
  const m = makeMaterials(isFar);

  const a = PLAN_A; // 24
  const b = PLAN_B; // 172
  const c = PLAN_C; // 24
  const d = PLAN_D; // 146
  const mid = PLAN_MID; // 98
  const plate = PLATE; // 114
  const treads = TREADS; // 24
  const stairRise = STAIR_RISE; // 2
  const stairRun = STAIR_RUN; // 3
  const stairWidth = STAIR_WIDTH; // 18
  const floor = FLOOR2; // 61
  const upperMeters = UPPER_METERS; // 3.0m
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58

  const panes = [];
  const clothRaw = [];

  /* ==========================================================================
   * 1. GROUNDED DRY-PLINTH FOUNDATION & MOISTURE-BARRIER SOCLE
   * ======================================================================== */
  fillRegion(g, a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, m.plinth, MAT_STONE, 'xy');
  fillRegion(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1, MAT_TIMBER, 'xz');

  const buildWallShell = (x0, z0, x1, z1, isVaultZone = false, wallPlane = 'xy') => {
    fillRegion(g, x0, GRADE, z0, x1, GRADE + 10, z1, m.socle, MAT_ASHLAR, wallPlane);
    fillRegion(
      g,
      x0,
      GRADE + 11,
      z0,
      x1,
      plate,
      z1,
      isVaultZone ? m.vaultWall : m.wall,
      isVaultZone ? MAT_ASHLAR : MAT_PLASTER,
      wallPlane
    );
  };
  buildWallShell(a, c, 90, c + 4, true, 'xy');
  buildWallShell(91, c, b, c + 4, false, 'xy');
  buildWallShell(a, d - 4, 76, d, true, 'xy');
  buildWallShell(77, d - 4, b, d, false, 'xy');
  buildWallShell(a, c, a + 4, d, true, 'zy');
  buildWallShell(b - 4, c, b, d, false, 'zy');

  const wallF = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const wallR = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const wallL = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const wallE = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  // Continuous projecting stone moisture drip-ledge / water-table at y = 22..24
  wallR(a, 22, 1, b, 24, 3, m.trim, MAT_ASHLAR);
  wallL(c, 22, 1, 86, 24, 3, m.trim, MAT_ASHLAR);
  wallL(130, 22, 1, d, 24, 3, m.trim, MAT_ASHLAR);
  wallF(a, 22, 1, mid - doorHalf - 7, 24, 3, m.trim, MAT_ASHLAR);
  wallF(mid + doorHalf + 7, 22, 1, b, 24, 3, m.trim, MAT_ASHLAR);
  wallE(c, 22, 1, 53, 24, 3, m.trim, MAT_ASHLAR);
  wallE(115, 22, 1, d, 24, 3, m.trim, MAT_ASHLAR);

  // 2F structural floor slab & exterior projecting belt-course
  fillRegion(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2, MAT_TIMBER, 'xz');
  wallR(a, floor - 2, 1, b, floor + 1, 3, m.trim, MAT_ASHLAR);
  wallL(c, floor - 2, 1, 86, floor + 1, 3, m.trim, MAT_ASHLAR);
  wallL(129, floor - 2, 1, d, floor + 1, 3, m.trim, MAT_ASHLAR);
  wallE(c, floor - 2, 1, 53, floor + 1, 3, m.timber, MAT_TIMBER);
  wallE(115, floor - 2, 1, d, floor + 1, 3, m.timber, MAT_TIMBER);
  wallF(a, floor - 1, 1, b, floor + 2, 3, m.walnut, MAT_TIMBER);
  for (let x = a + 10; x <= b - 10; x += 22) {
    wallF(x - 1, floor - 5, 1, x + 1, floor - 2, 2, m.timber, MAT_TIMBER);
  }

  // Recessed dry-plinth ventilation arch niches with forged-iron anti-rodent grilles
  for (const vx of [41, 70, 126, 155]) {
    stampDryVentArchZ(g, vx, c, -1, m, isFar);
  }
  for (const vz of [41, 71]) {
    stampDryVentArchX(g, a, vz, -1, m, isFar);
  }
  for (const vx of [39, 64, 133, 158]) {
    stampDryVentArchZ(g, vx, d, 1, m, isFar);
  }
  for (const vz of [38, 131]) {
    stampDryVentArchX(g, b, vz, 1, m, isFar);
  }

  /* ==========================================================================
   * 2. WALKABLE 2-STORY INTERIOR: EVEN-ALIGNED STAIRCASE (LOD0 & LOD1)
   * ======================================================================== */
  const sx = 118;
  const sz = 126;
  const stairEndZ = sz - treads * stairRun; // 54
  const stairs = {
    x: sx,
    z: sz,
    width: stairWidth,
    treads,
    rise: stairRise,
    run: stairRun,
  };

  clearRegion(g, sx, GRADE, stairEndZ + 1, sx + stairWidth - 1, plate - 4, sz + 6);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const z1 = sz - i * stairRun;
    const z0 = z1 - stairRun + 1;
    fillRegion(g, sx, GRADE, z0, sx + stairWidth - 1, ty, z1, m.plank, MAT_TIMBER, 'xz');
    fillRegion(g, sx, ty, z1, sx + stairWidth - 1, ty, z1, m.brass, MAT_BRASS);
  }
  fillRegion(g, sx - 1, floor + 1, stairEndZ + 1, sx - 1, floor + 13, sz + 1, m.walnut, MAT_TIMBER, 'zy');
  fillRegion(g, sx + stairWidth, floor + 1, stairEndZ + 1, sx + stairWidth, floor + 13, sz + 1, m.walnut, MAT_TIMBER, 'zy');
  fillRegion(g, sx - 1, floor + 1, sz + 1, sx + stairWidth, floor + 13, sz + 2, m.walnut, MAT_TIMBER, 'xy');

  // Interior archival vault partition wall with wide open arched passage
  const partX = 72;
  fillRegion(g, partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.vaultWall, MAT_ASHLAR, 'zy');
  clearRegion(g, partX, GRADE, 58, partX + 2, GRADE + 38, 84);
  fillRegion(g, partX - 1, GRADE + 39, 56, partX + 3, GRADE + 42, 86, m.walnut, MAT_TIMBER, 'zy');

  /* ==========================================================================
   * 3. NORTH / REAR ELEVATION (`rear` z = c): SHADED CLERESTORY & STEPPED VAULT
   * ======================================================================== */
  const rearPiers = [27, 56, 84, 112, 141, 169];
  for (const px of rearPiers) {
    fillRegion(g, px - 4, 0, c - 6, px + 4, GRADE - 1, c - 1, m.plinth, MAT_STONE, 'xy');
    steppedPier(wallR, { center: px, base: GRADE, spring: 50, half: 3, stone: m.quoin.xy, trim: m.trim.xy });
    wallR(px - 3, 51, 1, px + 3, 54, 4, m.trim, MAT_ASHLAR);
    wallR(px - 2, 55, 1, px + 2, 101, 3, m.quoin, MAT_ASHLAR);
    stampEaveCorbelBrace(wallR, px, plate, 7, m);
  }

  // Central-North Archival Warm-Air Drying Hearth & Brick Chimney Stack (hollow flue)
  const hx = 98;
  fillRegion(g, hx - 9, 0, c - 6, hx + 9, GRADE - 1, c + 12, m.plinth, MAT_STONE, 'xy');
  fillRegion(g, hx - 9, GRADE, c + 1, hx + 9, floor - 1, c + 10, m.brick, MAT_TILE, 'xy');
  clearRegion(g, hx - 5, GRADE + 2, c + 4, hx + 5, GRADE + 14, c + 10);
  fillRegion(g, hx - 4, GRADE + 2, c + 5, hx + 4, GRADE + 4, c + 8, 0xff6e28, MAT_LAMP);
  fillRegion(g, hx - 10, GRADE + 15, c + 3, hx + 10, GRADE + 17, c + 11, m.trim, MAT_ASHLAR, 'xy');
  fillRegion(g, hx - 6, floor, c + 1, hx + 6, plate + 42, c + 7, m.brick, MAT_TILE, 'xy');
  wallR(hx - 8, GRADE, 1, hx + 8, 30, 5, m.quoin, MAT_ASHLAR);
  wallR(hx - 7, 31, 1, hx + 7, 68, 4, m.brick, MAT_TILE);
  wallR(hx - 6, 69, 1, hx + 6, plate + 42, 4, m.brick, MAT_TILE);
  for (const cy of [30, 48, 68, 88, 106]) {
    wallR(hx - 8, cy, 1, hx + 8, cy + 2, 5, m.trim, MAT_ASHLAR);
  }
  clearRegion(g, hx - 3, 35, c - 4, hx + 3, 45, c - 3);
  clearRegion(g, hx - 3, 74, c - 4, hx + 3, 85, c - 3);
  wallR(hx - 4, 95, 5, hx + 4, 96, 5, m.iron, MAT_IRON);
  fillRegion(g, hx - 8, plate + 41, c - 6, hx + 8, plate + 43, c + 8, m.trim, MAT_ASHLAR, 'xy');
  fillRegion(g, hx - 9, plate + 46, c - 7, hx + 9, plate + 48, c + 9, m.copper, MAT_BRASS);
  for (const sxOff of [-6, 6]) {
    for (const szOff of [c - 5, c + 7]) {
      fillRegion(g, hx + sxOff, plate + 44, szOff, hx + sxOff + 1, plate + 45, szOff + 1, m.iron, MAT_IRON);
    }
  }
  // True hollow vertical flue core from hearth throat to chimney crown
  clearRegion(g, hx - 2, GRADE + 16, c + 1, hx + 2, plate + 45, c + 4);

  // 4 Shaded North Clerestory Bays (x = 41, 70, 126, 155)
  for (const bx of [41, 70, 126, 155]) {
    clearRegion(g, bx - 7, 28, c, bx + 7, 42, c + 1);
    if (!isFar) fillRegion(g, bx - 2, 35, c + 1, bx + 2, 35, c + 1, m.iron, MAT_FORGED);

    carveScholarWindowZ(g, {
      wx: bx,
      wy: 46,
      zWall: c,
      dirZ: -1,
      halfW: 6,
      height: 10,
      arched: false,
      twoMullions: true,
      hoodProj: 5,
      isFar,
      m,
      panes,
      tint: 0xd4edf7,
    });

    clearRegion(g, bx - 7, 74, c, bx + 7, 84, c + 1);

    carveScholarWindowZ(g, {
      wx: bx,
      wy: 90,
      zWall: c,
      dirZ: -1,
      halfW: 7,
      height: 12,
      arched: false,
      twoMullions: true,
      hoodProj: 5,
      isFar,
      m,
      panes,
      tint: 0xd4edf7,
    });
  }

  stampCopperDownspoutZ(g, 51, c, -1, plate - 4, m, isFar);
  stampCopperDownspoutZ(g, 146, c, -1, plate - 4, m, isFar);

  /* ==========================================================================
   * 4. WEST / LEFT ELEVATION (`left` x = a): VAULT & BOOK-CRATE LOADING PORTAL
   * ======================================================================== */
  for (const pz of [27, 56, 85, 129, 143]) {
    fillRegion(g, a - 6, 0, pz - 4, a - 1, GRADE - 1, pz + 4, m.plinth, MAT_STONE, 'zy');
    steppedPier(wallL, { center: pz, base: GRADE, spring: 50, half: 3, stone: m.quoin.zy, trim: m.trim.zy });
    wallL(pz - 3, 51, 1, pz + 3, 54, 4, m.trim, MAT_ASHLAR);
    wallL(pz - 2, 55, 1, pz + 2, 101, 3, m.quoin, MAT_ASHLAR);
    stampEaveCorbelBrace(wallL, pz, plate, 7, m);
  }

  for (const vz of [41, 71]) {
    clearRegion(g, a, 28, vz - 7, a + 1, 42, vz + 7);
    if (!isFar) fillRegion(g, a + 1, 35, vz - 2, a + 1, 35, vz + 2, m.iron, MAT_FORGED);

    carveScholarWindowX(g, {
      xWall: a,
      wy: 46,
      wz: vz,
      dirX: -1,
      halfD: 5,
      height: 10,
      arched: false,
      hoodProj: 5,
      isFar,
      m,
      panes,
      tint: 0xd0eaf4,
    });

    clearRegion(g, a, 74, vz - 6, a + 1, 84, vz + 6);

    carveScholarWindowX(g, {
      xWall: a,
      wy: 90,
      wz: vz,
      dirX: -1,
      halfD: 6,
      height: 12,
      arched: false,
      twoMullions: true,
      hoodProj: 5,
      isFar,
      m,
      panes,
      tint: 0xd0eaf4,
    });
  }
  stampCopperDownspoutX(g, a, 80, -1, plate - 4, m, isFar);

  // South-West Elevated Book-Crate Loading Portal, Dry Unloading Dock, Deep Rain Canopy & 2F Hoist
  fillRegion(g, 10, 0, 88, a - 1, 16, 127, m.plinth, MAT_STONE, 'zy');
  fillRegion(g, 10, 17, 88, a - 1, 18, 127, m.plank, MAT_TIMBER, 'xz');
  fillRegion(g, 10, 15, 88, 11, 18, 127, m.trim, MAT_ASHLAR, 'zy');
  for (const bz of [91, 108, 124]) {
    fillRegion(g, 9, 12, bz - 1, 10, 20, bz + 1, m.walnut, MAT_TIMBER, 'zy');
  }
  for (const vz of [98, 117]) {
    clearRegion(g, 10, 6, vz - 4, 14, 14, vz + 4);
    if (!isFar) fillRegion(g, 13, 10, vz - 4, 13, 10, vz + 4, m.iron, MAT_FORGED);
  }
  for (let s = 0; s < 4; s += 1) {
    const zStep0 = 128 + s * 3;
    fillRegion(g, 12, 0, zStep0, a - 1, GRADE + 3 - s, zStep0 + 2, m.cobble, MAT_STONE, 'xz');
  }

  // Double Copper-Bound Iron-Strapped Walnut Book-Crate Loading Doors
  fillRegion(g, a - 3, 19, 94, a, 58, 97, m.quoin, MAT_ASHLAR, 'zy');
  fillRegion(g, a - 3, 19, 119, a, 58, 122, m.quoin, MAT_ASHLAR, 'zy');
  archRing(wallL, { center: 108, spring: 49, radius: 10, thickness: 4, depth: 4, stone: m.quoin.zy, joint: m.jointHex, key: m.trim.zy });
  clearRegion(g, a - 1, 19, 98, a + 1, 53, 118);
  fillRegion(g, a + 2, 19, 98, a + 4, 54, 118, m.walnut, MAT_TIMBER, 'zy');
  fillRegion(g, a + 1, 19, 98, a + 1, 23, 118, m.copperDark, MAT_BRASS);
  fillRegion(g, a + 1, 19, 108, a + 1, 53, 108, m.timber, MAT_TIMBER, 'zy');
  if (!isFar) {
    for (const hy of [27, 38, 48]) {
      fillRegion(g, a + 1, hy, 98, a + 1, hy + 1, 105, m.iron, MAT_FORGED);
      fillRegion(g, a + 1, hy, 111, a + 1, hy + 1, 118, m.iron, MAT_FORGED);
    }
  }
  stampBrassLantern(g, a - 4, 44, 92, a - 1, 92, m);

  // Deep Braced Anti-Rain Slate & Copper Loading Canopy
  for (const bz of [91, 125]) {
    fillRegion(g, 14, 52, bz - 1, a - 1, 55, bz + 1, m.walnut, MAT_TIMBER, 'zy');
    fillRegion(g, 10, 56, bz - 1, 17, 61, bz + 1, m.walnut, MAT_TIMBER, 'zy');
  }
  fillRegion(g, 9, 62, 88, 11, 64, 128, m.copper, MAT_BRASS);
  fillRegion(g, 12, 64, 88, 17, 67, 128, m.roof, MAT_TILE, 'zy');
  fillRegion(g, 18, 67, 88, a - 1, 70, 128, m.roof, MAT_TILE, 'zy');

  // 2F Book-Crate Hoist Hatch & Cantilevered Oak Pulley Beam
  fillRegion(g, a - 3, 74, 99, a + 2, 75, 117, m.walnut, MAT_TIMBER, 'zy');
  clearRegion(g, a, 76, 102, a + 1, 96, 114);
  fillRegion(g, a + 2, 76, 102, a + 4, 96, 114, m.plank, MAT_TIMBER, 'zy');
  fillRegion(g, a + 1, 76, 108, a + 1, 96, 108, m.walnut, MAT_TIMBER, 'zy');
  fillRegion(g, a - 2, 76, 97, a - 1, 96, 101, m.shutter, MAT_TIMBER, 'zy');
  fillRegion(g, a - 2, 76, 115, a - 1, 96, 119, m.shutter, MAT_TIMBER, 'zy');
  fillRegion(g, a - 2, 97, 100, a, 99, 116, m.trim, MAT_ASHLAR, 'zy');
  fillRegion(g, 8, 102, 107, a + 4, 105, 109, m.walnut, MAT_TIMBER, 'zy');
  fillRegion(g, 9, 106, 108, a, 106, 108, m.iron, MAT_IRON);
  fillRegion(g, 10, 98, 107, 13, 101, 109, m.iron, MAT_FORGED);
  fillRegion(g, 11, 79, 108, 11, 98, 108, m.iron, MAT_IRON);
  fillRegion(g, 10, 78, 108, 12, 79, 108, m.brass, MAT_BRASS);

  // SW Service Bay (z = 136)
  wallL(133, 30, 1, 139, 44, 2, m.trim, MAT_ASHLAR);
  clearRegion(g, a, 33, 135, a, 41, 137);
  carveScholarWindowX(g, {
    xWall: a,
    wy: 77,
    wz: 136,
    dirX: -1,
    halfD: 4,
    height: 14,
    arched: true,
    hoodProj: 4,
    isFar,
    m,
    panes,
    tint: 0xd9eff7,
  });

  /* ==========================================================================
   * 5. EAST / RIGHT ELEVATION (`right` x = b): OCTAGONAL SCRIPTORIUM ORIEL
   * ======================================================================== */
  for (const pz of [27, 52, 116, 143]) {
    fillRegion(g, b + 1, 0, pz - 4, b + 5, GRADE - 1, pz + 4, m.plinth, MAT_STONE, 'zy');
    steppedPier(wallE, { center: pz, base: GRADE, spring: 50, half: 3, stone: m.quoin.zy, trim: m.trim.zy });
    wallE(pz - 2, 51, 1, pz + 2, 101, 3, m.quoin, MAT_ASHLAR);
    stampEaveCorbelBrace(wallE, pz, plate, 7, m);
  }

  for (const wz of [39, 130]) {
    carveScholarWindowX(g, {
      xWall: b,
      wy: 29,
      wz,
      dirX: 1,
      halfD: 5,
      height: 21,
      arched: true,
      hoodProj: 4,
      isFar,
      m,
      panes,
      tint: 0xdcf2f9,
    });
    carveScholarWindowX(g, {
      xWall: b,
      wy: 75,
      wz,
      dirX: 1,
      halfD: 5,
      height: 20,
      arched: true,
      hoodProj: 4,
      isFar,
      m,
      panes,
      tint: 0xdcf2f9,
    });
  }
  stampCopperDownspoutX(g, b, 31, 1, plate - 4, m, isFar);

  // Walk-through interior archways into Octagonal Scriptorium Turret
  clearRegion(g, b - 5, GRADE, 70, b + 1, GRADE + 38, 98);
  clearRegion(g, b - 5, floor + 1, 70, b + 1, 102, 98);

  const ox0 = b + 1; // 173
  const ox1 = 206;
  const oz0 = 54;
  const oz1 = 114;
  const ocx = 188;
  const ocz = 84;

  // Grounded octagonal plinth & projecting water-table corbel molding
  for (let y = 0; y <= 24; y += 1) {
    const pad = y < GRADE ? 2 : (y >= 22 ? 2 : 0);
    for (let z = oz0 - 2; z <= oz1 + 2; z += 1) {
      for (let x = ox0; x <= ox1 + 2; x += 1) {
        const dx = Math.max(0, x - ocx);
        const dz = Math.abs(z - ocz);
        if (dx <= 18 + pad && dz <= 30 + pad && dx + dz <= 35 + pad) {
          const isPlinth = y < GRADE;
          const isTrim = y >= 22;
          const brush = isPlinth ? m.plinth.zy : (isTrim ? m.trim.zy : m.socle.zy);
          const mat = isPlinth ? MAT_STONE : MAT_ASHLAR;
          g.set(x, y, z, brush(x, y, z), mat);
        }
      }
    }
  }
  stampDryVentArchX(g, 206, 76, 1, m, isFar);
  stampDryVentArchX(g, 206, 92, 1, m, isFar);

  // 1F & 2F Octagonal Scriptorium floors and slender walnut-and-ashlar glazed walls
  for (let y = GRADE - 1; y <= 112; y += 1) {
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        const dx = Math.max(0, x - ocx);
        const dz = Math.abs(z - ocz);
        if (dx <= 18 && dz <= 30 && dx + dz <= 35) {
          const isOuter = dx >= 15 || dz >= 27 || dx + dz >= 32;
          if (y === GRADE - 1 || y === floor - 1 || y === floor) {
            g.set(x, y, z, m.floor2.xz(x, y, z), MAT_TIMBER);
          } else if (y >= 25 && isOuter) {
            const isTimberBand = (y >= floor - 3 && y <= floor + 3) || y >= 108;
            const brush = isTimberBand ? m.walnut.zy : m.quoin.zy;
            const mat = isTimberBand ? MAT_TIMBER : MAT_ASHLAR;
            g.set(x, y, z, brush(x, y, z), mat);
          }
        }
      }
    }
  }
  for (const [yLo, yHi, pad, brush, mat] of [
    [floor - 2, floor + 1, 2, m.trim.zy, MAT_ASHLAR],
    [109, 112, 2, m.walnut.zy, MAT_TIMBER],
  ]) {
    for (let y = yLo; y <= yHi; y += 1) {
      for (let z = oz0 - pad; z <= oz1 + pad; z += 1) {
        for (let x = ox0; x <= ox1 + pad; x += 1) {
          const dx = Math.max(0, x - ocx);
          const dz = Math.abs(z - ocz);
          const dSum = dx + dz;
          if (dx <= 18 + pad && dz <= 30 + pad && dSum <= 35 + pad && (dx > 18 || dz > 30 || dSum > 35)) {
            g.set(x, y, z, brush(x, y, z), mat);
          }
        }
      }
    }
  }

  // Tall Triple-Lancet Glazed Reading Windows on Turret East Front Facet (mullions at x=205..206, glass at 202.5)
  for (const [wy, wh] of [[28, 28], [74, 27]]) {
    clearRegion(g, 200, wy, 74, 208, wy + wh - 1, 94);
    if (!isFar) {
      for (const mz of [80, 88]) {
        fillRegion(g, 205, wy, mz, 206, wy + wh - 1, mz, m.walnut, MAT_TIMBER, 'zy');
      }
      for (const ty of [wy + Math.floor(wh * 0.36), wy + Math.floor(wh * 0.72)]) {
        fillRegion(g, 205, ty, 74, 206, ty, 94, m.walnut, MAT_TIMBER, 'zy');
      }
    }
    fillRegion(g, 202, wy - 2, 72, 208, wy - 1, 96, m.trim, MAT_ASHLAR, 'zy');
    stampCopperDripHoodX(g, 206, wy + wh, 84, 1, 11, 3, m);
    panes.push({
      gx: 202.5,
      gy: wy + wh * 0.5,
      gz: 84.5,
      rot: [0, Math.PI * 0.5, 0],
      size: [r3(19.6 * VS), r3((wh - 0.8) * VS)],
      tint: 0xe0f5fc,
    });
  }

  // Turret North Return (z = 54) & South Return (z = 114) Glazed Lancet Windows
  for (const [zRet, dirZ] of [[oz0, -1], [oz1, 1]]) {
    for (const [wy, wh] of [[30, 23], [76, 22]]) {
      carveScholarWindowZ(g, {
        wx: 183,
        wy,
        zWall: zRet,
        dirZ,
        halfW: 4,
        height: wh,
        arched: true,
        hoodProj: 3,
        isFar,
        m,
        panes,
        tint: 0xdcf3fb,
      });
    }
  }

  // Steep Octagonal Slate Spire with Copper Drip Eave (kinetic astrolabe finial sits on top at y = 153)
  for (let s = 0; s <= 40; s += 1) {
    const t = s / 40;
    const rx = Math.max(2, Math.round(21 * (1 - t)));
    const rz = Math.max(2, Math.round(32 * (1 - t)));
    const rSum = Math.max(3, Math.round(38 * (1 - t)));
    const y = 113 + s;
    const isCopperBand = s <= 1 || (s >= 33 && s <= 35);
    const isBrassTip = s > 35;
    const mat = isCopperBand || isBrassTip ? MAT_BRASS : MAT_TILE;
    const colFn = isBrassTip ? m.brass : (isCopperBand ? m.copper : m.roof.zy);
    for (let z = ocz - rz; z <= ocz + rz; z += 1) {
      for (let x = ox0 - 2; x <= ocx + rx; x += 1) {
        const dx = Math.max(0, x - ocx);
        const dz = Math.abs(z - ocz);
        if (dx <= rx && dz <= rz && dx + dz <= rSum) {
          g.set(x, y, z, colFn(x, y, z), mat);
        }
      }
    }
  }
  // Solid octagonal spire base collar at y = 153 supporting the separable kinetic astrolabe vane
  fillRegion(g, ocx - 1, 152, ocz - 1, ocx + 1, 153, ocz + 1, m.brass, MAT_BRASS);

  /* ==========================================================================
   * 6. SOUTH / FRONT STREET ELEVATION (`front` z = d): ASYMMETRIC SCHOLAR PORCH
   * ======================================================================== */
  for (const px of [27, 52, 78, 118, 146, 169]) {
    fillRegion(g, px - 4, 0, d + 1, px + 4, GRADE - 1, d + 6, m.plinth, MAT_STONE, 'xy');
    steppedPier(wallF, { center: px, base: GRADE, spring: 52, half: 3, stone: m.quoin.xy, trim: m.trim.xy });
    wallF(px - 2, 53, 1, px + 2, 101, 2, m.walnut, MAT_TIMBER);
    stampEaveCorbelBrace(wallF, px, plate, 7, m);
  }

  // Front pier banners on solid piers (px = 52 and px = 146), d = +5 iron crossbar + 1x1x1 brass pin rings
  for (const [bpx, tint] of [[52, m.bannerBurgundy], [146, m.bannerGold]]) {
    const rodY = 47;
    const barZ = d + 5;
    const banW = 6 * VS; // 0.375m (<= pier width 7 vox)
    const banH = 18 * VS; // 1.125m (bottom at y = 29, cleanly above water-table y = 24)
    fillRegion(g, bpx - 3, rodY, d + 2, bpx + 3, rodY, barZ, m.iron, MAT_IRON);
    for (const dx of [-2, 0, 2]) {
      g.set(bpx + dx, rodY, barZ, m.brass(bpx + dx, rodY, barZ), MAT_BRASS);
    }
    clothRaw.push({
      kind: 'banner',
      gx: bpx + 0.5,
      gy: rodY - (banH * 0.5) / VS,
      gz: barZ + 1.05,
      rot: [0, 0, 0],
      size: [r4(banW), r4(banH)],
      tint,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  fillRegion(g, 75, 0, d - 6, 121, GRADE - 1, d + 13, m.cobble, MAT_STONE, 'xz');
  fillRegion(g, 77, 0, d + 14, 119, GRADE - 3, d + 15, m.trim, MAT_ASHLAR, 'xz');
  fillRegion(g, 79, 0, d + 16, 117, GRADE - 6, d + 17, m.trim, MAT_ASHLAR, 'xz');

  for (const px of [78, 118]) {
    fillRegion(g, px - 2, GRADE, d + 10, px + 2, GRADE + 6, d + 13, m.quoin, MAT_ASHLAR, 'xy');
    fillRegion(g, px - 1, GRADE + 7, d + 10, px + 1, doorTopY + 3, d + 12, m.walnut, MAT_TIMBER, 'xy');
    fillRegion(g, px - 1, doorTopY - 4, d + 4, px + 1, doorTopY, d + 9, m.walnut, MAT_TIMBER, 'zy');
  }
  fillRegion(g, 73, doorTopY + 1, d + 1, 123, doorTopY + 3, d + 16, m.roofAlt, MAT_TILE, 'xy');
  fillRegion(g, 79, doorTopY + 4, d + 1, 117, doorTopY + 6, d + 15, m.roof, MAT_TILE, 'xy');
  fillRegion(g, 87, doorTopY + 7, d + 1, 109, doorTopY + 9, d + 14, m.roof, MAT_TILE, 'xy');
  fillRegion(g, 95, doorTopY + 10, d + 1, 101, doorTopY + 11, d + 14, m.copper, MAT_BRASS);
  fillRegion(g, 73, doorTopY + 2, d + 15, 123, doorTopY + 3, d + 16, m.copper, MAT_BRASS);

  // Asymmetric West Front Wing: 1F high-silled cataloguing window + covered night-return book-drop & waiting bench
  carveScholarWindowZ(g, {
    wx: 39,
    wy: 34,
    zWall: d,
    dirZ: 1,
    halfW: 6,
    height: 19,
    arched: true,
    withShutters: true,
    hoodProj: 4,
    isFar,
    m,
    panes,
    tint: 0xd9eff7,
  });
  clearRegion(g, 60, 29, d - 1, 68, 46, d);
  wallF(58, 28, 1, 70, 47, 2, m.quoin, MAT_ASHLAR);
  clearRegion(g, 60, 29, d + 1, 68, 46, d + 2);
  fillRegion(g, 61, 32, d - 1, 67, 34, d - 1, m.brass, MAT_BRASS);
  fillRegion(g, 61, 37, d - 1, 67, 44, d - 1, m.parchment, MAT_FABRIC, 'xy');
  wallF(58, 26, 1, 70, 27, 4, m.trim, MAT_ASHLAR);
  stampCopperDripHoodZ(g, 64, 48, d, 1, 7, 5, m);
  stampBrassLantern(g, 64, 43, d + 3, 64, d, m);
  fillRegion(g, 58, GRADE, d + 3, 60, GRADE + 5, d + 7, m.quoin, MAT_ASHLAR, 'xy');
  fillRegion(g, 68, GRADE, d + 3, 70, GRADE + 5, d + 7, m.quoin, MAT_ASHLAR, 'xy');
  fillRegion(g, 57, GRADE + 6, d + 2, 71, GRADE + 7, d + 8, m.plank, MAT_TIMBER, 'xz');

  // Asymmetric East Front Wing: Twin tall 1F arched reading-room windows + bracketed guild signboard & bunting
  for (const wx of [133, 158]) {
    carveScholarWindowZ(g, {
      wx,
      wy: 28,
      zWall: d,
      dirZ: 1,
      halfW: 6,
      height: 24,
      arched: true,
      hoodProj: 4,
      isFar,
      m,
      panes,
      tint: 0xdcf3fb,
    });
  }
  // Bracketed wrought-iron signboard arm with 1x1x1 brass pin rings for hanging scholar bunting
  fillRegion(g, 122, 51, d + 1, 123, 53, d + 15, m.iron, MAT_IRON);
  fillRegion(g, 122, 47, d + 1, 123, 50, d + 4, m.iron, MAT_FORGED);
  fillRegion(g, 122, 40, d + 4, 123, 49, d + 11, m.walnut, MAT_TIMBER, 'zy');
  fillRegion(g, 122, 42, d + 6, 123, 47, d + 9, m.brass, MAT_BRASS);
  // Hanging pennant on outer end of bracket (z = d + 12..15, pinned at y = 51 with brass rings)
  for (const dz of [12, 13, 15]) {
    g.set(123, 51, d + dz, m.brass(123, 51, d + dz), MAT_BRASS);
  }
  const signPenW = 5 * VS; // 0.3125m
  const signPenH = 16 * VS; // 1.0m
  clothRaw.push({
    kind: 'bunting',
    gx: 123.5,
    gy: 51.0 - (signPenH * 0.5) / VS,
    gz: d + 13.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [r4(signPenW), r4(signPenH)],
    tint: m.bannerBurgundy,
    pin: 'top',
    amplitude: 0.065,
  });
  stampBrassLantern(g, 77, 42, d + 14, 78, d + 12, m);

  // 2F Front Elevation: Cantilevered Rare-Folio Study Oriel above Porch (mullions at d+4, glass at d+1.5)
  for (const bx of [90, 106]) {
    wallF(bx - 1, 69, 1, bx + 1, 74, 4, m.walnut, MAT_TIMBER);
  }
  wallF(88, 74, 1, 108, 101, 4, m.walnut, MAT_TIMBER);
  clearRegion(g, 91, 77, d - 5, 105, 98, d + 5);
  if (!isFar) {
    fillRegion(g, 95, 77, d + 4, 95, 98, d + 4, m.walnut, MAT_TIMBER, 'xy');
    fillRegion(g, 101, 77, d + 4, 101, 98, d + 4, m.walnut, MAT_TIMBER, 'xy');
    fillRegion(g, 91, 88, d + 4, 105, 88, d + 4, m.walnut, MAT_TIMBER, 'xy');
  }
  wallF(87, 75, 1, 109, 76, 5, m.trim, MAT_ASHLAR);
  stampCopperDripHoodZ(g, mid, 101, d + 3, 1, 10, 3, m);
  panes.push({
    gx: mid + 0.5,
    gy: 87.5,
    gz: d + 1.5,
    rot: [0, 0, 0],
    size: [r3(14.0 * VS), r3(20.6 * VS)],
    tint: 0xe0f5fc,
  });

  for (const wx of [39, 64, 133, 158]) {
    carveScholarWindowZ(g, {
      wx,
      wy: 76,
      zWall: d,
      dirZ: 1,
      halfW: 6,
      height: 21,
      arched: true,
      withShutters: wx < mid,
      hoodProj: 4,
      isFar,
      m,
      panes,
      tint: 0xdcf3fb,
    });
  }

  stampCopperDownspoutZ(g, 31, d, 1, plate - 4, m, isFar);
  stampCopperDownspoutZ(g, 165, d, 1, plate - 4, m, isFar);

  /* ==========================================================================
   * 7. DEEP ANTI-RAIN ROOF, NORTH CLERESTORY MONITOR, DORMERS & EAVE LOCK
   * ======================================================================== */
  sculptAntiRainGableRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 36,
    kick: 3,
    over: 8,
    m,
  });

  stampFrontDormer(g, 56, plate, d, m, panes, isFar);
  stampFrontDormer(g, 140, plate, d, m, panes, isFar);
  stampNorthClerestoryMonitor(g, 122, 148, plate, c, m, panes, isFar);

  /* ==========================================================================
   * 8. MANDATORY CLEARANCE & WATERTIGHT EAVE ENFORCEMENT BEFORE FINALIZE
   * ======================================================================== */
  for (let x = a; x <= b; x += 1) {
    for (const zEdge of [c, d]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(x, y, zEdge)) g.set(x, y, zEdge, m.walnut.xy(x, y, zEdge), MAT_TIMBER);
      }
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (const xEdge of [a, b]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(xEdge, y, z)) g.set(xEdge, y, z, m.walnut.zy(xEdge, y, z), MAT_TIMBER);
      }
    }
  }

  // Re-clear front scholar portal cleanly
  fillRegion(g, mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, m.cobble, MAT_STONE, 'xz');
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 18);

  // Re-verify full >= 40-cell headroom above every stair tread, 1F approach, and 2F exit
  clearRegion(g, sx, GRADE, sz + 1, sx + stairWidth - 1, floor - 2, sz + 12);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const z1 = sz - i * stairRun;
    const z0 = z1 - stairRun + 1;
    clearRegion(g, sx, ty + 1, z0, sx + stairWidth - 1, plate - 4, z1);
  }
  clearRegion(g, sx, floor + 1, stairEndZ - 12, sx + stairWidth - 1, plate - 4, stairEndZ);

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBoundsGrid(g);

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
    hx: r4((stairWidth * 0.5) * VS),
    hz: r4((treads * stairRun * 0.5) * VS),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(15 * VS),
    hz: r4(3 * VS),
  });

  const winRects1F = Object.freeze([
    Object.freeze({ x: lx(39.5), z: lz(d - 1), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(133.5), z: lz(d - 1), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(158.5), z: lz(d - 1), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(41.5), z: lz(c + 2), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(126.5), z: lz(c + 2), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
  ]);

  const winRects2F = Object.freeze([
    Object.freeze({ x: lx(mid + 0.5), z: lz(d + 2), hx: r4(7 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(39.5), z: lz(d - 1), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(158.5), z: lz(d - 1), hx: r4(6 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(41.5), z: lz(c + 2), hx: r4(7 * VS), hz: r4(2.5 * VS) }),
    Object.freeze({ x: lx(155.5), z: lz(c + 2), hx: r4(7 * VS), hz: r4(2.5 * VS) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'antiquarian_scriptorium_and_vault_1f',
        kind: 'blueprint_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects1F,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'archival_bindery_and_reading_loft_2f',
        kind: 'blueprint_upper_loft',
        floorId: 1,
        floorY: upperMeters,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects2F,
        stairs: Object.freeze([stairRect]),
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
        tint: p.tint ?? 0xd8eff6,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        kind: cp.kind,
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...(cp.rot ?? [0, 0, 0])]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.06,
        phase: cp.phase ?? r3(idx * 0.73),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: a + 22, z: c + 16, tag: 'shaded_north_vellum_folio_stacks', reservedOnly: true }),
      Object.freeze({ floor: 0, x: 190, z: 84, tag: 'octagonal_oriel_folio_lectern', reservedOnly: true }),
      Object.freeze({ floor: 1, x: a + 24, z: c + 18, tag: 'clerestory_archival_bindery_bench', reservedOnly: true }),
      Object.freeze({ floor: 1, x: 188, z: 84, tag: 'upper_scriptorium_reading_desk', reservedOnly: true }),
    ]),
  });

  const effectiveCtx = { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 };
  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(assetId, g, { ...effectiveCtx, inspectGrid: undefined }, {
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
    interactionSockets,
    furnishingMeta,
    atomicSpec,
    fluidContainers,
    fluidSources,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }

  const vanePivotWorld = Object.freeze([lx(ocx + 0.5), ly(153), lz(ocz + 0.5)]);
  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: vanePivotWorld,
    }),
  ]);
  attachKineticChild(h, VANE_NODE, buildAstrolabeVaneSubGrid(m), vanePivotWorld, [ocx - 4, 153, ocz - 4], occ, effectiveCtx);

  const vaneTopWorldY = ly(164);
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: Math.max(r4(h.bounds.max.y + ORIGIN_Y), vaneTopWorldY), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.625,10.25,9.25],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.5],"yaw":0,"sizeM":[1.875,2.8125,0.5],"options":["bookery_portal"]},{"id":"stair_1_2","kind":"stair","at":[1.5,0,0],"yaw":0,"sizeM":[1,3.6,4],"options":["archive_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"antiquarian_walnut_bookery","floorId":0,"kind":"library","x":0,"z":0,"hx":4.3125,"hz":3.5,"floorY":0,"ceiling":3.125},{"roomId":"archival_bindery_clerestory_loft","floorId":1,"kind":"loft","x":0,"z":0,"hx":4.3125,"hz":3.5,"floorY":3.0,"ceiling":2.875}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"antiquarian_walnut_bookery","to":"archival_bindery_clerestory_loft"}],"targets":[{"id":"bookery_target","kind":"room","at":[0,0,0]},{"id":"loft_target","kind":"room","at":[0,3.0,0]}],"parts":[{"id":"entry_door","roomId":"antiquarian_walnut_bookery"},{"id":"finish_trim","roomId":"antiquarian_walnut_bookery"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"antiquarian_walnut_bookery","floorId":0,"kind":"library","x":0,"z":0,"hx":4.1875,"hz":3.5,"floorY":0,"ceiling":3.125},{"roomId":"archival_bindery_clerestory_loft","floorId":1,"kind":"loft","x":0,"z":0,"hx":4.3125,"hz":3.5,"floorY":3.0,"ceiling":2.875}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"antiquarian_walnut_bookery","to":"archival_bindery_clerestory_loft"}],"targets":[{"id":"bookery_target","kind":"room","at":[0.25,0,0]},{"id":"loft_target","kind":"room","at":[0,3.0,0]}],"parts":[{"id":"entry_door","roomId":"antiquarian_walnut_bookery"},{"id":"finish_trim","roomId":"antiquarian_walnut_bookery"}]},{"id":"bookery_portal","kind":"door","frame":"stone_arch","sizeM":[1.875,2.8125,0.5]},{"id":"archive_stair","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.0,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.atomicSpec = atomicSpec;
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
