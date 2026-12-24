/**
 * @file scripts/export/surface-kit/schema.mjs
 * Canonical schema, frozen enums, semantic material PBR lookup, and grid/seam
 * validators for 0.05m (80x80 = 4m x 4m) micro-voxel surface kits.
 */

import { loadSemanticMaterialTable, resolveDeclaredMaterial } from '../lib/semantic-materials.mjs';

export const SURFACE_KIT_SCHEMA_VERSION = 1;
export const REQUIRED_FOOTPRINT_M = 4;
export const REQUIRED_GRID_SIZE = 80;
export const REQUIRED_VOXEL_SIZE_M = 0.05;
export const ALLOWED_RESOLUTIONS = Object.freeze([160, 320]);
export const MIN_DISTINCT_COLORS = 12;

export const SURFACE_ZONES = Object.freeze([
  'natural',     // 0
  'carriageway', // 1
  'gutter',      // 2
  'curb',        // 3
  'sidewalk',    // 4
  'greenbelt',   // 5
  'tree_pit',    // 6
  'frontage',    // 7
  'plaza',       // 8
  'quay',        // 9
  'trail',       // 10
  'shoulder',    // 11
  'crossing',    // 12
  'stairs',      // 13
  'bridge',      // 14
]);

export const SURFACE_ZONE_INDEX = Object.freeze(
  Object.fromEntries(SURFACE_ZONES.map((name, idx) => [name, idx]))
);

export const ROAD_GRADES = Object.freeze([
  'ceremonial',
  'commercial',
  'residential',
  'post',
  'rural',
  'trail',
]);

export const ORIENTATIONS = Object.freeze([
  'world_xz',
  'road_sd',
  'polar_plaza',
]);

export const SEAMLESS_MODES = Object.freeze([
  'tile_xz',
  'strip_z',
  'hub_4way',
]);

export const FORBIDDEN_FLUID_PLACEHOLDERS = Object.freeze([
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
]);

const FORBIDDEN_FLUID_SET = new Set(FORBIDDEN_FLUID_PLACEHOLDERS);
const SURFACE_ZONE_SET = new Set(SURFACE_ZONES);
const ROAD_GRADE_SET = new Set(ROAD_GRADES);
const ORIENTATION_SET = new Set(ORIENTATIONS);
const SEAMLESS_MODE_SET = new Set(SEAMLESS_MODES);

const ID_PATTERN = /^[a-z][a-z0-9_]{2,95}$/;
const EDGE_CODE_PATTERN = /^[A-Za-z0-9_]{1,16}$/;
const MATERIAL_KEY_PATTERN = /^[a-z][a-z0-9_]*$/;

// Authored terrain voxel packs occasionally tag loam/grass/moss with informal keys.
const GROUND_MATERIAL_ALIASES = Object.freeze({
  earth: 'soil',
  loam: 'soil',
  mud: 'soil',
  dirt: 'soil',
  clay: 'soil',
  gravel: 'stone',
  cobble: 'stone',
  cobblestone: 'stone',
  flagstone: 'ashlar',
  brick: 'tile',
  grass: 'foliage',
  moss: 'foliage',
  turf: 'foliage',
  wood: 'timber',
  plank: 'timber',
});

/**
 * Per-material surface PBR defaults used when baking ORMH layers:
 * - roughness: base linear roughness [0..1]
 * - puddleAffinity: propensity for recessed joints/depressions on this material to hold puddles [0..1]
 * - microVar: deterministic per-voxel roughness variation amplitude
 */
export const MATERIAL_PBR_PROFILES = Object.freeze({
  stone:        Object.freeze({ roughness: 0.74, puddleAffinity: 0.86, microVar: 0.06 }),
  ashlar:       Object.freeze({ roughness: 0.66, puddleAffinity: 0.90, microVar: 0.05 }),
  plaster:      Object.freeze({ roughness: 0.82, puddleAffinity: 0.52, microVar: 0.05 }),
  timber:       Object.freeze({ roughness: 0.76, puddleAffinity: 0.48, microVar: 0.06 }),
  tile:         Object.freeze({ roughness: 0.58, puddleAffinity: 0.88, microVar: 0.04 }),
  thatch:       Object.freeze({ roughness: 0.90, puddleAffinity: 0.18, microVar: 0.05 }),
  metal:        Object.freeze({ roughness: 0.36, puddleAffinity: 0.94, microVar: 0.04 }),
  forged_metal: Object.freeze({ roughness: 0.42, puddleAffinity: 0.92, microVar: 0.05 }),
  brass:        Object.freeze({ roughness: 0.32, puddleAffinity: 0.94, microVar: 0.04 }),
  iron:         Object.freeze({ roughness: 0.46, puddleAffinity: 0.90, microVar: 0.05 }),
  fabric:       Object.freeze({ roughness: 0.88, puddleAffinity: 0.22, microVar: 0.04 }),
  silk:         Object.freeze({ roughness: 0.56, puddleAffinity: 0.30, microVar: 0.03 }),
  fur:          Object.freeze({ roughness: 0.92, puddleAffinity: 0.15, microVar: 0.04 }),
  feather:      Object.freeze({ roughness: 0.86, puddleAffinity: 0.20, microVar: 0.04 }),
  scale:        Object.freeze({ roughness: 0.48, puddleAffinity: 0.70, microVar: 0.04 }),
  glass:        Object.freeze({ roughness: 0.12, puddleAffinity: 0.96, microVar: 0.02 }),
  emissive_rune:Object.freeze({ roughness: 0.40, puddleAffinity: 0.60, microVar: 0.03 }),
  foliage:      Object.freeze({ roughness: 0.84, puddleAffinity: 0.24, microVar: 0.06 }),
  soil:         Object.freeze({ roughness: 0.90, puddleAffinity: 0.62, microVar: 0.06 }),
  sand:         Object.freeze({ roughness: 0.88, puddleAffinity: 0.34, microVar: 0.05 }),
  ice:          Object.freeze({ roughness: 0.16, puddleAffinity: 0.96, microVar: 0.03 }),
  snow:         Object.freeze({ roughness: 0.80, puddleAffinity: 0.14, microVar: 0.04 }),
  glaze:        Object.freeze({ roughness: 0.24, puddleAffinity: 0.95, microVar: 0.03 }),
  endgrain:     Object.freeze({ roughness: 0.80, puddleAffinity: 0.42, microVar: 0.05 }),
});

export function getMaterialPbrProfile(canonicalKey) {
  return MATERIAL_PBR_PROFILES[canonicalKey] ?? MATERIAL_PBR_PROFILES.stone;
}

/**
 * Resolves a raw voxel material key to a canonical semantic material entry.
 * Rejects fluid placeholders and production-forbidden fallback keys.
 */
export function resolveSurfaceMaterial(rawKey, table = loadSemanticMaterialTable()) {
  const normalized = String(rawKey ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (!normalized) {
    return { ok: false, error: 'Empty material key' };
  }
  if (FORBIDDEN_FLUID_SET.has(normalized)) {
    return { ok: false, error: `Forbidden fluid placeholder material "${normalized}" violates dry-shell contract` };
  }
  const mapped = GROUND_MATERIAL_ALIASES[normalized] ?? normalized;
  if (FORBIDDEN_FLUID_SET.has(mapped)) {
    return { ok: false, error: `Forbidden fluid placeholder material "${mapped}" violates dry-shell contract` };
  }
  const resolved = resolveDeclaredMaterial(mapped, table);
  if (!resolved) {
    return { ok: false, error: `Unrecognized semantic material "${rawKey}"` };
  }
  if (resolved.isFluidPlaceholder) {
    return { ok: false, error: `Material "${resolved.key}" is marked as a fluid placeholder` };
  }
  if (resolved.key === 'unknown_solid' || resolved.key === 'matte_voxel') {
    return { ok: false, error: `Fallback material "${resolved.key}" is forbidden for production surface kits` };
  }
  return { ok: true, material: resolved };
}

/**
 * Validates a Surface Kit sidecar object against data/asset_standards/surface_kit.v1.schema.json.
 */
export function validateSurfaceKitSidecar(sidecar, { table = loadSemanticMaterialTable() } = {}) {
  const errors = [];
  if (!sidecar || typeof sidecar !== 'object' || Array.isArray(sidecar)) {
    return { valid: false, errors: ['Sidecar must be a JSON object'] };
  }

  const allowedKeys = new Set([
    'schemaVersion',
    'id',
    'sizeM',
    'grid',
    'voxelSizeM',
    'zones',
    'grades',
    'orientation',
    'seamlessMode',
    'edgeCodes',
    'semanticMaterials',
    'heightRangeMm',
    'supportsWetness',
    'supportsSnow',
    'layerIndex',
  ]);
  for (const key of Object.keys(sidecar)) {
    if (!allowedKeys.has(key)) {
      errors.push(`Unknown sidecar property "${key}"`);
    }
  }

  if (sidecar.schemaVersion !== SURFACE_KIT_SCHEMA_VERSION) {
    errors.push(`schemaVersion must be ${SURFACE_KIT_SCHEMA_VERSION}`);
  }
  if (typeof sidecar.id !== 'string' || !ID_PATTERN.test(sidecar.id)) {
    errors.push('id must match ^[a-z][a-z0-9_]{2,95}$');
  }
  if (
    !Array.isArray(sidecar.sizeM) ||
    sidecar.sizeM.length !== 2 ||
    sidecar.sizeM[0] !== REQUIRED_FOOTPRINT_M ||
    sidecar.sizeM[1] !== REQUIRED_FOOTPRINT_M
  ) {
    errors.push('sizeM must be exactly [4, 4]');
  }
  if (
    !Array.isArray(sidecar.grid) ||
    sidecar.grid.length !== 2 ||
    sidecar.grid[0] !== REQUIRED_GRID_SIZE ||
    sidecar.grid[1] !== REQUIRED_GRID_SIZE
  ) {
    errors.push('grid must be exactly [80, 80]');
  }
  if (typeof sidecar.voxelSizeM !== 'number' || Math.abs(sidecar.voxelSizeM - REQUIRED_VOXEL_SIZE_M) > 1e-9) {
    errors.push('voxelSizeM must be exactly 0.05');
  }

  if (!Array.isArray(sidecar.zones) || sidecar.zones.length < 1) {
    errors.push('zones must be a non-empty array of frozen SurfaceZone names');
  } else {
    const seen = new Set();
    for (const z of sidecar.zones) {
      if (typeof z !== 'string' || !SURFACE_ZONE_SET.has(z)) {
        errors.push(`Invalid SurfaceZone "${z}"`);
      } else if (seen.has(z)) {
        errors.push(`Duplicate SurfaceZone "${z}"`);
      }
      seen.add(z);
    }
  }

  if (!Array.isArray(sidecar.grades)) {
    errors.push('grades must be an array');
  } else {
    const seen = new Set();
    for (const g of sidecar.grades) {
      if (typeof g !== 'string' || !ROAD_GRADE_SET.has(g)) {
        errors.push(`Invalid RoadGrade "${g}"`);
      } else if (seen.has(g)) {
        errors.push(`Duplicate RoadGrade "${g}"`);
      }
      seen.add(g);
    }
  }

  if (typeof sidecar.orientation !== 'string' || !ORIENTATION_SET.has(sidecar.orientation)) {
    errors.push(`orientation must be one of: ${ORIENTATIONS.join(', ')}`);
  }
  if (typeof sidecar.seamlessMode !== 'string' || !SEAMLESS_MODE_SET.has(sidecar.seamlessMode)) {
    errors.push(`seamlessMode must be one of: ${SEAMLESS_MODES.join(', ')}`);
  }

  if (!Array.isArray(sidecar.edgeCodes) || sidecar.edgeCodes.length !== 4) {
    errors.push('edgeCodes must be a 4-element array [north, east, south, west]');
  } else {
    for (let i = 0; i < 4; i += 1) {
      if (typeof sidecar.edgeCodes[i] !== 'string' || !EDGE_CODE_PATTERN.test(sidecar.edgeCodes[i])) {
        errors.push(`edgeCodes[${i}] must match ^[A-Za-z0-9_]{1,16}$`);
      }
    }
  }

  if (!Array.isArray(sidecar.semanticMaterials) || sidecar.semanticMaterials.length < 1) {
    errors.push('semanticMaterials must be a non-empty array of canonical material keys');
  } else {
    const seen = new Set();
    for (const m of sidecar.semanticMaterials) {
      if (typeof m !== 'string' || !MATERIAL_KEY_PATTERN.test(m)) {
        errors.push(`Invalid semanticMaterial key "${m}"`);
      } else if (seen.has(m)) {
        errors.push(`Duplicate semanticMaterial key "${m}"`);
      } else {
        const res = resolveSurfaceMaterial(m, table);
        if (!res.ok) {
          errors.push(`semanticMaterials: ${res.error}`);
        }
      }
      seen.add(m);
    }
  }

  if (
    !Array.isArray(sidecar.heightRangeMm) ||
    sidecar.heightRangeMm.length !== 2 ||
    typeof sidecar.heightRangeMm[0] !== 'number' ||
    typeof sidecar.heightRangeMm[1] !== 'number' ||
    !Number.isFinite(sidecar.heightRangeMm[0]) ||
    !Number.isFinite(sidecar.heightRangeMm[1]) ||
    sidecar.heightRangeMm[0] < -500 ||
    sidecar.heightRangeMm[1] > 500 ||
    sidecar.heightRangeMm[0] >= sidecar.heightRangeMm[1]
  ) {
    errors.push('heightRangeMm must be [minMm, maxMm] with -500 <= minMm < maxMm <= 500');
  }

  if (typeof sidecar.supportsWetness !== 'boolean') {
    errors.push('supportsWetness must be a boolean');
  }
  if (typeof sidecar.supportsSnow !== 'boolean') {
    errors.push('supportsSnow must be a boolean');
  }
  if (
    typeof sidecar.layerIndex !== 'number' ||
    !Number.isInteger(sidecar.layerIndex) ||
    sidecar.layerIndex < 0 ||
    sidecar.layerIndex > 255
  ) {
    errors.push('layerIndex must be an integer in [0, 255]');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Extracts top-down 80x80 column data from a VoxelCraftGrid snapshot.
 */
export function extractTopColumns(gridSnapshot, options = {}) {
  const table = options.table ?? loadSemanticMaterialTable();
  const { dimX, dimY, dimZ, voxelSizeMeters, materialKeys, cells } = gridSnapshot;
  const totalCols = dimX * dimZ;
  const strideY = dimX * dimZ;

  const topY = new Int16Array(totalCols);
  const colorHex = new Uint32Array(totalCols);
  const semanticMaterialId = new Uint16Array(totalCols);
  const semanticMaterialKeys = new Array(totalCols);
  const covered = new Uint8Array(totalCols);

  const distinctColors = new Set();
  const materialKeySet = new Set();
  const materialErrors = [];
  const forbiddenMaterialsFound = new Set();

  // Scan all occupied voxels for dry-shell fluid placeholder violations
  const checkedMatIndices = new Map();
  for (let i = 0; i < cells.length; i += 1) {
    const cell = cells[i];
    if (!cell) continue;
    const matIdx = (cell >>> 24) - 1;
    if (checkedMatIndices.has(matIdx)) continue;
    const rawKey = materialKeys[matIdx];
    const resolved = resolveSurfaceMaterial(rawKey, table);
    checkedMatIndices.set(matIdx, resolved);
    if (!resolved.ok) {
      if (resolved.error.includes('fluid placeholder')) {
        forbiddenMaterialsFound.add(String(rawKey));
      }
      materialErrors.push(resolved.error);
    }
  }

  let coveredCount = 0;
  let minTopY = Infinity;
  let maxTopY = -Infinity;

  for (let z = 0; z < dimZ; z += 1) {
    for (let x = 0; x < dimX; x += 1) {
      const colIdx = z * dimX + x;
      let found = false;
      for (let y = dimY - 1; y >= 0; y -= 1) {
        const cell = cells[y * strideY + colIdx];
        if (!cell) continue;
        found = true;
        covered[colIdx] = 1;
        coveredCount += 1;
        topY[colIdx] = y;
        if (y < minTopY) minTopY = y;
        if (y > maxTopY) maxTopY = y;

        const rgb = cell & 0x00ffffff;
        colorHex[colIdx] = rgb;
        distinctColors.add(rgb);

        const matIdx = (cell >>> 24) - 1;
        const resolved = checkedMatIndices.get(matIdx);
        if (resolved && resolved.ok) {
          semanticMaterialId[colIdx] = resolved.material.id;
          semanticMaterialKeys[colIdx] = resolved.material.key;
          materialKeySet.add(resolved.material.key);
        } else {
          semanticMaterialId[colIdx] = 0;
          semanticMaterialKeys[colIdx] = String(materialKeys[matIdx] ?? 'unknown');
        }
        break;
      }
      if (!found) {
        topY[colIdx] = -1;
      }
    }
  }

  // Compute heightDeltaMm relative to median/mean topY unless overridden by options.heightDeltaMm
  const heightDeltaMm = new Float32Array(totalCols);
  if (options.heightDeltaMm && options.heightDeltaMm.length === totalCols) {
    heightDeltaMm.set(options.heightDeltaMm);
  } else if (coveredCount > 0) {
    let sumY = 0;
    for (let i = 0; i < totalCols; i += 1) {
      if (covered[i]) sumY += topY[i];
    }
    const meanY = sumY / coveredCount;
    const pitchMm = (voxelSizeMeters || REQUIRED_VOXEL_SIZE_M) * 1000;
    for (let i = 0; i < totalCols; i += 1) {
      heightDeltaMm[i] = covered[i] ? (topY[i] - meanY) * pitchMm : 0;
    }
  }

  const wetnessHint = options.wetnessHint && options.wetnessHint.length === totalCols
    ? Float32Array.from(options.wetnessHint)
    : null;
  const roughnessHint = options.roughnessHint && options.roughnessHint.length === totalCols
    ? Float32Array.from(options.roughnessHint)
    : null;

  return {
    width: dimX,
    depth: dimZ,
    voxelSizeMeters,
    covered,
    coveredCount,
    topY,
    minTopY: coveredCount > 0 ? minTopY : 0,
    maxTopY: coveredCount > 0 ? maxTopY : 0,
    colorHex,
    semanticMaterialId,
    semanticMaterialKeys,
    heightDeltaMm,
    wetnessHint,
    roughnessHint,
    distinctColorCount: distinctColors.size,
    detectedMaterials: [...materialKeySet].sort(),
    materialErrors,
    forbiddenMaterialsFound: [...forbiddenMaterialsFound],
  };
}

function rgbDistance(hexA, hexB) {
  const dr = ((hexA >> 16) & 255) - ((hexB >> 16) & 255);
  const dg = ((hexA >> 8) & 255) - ((hexB >> 8) & 255);
  const db = (hexA & 255) - (hexB & 255);
  return Math.hypot(dr, dg, db);
}

function measureSeamPair(columns, pairs) {
  let maxHeightDelta = 0;
  let sumHeightDelta = 0;
  let sumColorDelta = 0;
  let maxColorDelta = 0;
  for (const [idxA, idxB] of pairs) {
    const dh = Math.abs(columns.topY[idxA] - columns.topY[idxB]);
    if (dh > maxHeightDelta) maxHeightDelta = dh;
    sumHeightDelta += dh;

    const dc = rgbDistance(columns.colorHex[idxA], columns.colorHex[idxB]);
    if (dc > maxColorDelta) maxColorDelta = dc;
    sumColorDelta += dc;
  }
  const n = Math.max(1, pairs.length);
  return {
    samples: pairs.length,
    meanHeightDeltaVoxels: Number((sumHeightDelta / n).toFixed(4)),
    maxHeightDeltaVoxels: maxHeightDelta,
    meanColorDeltaRgb: Number((sumColorDelta / n).toFixed(2)),
    maxColorDeltaRgb: Number(maxColorDelta.toFixed(2)),
  };
}

/**
 * Validates voxel grid dimensions, coverage, color richness, dry-shell compliance,
 * and border seam continuity according to sidecar.seamlessMode.
 */
export function validateSurfaceKitGrid(gridSnapshot, sidecar, columns, options = {}) {
  const errors = [];
  const maxSeamHeightDeltaVoxels = options.maxSeamHeightDeltaVoxels ?? 2;
  const maxMeanSeamHeightDeltaVoxels = options.maxMeanSeamHeightDeltaVoxels ?? 0.6;
  const maxMeanSeamColorDeltaRgb = options.maxMeanSeamColorDeltaRgb ?? 48;

  if (gridSnapshot.dimX !== REQUIRED_GRID_SIZE || gridSnapshot.dimZ !== REQUIRED_GRID_SIZE) {
    errors.push(
      `Grid XZ dimensions must be ${REQUIRED_GRID_SIZE}x${REQUIRED_GRID_SIZE}, got ${gridSnapshot.dimX}x${gridSnapshot.dimZ}`
    );
  }
  if (Math.abs(gridSnapshot.voxelSizeMeters - REQUIRED_VOXEL_SIZE_M) > 1e-9) {
    errors.push(
      `voxelSizeMeters must be ${REQUIRED_VOXEL_SIZE_M}, got ${gridSnapshot.voxelSizeMeters}`
    );
  }

  const expectedCols = REQUIRED_GRID_SIZE * REQUIRED_GRID_SIZE;
  if (columns.coveredCount !== expectedCols) {
    errors.push(
      `Surface kit must have 100% column coverage (${expectedCols}/${expectedCols}), got ${columns.coveredCount}`
    );
  }

  if (columns.distinctColorCount < MIN_DISTINCT_COLORS) {
    errors.push(
      `Surface kit requires >= ${MIN_DISTINCT_COLORS} distinct top-surface RGB shades (rejects flat camo), got ${columns.distinctColorCount}`
    );
  }

  for (const matErr of columns.materialErrors) {
    errors.push(matErr);
  }

  if (Array.isArray(options.fluidContainers)) {
    for (const fc of options.fluidContainers) {
      if (fc && typeof fc.initialMass === 'number' && fc.initialMass !== 0) {
        errors.push(`Fluid container "${fc.id ?? 'unnamed'}" has non-zero initialMass (${fc.initialMass})`);
      }
    }
  }

  const seamMetrics = {};
  if (
    gridSnapshot.dimX === REQUIRED_GRID_SIZE &&
    gridSnapshot.dimZ === REQUIRED_GRID_SIZE &&
    columns.coveredCount === expectedCols &&
    !options.skipSeamCheck
  ) {
    const W = REQUIRED_GRID_SIZE;
    const xPairs = [];
    const zPairs = [];
    for (let z = 0; z < W; z += 1) {
      xPairs.push([z * W + 0, z * W + (W - 1)]);
    }
    for (let x = 0; x < W; x += 1) {
      zPairs.push([0 * W + x, (W - 1) * W + x]);
    }

    const mode = sidecar.seamlessMode;
    if (mode === 'tile_xz' || mode === 'hub_4way') {
      seamMetrics.xSeam = measureSeamPair(columns, xPairs);
      if (
        seamMetrics.xSeam.maxHeightDeltaVoxels > maxSeamHeightDeltaVoxels ||
        seamMetrics.xSeam.meanHeightDeltaVoxels > maxMeanSeamHeightDeltaVoxels ||
        seamMetrics.xSeam.meanColorDeltaRgb > maxMeanSeamColorDeltaRgb
      ) {
        errors.push(
          `Broken X wrap seam for ${mode}: maxHeightDelta=${seamMetrics.xSeam.maxHeightDeltaVoxels}, ` +
          `meanHeightDelta=${seamMetrics.xSeam.meanHeightDeltaVoxels}, meanColorDelta=${seamMetrics.xSeam.meanColorDeltaRgb}`
        );
      }
    }

    if (mode === 'tile_xz' || mode === 'strip_z' || mode === 'hub_4way') {
      seamMetrics.zSeam = measureSeamPair(columns, zPairs);
      if (
        seamMetrics.zSeam.maxHeightDeltaVoxels > maxSeamHeightDeltaVoxels ||
        seamMetrics.zSeam.meanHeightDeltaVoxels > maxMeanSeamHeightDeltaVoxels ||
        seamMetrics.zSeam.meanColorDeltaRgb > maxMeanSeamColorDeltaRgb
      ) {
        errors.push(
          `Broken Z wrap seam for ${mode}: maxHeightDelta=${seamMetrics.zSeam.maxHeightDeltaVoxels}, ` +
          `meanHeightDelta=${seamMetrics.zSeam.meanHeightDeltaVoxels}, meanColorDelta=${seamMetrics.zSeam.meanColorDeltaRgb}`
        );
      }
    }

    if (mode === 'hub_4way') {
      // Compare north border (z=0, x=0..79) against east border (x=79, z=0..79) for 4-way hub symmetry
      const rotPairs = [];
      for (let i = 0; i < W; i += 1) {
        rotPairs.push([0 * W + i, i * W + (W - 1)]);
      }
      seamMetrics.hubSymmetry = measureSeamPair(columns, rotPairs);
      if (
        seamMetrics.hubSymmetry.maxHeightDeltaVoxels > maxSeamHeightDeltaVoxels ||
        seamMetrics.hubSymmetry.meanHeightDeltaVoxels > maxMeanSeamHeightDeltaVoxels ||
        seamMetrics.hubSymmetry.meanColorDeltaRgb > maxMeanSeamColorDeltaRgb
      ) {
        errors.push(
          `Broken 4-way hub symmetry: maxHeightDelta=${seamMetrics.hubSymmetry.maxHeightDeltaVoxels}, ` +
          `meanHeightDelta=${seamMetrics.hubSymmetry.meanHeightDeltaVoxels}, meanColorDelta=${seamMetrics.hubSymmetry.meanColorDeltaRgb}`
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    seamMetrics,
  };
}
