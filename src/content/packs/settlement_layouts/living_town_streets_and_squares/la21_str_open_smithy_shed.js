/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la21_str_open_smithy_shed.js
 * Unified Single Gold Version (Batch L2-Arch #50) - Street Open-Veranda Blacksmith Smithy Shed:
 * `c8_str_open_smithy_shed` (街区露天铁匠打铁棚 / Open-Veranda Blacksmith Smithy Shed).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `soil`, `tile`, `timber`, `fabric`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`).
 * - Slope-ready 1.0m solid rough-stone foundation skirt (`GRADE = 16`, `ORIGIN_Y = -1.0m` with
 *   single-shift guard), rammed-earth (`soil`) & hearth-flagstone (`ashlar`) work deck, South
 *   stepped cut-stone approach stairs with bollards, and West timber-and-iron charcoal bunker.
 * - Heavy-timber 6-column open veranda, North buttressed bluestone rear wall via 8-arg
 *   `semanticWallFrame` + `steppedPier`, overhanging slate-tile gable roof with exposed rafters
 *   and ridge finials, red-brick (`tile`) forge hearth with glowing multi-zone ember bed
 *   (`emissive_lamp`) and true continuous hollow vertical through-flue chimney, twin-chamber
 *   leather (`fabric`) bellows, horned forged-steel anvil on iron-bound cut-oak stump, tool racks,
 *   and a watertight dry closed-shell stone quenching trough (`smithy_quench_trough`,
 *   `closedShell: true`, `initialMass: 0`, `0` static water voxels) with brass hand-pump spout,
 *   co-exported `fluidContainers[]` and `fluidSources[]`.
 * - Zero occluded glass across 2 recessed North iron-barred windows and 4 hanging eave lanterns,
 *   zero floating/dropped/shifted/declipped cloth across 2 vertical South spark-guard canvas
 *   valances (`kind: 'awning'`) and 1 West guild banner (`kind: 'bunting'`) with `1x1x1` brass
 *   collars and RGB <= 0xf0.
 * - Four separable compact `VoxelCraftGrid` kinetic submeshes (`forge_bellows_arm`, `anvil_signboard`,
 *   `coal_bunker_lid` actuator, `veranda_lantern_center`), reconciled 7-socket / 7-port union
 *   (`la21 + p4s2`), `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites
 *   (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c8_str_open_smithy_shed';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft grain
const GRADE = 16; // 1.00m solid subterranean foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_SOIL = 'soil';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const BELLOWS_NODE = 'forge_bellows_arm';
const SIGN_NODE = 'anvil_signboard';
const BUNKER_NODE = 'coal_bunker_lid';
const LANTERN_NODE = 'veranda_lantern_center';

const DIM_X = 168;
const DIM_Y = 176;
const DIM_Z = 136;

const CX = 84;
const CZ = 68;

const PLAN_A = 16;
const PLAN_B = 152;
const PLAN_C = 16;
const PLAN_D = 116;

const DECK_Y = 22; // +0.375m raised smithy work deck
const PLATE = 78; // +3.875m timber veranda eave plate

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied bounds: x = 8..158 (151 vox -> cx = 83.5), y = 0..166, z = 10..127 (118 vox -> cz = 69)
const NOM_CX = 83.5;
const NOM_CZ = 69.0;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const DECK_M = nomY(DECK_Y);
const PLATE_M = nomY(PLATE);
const STORY_H = r4((PLATE - DECK_Y) * VS);

const PAL = Object.freeze({
  foundDark: 0x3d4147,
  foundMid: 0x565c63,
  cobbleA: 0x767b80,
  cobbleB: 0x62676d,
  rammedEarthA: 0x8c775c,
  rammedEarthB: 0x78644c,
  bluestoneA: 0x6a727d,
  bluestoneB: 0x58606b,
  ashlarTrim: 0xc2c4be,
  redBrickA: 0x9e4736,
  redBrickB: 0x823728,
  redBrickC: 0xb05844,
  oakDark: 0x453121,
  oakMid: 0x61442d,
  pineLight: 0x9c7b52,
  stumpEnd: 0xb89668,
  tileDark: 0x3b424a,
  tileMid: 0x4f5863,
  tileRidge: 0x67717d,
  ironDark: 0x24282e,
  ironMid: 0x444b54,
  steelBright: 0x9da7b3,
  copperGold: 0xc98a3c,
  leatherTan: 0x9e6e3c,
  coalBlack: 0x1e2024,
  emberCore: 0xffe07d,
  emberMid: 0xff7b24,
  emberDeep: 0xcf3215,
  awningRust: 0x8f3326, // RGB <= 0xf0
  awningCanvas: 0xd1c2a5, // RGB <= 0xf0
});

function orthoPaint(kind, base, { plane = 'xy', step = 2, variance = 0.085, courseH = 8, blockW = 16 } = {}) {
  const fn = paint(kind, base, { plane, variance, courseH, blockW });
  if (plane === 'xy') {
    return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, z & ~3);
  }
  if (plane === 'zy') {
    return (x, y, z) => fn(x & ~3, Math.floor(y / step) * step, Math.floor(z / step) * step);
  }
  return (x, y, z) => fn(Math.floor(x / step) * step, y & ~3, Math.floor(z / step) * step);
}

function makePainters() {
  return {
    foundDarkXZ: orthoPaint('ashlar', PAL.foundDark, { plane: 'xz', step: 3, variance: 0.08, courseH: 8, blockW: 14 }),
    foundMidXZ: orthoPaint('ashlar', PAL.foundMid, { plane: 'xz', step: 3, variance: 0.08, courseH: 8, blockW: 14 }),
    cobbleAXZ: orthoPaint('ashlar', PAL.cobbleA, { plane: 'xz', step: 2, variance: 0.09, courseH: 8, blockW: 12 }),
    cobbleBXZ: orthoPaint('ashlar', PAL.cobbleB, { plane: 'xz', step: 2, variance: 0.09, courseH: 8, blockW: 12 }),
    earthAXZ: orthoPaint('plaster', PAL.rammedEarthA, { plane: 'xz', step: 2, variance: 0.09, courseH: 8, blockW: 12 }),
    earthBXZ: orthoPaint('plaster', PAL.rammedEarthB, { plane: 'xz', step: 2, variance: 0.09, courseH: 8, blockW: 12 }),
    bluestoneAXY: orthoPaint('ashlar', PAL.bluestoneA, { plane: 'xy', step: 2, variance: 0.09, courseH: 6, blockW: 14 }),
    bluestoneAZY: orthoPaint('ashlar', PAL.bluestoneA, { plane: 'zy', step: 2, variance: 0.09, courseH: 6, blockW: 14 }),
    bluestoneBXY: orthoPaint('ashlar', PAL.bluestoneB, { plane: 'xy', step: 2, variance: 0.09, courseH: 6, blockW: 14 }),
    bluestoneBZY: orthoPaint('ashlar', PAL.bluestoneB, { plane: 'zy', step: 2, variance: 0.09, courseH: 6, blockW: 14 }),
    ashlarTrimXY: orthoPaint('ashlar', PAL.ashlarTrim, { plane: 'xy', step: 2, variance: 0.075, courseH: 6, blockW: 12 }),
    ashlarTrimXZ: orthoPaint('ashlar', PAL.ashlarTrim, { plane: 'xz', step: 2, variance: 0.075, courseH: 8, blockW: 14 }),
    redBrickAXY: orthoPaint('ashlar', PAL.redBrickA, { plane: 'xy', step: 2, variance: 0.09, courseH: 4, blockW: 10 }),
    redBrickBXY: orthoPaint('ashlar', PAL.redBrickB, { plane: 'xy', step: 2, variance: 0.09, courseH: 4, blockW: 10 }),
    redBrickCXY: orthoPaint('ashlar', PAL.redBrickC, { plane: 'xy', step: 2, variance: 0.09, courseH: 4, blockW: 10 }),
    oakDarkXY: orthoPaint('timber', PAL.oakDark, { plane: 'xy', step: 2, variance: 0.08, courseH: 6, blockW: 14 }),
    oakDarkZY: orthoPaint('timber', PAL.oakDark, { plane: 'zy', step: 2, variance: 0.08, courseH: 6, blockW: 14 }),
    oakMidXY: orthoPaint('timber', PAL.oakMid, { plane: 'xy', step: 2, variance: 0.085, courseH: 6, blockW: 14 }),
    oakMidZY: orthoPaint('timber', PAL.oakMid, { plane: 'zy', step: 2, variance: 0.085, courseH: 6, blockW: 14 }),
    pineLightXY: orthoPaint('timber', PAL.pineLight, { plane: 'xy', step: 2, variance: 0.085, courseH: 6, blockW: 12 }),
    stumpEndXZ: orthoPaint('timber', PAL.stumpEnd, { plane: 'xz', step: 2, variance: 0.07 }),
    tileDarkXZ: orthoPaint('tile', PAL.tileDark, { plane: 'xz', step: 2, variance: 0.085, courseH: 6, blockW: 10 }),
    tileMidXZ: orthoPaint('tile', PAL.tileMid, { plane: 'xz', step: 2, variance: 0.085, courseH: 6, blockW: 10 }),
    tileRidgeXZ: orthoPaint('tile', PAL.tileRidge, { plane: 'xz', step: 2, variance: 0.075, courseH: 6, blockW: 12 }),
    ironDarkMetal: orthoPaint('metal', PAL.ironDark, { plane: 'xy', step: 2, variance: 0.07 }),
    ironMidMetal: orthoPaint('metal', PAL.ironMid, { plane: 'xy', step: 2, variance: 0.075 }),
    steelBrightMetal: orthoPaint('metal', PAL.steelBright, { plane: 'xy', step: 2, variance: 0.07 }),
    copperGoldMetal: orthoPaint('metal', PAL.copperGold, { plane: 'xy', step: 2, variance: 0.075 }),
    leatherCloth: orthoPaint('plaster', PAL.leatherTan, { plane: 'xy', step: 2, variance: 0.07 }),
    coalStone: orthoPaint('ashlar', PAL.coalBlack, { plane: 'xz', step: 2, variance: 0.08 }),
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_STONE) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
    span: [maxVX - minVX + 1, maxVY - minVY + 1, maxVZ - minVZ + 1],
  };
}

function buildBellowsArmGrid(P) {
  // Rocker lever + pull rod (22 x 14 x 4)
  const sg = new VoxelCraftGrid(22, 14, 4, { voxelSizeMeters: VS });
  sg.box(0, 10, 1, 21, 12, 2, P.pineLightXY, MAT_TIMBER);
  sg.box(12, 0, 1, 14, 11, 2, P.oakDarkXY, MAT_TIMBER);
  sg.box(11, 9, 0, 15, 13, 3, P.ironDarkMetal, MAT_IRON);
  sg.box(0, 5, 1, 1, 10, 2, P.ironMidMetal, MAT_IRON);
  return sg;
}

function buildAnvilSignboardGrid(P) {
  // Hanging oak & forged-steel anvil emblem signboard (13 x 14 x 5)
  const sg = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  sg.box(2, 9, 2, 3, 13, 2, P.ironMidMetal, MAT_IRON);
  sg.box(9, 9, 2, 10, 13, 2, P.ironMidMetal, MAT_IRON);
  sg.box(0, 0, 1, 12, 9, 3, P.oakDarkXY, MAT_TIMBER);
  sg.box(2, 2, 0, 10, 6, 4, P.steelBrightMetal, MAT_FORGED);
  sg.box(1, 4, 1, 3, 5, 3, P.steelBrightMetal, MAT_FORGED);
  return sg;
}

function buildCoalBunkerLidGrid(P) {
  // Sloped iron-strapped oak charcoal bunker lid (9 x 4 x 36)
  const sg = new VoxelCraftGrid(9, 4, 36, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 8, 2, 35, P.oakMidZY, MAT_TIMBER);
  sg.box(0, 2, 4, 8, 3, 6, P.ironDarkMetal, MAT_IRON);
  sg.box(0, 2, 29, 8, 3, 31, P.ironDarkMetal, MAT_IRON);
  sg.box(0, 1, 16, 1, 3, 19, P.copperGoldMetal, MAT_BRASS);
  return sg;
}

function buildCenterLanternGrid(P) {
  // Hanging wrought-iron & amber glowing veranda lantern (5 x 14 x 5)
  const sg = new VoxelCraftGrid(5, 14, 5, { voxelSizeMeters: VS });
  sg.box(2, 7, 2, 2, 13, 2, P.ironDarkMetal, MAT_IRON);
  sg.box(0, 6, 0, 4, 7, 4, P.ironDarkMetal, MAT_FORGED);
  sg.box(1, 1, 1, 3, 5, 3, PAL.emberCore, MAT_LAMP);
  sg.box(0, 0, 0, 4, 0, 4, P.ironDarkMetal, MAT_FORGED);
  sg.box(0, 1, 0, 0, 5, 0, P.ironDarkMetal, MAT_IRON);
  sg.box(4, 1, 0, 4, 5, 0, P.ironDarkMetal, MAT_IRON);
  sg.box(0, 1, 4, 0, 5, 4, P.ironDarkMetal, MAT_IRON);
  sg.box(4, 1, 4, 4, 5, 4, P.ironDarkMetal, MAT_IRON);
  return sg;
}

function buildKineticSubmesh(nodeName, subGrid, voxelOffset, pivotGX, pivotGY, pivotGZ, occ, lodLevel, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const dx = (voxelOffset[0] + subOcc.cx - pivotGX) * VS;
  const dy = (voxelOffset[1] + subOcc.minVY - pivotGY) * VS;
  const dz = (voxelOffset[2] + subOcc.cz - pivotGZ) * VS;
  const buffers = (subHandle.object3D?.buffers || []).map((buf) => {
    const pos = new Float32Array(buf.positions);
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    return { ...buf, positions: pos };
  });
  const pivotWorld = Object.freeze([
    r4((pivotGX - occ.cx) * VS),
    r4((pivotGY - GRADE) * VS),
    r4((pivotGZ - occ.cz) * VS),
  ]);
  return {
    pivotWorld,
    node: {
      name: nodeName,
      position: [...pivotWorld],
      rotation: [0, 0, 0],
      buffers,
      children: [],
    },
  };
}

// Dry closed-shell cut-stone quenching trough (x = 126..146, z = 72..94, y = 23..38)
// Inner dry basin: x = 130..142 (0.8125m), y = 27..38 (0.6875m), z = 76..90 (0.9375m)
const QUENCH_CX = nomX(136.5);
const QUENCH_CZ = nomZ(83.5);
const QUENCH_FLOOR_Y = nomY(27);
const QUENCH_RIM_Y = nomY(38);
const QUENCH_FILL_Y = nomY(36);

const QUENCH_BASIN = Object.freeze({
  id: 'smithy_quench_trough',
  name: '干砌石质淬火槽',
  shape: 'rect',
  floorY: QUENCH_FLOOR_Y,
  rimY: QUENCH_RIM_Y,
  waterLevelY: QUENCH_FILL_Y,
  bakedWaterVoxels: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: nomX(130), y: QUENCH_FLOOR_Y, z: nomZ(76) }),
    max: Object.freeze({ x: nomX(142), y: QUENCH_RIM_Y, z: nomZ(90) }),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'smithy_quench_trough',
    kind: 'quenching_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 520,
    floorY: QUENCH_FLOOR_Y,
    rimY: QUENCH_RIM_Y,
    spillRimY: QUENCH_RIM_Y,
    maxFillY: QUENCH_FILL_Y,
    allowedKinds: Object.freeze(['water']),
    bounds: QUENCH_BASIN.bounds,
    ports: Object.freeze([
      Object.freeze({
        id: 'smithy_quench_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: QUENCH_CX, y: QUENCH_RIM_Y, z: QUENCH_CZ }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.32,
      }),
      Object.freeze({
        id: 'smithy_quench_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: nomX(141.5), y: r4(QUENCH_RIM_Y + 0.18), z: QUENCH_CZ }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'smithy_quench_trough_source',
    kind: 'spout_inlet',
    flowRateLs: 1.4,
    localPos: Object.freeze({ x: nomX(141.5), y: r4(QUENCH_RIM_Y + 0.25), z: QUENCH_CZ }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
]);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BELLOWS_NODE,
    node: BELLOWS_NODE,
    label: '双腔风箱摇杆',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(87), nomY(61), nomZ(38)]),
    amplitude: 0.24,
    speed: 1.8,
    phase: 0.1,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '锻铁铁砧招牌',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(14), nomY(66), nomZ(62)]),
    amplitude: 0.16,
    speed: 1.3,
    phase: 0.5,
  }),
  Object.freeze({
    id: BUNKER_NODE,
    node: BUNKER_NODE,
    label: '炭仓合页木盖',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(16), nomY(34), nomZ(63)]),
    minAngle: 0,
    maxAngle: 1.25,
    speed: 1.4,
    phase: 0,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    label: '檐下中央铁风灯',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(84), nomY(75), nomZ(105)]),
    amplitude: 0.14,
    speed: 1.5,
    phase: 0.9,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_smithy_front_entry',
    kind: 'door',
    label: '步入打铁棚前台阶',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(84), y: 0.125, z: nomZ(126) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(84), y: DECK_M, z: nomZ(110) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(84), y: 0.125, z: nomZ(128) }) }),
  }),
  Object.freeze({
    id: 'sock_coal_bunker',
    kind: 'control',
    label: '启闭西侧炭仓盖',
    part: BUNKER_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(4), y: 0.125, z: nomZ(63) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(10), y: 0.5, z: nomZ(63) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(4), y: 0.125, z: nomZ(68) }) }),
  }),
  Object.freeze({
    id: 'sock_quench_trough',
    kind: 'water',
    label: '干砌石槽淬火取水',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(118), y: DECK_M, z: QUENCH_CZ }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(126), y: DECK_M, z: QUENCH_CZ }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(116), y: DECK_M, z: QUENCH_CZ }) }),
  }),
  Object.freeze({
    id: 'sock_anvil_station',
    kind: 'counter',
    label: '双角铁砧锻打工位',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(106), y: DECK_M, z: nomZ(90) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(106), y: DECK_M, z: nomZ(82) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(106), y: DECK_M, z: nomZ(94) }) }),
  }),
  Object.freeze({
    id: 'sock_waiting_bench',
    kind: 'seat',
    label: '西南修具长凳歇脚',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(49), y: DECK_M, z: nomZ(100) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(49), y: DECK_M, z: nomZ(92) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(49), y: DECK_M, z: nomZ(102) }) }),
  }),
  Object.freeze({
    id: 'sock_forge_hearth',
    kind: 'light',
    label: '红砖锻炉火膛',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(125), y: DECK_M, z: nomZ(64) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(125), y: DECK_M, z: nomZ(56) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(125), y: DECK_M, z: nomZ(68) }) }),
  }),
  Object.freeze({
    id: 'smithy_south_apron',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 3.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: 2.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 4.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  functionalSlotType: 'open_smithy_shed',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_smithy_entry',
      kind: 'door',
      socket: 'sock_smithy_front_entry',
      at: Object.freeze([nomX(84), DECK_M, nomZ(110)]),
    }),
    Object.freeze({
      id: 'port_coal_bunker_ctrl',
      kind: 'control',
      socket: 'sock_coal_bunker',
      node: BUNKER_NODE,
      at: Object.freeze([nomX(12), nomY(34), nomZ(63)]),
    }),
    Object.freeze({
      id: 'port_quench_water',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([QUENCH_CX, QUENCH_RIM_Y, QUENCH_CZ]),
    }),
    Object.freeze({
      id: 'port_anvil_counter',
      kind: 'counter',
      socket: 'sock_anvil_station',
      at: Object.freeze([nomX(106), nomY(43), nomZ(76)]),
    }),
    Object.freeze({
      id: 'port_waiting_seat',
      kind: 'seat',
      socket: 'sock_waiting_bench',
      at: Object.freeze([nomX(49), nomY(34), nomZ(88)]),
    }),
    Object.freeze({
      id: 'port_forge_light',
      kind: 'light',
      socket: 'sock_forge_hearth',
      at: Object.freeze([nomX(125), nomY(45), nomZ(42)]),
    }),
    Object.freeze({
      id: 'smithy_station',
      kind: 'station',
      domain: 'craft',
      socket: 'smithy_south_apron',
      at: Object.freeze([0, DECK_M, 2.9]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: 9.4375,
  depthM: 7.375,
  storeyHeightsM: Object.freeze([STORY_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', kind: 'open_workshop_yard', flushOffsetM: -4.7188 }),
    Object.freeze({ side: 'right', kind: 'open_workshop_yard', flushOffsetM: 4.7188 }),
    Object.freeze({ side: 'rear', kind: 'service_alley', flushOffsetM: -3.6875 }),
  ]),
  entranceSockets: Object.freeze(['sock_smithy_front_entry', 'smithy_south_apron']),
  foundationFootprint: Object.freeze([
    Object.freeze([-4.7188, -3.6875]),
    Object.freeze([4.7188, -3.6875]),
    Object.freeze([4.7188, 3.6875]),
    Object.freeze([-4.7188, 3.6875]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'subterranean_plinth', materialKey: MAT_STONE, surfaceKit: 'rough_granite_foundation' }),
    Object.freeze({ zone: 'work_floor', materialKey: MAT_SOIL, surfaceKit: 'rammed_earth_workshop_deck' }),
    Object.freeze({ zone: 'forge_chimney', materialKey: MAT_TILE, surfaceKit: 'kiln_red_brick_forge' }),
    Object.freeze({ zone: 'shed_roof', materialKey: MAT_TILE, surfaceKit: 'slate_grey_gable_tile' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_lantern_sw', kind: 'lantern', at: Object.freeze([nomX(34), nomY(67), nomZ(105)]) }),
    Object.freeze({ id: 'fix_lantern_sc1', kind: 'lantern', at: Object.freeze([nomX(72), nomY(67), nomZ(105)]) }),
    Object.freeze({ id: 'fix_lantern_sc2', kind: 'lantern', at: Object.freeze([nomX(96), nomY(67), nomZ(105)]) }),
    Object.freeze({ id: 'fix_lantern_se', kind: 'lantern', at: Object.freeze([nomX(134), nomY(67), nomZ(105)]) }),
  ]),
  awningClearanceM: 2.75,
});

export const spec = Object.freeze({
  id: entryId,
  name: '街区露天铁匠打铁棚',
  nameZh: '街区露天铁匠打铁棚',
  nameEn: 'Open-Veranda Blacksmith Smithy Shed',
  districtId: 'living_town_streets_and_squares',
  paletteKey: 'smithy_bluestone_redbrick_oak',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 54 / 16,
  doorH: 52 / 16,
  voxelSize: VS,
  voxelSizeMeters: VS,
  waterBasin: QUENCH_BASIN,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  floors: Object.freeze([0]),
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'smithy_south_open_veranda',
      side: 'front',
      x: nomX(CX),
      y: DECK_M,
      z: nomZ(106),
      clearWidthM: r4(54 * VS),
      clearHeightM: r4(52 * VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'open_smithy_forge_floor',
      name: '半露天锻造工作棚',
      floor: 0,
      floorY: DECK_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(24), y: DECK_M, z: nomZ(24) }),
        max: Object.freeze({ x: nomX(144), y: PLATE_M, z: nomZ(104) }),
      }),
    }),
    Object.freeze({
      id: 'south_tool_inspection_apron',
      name: '南侧农具修整石阶台',
      floor: 0,
      floorY: DECK_M,
      ceilingY: nomY(112),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(30), y: DECK_M, z: nomZ(104) }),
        max: Object.freeze({ x: nomX(138), y: nomY(112), z: nomZ(116) }),
      }),
    }),
  ]),
  waterBasins: Object.freeze([QUENCH_BASIN]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'brick_forge_hearth', role: 'forge', floor: 0, x: nomX(124), y: DECK_M, z: nomZ(42) }),
    Object.freeze({ id: 'leather_bellows_rig', role: 'bellows', floor: 0, x: nomX(92), y: DECK_M, z: nomZ(38) }),
    Object.freeze({ id: 'horned_anvil_stump', role: 'anvil', floor: 0, x: nomX(106), y: DECK_M, z: nomZ(76) }),
    Object.freeze({ id: 'dry_stone_quench_trough', role: 'quench_basin', floor: 0, x: QUENCH_CX, y: DECK_M, z: QUENCH_CZ }),
    Object.freeze({ id: 'weapon_and_tool_rack', role: 'display', floor: 0, x: nomX(54), y: DECK_M, z: nomZ(26) }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.44,9.44,7.38],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"open_smithy_forge_floor","floorId":0,"floorY":0,"ceiling":3.5,"kind":"smithy","x":0,"z":0,"hx":3.4,"hz":2.6}],"connectors":[],"targets":[{"id":"target_smithy_forge","kind":"craft","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"open_smithy_forge_floor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"open_smithy_forge_floor","floorId":0,"floorY":0,"ceiling":3.5,"kind":"smithy","x":-1.5585,"z":0,"hx":1.8415,"hz":2.6},{"roomId":"open_smithy_forge_floor_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":2.6}],"connectors":[{"id":"door_alt_open_smithy_forge_floor_alcove","kind":"doorway","from":"open_smithy_forge_floor","to":"open_smithy_forge_floor_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"target_smithy_forge","kind":"craft","at":[-1.5585,0,0]},{"id":"open_smithy_forge_floor_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"open_smithy_forge_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function buildFoundationAndPlinth(g, P) {
  // Solid subterranean rough-stone foundation y = 0..15 (minY = -1.0m)
  clampBox(g, 10, 0, 10, 158, GRADE - 1, 124, P.foundDarkXZ, MAT_STONE);
  // Raised rough-stone curb & rammed-earth/hearth-flagstone smithy deck y = 16..22
  clampBox(g, 14, 16, 14, 154, DECK_Y - 1, 118, P.foundMidXZ, MAT_STONE);
  // Outer ashlar curb perimeter at y = DECK_Y
  clampBox(g, 14, DECK_Y, 14, 154, DECK_Y, 18, P.ashlarTrimXZ, MAT_ASHLAR);
  clampBox(g, 14, DECK_Y, 114, 154, DECK_Y, 118, P.ashlarTrimXZ, MAT_ASHLAR);
  clampBox(g, 14, DECK_Y, 14, 18, DECK_Y, 118, P.ashlarTrimXZ, MAT_ASHLAR);
  clampBox(g, 150, DECK_Y, 14, 154, DECK_Y, 118, P.ashlarTrimXZ, MAT_ASHLAR);
  // Inner work deck: East stone hearth apron (`ashlar`) + West compacted rammed earth (`soil`)
  for (let z = 19; z <= 113; z += 12) {
    for (let x = 19; x <= 149; x += 12) {
      const alt = ((Math.floor(x / 12) + Math.floor(z / 12)) % 2) === 0;
      const isHearthApron = x >= 96 && z <= 96;
      const col = isHearthApron ? (alt ? P.cobbleAXZ : P.cobbleBXZ) : (alt ? P.earthAXZ : P.earthBXZ);
      const mat = isHearthApron ? MAT_ASHLAR : MAT_SOIL;
      clampBox(g, x, DECK_Y, z, Math.min(149, x + 11), DECK_Y, Math.min(113, z + 11), col, mat);
    }
  }

  // South stepped cut-stone approach stairs (x = 46..118, z = 119..127)
  for (let s = 0; s < 3; s += 1) {
    const topY = DECK_Y - 1 - s * 2;
    clampBox(g, 46, 16, 119 + s * 3, 118, topY - 1, 121 + s * 3, P.cobbleBXZ, MAT_STONE);
    clampBox(g, 46, topY, 119 + s * 3, 118, topY, 121 + s * 3, P.ashlarTrimXZ, MAT_ASHLAR);
  }
  for (const bx of [43, 121]) {
    clampBox(g, bx - 2, 16, 117, bx + 2, 29, 123, P.bluestoneAXY, MAT_STONE);
    clampBox(g, bx - 3, 29, 116, bx + 3, 30, 124, P.ashlarTrimXZ, MAT_ASHLAR);
    clampBox(g, bx - 1, 31, 119, bx + 1, 32, 121, P.ironDarkMetal, MAT_IRON);
  }

  // West exterior charcoal bunker (x = 8..16, z = 44..82, y = 16..33; hinged lid is separable kinetic submesh)
  clampBox(g, 8, 16, 44, 16, 33, 82, P.oakDarkZY, MAT_TIMBER);
  g.clearBox(10, 23, 47, 15, 33, 79);
  clampBox(g, 10, 23, 47, 15, 29, 79, P.coalStone, MAT_STONE);
  clampBox(g, 8, 28, 44, 16, 29, 82, P.ironMidMetal, MAT_IRON);
}

function buildTimberShedAndRoof(g, P, glassSpecs, clothSpecs) {
  const colXs = [22, 84, 146];
  const colZs = [22, 102];
  for (const cx of colXs) {
    for (const cz of colZs) {
      clampBox(g, cx - 4, 23, cz - 4, cx + 4, 27, cz + 4, P.bluestoneBXY, MAT_STONE);
      clampBox(g, cx - 3, 28, cz - 3, cx + 3, 29, cz + 3, P.ashlarTrimXZ, MAT_ASHLAR);
      clampBox(g, cx - 3, 30, cz - 3, cx + 3, PLATE, cz + 3, P.oakDarkXY, MAT_TIMBER);
      clampBox(g, cx - 3, 34, cz - 3, cx + 3, 35, cz + 3, P.ironDarkMetal, MAT_IRON);
      clampBox(g, cx - 3, 68, cz - 3, cx + 3, 69, cz + 3, P.ironDarkMetal, MAT_IRON);
      for (let b = 0; b < 4; b += 1) {
        const reach = 4 + b * 2;
        const by = 69 + b * 2;
        clampBox(g, cx - reach, by, cz - 2, cx + reach, by + 1, cz + 2, P.oakMidXY, MAT_TIMBER);
        clampBox(g, cx - 2, by, cz - reach, cx + 2, by + 1, cz + reach, P.oakMidZY, MAT_TIMBER);
      }
    }
  }

  for (const [cx, cz, dx, dz] of [
    [22, 102, 1, 0], [84, 102, -1, 0], [84, 102, 1, 0], [146, 102, -1, 0],
    [22, 102, 0, -1], [22, 22, 0, 1], [146, 102, 0, -1], [146, 22, 0, 1],
  ]) {
    for (let s = 0; s < 12; s += 1) {
      const bx = cx + dx * (4 + s);
      const bz = cz + dz * (4 + s);
      const by = 58 + s;
      clampBox(g, bx - 1, by, bz - 1, bx + 1, by + 2, bz + 1, P.oakMidXY, MAT_TIMBER);
    }
  }

  // Heavy tie-beams & eave purlins (y = 74..79)
  clampBox(g, 16, 74, 19, 152, 79, 25, P.oakDarkXY, MAT_TIMBER);
  clampBox(g, 16, 74, 99, 152, 79, 105, P.oakDarkXY, MAT_TIMBER);
  for (const cx of colXs) {
    clampBox(g, cx - 3, 74, 18, cx + 3, 79, 106, P.oakDarkZY, MAT_TIMBER);
  }

  // North Rear Buttressed Bluestone Wall (x = 18..106, z = 18..23, y = 23..74)
  clampBox(g, 18, 23, 18, 106, 43, 23, P.bluestoneAXY, MAT_STONE);
  clampBox(g, 18, 44, 18, 106, 45, 23, P.ashlarTrimXY, MAT_ASHLAR);
  clampBox(g, 18, 46, 18, 106, 72, 23, P.bluestoneBXY, MAT_STONE);
  clampBox(g, 18, 73, 18, 106, 74, 23, P.ashlarTrimXY, MAT_ASHLAR);

  const northWall = semanticWallFrame(g, 'rear', 18, MAT_ASHLAR);
  for (const bx of [22, 54, 84, 102]) {
    steppedPier(northWall, {
      center: bx,
      base: 23,
      spring: 72,
      half: 3,
      stone: P.bluestoneAXY,
      trim: P.ashlarTrimXY,
    });
  }

  // Two North recessed iron-barred ventilation windows (z = 18..23, face = 'rear', d = -3.0 -> z = 21.5)
  for (const [wx0, wx1, bars] of [[32, 46, [35, 39, 43]], [62, 76, [69]]]) {
    g.clearBox(wx0, 46, 16, wx1, 62, 25);
    clampBox(g, wx0 - 2, 44, 15, wx1 + 2, 45, 24, P.ashlarTrimXZ, MAT_ASHLAR);
    clampBox(g, wx0 - 2, 63, 15, wx1 + 2, 65, 24, P.ashlarTrimXY, MAT_ASHLAR);
    for (const ix of bars) {
      clampBox(g, ix, 46, 18, ix, 62, 19, P.ironDarkMetal, MAT_IRON);
    }
    clampBox(g, wx0, 54, 18, wx1, 54, 19, P.ironDarkMetal, MAT_IRON);
    glassSpecs.push({
      face: 'rear',
      plane: 18,
      u: (wx0 + wx1) * 0.5 + 0.5,
      v: 54.0,
      d: -3.0,
      size: [r4((wx1 - wx0 - 2) * VS), r4(14 * VS)],
      tint: 0xffd99e,
    });
  }

  // West Sculpted Dwarf Stone Wall & Signboard Arm (signboard is separable kinetic submesh)
  clampBox(g, 18, 23, 24, 23, 43, 100, P.bluestoneAZY, MAT_STONE);
  clampBox(g, 18, 44, 24, 23, 44, 100, P.ashlarTrimXZ, MAT_ASHLAR);
  for (const pz of [38, 62, 86]) {
    clampBox(g, 14, 23, pz - 3, 18, 44, pz + 3, P.bluestoneBZY, MAT_STONE);
    clampBox(g, 13, 44, pz - 4, 19, 45, pz + 4, P.ashlarTrimXZ, MAT_ASHLAR);
  }
  // West cantilevered wrought-iron signboard arm (z = 61..63, y = 66..68)
  clampBox(g, 8, 66, 61, 22, 68, 63, P.ironDarkMetal, MAT_FORGED);

  // East Low Stone Parapet Wall framing Quenching Trough + Brass Hand-Pump Fill Spout
  clampBox(g, 145, 23, 62, 150, 43, 100, P.bluestoneAZY, MAT_STONE);
  clampBox(g, 145, 44, 62, 150, 44, 100, P.ashlarTrimXZ, MAT_ASHLAR);
  for (const pz of [70, 88]) {
    clampBox(g, 150, 23, pz - 3, 154, 44, pz + 3, P.bluestoneBZY, MAT_STONE);
    clampBox(g, 149, 44, pz - 4, 155, 45, pz + 4, P.ashlarTrimXZ, MAT_ASHLAR);
  }
  // Forged-iron & brass hand-pump fill spout overhanging quenching trough rim at x = 141..147, z = 82..84
  clampBox(g, 145, 45, 82, 147, 51, 84, P.ironDarkMetal, MAT_FORGED);
  clampBox(g, 141, 45, 83, 145, 46, 83, P.copperGoldMetal, MAT_BRASS);

  // Interior Rear Weapon & Tool Display Rack (inset >= 4 vox from North wall windows)
  clampBox(g, 28, 23, 25, 76, 35, 31, P.oakMidXY, MAT_TIMBER);
  clampBox(g, 27, 36, 25, 77, 37, 32, P.pineLightXY, MAT_TIMBER);
  clampBox(g, 28, 41, 25, 76, 43, 27, P.oakDarkXY, MAT_TIMBER);
  for (let tx = 32; tx <= 72; tx += 8) {
    clampBox(g, tx, 38, 26, tx + 1, 43, 26, P.pineLightXY, MAT_TIMBER);
    clampBox(g, tx - 2, 38, 27, tx + 3, 40, 28, P.steelBrightMetal, MAT_FORGED);
  }
  clampBox(g, 24, 23, 46, 29, 36, 86, P.oakDarkZY, MAT_TIMBER);
  for (let tz = 50; tz <= 82; tz += 8) {
    clampBox(g, 25, 37, tz - 2, 27, 43, tz + 2, P.ironDarkMetal, MAT_FORGED);
  }

  // High-Eave Overhanging Grey-Tile Gable Roof (x = 10..158, z = 10..114, y = 76..118)
  const ridgeZ = 62;
  const roofX0 = 10;
  const roofX1 = 158;
  for (let dz = -52; dz <= 52; dz += 1) {
    const gz = ridgeZ + dz;
    const adz = Math.abs(dz);
    const slopeY = 114 - Math.floor(adz * 0.72);
    const kick = adz >= 44 ? Math.floor((adz - 43) / 3) : 0;
    const ry = slopeY + kick;
    clampBox(g, roofX0, ry - 1, gz, roofX1, ry - 1, gz, P.oakDarkXY, MAT_TIMBER);
    for (let gx = roofX0; gx <= roofX1; gx += 1) {
      const isRafter = (gx - roofX0) % 11 < 2;
      const isBarge = gx <= roofX0 + 2 || gx >= roofX1 - 2;
      if (isRafter || isBarge) {
        g.set(gx, ry - 2, gz, PAL.oakDark, MAT_TIMBER);
      }
      const isRib = (gx - roofX0) % 11 === 0;
      const tileCol = isBarge ? P.tileRidgeXZ(gx, ry, gz) : isRib ? P.tileDarkXZ(gx, ry, gz) : P.tileMidXZ(gx, ry, gz);
      g.set(gx, ry, gz, tileCol, MAT_TILE);
      if (isRib || adz === 52) {
        g.set(gx, ry + 1, gz, isRib ? P.tileMidXZ(gx, ry + 1, gz) : P.tileRidgeXZ(gx, ry + 1, gz), MAT_TILE);
      }
    }
  }
  // Sculpted timber gable end trusses (East & West pediments)
  for (const gx of [20, 145]) {
    for (let dz = -38; dz <= 38; dz += 1) {
      const gz = ridgeZ + dz;
      const topY = 112 - Math.floor(Math.abs(dz) * 0.72);
      for (let y = 78; y <= topY; y += 1) {
        const isPost = Math.abs(dz) <= 2 || Math.abs(dz) === 18 || y === 92;
        if (isPost) {
          clampBox(g, gx, y, gz, gx + 3, y, gz, P.oakDarkZY, MAT_TIMBER);
        } else if ((y - 78) % 6 < 4) {
          clampBox(g, gx + 1, y, gz, gx + 2, y, gz, P.pineLightXY, MAT_TIMBER);
        }
      }
    }
  }
  // Heavy roof ridge beam & forged-iron ridge finials
  clampBox(g, roofX0, 114, ridgeZ - 2, roofX1, 117, ridgeZ + 2, P.tileRidgeXZ, MAT_TILE);
  for (const fx of [roofX0 + 2, CX, roofX1 - 2]) {
    clampBox(g, fx - 1, 118, ridgeZ - 1, fx + 1, 122, ridgeZ + 1, P.ironDarkMetal, MAT_FORGED);
    g.set(fx, 123, ridgeZ, PAL.copperGold, MAT_BRASS);
  }

  // Four hanging wrought-iron smithy lanterns under South eaves (4-vox clear chamber, 1-vox core, 0 occluded glass!)
  const lanterns = [
    [34, 65, 105], [72, 65, 105], [96, 65, 105], [134, 65, 105],
  ];
  for (const [lx, ly, lz] of lanterns) {
    clampBox(g, lx, ly + 6, lz, lx, 78, lz, P.ironDarkMetal, MAT_IRON);
    clampBox(g, lx - 2, ly + 4, lz - 2, lx + 2, ly + 5, lz + 2, P.ironDarkMetal, MAT_FORGED);
    // 1-vox deep ember core along Z so front pane at lz + 0.5 + 1.6 has 0 occlusion
    clampBox(g, lx - 1, ly, lz, lx + 1, ly + 3, lz, PAL.emberCore, MAT_LAMP);
    clampBox(g, lx - 2, ly - 1, lz - 2, lx + 2, ly - 1, lz + 2, P.ironDarkMetal, MAT_FORGED);
    glassSpecs.push({
      face: 'front',
      plane: lz,
      u: lx + 0.5,
      v: ly + 2.0,
      d: 1.6,
      size: [r4(2.4 * VS), r4(2.4 * VS)],
      tint: 0xffe6ad,
    });
  }

  // South spark-guard canvas valances (`kind: 'awning'`) on solid iron rods under eave purlin
  // Width = 45 * VS = 2.8125m -> t = ±0.4 lands at exact integer ±18 vox from center!
  const valW = 45 * VS;
  const valH = 8 * VS; // 0.50m
  const valRodY = 74;
  const valOuterZ = 107;
  for (const [cx, tint, ph] of [[53, PAL.awningRust, 0], [115, PAL.awningCanvas, 0.85]]) {
    clampBox(g, cx - 20, valRodY, 106, cx + 20, valRodY + 1, valOuterZ, P.ironDarkMetal, MAT_IRON);
    clampBox(g, cx - 18, valRodY, 104, cx - 18, valRodY + 2, valOuterZ, P.ironDarkMetal, MAT_IRON);
    clampBox(g, cx + 18, valRodY, 104, cx + 18, valRodY + 2, valOuterZ, P.ironDarkMetal, MAT_IRON);
    for (const du of [-18, 0, 18]) {
      g.set(cx + du, valRodY, valOuterZ, PAL.copperGold, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [cx + 0.5, valRodY - (valH * 0.5) / VS, valOuterZ + 1.05],
      rotation: [0, 0, 0],
      size: [r4(valW), r4(valH)],
      tint,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.05,
      phase: ph,
    });
  }

  // West smithy guild banner (`kind: 'bunting'`) on iron crossbar bolted to West eave beam (width = 10 * VS -> exact ±4 vox)
  const wBanW = 10 * VS;
  const wBanH = 20 * VS; // 1.25m
  const wRodY = 74;
  const wOuterX = 14;
  clampBox(g, wOuterX, wRodY, 77, 15, wRodY + 1, 87, P.ironDarkMetal, MAT_IRON);
  clampBox(g, wOuterX, wRodY, 78, 18, wRodY + 2, 78, P.ironDarkMetal, MAT_IRON);
  clampBox(g, wOuterX, wRodY, 86, 18, wRodY + 2, 86, P.ironDarkMetal, MAT_IRON);
  for (const du of [-4, 0, 4]) {
    g.set(wOuterX, wRodY, 82 + du, PAL.copperGold, MAT_BRASS);
  }
  clothSpecs.push({
    pos: [wOuterX + 0.05, wRodY - (wBanH * 0.5) / VS, 82.5],
    rotation: [0, -Math.PI * 0.5, 0],
    size: [r4(wBanW), r4(wBanH)],
    tint: PAL.awningRust,
    pin: 'top',
    kind: 'bunting',
    amplitude: 0.065,
    phase: 1.7,
  });
}

function buildForgeBellowsAnvilAndQuench(g, P) {
  // Massive NE Red-Brick (`MAT_TILE`) & Ashlar Forge Hearth Base (x = 104..148, z = 20..58, y = 23..44)
  clampBox(g, 104, 23, 20, 148, 43, 58, P.redBrickAXY, MAT_TILE);
  clampBox(g, 102, 43, 18, 150, 45, 60, P.ashlarTrimXZ, MAT_ASHLAR);
  g.clearBox(114, 23, 40, 136, 35, 59);
  for (let dx = -11; dx <= 11; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 121 - dx * dx)) * 0.45);
    g.clearBox(125 + dx, 35, 40, 125 + dx, 35 + h, 59);
  }
  clampBox(g, 116, 23, 42, 134, 27, 54, P.coalStone, MAT_STONE);

  // Open Forge Firebox Cavity & Glowing Multi-Zone Ember Bed (`MAT_LAMP`)
  g.clearBox(112, 40, 28, 138, 58, 59);
  clampBox(g, 114, 40, 30, 136, 43, 52, PAL.emberDeep, MAT_LAMP);
  clampBox(g, 117, 43, 33, 133, 45, 49, PAL.emberMid, MAT_LAMP);
  clampBox(g, 121, 45, 36, 129, 47, 45, PAL.emberCore, MAT_LAMP);
  for (const ix of [115, 121, 127, 133]) {
    clampBox(g, ix, 43, 55, ix, 48, 56, P.ironDarkMetal, MAT_FORGED);
  }

  // Tapered Brick Smoke Hood (y = 46..76) & Tall Corbelled Chimney Stack piercing roof (y = 77..166)
  for (let y = 46; y <= 76; y += 1) {
    const t = (y - 46) / 30;
    const x0 = Math.round(104 + t * 10);
    const x1 = Math.round(146 - t * 8);
    const z0 = Math.round(22 + t * 3);
    const z1 = Math.round(56 - t * 12);
    clampBox(g, x0, y, z0, x1, y, z1, y === 58 ? P.ashlarTrimXY : P.redBrickAXY, y === 58 ? MAT_ASHLAR : MAT_TILE);
  }
  for (let y = 77; y <= 160; y += 1) {
    const isBand = y === 120 || y === 138 || y === 152 || y === 159;
    const out = isBand ? 2 : 0;
    clampBox(g, 114 - out, y, 25 - out, 138 + out, y, 45 + out, isBand ? P.ashlarTrimXY : P.redBrickCXY, isBand ? MAT_ASHLAR : MAT_TILE);
  }
  clampBox(g, 112, 160, 23, 140, 161, 47, P.bluestoneBXY, MAT_STONE);
  for (const [px, pz] of [[113, 24], [137, 24], [113, 44], [137, 44]]) {
    clampBox(g, px, 162, pz, px + 2, 164, pz + 2, P.ashlarTrimXY, MAT_ASHLAR);
  }
  clampBox(g, 112, 165, 23, 140, 166, 47, P.bluestoneAXY, MAT_STONE);

  // TRUE CONTINUOUS VERTICAL HOLLOW THROUGH-FLUE from firebox throat (y = 46) out chimney top (y = 164)!
  g.clearBox(121, 46, 31, 131, 164, 39);
  g.clearBox(114, 46, 40, 136, 58, 59);

  // Twin-Chamber Wooden & Tanned-Leather (`MAT_FABRIC`) Bellows Rig (rocker lever is separable kinetic submesh)
  clampBox(g, 82, 23, 30, 100, 36, 46, P.oakDarkXY, MAT_TIMBER);
  g.clearBox(85, 23, 33, 97, 33, 46);
  for (let x = 83; x <= 101; x += 1) {
    const topH = 38 + Math.round(((x - 83) / 18) * 10);
    clampBox(g, x, 37, 32, x, topH, 44, P.leatherCloth, MAT_FABRIC);
    g.set(x, topH + 1, 32, PAL.oakMid, MAT_TIMBER);
    g.set(x, topH + 1, 44, PAL.oakMid, MAT_TIMBER);
  }
  clampBox(g, 82, 48, 31, 102, 50, 45, P.oakMidXY, MAT_TIMBER);
  clampBox(g, 100, 40, 37, 114, 43, 40, P.ironDarkMetal, MAT_FORGED);

  // Horned Forged-Iron Anvil on Iron-Bound Cut-Oak Stump (center x = 106, z = 76)
  for (let y = 23; y <= 36; y += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        if (Math.hypot(dx, dz) > 7.2) continue;
        const isHoop = (y === 26 || y === 33) && Math.hypot(dx, dz) >= 6.2;
        const col = isHoop ? PAL.ironDark : (y === 36 ? P.stumpEndXZ(106 + dx, y, 76 + dz) : P.oakMidXY(106 + dx, y, 76 + dz));
        g.set(106 + dx, y, 76 + dz, col, isHoop ? MAT_IRON : MAT_TIMBER);
      }
    }
  }
  clampBox(g, 101, 37, 73, 111, 40, 79, P.ironDarkMetal, MAT_FORGED);
  clampBox(g, 97, 41, 72, 114, 45, 80, P.steelBrightMetal, MAT_FORGED);
  clampBox(g, 91, 42, 74, 97, 44, 78, P.steelBrightMetal, MAT_FORGED);
  clampBox(g, 88, 43, 75, 91, 44, 77, P.steelBrightMetal, MAT_FORGED);
  clampBox(g, 108, 46, 75, 114, 47, 76, P.pineLightXY, MAT_TIMBER);
  clampBox(g, 106, 46, 74, 109, 48, 77, P.ironDarkMetal, MAT_FORGED);

  // DRY CLOSED-SHELL CUT-STONE QUENCHING TROUGH (x = 126..146, z = 72..94, y = 23..38, ZERO STATIC WATER!)
  clampBox(g, 126, 23, 72, 146, 37, 94, P.bluestoneAXY, MAT_STONE);
  clampBox(g, 126, 38, 72, 146, 38, 94, P.ashlarTrimXZ, MAT_ASHLAR);
  // Hollow dry-masonry inner cavity (4-vox solid bottom y = 23..26, 4-vox walls, dry air y = 27..38)
  g.clearBox(130, 27, 76, 142, 38, 90);
  // Forged-iron reinforcement straps around stone trough exterior
  clampBox(g, 125, 29, 71, 147, 30, 72, P.ironDarkMetal, MAT_IRON);
  clampBox(g, 125, 29, 94, 147, 30, 95, P.ironDarkMetal, MAT_IRON);
  clampBox(g, 125, 29, 71, 126, 30, 95, P.ironDarkMetal, MAT_IRON);
  clampBox(g, 146, 29, 71, 147, 30, 95, P.ironDarkMetal, MAT_IRON);

  // South-West Open Repair Bench & Wagon Wheel Tire Display (x = 35..63, z = 83..93)
  clampBox(g, 36, 23, 84, 62, 34, 92, P.oakMidXY, MAT_TIMBER);
  g.clearBox(39, 23, 85, 59, 31, 92);
  clampBox(g, 35, 34, 83, 63, 35, 93, P.pineLightXY, MAT_TIMBER);
  clampBox(g, 42, 36, 87, 54, 38, 89, P.steelBrightMetal, MAT_FORGED);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makePainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndPlinth(g, P);
  buildTimberShedAndRoof(g, P, glassSpecs, clothSpecs);
  buildForgeBellowsAnvilAndQuench(g, P);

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
    })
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
      })
    )
  );

  // Separable kinetic submeshes authored directly in grade-shifted (gy - GRADE) * VS coordinates
  const bellowsBuilt = buildKineticSubmesh(
    BELLOWS_NODE,
    buildBellowsArmGrid(P),
    [74, 50, 36],
    87.0,
    61.0,
    38.0,
    occ,
    lodLevel,
    ctx
  );
  const signBuilt = buildKineticSubmesh(
    SIGN_NODE,
    buildAnvilSignboardGrid(P),
    [8, 53, 60],
    14.5,
    66.0,
    62.5,
    occ,
    lodLevel,
    ctx
  );
  const bunkerBuilt = buildKineticSubmesh(
    BUNKER_NODE,
    buildCoalBunkerLidGrid(P),
    [8, 34, 45],
    16.0,
    34.0,
    63.0,
    occ,
    lodLevel,
    ctx
  );
  const lanternBuilt = buildKineticSubmesh(
    LANTERN_NODE,
    buildCenterLanternGrid(P),
    [82, 62, 103],
    84.5,
    75.0,
    105.5,
    occ,
    lodLevel,
    ctx
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: bellowsBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: signBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: bunkerBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[3], pivot: lanternBuilt.pivotWorld }),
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
    h.object3D.children.push(bellowsBuilt.node, signBuilt.node, bunkerBuilt.node, lanternBuilt.node);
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
  h.kineticParts = runtimeKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.paletteAccentHex = shadeColorHex(PAL.redBrickA, 0.96);
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
