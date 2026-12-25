/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_rootwoven_council_spire.js
 * Unified Single Gold Version (Batch L2-Arch #17) — Whitebirch Sylvan Capital Hero Landmark:
 * `c9_cap_wb_rootwoven_council_spire` (盘根议政厅 / Rootwoven Council Spire, 3-Story Sylvan Hall).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `bark`, `foliage`, `timber`, `tile`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`).
 * - Sculpted living ancient heartwood root tendrils (`bark`) and lush emerald canopy moss/leaf
 *   garlands (`foliage`) continuously spiraling around the 4 octagonal corner turrets, climbing
 *   stepped pale silver-birch limestone buttresses (`ashlar`), and framing the sylvan arch portals.
 * - Tiered verdigris-copper octagonal spire roofs (`tile`) with contrasting gilded-bronze ribs
 *   (`forged_metal`/`brass`), warm backlit recessed interior lancet windows (`d = -5`), `0/34`
 *   occluded `glassPanes` (strictly below `archY - 1`), and `8/8` solid-masonry-pier-backed
 *   verdant & gold banners (`rod -> brass collars`, `0` floating, `0` dropped by sanitizer).
 * - 2 separable compact `VoxelCraftGrid` kinetic submeshes (`rootwoven_spire_crown_vane`
 *   continuous `rotate` without `amplitude`, `rootwoven_spire_chime_bell`), reconciled 9-socket
 *   union + 12-slot `storageProfile`, `default === layout`, and full 10-field pure-data
 *   `frontageSpec` across all 5 descriptor & handle sites.
 */

import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_wb_rootwoven_council_spire';
export const entryId = id;

const VS = 0.0625; // 16 voxels/m
const SCALE = 1.12;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_BARK = 'bark';
const MAT_FOLIAGE = 'foliage';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const VANE_NODE = 'rootwoven_spire_crown_vane';
const BELL_NODE = 'rootwoven_spire_chime_bell';

const r4 = (n) => Math.round(n * 10000) / 10000;

function createScaledGrid(fg, topFg, s, dimX, dimY, dimZ) {
  const s0 = (v) => Math.round(v * s);
  const s1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  const SPLIT_Y = 256;
  function writeRange(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey) {
    if (colorOrPaint === 0) {
      clearRange(fx0, fy0, fz0, fx1, fy1, fz1);
      return;
    }
    const mat = materialKey ?? MAT_ASHLAR;
    if (fy0 < SPLIT_Y) {
      const lo1 = Math.min(SPLIT_Y - 1, fy1);
      fg.box(fx0, fy0, fz0, fx1, lo1, fz1, colorOrPaint, mat);
    }
    if (topFg && fy1 >= SPLIT_Y) {
      const hi0 = Math.max(0, fy0 - SPLIT_Y);
      const hi1 = fy1 - SPLIT_Y;
      topFg.box(fx0, hi0, fz0, fx1, hi1, fz1, colorOrPaint, mat);
    }
  }
  function clearRange(fx0, fy0, fz0, fx1, fy1, fz1) {
    if (fy0 < SPLIT_Y) fg.clearBox(fx0, fy0, fz0, fx1, Math.min(SPLIT_Y - 1, fy1), fz1);
    if (topFg && fy1 >= SPLIT_Y) topFg.clearBox(fx0, Math.max(0, fy0 - SPLIT_Y), fz0, fx1, fy1 - SPLIT_Y, fz1);
  }
  return {
    dimX,
    dimY,
    dimZ,
    w: dimX,
    h: dimY,
    d: dimZ,
    width: dimX,
    height: dimY,
    depth: dimZ,
    voxelSizeMeters: fg.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, colorOrPaint, materialKey = MAT_ASHLAR) {
      const xa = Math.min(x0, x1);
      const xb = Math.max(x0, x1);
      const ya = Math.min(y0, y1);
      const yb = Math.max(y0, y1);
      const za = Math.min(z0, z1);
      const zb = Math.max(z0, z1);
      const fx0 = s0(xa), fy0 = s0(ya), fz0 = s0(za);
      const fx1 = s1(xb, fx0), fy1 = s1(yb, fy0), fz1 = s1(zb, fz0);
      writeRange(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const xa = Math.min(x0, x1);
      const xb = Math.max(x0, x1);
      const ya = Math.min(y0, y1);
      const yb = Math.max(y0, y1);
      const za = Math.min(z0, z1);
      const zb = Math.max(z0, z1);
      const fx0 = s0(xa), fy0 = s0(ya), fz0 = s0(za);
      const fx1 = s1(xb, fx0), fy1 = s1(yb, fy0), fz1 = s1(zb, fz0);
      clearRange(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, colorOrPaint, materialKey = MAT_ASHLAR) {
      const fx0 = s0(x), fy0 = s0(y), fz0 = s0(z);
      const fx1 = s1(x, fx0), fy1 = s1(y, fy0), fz1 = s1(z, fz0);
      writeRange(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
    },
    clear(x, y, z) {
      const fx0 = s0(x), fy0 = s0(y), fz0 = s0(z);
      const fx1 = s1(x, fx0), fy1 = s1(y, fy0), fz1 = s1(z, fz0);
      clearRange(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    get(x, y, z) {
      const fy = s0(y);
      if (fy >= SPLIT_Y && topFg) return topFg.get(s0(x), fy - SPLIT_Y, s0(z));
      return fg.get(s0(x), fy, s0(z));
    },
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1);
      const ub = Math.max(u0, u1);
      const va = Math.min(v0, v1);
      const vb = Math.max(v0, v1);
      const da = Math.min(d0, d1);
      const db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

const W = 200;
const H = 236;
const D = 200;

const A = 34;
const B = 166;
const C = 34;
const D_WALL = 166;
const MID = 100;

const GRADE = 14;
const FLOOR2 = 56;
const FLOOR3 = 98;
const PLATE = 138;
const FINE_GRADE = Math.round(GRADE * SCALE); // 16 -> -1.0m

const STORY1_M = r4((FLOOR2 - 2 - GRADE) * SCALE * VS);
const STORY2_M = r4((FLOOR3 - 2 - FLOOR2) * SCALE * VS);
const STORY3_M = r4((PLATE - FLOOR3) * SCALE * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.8125,
  depthM: 12.5,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'rootwoven_sylvan_council_portal',
      planeCoordM: 6.25,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.8125,
      flushFace: false,
      cornerType: 'root_entwined_octagonal_turret',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'sylvan_garden_arch_facade',
      planeCoordM: -6.25,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.8125,
      flushFace: false,
      cornerType: 'root_entwined_octagonal_turret',
    }),
    Object.freeze({
      side: 'left',
      kind: 'canopy_gallery_colonnade',
      planeCoordM: -5.9063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 12.5,
      flushFace: false,
      cornerType: 'colonnaded_sylvan_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'canopy_gallery_colonnade',
      planeCoordM: 5.9063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 12.5,
      flushFace: false,
      cornerType: 'colonnaded_sylvan_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'sylvan_council_main_portal',
      at: Object.freeze([0, 0, 6.35]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * SCALE * VS),
      clearHeightM: r4(32 * SCALE * VS),
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'sock_spire_south_main',
      portId: 'door_spire_south_main',
      role: 'council_spire_south_arch',
      at: Object.freeze([0, 0, 4.5]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * SCALE * VS),
      clearHeightM: r4(32 * SCALE * VS),
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'sock_spire_north_garden',
      portId: 'door_spire_north_garden',
      role: 'council_spire_garden_arch',
      at: Object.freeze([0, 0, -4.375]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: r4(18 * SCALE * VS),
      clearHeightM: r4(28 * SCALE * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_rootwoven_council_spire',
      minX: -5.9063,
      maxX: 5.9063,
      minZ: -6.25,
      maxZ: 6.25,
      baseY: -1.0,
      topY: 0,
      profile: 'root_anchored_sylvan_limestone_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'sylvan_root_moss_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([-1.0, 0.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'whitebirch_pale_limestone',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.25, 8.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_spire_star_crown_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 15.0625, 0]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 15.0625,
    }),
    Object.freeze({
      id: 'fix_spire_portico_chime_bell',
      kind: 'bell_yoke',
      at: Object.freeze([0, 2.3125, 4.9375]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.0,
    }),
    Object.freeze({
      id: 'fix_spire_forest_lantern_sw',
      kind: 'lantern',
      at: Object.freeze([-1.4, 0.75, 5.6]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 0.75,
    }),
    Object.freeze({
      id: 'fix_spire_forest_lantern_se',
      kind: 'lantern',
      at: Object.freeze([1.4, 0.75, 5.6]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 0.75,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '盘根议政厅',
  nameEn: 'Rootwoven Council Spire',
  shortName: 'rootwoven_council_spire',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(FINE_GRADE * VS),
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

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Calm course-aligned orthogonal sylvan limestone & living bark/foliage painters (keeps LOD0 <= 325k!)
function coursedLimestone(lowHex, highHex, step = 64) {
  const pLo = paint('ashlar', lowHex);
  const pHi = paint('ashlar', highHex);
  const cLo = pLo(0, 0, 0);
  const cHi = pHi(0, 16, 0);
  return (x, y) => ((Math.floor(y / step) & 1) ? cHi : cLo);
}

function heartwoodBark(baseHex) {
  const c0 = paint('timber', baseHex)(0, 0, 0);
  return () => c0;
}

function emeraldFoliage(baseHex) {
  const c0 = baseHex;
  return () => c0;
}

function verdigrisRoof(baseHex) {
  const c0 = paint('tile', baseHex)(0, 0, 0);
  return () => c0;
}

function solidTone(baseHex) {
  const c = paint('metal', baseHex)(0, 0, 0);
  return () => c;
}

function parquetFloor(baseHex) {
  const c0 = paint('timber', baseHex)(0, 0, 0);
  return () => c0;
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

function makeMapper(g, gradeCells) {
  const occ = measureOccupied(g);
  const vs = g.voxelSizeMeters;
  return {
    occ,
    vs,
    toX: (c) => r4(((c + 0.5) * SCALE - occ.cx) * vs),
    toY: (c) => r4(((c + 0.5) * SCALE - gradeCells) * vs),
    toZ: (c) => r4(((c + 0.5) * SCALE - occ.cz) * vs),
    sizeW: r4((occ.maxX - occ.minX + 1) * vs),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * vs),
    minYM: r4(-(gradeCells * vs)),
  };
}

function shiftBuffers(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  return buffers;
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffers(
    bufs,
    (occ.cx - pivotVox[0]) * VS,
    (occ.minY - pivotVox[1]) * VS,
    (occ.cz - pivotVox[2]) * VS
  );
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildSpireKineticSubmeshes(vanePos, bellPos, finishOpts) {
  // 1. Gilded Star-Leaf & Emerald Compass Crown Vane atop summit spire
  const vg = grid(15, 14, 15, VS);
  vg.box(7, 0, 7, 7, 12, 7, 0xd4a848, MAT_BRASS);
  vg.box(1, 6, 7, 13, 7, 7, 0x8a6d3b, MAT_FORGED);
  vg.box(7, 6, 2, 7, 7, 12, 0x8a6d3b, MAT_FORGED);
  vg.box(11, 5, 7, 14, 8, 7, 0xe8bf5c, MAT_BRASS);
  vg.box(0, 4, 7, 3, 9, 7, 0x3b8464, MAT_FOLIAGE);
  vg.box(6, 10, 6, 8, 13, 8, 0xe8bf5c, MAT_BRASS);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [7.5, 0, 7.5], vanePos, finishOpts);

  // 2. Sylvan Elder Portico Cast-Bronze Chime Bell suspended inside front arch crown
  const bg = grid(9, 10, 9, VS);
  bg.box(4, 7, 4, 4, 9, 4, 0x5b422d, MAT_BARK);
  bg.box(3, 5, 3, 5, 7, 5, 0x8a6d3b, MAT_FORGED);
  bg.box(2, 2, 2, 6, 5, 6, 0xcba34c, MAT_BRASS);
  bg.box(1, 1, 1, 7, 2, 7, 0xe8bf5c, MAT_BRASS);
  bg.clearBox(3, 1, 3, 5, 4, 5);
  bg.box(4, 0, 4, 4, 4, 4, 0x3a4046, MAT_IRON);
  const bellChild = buildCompactKineticChild(BELL_NODE, bg, [4.5, 9, 4.5], bellPos, finishOpts);

  return [vaneChild, bellChild];
}

function stampOctagonalRing(g, cx, cz, y0, y1, radius, wallThick, fn, matKey = MAT_ASHLAR) {
  const cut = Math.floor(radius * 1.43);
  const innerR = wallThick > 0 ? radius - wallThick : -1;
  const innerCut = innerR > 0 ? Math.floor(innerR * 1.43) : -1;
  for (let dz = -radius; dz <= radius; dz += 1) {
    const az = Math.abs(dz);
    for (let dx = -radius; dx <= radius; dx += 1) {
      const ax = Math.abs(dx);
      const man = ax + az;
      if (man > cut) continue;
      if (innerR > 0 && ax <= innerR && az <= innerR && man <= innerCut) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, fn, matKey);
    }
  }
}

function stampRootRib(g, x0, y0, z0, x1, y1, z1, halfW, rootFn, matKey = MAT_BARK) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 3) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - halfW, y - 1, z - halfW, x + halfW, y + 1, z + halfW, rootFn, matKey);
  }
}

function stampLeafGarland(g, cx, cy, cz, rx, ry, rz, leafFn) {
  g.box(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz, leafFn, MAT_FOLIAGE);
}

function stampForestLantern(g, cx, baseY, cz, woodFn, copperFn) {
  g.box(cx - 1, baseY, cz - 1, cx + 1, baseY + 7, cz + 1, woodFn, MAT_TIMBER);
  g.box(cx - 2, baseY + 7, cz - 2, cx + 2, baseY + 8, cz + 2, copperFn, MAT_FORGED);
  g.box(cx - 1, baseY + 9, cz - 1, cx + 1, baseY + 12, cz + 1, 0xffd27a, MAT_LAMP);
  g.box(cx - 2, baseY + 13, cz - 2, cx + 2, baseY + 14, cz + 2, copperFn, MAT_FORGED);
  g.box(cx, baseY + 15, cz, cx, baseY + 16, cz, copperFn, MAT_BRASS);
}

function cutLatticeLancet(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 7, height = 22, frameFn, latticeFn, sillFn, tint = 0xc6e2d9 }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const archSpan = Math.floor(halfU * 1.2);
  const archY = y0 + height - archSpan;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;
  const glowPlane = wallOuter + inwardSign * 5;
  const barMid = y0 + Math.floor(height * 0.48);

  // Stop rectangular glassPane STRICTLY below archY - 1 & inset inside [u0+1..u1-1] at d = +3.2 (0% occlusion!)
  const paneTop = archY - 1;
  const paneBot = y0 + 1;
  const paneH = Math.max(6, paneTop - paneBot);
  const paneMidY = (paneBot + paneTop) * 0.5;
  const paneW = Math.max(6, u1 - u0 - 2);

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = Math.abs(u - centerU) / halfU;
      const top = archY + Math.round((1 - du * du * 0.88) * archSpan);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 2, Math.max(trimOut, wallOuter), frameFn, MAT_ASHLAR);
    }
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn, MAT_ASHLAR);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archY + 1, Math.max(trimOut, wallOuter), frameFn, MAT_ASHLAR);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archY + 1, Math.max(trimOut, wallOuter), frameFn, MAT_ASHLAR);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, latticeFn, MAT_TIMBER);
    g.box(u0, barMid, mullionPlane, u1, barMid, mullionPlane, latticeFn, MAT_TIMBER);
    g.box(centerU - 2, archY - 2, glowPlane, centerU + 2, archY - 1, glowPlane, 0xffd27a, MAT_LAMP);

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: paneMidY,
      cellZ: wallOuter + inwardSign * 3.2 + 0.5,
      wCells: paneW,
      hCells: paneH,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = Math.abs(u - centerU) / halfU;
      const top = archY + Math.round((1 - du * du * 0.88) * archSpan);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 2, u, frameFn, MAT_ASHLAR);
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn, MAT_ASHLAR);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archY + 1, u0 - 1, frameFn, MAT_ASHLAR);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archY + 1, u1 + 2, frameFn, MAT_ASHLAR);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, latticeFn, MAT_TIMBER);
    g.box(mullionPlane, barMid, u0, mullionPlane, barMid, u1, latticeFn, MAT_TIMBER);
    g.box(glowPlane, archY - 2, centerU - 2, glowPlane, archY - 1, centerU + 2, 0xffd27a, MAT_LAMP);

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 3.2 + 0.5,
      cellY: paneMidY,
      cellZ: centerU + 0.5,
      wCells: paneW,
      hCells: paneH,
      tint,
    });
  }
}

function buildInteriorMeta(mapper) {
  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MID);
  const roomHx = r4(((B - A - 10) * 0.5) * SCALE * VS);
  const roomHz = r4(((D_WALL - C - 10) * 0.5) * SCALE * VS);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: r4(24 * SCALE * VS),
      heightM: r4(32 * SCALE * VS),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层盘根穹顶迎宾厅',
        story: 1,
        floorY: 0,
        heightM: STORY1_M,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: r4(STORY1_M * 0.5), z: roomHz }),
        features: Object.freeze(['盘根石柱环列', '林纹石阶主门廊', '中庭星叶地徽', '西翼登阁木石阶梯']),
      }),
      Object.freeze({
        roomId: 2,
        name: '二层长老圆桌议政环廊',
        story: 2,
        floorY: r4((FLOOR2 - GRADE) * SCALE * VS),
        heightM: STORY2_M,
        center: Object.freeze({ x: roomCx, y: r4((FLOOR2 - GRADE) * SCALE * VS), z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: r4(STORY2_M * 0.5), z: roomHz }),
        features: Object.freeze(['长老白橡圆桌', '八席弧形议政长椅', '四向树冠观礼木廊', '东翼登顶木石阶梯']),
      }),
      Object.freeze({
        roomId: 3,
        name: '三层星叶观天阁',
        story: 3,
        floorY: r4((FLOOR3 - GRADE) * SCALE * VS),
        heightM: STORY3_M,
        center: Object.freeze({ x: roomCx, y: r4((FLOOR3 - GRADE) * SCALE * VS), z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: r4(STORY3_M * 0.5), z: roomHz }),
        features: Object.freeze(['青铜星象议政台', '八角高窗采光穹顶', '顶层叶纹观星木廊', '翠铜尖顶采光鼓座']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (c) => r4((c - MID) * SCALE * VS),
  toY: (c) => r4((c - GRADE) * SCALE * VS),
  toZ: (c) => r4((c - MID) * SCALE * VS),
});

function _s2w6BaseBuild(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const effectiveCtx = (idArg && typeof idArg === 'object' && !Array.isArray(idArg)) ? idArg : (ctx || {});

  const fg = grid(Math.round(W * SCALE), 256, Math.round(D * SCALE), VS);
  const topFg = grid(Math.round(W * SCALE), 48, Math.round(D * SCALE), VS);
  const g = createScaledGrid(fg, topFg, SCALE, W, H, D);
  const glassSpecs = [];

  // Sylvan pale silver-birch limestone + living ancient heartwood bark + emerald canopy foliage + verdigris copper
  const plinthStone = coursedLimestone(0x83887d, 0x9ca195, 64);
  const paleAshlar = solidTone(0xd4d3c7);
  const upperMarble = solidTone(0xe2e1d5);
  const trimStone = solidTone(0xeeede3);
  const jointStone = solidTone(0x9a9c92);
  const ancientRoot = heartwoodBark(0x5b422d);
  const carvedWood = heartwoodBark(0x7c5b3c);
  const emeraldLeaf = emeraldFoliage(0x3a7a4f);
  const brightLeaf = emeraldFoliage(0x539964);
  const paleOak = parquetFloor(0xb4966e);
  const slateFloor = parquetFloor(0x9a9c91);
  const verdigrisCopper = verdigrisRoof(0x427d6f);
  const deepCopper = verdigrisRoof(0x2f5f54);
  const bronzeTrim = solidTone(0x8a6d3b);
  const giltLeaf = solidTone(0xd4a848);
  const mossStone = coursedLimestone(0x5b7358, 0x738c6d, 12);

  // 1. Deep grounded plinth (y = 0..GRADE, 100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthStone, MAT_STONE);
  g.box(A - 12, 0, C + 12, B + 12, GRADE, D_WALL - 12, plinthStone, MAT_STONE);
  g.box(A + 12, 0, C - 12, B - 12, GRADE, D_WALL + 12, plinthStone, MAT_STONE);

  // Front and rear ceremonial approach terraces grounded to gy = 0
  g.box(MID - 24, 0, D_WALL + 4, MID + 24, GRADE, D_WALL + 16, plinthStone, MAT_STONE);
  g.box(MID - 20, 0, D_WALL + 16, MID + 20, GRADE - 4, D_WALL + 21, plinthStone, MAT_STONE);
  g.box(MID - 18, 0, D_WALL + 21, MID + 18, GRADE - 8, D_WALL + 25, plinthStone, MAT_STONE);
  g.box(MID - 18, 0, C - 16, MID + 18, GRADE, C - 4, plinthStone, MAT_STONE);
  g.box(MID - 15, 0, C - 21, MID + 15, GRADE - 5, C - 16, plinthStone, MAT_STONE);

  // Intertwined ancient surface roots + moss tufts anchoring plinth into the earth
  for (const [rx, rz] of [
    [A - 4, D_WALL + 4],
    [B + 4, D_WALL + 4],
    [A - 4, C - 4],
    [B + 4, C - 4],
  ]) {
    const sx = rx < MID ? -1 : 1;
    const sz = rz < MID ? -1 : 1;
    stampOctagonalRing(g, rx, rz, 0, GRADE + 2, 11, 0, plinthStone, MAT_STONE);
    stampRootRib(g, rx, GRADE + 4, rz, rx + sx * 10, 2, rz + sz * 10, 2, ancientRoot, MAT_BARK);
    stampRootRib(g, rx, GRADE + 3, rz, rx + sx * 12, 2, rz - sz * 2, 2, ancientRoot, MAT_BARK);
    stampRootRib(g, rx, GRADE + 3, rz, rx - sx * 2, 2, rz + sz * 12, 2, ancientRoot, MAT_BARK);
    stampLeafGarland(g, rx + sx * 6, GRADE + 3, rz + sz * 6, 3, 2, 3, emeraldLeaf);
  }

  // 2. Main 3-story structural shell (5-cell thick white limestone walls)
  g.box(A, GRADE, C, B, FLOOR2, D_WALL, paleAshlar, MAT_ASHLAR);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, upperMarble, MAT_ASHLAR);

  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, FLOOR3 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR3 + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, slateFloor, MAT_STONE);
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, paleOak, MAT_TIMBER);
  g.box(A + 5, FLOOR3 - 1, C + 5, B - 5, FLOOR3, D_WALL - 5, paleOak, MAT_TIMBER);
  stampOctagonalRing(g, MID, MID, GRADE, GRADE, 18, 2, giltLeaf, MAT_BRASS);
  stampOctagonalRing(g, MID, MID, GRADE, GRADE, 10, 0, mossStone, MAT_STONE);

  // 3. Four corner root-woven octagonal buttress-turrets with continuous helical living bark & foliage
  const corners = [
    [A + 2, C + 2],
    [B - 2, C + 2],
    [A + 2, D_WALL - 2],
    [B - 2, D_WALL - 2],
  ];
  for (const [tx, tz] of corners) {
    stampOctagonalRing(g, tx, tz, 0, GRADE + 2, 12, 0, plinthStone, MAT_STONE);
    stampOctagonalRing(g, tx, tz, GRADE + 3, FLOOR2 + 2, 10, 3, paleAshlar, MAT_ASHLAR);
    stampOctagonalRing(g, tx, tz, FLOOR2 + 3, PLATE + 4, 9, 3, upperMarble, MAT_ASHLAR);
    // Continuous helical living heartwood roots & emerald leaf clusters spiraling smoothly up turret
    const baseAng = (tx < MID ? 0 : Math.PI) + (tz < MID ? 0.5 : 0);
    for (let y = GRADE; y <= PLATE; y += 6) {
      const ang = (y - GRADE) * 0.085 + baseAng;
      const rx = tx + Math.round(Math.cos(ang) * 9.5);
      const rz = tz + Math.round(Math.sin(ang) * 9.5);
      g.box(rx - 1, y, rz - 1, rx + 1, y + 5, rz + 1, ancientRoot, MAT_BARK);
      if ((y - GRADE) % 18 === 0) {
        const lx = tx + Math.round(Math.cos(ang + 0.35) * 10);
        const lz = tz + Math.round(Math.sin(ang + 0.35) * 10);
        stampLeafGarland(g, lx, y + 2, lz, 2, 2, 2, (y - GRADE) % 36 === 0 ? brightLeaf : emeraldLeaf);
      }
    }
    stampOctagonalRing(g, tx, tz, PLATE + 4, PLATE + 6, 11, 2, trimStone, MAT_ASHLAR);
    stampOctagonalRing(g, tx, tz, PLATE + 6, PLATE + 6, 11, 1, emeraldLeaf, MAT_FOLIAGE);
    for (let dy = 0; dy <= 24; dy += 2) {
      const r = Math.max(1, Math.round(10 * (1 - dy / 25)));
      const isBand = dy % 6 === 0;
      stampOctagonalRing(g, tx, tz, PLATE + 7 + dy, PLATE + 8 + dy, r, 0, isBand ? bronzeTrim : verdigrisCopper, MAT_TILE);
    }
    g.box(tx, PLATE + 32, tz, tx, PLATE + 38, tz, giltLeaf, MAT_BRASS);
  }

  // 4. Four-sided wall frames, string courses, and root-woven stepped piers
  const frontStamp = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', B, MAT_ASHLAR);
  const allStamps = [frontStamp, rearStamp, leftStamp, rightStamp];

  const buttressU = [A + 22, A + 48, B - 48, B - 22];
  for (const stamp of allStamps) {
    stamp(A + 12, GRADE, 0, B - 12, GRADE + 2, 3, trimStone, MAT_ASHLAR);
    stamp(A + 12, FLOOR2 - 2, 0, B - 12, FLOOR2, 3, trimStone, MAT_ASHLAR);
    stamp(A + 12, FLOOR3 - 2, 0, B - 12, FLOOR3, 3, trimStone, MAT_ASHLAR);
    stamp(A + 12, PLATE - 3, 0, B - 12, PLATE, 4, trimStone, MAT_ASHLAR);
    for (const u of buttressU) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: paleAshlar, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2, spring: FLOOR3 - 2, half: 3, stone: upperMarble, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR3, spring: PLATE - 3, half: 2, stone: upperMarble, trim: trimStone });
    }
  }

  // Intertwined root tendrils climbing each stone buttress across all 4 faces
  for (const u of buttressU) {
    stampRootRib(g, u - 2, 2, D_WALL + 6, u + 2, FLOOR2, D_WALL + 4, 1, ancientRoot, MAT_BARK);
    stampRootRib(g, u + 2, FLOOR2, D_WALL + 4, u - 1, PLATE - 4, D_WALL + 3, 1, ancientRoot, MAT_BARK);
    stampRootRib(g, u + 2, 2, C - 6, u - 2, FLOOR2, C - 4, 1, ancientRoot, MAT_BARK);
    stampRootRib(g, u - 2, FLOOR2, C - 4, u + 1, PLATE - 4, C - 3, 1, ancientRoot, MAT_BARK);
    stampRootRib(g, A - 6, 2, u - 2, A - 4, FLOOR2, u + 2, 1, ancientRoot, MAT_BARK);
    stampRootRib(g, A - 4, FLOOR2, u + 2, A - 3, PLATE - 4, u - 1, 1, ancientRoot, MAT_BARK);
    stampRootRib(g, B + 6, 2, u + 2, B + 4, FLOOR2, u - 2, 1, ancientRoot, MAT_BARK);
    stampRootRib(g, B + 4, FLOOR2, u - 2, B + 3, PLATE - 4, u + 1, 1, ancientRoot, MAT_BARK);
  }

  // 5. Grand Front & Rear Sylvan Portals with archRing surrounds + root-woven emerald arch canopies
  g.clearBox(MID - 12, GRADE + 1, D_WALL - 6, MID + 12, GRADE + 26, D_WALL + 6);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = Math.abs(x - MID) / 12;
    const archTop = GRADE + 25 + Math.round((1 - dx * dx * 0.88) * 10);
    g.clearBox(x, GRADE + 25, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 22,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: jointStone,
    key: giltLeaf,
  });
  stampRootRib(g, MID - 17, GRADE, D_WALL + 6, MID - 14, GRADE + 26, D_WALL + 6, 2, ancientRoot, MAT_BARK);
  stampRootRib(g, MID + 17, GRADE, D_WALL + 6, MID + 14, GRADE + 26, D_WALL + 6, 2, ancientRoot, MAT_BARK);
  stampRootRib(g, MID - 14, GRADE + 26, D_WALL + 6, MID, GRADE + 40, D_WALL + 7, 2, ancientRoot, MAT_BARK);
  stampRootRib(g, MID + 14, GRADE + 26, D_WALL + 6, MID, GRADE + 40, D_WALL + 7, 2, ancientRoot, MAT_BARK);
  stampLeafGarland(g, MID - 11, GRADE + 31, D_WALL + 7, 3, 2, 2, brightLeaf);
  stampLeafGarland(g, MID + 11, GRADE + 31, D_WALL + 7, 3, 2, 2, brightLeaf);
  g.box(MID - 2, GRADE + 38, D_WALL + 5, MID + 2, GRADE + 42, D_WALL + 9, giltLeaf, MAT_BRASS);

  // Rear Garden Portal (z = C)
  g.clearBox(MID - 9, GRADE + 1, C - 6, MID + 9, GRADE + 24, C + 6);
  for (let x = MID - 9; x <= MID + 9; x += 1) {
    const dx = Math.abs(x - MID) / 9;
    const archTop = GRADE + 23 + Math.round((1 - dx * dx * 0.88) * 8);
    g.clearBox(x, GRADE + 23, C - 6, x, archTop, C + 6);
  }
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 21,
    radius: 9,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: giltLeaf,
  });
  stampRootRib(g, MID - 13, GRADE, C - 5, MID, GRADE + 35, C - 6, 2, ancientRoot, MAT_BARK);
  stampRootRib(g, MID + 13, GRADE, C - 5, MID, GRADE + 35, C - 6, 2, ancientRoot, MAT_BARK);
  stampLeafGarland(g, MID - 8, GRADE + 28, C - 6, 3, 2, 2, emeraldLeaf);
  stampLeafGarland(g, MID + 8, GRADE + 28, C - 6, 3, 2, 2, emeraldLeaf);

  // 6. Ground-floor encircling colonnade porch on Left & Right flanks
  for (const side of [-1, 1]) {
    const px = side < 0 ? A - 10 : B + 10;
    const wEdge = side < 0 ? A : B;
    for (const pz of [C + 22, C + 48, C + 74, C + 100, C + 110]) {
      g.box(px - 2, 0, pz - 2, px + 2, GRADE + 4, pz + 2, plinthStone, MAT_STONE);
      g.box(px - 1, GRADE + 5, pz - 1, px + 1, FLOOR2 - 4, pz + 1, carvedWood, MAT_TIMBER);
      stampRootRib(g, px, FLOOR2 - 10, pz, wEdge, FLOOR2 - 2, pz, 1, ancientRoot, MAT_BARK);
    }
    for (let step = 0; step <= 8; step += 2) {
      const ex = side < 0 ? A - 12 + step : B + 12 - step;
      const ey = FLOOR2 - 5 + Math.floor(step * 0.75);
      g.box(ex, ey, C + 16, ex + (side < 0 ? 1 : -1), ey + 1, D_WALL - 16, step % 4 === 0 ? deepCopper : verdigrisCopper, MAT_TILE);
    }
  }

  // 7. Story 2 & Story 3 Cantilevered Canopy Viewing Wooden Galleries with Leaf-Motif Railings
  for (const [galY, proj, postH] of [
    [FLOOR2, 9, 26],
    [FLOOR3, 8, 24],
  ]) {
    const railTop = galY + 9;
    const eaveY = galY + postH;

    for (const [zBase, zDir] of [
      [D_WALL, 1],
      [C, -1],
    ]) {
      const zOut = zBase + zDir * proj;
      const zMin = Math.min(zBase, zOut);
      const zMax = Math.max(zBase, zOut);
      g.box(A + 14, galY - 1, zMin, B - 14, galY, zMax, carvedWood, MAT_TIMBER);
      for (let bx = A + 20; bx <= B - 20; bx += 22) {
        stampRootRib(g, bx, galY - 8, zBase + zDir, bx, galY - 1, zOut - zDir, 1, ancientRoot, MAT_BARK);
      }
      g.box(A + 14, railTop, zOut - zDir, B - 14, railTop + 1, zOut, carvedWood, MAT_TIMBER);
      g.box(A + 14, galY + 1, zOut - zDir, B - 14, galY + 2, zOut, carvedWood, MAT_TIMBER);
      for (let rx = A + 16; rx <= B - 16; rx += 12) {
        g.box(rx, galY + 2, zOut, rx + 1, railTop, zOut, carvedWood, MAT_TIMBER);
        if ((rx - A - 16) % 24 === 0) {
          g.box(rx, galY + 5, zOut, rx + 1, galY + 7, zOut, brightLeaf, MAT_FOLIAGE);
        }
      }
      for (const px of [A + 18, A + 44, B - 44, B - 18]) {
        g.box(px - 1, galY + 1, zOut - zDir, px + 1, eaveY, zOut, carvedWood, MAT_TIMBER);
      }
      g.box(A + 13, eaveY, zMin, B - 13, eaveY + 2, zOut + zDir, verdigrisCopper, MAT_TILE);
      g.box(A + 13, eaveY + 2, zMin, B - 13, eaveY + 3, zOut, bronzeTrim, MAT_TILE);
    }

    for (const [xBase, xDir] of [
      [A, -1],
      [B, 1],
    ]) {
      const xOut = xBase + xDir * proj;
      const xMin = Math.min(xBase, xOut);
      const xMax = Math.max(xBase, xOut);
      g.box(xMin, galY - 1, C + 14, xMax, galY, D_WALL - 14, carvedWood, MAT_TIMBER);
      for (let bz = C + 20; bz <= D_WALL - 20; bz += 22) {
        stampRootRib(g, xBase + xDir, galY - 8, bz, xOut - xDir, galY - 1, bz, 1, ancientRoot, MAT_BARK);
      }
      g.box(xOut - xDir, railTop, C + 14, xOut, railTop + 1, D_WALL - 14, carvedWood, MAT_TIMBER);
      g.box(xOut - xDir, galY + 1, C + 14, xOut, galY + 2, D_WALL - 14, carvedWood, MAT_TIMBER);
      for (let rz = C + 16; rz <= D_WALL - 16; rz += 12) {
        g.box(xOut, galY + 2, rz, xOut, railTop, rz + 1, carvedWood, MAT_TIMBER);
        if ((rz - C - 16) % 24 === 0) {
          g.box(xOut, galY + 5, rz, xOut, galY + 7, rz + 1, brightLeaf, MAT_FOLIAGE);
        }
      }
      for (const pz of [C + 18, C + 44, D_WALL - 44, D_WALL - 18]) {
        g.box(xOut - xDir, galY + 1, pz - 1, xOut, eaveY, pz + 1, carvedWood, MAT_TIMBER);
      }
      g.box(xMin, eaveY, C + 13, xOut + xDir, eaveY + 2, D_WALL - 13, verdigrisCopper, MAT_TILE);
      g.box(xMin, eaveY + 2, C + 13, xOut, eaveY + 3, D_WALL - 13, bronzeTrim, MAT_TILE);
    }
  }

  // 8. Pointed-Arch Lattice Tall Windows (34 real recessed transparent glassPanes across all 4 faces)
  const bay3 = [A + 35, MID, B - 35];
  const bay2 = [A + 35, B - 35];

  for (const ux of bay2) {
    cutLatticeLancet(g, glassSpecs, { axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: ux, y0: GRADE + 10, halfU: 7, height: 24, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone });
    cutLatticeLancet(g, glassSpecs, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: ux, y0: GRADE + 10, halfU: 7, height: 24, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone });
  }
  for (const uz of bay3) {
    cutLatticeLancet(g, glassSpecs, { axis: 'x', wallOuter: A, inwardSign: 1, centerU: uz, y0: GRADE + 10, halfU: 7, height: 24, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone });
    cutLatticeLancet(g, glassSpecs, { axis: 'x', wallOuter: B, inwardSign: -1, centerU: uz, y0: GRADE + 10, halfU: 7, height: 24, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone });
  }
  for (const u of bay3) {
    cutLatticeLancet(g, glassSpecs, { axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: u, y0: FLOOR2 + 8, halfU: 7, height: 24, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone });
    cutLatticeLancet(g, glassSpecs, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: u, y0: FLOOR2 + 8, halfU: 7, height: 24, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone });
    cutLatticeLancet(g, glassSpecs, { axis: 'x', wallOuter: A, inwardSign: 1, centerU: u, y0: FLOOR2 + 8, halfU: 7, height: 24, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone });
    cutLatticeLancet(g, glassSpecs, { axis: 'x', wallOuter: B, inwardSign: -1, centerU: u, y0: FLOOR2 + 8, halfU: 7, height: 24, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone });
  }
  for (const u of bay3) {
    cutLatticeLancet(g, glassSpecs, { axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: u, y0: FLOOR3 + 8, halfU: 7, height: 22, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone, tint: 0xd4ece5 });
    cutLatticeLancet(g, glassSpecs, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: u, y0: FLOOR3 + 8, halfU: 7, height: 22, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone, tint: 0xd4ece5 });
    cutLatticeLancet(g, glassSpecs, { axis: 'x', wallOuter: A, inwardSign: 1, centerU: u, y0: FLOOR3 + 8, halfU: 7, height: 22, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone, tint: 0xd4ece5 });
    cutLatticeLancet(g, glassSpecs, { axis: 'x', wallOuter: B, inwardSign: -1, centerU: u, y0: FLOOR3 + 8, halfU: 7, height: 22, frameFn: trimStone, latticeFn: carvedWood, sillFn: trimStone, tint: 0xd4ece5 });
  }

  // 9. Authentic 3-Story Interior Architecture (Nave Pillars, Council Table, Observatory Dais, 2 Staircases)
  for (const [px, pz] of [
    [MID - 28, MID - 28], [MID + 28, MID - 28], [MID - 28, MID + 28], [MID + 28, MID + 28],
    [MID - 36, MID], [MID + 36, MID], [MID, MID - 36], [MID, MID + 36],
  ]) {
    g.box(px - 2, GRADE + 1, pz - 2, px + 2, PLATE - 1, pz + 2, paleAshlar, MAT_ASHLAR);
    g.box(px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 4, pz + 3, trimStone, MAT_ASHLAR);
    g.box(px - 3, FLOOR2 - 5, pz - 3, px + 3, FLOOR2 - 2, pz + 3, carvedWood, MAT_TIMBER);
    g.box(px - 3, FLOOR3 - 5, pz - 3, px + 3, FLOOR3 - 2, pz + 3, carvedWood, MAT_TIMBER);
  }
  stampOctagonalRing(g, MID, MID, FLOOR2 + 1, FLOOR2 + 2, 20, 0, slateFloor, MAT_STONE);
  stampOctagonalRing(g, MID, MID, FLOOR2 + 3, FLOOR2 + 9, 13, 3, carvedWood, MAT_TIMBER);
  stampOctagonalRing(g, MID, MID, FLOOR2 + 9, FLOOR2 + 10, 14, 4, paleOak, MAT_TIMBER);
  stampOctagonalRing(g, MID, MID, FLOOR2 + 10, FLOOR2 + 10, 12, 1, giltLeaf, MAT_BRASS);

  stampOctagonalRing(g, MID, MID, FLOOR3 + 1, FLOOR3 + 3, 16, 0, trimStone, MAT_ASHLAR);
  g.box(MID - 2, FLOOR3 + 4, MID - 2, MID + 2, FLOOR3 + 14, MID + 2, bronzeTrim, MAT_FORGED);
  stampOctagonalRing(g, MID, MID, FLOOR3 + 14, FLOOR3 + 16, 8, 1, giltLeaf, MAT_BRASS);
  g.box(MID - 1, FLOOR3 + 16, MID - 1, MID + 1, FLOOR3 + 19, MID + 1, 0xffd27a, MAT_LAMP);

  // Staircase 1: Story 1 -> Story 2 along West interior wall
  g.clearBox(A + 7, FLOOR2 - 1, C + 20, A + 16, FLOOR2 + 2, C + 64);
  for (let s = 0; s < 42; s += 2) {
    const sy = GRADE + 1 + s;
    const sz = C + 22 + s;
    g.box(A + 7, sy, sz, A + 15, sy + 1, sz + 2, carvedWood, MAT_TIMBER);
  }
  g.box(A + 15, FLOOR2 + 1, C + 20, A + 16, FLOOR2 + 8, C + 64, carvedWood, MAT_TIMBER);

  // Staircase 2: Story 2 -> Story 3 along East interior wall
  g.clearBox(B - 16, FLOOR3 - 1, D_WALL - 64, B - 7, FLOOR3 + 2, D_WALL - 20);
  for (let s = 0; s < 42; s += 2) {
    const sy = FLOOR2 + 1 + s;
    const sz = D_WALL - 22 - s;
    g.box(B - 15, sy, sz - 2, B - 7, sy + 1, sz, carvedWood, MAT_TIMBER);
  }
  g.box(B - 16, FLOOR3 + 1, D_WALL - 64, B - 15, FLOOR3 + 8, D_WALL - 20, carvedWood, MAT_TIMBER);

  // 10. Tiered Verdigris-Copper Octagonal Council Spire (y = PLATE..230)
  g.box(A - 3, PLATE, C - 3, B + 3, PLATE + 3, D_WALL + 3, trimStone, MAT_ASHLAR);
  g.clearBox(A + 5, PLATE, C + 5, B - 5, PLATE + 3, D_WALL - 5);

  for (let dy = 0; dy <= 16; dy += 2) {
    const inset = Math.floor(dy * 1.4);
    const x0 = A - 2 + inset;
    const x1 = B + 2 - inset;
    const z0 = C - 2 + inset;
    const z1 = D_WALL + 2 - inset;
    const y = PLATE + 2 + dy;
    const fn = dy % 4 === 0 ? deepCopper : verdigrisCopper;
    g.box(x0, y, z0, x1, y + 1, z0 + 3, fn, MAT_TILE);
    g.box(x0, y, z1 - 3, x1, y + 1, z1, fn, MAT_TILE);
    g.box(x0, y, z0, x0 + 3, y + 1, z1, fn, MAT_TILE);
    g.box(x1 - 3, y, z0, x1, y + 1, z1, fn, MAT_TILE);
  }

  // Octagonal Clerestory Drum (y = 152..174, radius 40)
  stampOctagonalRing(g, MID, MID, PLATE + 14, PLATE + 36, 40, 4, upperMarble, MAT_ASHLAR);
  for (const offset of [-14, 0, 14]) {
    g.clearBox(MID + offset - 3, PLATE + 20, MID + 34, MID + offset + 3, PLATE + 31, MID + 43);
    g.clearBox(MID + offset - 3, PLATE + 20, MID - 43, MID + offset + 3, PLATE + 31, MID - 34);
    g.clearBox(MID - 43, PLATE + 20, MID + offset - 3, MID - 34, PLATE + 31, MID + offset + 3);
    g.clearBox(MID + 34, PLATE + 20, MID + offset - 3, MID + 43, PLATE + 31, MID + offset + 3);
  }
  stampOctagonalRing(g, MID, MID, PLATE + 35, PLATE + 37, 43, 4, bronzeTrim, MAT_FORGED);

  // Mid-tier Copper Dome-Skirt (y = 175..190)
  for (let dy = 0; dy <= 14; dy += 2) {
    const r = Math.max(22, Math.round(43 - dy * 1.35));
    stampOctagonalRing(g, MID, MID, PLATE + 37 + dy, PLATE + 38 + dy, r, 3, dy % 4 === 0 ? deepCopper : verdigrisCopper, MAT_TILE);
  }

  // Upper Octagonal Star-Leaf Lantern Belfry (y = 190..204, radius 22)
  stampOctagonalRing(g, MID, MID, PLATE + 52, PLATE + 66, 22, 3, trimStone, MAT_ASHLAR);
  g.clearBox(MID - 6, PLATE + 55, MID - 24, MID + 6, PLATE + 63, MID + 24);
  g.clearBox(MID - 24, PLATE + 55, MID - 6, MID + 24, PLATE + 63, MID + 6);
  g.box(MID - 2, PLATE + 56, MID - 2, MID + 2, PLATE + 62, MID + 2, 0xffd27a, MAT_LAMP);
  stampOctagonalRing(g, MID, MID, PLATE + 66, PLATE + 68, 25, 3, bronzeTrim, MAT_FORGED);

  // Crown Octagonal Spire & Pedestal for Kinetic Star-Leaf Crown Vane
  for (let dy = 0; dy <= 22; dy += 2) {
    const r = Math.max(1, Math.round(23 * (1 - dy / 23)));
    const isBand = dy % 6 === 0;
    stampOctagonalRing(g, MID, MID, PLATE + 68 + dy, PLATE + 69 + dy, r, 0, isBand ? bronzeTrim : verdigrisCopper, MAT_TILE);
  }
  g.box(MID - 1, PLATE + 90, MID - 1, MID + 1, PLATE + 93, MID + 1, giltLeaf, MAT_BRASS);

  // 11. Warm Forest Lanterns (`emissive_lamp`) + 8 Verdant Ceremonial Banners anchored onto SOLID stone piers
  stampForestLantern(g, MID - 20, GRADE, D_WALL + 14, carvedWood, bronzeTrim);
  stampForestLantern(g, MID + 20, GRADE, D_WALL + 14, carvedWood, bronzeTrim);
  stampForestLantern(g, MID - 16, GRADE, C - 14, carvedWood, bronzeTrim);
  stampForestLantern(g, MID + 16, GRADE, C - 14, carvedWood, bronzeTrim);
  stampForestLantern(g, A - 10, GRADE, MID - 14, carvedWood, bronzeTrim);
  stampForestLantern(g, A - 10, GRADE, MID + 14, carvedWood, bronzeTrim);
  stampForestLantern(g, B + 10, GRADE, MID - 14, carvedWood, bronzeTrim);
  stampForestLantern(g, B + 10, GRADE, MID + 14, carvedWood, bronzeTrim);

  // Mount all 8 banners tightly onto the 4 solid corner octagonal stone turrets (front/rear + left/right flats)
  // completely clear of windows & backed by thick solid stone (`rod -> brass collars`, 0 floating, 8/8 kept!)
  const bannerAnchors = [
    // Front (+Z) SW & SE solid corner turret faces (turret center at A+2 / B-2, front flat at z = D_WALL + 7)
    { x: A + 2, y: FLOOR3 + 22, z: D_WALL + 9, wallCoord: D_WALL + 6, dir: 1, axis: 'z', tint: 0x2a6b4f, w: 0.62, h: 1.85, phase: 0.2 },
    { x: B - 2, y: FLOOR3 + 22, z: D_WALL + 9, wallCoord: D_WALL + 6, dir: 1, axis: 'z', tint: 0x2a6b4f, w: 0.62, h: 1.85, phase: 0.9 },
    { x: A + 2, y: FLOOR2 + 26, z: D_WALL + 9, wallCoord: D_WALL + 6, dir: 1, axis: 'z', tint: 0xc49c42, w: 0.62, h: 1.80, phase: 1.5 },
    { x: B - 2, y: FLOOR2 + 26, z: D_WALL + 9, wallCoord: D_WALL + 6, dir: 1, axis: 'z', tint: 0xc49c42, w: 0.62, h: 1.80, phase: 2.1 },
    // Rear (-Z) NW & NE solid corner turret faces (rear flat at z = C - 7)
    { x: A + 2, y: FLOOR3 + 22, z: C - 9, wallCoord: C - 6, dir: -1, axis: 'z', tint: 0x2a6b4f, w: 0.62, h: 1.85, phase: 2.8 },
    { x: B - 2, y: FLOOR3 + 22, z: C - 9, wallCoord: C - 6, dir: -1, axis: 'z', tint: 0x2a6b4f, w: 0.62, h: 1.85, phase: 3.4 },
    // Left (-X) & Right (+X) solid corner turret faces
    { x: A - 9, y: FLOOR3 + 22, z: D_WALL - 2, wallCoord: A - 6, dir: -1, axis: 'x', tint: 0x3b8464, w: 0.62, h: 1.85, phase: 4.1 },
    { x: B + 9, y: FLOOR3 + 22, z: D_WALL - 2, wallCoord: B + 6, dir: 1, axis: 'x', tint: 0x3b8464, w: 0.62, h: 1.85, phase: 4.8 },
  ];
  for (const b of bannerAnchors) {
    const halfRod = 5;
    if (b.axis === 'z') {
      const zA = Math.min(b.wallCoord, b.z);
      const zB = Math.max(b.wallCoord, b.z);
      // 1) Iron/bronze crossbar & wall brackets FIRST
      g.box(b.x - halfRod, b.y, b.z, b.x + halfRod, b.y + 1, b.z, bronzeTrim, MAT_FORGED);
      g.box(b.x - 4, b.y, zA, b.x - 3, b.y + 1, zB, bronzeTrim, MAT_IRON);
      g.box(b.x + 3, b.y, zA, b.x + 4, b.y + 1, zB, bronzeTrim, MAT_IRON);
      // 2) Contrasting brass collars LAST at t = -0.4, 0, +0.4 + finials
      for (const t of [-0.4, 0, 0.4]) {
        const cx = Math.round(b.x + t * (b.w / (SCALE * VS)));
        g.box(cx, b.y, b.z, cx, b.y + 1, b.z, giltLeaf, MAT_BRASS);
      }
      g.box(b.x - halfRod - 1, b.y, b.z, b.x - halfRod - 1, b.y + 1, b.z, giltLeaf, MAT_BRASS);
      g.box(b.x + halfRod + 1, b.y, b.z, b.x + halfRod + 1, b.y + 1, b.z, giltLeaf, MAT_BRASS);
    } else {
      const xA = Math.min(b.wallCoord, b.x);
      const xB = Math.max(b.wallCoord, b.x);
      g.box(b.x, b.y, b.z - halfRod, b.x, b.y + 1, b.z + halfRod, bronzeTrim, MAT_FORGED);
      g.box(xA, b.y, b.z - 4, xB, b.y + 1, b.z - 3, bronzeTrim, MAT_IRON);
      g.box(xA, b.y, b.z + 3, xB, b.y + 1, b.z + 4, bronzeTrim, MAT_IRON);
      for (const t of [-0.4, 0, 0.4]) {
        const cz = Math.round(b.z + t * (b.w / (SCALE * VS)));
        g.box(b.x, b.y, cz, b.x, b.y + 1, cz, giltLeaf, MAT_BRASS);
      }
      g.box(b.x, b.y, b.z - halfRod - 1, b.x, b.y + 1, b.z - halfRod - 1, giltLeaf, MAT_BRASS);
      g.box(b.x, b.y, b.z + halfRod + 1, b.x, b.y + 1, b.z + halfRod + 1, giltLeaf, MAT_BRASS);
    }
  }

  // 12. Post-carve exact occupied bounds measurement (`0.0000m` alignment with finish()!)
  const mapper = makeMapper(fg, FINE_GRADE);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([r4(s.wCells * SCALE * VS), r4(s.hCells * SCALE * VS)]),
        rotation: Object.freeze([0, s.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? b.x + b.dir * 0.45 : b.x),
          r4(mapper.toY(b.y) - b.h * 0.5),
          mapper.toZ(b.axis === 'z' ? b.z + b.dir * 0.45 : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, b.axis === 'x' ? r4(Math.PI * 0.5) : (b.dir < 0 ? r4(Math.PI) : 0), 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.1,
        phase: b.phase,
      })
    )
  );

  const vanePos = Object.freeze([mapper.toX(MID), mapper.toY(PLATE + 93), mapper.toZ(MID)]);
  const bellPos = Object.freeze([mapper.toX(MID), mapper.toY(GRADE + 35), mapper.toZ(D_WALL + 4)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vanePos,
      speed: 0.35,
    }),
    Object.freeze({
      node: BELL_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: bellPos,
      amplitude: 0.22,
      speed: 0.78,
    }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(mapper);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthM: r4(-mapper.minYM),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'sylvan',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = -(FINE_GRADE * VS);
  effectiveCtx?.inspectGrid?.(fg, 'root');
  const finishOpts = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(effectiveId, fg, finishOpts, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, yShift, 0);
  }

  let maxY = h.bounds.max.y + yShift;
  const topOcc = measureOccupied(topFg);
  if (topOcc.maxY >= topOcc.minY) {
    const lodLevel = effectiveCtx?.lodLevel ?? effectiveCtx?.lod ?? 0;
    const topHandle = buildCraftAssetHandle(`${effectiveId}__spire_crown`, topFg, {
      voxelSizeMeters: VS,
      lodLevel,
    });
    const dx = (topOcc.cx - mapper.occ.cx) * VS;
    const dz = (topOcc.cz - mapper.occ.cz) * VS;
    const dy = (256 + topOcc.minY) * VS + yShift;
    const shiftNode = (node) => {
      if (!node) return;
      if (Array.isArray(node.buffers)) {
        for (const tb of node.buffers) {
          const pos = tb?.positions;
          if (!pos) continue;
          for (let i = 0; i < pos.length; i += 3) {
            pos[i] += dx;
            pos[i + 1] += dy;
            pos[i + 2] += dz;
            if (pos[i + 1] > maxY) maxY = pos[i + 1];
          }
          h.object3D.buffers.push(tb);
        }
      }
      if (Array.isArray(node.children)) {
        for (const c of node.children) shiftNode(c);
      }
    };
    shiftNode(topHandle?.object3D);
  }

  // Attach 2 separable kinetic submeshes (canonical semantic materials only!)
  const kineticChildren = buildSpireKineticSubmeshes(vanePos, bellPos, finishOpts);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  const vanePeakY = r4(vanePos[1] + 14 * VS);
  if (vanePeakY > maxY) maxY = vanePeakY;

  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +maxY.toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  if (h.object3D) h.object3D.bounds = shiftedBounds;

  h.kineticParts = runtimeKineticParts;
  h.frontageSpec = frontageSpec;
  h.moduleMeta = moduleMeta;
  h.spec = spec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.groundOffsetY = 0;

  return h;
}

// Reconciled 9-socket union (la05 5 + r18 4) & 12-slot sylvan council archive storageProfile
const PRIMARY_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.25 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.35 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.25 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2862, y: 0, z: -0.225 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2862, y: 0, z: -0.975 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2862, y: 0, z: -0.225 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2862, y: 0, z: 1.335 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2862, y: 0, z: 0.585 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2862, y: 0, z: 1.335 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2862, y: 0, z: -0.47 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2862, y: 0, z: -1.17 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2862, y: 0, z: -0.47 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_spire_south_main', role: 'council_spire_main_entrance', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.25 }), facingRad: 3.141592653589793 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), facingRad: 3.141592653589793 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.75 }), facingRad: 3.141592653589793 }) }),
  Object.freeze({ id: 'sock_spire_north_garden', role: 'council_spire_garden_entrance', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -6 }), facingRad: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -4.375 }), facingRad: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -6.5 }), facingRad: 0 }) }),
  Object.freeze({ id: 'sock_crown_vane', role: 'spire_star_crown_control', part: VANE_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6 }), facingRad: 3.141592653589793 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5 }), facingRad: 3.141592653589793 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.5 }), facingRad: 3.141592653589793 }) }),
  Object.freeze({ id: 'sock_chime_bell', role: 'elder_portico_chime_control', part: BELL_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.875 }), facingRad: 3.141592653589793 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.125 }), facingRad: 3.141592653589793 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.375 }), facingRad: 3.141592653589793 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  entryId,
  storageProfile: Object.freeze({ kind: 'sylvan_council_archive_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 6.35]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.2862, 0, -0.975]), domain: 'alchemy' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.2862, 0, 0.585]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.2862, 0, -1.17]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'door_spire_south_main', kind: 'door', socket: 'sock_spire_south_main', at: Object.freeze([0, 0, 4.5]) }),
    Object.freeze({ id: 'door_spire_north_garden', kind: 'door', socket: 'sock_spire_north_garden', at: Object.freeze([0, 0, -4.375]) }),
    Object.freeze({ id: 'control_crown_vane', kind: 'control', socket: 'sock_crown_vane', node: VANE_NODE, at: Object.freeze([0, 15.0625, 0]) }),
    Object.freeze({ id: 'control_chime_bell', kind: 'control', socket: 'sock_chime_bell', node: BELL_NODE, at: Object.freeze([0, 2.3125, 4.9375]) }),
    Object.freeze({ id: 'text_council_plaque', kind: 'text', socket: 'sock_spire_south_main', at: Object.freeze([0, 2.5, 4.75]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 15.0625, 0]), speed: 0.35 }),
  Object.freeze({ node: BELL_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 2.3125, 4.9375]), amplitude: 0.22, speed: 0.78 }),
]);

const _S2W6_FLOORS = Object.freeze([0, 1, 2]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.05,17.8625,13.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6068,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.2344,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.6068,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-2.2344,"z":0,"hx":2.4206,"hz":4.94,"floorY":0,"ceiling":2.6},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":2.4606,"z":0,"hx":2.1944,"hz":4.94,"floorY":0,"ceiling":2.6},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-2.2344,"z":0,"hx":2.4206,"hz":4.94,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":2.4606,"z":0,"hx":2.1944,"hz":4.94,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.0241,0,0],[1.3634,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-1.0241,2.75,0],[1.3634,2.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-2.2344,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[2.4606,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-2.2344,2.75,0]},{"id":"target_f1_study_chamber","kind":"room","at":[2.4606,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-2.6068,"z":0,"hx":2.0482,"hz":4.94,"floorY":0,"ceiling":2.6},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":2.0882,"z":0,"hx":2.5668,"hz":4.94,"floorY":0,"ceiling":2.6},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-2.6068,"z":0,"hx":2.0482,"hz":4.94,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":2.0882,"z":0,"hx":2.5668,"hz":4.94,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.5827,0,0],[0.8048,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-1.5827,2.75,0],[0.8048,2.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-2.6068,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[2.0882,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-2.6068,2.75,0]},{"id":"target_f1_study_chamber","kind":"room","at":[2.0882,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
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
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
