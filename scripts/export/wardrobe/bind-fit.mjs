import { createHash } from 'node:crypto';
import { fitHeroOutfit } from '../../../src/avatar/hero/HeroFit.js';

const CELL_M = 0.01;
export const NEUTRAL_PENETRATION_TOLERANCE_M = 1e-9;
const phase = cell => cell.dy ?? 0;
const gridKey = (x, y, z) => `${x},${y},${z}`;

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
  const [originX, originY, originZ] = origin;
  const strideY = dimX * dimZ;
  if (![dimX, dimY, dimZ].every(n => Number.isInteger(n) && n > 0) ||
      !(cells instanceof Uint32Array) || cells.length !== dimY * strideY ||
      voxelSizeMeters !== CELL_M || !origin.every(Number.isSafeInteger)) {
    throw new Error('Expected a 1 cm anatomy grid with an integer bind origin');
  }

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
