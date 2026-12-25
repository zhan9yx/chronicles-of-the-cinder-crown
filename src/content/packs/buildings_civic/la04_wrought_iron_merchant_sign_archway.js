/**
 * @file src/content/packs/buildings_civic/la04_wrought_iron_merchant_sign_archway.js
 * Unified Gold-Standard Mastercraft Module - `c5_civ_wrought_iron_merchant_sign_archway` (商业街锻铁桁架立体商号牌坊连廊).
 *
 * V3 Mastercraft commercial street-spanning wrought-iron merchant archway & twin showcase arcade pavilions
 * at 1/16m lattice (`GRADE = 14`, `minY = -0.875m`, street grade `y = 0`):
 * - 100% canonical semantic materials (0 `matte_voxel` ID 29, 0 undeclared kinetic material keys).
 * - Wide unobstructed street carriageway underneath (`4.6875m` clear width x `3.50m..4.81m` clear arch
 *   height, `>= 3.4m` everywhere!), grounded on paired carved ashlar pier pedestals and flanking showcase
 *   arcade pavilions with warm backlit boutique display vitrines, scalloped striped canvas awnings
 *   (`fabric`), verdigris copper hipped roofs (`tile`), and guild banners mounted cleanly clear of awnings.
 * - Ornate 3D wrought-iron scrollwork lattice arch truss with curved C-scroll volutes, gilded rosette
 *   medallions, double-tiered heraldic merchant signboard, crowning gilded clock crest, warm spandrel
 *   lanterns, and two real articulated kinetic submeshes on compact canonical grids:
 *   `archway_guild_crest_sign` (`mode: 'oscillate'`) and `archway_herald_clock_hand` (`mode: 'rotate'`).
 * - Preserves all v1 `interactionSockets`, `atomicSpec` (strict 3-key whitelist), `roomKit`, and
 *   exports frozen pure-data `frontageSpec` (all 10 fields) across all descriptor & handle sites.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  strand,
  lockRoof,
  finish,
  grid,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_civ_wrought_iron_merchant_sign_archway';

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready plinth skirt; street pavement sits cleanly at y = 0
const PLATE = 84; // Flanking pavilion eave plate (70 cells = 4.375m)

const A = 20;
const B = 204;
const C = 22;
const D = 102;
const MID = Math.floor((A + B) / 2); // 112

const GRID_W = 224;
const GRID_H = 158;
const GRID_D = 124;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.375m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(75 * VS).toFixed(5), // 4.6875m >= 3.4m
    height: +(56 * VS).toFixed(5), // 3.50m at springing, 4.8125m at crown >= 3.4m
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 75,
    heightCells: 56,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'merchant_archway_arcade',
      name: '商业大道主拱连廊与双侧橱窗展亭',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'merchant_arcade',
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9063 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0063 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9063 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1194, y: 0.9, z: 0.3212 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1194, y: 0.9, z: -0.3788 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1194, y: 0.9, z: 0.3212 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3059, y: 0, z: 0.1319 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3059, y: 0, z: -0.5681 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3059, y: 0, z: 0.1319 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.0063]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.1194, 0.9, -0.3788]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.3059, 0, -0.5681]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'archway_guild_crest_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 4.3125, 0]),
    amplitude: 0.14,
    speed: 0.55,
  }),
  Object.freeze({
    node: 'archway_herald_clock_hand',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 7.375, 0.4375]),
    speed: 0.25,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.4375,
  depthM: 6.3125,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'avenue_archway_front',
      planeCoordM: 2.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.5,
      flushFace: false,
      cornerType: 'twin_pavilion_street_archway',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'avenue_archway_rear',
      planeCoordM: -2.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.5,
      flushFace: false,
      cornerType: 'twin_pavilion_street_archway',
    }),
    Object.freeze({
      side: 'left',
      kind: 'streetwall_pavilion_flank',
      planeCoordM: -5.75,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 5.0,
      flushFace: true,
      cornerType: 'commercial_pavilion_party_edge',
    }),
    Object.freeze({
      side: 'right',
      kind: 'streetwall_pavilion_flank',
      planeCoordM: 5.75,
      normal: Object.freeze([1, 0, 0]),
      spanM: 5.0,
      flushFace: true,
      cornerType: 'commercial_pavilion_party_edge',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'commercial_avenue_carriageway_arch',
      at: Object.freeze([0, 0, 3.0063]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(75 * VS).toFixed(4),
      clearHeightM: +(56 * VS).toFixed(4),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_west_showcase_pavilion',
      minX: -5.875,
      maxX: -2.375,
      minZ: -2.625,
      maxZ: 2.625,
      baseY: -0.875,
      topY: 0,
      profile: 'carved_ashlar_pier_pedestal',
    }),
    Object.freeze({
      id: 'plinth_east_showcase_pavilion',
      minX: 2.375,
      maxX: 5.875,
      minZ: -2.625,
      maxZ: 2.625,
      baseY: -0.875,
      topY: 0,
      profile: 'carved_ashlar_pier_pedestal',
    }),
    Object.freeze({
      id: 'plinth_central_avenue_bed',
      minX: -2.375,
      maxX: 2.375,
      minZ: -2.75,
      maxZ: 2.75,
      baseY: -0.875,
      topY: 0,
      profile: 'paved_cobble_thoroughfare',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'pavilion_granite_plinth',
      coordMode: 'wall_uv',
      materialKey: 'stone',
      layerHint: 'dressed_granite_pier_plinth',
    }),
    Object.freeze({
      zone: 'pavilion_limestone_ashlar',
      coordMode: 'wall_uv',
      materialKey: 'ashlar',
      layerHint: 'warm_commercial_ashlar',
    }),
    Object.freeze({
      zone: 'pavilion_copper_hip_roof',
      coordMode: 'wall_triplanar',
      materialKey: 'tile',
      layerHint: 'verdigris_copper_tile',
    }),
    Object.freeze({
      zone: 'archway_wrought_iron_truss',
      coordMode: 'wall_triplanar',
      materialKey: 'forged_metal',
      layerHint: 'scrolled_wrought_iron_filigree',
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_archway_lantern_west', kind: 'lantern', at: Object.freeze([-1.9375, 3.8125, 0]), normal: Object.freeze([0, -1, 0]), clearanceM: 3.5625 }),
    Object.freeze({ id: 'fix_archway_lantern_east', kind: 'lantern', at: Object.freeze([1.9375, 3.8125, 0]), normal: Object.freeze([0, -1, 0]), clearanceM: 3.5625 }),
    Object.freeze({ id: 'fix_archway_guild_crest', kind: 'kinetic_sign', at: Object.freeze([0, 4.3125, 0]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.75 }),
    Object.freeze({ id: 'fix_archway_clock_hand', kind: 'kinetic_clock', at: Object.freeze([0, 7.375, 0.4375]), normal: Object.freeze([0, 0, 1]), clearanceM: 7.0 }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '商业街锻铁桁架立体商号牌坊连廊',
  nameEn: 'Wrought-Iron Merchant Sign Archway',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  hasKineticParts: true,
  kineticParts,
  interactionSockets,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'wrought_iron_merchant_sign_archway',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
  frontageSpec,
});

function semanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => {
    wf(u0, v0, d0, u1, v1, d1, color, key ?? defaultMat);
  };
}

function semanticLockRoof(g, opts, coverMat = 'tile', wallMat = 'ashlar') {
  const rawBox = g.box.bind(g);
  const proxy = {
    box(x0, y0, z0, x1, y1, z1, color, mat) {
      const m = mat !== undefined ? mat : (color === opts.cover ? coverMat : wallMat);
      return rawBox(x0, y0, z0, x1, y1, z1, color, m);
    },
    get roofSeams() { return g.roofSeams; },
    set roofSeams(v) { g.roofSeams = v; },
  };
  lockRoof(proxy, opts);
}

function makeAshlar(loHex, hiHex, plane = 'xy') {
  const base = paint('ashlar', hiHex, { plane, courseH: 6, blockW: 14, blockD: 14, variance: 0.06 });
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const u = plane === 'zy' ? z : x;
    const seam = (((u + course * 5) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
}

function scanOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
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
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function makeGridMapper(g) {
  const occ = scanOccupiedBounds(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    toX: (cellX) => +((cellX - cx) * VS).toFixed(5),
    toY: (cellY) => +((cellY - GRADE) * VS).toFixed(5),
    toZ: (cellZ) => +((cellZ - cz) * VS).toFixed(5),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +(-(GRADE * VS)).toFixed(5),
  };
}

function cutShowcaseWindow(g, glassSpecs, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 9,
  height = 28,
  frameFn,
  mullionFn,
  glowFn,
  oakFn,
  tint = 0x9ec8dc,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 7);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 7);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const outer1 = wallOuter - inwardSign * 1;
  const outer2 = wallOuter - inwardSign * 2;
  const oMin = Math.min(outer2, wallOuter);
  const oMax = Math.max(outer2, wallOuter);
  const jMin = Math.min(outer1, wallOuter);
  const jMax = Math.max(outer1, wallOuter);

  if (axis === 'z') {
    g.box(u0 - 2, y0 - 3, oMin, u1 + 2, y0 - 1, oMax, frameFn, 'ashlar');
    g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 3, oMax, frameFn, 'ashlar');
    g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn, 'ashlar');
    g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn, 'ashlar');
    g.clearBox(u0, y0, d0, u1, y1, d1);
    // Warm recessed boutique display shelf & upper transom glow behind mullions
    const shelfZ = wallOuter + inwardSign * 4;
    g.box(u0 + 1, y0 + 2, shelfZ, u1 - 1, y0 + 4, shelfZ + inwardSign * 2, oakFn, 'timber');
    g.box(u0 + 2, y1 - 3, wallOuter + inwardSign * 3, u1 - 2, y1 - 2, wallOuter + inwardSign * 3, glowFn, 'emissive_lamp');
    // Double vertical mullions & upper transom bar
    g.box(centerU - Math.floor(halfU * 0.45), y0, mullionPlane, centerU - Math.floor(halfU * 0.45), y1, mullionPlane, mullionFn, 'timber');
    g.box(centerU + Math.floor(halfU * 0.45), y0, mullionPlane, centerU + Math.floor(halfU * 0.45), y1, mullionPlane, mullionFn, 'timber');
    g.box(u0, y0 + Math.floor(height * 0.68), mullionPlane, u1, y0 + Math.floor(height * 0.68), mullionPlane, mullionFn, 'timber');
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 2.5 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  } else {
    g.box(oMin, y0 - 3, u0 - 2, oMax, y0 - 1, u1 + 2, frameFn, 'ashlar');
    g.box(oMin, y1 + 1, u0 - 2, oMax, y1 + 3, u1 + 2, frameFn, 'ashlar');
    g.box(jMin, y0, u0 - 2, jMax, y1, u0 - 1, frameFn, 'ashlar');
    g.box(jMin, y0, u1 + 1, jMax, y1, u1 + 2, frameFn, 'ashlar');
    g.clearBox(d0, y0, u0, d1, y1, u1);
    const shelfX = wallOuter + inwardSign * 4;
    g.box(shelfX, y0 + 2, u0 + 1, shelfX + inwardSign * 2, y0 + 4, u1 - 1, oakFn, 'timber');
    g.box(wallOuter + inwardSign * 3, y1 - 3, u0 + 2, wallOuter + inwardSign * 3, y1 - 2, u1 - 2, glowFn, 'emissive_lamp');
    g.box(mullionPlane, y0, centerU - Math.floor(halfU * 0.45), mullionPlane, y1, centerU - Math.floor(halfU * 0.45), mullionFn, 'timber');
    g.box(mullionPlane, y0, centerU + Math.floor(halfU * 0.45), mullionPlane, y1, centerU + Math.floor(halfU * 0.45), mullionFn, 'timber');
    g.box(mullionPlane, y0 + Math.floor(height * 0.68), u0, mullionPlane, y0 + Math.floor(height * 0.68), u1, mullionFn, 'timber');
    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.5 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  }
}

function addHangingLantern(g, x, y, z, iron, brass, lamp) {
  g.box(x, y + 4, z, x, y + 8, z, iron, 'iron');
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, brass, 'brass');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, iron, 'iron');
}

function buildStripedAwning(g, x0, x1, zWall, outSign, yTop, pal) {
  const { awningRed, awningCream, iron } = pal;
  const depth = 10;
  for (let d = 1; d <= depth; d += 1) {
    const z = zWall + outSign * d;
    const y = yTop - Math.floor(d * 0.55);
    for (let x = x0; x <= x1; x += 1) {
      const fn = Math.floor((x - x0) / 4) % 2 === 0 ? awningRed : awningCream;
      const col = fn(x, y, z);
      g.set(x, y, z, col, 'fabric');
      g.set(x, y + 1, z, col, 'fabric');
      if (d === depth && ((x - x0) % 4 === 1 || (x - x0) % 4 === 2)) {
        g.set(x, y - 1, z, col, 'fabric');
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
      'iron'
    );
  }
}

// Kinetic Submesh #1: Suspended Heraldic Merchant Guild Crest Signboard (compact canonical grid)
function buildGuildCrestSignGrid(pal) {
  const sg = grid(34, 18, 6, VS);
  // Twin iron suspension chains
  sg.box(5, 13, 2, 6, 17, 3, pal.iron, 'iron');
  sg.box(27, 13, 2, 28, 17, 3, pal.iron, 'iron');
  // Crimson enamel heraldic plaque & gilded brass frame
  sg.box(2, 2, 2, 31, 13, 3, pal.crestCrimson, 'silk');
  sg.box(1, 1, 1, 32, 2, 4, pal.gold, 'brass');
  sg.box(1, 13, 1, 32, 14, 4, pal.gold, 'brass');
  sg.box(1, 2, 1, 2, 13, 4, pal.gold, 'brass');
  sg.box(31, 2, 1, 32, 13, 4, pal.gold, 'brass');
  // Embossed gilded merchant scales & star emblem on both faces
  sg.box(16, 4, 1, 17, 11, 4, pal.gold, 'brass');
  sg.box(10, 9, 1, 23, 10, 4, pal.gold, 'brass');
  sg.box(9, 6, 1, 12, 8, 4, pal.brass, 'brass');
  sg.box(21, 6, 1, 24, 8, 4, pal.brass, 'brass');
  return sg;
}

// Kinetic Submesh #2: Articulated Gilded Heraldic Clock Hands (compact canonical grid)
function buildClockHandGrid(pal) {
  const sg = grid(14, 16, 4, VS);
  const c = 7;
  // Brass center boss + iron minute hand + gilded hour hand
  sg.box(c - 1, c - 1, 1, c + 1, c + 1, 3, pal.gold, 'brass');
  sg.box(c, c, 1, c, c + 7, 2, pal.iron, 'iron');
  sg.box(c, c, 1, c + 5, c + 1, 2, pal.brass, 'brass');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivot, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, pivot);
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = pivot;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D.buffers,
    bounds: subHandle.bounds,
    children: subHandle.object3D.children ?? [],
    userData: { kineticNode: nodeName, pivot },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  return subHandle;
}

function buildWroughtIronTrussAndSignboard(g, pal) {
  const { iron, brass, gold, darkOak, lamp } = pal;

  // 1. Twin 3D Arched Wrought-Iron Scrollwork Lattice Ribs spanning central avenue (x = 74..150, z = 44 & z = 80)
  // Raised archSpring = 70 -> 56 cells = 3.50m clear height at springing, 4.81m at crown (>= 3.4m everywhere!)
  const archR = 38;
  const archSpring = 70;
  for (const tz of [44, 80]) {
    for (let dx = -archR; dx <= archR; dx += 1) {
      const yInner = archSpring + Math.round(Math.sqrt(Math.max(0, archR * archR - dx * dx)) * 0.55);
      const yOuter = Math.min(110, yInner + 13);
      const gx = MID + dx;
      g.box(gx, yInner, tz - 1, gx, yInner + 2, tz + 1, iron, 'forged_metal');
      g.box(gx, yOuter, tz - 1, gx, yOuter + 2, tz + 1, iron, 'forged_metal');
      // Scrolled wrought-iron lattice filigree web & gilded rosette bosses
      if (Math.abs(dx) % 5 === 0) {
        g.box(gx, yInner + 2, tz, gx, yOuter, tz, iron, 'iron');
      }
      if (Math.abs(dx) % 10 === 2 || Math.abs(dx) % 10 === 8) {
        const yScroll = Math.round((yInner + yOuter) * 0.5 + Math.sin(dx * 0.35) * 3);
        g.box(gx, yScroll, tz, gx, yScroll + 1, tz, iron, 'forged_metal');
      }
      if (Math.abs(dx) % 10 === 5) {
        const yRos = Math.round((yInner + yOuter) * 0.5);
        g.box(gx - 1, yRos - 1, tz, gx + 1, yRos + 1, tz, brass, 'brass');
      }
    }
    // Ornate wrought-iron spandrel knee-braces anchoring arch cleanly into flanking stone piers
    for (let k = 0; k < 10; k += 1) {
      const reach = Math.max(2, 10 - k);
      g.box(74, 62 + k, tz - 1, 74 + reach, 63 + k, tz + 1, iron, 'forged_metal');
      g.box(150 - reach, 62 + k, tz - 1, 150, 63 + k, tz + 1, iron, 'forged_metal');
    }
    // Horizontal upper wrought-iron truss chord & gilded scrollwork rail (gy = 108..118)
    g.box(72, 108, tz - 2, 152, 110, tz + 2, iron, 'forged_metal');
    g.box(74, 116, tz - 1, 150, 118, tz + 1, brass, 'brass');
    for (let sx = 76; sx <= 148; sx += 8) {
      g.box(sx, 110, tz, sx + 1, 116, tz, iron, 'iron');
    }
  }

  // Transverse iron purlins & X-braces uniting front & rear ribs into a rigid 3D iron canopy
  for (const px of [82, 96, 112, 128, 142]) {
    g.box(px - 1, 108, 44, px + 1, 110, 80, iron, 'forged_metal');
    g.box(px, 116, 44, px, 118, 80, iron, 'iron');
  }
  // Central hanger beam supporting kinetic `archway_guild_crest_sign` cleanly at z = 62
  g.box(MID - 16, 91, 61, MID + 16, 92, 63, iron, 'forged_metal');
  g.box(MID - 16, 92, 61, MID - 15, 108, 63, iron, 'iron');
  g.box(MID + 15, 92, 61, MID + 16, 108, 63, iron, 'iron');

  strand(g, [[82, 109, 45], [112, 109, 79]], iron, 0.8, 'iron');
  strand(g, [[112, 109, 45], [82, 109, 79]], iron, 0.8, 'iron');
  strand(g, [[112, 109, 45], [142, 109, 79]], iron, 0.8, 'iron');
  strand(g, [[142, 109, 45], [112, 109, 79]], iron, 0.8, 'iron');

  // 2. Double-Tiered Gilded Merchant Signboard Plaques on Front (z = 85) & Rear (z = 39)
  for (const sz of [39, 85]) {
    const outDir = sz > 62 ? 1 : -1;
    g.box(84, 95, sz - 1, 140, 108, sz + 1, darkOak, 'timber');
    g.box(83, 94, sz - 1, 141, 95, sz + 1, gold, 'brass');
    g.box(83, 108, sz - 1, 141, 109, sz + 1, gold, 'brass');
    g.box(83, 95, sz - 1, 84, 108, sz + 1, gold, 'brass');
    g.box(140, 95, sz - 1, 141, 108, sz + 1, gold, 'brass');
    for (let gx = 90; gx <= 134; gx += 6) {
      g.box(gx, 98, sz + outDir, gx + 3, 104, sz + outDir * 2, gold, 'brass');
    }
    // Warm signboard uplight beads
    for (const ux of [92, MID, 132]) {
      g.box(ux - 1, 93, sz + outDir * 2, ux + 1, 93, sz + outDir * 2, lamp, 'emissive_lamp');
    }
    g.box(92, 112, sz - 1, 132, 121, sz + 1, darkOak, 'timber');
    g.box(91, 111, sz - 1, 133, 112, sz + 1, brass, 'brass');
    g.box(91, 121, sz - 1, 133, 122, sz + 1, brass, 'brass');
    for (let gx = 98; gx <= 126; gx += 7) {
      g.box(gx, 115, sz + outDir, gx + 3, 119, sz + outDir * 2, gold, 'brass');
    }
  }

  // 3. Central Heraldic Clock & Crest Crown (gy = 122..155, kinetic `archway_herald_clock_hand` on front face)
  const cy = 132;
  for (let dx = -11; dx <= 11; dx += 1) {
    for (let dy = -11; dy <= 11; dy += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 11.2) {
        for (let z = 56; z <= 68; z += 1) {
          if (r >= 9.0) {
            g.set(MID + dx, cy + dy, z, gold(MID + dx, cy + dy, z), 'brass');
          } else if (z === 56 || z === 68) {
            g.set(MID + dx, cy + dy, z, 0xf2ead4, 'plaster');
          } else {
            g.set(MID + dx, cy + dy, z, darkOak(MID + dx, cy + dy, z), 'timber');
          }
        }
      }
    }
  }
  // Cardinal dial ticks on front & rear faces + static rear hand (front hand is kinetic!)
  for (const cz of [55, 69]) {
    for (const [tx, ty] of [[0, 7], [7, 0], [0, -7], [-7, 0]]) {
      g.box(MID + tx, cy + ty, cz, MID + tx, cy + ty, cz, iron, 'iron');
    }
  }
  g.box(MID, cy, 55, MID, cy + 7, 55, iron, 'iron');
  g.box(MID, cy, 55, MID + 5, cy, 55, iron, 'iron');

  // Ornate wrought-iron crest spire finial crowning clock
  g.box(MID - 2, 143, 60, MID + 2, 147, 64, gold, 'brass');
  g.box(MID - 1, 148, 61, MID + 1, 155, 63, iron, 'forged_metal');

  // Flanking warm archway lanterns tucked cleanly near piers at y = 75 (3.81m above grade, >= 3.4m clearance!)
  addHangingLantern(g, MID - 31, 75, 62, iron, brass, lamp);
  addHangingLantern(g, MID + 31, 75, 62, iron, brass, lamp);
}

function buildFlankingShowcasePavilions(g, pal, glassSpecs) {
  const { wallXY, wallZY, plinth, plinthFlat, quoin, oak, darkOak, plank, copperRoof, iron, brass, lamp, glow } = pal;

  // Paved central avenue thoroughfare bed grounded to gy = 0 (100% open sky-clear carriageway above GRADE!)
  g.box(72, 0, C - 4, 152, GRADE - 2, D + 4, plinth, 'stone');
  g.box(74, GRADE - 1, C - 4, 150, GRADE - 1, D + 4, pal.paving, 'stone');
  // Dressed wheel-guide paving kerb strips along both sides of carriageway
  g.box(75, GRADE - 1, C - 4, 80, GRADE - 1, D + 4, quoin, 'ashlar');
  g.box(144, GRADE - 1, C - 4, 149, GRADE - 1, D + 4, quoin, 'ashlar');

  const pavilions = [
    { x0: A, x1: 74, outerSide: -1, midX: 47 },
    { x0: 150, x1: B, outerSide: 1, midX: 177 },
  ];

  for (const pav of pavilions) {
    const { x0, x1, outerSide, midX } = pav;

    // 1. Grounded stone pier pedestal foundation & 1-story showcase pavilion shell
    g.box(x0 - 2, 0, C - 2, x1 + 2, GRADE - 1, D + 2, plinth, 'stone');
    g.box(x0, GRADE, C, x1, PLATE, D, wallXY, 'ashlar');
    // Orthogonal ZY ashlar on East/West pavilion flank walls
    g.box(x0, GRADE, C, x0 + 1, PLATE, D, wallZY, 'ashlar');
    g.box(x1 - 1, GRADE, C, x1, PLATE, D, wallZY, 'ashlar');
    g.clearBox(x0 + 6, GRADE, C + 6, x1 - 6, PLATE - 2, D - 6);
    g.box(x0 + 6, GRADE - 2, C + 6, x1 - 6, GRADE - 1, D - 6, plank, 'timber');

    // Warm interior ceiling chandelier inside each showcase pavilion
    g.box(midX - 2, PLATE - 8, 60, midX + 2, PLATE - 5, 64, glow, 'emissive_lamp');
    g.box(midX - 1, PLATE - 5, 61, midX + 1, PLATE - 2, 63, brass, 'brass');

    // Projecting stone stringcourses & corbelled eave cornice
    for (const by of [GRADE, GRADE + 16, PLATE - 5]) {
      const proj = by === PLATE - 5 ? 3 : 2;
      g.box(x0 - proj, by, C - proj, x1 + proj, by + 2, C + 1, quoin, 'ashlar');
      g.box(x0 - proj, by, D - 1, x1 + proj, by + 2, D + proj, quoin, 'ashlar');
      g.box(x0 - proj, by, C - proj, x0 + 1, by + 2, D + proj, quoin, 'ashlar');
      g.box(x1 - 1, by, C - proj, x1 + proj, by + 2, D + proj, quoin, 'ashlar');
    }

    // 2. Front (+Z, z = D) & Rear (-Z, z = C) arched showcase bays, stepped piers & striped awnings
    for (const face of ['front', 'rear']) {
      const zPlane = face === 'front' ? D : C;
      const inSign = face === 'front' ? -1 : 1;
      const outSign = -inSign;
      const wf = semanticWallFrame(g, face, zPlane, 'ashlar');
      steppedPier(wf, { center: x0 + 4, base: 0, spring: PLATE - 5, half: 4, stone: quoin, trim: plinthFlat });
      steppedPier(wf, { center: x1 - 4, base: 0, spring: PLATE - 5, half: 4, stone: quoin, trim: plinthFlat });

      cutShowcaseWindow(g, glassSpecs, {
        axis: 'z',
        wallOuter: zPlane,
        inwardSign: inSign,
        centerU: midX,
        y0: GRADE + 18,
        halfU: 13,
        height: 30,
        frameFn: quoin,
        mullionFn: darkOak,
        glowFn: glow,
        oakFn: oak,
      });
      archRing(wf, {
        center: midX,
        spring: GRADE + 42,
        radius: 13,
        thickness: 4,
        depth: 5,
        stone: quoin,
        joint: 0x5c5750,
        key: brass,
      });

      // Striped market awning canopy centered cleanly over vitrine (clear of corner banner piers!)
      buildStripedAwning(g, x0 + 11, x1 - 11, zPlane, outSign, GRADE + 58, pal);
      // Hanging lantern & wrought-iron banner arm on avenue-facing corner pier (clear of awning!)
      const innerPierX = outerSide < 0 ? x1 - 4 : x0 + 4;
      addHangingLantern(g, innerPierX, GRADE + 48, zPlane + outSign * 6, iron, brass, lamp);
      g.box(innerPierX - 2, PLATE - 9, zPlane + outSign * 1, innerPierX + 2, PLATE - 8, zPlane + outSign * 10, iron, 'iron');
    }

    // 3. Outer Flank (Left x = A or Right x = B)
    const outerX = outerSide < 0 ? x0 : x1;
    const outerFace = outerSide < 0 ? 'left' : 'right';
    const owf = semanticWallFrame(g, outerFace, outerX, 'ashlar');
    for (const pz of [C + 5, 62, D - 5]) {
      steppedPier(owf, { center: pz, base: 0, spring: PLATE - 5, half: 4, stone: quoin, trim: plinthFlat });
    }
    for (const wz of [44, 80]) {
      cutShowcaseWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: outerX,
        inwardSign: -outerSide,
        centerU: wz,
        y0: GRADE + 18,
        halfU: 10,
        height: 32,
        frameFn: quoin,
        mullionFn: darkOak,
        glowFn: glow,
        oakFn: oak,
      });
      const cx0 = outerSide < 0 ? outerX - 5 : outerX + 1;
      const cx1 = outerSide < 0 ? outerX - 1 : outerX + 5;
      g.box(cx0, PLATE - 10, wz - 10, cx1, PLATE - 6, wz - 8, plinthFlat, 'stone');
      g.box(cx0, PLATE - 10, wz + 8, cx1, PLATE - 6, wz + 10, plinthFlat, 'stone');
    }
    addHangingLantern(g, outerX + outerSide * 6, GRADE + 48, 62, iron, brass, lamp);

    // 4. Avenue-facing Inner Arcade Wall: open pedestrian archway into pavilion + glazed display transoms
    const innerX = outerSide < 0 ? x1 : x0;
    const innerInSign = outerSide;
    g.clearBox(innerX - 6, GRADE, 52, innerX + 6, GRADE + 36, 72);
    g.box(innerX - 2, GRADE + 37, 50, innerX + 2, GRADE + 40, 74, darkOak, 'timber');
    for (const wz of [36, 88]) {
      cutShowcaseWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: innerX,
        inwardSign: innerInSign,
        centerU: wz,
        y0: GRADE + 18,
        halfU: 7,
        height: 28,
        frameFn: quoin,
        mullionFn: darkOak,
        glowFn: glow,
        oakFn: oak,
      });
    }
    cutShowcaseWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: innerX,
      inwardSign: innerInSign,
      centerU: 62,
      y0: GRADE + 44,
      halfU: 9,
      height: 16,
      frameFn: quoin,
      mullionFn: darkOak,
      glowFn: glow,
      oakFn: oak,
    });

    // 5. Hipped Verdigris Copper-Tiled Pavilion Roof (`semanticLockRoof` -> 0 matte_voxel!) + Brass Finial Crest
    semanticLockRoof(g, {
      x0,
      x1,
      z0: C,
      z1: D,
      plate: PLATE,
      rise: 26,
      hip: true,
      kick: 2,
      sag: 0,
      cover: copperRoof,
      wall: wallXY,
      over: 6,
    }, 'tile', 'ashlar');
    g.box(midX - 2, PLATE + 27, 60, midX + 2, PLATE + 34, 64, brass, 'brass');
    g.box(midX - 1, PLATE + 35, 61, midX + 1, PLATE + 40, 63, iron, 'forged_metal');
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ((C + D) * 0.5);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);

  const windows = Object.freeze(
    glassSpecs.slice(0, 8).map((gs) => {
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
    })
  );

  return Object.freeze({
    mode: 'procedural',
    culture: 'morningstar',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'merchant_arcade',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(37.5 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows,
        stairs: Object.freeze([]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const plinthBase = makeAshlar(0x4b4640, 0x645e56, 'xy');
  const plinthDamp = paint('ashlar', 0x3e3b36, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.05 });
  const pal = {
    wallXY: makeAshlar(0x7c7265, 0xa19686, 'xy'),
    wallZY: makeAshlar(0x7c7265, 0xa19686, 'zy'),
    plinth: (x, y, z) => (y <= 6 + Math.round(Math.sin(x * 0.18 + z * 0.18) * 1.5) ? plinthDamp(x, y, z) : plinthBase(x, y, z)),
    plinthFlat: paint('ashlar', 0x5c564f, { courseH: 6, blockW: 14, variance: 0.055 }),
    paving: paint('ashlar', 0x868178, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.06 }),
    quoin: makeAshlar(0xa89d8c, 0xc4b8a5, 'xy'),
    oak: paint('timber', 0x6e4c32, { plankW: 5, variance: 0.055 }),
    darkOak: paint('timber', 0x472f1e, { plankW: 5, variance: 0.05 }),
    plank: paint('timber', 0x825f43, { plane: 'xz', plankW: 5, variance: 0.055 }),
    copperRoof: paint('tile', 0x3a7a6e, { courseH: 5, blockW: 10, variance: 0.06 }),
    iron: paint('metal', 0x2c3138, { variance: 0.04 }),
    brass: paint('metal', 0xc29842, { variance: 0.045 }),
    gold: paint('metal', 0xdcb34e, { variance: 0.045 }),
    awningRed: paint('silk', 0x992e2e, { variance: 0.045 }),
    awningCream: paint('silk', 0xe8ddc2, { variance: 0.04 }),
    crestCrimson: paint('silk', 0x8c2630, { variance: 0.045 }),
    lamp: () => 0xffd785,
    glow: () => 0xffcb72,
  };

  const glassSpecs = [];
  buildFlankingShowcasePavilions(g, pal, glassSpecs);
  buildWroughtIronTrussAndSignboard(g, pal);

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

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
        axis: gs.axis,
        tint: gs.tint,
        opacity: 0.34,
      })
    )
  );

  // 4 hanging merchant guild silk banners mounted cleanly on avenue-facing corner pier arms (clear of awnings!)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(70), mapper.toY(PLATE - 24), mapper.toZ(D + 9.5)]),
      size: Object.freeze([0.78, 2.05]),
      tint: 0x9c2828,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(154), mapper.toY(PLATE - 24), mapper.toZ(D + 9.5)]),
      size: Object.freeze([0.78, 2.05]),
      tint: 0x9c2828,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(70), mapper.toY(PLATE - 24), mapper.toZ(C - 9.5)]),
      size: Object.freeze([0.78, 2.05]),
      tint: 0x24527a,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(154), mapper.toY(PLATE - 24), mapper.toZ(C - 9.5)]),
      size: Object.freeze([0.78, 2.05]),
      tint: 0x24527a,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.1,
    }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    frontageSpec,
    moduleMeta,
    spec,
  };

  const handle = finish(id, g, ctx, extra);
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

  // Attach articulated kinetic guild crest signboard & heraldic clock hands (0 undeclared material keys!)
  const signPivot = [mapper.toX(MID), mapper.toY(83), mapper.toZ(62)];
  const clockPivot = [mapper.toX(MID), mapper.toY(132), mapper.toZ(70.5)];
  const subHandles = [
    attachKineticChild(handle, 'archway_guild_crest_sign', buildGuildCrestSignGrid(pal), signPivot, ctx),
    attachKineticChild(handle, 'archway_herald_clock_hand', buildClockHandGrid(pal), clockPivot, ctx),
  ];

  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of node.children ?? []) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }

  const baseDispose = handle.dispose?.bind(handle) ?? (() => {});
  handle.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseDispose();
  };

  return handle;
}

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [13.2376, 10.55, 7.1126], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.6468, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_guard_chamber', floorId: 0, kind: 'hall', x: -2.2686, z: 0, hx: 2.4577, hz: 2.3988, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_watch_alcove', floorId: 0, kind: 'storage', x: 2.4977, z: 0, hx: 2.2286, hz: 2.3988, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_guard_chamber', to: 'f0_watch_alcove', points: [[-1.0398, 0, 0], [1.3834, 0, 0]] },
      ],
      targets: [
        { id: 'target_f0_guard_chamber', kind: 'room', at: [-2.2686, 0, 0] },
        { id: 'target_f0_watch_alcove', kind: 'room', at: [2.4977, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_guard_chamber' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_guard_chamber', floorId: 0, kind: 'hall', x: -2.6468, z: 0, hx: 2.0795, hz: 2.3988, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_watch_alcove', floorId: 0, kind: 'storage', x: 2.1196, z: 0, hx: 2.6068, hz: 2.3988, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_guard_chamber', to: 'f0_watch_alcove', points: [[-1.607, 0, 0], [0.8162, 0, 0]] },
      ],
      targets: [
        { id: 'target_f0_guard_chamber', kind: 'room', at: [-2.6468, 0, 0] },
        { id: 'target_f0_watch_alcove', kind: 'room', at: [2.1196, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_guard_chamber' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const id = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(id, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    if (handle.object3D?.userData) {
      handle.object3D.userData.frontageSpec = frontageSpec;
    }
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : [0, 1.5, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (gp.axis === 'x' ? Math.PI / 2 : 0);
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : [0, yaw, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [0.5, 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : 0x8ea4a8;
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : [0, 2.0, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (cp.axis === 'x' ? Math.PI / 2 : 0);
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : [0, yaw, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [0.45, 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : 0x8b3a2e;
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'slide', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
export default build;
