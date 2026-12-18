/**
 * @file scripts/export/lib/cavity-survey.mjs
 * 3D 6-connected flood-fill cavity surveyor, per-pool first-leak detector,
 * monotonic volume-curve integrator, and non-color semantic liquid evidence
 * classifier (Blueprint §3.5 Seat 402B).
 */

const WATER_DENSITY_KG_PER_M3 = 1000;
const DIRS_6 = Object.freeze([
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
]);

export const PROVEN_LIQUID_MATERIALS = Object.freeze(
  new Set([
    'water',
    'river_water',
    'pool_water',
    'oil',
    'crude_oil',
    'lamp_oil',
    'brine',
    'lava',
    'slurry',
  ])
);

export const NON_LIQUID_BLUE_MATERIALS = Object.freeze(
  new Set([
    'blue_glass',
    'stained_glass',
    'cobalt_glass',
    'sapphire',
    'lapis',
    'blue_tile',
    'painted_blue_wood',
    'azure_cloth',
  ])
);

export function voxelKey(x, y, z) {
  return `${x},${y},${z}`;
}

export function parseVoxelKey(key) {
  const [x, y, z] = key.split(',').map(Number);
  return [x, y, z];
}

/**
 * Builds a deterministic 3D voxel grid for cavity flood-fill surveying.
 *
 * @param {[number, number, number]} dims Grid dimensions `[nx, ny, nz]`.
 * @param {number} voxelSizeM Edge length of one voxel in meters.
 * @param {Array<[number, number, number]>} solidVoxels Solid shell/wall voxel coords.
 * @param {object} [ports] Optional `{ closeable: Array<[x,y,z]>, overflow: Array<[x,y,z]> }`.
 */
export function buildVoxelGrid(dims, voxelSizeM = 0.25, solidVoxels = [], ports = {}) {
  const [nx, ny, nz] = dims;
  const solidSet = new Set();
  for (const [x, y, z] of solidVoxels) {
    solidSet.add(voxelKey(x, y, z));
  }
  const closeableSet = new Set();
  for (const [x, y, z] of ports.closeable || []) {
    closeableSet.add(voxelKey(x, y, z));
  }
  const overflowSet = new Set();
  for (const [x, y, z] of ports.overflow || []) {
    overflowSet.add(voxelKey(x, y, z));
  }
  return {
    dims: [nx, ny, nz],
    voxelSizeM,
    solidSet,
    closeableSet,
    overflowSet,
  };
}

/**
 * Helper to generate an axis-aligned rectangular basin shell with optional
 * openings (floor breaches, wall breaches, corner gaps, drain valves, culverts).
 */
export function buildBoxBasinGrid({
  dims = [10, 8, 10],
  voxelSizeM = 0.25,
  boxMin = [1, 1, 1],
  boxMax = [8, 5, 8],
  removeVoxels = [],
  closeablePorts = [],
  overflowPorts = [],
  extraSolids = [],
} = {}) {
  const removeSet = new Set(removeVoxels.map(([x, y, z]) => voxelKey(x, y, z)));
  const solids = [];

  for (let x = boxMin[0]; x <= boxMax[0]; x += 1) {
    for (let y = boxMin[1]; y <= boxMax[1]; y += 1) {
      for (let z = boxMin[2]; z <= boxMax[2]; z += 1) {
        const isBottom = y === boxMin[1];
        const isWall =
          x === boxMin[0] || x === boxMax[0] || z === boxMin[2] || z === boxMax[2];
        if (!isBottom && !isWall) continue;
        const k = voxelKey(x, y, z);
        if (removeSet.has(k)) continue;
        solids.push([x, y, z]);
      }
    }
  }
  for (const v of extraSolids) {
    const k = voxelKey(v[0], v[1], v[2]);
    if (!removeSet.has(k)) solids.push(v);
  }

  return buildVoxelGrid(dims, voxelSizeM, solids, {
    closeable: closeablePorts,
    overflow: overflowPorts,
  });
}

function inBounds(x, y, z, [nx, ny, nz]) {
  return x >= 0 && x < nx && y >= 0 && y < ny && z >= 0 && z < nz;
}

function isBoundary(x, y, z, [nx, ny, nz]) {
  return x === 0 || x === nx - 1 || y === 0 || y === ny - 1 || z === 0 || z === nz - 1;
}

/**
 * Performs true 3D 6-connected flood-fill from `interiorSeed` across ascending
 * liquid levels up to `rimY`. Detects bottom breaches, side wall breaches,
 * corner gaps, and open drain valves (never relying on 2D horizontal rings).
 */
export function surveyCavity3D(grid, interiorSeed, options = {}) {
  const [nx, ny, nz] = grid.dims;
  const [sx, sy, sz] = interiorSeed;
  const rimY = Number.isInteger(options.rimY) ? options.rimY : ny - 2;
  const sealCloseablePorts = options.sealCloseablePorts !== false;
  const densityKgM3 = Number.isFinite(options.densityKgM3)
    ? options.densityKgM3
    : WATER_DENSITY_KG_PER_M3;
  const voxelVolM3 = grid.voxelSizeM ** 3;

  const isBlocked = (x, y, z) => {
    const k = voxelKey(x, y, z);
    if (grid.solidSet.has(k)) return true;
    if (sealCloseablePorts && grid.closeableSet.has(k)) return true;
    return false;
  };

  if (!inBounds(sx, sy, sz, grid.dims) || isBlocked(sx, sy, sz)) {
    return {
      closedShell: false,
      firstLeakPoint: [sx, sy, sz],
      firstLeakReason: 'invalid_interior_seed',
      firstLeakY: sy,
      rimY,
      maxCapacityLiters: 0,
      maxCapacityMg: 0,
      volumeCurve: [],
      reachedVoxels: 0,
    };
  }

  const volumeCurve = [];
  let firstLeakPoint = null;
  let firstLeakReason = null;
  let firstLeakY = null;
  let maxSafeVoxels = 0;

  for (let levelY = sy; levelY <= rimY; levelY += 1) {
    const visited = new Set();
    const queue = [[sx, sy, sz]];
    visited.add(voxelKey(sx, sy, sz));

    let leakedAtLevel = null;
    let leakReasonAtLevel = null;

    let head = 0;
    while (head < queue.length) {
      const [x, y, z] = queue[head];
      head += 1;
      const k = voxelKey(x, y, z);

      // Overflow ports explicitly terminate spill at their elevation without counting as shell breach.
      if (grid.overflowSet.has(k)) {
        continue;
      }

      // Reaching grid exterior below or at current liquid level proves an open leak path.
      if (isBoundary(x, y, z, grid.dims)) {
        leakedAtLevel = [x, y, z];
        if (y < sy || y === 0) {
          leakReasonAtLevel = 'bottom_breach';
        } else if (!sealCloseablePorts && grid.closeableSet.has(k)) {
          leakReasonAtLevel = 'open_drain_valve';
        } else {
          leakReasonAtLevel = 'wall_or_corner_breach';
        }
        break;
      }

      for (const [dx, dy, dz] of DIRS_6) {
        const nx2 = x + dx;
        const ny2 = y + dy;
        const nz2 = z + dz;
        if (!inBounds(nx2, ny2, nz2, grid.dims)) continue;
        if (ny2 > levelY) continue;
        if (isBlocked(nx2, ny2, nz2)) continue;
        const nk = voxelKey(nx2, ny2, nz2);
        if (visited.has(nk)) continue;
        visited.add(nk);
        queue.push([nx2, ny2, nz2]);
      }
    }

    if (leakedAtLevel) {
      if (!firstLeakPoint) {
        firstLeakPoint = leakedAtLevel;
        firstLeakReason = leakReasonAtLevel;
        firstLeakY = levelY;
      }
      break;
    }

    maxSafeVoxels = visited.size;
    const volumeM3 = Number((maxSafeVoxels * voxelVolM3).toFixed(6));
    const capacityLiters = Number((volumeM3 * 1000).toFixed(3));
    const capacityMg = Math.round(volumeM3 * densityKgM3 * 1_000_000);
    volumeCurve.push({
      levelY,
      heightM: Number(((levelY - sy + 1) * grid.voxelSizeM).toFixed(4)),
      voxelCount: maxSafeVoxels,
      volumeM3,
      capacityLiters,
      capacityMg,
    });
  }

  const closedShell = firstLeakPoint === null && maxSafeVoxels > 0;
  const lastCurve = volumeCurve.length > 0 ? volumeCurve[volumeCurve.length - 1] : null;

  return {
    closedShell,
    firstLeakPoint,
    firstLeakReason,
    firstLeakY,
    rimY,
    maxCapacityLiters: lastCurve ? lastCurve.capacityLiters : 0,
    maxCapacityMg: lastCurve ? lastCurve.capacityMg : 0,
    volumeCurve,
    reachedVoxels: maxSafeVoxels,
  };
}

/**
 * Checks connectivity across multiple named pool seeds in the same 3D grid
 * (e.g., linked basins connected via a submerged culvert) and returns per-pool
 * survey metrics plus shared connected component IDs.
 */
export function surveyMultiPoolCavity(grid, poolSpecs, options = {}) {
  const results = [];
  const seedKeyToPool = new Map();
  for (const spec of poolSpecs) {
    seedKeyToPool.set(voxelKey(...spec.interiorSeed), spec.id);
  }

  for (const spec of poolSpecs) {
    const survey = surveyCavity3D(grid, spec.interiorSeed, {
      ...options,
      rimY: Number.isInteger(spec.rimY) ? spec.rimY : options.rimY,
    });

    // Check which other pool seeds are 3D 6-connected at or below this pool's rimY.
    const connectedPoolIds = [];
    const visited = new Set([voxelKey(...spec.interiorSeed)]);
    const queue = [spec.interiorSeed];
    const maxY = Number.isInteger(spec.rimY) ? spec.rimY : grid.dims[1] - 2;
    const sealCloseable = options.sealCloseablePorts !== false;

    let head = 0;
    while (head < queue.length) {
      const [x, y, z] = queue[head];
      head += 1;
      const k = voxelKey(x, y, z);
      const otherId = seedKeyToPool.get(k);
      if (otherId && otherId !== spec.id && !connectedPoolIds.includes(otherId)) {
        connectedPoolIds.push(otherId);
      }
      if (isBoundary(x, y, z, grid.dims)) continue;
      for (const [dx, dy, dz] of DIRS_6) {
        const nx2 = x + dx;
        const ny2 = y + dy;
        const nz2 = z + dz;
        if (!inBounds(nx2, ny2, nz2, grid.dims) || ny2 > maxY) continue;
        const nk = voxelKey(nx2, ny2, nz2);
        if (grid.solidSet.has(nk)) continue;
        if (sealCloseable && grid.closeableSet.has(nk)) continue;
        if (visited.has(nk)) continue;
        visited.add(nk);
        queue.push([nx2, ny2, nz2]);
      }
    }

    results.push({
      poolId: spec.id,
      interiorSeed: spec.interiorSeed,
      connectedPoolIds: connectedPoolIds.sort(),
      ...survey,
    });
  }

  return results;
}

/**
 * Classifies whether a part has proven static liquid evidence.
 * NEVER deletes or classifies as liquid purely based on blue/cyan color!
 */
export function classifyLiquidEvidence(part) {
  if (!part || typeof part !== 'object') {
    return { provenLiquid: false, ambiguous: false, liquidKind: null, evidence: [] };
  }

  const material = String(part.material || '').trim().toLowerCase();
  const layer = String(part.legacyLayer || part.layer || '').trim().toLowerCase();
  const evidence = [];

  if (NON_LIQUID_BLUE_MATERIALS.has(material)) {
    return {
      provenLiquid: false,
      ambiguous: false,
      liquidKind: null,
      evidence: [`non_liquid_material:${material}`],
    };
  }

  if (PROVEN_LIQUID_MATERIALS.has(material)) {
    evidence.push(`semantic_material:${material}`);
  }
  if (layer === 'water_layout' || layer === 'water_feature' || layer === 'legacy_static_liquid') {
    evidence.push(`legacy_layer:${layer}`);
  }
  if (part.annotatedLiquid === true) {
    evidence.push('manual_annotation:liquid');
  }

  if (evidence.length > 0) {
    const liquidKind = material.includes('oil')
      ? 'oil'
      : material.includes('brine')
        ? 'brine'
        : material.includes('lava')
          ? 'lava'
          : 'water';
    return { provenLiquid: true, ambiguous: false, liquidKind, evidence };
  }

  // Color-only blue/translucent hint without semantic proof MUST be isolated as ambiguous,
  // never auto-stripped!
  if (part.colorSuspectedLiquid === true || part.ambiguousLiquid === true) {
    return {
      provenLiquid: false,
      ambiguous: true,
      liquidKind: null,
      evidence: ['unproven_color_or_ambiguous_hint'],
    };
  }

  return { provenLiquid: false, ambiguous: false, liquidKind: null, evidence: [] };
}
