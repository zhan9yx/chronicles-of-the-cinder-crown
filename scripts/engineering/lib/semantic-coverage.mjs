/**
 * Strict intake for occupied voxel materials. Grid palette indices are local,
 * 1-based and stored in the high byte. They are NOT semantic material IDs.
 */
import {
  loadSemanticMaterialTable,
  resolveDeclaredMaterial,
} from '../../export/lib/semantic-materials.mjs';

function audit(entryId, collect) {
  const table = loadSemanticMaterialTable();
  const errors = [];
  const counts = new Map();
  let voxelCount = 0;
  let unknownVoxelCount = 0;
  const fail = (message) => errors.push(`[semantic-materials] ${entryId}: ${message}`);

  function add(material, count, where) {
    if (!Number.isSafeInteger(count) || count <= 0 || !Number.isSafeInteger(voxelCount + count)) {
      fail(`${where}: expected a positive safe integer voxelCount`);
      return;
    }
    voxelCount += count;
    const key = typeof material === 'string' ? material : null;
    const prior = counts.get(key);
    if (prior) prior.count += count;
    else counts.set(key, { count, where });
  }

  collect(add, fail);
  if (!voxelCount) fail('no occupied voxels to verify');
  const materials = [];
  for (const [rawMaterialKey, { count, where }] of counts) {
    const mat = resolveDeclaredMaterial(rawMaterialKey, table);
    let reason;
    if (!mat) reason = 'missing or undeclared key';
    else if (mat.id === table.unknownSolid.id || mat.key === 'matte_voxel') reason = 'forbidden fallback';
    else if (mat.isFluidPlaceholder) reason = 'baked fluid placeholder';
    if (reason) {
      unknownVoxelCount += count;
      fail(`${where}: ${reason} ${JSON.stringify(rawMaterialKey)} (${count} voxels). ` +
        (mat?.isFluidPlaceholder
          ? 'Export the empty shell with runtime fluid ports.'
          : 'Use a key or alias in docs/architecture_research/semantic_material_table.json.'));
    }
    materials.push({
      rawMaterialKey, semanticId: mat?.id ?? null, semanticKey: mat?.key ?? null,
      matchedVia: mat?.matchedVia ?? null, unknown: Boolean(reason), voxelCount: count,
    });
  }
  materials.sort((a, b) => b.voxelCount - a.voxelCount);
  return { ok: !errors.length, errors, voxelCount, unknownVoxelCount, materials, tableSha256: table.tableSha256 };
}

/** Compact evidence from a trusted capture. Counts are not inferred from a palette. */
export function auditSemanticHistogram(rows, { entryId = 'asset' } = {}) {
  return audit(entryId, (add, fail) => {
    if (!Array.isArray(rows)) return fail('expected material histogram rows');
    for (const [i, row] of rows.entries()) add(row?.material, row?.voxelCount, `histogram[${i}]`);
  });
}

function collectGrid(grid, part, add, fail) {
  const cells = grid?.packedCells ?? grid?.cells;
  if (!(cells instanceof Uint32Array || Array.isArray(cells)) || !Array.isArray(grid?.materialKeys)) {
    return fail(`${part}: expected packed cells and a materialKeys array`);
  }
  const dims = [grid.dimX, grid.dimY, grid.dimZ];
  if (dims.some(d => d !== undefined) &&
      (!dims.every(d => Number.isSafeInteger(d) && d > 0) || cells.length !== dims[0] * dims[1] * dims[2])) {
    return fail(`${part}: cell count does not match grid dimensions`);
  }
  const counts = new Uint32Array(256);
  const first = new Uint32Array(256);
  const typed = cells instanceof Uint32Array;
  for (let i = 0; i < cells.length; i++) {
    const value = cells[i];
    if (!typed && (!Number.isInteger(value) || value < 0 || value > 0xffffffff)) {
      return fail(`${part}: invalid packed uint32 at cell ${i}`);
    }
    if (value === 0) continue;
    const id = value >>> 24;
    if (counts[id]++ === 0) first[id] = i;
  }
  for (let id = 0; id < counts.length; id++) {
    if (!counts[id]) continue;
    add(id ? grid.materialKeys[id - 1] : null, counts[id], `${part} cell ${first[id]} matId=${id}`);
  }
}

/** Accept a packed grid, an array of {partName,grid} captures, or hero voxel records. */
export function auditSemanticCoverage(input, { entryId = 'asset' } = {}) {
  return audit(entryId, (add, fail) => {
    if (!Array.isArray(input)) return collectGrid(input, 'root', add, fail);
    if (input[0]?.grid) {
      for (const [i, capture] of input.entries()) {
        collectGrid(capture?.grid, capture?.partName || `part[${i}]`, add, fail);
      }
    } else {
      for (let i = 0; i < input.length; i++) add(input[i]?.material, 1, `voxel[${i}]`);
    }
  });
}
