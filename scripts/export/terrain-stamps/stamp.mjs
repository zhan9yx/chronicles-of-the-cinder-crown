import { readFile } from 'node:fs/promises';
import { loadSemanticMaterialTable, resolveDeclaredMaterial } from '../lib/semantic-materials.mjs';
import { computeSha256Hex, encodeCvox } from '../lib/voxel-pack-format.mjs';
import { captureTerrainGeometry, sourcePackId } from './capture.mjs';

const ingestionCatalogUrl = new URL('../../../data/worldgen/landforms/catalog.v1.json', import.meta.url);
const axes = ['x', 'y', 'z'];
const tidyMetres = (n) => Number(n.toFixed(8));

export function requireTerrainStampSource(catalog, assetId) {
  if (catalog?.schemaVersion !== 1 || !Array.isArray(catalog.entries)) {
    throw new Error('Invalid Round 6 landform catalog');
  }
  const matches = catalog.entries.filter((row) => row?.assetId === assetId);
  if (!matches.length) throw new Error(`Unknown terrain stamp asset: ${assetId}`);
  if (matches.length !== 1) throw new Error(`Duplicate terrain stamp asset: ${assetId}`);
  const [row] = matches;
  if (row.scaleSemantic !== 'world_scale' || row.previewOnlyMesh !== false ||
      row.integration?.mode !== 'terrain_stamp') {
    throw new Error(`${assetId}: rejected stamp source (${row.scaleSemantic}/${row.integration?.mode})`);
  }
  return row;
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
    min[0] = Math.min(min[0], x);
    min[1] = Math.min(min[1], y);
    min[2] = Math.min(min[2], z);
    max[0] = Math.max(max[0], x);
    max[1] = Math.max(max[1], y);
    max[2] = Math.max(max[2], z);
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

function materialLookup(grid, table, assetId) {
  const byRawKey = new Map();
  for (const cell of grid.cells) {
    if (!cell) continue;
    const rawKey = grid.materialKeys[(cell >>> 24) - 1];
    if (byRawKey.has(rawKey)) continue;
    // The surveyed rural sources explicitly author their loam as `earth`.
    const material = resolveDeclaredMaterial(rawKey === 'earth' ? 'soil' : rawKey, table);
    if (!material || material.id === table.unknownSolid.id || material.isFluidPlaceholder) {
      throw new Error(`${assetId}: unapproved terrain material ${rawKey}`);
    }
    byRawKey.set(rawKey, material);
  }
  return byRawKey;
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

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const inputIndex = z * dimX + x;
      const sampleIndex = (z - minZ) * width + x - minX;
      const strideY = dimX * dimZ;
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

  // Reference the authored perimeter so placement can feather into the surrounding grade.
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

export async function extractTerrainStamp(assetId) {
  const row = requireTerrainStampSource(JSON.parse(await readFile(ingestionCatalogUrl, 'utf8')), assetId);
  if (row.evidence?.packId !== sourcePackId) {
    throw new Error(`${assetId}: catalog pack differs from the surveyed source pack`);
  }

  const { active, bed, axisXZ, sourceModule, sourceSha256 } = await captureTerrainGeometry(assetId);
  const grid = active.grid;
  const { dimX, dimY, dimZ, voxelSizeMeters: cellSizeM } = grid;
  if (cellSizeM !== bed.voxelSizeMeters || dimX !== bed.dimX || dimY !== bed.dimY || dimZ !== bed.dimZ ||
      bed.materialKeys.some((key, i) => key !== grid.materialKeys[i])) {
    throw new Error(`${assetId}: active geometry and bed no longer share one voxel grid`);
  }

  const fullBounds = occupiedBounds(grid.cells, grid);
  const originM = [
    tidyMetres(-(fullBounds.min[0] + fullBounds.max[0] + 1) * cellSizeM / 2),
    tidyMetres(-fullBounds.min[1] * cellSizeM),
    tidyMetres(-(fullBounds.min[2] + fullBounds.max[2] + 1) * cellSizeM / 2),
  ];
  const activeBoundsM = toMetreBounds(fullBounds, originM, cellSizeM);
  for (const edge of ['min', 'max']) {
    for (const [i, axis] of axes.entries()) {
      if (!Number.isFinite(active.bounds?.[edge]?.[axis]) ||
          Math.abs(active.bounds[edge][axis] - activeBoundsM[edge][i]) > 1e-6) {
        throw new Error(`${assetId}: geometry pivot does not match the active build`);
      }
    }
  }

  const subject = new Uint32Array(grid.cells.length);
  let replacedBedVoxels = 0;
  for (let i = 0; i < subject.length; i += 1) {
    if (grid.cells[i] === bed.cells[i]) continue;
    if (!grid.cells[i]) throw new Error(`${assetId}: subject cuts ground at voxel ${i}`);
    subject[i] = grid.cells[i];
    if (bed.cells[i]) replacedBedVoxels += 1;
  }

  const table = loadSemanticMaterialTable();
  const byRawKey = materialLookup(grid, table, assetId);
  // Bed materials may be covered completely by a subsequent authoring pass.
  for (const [rawKey, material] of materialLookup(bed, table, assetId)) byRawKey.set(rawKey, material);
  const bedBounds = occupiedBounds(bed.cells, bed);
  const subjectBounds = occupiedBounds(subject, grid);
  const files = new Map();
  const makeLayer = (name, cells, bounds) => {
    const bytes = encodeCvox({
      dimX, dimY, dimZ,
      voxelSizeMeters: cellSizeM,
      packedCells: cells,
      materialKeys: grid.materialKeys,
      resolveSemantic: (key) => byRawKey.get(key),
    });
    const sha256 = computeSha256Hex(bytes);
    const file = `${assetId}.${name}.${sha256.slice(0, 16)}.cvox`;
    files.set(file, bytes);
    return { file, sha256, voxelCount: bounds.count, boundsM: toMetreBounds(bounds, originM, cellSizeM) };
  };

  const stamp = {
    schemaVersion: 1,
    sourceAssetId: assetId,
    sourcePackId,
    scaleSemantic: row.scaleSemantic,
    previewOnlyMesh: row.previewOnlyMesh,
    axisXZ,
    ...readBedColumns(bed, originM, bedBounds, byRawKey),
    sockets: active.sockets,
    atomicSpec: active.atomicSpec,
    geometry: {
      originM,
      dimensionsVoxels: [dimX, dimY, dimZ],
      activeBoundsM,
      activeVoxelCount: fullBounds.count,
      bed: makeLayer('bed', bed.cells, bedBounds),
      subject: makeLayer('subject', subject, subjectBounds),
      replacedBedVoxels,
    },
    provenance: {
      sourceModule,
      sourceSha256,
      ingestionReviewStatus: row.reviewStatus,
      materialTableSha256: table.tableSha256,
      materials: Object.fromEntries([...byRawKey].sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) => [key, { key: value.key, id: value.id }])),
    },
  };
  return { stamp, files };
}

/** Format each sampled row on one line for review without a per-cell diff. */
export function serializeTerrainStamp(stamp) {
  const { width } = stamp.grid;
  const sampleFields = ['coverage', 'heightDeltaMm', 'semanticMaterialIds'];
  const contents = JSON.stringify({ ...stamp, ...Object.fromEntries(sampleFields.map((key) => [key, []])) }, null, 2);
  return `${sampleFields.reduce((json, key) => {
    const rows = [];
    for (let i = 0; i < stamp[key].length; i += width) {
      rows.push(`    ${stamp[key].slice(i, i + width).join(', ')}`);
    }
    return json.replace(`  "${key}": []`, `  "${key}": [\n${rows.join(',\n')}\n  ]`);
  }, contents)}\n`;
}
