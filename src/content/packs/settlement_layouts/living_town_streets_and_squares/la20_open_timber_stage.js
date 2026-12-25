/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la20_open_timber_stage.js
 * Unified Single Gold Version (Batch L2-Arch #50) - Open-Air Camphor Timber Stage:
 * `c8_str_open_timber_stage` (露天木戏台 / Open-Air Camphor Timber Stage).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `glaze`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`).
 * - Grounded stone plaza apron (y = 0), dressed-stone stage podium with relieving arches, central
 *   under-stage prop locker recess (with separable kinetic door), stepped West/East side stairs,
 *   polished camphor plank deck, front footlight lantern boxes, and spectator bench.
 * - Four heavy crimson-lacquered stage pillars + mid-flank pillars with carved dougong corbel
 *   capitals, overhead coffered lantern truss, sweeping upturned blue-grey & jade-trimmed ceramic
 *   tile canopy roof grounded via solid camphor ceiling collar, carved camphor backdrop screen
 *   with twin arched actor portals, and enclosed backstage dressing hall & wings.
 * - Zero occluded glass across all 5 backstage lattice windows (`+0.5 + sign * (-3.0)` offset,
 *   sill-seated `emissive_lamp` backings at `d = -5`), zero floating/dropped/shifted/declipped
 *   cloth across 3 proscenium valances (`kind: 'awning'`), 2 side stage curtains (`kind: 'bunting'`),
 *   2 actor-portal curtains (`kind: 'awning'`), and 2 corner festival pennants (`kind: 'bunting'`)
 *   anchored with `1x1x1` brass collars and RGB <= 0xf0 (`0.00 vox` pin gap).
 * - Four separable compact `VoxelCraftGrid` kinetic submeshes (`understage_prop_door` actuator,
 *   `stage_gong_frame` oscillate, `proscenium_lantern_center` oscillate, `stage_ridge_finial_vane`
 *   rotate without `amplitude`), proper 2-arg `_buildRoomKitBase(idArg, ctx)` LOD1 downsampling,
 *   reconciled 6-socket / 6-port union (`la20 + p4s2`), `roomKit`, and frozen 10-field
 *   `frontageSpec` on all 5 required sites (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_str_open_timber_stage';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft grain
const DIM_X = 208; // 13.0m
const DIM_Y = 148; // 9.25m
const DIM_Z = 148; // 9.25m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_GLAZE = 'glaze';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const DOOR_NODE = 'understage_prop_door';
const GONG_NODE = 'stage_gong_frame';
const LANTERN_NODE = 'proscenium_lantern_center';
const VANE_NODE = 'stage_ridge_finial_vane';

export const facadePlan = Object.freeze({
  a: 26,
  b: 181,
  c: 22,
  d: 118,
  grade: 4,
  plate: 92,
});

const STAGE_Y = 24; // 1.50m raised stage deck above plaza y = 0
const PLATE_Y = facadePlan.plate; // 92 -> 5.75m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied bounds: x = 8..199 (192 vox -> cx = 104), y = 0..142, z = 8..132 (125 vox -> cz = 70.5)
const NOM_CX = 104;
const NOM_CZ = 70.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4(gy * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const PAL = Object.freeze({
  plinthDark: 0x505458,
  podiumStone: 0x74787d,
  stoneQuoin: 0x979a9b,
  stoneCap: 0xb2b3af,
  mortarJoint: 0x5c5f61,
  camphorDark: 0x4e301e,
  camphorMid: 0x774a2c,
  camphorLight: 0xa46d42,
  stageDeck: 0x95653e,
  wallPlaster: 0xe4d9c2,
  lacquerRed: 0x8e2420,
  lacquerDark: 0x641816,
  goldTrim: 0xd2a240,
  tileBlueGrey: 0x3b4a59,
  tileSlate: 0x4d5e6e,
  tileJadeTrim: 0x2f6b5e,
  curtainCrimson: 0x9e2124, // RGB <= 0xf0
  bannerGold: 0xd6a23c, // RGB <= 0xf0
  bannerTeal: 0x265c63, // RGB <= 0xf0
  windowGlow: 0xffd880,
  lanternGlow: 0xffe49c,
  iron: 0x343a40,
});

function orthoPaint(kind, base, { plane = 'xy', step = 2, variance = 0.08, courseH = 8, blockW = 16 } = {}) {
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
    plinthXZ: orthoPaint('ashlar', PAL.plinthDark, { plane: 'xz', step: 3, variance: 0.08, courseH: 8, blockW: 16 }),
    podiumXY: orthoPaint('ashlar', PAL.podiumStone, { plane: 'xy', step: 2, variance: 0.09, courseH: 6, blockW: 16 }),
    podiumZY: orthoPaint('ashlar', PAL.podiumStone, { plane: 'zy', step: 2, variance: 0.09, courseH: 6, blockW: 16 }),
    stoneQuoinXY: orthoPaint('ashlar', PAL.stoneQuoin, { plane: 'xy', step: 2, variance: 0.075, courseH: 6, blockW: 12 }),
    stoneCapXZ: orthoPaint('ashlar', PAL.stoneCap, { plane: 'xz', step: 2, variance: 0.075, courseH: 8, blockW: 14 }),
    camphorDarkXY: orthoPaint('timber', PAL.camphorDark, { plane: 'xy', step: 2, variance: 0.08, courseH: 6, blockW: 14 }),
    camphorDarkZY: orthoPaint('timber', PAL.camphorDark, { plane: 'zy', step: 2, variance: 0.08, courseH: 6, blockW: 14 }),
    camphorMidXY: orthoPaint('timber', PAL.camphorMid, { plane: 'xy', step: 2, variance: 0.085, courseH: 6, blockW: 14 }),
    camphorMidZY: orthoPaint('timber', PAL.camphorMid, { plane: 'zy', step: 2, variance: 0.085, courseH: 6, blockW: 14 }),
    camphorLightXY: orthoPaint('timber', PAL.camphorLight, { plane: 'xy', step: 2, variance: 0.085, courseH: 6, blockW: 12 }),
    stageDeckXZ: orthoPaint('timber', PAL.stageDeck, { plane: 'xz', step: 2, variance: 0.09, courseH: 6, blockW: 16 }),
    camphorLightXZ: orthoPaint('timber', PAL.camphorLight, { plane: 'xz', step: 2, variance: 0.085, courseH: 6, blockW: 16 }),
    wallPlasterXY: orthoPaint('plaster', PAL.wallPlaster, { plane: 'xy', step: 3, variance: 0.075, courseH: 10, blockW: 18 }),
    wallPlasterZY: orthoPaint('plaster', PAL.wallPlaster, { plane: 'zy', step: 3, variance: 0.075, courseH: 10, blockW: 18 }),
    lacquerRedXY: orthoPaint('timber', PAL.lacquerRed, { plane: 'xy', step: 2, variance: 0.07, courseH: 8, blockW: 14 }),
    lacquerDarkXY: orthoPaint('timber', PAL.lacquerDark, { plane: 'xy', step: 2, variance: 0.07, courseH: 8, blockW: 14 }),
    goldMetal: orthoPaint('metal', PAL.goldTrim, { plane: 'xy', step: 2, variance: 0.075 }),
    ironMetal: orthoPaint('metal', PAL.iron, { plane: 'xy', step: 2, variance: 0.07 }),
    tileBlueGreyXZ: orthoPaint('tile', PAL.tileBlueGrey, { plane: 'xz', step: 2, variance: 0.085, courseH: 6, blockW: 10 }),
    tileSlateXZ: orthoPaint('tile', PAL.tileSlate, { plane: 'xz', step: 2, variance: 0.085, courseH: 6, blockW: 10 }),
    tileJadeGlaze: orthoPaint('glaze', PAL.tileJadeTrim, { plane: 'xz', step: 2, variance: 0.07 }),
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

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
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

function addStageLantern(g, cx, topY, cz, P) {
  // Grounded iron suspension rod up into lintel beam at topY + 2
  clampBox(g, cx, topY - 2, cz, cx, topY + 2, cz, P.ironMetal, MAT_IRON);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.goldMetal, MAT_BRASS);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, PAL.lanternGlow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, P.ironMetal, MAT_IRON);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.goldMetal, MAT_BRASS);
}

function addBackstageLatticeWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // Clear full window cavity d = -6..+2
  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Carved outer casing & sill extended inward to d = -5 (so backing sits 6-connected on sill)
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.lacquerRedXY, MAT_TIMBER);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.lacquerRedXY, MAT_TIMBER);
  stamp(u0 - 4, vBase - 2, -5, u1 + 4, vBase - 1, 4, P.camphorMidXY, MAT_TIMBER);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 3, P.goldMetal, MAT_BRASS);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 3, P.goldMetal, MAT_BRASS);
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 4, P.lacquerRedXY, MAT_TIMBER);

  // Sill-seated warm backstage emissive backing at d = -5 (leaves d = -4..-2 clear for glazing at d = -3.0!)
  stamp(u0 + 1, vBase, -5, u1 - 1, v1 - 1, -5, PAL.windowGlow, MAT_LAMP);

  // Exterior camphor lattice mullions strictly at d = -1..0
  for (let u = u0 + 4; u <= u1 - 4; u += 4) {
    stamp(u, vBase, -1, u, v1, 0, P.camphorDarkXY, MAT_TIMBER);
  }
  for (let v = vBase + 5; v <= v1 - 5; v += 5) {
    stamp(u0, v, -1, u1, v, 0, P.camphorDarkXY, MAT_TIMBER);
  }

  // Carved wooden folding shutters flanking window
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.camphorDarkXY, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.camphorMidXY, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.camphorMidXY, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.camphorLightXY, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.goldMetal, MAT_BRASS);
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.goldMetal, MAT_BRASS);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 2) * VS), r4((height - 2) * VS)],
    tint: 0xffe4a8,
  });
}

function addLacqueredStagePillar(g, px, pz, yBase, yTop, P) {
  clampBox(g, px - 4, yBase + 1, pz - 4, px + 4, yBase + 3, pz + 4, P.stoneCapXZ, MAT_ASHLAR);
  clampBox(g, px - 3, yBase + 4, pz - 3, px + 3, yBase + 6, pz + 3, P.stoneQuoinXY, MAT_ASHLAR);
  clampBox(g, px - 2, yBase + 7, pz - 3, px + 2, yTop, pz + 3, P.lacquerRedXY, MAT_TIMBER);
  clampBox(g, px - 3, yBase + 7, pz - 2, px + 3, yTop, pz + 2, P.lacquerRedXY, MAT_TIMBER);
  clampBox(g, px - 3, yBase + 12, pz - 3, px + 3, yBase + 13, pz + 3, P.goldMetal, MAT_BRASS);
  clampBox(g, px - 3, yTop - 14, pz - 3, px + 3, yTop - 13, pz + 3, P.goldMetal, MAT_BRASS);
  clampBox(g, px - 4, yTop - 10, pz - 4, px + 4, yTop - 8, pz + 4, P.camphorDarkXY, MAT_TIMBER);
  clampBox(g, px - 6, yTop - 7, pz - 6, px + 6, yTop - 5, pz + 6, P.camphorMidXY, MAT_TIMBER);
  clampBox(g, px - 8, yTop - 4, pz - 8, px + 8, yTop - 2, pz + 8, P.goldMetal, MAT_BRASS);
  clampBox(g, px - 9, yTop - 1, pz - 9, px + 9, yTop, pz + 9, P.camphorDarkXY, MAT_TIMBER);
}

function buildUnderstagePropDoorGrid(P) {
  // Compact 14 x 13 x 3 iron-strapped camphor prop-locker door tucked into podium center arch
  const sg = new VoxelCraftGrid(14, 13, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 13, 12, 2, P.camphorMidXY, MAT_TIMBER);
  sg.box(0, 0, 0, 1, 12, 2, P.camphorDarkXY, MAT_TIMBER);
  sg.box(12, 0, 0, 13, 12, 2, P.camphorDarkXY, MAT_TIMBER);
  sg.box(1, 3, 0, 12, 4, 2, P.ironMetal, MAT_IRON);
  sg.box(1, 9, 0, 12, 10, 2, P.ironMetal, MAT_IRON);
  sg.box(10, 5, 0, 11, 7, 2, P.goldMetal, MAT_BRASS);
  return sg;
}

function buildStageGongGrid(P) {
  // Suspended ceremonial hammered-brass theatrical gong (11 x 13 x 3)
  const sg = new VoxelCraftGrid(11, 13, 3, { voxelSizeMeters: VS });
  sg.box(2, 10, 1, 2, 12, 1, P.ironMetal, MAT_IRON);
  sg.box(8, 10, 1, 8, 12, 1, P.ironMetal, MAT_IRON);
  sg.ellipsoid(5, 5, 1, 4.5, 4.5, 1.0, P.goldMetal, MAT_BRASS);
  sg.box(4, 4, 0, 6, 6, 2, P.goldMetal, MAT_BRASS);
  return sg;
}

function buildCenterLanternGrid(P) {
  // Hanging gilded theatrical proscenium palace lantern (5 x 12 x 5)
  const sg = new VoxelCraftGrid(5, 12, 5, { voxelSizeMeters: VS });
  sg.box(2, 8, 2, 2, 11, 2, P.ironMetal, MAT_IRON);
  sg.box(0, 7, 0, 4, 8, 4, P.goldMetal, MAT_BRASS);
  sg.box(1, 2, 1, 3, 6, 3, PAL.lanternGlow, MAT_LAMP);
  for (const dx of [0, 4]) {
    for (const dz of [0, 4]) {
      sg.box(dx, 2, dz, dx, 6, dz, P.lacquerRedXY, MAT_TIMBER);
    }
  }
  sg.box(0, 1, 0, 4, 1, 4, P.goldMetal, MAT_BRASS);
  sg.box(2, 0, 2, 2, 0, 2, P.lacquerRedXY, MAT_TIMBER);
  return sg;
}

function buildRidgeVaneGrid(P) {
  // Gilded rooftop phoenix-scroll weather crest (11 x 8 x 3)
  const sg = new VoxelCraftGrid(11, 8, 3, { voxelSizeMeters: VS });
  sg.box(5, 0, 1, 5, 7, 1, P.goldMetal, MAT_BRASS);
  sg.box(1, 4, 1, 9, 5, 1, P.goldMetal, MAT_BRASS);
  sg.box(8, 5, 1, 10, 7, 1, P.goldMetal, MAT_BRASS);
  sg.box(0, 3, 1, 2, 6, 1, P.lacquerRedXY, MAT_TIMBER);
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
    r4((pivotGY - occ.minVY) * VS),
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

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([0]),
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - STAGE_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_camphor_performance_stage',
      name: '前部樟木露天主戏台',
      floor: 1,
      floorYMeters: r3(STAGE_Y * VS),
      boundsVoxels: Object.freeze({ x0: 30, x1: 177, y0: 25, y1: 88, z0: 64, z1: 114 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'backstage_dressing_hall',
      name: '后台检场与化妆通廊',
      floor: 1,
      floorYMeters: r3(STAGE_Y * VS),
      boundsVoxels: Object.freeze({ x0: 32, x1: 175, y0: 25, y1: 88, z0: 28, z1: 58 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_dressing_wing',
      name: '西侧出将候场厢房',
      floor: 1,
      floorYMeters: r3(STAGE_Y * VS),
      boundsVoxels: Object.freeze({ x0: 32, x1: 68, y0: 25, y1: 88, z0: 28, z1: 58 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_dressing_wing',
      name: '东侧入相候场厢房',
      floor: 1,
      floorYMeters: r3(STAGE_Y * VS),
      boundsVoxels: Object.freeze({ x0: 139, x1: 175, y0: 25, y1: 88, z0: 28, z1: 58 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_stage_access_stairs',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 8, x1: 25, y0: 0, y1: STAGE_Y, z0: 56, z1: 84 }),
      direction: 'east',
    }),
    Object.freeze({
      id: 'east_stage_access_stairs',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 182, x1: 199, y0: 0, y1: STAGE_Y, z0: 56, z1: 84 }),
      direction: 'west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'west_actor_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(18 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 46, x1: 63, y0: 25, y1: 62, z0: 58, z1: 64 }),
    }),
    Object.freeze({
      id: 'east_actor_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(18 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 144, x1: 161, y0: 25, y1: 62, z0: 58, z1: 64 }),
    }),
    Object.freeze({
      id: 'rear_backstage_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(22 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 93, x1: 114, y0: 25, y1: 60, z0: 18, z1: 28 }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    label: '台下道具储物门',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(97), nomY(6), nomZ(120)]),
    minAngle: 0,
    maxAngle: 1.4,
    speed: 1.3,
    phase: 0,
  }),
  Object.freeze({
    id: GONG_NODE,
    node: GONG_NODE,
    label: '东翼开场铜锣',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(158), nomY(47), nomZ(82)]),
    amplitude: 0.22,
    speed: 1.9,
    phase: 0.3,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    label: '台口中央悬宫灯',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(104), nomY(84), nomZ(114)]),
    amplitude: 0.16,
    speed: 1.4,
    phase: 0.7,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '戏台脊顶铜莲风饰',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(103.5), nomY(139), nomZ(70)]),
    speed: 0.6,
    phase: 1.1,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_stage_west_stairs',
    kind: 'door',
    label: '西侧石阶登台口',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(6), y: 0.1875, z: nomZ(70) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(24), y: nomY(STAGE_Y), z: nomZ(70) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(4), y: 0.1875, z: nomZ(70) }) }),
  }),
  Object.freeze({
    id: 'sock_understage_prop_door',
    kind: 'control',
    label: '开启台下道具暗门',
    part: DOOR_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(104), y: 0.25, z: nomZ(131) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(104), y: 0.5, z: nomZ(122) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(104), y: 0.25, z: nomZ(133) }) }),
  }),
  Object.freeze({
    id: 'sock_stage_center_mark',
    kind: 'counter',
    label: '台心说书唱戏位',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(104), y: nomY(STAGE_Y), z: nomZ(96) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(104), y: nomY(STAGE_Y), z: nomZ(88) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(104), y: nomY(STAGE_Y), z: nomZ(100) }) }),
  }),
  Object.freeze({
    id: 'sock_spectator_bench',
    kind: 'seat',
    label: '台前观戏条凳',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(66), y: 0.25, z: nomZ(133) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(66), y: 0.5, z: nomZ(128) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(66), y: 0.25, z: nomZ(135) }) }),
  }),
  Object.freeze({
    id: 'sock_footlight_box',
    kind: 'light',
    label: '戏台前缘脚灯箱',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(74), y: nomY(STAGE_Y), z: nomZ(110) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(74), y: nomY(STAGE_Y + 3), z: nomZ(117) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(74), y: nomY(STAGE_Y), z: nomZ(106) }) }),
  }),
  Object.freeze({
    id: 'stage_front_apron',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  functionalSlotType: 'open_timber_stage',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_stage_entry',
      kind: 'door',
      socket: 'sock_stage_west_stairs',
      at: Object.freeze([nomX(24), nomY(STAGE_Y), nomZ(70)]),
    }),
    Object.freeze({
      id: 'port_prop_locker_ctrl',
      kind: 'control',
      socket: 'sock_understage_prop_door',
      node: DOOR_NODE,
      at: Object.freeze([nomX(104), 0.75, nomZ(121)]),
    }),
    Object.freeze({
      id: 'port_stage_counter',
      kind: 'counter',
      socket: 'sock_stage_center_mark',
      at: Object.freeze([nomX(104), nomY(STAGE_Y + 4), nomZ(88)]),
    }),
    Object.freeze({
      id: 'port_spectator_seat',
      kind: 'seat',
      socket: 'sock_spectator_bench',
      at: Object.freeze([nomX(66), 0.5625, nomZ(128)]),
    }),
    Object.freeze({
      id: 'port_footlight_light',
      kind: 'light',
      socket: 'sock_footlight_box',
      at: Object.freeze([nomX(74), nomY(STAGE_Y + 3), nomZ(120)]),
    }),
    Object.freeze({
      id: 'stage_station',
      kind: 'station',
      domain: 'performance',
      socket: 'stage_front_apron',
      at: Object.freeze([0, 0.25, 3.1]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: 12.0,
  depthM: 7.8125,
  storeyHeightsM: Object.freeze([4.25]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', kind: 'freestanding_plaza', flushOffsetM: -6.0 }),
    Object.freeze({ side: 'right', kind: 'freestanding_plaza', flushOffsetM: 6.0 }),
    Object.freeze({ side: 'rear', kind: 'freestanding_plaza', flushOffsetM: -3.9063 }),
  ]),
  entranceSockets: Object.freeze(['sock_stage_west_stairs', 'stage_front_apron']),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.0, -3.9063]),
    Object.freeze([6.0, -3.9063]),
    Object.freeze([6.0, 3.9063]),
    Object.freeze([-6.0, 3.9063]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'stage_podium', materialKey: MAT_STONE, surfaceKit: 'dressed_ashlar_stage_podium' }),
    Object.freeze({ zone: 'stage_deck', materialKey: MAT_TIMBER, surfaceKit: 'camphor_plank_performance_deck' }),
    Object.freeze({ zone: 'backstage_shell', materialKey: MAT_PLASTER, surfaceKit: 'warm_lime_plaster_backstage' }),
    Object.freeze({ zone: 'canopy_roof', materialKey: MAT_TILE, surfaceKit: 'blue_grey_jade_trim_tile' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_footlight_w', kind: 'footlight', at: Object.freeze([nomX(46), nomY(STAGE_Y + 3), nomZ(120)]) }),
    Object.freeze({ id: 'fix_footlight_c', kind: 'footlight', at: Object.freeze([nomX(104), nomY(STAGE_Y + 3), nomZ(120)]) }),
    Object.freeze({ id: 'fix_footlight_e', kind: 'footlight', at: Object.freeze([nomX(162), nomY(STAGE_Y + 3), nomZ(120)]) }),
    Object.freeze({ id: 'fix_proscenium_lantern', kind: 'lantern', at: Object.freeze([nomX(104), nomY(78), nomZ(114)]) }),
  ]),
  awningClearanceM: 3.125,
});

export const spec = Object.freeze({
  id: entryId,
  name: '露天木戏台',
  nameZh: '露天木戏台',
  nameEn: 'Open-Air Camphor Timber Stage',
  lore: '高台青石雕基承托樟木戏台，四根朱漆大柱撑起飞檐瓦顶与斗拱，雕花照壁左右分设出将入相门，绛红戏帘与前缘脚灯箱映亮广场。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: 12.0,
  footprintD: 7.8125,
  wallHeightM: 8.9375,
  roofStyle: 'upturned_tiled_canopy_hip_gable',
  massingTopology: 'open_pavilion_stage_with_backstage',
  signatureFeature: 'camphor_backdrop_screen_lacquered_pillars_upturned_eaves',
  voxelSize: VS,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,8.94,7.82],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_camphor_performance_stage","floorId":0,"floorY":0,"ceiling":4,"kind":"stage","x":0,"z":0,"hx":4.5,"hz":2.8}],"connectors":[],"targets":[{"id":"target_timber_stage","kind":"performance","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_camphor_performance_stage"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_camphor_performance_stage","floorId":0,"floorY":0,"ceiling":4,"kind":"stage","x":-2.0425,"z":0,"hx":2.4575,"hz":2.8},{"roomId":"main_camphor_performance_stage_alcove","floorId":0,"floorY":0,"ceiling":4,"kind":"alcove","x":2.5825,"z":0,"hx":1.9175,"hz":2.8}],"connectors":[{"id":"door_alt_main_camphor_performance_stage_alcove","kind":"doorway","from":"main_camphor_performance_stage","to":"main_camphor_performance_stage_alcove","points":[[-0.568,0,0],[1.432,0,0]]}],"targets":[{"id":"target_timber_stage","kind":"performance","at":[-2.0425,0,0]},{"id":"main_camphor_performance_stage_alcove_target","kind":"room","at":[2.5825,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_camphor_performance_stage"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const { a, b, c, d } = facadePlan;
  const P = makePainters();

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. RAISED CARVED STONE-AND-CAMPHOR STAGE PODIUM, PROP VAULT & SIDE STAIRS
  // =========================================================================
  clampBox(g, 12, 0, 12, 195, 4, 132, P.plinthXZ, MAT_STONE);
  clampBox(g, a - 2, 4, c - 2, b + 2, STAGE_Y - 2, d + 2, P.podiumXY, MAT_STONE);
  clampBox(g, a - 2, 4, c, a, STAGE_Y - 2, d, P.podiumZY, MAT_STONE);
  clampBox(g, b, 4, c, b + 2, STAGE_Y - 2, d, P.podiumZY, MAT_STONE);
  clampBox(g, a - 4, STAGE_Y - 3, c - 4, b + 4, STAGE_Y - 2, d + 4, P.stoneQuoinXY, MAT_ASHLAR);
  clampBox(g, a - 5, STAGE_Y - 1, c - 5, b + 5, STAGE_Y - 1, d + 5, P.stoneCapXZ, MAT_ASHLAR);

  // Recessed carved stone relieving niches + central under-stage prop locker recess (door is kinetic)
  for (const ax of [42, 72, 136, 166]) {
    g.clearBox(ax - 8, 7, d + 1, ax + 8, 17, d + 4);
    clampBox(g, ax - 9, 17, d + 1, ax + 9, 19, d + 4, P.stoneCapXZ, MAT_ASHLAR);
    clampBox(g, ax - 2, 11, d, ax + 2, 14, d + 2, P.goldMetal, MAT_BRASS);
  }
  // Central under-stage prop locker recess (x = 97..110, y = 6..18, z = 114..122)
  g.clearBox(97, 6, d - 4, 110, 18, d + 4);
  clampBox(g, 95, 19, d + 1, 112, 20, d + 4, P.stoneCapXZ, MAT_ASHLAR);
  for (const ax of [42, 72, 104, 136, 166]) {
    g.clearBox(ax - 8, 7, c - 4, ax + 8, 17, c - 1);
    clampBox(g, ax - 9, 17, c - 4, ax + 9, 19, c - 1, P.stoneCapXZ, MAT_ASHLAR);
  }
  for (const az of [36, 100]) {
    g.clearBox(a - 4, 7, az - 8, a - 1, 17, az + 8);
    clampBox(g, a - 4, 17, az - 9, a - 1, 19, az + 9, P.stoneCapXZ, MAT_ASHLAR);
    g.clearBox(b + 1, 7, az - 8, b + 4, 17, az + 8);
    clampBox(g, b + 1, 17, az - 9, b + 4, 19, az + 9, P.stoneCapXZ, MAT_ASHLAR);
  }

  // Spectator oak bench on front plaza apron (x = 52..80, z = 126..130, y = 5..10)
  clampBox(g, 54, 5, 126, 57, 8, 130, P.camphorDarkXY, MAT_TIMBER);
  clampBox(g, 75, 5, 126, 78, 8, 130, P.camphorDarkXY, MAT_TIMBER);
  clampBox(g, 52, 9, 125, 80, 10, 131, P.camphorMidXY, MAT_TIMBER);

  // Polished camphor-wood plank performance stage deck (y = 23..24)
  for (let x = a; x <= b; x += 4) {
    clampBox(g, x, STAGE_Y - 1, c, Math.min(b, x + 3), STAGE_Y, d, (Math.floor(x / 4) % 2 === 0) ? P.stageDeckXZ : P.camphorLightXZ, MAT_TIMBER);
  }

  // West & East Stepped Side Access Stairs
  const stairFlights = 6;
  for (let s = 0; s < stairFlights; s += 1) {
    const stepH = Math.min(STAGE_Y, Math.round(((s + 1) / stairFlights) * STAGE_Y));
    const wx0 = 8 + s * 3;
    const wx1 = wx0 + 2;
    const ex1 = 199 - s * 3;
    const ex0 = ex1 - 2;
    clampBox(g, wx0, 0, 58, wx1, stepH - 1, 82, s % 2 === 0 ? P.podiumZY : P.plinthXZ, MAT_STONE);
    clampBox(g, Math.max(8, wx0 - 1), stepH, 58, wx1, stepH, 82, P.stoneCapXZ, MAT_ASHLAR);
    clampBox(g, ex0, 0, 58, ex1, stepH - 1, 82, s % 2 === 0 ? P.podiumZY : P.plinthXZ, MAT_STONE);
    clampBox(g, ex0, stepH, 58, Math.min(199, ex1 + 1), stepH, 82, P.stoneCapXZ, MAT_ASHLAR);
    for (const cz of [54, 83]) {
      clampBox(g, wx0, 0, cz, wx1, stepH + 6, cz + 3, P.podiumXY, MAT_STONE);
      clampBox(g, wx0, stepH + 7, cz, wx1, stepH + 8, cz + 3, P.lacquerRedXY, MAT_TIMBER);
      clampBox(g, ex0, 0, cz, ex1, stepH + 6, cz + 3, P.podiumXY, MAT_STONE);
      clampBox(g, ex0, stepH + 7, cz, ex1, stepH + 8, cz + 3, P.lacquerRedXY, MAT_TIMBER);
    }
  }

  // Front Footlight Lantern Boxes along South stage lip
  for (const fx of [46, 74, 104, 134, 162]) {
    clampBox(g, fx - 5, STAGE_Y, d + 1, fx + 5, STAGE_Y + 6, d + 4, P.camphorDarkXY, MAT_TIMBER);
    clampBox(g, fx - 4, STAGE_Y + 1, d, fx + 4, STAGE_Y + 5, d + 2, PAL.lanternGlow, MAT_LAMP);
    clampBox(g, fx - 6, STAGE_Y + 6, d + 1, fx + 6, STAGE_Y + 7, d + 5, P.goldMetal, MAT_BRASS);
  }

  // Carved gong stand on East stage wing (gong itself is separable kinetic submesh)
  clampBox(g, 151, STAGE_Y + 1, 80, 153, STAGE_Y + 24, 84, P.lacquerRedXY, MAT_TIMBER);
  clampBox(g, 163, STAGE_Y + 1, 80, 165, STAGE_Y + 24, 84, P.lacquerRedXY, MAT_TIMBER);
  clampBox(g, 149, STAGE_Y + 23, 81, 167, STAGE_Y + 25, 83, P.goldMetal, MAT_BRASS);

  // Low carved camphor-wood side balustrades along front-stage flanks
  for (const rx of [a + 2, b - 2]) {
    clampBox(g, rx - 1, STAGE_Y + 1, 86, rx + 1, STAGE_Y + 3, 110, P.camphorDarkZY, MAT_TIMBER);
    clampBox(g, rx - 1, STAGE_Y + 12, 86, rx + 1, STAGE_Y + 13, 110, P.lacquerRedXY, MAT_TIMBER);
    for (let z = 88; z <= 108; z += 4) {
      clampBox(g, rx, STAGE_Y + 4, z, rx, STAGE_Y + 11, z + 1, P.camphorLightXY, MAT_TIMBER);
    }
  }

  // =========================================================================
  // 2. BACKSTAGE DRESSING HALL, CARVED CAMPHOR BACKDROP SCREEN & PROPS
  // =========================================================================
  clampBox(g, a, STAGE_Y + 1, c, b, PLATE_Y, 62, P.wallPlasterXY, MAT_PLASTER);
  clampBox(g, a, STAGE_Y + 1, c + 1, a + 3, PLATE_Y, 61, P.wallPlasterZY, MAT_PLASTER);
  clampBox(g, b - 3, STAGE_Y + 1, c + 1, b, PLATE_Y, 61, P.wallPlasterZY, MAT_PLASTER);
  g.clearBox(a + 6, STAGE_Y + 1, c + 6, b - 6, PLATE_Y - 4, 58);

  for (const px of [70, 137]) {
    clampBox(g, px, STAGE_Y + 1, c + 6, px + 2, 76, 44, P.camphorMidZY, MAT_TIMBER);
  }
  for (const tx of [42, 158]) {
    clampBox(g, tx - 6, STAGE_Y + 1, 30, tx + 6, STAGE_Y + 9, 36, P.camphorDarkXY, MAT_TIMBER);
    clampBox(g, tx - 4, STAGE_Y + 10, 31, tx + 4, STAGE_Y + 18, 32, P.goldMetal, MAT_BRASS);
  }
  clampBox(g, 99, STAGE_Y + 1, 40, 108, STAGE_Y + 7, 46, P.lacquerRedXY, MAT_TIMBER);
  clampBox(g, 100, STAGE_Y + 8, 39, 107, STAGE_Y + 15, 47, P.camphorLightXY, MAT_TIMBER);

  // Twin arched actor portals
  g.clearBox(46, STAGE_Y + 1, 56, 63, 62, 66);
  g.clearBox(144, STAGE_Y + 1, 56, 161, 62, 66);
  const fScreen = semanticWallFrame(g, 'front', 62, MAT_TIMBER);
  for (const pcx of [55, 153]) {
    archRing(fScreen, {
      center: pcx,
      spring: 50,
      radius: 9,
      thickness: 3,
      depth: 4,
      stone: P.lacquerRedXY,
      joint: P.camphorDarkXY,
      key: P.goldMetal,
    });
    fScreen(pcx - 11, STAGE_Y + 1, 1, pcx - 9, 62, 3, P.lacquerRedXY, MAT_TIMBER);
    fScreen(pcx + 9, STAGE_Y + 1, 1, pcx + 11, 62, 3, P.lacquerRedXY, MAT_TIMBER);
  }

  fScreen(68, STAGE_Y + 1, 1, 139, 88, 2, P.camphorDarkXY, MAT_TIMBER);
  for (const bx of [82, 104, 126]) {
    fScreen(bx - 8, 30, 2, bx + 8, 70, 3, P.camphorMidXY, MAT_TIMBER);
    for (let u = bx - 6; u <= bx + 6; u += 4) {
      fScreen(u, 32, 3, u + 1, 68, 4, P.camphorLightXY, MAT_TIMBER);
    }
    for (let v = 34; v <= 66; v += 6) {
      fScreen(bx - 7, v, 3, bx + 7, v + 1, 4, P.camphorLightXY, MAT_TIMBER);
    }
    fScreen(bx - 3, 47, 4, bx + 3, 53, 5, P.goldMetal, MAT_BRASS);
  }
  fScreen(78, 74, 2, 130, 86, 4, P.lacquerRedXY, MAT_TIMBER);
  fScreen(82, 76, 4, 126, 84, 5, P.goldMetal, MAT_BRASS);
  fScreen(86, 78, 5, 122, 82, 5, P.lacquerDarkXY, MAT_TIMBER);
  fScreen(a + 4, 25, 1, b - 4, 28, 3, P.camphorDarkXY, MAT_TIMBER);
  fScreen(a + 4, 71, 1, b - 4, 73, 4, P.camphorMidXY, MAT_TIMBER);
  fScreen(a + 4, 87, 1, b - 4, 91, 4, P.lacquerRedXY, MAT_TIMBER);

  // =========================================================================
  // 3. FOUR HEAVY LACQUERED STAGE PILLARS & OVERHEAD LANTERN TRUSS
  // =========================================================================
  for (const px of [30, 62, 145, 177]) {
    addLacqueredStagePillar(g, px, 114, STAGE_Y, PLATE_Y, P);
  }
  for (const px of [30, 177]) {
    addLacqueredStagePillar(g, px, 88, STAGE_Y, PLATE_Y, P);
  }

  clampBox(g, 28, 86, 112, 179, PLATE_Y, 116, P.lacquerRedXY, MAT_TIMBER);
  clampBox(g, 28, 84, 111, 179, 85, 117, P.goldMetal, MAT_BRASS);
  for (let x = 36; x <= 171; x += 6) {
    clampBox(g, x, 77, 113, x + 2, 83, 115, P.camphorLightXY, MAT_TIMBER);
  }
  for (const sx of [28, 175]) {
    clampBox(g, sx, 86, 62, sx + 4, PLATE_Y, 114, P.lacquerRedXY, MAT_TIMBER);
    clampBox(g, sx - 1, 84, 62, sx + 5, 85, 114, P.goldMetal, MAT_BRASS);
    for (let z = 68; z <= 108; z += 6) {
      clampBox(g, sx + 1, 77, z, sx + 3, 83, z + 2, P.camphorLightXY, MAT_TIMBER);
    }
  }
  for (let x = 44; x <= 164; x += 24) {
    clampBox(g, x - 1, 88, 62, x + 1, 91, 112, P.camphorDarkZY, MAT_TIMBER);
  }
  for (const bz of [78, 96]) {
    clampBox(g, 32, 88, bz - 1, 175, 91, bz + 1, P.camphorDarkXY, MAT_TIMBER);
  }

  // Hanging stage lanterns (center proscenium lantern at x = 104 is separable kinetic submesh)
  for (const lx of [46, 84, 124, 162]) {
    addStageLantern(g, lx, 84, 114, P);
  }
  addStageLantern(g, 30, 84, 101, P);
  addStageLantern(g, 177, 84, 101, P);

  // =========================================================================
  // 4. REAR, LEFT & RIGHT BACKSTAGE FACADE RELIEF
  // =========================================================================
  const fRear = semanticWallFrame(g, 'rear', c, MAT_TIMBER);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_TIMBER);
  const fRight = semanticWallFrame(g, 'right', b, MAT_TIMBER);

  fRear(a, STAGE_Y, 1, b, STAGE_Y + 3, 3, P.camphorDarkXY, MAT_TIMBER);
  fRear(a, 62, 1, b, 64, 3, P.lacquerRedXY, MAT_TIMBER);
  fRear(a, 86, 1, b, PLATE_Y, 4, P.lacquerRedXY, MAT_TIMBER);
  for (let u = a + 4; u <= b - 4; u += 8) {
    fRear(u - 1, 82, 1, u + 1, 86, 3, P.camphorMidXY, MAT_TIMBER);
    fRear(u - 1, 87, 3, u + 1, 91, 5, P.goldMetal, MAT_BRASS);
  }
  for (const px of [32, 68, 89, 118, 139, 175]) {
    steppedPier(fRear, { center: px, base: STAGE_Y, spring: 86, half: 3, stone: P.lacquerRedXY, trim: P.goldMetal });
  }
  g.clearBox(93, STAGE_Y + 1, c - 4, 114, 60, c + 6);
  archRing(fRear, {
    center: 104,
    spring: 48,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P.camphorDarkXY,
    joint: P.lacquerDarkXY,
    key: P.goldMetal,
  });
  for (const wx of [50, 157]) {
    addBackstageLatticeWindow(g, fRear, 'rear', c, wx, 38, 8, 22, P, glassSpecs);
  }
  addBackstageLatticeWindow(g, fRear, 'rear', c, 104, 67, 8, 14, P, glassSpecs);

  for (const [stamp, face, plane] of [
    [fLeft, 'left', a],
    [fRight, 'right', b],
  ]) {
    stamp(c, STAGE_Y, 1, 62, STAGE_Y + 3, 3, P.camphorDarkZY, MAT_TIMBER);
    stamp(c, 62, 1, 62, 64, 3, P.lacquerRedXY, MAT_TIMBER);
    stamp(c, 86, 1, 62, PLATE_Y, 4, P.lacquerRedXY, MAT_TIMBER);
    for (let u = c + 4; u <= 58; u += 8) {
      stamp(u - 1, 82, 1, u + 1, 86, 3, P.camphorMidZY, MAT_TIMBER);
      stamp(u - 1, 87, 3, u + 1, 91, 5, P.goldMetal, MAT_BRASS);
    }
    steppedPier(stamp, { center: c + 4, base: STAGE_Y, spring: 86, half: 3, stone: P.lacquerRedXY, trim: P.goldMetal });
    steppedPier(stamp, { center: 58, base: STAGE_Y, spring: 86, half: 3, stone: P.lacquerRedXY, trim: P.goldMetal });
    addBackstageLatticeWindow(g, stamp, face, plane, 42, 38, 7, 22, P, glassSpecs);
  }

  // =========================================================================
  // 5. SWEEPING UPTURNED TILED CANOPY ROOF WITH GROUNDED SOFFIT COLLAR
  // =========================================================================
  const overX = 14;
  const overZ = 14;
  const rx0 = a - overX;
  const rx1 = b + overX;
  const rz0 = c - overZ;
  const rz1 = d + overZ;
  const rcx = (a + b) * 0.5;
  const rcz = (c + d) * 0.5;
  const halfSpanX = (b - a) * 0.5 + overX;
  const halfSpanZ = (d - c) * 0.5 + overZ;
  const roofRise = 39;

  // Solid camphor ceiling soffit collar grounding the entire upturned canopy roof cleanly onto pillars
  clampBox(g, a - 2, PLATE_Y - 1, c - 2, b + 2, PLATE_Y + 1, d + 2, P.camphorDarkXY, MAT_TIMBER);

  for (let x = rx0 + 6; x <= rx1 - 6; x += 6) {
    clampBox(g, x, PLATE_Y - 2, rz0 + 3, x + 1, PLATE_Y, c, P.camphorDarkZY, MAT_TIMBER);
    clampBox(g, x, PLATE_Y - 2, d, x + 1, PLATE_Y, rz1 - 3, P.camphorDarkZY, MAT_TIMBER);
  }
  for (let z = rz0 + 6; z <= rz1 - 6; z += 6) {
    clampBox(g, rx0 + 3, PLATE_Y - 2, z, a, PLATE_Y, z + 1, P.camphorDarkXY, MAT_TIMBER);
    clampBox(g, b, PLATE_Y - 2, z, rx1 - 3, PLATE_Y, z + 1, P.camphorDarkXY, MAT_TIMBER);
  }

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / halfSpanX;
      const v = Math.abs(z - rcz) / halfSpanZ;
      const hipT = Math.max(v, Math.max(0, (u - 0.44) / 0.56));
      if (hipT > 1.02) continue;
      const baseCurve = Math.pow(Math.max(0, 1 - hipT), 1.35);
      const cornerLift = Math.pow(Math.min(1, u) * Math.min(1, v), 2.4) * 9.5;
      const h = PLATE_Y + Math.round(roofRise * baseCurve + cornerLift);
      const isEaveEdge = hipT > 0.91;
      const rib = (Math.floor(x / 4) % 2 === 0 && v > 0.06) ? 1 : 0;
      const tileCol = isEaveEdge ? P.tileJadeGlaze : (rib ? P.tileBlueGreyXZ : P.tileSlateXZ);
      const tileMat = isEaveEdge ? MAT_GLAZE : MAT_TILE;
      clampBox(g, x, Math.max(PLATE_Y, h - 2), z, x, h + rib, z, tileCol, tileMat);
    }
  }

  // Ornate ridge beam with gilded chiwen end finials & central crest pedestal (weathervane is kinetic)
  clampBox(g, 62, 131, rcz - 2, 145, 134, rcz + 2, P.tileJadeGlaze, MAT_GLAZE);
  clampBox(g, 64, 135, rcz - 1, 143, 136, rcz + 1, P.goldMetal, MAT_BRASS);
  for (const fx of [62, 145]) {
    clampBox(g, fx - 2, 134, rcz - 2, fx + 2, 139, rcz + 2, P.goldMetal, MAT_BRASS);
    clampBox(g, fx - 1, 140, rcz - 1, fx + 1, 141, rcz + 1, P.lacquerRedXY, MAT_TIMBER);
  }
  clampBox(g, 102, 135, rcz - 2, 105, 139, rcz + 2, P.goldMetal, MAT_BRASS);

  // Re-assert clear actor portals & rear service doorway
  g.clearBox(46, STAGE_Y + 1, 56, 63, 62, 66);
  g.clearBox(144, STAGE_Y + 1, 56, 161, 62, 66);
  g.clearBox(93, STAGE_Y + 1, c - 4, 114, 60, c + 6);

  // =========================================================================
  // 6. THEATRICAL PROSCENIUM VALANCES, SIDE CURTAINS & FESTIVAL BANNERS (0.00 pin gap!)
  // =========================================================================
  // Front proscenium valances (`kind: 'awning'`) on continuous iron rod bolted at z = 117..118, y = 84..85
  const valOuterZ = 118;
  const valRodY = 84;
  clampBox(g, 32, valRodY, 117, 175, valRodY + 1, valOuterZ, P.ironMetal, MAT_IRON);
  for (const [cx, wVox, hVox, col] of [
    [46, 25, 10, PAL.curtainCrimson],
    [104, 70, 10, PAL.curtainCrimson],
    [161, 25, 10, PAL.curtainCrimson],
  ]) {
    const du = Math.round(wVox * 0.4); // exact integer: 10, 28, 10
    for (const off of [-du, 0, du]) {
      g.set(cx + off, valRodY, valOuterZ, PAL.goldTrim, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [cx + 0.5, valRodY - hVox * 0.5, valOuterZ + 1.05],
      rotation: [0, 0, 0],
      size: [r4(wVox * VS), r4(hVox * VS)],
      tint: col,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.045,
    });
  }

  // Flanking vertical crimson side stage curtains (`kind: 'bunting'`) on short iron bars inside front pillars
  // Width = 10*VS -> exact ±4 vox collars at z = 111..112, rodY = 83
  for (const cx of [68, 139]) {
    const sRodY = 83;
    const sOuterZ = 112;
    clampBox(g, cx - 5, sRodY, 111, cx + 5, sRodY + 1, sOuterZ, P.ironMetal, MAT_IRON);
    clampBox(g, cx - 4, sRodY, 111, cx - 4, 86, sOuterZ, P.ironMetal, MAT_IRON);
    clampBox(g, cx + 4, sRodY, 111, cx + 4, 86, sOuterZ, P.ironMetal, MAT_IRON);
    for (const off of [-4, 0, 4]) {
      g.set(cx + off, sRodY, sOuterZ, PAL.goldTrim, MAT_BRASS);
    }
    const hVox = 42;
    clothSpecs.push({
      pos: [cx + 0.5, sRodY - hVox * 0.5, sOuterZ + 1.05],
      rotation: [0, 0, 0],
      size: [r4(10 * VS), r4(hVox * VS)],
      tint: PAL.curtainCrimson,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.04,
    });
  }

  // Twin backstage actor-portal doorway valances (`kind: 'awning'`) on iron rods above portals (width = 15*VS -> ±6 vox)
  for (const pcx of [55, 153]) {
    const pRodY = 63;
    const pOuterZ = 66;
    clampBox(g, pcx - 7, pRodY, 65, pcx + 7, pRodY + 1, pOuterZ, P.ironMetal, MAT_IRON);
    clampBox(g, pcx - 6, pRodY, 62, pcx - 6, pRodY + 1, pOuterZ, P.ironMetal, MAT_IRON);
    clampBox(g, pcx + 6, pRodY, 62, pcx + 6, pRodY + 1, pOuterZ, P.ironMetal, MAT_IRON);
    for (const off of [-6, 0, 6]) {
      g.set(pcx + off, pRodY, pOuterZ, PAL.goldTrim, MAT_BRASS);
    }
    const hVox = 10;
    clothSpecs.push({
      pos: [pcx + 0.5, pRodY - hVox * 0.5, pOuterZ + 1.05],
      rotation: [0, 0, 0],
      size: [r4(15 * VS), r4(hVox * VS)],
      tint: PAL.bannerGold,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.035,
    });
  }

  // Two festival corner vertical pennants (`kind: 'bunting'`) on iron crossbars hung beneath front-west/east corner eaves
  // Width = 10*VS -> exact ±4 vox collars at x = 22 & 185, z = 117..118, rodY = 88
  for (const [bx, tint] of [[22, PAL.bannerGold], [185, PAL.bannerTeal]]) {
    const fRodY = 88;
    const fOuterZ = 118;
    // Vertical iron hanger straps up into roof eave rafters at y = 92
    clampBox(g, bx - 4, fRodY, 117, bx - 4, 92, fOuterZ, P.ironMetal, MAT_IRON);
    clampBox(g, bx + 4, fRodY, 117, bx + 4, 92, fOuterZ, P.ironMetal, MAT_IRON);
    clampBox(g, bx - 5, fRodY, 117, bx + 5, fRodY + 1, fOuterZ, P.ironMetal, MAT_IRON);
    for (const off of [-4, 0, 4]) {
      g.set(bx + off, fRodY, fOuterZ, PAL.goldTrim, MAT_BRASS);
    }
    const hVox = 24;
    clothSpecs.push({
      pos: [bx + 0.5, fRodY - hVox * 0.5, fOuterZ + 1.05],
      rotation: [0, 0, 0],
      size: [r4(10 * VS), r4(hVox * VS)],
      tint,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.06,
    });
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes`, `clothParts`, & KINETICS
  // =========================================================================
  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - occ.minVY) * VS);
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
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.77),
      })
    )
  );

  const doorBuilt = buildKineticSubmesh(
    DOOR_NODE,
    buildUnderstagePropDoorGrid(P),
    [97, 6, d + 1],
    97.0,
    6.0,
    d + 2.0,
    occ,
    lodLevel,
    ctx
  );
  const gongBuilt = buildKineticSubmesh(
    GONG_NODE,
    buildStageGongGrid(P),
    [153, STAGE_Y + 11, 81],
    158.5,
    STAGE_Y + 23,
    82.5,
    occ,
    lodLevel,
    ctx
  );
  const lanternBuilt = buildKineticSubmesh(
    LANTERN_NODE,
    buildCenterLanternGrid(P),
    [102, 72, 112],
    104.5,
    84.0,
    114.5,
    occ,
    lodLevel,
    ctx
  );
  const vaneBuilt = buildKineticSubmesh(
    VANE_NODE,
    buildRidgeVaneGrid(P),
    [98, 139, Math.round(rcz) - 1],
    103.5,
    139.0,
    rcz + 0.5,
    occ,
    lodLevel,
    ctx
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: gongBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: lanternBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[3], pivot: vaneBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    groundOffsetY: 0,
  });

  // Sync handle.bounds.max.y to include rooftop ridge vane peak
  const vaneTopWorldY = r4((147 - occ.minVY) * VS);
  if (h.bounds?.max && vaneTopWorldY > h.bounds.max.y) {
    const expanded = {
      min: { ...h.bounds.min },
      max: { ...h.bounds.max, y: vaneTopWorldY },
    };
    h.bounds = expanded;
    if (h.object3D) h.object3D.bounds = expanded;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(doorBuilt.node, gongBuilt.node, lanternBuilt.node, vaneBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.entryId = entryId;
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
  h.paletteAccentHex = shadeColorHex(PAL.lacquerRed, 0.96);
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
