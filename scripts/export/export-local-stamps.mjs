// Preserve the authored bearing above the patch's cosmetic displacement limit.
// The terrain owns the feathered perimeter. The subject owns every overlap.
// Extracts all classified `terrain_stamp` assets from data/worldgen/landforms/catalog.v1.json
// (3 surveyed road-verge stamps + 21 wilderness biome/ruin/waterway/geothermal/subterranean stamps)
// into data/worldgen/stamps/ and bundles them into godot/data/local_stamps_v1.json.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { loadAssetCatalog } from '../engineering/lib/asset-catalog.mjs';
import { packSources } from '../../src/core/asset_runtime/PackSources.js';
import { terrainStampIds } from './terrain-stamps/capture.mjs';
import { requireTerrainStampSource, serializeTerrainStamp } from './terrain-stamps/stamp.mjs';
import { loadSemanticMaterialTable, resolveDeclaredMaterial } from './lib/semantic-materials.mjs';
import { computeSha256Hex, decodeCvox, encodeCvox } from './lib/voxel-pack-format.mjs';

const root = new URL('../../', import.meta.url);
const sourceDir = new URL('data/worldgen/stamps/', root);
const output = new URL('godot/data/local_stamps_v1.json', root);
const catalogUrl = new URL('data/worldgen/landforms/catalog.v1.json', root);
const reviewsUrl = new URL('data/asset_standards/world_tag_reviews.v1.json', root);
const atlasUrl = new URL('godot/data/world_atlas_v1.json', root);

const TARGET_PITCH_M = 0.05;
const tidyMetres = (n) => Number(n.toFixed(8));

// Canonical biome -> authored 13 biome belts in godot/data/world_atlas_v1.json.
const BIOME_TO_ATLAS_BELTS = Object.freeze({
  emerald_forest: ['silverwoods', 'eastmere_woods', 'alluvial', 'windward_meadows', 'eastmere_lowlands', 'mist_marsh'],
  steppe_grassland: ['wind_grassland', 'windscar_prairie', 'white_horn_foothills'],
  highland_alpine: ['snow_divide', 'white_horn_range'],
  arid_desert: ['red_mesa', 'copper_uplands'],
  volcanic_ash: ['red_mesa', 'copper_uplands'],
  coastal_harbor: ['mist_marsh', 'alluvial', 'windward_meadows'],
  deepwell_subterranean: [],
});

// Explicit intake aliases for wilderness stamp materials whose raw keys are not
// directly listed in semantic_material_table.json (never emits unknown_solid/matte_voxel).
const STAMP_MATERIAL_REMAP = Object.freeze({
  earth: 'soil',
  sandstone: 'stone',
  crystal: 'glass',
  matte: 'stone',
});

function resolveStampMaterial(rawKey, table, assetId) {
  const mapped = STAMP_MATERIAL_REMAP[rawKey] ?? rawKey;
  const material = resolveDeclaredMaterial(mapped, table);
  if (!material || material.id === table.unknownSolid.id || material.id === 29 || material.isFluidPlaceholder) {
    throw new Error(`${assetId}: unapproved terrain stamp material "${rawKey}" (mapped "${mapped}")`);
  }
  return material;
}

function occupiedBounds(cells, { dimX, dimY, dimZ }) {
  const min = [dimX, dimY, dimZ];
  const max = [-1, -1, -1];
  const strideY = dimX * dimZ;
  let count = 0;
  for (let index = 0; index < cells.length; index += 1) {
    if (!cells[index]) continue;
    const x = index % dimX;
    const y = Math.floor(index / strideY);
    const z = Math.floor(index / dimX) % dimZ;
    count += 1;
    if (x < min[0]) min[0] = x;
    if (y < min[1]) min[1] = y;
    if (z < min[2]) min[2] = z;
    if (x > max[0]) max[0] = x;
    if (y > max[1]) max[1] = y;
    if (z > max[2]) max[2] = z;
  }
  if (!count) throw new Error('Empty terrain stamp layer');
  return { min, max, count };
}

function toMetreBounds(bounds, originM, cellSizeM) {
  return {
    min: bounds.min.map((v, i) => tidyMetres(originM[i] + v * cellSizeM)),
    max: bounds.max.map((v, i) => tidyMetres(originM[i] + (v + 1) * cellSizeM)),
  };
}

function normalizeGridTo50mm(grid) {
  const srcPitch = grid.voxelSizeMeters;
  if (Math.abs(srcPitch - TARGET_PITCH_M) < 1e-6) {
    return {
      dimX: grid.dimX,
      dimY: grid.dimY,
      dimZ: grid.dimZ,
      voxelSizeMeters: TARGET_PITCH_M,
      materialKeys: [...grid.materialKeys],
      cells: new Uint32Array(grid.cells),
      resampledFromPitchM: null,
    };
  }
  const srcBounds = occupiedBounds(grid.cells, grid);
  const srcOrigin = [
    -(srcBounds.min[0] + srcBounds.max[0] + 1) * srcPitch / 2,
    -srcBounds.min[1] * srcPitch,
    -(srcBounds.min[2] + srcBounds.max[2] + 1) * srcPitch / 2,
  ];
  const spanM = [
    (srcBounds.max[0] - srcBounds.min[0] + 1) * srcPitch,
    (srcBounds.max[1] - srcBounds.min[1] + 1) * srcPitch,
    (srcBounds.max[2] - srcBounds.min[2] + 1) * srcPitch,
  ];
  const dimX = Math.max(1, Math.ceil(spanM[0] / TARGET_PITCH_M));
  const dimY = Math.max(2, Math.ceil(spanM[1] / TARGET_PITCH_M));
  const dimZ = Math.max(1, Math.ceil(spanM[2] / TARGET_PITCH_M));
  const dstOrigin = [
    -(dimX * TARGET_PITCH_M) / 2,
    0,
    -(dimZ * TARGET_PITCH_M) / 2,
  ];
  const cells = new Uint32Array(dimX * dimY * dimZ);
  const srcStrideY = grid.dimX * grid.dimZ;
  const dstStrideY = dimX * dimZ;
  for (let y = 0; y < dimY; y += 1) {
    const wy = dstOrigin[1] + (y + 0.5) * TARGET_PITCH_M;
    const sy = Math.floor((wy - srcOrigin[1]) / srcPitch);
    if (sy < 0 || sy >= grid.dimY) continue;
    for (let z = 0; z < dimZ; z += 1) {
      const wz = dstOrigin[2] + (z + 0.5) * TARGET_PITCH_M;
      const sz = Math.floor((wz - srcOrigin[2]) / srcPitch);
      if (sz < 0 || sz >= grid.dimZ) continue;
      for (let x = 0; x < dimX; x += 1) {
        const wx = dstOrigin[0] + (x + 0.5) * TARGET_PITCH_M;
        const sx = Math.floor((wx - srcOrigin[0]) / srcPitch);
        if (sx < 0 || sx >= grid.dimX) continue;
        const val = grid.cells[sy * srcStrideY + sz * grid.dimX + sx];
        if (val) {
          cells[y * dstStrideY + z * dimX + x] = val;
        }
      }
    }
  }
  return {
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters: TARGET_PITCH_M,
    materialKeys: [...grid.materialKeys],
    cells,
    resampledFromPitchM: srcPitch,
  };
}

function readBedColumns(bed, originM, bounds, byRawKey) {
  const [minX, minY, minZ] = bounds.min;
  const [maxX, maxY, maxZ] = bounds.max;
  const { dimX, dimZ, voxelSizeMeters: cellSizeM } = bed;
  const width = maxX - minX + 1;
  const depth = maxZ - minZ + 1;
  const size = width * depth;
  const coverage = Array(size).fill(0);
  const topY = Array(size).fill(0);
  const semanticMaterialIds = Array(size).fill(0);
  const strideY = dimX * dimZ;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const inputIndex = z * dimX + x;
      const sampleIndex = (z - minZ) * width + x - minX;
      for (let y = maxY; y >= minY; y -= 1) {
        const cell = bed.cells[y * strideY + inputIndex];
        if (!cell) continue;
        for (let below = y - 1; below >= minY; below -= 1) {
          if (!bed.cells[below * strideY + inputIndex]) {
            throw new Error(`Bed column (${x}, ${z}) contains an overhang or cavity`);
          }
        }
        coverage[sampleIndex] = 1;
        topY[sampleIndex] = y + 1;
        const rawKey = bed.materialKeys[(cell >>> 24) - 1];
        semanticMaterialIds[sampleIndex] = byRawKey.get(rawKey).id;
        break;
      }
    }
  }

  const edgeElevations = [];
  for (let z = 0; z < depth; z += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = z * width + x;
      if (coverage[i] && (x === 0 || x === width - 1 || z === 0 || z === depth - 1 ||
          !coverage[i - 1] || !coverage[i + 1] || !coverage[i - width] || !coverage[i + width])) {
        edgeElevations.push(topY[i]);
      }
    }
  }
  edgeElevations.sort((a, b) => a - b);
  const referenceY = edgeElevations[Math.floor((edgeElevations.length - 1) / 2)];
  return {
    grid: {
      originXM: tidyMetres(originM[0] + minX * cellSizeM),
      originZM: tidyMetres(originM[2] + minZ * cellSizeM),
      cellSizeM,
      width,
      depth,
    },
    referenceYM: tidyMetres(originM[1] + referenceY * cellSizeM),
    coverage,
    heightDeltaMm: topY.map((y, i) => coverage[i] ? Math.round((y - referenceY) * cellSizeM * 1000) : 0),
    semanticMaterialIds,
  };
}

function decomposeWildernessBedAndSubject(grid, fullBounds) {
  const { dimX, dimY, dimZ, cells } = grid;
  const [minX, minY, minZ] = fullBounds.min;
  const [maxX, maxY, maxZ] = fullBounds.max;
  const strideY = dimX * dimZ;
  const solidTop = new Int32Array(dimX * dimZ).fill(-1);
  const heights = [];

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const col = z * dimX + x;
      if (!cells[minY * strideY + col]) continue;
      let y = minY;
      while (y + 1 <= maxY && cells[(y + 1) * strideY + col]) {
        y += 1;
      }
      solidTop[col] = y;
      heights.push(y);
    }
  }

  if (heights.length === 0) {
    throw new Error('Wilderness stamp has no grounded bed columns at minY');
  }
  heights.sort((a, b) => a - b);
  const p35 = heights[Math.floor((heights.length - 1) * 0.35)];
  const bedCapY = Math.max(minY, Math.min(Math.max(p35, minY + 1), Math.min(minY + 10, maxY - 1)));

  const bedCells = new Uint32Array(cells.length);
  const subjectCells = new Uint32Array(cells.length);
  let bedCount = 0;
  let subjectCount = 0;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const col = z * dimX + x;
      const bedLimit = solidTop[col] >= minY ? Math.min(solidTop[col], bedCapY) : -1;
      for (let y = minY; y <= maxY; y += 1) {
        const idx = y * strideY + col;
        const val = cells[idx];
        if (!val) continue;
        if (y <= bedLimit) {
          bedCells[idx] = val;
          bedCount += 1;
        } else {
          subjectCells[idx] = val;
          subjectCount += 1;
        }
      }
    }
  }

  // Fallback if all occupied voxels fit inside bedCapY: promote the upper strata into subject.
  if (subjectCount === 0 && bedCount > 0) {
    const promoY = Math.max(minY + 1, maxY);
    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const idx = promoY * strideY + z * dimX + x;
        if (bedCells[idx]) {
          subjectCells[idx] = bedCells[idx];
          bedCells[idx] = 0;
          subjectCount += 1;
          bedCount -= 1;
        }
      }
    }
  }
  if (bedCount === 0 || subjectCount === 0) {
    throw new Error(`Invalid wilderness bed/subject split (bed=${bedCount}, subject=${subjectCount})`);
  }

  return {
    bed: { ...grid, cells: bedCells },
    subjectCells,
    replacedBedVoxels: 0,
  };
}

function buildWildernessStampPackage(row, packId, entry, table) {
  const assetId = row.assetId;
  const grids = new Set();
  const handle = entry.buildVisual({
    lodLevel: 0,
    inspectGrid(grid, part = 'root') {
      if (part !== 'root') {
        throw new Error(`${assetId}: unsupported multipart stamp source (${part})`);
      }
      grids.add(grid);
    },
  });

  let rawGrid;
  let sockets;
  let atomicSpec;
  try {
    if (handle.assetId !== assetId || grids.size !== 1 || handle.object3D?.pivotOrigin !== 'feet_bottom_center') {
      throw new Error(`${assetId}: expected one root grid with feet_bottom_center pivot`);
    }
    const g = [...grids][0];
    rawGrid = {
      dimX: g.dimX,
      dimY: g.dimY,
      dimZ: g.dimZ,
      voxelSizeMeters: g.voxelSizeMeters,
      materialKeys: [...g.materialKeys],
      cells: new Uint32Array(g.cells),
    };
    sockets = structuredClone(handle.interactionSockets ?? []);
    atomicSpec = structuredClone(handle.atomicSpec ?? { version: 1, ports: [] });
  } finally {
    handle.dispose();
  }

  const grid = normalizeGridTo50mm(rawGrid);
  const { dimX, dimY, dimZ, voxelSizeMeters: cellSizeM } = grid;
  const fullBounds = occupiedBounds(grid.cells, grid);
  const originM = [
    tidyMetres(-(fullBounds.min[0] + fullBounds.max[0] + 1) * cellSizeM / 2),
    tidyMetres(-fullBounds.min[1] * cellSizeM),
    tidyMetres(-(fullBounds.min[2] + fullBounds.max[2] + 1) * cellSizeM / 2),
  ];
  const activeBoundsM = toMetreBounds(fullBounds, originM, cellSizeM);

  const byRawKey = new Map();
  for (const cell of grid.cells) {
    if (!cell) continue;
    const rawKey = grid.materialKeys[(cell >>> 24) - 1];
    if (!byRawKey.has(rawKey)) {
      byRawKey.set(rawKey, resolveStampMaterial(rawKey, table, assetId));
    }
  }

  const { bed, subjectCells, replacedBedVoxels } = decomposeWildernessBedAndSubject(grid, fullBounds);
  const bedBounds = occupiedBounds(bed.cells, grid);
  const subjectBounds = occupiedBounds(subjectCells, grid);
  const spanX = fullBounds.max[0] - fullBounds.min[0] + 1;
  const spanZ = fullBounds.max[2] - fullBounds.min[2] + 1;
  const axisXZ = spanX > spanZ * 1.15 ? [1, 0] : [0, 1];

  const files = new Map();
  const makeLayer = (name, cells, bounds) => {
    const bytes = Buffer.from(encodeCvox({
      dimX, dimY, dimZ,
      voxelSizeMeters: cellSizeM,
      packedCells: cells,
      materialKeys: grid.materialKeys,
      resolveSemantic: (key) => byRawKey.get(key),
    }));
    const sha256 = computeSha256Hex(bytes);
    const file = `${assetId}.${name}.${sha256.slice(0, 16)}.cvox`;
    files.set(file, bytes);
    return { file, sha256, voxelCount: bounds.count, boundsM: toMetreBounds(bounds, originM, cellSizeM) };
  };

  const bedLayer = makeLayer('bed', bed.cells, bedBounds);
  const subjectLayer = makeLayer('subject', subjectCells, subjectBounds);
  const provenanceDigest = createHash('sha256')
    .update(`${assetId}:${packId}:${bedLayer.sha256}:${subjectLayer.sha256}`)
    .digest('hex');

  const stamp = {
    schemaVersion: 1,
    sourceAssetId: assetId,
    sourcePackId: packId,
    scaleSemantic: row.scaleSemantic,
    previewOnlyMesh: row.previewOnlyMesh,
    axisXZ,
    ...readBedColumns(bed, originM, bedBounds, byRawKey),
    sockets,
    atomicSpec,
    geometry: {
      originM,
      dimensionsVoxels: [dimX, dimY, dimZ],
      activeBoundsM,
      activeVoxelCount: fullBounds.count,
      bed: bedLayer,
      subject: subjectLayer,
      replacedBedVoxels,
    },
    provenance: {
      extractionMode: 'wilderness_heightfield_split_v1',
      sourcePackId: packId,
      sourceSha256: provenanceDigest,
      resampledFromPitchM: grid.resampledFromPitchM,
      ingestionReviewStatus: row.reviewStatus,
      materialTableSha256: table.tableSha256,
      materials: Object.fromEntries([...byRawKey].sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) => [key, { key: value.key, id: value.id }])),
    },
  };

  return {
    id: assetId,
    stamp,
    files,
    jsonBuffer: Buffer.from(serializeTerrainStamp(stamp)),
  };
}

function buildPlacementMetadata(assetId, reviewRow, placementScope, validBeltIds) {
  const world = reviewRow?.world ?? {};
  const placement = world.placement ?? {};
  const integration = world.integration ?? {};
  const biomes = Array.isArray(world.biomes) ? [...world.biomes] : [];
  const beltSet = new Set();
  for (const biome of biomes) {
    for (const beltId of BIOME_TO_ATLAS_BELTS[biome] ?? []) {
      if (validBeltIds.has(beltId)) beltSet.add(beltId);
    }
  }
  return {
    placementScope,
    role: world.role ?? 'natural_landmark',
    biomes,
    biomeBelts: [...beltSet].sort(),
    zones: Array.isArray(world.zones) ? [...world.zones] : ['wilderness'],
    surface: placement.surface ?? 'ground',
    alignment: placement.alignment ?? 'surface_normal',
    slopeMaxDeg: placement.slopeMaxDeg ?? 25,
    baseProfile: integration.baseProfile ?? 'terrain',
    boundsM: Array.isArray(reviewRow?.boundsM) ? [...reviewRow.boundsM] : null,
  };
}

async function bundleStampEntry(id, rawBuffer, readLayerBytes, reviewRow, placementScope, validBeltIds) {
  const { geometry, sockets, atomicSpec, provenance, ...surface } = JSON.parse(rawBuffer.toString('utf8'));
  const { grid, heightDeltaMm, coverage, semanticMaterialIds } = surface;
  const size = grid.width * grid.depth;
  if (surface.schemaVersion !== 1 || surface.sourceAssetId !== id || surface.previewOnlyMesh !== false ||
      surface.scaleSemantic !== 'world_scale' || grid.cellSizeM !== TARGET_PITCH_M ||
      ![heightDeltaMm, coverage, semanticMaterialIds].every((a) => a.length === size) ||
      !coverage.includes(1) || coverage.some((c, i) => c === 0
        ? heightDeltaMm[i] !== 0 || semanticMaterialIds[i] !== 0
        : c !== 1 || !(semanticMaterialIds[i] > 0 && semanticMaterialIds[i] <= 32))) {
    throw new Error('Invalid surveyed surface for ' + id);
  }
  const subject = geometry.subject;
  if (subject.file !== id + '.subject.' + subject.sha256.slice(0, 16) + '.cvox') {
    throw new Error('Invalid subject path for ' + id);
  }
  const bytes = Buffer.from(await readLayerBytes(subject.file));
  const decoded = decodeCvox(bytes);
  if (computeSha256Hex(bytes) !== subject.sha256 ||
      decoded.cells.reduce((n, cell) => n + (cell !== 0), 0) !== subject.voxelCount ||
      [decoded.dimX, decoded.dimY, decoded.dimZ].some((v, i) => v !== geometry.dimensionsVoxels[i])) {
    throw new Error('Surveyed subject mismatch for ' + id);
  }
  const bed = geometry.bed;
  if (bed.file !== id + '.bed.' + bed.sha256.slice(0, 16) + '.cvox') {
    throw new Error('Invalid bed path for ' + id);
  }
  const bedBytes = Buffer.from(await readLayerBytes(bed.file));
  const support = decodeCvox(bedBytes);
  if (computeSha256Hex(bedBytes) !== bed.sha256 ||
      ['dimX', 'dimY', 'dimZ', 'voxelSizeMeters'].some((k) => decoded[k] !== support[k])) {
    throw new Error('Surveyed bed mismatch for ' + id);
  }
  let replaced = 0;
  for (let i = 0; i < support.cells.length; i += 1) {
    if (support.cells[i] && decoded.cells[i]) {
      replaced += 1;
      support.cells[i] = 0;
    }
  }
  if (replaced !== geometry.replacedBedVoxels) {
    throw new Error('Bed overlap mismatch for ' + id);
  }
  const bearing = Buffer.from(encodeCvox(support));
  return {
    sourceSha256: computeSha256Hex(rawBuffer),
    stampJson: JSON.stringify(surface),
    originM: geometry.originM,
    axisXZ: surface.axisXZ,
    referenceYM: surface.referenceYM,
    subjectSha256: subject.sha256,
    subjectCvox: bytes.toString('base64'),
    sockets,
    atomicSpec,
    bearingSha256: computeSha256Hex(bearing),
    bearingCvox: bearing.toString('base64'),
    metadata: buildPlacementMetadata(id, reviewRow, placementScope, validBeltIds),
  };
}

const { values } = parseArgs({ options: { check: { type: 'boolean' }, id: { type: 'string', multiple: true } } });
const catalog = JSON.parse(await readFile(catalogUrl, 'utf8'));
const reviewsDoc = JSON.parse(await readFile(reviewsUrl, 'utf8'));
const atlasDoc = JSON.parse(await readFile(atlasUrl, 'utf8'));
const reviewsById = new Map((reviewsDoc.entries ?? []).map((row) => [row.assetId, row]));
const validBeltIds = new Set((atlasDoc.belts ?? []).map((belt) => belt.id));
const table = loadSemanticMaterialTable();

const surveyedSet = new Set(terrainStampIds);
const filterIds = values.id?.length ? new Set(values.id) : null;
const wildernessRows = catalog.entries
  .filter((row) => row.integration?.mode === 'terrain_stamp' && !surveyedSet.has(row.assetId))
  .filter((row) => !filterIds || filterIds.has(row.assetId))
  .sort((a, b) => a.assetId.localeCompare(b.assetId));

const wantedPacks = new Set(wildernessRows.map((row) => row.evidence?.packId).filter(Boolean));
const packRecords = packSources().filter((record) => wantedPacks.has(record.packId));
const { descriptors } = await loadAssetCatalog(packRecords);
const packEntryById = new Map();
for (const descriptor of descriptors) {
  for (const entry of descriptor.entries) {
    packEntryById.set(entry.id, { packId: descriptor.packId, entry });
  }
}

const wildernessPackages = [];
for (const row of wildernessRows) {
  requireTerrainStampSource(catalog, row.assetId);
  const found = packEntryById.get(row.assetId);
  if (!found) throw new Error(`Missing pack entry for terrain stamp: ${row.assetId}`);
  wildernessPackages.push(buildWildernessStampPackage(row, found.packId, found.entry, table));
}

const stampsDirPath = fileURLToPath(sourceDir);
if (values.check) {
  for (const pkg of wildernessPackages) {
    for (const [filename, bytes] of [...pkg.files, [`${pkg.id}.json`, pkg.jsonBuffer]]) {
      const existing = await readFile(path.join(stampsDirPath, filename));
      if (!existing.equals(bytes)) {
        let diffAt = 0;
        while (diffAt < existing.length && diffAt < bytes.length && existing[diffAt] === bytes[diffAt]) diffAt += 1;
        throw new Error(
          `Stale wilderness terrain stamp artifact: ${filename} (disk=${existing.length}B vs fresh=${bytes.length}B, firstDiff@${diffAt}: ${JSON.stringify(existing.subarray(Math.max(0, diffAt - 30), diffAt + 50).toString('utf8'))} !== ${JSON.stringify(bytes.subarray(Math.max(0, diffAt - 30), diffAt + 50).toString('utf8'))})`
        );
      }
    }
  }
  if (filterIds) {
    console.log('Verified filtered wilderness stamps:', wildernessPackages.map((p) => p.id).join(', '));
    process.exit(0);
  }
} else {
  await mkdir(stampsDirPath, { recursive: true });
  // Remove obsolete hash-named cvox artifacts for wilderness stamps before publishing fresh ones.
  const existingFiles = await readdir(stampsDirPath);
  const wildernessIdSet = new Set(wildernessPackages.map((pkg) => pkg.id));
  const keepFiles = new Set();
  for (const pkg of wildernessPackages) {
    keepFiles.add(`${pkg.id}.json`);
    for (const filename of pkg.files.keys()) keepFiles.add(filename);
  }
  for (const file of existingFiles) {
    const prefix = file.split('.')[0];
    if (wildernessIdSet.has(prefix) && !keepFiles.has(file)) {
      await rm(path.join(stampsDirPath, file), { force: true });
    }
  }
  const staging = await mkdtemp(path.join(stampsDirPath, '.wilderness-stamp-'));
  try {
    for (const pkg of wildernessPackages) {
      for (const [filename, bytes] of [...pkg.files, [`${pkg.id}.json`, pkg.jsonBuffer]]) {
        const staged = path.join(staging, filename);
        await writeFile(staged, bytes);
        await rename(staged, path.join(stampsDirPath, filename));
      }
    }
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

// 1. Capital / road-verge surveyed stamps remain in `entries` for 100% R6 local detail parity.
const entries = {};
for (const id of terrainStampIds) {
  requireTerrainStampSource(catalog, id);
  const raw = await readFile(new URL(id + '.json', sourceDir));
  entries[id] = await bundleStampEntry(
    id,
    raw,
    (file) => readFile(new URL(file, sourceDir)),
    reviewsById.get(id),
    'road_verge',
    validBeltIds
  );
}

// 2. All 21 wilderness biome / ruin / waterway / geothermal / subterranean stamps in `wildernessEntries`.
const wildernessEntries = {};
for (const pkg of wildernessPackages) {
  wildernessEntries[pkg.id] = await bundleStampEntry(
    pkg.id,
    pkg.jsonBuffer,
    async (file) => pkg.files.get(file),
    reviewsById.get(pkg.id),
    'wilderness',
    validBeltIds
  );
}

const totalCount = Object.keys(entries).length + Object.keys(wildernessEntries).length;
const body = JSON.stringify({
  schemaVersion: 1,
  stampCatalogCount: totalCount,
  entries,
  wildernessEntries,
}, null, 2) + '\n';

if (values.check) {
  if (await readFile(output, 'utf8') !== body) throw new Error('Stale local_stamps_v1.json');
} else {
  await writeFile(output, body);
}

console.log(
  'Local terrain stamps:',
  totalCount,
  `(road_verge=${Object.keys(entries).length}, wilderness=${Object.keys(wildernessEntries).length})`,
  'bytes:',
  Buffer.byteLength(body)
);
