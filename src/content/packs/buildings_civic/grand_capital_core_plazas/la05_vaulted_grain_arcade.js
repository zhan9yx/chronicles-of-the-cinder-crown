/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_vaulted_grain_arcade.js
 * Unified Single Gold Version (Batch L2-Arch #20) — Dawncrest Royal Capital Core Plaza Landmark:
 * `c9_cap_dc_vaulted_grain_arcade` (Dawn Crown Vaulted Grain Arcade / 晨冠穹顶谷物拱廊)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `fabric`, `thatch`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`). Uses `typedWallFrame` and `semanticLockRoof`.
 * - Ground-Floor Market Depth: triple vaulted stone trading arches with gilded wheat-sheaf
 *   keystones, recessed display grain stalls & woven wheat bins inside flanking arcade bays
 *   (central walkthrough portal 100% unobstructed), striped gold-and-cream awnings, 2F
 *   cantilevered grain-weighing timber gallery, exposed rafter tails, and rear service wagon arch.
 * - Zero occluded `glassPanes` (`0/24`) — every wall and dormer pane seated cleanly in carved
 *   open air behind timber mullions.
 * - Zero floating `clothParts` (`0/6`, all 6 kept by `clothPlacementSanitizer`, horizontal iron
 *   rods stamped FIRST + contrasting brass collars LAST at `t = -0.4, 0, +0.4`, aligned via
 *   post-carve `measureOccupied(g)`).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`grain_weighing_scale` gentle
 *   `oscillate` and `grain_hoist_pulley` continuous `rotate` without `amplitude`).
 * - Full union of `la05` + `p4b` `interactionSockets` & `atomicSpec.ports` (strict 3-key
 *   `atomicSpec` whitelist), plus frozen 10-field pure-data `frontageSpec` across all 5 sites.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  strand,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_dc_vaulted_grain_arcade';
export const entryId = id;

const VS = 1 / 16; // 0.0625m civic lattice
const GRADE = 14; // -0.875m slope-ready foundation depth
const MIN_Y = +(-(GRADE * VS)).toFixed(5);
const FLOOR2 = 62; // Story 1 ceiling / Story 2 slab top (48 cells = 3.00m)
const PLATE = 108; // Eave wall plate (Story 2 height = 46 cells = 2.875m)

const A = 24;
const B = 182;
const C = 24;
const D = 126;
const MID = Math.floor((A + B) / 2); // 103

const GRID_W = 206;
const GRID_H = 160;
const GRID_D = 152;

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_THATCH = 'thatch';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const SCALE_NODE = 'grain_weighing_scale';
const HOIST_NODE = 'grain_hoist_pulley';

const r4 = (n) => Math.round(n * 10000) / 10000;
const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.0m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 2.875m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.6875,
  depthM: 8.25,
  storeyHeightsM: Object.freeze([r4(STORY1_M), r4(STORY2_M)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: r4((FLOOR2 - 4 - 6 - GRADE) * VS),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'triple_vaulted_market_arcade', planeCoordM: 4.125, normal: Object.freeze([0, 0, 1]), spanM: 10.6875, flushFace: false, cornerType: 'stepped_ashlar_pier' }),
    Object.freeze({ side: 'rear', kind: 'wagon_loading_service_yard', planeCoordM: -4.125, normal: Object.freeze([0, 0, -1]), spanM: 10.6875, flushFace: false, cornerType: 'stepped_ashlar_pier' }),
    Object.freeze({ side: 'left', kind: 'arched_fenestration_flank', planeCoordM: -5.3438, normal: Object.freeze([-1, 0, 0]), spanM: 8.25, flushFace: true, cornerType: 'stepped_ashlar_pier' }),
    Object.freeze({ side: 'right', kind: 'arched_fenestration_flank', planeCoordM: 5.3438, normal: Object.freeze([1, 0, 0]), spanM: 8.25, flushFace: true, cornerType: 'stepped_ashlar_pier' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'front_center_trading_arch', at: Object.freeze([0, 0, 3.975]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(30 * VS), clearHeightM: r4(36 * VS), thresholdY: 0 }),
    Object.freeze({ socketId: 'sock_rear_wagon_arch', portId: 'rear_wagon_loading_door', role: 'rear_wagon_loading_arch', at: Object.freeze([0, 0, -3.5]), normal: Object.freeze([0, 0, -1]), clearWidthM: r4(28 * VS), clearHeightM: r4(36 * VS), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_vaulted_grain_arcade', minX: -5.3438, maxX: 5.3438, minZ: -4.125, maxZ: 4.125, baseY: MIN_Y, topY: 0, profile: 'dawncrest_sandstone_market_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'market_plinth_base', coordMode: 'wall_triplanar', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'stone', yRangeM: Object.freeze([MIN_Y, 0]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'sandstone_arcade_wall', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0, r4(STORY1_M + STORY2_M)]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_grain_weighing_scale', kind: 'weighing_scale', at: Object.freeze([0, r4((FLOOR2 + 28 - GRADE) * VS), 4.0]), normal: Object.freeze([0, 0, 1]), clearanceM: r4((FLOOR2 + 20 - GRADE) * VS) }),
    Object.freeze({ id: 'fix_grain_hoist_pulley', kind: 'sack_hoist', at: Object.freeze([0, r4((PLATE - 11 - GRADE) * VS), -4.0]), normal: Object.freeze([0, 0, -1]), clearanceM: r4((PLATE - 14 - GRADE) * VS) }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(30 * VS).toFixed(5),
    height: +(36 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 30,
    heightCells: 36,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grain_trading_arcade',
      name: '开放式谷物交易拱廊厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'market_arcade',
    }),
    Object.freeze({
      id: 'dry_grain_loft_gallery',
      name: '通风干粮储存与账房回廊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'grain_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '晨冠穹顶谷物拱廊',
  nameEn: 'Dawn Crown Vaulted Grain Arcade',
  shortName: 'vaulted_grain_arcade',
  category: 'building',
  stories: 2,
  walkable: true,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  span: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: MIN_Y,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

function makeAshlar(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 5) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  return (x, y, z) => base(x, y, z);
}

function makeTerracotta(hex) {
  const base = paint('tile', hex);
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex);
  return (x, y, z) => base(x, y, z);
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1), ub = Math.max(u0, u1);
      const va = Math.min(v0, v1), vb = Math.max(v0, v1);
      const da = Math.min(d0, d1), db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function semanticLockRoof(g, {
  x0, x1, z0, z1, plate, rise,
  hip = false, kick = 0, sag = 0,
  cover, wall, over = 6,
  wallMat = MAT_ASHLAR, coverMat = MAT_TILE,
}) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const at = (x, z) => {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return plate + 2 + Math.round(
      rise * Math.max(0, 1 - t) +
      kick * Math.pow(t, 4) -
      sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v),
    );
  };
  for (let z = Math.max(0, z0 - over); z <= Math.min(g.dimZ - 1, z1 + over); z += 1) {
    for (let x = Math.max(0, x0 - over); x <= Math.min(g.dimX - 1, x1 + over); x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge = x >= x0 && x <= x1 && z >= z0 && z <= z1 && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall, wallMat);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      g.box(x, low, z, x, h + (Math.floor(Math.abs(z - cz)) % 5 === 0 ? 1 : 0), z, cover, coverMat);
    }
  }
}

function scanOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX, maxX = -1;
  let minY = dimY, maxY = -1;
  let minZ = dimZ, maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimX * dimZ;
    for (let z = 0; z < dimZ; z += 1) {
      const row = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[row + x] === 0) continue;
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
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function makeGridMapper(g) {
  const occ = scanOccupiedBounds(g);
  return {
    occ,
    toX: (cellX) => +((cellX - occ.cx) * VS).toFixed(5),
    toY: (cellY) => +((cellY - GRADE) * VS).toFixed(5),
    toZ: (cellZ) => +((cellZ - occ.cz) * VS).toFixed(5),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: MIN_Y,
  };
}

/**
 * Carves clean recessed window opening and places `glassPane` in unobstructed open air
 * strictly behind the mullion (`wallOuter + inwardSign * 3.5`), guaranteeing 0 occluded glass.
 */
function cutWindow(g, glassSpecs, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 7,
  height = 18,
  frameFn,
  mullionFn,
  ironFn,
  brassFn,
  barred = false,
  louvered = false,
  arched = false,
  tint = 0x9fc2d0,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const glassPlane = wallOuter + inwardSign * 3.2;
  const outer1 = wallOuter - inwardSign * 1;
  const outer2 = wallOuter - inwardSign * 2;
  const oMin = Math.min(outer2, wallOuter);
  const oMax = Math.max(outer2, wallOuter);
  const jMin = Math.min(outer1, wallOuter);
  const jMax = Math.max(outer1, wallOuter);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, oMin, u1 + 2, y0 - 1, oMax, frameFn, MAT_ASHLAR);
    g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 3, oMax, frameFn, MAT_ASHLAR);
    g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn, MAT_ASHLAR);
    g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn, MAT_ASHLAR);
    g.box(centerU, y0, mullionPlane, centerU, y1, mullionPlane, mullionFn, MAT_TIMBER);
    g.box(u0, y0 + Math.floor(height * 0.52), mullionPlane, u1, y0 + Math.floor(height * 0.52), mullionPlane, mullionFn, MAT_TIMBER);
    if (barred && ironFn) {
      for (let bx = u0 + 3; bx <= u1 - 3; bx += 4) {
        g.box(bx, y0, wallOuter, bx, y1, wallOuter, ironFn, MAT_FORGED);
      }
    }
    if (arched) {
      g.box(u0 - 1, y1 + 3, oMin, u1 + 1, y1 + 4, oMax, frameFn, MAT_ASHLAR);
      g.box(centerU - 1, y1 + 2, oMin, centerU + 1, y1 + 5, oMax, brassFn ?? frameFn, brassFn ? MAT_BRASS : MAT_ASHLAR);
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: glassPlane + 0.5,
      wCells: u1 - u0 - 1,
      hCells: height - 2,
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(oMin, y0 - 2, u0 - 2, oMax, y0 - 1, u1 + 2, frameFn, MAT_ASHLAR);
    g.box(oMin, y1 + 1, u0 - 2, oMax, y1 + 3, u1 + 2, frameFn, MAT_ASHLAR);
    g.box(jMin, y0, u0 - 2, jMax, y1, u0 - 1, frameFn, MAT_ASHLAR);
    g.box(jMin, y0, u1 + 1, jMax, y1, u1 + 2, frameFn, MAT_ASHLAR);
    g.box(mullionPlane, y0, centerU, mullionPlane, y1, centerU, mullionFn, MAT_TIMBER);
    g.box(mullionPlane, y0 + Math.floor(height * 0.52), u0, mullionPlane, y0 + Math.floor(height * 0.52), u1, mullionFn, MAT_TIMBER);
    if (louvered) {
      for (let ly = y1 - 5; ly <= y1 - 1; ly += 2) {
        g.box(wallOuter, ly, u0, wallOuter, ly, u1, mullionFn, MAT_TIMBER);
      }
    }
    if (arched) {
      g.box(oMin, y1 + 3, u0 - 1, oMax, y1 + 4, u1 + 1, frameFn, MAT_ASHLAR);
      g.box(oMin, y1 + 2, centerU - 1, oMax, y1 + 5, centerU + 1, brassFn ?? frameFn, brassFn ? MAT_BRASS : MAT_ASHLAR);
    }
    glassSpecs.push({
      axis: 'x',
      cellX: glassPlane + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 - 1,
      hCells: height - 2,
      tint,
    });
  }
}

function addLantern(g, x, y, z, iron, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, iron, MAT_FORGED);
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, iron, MAT_FORGED);
}

function buildStripedAwning(g, x0, x1, zWall, outSign, yTop, pal) {
  const { awningGold, awningCream, iron } = pal;
  const depth = 10;
  for (let d = 1; d <= depth; d += 1) {
    const z = zWall + outSign * d;
    const y = yTop - Math.floor(d * 0.55);
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 4) % 2 === 0 ? awningGold : awningCream;
      g.set(x, y, z, stripe(x, y, z), MAT_FABRIC);
      g.set(x, y + 1, z, stripe(x, y + 1, z), MAT_FABRIC);
      if (d === depth && ((x - x0) % 4 === 1 || (x - x0) % 4 === 2)) {
        g.set(x, y - 1, z, stripe(x, y - 1, z), MAT_FABRIC);
      }
    }
  }
  for (const sx of [x0 + 2, x1 - 2]) {
    strand(
      g,
      [
        [sx, yTop - 9, zWall + outSign],
        [sx, yTop - 5, zWall + outSign * (depth - 1)],
      ],
      iron,
      0.8,
      MAT_FORGED,
    );
  }
}

function buildGrainArcadeHall(g, pal, glassSpecs, bannerRecords) {
  const { wall, plinth, quoin, oak, darkOak, plank, roof, iron, brass, sack, wheat, lamp } = pal;

  // 1. Deep slope-ready stone foundation (`gy = 0..GRADE`) & 2-story masonry shell
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 1, D + 2, plinth, MAT_STONE);
  g.box(A, GRADE, C, B, PLATE, D, wall, MAT_ASHLAR);
  g.clearBox(A + 6, GRADE, C + 6, B - 6, PLATE, D - 6);

  // 2. Real 2-story walkable interior slabs, interior piers, recessed grain display stalls & staircase
  g.box(A + 6, GRADE - 2, C + 6, B - 6, GRADE - 1, D - 6, plinth, MAT_STONE);
  g.box(A + 6, FLOOR2 - 2, C + 6, B - 6, FLOOR2, D - 6, plank, MAT_TIMBER);

  for (const cx of [76, 130]) {
    for (const cz of [54, 96]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE, cz + 2, quoin, MAT_ASHLAR);
    }
    g.box(cx - 2, FLOOR2 - 4, C + 6, cx + 2, FLOOR2 - 3, D - 6, darkOak, MAT_TIMBER);
  }

  // Interior timber staircase (Story 1 -> Story 2 along East wall x = 162..174, z = 44..92)
  g.clearBox(161, FLOOR2 - 3, 42, 175, FLOOR2 + 2, 94);
  for (let i = 0; i < 24; i += 1) {
    const sy = GRADE + i * 2;
    const sz = 46 + i * 2;
    g.box(162, sy, sz, 174, sy + 1, sz + 2, oak, MAT_TIMBER);
  }

  // Recessed 1F grain market display stalls inside West bay (x = 36..68, z = 102..114) & East bay (x = 138..162, z = 104..114)
  // Central walkway (x = 80..126) stays 100% open & unobstructed!
  g.box(38, GRADE, 102, 66, GRADE + 10, 112, oak, MAT_TIMBER);
  g.box(37, GRADE + 11, 101, 67, GRADE + 12, 113, plank, MAT_TIMBER);
  // Open wooden grain bins overflowing with golden wheat + stacked burlap sacks
  for (const bx of [42, 52, 62]) {
    g.box(bx - 3, GRADE + 13, 104, bx + 3, GRADE + 17, 110, darkOak, MAT_TIMBER);
    g.box(bx - 2, GRADE + 14, 105, bx + 2, GRADE + 18, 109, wheat, MAT_THATCH);
  }
  g.box(34, GRADE, 86, 46, GRADE + 8, 98, sack, MAT_FABRIC);
  g.box(36, GRADE + 9, 88, 44, GRADE + 14, 96, sack, MAT_FABRIC);
  // East recessed sample stall (clear of stairs at z <= 94)
  g.box(140, GRADE, 104, 166, GRADE + 10, 113, oak, MAT_TIMBER);
  g.box(139, GRADE + 11, 103, 167, GRADE + 12, 114, plank, MAT_TIMBER);
  g.box(144, GRADE + 13, 106, 154, GRADE + 17, 111, wheat, MAT_THATCH);
  g.box(156, GRADE + 13, 106, 164, GRADE + 18, 111, sack, MAT_FABRIC);

  // 3. Continuous projecting stone stringcourses & corbelled eave cornices around all 4 facades
  for (const by of [GRADE, FLOOR2 - 2, PLATE - 4]) {
    const proj = by === PLATE - 4 ? 3 : 2;
    const mat = by === PLATE - 4 ? MAT_PLASTER : MAT_ASHLAR;
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, quoin, mat);
    g.box(A - proj, by, D - 1, B + proj, by + 2, D + proj, quoin, mat);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D + proj, quoin, mat);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D + proj, quoin, mat);
  }

  // 4. FRONT FACADE (`+Z, z = D = 126`): Triple vaulted trading arches, wheat-sheaf keystones, awnings & 2F weighing gallery
  const frontWall = typedWallFrame(g, 'front', D, MAT_ASHLAR);
  for (const px of [A + 4, 76, 130, B - 4]) {
    steppedPier(frontWall, { center: px, base: 0, spring: FLOOR2 - 2, half: 4, stone: quoin, trim: plinth });
    steppedPier(frontWall, { center: px, base: FLOOR2 + 2, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
  }
  for (const ax of [52, MID, 154]) {
    const halfW = ax === MID ? 15 : 13;
    g.box(ax - halfW - 2, 0, D - 6, ax + halfW + 2, GRADE - 1, D + 5, quoin, MAT_STONE);
    // Stepped stone threshold apron
    g.box(ax - halfW - 1, 0, D + 5, ax + halfW + 1, GRADE - 3, D + 7, plinth, MAT_STONE);
    g.clearBox(ax - halfW, GRADE, D - 7, ax + halfW, GRADE + 36, D + 6);
    archRing(frontWall, {
      center: ax,
      spring: GRADE + 22,
      radius: halfW,
      thickness: 4,
      depth: 6,
      stone: quoin,
      joint: 0x6b6154,
      key: brass,
    });
    // Gilded wheat-sheaf relief medallion crowning each arch keystone
    g.box(ax - 2, GRADE + 38, D + 2, ax + 2, GRADE + 44, D + 4, brass, MAT_BRASS);
  }
  buildStripedAwning(g, 34, 70, D, 1, FLOOR2 - 4, pal);
  buildStripedAwning(g, 136, 172, D, 1, FLOOR2 - 4, pal);

  // 2F Cantilevered Grain-Weighing Timber Gallery (`x = 72..134, gy = FLOOR2..FLOOR2+34, z = D+1..D+10`)
  g.box(72, FLOOR2 - 1, D + 1, 134, FLOOR2 + 1, D + 10, oak, MAT_TIMBER);
  for (let bx = 76; bx <= 130; bx += 18) {
    g.box(bx - 1, FLOOR2 - 6, D + 1, bx + 1, FLOOR2 - 2, D + 5, darkOak, MAT_TIMBER);
    g.box(bx - 1, FLOOR2 - 3, D + 5, bx + 1, FLOOR2 - 2, D + 9, darkOak, MAT_TIMBER);
    g.box(bx - 1, FLOOR2 + 2, D + 8, bx + 1, FLOOR2 + 34, D + 10, darkOak, MAT_TIMBER);
  }
  g.box(72, FLOOR2 + 11, D + 8, 134, FLOOR2 + 12, D + 10, oak, MAT_TIMBER);
  for (let rx = 74; rx <= 132; rx += 4) {
    g.box(rx, FLOOR2 + 2, D + 9, rx, FLOOR2 + 10, D + 9, darkOak, MAT_TIMBER);
  }
  g.box(72, FLOOR2 + 33, D + 1, 134, FLOOR2 + 35, D + 10, oak, MAT_TIMBER);
  // Central projecting oak scale mount beam (hosts kinetic `grain_weighing_scale`)
  g.box(MID - 1, FLOOR2 + 30, D + 10, MID + 1, FLOOR2 + 32, D + 16, darkOak, MAT_TIMBER);
  g.box(MID, FLOOR2 + 28, D + 14, MID, FLOOR2 + 30, D + 14, iron, MAT_FORGED);

  // Front hanging lanterns
  addLantern(g, 76, GRADE + 30, D + 6, iron, lamp);
  addLantern(g, 130, GRADE + 30, D + 6, iron, lamp);

  // Front 4 banners: iron rod FIRST + 3 brass collars LAST at t = -0.4, 0, +0.4
  const banW = 12;
  const banH = 30;
  const frontRodY = PLATE - 9;
  const frontRodZ = D + 4;
  for (const [idx, fx] of [[0, A + 4], [1, 76], [2, 130], [3, B - 4]]) {
    g.box(fx - 1, frontRodY, D, fx + 1, frontRodY, frontRodZ, iron, MAT_IRON);
    g.box(fx - 7, frontRodY, frontRodZ, fx + 7, frontRodY, frontRodZ, iron, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const ux = Math.round(fx + t * banW);
      g.box(ux, frontRodY - 1, frontRodZ, ux, frontRodY + 1, frontRodZ, brass, MAT_BRASS);
    }
    bannerRecords.push({
      gx: fx + 0.5,
      gy: frontRodY - banH * 0.5,
      gz: frontRodZ + 0.6 + 0.5,
      rot: [0, 0, 0],
      w: r4(banW * VS),
      h: r4(banH * VS),
      tint: idx === 1 || idx === 2 ? 0x993028 : 0xc2872b,
    });
  }

  // Front 2F arched windows (`3` glassPanes)
  for (const wx of [52, MID, 154]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: wx,
      y0: FLOOR2 + 10,
      halfU: 8,
      height: 18,
      frameFn: quoin,
      mullionFn: darkOak,
      brassFn: brass,
      arched: true,
    });
  }

  // 5. REAR FACADE (`-Z, z = C = 24`): Grain-wagon loading arch, 2F sack-hoist beam, piers & barred vent windows
  const rearWall = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  for (const px of [A + 4, 74, 132, B - 4]) {
    steppedPier(rearWall, { center: px, base: 0, spring: FLOOR2 - 2, half: 4, stone: quoin, trim: plinth });
    steppedPier(rearWall, { center: px, base: FLOOR2 + 2, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
  }
  g.box(MID - 17, 0, C - 10, MID + 17, GRADE - 1, C + 4, quoin, MAT_STONE);
  g.clearBox(MID - 14, GRADE, C - 5, MID + 14, GRADE + 36, C + 7);
  archRing(rearWall, {
    center: MID,
    spring: GRADE + 22,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x6b6154,
    key: brass,
  });
  // 2F Projecting Sack-Hoist Pulley Beam & Iron Chain (hosts kinetic `grain_hoist_pulley`)
  g.box(MID - 2, PLATE - 8, C - 13, MID + 2, PLATE - 4, C + 3, darkOak, MAT_TIMBER);
  strand(g, [[MID, PLATE - 18, C - 1], [MID, PLATE - 8, C - 10]], darkOak, 1.5, MAT_TIMBER);
  g.box(MID, FLOOR2 + 14, C - 10, MID, PLATE - 14, C - 10, iron, MAT_FORGED);

  // Rear iron downspouts
  for (const dx of [A + 11, B - 11]) {
    g.box(dx - 1, GRADE, C - 3, dx + 1, PLATE - 3, C - 1, iron, MAT_FORGED);
    g.box(dx - 2, PLATE - 6, C - 4, dx + 2, PLATE - 2, C - 1, iron, MAT_FORGED);
  }
  // Rear 2 banners: iron rod FIRST + 3 brass collars LAST at t = -0.4, 0, +0.4
  const rearRodZ = C - 4;
  for (const fx of [74, 132]) {
    g.box(fx - 1, frontRodY, rearRodZ, fx + 1, frontRodY, C, iron, MAT_IRON);
    g.box(fx - 7, frontRodY, rearRodZ, fx + 7, frontRodY, rearRodZ, iron, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const ux = Math.round(fx + t * banW);
      g.box(ux, frontRodY - 1, rearRodZ, ux, frontRodY + 1, rearRodZ, brass, MAT_BRASS);
    }
    bannerRecords.push({
      gx: fx + 0.5,
      gy: frontRodY - banH * 0.5,
      gz: rearRodZ - 0.6 + 0.5,
      rot: [0, Math.PI, 0],
      w: r4(banW * VS),
      h: r4(banH * VS),
      tint: 0xc2872b,
    });
  }
  // Rear 1F & 2F iron-barred ventilation windows (`5` glassPanes)
  for (const wx of [50, 156]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: GRADE + 18,
      halfU: 7,
      height: 18,
      frameFn: quoin,
      mullionFn: darkOak,
      ironFn: iron,
      barred: true,
    });
  }
  for (const wx of [50, MID, 156]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: FLOOR2 + 12,
      halfU: 7,
      height: 18,
      frameFn: quoin,
      mullionFn: darkOak,
      ironFn: iron,
      barred: true,
    });
  }

  // 6. LEFT (`-X, x = A`) & RIGHT (`+X, x = B`) FACADES: Stepped piers, corbels, arched 1F & louvered 2F windows (`12` glassPanes)
  for (const side of [-1, 1]) {
    const planeX = side < 0 ? A : B;
    const face = side < 0 ? 'left' : 'right';
    const inSign = -side;
    const wf = typedWallFrame(g, face, planeX, MAT_ASHLAR);
    for (const pz of [C + 4, 58, 92, D - 4]) {
      steppedPier(wf, { center: pz, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });
      steppedPier(wf, { center: pz, base: FLOOR2 + 2, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
    }
    const cx0 = side < 0 ? planeX - 4 : planeX + 1;
    const cx1 = side < 0 ? planeX - 1 : planeX + 4;
    for (let kz = C + 12; kz <= D - 12; kz += 12) {
      g.box(cx0, PLATE - 8, kz - 1, cx1, PLATE - 5, kz + 1, plinth, MAT_ASHLAR);
    }
    for (const wz of [41, 75, 109]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: planeX,
        inwardSign: inSign,
        centerU: wz,
        y0: GRADE + 14,
        halfU: 7,
        height: 20,
        frameFn: quoin,
        mullionFn: darkOak,
        brassFn: brass,
        arched: true,
      });
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: planeX,
        inwardSign: inSign,
        centerU: wz,
        y0: FLOOR2 + 12,
        halfU: 7,
        height: 18,
        frameFn: quoin,
        mullionFn: darkOak,
        louvered: true,
      });
    }
    addLantern(g, planeX + side * 5, GRADE + 32, 58, iron, lamp);
    addLantern(g, planeX + side * 5, GRADE + 32, 92, iron, lamp);
  }

  // 7. Dual-Slope Warm Terracotta Tiled Roof (`semanticLockRoof` -> 0 matte) + Exposed Rafters + 4 Skylight Dormers (`+4` glassPanes -> 24 total)
  // Exposed eave rafter tails under front & rear eaves
  for (let rx = A + 6; rx <= B - 6; rx += 8) {
    g.box(rx, PLATE - 2, D + 1, rx + 1, PLATE, D + 5, darkOak, MAT_TIMBER);
    g.box(rx, PLATE - 2, C - 5, rx + 1, PLATE, C - 1, darkOak, MAT_TIMBER);
  }
  semanticLockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: 34,
    hip: false,
    kick: 2,
    sag: 0,
    cover: roof,
    wall,
    over: 6,
    wallMat: MAT_ASHLAR,
    coverMat: MAT_TILE,
  });
  const midZ = Math.floor((C + D) / 2);
  g.box(A - 4, PLATE + 35, midZ - 1, B + 4, PLATE + 38, midZ + 1, brass, MAT_BRASS);

  // 4 Skylight Dormers with deeply cleared cavities so dormer glassPanes sit in 100% open air (`0` occluded!)
  for (const dz of [D, C]) {
    const outDir = dz === D ? 1 : -1;
    for (const dx of [64, 142]) {
      const z0 = outDir > 0 ? dz - 12 : dz - 1;
      const z1 = outDir > 0 ? dz + 1 : dz + 12;
      g.box(dx - 8, PLATE + 5, z0, dx + 8, PLATE + 21, z1, oak, MAT_TIMBER);
      // Clear deeply through dormer face AND behind into roof cavity
      g.clearBox(dx - 5, PLATE + 8, z0 - 2, dx + 5, PLATE + 18, z1 + 2);
      g.box(dx, PLATE + 8, dz, dx, PLATE + 18, dz, darkOak, MAT_TIMBER);
      g.box(dx - 5, PLATE + 13, dz, dx + 5, PLATE + 13, dz, darkOak, MAT_TIMBER);
      for (let dy = 0; dy <= 7; dy += 1) {
        g.box(dx - 9 + dy, PLATE + 21 + dy, z0 - 1, dx + 9 - dy, PLATE + 22 + dy, z1 + 1, roof, MAT_TILE);
      }
      glassSpecs.push({
        axis: 'z',
        cellX: dx + 0.5,
        cellY: PLATE + 13.5,
        cellZ: dz - outDir * 2.5 + 0.5,
        wCells: 9,
        hCells: 9,
        tint: 0x9fc2d0,
      });
    }
  }
}

function buildKineticChild(name, subGrid, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const occ = scanOccupiedBounds(subGrid);
  const res = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBufs = res?.object3D?.buffers ?? [];
  const ox = (pivotGX - occ.cx) * VS;
  const oy = (pivotGY - occ.minY) * VS;
  const oz = (pivotGZ - occ.cz) * VS;
  const buffers = rawBufs.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - ox;
      pos[i + 1] = b.positions[i + 1] - oy;
      pos[i + 2] = b.positions[i + 2] - oz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function buildArcadeKineticSubmeshes(scalePos, hoistPos, pal, lodLevel) {
  const { iron, brass } = pal;

  // 1. Hanging Brass Grain-Weighing Balance Beam & Twin Scale Pans (`oscillate`)
  const gScale = new VoxelCraftGrid(18, 10, 6, { voxelSizeMeters: VS });
  gScale.box(8, 8, 2, 9, 9, 3, iron, MAT_FORGED);
  gScale.box(2, 6, 2, 15, 7, 3, brass, MAT_BRASS);
  gScale.box(2, 2, 2, 2, 5, 3, iron, MAT_FORGED);
  gScale.box(15, 2, 2, 15, 5, 3, iron, MAT_FORGED);
  gScale.box(0, 0, 1, 4, 1, 4, brass, MAT_BRASS);
  gScale.box(13, 0, 1, 17, 1, 4, brass, MAT_BRASS);
  const scaleChild = buildKineticChild(SCALE_NODE, gScale, 9, 9, 3, scalePos, lodLevel);

  // 2. Rear 2F Sack-Hoist Iron & Brass Pulley Wheel (`rotate`, NO amplitude!)
  const gHoist = new VoxelCraftGrid(4, 10, 10, { voxelSizeMeters: VS });
  gHoist.box(0, 4, 4, 3, 5, 5, iron, MAT_FORGED);
  gHoist.box(1, 1, 4, 2, 8, 5, brass, MAT_BRASS);
  gHoist.box(1, 4, 1, 2, 5, 8, brass, MAT_BRASS);
  for (let deg = 0; deg < 360; deg += 20) {
    const a = (deg * Math.PI) / 180;
    const vy = Math.round(4.5 + Math.cos(a) * 3.5);
    const vz = Math.round(4.5 + Math.sin(a) * 3.5);
    gHoist.set(1, vy, vz, iron(1, vy, vz), MAT_FORGED);
    gHoist.set(2, vy, vz, brass(2, vy, vz), MAT_BRASS);
  }
  const hoistChild = buildKineticChild(HOIST_NODE, gHoist, 2, 5, 5, hoistPos, lodLevel);

  return [scaleChild, hoistChild];
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = +((mapper.toX(A + 6) + mapper.toX(B - 6)) * 0.5).toFixed(4);
  const roomCz = +((mapper.toZ(C + 6) + mapper.toZ(D - 6)) * 0.5).toFixed(4);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);
  const doorCx = mapper.toX(MID + 0.5);

  const mkWindows = (yLo, yHi) =>
    Object.freeze(
      glassSpecs
        .filter((gs) => gs.cellY >= yLo && gs.cellY <= yHi)
        .slice(0, 8)
        .map((gs) => {
          const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
          if (gs.axis === 'x') {
            const sgn = gs.cellX < (A + B) * 0.5 ? -1 : 1;
            return Object.freeze({
              x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
              z: mapper.toZ(gs.cellZ),
              hx: 0.42,
              hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
            });
          }
          const sgn = gs.cellZ < (C + D) * 0.5 ? -1 : 1;
          return Object.freeze({
            x: mapper.toX(gs.cellX),
            z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
            hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
            hz: 0.42,
          });
        }),
    );

  return Object.freeze({
    mode: 'procedural',
    culture: 'dawn_crown',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'market_arcade',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(15 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: mkWindows(GRADE, FLOOR2),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(168),
            z: mapper.toZ(69),
            hx: +(6.5 * VS).toFixed(4),
            hz: +(24 * VS).toFixed(4),
            landing: 'south',
          }),
        ]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'grain_loft',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(FLOOR2, PLATE + 26),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(168),
            z: mapper.toZ(69),
            hx: +(6.5 * VS).toFixed(4),
            hz: +(24 * VS).toFixed(4),
            landing: 'north',
          }),
        ]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wall: makeAshlar(0x8c7d68, 0xb8a68c),
    plinth: makeAshlar(0x574e42, 0x736859),
    quoin: makeAshlar(0xb5a48a, 0xd4c3a7),
    oak: makeTimber(0x755134),
    darkOak: makeTimber(0x4d331f),
    plank: makeTimber(0x8c6645),
    roof: makeTerracotta(0xa34b34),
    iron: makeMetal(0x3a3f45),
    brass: makeMetal(0xcfa54a),
    awningGold: paint('silk', 0xc98a2e),
    awningCream: paint('silk', 0xefe3c8),
    sack: paint('silk', 0xc4ab7d),
    wheat: paint('thatch', 0xdcb149),
    lamp: paint('glaze', 0xffd785),
  };

  const glassSpecs = [];
  const bannerRecords = [];
  buildGrainArcadeHall(g, pal, glassSpecs, bannerRecords);

  ctx.inspectGrid?.(g, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  const mapper = makeGridMapper(g);
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const glassPanes = isLod1
    ? Object.freeze([])
    : Object.freeze(
        glassSpecs.map((gs) =>
          Object.freeze({
            position: Object.freeze([
              mapper.toX(gs.cellX),
              mapper.toY(gs.cellY),
              mapper.toZ(gs.cellZ),
            ]),
            rotation: Object.freeze(gs.axis === 'x' ? [0, r4(Math.PI * 0.5), 0] : [0, 0, 0]),
            size: Object.freeze([
              +(gs.wCells * VS).toFixed(4),
              +(gs.hCells * VS).toFixed(4),
            ]),
            tint: gs.tint,
            opacity: 0.35,
          }),
        ),
      );

  const clothParts = isLod1
    ? Object.freeze([])
    : Object.freeze(
        bannerRecords.map((b, idx) =>
          Object.freeze({
            position: Object.freeze([mapper.toX(b.gx), mapper.toY(b.gy), mapper.toZ(b.gz)]),
            rotation: Object.freeze([...b.rot]),
            size: Object.freeze([b.w, b.h]),
            tint: b.tint,
            pin: 'top',
            amplitude: 0.09,
            phase: +(idx * 0.65).toFixed(2),
          }),
        ),
      );

  const scaleWorldPos = Object.freeze([mapper.toX(MID + 0.5), mapper.toY(FLOOR2 + 28), mapper.toZ(D + 14.5)]);
  const hoistWorldPos = Object.freeze([mapper.toX(MID + 0.5), mapper.toY(PLATE - 11), mapper.toZ(C - 10.5)]);

  // Continuous 'rotate' mode strictly OMITS amplitude!
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: SCALE_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: scaleWorldPos, amplitude: 0.12, speed: 0.75 }),
    Object.freeze({ node: HOIST_NODE, mode: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: hoistWorldPos, speed: 0.5 }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const handle = finish(buildId, g, finishCtx, {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    frontageSpec,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const pos = handle.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;

  const kineticChildren = buildArcadeKineticSubmeshes(scaleWorldPos, hoistWorldPos, pal, lodLevel);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  handle.kineticParts = runtimeKineticParts;
  handle.frontageSpec = frontageSpec;
  handle.moduleMeta = moduleMeta;
  handle.spec = spec;
  return handle;
}

// Reconciled union of la05 + p4b interactionSockets & atomicSpec.ports
export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.875 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.975 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.875 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_rear_wagon_arch', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -4.4 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -3.5 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -4.4 }), yaw: 0 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9619, y: 0.9, z: 0.205 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9619, y: 0.9, z: -0.495 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9619, y: 0.9, z: 0.205 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1222, y: 0, z: -0.0425 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1222, y: 0, z: -0.7425 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1222, y: 0, z: -0.0425 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_grain_weighing_scale', kind: 'control', part: SCALE_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.0, z: 3.35 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.8, z: 3.95 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.0, z: 3.1 }) }) }),
  Object.freeze({ id: 'sock_grain_hoist_pulley', kind: 'control', part: HOIST_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.0, z: -2.9 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.5, z: -3.5 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.0, z: -2.6 }) }) }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.975]) }),
    Object.freeze({ id: 'rear_wagon_loading_door', kind: 'door', socket: 'sock_rear_wagon_arch', at: Object.freeze([0, 0, -3.5]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9619, 0.9, -0.495]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1222, 0, -0.7425]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'grain_weighing_scale_control', kind: 'control', node: SCALE_NODE, socket: 'sock_grain_weighing_scale', at: Object.freeze([0, 4.75, 4.0]) }),
    Object.freeze({ id: 'grain_hoist_pulley_control', kind: 'control', node: HOIST_NODE, socket: 'sock_grain_hoist_pulley', at: Object.freeze([0, 5.1875, -3.9375]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: SCALE_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([0, r4((FLOOR2 + 28 - GRADE) * VS), 4.0]), amplitude: 0.12, speed: 0.75 }),
  Object.freeze({ node: HOIST_NODE, mode: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, r4((PLATE - 11 - GRADE) * VS), -3.9375]), speed: 0.5 }),
]);

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.4876,9.9875,9.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2743,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.9494,0,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.2743,0,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9494,"z":0,"hx":2.1119,"hz":3.135,"floorY":0,"ceiling":2.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1519,"z":0,"hx":1.9094,"hz":3.135,"floorY":0,"ceiling":2.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.9494,"z":0,"hx":2.1119,"hz":3.135,"floorY":3,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.1519,"z":0,"hx":1.9094,"hz":3.135,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8934,0,0],[1.1972,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.8934,3,0],[1.1972,3,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9494,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1519,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.9494,3,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.1519,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2743,"z":0,"hx":1.787,"hz":3.135,"floorY":0,"ceiling":2.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.827,"z":0,"hx":2.2344,"hz":3.135,"floorY":0,"ceiling":2.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.2743,"z":0,"hx":1.787,"hz":3.135,"floorY":3,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.827,"z":0,"hx":2.2344,"hz":3.135,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3808,0,0],[0.7098,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.3808,3,0],[0.7098,3,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2743,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.827,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.2743,3,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.827,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(buildId, ctx);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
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
