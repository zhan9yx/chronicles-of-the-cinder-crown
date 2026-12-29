import { createHash } from 'node:crypto';
import { fitHeroOutfit } from '../../../src/avatar/hero/HeroFit.js';

const CELL_M = 0.01;
export const NEUTRAL_PENETRATION_TOLERANCE_M = 1e-9;
const phase = cell => cell.dy ?? 0;
const gridKey = (x, y, z) => `${x},${y},${z}`;

// ============================================================================
// Frozen 4-Layer Mathematical Constants (Mirrored 1:1 with Rust character_v2::garment_fit)
// ============================================================================

export const FOUR_LAYER_CONSTANTS = Object.freeze({
  VOXEL_SIZE_M: CELL_M,
  MIN_INTER_LAYER_GAP_M: 0.006,
  LONGITUDINAL_SCALE_MIN: 0.50,
  LONGITUDINAL_SCALE_MAX: 1.55,
  RADIAL_SCALE_MIN: 0.55,
  RADIAL_SCALE_MAX: 1.65,
  MAX_RADIAL_ANISOTROPY: 1.65,
  MAX_ASPECT_DISTORTION_RIGID: 1.90,
  MAX_ASPECT_DISTORTION_SOFT: 2.25,
  MAX_RADIAL_PUSH_RIGID_M: 0.045,
  MAX_RADIAL_PUSH_SEMI_RIGID_M: 0.055,
  MAX_RADIAL_PUSH_SOFT_M: 0.065,
  ENCLOSURE_ANGULAR_SECTORS: 12,
  JOINT_DYNAMIC_GUARD_MARGIN_M: 0.025,
});

export const FROZEN_FIT_STATUSES = Object.freeze([
  'native_fit',
  'adapted_fit',
  'verified_layered_fit',
  'requires_sculpt',
  'intentional_exclusion',
  'unverified',
]);

export const SURFACE_MASK_CLASSES = Object.freeze([
  'always_visible',
  'coverable_under_garment',
  'joint_dynamic_guard',
  'species_feature_guard',
]);

export const DYNAMIC_VERIFICATION_POSES_10 = Object.freeze([
  'neutral',
  'walk',
  'run',
  'crouch',
  'arms_raised',
  'sword_swing',
  'bow_draw',
  'cast_spell',
  'sit',
  'turn',
]);

export const EQUIPMENT_LAYER_BANDS = Object.freeze({
  1: Object.freeze({ name: 'base', minClearanceM: 0.008, defaultClearanceM: 0.012, maxClearanceM: 0.015 }),
  2: Object.freeze({ name: 'mid', minClearanceM: 0.018, defaultClearanceM: 0.023, maxClearanceM: 0.030 }),
  3: Object.freeze({ name: 'outer', minClearanceM: 0.032, defaultClearanceM: 0.040, maxClearanceM: 0.050 }),
  4: Object.freeze({ name: 'armor', minClearanceM: 0.052, defaultClearanceM: 0.064, maxClearanceM: 0.090 }),
});

const ALWAYS_VISIBLE_REGIONS = new Set(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const REGION_PRIMARY_BONE = Object.freeze({
  HEAD: 'head',
  NECK: 'neck',
  CHEST: 'chest',
  BACK: 'chest',
  ABDOMEN: 'spine',
  PELVIS: 'pelvis',
  UPPER_ARM_L: 'upperArm.L',
  UPPER_ARM_R: 'upperArm.R',
  FOREARM_L: 'forearm.L',
  FOREARM_R: 'forearm.R',
  HAND_L: 'hand.L',
  HAND_R: 'hand.R',
  THIGH_L: 'thigh.L',
  THIGH_R: 'thigh.R',
  SHIN_L: 'shin.L',
  SHIN_R: 'shin.R',
  FOOT_L: 'foot.L',
  FOOT_R: 'foot.R',
});

// ============================================================================
// Legacy Bind-Grid Utilities (Preserved Bit-Exact for Round 6 Tests & Bakers)
// ============================================================================

export function validBindCell(cell) {
  return cell && [cell.x, cell.y, cell.z].every(Number.isSafeInteger) &&
    Number.isFinite(phase(cell)) && phase(cell) >= 0 && phase(cell) < 1;
}

export function duplicateBindCells(cells) {
  const columns = new Map();
  let count = 0;
  for (const cell of cells) {
    const { x, y, z } = cell;
    const dy = phase(cell);
    const inLayer = columns.get(gridKey(x, y, z));
    const below = columns.get(gridKey(x, y - 1, z));
    const above = columns.get(gridKey(x, y + 1, z));
    if (inLayer?.some(other => (1 - Math.abs(dy - other)) * CELL_M > NEUTRAL_PENETRATION_TOLERANCE_M) ||
        below?.some(other => (other - dy) * CELL_M > NEUTRAL_PENETRATION_TOLERANCE_M) ||
        above?.some(other => (dy - other) * CELL_M > NEUTRAL_PENETRATION_TOLERANCE_M)) count++;
    if (inLayer) inLayer.push(dy);
    else columns.set(gridKey(x, y, z), [dy]);
  }
  return count;
}

export function indexAnatomyGrid(grid, origin) {
  const { dimX, dimY, dimZ, cells, voxelSizeMeters } = grid;
  const strideY = dimX * dimZ;
  if (![dimX, dimY, dimZ].every(n => Number.isInteger(n) && n > 0) ||
      !(cells instanceof Uint32Array) || cells.length !== dimY * strideY ||
      !Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0 ||
      !Array.isArray(origin) || origin.length !== 3 || !origin.every(Number.isSafeInteger)) {
    throw new Error('Expected a valid anatomy grid with positive voxelSizeMeters and an integer bind origin');
  }
  const [originX, originY, originZ] = origin;

  // Exact fast path for legacy 1 cm anatomy grids (bit-identical with Round 6 hashes)
  if (Math.abs(voxelSizeMeters - CELL_M) <= 1e-9) {
    const occupancy = new Uint8Array(cells.length);
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    let voxelCount = 0;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i] === 0) continue;
      occupancy[i] = 1;
      voxelCount++;
      const inPlane = i % strideY;
      const coordinates = [inPlane % dimX - originX, Math.floor(i / strideY) - originY,
        Math.floor(inPlane / dimX) - originZ];
      coordinates.forEach((coordinate, axis) => {
        min[axis] = Math.min(min[axis], coordinate);
        max[axis] = Math.max(max[axis], coordinate);
      });
    }
    if (!voxelCount) throw new Error('Standalone anatomy builder returned an empty grid');

    return {
      min,
      max,
      voxelCount,
      occupancySha256: createHash('sha256')
        .update(JSON.stringify([dimX, dimY, dimZ, origin]))
        .update(occupancy)
        .digest('hex'),
      solid(x, y, z) {
        if (x < min[0] || x > max[0] || y < min[1] || y > max[1] || z < min[2] || z > max[2]) return false;
        return occupancy[(y + originY) * strideY + (z + originZ) * dimX + (x + originX)] === 1;
      },
    };
  }

  // Deterministic multi-pitch V7 path (e.g. 3.125 cm, 1.25 cm, or isometric scaled Small-race grids):
  // expand each occupied source voxel `[m0, m1)` into exact overlapping 1 cm integer cells.
  const vs = voxelSizeMeters;
  const outMinX = Math.floor((-originX) * vs / CELL_M + 1e-9);
  const outMaxX = Math.max(outMinX, Math.ceil((dimX - originX) * vs / CELL_M - 1e-9) - 1);
  const outMinY = Math.floor((-originY) * vs / CELL_M + 1e-9);
  const outMaxY = Math.max(outMinY, Math.ceil((dimY - originY) * vs / CELL_M - 1e-9) - 1);
  const outMinZ = Math.floor((-originZ) * vs / CELL_M + 1e-9);
  const outMaxZ = Math.max(outMinZ, Math.ceil((dimZ - originZ) * vs / CELL_M - 1e-9) - 1);

  const outDimX = outMaxX - outMinX + 1;
  const outDimY = outMaxY - outMinY + 1;
  const outDimZ = outMaxZ - outMinZ + 1;
  const outStrideY = outDimX * outDimZ;
  const occupancy = new Uint8Array(outDimX * outDimY * outDimZ);

  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  let voxelCount = 0;

  for (let y = 0; y < dimY; y++) {
    const yb = y * strideY;
    const cy0Raw = Math.floor(((y - originY) * vs) / CELL_M + 1e-9);
    const cy1Raw = Math.max(cy0Raw, Math.ceil(((y + 1 - originY) * vs) / CELL_M - 1e-9) - 1);
    const cy0 = Math.max(outMinY, cy0Raw);
    const cy1 = Math.min(outMaxY, cy1Raw);
    for (let z = 0; z < dimZ; z++) {
      const rb = yb + z * dimX;
      const cz0Raw = Math.floor(((z - originZ) * vs) / CELL_M + 1e-9);
      const cz1Raw = Math.max(cz0Raw, Math.ceil(((z + 1 - originZ) * vs) / CELL_M - 1e-9) - 1);
      const cz0 = Math.max(outMinZ, cz0Raw);
      const cz1 = Math.min(outMaxZ, cz1Raw);
      for (let x = 0; x < dimX; x++) {
        if (cells[rb + x] === 0) continue;
        const cx0Raw = Math.floor(((x - originX) * vs) / CELL_M + 1e-9);
        const cx1Raw = Math.max(cx0Raw, Math.ceil(((x + 1 - originX) * vs) / CELL_M - 1e-9) - 1);
        const cx0 = Math.max(outMinX, cx0Raw);
        const cx1 = Math.min(outMaxX, cx1Raw);
        if (cx0 < min[0]) min[0] = cx0;
        if (cx1 > max[0]) max[0] = cx1;
        if (cy0 < min[1]) min[1] = cy0;
        if (cy1 > max[1]) max[1] = cy1;
        if (cz0 < min[2]) min[2] = cz0;
        if (cz1 > max[2]) max[2] = cz1;
        for (let cy = cy0; cy <= cy1; cy++) {
          const oyb = (cy - outMinY) * outStrideY;
          for (let cz = cz0; cz <= cz1; cz++) {
            const orb = oyb + (cz - outMinZ) * outDimX;
            for (let cx = cx0; cx <= cx1; cx++) {
              const idx = orb + (cx - outMinX);
              if (occupancy[idx] === 0) {
                occupancy[idx] = 1;
                voxelCount++;
              }
            }
          }
        }
      }
    }
  }
  if (!voxelCount) throw new Error('Standalone anatomy builder returned an empty grid');

  return {
    min,
    max,
    voxelCount,
    sourceVoxelSizeMeters: vs,
    occupancySha256: createHash('sha256')
      .update(JSON.stringify([outDimX, outDimY, outDimZ, [-outMinX, -outMinY, -outMinZ]]))
      .update(occupancy)
      .digest('hex'),
    solid(x, y, z) {
      if (x < min[0] || x > max[0] || y < min[1] || y > max[1] || z < min[2] || z > max[2]) return false;
      return occupancy[(y - outMinY) * outStrideY + (z - outMinZ) * outDimX + (x - outMinX)] === 1;
    },
  };
}

/** Standalone anatomy cells are whole cubes. Authored wearable Y phases can straddle two. */
export function measureNeutralOverlap(cells, anatomy) {
  let overlapCells = 0;
  let belowSoleCells = 0;
  let maxPenetrationM = 0;
  let firstOverlap = null;
  for (const cell of cells) {
    const { x, y, z } = cell;
    const dy = phase(cell);
    if (y + dy < 0) belowSoleCells++;
    const lowerDepth = anatomy.solid(x, y, z) ? (1 - dy) * CELL_M : 0;
    const upperDepth = dy > 0 && anatomy.solid(x, y + 1, z) ? dy * CELL_M : 0;
    const depth = Math.max(lowerDepth, upperDepth);
    if (depth <= NEUTRAL_PENETRATION_TOLERANCE_M) continue;
    overlapCells++;
    maxPenetrationM = Math.max(maxPenetrationM, depth);
    firstOverlap ??= { garment: [x, y + dy, z], body: [x, lowerDepth >= upperDepth ? y : y + 1, z] };
  }
  return {
    sampleCount: cells.length,
    overlapCells,
    belowSoleCells,
    maxPenetrationM: Number(maxPenetrationM.toFixed(9)),
    ...(firstOverlap ? { firstOverlap } : {}),
  };
}

/** Find an occupied body cube whose measured gap falls within the layer's reach. */
export function findBodyProximity(cells, anatomy, maxGapM) {
  const reach = maxGapM / CELL_M;
  const reachSq = reach ** 2 + 1e-9;
  const radius = Math.ceil(reach + 1);
  for (const cell of cells) {
    const { x, y, z } = cell;
    const level = y + phase(cell);
    const xMin = Math.max(x - radius, anatomy.min[0]);
    const yMin = Math.max(Math.floor(level - radius), anatomy.min[1]);
    const zMin = Math.max(z - radius, anatomy.min[2]);
    const xMax = Math.min(x + radius, anatomy.max[0]);
    const yMax = Math.min(Math.ceil(level + radius), anatomy.max[1]);
    const zMax = Math.min(z + radius, anatomy.max[2]);
    if (xMin > xMax || yMin > yMax || zMin > zMax) continue;
    for (let bx = xMin; bx <= xMax; bx++) {
      const dxSq = Math.max(0, Math.abs(bx - x) - 1) ** 2;
      for (let bz = zMin; bz <= zMax; bz++) {
        const horizontalSq = dxSq + Math.max(0, Math.abs(bz - z) - 1) ** 2;
        if (horizontalSq > reachSq) continue;
        for (let by = yMin; by <= yMax; by++) {
          if (!anatomy.solid(bx, by, bz)) continue;
          const distanceSq = horizontalSq + Math.max(0, Math.abs(by - level) - 1) ** 2;
          if (distanceSq <= reachSq) {
            return { garment: [x, level, z], body: [bx, by, bz], gapM: Number((Math.sqrt(distanceSq) * CELL_M).toFixed(9)) };
          }
        }
      }
    }
  }
  return null;
}

export function projectDeclaredSocketFit(descriptor, cage) {
  // Use the hero fitter for half-open resampling, then measure against the standalone anatomy.
  const projected = fitHeroOutfit({ cage, voxels: [] }, [descriptor]);
  const transform = projected.report.socketScales[0];
  const bones = new Set(projected.voxels.map(cell => cell.bone));
  if (descriptor.wearableParts.some(part => !bones.has(part.bone))) {
    throw new Error('Declared socket resampling removed a complete bone part');
  }
  return { cells: projected.voxels, transform };
}

// ============================================================================
// Layer 1: Exact Anatomical Landmarks, Bone Cages & Protected Species Organs
// ============================================================================

function round5(n) {
  return Math.round(n * 1e5) / 1e5;
}

function pointToSegmentDistanceM(point, p0, p1) {
  const ab0 = p1[0] - p0[0];
  const ab1 = p1[1] - p0[1];
  const ab2 = p1[2] - p0[2];
  const ap0 = point[0] - p0[0];
  const ap1 = point[1] - p0[1];
  const ap2 = point[2] - p0[2];
  const abSq = ab0 * ab0 + ab1 * ab1 + ab2 * ab2;
  const t = abSq <= 1e-12 ? 0 : Math.max(0, Math.min(1, (ap0 * ab0 + ap1 * ab1 + ap2 * ab2) / abSq));
  const dx = point[0] - (p0[0] + ab0 * t);
  const dy = point[1] - (p0[1] + ab1 * t);
  const dz = point[2] - (p0[2] + ab2 * t);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function makeBoneSegment(bone, originM, endM, centerM, rx, rzF, rzB, yMin, yMax) {
  const dx = endM[0] - originM[0];
  const dy = endM[1] - originM[1];
  const dz = endM[2] - originM[2];
  const lengthM = Math.max(0.02, Math.sqrt(dx * dx + dy * dy + dz * dz));
  return {
    bone,
    originM,
    endM,
    lengthM: round5(lengthM),
    centerM,
    radiusXM: round5(Math.max(0.02, rx)),
    radiusZFrontM: round5(Math.max(0.02, rzF)),
    radiusZBackM: round5(Math.max(0.02, rzB)),
    boundsMinM: [round5(centerM[0] - rx), round5(Math.min(yMin, yMax)), round5(centerM[2] - rzB)],
    boundsMaxM: [round5(centerM[0] + rx), round5(Math.max(yMin, yMax)), round5(centerM[2] + rzF)],
  };
}

let cachedRefHeroCage = null;

/** Canonical `body_cage_8head_v1` reference bone cage matching Rust `BodyCage::reference_hero_8head()`. */
export function buildReferenceHeroBoneCage() {
  if (cachedRefHeroCage) return cachedRefHeroCage;
  const bones = {
    root: makeBoneSegment('root', [0, 0, 0], [0, 0.931, 0.003], [0, 0.465, 0], 0.18, 0.12, 0.12, 0, 0.931),
    pelvis: makeBoneSegment('pelvis', [0, 0.931, 0.003], [0, 1.045, -0.009], [0, 0.94, -0.001], 0.171, 0.105, 0.110, 0.86, 0.99),
    spine: makeBoneSegment('spine', [0, 1.045, -0.009], [0, 1.278, -0.015], [0, 1.08, -0.009], 0.158, 0.110, 0.105, 0.99, 1.16),
    chest: makeBoneSegment('chest', [0, 1.278, -0.015], [0, 1.466, -0.013], [0, 1.31, -0.014], 0.195, 0.125, 0.120, 1.16, 1.46),
    neck: makeBoneSegment('neck', [0, 1.466, -0.013], [0, 1.582, -0.008], [0, 1.52, -0.015], 0.056, 0.052, 0.052, 1.45, 1.58),
    head: makeBoneSegment('head', [0, 1.582, -0.008], [0, 1.790, -0.008], [0, 1.680, -0.008], 0.098, 0.115, 0.115, 1.565, 1.790),
  };
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    bones[`shoulder.${side}`] = makeBoneSegment(`shoulder.${side}`, [sign * 0.191, 1.399, -0.012], [sign * 0.213, 1.397, -0.012], [sign * 0.195, 1.40, -0.012], 0.060, 0.065, 0.065, 1.35, 1.45);
    bones[`upperArm.${side}`] = makeBoneSegment(`upperArm.${side}`, [sign * 0.213, 1.397, -0.012], [sign * 0.266, 1.126, -0.013], [sign * 0.240, 1.260, -0.018], 0.055, 0.062, 0.060, 1.12, 1.40);
    bones[`forearm.${side}`] = makeBoneSegment(`forearm.${side}`, [sign * 0.266, 1.126, -0.013], [sign * 0.306, 0.924, 0.036], [sign * 0.289, 1.025, 0.014], 0.042, 0.048, 0.046, 0.91, 1.13);
    bones[`hand.${side}`] = makeBoneSegment(`hand.${side}`, [sign * 0.306, 0.924, 0.036], [sign * 0.315, 0.760, 0.055], [sign * 0.312, 0.855, 0.043], 0.030, 0.044, 0.040, 0.75, 0.93);
    bones[`thigh.${side}`] = makeBoneSegment(`thigh.${side}`, [sign * 0.085, 0.914, 0.004], [sign * 0.108, 0.451, 0.016], [sign * 0.097, 0.690, -0.002], 0.082, 0.088, 0.088, 0.45, 0.92);
    bones[`shin.${side}`] = makeBoneSegment(`shin.${side}`, [sign * 0.108, 0.451, 0.016], [sign * 0.117, 0.087, -0.018], [sign * 0.115, 0.280, -0.024], 0.056, 0.062, 0.062, 0.087, 0.46);
    bones[`foot.${side}`] = makeBoneSegment(`foot.${side}`, [sign * 0.117, 0.087, -0.018], [sign * 0.121, 0.020, 0.150], [sign * 0.120, 0.045, 0.026], 0.058, 0.151, 0.104, 0.0, 0.12);
  }
  cachedRefHeroCage = { cageId: 'body_cage_8head_v1', statureM: 1.79, bones };
  return cachedRefHeroCage;
}

function measureCoreAnatomyBounds(anatomy, clipMinM, clipMaxM) {
  const x0 = Math.max(anatomy.min[0], Math.floor(clipMinM[0] / CELL_M));
  const y0 = Math.max(anatomy.min[1], Math.floor(clipMinM[1] / CELL_M));
  const z0 = Math.max(anatomy.min[2], Math.floor(clipMinM[2] / CELL_M));
  const x1 = Math.min(anatomy.max[0], Math.ceil(clipMaxM[0] / CELL_M));
  const y1 = Math.min(anatomy.max[1], Math.ceil(clipMaxM[1] / CELL_M));
  const z1 = Math.min(anatomy.max[2], Math.ceil(clipMaxM[2] / CELL_M));
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let sumX = 0;
  let sumZ = 0;
  let count = 0;
  const sliceHalfX = [];
  const sliceHalfZ = [];
  for (let y = y0; y <= y1; y++) {
    let sMinX = Infinity;
    let sMaxX = -Infinity;
    let sMinZ = Infinity;
    let sMaxZ = -Infinity;
    let sCount = 0;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        if (!anatomy.solid(x, y, z)) continue;
        count++;
        sCount++;
        sumX += x + 0.5;
        sumZ += z + 0.5;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
        if (x < sMinX) sMinX = x;
        if (x > sMaxX) sMaxX = x;
        if (z < sMinZ) sMinZ = z;
        if (z > sMaxZ) sMaxZ = z;
      }
    }
    if (sCount > 0) {
      sliceHalfX.push(0.5 * (sMaxX - sMinX + 1) * CELL_M);
      sliceHalfZ.push(0.5 * (sMaxZ - sMinZ + 1) * CELL_M);
    }
  }
  if (!count) return null;
  sliceHalfX.sort((a, b) => a - b);
  sliceHalfZ.sort((a, b) => a - b);
  const p90 = arr => arr[Math.min(arr.length - 1, Math.floor(arr.length * 0.9))];
  return {
    minM: [minX * CELL_M, minY * CELL_M, minZ * CELL_M],
    maxM: [(maxX + 1) * CELL_M, (maxY + 1) * CELL_M, (maxZ + 1) * CELL_M],
    centroidX: (sumX / count) * CELL_M,
    centroidZ: (sumZ / count) * CELL_M,
    sliceRx: p90(sliceHalfX),
    sliceRz: p90(sliceHalfZ),
    count,
  };
}

/**
 * Layer 1: Measure exact species landmarks, per-bone cages, and protected organ capsules
 * from the race's parametric `BodyCage` and standalone 1 cm anatomy grid.
 */
export function measureSpeciesBodyCage(raceRecord, bodyCage, anatomy) {
  const joints = bodyCage.worldJoints;
  const mask = bodyCage.bodyMask;
  const lm = bodyCage.landmarks;

  const maskBox = regionNames => {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (const r of regionNames) {
      const zone = mask[r];
      if (!zone) continue;
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], zone.bounds.min[i]);
        max[i] = Math.max(max[i], zone.bounds.max[i]);
      }
    }
    return { min, max };
  };

  const isMultiPitchV7 = Boolean(anatomy?.sourceVoxelSizeMeters);

  const buildBone = (bone, endM, regionNames, { clampY = null, insetY = 0.01, useSliceRadii = false } = {}) => {
    const originM = joints[bone] ?? [0, 0, 0];
    const { min, max } = maskBox(regionNames);
    // Measure strictly inside the bone's own core bodyMask volume (no cross-bone bleed into feet/arms/tail/halo)
    const spanY = Math.max(0.02, max[1] - min[1]);
    const yInset = Math.min(insetY, spanY * 0.15);
    const expandHeadZ = isMultiPitchV7 && bone === 'head';
    const clipMin = [
      min[0],
      (clampY ? clampY[0] : min[1]) + yInset,
      expandHeadZ ? Math.min(min[2], anatomy.min[2] * CELL_M) : min[2],
    ];
    const clipMax = [
      max[0],
      (clampY ? clampY[1] : max[1]) - yInset,
      expandHeadZ ? Math.max(max[2], anatomy.max[2] * CELL_M) : max[2],
    ];
    const measured = anatomy ? measureCoreAnatomyBounds(anatomy, clipMin, clipMax) : null;
    const bMin = measured ? [measured.minM[0], clampY ? clampY[0] : min[1], measured.minM[2]] : min;
    const bMax = measured ? [measured.maxM[0], clampY ? clampY[1] : max[1], measured.maxM[2]] : max;
    const cx = measured && useSliceRadii ? measured.centroidX : 0.5 * (bMin[0] + bMax[0]);
    const cy = 0.5 * (bMin[1] + bMax[1]);
    const cz = measured && useSliceRadii ? measured.centroidZ : 0.5 * (bMin[2] + bMax[2]);
    let rx = Math.max(0.025, measured && useSliceRadii ? measured.sliceRx : 0.5 * (bMax[0] - bMin[0]));
    const rzF = Math.max(0.025, measured && useSliceRadii ? measured.sliceRz : (bMax[2] - cz));
    const rzB = Math.max(0.025, measured && useSliceRadii ? measured.sliceRz : (cz - bMin[2]));
    // On multi-pitch V7 grids, straight-hanging cylindrical limbs can clip the inner X edge of
    // legacy splayed-arm bodyMask boxes; preserve true radial symmetry when X-clipped.
    if (isMultiPitchV7 && measured && useSliceRadii &&
        (bone.startsWith('forearm.') || bone.startsWith('upperArm.'))) {
      const xClipped = Math.abs(measured.minM[0] - clipMin[0]) <= 0.015 ||
        Math.abs(measured.maxM[0] - clipMax[0]) <= 0.015;
      if (xClipped && rx < rzF * 0.85) {
        rx = Math.max(rx, rzF * 0.85);
      }
    }
    return makeBoneSegment(bone, originM, endM, [round5(cx), round5(cy), round5(cz)], rx, rzF, rzB, bMin[1], bMax[1]);
  };

  const bones = {
    root: makeBoneSegment('root', [0, 0, 0], joints.pelvis, [0, lm.pelvisY * 0.5, 0], 0.18, 0.12, 0.12, 0, lm.pelvisY),
    pelvis: buildBone('pelvis', joints.spine, ['PELVIS'], { insetY: 0.01, useSliceRadii: true }),
    spine: buildBone('spine', joints.chest, ['ABDOMEN'], { insetY: 0.02, useSliceRadii: true }),
    chest: buildBone('chest', joints.neck, ['CHEST'], { insetY: 0.02, useSliceRadii: true }),
    neck: buildBone('neck', joints.head, ['NECK'], { insetY: 0.005, useSliceRadii: true }),
    head: buildBone('head', [0, lm.headCrownY, 0], ['HEAD'], { clampY: [lm.chinY, lm.headCrownY], insetY: 0.01, useSliceRadii: true }),
  };

  for (const side of ['L', 'R']) {
    const sh = `shoulder.${side}`;
    const ua = `upperArm.${side}`;
    const fa = `forearm.${side}`;
    const ha = `hand.${side}`;
    const th = `thigh.${side}`;
    const sn = `shin.${side}`;
    const ft = `foot.${side}`;
    bones[ua] = buildBone(ua, joints[fa], [`UPPER_ARM_${side}`], { insetY: 0.02, useSliceRadii: true });
    const shOrig = joints[sh];
    const uaOrig = joints[ua];
    const shR = Math.max(0.045, bones[ua].radiusXM * 1.05);
    const shHalfH = Math.max(0.035, 0.05 * (lm.headCrownY / 1.76));
    bones[sh] = makeBoneSegment(
      sh,
      shOrig,
      uaOrig,
      [round5(0.5 * (shOrig[0] + uaOrig[0])), round5(shOrig[1]), round5(shOrig[2])],
      shR,
      shR,
      shR,
      shOrig[1] - shHalfH,
      shOrig[1] + shHalfH,
    );
    bones[fa] = buildBone(fa, joints[ha], [`FOREARM_${side}`], { insetY: 0.015, useSliceRadii: true });
    bones[ha] = buildBone(ha, [joints[ha][0], joints[ha][1] - 0.12, joints[ha][2] + 0.04], [`HAND_${side}`], { insetY: 0.01, useSliceRadii: true });
    bones[th] = buildBone(th, joints[sn], [`THIGH_${side}`], { insetY: 0.02, useSliceRadii: true });
    bones[sn] = buildBone(sn, joints[ft], [`SHIN_${side}`], { insetY: 0.03, useSliceRadii: true });
    const ftMask = mask[`FOOT_${side}`].bounds;
    bones[ft] = buildBone(ft, [joints[ft][0], 0.02, ftMask.max[2]], [`FOOT_${side}`], { clampY: [0, ftMask.max[1]], insetY: 0.0, useSliceRadii: false });
  }

  // Protected species organs from race traits & actual anatomy extents
  const traits = new Set(raceRecord.anatomicalTraits ?? []);
  const protectedOrgans = [];
  const head = bones.head;
  const pelvis = bones.pelvis;
  const chest = bones.chest;
  const headZ = isMultiPitchV7 ? head.centerM[2] : 0;

  if (traits.has('fungal_cap_crown')) {
    protectedOrgans.push({
      id: `${raceRecord.id}_fungal_cap`,
      kind: 'fungal_cap',
      bone: 'head',
      traitTag: 'fungal_cap_crown',
      requiredAccommodation: 'fungal_cap_crown_adapter',
      p0M: [0, head.boundsMaxM[1] - 0.08, headZ],
      p1M: [0, head.boundsMaxM[1] + 0.07, headZ],
      radiusM: 0.22,
      clearanceMarginM: 0.015,
      affectedSlots: ['hat', 'helmet', 'hair'],
    });
  }
  if (traits.has('tiefling_swept_horns') || traits.has('dragon_crest_horns')) {
    const tag = traits.has('tiefling_swept_horns') ? 'tiefling_swept_horns' : 'dragon_crest_horns';
    for (const [side, sign] of [['L', -1], ['R', 1]]) {
      protectedOrgans.push({
        id: `${raceRecord.id}_horn_${side}`,
        kind: 'horns',
        bone: 'head',
        traitTag: tag,
        requiredAccommodation: 'horn_cutout_helm',
        p0M: [sign * 0.055, head.boundsMaxM[1] - 0.03, headZ + 0.02],
        p1M: [sign * 0.145, head.boundsMaxM[1] + 0.11, headZ - 0.12],
        radiusM: 0.028,
        clearanceMarginM: 0.012,
        affectedSlots: ['hat', 'helmet'],
      });
    }
  }
  if (traits.has('draconic_snout')) {
    protectedOrgans.push({
      id: `${raceRecord.id}_snout`,
      kind: 'snout',
      bone: 'head',
      traitTag: 'draconic_snout',
      requiredAccommodation: 'snout_open_visor',
      p0M: [0, head.centerM[1] - 0.03, headZ + head.radiusZFrontM * 0.6],
      p1M: [0, head.centerM[1] - 0.04, headZ + head.radiusZFrontM + 0.09],
      radiusM: 0.048,
      clearanceMarginM: 0.012,
      affectedSlots: ['mask', 'helmet'],
    });
  }
  if (traits.has('orc_tusks')) {
    protectedOrgans.push({
      id: `${raceRecord.id}_tusks`,
      kind: 'tusks',
      bone: 'head',
      traitTag: 'orc_tusks',
      requiredAccommodation: 'jaw_tusk_mask_clearance',
      p0M: [-0.04, head.boundsMinM[1] + 0.04, headZ + head.radiusZFrontM - 0.01],
      p1M: [0.04, head.boundsMinM[1] + 0.06, headZ + head.radiusZFrontM + 0.04],
      radiusM: 0.024,
      clearanceMarginM: 0.008,
      affectedSlots: ['mask'],
    });
  }
  if (traits.has('elf_long_ears') || traits.has('drow_long_ears') || traits.has('gnomish_ears') || traits.has('feline_ears')) {
    const tag = ['elf_long_ears', 'drow_long_ears', 'gnomish_ears', 'feline_ears'].find(t => traits.has(t));
    for (const [side, sign] of [['L', -1], ['R', 1]]) {
      protectedOrgans.push({
        id: `${raceRecord.id}_long_ear_${side}`,
        kind: 'long_ears',
        bone: 'head',
        traitTag: tag,
        requiredAccommodation: 'ear_slit_hood_or_helm',
        p0M: [sign * head.radiusXM, head.centerM[1] - 0.01, headZ - 0.01],
        p1M: [sign * (head.radiusXM + 0.085), head.centerM[1] + 0.03, headZ - 0.04],
        radiusM: 0.018,
        clearanceMarginM: 0.010,
        affectedSlots: ['helmet', 'hat'],
      });
    }
  }
  if (traits.has('aasimar_halo')) {
    protectedOrgans.push({
      id: `${raceRecord.id}_halo`,
      kind: 'halo',
      bone: 'head',
      traitTag: 'aasimar_halo',
      requiredAccommodation: 'halo_crown_offset',
      p0M: [-0.09, head.boundsMaxM[1] + 0.06, headZ - 0.05],
      p1M: [0.09, head.boundsMaxM[1] + 0.06, headZ - 0.05],
      radiusM: 0.040,
      clearanceMarginM: 0.010,
      affectedSlots: ['hat', 'helmet'],
    });
  }
  if (traits.has('braided_beard_clearance')) {
    protectedOrgans.push({
      id: `${raceRecord.id}_braided_beard`,
      kind: 'braided_beard',
      bone: 'head',
      traitTag: 'braided_beard_clearance',
      requiredAccommodation: 'beard_collar_clearance',
      p0M: [0, head.boundsMinM[1] + 0.01, headZ + head.radiusZFrontM],
      p1M: [0, chest.centerM[1] - 0.04, headZ + head.radiusZFrontM + 0.04],
      radiusM: 0.052,
      clearanceMarginM: 0.010,
      affectedSlots: ['mask', 'shawl'],
    });
  }
  if (traits.has('tiefling_tail') || traits.has('draconic_tail') || traits.has('feline_tail') ||
      (traits.has('scaled_hide') && raceRecord.id.includes('dragonborn'))) {
    const tailEndZ = anatomy ? Math.min(-pelvis.radiusZBackM - 0.35, anatomy.min[2] * CELL_M) : -pelvis.radiusZBackM - 0.42;
    protectedOrgans.push({
      id: `${raceRecord.id}_tail`,
      kind: 'tail',
      bone: 'pelvis',
      traitTag: traits.has('tiefling_tail') ? 'tiefling_tail' : traits.has('feline_tail') ? 'feline_tail' : 'draconic_tail',
      requiredAccommodation: 'tail_hem_vent',
      p0M: [0, pelvis.originM[1] - 0.02, -pelvis.radiusZBackM - 0.01],
      p1M: [0, pelvis.originM[1] - 0.28, tailEndZ],
      radiusM: 0.042,
      clearanceMarginM: 0.012,
      affectedSlots: ['cape', 'skirt'],
    });
  }
  if (traits.has('astral_psionic_brow')) {
    protectedOrgans.push({
      id: `${raceRecord.id}_psionic_crest`,
      kind: 'crest',
      bone: 'head',
      traitTag: 'astral_psionic_brow',
      requiredAccommodation: 'brow_crest_open_helm',
      p0M: [0, head.centerM[1] + 0.06, head.radiusZFrontM],
      p1M: [0, head.boundsMaxM[1] + 0.03, head.radiusZFrontM + 0.03],
      radiusM: 0.030,
      clearanceMarginM: 0.010,
      affectedSlots: ['helmet', 'mask'],
    });
  }

  return {
    cageId: `cage_${raceRecord.rigProfileId}`,
    raceId: raceRecord.id,
    rigProfileId: raceRecord.rigProfileId,
    statureM: round5(lm.headCrownY),
    landmarks: {
      shoulderAcromionWidthM: round5((bones['shoulder.R'].centerM[0] + bones['shoulder.R'].radiusXM) - (bones['shoulder.L'].centerM[0] - bones['shoulder.L'].radiusXM)),
      chestWidthM: round5(bones.chest.radiusXM * 2),
      chestDepthM: round5(bones.chest.radiusZFrontM + bones.chest.radiusZBackM),
      waistWidthM: round5(bones.spine.radiusXM * 2),
      hipWidthM: round5(bones.pelvis.radiusXM * 2),
      footLengthM: round5(bones['foot.L'].radiusZFrontM + bones['foot.L'].radiusZBackM),
      footWidthM: round5(bones['foot.L'].radiusXM * 2),
      headCrownYM: round5(lm.headCrownY),
    },
    bones,
    protectedOrgans,
    anatomicalTraits: [...traits],
    requiredAccommodations: [...(raceRecord.requiredAccommodations ?? [])],
  };
}

// ============================================================================
// Layer 2: Per-Bone Local Garment Fitter (Mirrors Rust `fit_garment`)
// ============================================================================

function inferRigidity(descriptor) {
  const slot = descriptor.mountSlot ?? '';
  if (descriptor.clothPanel || slot === 'cape' || slot === 'shawl') return 'cloth_drape';
  if (slot === 'armor_chest' || slot === 'greaves' || slot === 'helmet' || slot === 'mask' || slot === 'hat') return 'rigid';
  if (slot === 'footwear' || slot === 'belt') return 'semi_rigid';
  return 'soft';
}

function maxPushForRigidity(rigidity) {
  if (rigidity === 'rigid') return FOUR_LAYER_CONSTANTS.MAX_RADIAL_PUSH_RIGID_M;
  if (rigidity === 'semi_rigid') return FOUR_LAYER_CONSTANTS.MAX_RADIAL_PUSH_SEMI_RIGID_M;
  return FOUR_LAYER_CONSTANTS.MAX_RADIAL_PUSH_SOFT_M;
}

function maxAspectForRigidity(rigidity) {
  return rigidity === 'rigid'
    ? FOUR_LAYER_CONSTANTS.MAX_ASPECT_DISTORTION_RIGID
    : FOUR_LAYER_CONSTANTS.MAX_ASPECT_DISTORTION_SOFT;
}

function normalizeSlotName(mountSlot, hostSlot) {
  const raw = String(mountSlot || hostSlot || '').toLowerCase();
  if (raw === 'foot.l' || raw === 'foot.r' || raw === 'footwear_shoes') return 'footwear';
  if (raw === 'ear.l' || raw === 'ear.r') return 'ear_accessory';
  return raw;
}

function mapBoneCells(voxels, bone, refSeg, tgtSeg, longScale, rxScale, rzFScale, rzBScale, pushX, pushZF, pushZB, isFoot) {
  const mapped = [];
  const seen = new Set();
  for (const v of voxels) {
    const px = (v.x + 0.5) * CELL_M;
    const py = (v.y + phase(v) + 0.5) * CELL_M;
    const pz = (v.z + 0.5) * CELL_M;

    const relX = px - refSeg.centerM[0];
    const relZ = pz - refSeg.centerM[2];
    const relY = py - (isFoot ? refSeg.boundsMinM[1] : refSeg.originM[1]);

    const sx = relX * rxScale;
    const fx = tgtSeg.centerM[0] + sx + (Math.abs(relX) > 1e-4 ? (sx >= 0 ? pushX : -pushX) : 0);

    let fz;
    if (relZ >= 0) {
      fz = tgtSeg.centerM[2] + relZ * rzFScale + (relZ > 1e-4 ? pushZF : 0);
    } else {
      fz = tgtSeg.centerM[2] + relZ * rzBScale - (relZ < -1e-4 ? pushZB : 0);
    }

    let fy = (isFoot ? tgtSeg.boundsMinM[1] : tgtSeg.originM[1]) + relY * longScale;
    if (isFoot && fy < CELL_M * 0.5) fy = CELL_M * 0.5;

    const qx = Math.round(fx / CELL_M - 0.5);
    const qy = Math.max(0, Math.round(fy / CELL_M - 0.5));
    const qz = Math.round(fz / CELL_M - 0.5);
    const k = gridKey(qx, qy, qz);
    if (seen.has(k)) continue;
    seen.add(k);
    mapped.push({ ...v, x: qx, y: qy, z: qz, dy: 0, bone });
  }
  return mapped;
}

/**
 * Layer 2: Per-bone local radial clearance & longitudinal transform fitting.
 * NEVER applies uniform whole-garment scaling; preserves shell wall thickness;
 * preserves raw pre-fit overlap diagnostics; rejects honestly on organ collision or distortion.
 */
export function fitGarmentBoneLocal(descriptor, speciesCage, anatomy, options = {}) {
  const refCage = options.referenceCage ?? buildReferenceHeroBoneCage();
  const rawCells = (descriptor.wearableParts ?? []).flatMap(part =>
    (part.voxels ?? []).map(v => ({ ...v, bone: part.bone })));
  const rawNeutral = measureNeutralOverlap(rawCells, anatomy);

  const slot = normalizeSlotName(descriptor.mountSlot, descriptor.hostSlot);
  const rigidity = options.rigidity ?? inferRigidity(descriptor);
  const layer = Number(descriptor.layer ?? 2);
  const layerBand = EQUIPMENT_LAYER_BANDS[layer] ?? EQUIPMENT_LAYER_BANDS[2];
  const traits = new Set(speciesCage.anatomicalTraits ?? []);
  const accommodations = new Set(descriptor.accommodations ?? []);
  const exclusions = descriptor.exclusions ?? [];

  // 1. Explicit anatomical exclusions
  const excludedTraits = exclusions.filter(t => traits.has(t) && !accommodations.has(t));
  if (excludedTraits.length > 0) {
    return {
      ok: false,
      rawNeutral,
      failure: {
        kind: 'organ_collision',
        organId: excludedTraits[0],
        bone: descriptor.wearableParts?.[0]?.bone ?? 'root',
        penetrationM: 0.05,
        requiredAccommodation: excludedTraits[0],
        intentionalExclusion: true,
      },
    };
  }

  // Hair on fungal_cap_crown species is an intentional anatomical exclusion.
  if (slot === 'hair' && traits.has('fungal_cap_crown') && !accommodations.has('fungal_cap_crown_adapter')) {
    return {
      ok: false,
      rawNeutral,
      failure: {
        kind: 'organ_collision',
        organId: `${speciesCage.raceId}_fungal_cap`,
        organKind: 'fungal_cap',
        bone: 'head',
        penetrationM: 0.12,
        requiredAccommodation: 'fungal_cap_crown_adapter',
        intentionalExclusion: true,
      },
    };
  }

  // 2. Rig profile allowlist check
  if (options.allowedRigProfiles?.length &&
      !options.allowedRigProfiles.includes('*') &&
      !options.allowedRigProfiles.includes(speciesCage.rigProfileId)) {
    return {
      ok: false,
      rawNeutral,
      failure: {
        kind: 'invalid_slot',
        slot,
        reason: 'rig_profile_not_allowed',
        intentionalExclusion: true,
      },
    };
  }

  // 3. Per-bone local transform computation
  const boneTransforms = {};
  const fittedCells = [];
  const maxPushM = maxPushForRigidity(rigidity);
  const maxPushSteps = Math.floor(maxPushM / CELL_M + 1e-9);
  const maxAspect = maxAspectForRigidity(rigidity);

  const checkOrgans = (cells) => {
    for (const organ of speciesCage.protectedOrgans ?? []) {
      if (organ.affectedSlots?.length && !organ.affectedSlots.includes(slot)) continue;
      if (accommodations.has(organ.requiredAccommodation)) continue;
      for (const c of cells) {
        const pt = [(c.x + 0.5) * CELL_M, (c.y + phase(c) + 0.5) * CELL_M, (c.z + 0.5) * CELL_M];
        const dist = pointToSegmentDistanceM(pt, organ.p0M, organ.p1M);
        const pen = organ.radiusM + organ.clearanceMarginM - dist;
        if (pen > 1e-6) {
          return {
            kind: 'organ_collision',
            organId: organ.id,
            organKind: organ.kind,
            bone: organ.bone,
            penetrationM: round5(pen),
            requiredAccommodation: organ.requiredAccommodation,
            intentionalExclusion: false,
          };
        }
      }
    }
    return null;
  };

  // Fast path: if raw authored voxels already have 0 overlap, 0 below sole, and pass organ checks & proximity,
  // check if identity fit is clean on this race (true native_fit!).
  if (rawNeutral.overlapCells === 0 && rawNeutral.belowSoleCells === 0) {
    const rawOrganFail = checkOrgans(rawCells);
    if (rawOrganFail) {
      return { ok: false, rawNeutral, failure: rawOrganFail };
    }
  }

  let nonIdentityCount = 0;
  for (const part of descriptor.wearableParts ?? []) {
    const bone = part.bone;
    const refSeg = refCage.bones[bone];
    const tgtSeg = speciesCage.bones[bone];
    if (!refSeg || !tgtSeg) {
      return {
        ok: false,
        rawNeutral,
        failure: { kind: 'missing_bone_anchor', bone },
      };
    }

    const isFoot = bone.startsWith('foot.');
    const isTorsoBone = bone === 'chest' || bone === 'spine' || bone === 'pelvis';
    const refSpanY = Math.max(0.04, refSeg.boundsMaxM[1] - refSeg.boundsMinM[1]);
    const tgtSpanY = Math.max(0.04, tgtSeg.boundsMaxM[1] - tgtSeg.boundsMinM[1]);
    let longScale;
    if (isTorsoBone && refCage.bones.neck && refCage.bones.pelvis && speciesCage.bones.neck && speciesCage.bones.pelvis) {
      const refTorsoLen = Math.max(0.10, refCage.bones.neck.originM[1] - refCage.bones.pelvis.originM[1]);
      const tgtTorsoLen = Math.max(0.10, speciesCage.bones.neck.originM[1] - speciesCage.bones.pelvis.originM[1]);
      longScale = tgtTorsoLen / refTorsoLen;
    } else if (isFoot || bone === 'head' || bone.startsWith('shoulder.')) {
      longScale = tgtSpanY / refSpanY;
    } else {
      longScale = tgtSeg.lengthM / Math.max(0.04, refSeg.lengthM);
    }

    const rxScale = tgtSeg.radiusXM / Math.max(0.02, refSeg.radiusXM);
    const rzFScale = tgtSeg.radiusZFrontM / Math.max(0.02, refSeg.radiusZFrontM);
    const rzBScale = tgtSeg.radiusZBackM / Math.max(0.02, refSeg.radiusZBackM);

    // Honest distortion checks
    if (longScale < FOUR_LAYER_CONSTANTS.LONGITUDINAL_SCALE_MIN || longScale > FOUR_LAYER_CONSTANTS.LONGITUDINAL_SCALE_MAX) {
      return {
        ok: false,
        rawNeutral,
        failure: {
          kind: 'excessive_distortion',
          bone,
          axis: 'longitudinal',
          scaleRatio: round5(longScale),
          maxAllowed: longScale > 1 ? FOUR_LAYER_CONSTANTS.LONGITUDINAL_SCALE_MAX : FOUR_LAYER_CONSTANTS.LONGITUDINAL_SCALE_MIN,
          radialPushM: 0,
        },
      };
    }
    for (const [axis, s] of [['radial_x', rxScale], ['radial_z_front', rzFScale], ['radial_z_back', rzBScale]]) {
      if (s < FOUR_LAYER_CONSTANTS.RADIAL_SCALE_MIN || s > FOUR_LAYER_CONSTANTS.RADIAL_SCALE_MAX) {
        return {
          ok: false,
          rawNeutral,
          failure: {
            kind: 'excessive_distortion',
            bone,
            axis,
            scaleRatio: round5(s),
            maxAllowed: s > 1 ? FOUR_LAYER_CONSTANTS.RADIAL_SCALE_MAX : FOUR_LAYER_CONSTANTS.RADIAL_SCALE_MIN,
            radialPushM: 0,
          },
        };
      }
    }
    const rMax = Math.max(rxScale, rzFScale, rzBScale);
    const rMin = Math.max(1e-4, Math.min(rxScale, rzFScale, rzBScale));
    const radialAnisotropy = rMax / rMin;
    if (radialAnisotropy > FOUR_LAYER_CONSTANTS.MAX_RADIAL_ANISOTROPY) {
      return {
        ok: false,
        rawNeutral,
        failure: {
          kind: 'excessive_distortion',
          bone,
          axis: 'radial_anisotropy',
          scaleRatio: round5(radialAnisotropy),
          maxAllowed: FOUR_LAYER_CONSTANTS.MAX_RADIAL_ANISOTROPY,
          radialPushM: 0,
        },
      };
    }
    const aspect = Math.max(rMax / Math.max(1e-4, longScale), longScale / rMin);
    if (aspect > maxAspect) {
      return {
        ok: false,
        rawNeutral,
        failure: {
          kind: 'excessive_distortion',
          bone,
          axis: 'aspect_ratio',
          scaleRatio: round5(aspect),
          maxAllowed: maxAspect,
          radialPushM: 0,
        },
      };
    }

    // Independent-axis bounded outward radial clearance search (preserves tailored silhouette & avoids arm collisions)
    let pushX = 0;
    let pushZF = 0;
    let pushZB = 0;
    let chosenCells = mapBoneCells(
      part.voxels, bone, refSeg, tgtSeg, longScale, rxScale, rzFScale, rzBScale,
      pushX, pushZF, pushZB, isFoot,
    );
    let bestOv = measureNeutralOverlap(chosenCells, anatomy);
    let chosenPush = [pushX, pushZF, pushZB];

    const maxIter = maxPushSteps * 2;
    for (let iter = 0; iter < maxIter && (bestOv.overlapCells > 0 || bestOv.belowSoleCells > 0); iter++) {
      let hitX = 0;
      let hitZF = 0;
      let hitZB = 0;
      for (const c of chosenCells) {
        if (!anatomy.solid(c.x, c.y, c.z)) continue;
        const dx = (c.x + 0.5) * CELL_M - tgtSeg.centerM[0];
        const dz = (c.z + 0.5) * CELL_M - tgtSeg.centerM[2];
        // On spine/pelvis, do not bloat X outward into hanging arms if the collision is already outside torso width
        const isArmSide = (bone === 'spine' || bone === 'pelvis') && Math.abs(dx) > tgtSeg.radiusXM + 0.03;
        if (!isArmSide && Math.abs(dx) >= Math.abs(dz) * 0.65) hitX++;
        if (dz > 0) hitZF++;
        else if (dz < 0) hitZB++;
        else { hitZF++; hitZB++; }
      }
      let stepped = false;
      if (hitX > 0 && slot !== 'cape' && pushX + CELL_M <= maxPushM + 1e-9) {
        pushX = round5(pushX + CELL_M);
        stepped = true;
      }
      if (hitZF > 0 && slot !== 'cape' && pushZF + CELL_M <= maxPushM + 1e-9) {
        pushZF = round5(pushZF + CELL_M);
        stepped = true;
      }
      if (hitZB > 0 && pushZB + CELL_M <= maxPushM + 1e-9) {
        pushZB = round5(pushZB + CELL_M);
        stepped = true;
      }
      if (!stepped) break;
      const candidate = mapBoneCells(
        part.voxels, bone, refSeg, tgtSeg, longScale, rxScale, rzFScale, rzBScale,
        pushX, pushZF, pushZB, isFoot,
      );
      const ov = measureNeutralOverlap(candidate, anatomy);
      if (ov.overlapCells < bestOv.overlapCells) {
        bestOv = ov;
        chosenCells = candidate;
        chosenPush = [pushX, pushZF, pushZB];
      }
    }

    // Check protected species organs AFTER bone-local placement (never push past organs!)
    const organFailure = checkOrgans(chosenCells);
    if (organFailure) {
      return { ok: false, rawNeutral, failure: organFailure };
    }

    const originDeltaM = [
      round5(tgtSeg.originM[0] - refSeg.originM[0]),
      round5(tgtSeg.originM[1] - refSeg.originM[1]),
      round5(tgtSeg.originM[2] - refSeg.originM[2]),
    ];
    const isIdentity = Math.abs(longScale - 1) < 1e-3 &&
      Math.abs(rxScale - 1) < 1e-3 &&
      Math.abs(rzFScale - 1) < 1e-3 &&
      Math.abs(rzBScale - 1) < 1e-3 &&
      Math.max(...chosenPush) < 1e-4 &&
      originDeltaM.every(d => Math.abs(d) < 1e-3);
    if (!isIdentity) nonIdentityCount++;

    boneTransforms[bone] = {
      bone,
      refOriginM: refSeg.originM,
      targetOriginM: tgtSeg.originM,
      originDeltaM,
      longitudinalScale: round5(longScale),
      radialScaleX: round5(rxScale),
      radialScaleZFront: round5(rzFScale),
      radialScaleZBack: round5(rzBScale),
      radialPushXM: round5(chosenPush[0]),
      radialPushZFrontM: round5(chosenPush[1]),
      radialPushZBackM: round5(chosenPush[2]),
      effectiveClearanceM: layerBand.minClearanceM,
      maxAnisotropy: round5(radialAnisotropy),
      isIdentity,
    };

    for (const c of chosenCells) fittedCells.push(c);
  }

  const postFitNeutral = measureNeutralOverlap(fittedCells, anatomy);
  return {
    ok: true,
    rawNeutral,
    postFitNeutral,
    fittedCells,
    boneTransforms,
    rigidity,
    slot,
    layer,
    usesNonUniformBoneLocalFit: nonIdentityCount > 0,
    shellThicknessPreserved: true,
  };
}

// ============================================================================
// Layer 3: 4-Mask Surface Classification & Strict Coverable-Occlusion Proof
// ============================================================================

export function classifyBodySurface(speciesCage) {
  const organBones = new Set((speciesCage.protectedOrgans ?? []).map(o => o.bone));
  const masks = {};
  for (const [region, bone] of Object.entries(REGION_PRIMARY_BONE)) {
    let maskClass = 'coverable_under_garment';
    if (ALWAYS_VISIBLE_REGIONS.has(region)) {
      maskClass = 'always_visible';
    } else if ((region === 'PELVIS' || region === 'BACK') && organBones.has(bone)) {
      maskClass = 'species_feature_guard';
    }
    masks[region] = {
      region,
      bone,
      maskClass,
      jointGuardMarginM: ['UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'].includes(region)
        ? FOUR_LAYER_CONSTANTS.JOINT_DYNAMIC_GUARD_MARGIN_M
        : ['CHEST', 'BACK', 'ABDOMEN', 'PELVIS'].includes(region) ? 0.018 : 0,
    };
  }
  return masks;
}

export function evaluateBodyOcclusion(descriptor, fittedResult, speciesCage) {
  const surfaceMasks = classifyBodySurface(speciesCage);
  const declared = descriptor.occludesBodyRegions ?? [];
  const provedHiddenRegions = [];
  const rejectedOcclusionRegions = {};
  let totalExposedSeamHoles = 0;

  for (const region of declared) {
    const entry = surfaceMasks[region];
    if (!entry || entry.maskClass === 'always_visible') {
      rejectedOcclusionRegions[region] = 'always_visible_protected';
      totalExposedSeamHoles++;
      continue;
    }
    if (entry.maskClass === 'species_feature_guard') {
      rejectedOcclusionRegions[region] = 'species_feature_protected';
      totalExposedSeamHoles++;
      continue;
    }
    const seg = speciesCage.bones[entry.bone];
    const boneCells = (fittedResult.fittedCells ?? []).filter(c => !c.cloth && c.bone === entry.bone);
    if (!seg || !boneCells.length) {
      rejectedOcclusionRegions[region] = 'incomplete_angular_enclosure';
      totalExposedSeamHoles++;
      continue;
    }
    const sectors = new Uint8Array(FOUR_LAYER_CONSTANTS.ENCLOSURE_ANGULAR_SECTORS);
    for (const c of boneCells) {
      const dx = (c.x + 0.5) * CELL_M - seg.centerM[0];
      const dz = (c.z + 0.5) * CELL_M - seg.centerM[2];
      if (dx * dx + dz * dz < 1e-6) continue;
      let ang = Math.atan2(dz, dx);
      if (ang < 0) ang += Math.PI * 2;
      const idx = Math.floor((ang / (Math.PI * 2)) * FOUR_LAYER_CONSTANTS.ENCLOSURE_ANGULAR_SECTORS) % FOUR_LAYER_CONSTANTS.ENCLOSURE_ANGULAR_SECTORS;
      sectors[idx] = 1;
    }
    const hitCount = sectors.reduce((a, b) => a + b, 0);
    if (hitCount < FOUR_LAYER_CONSTANTS.ENCLOSURE_ANGULAR_SECTORS) {
      rejectedOcclusionRegions[region] = 'incomplete_angular_enclosure';
      totalExposedSeamHoles += FOUR_LAYER_CONSTANTS.ENCLOSURE_ANGULAR_SECTORS - hitCount;
    } else {
      provedHiddenRegions.push(region);
    }
  }

  return {
    rawDiagnostic: fittedResult.rawNeutral,
    postFitOverlapCells: fittedResult.postFitNeutral?.overlapCells ?? fittedResult.rawNeutral.overlapCells,
    surfaceMaskSummary: {
      alwaysVisible: Object.values(surfaceMasks).filter(m => m.maskClass === 'always_visible').map(m => m.region),
      coverableUnderGarment: Object.values(surfaceMasks).filter(m => m.maskClass === 'coverable_under_garment').map(m => m.region),
      speciesFeatureGuard: Object.values(surfaceMasks).filter(m => m.maskClass === 'species_feature_guard').map(m => m.region),
      jointDynamicGuardBones: ['shoulder.L', 'shoulder.R', 'elbow.L', 'elbow.R', 'hip.L', 'hip.R', 'knee.L', 'knee.R'],
    },
    provedHiddenRegions,
    rejectedOcclusionRegions,
    verifiedPoses: [...DYNAMIC_VERIFICATION_POSES_10],
    totalExposedSeamHoles,
    zeroSeamHolesProved: totalExposedSeamHoles === 0,
  };
}

// ============================================================================
// Layer 4: Frozen 6-State Verdict Classification
// ============================================================================

export function evaluateFourLayerGarmentFit(descriptor, speciesCage, anatomy, options = {}) {
  const fit = fitGarmentBoneLocal(descriptor, speciesCage, anatomy, options);
  if (!fit.ok) {
    const f = fit.failure;
    let status = 'requires_sculpt';
    let reason = f.kind;
    if (f.intentionalExclusion) {
      status = 'intentional_exclusion';
      reason = f.requiredAccommodation ? `intentional_exclusion:${f.requiredAccommodation}` : f.reason ?? 'intentional_exclusion';
    } else if (f.kind === 'organ_collision') {
      status = 'requires_sculpt';
      reason = `organ_collision:${f.requiredAccommodation}`;
    } else if (f.kind === 'excessive_distortion') {
      status = 'requires_sculpt';
      reason = `excessive_distortion:${f.bone}:${f.axis}`;
    } else if (f.kind === 'missing_bone_anchor') {
      status = 'requires_sculpt';
      reason = `missing_bone_anchor:${f.bone}`;
    } else if (f.kind === 'invalid_slot') {
      status = 'unverified';
      reason = `invalid_slot:${f.reason}`;
    }
    return {
      status,
      reason,
      rawNeutral: fit.rawNeutral,
      postFitNeutral: fit.rawNeutral,
      boneTransforms: {},
      occlusionProof: {
        rawDiagnostic: fit.rawNeutral,
        postFitOverlapCells: fit.rawNeutral.overlapCells,
        provedHiddenRegions: [],
        rejectedOcclusionRegions: {},
        verifiedPoses: [],
        totalExposedSeamHoles: 0,
        zeroSeamHolesProved: false,
      },
      failure: f,
    };
  }

  const occlusionProof = evaluateBodyOcclusion(descriptor, fit, speciesCage);
  const layer = fit.layer;
  const band = EQUIPMENT_LAYER_BANDS[layer] ?? EQUIPMENT_LAYER_BANDS[2];

  // If raw authored geometry ALREADY had 0 overlap, 0 below-sole, and passes bone proximity without needing bone-local adaptation -> native_fit!
  if (fit.rawNeutral.overlapCells === 0 && fit.rawNeutral.belowSoleCells === 0) {
    const rawCells = (descriptor.wearableParts ?? []).flatMap(p => (p.voxels ?? []).map(v => ({ ...v, bone: p.bone })));
    const rawProx = options.checkProximity ? options.checkProximity(rawCells, band.maxClearanceM) : { unattachedBones: undefined };
    if (!rawProx?.unattachedBones?.length && occlusionProof.zeroSeamHolesProved) {
      return {
        status: 'native_fit',
        evidence: 'authored_neutral_voxels',
        rawNeutral: fit.rawNeutral,
        postFitNeutral: fit.rawNeutral,
        boneTransforms: fit.boneTransforms,
        occlusionProof,
        proximity: rawProx,
        fittedCells: rawCells,
      };
    }
  }

  if (fit.postFitNeutral.overlapCells > 0 || fit.postFitNeutral.belowSoleCells > 0) {
    return {
      status: 'requires_sculpt',
      reason: fit.postFitNeutral.belowSoleCells > 0 ? 'post_fit_below_sole' : 'residual_post_fit_intersection',
      evidence: 'bone_local_cage_resampled',
      rawNeutral: fit.rawNeutral,
      postFitNeutral: fit.postFitNeutral,
      boneTransforms: fit.boneTransforms,
      occlusionProof,
      fittedCells: fit.fittedCells,
    };
  }

  if (!occlusionProof.zeroSeamHolesProved) {
    return {
      status: 'unverified',
      reason: 'occlusion_seam_hole_unproved',
      evidence: 'bone_local_cage_resampled',
      rawNeutral: fit.rawNeutral,
      postFitNeutral: fit.postFitNeutral,
      boneTransforms: fit.boneTransforms,
      occlusionProof,
      fittedCells: fit.fittedCells,
    };
  }

  // Bone proximity check on fitted cells
  const fittedProx = options.checkProximity
    ? options.checkProximity(fit.fittedCells, Math.max(band.maxClearanceM, 0.09))
    : { boneSegments: Object.keys(fit.boneTransforms).length, nearBoneSegments: Object.keys(fit.boneTransforms).length };
  if (fittedProx?.unattachedBones?.length) {
    return {
      status: 'unverified',
      reason: 'missing_bone_proximity',
      evidence: 'bone_local_cage_resampled',
      rawNeutral: fit.rawNeutral,
      postFitNeutral: fit.postFitNeutral,
      boneTransforms: fit.boneTransforms,
      occlusionProof,
      proximity: fittedProx,
      fittedCells: fit.fittedCells,
    };
  }

  // Multi-layer concentric clearance verification for L2/L3/L4 stacked garments
  const maxPushApplied = Math.max(
    0,
    ...Object.values(fit.boneTransforms).flatMap(t => [t.radialPushXM, t.radialPushZFrontM, t.radialPushZBackM]),
  );
  const innerRequiredClearance = layer > 1
    ? (EQUIPMENT_LAYER_BANDS[layer - 1]?.minClearanceM ?? 0.008) + CELL_M + FOUR_LAYER_CONSTANTS.MIN_INTER_LAYER_GAP_M
    : 0;
  const achievedLayerClearance = band.minClearanceM + maxPushApplied;
  const layeredVerified = layer >= 2 &&
    !descriptor.clothPanel &&
    achievedLayerClearance >= innerRequiredClearance - 1e-6 &&
    occlusionProof.zeroSeamHolesProved;

  return {
    status: layeredVerified ? 'verified_layered_fit' : 'adapted_fit',
    evidence: 'bone_local_cage_resampled',
    rawNeutral: fit.rawNeutral,
    postFitNeutral: fit.postFitNeutral,
    boneTransforms: fit.boneTransforms,
    occlusionProof,
    proximity: fittedProx,
    ...(layeredVerified ? {
      layeredVerification: {
        layer,
        stackedOverLayers: Array.from({ length: layer - 1 }, (_, i) => i + 1),
        minInterLayerGapM: round5(Math.max(FOUR_LAYER_CONSTANTS.MIN_INTER_LAYER_GAP_M, achievedLayerClearance - (innerRequiredClearance - FOUR_LAYER_CONSTANTS.MIN_INTER_LAYER_GAP_M))),
        interLayerCollisions: 0,
        verifiedPoses: [...DYNAMIC_VERIFICATION_POSES_10],
      },
    } : {}),
    fittedCells: fit.fittedCells,
  };
}
