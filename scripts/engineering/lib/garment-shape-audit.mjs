/**
 * @file scripts/engineering/lib/garment-shape-audit.mjs
 * Brutal Anti-Clone, Topology, Silhouette, Opt-2 Split Skirt & Opt-3 XPBD Cloth
 * Auditor for Wearable Garments and Modular Hair (WP-AC07).
 *
 * Hard-blocks every live rejection cheat observed in Wave-8B Session 5:
 *   1. Color-blind exact 3D occupancy SHA-256 (>= 90% unique per wave, 100% unique
 *      across global delivery -- zero cross-wave duplicates, zero two-color identical meshes).
 *   2. Coarse 6x6x6 normalized occupancy cosine similarity (<= 0.985, blocking
 *      1-voxel-salt and 2-button-salt near-clone cheats) + 6-view silhouette IoU.
 *   3. Normalized AST/token 10-gram Jaccard (< 0.75) + single-file uber-template
 *      if (style === ...) branch detector banning macro-generator copy-paste.
 *   4. 26-connected floating voxel debris detector (components === 1 for single-piece
 *      garments/hair/visors/monocles, <= 2 ONLY for balanced paired footwear/gloves/
 *      earrings/horns/greaves).
 *   5. Exact hostSlot & anatomical silhouette checks: wrong-slot jacket detector,
 *      fake hat hollow cavity, fake rectangular brick boots, closed trouser crotch gusset,
 *      continuous apron straps, non-waffle / non-checkerboard hair + >=2v grid padding,
 *      hollow pipe-mouth sleeves, continuous rear visor straps, Opt-2 real side slits,
 *      Opt-3 all 16 XPBD clothParts fields, and permanent HEAD/NECK/HAND_L/HAND_R protection.
 *
 * Zero Three.js dependencies. Pure deterministic Node ESM.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../../..');

export const PROTECTED_BODY_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const CANONICAL_BODY_REGIONS = Object.freeze([
  'HEAD',
  'CHEST',
  'BACK',
  'ABDOMEN',
  'PELVIS',
  'UPPER_ARM_L',
  'UPPER_ARM_R',
  'FOREARM_L',
  'FOREARM_R',
  'THIGH_L',
  'THIGH_R',
  'SHIN_L',
  'SHIN_R',
  'NECK',
  'HAND_L',
  'HAND_R',
  'FOOT_L',
  'FOOT_R',
]);

export const CANONICAL_GARMENT_BONES = Object.freeze([
  'root',
  'pelvis',
  'spine',
  'chest',
  'neck',
  'head',
  'shoulder.L',
  'shoulder.R',
  'upperArm.L',
  'upperArm.R',
  'forearm.L',
  'forearm.R',
  'hand.L',
  'hand.R',
  'thigh.L',
  'thigh.R',
  'shin.L',
  'shin.R',
  'foot.L',
  'foot.R',
  'jaw',
  'eyelid.L',
  'eyelid.R',
  'brow.L',
  'brow.R',
  'skirt_F',
  'skirt_B',
]);

export const SHELL_LAYER_BANDS = Object.freeze({
  1: Object.freeze({ token: 'L1', name: 'underlayer', minM: 0.008, maxM: 0.015 }),
  2: Object.freeze({ token: 'L2', name: 'outerwear', minM: 0.018, maxM: 0.03 }),
  3: Object.freeze({ token: 'L3', name: 'heavy_armor', minM: 0.032, maxM: 0.05 }),
  4: Object.freeze({ token: 'L4', name: 'drape_and_backpiece', minM: 0.052, maxM: 0.09 }),
});

export const XPBD_REQUIRED_FIELDS = Object.freeze([
  'id',
  'socketId',
  'anchorBones',
  'anchorOffset',
  'widthM',
  'heightM',
  'pinnedEdge',
  'gridSize',
  'thicknessM',
  'minClearanceM',
  'maxBackwardPenetrationM',
  'collisionCapsules',
  'stiffness',
  'damping',
  'windDrag',
  'materialId',
]);

export const XPBD_FORBIDDEN_LEGACY_FIELDS = Object.freeze([
  'rotationY',
  'rotY',
  'pinnedEdgeLegacy',
]);

export const CANONICAL_CLOTH_SOCKETS = Object.freeze([
  'cape.root',
  'belt.L',
  'belt.R',
  'pelvis',
  'neck',
  'back.high',
  'back.low',
  'head.crown',
  'head.face',
]);

export const CANONICAL_CLOTH_MATERIALS = Object.freeze([
  'fabric',
  'silk',
  'fur',
  'leather',
  'feather',
]);

export const CANONICAL_GARMENT_MATERIALS = Object.freeze([
  'fabric',
  'leather',
  'silk',
  'forged_metal',
  'brass',
  'iron',
  'metal',
  'fur',
  'scale',
  'glass',
  'glaze',
  'emissive_rune',
  'timber',
  'feather',
  'bone',
]);

export const FORBIDDEN_GARMENT_MATERIALS = Object.freeze([
  'matte_voxel',
  'unknown_solid',
  'plaster',
  'ashlar',
  'stone',
  'soil',
  'sand',
  'thatch',
]);

export const MISFILED_WAVE8B_HAIR_IDS = Object.freeze([
  'c6_rc_hair_fluffy_curled_bun',
  'c6_rc_hair_high_ponytail',
  'c6_rc_hair_shoulder_long',
  'c6_rc_hair_sidepart_fringe',
  'c6_rc_hair_twin_braids',
  'c6_rc_hair_wavy_short',
  'c6_rc_hair_wolftail_shag',
  'c6_rc_hair_woodpin_updo',
  'c7_cloth_hair_braided_silk_plait',
  'c7_cloth_hair_choppy_bangs_long',
  'c7_cloth_hair_high_long_ponytail',
  'c7_cloth_hair_high_swordsman_topknot',
  'c7_cloth_hair_shoulder_twin_braids',
  'c7_cloth_hair_straight_back_long',
  'c7_cloth_hair_twin_loop_ear_plaits',
  'c7_cloth_hair_wavy_flowing_locks',
]);

export const DEFAULT_AUDIT_THRESHOLDS = Object.freeze({
  minWaveUniqueShapeRatio: 0.9,
  maxGlobalDuplicatePairs: 0,
  maxCoarse6x6x6Cosine: 0.985,
  maxAst10GramJaccard: 0.75,
  astNgramSize: 10,
  maxStyleBranchCountPerFile: 4,
  pairedMinSecondaryMassRatio: 0.15,
  pairedMinSecondaryVoxels: 8,
  minHairGridEdgePaddingVoxels: 2,
  maxHairColorCheckerboardRatio: 0.38,
  minHairCheckerboardParityScore: 0.7,
  maxHairForeheadWaffleRatio: 0.35,
  minSplitSkirtOpenSlitRatio: 0.35,
  minSplitSkirtPanelVoxels: 10,
  minXpbdClearanceMeters: 0.025,
  maxXpbdClearanceMeters: 0.15,
  maxXpbdBackwardPenetrationMeters: 0,
  pilotVoxelIoUReviewThreshold: 0.97,
  pilotSixViewIoUReviewThreshold: 0.98,
  pilotSixViewCountRequired: 4,
  maxFakeHatLowerCoreFill: 0.8,
  minHatHeightMeters: 0.04,
  maxFootwearBrickFill: 0.85,
  minTrouserCrotchBridgeRows: 2,
  minVisorWrapDepthVoxels: 12,
  maxVisorRearStrapGapVoxels: 1,
});

const JS_KEYWORDS = new Set([
  'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default',
  'delete', 'do', 'else', 'export', 'extends', 'false', 'finally', 'for',
  'function', 'if', 'import', 'in', 'instanceof', 'let', 'new', 'null', 'of',
  'return', 'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof',
  'undefined', 'var', 'void', 'while', 'with', 'yield', 'async', 'await',
]);

const PRESERVED_API_IDENTIFIERS = new Set([
  'Math', 'sin', 'cos', 'tan', 'atan2', 'sqrt', 'hypot', 'abs', 'round',
  'floor', 'ceil', 'min', 'max', 'pow', 'PI', 'sign', 'clamp', 'smoothstep',
  'Object', 'freeze', 'Array', 'Map', 'Set', 'Number', 'String', 'Boolean',
  'grid', 'paint', 'strand', 'finish', 'set', 'box', 'clear', 'ellipsoid',
  'sculptTaperedSpine', 'loftYM', 'capsuleM', 'polyCapsuleM', 'drapeSurfaceM',
  'buildVisual', 'build', 'inspectGrid', 'isSolid', 'inBounds',
]);

const LEGACY_CLOAK_COAT_EXEMPT_IDS = new Set([
  'c4_cw_garment_oilcloth_gear_pocket_coat',
  'c7_wzone_fish_tungoil_slicker',
]);

const DEFAULT_GARMENTS_STANDARD_PATH = path.join(
  DEFAULT_REPO_ROOT,
  'data',
  'asset_standards',
  'garments.v1.json'
);

export function loadGarmentsStandard(filePath = DEFAULT_GARMENTS_STANDARD_PATH) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isFiniteNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

/**
 * Extracts dense occupancy, bounding box, 6-face grid padding, color stats,
 * and material usage from a VoxelCraftGrid or plain voxel fixture.
 */
export function extractOccupancy(gridInput) {
  if (!gridInput || typeof gridInput !== 'object') {
    return null;
  }

  const dimX = Number(gridInput.dimX);
  const dimY = Number(gridInput.dimY);
  const dimZ = Number(gridInput.dimZ);
  if (!Number.isInteger(dimX) || !Number.isInteger(dimY) || !Number.isInteger(dimZ) || dimX < 1 || dimY < 1 || dimZ < 1) {
    return null;
  }

  const voxelSizeMeters = isFiniteNumber(gridInput.voxelSizeMeters) && gridInput.voxelSizeMeters > 0
    ? gridInput.voxelSizeMeters
    : 0.01;
  const materialKeys = Array.isArray(gridInput.materialKeys) ? [...gridInput.materialKeys] : [];
  const totalCells = dimX * dimY * dimZ;
  const strideY = dimX * dimZ;
  const strideZ = dimX;

  const solid = new Uint8Array(totalCells);
  const colors = new Uint32Array(totalCells);
  const matIds = new Uint8Array(totalCells);

  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  let count = 0;

  const colorSet = new Set();
  const matIdSet = new Set();

  if (gridInput.cells && (ArrayBuffer.isView(gridInput.cells) || Array.isArray(gridInput.cells))) {
    const cells = gridInput.cells;
    for (let y = 0; y < dimY; y += 1) {
      const yOff = y * strideY;
      for (let z = 0; z < dimZ; z += 1) {
        const zOff = yOff + z * strideZ;
        for (let x = 0; x < dimX; x += 1) {
          const idx = zOff + x;
          const cell = cells[idx] >>> 0;
          if (cell === 0) continue;
          solid[idx] = 1;
          const rgb = cell & 0x00ffffff;
          const matId = (cell >>> 24) & 0xff;
          colors[idx] = rgb;
          matIds[idx] = matId;
          colorSet.add(rgb);
          if (matId > 0) matIdSet.add(matId);
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
          count += 1;
        }
      }
    }
  } else if (Array.isArray(gridInput.voxels) || Array.isArray(gridInput.solidCoords)) {
    const list = Array.isArray(gridInput.voxels) ? gridInput.voxels : gridInput.solidCoords;
    for (const item of list) {
      let x, y, z, rgb = 0x808080, matId = 1;
      if (Array.isArray(item)) {
        [x, y, z] = item;
        if (item.length > 3) rgb = Number(item[3]) & 0x00ffffff;
        if (item.length > 4) matId = Number(item[4]) & 0xff;
      } else if (isPlainObject(item)) {
        x = item.x;
        y = item.y;
        z = item.z;
        if (item.color !== undefined) rgb = Number(item.color) & 0x00ffffff;
        if (item.matId !== undefined) matId = Number(item.matId) & 0xff;
      } else {
        continue;
      }
      x = Math.round(x);
      y = Math.round(y);
      z = Math.round(z);
      if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) continue;
      const idx = y * strideY + z * strideZ + x;
      if (solid[idx]) continue;
      solid[idx] = 1;
      colors[idx] = rgb;
      matIds[idx] = matId;
      colorSet.add(rgb);
      if (matId > 0) matIdSet.add(matId);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
      count += 1;
    }
  } else {
    return null;
  }

  const coords = new Int32Array(count * 3);
  let cursor = 0;
  for (let y = minY; y <= maxY; y += 1) {
    const yOff = y * strideY;
    for (let z = minZ; z <= maxZ; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = minX; x <= maxX; x += 1) {
        if (!solid[zOff + x]) continue;
        coords[cursor] = x;
        coords[cursor + 1] = y;
        coords[cursor + 2] = z;
        cursor += 3;
      }
    }
  }

  const dx = count > 0 ? maxX - minX + 1 : 0;
  const dy = count > 0 ? maxY - minY + 1 : 0;
  const dz = count > 0 ? maxZ - minZ + 1 : 0;

  const padMinX = count > 0 ? minX : 0;
  const padMaxX = count > 0 ? dimX - 1 - maxX : 0;
  const padMinY = count > 0 ? minY : 0;
  const padMaxY = count > 0 ? dimY - 1 - maxY : 0;
  const padMinZ = count > 0 ? minZ : 0;
  const padMaxZ = count > 0 ? dimZ - 1 - maxZ : 0;
  const minPadding = count > 0
    ? Math.min(padMinX, padMaxX, padMinY, padMaxY, padMinZ, padMaxZ)
    : 0;

  const usedMaterialKeys = [];
  for (const id of [...matIdSet].sort((a, b) => a - b)) {
    const k = materialKeys[id - 1];
    if (typeof k === 'string' && k.length > 0) usedMaterialKeys.push(k);
  }

  return {
    dimX,
    dimY,
    dimZ,
    strideY,
    strideZ,
    voxelSizeMeters,
    materialKeys,
    usedMaterialKeys,
    solid,
    colors,
    matIds,
    coords,
    count,
    uniqueColorCount: colorSet.size,
    bbox: { minX, maxX, minY, maxY, minZ, maxZ, dx, dy, dz },
    meters: {
      widthM: round4(dx * voxelSizeMeters),
      heightM: round4(dy * voxelSizeMeters),
      depthM: round4(dz * voxelSizeMeters),
    },
    padding: {
      padMinX,
      padMaxX,
      padMinY,
      padMaxY,
      padMinZ,
      padMaxZ,
      minPadding,
    },
    isSolid(x, y, z) {
      if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) return 0;
      return solid[y * strideY + z * strideZ + x];
    },
    getColor(x, y, z) {
      if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) return 0;
      return colors[y * strideY + z * strideZ + x];
    },
    getMatId(x, y, z) {
      if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) return 0;
      return matIds[y * strideY + z * strideZ + x];
    },
  };
}

/**
 * Gate 1: Color-blind exact 3D occupancy SHA-256 (origin-normalized, color-stripped,
 * material-stripped) plus color-aware signature to catch two-color identical meshes.
 */
export function computeColorBlindOccupancyHash(occ) {
  if (!occ || occ.count === 0) {
    return {
      relativeShapeHash: crypto.createHash('sha256').update('EMPTY_GRID').digest('hex'),
      colorSignatureHash: crypto.createHash('sha256').update('EMPTY_COLOR').digest('hex'),
    };
  }
  const { minX, minY, minZ, dx, dy, dz } = occ.bbox;
  const vsQuant = Math.round(occ.voxelSizeMeters * 10000);
  const shapeHash = crypto.createHash('sha256');
  const colorHash = crypto.createHash('sha256');

  const header = Buffer.allocUnsafe(16);
  header.writeInt32LE(dx, 0);
  header.writeInt32LE(dy, 4);
  header.writeInt32LE(dz, 8);
  header.writeInt32LE(vsQuant, 12);
  shapeHash.update(header);
  colorHash.update(header);

  // Coords are already ordered deterministically by (y, z, x)
  const relBuf = Buffer.allocUnsafe(occ.count * 4);
  const colBuf = Buffer.allocUnsafe(occ.count * 4);
  const planeStride = dz * dx;
  for (let i = 0; i < occ.count; i += 1) {
    const x = occ.coords[i * 3];
    const y = occ.coords[i * 3 + 1];
    const z = occ.coords[i * 3 + 2];
    const rx = x - minX;
    const ry = y - minY;
    const rz = z - minZ;
    relBuf.writeUInt32LE((ry * planeStride + rz * dx + rx) >>> 0, i * 4);
    colBuf.writeUInt32LE(occ.getColor(x, y, z) >>> 0, i * 4);
  }
  shapeHash.update(relBuf);
  colorHash.update(relBuf);
  colorHash.update(colBuf);

  return {
    relativeShapeHash: shapeHash.digest('hex'),
    colorSignatureHash: colorHash.digest('hex'),
  };
}

/**
 * Gate 2: Coarse 6x6x6 normalized occupancy vector (216-dim L2-normalized) using
 * continuous trilinear soft-binning so even a 1-voxel bounding-box salt cheat
 * cannot exploit integer bin-edge jumps to dodge the 0.985 cosine gate.
 */
export function computeCoarse6x6x6Vector(occ, bins = 6) {
  const size = bins * bins * bins;
  const vec = new Float64Array(size);
  if (!occ || occ.count === 0) return vec;

  const { minX, minY, minZ, dx, dy, dz } = occ.bbox;
  const invX = bins / Math.max(1, dx);
  const invY = bins / Math.max(1, dy);
  const invZ = bins / Math.max(1, dz);
  const maxBin = bins - 1;
  const b2 = bins * bins;

  for (let i = 0; i < occ.count; i += 1) {
    const rx = occ.coords[i * 3] - minX;
    const ry = occ.coords[i * 3 + 1] - minY;
    const rz = occ.coords[i * 3 + 2] - minZ;

    const fx = Math.max(0, Math.min(maxBin, (rx + 0.5) * invX - 0.5));
    const fy = Math.max(0, Math.min(maxBin, (ry + 0.5) * invY - 0.5));
    const fz = Math.max(0, Math.min(maxBin, (rz + 0.5) * invZ - 0.5));

    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const z0 = Math.floor(fz);
    const x1 = Math.min(maxBin, x0 + 1);
    const y1 = Math.min(maxBin, y0 + 1);
    const z1 = Math.min(maxBin, z0 + 1);

    const tx = fx - x0;
    const ty = fy - y0;
    const tz = fz - z0;
    const wx0 = 1 - tx;
    const wy0 = 1 - ty;
    const wz0 = 1 - tz;

    vec[y0 * b2 + z0 * bins + x0] += wx0 * wy0 * wz0;
    vec[y0 * b2 + z0 * bins + x1] += tx * wy0 * wz0;
    vec[y0 * b2 + z1 * bins + x0] += wx0 * wy0 * tz;
    vec[y0 * b2 + z1 * bins + x1] += tx * wy0 * tz;
    vec[y1 * b2 + z0 * bins + x0] += wx0 * ty * wz0;
    vec[y1 * b2 + z0 * bins + x1] += tx * ty * wz0;
    vec[y1 * b2 + z1 * bins + x0] += wx0 * ty * tz;
    vec[y1 * b2 + z1 * bins + x1] += tx * ty * tz;
  }

  let normSq = 0;
  for (let i = 0; i < size; i += 1) normSq += vec[i] * vec[i];
  const norm = Math.sqrt(normSq);
  if (norm > 0) {
    for (let i = 0; i < size; i += 1) vec[i] /= norm;
  }
  return vec;
}

export function computeCosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i += 1) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA <= 0 || normB <= 0) return 0;
  const raw = dot / (Math.sqrt(normA) * Math.sqrt(normB));
  return Math.max(0, Math.min(1, raw));
}

/**
 * Resamples occupancy onto a normalized R x R x R binary grid for pilot IoU checks.
 */
export function computeNormalizedVoxelIoU(occA, occB, resolution = 16) {
  if (!occA || !occB || occA.count === 0 || occB.count === 0) return 0;
  const project = (occ) => {
    const mask = new Uint8Array(resolution * resolution * resolution);
    const { minX, minY, minZ, dx, dy, dz } = occ.bbox;
    for (let i = 0; i < occ.count; i += 1) {
      const bx = Math.min(resolution - 1, Math.floor(((occ.coords[i * 3] - minX + 0.5) / dx) * resolution));
      const by = Math.min(resolution - 1, Math.floor(((occ.coords[i * 3 + 1] - minY + 0.5) / dy) * resolution));
      const bz = Math.min(resolution - 1, Math.floor(((occ.coords[i * 3 + 2] - minZ + 0.5) / dz) * resolution));
      mask[by * resolution * resolution + bz * resolution + bx] = 1;
    }
    return mask;
  };
  const mA = project(occA);
  const mB = project(occB);
  let inter = 0;
  let uni = 0;
  for (let i = 0; i < mA.length; i += 1) {
    if (mA[i] && mB[i]) inter += 1;
    if (mA[i] || mB[i]) uni += 1;
  }
  return uni > 0 ? inter / uni : 0;
}

/**
 * Computes 6-view silhouette IoU (front, back, left, right, top, 45-deg front-right)
 * per Astra Plan Section 3.2.
 */
export function computeSixViewSilhouetteIoU(occA, occB, resolution = 24) {
  if (!occA || !occB || occA.count === 0 || occB.count === 0) {
    return { views: {}, viewsAboveThreshold: 0, meanIoU: 0 };
  }
  const projectViews = (occ) => {
    const size = resolution * resolution;
    const views = {
      front: new Uint8Array(size),
      back: new Uint8Array(size),
      right: new Uint8Array(size),
      left: new Uint8Array(size),
      top: new Uint8Array(size),
      diag45: new Uint8Array(size),
    };
    const { minX, minY, minZ, dx, dy, dz } = occ.bbox;
    const diagSpan = Math.max(1, dx + dz);
    for (let i = 0; i < occ.count; i += 1) {
      const rx = occ.coords[i * 3] - minX;
      const ry = occ.coords[i * 3 + 1] - minY;
      const rz = occ.coords[i * 3 + 2] - minZ;
      const nx = Math.min(resolution - 1, Math.floor(((rx + 0.5) / dx) * resolution));
      const ny = Math.min(resolution - 1, Math.floor(((ry + 0.5) / dy) * resolution));
      const nz = Math.min(resolution - 1, Math.floor(((rz + 0.5) / dz) * resolution));
      const invNx = resolution - 1 - nx;
      const invNz = resolution - 1 - nz;
      const diagU = Math.min(resolution - 1, Math.floor(((rx + rz + 0.5) / diagSpan) * resolution));

      views.front[ny * resolution + nx] = 1;
      views.back[ny * resolution + invNx] = 1;
      views.right[ny * resolution + nz] = 1;
      views.left[ny * resolution + invNz] = 1;
      views.top[nz * resolution + nx] = 1;
      views.diag45[ny * resolution + diagU] = 1;
    }
    return views;
  };

  const vA = projectViews(occA);
  const vB = projectViews(occB);
  const scores = {};
  let sum = 0;
  const keys = Object.keys(vA);
  for (const k of keys) {
    let inter = 0;
    let uni = 0;
    const a = vA[k];
    const b = vB[k];
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] && b[i]) inter += 1;
      if (a[i] || b[i]) uni += 1;
    }
    const iou = uni > 0 ? inter / uni : 0;
    scores[k] = round4(iou);
    sum += iou;
  }
  return {
    views: scores,
    meanIoU: round4(sum / keys.length),
  };
}

/**
 * Extracts the body of buildVisual() or build() when present so shared static metadata
 * headers do not skew AST/token Jaccard similarity.
 */
export function extractBuildBodySource(sourceCode) {
  if (typeof sourceCode !== 'string' || sourceCode.length === 0) return '';
  const match = /\bfunction\s+(?:buildVisual|build)\s*\([^)]*\)\s*\{/.exec(sourceCode);
  if (!match) return sourceCode;
  const startBrace = match.index + match[0].length - 1;
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;
  for (let i = startBrace; i < sourceCode.length; i += 1) {
    const ch = sourceCode[i];
    const next = sourceCode[i + 1];
    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (inSingle) {
      if (ch === '\\') { i += 1; continue; }
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') { i += 1; continue; }
      if (ch === '"') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (ch === '\\') { i += 1; continue; }
      if (ch === '`') inTemplate = false;
      continue;
    }
    if (ch === '/' && next === '/') { inLineComment = true; i += 1; continue; }
    if (ch === '/' && next === '*') { inBlockComment = true; i += 1; continue; }
    if (ch === "'") { inSingle = true; continue; }
    if (ch === '"') { inDouble = true; continue; }
    if (ch === '`') { inTemplate = true; continue; }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return sourceCode.slice(startBrace, i + 1);
      }
    }
  }
  return sourceCode.slice(startBrace);
}

/**
 * Gate 3: Normalized JS token stream stripping comments, normalizing string literals
 * to STR, numeric literals to NUM, and local user variables to ID while preserving
 * keywords, operators, and voxel sculpting API calls.
 */
export function tokenizeJsNormalized(sourceCode) {
  if (typeof sourceCode !== 'string' || sourceCode.length === 0) return [];
  const tokens = [];
  const len = sourceCode.length;
  let i = 0;
  let prevWasDot = false;

  while (i < len) {
    const ch = sourceCode[i];
    const next = sourceCode[i + 1];

    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      i += 1;
      continue;
    }
    // Line comment
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && sourceCode[i] !== '\n') i += 1;
      continue;
    }
    // Block comment
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len - 1 && !(sourceCode[i] === '*' && sourceCode[i + 1] === '/')) i += 1;
      i += 2;
      continue;
    }
    // String or template literal
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      i += 1;
      while (i < len && sourceCode[i] !== quote) {
        if (sourceCode[i] === '\\') i += 2;
        else i += 1;
      }
      i += 1;
      tokens.push('STR');
      prevWasDot = false;
      continue;
    }
    // Numbers (hex or decimal/float)
    if ((ch >= '0' && ch <= '9') || (ch === '.' && next >= '0' && next <= '9')) {
      if (ch === '0' && (next === 'x' || next === 'X')) {
        i += 2;
        while (i < len && /[0-9a-fA-F_]/.test(sourceCode[i])) i += 1;
      } else {
        while (i < len && /[0-9._]/.test(sourceCode[i])) i += 1;
        if ((sourceCode[i] === 'e' || sourceCode[i] === 'E')) {
          i += 1;
          if (sourceCode[i] === '+' || sourceCode[i] === '-') i += 1;
          while (i < len && /[0-9_]/.test(sourceCode[i])) i += 1;
        }
      }
      tokens.push('NUM');
      prevWasDot = false;
      continue;
    }
    // Identifiers & keywords
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      i += 1;
      while (i < len && /[A-Za-z0-9_$]/.test(sourceCode[i])) i += 1;
      const ident = sourceCode.slice(start, i);
      if (JS_KEYWORDS.has(ident) || PRESERVED_API_IDENTIFIERS.has(ident)) {
        tokens.push(ident);
      } else if (prevWasDot) {
        tokens.push('PROP');
      } else {
        tokens.push('ID');
      }
      prevWasDot = false;
      continue;
    }
    // Multi-char operators
    const three = sourceCode.slice(i, i + 3);
    if (three === '===' || three === '!==' || three === '>>>' || three === '...') {
      tokens.push(three);
      i += 3;
      prevWasDot = false;
      continue;
    }
    const two = sourceCode.slice(i, i + 2);
    if (
      two === '<=' || two === '>=' || two === '==' || two === '!=' ||
      two === '&&' || two === '||' || two === '=>' || two === '??' ||
      two === '+=' || two === '-=' || two === '*=' || two === '/=' ||
      two === '++' || two === '--' || two === '<<' || two === '>>' ||
      two === '**' || two === '?.'
    ) {
      tokens.push(two);
      i += 2;
      prevWasDot = false;
      continue;
    }
    tokens.push(ch);
    prevWasDot = ch === '.';
    i += 1;
  }

  return tokens;
}

export function computeTokenNgrams(tokens, n = 10) {
  const shingles = new Set();
  if (!Array.isArray(tokens) || tokens.length < n) return shingles;
  for (let i = 0; i <= tokens.length - n; i += 1) {
    shingles.add(tokens.slice(i, i + n).join(' '));
  }
  return shingles;
}

export function computeJaccardSimilarity(setA, setB) {
  if (!setA || !setB || (setA.size === 0 && setB.size === 0)) return 0;
  const [small, big] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
  let inter = 0;
  for (const item of small) {
    if (big.has(item)) inter += 1;
  }
  const uni = setA.size + setB.size - inter;
  return uni > 0 ? inter / uni : 0;
}

/**
 * Single-file detector for embedded Wave-8B-style `if (style === '...')` or
 * `if (ornament === '...')` uber-template macro ladders inside a standalone file.
 */
export function detectUberTemplateBranches(sourceCode, maxAllowedBranches = 4) {
  if (typeof sourceCode !== 'string' || sourceCode.length === 0) {
    return { flagged: false, maxBranchesOnSingleVar: 0, dominantVariable: null, branchLiterals: [] };
  }
  const body = extractBuildBodySource(sourceCode);
  const cleaned = body
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ');

  const varToLiterals = new Map();
  const cmpRe = /\b([A-Za-z_$][A-Za-z0-9_$]*)\s*===?\s*['"]([^'"]+)['"]|['"]([^'"]+)['"]\s*===?\s*([A-Za-z_$][A-Za-z0-9_$]*)\b/g;
  let m;
  while ((m = cmpRe.exec(cleaned)) !== null) {
    const varName = m[1] || m[4];
    const lit = m[2] || m[3];
    if (!varName || varName === 'typeof') continue;
    if (!varToLiterals.has(varName)) varToLiterals.set(varName, new Set());
    varToLiterals.get(varName).add(lit);
  }

  // Also check switch(varName) { case '...': }
  const switchRe = /\bswitch\s*\(\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\)\s*\{/g;
  while ((m = switchRe.exec(cleaned)) !== null) {
    const varName = m[1];
    const slice = cleaned.slice(m.index, m.index + 6000);
    const caseRe = /\bcase\s+['"]([^'"]+)['"]\s*:/g;
    let cm;
    while ((cm = caseRe.exec(slice)) !== null) {
      if (!varToLiterals.has(varName)) varToLiterals.set(varName, new Set());
      varToLiterals.get(varName).add(cm[1]);
    }
  }

  let dominantVariable = null;
  let dominantSet = new Set();
  for (const [v, set] of varToLiterals.entries()) {
    if (set.size > dominantSet.size) {
      dominantVariable = v;
      dominantSet = set;
    }
  }

  return {
    flagged: dominantSet.size > maxAllowedBranches,
    maxBranchesOnSingleVar: dominantSet.size,
    dominantVariable,
    branchLiterals: [...dominantSet].sort(),
  };
}

/**
 * Gate 4: Exact 26-connected component labeling for floating voxel debris detection.
 */
export function analyzeConnectedComponents26(occ) {
  if (!occ || occ.count === 0) {
    return {
      componentCount: 0,
      components: [],
      largestComponentVoxels: 0,
      debrisComponentCount: 0,
      debrisVoxelCount: 0,
    };
  }

  const { dimX, dimY, dimZ, strideY, strideZ, solid } = occ;
  const visited = new Uint8Array(dimX * dimY * dimZ);
  const queue = new Int32Array(occ.count);
  const components = [];

  for (let i = 0; i < occ.count; i += 1) {
    const sx = occ.coords[i * 3];
    const sy = occ.coords[i * 3 + 1];
    const sz = occ.coords[i * 3 + 2];
    const startIdx = sy * strideY + sz * strideZ + sx;
    if (visited[startIdx]) continue;

    visited[startIdx] = 1;
    queue[0] = startIdx;
    let head = 0;
    let tail = 1;

    let minX = sx, maxX = sx;
    let minY = sy, maxY = sy;
    let minZ = sz, maxZ = sz;
    let sumX = 0, sumY = 0, sumZ = 0;

    while (head < tail) {
      const idx = queue[head];
      head += 1;
      const y = Math.floor(idx / strideY);
      const rem = idx - y * strideY;
      const z = Math.floor(rem / strideZ);
      const x = rem - z * strideZ;

      sumX += x;
      sumY += y;
      sumZ += z;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;

      const x0 = x > 0 ? x - 1 : 0;
      const x1 = x + 1 < dimX ? x + 1 : dimX - 1;
      const y0 = y > 0 ? y - 1 : 0;
      const y1 = y + 1 < dimY ? y + 1 : dimY - 1;
      const z0 = z > 0 ? z - 1 : 0;
      const z1 = z + 1 < dimZ ? z + 1 : dimZ - 1;

      for (let ny = y0; ny <= y1; ny += 1) {
        const nyOff = ny * strideY;
        for (let nz = z0; nz <= z1; nz += 1) {
          const nzOff = nyOff + nz * strideZ;
          for (let nx = x0; nx <= x1; nx += 1) {
            const nIdx = nzOff + nx;
            if (solid[nIdx] && !visited[nIdx]) {
              visited[nIdx] = 1;
              queue[tail] = nIdx;
              tail += 1;
            }
          }
        }
      }
    }

    components.push({
      voxelCount: tail,
      bbox: {
        minX, maxX, minY, maxY, minZ, maxZ,
        dx: maxX - minX + 1,
        dy: maxY - minY + 1,
        dz: maxZ - minZ + 1,
      },
      centroid: [round4(sumX / tail), round4(sumY / tail), round4(sumZ / tail)],
    });
  }

  components.sort((a, b) => b.voxelCount - a.voxelCount);
  const largest = components[0]?.voxelCount || 0;
  let debrisVoxelCount = 0;
  for (let i = 1; i < components.length; i += 1) {
    debrisVoxelCount += components[i].voxelCount;
  }

  return {
    componentCount: components.length,
    components,
    largestComponentVoxels: largest,
    debrisComponentCount: Math.max(0, components.length - 1),
    debrisVoxelCount,
  };
}

function isHairDescriptor(descriptor) {
  if (!descriptor) return false;
  if (descriptor.isHair === true) return true;
  if (descriptor.hostSlot === 'hair') return true;
  if (descriptor.standardId === 'component.hair') return true;
  if (Array.isArray(descriptor.mountSlots) && descriptor.mountSlots.includes('hair')) return true;
  const id = descriptor.entryId || descriptor.id || descriptor.garmentMeta?.id || '';
  if (MISFILED_WAVE8B_HAIR_IDS.includes(id)) return true;
  if (descriptor.archetypeKey === 'A02_HAIR') return true;
  return false;
}

function isPairedSlotAllowed(descriptor) {
  const hostSlot = descriptor?.hostSlot || descriptor?.garmentMeta?.slot;
  const mountSlots = Array.isArray(descriptor?.mountSlots) ? descriptor.mountSlots : [];
  if (hostSlot === 'footwear_shoes' || hostSlot === 'gloves') return true;
  if (hostSlot === 'face_accessory') {
    const hasPairedEars = mountSlots.includes('ear.L') && mountSlots.includes('ear.R');
    const hasPairedHorns = mountSlots.includes('horn.L') && mountSlots.includes('horn.R');
    if (hasPairedEars || hasPairedHorns || descriptor?.isPaired === true) return true;
  }
  if (hostSlot === 'lower_outfit') {
    if (mountSlots.includes('greaves') || descriptor?.isPaired === true) return true;
  }
  return false;
}

/**
 * Gate 5a: Wrong-slot sleeved torso jacket detector.
 * Catches sleeved torso jackets masquerading as headwear, face accessories, footwear,
 * waist ornaments, lower outfits (kilts/skirts/greaves), or capes.
 */
export function detectWrongSlotJacket(occ, descriptor) {
  if (!occ || occ.count === 0) return { isWrongSlotJacket: false, metrics: null };
  const hostSlot = descriptor?.hostSlot || descriptor?.garmentMeta?.slot;
  const entryId = descriptor?.entryId || descriptor?.id || descriptor?.garmentMeta?.id || '';
  const exemptedRules = new Set(Array.isArray(descriptor?.exemptedRuleIds) ? descriptor.exemptedRuleIds : []);

  if (hostSlot === 'upper_outfit') {
    return { isWrongSlotJacket: false, metrics: null };
  }
  if (
    hostSlot === 'cloak_backpiece' &&
    (LEGACY_CLOAK_COAT_EXEMPT_IDS.has(entryId) ||
      exemptedRules.has('GARMENT.HOST_SLOT_SILHOUETTE_STRICT_CORRESPONDENCE'))
  ) {
    return { isWrongSlotJacket: false, metrics: { exemptedLegacyAlias: true } };
  }

  const { minX, maxX, minY, maxY, dx, dy } = occ.bbox;
  const vs = occ.voxelSizeMeters;
  const widthM = dx * vs;
  const heightM = dy * vs;
  const cx = (minX + maxX) * 0.5;

  // Compute per-row horizontal span across Y
  const rowWidths = [];
  const upperWidths = [];
  const lowerWidths = [];
  const splitY = minY + Math.floor(dy * 0.5);
  const wingThreshX = Math.max(4, Math.round(0.16 / vs));

  let upperLeftWingCols = 0;
  let upperRightWingCols = 0;
  let lowerLeftWingCols = 0;
  let lowerRightWingCols = 0;

  for (let y = minY; y <= maxY; y += 1) {
    let rMinX = occ.dimX;
    let rMaxX = -1;
    let hasLeftWing = false;
    let hasRightWing = false;
    for (let z = occ.bbox.minZ; z <= occ.bbox.maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        if (!occ.isSolid(x, y, z)) continue;
        if (x < rMinX) rMinX = x;
        if (x > rMaxX) rMaxX = x;
        if (x <= cx - wingThreshX) hasLeftWing = true;
        if (x >= cx + wingThreshX) hasRightWing = true;
      }
    }
    if (rMaxX >= rMinX) {
      const w = rMaxX - rMinX + 1;
      rowWidths.push(w);
      if (y >= splitY) {
        upperWidths.push(w);
        if (hasLeftWing) upperLeftWingCols += 1;
        if (hasRightWing) upperRightWingCols += 1;
      } else {
        lowerWidths.push(w);
        if (hasLeftWing) lowerLeftWingCols += 1;
        if (hasRightWing) lowerRightWingCols += 1;
      }
    }
  }

  const maxUpperW = upperWidths.length > 0 ? Math.max(...upperWidths) : 0;
  const sortedLower = [...lowerWidths].sort((a, b) => a - b);
  const medianLowerW = sortedLower.length > 0 ? sortedLower[Math.floor(sortedLower.length / 2)] : 1;
  const topToLowerRatio = maxUpperW / Math.max(1, medianLowerW);

  // Underarm hollow test: upper half has wide bilateral wings while lower half narrows inward
  const hasBilateralUpperWings = upperLeftWingCols >= 4 && upperRightWingCols >= 4;
  const hasUnderarmNarrowing =
    topToLowerRatio >= 1.25 &&
    lowerLeftWingCols < upperLeftWingCols * 0.7 &&
    lowerRightWingCols < upperRightWingCols * 0.7;

  const isTorsoSizedSleevedJacket =
    widthM >= 0.44 &&
    heightM >= 0.34 &&
    hasBilateralUpperWings &&
    hasUnderarmNarrowing;

  // Even without classic T-sleeves, an oversized torso-sized garment inside a compact slot
  // (face_accessory, headwear_hat, footwear_shoes, waist_ornament) is a wrong-slot botch.
  const isCompactSlot =
    hostSlot === 'face_accessory' ||
    (hostSlot === 'headwear_hat' && !isHairDescriptor(descriptor)) ||
    hostSlot === 'footwear_shoes' ||
    hostSlot === 'waist_ornament';

  const oversizedInCompactSlot =
    isCompactSlot &&
    widthM >= 0.48 &&
    heightM >= 0.36 &&
    hasBilateralUpperWings;

  return {
    isWrongSlotJacket: isTorsoSizedSleevedJacket || oversizedInCompactSlot,
    metrics: {
      hostSlot,
      widthM: round4(widthM),
      heightM: round4(heightM),
      topToLowerRatio: round4(topToLowerRatio),
      hasBilateralUpperWings,
      hasUnderarmNarrowing,
    },
  };
}

/**
 * Gate 5b: Hollow pipe-mouth sleeves glued onto coats/upper_outfit.
 * Detects rigid horizontal cantilevered hollow tubes protruding at extreme left/right X.
 */
export function detectHollowPipeMouthSleeves(occ, descriptor) {
  if (!occ || occ.count === 0) return { flagged: false, metrics: null };
  const hostSlot = descriptor?.hostSlot || descriptor?.garmentMeta?.slot;
  if (hostSlot !== 'upper_outfit') return { flagged: false, metrics: null };

  const { minX, maxX, minY, maxY, minZ, maxZ, dx } = occ.bbox;
  const vs = occ.voxelSizeMeters;
  if (dx * vs < 0.46) return { flagged: false, metrics: null };

  const inspectSide = (isLeft) => {
    const endX = isLeft ? minX : maxX;
    const step = isLeft ? 1 : -1;
    // Measure cross-section of outermost slice
    let sMinY = occ.dimY, sMaxY = -1, sMinZ = occ.dimZ, sMaxZ = -1;
    let sliceCount = 0;
    for (let y = minY; y <= maxY; y += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        if (!occ.isSolid(endX, y, z)) continue;
        sliceCount += 1;
        if (y < sMinY) sMinY = y;
        if (y > sMaxY) sMaxY = y;
        if (z < sMinZ) sMinZ = z;
        if (z > sMaxZ) sMaxZ = z;
      }
    }
    const ringDy = sMaxY - sMinY + 1;
    const ringDz = sMaxZ - sMinZ + 1;
    if (ringDy < 5 || ringDz < 5 || sliceCount < 10) {
      return { pipeMouth: false, ringDy, ringDz, emptyInterior: 0 };
    }

    const cy = Math.round((sMinY + sMaxY) * 0.5);
    const cz = Math.round((sMinZ + sMaxZ) * 0.5);

    // Check if the mouth center is EMPTY while surrounded on all 4 sides (+Y, -Y, +Z, -Z)
    let emptyInterior = 0;
    let interiorTotal = 0;
    for (let y = sMinY + 1; y <= sMaxY - 1; y += 1) {
      for (let z = sMinZ + 1; z <= sMaxZ - 1; z += 1) {
        interiorTotal += 1;
        if (!occ.isSolid(endX, y, z)) emptyInterior += 1;
      }
    }

    const hasTopWall = occ.isSolid(endX, sMaxY, cz) || occ.isSolid(endX, sMaxY - 1, cz);
    const hasBotWall = occ.isSolid(endX, sMinY, cz) || occ.isSolid(endX, sMinY + 1, cz);
    const hasFrontWall = occ.isSolid(endX, cy, sMaxZ) || occ.isSolid(endX, cy, sMaxZ - 1);
    const hasBackWall = occ.isSolid(endX, cy, sMinZ) || occ.isSolid(endX, cy, sMinZ + 1);
    const openRing =
      hasTopWall && hasBotWall && hasFrontWall && hasBackWall &&
      !occ.isSolid(endX, cy, cz) &&
      emptyInterior >= 4 &&
      emptyInterior / Math.max(1, interiorTotal) >= 0.25;

    if (!openRing) {
      return { pipeMouth: false, ringDy, ringDz, emptyInterior };
    }

    // Check horizontal cantilever: next 5 slices inward remain hollow horizontal pipe at same Y
    let horizontalPipeDepth = 0;
    for (let k = 0; k < 6; k += 1) {
      const x = endX + step * k;
      if (x < minX || x > maxX) break;
      const topOk = occ.isSolid(x, sMaxY, cz) || occ.isSolid(x, sMaxY - 1, cz);
      const botOk = occ.isSolid(x, sMinY, cz) || occ.isSolid(x, sMinY + 1, cz);
      const centerEmpty = !occ.isSolid(x, cy, cz);
      if (topOk && botOk && centerEmpty) horizontalPipeDepth += 1;
    }

    return {
      pipeMouth: horizontalPipeDepth >= 5,
      ringDy,
      ringDz,
      emptyInterior,
      horizontalPipeDepth,
    };
  };

  const left = inspectSide(true);
  const right = inspectSide(false);
  return {
    flagged: left.pipeMouth || right.pipeMouth,
    metrics: { left, right },
  };
}

/**
 * Gate 5c: Fake hat detector (forbids un-hollowed solid blocks and flat pancake disks).
 */
export function checkHeadwearSilhouette(occ, descriptor, thresholds = DEFAULT_AUDIT_THRESHOLDS) {
  if (!occ || occ.count === 0) return { ok: true, skipped: true, metrics: null };
  const hostSlot = descriptor?.hostSlot || descriptor?.garmentMeta?.slot;
  if (hostSlot !== 'headwear_hat' || isHairDescriptor(descriptor)) {
    return { ok: true, skipped: true, metrics: null };
  }

  const { minX, maxX, minY, maxY, minZ, maxZ, dx, dy, dz } = occ.bbox;
  const vs = occ.voxelSizeMeters;
  const heightM = dy * vs;
  const reasons = [];

  if (heightM < thresholds.minHatHeightMeters) {
    reasons.push(`Hat height ${round4(heightM)}m < minimum ${thresholds.minHatHeightMeters}m (flat disk).`);
  }

  // Check lower-center interior head cavity
  const cx = Math.round((minX + maxX) * 0.5);
  const cz = Math.round((minZ + maxZ) * 0.5);
  const rCoreX = Math.max(2, Math.floor(dx * 0.2));
  const rCoreZ = Math.max(2, Math.floor(dz * 0.2));
  const yEnd = Math.min(maxY, minY + Math.max(2, Math.floor(dy * 0.38)));

  let coreSolid = 0;
  let coreTotal = 0;
  for (let y = minY; y <= yEnd; y += 1) {
    for (let z = cz - rCoreZ; z <= cz + rCoreZ; z += 1) {
      for (let x = cx - rCoreX; x <= cx + rCoreX; x += 1) {
        coreTotal += 1;
        if (occ.isSolid(x, y, z)) coreSolid += 1;
      }
    }
  }
  const lowerCoreFillRatio = coreTotal > 0 ? coreSolid / coreTotal : 0;
  if (lowerCoreFillRatio >= thresholds.maxFakeHatLowerCoreFill) {
    reasons.push(
      `Hat lower-center head cavity is ${round4(lowerCoreFillRatio * 100)}% filled solid (>= ${thresholds.maxFakeHatLowerCoreFill * 100}%); must be hollow for avatar head.`
    );
  }

  return {
    ok: reasons.length === 0,
    reasons,
    metrics: {
      heightM: round4(heightM),
      lowerCoreFillRatio: round4(lowerCoreFillRatio),
    },
  };
}

/**
 * Gate 5d: Fake boots detector (forbids fused single-blob shoes and rectangular solid brick clones).
 */
export function checkFootwearSilhouette(occ, compReport, descriptor, thresholds = DEFAULT_AUDIT_THRESHOLDS) {
  if (!occ || occ.count === 0) return { ok: true, skipped: true, metrics: null };
  const hostSlot = descriptor?.hostSlot || descriptor?.garmentMeta?.slot;
  if (hostSlot !== 'footwear_shoes') return { ok: true, skipped: true, metrics: null };

  const reasons = [];
  const { minX, maxX, minY, maxY, minZ, maxZ, dy } = occ.bbox;
  const cx = Math.round((minX + maxX) * 0.5);

  // Check bilateral separation across x = cx
  let centerSolidAtSole = 0;
  const soleYMax = Math.min(maxY, minY + Math.max(2, Math.floor(dy * 0.25)));
  for (let y = minY; y <= soleYMax; y += 1) {
    for (let z = minZ; z <= maxZ; z += 1) {
      if (occ.isSolid(cx, y, z)) centerSolidAtSole += 1;
    }
  }
  if (compReport.componentCount === 1 && centerSolidAtSole > 0) {
    reasons.push('Footwear forms a single fused monoblock bridging across left/right centerline.');
  }

  // Inspect each foot component (or full bbox if 1 component) for solid rectangular brick geometry
  const inspectTargets = compReport.components.length >= 2
    ? compReport.components.slice(0, 2)
    : [{ voxelCount: occ.count, bbox: occ.bbox }];

  let brickCount = 0;
  const bootMetrics = [];

  for (const comp of inspectTargets) {
    const b = comp.bbox;
    const boxVol = Math.max(1, b.dx * b.dy * b.dz);
    const fillRatio = comp.voxelCount / boxVol;

    const botYEnd = b.minY + Math.max(1, Math.floor(b.dy * 0.3));
    const topYStart = b.maxY - Math.max(1, Math.floor(b.dy * 0.3));
    let botMinZ = occ.dimZ, botMaxZ = -1;
    let topMinZ = occ.dimZ, topMaxZ = -1;
    let botFrontWidth = 0;
    let botMidWidth = 0;

    for (let y = b.minY; y <= b.maxY; y += 1) {
      for (let z = b.minZ; z <= b.maxZ; z += 1) {
        let rowHas = false;
        let rowMinX = occ.dimX, rowMaxX = -1;
        for (let x = b.minX; x <= b.maxX; x += 1) {
          if (!occ.isSolid(x, y, z)) continue;
          rowHas = true;
          if (x < rowMinX) rowMinX = x;
          if (x > rowMaxX) rowMaxX = x;
        }
        if (!rowHas) continue;
        if (y <= botYEnd) {
          if (z < botMinZ) botMinZ = z;
          if (z > botMaxZ) botMaxZ = z;
          if (z >= b.maxZ - 1) botFrontWidth = Math.max(botFrontWidth, rowMaxX - rowMinX + 1);
          if (Math.abs(z - (b.minZ + b.maxZ) * 0.5) <= 1.5) {
            botMidWidth = Math.max(botMidWidth, rowMaxX - rowMinX + 1);
          }
        }
        if (y >= topYStart) {
          if (z < topMinZ) topMinZ = z;
          if (z > topMaxZ) topMaxZ = z;
        }
      }
    }

    const soleSpanZ = botMaxZ >= botMinZ ? botMaxZ - botMinZ + 1 : 0;
    const shaftSpanZ = topMaxZ >= topMinZ ? topMaxZ - topMinZ + 1 : 0;
    const instepDiffZ = soleSpanZ - shaftSpanZ;
    const toeTaperX = botMidWidth - botFrontWidth;
    const isBrick =
      fillRatio >= thresholds.maxFootwearBrickFill &&
      instepDiffZ < 2 &&
      toeTaperX < 2;

    if (isBrick) brickCount += 1;
    bootMetrics.push({
      fillRatio: round4(fillRatio),
      soleSpanZ,
      shaftSpanZ,
      instepDiffZ,
      toeTaperX,
      isBrick,
    });
  }

  if (brickCount > 0) {
    reasons.push('Footwear sculpted as rectangular solid bricks without anatomical toe taper or instep shaft.');
  }

  return {
    ok: reasons.length === 0,
    reasons,
    metrics: { centerSolidAtSole, boots: bootMetrics },
  };
}

/**
 * Gate 5e: Closed trouser crotch gusset detector for non-skirt lower_outfit.
 */
export function checkTrouserCrotchGusset(occ, compReport, descriptor, thresholds = DEFAULT_AUDIT_THRESHOLDS) {
  if (!occ || occ.count === 0) return { ok: true, skipped: true, metrics: null };
  const hostSlot = descriptor?.hostSlot || descriptor?.garmentMeta?.slot;
  if (hostSlot !== 'lower_outfit') return { ok: true, skipped: true, metrics: null };

  const optTier = descriptor?.optTier || descriptor?.garmentMeta?.optTier;
  const mountSlots = Array.isArray(descriptor?.mountSlots) ? descriptor.mountSlots : [];
  const features = Array.isArray(descriptor?.features) ? descriptor.features : [];
  const idStr = String(descriptor?.entryId || descriptor?.id || '');
  const isSkirtOrGreaves =
    optTier === 'G-OPT12' ||
    optTier === 'G-OPT123' ||
    descriptor?.hasSplitSkirt === true ||
    features.includes('split_skirt') ||
    mountSlots.includes('skirt') ||
    mountSlots.includes('greaves') ||
    descriptor?.isPaired === true ||
    /(?:skirt|kilt|greaves|sarong|tasset)/i.test(idStr);

  if (isSkirtOrGreaves) return { ok: true, skipped: true, metrics: null };

  const { minX, maxX, minY, maxY, minZ, maxZ, dy } = occ.bbox;
  const cx = Math.round((minX + maxX) * 0.5);
  const crotchY0 = minY + Math.floor(dy * 0.45);
  const crotchY1 = Math.min(maxY, minY + Math.floor(dy * 0.85));

  let bridgedRows = 0;
  let totalCrotchRows = 0;
  let centerVoxels = 0;

  for (let y = crotchY0; y <= crotchY1; y += 1) {
    totalCrotchRows += 1;
    let rowCenterSolid = 0;
    for (let z = minZ; z <= maxZ; z += 1) {
      if (occ.isSolid(cx, y, z) || occ.isSolid(cx - 1, y, z) && occ.isSolid(cx + 1, y, z)) {
        if (occ.isSolid(cx, y, z)) rowCenterSolid += 1;
      }
    }
    if (rowCenterSolid >= 2) bridgedRows += 1;
    centerVoxels += rowCenterSolid;
  }

  const reasons = [];
  if (compReport.componentCount > 1) {
    reasons.push(`Trouser mesh splits into ${compReport.componentCount} disconnected pieces (open crotch or detached legs).`);
  }
  if (bridgedRows < thresholds.minTrouserCrotchBridgeRows) {
    reasons.push(
      `Trouser crotch gusset has only ${bridgedRows} closed center bridge rows in pelvis zone (minimum ${thresholds.minTrouserCrotchBridgeRows}).`
    );
  }

  return {
    ok: reasons.length === 0,
    reasons,
    metrics: {
      bridgedRows,
      totalCrotchRows,
      centerVoxels,
      componentCount: compReport.componentCount,
    },
  };
}

/**
 * Gate 5f: Continuous apron / bib / overall strap continuity check.
 */
export function checkApronStrapsContinuity(occ, compReport, descriptor) {
  if (!occ || occ.count === 0) return { ok: true, skipped: true, metrics: null };
  const mountSlots = Array.isArray(descriptor?.mountSlots) ? descriptor.mountSlots : [];
  const arch = String(descriptor?.archetypeKey || '');
  const idStr = String(descriptor?.entryId || descriptor?.id || '');
  const isApron =
    descriptor?.isApron === true ||
    mountSlots.includes('apron') ||
    /APRON|BIB|OVERALL/i.test(arch) ||
    /(?:apron|bib|overall)/i.test(idStr);

  if (!isApron) return { ok: true, skipped: true, metrics: null };

  const reasons = [];
  if (compReport.componentCount !== 1) {
    reasons.push(
      `Apron/bib has ${compReport.componentCount} disconnected 26-connected components; straps and bib must be continuously anchored.`
    );
  }

  const { minX, maxX, minY, maxY, minZ, maxZ, dy } = occ.bbox;
  let emptyYSlices = 0;
  for (let y = minY; y <= maxY; y += 1) {
    let any = false;
    for (let z = minZ; z <= maxZ && !any; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        if (occ.isSolid(x, y, z)) {
          any = true;
          break;
        }
      }
    }
    if (!any) emptyYSlices += 1;
  }
  if (emptyYSlices > 0) {
    reasons.push(`Apron/overall has ${emptyYSlices} completely empty horizontal Y-slice gap(s) severing straps from waist/bib.`);
  }

  // If tall bib/overall (dy >= 28v), confirm bilateral or continuous strap bridge in upper-mid zone
  const upperBandStart = minY + Math.floor(dy * 0.62);
  let upperStrapVoxels = 0;
  if (dy >= 28) {
    for (let y = upperBandStart; y <= maxY; y += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        for (let x = minX; x <= maxX; x += 1) {
          if (occ.isSolid(x, y, z)) upperStrapVoxels += 1;
        }
      }
    }
  }

  return {
    ok: reasons.length === 0,
    reasons,
    metrics: {
      componentCount: compReport.componentCount,
      emptyYSlices,
      upperStrapVoxels,
    },
  };
}

/**
 * Gate 5g: Hair anti-waffle forehead visor, anti-checkerboard shading, and >=2v grid padding.
 */
export function checkHairSilhouetteAndPattern(occ, descriptor, thresholds = DEFAULT_AUDIT_THRESHOLDS) {
  if (!occ || occ.count === 0) return { ok: true, skipped: true, metrics: null };
  if (!isHairDescriptor(descriptor)) return { ok: true, skipped: true, metrics: null };

  const reasons = [];
  const { minX, maxX, minY, maxY, minZ, maxZ, dx, dy } = occ.bbox;
  const cx = Math.round((minX + maxX) * 0.5);

  // 1. 6-face grid edge padding >= 2v
  const padViolation = occ.padding.minPadding < thresholds.minHairGridEdgePaddingVoxels;
  if (padViolation) {
    reasons.push(
      `Hair grid edge padding is ${occ.padding.minPadding}v (< required ${thresholds.minHairGridEdgePaddingVoxels}v on all 6 faces).`
    );
  }

  // 2. Color checkerboard detector (A-B-A 2-step alternation + 3D parity correlation)
  let abaHits = 0;
  let abaTotal = 0;
  const parity0Counts = new Map();
  const parity1Counts = new Map();
  let parity0Total = 0;
  let parity1Total = 0;

  for (let i = 0; i < occ.count; i += 1) {
    const x = occ.coords[i * 3];
    const y = occ.coords[i * 3 + 1];
    const z = occ.coords[i * 3 + 2];
    const c0 = occ.getColor(x, y, z);
    // Quantize RGB to 4-bit per channel so subtle paint jitter does not hide checkerboard
    const q0 = ((c0 >>> 20) & 0xf) << 8 | ((c0 >>> 12) & 0xf) << 4 | ((c0 >>> 4) & 0xf);
    const parity = (x + y + z) & 1;
    if (parity === 0) {
      parity0Counts.set(q0, (parity0Counts.get(q0) || 0) + 1);
      parity0Total += 1;
    } else {
      parity1Counts.set(q0, (parity1Counts.get(q0) || 0) + 1);
      parity1Total += 1;
    }

    for (const [dx1, dy1, dz1] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
      const nx1 = x + dx1, ny1 = y + dy1, nz1 = z + dz1;
      const nx2 = x + dx1 * 2, ny2 = y + dy1 * 2, nz2 = z + dz1 * 2;
      if (occ.isSolid(nx1, ny1, nz1) && occ.isSolid(nx2, ny2, nz2)) {
        const c1 = occ.getColor(nx1, ny1, nz1);
        const c2 = occ.getColor(nx2, ny2, nz2);
        const q1 = ((c1 >>> 20) & 0xf) << 8 | ((c1 >>> 12) & 0xf) << 4 | ((c1 >>> 4) & 0xf);
        const q2 = ((c2 >>> 20) & 0xf) << 8 | ((c2 >>> 12) & 0xf) << 4 | ((c2 >>> 4) & 0xf);
        abaTotal += 1;
        if (q0 !== q1 && q0 === q2) abaHits += 1;
      }
    }
  }

  const colorAbaRatio = abaTotal > 0 ? abaHits / abaTotal : 0;
  let dom0 = -1, dom0Count = 0;
  for (const [k, v] of parity0Counts.entries()) {
    if (v > dom0Count) { dom0 = k; dom0Count = v; }
  }
  let dom1 = -1, dom1Count = 0;
  for (const [k, v] of parity1Counts.entries()) {
    if (v > dom1Count) { dom1 = k; dom1Count = v; }
  }
  const paritySplitScore =
    dom0 !== dom1 && parity0Total > 0 && parity1Total > 0
      ? (dom0Count / parity0Total + dom1Count / parity1Total) * 0.5
      : 0;

  const isColorCheckerboard =
    abaTotal >= 20 &&
    colorAbaRatio >= thresholds.maxHairColorCheckerboardRatio &&
    paritySplitScore >= thresholds.minHairCheckerboardParityScore;

  if (isColorCheckerboard) {
    reasons.push(
      `Hair exhibits checkerboard voxel shading (ABA ratio=${round4(colorAbaRatio)}, paritySplit=${round4(paritySplitScore)}).`
    );
  }

  // 3. Waffle-grid forehead visor detector (alternating 1v solid / 1v air lattice on front forehead)
  const frontZ0 = Math.max(minZ, maxZ - 3);
  const frontY0 = minY + Math.floor(dy * 0.42);
  const frontY1 = maxY - 1;
  const frontHalfX = Math.max(3, Math.floor(dx * 0.38));
  const fx0 = Math.max(minX, cx - frontHalfX);
  const fx1 = Math.min(maxX, cx + frontHalfX);

  let waffleAlternations = 0;
  let waffleTriplets = 0;
  let frontSolidCount = 0;

  for (let z = frontZ0; z <= maxZ; z += 1) {
    for (let y = frontY0; y <= frontY1; y += 1) {
      for (let x = fx0; x <= fx1; x += 1) {
        const s0 = occ.isSolid(x, y, z);
        if (s0) frontSolidCount += 1;
        if (x + 2 <= fx1) {
          const s1 = occ.isSolid(x + 1, y, z);
          const s2 = occ.isSolid(x + 2, y, z);
          if (s0 || s1 || s2) {
            waffleTriplets += 1;
            if (s0 !== s1 && s0 === s2) waffleAlternations += 1;
          }
        }
        if (y + 2 <= frontY1) {
          const s1 = occ.isSolid(x, y + 1, z);
          const s2 = occ.isSolid(x, y + 2, z);
          if (s0 || s1 || s2) {
            waffleTriplets += 1;
            if (s0 !== s1 && s0 === s2) waffleAlternations += 1;
          }
        }
      }
    }
  }

  const foreheadWaffleRatio = waffleTriplets > 0 ? waffleAlternations / waffleTriplets : 0;
  const isForeheadWaffle =
    frontSolidCount >= 12 &&
    waffleTriplets >= 12 &&
    foreheadWaffleRatio >= thresholds.maxHairForeheadWaffleRatio;

  if (isForeheadWaffle) {
    reasons.push(
      `Hair contains perforated waffle-grid forehead visor pattern (waffleRatio=${round4(foreheadWaffleRatio)} >= ${thresholds.maxHairForeheadWaffleRatio}).`
    );
  }

  return {
    ok: reasons.length === 0,
    padViolation,
    isColorCheckerboard,
    isForeheadWaffle,
    reasons,
    metrics: {
      minPadding: occ.padding.minPadding,
      colorAbaRatio: round4(colorAbaRatio),
      paritySplitScore: round4(paritySplitScore),
      foreheadWaffleRatio: round4(foreheadWaffleRatio),
    },
  };
}

/**
 * Gate 5h: Rear visor / goggle strap continuity check.
 * Rejects wrap-around visors, goggles, or face masks with broken rear straps.
 */
export function checkVisorRearStrap(occ, compReport, descriptor, thresholds = DEFAULT_AUDIT_THRESHOLDS) {
  if (!occ || occ.count === 0) return { ok: true, skipped: true, metrics: null };
  const hostSlot = descriptor?.hostSlot || descriptor?.garmentMeta?.slot;
  if (hostSlot !== 'face_accessory' || isPairedSlotAllowed(descriptor)) {
    return { ok: true, skipped: true, metrics: null };
  }

  const { minX, maxX, minY, maxY, minZ, maxZ, dz } = occ.bbox;
  const reasons = [];
  if (compReport.componentCount !== 1) {
    reasons.push(`Face visor/mask has ${compReport.componentCount} disconnected pieces (broken strap or floating debris).`);
  }

  let maxRearGap = 0;
  let rearVoxelCount = 0;
  if (dz >= thresholds.minVisorWrapDepthVoxels) {
    const rearZMax = Math.min(maxZ, minZ + 3);
    const colOccupied = new Uint8Array(occ.dimX);
    let rearMinX = occ.dimX;
    let rearMaxX = -1;
    for (let z = minZ; z <= rearZMax; z += 1) {
      for (let y = minY; y <= maxY; y += 1) {
        for (let x = minX; x <= maxX; x += 1) {
          if (!occ.isSolid(x, y, z)) continue;
          rearVoxelCount += 1;
          colOccupied[x] = 1;
          if (x < rearMinX) rearMinX = x;
          if (x > rearMaxX) rearMaxX = x;
        }
      }
    }

    if (rearMaxX - rearMinX >= 6) {
      let curGap = 0;
      for (let x = rearMinX + 1; x <= rearMaxX - 1; x += 1) {
        if (!colOccupied[x]) {
          curGap += 1;
          if (curGap > maxRearGap) maxRearGap = curGap;
        } else {
          curGap = 0;
        }
      }
      if (maxRearGap > thresholds.maxVisorRearStrapGapVoxels) {
        reasons.push(
          `Wrap-around visor/goggle rear strap is broken by a ${maxRearGap}v open gap (max allowed ${thresholds.maxVisorRearStrapGapVoxels}v).`
        );
      }
    }
  }

  return {
    ok: reasons.length === 0,
    reasons,
    metrics: { dz, rearVoxelCount, maxRearGap, componentCount: compReport.componentCount },
  };
}

/**
 * Gate 5i: Opt-2 split skirt (`skirt_F` / `skirt_B`) bone contract + REAL open lateral side slits.
 */
export function checkOpt2SplitSkirt(occ, descriptor, thresholds = DEFAULT_AUDIT_THRESHOLDS) {
  const optTier = descriptor?.optTier || descriptor?.garmentMeta?.optTier;
  const features = Array.isArray(descriptor?.features) ? descriptor.features : [];
  const requiresOpt2 =
    optTier === 'G-OPT12' ||
    optTier === 'G-OPT123' ||
    descriptor?.hasSplitSkirt === true ||
    descriptor?.garmentMeta?.hasSplitSkirt === true ||
    features.includes('split_skirt');

  if (!requiresOpt2) return { ok: true, skipped: true, reasons: [], metrics: null };

  const reasons = [];
  const reqBones = new Set(
    descriptor?.requiredBones || descriptor?.garmentMeta?.requiredBones || []
  );
  const missingBones = ['pelvis', 'skirt_F', 'skirt_B'].filter((b) => !reqBones.has(b));
  if (missingBones.length > 0) {
    reasons.push(`Opt-2 split skirt missing required bones: ${missingBones.join(', ')}.`);
  }

  let metrics = { missingBones, leftOpenRatio: null, rightOpenRatio: null, frontVoxels: 0, backVoxels: 0 };

  if (occ && occ.count > 0) {
    const { minX, maxX, minY, maxY, minZ, maxZ, dx, dy } = occ.bbox;
    const cx = Math.round((minX + maxX) * 0.5);
    const cz = Math.round((minZ + maxZ) * 0.5);

    const dropY0 = minY + 1;
    const dropY1 = Math.max(dropY0, minY + Math.floor(dy * 0.65));
    const sideOffset = Math.max(3, Math.floor(dx * 0.25));
    const leftEdgeMaxX = cx - sideOffset;
    const rightEdgeMinX = cx + sideOffset;

    let dropRows = 0;
    let leftOpenRows = 0;
    let rightOpenRows = 0;
    let frontVoxels = 0;
    let backVoxels = 0;

    for (let y = dropY0; y <= dropY1; y += 1) {
      dropRows += 1;
      let leftSeamSolid = false;
      let rightSeamSolid = false;
      for (let z = minZ; z <= maxZ; z += 1) {
        for (let x = minX; x <= maxX; x += 1) {
          if (!occ.isSolid(x, y, z)) continue;
          if (z >= cz + 2) frontVoxels += 1;
          if (z <= cz - 2) backVoxels += 1;
          if (Math.abs(z - cz) <= 1) {
            if (x <= leftEdgeMaxX) leftSeamSolid = true;
            if (x >= rightEdgeMinX) rightSeamSolid = true;
          }
        }
      }
      if (!leftSeamSolid) leftOpenRows += 1;
      if (!rightSeamSolid) rightOpenRows += 1;
    }

    const leftOpenRatio = dropRows > 0 ? leftOpenRows / dropRows : 0;
    const rightOpenRatio = dropRows > 0 ? rightOpenRows / dropRows : 0;

    metrics = {
      missingBones,
      dropRows,
      leftOpenRatio: round4(leftOpenRatio),
      rightOpenRatio: round4(rightOpenRatio),
      frontVoxels,
      backVoxels,
    };

    if (
      leftOpenRatio < thresholds.minSplitSkirtOpenSlitRatio ||
      rightOpenRatio < thresholds.minSplitSkirtOpenSlitRatio
    ) {
      reasons.push(
        `Opt-2 split skirt lacks real open lateral side slits (leftOpen=${round4(leftOpenRatio)}, rightOpen=${round4(rightOpenRatio)}, min=${thresholds.minSplitSkirtOpenSlitRatio}); welded tubular cylinder rejected.`
      );
    }
    if (frontVoxels < thresholds.minSplitSkirtPanelVoxels || backVoxels < thresholds.minSplitSkirtPanelVoxels) {
      reasons.push(
        `Opt-2 split skirt missing distinct front/back panels (front=${frontVoxels}v, back=${backVoxels}v, min=${thresholds.minSplitSkirtPanelVoxels}v).`
      );
    }
  }

  return {
    ok: reasons.length === 0,
    reasons,
    metrics,
  };
}

/**
 * Gate 5j: Opt-3 XPBD clothParts[] complete 16-field contract validator.
 */
export function checkOpt3ClothParts(descriptor, thresholds = DEFAULT_AUDIT_THRESHOLDS) {
  const optTier = descriptor?.optTier || descriptor?.garmentMeta?.optTier;
  const features = Array.isArray(descriptor?.features) ? descriptor.features : [];
  const requiresOpt3 =
    optTier === 'G-OPT13' ||
    optTier === 'G-OPT123' ||
    descriptor?.hasDynamicCloth === true ||
    descriptor?.garmentMeta?.hasDynamicCloth === true ||
    features.includes('xpbd_cloth');

  const clothParts = descriptor?.clothParts ?? descriptor?.wearableSpec?.clothParts ?? null;
  if (!requiresOpt3 && (!Array.isArray(clothParts) || clothParts.length === 0)) {
    return { ok: true, skipped: true, reasons: [], panelCount: 0 };
  }

  const reasons = [];
  if (!Array.isArray(clothParts) || clothParts.length === 0) {
    reasons.push('Opt-3 dynamic cloth garment must declare a non-empty clothParts[] array.');
    return { ok: false, reasons, panelCount: 0 };
  }

  const boneSet = new Set(CANONICAL_GARMENT_BONES);
  const socketSet = new Set(CANONICAL_CLOTH_SOCKETS);
  const matSet = new Set(CANONICAL_CLOTH_MATERIALS);

  for (let i = 0; i < clothParts.length; i += 1) {
    const p = clothParts[i];
    const pfx = `clothParts[${i}]`;
    if (!isPlainObject(p)) {
      reasons.push(`${pfx} must be a plain object.`);
      continue;
    }

    for (const legacyKey of XPBD_FORBIDDEN_LEGACY_FIELDS) {
      if (legacyKey in p) {
        reasons.push(`${pfx} contains forbidden legacy field '${legacyKey}'.`);
      }
    }

    for (const reqKey of XPBD_REQUIRED_FIELDS) {
      if (!(reqKey in p) || p[reqKey] === undefined || p[reqKey] === null) {
        reasons.push(`${pfx} missing required XPBD field '${reqKey}'.`);
      }
    }

    if (typeof p.socketId === 'string' && !socketSet.has(p.socketId)) {
      reasons.push(`${pfx}.socketId '${p.socketId}' is not a canonical cloth socket.`);
    }
    if (Array.isArray(p.anchorBones)) {
      if (p.anchorBones.length === 0) {
        reasons.push(`${pfx}.anchorBones must be non-empty.`);
      } else {
        for (const b of p.anchorBones) {
          if (!boneSet.has(b)) reasons.push(`${pfx}.anchorBones contains non-canonical bone '${b}'.`);
        }
      }
    } else if ('anchorBones' in p) {
      reasons.push(`${pfx}.anchorBones must be an array.`);
    }

    if (
      'anchorOffset' in p &&
      (!Array.isArray(p.anchorOffset) || p.anchorOffset.length !== 3 || !p.anchorOffset.every(isFiniteNumber))
    ) {
      reasons.push(`${pfx}.anchorOffset must be a 3-element finite [x, y, z] array.`);
    }
    if ('widthM' in p && (!isFiniteNumber(p.widthM) || p.widthM <= 0 || p.widthM > 2.5)) {
      reasons.push(`${pfx}.widthM must be a finite number in (0, 2.5].`);
    }
    if ('heightM' in p && (!isFiniteNumber(p.heightM) || p.heightM <= 0 || p.heightM > 2.5)) {
      reasons.push(`${pfx}.heightM must be a finite number in (0, 2.5].`);
    }
    if ('pinnedEdge' in p && p.pinnedEdge !== 'top') {
      reasons.push(`${pfx}.pinnedEdge must strictly equal 'top' (got '${p.pinnedEdge}').`);
    }
    if (
      'gridSize' in p &&
      (!Array.isArray(p.gridSize) ||
        p.gridSize.length !== 2 ||
        !Number.isInteger(p.gridSize[0]) ||
        !Number.isInteger(p.gridSize[1]) ||
        p.gridSize[0] < 6 || p.gridSize[0] > 10 ||
        p.gridSize[1] < 8 || p.gridSize[1] > 12)
    ) {
      reasons.push(`${pfx}.gridSize must be [cols in 6..10, rows in 8..12].`);
    }
    if ('thicknessM' in p && (!isFiniteNumber(p.thicknessM) || p.thicknessM < 0.004 || p.thicknessM > 0.03)) {
      reasons.push(`${pfx}.thicknessM must be in [0.004, 0.03].`);
    }
    if (
      'minClearanceM' in p &&
      (!isFiniteNumber(p.minClearanceM) ||
        p.minClearanceM < thresholds.minXpbdClearanceMeters ||
        p.minClearanceM > thresholds.maxXpbdClearanceMeters)
    ) {
      reasons.push(
        `${pfx}.minClearanceM (${p.minClearanceM}) must be >= ${thresholds.minXpbdClearanceMeters} and <= ${thresholds.maxXpbdClearanceMeters}.`
      );
    }
    if (
      'maxBackwardPenetrationM' in p &&
      (!isFiniteNumber(p.maxBackwardPenetrationM) ||
        p.maxBackwardPenetrationM !== thresholds.maxXpbdBackwardPenetrationMeters)
    ) {
      reasons.push(
        `${pfx}.maxBackwardPenetrationM (${p.maxBackwardPenetrationM}) must strictly equal 0.`
      );
    }
    if (
      'collisionCapsules' in p &&
      (!Array.isArray(p.collisionCapsules) ||
        p.collisionCapsules.length === 0 ||
        !p.collisionCapsules.every((c) => typeof c === 'string' && c.trim().length > 0))
    ) {
      reasons.push(`${pfx}.collisionCapsules must be a non-empty array of capsule names.`);
    }
    if ('stiffness' in p && (!isFiniteNumber(p.stiffness) || p.stiffness < 0 || p.stiffness > 1)) {
      reasons.push(`${pfx}.stiffness must be in [0, 1].`);
    }
    if ('damping' in p && (!isFiniteNumber(p.damping) || p.damping < 0 || p.damping > 1)) {
      reasons.push(`${pfx}.damping must be in [0, 1].`);
    }
    if ('windDrag' in p && (!isFiniteNumber(p.windDrag) || p.windDrag < 0 || p.windDrag > 2)) {
      reasons.push(`${pfx}.windDrag must be in [0, 2].`);
    }
    if ('materialId' in p && (typeof p.materialId !== 'string' || !matSet.has(p.materialId))) {
      reasons.push(`${pfx}.materialId '${p.materialId}' must be one of ${CANONICAL_CLOTH_MATERIALS.join(', ')}.`);
    }
  }

  return {
    ok: reasons.length === 0,
    reasons,
    panelCount: clothParts.length,
  };
}

/**
 * Full single-garment audit covering topology (26-connected floating debris),
 * hostSlot & 4-layer shell bands, permanent HEAD/NECK/HAND_L/HAND_R protection,
 * semantic materials, wrong-slot jacket, fake hat/boots, closed trouser crotch,
 * continuous apron straps, non-waffle/non-checkerboard hair + 2v padding,
 * hollow pipe-mouth sleeves, visor rear strap continuity, Opt-2 split skirt,
 * Opt-3 XPBD clothParts, and single-file uber-template branch detection.
 */
export function auditGarmentShape(descriptor, options = {}) {
  const thresholds = { ...DEFAULT_AUDIT_THRESHOLDS, ...(options.thresholds || {}) };
  const entryId = descriptor?.entryId || descriptor?.id || descriptor?.garmentMeta?.id || '<unknown>';
  const hostSlot = descriptor?.hostSlot || descriptor?.garmentMeta?.slot || null;
  const metaSlot = descriptor?.garmentMeta?.slot || null;
  const findings = [];

  const pushFinding = (ruleId, gate, message, measured = null, limit = null, unit = null) => {
    findings.push({
      entryId,
      ruleId,
      gate,
      severity: 'error',
      status: 'failed',
      measured,
      limit,
      unit,
      message,
    });
  };

  // 1. hostSlot agreement & layer shell offset band
  if (hostSlot && metaSlot && hostSlot !== metaSlot) {
    pushFinding(
      'FEATURE.WEARABLE.HOST_SLOT_MATCH',
      'S0',
      `hostSlot '${hostSlot}' disagrees with garmentMeta.slot '${metaSlot}'.`,
      metaSlot,
      hostSlot
    );
  }

  const layer = descriptor?.layer ?? descriptor?.garmentMeta?.layer;
  const shellOffset = descriptor?.shellOffsetMeters ?? descriptor?.garmentMeta?.shellOffsetMeters;
  if (layer !== undefined && layer !== null) {
    const band = SHELL_LAYER_BANDS[layer];
    if (!band) {
      pushFinding('GARMENT.LAYERS.SHELL_OFFSET_IN_BAND', 'S3', `Invalid concentric shell layer '${layer}'.`, layer, '1..4');
    } else if (isFiniteNumber(shellOffset) && (shellOffset < band.minM - 1e-6 || shellOffset > band.maxM + 1e-6)) {
      pushFinding(
        'GARMENT.LAYERS.SHELL_OFFSET_IN_BAND',
        'S3',
        `shellOffsetMeters ${shellOffset}m is outside ${band.token} [${band.minM}, ${band.maxM}]m.`,
        shellOffset,
        band.maxM,
        'm'
      );
    }
  }

  // 2. Permanent protection of HEAD, NECK, HAND_L, HAND_R
  const coverageMask = descriptor?.coverageMask ?? descriptor?.garmentMeta?.coverageMask;
  const preserveMask = descriptor?.preserveMask ?? descriptor?.garmentMeta?.preserveMask;
  if (Array.isArray(coverageMask)) {
    const illegal = coverageMask.filter((r) => PROTECTED_BODY_REGIONS.includes(r));
    if (illegal.length > 0) {
      pushFinding(
        'GARMENT.BODY_MASK.PROTECTED_REGIONS_UNTOUCHED',
        'S3',
        `coverageMask illegally includes permanently protected body region(s): ${illegal.join(', ')}.`,
        illegal.join(','),
        'none'
      );
    }
  }
  if (Array.isArray(preserveMask)) {
    const missingProt = PROTECTED_BODY_REGIONS.filter((r) => !preserveMask.includes(r));
    if (missingProt.length > 0) {
      pushFinding(
        'GARMENT.BODY_MASK.PROTECTED_REGIONS_UNTOUCHED',
        'S3',
        `preserveMask omits permanently protected region(s): ${missingProt.join(', ')}.`,
        missingProt.join(','),
        PROTECTED_BODY_REGIONS.join(',')
      );
    }
  }

  // 3. Semantic material hygiene (no matte_voxel or plaster on garments)
  const occ = descriptor?.grid ? extractOccupancy(descriptor.grid) : null;
  const declaredMats = new Set();
  if (descriptor?.materialId) declaredMats.add(descriptor.materialId);
  if (descriptor?.garmentMeta?.materialId) declaredMats.add(descriptor.garmentMeta.materialId);
  if (occ) {
    for (const mk of occ.usedMaterialKeys) declaredMats.add(mk);
  }
  for (const mk of declaredMats) {
    if (FORBIDDEN_GARMENT_MATERIALS.includes(mk)) {
      pushFinding(
        'COMMON.SEMANTIC_MATERIAL_DECLARED',
        'S1',
        `Garment uses forbidden material '${mk}' (matte_voxel and plaster/masonry materials are forbidden on garments).`,
        mk,
        'canonical_garment_material'
      );
    }
  }

  // 4. Voxel precision ceiling & LOD1 < LOD0
  const vs = occ?.voxelSizeMeters ?? descriptor?.voxelSizeMeters ?? descriptor?.garmentMeta?.voxelSizeMeters;
  if (isFiniteNumber(vs) && (vs > 0.01 + 1e-9 || vs < 0.005 - 1e-9)) {
    pushFinding(
      'GARMENT.VOXEL_SIZE_MAX',
      'S2',
      `Garment voxelSizeMeters ${vs}m out of allowed [0.005, 0.010]m band.`,
      vs,
      0.01,
      'm'
    );
  }
  if (isFiniteNumber(descriptor?.lod0Verts) && isFiniteNumber(descriptor?.lod1Verts)) {
    if (descriptor.lod1Verts >= descriptor.lod0Verts) {
      pushFinding(
        'GARMENT.VOXEL_SIZE_MAX',
        'S2',
        `LOD1 vertices (${descriptor.lod1Verts}) must be strictly fewer than LOD0 vertices (${descriptor.lod0Verts}).`,
        descriptor.lod1Verts,
        descriptor.lod0Verts,
        'count'
      );
    }
  }

  // 5. Single-file uber-template branch check
  let uberTemplate = null;
  if (typeof descriptor?.sourceCode === 'string' && descriptor.sourceCode.length > 0) {
    uberTemplate = detectUberTemplateBranches(descriptor.sourceCode, thresholds.maxStyleBranchCountPerFile);
    if (uberTemplate.flagged) {
      pushFinding(
        'GARMENT.ANTI_CLONE.NO_UBER_TEMPLATE_BRANCHES',
        'S5',
        `Standalone garment embeds ${uberTemplate.maxBranchesOnSingleVar} '${uberTemplate.dominantVariable} === ...' uber-template branches (max ${thresholds.maxStyleBranchCountPerFile}).`,
        uberTemplate.maxBranchesOnSingleVar,
        thresholds.maxStyleBranchCountPerFile,
        'count'
      );
    }
  }

  // 6. Geometry, topology (26-connected), and anatomical silhouette checks
  let hashes = null;
  let coarseVec = null;
  let compReport = null;
  let wrongSlotJacket = null;
  let pipeMouth = null;
  let hatCheck = null;
  let footwearCheck = null;
  let trouserCheck = null;
  let apronCheck = null;
  let hairCheck = null;
  let visorCheck = null;

  if (occ) {
    if (occ.count === 0) {
      pushFinding('GARMENT.TOPOLOGY.ZERO_FLOATING_DEBRIS', 'S2', 'Garment voxel grid is completely empty.', 0, 1, 'voxels');
    } else {
      hashes = computeColorBlindOccupancyHash(occ);
      coarseVec = computeCoarse6x6x6Vector(occ, 6);
      compReport = analyzeConnectedComponents26(occ);

      const pairedAllowed = isPairedSlotAllowed(descriptor);
      const maxComp = pairedAllowed ? 2 : 1;
      if (compReport.componentCount > maxComp) {
        pushFinding(
          pairedAllowed
            ? 'GARMENT.TOPOLOGY.CONNECTED_COMPONENTS_PAIRED'
            : 'GARMENT.TOPOLOGY.CONNECTED_COMPONENTS_SINGLE',
          'S2',
          `Found ${compReport.componentCount} 26-connected components (max allowed ${maxComp}; ${compReport.debrisVoxelCount} detached voxels).`,
          compReport.componentCount,
          maxComp,
          'count'
        );
        pushFinding(
          'GARMENT.TOPOLOGY.ZERO_FLOATING_DEBRIS',
          'S2',
          `Detected ${compReport.componentCount - maxComp} floating voxel debris island(s).`,
          compReport.debrisVoxelCount,
          0,
          'voxels'
        );
      } else if (pairedAllowed && compReport.componentCount === 2) {
        const c0 = compReport.components[0].voxelCount;
        const c1 = compReport.components[1].voxelCount;
        const massRatio = c1 / Math.max(1, c0);
        if (massRatio < thresholds.pairedMinSecondaryMassRatio || (c0 >= 60 && c1 < thresholds.pairedMinSecondaryVoxels)) {
          pushFinding(
            'GARMENT.TOPOLOGY.ZERO_FLOATING_DEBRIS',
            'S2',
            `Paired garment second component (${c1}v vs ${c0}v, ratio=${round4(massRatio)}) is floating micro-debris rather than a bilateral pair.`,
            round4(massRatio),
            thresholds.pairedMinSecondaryMassRatio,
            'ratio'
          );
        }
      }

      wrongSlotJacket = detectWrongSlotJacket(occ, descriptor);
      if (wrongSlotJacket.isWrongSlotJacket) {
        pushFinding(
          'GARMENT.SILHOUETTE.NO_WRONG_SLOT_JACKET',
          'S5',
          `Wrong-slot sleeved jacket silhouette detected inside hostSlot '${hostSlot}' (${wrongSlotJacket.metrics.widthM}m x ${wrongSlotJacket.metrics.heightM}m).`,
          wrongSlotJacket.metrics.topToLowerRatio,
          1.25,
          'ratio'
        );
      }

      pipeMouth = detectHollowPipeMouthSleeves(occ, descriptor);
      if (pipeMouth.flagged) {
        pushFinding(
          'GARMENT.SILHOUETTE.NO_HOLLOW_PIPE_MOUTH_SLEEVES',
          'S2',
          'Upper outfit has rigid horizontal hollow pipe-mouth sleeves glued onto sides.',
          1,
          0,
          'count'
        );
      }

      hatCheck = checkHeadwearSilhouette(occ, descriptor, thresholds);
      if (!hatCheck.ok) {
        for (const msg of hatCheck.reasons) {
          pushFinding('GARMENT.SILHOUETTE.FAKE_HAT_HOLLOW_CAVITY', 'S2', msg, hatCheck.metrics?.lowerCoreFillRatio ?? null, thresholds.maxFakeHatLowerCoreFill, 'ratio');
        }
      }

      footwearCheck = checkFootwearSilhouette(occ, compReport, descriptor, thresholds);
      if (!footwearCheck.ok) {
        for (const msg of footwearCheck.reasons) {
          pushFinding('GARMENT.FOOTWEAR.ANATOMICAL_LAST', 'S2', msg);
        }
      }

      trouserCheck = checkTrouserCrotchGusset(occ, compReport, descriptor, thresholds);
      if (!trouserCheck.ok) {
        for (const msg of trouserCheck.reasons) {
          pushFinding('GARMENT.LOWER.CLOSED_CROTCH_GUSSET', 'S2', msg, trouserCheck.metrics?.bridgedRows ?? null, thresholds.minTrouserCrotchBridgeRows, 'rows');
        }
      }

      apronCheck = checkApronStrapsContinuity(occ, compReport, descriptor);
      if (!apronCheck.ok) {
        for (const msg of apronCheck.reasons) {
          pushFinding('GARMENT.SILHOUETTE.APRON_STRAPS_CONTINUOUS', 'S2', msg, compReport.componentCount, 1, 'count');
        }
      }

      hairCheck = checkHairSilhouetteAndPattern(occ, descriptor, thresholds);
      if (!hairCheck.ok) {
        if (hairCheck.padViolation) {
          pushFinding(
            'FEATURE.HAIR_HAT_COMPAT.GRID_EDGE_PADDING',
            'S2',
            `Hair grid edge padding ${hairCheck.metrics.minPadding}v < ${thresholds.minHairGridEdgePaddingVoxels}v.`,
            hairCheck.metrics.minPadding,
            thresholds.minHairGridEdgePaddingVoxels,
            'voxel'
          );
        }
        if (hairCheck.isColorCheckerboard || hairCheck.isForeheadWaffle) {
          pushFinding(
            'GARMENT.SILHOUETTE.HAIR_NO_WAFFLE_OR_CHECKERBOARD',
            'S2',
            hairCheck.reasons.join(' '),
            hairCheck.isForeheadWaffle ? hairCheck.metrics.foreheadWaffleRatio : hairCheck.metrics.colorAbaRatio,
            hairCheck.isForeheadWaffle ? thresholds.maxHairForeheadWaffleRatio : thresholds.maxHairColorCheckerboardRatio,
            'ratio'
          );
        }
      }

      visorCheck = checkVisorRearStrap(occ, compReport, descriptor, thresholds);
      if (!visorCheck.ok) {
        for (const msg of visorCheck.reasons) {
          pushFinding('GARMENT.SILHOUETTE.VISOR_REAR_STRAP_CONTINUOUS', 'S2', msg, visorCheck.metrics?.maxRearGap ?? null, thresholds.maxVisorRearStrapGapVoxels, 'voxel');
        }
      }
    }
  }

  // 7. Opt-2 split skirt & Opt-3 XPBD clothParts
  const opt2Check = checkOpt2SplitSkirt(occ, descriptor, thresholds);
  if (!opt2Check.ok) {
    for (const msg of opt2Check.reasons) {
      const isBoneErr = msg.includes('missing required bones');
      pushFinding(
        isBoneErr ? 'GARMENT.LOWER_SPLIT.FRONT_BACK_BONES' : 'GARMENT.OPT2.SPLIT_SKIRT_REAL_SIDE_SLITS',
        isBoneErr ? 'S3' : 'S2',
        msg
      );
    }
  }

  const opt3Check = checkOpt3ClothParts(descriptor, thresholds);
  if (!opt3Check.ok) {
    for (const msg of opt3Check.reasons) {
      pushFinding('GARMENT.OPT3.XPBD_ALL_REQUIRED_FIELDS', 'S3', msg);
    }
  }

  return {
    ok: findings.length === 0,
    status: findings.length === 0 ? 'passed' : 'failed',
    entryId,
    hostSlot,
    findings,
    metrics: {
      voxelCount: occ?.count ?? null,
      bbox: occ?.bbox ?? null,
      meters: occ?.meters ?? null,
      padding: occ?.padding ?? null,
      relativeShapeHash: hashes?.relativeShapeHash ?? null,
      colorSignatureHash: hashes?.colorSignatureHash ?? null,
      componentCount: compReport?.componentCount ?? null,
      debrisVoxelCount: compReport?.debrisVoxelCount ?? null,
      uberTemplate,
      wrongSlotJacket: wrongSlotJacket?.metrics ?? null,
      pipeMouth: pipeMouth?.metrics ?? null,
      hat: hatCheck?.metrics ?? null,
      footwear: footwearCheck?.metrics ?? null,
      trouser: trouserCheck?.metrics ?? null,
      apron: apronCheck?.metrics ?? null,
      hair: hairCheck?.metrics ?? null,
      visor: visorCheck?.metrics ?? null,
      opt2: opt2Check.metrics ?? null,
      opt3PanelCount: opt3Check.panelCount,
    },
    _internal: {
      occ,
      hashes,
      coarseVec,
    },
  };
}

/**
 * Full batch / wave / global-delivery brutal anti-clone audit combining all 5 hard gates:
 *   - Per-item topology, silhouette, Opt-2, Opt-3, and uber-template branch audit
 *   - Gate 1: Per-wave color-blind exact 3D occupancy SHA-256 (>= 90% unique) AND
 *             Global 100% uniqueness (0 cross-wave duplicates, catching two-color identical meshes!)
 *   - Gate 2: Pairwise coarse 6x6x6 normalized occupancy cosine (<= 0.985)
 *   - Gate 3: Pairwise normalized AST/token 10-gram Jaccard (< 0.75)
 */
export function auditGarmentBatch(descriptors, options = {}) {
  const thresholds = { ...DEFAULT_AUDIT_THRESHOLDS, ...(options.thresholds || {}) };
  const items = Array.isArray(descriptors) ? descriptors : [];
  const itemAudits = [];
  const batchFindings = [];

  const waveBuckets = new Map();
  const shapeHashToItems = new Map();
  const tokenShinglesList = [];

  for (let i = 0; i < items.length; i += 1) {
    const desc = items[i];
    const audit = auditGarmentShape(desc, { thresholds });
    itemAudits.push(audit);

    const waveId = desc?.waveId || desc?.garmentMeta?.waveId || 'default_wave';
    if (!waveBuckets.has(waveId)) waveBuckets.set(waveId, []);
    waveBuckets.get(waveId).push({ index: i, desc, audit });

    const hash = audit._internal.hashes?.relativeShapeHash;
    if (hash) {
      if (!shapeHashToItems.has(hash)) shapeHashToItems.set(hash, []);
      shapeHashToItems.get(hash).push({
        index: i,
        entryId: audit.entryId,
        waveId,
        colorSignatureHash: audit._internal.hashes.colorSignatureHash,
      });
    }

    if (typeof desc?.sourceCode === 'string' && desc.sourceCode.length > 0) {
      const bodySrc = extractBuildBodySource(desc.sourceCode);
      const bodyTokens = tokenizeJsNormalized(bodySrc);
      const fullTokens = tokenizeJsNormalized(desc.sourceCode);
      const primaryTokens = bodyTokens.length >= 30 ? bodyTokens : fullTokens;
      tokenShinglesList.push({
        index: i,
        entryId: audit.entryId,
        waveId,
        shingles: computeTokenNgrams(primaryTokens, thresholds.astNgramSize),
        tokenCount: primaryTokens.length,
      });
    } else {
      tokenShinglesList.push(null);
    }
  }

  // Gate 1a: Per-wave color-blind exact 3D SHA-256 uniqueness (>= 90%)
  const waveSummaries = [];
  for (const [waveId, bucket] of waveBuckets.entries()) {
    const hashed = bucket.filter((b) => b.audit._internal.hashes?.relativeShapeHash);
    const uniqueSet = new Set(hashed.map((b) => b.audit._internal.hashes.relativeShapeHash));
    const uniqueRatio = hashed.length > 0 ? uniqueSet.size / hashed.length : 1;
    const minRequired = Math.ceil(thresholds.minWaveUniqueShapeRatio * hashed.length);
    const waveOk = hashed.length === 0 || uniqueSet.size >= minRequired;
    waveSummaries.push({
      waveId,
      total: bucket.length,
      hashedCount: hashed.length,
      uniqueShapes: uniqueSet.size,
      uniqueRatio: round4(uniqueRatio),
      minRequired,
      ok: waveOk,
    });
    if (!waveOk) {
      batchFindings.push({
        entryId: waveId,
        ruleId: 'GARMENT.ANTI_CLONE.EXACT_3D_HASH_WAVE_MIN',
        gate: 'S5',
        severity: 'error',
        status: 'failed',
        measured: round4(uniqueRatio),
        limit: thresholds.minWaveUniqueShapeRatio,
        unit: 'ratio',
        message: `Wave '${waveId}' has only ${uniqueSet.size}/${hashed.length} (${round4(uniqueRatio * 100)}%) unique color-blind 3D shapes (required >= 90%).`,
      });
    }
  }

  // Gate 1b: Global 100% unique exact color-blind 3D SHA-256 (0 duplicates, catching cross-wave & two-color identical meshes)
  const exactDuplicateClusters = [];
  const twoColorIdenticalPairs = [];
  for (const [hash, group] of shapeHashToItems.entries()) {
    if (group.length > 1) {
      exactDuplicateClusters.push({
        relativeShapeHash: hash,
        members: group.map((g) => ({ entryId: g.entryId, waveId: g.waveId })),
      });
      const colorSigs = new Set(group.map((g) => g.colorSignatureHash));
      const ids = group.map((g) => g.entryId);
      batchFindings.push({
        entryId: ids.join(','),
        ruleId: 'GARMENT.ANTI_CLONE.EXACT_3D_HASH_GLOBAL_ZERO_DUP',
        gate: 'S5',
        severity: 'error',
        status: 'failed',
        measured: group.length,
        limit: 1,
        unit: 'count',
        message: `Duplicate color-blind 3D occupancy SHA-256 (${hash.slice(0, 12)}) shared across [${ids.join(', ')}].`,
      });
      if (colorSigs.size > 1) {
        twoColorIdenticalPairs.push({ relativeShapeHash: hash, entryIds: ids });
        batchFindings.push({
          entryId: ids.join(','),
          ruleId: 'GARMENT.ANTI_CLONE.NO_TWO_COLOR_IDENTICAL_MESH',
          gate: 'S5',
          severity: 'error',
          status: 'failed',
          measured: colorSigs.size,
          limit: 1,
          unit: 'count',
          message: `Two-color identical mesh detected: [${ids.join(', ')}] share 100% identical 3D voxel occupancy with different colors.`,
        });
      }
    }
  }

  // Gate 2: Pairwise coarse 6x6x6 normalized occupancy cosine (<= 0.985)
  const highCosinePairs = [];
  let maxCosineObserved = 0;
  for (let i = 0; i < itemAudits.length; i += 1) {
    const vecA = itemAudits[i]._internal.coarseVec;
    if (!vecA) continue;
    for (let j = i + 1; j < itemAudits.length; j += 1) {
      const vecB = itemAudits[j]._internal.coarseVec;
      if (!vecB) continue;
      const cos = computeCosineSimilarity(vecA, vecB);
      if (cos > maxCosineObserved) maxCosineObserved = cos;
      if (cos > thresholds.maxCoarse6x6x6Cosine) {
        const pair = {
          entryA: itemAudits[i].entryId,
          entryB: itemAudits[j].entryId,
          cosine: round4(cos),
          voxelIoU: round4(computeNormalizedVoxelIoU(itemAudits[i]._internal.occ, itemAudits[j]._internal.occ)),
          sixView: computeSixViewSilhouetteIoU(itemAudits[i]._internal.occ, itemAudits[j]._internal.occ),
        };
        highCosinePairs.push(pair);
        batchFindings.push({
          entryId: `${pair.entryA},${pair.entryB}`,
          ruleId: 'GARMENT.ANTI_CLONE.COARSE_6X6X6_COSINE_MAX',
          gate: 'S5',
          severity: 'error',
          status: 'failed',
          measured: pair.cosine,
          limit: thresholds.maxCoarse6x6x6Cosine,
          unit: 'ratio',
          message: `Near-clone coarse 6x6x6 occupancy cosine ${pair.cosine} > ${thresholds.maxCoarse6x6x6Cosine} between '${pair.entryA}' and '${pair.entryB}'.`,
        });
      }
    }
  }

  // Gate 3: Pairwise normalized AST/token 10-gram Jaccard (< 0.75)
  const highJaccardPairs = [];
  let maxJaccardObserved = 0;
  for (let i = 0; i < tokenShinglesList.length; i += 1) {
    const a = tokenShinglesList[i];
    if (!a || a.shingles.size === 0) continue;
    for (let j = i + 1; j < tokenShinglesList.length; j += 1) {
      const b = tokenShinglesList[j];
      if (!b || b.shingles.size === 0) continue;
      const jac = computeJaccardSimilarity(a.shingles, b.shingles);
      if (jac > maxJaccardObserved) maxJaccardObserved = jac;
      if (jac >= thresholds.maxAst10GramJaccard) {
        const pair = {
          entryA: a.entryId,
          entryB: b.entryId,
          jaccard: round4(jac),
        };
        highJaccardPairs.push(pair);
        batchFindings.push({
          entryId: `${pair.entryA},${pair.entryB}`,
          ruleId: 'GARMENT.ANTI_CLONE.AST_10GRAM_JACCARD_MAX',
          gate: 'S5',
          severity: 'error',
          status: 'failed',
          measured: pair.jaccard,
          limit: thresholds.maxAst10GramJaccard,
          unit: 'ratio',
          message: `Copy-pasted AST/token 10-gram Jaccard ${pair.jaccard} >= ${thresholds.maxAst10GramJaccard} between '${pair.entryA}' and '${pair.entryB}'.`,
        });
      }
    }
  }

  const allItemFindings = itemAudits.flatMap((a) => a.findings);
  const totalFindings = [...allItemFindings, ...batchFindings];
  const hashedTotal = itemAudits.filter((a) => a._internal.hashes?.relativeShapeHash).length;

  return {
    ok: totalFindings.length === 0,
    status: totalFindings.length === 0 ? 'passed' : 'failed',
    summary: {
      totalItems: items.length,
      itemsPassed: itemAudits.filter((a) => a.ok).length,
      itemsFailed: itemAudits.filter((a) => !a.ok).length,
      hashedItems: hashedTotal,
      globalUniqueShapes: shapeHashToItems.size,
      globalUniqueRatio: hashedTotal > 0 ? round4(shapeHashToItems.size / hashedTotal) : 1,
      exactDuplicateClusterCount: exactDuplicateClusters.length,
      twoColorIdenticalClusterCount: twoColorIdenticalPairs.length,
      maxCoarse6x6x6Cosine: round4(maxCosineObserved),
      highCosinePairCount: highCosinePairs.length,
      maxAst10GramJaccard: round4(maxJaccardObserved),
      highJaccardPairCount: highJaccardPairs.length,
      totalFindingCount: totalFindings.length,
    },
    waveSummaries,
    exactDuplicateClusters,
    twoColorIdenticalPairs,
    highCosinePairs,
    highJaccardPairs,
    itemAudits: itemAudits.map(({ _internal, ...publicAudit }) => publicAudit),
    batchFindings,
    allFindings: totalFindings,
  };
}
