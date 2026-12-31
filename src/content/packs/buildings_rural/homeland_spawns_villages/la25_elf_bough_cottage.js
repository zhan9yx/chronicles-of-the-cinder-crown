/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_elf_bough_cottage.js
 * Unified Single Gold Version (Batch L2-Arch #23) — Capital & Homeland Elven Cottage:
 * `c6_homeland_elf_bough_cottage` (Elven Living-Bough Cottage / 精灵翠枝林屋).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `brass`, `forged_metal`,
 *   `silk`, `fabric`, `emissive_lamp`).
 * - Orthogonal face-tangent silver-limestone ashlar (`plane: 'xy'|'zy'|'xz'`) plinth and
 *   1F masonry dado clasped by organic living-wood corner trunks & flaring roots (`timber`),
 *   moss crevices (`foliage`), pale silver-birch curved bough framing & arched portal with
 *   gilded keystone, wrap-around 2F floral-vine balconies with quatrefoil balustrades and
 *   trailing woodland ivy & rose blossoms, concave emerald leaf-shingle double-slope roof
 *   with carved bargeboards, gilded ridge crest & twin leaf-spire finials, and 4 arched dormers.
 * - Zero occluded glass panes (`0/23`): outer frames & pointed elven hoods first, deep
 *   aperture clearance (`>= 2` vox past inner wall face & straight through curved roof slopes
 *   on dormers), slender brass mullions flush at outer wall face, `glassPanes` seated cleanly
 *   in empty air at `d = -2.5` with warm golden firefly-lantern interior illumination, and
 *   post-sculpt `measureOccupied(g)` alignment.
 * - Zero floating/dropped/window-blocking cloth (`0/8`, `0.00 vox` pin gap): 8 slender Elven
 *   silk pennants pinned flush (`gy = rodY - banH * 0.5`) to solid-pier brass crossbars with
 *   gilded collars at `t = -0.4, 0, +0.4`, positioned strictly on structural posts clear of
 *   every window and above 2F balcony rails.
 * - Reconciled 10-socket union (`la25 + p3b`), exact `storageProfile.slots = 12` parity,
 *   zero static water voxels, and frozen 10-field pure-data `frontageSpec` on all 5 sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const id = 'c6_homeland_elf_bough_cottage';
export const entryId = id;

const VS = 1 / 16; // 0.0625m (rural & capital street architectural lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const ORIGIN_Y = -(GRADE * VS);
const FLOOR2 = 66; // 2nd-floor study/balcony deck level (52 cells = 3.25m)
const PLATE = 118; // Main leaf-roof eaves plate (52 cells = 3.25m)

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_BRASS = 'brass';
const MAT_FORGED = 'forged_metal';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

// Main 2-story Elven bough cottage envelope
const A = 28;
const B = 132;
const C = 30;
const D = 126;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 78

const GRID_W = 160;
const GRID_H = 172;
const GRID_D = 156;

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = r4((FLOOR2 - GRADE) * VS); // 3.25m
const STORY2_M = r4((PLATE - FLOOR2) * VS); // 3.25m

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 8.125,
  depthM: 8.125,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'living_bough_pointed_arch_terrace_facade',
      planeCoordM: 4.0625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'living_tree_root_trunk',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'floral_balcony_woodland_rear_facade',
      planeCoordM: -4.0625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'living_tree_root_trunk',
    }),
    Object.freeze({
      side: 'left',
      kind: 'cantilevered_vine_gallery_west_flank',
      planeCoordM: -4.0625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'living_tree_root_trunk',
    }),
    Object.freeze({
      side: 'right',
      kind: 'cantilevered_vine_gallery_east_flank',
      planeCoordM: 4.0625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'living_tree_root_trunk',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'door_south_bough_arch',
      portId: 'door_south_bough_arch',
      role: 'elven_living_bough_pointed_arch_door',
      at: Object.freeze([0, 0.125, 2.75]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.375,
      clearHeightM: 2.375,
      thresholdY: 0.125,
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'elven_cottage_legacy_threshold_door',
      at: Object.freeze([0, 0, 3.8813]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.375,
      clearHeightM: 2.375,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_elf_bough_cottage',
      minX: -4.0625,
      maxX: 4.0625,
      minZ: -4.0625,
      maxZ: 4.0625,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'root_clasped_silver_limestone_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'elven_silver_limestone_plinth_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_whitebirch_silver_stone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, 1.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'elven_sage_ivory_plaster_and_birch',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_whitebirch_lime_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([1.25, 6.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_elf_porch_firefly_west',
      kind: 'hanging_leaf_lantern',
      at: Object.freeze([-1.375, 2.25, 3.6875]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.0,
    }),
    Object.freeze({
      id: 'fix_elf_porch_firefly_east',
      kind: 'hanging_leaf_lantern',
      at: Object.freeze([1.375, 2.25, 3.6875]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.0,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([0.1875, 3.3125]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(22 * VS),
    height: r4(38 * VS),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 22,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    r4((B - A - 8) * VS),
    r4((D - C - 8) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'elven_woodland_tea_parlor',
      name: '一层林居起居茶室',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'elven_tea_parlor',
    }),
    Object.freeze({
      id: 'canopy_study_bedroom_loft',
      name: '二层观林书房与卧室',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'elven_study_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '精灵翠枝林屋',
  nameEn: 'Elven Living-Bough Cottage',
  shortName: 'elf_bough_cottage',
  category: 'building',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: r4(ORIGIN_Y),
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

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 6, blockW = 14) {
  const tones = [shiftHex(hex, -14), shiftHex(hex, -5), hex, shiftHex(hex, 11)];
  const mortar = shiftHex(hex, -22);
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 8);
      const rz = Math.floor(z / 8);
      if (x % 8 === 0 || z % 8 === 0) return mortar;
      return tones[((rx * 3 + rz * 5) % 4 + 4) % 4];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (((uShift % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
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

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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

function makeOccupiedMapper(occ) {
  const minYM = -(GRADE * VS);
  return {
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
    minYM: r4(minYM),
    toX: (cx) => r4((cx - occ.cx) * VS),
    toY: (cy) => r4((cy - GRADE) * VS),
    toZ: (cz) => r4((cz - occ.cz) * VS),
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
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: {
          x: r4(buf.bounds.min.x + dx),
          y: r4(buf.bounds.min.y + dy),
          z: r4(buf.bounds.min.z + dz),
        },
        max: {
          x: r4(buf.bounds.max.x + dx),
          y: r4(buf.bounds.max.y + dy),
          z: r4(buf.bounds.max.z + dz),
        },
      };
    }
  }
  return buffers;
}

function addFireflyLantern(g, x, y, z, gold, lamp) {
  g.box(x, y + 3, z, x, y + 6, z, gold, MAT_BRASS);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, gold, MAT_BRASS);
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, lamp, MAT_LAMP);
  g.box(x, y - 1, z, x, y - 1, z, gold, MAT_BRASS);
}

function addCurvedBough(g, x0, y0, z0, dx, dy, dz, steps, boughFn) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const curve = Math.sin(t * Math.PI) * 2.2;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t - curve * 0.45);
    const bz = Math.round(z0 + dz * t);
    g.box(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, boughFn, MAT_TIMBER);
  }
}

/**
 * Zero-Occlusion Elven Pointed-Hood Window Builder (Skill 24 v1.8):
 * Frame first -> clear full cavity >= 4 vox past inner wall face -> brass cross-mullion
 * strictly at outer wall face -> glassPane cleanly seated in empty air at d = -2.5.
 */
function cutWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    frameFn,
    mullionFn,
    clearDepth = 8,
    tint = 0xffe2a8,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zOut = wallOuter - inwardSign * 2;
    const zIn = wallOuter + inwardSign * clearDepth;
    // Outer birch frame, projecting sill & pointed elven leaf-hood lintel
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign * 2, u1 + 2, y0 - 1, wallOuter + inwardSign, frameFn, MAT_TIMBER);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign * 2, u1 + 2, y1 + 3, wallOuter + inwardSign, frameFn, MAT_TIMBER);
    g.box(u0, y1 + 3, wallOuter - inwardSign * 2, u1, y1 + 4, wallOuter + inwardSign, frameFn, MAT_TIMBER);
    g.box(u0 - 2, y0 - 1, wallOuter - inwardSign, u0 - 1, y1 + 1, wallOuter + inwardSign, frameFn, MAT_TIMBER);
    g.box(u1 + 1, y0 - 1, wallOuter - inwardSign, u1 + 2, y1 + 1, wallOuter + inwardSign, frameFn, MAT_TIMBER);
    // Clear full unobstructed cavity through wall (and roof slope on dormers!)
    g.clearBox(u0, y0, Math.min(zOut, zIn), u1, y1, Math.max(zOut, zIn));
    // Slender gilded brass cross-mullion strictly at outer face (wallOuter)
    g.box(centerU, y0, wallOuter, centerU, y1, wallOuter, mullionFn, MAT_BRASS);
    const yMid = Math.floor((y0 + y1) / 2);
    g.box(u0, yMid, wallOuter, u1, yMid, wallOuter, mullionFn, MAT_BRASS);
    // Seat glassPane cleanly in empty air 2.5 vox behind outer face
    const zPane = wallOuter + inwardSign * 2.5;
    glassSpecs.push({
      axis: 'z',
      rotY: inwardSign < 0 ? 0 : Math.PI,
      cellX: centerU + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: zPane + 0.5,
      wCells: halfU * 2 - 1,
      hCells: height - 1,
      tint,
    });
  } else {
    const xOut = wallOuter - inwardSign * 2;
    const xIn = wallOuter + inwardSign * clearDepth;
    g.box(wallOuter - inwardSign * 2, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, frameFn, MAT_TIMBER);
    g.box(wallOuter - inwardSign * 2, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 3, u1 + 2, frameFn, MAT_TIMBER);
    g.box(wallOuter - inwardSign * 2, y1 + 3, u0, wallOuter + inwardSign, y1 + 4, u1, frameFn, MAT_TIMBER);
    g.box(wallOuter - inwardSign, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, frameFn, MAT_TIMBER);
    g.box(wallOuter - inwardSign, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, frameFn, MAT_TIMBER);
    g.clearBox(Math.min(xOut, xIn), y0, u0, Math.max(xOut, xIn), y1, u1);
    g.box(wallOuter, y0, centerU, wallOuter, y1, centerU, mullionFn, MAT_BRASS);
    const yMid = Math.floor((y0 + y1) / 2);
    g.box(wallOuter, yMid, u0, wallOuter, yMid, u1, mullionFn, MAT_BRASS);
    const xPane = wallOuter + inwardSign * 2.5;
    glassSpecs.push({
      axis: 'x',
      rotY: inwardSign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      cellX: xPane + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: centerU + 0.5,
      wCells: halfU * 2 - 1,
      hCells: height - 1,
      tint,
    });
  }
}

function buildElvenBoughCottage(g, pal, glassSpecs, clothSpecs) {
  const {
    silverStoneXY,
    silverStoneZY,
    silverStoneXZ,
    plinthXY,
    plinthZY,
    stoneTrim,
    birchBark,
    boughWood,
    boughDark,
    sagePlaster,
    sageWarm,
    floorTimber,
    leafDark,
    leafLight,
    blossom,
    blossomGold,
    vineGreen,
    mossGreen,
    elvenGold,
    bedSilk,
    lamp,
    warmLamp,
  } = pal;

  // 1. Solid Grounded Root-Clasped Silver-Limestone Plinth & Curved Entry Stair Base (100% solid gy = 0..GRADE+2)
  g.box(A - 3, 0, C - 3, B + 3, GRADE + 1, D + 3, plinthXY, MAT_STONE);
  g.box(A - 3, 0, C - 3, A - 1, GRADE + 1, D + 3, plinthZY, MAT_STONE);
  g.box(B + 1, 0, C - 3, B + 3, GRADE + 1, D + 3, plinthZY, MAT_STONE);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, GRADE + 2, D + 2, silverStoneXZ, MAT_ASHLAR);
  // Subtle damp woodland moss patches along plinth base
  for (let x = A - 3; x <= B + 3; x += 6) {
    g.box(x, GRADE - 2, D + 3, x + 2, GRADE - 1, D + 3, mossGreen, MAT_FOLIAGE);
    g.box(x, GRADE - 2, C - 3, x + 2, GRADE - 1, C - 3, mossGreen, MAT_FOLIAGE);
  }

  // Front entry garden terrace & stepped silver-stone stairs grounded 100% to gy = 0
  g.box(A - 4, 0, D + 2, B + 4, GRADE + 1, D + 14, plinthXY, MAT_STONE);
  g.box(A - 4, GRADE + 1, D + 2, B + 4, GRADE + 1, D + 14, silverStoneXZ, MAT_ASHLAR);
  g.box(MID - 16, 0, D + 15, MID + 16, GRADE, D + 17, silverStoneXY, MAT_ASHLAR);
  g.box(MID - 16, GRADE, D + 15, MID + 16, GRADE, D + 17, stoneTrim, MAT_ASHLAR);
  g.box(MID - 14, 0, D + 18, MID + 14, GRADE - 2, D + 20, silverStoneXY, MAT_ASHLAR);
  g.box(MID - 14, GRADE - 2, D + 18, MID + 14, GRADE - 2, D + 20, stoneTrim, MAT_ASHLAR);
  // Carved silver-stone floral planters & curved birch benches flanking the front garden terrace
  for (const fx of [MID - 22, MID + 22]) {
    g.box(fx - 4, 0, D + 14, fx + 4, GRADE + 6, D + 19, silverStoneXY, MAT_ASHLAR);
    g.box(fx - 5, GRADE + 6, D + 13, fx + 5, GRADE + 7, D + 20, stoneTrim, MAT_ASHLAR);
    g.box(fx - 3, GRADE + 8, D + 15, fx + 3, GRADE + 10, D + 18, vineGreen, MAT_FOLIAGE);
    g.box(fx - 2, GRADE + 11, D + 16, fx, GRADE + 12, D + 17, blossom, MAT_FOLIAGE);
    g.box(fx + 1, GRADE + 11, D + 16, fx + 2, GRADE + 12, D + 17, blossomGold, MAT_FOLIAGE);
  }
  // Carved birch tea-porch benches tucked against 1F front stone dado under the porch
  for (const bx of [A + 18, B - 18]) {
    g.box(bx - 7, GRADE + 2, D + 3, bx + 7, GRADE + 7, D + 8, birchBark, MAT_TIMBER);
    g.box(bx - 8, GRADE + 7, D + 2, bx + 8, GRADE + 8, D + 9, boughWood, MAT_TIMBER);
    g.box(bx - 7, GRADE + 2, D + 3, bx - 5, GRADE + 6, D + 8, boughDark, MAT_TIMBER);
    g.box(bx + 5, GRADE + 2, D + 3, bx + 7, GRADE + 6, D + 8, boughDark, MAT_TIMBER);
  }

  // Four Living-Tree Corner Trunks with Flared Root Buttresses & Climbing Ivy grounded 100% to gy = 0
  for (const cx of [A - 2, B + 2]) {
    for (const cz of [C - 2, D + 2]) {
      const sx = cx < MID ? -1 : 1;
      const sz = cz < MID_Z ? -1 : 1;
      g.box(cx - 4, 0, cz - 4, cx + 4, GRADE + 6, cz + 4, plinthXY, MAT_STONE);
      g.box(cx - 3, GRADE + 4, cz - 3, cx + 3, PLATE + 4, cz + 3, boughWood, MAT_TIMBER);
      // Tapered organic root buttresses clasping the silver-stone plinth
      g.box(cx + sx * 3, 0, cz - 2, cx + sx * 6, GRADE + 10, cz + 2, boughDark, MAT_TIMBER);
      g.box(cx - 2, 0, cz + sz * 3, cx + 2, GRADE + 10, cz + sz * 6, boughDark, MAT_TIMBER);
      // Helical climbing woodland ivy ribbon on outer trunk face
      for (let vy = GRADE + 8; vy <= PLATE - 8; vy += 6) {
        const off = ((vy >> 2) & 1) ? 1 : -1;
        g.box(cx + sx * 3, vy, cz + off, cx + sx * 4, vy + 3, cz + off + 1, vineGreen, MAT_FOLIAGE);
        if (vy % 12 === 0) {
          g.box(cx + sx * 4, vy + 1, cz + off, cx + sx * 4, vy + 2, cz + off + 1, blossom, MAT_FOLIAGE);
        }
      }
    }
  }

  // 2. Main 2-Story Elven Living-Wood & Sage-Ivory Plaster Shell (hollow walkable interior)
  const WT = 4;
  // Ground floor orthogonal silver-limestone ashlar dado (gy = GRADE+2 .. GRADE+20)
  g.box(A, GRADE + 2, C, B, GRADE + 20, C + WT, silverStoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 2, D - WT, B, GRADE + 20, D, silverStoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 2, C, A + WT, GRADE + 20, D, silverStoneZY, MAT_ASHLAR);
  g.box(B - WT, GRADE + 2, C, B, GRADE + 20, D, silverStoneZY, MAT_ASHLAR);
  // Molded stone dado cap
  g.box(A - 1, GRADE + 20, C - 1, B + 1, GRADE + 20, D + 1, stoneTrim, MAT_ASHLAR);
  g.clearBox(A + WT + 1, GRADE + 20, C + WT + 1, B - WT - 1, GRADE + 20, D - WT - 1);

  // Upper sage-ivory lime plaster walls (gy = GRADE+21 .. PLATE)
  g.box(A, GRADE + 21, C, B, PLATE, C + WT, sagePlaster, MAT_PLASTER);
  g.box(A, GRADE + 21, D - WT, B, PLATE, D, sagePlaster, MAT_PLASTER);
  g.box(A, GRADE + 21, C, A + WT, PLATE, D, sagePlaster, MAT_PLASTER);
  g.box(B - WT, GRADE + 21, C, B, PLATE, D, sagePlaster, MAT_PLASTER);

  // Pale silver-birch living-wood ring beams & vertical bough ribs on all 4 facades
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, birchBark, MAT_TIMBER);
  g.clearBox(A + WT + 1, FLOOR2 - 2, C + WT + 1, B - WT - 1, FLOOR2 + 1, D - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, birchBark, MAT_TIMBER);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, GRADE + 21, D - 1, tx + 1, PLATE, D + 1, birchBark, MAT_TIMBER);
    g.box(tx - 1, GRADE + 21, C - 1, tx + 1, PLATE, C + 1, birchBark, MAT_TIMBER);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, GRADE + 21, tz - 1, A + 1, PLATE, tz + 1, birchBark, MAT_TIMBER);
    g.box(B - 1, GRADE + 21, tz - 1, B + 1, PLATE, tz + 1, birchBark, MAT_TIMBER);
  }

  // 3. True 2-Story Walkable Interior (1F Tea Parlor & 1:2 L-Staircase, 2F Canopy Study & Bedroom Loft)
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D - WT, floorTimber, MAT_TIMBER);
  // Stairwell opening along East-North walls (full capsule headroom at LOD 0 & LOD 1)
  g.clearBox(115, FLOOR2 - 2, 35, 127, FLOOR2 + 2, 82);
  g.clearBox(67, FLOOR2 - 2, 35, 114, FLOOR2 + 2, 47);

  const f1Steps = 25;
  const midY = 42;
  const f2Steps = FLOOR2 - midY; // 24
  for (let s = 0; s < f1Steps; s += 1) {
    const sy = 17 + s;
    const sz1 = 97 - s * 2;
    g.box(115, GRADE + 2, sz1 - 1, 127, sy, sz1, birchBark, MAT_TIMBER);
  }
  g.box(115, GRADE + 2, 35, 127, midY, 47, birchBark, MAT_TIMBER);
  for (let s = 0; s < f2Steps; s += 1) {
    const sy = midY + 1 + s;
    const sx1 = 114 - s * 2;
    g.box(sx1 - 1, sy - 2, 35, sx1, sy, 47, birchBark, MAT_TIMBER);
  }

  // 4 Interior slender birch support columns
  for (const px of [A + 28, B - 36]) {
    for (const pz of [C + 26, D - 26]) {
      g.box(px - 2, GRADE + 2, pz - 2, px + 2, FLOOR2 - 2, pz + 2, birchBark, MAT_TIMBER);
    }
  }

  // 1F Woodland Living & Tea Parlor Furnishings + Warm Firefly Hearth & Sconces
  g.box(MID - 10, GRADE + 2, MID_Z - 6, MID + 6, GRADE + 11, MID_Z + 8, birchBark, MAT_TIMBER);
  g.box(MID - 4, GRADE + 12, MID_Z - 2, MID, GRADE + 15, MID_Z + 2, elvenGold, MAT_BRASS);
  // Warm firefly hearth brazier & ceiling sconces for backlit golden window glow
  g.box(A + 12, GRADE + 2, MID_Z - 16, A + 20, GRADE + 10, MID_Z - 8, silverStoneXY, MAT_ASHLAR);
  g.box(A + 14, GRADE + 10, MID_Z - 14, A + 18, GRADE + 14, MID_Z - 10, warmLamp, MAT_LAMP);
  g.box(MID - 3, FLOOR2 - 6, MID_Z - 3, MID + 3, FLOOR2 - 4, MID_Z + 3, warmLamp, MAT_LAMP);
  g.box(MID - 3, PLATE - 6, MID_Z - 3, MID + 3, PLATE - 4, MID_Z + 3, warmLamp, MAT_LAMP);
  // Herbal & scroll shelves + supply chest along west wall
  g.box(A + 6, GRADE + 2, C + 16, A + 13, GRADE + 32, D - 22, boughWood, MAT_TIMBER);
  g.box(A + 8, GRADE + 12, C + 20, A + 12, GRADE + 16, C + 32, vineGreen, MAT_FOLIAGE);
  g.box(A + 8, GRADE + 22, C + 38, A + 12, GRADE + 26, C + 52, blossom, MAT_FOLIAGE);
  g.box(MID + 14, GRADE + 2, C + 10, MID + 28, GRADE + 12, C + 20, boughDark, MAT_TIMBER);
  g.box(MID + 14, GRADE + 11, C + 10, MID + 28, GRADE + 12, C + 20, elvenGold, MAT_BRASS);

  // 2F Canopy-View Study & Bedroom Loft Furnishings
  g.box(A + 8, FLOOR2 + 1, C + 8, A + 24, FLOOR2 + 13, C + 20, birchBark, MAT_TIMBER);
  g.box(A + 12, FLOOR2 + 14, C + 12, A + 20, FLOOR2 + 15, C + 16, sageWarm, MAT_FABRIC);
  g.box(A + 8, FLOOR2 + 1, D - 34, A + 30, FLOOR2 + 9, D - 10, boughWood, MAT_TIMBER);
  g.box(A + 10, FLOOR2 + 10, D - 32, A + 28, FLOOR2 + 12, D - 12, bedSilk, MAT_SILK);

  // 4. Front Facade (South, z = D = 126): Pointed Living-Wood Arch, 2F Floral-Vine Balcony & Firefly Lamps
  const wfFront = typedWallFrame(g, 'front', D, MAT_TIMBER);
  g.clearBox(MID - 11, GRADE + 2, D - 6, MID + 11, GRADE + 40, D + 4);
  archRing(wfFront, {
    center: MID,
    spring: GRADE + 29,
    radius: 11,
    thickness: 4,
    depth: 5,
    stone: birchBark,
    joint: 0x6b5c49,
    key: elvenGold,
  });

  // Grounded front bough-arch porch columns (gy = 0) supporting 2F floral-vine balcony
  for (const px of [A + 2, A + 30, B - 30, B - 2]) {
    g.box(px - 2, 0, D + 11, px + 2, GRADE + 6, D + 14, plinthXY, MAT_STONE);
    g.box(px - 1, GRADE + 6, D + 12, px + 1, PLATE - 3, D + 13, boughWood, MAT_TIMBER);
    addCurvedBough(g, px, FLOOR2 - 10, D + 12, 0, 10, -10, 6, boughWood);
    addCurvedBough(g, px, PLATE - 12, D + 12, 0, 10, -10, 6, boughWood);
  }

  // 2F Projecting Floral-Vine Balcony (z = D+1..D+14)
  g.box(A - 4, FLOOR2 + 1, D + 1, B + 4, FLOOR2 + 4, D + 14, floorTimber, MAT_TIMBER);
  g.box(A - 4, FLOOR2 + 5, D + 12, B + 4, FLOOR2 + 15, D + 13, birchBark, MAT_TIMBER);
  g.box(A - 4, FLOOR2 + 15, D + 11, B + 4, FLOOR2 + 17, D + 14, boughWood, MAT_TIMBER);
  for (let bx = A; bx <= B; bx += 6) {
    g.clearBox(bx, FLOOR2 + 6, D + 12, bx + 2, FLOOR2 + 13, D + 13);
  }
  for (let vx = A + 4; vx <= B - 4; vx += 10) {
    g.box(vx, FLOOR2 + 3, D + 14, vx + 3, FLOOR2 + 14, D + 15, vineGreen, MAT_FOLIAGE);
    g.box(vx + 1, FLOOR2 + 8, D + 15, vx + 2, FLOOR2 + 10, D + 15, (vx % 20 === 0) ? blossomGold : blossom, MAT_FOLIAGE);
  }
  // Overhanging leaf-shingle front balcony canopy
  for (let i = 0; i < 14; i += 2) {
    const by = PLATE + 2 - Math.floor(i * 0.45);
    g.box(A - 5, by, D + 1 + i, B + 5, by + 1, D + 2 + i, (i % 4 === 0) ? leafDark : leafLight, MAT_TILE);
  }

  // Front Windows: 2 (1F) + 3 (2F) -> 5 zero-occlusion glassPanes
  for (const su of [A + 18, B - 18]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 7,
      height: 22,
      frameFn: birchBark,
      mullionFn: elvenGold,
    });
  }
  for (const su of [A + 20, MID, B - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: birchBark,
      mullionFn: elvenGold,
    });
  }
  addFireflyLantern(g, A + 30, GRADE + 34, D + 15, elvenGold, lamp);
  addFireflyLantern(g, B - 30, GRADE + 34, D + 15, elvenGold, lamp);
  addFireflyLantern(g, A + 30, FLOOR2 + 28, D + 15, elvenGold, lamp);
  addFireflyLantern(g, B - 30, FLOOR2 + 28, D + 15, elvenGold, lamp);

  // 5. Rear Facade (North, z = C = 30): Root-Clasped Buttresses, Rear Floral Balcony & Windows
  const wfRear = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  steppedPier(wfRear, { center: A + 28, base: 0, spring: FLOOR2, half: 3, stone: silverStoneXY, trim: stoneTrim });
  steppedPier(wfRear, { center: B - 28, base: 0, spring: FLOOR2, half: 3, stone: silverStoneXY, trim: stoneTrim });

  g.box(A - 2, FLOOR2 + 1, C - 10, B + 2, FLOOR2 + 4, C - 1, floorTimber, MAT_TIMBER);
  g.box(A - 2, FLOOR2 + 5, C - 10, B + 2, FLOOR2 + 15, C - 9, birchBark, MAT_TIMBER);
  g.box(A - 2, FLOOR2 + 15, C - 11, B + 2, FLOOR2 + 16, C - 8, boughWood, MAT_TIMBER);
  for (let bx = A + 2; bx <= B - 2; bx += 6) {
    g.clearBox(bx, FLOOR2 + 6, C - 10, bx + 2, FLOOR2 + 13, C - 9);
  }
  for (const px of [A + 4, A + 28, B - 28, B - 4]) {
    addCurvedBough(g, px, FLOOR2 - 10, C - 1, 0, 10, -9, 6, boughWood);
    g.box(px - 1, FLOOR2 + 5, C - 10, px + 1, PLATE - 3, C - 8, boughWood, MAT_TIMBER);
  }
  for (let i = 0; i < 10; i += 2) {
    const ry = PLATE + 1 - Math.floor(i * 0.45);
    g.box(A - 3, ry, C - 2 - i, B + 3, ry + 1, C - 1 - i, (i % 4 === 0) ? leafDark : leafLight, MAT_TILE);
  }

  for (const su of [A + 14, B - 14]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 6,
      height: 22,
      frameFn: birchBark,
      mullionFn: elvenGold,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: birchBark,
      mullionFn: elvenGold,
    });
  }
  addFireflyLantern(g, MID - 16, FLOOR2 + 28, C - 11, elvenGold, lamp);
  addFireflyLantern(g, MID + 16, FLOOR2 + 28, C - 11, elvenGold, lamp);

  // 6. West & East Facades: Root-Clasped Buttresses, Side Floral Balconies & Curved Bough Brackets
  const sideFaces = [
    { face: 'left', plane: A, outSign: -1, inSign: 1 },
    { face: 'right', plane: B, outSign: 1, inSign: -1 },
  ];
  for (const sf of sideFaces) {
    const wf = typedWallFrame(g, sf.face, sf.plane, MAT_ASHLAR);
    steppedPier(wf, { center: C + 20, base: 0, spring: FLOOR2, half: 3, stone: silverStoneZY, trim: stoneTrim });
    steppedPier(wf, { center: MID_Z, base: 0, spring: FLOOR2, half: 3, stone: silverStoneZY, trim: stoneTrim });
    steppedPier(wf, { center: D - 20, base: 0, spring: FLOOR2, half: 3, stone: silverStoneZY, trim: stoneTrim });

    const b0 = sf.outSign < 0 ? sf.plane - 10 : sf.plane + 1;
    const b1 = sf.outSign < 0 ? sf.plane - 1 : sf.plane + 10;
    const edgeX = sf.outSign < 0 ? sf.plane - 10 : sf.plane + 9;
    g.box(b0, FLOOR2 + 1, C + 8, b1, FLOOR2 + 4, D - 8, floorTimber, MAT_TIMBER);
    g.box(edgeX, FLOOR2 + 5, C + 8, edgeX + 1, FLOOR2 + 15, D - 8, birchBark, MAT_TIMBER);
    g.box(edgeX, FLOOR2 + 15, C + 8, edgeX + 1, FLOOR2 + 16, D - 8, boughWood, MAT_TIMBER);
    for (let bz = C + 12; bz <= D - 12; bz += 6) {
      g.clearBox(edgeX, FLOOR2 + 6, bz, edgeX + 1, FLOOR2 + 13, bz + 2);
    }
    for (const sz of [C + 14, MID_Z, D - 14]) {
      addCurvedBough(g, sf.plane + sf.outSign, FLOOR2 - 10, sz, sf.outSign * 9, 10, 0, 6, boughWood);
      addCurvedBough(g, sf.plane + sf.outSign, PLATE - 12, sz, sf.outSign * 9, 10, 0, 6, boughWood);
      // Solid structural balcony corner/center post connecting balcony deck to eave canopy!
      g.box(edgeX, FLOOR2 + 5, sz - 1, edgeX + 1, PLATE - 3, sz + 1, boughWood, MAT_TIMBER);
      g.box(edgeX + sf.outSign, FLOOR2 + 4, sz - 2, edgeX + sf.outSign, FLOOR2 + 13, sz + 2, vineGreen, MAT_FOLIAGE);
      g.box(edgeX + sf.outSign, FLOOR2 + 8, sz, edgeX + sf.outSign, FLOOR2 + 10, sz + 1, blossom, MAT_FOLIAGE);
    }
    for (let i = 0; i < 10; i += 2) {
      const sy = PLATE + 1 - Math.floor(i * 0.45);
      const ex = sf.plane + sf.outSign * (1 + i);
      g.box(Math.min(ex, ex + sf.outSign), sy, C + 6, Math.max(ex, ex + sf.outSign), sy + 1, D - 6, (i % 4 === 0) ? leafDark : leafLight, MAT_TILE);
    }

    for (const sz of [C + 30, D - 30]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: GRADE + 16,
        halfU: 6,
        height: 22,
        frameFn: birchBark,
        mullionFn: elvenGold,
      });
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: FLOOR2 + 14,
        halfU: 7,
        height: 24,
        frameFn: birchBark,
        mullionFn: elvenGold,
      });
    }
    addFireflyLantern(g, sf.plane + sf.outSign * 11, FLOOR2 + 28, MID_Z, elvenGold, lamp);
  }

  // 7. Curved Leaf-Shingle Double-Slope Arched Roof & 4 Arched Dormers (gy = PLATE..166)
  const roofOverX = 6;
  const roofOverZ = 6;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 54
  const roofRise = 44; // ridge at gy = PLATE + 44 = 162

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const t = i / roofRise;
    const span = Math.max(0, Math.round(maxHalfSpan * Math.pow(1 - t, 1.15)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;
    const colFn = (i % 5 < 2) ? leafLight : leafDark;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), sagePlaster, MAT_PLASTER);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), sagePlaster, MAT_PLASTER);
      if (i % 8 === 0) {
        g.box(A - 2, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D, zMax - 2), birchBark, MAT_TIMBER);
        g.box(B, ry, Math.max(C, zMin + 2), B + 2, ry + 1, Math.min(D, zMax - 2), birchBark, MAT_TIMBER);
      }
    }

    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, colFn, MAT_TILE);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, colFn, MAT_TILE);

    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, birchBark, MAT_TIMBER);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, birchBark, MAT_TIMBER);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, birchBark, MAT_TIMBER);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, birchBark, MAT_TIMBER);
  }
  // Golden-trimmed living-wood ridge & twin leaf-spire finials
  g.box(A - roofOverX - 2, PLATE + roofRise, MID_Z - 2, B + roofOverX + 2, PLATE + roofRise + 2, MID_Z + 2, elvenGold, MAT_BRASS);
  for (let rx = A; rx <= B; rx += 12) {
    g.box(rx - 1, PLATE + roofRise + 3, MID_Z - 1, rx + 1, PLATE + roofRise + 4, MID_Z + 1, elvenGold, MAT_BRASS);
  }
  for (const fx of [A - roofOverX - 1, B + roofOverX + 1]) {
    g.box(fx - 1, PLATE + roofRise + 2, MID_Z - 1, fx + 1, PLATE + roofRise + 8, MID_Z + 1, elvenGold, MAT_BRASS);
  }

  // 2 West & East Gable Attic Windows (clear deep into open attic!)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 8,
    halfU: 6,
    height: 14,
    frameFn: birchBark,
    mullionFn: elvenGold,
    clearDepth: 10,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: PLATE + 8,
    halfU: 6,
    height: 14,
    frameFn: birchBark,
    mullionFn: elvenGold,
    clearDepth: 10,
  });

  // 4 Roof Arched Leaf-Shingle Dormers (2 South + 2 North, clear straight through roof slope!)
  for (const dx of [A + 24, B - 24]) {
    const zS = D - 10;
    g.box(dx - 9, PLATE + 4, zS - 14, dx + 9, PLATE + 20, zS, sagePlaster, MAT_PLASTER);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, leafDark, MAT_TILE);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: birchBark,
      mullionFn: elvenGold,
      clearDepth: 18,
    });
    // Warm attic lamp strictly behind dormer glass cavity
    g.box(dx - 2, PLATE + 13, zS - 10, dx + 2, PLATE + 15, zS - 9, warmLamp, MAT_LAMP);

    const zN = C + 10;
    g.box(dx - 9, PLATE + 4, zN, dx + 9, PLATE + 20, zN + 14, sagePlaster, MAT_PLASTER);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, leafDark, MAT_TILE);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: birchBark,
      mullionFn: elvenGold,
      clearDepth: 18,
    });
    g.box(dx - 2, PLATE + 13, zN + 9, dx + 2, PLATE + 15, zN + 10, warmLamp, MAT_LAMP);
  }

  // 8. Eight Pier-Anchored Elven Silk Pennants (`0` floating, `0` window blocking, `gy = rodY - banH * 0.5`)
  // Mounted strictly on solid balcony structural posts with brass crossbars + collars at t = -0.4, 0, +0.4!
  const rodY = PLATE - 5; // y = 113; well above 2F balcony rail (y = 83) and below eave canopy (y = 118)
  const addPierBanner = (axis, cx, cz, outSign, wVox, hVox, tint, phase) => {
    const hw = Math.floor(wVox * 0.5);
    if (axis === 'z') {
      // Crossbar anchored directly onto structural balcony post
      g.box(cx - hw - 1, rodY, cz, cx + hw + 1, rodY + 1, cz + outSign, boughDark, MAT_TIMBER);
      for (const dt of [-Math.round(wVox * 0.4), 0, Math.round(wVox * 0.4)]) {
        g.box(cx + dt, rodY, cz, cx + dt, rodY + 1, cz + outSign, elvenGold, MAT_BRASS);
      }
      clothSpecs.push({
        gx: cx + 0.5,
        gy: rodY + 0.5 - hVox * 0.5,
        gz: cz + outSign * 1.1 + 0.5,
        rot: [0, outSign > 0 ? 0 : Math.PI, 0],
        size: [r4(wVox * VS), r4(hVox * VS)],
        tint,
        pin: 'top',
        amplitude: 0.08,
        phase,
      });
    } else {
      g.box(cx, rodY, cz - hw - 1, cx + outSign, rodY + 1, cz + hw + 1, boughDark, MAT_TIMBER);
      for (const dt of [-Math.round(wVox * 0.4), 0, Math.round(wVox * 0.4)]) {
        g.box(cx, rodY, cz + dt, cx + outSign, rodY + 1, cz + dt, elvenGold, MAT_BRASS);
      }
      clothSpecs.push({
        gx: cx + outSign * 1.1 + 0.5,
        gy: rodY + 0.5 - hVox * 0.5,
        gz: cz + 0.5,
        rot: [0, outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [r4(wVox * VS), r4(hVox * VS)],
        tint,
        pin: 'top',
        amplitude: 0.08,
        phase,
      });
    }
  };

  // Front 4 solid porch balcony posts (A+2, A+30, B-30, B-2) at z = D + 13
  // Inner pair trimmed to h = 11 vox so they terminate cleanly above the 2F porch firefly lanterns!
  addPierBanner('z', A + 2, D + 13, 1, 8, 16, 0x3b7c54, 0.2);
  addPierBanner('z', A + 30, D + 13, 1, 8, 11, 0xd8c996, 0.9);
  addPierBanner('z', B - 30, D + 13, 1, 8, 11, 0xd8c996, 1.6);
  addPierBanner('z', B - 2, D + 13, 1, 8, 16, 0xc7778a, 2.3);
  // West & East central solid balcony posts at MID_Z = 78 (cleanly between C+30 and D-30 windows!)
  addPierBanner('x', A - 10, MID_Z, -1, 10, 18, 0x3b7c54, 0.7);
  addPierBanner('x', B + 10, MID_Z, 1, 10, 18, 0x3b7c54, 1.9);
  // Rear 2 flanking solid balcony posts at A+28 and B-28 (cleanly between A+14 and B-14 windows!)
  addPierBanner('z', A + 28, C - 10, -1, 10, 18, 0xd4ad4b, 1.1);
  addPierBanner('z', B - 28, C - 10, -1, 10, 18, 0x3b7c54, 2.5);
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID_Z + 0.5);
  const roomHx = r4((B - A - 10) * VS * 0.5);
  const roomHz = r4((D - C - 10) * VS * 0.5);

  const mapWin = (gs) => {
    const halfSpan = Math.max(0.35, r4(gs.wCells * VS * 0.5));
    if (gs.axis === 'x') {
      const sgn = gs.cellX < MID ? -1 : 1;
      return Object.freeze({
        x: r4(roomCx + sgn * Math.max(0.2, roomHx - 0.42)),
        z: mapper.toZ(gs.cellZ),
        hx: 0.42,
        hz: Math.min(halfSpan, r4(roomHz - 0.2)),
      });
    }
    const sgn = gs.cellZ < MID_Z ? -1 : 1;
    return Object.freeze({
      x: mapper.toX(gs.cellX),
      z: r4(roomCz + sgn * Math.max(0.2, roomHz - 0.42)),
      hx: Math.min(halfSpan, r4(roomHx - 0.2)),
      hz: 0.42,
    });
  };

  const floor1Wins = Object.freeze(glassSpecs.filter((w) => w.cellY < FLOOR2).map(mapWin));
  const floor2Wins = Object.freeze(glassSpecs.filter((w) => w.cellY >= FLOOR2 && w.cellY < PLATE).map(mapWin));

  const stairBox = Object.freeze({
    x: mapper.toX(113),
    z: mapper.toZ(62),
    hx: r4(9 * VS),
    hz: r4(24 * VS),
  });

  return Object.freeze({
    mode: 'procedural',
    culture: 'elven_woodland',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'elven_tea_parlor',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: r4(roomCz + Math.max(0.2, roomHz - 0.8)),
            hx: r4(11 * VS),
            hz: 0.8,
          }),
        ]),
        windows: floor1Wins,
        stairs: Object.freeze([stairBox]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'elven_study_loft',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: floor2Wins,
        stairs: Object.freeze([stairBox]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    silverStoneXY: makeOrthoAshlar(0xa4b0a4, 'xy', 6, 14),
    silverStoneZY: makeOrthoAshlar(0xa4b0a4, 'zy', 6, 14),
    silverStoneXZ: makeOrthoAshlar(0x9aa69a, 'xz', 8, 8),
    plinthXY: makeOrthoAshlar(0x697569, 'xy', 6, 14),
    plinthZY: makeOrthoAshlar(0x697569, 'zy', 6, 14),
    stoneTrim: paint('ashlar', 0xc2ccc0),
    birchBark: paint('timber', 0xcabca3),
    boughWood: paint('timber', 0x6c5139),
    boughDark: paint('timber', 0x4f3a27),
    sagePlaster: paint('plaster', 0xe8e4d4),
    sageWarm: paint('plaster', 0xdcd6c2),
    floorTimber: paint('timber', 0x896c4c),
    leafDark: paint('tile', 0x2a6642),
    leafLight: paint('tile', 0x498a58),
    vineGreen: paint('thatch', 0x3a7d4a),
    mossGreen: paint('thatch', 0x4d7346),
    blossom: paint('silk', 0xe69eb2),
    blossomGold: paint('silk', 0xefd06c),
    elvenGold: paint('metal', 0xd8b45c),
    bedSilk: paint('silk', 0x4a7e72),
    lamp: (x, y, z) => (((x + z) & 1) === 0 ? 0xd9ffd4 : 0xbef5b8),
    warmLamp: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xffe49c : 0xf5c468),
  };

  const glassSpecs = [];
  const clothSpecs = [];
  buildElvenBoughCottage(g, pal, glassSpecs, clothSpecs);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const mapper = makeOccupiedMapper(occ);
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

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        rotation: Object.freeze([0, gs.rotY, 0]),
        size: Object.freeze([
          r4(gs.wCells * VS),
          r4(gs.hCells * VS),
        ]),
        tint: gs.tint,
        opacity: 0.36,
      })
    )
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(cp.gx),
          mapper.toY(cp.gy),
          mapper.toZ(cp.gz),
        ]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amplitude,
        phase: cp.phase,
      })
    )
  );

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const extra = {
    facadePlan,
    frontageSpec,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  };

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const handle = finish(resolvedId, g, finishOpts, extra);
  const yShift = ORIGIN_Y;
  if (Array.isArray(handle.object3D?.buffers)) {
    shiftBuffers(handle.object3D.buffers, 0, yShift, 0);
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: r4(handle.bounds.min.y + yShift),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: r4(handle.bounds.max.y + yShift),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  handle.groundOffsetY = 0;
  handle.frontageSpec = frontageSpec;
  handle.moduleMeta = moduleMeta;
  handle.spec = spec;
  handle.paletteAccentHex = shadeColorHex(0x2a6642, 0.96);
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  delete handle.waterFeatures;
  delete handle.waterLayout;
  return handle;
}

const P3B_ELF_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_bough_arch',
    kind: 'door',
    label: '精灵林屋尖拱正门',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 3.625 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 2.75 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 2.0 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
  }),
  Object.freeze({
    id: 'seat_tea_parlor',
    kind: 'seat',
    label: '一层白桦花茶雅座',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0.125, z: 0.25 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0.625, z: -0.375 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0.125, z: 0.4375 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
  }),
  Object.freeze({
    id: 'light_firefly_hearth',
    kind: 'light',
    label: '萤火叶灯与暖茶火盆',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0.125, z: -0.875 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0.75, z: -0.875 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.125, z: -0.875 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
  }),
  Object.freeze({
    id: 'text_canopy_study_desk',
    kind: 'text',
    label: '二层观林书案与林语卷轴',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.625, y: 3.25, z: -1.625 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 4.125, z: -2.25 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 3.25, z: -1.625 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
  }),
  Object.freeze({
    id: 'rest_canopy_bed',
    kind: 'rest',
    label: '二层翠幔白桦寝床',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.25, y: 3.25, z: 1.25 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 3.875, z: 1.375 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 3.25, z: 1.25 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
  }),
  Object.freeze({
    id: 'clue_vine_balcony_view',
    kind: 'clue',
    label: '二层藤蔓观林露台',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.25, z: 3.0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.125, z: 3.5 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.25, z: 2.75 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
  }),
]);

const LEGACY_LA25_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7813 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8813 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7813 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8466, y: 0, z: 0.1453 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8466, y: 0, z: -0.6047 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8466, y: 0, z: 0.1453 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8466, y: 0, z: -0.0256 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.8466, y: 0, z: -0.7256 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8466, y: 0, z: -0.0256 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...P3B_ELF_SOCKETS, ...LEGACY_LA25_SOCKETS]);

export const furnishingMeta = Object.freeze({
  style: 'elven_living_bough_woodland_cottage',
  storageProfile: Object.freeze({ kind: 'elven_herbal_pantry_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door_south_bough_arch', kind: 'door', socket: 'door_south_bough_arch', at: Object.freeze([0, 0.125, 2.75]) }),
    Object.freeze({ id: 'seat_tea_parlor', kind: 'seat', socket: 'seat_tea_parlor', at: Object.freeze([-0.5, 0.625, -0.375]) }),
    Object.freeze({ id: 'light_firefly_hearth', kind: 'light', socket: 'light_firefly_hearth', at: Object.freeze([-2.25, 0.75, -0.875]) }),
    Object.freeze({ id: 'text_canopy_study_desk', kind: 'text', socket: 'text_canopy_study_desk', at: Object.freeze([-2.0, 4.125, -2.25]) }),
    Object.freeze({ id: 'rest_canopy_bed', kind: 'rest', socket: 'rest_canopy_bed', at: Object.freeze([-2.0, 3.875, 1.375]) }),
    Object.freeze({ id: 'clue_vine_balcony_view', kind: 'clue', socket: 'clue_vine_balcony_view', at: Object.freeze([0, 4.125, 3.5]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.8813]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-0.8466, 0, -0.6047]), domain: 'cooking' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([0.8466, 0, -0.7256]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const colliders = Object.freeze([
  Object.freeze({
    id: 'c6_homeland_elf_bough_cottage_col_plinth',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.0, y: -0.875, z: -4.0 }),
      max: Object.freeze({ x: 4.0, y: 0.0, z: 4.0 }),
    }),
  }),
  Object.freeze({
    id: 'c6_homeland_elf_bough_cottage_col_roof',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'curved_canopy_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.0, y: 6.5, z: -4.0 }),
      max: Object.freeze({ x: 4.0, y: 9.8125, z: 4.0 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 6200,
      domainId: 0,
      floorId: 0,
      ownerId: 620,
      bottomY: -0.875,
      topY: 0.1875,
      y: 0.1875,
      minX: -2.9375,
      maxX: 2.9375,
      minZ: -2.9375,
      maxZ: 2.4375,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 6201,
      domainId: 0,
      floorId: 1,
      ownerId: 620,
      bottomY: 3.125,
      topY: 3.3125,
      y: 3.3125,
      minX: -2.9375,
      maxX: 2.9375,
      minZ: -2.9375,
      maxZ: 2.4375,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_bough_approach',
      kind: 'street',
      at: Object.freeze([0, 0.125, 3.625]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'south_porch_apron',
      kind: 'decorative',
      at: Object.freeze([0.5, 0.125, 3.3125]),
    }),
    Object.freeze({
      id: 'tea_parlor_table_top',
      kind: 'decorative',
      at: Object.freeze([-0.125, 0.75, -0.25]),
    }),
    Object.freeze({
      id: 'canopy_loft_bed_top',
      kind: 'decorative',
      at: Object.freeze([-2.0, 4.0625, 1.375]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'west_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.125, 0.25, -2.0]),
            Object.freeze([-3.125, 0.25, 0.0]),
            Object.freeze([-3.125, 0.25, 1.5]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([3.125, 0.25, -2.0]),
            Object.freeze([3.125, 0.25, 1.5]),
          ]),
        }),
        Object.freeze({
          id: 'rear_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-1.5, 0.25, -3.125]),
            Object.freeze([1.5, 0.25, -3.125]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0.1875, 3.3125]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [8.8626, 11.4875, 8.8626], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-1.5, 0.1875, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_to_f1', kind: 'stair', at: [0.5, 0.1875, -0.5], yaw: 0, sizeM: [5.5, 3.25, 5.5], options: ['bough_l_stair'] },
  ],
  variants: [
    {
      id: 'bough_l_stair',
      kind: 'stair',
      widthM: 0.875,
      points: [[1.9375, 0, 1.75], [1.9375, 1.625, -1.9375], [-1.75, 3.125, -1.9375]],
    },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: 0, z: -0.25, hx: 2.9375, hz: 2.75, floorY: 0.1875, ceiling: 3.1 },
        { roomId: 'f1_sleeping_loft', floorId: 1, kind: 'bedroom', x: 0, z: -0.25, hx: 2.9375, hz: 2.75, floorY: 3.3125, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'f0_hearth_hall', to: 'f1_sleeping_loft' },
      ],
      targets: [
        { id: 'target_f0_hearth_hall', kind: 'room', at: [1.875, 0.1875, 1.5] },
        { id: 'target_f0_center_nook', kind: 'room', at: [-1.6875, 0.1875, -0.5625] },
        { id: 'target_f0_north_alcove', kind: 'room', at: [-1.625, 0.1875, -2.25] },
        { id: 'target_f1_sleeping_loft', kind: 'room', at: [0.0, 3.3125, -1.375] },
        { id: 'target_f1_south_bay', kind: 'room', at: [1.125, 3.3125, 1.25] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: 0, z: -0.25, hx: 2.9375, hz: 2.75, floorY: 0.1875, ceiling: 3.1 },
        { roomId: 'f1_sleeping_loft', floorId: 1, kind: 'bedroom', x: 0, z: -0.25, hx: 2.9375, hz: 2.75, floorY: 3.3125, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'f0_hearth_hall', to: 'f1_sleeping_loft' },
      ],
      targets: [
        { id: 'target_f0_hearth_hall', kind: 'room', at: [1.875, 0.1875, 1.5] },
        { id: 'target_f0_center_nook', kind: 'room', at: [-1.6875, 0.1875, -0.5625] },
        { id: 'target_f0_north_alcove', kind: 'room', at: [-1.625, 0.1875, -2.25] },
        { id: 'target_f1_sleeping_loft', kind: 'room', at: [0.0, 3.3125, -1.375] },
        { id: 'target_f1_south_bay', kind: 'room', at: [1.125, 3.3125, 1.25] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(resolved, ctx);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors: _S2W6_FLOORS, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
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
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
});
