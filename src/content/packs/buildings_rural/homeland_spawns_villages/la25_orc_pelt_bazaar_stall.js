/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_orc_pelt_bazaar_stall.js
 * Unified Single Gold Version (Batch L2-Arch #34) — Orcish Frontier Pelt Bazaar Stall:
 * `c6_homeland_orc_pelt_bazaar_stall` (毛皮市摊 / Steppe Pelt and Leather Market Stall).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `hide`, `fur`, `silk`, `forged_metal`,
 *   `iron`, `brass`, `emissive_lamp`, `emissive_rune`).
 * - Preserves grounded rough-basalt plinth (`minY = 0`), horned timber colonnade, stitched rawhide
 *   pitched canopy roof, curved tusk finials, pelt display counters, outdoor pelt drying racks,
 *   walkable front bazaar arcade & rear hide-curing counting room, dry closed-shell basalt tanning
 *   trough (`fluidContainers` + `fluidSources`, ZERO static water voxels), and steppe fire brazier.
 * - 16 thick-timber lattice windows carved cleanly with exterior mullions at `d = 0..1` and glass panes
 *   inset at `d = -3.0` (`+0.5` center offset on all 4 faces + attic gables carved after roof -> `0` occluded glass).
 * - 3 separable canonical-material kinetic child groups (`pelt_stall_storage_door`, `pelt_stall_horn_sign`,
 *   `pelt_stall_totem_lantern`) with exact `ctx.inspectGrid(subGrid, nodeName, voxelOffset)` registration.
 * - Zero floating/dropped/shifted/declipped cloth (`0.00` vox pin gap on forged-iron crossbars with brass
 *   collars at `t = -0.4, 0, +0.4`, awning valances tagged `kind: 'awning'`, drying-rack pelts tagged
 *   `kind: 'bunting'`, RGB tint channels `<= 0xf0`).
 * - Reconciled 8-socket `interactionSockets` + `atomicSpec.ports`, `storageProfile.slots === 16`,
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec` on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c6_homeland_orc_pelt_bazaar_stall';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // Basalt plinth top height (0.875m above ground y = 0)
const PLATE = 76; // Main eaves & horn-beam plate

const A = 24;
const B = 136;
const C = 28;
const D = 124;
const MID = Math.floor((A + B) / 2); // 80
const SPLIT_Z = 78; // Partition between front bazaar arcade (78..D) and rear counting/storage room (C..78)

const GRID_W = 160;
const GRID_H = 128;
const GRID_D = 152;

// Dry-masonry basalt hide-soaking & tanning trough inside front-east arcade bay (ZERO static water)
const VAT_X0 = B - 28; // 108
const VAT_X1 = B - 6;  // 130
const VAT_Z0 = SPLIT_Z + 12; // 90
const VAT_Z1 = SPLIT_Z + 26; // 104
const VAT_FLOOR_Y = GRADE + 3; // 17
const VAT_RIM_Y = GRADE + 11;  // 25

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_HIDE = 'hide';
const MAT_FUR = 'fur';
const MAT_SILK = 'silk';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const DOOR_NODE = 'pelt_stall_storage_door';
const SIGN_NODE = 'pelt_stall_horn_sign';
const LANTERN_NODE = 'pelt_stall_totem_lantern';

// Nominal occupied center: X = 0..159 (cx = 80.0), Z = 17..138 (cz = 78.0), Y = 0..127
const NOMINAL_CX = 80.0;
const NOMINAL_CZ = 78.0;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (vx, cx = NOMINAL_CX) => r4((vx - cx) * VS);
const toWorldY = (vy) => r4(vy * VS);
const toWorldZ = (vz, cz = NOMINAL_CZ) => r4((vz - cz) * VS);

const STORY1_M = r4((PLATE - GRADE) * VS); // 3.875m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

// Pure-data dry closed-shell basalt hide-soaking & tanning trough (ZERO static water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basalt_tanning_soak_vat',
    kind: 'basalt_tanning_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 680,
    spillRimY: toWorldY(VAT_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'basalt_tanning_soak_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toWorldX((VAT_X0 + VAT_X1 + 1) * 0.5),
          y: toWorldY(VAT_RIM_Y),
          z: toWorldZ((VAT_Z0 + VAT_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: 'basalt_tanning_soak_vat_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toWorldX(VAT_X1 - 2),
          y: toWorldY(VAT_RIM_Y + 6),
          z: toWorldZ((VAT_Z0 + VAT_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: -0.7, y: -0.7, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'basalt_tanning_soak_vat_source',
    kind: 'spout_inlet',
    containerId: 'basalt_tanning_soak_vat',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: toWorldX(VAT_X1 - 2),
      y: toWorldY(VAT_RIM_Y + 6),
      z: toWorldZ((VAT_Z0 + VAT_Z1 + 1) * 0.5),
    }),
    normal: Object.freeze({ x: -0.7, y: -0.7, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.0,
  depthM: 7.625,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'horned_timber_pelt_bazaar_arcade_facade',
      planeCoordM: 3.8125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'basalt_plinth_and_horned_post',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'basalt_dado_curing_shed_and_barrel_rack_facade',
      planeCoordM: -3.8125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'basalt_stepped_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_pelt_drying_rack_and_gable_facade',
      planeCoordM: -5.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.625,
      flushFace: false,
      cornerType: 'basalt_stepped_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_pelt_drying_rack_and_tanning_bay_facade',
      planeCoordM: 5.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.625,
      flushFace: false,
      cornerType: 'basalt_stepped_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'hide_room_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(38 * VS),
      localPos: Object.freeze([toWorldX(MID), toWorldY(GRADE + 1), toWorldZ(SPLIT_Z)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-5.0, -3.8125]),
    Object.freeze([5.0, -3.8125]),
    Object.freeze([5.0, 3.8125]),
    Object.freeze([-5.0, 3.8125]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'steppe_basalt_plinth' }),
    Object.freeze({ zone: 'dado', materialKey: MAT_ASHLAR, surfaceKit: 'rough_basalt_masonry' }),
    Object.freeze({ zone: 'upper_wall', materialKey: MAT_PLASTER, surfaceKit: 'smoked_clay_plaster' }),
    Object.freeze({ zone: 'frame', materialKey: MAT_TIMBER, surfaceKit: 'charred_pine_horn_truss' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_HIDE, surfaceKit: 'stitched_rawhide_canopy' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_horn_sign', kind: 'hanging_sign', side: 'front', localPos: Object.freeze([toWorldX(MID), toWorldY(GRADE + 58), toWorldZ(D + 5)]) }),
    Object.freeze({ id: 'fix_totem_lantern', kind: 'hanging_lantern', side: 'front', localPos: Object.freeze([toWorldX(MID), toWorldY(PLATE - 5), toWorldZ(SPLIT_Z + 18)]) }),
    Object.freeze({ id: 'fix_tanning_vat', kind: 'fluid_container', side: 'right', localPos: Object.freeze([toWorldX((VAT_X0 + VAT_X1 + 1) * 0.5), toWorldY(VAT_RIM_Y), toWorldZ((VAT_Z0 + VAT_Z1 + 1) * 0.5)]) }),
  ]),
});

function makeSocket(sockId, kind, label, pos, facing) {
  const [x, y, z] = pos;
  const dx = facing === '+X' ? 0.6 : facing === '-X' ? -0.6 : 0;
  const dz = facing === '+Z' ? 0.6 : facing === '-Z' ? -0.6 : 0;
  return Object.freeze({
    id: sockId,
    kind,
    label,
    position: Object.freeze([x, y, z]),
    facing,
    approachLocal: Object.freeze({ position: Object.freeze({ x: r3(x + dx), y, z: r3(z + dz) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: r3(x + dx * 1.2), y, z: r3(z + dz * 1.2) }) }),
  });
}

export const interactionSockets = Object.freeze([
  makeSocket('hide_room_door', 'door', '生皮储藏室木门', [toWorldX(MID), toWorldY(GRADE + 1), toWorldZ(SPLIT_Z)], '+Z'),
  makeSocket('pelt_trade_counter', 'counter', '狼皮鞍具交易柜台', [toWorldX(A + 16), toWorldY(GRADE + 1), toWorldZ(D - 2)], '+Z'),
  makeSocket('tanning_soak_trough', 'water', '东侧玄武岩硝皮水槽', [toWorldX((VAT_X0 + VAT_X1 + 1) * 0.5), toWorldY(GRADE + 1), toWorldZ(VAT_Z1 + 2)], '+Z'),
  makeSocket('pelt_bale_strongbox', 'storage', '铁箍毛皮货箱', [toWorldX(A + 20), toWorldY(GRADE + 1), toWorldZ(C + 16)], '+Z'),
  makeSocket('leather_curing_bench', 'station', '熟皮刮削工作台', [toWorldX(B - 25), toWorldY(GRADE + 1), toWorldZ(C + 16)], '+Z'),
  makeSocket('trader_fur_stool', 'seat', '兽皮木墩座', [toWorldX(A + 23), toWorldY(GRADE + 1), toWorldZ(C + 25)], '-Z'),
  makeSocket('bazaar_barter_tally', 'text', '草原皮货以物易物牌', [toWorldX(MID - 22), toWorldY(GRADE + 22), toWorldZ(SPLIT_Z + 2)], '+Z'),
  makeSocket('hearth_brazier_warmth', 'light', '玄武岩暖炉火盆', [toWorldX(B - 14), toWorldY(GRADE + 1), toWorldZ(D - 10)], '+Z'),
]);

export const furnishingMeta = Object.freeze({
  style: 'steppe_nomad_pelt_bazaar',
  furniture: Object.freeze([
    Object.freeze({ id: 'pelt_display_counter', kind: 'counter', label: '熏松木皮货交易案' }),
    Object.freeze({ id: 'basalt_tanning_vat', kind: 'basin', label: '玄武岩硝皮浸水槽' }),
    Object.freeze({ id: 'pelt_bale_strongbox', kind: 'chest', label: '铁箍毛皮货箱' }),
    Object.freeze({ id: 'leather_curing_bench', kind: 'workbench', label: '熟皮刮削工作台' }),
    Object.freeze({ id: 'steppe_fire_brazier', kind: 'brazier', label: '玄武岩暖炉火盆' }),
  ]),
  storageProfile: Object.freeze({
    kind: 'pelt_bale_strongbox',
    slots: 16,
  }),
  interactionSockets,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(MID - 13), toWorldY(GRADE + 1), toWorldZ(SPLIT_Z - 1)]),
    amplitude: 1.45,
    speed: 2.0,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toWorldX(MID + 0.5), toWorldY(GRADE + 59), toWorldZ(D + 5.5)]),
    amplitude: 0.14,
    speed: 1.5,
    phase: 0.3,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(MID + 0.5), toWorldY(PLATE - 4), toWorldZ(SPLIT_Z + 18.5)]),
    amplitude: 0.15,
    speed: 1.35,
    phase: 1.2,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hide_room_door',
      kind: 'door',
      socket: 'hide_room_door',
      node: DOOR_NODE,
      at: Object.freeze([toWorldX(MID), toWorldY(GRADE + 1), toWorldZ(SPLIT_Z)]),
    }),
    Object.freeze({
      id: 'pelt_trade_counter',
      kind: 'counter',
      socket: 'pelt_trade_counter',
      at: Object.freeze([toWorldX(A + 16), toWorldY(GRADE + 1), toWorldZ(D - 2)]),
    }),
    Object.freeze({
      id: 'tanning_soak_trough',
      kind: 'water',
      socket: 'tanning_soak_trough',
      at: Object.freeze([toWorldX((VAT_X0 + VAT_X1 + 1) * 0.5), toWorldY(VAT_RIM_Y), toWorldZ((VAT_Z0 + VAT_Z1 + 1) * 0.5)]),
    }),
    Object.freeze({
      id: 'pelt_bale_strongbox',
      kind: 'storage',
      socket: 'pelt_bale_strongbox',
      at: Object.freeze([toWorldX(A + 20), toWorldY(GRADE + 1), toWorldZ(C + 16)]),
      accepts: Object.freeze(['pelt', 'leather', 'bone', 'tinder']),
      slots: 16,
    }),
    Object.freeze({
      id: 'leather_curing_bench',
      kind: 'station',
      socket: 'leather_curing_bench',
      domain: 'leatherworking',
      at: Object.freeze([toWorldX(B - 25), toWorldY(GRADE + 1), toWorldZ(C + 16)]),
    }),
    Object.freeze({
      id: 'trader_fur_stool',
      kind: 'seat',
      socket: 'trader_fur_stool',
      at: Object.freeze([toWorldX(A + 23), toWorldY(GRADE + 1), toWorldZ(C + 25)]),
    }),
    Object.freeze({
      id: 'bazaar_barter_tally',
      kind: 'text',
      socket: 'bazaar_barter_tally',
      at: Object.freeze([toWorldX(MID - 22), toWorldY(GRADE + 22), toWorldZ(SPLIT_Z + 2)]),
    }),
    Object.freeze({
      id: 'hearth_brazier_warmth',
      kind: 'light',
      socket: 'hearth_brazier_warmth',
      at: Object.freeze([toWorldX(B - 14), toWorldY(GRADE + 8), toWorldZ(D - 10)]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'orc_steppe',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'orc_pelt_bazaar_stall',
  name: '毛皮市摊',
  nameEn: 'Steppe Pelt and Leather Market Stall',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: 0,
  frontageSpec,
});

function buildInteriorMeta() {
  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([STORY1_M]),
    doorClearanceMeters: Object.freeze({
      width: r4(28 * VS),
      height: r4(38 * VS),
    }),
    doorBaseY: toWorldY(GRADE + 1),
    door: Object.freeze({
      cellX: MID,
      cellY: GRADE,
      cellZ: D,
      widthCells: 32,
      heightCells: 42,
    }),
    footprintMeters: Object.freeze([
      r4((B - A - 6) * VS),
      r4((D - C - 6) * VS),
    ]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'orc_pelt_bazaar_aisle',
        name: '前敞毛皮货摊通道',
        floor: 0,
        floorY: toWorldY(GRADE),
        ceilingM: STORY1_M,
        kind: 'bazaar_market_aisle',
      }),
      Object.freeze({
        id: 'rear_hide_counting_room',
        name: '后侧贮皮结算间',
        floor: 0,
        floorY: toWorldY(GRADE),
        ceilingM: STORY1_M,
        kind: 'pelt_storage_counting_room',
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta();

function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 1;
  return (x, y, z) => {
    if (plane === 'xy') return fn(x, y, Math.floor(z / qAxis) * qAxis);
    if (plane === 'zy') return fn(Math.floor(x / qAxis) * qAxis, y, z);
    return fn(x, Math.floor(y / qAxis) * qAxis, z);
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupied(g) {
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
  };
}

function createGridMapper(occ) {
  return {
    toX: (x) => r4((x - occ.cx) * VS),
    toY: (y) => r4((y - occ.minY) * VS),
    toZ: (z) => r4((z - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
  };
}

function makeFurPelt(baseHex, tipHex) {
  const lo = shadeColorHex(baseHex, 0.88);
  const hi = shadeColorHex(tipHex, 1.04);
  return (x, y, z) => {
    const h = (Math.floor(x / 3) + Math.floor(y / 3) + Math.floor(z / 3)) % 5;
    if (h === 0) return lo;
    if (h === 4) return hi;
    return baseHex;
  };
}

function makePalette() {
  return {
    basaltXY: orthoPaint('ashlar', 0x5c5550, 'xy', { courseH: 6, blockW: 12 }),
    basaltZY: orthoPaint('ashlar', 0x5c5550, 'zy', { courseH: 6, blockW: 12 }),
    basaltXZ: orthoPaint('ashlar', 0x58524d, 'xz', { blockW: 10, blockD: 10 }),
    basaltDarkXY: orthoPaint('ashlar', 0x453f3b, 'xy', { courseH: 6, blockW: 12 }),
    basaltDarkZY: orthoPaint('ashlar', 0x453f3b, 'zy', { courseH: 6, blockW: 12 }),
    basaltDarkFlat: 0x453f3b,
    timberXY: orthoPaint('timber', 0x4b3322, 'xy'),
    timberZY: orthoPaint('timber', 0x4b3322, 'zy'),
    timberFlat: 0x4b3322,
    timberLightXY: orthoPaint('timber', 0x6b4a30, 'xy'),
    timberLightZY: orthoPaint('timber', 0x6b4a30, 'zy'),
    timberLightFlat: 0x6b4a30,
    plankFloorXZ: orthoPaint('timber', 0x5c3e28, 'xz'),
    plasterXY: orthoPaint('plaster', 0x9c886e, 'xy', { variance: 0.06 }),
    plasterZY: orthoPaint('plaster', 0x9c886e, 'zy', { variance: 0.06 }),
    hideRoof: (x, _y, z) => ((Math.floor(x / 18) + Math.floor(z / 16)) % 2 === 0 ? 0x8c5630 : 0x734224),
    hideRidge: (x, _y, z) => ((Math.floor(x / 16) + Math.floor(z / 14)) % 2 === 0 ? 0x9e3d28 : 0x7d2d1d),
    furWolf: makeFurPelt(0x6e6a66, 0x8f8a82),
    furBear: makeFurPelt(0x4a3222, 0x694932),
    furBoar: makeFurPelt(0x7c462a, 0x9c5e3a),
    furCrimson: makeFurPelt(0x8e2c24, 0xb03c30),
    ivoryBone: paint('plaster', 0xdcd0b4, { variance: 0.04 }),
    ivoryFlat: 0xdcd0b4,
    iron: paint('metal', 0x323438, { variance: 0.05 }),
    ironFlat: 0x323438,
    brass: paint('metal', 0xb08238, { variance: 0.05 }),
    brassBright: 0xc29442,
    strapFlat: 0x2f1e14,
    lamp: 0xf0be64,
    fireGlow: 0xee8a34,
    runeAmber: 0xf0b24a,
  };
}

function drawCurvedTusk(g, x0, y0, z0, dx, dy, dz, steps, rStart, rEnd, P) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const curve = Math.sin(t * Math.PI * 0.65);
    const px = Math.round(x0 + dx * t);
    const py = Math.round(y0 + dy * t + curve * 5);
    const pz = Math.round(z0 + dz * t);
    const r = Math.max(1, Math.round(rStart * (1 - t) + rEnd * t));
    clampBox(g, px - r, py - r, pz - r, px + r, py + r, pz + r, P.ivoryBone, MAT_ASHLAR);
  }
}

function drawBoneLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 4, cz, cx, topY, cz, P.ironFlat, MAT_METAL);
  clampBox(g, cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, P.ivoryFlat, MAT_ASHLAR);
  clampBox(g, cx - 1, topY - 11, cz - 1, cx + 1, topY - 7, cz + 1, P.lamp, MAT_LAMP);
  clampBox(g, cx - 2, topY - 11, cz - 2, cx - 2, topY - 7, cz - 2, P.ivoryFlat, MAT_ASHLAR);
  clampBox(g, cx + 2, topY - 11, cz - 2, cx + 2, topY - 7, cz - 2, P.ivoryFlat, MAT_ASHLAR);
  clampBox(g, cx - 2, topY - 11, cz + 2, cx - 2, topY - 7, cz + 2, P.ivoryFlat, MAT_ASHLAR);
  clampBox(g, cx + 2, topY - 11, cz + 2, cx + 2, topY - 7, cz + 2, P.ivoryFlat, MAT_ASHLAR);
  clampBox(g, cx - 1, topY - 13, cz - 1, cx + 1, topY - 12, cz + 1, P.ironFlat, MAT_METAL);
}

function drawRolledPelt(g, x0, y0, z0, lenX, lenZ, furFn, P) {
  clampBox(g, x0, y0, z0, x0 + lenX, y0 + 4, z0 + lenZ, furFn, MAT_FUR);
  clampBox(g, x0 + 1, y0 + 5, z0 + 1, x0 + lenX - 1, y0 + 5, z0 + lenZ - 1, furFn, MAT_FUR);
  if (lenX >= lenZ) {
    const mx = Math.floor(x0 + lenX / 2);
    clampBox(g, mx - 1, y0, z0, mx + 1, y0 + 5, z0 + lenZ, P.strapFlat, MAT_HIDE);
  } else {
    const mz = Math.floor(z0 + lenZ / 2);
    clampBox(g, x0, y0, mz - 1, x0 + lenX, y0 + 5, mz + 1, P.strapFlat, MAT_HIDE);
  }
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, P.ironFlat, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, P.ironFlat, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, P.ironFlat, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, P.brassBright, MAT_BRASS);
  }
}

function carveThickTimberWindow(g, face, plane, uCenter, vBase, halfW, winH, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // 1. Heavy protruding timber sill, lintel, jambs & ivory corner rivets FIRST
  wf(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.timberFlat, MAT_TIMBER);
  wf(u0 - 3, vTop + 1, -2, u1 + 3, vTop + 3, 4, P.timberFlat, MAT_TIMBER);
  wf(u0 - 2, vBase, -1, u0 - 1, vTop, 2, P.timberFlat, MAT_TIMBER);
  wf(u1 + 1, vBase, -1, u1 + 2, vTop, 2, P.timberFlat, MAT_TIMBER);
  wf(u0 - 2, vTop + 1, 4, u0 - 1, vTop + 2, 5, P.ivoryFlat, MAT_ASHLAR);
  wf(u1 + 1, vTop + 1, 4, u1 + 2, vTop + 2, 5, P.ivoryFlat, MAT_ASHLAR);

  // 2. Carve unobstructed reveal cavity AFTER frame (d = -6..+2)
  const p0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const p1 = side ? [plane + sign * 2, vTop, u1] : [u1, vTop, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior timber mullion & forged-iron crossbar strictly at d = 0..1
  wf(uCenter, vBase, 0, uCenter, vTop, 1, P.timberFlat, MAT_TIMBER);
  const vMid = vBase + Math.floor(winH * 0.5);
  wf(u0, vMid, 0, u1, vMid, 1, P.ironFlat, MAT_METAL);

  // 4. Register translucent glass pane cleanly inside empty air reveal at d = -3.0 (0% occlusion)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + winH * 0.5 + 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((winH - 1) * VS)],
    tint: 0xd8cdb0,
    opacity: 0.42,
  });
}

function drawPeltDryingRack(g, x0, z0, furFn, P, outSide, clothSpecs, tint, phase) {
  // Grounded basalt boulder pedestals down to gy = 0
  clampBox(g, x0 - 2, 0, z0 - 2, x0 + 2, GRADE + 4, z0 + 2, P.basaltDarkFlat, MAT_STONE);
  clampBox(g, x0 - 2, 0, z0 + 20, x0 + 2, GRADE + 4, z0 + 24, P.basaltDarkFlat, MAT_STONE);
  // A-frame timber posts
  clampBox(g, x0 - 1, GRADE + 4, z0 - 1, x0 + 1, GRADE + 40, z0 + 1, P.timberFlat, MAT_TIMBER);
  clampBox(g, x0 - 1, GRADE + 4, z0 + 21, x0 + 1, GRADE + 40, z0 + 23, P.timberFlat, MAT_TIMBER);
  // Top & bottom crossbars with bone end-caps + brass lacing collars at t = -0.4, 0, +0.4
  const rodY = GRADE + 36;
  clampBox(g, x0 - 1, rodY - 1, z0 - 4, x0 + 1, rodY + 1, z0 + 26, P.timberFlat, MAT_TIMBER);
  clampBox(g, x0 - 1, GRADE + 10, z0 - 2, x0 + 1, GRADE + 12, z0 + 24, P.timberFlat, MAT_TIMBER);
  clampBox(g, x0 - 1, rodY, z0 - 6, x0 + 1, rodY + 1, z0 - 5, P.ivoryFlat, MAT_ASHLAR);
  clampBox(g, x0 - 1, rodY, z0 + 27, x0 + 1, rodY + 1, z0 + 28, P.ivoryFlat, MAT_ASHLAR);
  // Stretched thick fur hide laced inside frame
  clampBox(g, x0, GRADE + 13, z0 + 3, x0 + 1, GRADE + 34, z0 + 19, furFn, MAT_FUR);
  // Contrasting brass lacing pegs along crossbar at exact cloth pin points (0.00 pin gap)
  const zMid = z0 + 11;
  const clothW = 1.0; // 16 vox
  const clothH = 1.25; // 20 vox
  const outX = x0 + (outSide < 0 ? -2 : 2);
  clampBox(g, Math.min(x0, outX), rodY, z0 - 2, Math.max(x0, outX), rodY + 1, z0 + 24, P.timberFlat, MAT_TIMBER);
  for (const frac of [-0.4, 0, 0.4]) {
    const cz = Math.round(zMid + frac * 16);
    clampBox(g, outX, rodY, cz - 1, outX, rodY + 1, cz + 1, P.brassBright, MAT_BRASS);
  }
  clothSpecs.push({
    kind: 'bunting',
    pos: [outX + (outSide < 0 ? 0.25 : 0.75), rodY + 0.5 - (clothH * 0.5) / VS, zMid + 0.5],
    size: [clothW, clothH],
    rotation: [0, outSide < 0 ? -Math.PI * 0.5 : Math.PI * 0.5, 0],
    tint,
    phase,
  });
}

// Separable canonical-material kinetic submeshes
function buildStorageDoorSubGrid(P) {
  // Swung open inward along the left jamb of the rear curing-room doorway so corridor is 100% passable
  const sg = new VoxelCraftGrid(4, 36, 18, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 3, 35, 17, P.timberFlat, MAT_TIMBER);
  sg.box(1, 2, 2, 2, 33, 15, P.timberLightFlat, MAT_TIMBER);
  for (const sy of [6, 18, 30]) {
    sg.box(0, sy, 0, 3, sy + 1, 17, P.ironFlat, MAT_METAL);
  }
  sg.box(0, 15, 13, 3, 19, 15, P.brassBright, MAT_BRASS);
  return sg;
}

function buildHornSignSubGrid(P) {
  const sg = new VoxelCraftGrid(27, 15, 6, { voxelSizeMeters: VS });
  // Iron suspension chains
  sg.box(4, 11, 2, 5, 14, 3, P.ironFlat, MAT_METAL);
  sg.box(21, 11, 2, 22, 14, 3, P.ironFlat, MAT_METAL);
  // Bone-framed merchant signboard with crimson fur emblem
  sg.box(1, 1, 1, 25, 10, 4, P.timberLightFlat, MAT_TIMBER);
  sg.box(0, 0, 0, 26, 1, 5, P.ivoryFlat, MAT_ASHLAR);
  sg.box(0, 10, 0, 26, 11, 5, P.ivoryFlat, MAT_ASHLAR);
  sg.box(0, 1, 0, 1, 10, 5, P.ivoryFlat, MAT_ASHLAR);
  sg.box(25, 1, 0, 26, 10, 5, P.ivoryFlat, MAT_ASHLAR);
  sg.box(7, 3, 4, 19, 8, 5, P.furCrimson, MAT_FUR);
  sg.box(10, 5, 5, 16, 6, 5, P.ivoryFlat, MAT_ASHLAR);
  return sg;
}

function buildTotemLanternSubGrid(P) {
  const sg = new VoxelCraftGrid(6, 14, 6, { voxelSizeMeters: VS });
  sg.box(2, 9, 2, 3, 13, 3, P.ironFlat, MAT_METAL);
  sg.box(1, 7, 1, 4, 8, 4, P.ivoryFlat, MAT_ASHLAR);
  sg.box(2, 2, 2, 3, 6, 3, P.lamp, MAT_LAMP);
  sg.box(1, 2, 1, 1, 6, 1, P.ivoryFlat, MAT_ASHLAR);
  sg.box(4, 2, 1, 4, 6, 1, P.ivoryFlat, MAT_ASHLAR);
  sg.box(1, 2, 4, 1, 6, 4, P.ivoryFlat, MAT_ASHLAR);
  sg.box(4, 2, 4, 4, 6, 4, P.ivoryFlat, MAT_ASHLAR);
  sg.box(1, 0, 1, 4, 1, 4, P.ironFlat, MAT_METAL);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minY - occ.minY) * VS;
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + shiftX);
      buf.bounds.min.y = r4(buf.bounds.min.y + shiftY);
      buf.bounds.min.z = r4(buf.bounds.min.z + shiftZ);
      buf.bounds.max.x = r4(buf.bounds.max.x + shiftX);
      buf.bounds.max.y = r4(buf.bounds.max.y + shiftY);
      buf.bounds.max.z = r4(buf.bounds.max.z + shiftZ);
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: pivotWorld },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

function buildOrcPeltBazaar(g, P, glassSpecs, clothSpecs) {
  // 1. SOLID GROUNDED FOUNDATION PLINTH & ENTRY STEPS (100% solid down to gy = 0)
  clampBox(g, A - 4, 0, C - 4, B + 4, GRADE, D + 4, P.basaltXZ, MAT_STONE);
  clampBox(g, A - 6, 0, C - 6, B + 6, GRADE - 3, D + 6, P.basaltDarkXY, MAT_STONE);
  clampBox(g, A + 2, GRADE - 1, C + 2, B - 2, GRADE, SPLIT_Z - 1, P.plankFloorXZ, MAT_TIMBER);
  clampBox(g, A + 2, GRADE - 1, SPLIT_Z, B - 2, GRADE, D - 1, P.basaltXZ, MAT_STONE);

  // Front wide rough-stone entry stair apron (solid down to gy = 0)
  clampBox(g, MID - 22, 0, D + 5, MID + 22, GRADE - 2, D + 9, P.basaltXZ, MAT_STONE);
  clampBox(g, MID - 24, 0, D + 10, MID + 24, GRADE - 5, D + 13, P.basaltDarkXY, MAT_STONE);
  clampBox(g, MID - 26, 0, D + 4, MID - 22, GRADE + 6, D + 11, P.basaltDarkXY, MAT_STONE);
  clampBox(g, MID + 22, 0, D + 4, MID + 26, GRADE + 6, D + 11, P.basaltDarkXY, MAT_STONE);

  // 2. REAR CURING & COUNTING ROOM ENCLOSED WALLS (z = C..SPLIT_Z)
  clampBox(g, A, GRADE + 1, C, B, GRADE + 18, C + 3, P.basaltXY, MAT_ASHLAR);
  clampBox(g, A, GRADE + 19, C, B, PLATE, C + 3, P.plasterXY, MAT_PLASTER);
  clampBox(g, A, GRADE + 1, C, A + 3, GRADE + 18, SPLIT_Z, P.basaltZY, MAT_ASHLAR);
  clampBox(g, A, GRADE + 19, C, A + 3, PLATE, SPLIT_Z, P.plasterZY, MAT_PLASTER);
  clampBox(g, B - 3, GRADE + 1, C, B, GRADE + 18, SPLIT_Z, P.basaltZY, MAT_ASHLAR);
  clampBox(g, B - 3, GRADE + 19, C, B, PLATE, SPLIT_Z, P.plasterZY, MAT_PLASTER);

  // Interior partition wall between front bazaar arcade and rear counting room
  clampBox(g, A + 3, GRADE + 1, SPLIT_Z - 2, B - 3, PLATE, SPLIT_Z, P.timberLightXY, MAT_TIMBER);
  g.clearBox(MID - 14, GRADE + 1, SPLIT_Z - 4, MID + 14, GRADE + 40, SPLIT_Z + 2);
  clampBox(g, MID - 16, GRADE + 1, SPLIT_Z - 3, MID - 14, GRADE + 42, SPLIT_Z + 1, P.timberFlat, MAT_TIMBER);
  clampBox(g, MID + 14, GRADE + 1, SPLIT_Z - 3, MID + 16, GRADE + 42, SPLIT_Z + 1, P.timberFlat, MAT_TIMBER);
  clampBox(g, MID - 18, GRADE + 40, SPLIT_Z - 3, MID + 18, GRADE + 44, SPLIT_Z + 1, P.timberFlat, MAT_TIMBER);
  // Glowing tribal rune emblem inset on interior doorway lintel + barter tally board beside doorway
  clampBox(g, MID - 4, GRADE + 41, SPLIT_Z + 1, MID + 4, GRADE + 43, SPLIT_Z + 2, P.runeAmber, MAT_RUNE);
  clampBox(g, MID - 26, GRADE + 16, SPLIT_Z + 1, MID - 18, GRADE + 28, SPLIT_Z + 2, P.timberFlat, MAT_TIMBER);
  clampBox(g, MID - 25, GRADE + 17, SPLIT_Z + 2, MID - 19, GRADE + 27, SPLIT_Z + 2, P.ivoryFlat, MAT_HIDE);

  // Horizontal heavy timber belt courses on enclosed walls
  clampBox(g, A - 1, GRADE + 17, C - 1, B + 1, GRADE + 20, C + 4, P.timberFlat, MAT_TIMBER);
  clampBox(g, A - 1, PLATE - 4, C - 1, B + 1, PLATE + 1, C + 4, P.timberFlat, MAT_TIMBER);
  clampBox(g, A - 1, GRADE + 17, C - 1, A + 4, GRADE + 20, SPLIT_Z + 1, P.timberFlat, MAT_TIMBER);
  clampBox(g, B - 4, GRADE + 17, C - 1, B + 1, GRADE + 20, SPLIT_Z + 1, P.timberFlat, MAT_TIMBER);

  // 3. FRONT & SIDE OPEN-AIR BAZAAR COLONNADE & HEAVY HORNED COLUMNS (gy = 0)
  for (const cx of [A, A + 32, B - 32, B]) {
    clampBox(g, cx - 4, 0, D - 4, cx + 4, GRADE + 10, D + 4, P.basaltDarkXY, MAT_STONE);
    clampBox(g, cx - 3, GRADE + 11, D - 3, cx + 3, GRADE + 14, D + 3, P.basaltXY, MAT_ASHLAR);
    clampBox(g, cx - 2, GRADE + 14, D - 2, cx + 2, PLATE + 2, D + 2, P.timberXY, MAT_TIMBER);
    clampBox(g, cx - 3, GRADE + 26, D - 3, cx + 3, GRADE + 28, D + 3, P.iron, MAT_METAL);
    clampBox(g, cx - 3, PLATE - 10, D - 3, cx + 3, PLATE - 8, D + 3, P.iron, MAT_METAL);
  }

  const midSideZ = SPLIT_Z + 22;
  for (const sx of [A, B]) {
    clampBox(g, sx - 4, 0, midSideZ - 4, sx + 4, GRADE + 10, midSideZ + 4, P.basaltDarkZY, MAT_STONE);
    clampBox(g, sx - 2, GRADE + 11, midSideZ - 2, sx + 2, PLATE + 2, midSideZ + 2, P.timberZY, MAT_TIMBER);
    clampBox(g, sx - 3, PLATE - 10, midSideZ - 3, sx + 3, PLATE - 8, midSideZ + 3, P.iron, MAT_METAL);
  }

  // Heavy top eaves plate beams wrapping all 4 facades
  clampBox(g, A - 3, PLATE - 4, D - 3, B + 3, PLATE + 2, D + 3, P.timberFlat, MAT_TIMBER);
  clampBox(g, A - 3, PLATE - 4, C - 3, A + 3, PLATE + 2, D + 3, P.timberFlat, MAT_TIMBER);
  clampBox(g, B - 3, PLATE - 4, C - 3, B + 3, PLATE + 2, D + 3, P.timberFlat, MAT_TIMBER);

  // Front central arched entrance truss (kinetic `pelt_stall_horn_sign` hangs cleanly under arch!)
  const frontWF = semanticWallFrame(g, 'front', D, MAT_TIMBER);
  archRing(frontWF, {
    center: MID,
    spring: GRADE + 38,
    radius: 22,
    thickness: 5,
    depth: 5,
    stone: P.timberFlat,
    joint: P.ironFlat,
    key: P.ivoryFlat,
  });

  // Curved Orcish decorative tusks projecting from front corner columns
  drawCurvedTusk(g, A, PLATE - 4, D + 2, -8, 12, 10, 12, 2, 1, P);
  drawCurvedTusk(g, B, PLATE - 4, D + 2, 8, 12, 10, 12, 2, 1, P);
  drawCurvedTusk(g, A + 32, PLATE - 6, D + 3, -5, 10, 11, 10, 2, 1, P);
  drawCurvedTusk(g, B - 32, PLATE - 6, D + 3, 5, 10, 11, 10, 2, 1, P);

  // 4. FRONT & SIDE PELT DISPLAY COUNTERS, DRY BASALT TANNING TROUGH & BRAZIER
  // Left front sales counter (x = A+5..A+27, z = D-8..D+2)
  clampBox(g, A + 5, 0, D - 7, A + 27, GRADE + 14, D + 1, P.basaltXY, MAT_STONE);
  clampBox(g, A + 4, GRADE + 15, D - 8, A + 28, GRADE + 18, D + 3, P.timberLightXY, MAT_TIMBER);
  drawRolledPelt(g, A + 6, GRADE + 19, D - 6, 8, 6, P.furWolf, P);
  drawRolledPelt(g, A + 16, GRADE + 19, D - 6, 9, 6, P.furBear, P);
  drawRolledPelt(g, A + 10, GRADE + 25, D - 5, 10, 5, P.furCrimson, P);

  // Right front sales counter & brass trade balance
  clampBox(g, B - 27, 0, D - 7, B - 5, GRADE + 14, D + 1, P.basaltXY, MAT_STONE);
  clampBox(g, B - 28, GRADE + 15, D - 8, B - 4, GRADE + 18, D + 3, P.timberLightXY, MAT_TIMBER);
  drawRolledPelt(g, B - 26, GRADE + 19, D - 6, 9, 6, P.furBoar, P);
  clampBox(g, B - 16, GRADE + 19, D - 3, B - 15, GRADE + 29, D - 2, P.brassBright, MAT_BRASS);
  clampBox(g, B - 20, GRADE + 28, D - 3, B - 11, GRADE + 29, D - 2, P.brassBright, MAT_BRASS);
  clampBox(g, B - 21, GRADE + 23, D - 4, B - 19, GRADE + 24, D - 1, P.brass, MAT_BRASS);
  clampBox(g, B - 12, GRADE + 23, D - 4, B - 10, GRADE + 24, D - 1, P.brass, MAT_BRASS);

  // Left open-arcade pelt display bench
  clampBox(g, A - 2, 0, SPLIT_Z + 4, A + 7, GRADE + 12, midSideZ - 4, P.basaltDarkZY, MAT_STONE);
  clampBox(g, A - 3, GRADE + 13, SPLIT_Z + 3, A + 8, GRADE + 15, midSideZ - 3, P.timberFlat, MAT_TIMBER);
  drawRolledPelt(g, A - 1, GRADE + 16, SPLIT_Z + 5, 6, 10, P.furBear, P);

  // East Arcade Dry Closed-Shell Basalt Tanning & Hide-Soaking Trough (ZERO static water voxels!)
  clampBox(g, VAT_X0, 0, VAT_Z0, VAT_X1, VAT_RIM_Y, VAT_Z1, P.basaltXY, MAT_ASHLAR);
  clampBox(g, VAT_X0 - 1, VAT_RIM_Y - 1, VAT_Z0 - 1, VAT_X1 + 1, VAT_RIM_Y, VAT_Z1 + 1, P.basaltDarkFlat, MAT_ASHLAR);
  g.clearBox(VAT_X0 + 3, VAT_FLOOR_Y, VAT_Z0 + 3, VAT_X1 - 3, VAT_RIM_Y + 2, VAT_Z1 - 3);
  clampBox(g, VAT_X0 + 3, 0, VAT_Z0 + 3, VAT_X1 - 3, VAT_FLOOR_Y - 1, VAT_Z1 - 3, P.basaltDarkFlat, MAT_STONE);
  // Wooden eave tanning-liquor chute above trough
  clampBox(g, VAT_X1 + 1, VAT_RIM_Y + 5, Math.floor((VAT_Z0 + VAT_Z1) * 0.5) - 1, VAT_X1 + 3, PLATE - 4, Math.floor((VAT_Z0 + VAT_Z1) * 0.5) + 1, P.timberLightFlat, MAT_TIMBER);
  clampBox(g, VAT_X1 - 3, VAT_RIM_Y + 5, Math.floor((VAT_Z0 + VAT_Z1) * 0.5) - 1, VAT_X1 + 2, VAT_RIM_Y + 7, Math.floor((VAT_Z0 + VAT_Z1) * 0.5) + 1, P.timberLightFlat, MAT_TIMBER);

  // Steppe Fire Brazier inside Front-East Arcade (x = B-18..B-10, z = D-15..D-9)
  clampBox(g, B - 18, GRADE + 1, D - 15, B - 10, GRADE + 7, D - 9, P.basaltDarkFlat, MAT_STONE);
  clampBox(g, B - 17, GRADE + 8, D - 14, B - 11, GRADE + 9, D - 10, P.ironFlat, MAT_METAL);
  g.clearBox(B - 16, GRADE + 8, D - 13, B - 12, GRADE + 9, D - 11);
  clampBox(g, B - 15, GRADE + 8, D - 13, B - 13, GRADE + 10, D - 11, P.fireGlow, MAT_LAMP);

  // 5. FOUR-FACADE STEPPED PIERS & REAR/SIDE PENETRATING WINDOWS
  const rearWF = semanticWallFrame(g, 'rear', C, MAT_STONE);
  const leftWF = semanticWallFrame(g, 'left', A, MAT_STONE);
  const rightWF = semanticWallFrame(g, 'right', B, MAT_STONE);

  for (const px of [A, A + 28, MID, B - 28, B]) {
    steppedPier(rearWF, { center: px, base: 0, spring: PLATE, half: 4, stone: P.basaltDarkFlat, trim: P.timberFlat });
    clampBox(g, px - 2, PLATE - 10, C - 6, px + 2, PLATE - 2, C, P.timberFlat, MAT_TIMBER);
    drawCurvedTusk(g, px, PLATE - 4, C - 3, 0, 10, -8, 10, 1, 1, P);
  }
  for (const wx of [A + 14, A + 42, B - 42, B - 14]) {
    carveThickTimberWindow(g, 'rear', C, wx, GRADE + 24, 5, 18, P, glassSpecs);
  }
  carveThickTimberWindow(g, 'rear', C, A + 42, GRADE + 50, 5, 10, P, glassSpecs);
  carveThickTimberWindow(g, 'rear', C, B - 42, GRADE + 50, 5, 10, P, glassSpecs);

  // Rear exterior curing barrel rack & lean-to shelter (solid to gy = 0)
  clampBox(g, MID - 16, 0, C - 10, MID + 16, GRADE + 3, C - 3, P.basaltDarkXY, MAT_STONE);
  for (const bx of [MID - 12, MID - 3, MID + 6]) {
    clampBox(g, bx, GRADE + 4, C - 9, bx + 6, GRADE + 16, C - 4, P.timberLightXY, MAT_TIMBER);
    clampBox(g, bx, GRADE + 7, C - 9, bx + 6, GRADE + 8, C - 4, P.ironFlat, MAT_METAL);
    clampBox(g, bx, GRADE + 13, C - 9, bx + 6, GRADE + 14, C - 4, P.ironFlat, MAT_METAL);
  }
  clampBox(g, MID - 18, GRADE + 24, C - 11, MID + 18, GRADE + 27, C - 1, P.hideRoof, MAT_HIDE);
  clampBox(g, MID - 16, GRADE + 4, C - 10, MID - 14, GRADE + 24, C - 8, P.timberFlat, MAT_TIMBER);
  clampBox(g, MID + 14, GRADE + 4, C - 10, MID + 16, GRADE + 24, C - 8, P.timberFlat, MAT_TIMBER);

  // Left & Right stepped piers (rear section) & 8 side windows
  for (const pz of [C, C + 25, SPLIT_Z]) {
    steppedPier(leftWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: P.basaltDarkFlat, trim: P.timberFlat });
    steppedPier(rightWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: P.basaltDarkFlat, trim: P.timberFlat });
  }
  for (const [face, plane] of [['left', A], ['right', B]]) {
    carveThickTimberWindow(g, face, plane, C + 10, GRADE + 24, 5, 16, P, glassSpecs);
    carveThickTimberWindow(g, face, plane, C + 40, GRADE + 24, 5, 16, P, glassSpecs);
    carveThickTimberWindow(g, face, plane, C + 10, GRADE + 48, 5, 10, P, glassSpecs);
    carveThickTimberWindow(g, face, plane, C + 40, GRADE + 48, 5, 10, P, glassSpecs);
  }

  // 6. OUTDOOR PELT DRYING RACKS ON LEFT & RIGHT FLANKS (4 racks + 4 `bunting` hide drapes)
  drawPeltDryingRack(g, A - 11, SPLIT_Z + 6, P.furWolf, P, -1, clothSpecs, 0x8e3b24, 0.9);
  drawPeltDryingRack(g, A - 10, C + 14, P.furCrimson, P, -1, clothSpecs, 0xc8862e, 2.3);
  drawPeltDryingRack(g, B + 11, SPLIT_Z + 6, P.furBear, P, 1, clothSpecs, 0x3a4659, 0.5);
  drawPeltDryingRack(g, B + 10, C + 14, P.furBoar, P, 1, clothSpecs, 0x9e2d24, 1.8);

  // 7. STITCHED RAWHIDE PITCHED CANOPY ROOF, HORNED RAFTERS & GABLE WINDOWS
  const roofOverhangX = 12;
  const roofOverhangZ = 10;
  const roofMinZ = C - roofOverhangZ;
  const roofMaxZ = D + roofOverhangZ;
  const roofMidZ = Math.floor((roofMinZ + roofMaxZ) / 2); // 76
  const roofHalfSpan = Math.floor((roofMaxZ - roofMinZ) / 2); // 58
  const ridgePeakY = PLATE + 34;

  for (let rx = A; rx <= B; rx += 16) {
    clampBox(g, rx - 1, PLATE - 2, C, rx + 1, PLATE + 1, D, P.timberFlat, MAT_TIMBER);
  }

  for (let gz = roofMinZ; gz <= roofMaxZ; gz += 1) {
    const dist = Math.abs(gz - roofMidZ);
    const t = Math.min(1, dist / roofHalfSpan);
    const ySurf = Math.round(ridgePeakY - Math.pow(t, 0.86) * (ridgePeakY - PLATE));
    const isRidgeBand = dist <= 5;
    clampBox(g, A - roofOverhangX, ySurf, gz, B + roofOverhangX, ySurf + 3, gz, isRidgeBand ? P.hideRidge : P.hideRoof, MAT_HIDE);
    if (dist % 14 === 0 && dist > 0) {
      clampBox(g, A - roofOverhangX - 2, ySurf - 2, gz - 1, B + roofOverhangX + 2, ySurf, gz + 1, P.timberFlat, MAT_TIMBER);
    }
  }

  // Heavy ridgepole beam & horn-tipped ridge finials
  clampBox(g, A - roofOverhangX - 4, ridgePeakY + 1, roofMidZ - 2, B + roofOverhangX + 4, ridgePeakY + 5, roofMidZ + 2, P.timberFlat, MAT_TIMBER);
  drawCurvedTusk(g, A - roofOverhangX - 2, ridgePeakY + 3, roofMidZ - 2, -10, 14, -8, 12, 2, 1, P);
  drawCurvedTusk(g, A - roofOverhangX - 2, ridgePeakY + 3, roofMidZ + 2, -10, 14, 8, 12, 2, 1, P);
  drawCurvedTusk(g, B + roofOverhangX + 2, ridgePeakY + 3, roofMidZ - 2, 10, 14, -8, 12, 2, 1, P);
  drawCurvedTusk(g, B + roofOverhangX + 2, ridgePeakY + 3, roofMidZ + 2, 10, 14, 8, 12, 2, 1, P);

  // Left & Right timber-framed gable infill walls + 2 upper gable windows (carved STRICTLY AFTER roof!)
  for (let gz = C + 2; gz <= D - 2; gz += 1) {
    const dist = Math.abs(gz - roofMidZ);
    const t = Math.min(1, dist / roofHalfSpan);
    const ySurf = Math.round(ridgePeakY - Math.pow(t, 0.86) * (ridgePeakY - PLATE));
    if (ySurf > PLATE + 2) {
      clampBox(g, A, PLATE + 1, gz, A + 3, ySurf, gz, P.timberLightZY, MAT_TIMBER);
      clampBox(g, B - 3, PLATE + 1, gz, B, ySurf, gz, P.timberLightZY, MAT_TIMBER);
    }
  }
  carveThickTimberWindow(g, 'left', A, roofMidZ, PLATE + 6, 7, 12, P, glassSpecs);
  carveThickTimberWindow(g, 'right', B, roofMidZ, PLATE + 6, 7, 12, P, glassSpecs);

  // Heavy exposed gable bargeboards on left & right gables
  for (let gz = roofMinZ; gz <= roofMaxZ; gz += 1) {
    const dist = Math.abs(gz - roofMidZ);
    const t = Math.min(1, dist / roofHalfSpan);
    const ySurf = Math.round(ridgePeakY - Math.pow(t, 0.86) * (ridgePeakY - PLATE));
    clampBox(g, A - roofOverhangX, ySurf - 1, gz, A - roofOverhangX + 2, ySurf + 3, gz, P.timberFlat, MAT_TIMBER);
    clampBox(g, B + roofOverhangX - 2, ySurf - 1, gz, B + roofOverhangX, ySurf + 3, gz, P.timberFlat, MAT_TIMBER);
  }

  // Front projecting hide market canopy valance over front steps
  for (let gz = D + 4; gz <= D + 14; gz += 1) {
    const drop = Math.floor((gz - (D + 4)) * 0.55);
    clampBox(g, MID - 28, PLATE - 2 - drop, gz, MID + 28, PLATE - drop, gz, P.hideRidge, MAT_HIDE);
  }
  for (const sx of [MID - 26, MID + 26]) {
    for (let st = 0; st <= 10; st += 1) {
      clampBox(g, sx - 1, PLATE - 14 + st, D + 2 + st, sx + 1, PLATE - 12 + st, D + 3 + st, P.timberFlat, MAT_TIMBER);
    }
  }

  // 8. WALKABLE INTERIOR FURNISHINGS (Rear Counting Room)
  clampBox(g, A + 12, GRADE + 1, C + 8, A + 34, GRADE + 14, C + 18, P.timberFlat, MAT_TIMBER);
  clampBox(g, A + 11, GRADE + 15, C + 7, A + 35, GRADE + 16, C + 19, P.timberLightFlat, MAT_TIMBER);
  clampBox(g, A + 16, GRADE + 17, C + 10, A + 24, GRADE + 22, C + 15, P.iron, MAT_METAL);
  clampBox(g, A + 19, GRADE + 19, C + 15, A + 21, GRADE + 20, C + 16, P.brassBright, MAT_BRASS);
  clampBox(g, A + 20, GRADE + 1, C + 22, A + 26, GRADE + 9, C + 28, P.timberLightFlat, MAT_TIMBER);
  clampBox(g, A + 19, GRADE + 9, C + 21, A + 27, GRADE + 10, C + 29, P.furWolf, MAT_FUR);

  // Rear storage shelves stacked with cured fur bundles
  clampBox(g, B - 40, GRADE + 1, C + 5, B - 10, GRADE + 38, C + 13, P.timberFlat, MAT_TIMBER);
  g.clearBox(B - 38, GRADE + 4, C + 6, B - 12, GRADE + 16, C + 14);
  g.clearBox(B - 38, GRADE + 20, C + 6, B - 12, GRADE + 34, C + 14);
  drawRolledPelt(g, B - 36, GRADE + 5, C + 7, 10, 6, P.furWolf, P);
  drawRolledPelt(g, B - 24, GRADE + 5, C + 7, 10, 6, P.furBear, P);
  drawRolledPelt(g, B - 36, GRADE + 21, C + 7, 10, 6, P.furCrimson, P);
  drawRolledPelt(g, B - 24, GRADE + 21, C + 7, 10, 6, P.furBoar, P);

  // 9. HANGING BONE WARM-GLOW LANTERNS (leaving MID, SPLIT_Z+18 for kinetic totem lantern)
  drawBoneLantern(g, MID - 22, PLATE - 4, D + 8, P);
  drawBoneLantern(g, MID + 22, PLATE - 4, D + 8, P);
  drawBoneLantern(g, A - 8, PLATE - 4, midSideZ, P);
  drawBoneLantern(g, B + 8, PLATE - 4, midSideZ, P);
  drawBoneLantern(g, A + 28, PLATE - 4, C - 6, P);
  drawBoneLantern(g, B - 28, PLATE - 4, C - 6, P);
  drawBoneLantern(g, MID, PLATE - 4, C + 24, P);

  // 10. 8 ADDITIONAL CLOTH PARTS (+4 drying-rack bunting drapes above = 12 total, 0.00 pin gap!)
  // 2 Front Arcade Felt Valances (`kind: 'awning'`) on outer front bays
  const arcValH = 0.75; // 12 vox
  const arcValHalf = (arcValH * 0.5) / VS;
  const arcRodY = PLATE - 3; // 73
  for (const [bx, tint, phase] of [
    [A + 16, 0x9e2d24, 0.2],
    [B - 16, 0xc8862e, 1.1],
  ]) {
    addBannerMount(g, 'front', D + 3, bx, arcRodY, 8, 1, P);
    clothSpecs.push({
      kind: 'awning',
      pos: [bx + 0.5, arcRodY + 0.5 - arcValHalf, D + 4.5],
      size: [1.0, arcValH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }
  // 2 Front Canopy Valances (`kind: 'awning'`) flanking central arch on projecting hide canopy lip (leaving horn sign unobstructed!)
  const canValH = 0.5; // 8 vox
  const canValHalf = (canValH * 0.5) / VS;
  const canRodY = PLATE - 8; // 68
  for (const [bx, tint, phase] of [
    [MID - 21, 0xb8986c, 0.4],
    [MID + 21, 0x9e2d24, 1.7],
  ]) {
    addBannerMount(g, 'front', D + 14, bx, canRodY, 6, 1, P);
    clothSpecs.push({
      kind: 'awning',
      pos: [bx + 0.5, canRodY + 0.5 - canValHalf, D + 15.5],
      size: [0.75, canValH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }
  // 2 Rear Solid-Pier Tribal Banners on stepped piers A+28 & B-28 (strictly between windows & proud of piers!)
  const banH = 1.25; // 20 vox
  const banHalf = (banH * 0.5) / VS;
  const rearRodY = 58;
  for (const [bx, tint, phase] of [
    [A + 28, 0x9e2d24, 0.6],
    [B - 28, 0xc8862e, 2.0],
  ]) {
    addBannerMount(g, 'rear', C, bx, rearRodY, 4, 5, P);
    clothSpecs.push({
      pos: [bx + 0.5, rearRodY + 0.5 - banHalf, C - 5.5],
      size: [0.5, banH],
      rotation: [0, Math.PI, 0],
      tint,
      phase,
    });
  }
  // 2 Side Solid-Pier Tribal Banners on C+25 stepped piers (strictly clear of windows & lower pier step!)
  const sideRodY = PLATE - 10; // 66
  const sideBanH = 0.875; // 14 vox -> y = 52..66 (clear of windows & stepped pier widenings)
  const sideBanHalf = (sideBanH * 0.5) / VS;
  const sidePierZ = C + 25;
  addBannerMount(g, 'left', A, sidePierZ, sideRodY, 4, 4, P);
  clothSpecs.push({
    pos: [A - 4.5, sideRodY + 0.5 - sideBanHalf, sidePierZ + 0.5],
    size: [0.5, sideBanH],
    rotation: [0, -Math.PI * 0.5, 0],
    tint: 0x3e5e3c,
    phase: 1.4,
  });
  addBannerMount(g, 'right', B, sidePierZ, sideRodY, 4, 4, P);
  clothSpecs.push({
    pos: [B + 5.1, sideRodY + 0.5 - sideBanHalf, sidePierZ + 0.5],
    size: [0.5, sideBanH],
    rotation: [0, Math.PI * 0.5, 0],
    tint: 0xc8862e,
    phase: 2.6,
  });

  // Re-assert clear interior & front arcade doorways
  g.clearBox(MID - 14, GRADE + 1, SPLIT_Z - 4, MID + 14, GRADE + 40, SPLIT_Z + 2);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  buildOrcPeltBazaar(g, P, glassSpecs, clothSpecs);

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
      return Object.freeze({
        position: Object.freeze([mapper.toX(vx), mapper.toY(gs.v), mapper.toZ(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
        opacity: gs.opacity,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) => Object.freeze({
      ...(cs.kind ? { kind: cs.kind } : {}),
      position: Object.freeze([mapper.toX(cs.pos[0]), mapper.toY(cs.pos[1]), mapper.toZ(cs.pos[2])]),
      rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
      size: Object.freeze(cs.size),
      tint: cs.tint,
      pin: 'top',
      amplitude: 0.09,
      phase: cs.phase,
    })),
  );

  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: 0,
    solidToGy0: true,
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'orc_steppe',
    wealthTier: 2,
    rooms: interiorMeta.rooms,
  });

  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Attach 3 separable canonical-material kinetic child groups with exact voxel offsets
  attachKineticChild(h, DOOR_NODE, buildStorageDoorSubGrid(P), kineticParts[0].pivot, [MID - 14, GRADE + 1, SPLIT_Z - 19], occ, effectiveCtx);
  attachKineticChild(h, SIGN_NODE, buildHornSignSubGrid(P), kineticParts[1].pivot, [MID - 13, GRADE + 48, D + 3], occ, effectiveCtx);
  attachKineticChild(h, LANTERN_NODE, buildTotemLanternSubGrid(P), kineticParts[2].pivot, [MID - 3, PLATE - 18, SPLIT_Z + 15], occ, effectiveCtx);

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.groundOffsetY = 0;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.0, 8.0, 7.625], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [{ roomId: 'main_zone', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.75, hz: 3.05, floorY: 0, ceiling: 3.875 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'main_zone' }],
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
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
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
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
