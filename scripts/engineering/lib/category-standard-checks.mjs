/**
 * @file scripts/engineering/lib/category-standard-checks.mjs
 * Machine check engine for all 8 frozen WP-AC06 category rule files,
 * AST + 3D anti-clone detection, and 26-connected floating-voxel hygiene.
 *
 * Consumes `data/asset_standards/*.v1.json` via `asset-standard-registry.mjs`
 * and `VoxelV3Standards.js`, emitting unified diagnostic records strictly
 * distinguishing `passed / failed / unverified / blocked`.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_REPO_ROOT,
  DEFAULT_STANDARDS_DIR,
  createDiagnosticRecord,
  loadAssetStandardRegistry,
  resolveStandard,
  validateRegistry,
} from './asset-standard-registry.mjs';
import { getCategoryRuleFile } from '../../../src/core/VoxelV3Standards.js';

export const WP_AC06_RULE_FILES = Object.freeze([
  'buildings.v1.json',
  'props.v1.json',
  'furnishings.v1.json',
  'creatures.v1.json',
  'flora.v1.json',
  'weapons.v1.json',
  'vehicles.v1.json',
  'surfaces.v1.json',
]);

const FLUID_PLACEHOLDER_KEYS = Object.freeze(
  new Set([
    'water',
    'oil',
    'magma',
    'water_surface',
    'water_surface_jet',
    'brine',
    'quenching_oil',
    'tar',
    'lava',
    'molten',
  ])
);

const FORBIDDEN_SMOOTH_PRIMITIVES = Object.freeze([
  'SphereGeometry',
  'CylinderGeometry',
  'ConeGeometry',
  'TorusGeometry',
  'TorusKnotGeometry',
  'IcosahedronGeometry',
  'DodecahedronGeometry',
  'OctahedronGeometry',
  'TetrahedronGeometry',
  'CapsuleGeometry',
  'LatheGeometry',
  'TubeGeometry',
  'RingGeometry',
  'CircleGeometry',
]);

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const EPS = 1e-6;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteVec3(v) {
  if (Array.isArray(v)) {
    return v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n));
  }
  if (isPlainObject(v)) {
    return ['x', 'y', 'z'].every((k) => typeof v[k] === 'number' && Number.isFinite(v[k]));
  }
  return false;
}

function readVec3(v) {
  if (Array.isArray(v) && v.length === 3) return [v[0], v[1], v[2]];
  if (isPlainObject(v)) return [v.x, v.y, v.z];
  return null;
}

function isFiniteQuat(q) {
  if (Array.isArray(q)) {
    return q.length === 4 && q.every((n) => typeof n === 'number' && Number.isFinite(n));
  }
  if (isPlainObject(q)) {
    return ['x', 'y', 'z', 'w'].every((k) => typeof q[k] === 'number' && Number.isFinite(q[k]));
  }
  return false;
}

function quatNorm(q) {
  const arr = Array.isArray(q) ? q : [q.x, q.y, q.z, q.w];
  return Math.hypot(arr[0], arr[1], arr[2], arr[3]);
}

function boundsSizeMeters(bounds) {
  if (!isPlainObject(bounds) || !isFiniteVec3(bounds.min) || !isFiniteVec3(bounds.max)) return null;
  const mn = readVec3(bounds.min);
  const mx = readVec3(bounds.max);
  const dx = mx[0] - mn[0];
  const dy = mx[1] - mn[1];
  const dz = mx[2] - mn[2];
  if (dx <= 0 || dy <= 0 || dz <= 0) return null;
  return {
    width: dx,
    height: dy,
    depth: dz,
    minY: mn[1],
    maxY: mx[1],
    min: mn,
    max: mx,
    longest: Math.max(dx, dy, dz),
    shortest: Math.min(dx, dy, dz),
  };
}

function gridSizeMeters(grid) {
  const occ = extractOccupiedBounds(grid);
  if (!occ || occ.solidCount === 0) return null;
  const vs = Number(grid.voxelSizeMeters);
  if (!Number.isFinite(vs) || vs <= 0) return null;
  const width = occ.spanX * vs;
  const height = occ.spanY * vs;
  const depth = occ.spanZ * vs;
  const minY = Number.isFinite(grid.originY) ? grid.originY + occ.minY * vs : occ.minY * vs;
  return {
    width,
    height,
    depth,
    minY,
    maxY: minY + height,
    min: [-width / 2, minY, -depth / 2],
    max: [width / 2, minY + height, depth / 2],
    longest: Math.max(width, height, depth),
    shortest: Math.min(width, height, depth),
  };
}

function resolvePhysicalBounds(ctx) {
  if (ctx?.bounds) {
    const b = boundsSizeMeters(ctx.bounds);
    if (b) return b;
  }
  if (ctx?.entry?.bounds) {
    const b = boundsSizeMeters(ctx.entry.bounds);
    if (b) return b;
  }
  if (ctx?.grid) return gridSizeMeters(ctx.grid);
  return null;
}

/**
 * Computes WCAG relative sRGB luminance in [0, 1] from a numeric 0xRRGGBB or '#RRGGBB' color.
 */
export function computeRelativeLuminance(hexColor) {
  let num = null;
  if (typeof hexColor === 'number' && Number.isFinite(hexColor)) {
    num = (hexColor >>> 0) & 0xffffff;
  } else if (typeof hexColor === 'string') {
    const clean = hexColor.trim().replace(/^#|^0x/i, '');
    if (/^[0-9a-f]{6}$/i.test(clean)) {
      num = parseInt(clean, 16);
    }
  }
  if (num === null) return null;
  const toLin = (ch) => {
    const s = ch / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const r = toLin((num >>> 16) & 0xff);
  const g = toLin((num >>> 8) & 0xff);
  const b = toLin(num & 0xff);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// ---------------------------------------------------------------------------
// 1. Voxel Grid Bounds & 26-Connected Floating-Voxel Hygiene
// ---------------------------------------------------------------------------

function isValidGrid(grid) {
  return (
    grid !== null &&
    typeof grid === 'object' &&
    Number.isInteger(grid.dimX) &&
    grid.dimX > 0 &&
    Number.isInteger(grid.dimY) &&
    grid.dimY > 0 &&
    Number.isInteger(grid.dimZ) &&
    grid.dimZ > 0 &&
    grid.cells &&
    typeof grid.cells.length === 'number' &&
    grid.cells.length === grid.dimX * grid.dimY * grid.dimZ
  );
}

/**
 * Extracts tight occupied integer bounds from a VoxelCraftGrid-compatible grid.
 */
export function extractOccupiedBounds(grid) {
  if (!isValidGrid(grid)) return null;
  const { dimX, dimY, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  let solidCount = 0;

  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          solidCount += 1;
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

  if (solidCount === 0) {
    return {
      solidCount: 0,
      minX: 0,
      maxX: -1,
      minY: 0,
      maxY: -1,
      minZ: 0,
      maxZ: -1,
      spanX: 0,
      spanY: 0,
      spanZ: 0,
    };
  }
  return {
    solidCount,
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    spanX: maxX - minX + 1,
    spanY: maxY - minY + 1,
    spanZ: maxZ - minZ + 1,
  };
}

/**
 * Performs exact 26-connected component analysis on a 3D voxel grid to detect
 * detached floating voxels, airborne specks, and unintended islands.
 */
export function analyzeConnectedComponents26(grid, options = {}) {
  if (!isValidGrid(grid)) {
    return {
      ok: false,
      error: 'Invalid voxel grid structure.',
      totalSolidVoxels: 0,
      componentCount: 0,
      largestComponentVoxels: 0,
      floatingComponentCount: 0,
      floatingVoxelCount: 0,
      isolatedSingletons: 0,
      components: [],
    };
  }

  const { dimX, dimY, dimZ, cells } = grid;
  const totalCells = dimX * dimY * dimZ;
  const strideY = dimX * dimZ;
  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalCells);
  const groundToleranceVoxels = Number.isInteger(options.groundToleranceVoxels)
    ? options.groundToleranceVoxels
    : 0;
  const allowMultipleGroundedComponents = options.allowMultipleGroundedComponents === true;

  const components = [];
  let totalSolidVoxels = 0;

  for (let start = 0; start < totalCells; start += 1) {
    if (cells[start] === 0 || visited[start] !== 0) continue;

    visited[start] = 1;
    let head = 0;
    let tail = 0;
    queue[tail++] = start;

    let count = 0;
    let minX = dimX;
    let maxX = -1;
    let minY = dimY;
    let maxY = -1;
    let minZ = dimZ;
    let maxZ = -1;

    const sx0 = start % dimX;
    const sy0 = Math.floor(start / strideY);
    const sz0 = Math.floor((start - sy0 * strideY) / dimX);

    while (head < tail) {
      const idx = queue[head++];
      count += 1;
      const y = Math.floor(idx / strideY);
      const rem = idx - y * strideY;
      const z = Math.floor(rem / dimX);
      const x = rem - z * dimX;

      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;

      const xLo = x > 0 ? x - 1 : 0;
      const xHi = x + 1 < dimX ? x + 1 : dimX - 1;
      const yLo = y > 0 ? y - 1 : 0;
      const yHi = y + 1 < dimY ? y + 1 : dimY - 1;
      const zLo = z > 0 ? z - 1 : 0;
      const zHi = z + 1 < dimZ ? z + 1 : dimZ - 1;

      for (let ny = yLo; ny <= yHi; ny += 1) {
        const nyOff = ny * strideY;
        for (let nz = zLo; nz <= zHi; nz += 1) {
          const nzOff = nyOff + nz * dimX;
          for (let nx = xLo; nx <= xHi; nx += 1) {
            const nIdx = nzOff + nx;
            if (cells[nIdx] !== 0 && visited[nIdx] === 0) {
              visited[nIdx] = 1;
              queue[tail++] = nIdx;
            }
          }
        }
      }
    }

    totalSolidVoxels += count;
    components.push({
      voxelCount: count,
      bounds: [minX, minY, minZ, maxX, maxY, maxZ],
      touchesGround: minY <= groundToleranceVoxels,
      sample: [sx0, sy0, sz0],
    });
  }

  components.sort((a, b) => b.voxelCount - a.voxelCount);
  const largestComponentVoxels = components.length > 0 ? components[0].voxelCount : 0;

  let floatingComponentCount = 0;
  let floatingVoxelCount = 0;
  let isolatedSingletons = 0;

  for (let i = 1; i < components.length; i += 1) {
    const comp = components[i];
    if (allowMultipleGroundedComponents && comp.touchesGround && comp.voxelCount > 1) {
      continue;
    }
    floatingComponentCount += 1;
    floatingVoxelCount += comp.voxelCount;
    if (comp.voxelCount === 1) isolatedSingletons += 1;
  }

  return {
    ok: totalSolidVoxels > 0 && floatingVoxelCount === 0,
    totalSolidVoxels,
    componentCount: components.length,
    largestComponentVoxels,
    floatingComponentCount,
    floatingVoxelCount,
    isolatedSingletons,
    components,
  };
}

/**
 * Checks 26-connected floating-voxel hygiene across either a single grid or
 * a multi-part articulated asset (`Map<partName, { g|grid }>` or array).
 */
export function analyzeAssetFloatingVoxels(gridOrParts, options = {}) {
  if (isValidGrid(gridOrParts)) {
    const single = analyzeConnectedComponents26(gridOrParts, options);
    return {
      ok: single.ok,
      totalSolidVoxels: single.totalSolidVoxels,
      floatingVoxelCount: single.floatingVoxelCount,
      floatingComponentCount: single.floatingComponentCount,
      isolatedSingletons: single.isolatedSingletons,
      parts: [{ name: 'root', ...single }],
    };
  }

  const partList = [];
  if (gridOrParts instanceof Map) {
    for (const [name, val] of gridOrParts.entries()) {
      const g = isValidGrid(val) ? val : val?.g || val?.grid;
      if (isValidGrid(g)) partList.push({ name, grid: g });
    }
  } else if (Array.isArray(gridOrParts)) {
    for (let i = 0; i < gridOrParts.length; i += 1) {
      const item = gridOrParts[i];
      const g = isValidGrid(item) ? item : item?.g || item?.grid;
      if (isValidGrid(g)) partList.push({ name: item?.name || `part_${i}`, grid: g });
    }
  }

  let totalSolidVoxels = 0;
  let floatingVoxelCount = 0;
  let floatingComponentCount = 0;
  let isolatedSingletons = 0;
  const parts = [];

  for (const p of partList) {
    const res = analyzeConnectedComponents26(p.grid, options);
    totalSolidVoxels += res.totalSolidVoxels;
    floatingVoxelCount += res.floatingVoxelCount;
    floatingComponentCount += res.floatingComponentCount;
    isolatedSingletons += res.isolatedSingletons;
    parts.push({ name: p.name, ...res });
  }

  return {
    ok: parts.length > 0 && totalSolidVoxels > 0 && floatingVoxelCount === 0,
    totalSolidVoxels,
    floatingVoxelCount,
    floatingComponentCount,
    isolatedSingletons,
    parts,
  };
}

// ---------------------------------------------------------------------------
// 2. AST + 3D Anti-Clone Engine (Exact Hash, Normalized 3D IoU, 6-View IoU, AST)
// ---------------------------------------------------------------------------

/**
 * Computes a translation-invariant, color-blind 3D voxel occupancy SHA-256 hash.
 * Recoloring or shifting the model inside the grid produces the exact same hash.
 */
export function computeColorBlindOccupancyHash(grid) {
  const occ = extractOccupiedBounds(grid);
  if (!occ || occ.solidCount === 0) return null;
  const { dimX, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  const hash = crypto.createHash('sha256');
  hash.update(`${occ.spanX}x${occ.spanY}x${occ.spanZ};${occ.solidCount};`);

  // Batch into Uint32 chunks for speed and determinism
  const chunkSize = 4096;
  const chunk = new Uint32Array(chunkSize);
  let ptr = 0;

  for (let y = occ.minY; y <= occ.maxY; y += 1) {
    const ly = y - occ.minY;
    const yOff = y * strideY;
    for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
      const lz = z - occ.minZ;
      const zOff = yOff + z * dimX;
      for (let x = occ.minX; x <= occ.maxX; x += 1) {
        if (cells[zOff + x] !== 0) {
          const lx = x - occ.minX;
          chunk[ptr++] = (ly * occ.spanZ + lz) * occ.spanX + lx;
          if (ptr === chunkSize) {
            hash.update(Buffer.from(chunk.buffer, 0, ptr * 4));
            ptr = 0;
          }
        }
      }
    }
  }
  if (ptr > 0) {
    hash.update(Buffer.from(chunk.buffer, 0, ptr * 4));
  }
  return hash.digest('hex');
}

/**
 * Computes normalized 3D voxel IoU between two grids.
 * Takes the maximum of:
 *   1. Direct unstretched lattice alignments (min-corner, max-corner, centroid)
 *      when spans are similar (defeating 1-voxel / 1-button boundary shift evasion), and
 *   2. Normalized bounding-box resampled IoU (catching uniformly scaled clones).
 */
export function computeNormalizedVoxelIoU(gridA, gridB, options = {}) {
  const occA = extractOccupiedBounds(gridA);
  const occB = extractOccupiedBounds(gridB);
  if (!occA || !occB || occA.solidCount === 0 || occB.solidCount === 0) return 0;

  const strideYA = gridA.dimX * gridA.dimZ;
  const strideYB = gridB.dimX * gridB.dimZ;

  const evalOffsetOverlap = (dx, dy, dz) => {
    let intersection = 0;
    for (let ly = 0; ly < occA.spanY; ly += 1) {
      const by = ly + dy;
      if (by < 0 || by >= occB.spanY) continue;
      const yA = (occA.minY + ly) * strideYA;
      const yB = (occB.minY + by) * strideYB;
      for (let lz = 0; lz < occA.spanZ; lz += 1) {
        const bz = lz + dz;
        if (bz < 0 || bz >= occB.spanZ) continue;
        const zA = yA + (occA.minZ + lz) * gridA.dimX;
        const zB = yB + (occB.minZ + bz) * gridB.dimX;
        for (let lx = 0; lx < occA.spanX; lx += 1) {
          const bx = lx + dx;
          if (bx < 0 || bx >= occB.spanX) continue;
          if (gridA.cells[zA + occA.minX + lx] !== 0 && gridB.cells[zB + occB.minX + bx] !== 0) {
            intersection += 1;
          }
        }
      }
    }
    const union = occA.solidCount + occB.solidCount - intersection;
    return union > 0 ? intersection / union : 0;
  };

  let bestIoU = 0;
  // Exact 1:1 overlap if spans match
  if (occA.spanX === occB.spanX && occA.spanY === occB.spanY && occA.spanZ === occB.spanZ) {
    return evalOffsetOverlap(0, 0, 0);
  }

  // Direct unstretched alignment when spans differ modestly (catches +1 button/voxel evasion)
  const diffX = occB.spanX - occA.spanX;
  const diffY = occB.spanY - occA.spanY;
  const diffZ = occB.spanZ - occA.spanZ;
  if (Math.abs(diffX) <= 4 && Math.abs(diffY) <= 4 && Math.abs(diffZ) <= 4) {
    const candidates = [
      [0, 0, 0],
      [diffX, diffY, diffZ],
      [Math.round(diffX / 2), Math.round(diffY / 2), Math.round(diffZ / 2)],
      [diffX, 0, 0],
      [0, diffY, 0],
      [0, 0, diffZ],
    ];
    for (const [dx, dy, dz] of candidates) {
      const score = evalOffsetOverlap(dx, dy, dz);
      if (score > bestIoU) bestIoU = score;
    }
  }

  // Isotropic aspect-preserving normalized cube IoU (catches uniform scaling without distorting aspect ratio)
  const maxRes = Number.isInteger(options.sampleRes) ? options.sampleRes : 32;
  const maxDimA = Math.max(occA.spanX, occA.spanY, occA.spanZ);
  const maxDimB = Math.max(occB.spanX, occB.spanY, occB.spanZ);
  const res = Math.min(maxRes, Math.max(maxDimA, maxDimB));

  const sampleIso = (grid, occ, strideY, maxDim, ux, uy, uz) => {
    const px = ux * maxDim - (maxDim - occ.spanX) * 0.5;
    const py = uy * maxDim;
    const pz = uz * maxDim - (maxDim - occ.spanZ) * 0.5;
    if (px < 0 || px >= occ.spanX || py < 0 || py >= occ.spanY || pz < 0 || pz >= occ.spanZ) {
      return false;
    }
    const ix = occ.minX + Math.floor(px);
    const iy = occ.minY + Math.floor(py);
    const iz = occ.minZ + Math.floor(pz);
    return grid.cells[iy * strideY + iz * grid.dimX + ix] !== 0;
  };

  let intersection = 0;
  let union = 0;
  for (let iy = 0; iy < res; iy += 1) {
    const uy = (iy + 0.5) / res;
    for (let iz = 0; iz < res; iz += 1) {
      const uz = (iz + 0.5) / res;
      for (let ix = 0; ix < res; ix += 1) {
        const ux = (ix + 0.5) / res;
        const a = sampleIso(gridA, occA, strideYA, maxDimA, ux, uy, uz);
        const b = sampleIso(gridB, occB, strideYB, maxDimB, ux, uy, uz);
        if (a && b) intersection += 1;
        if (a || b) union += 1;
      }
    }
  }
  const isoIoU = union > 0 ? intersection / union : 0;
  return Math.max(bestIoU, isoIoU);
}

/**
 * Projects a voxel grid onto 6 binary silhouettes:
 * front, back, side, top, oblique_45_left, oblique_45_right (Astra Plan Section 3.2).
 * Captures both aspect-preserving isotropic 32x32 views (scale-invariant) and exact
 * unstretched voxel-pixel silhouettes (defeating 1-voxel/1-button boundary shift evasion).
 */
export function computeSixViewSilhouettes(grid, resolution = 32) {
  const occ = extractOccupiedBounds(grid);
  if (!occ || occ.solidCount === 0) return null;
  const res = Math.max(8, Math.min(64, Number(resolution) || 32));
  const views = {
    front: new Uint8Array(res * res),
    back: new Uint8Array(res * res),
    side: new Uint8Array(res * res),
    top: new Uint8Array(res * res),
    oblique_45_left: new Uint8Array(res * res),
    oblique_45_right: new Uint8Array(res * res),
  };

  const obSpan = occ.spanX + occ.spanZ - 1;
  const rawViews = {
    front: { w: occ.spanX, h: occ.spanY, buf: new Uint8Array(occ.spanX * occ.spanY) },
    back: { w: occ.spanX, h: occ.spanY, buf: new Uint8Array(occ.spanX * occ.spanY) },
    side: { w: occ.spanZ, h: occ.spanY, buf: new Uint8Array(occ.spanZ * occ.spanY) },
    top: { w: occ.spanX, h: occ.spanZ, buf: new Uint8Array(occ.spanX * occ.spanZ) },
    oblique_45_left: { w: obSpan, h: occ.spanY, buf: new Uint8Array(obSpan * occ.spanY) },
    oblique_45_right: { w: obSpan, h: occ.spanY, buf: new Uint8Array(obSpan * occ.spanY) },
  };

  const { dimX, dimZ, cells } = grid;
  const strideY = dimX * dimZ;

  for (let y = occ.minY; y <= occ.maxY; y += 1) {
    const ly = y - occ.minY;
    const yOff = y * strideY;
    for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
      const lz = z - occ.minZ;
      const zOff = yOff + z * dimX;
      for (let x = occ.minX; x <= occ.maxX; x += 1) {
        if (cells[zOff + x] === 0) continue;
        const lx = x - occ.minX;
        rawViews.front.buf[ly * occ.spanX + lx] = 1;
        rawViews.back.buf[ly * occ.spanX + (occ.spanX - 1 - lx)] = 1;
        rawViews.side.buf[ly * occ.spanZ + lz] = 1;
        rawViews.top.buf[lz * occ.spanX + lx] = 1;
        rawViews.oblique_45_left.buf[ly * obSpan + (lx + lz)] = 1;
        rawViews.oblique_45_right.buf[ly * obSpan + (lx + (occ.spanZ - 1 - lz))] = 1;
      }
    }
  }

  // Isotropic aspect-preserving resampled 32x32 rasters (zero comb-aliasing stripes)
  for (const name of Object.keys(views)) {
    const src = rawViews[name];
    const dst = views[name];
    const maxDim = Math.max(src.w, src.h);
    const padU = (maxDim - src.w) * 0.5;
    for (let rv = 0; rv < res; rv += 1) {
      const pv = ((rv + 0.5) / res) * maxDim;
      if (pv < 0 || pv >= src.h) continue;
      const sv = Math.floor(pv);
      const srcRow = sv * src.w;
      const dstRow = rv * res;
      for (let ru = 0; ru < res; ru += 1) {
        const pu = ((ru + 0.5) / res) * maxDim - padU;
        if (pu < 0 || pu >= src.w) continue;
        const su = Math.floor(pu);
        if (src.buf[srcRow + su]) dst[dstRow + ru] = 1;
      }
    }
  }

  return Object.assign(views, { _rawViews: rawViews });
}

function computeRaw2dAlignedIoU(rawA, rawB) {
  if (!rawA || !rawB) return 0;
  const dw = rawB.w - rawA.w;
  const dh = rawB.h - rawA.h;
  if (Math.abs(dw) > 4 || Math.abs(dh) > 4) return 0;

  let countA = 0;
  let countB = 0;
  for (let i = 0; i < rawA.buf.length; i += 1) if (rawA.buf[i]) countA += 1;
  for (let i = 0; i < rawB.buf.length; i += 1) if (rawB.buf[i]) countB += 1;
  if (countA === 0 || countB === 0) return 0;

  const offsets = [
    [0, 0],
    [dw, dh],
    [dw, 0],
    [0, dh],
    [Math.round(dw / 2), Math.round(dh / 2)],
  ];
  let best = 0;
  for (const [ox, oy] of offsets) {
    let inter = 0;
    for (let y = 0; y < rawA.h; y += 1) {
      const by = y + oy;
      if (by < 0 || by >= rawB.h) continue;
      const rowA = y * rawA.w;
      const rowB = by * rawB.w;
      for (let x = 0; x < rawA.w; x += 1) {
        const bx = x + ox;
        if (bx < 0 || bx >= rawB.w) continue;
        if (rawA.buf[rowA + x] && rawB.buf[rowB + bx]) inter += 1;
      }
    }
    const uni = countA + countB - inter;
    const iou = uni > 0 ? inter / uni : 0;
    if (iou > best) best = iou;
  }
  return best;
}

export function computeMultiViewSilhouetteIoU(silA, silB, threshold = 0.98) {
  if (!silA || !silB) return { perView: {}, meanIoU: 0, viewsOverThreshold: 0 };
  const viewNames = ['front', 'back', 'side', 'top', 'oblique_45_left', 'oblique_45_right'];
  const perView = {};
  let sum = 0;
  let count = 0;
  let over = 0;
  for (const viewName of viewNames) {
    const a = silA[viewName];
    const b = silB[viewName];
    if (!a || !b || a.length !== b.length) continue;
    let inter = 0;
    let uni = 0;
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] && b[i]) inter += 1;
      if (a[i] || b[i]) uni += 1;
    }
    const resampledIoU = uni > 0 ? inter / uni : 0;
    const rawIoU = computeRaw2dAlignedIoU(silA._rawViews?.[viewName], silB._rawViews?.[viewName]);
    const iou = Math.max(resampledIoU, rawIoU);
    perView[viewName] = Number(iou.toFixed(6));
    sum += iou;
    count += 1;
    if (iou > threshold) over += 1;
  }
  return {
    perView,
    meanIoU: count > 0 ? Number((sum / count).toFixed(6)) : 0,
    viewsOverThreshold: over,
  };
}

/**
 * Strips JavaScript comments while preserving newlines and string literals.
 */
export function stripJsComments(source) {
  const src = String(source || '');
  let out = '';
  let i = 0;
  const len = src.length;
  let state = 'code';

  while (i < len) {
    const ch = src[i];
    const next = i + 1 < len ? src[i + 1] : '';
    if (state === 'code') {
      if (ch === '/' && next === '/') {
        state = 'line';
        out += '  ';
        i += 2;
      } else if (ch === '/' && next === '*') {
        state = 'block';
        out += '  ';
        i += 2;
      } else if (ch === "'" || ch === '"' || ch === '`') {
        state = ch;
        out += ch;
        i += 1;
      } else {
        out += ch;
        i += 1;
      }
    } else if (state === 'line') {
      if (ch === '\n') {
        state = 'code';
        out += '\n';
      } else {
        out += ' ';
      }
      i += 1;
    } else if (state === 'block') {
      if (ch === '*' && next === '/') {
        state = 'code';
        out += '  ';
        i += 2;
      } else {
        out += ch === '\n' ? '\n' : ' ';
        i += 1;
      }
    } else {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += src[i + 1];
        i += 2;
      } else {
        if (ch === state) state = 'code';
        i += 1;
      }
    }
  }
  return out;
}

const JS_KEYWORDS_AND_SCULPT_APIS = new Set([
  'import', 'export', 'from', 'default', 'const', 'let', 'var', 'function', 'return',
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'new',
  'true', 'false', 'null', 'undefined', 'of', 'in', 'class', 'extends', 'this', 'Math',
  'sin', 'cos', 'abs', 'min', 'max', 'floor', 'ceil', 'round', 'sqrt', 'hypot', 'pow', 'PI',
  'box', 'clearBox', 'set', 'clear', 'get', 'ellipsoid', 'cylinder', 'taperedTube',
  'sculptTaperedSpine', 'loftAnatomical', 'sweepFrenetTube', 'sculptQuadrupedLimb',
  'sculptQuadrupedHoof', 'sculptOptionBLateralEyes', 'wallFrame', 'archRing', 'steppedPier',
  'paint', 'grid', 'finish', 'upgrade', 'build', 'buildVisual', 'meshWithBakedAO',
  'buildCraftAssetHandle', 'VoxelCraftGrid', 'pruneFloatingVoxels',
]);

/**
 * Extracts a color-blind, identifier-normalized structural AST fingerprint from
 * JS asset builder source code to detect copy-pasted recolor-only clones.
 */
export function extractStructuralAstFingerprint(sourceCode) {
  const code = stripJsComments(sourceCode);
  const tokenRe =
    /0x[0-9a-fA-F]+|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\d+(?:\.\d+)?(?:e[+-]?\d+)?|[A-Za-z_$][\w$]*|[{}()[\].,;:+\-*/%<>=!&|?]/g;

  const identMap = new Map();
  let nextIdent = 0;
  const tokens = [];
  let match;

  while ((match = tokenRe.exec(code)) !== null) {
    const raw = match[0];
    if (raw.startsWith('0x') || raw.startsWith('0X')) {
      tokens.push('<HEX>');
      continue;
    }
    if (raw[0] === "'" || raw[0] === '"' || raw[0] === '`') {
      const inner = raw.slice(1, -1);
      if (/^#[0-9a-fA-F]{6}$/.test(inner)) {
        tokens.push('<HEX>');
      } else {
        tokens.push('<STR>');
      }
      continue;
    }
    if (/^\d/.test(raw)) {
      tokens.push(`N:${raw}`);
      continue;
    }
    if (/^[A-Za-z_$]/.test(raw)) {
      if (JS_KEYWORDS_AND_SCULPT_APIS.has(raw)) {
        tokens.push(raw);
      } else {
        let mapped = identMap.get(raw);
        if (!mapped) {
          mapped = `V${nextIdent++}`;
          identMap.set(raw, mapped);
        }
        tokens.push(mapped);
      }
      continue;
    }
    tokens.push(raw);
  }

  const normalized = tokens.join(' ');
  const hash = crypto.createHash('sha256').update(normalized).digest('hex');
  const shingles = new Set();
  const k = 4;
  for (let i = 0; i + k <= tokens.length; i += 1) {
    shingles.add(`${tokens[i]}|${tokens[i + 1]}|${tokens[i + 2]}|${tokens[i + 3]}`);
  }
  return { hash, tokenCount: tokens.length, shingles };
}

export function computeAstStructuralSimilarity(fpA, fpB) {
  if (!fpA || !fpB) return 0;
  if (fpA.hash === fpB.hash) return 1;
  const a = fpA.shingles;
  const b = fpB.shingles;
  if (!a || !b || (a.size === 0 && b.size === 0)) return 0;
  let inter = 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  for (const s of small) {
    if (large.has(s)) inter += 1;
  }
  const union = a.size + b.size - inter;
  return union > 0 ? inter / union : 0;
}

/**
 * Evaluates a wave of assets against 3-tier anti-clone gates:
 * 1. Exact color-blind 3D occupancy SHA-256 uniqueness >= 90%
 * 2. Normalized 3D voxel IoU > 0.97 + >= 4 of 6 silhouette views > 0.98
 * 3. Structural AST copy-paste recolor clone detection (Jaccard >= 0.96)
 */
export function checkWaveAntiClone(items, options = {}) {
  const minUniqueRatio = typeof options.minUniqueRatio === 'number' ? options.minUniqueRatio : 0.9;
  const voxelIoUThreshold =
    typeof options.voxelIoUThreshold === 'number' ? options.voxelIoUThreshold : 0.97;
  const viewIoUThreshold =
    typeof options.viewIoUThreshold === 'number' ? options.viewIoUThreshold : 0.98;
  const minViewsRequired =
    Number.isInteger(options.minViewsRequired) ? options.minViewsRequired : 4;
  const astSimilarityThreshold =
    typeof options.astSimilarityThreshold === 'number' ? options.astSimilarityThreshold : 0.96;

  if (!Array.isArray(items) || items.length === 0) {
    return {
      ok: false,
      status: 'unverified',
      eligibleCount: 0,
      registeredRecolorCount: 0,
      unique3dHashCount: 0,
      unique3dRatio: 0,
      minRequiredUnique: 0,
      exact3dClonePairs: [],
      near3dClonePairs: [],
      astClonePairs: [],
    };
  }

  const eligible = [];
  let registeredRecolorCount = 0;
  for (const item of items) {
    if (isNonEmptyString(item?.sameShapeRecolorOf)) {
      registeredRecolorCount += 1;
      continue;
    }
    eligible.push(item);
  }

  const prepared = eligible.map((item) => {
    const hash3d = item.grid ? computeColorBlindOccupancyHash(item.grid) : item.occupancyHash || null;
    const silhouettes = item.grid ? computeSixViewSilhouettes(item.grid, 32) : null;
    const astFp = isNonEmptyString(item.sourceCode)
      ? extractStructuralAstFingerprint(item.sourceCode)
      : null;
    return {
      entryId: item.entryId || item.id || '<unnamed>',
      grid: item.grid || null,
      hash3d,
      silhouettes,
      astFp,
    };
  });

  const with3d = prepared.filter((p) => p.hash3d !== null);
  const hashGroups = new Map();
  for (const p of with3d) {
    if (!hashGroups.has(p.hash3d)) hashGroups.set(p.hash3d, []);
    hashGroups.get(p.hash3d).push(p.entryId);
  }

  const exact3dClonePairs = [];
  const near3dClonePairs = [];
  const astClonePairs = [];

  for (let i = 0; i < prepared.length; i += 1) {
    for (let j = i + 1; j < prepared.length; j += 1) {
      const a = prepared[i];
      const b = prepared[j];
      if (a.hash3d && b.hash3d && a.hash3d === b.hash3d) {
        exact3dClonePairs.push({ a: a.entryId, b: b.entryId, hash: a.hash3d });
      } else if (a.grid && b.grid) {
        const iou3d = computeNormalizedVoxelIoU(a.grid, b.grid);
        if (iou3d > voxelIoUThreshold) {
          const mv = computeMultiViewSilhouetteIoU(a.silhouettes, b.silhouettes, viewIoUThreshold);
          if (mv.viewsOverThreshold >= minViewsRequired) {
            near3dClonePairs.push({
              a: a.entryId,
              b: b.entryId,
              iou3d: Number(iou3d.toFixed(6)),
              viewsOverThreshold: mv.viewsOverThreshold,
              meanViewIoU: mv.meanIoU,
            });
          }
        }
      }
      if (a.astFp && b.astFp && a.astFp.tokenCount >= 20 && b.astFp.tokenCount >= 20) {
        const sim = computeAstStructuralSimilarity(a.astFp, b.astFp);
        if (sim >= astSimilarityThreshold) {
          astClonePairs.push({
            a: a.entryId,
            b: b.entryId,
            similarity: Number(sim.toFixed(6)),
            exactAstMatch: a.astFp.hash === b.astFp.hash,
          });
        }
      }
    }
  }

  const unique3dHashCount = hashGroups.size;
  const eligible3dCount = with3d.length;
  const minRequiredUnique = eligible3dCount > 0 ? Math.ceil(minUniqueRatio * eligible3dCount) : 0;
  const unique3dRatio = eligible3dCount > 0 ? unique3dHashCount / eligible3dCount : 0;

  if (eligible3dCount === 0 && prepared.every((p) => !p.astFp)) {
    return {
      ok: false,
      status: 'unverified',
      eligibleCount: eligible.length,
      registeredRecolorCount,
      unique3dHashCount: 0,
      unique3dRatio: 0,
      minRequiredUnique: 0,
      exact3dClonePairs,
      near3dClonePairs,
      astClonePairs,
    };
  }

  const ratioPassed = eligible3dCount === 0 || unique3dHashCount >= minRequiredUnique;
  const passed = ratioPassed && near3dClonePairs.length === 0 && astClonePairs.length === 0;
  return {
    ok: passed,
    status: passed ? 'passed' : 'failed',
    eligibleCount: eligible.length,
    registeredRecolorCount,
    unique3dHashCount,
    unique3dRatio: Number(unique3dRatio.toFixed(6)),
    minRequiredUnique,
    exact3dClonePairs,
    near3dClonePairs,
    astClonePairs,
  };
}

// ---------------------------------------------------------------------------
// 3. Static Source Hygiene & Anti-Primitive Geometry Detectors
// ---------------------------------------------------------------------------

/**
 * Inspects JS module source for cross-engine iron laws:
 * - Zero `three` imports
 * - Zero top-level eager build/meshing calls
 * - Zero smooth Three.js primitives
 * - Zero middle-dot and zero Unicode emoji
 * - Legacy forbidden surface/kinetic fields
 */
export function checkSourceStaticRules(sourceCode) {
  const raw = String(sourceCode || '');
  const code = stripJsComments(raw);
  const violations = [];

  if (/\b(?:import|export)\b[^;\n]*\bfrom\s*['"]three(?:\/[^'"]*)?['"]|\bimport\s*\(\s*['"`]three(?:\/[^'"`]*)?['"`]|\brequire\s*\(\s*['"`]three(?:\/[^'"`]*)?['"`]/.test(code)) {
    violations.push({ code: 'PACK_THREE_IMPORT', ruleId: 'COMMON.ZERO_PACK_THREE_IMPORT' });
  }

  // Detect top-level (brace depth 0) eager build/grid calls
  let depth = 0;
  const lines = code.split(/\r?\n/);
  const eagerRe = /\b(?:build|buildVisual|meshWithBakedAO|grid)\s*\(|\bnew\s+VoxelCraftGrid\s*\(/;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    if (
      depth === 0 &&
      trimmed.length > 0 &&
      !trimmed.startsWith('import ') &&
      !trimmed.startsWith('export function ') &&
      !trimmed.startsWith('function ') &&
      eagerRe.test(trimmed)
    ) {
      violations.push({
        code: 'TOP_LEVEL_EAGER_BUILD',
        ruleId: 'COMMON.ZERO_TOP_LEVEL_EAGER_BUILD',
        line: i + 1,
      });
      break;
    }
    for (const ch of line) {
      if (ch === '{') depth += 1;
      else if (ch === '}') depth = Math.max(0, depth - 1);
    }
  }

  for (const prim of FORBIDDEN_SMOOTH_PRIMITIVES) {
    const re = new RegExp(`\\b${prim}\\b`);
    if (re.test(code)) {
      violations.push({
        code: 'FORBIDDEN_SMOOTH_PRIMITIVE',
        ruleId: 'COMMON.ZERO_SMOOTH_PRIMITIVES',
        primitive: prim,
      });
    }
  }

  if (raw.includes(' \u00b7 ') || raw.includes('\u00b7')) {
    violations.push({ code: 'MIDDLE_DOT_FORBIDDEN', ruleId: 'COMMON.TEXT_AND_COPY_HYGIENE' });
  }
  if (EMOJI_RE.test(raw)) {
    violations.push({ code: 'EMOJI_FORBIDDEN', ruleId: 'COMMON.TEXT_AND_COPY_HYGIENE' });
  }

  const hasArchitecturalRelief =
    /\bArchitecturalRelief\b/.test(code) || /\b(?:wallFrame|archRing|steppedPier)\s*\(/.test(code);
  const hasSurfaceCraftPaint =
    /\bVoxelV3SurfaceCraft\b/.test(code) && /\bpaint\s*\(/.test(code) ||
    /\bpaint\s*\(\s*['"](?:ashlar|plaster|timber|endgrain|tile|thatch|metal|silk|fur|feather|scale|glaze)['"]/.test(code);

  const hasLoftAnatomical = /\bloftAnatomical\s*\(/.test(code);
  const hasSweepFrenetTube = /\bsweepFrenetTube\s*\(|\bTransportFrame\b/.test(code);
  const hasLegacyEllipsoidRingPattern =
    /\bu\s*\*\s*u\s*\+\s*v\s*\*\s*v\s*<=\s*1\b/.test(code) && !hasLoftAnatomical;
  const hasLegacySteepNeckZSlice =
    /\bsteepNeckWorldZSlice\b/.test(code) ||
    (/neck/i.test(code) && /\bMath\.cos\s*\([^)]*theta/i.test(code) && !hasSweepFrenetTube);

  return {
    ok: violations.length === 0,
    violations,
    signals: {
      hasArchitecturalRelief,
      hasSurfaceCraftPaint,
      hasLoftAnatomical,
      hasSweepFrenetTube,
      hasLegacyEllipsoidRingPattern,
      hasLegacySteepNeckZSlice,
    },
  };
}

/**
 * Counts voxels in a grid bound to forbidden fluid placeholder material keys
 * (`water`, `oil`, `magma`, `water_surface`, etc.).
 */
export function countStaticBakedWaterVoxels(grid) {
  if (!isValidGrid(grid)) return { ok: false, staticWaterVoxels: 0, matchedMaterialKeys: [] };
  const keys = Array.isArray(grid.materialKeys) ? grid.materialKeys : [];
  const waterMatIds = new Set();
  const matchedMaterialKeys = [];
  for (let i = 0; i < keys.length; i += 1) {
    const key = String(keys[i] || '').toLowerCase().trim();
    if (FLUID_PLACEHOLDER_KEYS.has(key)) {
      waterMatIds.add(i + 1);
      matchedMaterialKeys.push(keys[i]);
    }
  }
  if (waterMatIds.size === 0) {
    return { ok: true, staticWaterVoxels: 0, matchedMaterialKeys: [] };
  }
  let count = 0;
  const { cells } = grid;
  for (let i = 0; i < cells.length; i += 1) {
    const val = cells[i];
    if (val !== 0 && waterMatIds.has((val >>> 24) & 0xff)) {
      count += 1;
    }
  }
  return { ok: count === 0, staticWaterVoxels: count, matchedMaterialKeys };
}

/**
 * Counts occupied voxels per material key in a VoxelCraftGrid.
 */
export function inspectGridMaterials(grid) {
  if (!isValidGrid(grid)) return null;
  const keys = Array.isArray(grid.materialKeys) ? grid.materialKeys : [];
  const countsByKey = {};
  const countsById = new Map();
  const { cells } = grid;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const matId = (v >>> 24) & 0xff;
    countsById.set(matId, (countsById.get(matId) || 0) + 1);
  }
  for (const [matId, count] of countsById.entries()) {
    const key = keys[matId - 1] || `unknown_id_${matId}`;
    countsByKey[key] = count;
  }
  return countsByKey;
}

/**
 * Detects lollipop sphere trees (straight stick supporting a symmetric sphere/oval blob).
 * Segments the canopy automatically from horizontal slice area so tall trunks do not
 * distort the canopy bounding ellipsoid.
 */
export function detectFloraLollipopSphere(grid) {
  const occ = extractOccupiedBounds(grid);
  if (!occ || occ.solidCount === 0) return { evaluated: false, isLollipop: false };
  const { dimX, dimZ, cells } = grid;
  const strideY = dimX * dimZ;

  // Measure horizontal cross-section area per Y layer to cleanly separate trunk from canopy
  const layerArea = new Int32Array(occ.spanY);
  let maxUpperArea = 0;
  const upperMinRelY = Math.floor(occ.spanY * 0.25);
  for (let ly = 0; ly < occ.spanY; ly += 1) {
    const yOff = (occ.minY + ly) * strideY;
    let area = 0;
    for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = occ.minX; x <= occ.maxX; x += 1) {
        if (cells[zOff + x] !== 0) area += 1;
      }
    }
    layerArea[ly] = area;
    if (ly >= upperMinRelY && area > maxUpperArea) maxUpperArea = area;
  }

  let canopyRelStart = Math.floor(occ.spanY * 0.38);
  if (maxUpperArea > 0) {
    const thresh = Math.max(8, maxUpperArea * 0.2);
    for (let ly = upperMinRelY; ly < occ.spanY; ly += 1) {
      if (layerArea[ly] >= thresh) {
        canopyRelStart = ly;
        break;
      }
    }
  }
  const canopyStartY = Math.min(occ.maxY, occ.minY + canopyRelStart);
  const trunkTopY = Math.max(occ.minY, canopyStartY - 1);
  const canopySpanY = Math.max(1, occ.maxY - canopyStartY + 1);

  let trunkVoxels = 0;
  const trunkLayers = Math.max(1, trunkTopY - occ.minY + 1);
  for (let y = occ.minY; y <= trunkTopY; y += 1) {
    trunkVoxels += layerArea[y - occ.minY];
  }
  const footprintArea = occ.spanX * occ.spanZ;
  const trunkFill = footprintArea > 0 ? trunkVoxels / (trunkLayers * footprintArea) : 0;

  let cMinX = dimX;
  let cMaxX = -1;
  let cMinZ = dimZ;
  let cMaxZ = -1;
  let canopyVoxels = 0;
  for (let y = canopyStartY; y <= occ.maxY; y += 1) {
    const yOff = y * strideY;
    for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = occ.minX; x <= occ.maxX; x += 1) {
        if (cells[zOff + x] !== 0) {
          canopyVoxels += 1;
          if (x < cMinX) cMinX = x;
          if (x > cMaxX) cMaxX = x;
          if (z < cMinZ) cMinZ = z;
          if (z > cMaxZ) cMaxZ = z;
        }
      }
    }
  }
  if (canopyVoxels === 0) return { evaluated: false, isLollipop: false };

  const cSpanX = cMaxX - cMinX + 1;
  const cSpanZ = cMaxZ - cMinZ + 1;
  const cx = (cMinX + cMaxX) * 0.5;
  const cy = (canopyStartY + occ.maxY) * 0.5;
  const cz = (cMinZ + cMaxZ) * 0.5;
  const rx = Math.max(1, cSpanX * 0.5);
  const ry = Math.max(1, canopySpanY * 0.5);
  const rz = Math.max(1, cSpanZ * 0.5);

  let sphereInter = 0;
  let sphereUnion = 0;
  let sphereVolume = 0;
  for (let y = canopyStartY; y <= occ.maxY; y += 1) {
    const dy = (y - cy) / ry;
    const yOff = y * strideY;
    for (let z = cMinZ; z <= cMaxZ; z += 1) {
      const dz = (z - cz) / rz;
      const zOff = yOff + z * dimX;
      for (let x = cMinX; x <= cMaxX; x += 1) {
        const dx = (x - cx) / rx;
        const inSphere = dx * dx + dy * dy + dz * dz <= 1.0;
        const filled = cells[zOff + x] !== 0;
        if (inSphere) sphereVolume += 1;
        if (inSphere && filled) sphereInter += 1;
        if (inSphere || filled) sphereUnion += 1;
      }
    }
  }

  const sphereIoU = sphereUnion > 0 ? sphereInter / sphereUnion : 0;
  const crownBoxVol = cSpanX * canopySpanY * cSpanZ;
  const crownVoid = crownBoxVol > 0 ? 1 - canopyVoxels / crownBoxVol : 0;
  const sphereFill = sphereVolume > 0 ? sphereInter / sphereVolume : 0;

  const isLollipop =
    (cSpanX >= 8 && cSpanZ >= 8 && canopySpanY >= 8 && sphereIoU > 0.84) ||
    (cSpanX >= 8 && cSpanZ >= 8 && crownVoid < 0.15) ||
    (cSpanX >= 8 && cSpanZ >= 8 && trunkFill < 0.09 && sphereFill > 0.85 && sphereIoU > 0.78);

  return {
    evaluated: true,
    isLollipop,
    sphereIoU: Number(sphereIoU.toFixed(4)),
    sphereFill: Number(sphereFill.toFixed(4)),
    crownVoid: Number(crownVoid.toFixed(4)),
    trunkFill: Number(trunkFill.toFixed(4)),
  };
}

/**
 * Detects vertical flat leaf cross-planes / cardboard leaf sheets (2 orthogonal
 * 1-2 voxel thin sheets holding > 78% of canopy voxels).
 */
export function detectFloraFlatLeafSheets(grid) {
  const occ = extractOccupiedBounds(grid);
  if (!occ || occ.solidCount === 0) return { evaluated: false, isFlatLeafSheet: false };
  const { dimX, dimZ, cells } = grid;
  const strideY = dimX * dimZ;

  const startY = occ.minY + Math.floor(occ.spanY * 0.25);
  const xCounts = new Int32Array(dimX);
  const zCounts = new Int32Array(dimZ);
  let canopyVoxels = 0;

  for (let y = startY; y <= occ.maxY; y += 1) {
    const yOff = y * strideY;
    for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = occ.minX; x <= occ.maxX; x += 1) {
        if (cells[zOff + x] !== 0) {
          canopyVoxels += 1;
          xCounts[x] += 1;
          zCounts[z] += 1;
        }
      }
    }
  }
  if (canopyVoxels === 0 || occ.spanX < 8 || occ.spanZ < 8) {
    return { evaluated: true, isFlatLeafSheet: false, crossPlaneShare: 0 };
  }

  let bestX = occ.minX;
  let bestXSum = -1;
  for (let x = occ.minX; x <= occ.maxX; x += 1) {
    const s = xCounts[x] + (x + 1 <= occ.maxX ? xCounts[x + 1] : 0);
    if (s > bestXSum) {
      bestXSum = s;
      bestX = x;
    }
  }

  let bestZ = occ.minZ;
  let bestZSum = -1;
  for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
    const s = zCounts[z] + (z + 1 <= occ.maxZ ? zCounts[z + 1] : 0);
    if (s > bestZSum) {
      bestZSum = s;
      bestZ = z;
    }
  }

  let onCrossPlanes = 0;
  let xPlaneSpanZMin = dimZ;
  let xPlaneSpanZMax = -1;
  let zPlaneSpanXMin = dimX;
  let zPlaneSpanXMax = -1;

  for (let y = startY; y <= occ.maxY; y += 1) {
    const yOff = y * strideY;
    for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
      const zOff = yOff + z * dimX;
      const inZBand = z === bestZ || z === bestZ + 1;
      for (let x = occ.minX; x <= occ.maxX; x += 1) {
        if (cells[zOff + x] === 0) continue;
        const inXBand = x === bestX || x === bestX + 1;
        if (inXBand || inZBand) onCrossPlanes += 1;
        if (inXBand) {
          if (z < xPlaneSpanZMin) xPlaneSpanZMin = z;
          if (z > xPlaneSpanZMax) xPlaneSpanZMax = z;
        }
        if (inZBand) {
          if (x < zPlaneSpanXMin) zPlaneSpanXMin = x;
          if (x > zPlaneSpanXMax) zPlaneSpanXMax = x;
        }
      }
    }
  }

  const crossPlaneShare = onCrossPlanes / canopyVoxels;
  const xSpanRatio = xPlaneSpanZMax >= xPlaneSpanZMin ? (xPlaneSpanZMax - xPlaneSpanZMin + 1) / occ.spanZ : 0;
  const zSpanRatio = zPlaneSpanXMax >= zPlaneSpanXMin ? (zPlaneSpanXMax - zPlaneSpanXMin + 1) / occ.spanX : 0;
  const hasBroadSheet = Math.max(xSpanRatio, zSpanRatio) >= 0.6;
  const isFlatLeafSheet = hasBroadSheet && crossPlaneShare > 0.78;

  return {
    evaluated: true,
    isFlatLeafSheet,
    crossPlaneShare: Number(crossPlaneShare.toFixed(4)),
    xSpanRatio: Number(xSpanRatio.toFixed(4)),
    zSpanRatio: Number(zSpanRatio.toFixed(4)),
  };
}

/**
 * Detects flat oval/circular ground coaster base disks matching Skill 23 & v3-visual.mjs.
 */
export function detectFlatOvalGroundDisk(grid) {
  const occ = extractOccupiedBounds(grid);
  if (!occ || occ.solidCount === 0) return { evaluated: false, hasGroundDisk: false, bestIoU: 0 };
  const { dimX, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  const maxLayer = occ.minY + Math.min(6, Math.floor(occ.spanY * 0.08));
  let best = null;

  for (let y = occ.minY; y <= maxLayer; y += 1) {
    let left = dimX;
    let right = -1;
    let back = dimZ;
    let front = -1;
    let area = 0;
    const yOff = y * strideY;
    for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = occ.minX; x <= occ.maxX; x += 1) {
        if (cells[zOff + x] !== 0) {
          area += 1;
          if (x < left) left = x;
          if (x > right) right = x;
          if (z < back) back = z;
          if (z > front) front = z;
        }
      }
    }
    const X = right - left + 1;
    const Z = front - back + 1;
    const span = Math.min(X, Z);
    const aboveY = y + Math.ceil(span * 0.18);
    if (
      span < 16 ||
      span / Math.max(X, Z) < 0.8 ||
      area < occ.spanX * occ.spanZ * 0.13 ||
      aboveY > occ.minY + occ.spanY * 0.46 ||
      aboveY >= grid.dimY
    ) {
      continue;
    }
    let union = 0;
    let inter = 0;
    let above = 0;
    const aboveOff = aboveY * strideY;
    for (let z = back; z <= front; z += 1) {
      for (let x = left; x <= right; x += 1) {
        const filled = cells[yOff + z * dimX + x] !== 0;
        const u = (2 * x - left - right) / X;
        const v = (2 * z - back - front) / Z;
        const inside = u * u + v * v <= 1;
        if (inside || filled) union += 1;
        if (inside && filled) inter += 1;
        if (cells[aboveOff + z * dimX + x] !== 0) above += 1;
      }
    }
    const iou = union > 0 ? inter / union : 0;
    if (above <= 0.52 * area && iou >= 0.94 && iou > (best?.iou ?? 0)) {
      best = { y, iou: Number(iou.toFixed(4)), aboveRatio: Number((above / area).toFixed(4)) };
    }
  }
  return { evaluated: true, hasGroundDisk: Boolean(best), bestIoU: best?.iou ?? 0, detail: best };
}

/**
 * Detects guillotine-sliced vertical planar half-cylinder cliff faces on biome wonders.
 */
export function detectSlicedHalfCylinderCliff(grid) {
  const occ = extractOccupiedBounds(grid);
  if (!occ || occ.solidCount === 0 || occ.spanY < 16) {
    return { evaluated: false, isSlicedCliff: false, maxPlanarFill: 0 };
  }
  const { dimX, dimZ, cells } = grid;
  const strideY = dimX * dimZ;

  const measureFaceX = (xPlane) => {
    let filled = 0;
    const total = occ.spanY * occ.spanZ;
    for (let y = occ.minY; y <= occ.maxY; y += 1) {
      const yOff = y * strideY;
      for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
        if (cells[yOff + z * dimX + xPlane] !== 0) filled += 1;
      }
    }
    return total > 0 ? filled / total : 0;
  };
  const measureFaceZ = (zPlane) => {
    let filled = 0;
    const total = occ.spanY * occ.spanX;
    for (let y = occ.minY; y <= occ.maxY; y += 1) {
      const yOff = y * strideY + zPlane * dimX;
      for (let x = occ.minX; x <= occ.maxX; x += 1) {
        if (cells[yOff + x] !== 0) filled += 1;
      }
    }
    return total > 0 ? filled / total : 0;
  };

  const candidates = [];
  if (occ.spanZ >= 12) {
    candidates.push({ face: 'nx', fill: measureFaceX(occ.minX) });
    candidates.push({ face: 'px', fill: measureFaceX(occ.maxX) });
  }
  if (occ.spanX >= 12) {
    candidates.push({ face: 'nz', fill: measureFaceZ(occ.minZ) });
    candidates.push({ face: 'pz', fill: measureFaceZ(occ.maxZ) });
  }
  const worst = candidates.reduce((acc, c) => (c.fill > acc.fill ? c : acc), { face: null, fill: 0 });
  return {
    evaluated: candidates.length > 0,
    isSlicedCliff: worst.fill > 0.82,
    maxPlanarFill: Number(worst.fill.toFixed(4)),
    worstFace: worst.face,
  };
}

// ---------------------------------------------------------------------------
// 4. Individual Category Check Handlers (All 8 WP-AC06 Rule Files)
// ---------------------------------------------------------------------------

function makeResult(status, measured = null, limit = null, unit = null, message = null) {
  return { status, measured, limit, unit, message };
}

function checkDryFluidContainersSchema(containers) {
  if (!Array.isArray(containers) || containers.length === 0) {
    return { ok: true, checkedCount: 0, errors: [] };
  }
  const errors = [];
  for (let i = 0; i < containers.length; i += 1) {
    const fc = containers[i];
    if (!isPlainObject(fc)) {
      errors.push(`fluidContainers[${i}] is not an object`);
      continue;
    }
    if (fc.closedShell !== true) {
      errors.push(`fluidContainers[${i}].closedShell must be strictly true`);
    }
    if (fc.initialMass !== 0) {
      errors.push(`fluidContainers[${i}].initialMass must be strictly 0 (got ${fc.initialMass})`);
    }
    if (typeof fc.capacityLiters !== 'number' || !Number.isFinite(fc.capacityLiters) || fc.capacityLiters <= 0) {
      errors.push(`fluidContainers[${i}].capacityLiters must be a positive finite number`);
    }
    if (typeof fc.rimHeightM !== 'number' || !Number.isFinite(fc.rimHeightM) || fc.rimHeightM <= 0) {
      errors.push(`fluidContainers[${i}].rimHeightM must be a positive finite number`);
    }
    const ib = boundsSizeMeters(fc.innerBounds);
    if (!ib) {
      errors.push(`fluidContainers[${i}].innerBounds must have valid min < max vectors`);
    }
  }
  return { ok: errors.length === 0, checkedCount: containers.length, errors };
}

export const CATEGORY_CHECK_HANDLERS = Object.freeze({
  // ----- Shared / Cross-Category Checks -----
  connected_26_floating_voxel_hygiene(ctx, rule) {
    const target = ctx.partGrids || ctx.grid;
    if (!target) return makeResult('unverified', null, rule.max ?? 0, 'count', 'No voxel grid provided.');
    const analysis = analyzeAssetFloatingVoxels(target, {
      allowMultipleGroundedComponents: ctx.allowMultipleGroundedComponents === true,
      groundToleranceVoxels: ctx.groundToleranceVoxels ?? 0,
    });
    const maxAllowed = typeof rule.max === 'number' ? rule.max : 0;
    if (analysis.totalSolidVoxels === 0) {
      return makeResult('failed', 0, 1, 'count', 'Voxel grid is empty (0 solid voxels).');
    }
    if (analysis.floatingVoxelCount > maxAllowed) {
      return makeResult(
        'failed',
        analysis.floatingVoxelCount,
        maxAllowed,
        'count',
        `Detected ${analysis.floatingVoxelCount} floating voxel(s) across ${analysis.floatingComponentCount} disconnected island(s) (${analysis.isolatedSingletons} singleton specks).`
      );
    }
    return makeResult('passed', analysis.floatingVoxelCount, maxAllowed, 'count');
  },

  lod1_strictly_lighter_than_lod0(ctx) {
    const lod0 = ctx.stats?.lod0Vertices ?? ctx.lod0Vertices;
    const lod1 = ctx.stats?.lod1Vertices ?? ctx.lod1Vertices;
    if (typeof lod0 !== 'number' || typeof lod1 !== 'number') {
      return makeResult('unverified', null, null, 'count', 'Missing LOD0/LOD1 vertex counts.');
    }
    if (lod0 <= 0 || lod1 <= 0 || lod1 >= lod0) {
      return makeResult('failed', lod1, lod0, 'count', `LOD1 (${lod1}) must be positive and strictly fewer than LOD0 (${lod0}).`);
    }
    return makeResult('passed', lod1, lod0, 'count');
  },

  dry_fluid_container_no_static_water(ctx) {
    const fluidContainers = ctx.fluidContainers ?? ctx.entry?.fluidContainers;
    const waterScan = ctx.grid ? countStaticBakedWaterVoxels(ctx.grid) : null;
    const schemaRes = checkDryFluidContainersSchema(fluidContainers);
    const requiresContainer = ctx.requiresFluidContainer === true || ctx.resolved?.features?.includes('dry_fluid_container');

    if (waterScan && waterScan.staticWaterVoxels > 0) {
      return makeResult(
        'failed',
        waterScan.staticWaterVoxels,
        0,
        'count',
        `Detected ${waterScan.staticWaterVoxels} static baked fluid voxel(s) using keys [${waterScan.matchedMaterialKeys.join(', ')}].`
      );
    }
    if (!schemaRes.ok) {
      return makeResult('failed', schemaRes.errors.length, 0, 'count', schemaRes.errors.join('; '));
    }
    if (requiresContainer && schemaRes.checkedCount === 0) {
      return makeResult('failed', 0, 1, 'count', 'Asset requires dry fluidContainers metadata with closedShell: true and initialMass: 0.');
    }
    if (!waterScan && schemaRes.checkedCount === 0) {
      return makeResult('unverified', null, 0, 'count', 'No voxel grid or fluidContainers provided.');
    }
    return makeResult('passed', 0, 0, 'count');
  },

  semantic_materials_strict(ctx, _rule, registry) {
    const allowed = new Set(registry?.common?.semanticMaterials?.allowedKeys || []);
    const forbiddenFallback = new Set(
      registry?.common?.semanticMaterials?.forbiddenFallbackKeysForNewAssets || ['matte_voxel', 'unknown_solid']
    );
    let keys = null;
    if (ctx.grid) {
      const counts = inspectGridMaterials(ctx.grid);
      keys = counts ? Object.keys(counts) : [];
    } else if (Array.isArray(ctx.materialKeys)) {
      keys = ctx.materialKeys;
    } else if (Array.isArray(ctx.entry?.materialKeys)) {
      keys = ctx.entry.materialKeys;
    }
    if (!keys || keys.length === 0) {
      return makeResult('unverified', null, null, null, 'No occupied grid or materialKeys provided.');
    }
    const bad = [];
    for (const k of keys) {
      if (forbiddenFallback.has(k)) bad.push(`forbidden_fallback:${k}`);
      else if (FLUID_PLACEHOLDER_KEYS.has(k)) bad.push(`forbidden_baked_fluid:${k}`);
      else if (allowed.size > 0 && !allowed.has(k)) bad.push(`unknown_semantic_key:${k}`);
    }
    if (bad.length > 0) {
      return makeResult('failed', bad.length, 0, 'count', `Invalid semantic materials: ${bad.join(', ')}`);
    }
    return makeResult('passed', keys.length, 1, 'count');
  },

  grounding_pivot_origin(ctx, rule) {
    const b = resolvePhysicalBounds(ctx);
    if (!b) return makeResult('unverified', null, rule.max ?? 0.001, 'm', 'No bounds or grid provided.');
    const tol = typeof rule.max === 'number' ? rule.max : 0.001;
    const err = Math.abs(b.minY);
    if (err > tol + EPS) {
      return makeResult('failed', Number(err.toFixed(6)), tol, 'm', `Base minY (${b.minY} m) exceeds grounding tolerance ${tol} m.`);
    }
    return makeResult('passed', Number(err.toFixed(6)), tol, 'm');
  },

  atomic_spec_ports_in_bounds(ctx) {
    const spec = ctx.atomicSpec ?? ctx.entry?.atomicSpec;
    if (!isPlainObject(spec)) {
      return makeResult('failed', 0, 1, 'count', 'Missing static pure-data atomicSpec.');
    }
    const b = resolvePhysicalBounds(ctx);
    const ports = Array.isArray(spec.ports) ? spec.ports : [];
    if (ports.length === 0 && !isNonEmptyString(spec.itemClass) && !isNonEmptyString(spec.kind)) {
      return makeResult('failed', 0, 1, 'count', 'atomicSpec must declare non-empty ports[] or valid itemClass/kind.');
    }
    if (b && ports.length > 0) {
      const margin = 0.05;
      for (let i = 0; i < ports.length; i += 1) {
        const pos = readVec3(ports[i]?.position || ports[i]?.localPos);
        if (!pos) continue;
        if (
          pos[0] < b.min[0] - margin ||
          pos[0] > b.max[0] + margin ||
          pos[1] < b.min[1] - margin ||
          pos[1] > b.max[1] + margin ||
          pos[2] < b.min[2] - margin ||
          pos[2] > b.max[2] + margin
        ) {
          return makeResult('failed', i, 0, 'count', `atomicSpec.ports[${i}] position [${pos.join(', ')}] lies outside asset bounds.`);
        }
      }
    }
    return makeResult('passed', ports.length, 0, 'count');
  },

  wave_anti_clone_uniqueness(ctx, rule) {
    if (!Array.isArray(ctx.waveItems) || ctx.waveItems.length === 0) {
      return makeResult('unverified', null, rule.min ?? 0.9, 'ratio', 'Wave batch items not supplied for single-entry check.');
    }
    const res = checkWaveAntiClone(ctx.waveItems, { minUniqueRatio: rule.min ?? 0.9 });
    return makeResult(
      res.status,
      res.unique3dRatio,
      rule.min ?? 0.9,
      'ratio',
      res.ok ? null : `Anti-clone gate failed: unique3dRatio=${res.unique3dRatio}, near3d=${res.near3dClonePairs.length}, astClones=${res.astClonePairs.length}.`
    );
  },

  // ----- Buildings Checks (buildings.v1.json) -----
  building_doorway_clearance(ctx) {
    const doors = ctx.buildingMetrics?.doorways ?? ctx.entry?.buildingMeta?.doorways;
    if (!Array.isArray(doors) || doors.length === 0) {
      return makeResult('unverified', null, 2.2, 'm', 'No doorway clearance measurements supplied.');
    }
    let minH = Infinity;
    for (const d of doors) {
      const h = Number(d?.clearHeightM ?? d?.heightM);
      const w = Number(d?.clearWidthM ?? d?.widthM);
      if (d?.glassBlocked === true || d?.blocked === true) {
        return makeResult('failed', 0, 2.2, 'm', 'Walkable doorway is blocked by glass or solid voxels.');
      }
      if (!Number.isFinite(h) || !Number.isFinite(w)) {
        return makeResult('failed', null, 2.2, 'm', 'Doorway measurement has non-finite dimensions.');
      }
      if (h < minH) minH = h;
      if (h < 2.2 - EPS || w < 1.25 - EPS) {
        return makeResult('failed', h, 2.2, 'm', `Doorway ${w.toFixed(2)}x${h.toFixed(2)} m below 1.25x2.20 m clearance.`);
      }
    }
    return makeResult('passed', minH, 2.2, 'm');
  },

  building_story_ceiling_height(ctx) {
    const rooms = ctx.shellSpec?.rooms ?? ctx.entry?.shellSpec?.rooms;
    const storyHeights = ctx.buildingMetrics?.storyHeightsMeters ?? ctx.interiorMeta?.storyHeightsMeters;
    if (!Array.isArray(rooms) && !Array.isArray(storyHeights)) {
      return makeResult('unverified', null, 2.6, 'm', 'No shellSpec rooms or storyHeightsMeters supplied.');
    }
    let minCeiling = Infinity;
    if (Array.isArray(rooms)) {
      for (const r of rooms) {
        const c = Number(r?.ceiling);
        if (!Number.isFinite(c) || c < 2.6 - EPS) {
          return makeResult('failed', c, 2.6, 'm', `Room ceiling ${c} m is below 2.60 m minimum.`);
        }
        if (c < minCeiling) minCeiling = c;
      }
    }
    if (Array.isArray(storyHeights)) {
      for (const sh of storyHeights) {
        if (!Number.isFinite(sh) || sh < 3.0 - EPS) {
          return makeResult('failed', sh, 3.0, 'm', `Story height ${sh} m is below 3.00 m minimum.`);
        }
        if (sh < minCeiling) minCeiling = sh;
      }
    }
    return makeResult('passed', minCeiling, 2.6, 'm');
  },

  building_stair_geometry(ctx) {
    const stair = ctx.buildingMetrics?.stair ?? ctx.interiorMeta?.stair;
    if (!isPlainObject(stair)) {
      return makeResult('unverified', null, 0.21, 'm', 'No stair geometry evidence supplied.');
    }
    if (stair.levelsDisconnected > 0) {
      return makeResult('failed', stair.levelsDisconnected, 0, 'count', `levels_disconnected=${stair.levelsDisconnected} (must be 0).`);
    }
    if (typeof stair.riserM === 'number' && stair.riserM > 0.21 + EPS) {
      return makeResult('failed', stair.riserM, 0.21, 'm', `Stair riser ${stair.riserM} m exceeds 0.21 m.`);
    }
    if (typeof stair.treadM === 'number' && stair.treadM < 0.24 - EPS) {
      return makeResult('failed', stair.treadM, 0.24, 'm', `Stair tread ${stair.treadM} m below 0.24 m.`);
    }
    if (typeof stair.widthM === 'number' && stair.widthM < 0.9 - EPS) {
      return makeResult('failed', stair.widthM, 0.9, 'm', `Stair width ${stair.widthM} m below 0.90 m.`);
    }
    if (typeof stair.headroomM === 'number' && stair.headroomM < 2.0 - EPS) {
      return makeResult('failed', stair.headroomM, 2.0, 'm', `Stair headroom ${stair.headroomM} m below 2.00 m.`);
    }
    return makeResult('passed', stair.riserM ?? 0, 0.21, 'm');
  },

  building_relief_and_paint_craft(ctx) {
    if (isNonEmptyString(ctx.sourceCode)) {
      const scan = checkSourceStaticRules(ctx.sourceCode);
      if (!scan.signals.hasArchitecturalRelief || !scan.signals.hasSurfaceCraftPaint) {
        return makeResult(
          'failed',
          0,
          1,
          'count',
          `Missing building craft primitives: ArchitecturalRelief=${scan.signals.hasArchitecturalRelief}, paint()=${scan.signals.hasSurfaceCraftPaint}.`
        );
      }
      return makeResult('passed', 1, 1, 'count');
    }
    const craft = ctx.buildingMetrics?.craft;
    if (isPlainObject(craft)) {
      if (craft.hasArchitecturalRelief === true && craft.hasPaint === true && craft.isFlatColorBox !== true) {
        return makeResult('passed', 1, 1, 'count');
      }
      return makeResult('failed', 0, 1, 'count', 'Building lacks ArchitecturalRelief/paint() or is a flat single-color box.');
    }
    return makeResult('unverified', null, 1, 'count', 'No building sourceCode or craft metrics supplied.');
  },

  megacity_seam_and_capsule_bounds(ctx) {
    const m = ctx.megacityMeta ?? ctx.entry;
    if (!isPlainObject(m) || !Array.isArray(m.moduleSizeM) || m.moduleSizeM.length !== 3) {
      return makeResult('failed', 0, 1, 'count', 'Megacity module missing 3-axis moduleSizeM.');
    }
    const vs = Number(ctx.voxelSizeMeters ?? ctx.grid?.voxelSizeMeters ?? m.voxelSizeMeters);
    if (!Number.isFinite(vs) || vs <= 0) {
      return makeResult('unverified', null, null, 'm', 'Missing voxelSizeMeters for megacity divisibility check.');
    }
    for (let i = 0; i < 3; i += 1) {
      const cells = m.moduleSizeM[i] / vs;
      if (Math.abs(cells - Math.round(cells)) > 1e-4) {
        return makeResult('failed', cells, Math.round(cells), 'voxel', `moduleSizeM[${i}] (${m.moduleSizeM[i]} m) is not cleanly divisible by voxelSizeMeters (${vs} m).`);
      }
    }
    if (!Array.isArray(m.seamPorts) || m.seamPorts.length === 0 || !isPlainObject(m.hlodBudget)) {
      return makeResult('failed', 0, 1, 'count', 'Megacity module requires non-empty seamPorts and hlodBudget.');
    }
    return makeResult('passed', m.seamPorts.length, 1, 'count');
  },

  // ----- Props & Tableware Checks (props.v1.json) -----
  prop_real_world_scale(ctx) {
    const b = resolvePhysicalBounds(ctx);
    if (!b) return makeResult('unverified', null, 1.2, 'm', 'No bounds or grid provided.');
    const ruleFile = getCategoryRuleFile('props.v1.json');
    const subType = ctx.subType || ctx.entry?.subType;
    const env = subType ? ruleFile?.realWorldScaleEnvelopes?.[subType] : null;
    if (env) {
      if (Array.isArray(env.heightMeters) && (b.height < env.heightMeters[0] - EPS || b.height > env.heightMeters[1] + EPS)) {
        return makeResult('failed', b.height, env.heightMeters[1], 'm', `Prop '${subType}' height ${b.height.toFixed(3)} m outside [${env.heightMeters[0]}, ${env.heightMeters[1]}] m.`);
      }
      if (Array.isArray(env.diameterMeters)) {
        const diam = Math.max(b.width, b.depth);
        if (diam < env.diameterMeters[0] - EPS || diam > env.diameterMeters[1] + EPS) {
          return makeResult('failed', diam, env.diameterMeters[1], 'm', `Prop '${subType}' diameter ${diam.toFixed(3)} m outside [${env.diameterMeters[0]}, ${env.diameterMeters[1]}] m.`);
        }
      }
      if (typeof env.maxSpanMeters === 'number' && b.longest > env.maxSpanMeters + EPS) {
        return makeResult('failed', b.longest, env.maxSpanMeters, 'm', `Prop '${subType}' span ${b.longest.toFixed(3)} m exceeds ${env.maxSpanMeters} m.`);
      }
      return makeResult('passed', b.longest, env.maxSpanMeters ?? 1.2, 'm');
    }
    const maxSpan = ctx.resolved?.category === 'dish_tableware' ? 0.9 : 1.2;
    const minHoriz = ctx.resolved?.category === 'relic' ? 0.03 : 0.06;
    if (b.longest > maxSpan + EPS || Math.max(b.width, b.depth) < minHoriz - EPS) {
      return makeResult('failed', b.longest, maxSpan, 'm', `Prop dimensions [${b.width.toFixed(3)}, ${b.height.toFixed(3)}, ${b.depth.toFixed(3)}] m violate real-world bounds.`);
    }
    return makeResult('passed', b.longest, maxSpan, 'm');
  },

  tableware_real_world_scale(ctx) {
    return CATEGORY_CHECK_HANDLERS.prop_real_world_scale(ctx);
  },

  // ----- Furnishings Checks (furnishings.v1.json) -----
  furnishing_ergonomic_scale(ctx) {
    const meta = ctx.furnishingMeta ?? ctx.entry?.furnishingMeta;
    const seatY = meta?.seatY;
    if (seatY === undefined || seatY === null) {
      if (ctx.subType === 'chair' || ctx.subType === 'bench' || meta?.role === 'chair' || meta?.role === 'bench') {
        return makeResult('failed', null, 0.45, 'm', 'Seating furnishing must declare ergonomic seatY in [0.38, 0.52] m.');
      }
      return makeResult('passed', null, 0.52, 'm', 'Non-seating furnishing.');
    }
    if (typeof seatY !== 'number' || !Number.isFinite(seatY) || seatY < 0.38 - EPS || seatY > 0.52 + EPS) {
      return makeResult('failed', seatY, 0.52, 'm', `Seat height ${seatY} m outside ergonomic [0.38, 0.52] m range.`);
    }
    return makeResult('passed', seatY, 0.52, 'm');
  },

  furnishing_table_surface_height(ctx) {
    const meta = ctx.furnishingMeta ?? ctx.entry?.furnishingMeta;
    const isTable =
      meta?.role === 'table' ||
      meta?.role === 'desk' ||
      meta?.role === 'counter' ||
      meta?.role === 'workbench' ||
      ctx.subType === 'table';
    const nonTableTokens = [
      ctx.id,
      ctx.entryId,
      ctx.entry?.id,
      meta?.id,
      meta?.entryId,
      meta?.category,
      meta?.subcategory,
      meta?.functionalSlotType,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    const isExplicitNonTable =
      Boolean(meta?.role && !['table', 'desk', 'counter', 'workbench'].includes(meta.role)) ||
      /(?:pallet|planter|stall|stand|crate|barrel|rack|shelf|bollard|bench|stool|chair|bed|rug|hearth|fountain|cart|noticeboard|kiosk)/.test(
        nonTableTokens
      );
    if (!isTable && (meta?.surfaceTopY === undefined || isExplicitNonTable)) {
      return makeResult('passed', null, 0.85, 'm', 'Non-table furnishing.');
    }
    const topY = meta?.surfaceTopY;
    if (typeof topY !== 'number' || !Number.isFinite(topY) || topY < 0.68 - EPS || topY > 0.85 + EPS) {
      return makeResult('failed', topY, 0.85, 'm', `Table surfaceTopY ${topY} m outside ergonomic [0.68, 0.85] m range.`);
    }
    return makeResult('passed', topY, 0.85, 'm');
  },

  furnishing_bed_length(ctx) {
    const meta = ctx.furnishingMeta ?? ctx.entry?.furnishingMeta;
    const isBed = meta?.role === 'bed' || ctx.subType === 'bed';
    if (!isBed) return makeResult('passed', null, 1.85, 'm', 'Non-bed furnishing.');
    const b = resolvePhysicalBounds(ctx);
    if (!b) return makeResult('unverified', null, 1.85, 'm', 'Missing bed bounds.');
    const bedLen = Math.max(b.width, b.depth);
    if (bedLen < 1.85 - EPS) {
      return makeResult('failed', bedLen, 1.85, 'm', `Bed length ${bedLen.toFixed(2)} m below 1.85 m minimum for 1.75 m human.`);
    }
    return makeResult('passed', bedLen, 1.85, 'm');
  },

  furnishing_interaction_sockets(ctx) {
    const meta = ctx.furnishingMeta ?? ctx.entry?.furnishingMeta;
    if (!isPlainObject(meta)) {
      return makeResult('failed', 0, 1, 'count', 'Missing furnishingMeta.');
    }
    if (meta.role === 'rug' || ctx.subType === 'rug') {
      return makeResult('passed', 0, 0, 'count');
    }
    const sockets = meta.interactionSockets;
    if (!Array.isArray(sockets) || sockets.length === 0) {
      return makeResult('failed', 0, 1, 'count', 'Interactive furnishing missing furnishingMeta.interactionSockets.');
    }
    for (let i = 0; i < sockets.length; i += 1) {
      const s = sockets[i];
      const okTrip =
        isFiniteVec3(s?.approachLocal?.position || s?.approachLocal) &&
        isFiniteVec3(s?.contactLocal?.position || s?.contactLocal) &&
        isFiniteVec3(s?.exitLocal?.position || s?.exitLocal);
      if (!okTrip) {
        return makeResult('failed', i, 0, 'count', `interactionSockets[${i}] missing finite approachLocal/contactLocal/exitLocal triplet.`);
      }
    }
    return makeResult('passed', sockets.length, 1, 'count');
  },

  furnishing_rug_orientation(ctx) {
    const meta = ctx.furnishingMeta ?? ctx.entry?.furnishingMeta;
    const isRug = meta?.role === 'rug' || meta?.functionalSlotType === 'rug' || ctx.subType === 'rug';
    if (!isRug) return makeResult('passed', null, 0.08, 'm');
    if (meta?.rugState === 'rolled') return makeResult('passed', 0, 0.08, 'm');
    const b = resolvePhysicalBounds(ctx);
    if (!b) return makeResult('unverified', null, 0.08, 'm', 'Missing rug bounds.');
    const shortSide = Math.min(b.width, b.depth);
    if (b.height > 0.08 + EPS || b.height > shortSide * 0.15 + EPS) {
      return makeResult('failed', b.height, 0.08, 'm', `Flat rug height ${b.height.toFixed(3)} m exceeds 0.08 m or 15% of short side.`);
    }
    return makeResult('passed', b.height, 0.08, 'm');
  },

  furnishing_support_surface_meta(ctx) {
    const meta = ctx.furnishingMeta ?? ctx.entry?.furnishingMeta;
    const needsSupport =
      meta?.supportsClutter === true ||
      ['table', 'desk', 'counter', 'shelf', 'workbench'].includes(meta?.role) ||
      ctx.subType === 'table';
    if (!needsSupport) return makeResult('passed', null, 1, 'count');
    const rects = meta?.supportRects;
    const topY = meta?.surfaceTopY;
    if (!Number.isFinite(topY) || !Array.isArray(rects) || rects.length === 0) {
      return makeResult('failed', 0, 1, 'count', 'Clutter-supporting furnishing requires valid surfaceTopY and non-empty supportRects.');
    }
    const b = resolvePhysicalBounds(ctx);
    for (let i = 0; i < rects.length; i += 1) {
      const r = rects[i];
      if (![r?.x, r?.z, r?.hx, r?.hz].every((n) => typeof n === 'number' && Number.isFinite(n)) || r.hx <= 0 || r.hz <= 0) {
        return makeResult('failed', i, 1, 'count', `Invalid supportRects[${i}].`);
      }
      if (b && (Math.abs(r.x) + r.hx > b.width * 0.5 + 0.005 || Math.abs(r.z) + r.hz > b.depth * 0.5 + 0.005)) {
        return makeResult('failed', i, 1, 'count', `supportRects[${i}] extends outside horizontal bounds.`);
      }
    }
    return makeResult('passed', rects.length, 1, 'count');
  },

  // ----- Creatures Checks (creatures.v1.json) -----
  creature_real_world_scale(ctx) {
    const ruleFile = getCategoryRuleFile('creatures.v1.json');
    const speciesKey = ctx.speciesClass || ctx.creatureMetrics?.speciesClass || ctx.entry?.speciesClass;
    const spec = speciesKey ? ruleFile?.realWorldSpeciesScales?.[speciesKey] : null;
    if (!spec) {
      const b = resolvePhysicalBounds(ctx);
      if (!b) return makeResult('unverified', null, null, 'm', 'No speciesClass or bounds provided.');
      if (b.height < 0.08 || b.longest > 25) {
        return makeResult('failed', b.height, 25, 'm', `Creature scale [${b.width}, ${b.height}, ${b.depth}] out of physical bounds.`);
      }
      return makeResult('passed', b.height, 25, 'm');
    }
    const cm = ctx.creatureMetrics || {};
    const b = resolvePhysicalBounds(ctx);
    if (Array.isArray(spec.withersMeters)) {
      const withers = cm.withersHeightMeters ?? b?.height;
      if (typeof withers !== 'number' || !Number.isFinite(withers)) {
        return makeResult('unverified', null, spec.withersMeters[1], 'm', `Missing withersHeightMeters for '${speciesKey}'.`);
      }
      if (withers < spec.withersMeters[0] - EPS || withers > spec.withersMeters[1] + EPS) {
        return makeResult(
          'failed',
          withers,
          spec.withersMeters[1],
          'm',
          `Species '${speciesKey}' withers height ${withers} m outside real-world [${spec.withersMeters[0]}, ${spec.withersMeters[1]}] m.`
        );
      }
      if (Array.isArray(spec.bellyToWithersRatio) && typeof cm.bellyToWithersRatio === 'number') {
        const [lo, hi] = spec.bellyToWithersRatio;
        if (cm.bellyToWithersRatio < lo - EPS || cm.bellyToWithersRatio > hi + EPS) {
          return makeResult(
            'failed',
            cm.bellyToWithersRatio,
            hi,
            'ratio',
            `Species '${speciesKey}' belly:withers ratio ${cm.bellyToWithersRatio} outside [${lo}, ${hi}].`
          );
        }
      }
      return makeResult('passed', withers, spec.withersMeters[1], 'm');
    }
    if (Array.isArray(spec.heightMeters)) {
      const h = cm.heightMeters ?? b?.height;
      if (typeof h !== 'number' || !Number.isFinite(h)) {
        return makeResult('unverified', null, spec.heightMeters[1], 'm', `Missing heightMeters for '${speciesKey}'.`);
      }
      if (h < spec.heightMeters[0] - EPS || h > spec.heightMeters[1] + EPS) {
        return makeResult(
          'failed',
          h,
          spec.heightMeters[1],
          'm',
          `Species '${speciesKey}' height ${h} m outside [${spec.heightMeters[0]}, ${spec.heightMeters[1]}] m.`
        );
      }
      return makeResult('passed', h, spec.heightMeters[1], 'm');
    }
    if (Array.isArray(spec.lengthMeters)) {
      const len = cm.lengthMeters ?? b?.longest;
      if (typeof len !== 'number' || !Number.isFinite(len)) {
        return makeResult('unverified', null, spec.lengthMeters[1], 'm', `Missing lengthMeters for '${speciesKey}'.`);
      }
      if (len < spec.lengthMeters[0] - EPS || len > spec.lengthMeters[1] + EPS) {
        return makeResult(
          'failed',
          len,
          spec.lengthMeters[1],
          'm',
          `Species '${speciesKey}' length ${len} m outside [${spec.lengthMeters[0]}, ${spec.lengthMeters[1]}] m.`
        );
      }
      return makeResult('passed', len, spec.lengthMeters[1], 'm');
    }
    return makeResult('unverified', null, null, 'm', 'No measurable scale bounds on species.');
  },

  quadruped_cannon_min_voxels(ctx) {
    const ruleFile = getCategoryRuleFile('creatures.v1.json');
    const floors = ruleFile?.quadrupedAnatomyV2Lock?.minCannonVoxelsByClass || {
      equine_bovid_camelid: 8,
      medium_large_quadruped: 6,
      small_mammal: 5,
    };
    const cm = ctx.creatureMetrics || {};
    const cannonV = cm.cannonBoneVoxels;
    if (typeof cannonV !== 'number' || !Number.isFinite(cannonV)) {
      return makeResult('unverified', null, 5, 'voxel', 'Missing cannonBoneVoxels measurement.');
    }
    const speciesSpec = cm.speciesClass ? ruleFile?.realWorldSpeciesScales?.[cm.speciesClass] : null;
    const limbClass = cm.limbClass || speciesSpec?.limbClass || (ctx.resolved?.standardId === 'creature.quadruped.mount' ? 'equine_bovid_camelid' : 'medium_large_quadruped');
    const minRequired = floors[limbClass] ?? 6;
    if (cannonV <= 4 || cannonV < minRequired) {
      return makeResult(
        'failed',
        cannonV,
        minRequired,
        'voxel',
        `Quadruped cannon bone width ${cannonV}v below class '${limbClass}' floor ${minRequired}v (toothpick legs forbidden).`
      );
    }
    return makeResult('passed', cannonV, minRequired, 'voxel');
  },

  quadruped_non_elliptical_and_frenet(ctx) {
    if (isNonEmptyString(ctx.sourceCode)) {
      const scan = checkSourceStaticRules(ctx.sourceCode);
      if (scan.signals.hasLegacyEllipsoidRingPattern) {
        return makeResult('failed', 0, 1, 'count', 'Detected legacy pure-ellipsoid ring loft (u*u + v*v <= 1) without loftAnatomical.');
      }
      if (scan.signals.hasLegacySteepNeckZSlice) {
        return makeResult('failed', 0, 1, 'count', 'Detected steep-neck world-Z cos(theta) slicing without sweepFrenetTube / TransportFrame.');
      }
      if (!scan.signals.hasLoftAnatomical || !scan.signals.hasSweepFrenetTube) {
        return makeResult(
          'failed',
          0,
          1,
          'count',
          `QuadrupedAnatomyCore V2 requires loftAnatomical (${scan.signals.hasLoftAnatomical}) and sweepFrenetTube/TransportFrame (${scan.signals.hasSweepFrenetTube}).`
        );
      }
      return makeResult('passed', 1, 1, 'count');
    }
    const cm = ctx.creatureMetrics;
    if (isPlainObject(cm)) {
      if (cm.usesPureEllipsoidLoft === true || cm.usesSteepNeckWorldZSlice === true) {
        return makeResult('failed', 0, 1, 'count', 'Pure ellipsoid ring loft or steep-neck world-Z slice is forbidden.');
      }
      if (cm.usesNonEllipticalLoft === true && cm.usesFrenetNeck === true) {
        return makeResult('passed', 1, 1, 'count');
      }
    }
    return makeResult('unverified', null, 1, 'count', 'No quadruped sourceCode or anatomy flags supplied.');
  },

  creature_option_b_eyes_and_luminance(ctx) {
    const isEyeless = ctx.resolved?.features?.includes('honestly_eyeless') || ctx.creatureMetrics?.honestlyEyeless === true;
    const eyeSockets = ctx.eyeSockets ?? ctx.entry?.eyeSockets;
    if (isEyeless) {
      const reason = ctx.eyelessReason ?? ctx.entry?.eyelessReason;
      if (!Array.isArray(eyeSockets) || eyeSockets.length !== 0 || !isNonEmptyString(reason)) {
        return makeResult('failed', eyeSockets?.length ?? -1, 0, 'count', 'honestly_eyeless species must export eyeSockets: [] and non-empty eyelessReason.');
      }
      return makeResult('passed', 0, 0, 'count');
    }

    if (!Array.isArray(eyeSockets) || eyeSockets.length === 0) {
      return makeResult('failed', 0, 2, 'count', 'Sighted creature missing Option B eyeSockets.');
    }

    // Verify real carved Style A (eye_cornea + eyelid_skin) or Style B (eye_luminous) voxels if grid is provided
    if (ctx.grid) {
      const mats = inspectGridMaterials(ctx.grid) || {};
      const corneaCount = mats.eye_cornea || 0;
      const luminousCount = mats.eye_luminous || 0;
      const eyelidCount = mats.eyelid_skin || 0;
      const hasStyleA = corneaCount > 0 && eyelidCount > 0;
      const hasStyleB = luminousCount > 0;
      if (!hasStyleA && !hasStyleB) {
        return makeResult(
          'failed',
          corneaCount + luminousCount,
          1,
          'count',
          `Metadata-only dummy eyes rejected: grid has eye_cornea=${corneaCount}, eye_luminous=${luminousCount}, eyelid_skin=${eyelidCount}.`
        );
      }
    } else if (ctx.creatureMetrics?.carvedCorneaVoxels === 0) {
      return makeResult('failed', 0, 1, 'count', 'Metadata-only dummy eyes rejected: carvedCorneaVoxels === 0.');
    }

    let minLum = Infinity;
    for (let i = 0; i < eyeSockets.length; i += 1) {
      const s = eyeSockets[i];
      if (s.recessDepthV !== undefined && s.recessDepthV !== 1) {
        return makeResult('failed', s.recessDepthV, 1, 'voxel', `eyeSockets[${i}].recessDepthV must equal 1 (got ${s.recessDepthV}).`);
      }
      const lum =
        typeof s.irisLuminance === 'number'
          ? s.irisLuminance
          : s.irisHex !== undefined
            ? computeRelativeLuminance(s.irisHex)
            : null;
      if (lum === null || !Number.isFinite(lum)) {
        return makeResult('failed', null, 0.35, 'ratio', `eyeSockets[${i}] missing valid irisHex or irisLuminance.`);
      }
      if (lum < minLum) minLum = lum;
      if (lum < 0.35 - EPS) {
        return makeResult('failed', Number(lum.toFixed(4)), 0.35, 'ratio', `eyeSockets[${i}] iris relative luminance ${lum.toFixed(4)} < 0.35 (dead black eye rejected).`);
      }
      if (typeof s.pupilFillRatio === 'number' && s.pupilFillRatio > 0.62 + EPS) {
        return makeResult('failed', s.pupilFillRatio, 0.62, 'ratio', `eyeSockets[${i}] pupilFillRatio ${s.pupilFillRatio} > 0.62.`);
      }
      if (s.hasCatchlight === false) {
        return makeResult('failed', 0, 1, 'count', `eyeSockets[${i}] missing catchlight highlight.`);
      }
    }
    return makeResult('passed', Number(minLum.toFixed(4)), 0.35, 'ratio');
  },

  creature_eye_facing_polarity(ctx) {
    if (ctx.resolved?.features?.includes('honestly_eyeless') || ctx.creatureMetrics?.honestlyEyeless === true) {
      return makeResult('passed', 0, 0, 'count');
    }
    const eyeSockets = ctx.eyeSockets ?? ctx.entry?.eyeSockets;
    if (!Array.isArray(eyeSockets) || eyeSockets.length === 0) {
      return makeResult('unverified', null, null, null, 'No eyeSockets provided.');
    }
    const ruleFile = getCategoryRuleFile('creatures.v1.json');
    const speciesKey = ctx.speciesClass || ctx.creatureMetrics?.speciesClass || ctx.entry?.speciesClass;
    const expectedFacing =
      ctx.creatureMetrics?.expectedEyeFacing ||
      ruleFile?.realWorldSpeciesScales?.[speciesKey]?.eyeFacing ||
      (ctx.resolved?.standardId === 'creature.avian' || ctx.resolved?.standardId === 'creature.aquatic' ? 'lateral' : null);
    if (!expectedFacing) {
      return makeResult('unverified', null, null, null, 'No expectedEyeFacing or speciesClass provided.');
    }
    for (let i = 0; i < eyeSockets.length; i += 1) {
      const f = readVec3(eyeSockets[i]?.facing);
      if (!f) return makeResult('failed', null, null, null, `eyeSockets[${i}] missing finite facing vector.`);
      const len = Math.hypot(f[0], f[1], f[2]);
      if (len < 0.5) return makeResult('failed', len, 1, null, `eyeSockets[${i}].facing has near-zero length.`);
      const nx = f[0] / len;
      const nz = f[2] / len;
      if (expectedFacing === 'lateral' && Math.abs(nx) < 0.85) {
        return makeResult('failed', Number(Math.abs(nx).toFixed(4)), 0.85, 'ratio', `Lateral-eyed species '${speciesKey || ctx.resolved?.standardId}' has non-lateral facing [${f.join(', ')}].`);
      }
      if (expectedFacing === 'forward' && nz < 0.7) {
        return makeResult('failed', Number(nz.toFixed(4)), 0.7, 'ratio', `Forward-eyed predator '${speciesKey}' has non-forward facing [${f.join(', ')}].`);
      }
    }
    return makeResult('passed', 1, 1, 'ratio');
  },

  creature_oral_and_jaw_hygiene(ctx) {
    const oral = ctx.creatureMetrics?.oral;
    if (!isPlainObject(oral)) {
      return makeResult('unverified', null, 0, 'count', 'No oral/jaw hygiene metrics provided.');
    }
    const issues = [];
    if (oral.exteriorPinkGumBleed === true) issues.push('BAN1_EXTERIOR_PINK_GUM_BLEED');
    if (oral.detachedBoxJawGap === true) issues.push('DETACHED_BOX_JAW_GAP');
    if (oral.raisedGoggleEyeFrame === true) issues.push('BAN2_RAISED_GOGGLE_FRAME');
    if (oral.duplicateEyes === true) issues.push('DUPLICATE_EYES');
    if (oral.buriedEyes === true) issues.push('BURIED_EYES');
    if (oral.floatingEyes === true) issues.push('FLOATING_EYES');
    if (issues.length > 0) {
      return makeResult('failed', issues.length, 0, 'count', `Oral/facial hygiene violations: ${issues.join(', ')}`);
    }
    return makeResult('passed', 0, 0, 'count');
  },

  avian_z_fold_rest_biomechanics(ctx) {
    const rest = ctx.avianRestMetrics ?? ctx.creatureMetrics?.avianRest;
    if (!isPlainObject(rest)) {
      return makeResult('unverified', null, 0, 'count', 'No avian rest biomechanics telemetry provided.');
    }
    if (rest.humanoidSitFallback === true) {
      return makeResult('failed', 1, 0, 'count', 'Avian rest illegally fell back to humanoid sit posture.');
    }
    if (typeof rest.feetAheadOfChestFrames !== 'number' || rest.feetAheadOfChestFrames > 0) {
      return makeResult(
        'failed',
        rest.feetAheadOfChestFrames ?? -1,
        0,
        'count',
        `Avian rest legs kicked ahead of chest on ${rest.feetAheadOfChestFrames} frame(s); legs must Z-fold backward under sternum.`
      );
    }
    if (rest.legFoldDirection && rest.legFoldDirection !== 'backward_z_fold') {
      return makeResult('failed', 1, 0, 'count', `Avian rest legFoldDirection '${rest.legFoldDirection}' must be 'backward_z_fold'.`);
    }
    if (typeof rest.visibleTibiaRatio === 'number' && rest.visibleTibiaRatio > 0.15 + EPS) {
      return makeResult(
        'failed',
        rest.visibleTibiaRatio,
        0.15,
        'ratio',
        `Avian rest exposed tibia ratio ${rest.visibleTibiaRatio} exceeds 0.15 maximum.`
      );
    }
    return makeResult('passed', 0, 0, 'count');
  },

  avian_preen_and_wing_contract(ctx) {
    const actions = ctx.entry?.availableActions ?? ctx.availableActions ?? [];
    const isAvian =
      ctx.resolved?.standardId === 'creature.avian' ||
      ctx.creatureMetrics?.isAvian === true ||
      ctx.resolved?.category === 'avian';
    if (!isAvian) {
      if (Array.isArray(actions) && actions.includes('preen')) {
        return makeResult('failed', 1, 0, 'count', 'Non-avian creature must not bind avian preen action.');
      }
      return makeResult('passed', 0, 0, 'count');
    }
    const wing = ctx.avianWingMetrics ?? ctx.creatureMetrics?.avianWing;
    if (!isPlainObject(wing)) {
      return makeResult('unverified', null, 45, 'deg', 'No avian wing kinematics telemetry supplied.');
    }
    if (typeof wing.idleWingWristAbsDeg === 'number' && wing.idleWingWristAbsDeg > 45 + EPS) {
      return makeResult('failed', wing.idleWingWristAbsDeg, 45, 'deg', `Avian idle wing wrist |rz|=${wing.idleWingWristAbsDeg} deg exceeds 45 deg.`);
    }
    if (typeof wing.flyFlapAmpDeg === 'number' && wing.flyFlapAmpDeg < 25 - EPS) {
      return makeResult('failed', wing.flyFlapAmpDeg, 25, 'deg', `Avian fly_flap amplitude ${wing.flyFlapAmpDeg} deg below 25 deg.`);
    }
    if (wing.preenChecked === true) {
      if ((wing.preenWingDeltaDeg ?? 0) < 10 - EPS || (wing.preenHeadNeckDeltaDeg ?? 0) < 15 - EPS) {
        return makeResult('failed', wing.preenWingDeltaDeg ?? 0, 10, 'deg', 'Avian preen must drive >= 10 deg wing and >= 15 deg head/neck motion.');
      }
    }
    return makeResult('passed', wing.idleWingWristAbsDeg ?? 0, 45, 'deg');
  },

  quadruped_independent_gait_phases(ctx) {
    const gait = ctx.gaitMetrics ?? ctx.creatureMetrics?.gait;
    if (!isPlainObject(gait)) {
      return makeResult('unverified', null, 0.05, 'ratio', 'No quadruped gait phase telemetry supplied.');
    }
    const phases = gait.gallopPhases;
    if (!isPlainObject(phases) || !['FL', 'FR', 'BL', 'BR'].every((k) => typeof phases[k] === 'number')) {
      return makeResult('failed', 0, 4, 'count', 'Quadruped gallop must supply 4 independent FL/FR/BL/BR phases.');
    }
    const wrapDist = (a, b) => {
      const d = Math.abs(((a - b) % 1 + 1) % 1);
      return Math.min(d, 1 - d);
    };
    const frontSep = wrapDist(phases.FL, phases.FR);
    const backSep = wrapDist(phases.BL, phases.BR);
    if (frontSep < 0.05 - EPS || backSep < 0.05 - EPS) {
      return makeResult(
        'failed',
        Number(Math.min(frontSep, backSep).toFixed(4)),
        0.05,
        'ratio',
        `Lockstep rocking-horse gallop detected: frontSep=${frontSep.toFixed(3)}, backSep=${backSep.toFixed(3)} (< 0.05).`
      );
    }
    if (typeof gait.idleLegJitterDeg === 'number' && gait.idleLegJitterDeg > 4.0 + EPS) {
      return makeResult('failed', gait.idleLegJitterDeg, 4.0, 'deg', `Idle leg jitter ${gait.idleLegJitterDeg} deg > 4.0 deg.`);
    }
    if (typeof gait.kneeSignFlips === 'number' && gait.kneeSignFlips > 0) {
      return makeResult('failed', gait.kneeSignFlips, 0, 'count', `Detected ${gait.kneeSignFlips} knee polarity flip(s).`);
    }
    if (typeof gait.rootFloatMeters === 'number' && gait.rootFloatMeters > 0.003 + EPS) {
      return makeResult('failed', gait.rootFloatMeters, 0.003, 'm', `Root float/sink ${gait.rootFloatMeters} m > 0.003 m.`);
    }
    return makeResult('passed', Number(Math.min(frontSep, backSep).toFixed(4)), 0.05, 'ratio');
  },

  creature_species_rest_policy(ctx) {
    const ruleFile = getCategoryRuleFile('creatures.v1.json');
    const speciesKey = ctx.speciesClass || ctx.creatureMetrics?.speciesClass || ctx.entry?.speciesClass;
    const expectedPolicy = ruleFile?.realWorldSpeciesScales?.[speciesKey]?.restPolicy;
    const actualPolicy = ctx.creatureMetrics?.restPolicy ?? ctx.entry?.restPolicy;
    if (!expectedPolicy || !actualPolicy) {
      return makeResult('unverified', null, null, null, 'Missing speciesClass or restPolicy for species rest policy check.');
    }
    if (actualPolicy !== expectedPolicy) {
      return makeResult('failed', null, null, null, `Species '${speciesKey}' restPolicy '${actualPolicy}' disagrees with frozen '${expectedPolicy}'.`);
    }
    return makeResult('passed', 1, 1, 'count');
  },

  // ----- Flora & Biome Wonder Checks (flora.v1.json) -----
  flora_no_lollipop_sphere(ctx) {
    if (!ctx.grid) return makeResult('unverified', null, 0.84, 'ratio', 'No flora voxel grid provided.');
    if (ctx.subType && !['adult_tree', 'ancient_tree', 'tree', 'shrub'].includes(ctx.subType)) {
      return makeResult('passed', 0, 0.84, 'ratio');
    }
    const det = detectFloraLollipopSphere(ctx.grid);
    if (!det.evaluated) return makeResult('unverified', null, 0.84, 'ratio', 'Grid has no canopy voxels.');
    if (det.isLollipop) {
      return makeResult(
        'failed',
        det.sphereIoU,
        0.84,
        'ratio',
        `Lollipop sphere canopy detected (sphereIoU=${det.sphereIoU}, crownVoid=${det.crownVoid}, trunkFill=${det.trunkFill}).`
      );
    }
    return makeResult('passed', det.sphereIoU, 0.84, 'ratio');
  },

  flora_no_flat_leaf_sheets(ctx) {
    if (!ctx.grid) return makeResult('unverified', null, 0.78, 'ratio', 'No flora voxel grid provided.');
    const det = detectFloraFlatLeafSheets(ctx.grid);
    if (!det.evaluated) return makeResult('unverified', null, 0.78, 'ratio', 'Grid has no foliage voxels.');
    if (det.isFlatLeafSheet) {
      return makeResult(
        'failed',
        det.crossPlaneShare,
        0.78,
        'ratio',
        `Vertical flat leaf sheet / X-cross cardboard foliage detected (crossPlaneShare=${det.crossPlaneShare}).`
      );
    }
    return makeResult('passed', det.crossPlaneShare, 0.78, 'ratio');
  },

  flora_no_oval_ground_disk(ctx) {
    if (!ctx.grid) return makeResult('unverified', null, 0.94, 'ratio', 'No voxel grid provided.');
    const det = detectFlatOvalGroundDisk(ctx.grid);
    if (!det.evaluated) return makeResult('unverified', null, 0.94, 'ratio', 'Grid empty.');
    if (det.hasGroundDisk) {
      return makeResult('failed', det.bestIoU, 0.94, 'ratio', `Flat oval ground coaster disk detected (ellipse IoU=${det.bestIoU}).`);
    }
    return makeResult('passed', det.bestIoU, 0.94, 'ratio');
  },

  flora_real_growth_scale(ctx) {
    const b = resolvePhysicalBounds(ctx);
    if (!b) return makeResult('unverified', null, null, 'm', 'No bounds or grid provided.');
    const ruleFile = getCategoryRuleFile('flora.v1.json');
    const subType = ctx.subType || ctx.entry?.subType || (ctx.resolved?.category === 'biome_wonder' ? 'biome_wonder' : null);
    const spec = subType ? ruleFile?.growthScaleBounds?.[subType] : null;
    if (!spec) {
      return makeResult('unverified', b.height, null, 'm', 'Missing flora subType for real growth scale check.');
    }
    if (Array.isArray(spec.heightMeters)) {
      const [lo, hi] = spec.heightMeters;
      if (b.height < lo - EPS || b.height > hi + EPS) {
        return makeResult('failed', b.height, hi, 'm', `Flora '${subType}' height ${b.height.toFixed(2)} m outside [${lo}, ${hi}] m.`);
      }
      return makeResult('passed', b.height, hi, 'm');
    }
    if (typeof spec.minHeightOrSpanMeters === 'number') {
      if (b.longest < spec.minHeightOrSpanMeters - EPS) {
        return makeResult('failed', b.longest, spec.minHeightOrSpanMeters, 'm', `Biome wonder span ${b.longest.toFixed(2)} m below ${spec.minHeightOrSpanMeters} m.`);
      }
      return makeResult('passed', b.longest, spec.minHeightOrSpanMeters, 'm');
    }
    return makeResult('passed', b.height, null, 'm');
  },

  flora_root_grounding(ctx) {
    const subType = ctx.subType || ctx.entry?.subType;
    const needsBurial =
      ctx.resolved?.category === 'biome_wonder' ||
      ['adult_tree', 'ancient_tree', 'tree', 'rock', 'cliff'].includes(subType);
    if (!needsBurial) return makeResult('passed', 0, -0.15, 'm');
    const b = resolvePhysicalBounds(ctx);
    const rootDepth = ctx.entry?.rootAnchor?.burialDepthM;
    if (typeof rootDepth === 'number' && rootDepth >= 0.15 - EPS) {
      return makeResult('passed', -rootDepth, -0.15, 'm');
    }
    if (!b) return makeResult('unverified', null, -0.15, 'm', 'Missing bounds/rootAnchor.');
    if (b.minY > -0.15 + EPS) {
      return makeResult('failed', b.minY, -0.15, 'm', `Tree/landform root minY (${b.minY} m) must be <= -0.15 m for slope grounding.`);
    }
    return makeResult('passed', b.minY, -0.15, 'm');
  },

  biome_wonder_no_sliced_cliff(ctx) {
    if (!ctx.grid) return makeResult('unverified', null, 0.82, 'ratio', 'No biome_wonder grid provided.');
    const det = detectSlicedHalfCylinderCliff(ctx.grid);
    if (!det.evaluated) return makeResult('passed', 0, 0.82, 'ratio');
    if (det.isSlicedCliff) {
      return makeResult(
        'failed',
        det.maxPlanarFill,
        0.82,
        'ratio',
        `Guillotine-sliced planar cliff face '${det.worstFace}' detected (planar fill ${det.maxPlanarFill} > 0.82).`
      );
    }
    return makeResult('passed', det.maxPlanarFill, 0.82, 'ratio');
  },

  // ----- Weapons & Tools Checks (weapons.v1.json) -----
  weapon_combat_class_tag(ctx) {
    const ruleFile = getCategoryRuleFile('weapons.v1.json');
    const wm = ctx.weaponMeta ?? ctx.entry?.weaponMeta ?? ctx.entry;
    const weaponClass = wm?.weaponClass || wm?.attackClass;
    const gripMode = wm?.gripMode;
    const delivery = wm?.delivery;
    const stdSpec = ruleFile?.standards?.[ctx.resolved?.standardId];

    if (!isNonEmptyString(weaponClass)) {
      return makeResult('failed', 0, 1, 'count', 'Weapon/tool missing canonical weaponClass/attackClass tag.');
    }
    if (!ruleFile.combatClassTaxonomy.weaponClasses.includes(weaponClass)) {
      return makeResult('failed', 0, 1, 'count', `Unknown weaponClass '${weaponClass}'.`);
    }
    if (stdSpec && Array.isArray(stdSpec.allowedWeaponClasses) && !stdSpec.allowedWeaponClasses.includes(weaponClass)) {
      return makeResult('failed', 0, 1, 'count', `weaponClass '${weaponClass}' is not allowed under standard '${ctx.resolved?.standardId}'.`);
    }
    if (gripMode !== undefined && !ruleFile.combatClassTaxonomy.gripModes.includes(gripMode)) {
      return makeResult('failed', 0, 1, 'count', `Invalid gripMode '${gripMode}'.`);
    }
    if (delivery !== undefined && !ruleFile.combatClassTaxonomy.deliveryKinds.includes(delivery)) {
      return makeResult('failed', 0, 1, 'count', `Invalid combat delivery '${delivery}'.`);
    }
    return makeResult('passed', 1, 1, 'count');
  },

  weapon_real_world_length(ctx) {
    const b = resolvePhysicalBounds(ctx);
    if (!b) return makeResult('unverified', null, null, 'm', 'Missing weapon bounds or grid.');
    const ruleFile = getCategoryRuleFile('weapons.v1.json');
    const wm = ctx.weaponMeta ?? ctx.entry?.weaponMeta ?? ctx.entry;
    const weaponClass = wm?.weaponClass || wm?.attackClass;
    const spec = weaponClass ? ruleFile?.realWorldWeaponLengthsMeters?.[weaponClass] : null;
    if (!spec || !Array.isArray(spec.lengthMeters)) {
      return makeResult('unverified', b.longest, null, 'm', 'Missing canonical weaponClass length spec.');
    }
    const [lo, hi] = spec.lengthMeters;
    if (b.longest < lo - EPS || b.longest > hi + EPS) {
      return makeResult(
        'failed',
        Number(b.longest.toFixed(4)),
        hi,
        'm',
        `Weapon '${weaponClass}' length ${b.longest.toFixed(3)} m outside real-world [${lo}, ${hi}] m vs 1.75 m human.`
      );
    }
    return makeResult('passed', Number(b.longest.toFixed(4)), hi, 'm');
  },

  weapon_grip_diameter(ctx) {
    const wm = ctx.weaponMeta ?? ctx.entry?.weaponMeta;
    const diam = wm?.gripDiameterMeters;
    if (typeof diam !== 'number' || !Number.isFinite(diam)) {
      return makeResult('unverified', null, 0.05, 'm', 'Missing gripDiameterMeters measurement.');
    }
    if (diam < 0.025 - EPS || diam > 0.05 + EPS) {
      return makeResult('failed', diam, 0.05, 'm', `Grip diameter ${diam} m outside [0.025, 0.050] m.`);
    }
    return makeResult('passed', diam, 0.05, 'm');
  },

  weapon_grip_socket_valid(ctx) {
    const ruleFile = getCategoryRuleFile('weapons.v1.json');
    const wm = ctx.weaponMeta ?? ctx.entry?.weaponMeta ?? ctx.entry;
    const grip = wm?.gripSocket;
    if (!isPlainObject(grip) || !isFiniteVec3(grip.position) || !isFiniteQuat(grip.rotation)) {
      return makeResult('failed', 0, 1, 'count', 'Weapon/tool missing valid gripSocket with finite position and quaternion rotation.');
    }
    const norm = quatNorm(grip.rotation);
    if (Math.abs(norm - 1) > 0.001) {
      return makeResult('failed', Number(norm.toFixed(5)), 1, 'ratio', `gripSocket quaternion norm ${norm.toFixed(5)} deviates from 1.0.`);
    }
    if (
      isNonEmptyString(grip.parentBoneId) &&
      !ruleFile.combatClassTaxonomy.canonicalHostGripSockets.includes(grip.parentBoneId)
    ) {
      return makeResult('failed', 0, 1, 'count', `Non-canonical gripSocket.parentBoneId '${grip.parentBoneId}'.`);
    }
    const stdId = ctx.resolved?.standardId;
    if (stdId === 'weapon.melee' && !isFiniteVec3(wm?.tipPoint)) {
      return makeResult('failed', 0, 1, 'count', 'weapon.melee requires finite tipPoint.');
    }
    if (stdId === 'weapon.ranged' && !isFiniteVec3(wm?.launchOrigin)) {
      return makeResult('failed', 0, 1, 'count', 'weapon.ranged requires finite launchOrigin.');
    }
    if (stdId === 'weapon.staff' && !isFiniteVec3(wm?.castOrigin)) {
      return makeResult('failed', 0, 1, 'count', 'weapon.staff requires finite castOrigin.');
    }
    if (stdId === 'weapon.tool' && !isFiniteVec3(wm?.toolActionPoint)) {
      return makeResult('failed', 0, 1, 'count', 'weapon.tool requires finite toolActionPoint.');
    }
    return makeResult('passed', 1, 1, 'count');
  },

  weapon_two_hand_secondary_grip(ctx) {
    const ruleFile = getCategoryRuleFile('weapons.v1.json');
    const wm = ctx.weaponMeta ?? ctx.entry?.weaponMeta ?? ctx.entry;
    const weaponClass = wm?.weaponClass || wm?.attackClass;
    const lenSpec = weaponClass ? ruleFile?.realWorldWeaponLengthsMeters?.[weaponClass] : null;
    const needsSecondary =
      wm?.gripMode === 'two_hand' ||
      wm?.gripMode === 'bow' ||
      lenSpec?.requireSecondaryGrip === true ||
      ctx.resolved?.standardId === 'weapon.ranged';
    if (!needsSecondary) return makeResult('passed', null, 0.12, 'm');

    const g1 = readVec3(wm?.gripSocket?.position);
    const g2 = readVec3(wm?.secondaryGripSocket?.position);
    if (!g1 || !g2) {
      return makeResult('failed', 0, 0.12, 'm', 'Two-handed/ranged weapon missing secondaryGripSocket.');
    }
    const dist = Math.hypot(g2[0] - g1[0], g2[1] - g1[1], g2[2] - g1[2]);
    if (dist < 0.12 - EPS) {
      return makeResult('failed', Number(dist.toFixed(4)), 0.12, 'm', `Secondary grip separation ${dist.toFixed(3)} m < 0.12 m.`);
    }
    return makeResult('passed', Number(dist.toFixed(4)), 0.12, 'm');
  },

  weapon_no_brick_blade(ctx) {
    const wm = ctx.weaponMeta ?? ctx.entry?.weaponMeta ?? ctx.entry;
    const weaponClass = wm?.weaponClass || wm?.attackClass;
    if (!['dagger', 'sword_1h', 'sword_2h', 'dual_blade'].includes(weaponClass)) {
      return makeResult('passed', null, null, 'm');
    }
    const maxThick =
      getCategoryRuleFile('weapons.v1.json')?.realWorldWeaponLengthsMeters?.[weaponClass]
        ?.maxBladeThicknessMeters ?? 0.05;
    const measured = wm?.bladeThicknessMeters ?? resolvePhysicalBounds(ctx)?.shortest;
    if (typeof measured !== 'number' || !Number.isFinite(measured)) {
      return makeResult('unverified', null, maxThick, 'm', 'No blade thickness measurement available.');
    }
    if (measured > maxThick + EPS) {
      return makeResult('failed', Number(measured.toFixed(4)), maxThick, 'm', `Brick-like blade thickness ${measured.toFixed(3)} m exceeds ${maxThick} m.`);
    }
    return makeResult('passed', Number(measured.toFixed(4)), maxThick, 'm');
  },

  // ----- Vehicles & Vessels Checks (vehicles.v1.json) -----
  vessel_hull_length_bounds(ctx) {
    const b = resolvePhysicalBounds(ctx);
    const hullLen = ctx.vehicleMeta?.hullLengthMeters ?? ctx.entry?.hullProfile?.lengthMeters ?? b?.longest;
    if (typeof hullLen !== 'number' || !Number.isFinite(hullLen)) {
      return makeResult('unverified', null, 35, 'm', 'No vessel hull length available.');
    }
    const subType = ctx.subType || ctx.vehicleMeta?.subType || 'ship';
    let minLen = 10.0;
    let maxLen = 35.0;
    if (subType === 'skiff' || subType === 'riverboat') {
      minLen = 6.0;
      maxLen = 10.0;
    } else if (subType === 'flagship' || subType === 'ocean_flagship') {
      minLen = 35.0;
      maxLen = 48.0;
    } else if (ctx.resolved?.standardId === 'vehicle.airship') {
      minLen = 12.0;
      maxLen = 48.0;
    }
    if (hullLen < 6.0 - EPS || hullLen < minLen - EPS || hullLen > maxLen + EPS) {
      return makeResult('failed', hullLen, maxLen, 'm', `Vessel (${subType}) hull length ${hullLen} m outside [${minLen}, ${maxLen}] m (toy vessels < 6 m rejected).`);
    }
    return makeResult('passed', hullLen, maxLen, 'm');
  },

  vessel_walkable_deck_clearance(ctx) {
    const vm = ctx.vehicleMeta ?? ctx.entry?.vehicleMeta;
    if (!isPlainObject(vm)) {
      return makeResult('unverified', null, 0.9, 'm', 'Missing vehicleMeta deck clearance telemetry.');
    }
    const minWidth = vm.subType === 'skiff' ? 0.75 : 0.9;
    if (typeof vm.deckWalkwayWidthMeters !== 'number' || vm.deckWalkwayWidthMeters < minWidth - EPS) {
      return makeResult('failed', vm.deckWalkwayWidthMeters ?? 0, minWidth, 'm', `Deck walkway width ${vm.deckWalkwayWidthMeters} m below ${minWidth} m.`);
    }
    if (vm.deckCount > 1 && vm.multiDeckConnected !== true) {
      return makeResult('failed', 0, 1, 'count', 'Multi-deck vessel missing connected walkable stairs/companionways.');
    }
    if (typeof vm.deckHeadroomMeters === 'number' && vm.deckHeadroomMeters < 2.0 - EPS) {
      return makeResult('failed', vm.deckHeadroomMeters, 2.0, 'm', `Deck headroom ${vm.deckHeadroomMeters} m below 2.00 m.`);
    }
    return makeResult('passed', vm.deckWalkwayWidthMeters, minWidth, 'm');
  },

  vessel_dry_hollow_bilge(ctx) {
    const waterCheck = CATEGORY_CHECK_HANDLERS.dry_fluid_container_no_static_water({
      ...ctx,
      requiresFluidContainer: true,
    });
    if (waterCheck.status !== 'passed') return waterCheck;
    const vm = ctx.vehicleMeta ?? ctx.entry?.vehicleMeta;
    if (typeof vm?.bilgeSolidFillRatio === 'number' && vm.bilgeSolidFillRatio > 0.45 + EPS) {
      return makeResult('failed', vm.bilgeSolidFillRatio, 0.45, 'ratio', `Solid bilge fill ratio ${vm.bilgeSolidFillRatio} > 0.45 (hollow bilge required).`);
    }
    return makeResult('passed', vm?.bilgeSolidFillRatio ?? 0, 0.45, 'ratio');
  },

  vessel_xpbd_sails_contract(ctx) {
    const vm = ctx.vehicleMeta ?? ctx.entry?.vehicleMeta;
    const clothParts = ctx.clothParts ?? ctx.entry?.clothParts;
    const hasSails = vm?.hasSails === true || ctx.resolved?.features?.includes('xpbd_cloth');
    if (!hasSails && (!Array.isArray(clothParts) || clothParts.length === 0)) {
      return makeResult('passed', 0, 0, 'count', 'Non-sailing vessel.');
    }
    if (vm?.usesPerforatedVoxelBrickSails === true) {
      return makeResult('failed', 1, 0, 'count', 'Perforated solid voxel brick sails are forbidden; use thin XPBD clothParts.');
    }
    return CATEGORY_CHECK_HANDLERS.surface_xpbd_cloth_canonical({ ...ctx, clothParts });
  },

  vessel_waterline_bounds(ctx) {
    const b = resolvePhysicalBounds(ctx);
    const wl = ctx.vehicleMeta?.waterlineY ?? ctx.entry?.vehicleMeta?.waterlineY;
    if (!b || typeof wl !== 'number' || !Number.isFinite(wl)) {
      return makeResult('unverified', null, null, 'm', 'Missing hull bounds or waterlineY.');
    }
    if (!(wl > b.minY + EPS && wl < b.maxY - EPS)) {
      return makeResult('failed', wl, b.maxY, 'm', `waterlineY (${wl} m) must lie strictly inside hull [${b.minY}, ${b.maxY}] m.`);
    }
    return makeResult('passed', wl, b.maxY, 'm');
  },

  land_vehicle_scale_and_grounding(ctx) {
    const b = resolvePhysicalBounds(ctx);
    if (!b) return makeResult('unverified', null, 1.5, 'm', 'Missing land vehicle bounds.');
    if (b.longest < 1.5 - EPS || b.longest > 4.8 + EPS) {
      return makeResult('failed', b.longest, 4.8, 'm', `Land vehicle length ${b.longest.toFixed(2)} m outside [1.5, 4.8] m.`);
    }
    const vm = ctx.vehicleMeta ?? ctx.entry?.vehicleMeta;
    if (typeof vm?.wheelFootGapMeters === 'number' && vm.wheelFootGapMeters > 0.04 + EPS) {
      return makeResult('failed', vm.wheelFootGapMeters, 0.04, 'm', `Wheel ground gap ${vm.wheelFootGapMeters} m exceeds 0.04 m.`);
    }
    return makeResult('passed', b.longest, 4.8, 'm');
  },

  // ----- Surfaces, Fluid Shells & Weather Checks (surfaces.v1.json) -----
  surface_dry_fluid_container_schema(ctx) {
    const containers = ctx.fluidContainers ?? ctx.entry?.fluidContainers;
    if (!Array.isArray(containers) || containers.length === 0) {
      if (ctx.requiresFluidContainer === true) {
        return makeResult('failed', 0, 1, 'count', 'Missing required fluidContainers array.');
      }
      return makeResult('unverified', null, 0, 'kg', 'No fluidContainers provided.');
    }
    const res = checkDryFluidContainersSchema(containers);
    if (!res.ok) {
      return makeResult('failed', res.errors.length, 0, 'kg', res.errors.join('; '));
    }
    return makeResult('passed', 0, 0, 'kg');
  },

  surface_no_cardboard_weather_curtain(ctx) {
    const wp = ctx.weatherProfile ?? ctx.entry?.weatherProfile;
    const ruleFile = getCategoryRuleFile('surfaces.v1.json');
    const allowedModes = ruleFile?.weatherCurtainContract?.allowedRuntimeModes || [
      'volumetric_fog',
      'gpu_particles',
      'shader_curtain',
      'hybrid_atmospheric',
    ];
    if (!isPlainObject(wp)) {
      return makeResult('failed', 0, 1, 'count', 'weather_curtain missing weatherProfile runtime binding.');
    }
    if (wp.solidStaticRainSlab === true || wp.isCardboardWall === true) {
      return makeResult('failed', 1, 0, 'count', 'Solid cardboard weather curtain / static rain slab is forbidden.');
    }
    if (!allowedModes.includes(wp.mode)) {
      return makeResult('failed', 0, 1, 'count', `Unsupported weatherProfile.mode '${wp.mode}'.`);
    }
    if (typeof wp.opacityMax === 'number' && wp.opacityMax > 0.85 + EPS) {
      return makeResult('failed', wp.opacityMax, 0.85, 'ratio', `Weather curtain opacityMax ${wp.opacityMax} > 0.85 (opaque wall rejected).`);
    }
    if (ctx.grid) {
      const occ = extractOccupiedBounds(ctx.grid);
      if (occ && occ.solidCount > 0) {
        const boxVol = occ.spanX * occ.spanY * occ.spanZ;
        const fill = boxVol > 0 ? occ.solidCount / boxVol : 0;
        const thinWall = Math.min(occ.spanX, occ.spanZ) <= 2 && Math.max(occ.spanX, occ.spanZ) >= 12 && occ.spanY >= 12;
        if (fill > 0.35 + EPS || thinWall) {
          return makeResult('failed', Number(fill.toFixed(4)), 0.35, 'ratio', `Solid cardboard weather curtain geometry detected (fill=${fill.toFixed(3)}, thinWall=${thinWall}).`);
        }
      }
    }
    return makeResult('passed', wp.opacityMax ?? 0, 0.85, 'ratio');
  },

  surface_no_paint_material_mismatch(ctx) {
    const pairs = ctx.paintUsagePairs ?? ctx.entry?.paintUsagePairs;
    if (!Array.isArray(pairs) || pairs.length === 0) {
      return makeResult('unverified', null, 0, 'count', 'No paintUsagePairs provided.');
    }
    const rules = getCategoryRuleFile('surfaces.v1.json')?.semanticMaterialContract?.forbiddenCrossCategoryPaintPairs || [];
    for (const pair of pairs) {
      const rule = rules.find((r) => r.surfaceClass === pair.surfaceClass);
      if (rule && rule.forbiddenPaintPresets.includes(pair.paintPreset)) {
        return makeResult('failed', 1, 0, 'count', `Forbidden paint preset '${pair.paintPreset}' used on surfaceClass '${pair.surfaceClass}'.`);
      }
    }
    return makeResult('passed', 0, 0, 'count');
  },

  surface_glass_panes_canonical(ctx) {
    const panes = ctx.glassPanes ?? ctx.entry?.glassPanes;
    if (!Array.isArray(panes) || panes.length === 0) {
      return makeResult('unverified', null, 0.01, 'm', 'No glassPanes provided.');
    }
    let minOffset = Infinity;
    for (let i = 0; i < panes.length; i += 1) {
      const g = panes[i];
      if ('rotationY' in g || 'rotY' in g || 'color' in g) {
        return makeResult('failed', 0, 0.01, 'm', `glassPanes[${i}] uses forbidden legacy key (rotationY/rotY/color).`);
      }
      if (!Array.isArray(g.rotation) || g.rotation.length !== 3 || !g.rotation.every(Number.isFinite)) {
        return makeResult('failed', 0, 0.01, 'm', `glassPanes[${i}].rotation must be [rx, ry, rz] finite radians.`);
      }
      if (typeof g.tint !== 'number' || !Number.isFinite(g.tint)) {
        return makeResult('failed', 0, 0.01, 'm', `glassPanes[${i}].tint must be a numeric 0xRRGGBB value.`);
      }
      if (typeof g.opacity !== 'number' || g.opacity < 0 || g.opacity > 1) {
        return makeResult('failed', g.opacity, 1, 'ratio', `glassPanes[${i}].opacity must be in [0, 1].`);
      }
      const off = g.frameOffsetM ?? 0.01;
      if (off < minOffset) minOffset = off;
      if (off < 0.01 - EPS) {
        return makeResult('failed', off, 0.01, 'm', `glassPanes[${i}].frameOffsetM (${off} m) < 0.01 m.`);
      }
    }
    return makeResult('passed', minOffset, 0.01, 'm');
  },

  surface_xpbd_cloth_canonical(ctx) {
    const parts = ctx.clothParts ?? ctx.entry?.clothParts;
    if (!Array.isArray(parts) || parts.length === 0) {
      if (ctx.resolved?.features?.includes('xpbd_cloth')) {
        return makeResult('failed', 0, 1, 'count', 'xpbd_cloth feature requires non-empty clothParts[].');
      }
      return makeResult('unverified', null, 0.025, 'm', 'No clothParts provided.');
    }
    const reqFields =
      getCategoryRuleFile('surfaces.v1.json')?.glassAndClothSidecarContract?.clothRequiredFields || [];
    let minClear = Infinity;
    for (let i = 0; i < parts.length; i += 1) {
      const c = parts[i];
      if (!isPlainObject(c)) return makeResult('failed', 0, 0.025, 'm', `clothParts[${i}] is not an object.`);
      if ('rotationY' in c || 'rotY' in c || 'pinnedEdgeLegacy' in c) {
        return makeResult('failed', 0, 0.025, 'm', `clothParts[${i}] contains forbidden legacy field.`);
      }
      for (const f of reqFields) {
        if (c[f] === undefined || c[f] === null) {
          return makeResult('failed', 0, 0.025, 'm', `clothParts[${i}] missing required XPBD field '${f}'.`);
        }
      }
      if (c.pinnedEdge !== 'top' && c.pinnedEdge !== 'left') {
        return makeResult('failed', 0, 1, 'count', `clothParts[${i}].pinnedEdge must be 'top' or 'left' (got '${c.pinnedEdge}').`);
      }
      if (typeof c.minClearanceM !== 'number' || c.minClearanceM < 0.025 - EPS) {
        return makeResult('failed', c.minClearanceM, 0.025, 'm', `clothParts[${i}].minClearanceM (${c.minClearanceM} m) < 0.025 m.`);
      }
      if (c.maxBackwardPenetrationM !== 0) {
        return makeResult('failed', c.maxBackwardPenetrationM, 0, 'm', `clothParts[${i}].maxBackwardPenetrationM must equal 0.`);
      }
      if (c.minClearanceM < minClear) minClear = c.minClearanceM;
    }
    return makeResult('passed', minClear, 0.025, 'm');
  },

  surface_non_physical_zero_mesh(ctx) {
    const verts = ctx.stats?.lod0Vertices ?? ctx.lod0Vertices ?? 0;
    const dc = ctx.stats?.drawCalls ?? ctx.drawCalls ?? 0;
    const entry = ctx.entry || {};
    if (verts > 0 || dc > 0 || ctx.grid) {
      return makeResult('failed', verts, 0, 'count', 'Non-physical narrative asset must not fabricate voxel geometry.');
    }
    if (!isNonEmptyString(entry.previewAdapter) || !isPlainObject(entry.executableState)) {
      return makeResult('failed', 0, 1, 'count', 'surface.non_physical requires previewAdapter and executableState.');
    }
    return makeResult('passed', 0, 0, 'count');
  },
});

// ---------------------------------------------------------------------------
// 5. Rule File Integrity Validator & Unified Category Asset Evaluator
// ---------------------------------------------------------------------------

/**
 * Validates that all 8 WP-AC06 rule files exist, satisfy every registry schema
 * slot, pass `validateRegistry()` with 0 errors and 0 warnings, map every rule
 * checkId to a real machine check handler, and contain zero middots/emoji.
 */
export function validateCategoryRuleFiles(options = {}) {
  const dir = options.dir || DEFAULT_STANDARDS_DIR;
  const registry = options.registry || loadAssetStandardRegistry({ dir, validate: false });
  const regReport = validateRegistry(registry);
  const errors = [...regReport.errors];
  const warnings = [...regReport.warnings];

  const loadedByName = new Map((registry.loadedRuleFiles || []).map((rf) => [rf.file, rf]));
  let totalCategoryRules = 0;

  for (const fileName of WP_AC06_RULE_FILES) {
    const slot = (registry.ruleFiles || []).find((s) => s.file === fileName);
    if (!slot) {
      errors.push({ code: 'MISSING_SLOT', path: fileName, message: `Rule file '${fileName}' missing from registry.v1.json.` });
      continue;
    }
    const loaded = loadedByName.get(fileName);
    if (!loaded) {
      errors.push({ code: 'MISSING_RULE_FILE', path: fileName, message: `Rule file '${fileName}' not loaded from disk.` });
      continue;
    }
    for (const reqKey of slot.requiredSchemaKeys || []) {
      if (loaded[reqKey] === undefined) {
        errors.push({ code: 'MISSING_REQUIRED_SCHEMA_KEY', path: `${fileName}.${reqKey}`, message: `Missing required schema key '${reqKey}'.` });
      }
    }
    const expectedCats = [...slot.categories].sort();
    const actualCats = [...(loaded.categories || [])].sort();
    if (JSON.stringify(expectedCats) !== JSON.stringify(actualCats)) {
      errors.push({ code: 'CATEGORY_SLOT_MISMATCH', path: `${fileName}.categories`, message: `Expected [${expectedCats}] but got [${actualCats}].` });
    }
    const expectedStds = [...slot.standardIds].sort();
    const actualStds = Object.keys(loaded.standards || {}).sort();
    if (JSON.stringify(expectedStds) !== JSON.stringify(actualStds)) {
      errors.push({ code: 'STANDARD_SLOT_MISMATCH', path: `${fileName}.standards`, message: `Expected [${expectedStds}] but got [${actualStds}].` });
    }

    for (const rule of loaded.rules || []) {
      totalCategoryRules += 1;
      if (!isNonEmptyString(rule.checkId) || !CATEGORY_CHECK_HANDLERS[rule.checkId]) {
        errors.push({
          code: 'MISSING_CHECK_HANDLER',
          path: `${fileName}.rules.${rule.ruleId}`,
          message: `Rule '${rule.ruleId}' checkId '${rule.checkId}' has no registered handler in CATEGORY_CHECK_HANDLERS.`,
        });
      }
    }

    const absPath = path.join(dir, fileName);
    if (fs.existsSync(absPath)) {
      const text = fs.readFileSync(absPath, 'utf8');
      if (text.includes(' \u00b7 ') || text.includes('\u00b7')) {
        errors.push({ code: 'MIDDLE_DOT_FORBIDDEN', path: fileName, message: 'Middle-dot character found.' });
      }
      if (EMOJI_RE.test(text)) {
        errors.push({ code: 'EMOJI_FORBIDDEN', path: fileName, message: 'Unicode emoji found.' });
      }
    }
  }

  return {
    ok: errors.length === 0 && warnings.length === 0,
    errors,
    warnings,
    summary: {
      ...regReport.summary,
      wpAc06RuleFilesLoaded: WP_AC06_RULE_FILES.filter((f) => loadedByName.has(f)).length,
      totalCategoryRules,
      registeredCheckHandlers: Object.keys(CATEGORY_CHECK_HANDLERS).length,
    },
  };
}

/**
 * Evaluates a single asset context against its frozen resolved standard and
 * all applicable rules from the corresponding WP-AC06 category rule file.
 */
export function evaluateCategoryAsset(assetContext, registryInput = null, options = {}) {
  const registry = registryInput || loadAssetStandardRegistry({ dir: options.dir || DEFAULT_STANDARDS_DIR });
  const entry = assetContext?.entry || assetContext;
  const resolved = resolveStandard(entry, registry, options);
  const loadedRuleFile = (registry.loadedRuleFiles || []).find((rf) => rf.file === resolved.ruleFile) || null;

  const diagnostics = [];
  const sourcePath = assetContext?.sourcePath || entry?.sourcePath || null;

  const pushDiag = (ruleId, gate, severity, res) => {
    diagnostics.push(
      createDiagnosticRecord({
        entryId: resolved.entryId,
        standard: resolved.standardRef,
        gate,
        rule: ruleId,
        severity,
        measured: res.measured ?? null,
        limit: res.limit ?? null,
        unit: res.unit ?? null,
        sourcePath,
        status: res.status,
        message: res.message ?? null,
      })
    );
  };

  // 1. Static source hygiene checks (S1)
  if (isNonEmptyString(assetContext?.sourceCode)) {
    const staticRes = checkSourceStaticRules(assetContext.sourceCode);
    for (const ruleId of [
      'COMMON.ZERO_PACK_THREE_IMPORT',
      'COMMON.ZERO_TOP_LEVEL_EAGER_BUILD',
      'COMMON.ZERO_SMOOTH_PRIMITIVES',
      'COMMON.TEXT_AND_COPY_HYGIENE',
    ]) {
      const hit = staticRes.violations.find((v) => v.ruleId === ruleId);
      pushDiag(
        ruleId,
        'S1',
        'error',
        hit ? makeResult('failed', 1, 0, 'count', hit.code) : makeResult('passed', 0, 0, 'count')
      );
    }
  }

  // 2. Voxel precision & LOD0 vertex cap from registry standard (S2)
  if (resolved.voxelGridRequired) {
    const vs = assetContext?.voxelSizeMeters ?? assetContext?.grid?.voxelSizeMeters;
    if (typeof vs === 'number' && Number.isFinite(vs)) {
      const okVs =
        (resolved.minVoxelSizeMeters === null || vs >= resolved.minVoxelSizeMeters - EPS) &&
        (resolved.maxVoxelSizeMeters === null || vs <= resolved.maxVoxelSizeMeters + EPS);
      pushDiag(
        'REGISTRY.VOXEL_SIZE_BOUNDS',
        'S2',
        'error',
        okVs
          ? makeResult('passed', vs, resolved.maxVoxelSizeMeters, 'm')
          : makeResult('failed', vs, resolved.maxVoxelSizeMeters, 'm', `voxelSizeMeters ${vs} m outside [${resolved.minVoxelSizeMeters}, ${resolved.maxVoxelSizeMeters}] m.`)
      );
    }
    const lod0Verts = assetContext?.stats?.lod0Vertices ?? assetContext?.lod0Vertices;
    if (typeof lod0Verts === 'number' && Number.isFinite(lod0Verts) && typeof resolved.maxVerticesLod0 === 'number') {
      const okVerts = lod0Verts > 0 && lod0Verts <= resolved.maxVerticesLod0;
      pushDiag(
        'REGISTRY.LOD0_VERTICES_MAX',
        'S2',
        'error',
        okVerts
          ? makeResult('passed', lod0Verts, resolved.maxVerticesLod0, 'count')
          : makeResult('failed', lod0Verts, resolved.maxVerticesLod0, 'count', `LOD0 vertices ${lod0Verts} exceeds cap ${resolved.maxVerticesLod0}.`)
      );
    }
  }

  // 3. Execute every matching rule from the category rule file
  const ctx = { ...assetContext, entry, resolved };
  const categoryRules = (loadedRuleFile?.rules || []).filter(
    (r) => !Array.isArray(r.standardIds) || r.standardIds.includes(resolved.standardId)
  );

  for (const rule of categoryRules) {
    const handler = CATEGORY_CHECK_HANDLERS[rule.checkId];
    if (!handler) {
      pushDiag(
        rule.ruleId,
        rule.gate,
        rule.severity,
        makeResult('blocked', null, null, null, `No handler registered for checkId '${rule.checkId}'.`)
      );
      continue;
    }
    const res = handler(ctx, rule, registry);
    pushDiag(rule.ruleId, rule.gate, rule.severity, res);
  }

  const counts = { passed: 0, failed: 0, unverified: 0, blocked: 0, total: diagnostics.length };
  for (const d of diagnostics) counts[d.status] += 1;

  let status = 'passed';
  if (counts.failed > 0) status = 'failed';
  else if (counts.blocked > 0) status = 'blocked';
  else if (counts.unverified > 0) status = 'unverified';

  const ok = counts.failed === 0 && counts.blocked === 0 && (options.strict !== true || counts.unverified === 0);

  return Object.freeze({
    ok,
    status,
    entryId: resolved.entryId,
    standardRef: resolved.standardRef,
    category: resolved.category,
    ruleFile: resolved.ruleFile,
    counts: Object.freeze(counts),
    diagnostics: Object.freeze(diagnostics),
  });
}

export { DEFAULT_REPO_ROOT, DEFAULT_STANDARDS_DIR };
