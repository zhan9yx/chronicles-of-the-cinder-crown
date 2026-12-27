import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  CANONICAL_KIT_BUILDERS,
  buildCanonicalKitGrid,
} from '../scripts/export/surface-kit/canonical-kits.mjs';
import {
  FORBIDDEN_FLUID_PLACEHOLDERS,
  extractTopColumns,
  validateSurfaceKitGrid,
  validateSurfaceKitSidecar,
} from '../scripts/export/surface-kit/schema.mjs';
import { compileSurfaceKit } from '../scripts/export/surface-kit/compile-surface-kits.mjs';
import { decodePngHeader } from '../scripts/export/lib/png-encoder.mjs';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const FORBIDDEN_FLUID_SET = new Set(FORBIDDEN_FLUID_PLACEHOLDERS);

const NEW_KITS = Object.freeze([
  {
    id: 'surf_underdark_mycelium_basalt',
    layerIndex: 100,
    edgeCodes: ['UD1', 'UD1', 'UD1', 'UD1'],
    heightRangeMm: [-180, 180],
    supportsWetness: true,
    supportsSnow: false,
    expectedMaterials: ['stone', 'soil', 'foliage', 'emissive_rune'],
    dominantMaterial: 'stone',
    minDominantShare: 0.50,
    maxEmissiveShare: 0.12,
  },
  {
    id: 'surf_karst_salt_flagstone',
    layerIndex: 101,
    edgeCodes: ['KS1', 'KS1', 'KS1', 'KS1'],
    heightRangeMm: [-180, 180],
    supportsWetness: true,
    supportsSnow: false,
    expectedMaterials: ['stone', 'ashlar', 'glaze', 'plaster', 'sand'],
    forbiddenExtra: ['snow', 'ice'],
    minLimestoneShare: 0.50, // stone + ashlar
  },
  {
    id: 'surf_cinder_scoria_ashfloor',
    layerIndex: 102,
    edgeCodes: ['CS1', 'CS1', 'CS1', 'CS1'],
    heightRangeMm: [-180, 180],
    supportsWetness: true,
    supportsSnow: false,
    expectedMaterials: ['stone', 'sand', 'soil', 'emissive_rune'],
    dominantMaterial: 'stone',
    minDominantShare: 0.30,
    maxEmissiveShare: 0.03, // restrained volcanic embers, never neon soup
  },
]);

function makeSidecar(meta, detectedMaterials) {
  return {
    schemaVersion: 1,
    id: meta.id,
    sizeM: [4, 4],
    grid: [80, 80],
    voxelSizeM: 0.05,
    zones: ['natural'],
    grades: [],
    orientation: 'world_xz',
    seamlessMode: 'tile_xz',
    edgeCodes: meta.edgeCodes,
    semanticMaterials: detectedMaterials,
    heightRangeMm: meta.heightRangeMm,
    supportsWetness: meta.supportsWetness,
    supportsSnow: meta.supportsSnow,
    layerIndex: meta.layerIndex,
  };
}

function materialCounts(columns) {
  const counts = {};
  for (let i = 0; i < columns.semanticMaterialKeys.length; i += 1) {
    const k = columns.semanticMaterialKeys[i];
    counts[k] = (counts[k] ?? 0) + 1;
  }
  return counts;
}

test('all 3 underdark, karst, and volcanic surface kits are registered and pass strict 80x80 tile_xz contracts', () => {
  for (const meta of NEW_KITS) {
    assert.equal(typeof CANONICAL_KIT_BUILDERS[meta.id], 'function', `Missing builder for ${meta.id}`);

    const grid = buildCanonicalKitGrid(meta.id);
    assert.equal(grid.dimX, 80, `${meta.id}: dimX must be 80`);
    assert.equal(grid.dimZ, 80, `${meta.id}: dimZ must be 80`);
    assert.ok(Math.abs(grid.voxelSizeMeters - 0.05) < 1e-9, `${meta.id}: voxelSizeMeters must be 0.05`);

    const cols = extractTopColumns(grid);
    assert.equal(cols.coveredCount, 6400, `${meta.id}: expected 6400/6400 column coverage`);
    assert.ok(
      cols.distinctColorCount >= 24,
      `${meta.id}: expected >= 24 distinct top-surface RGB shades, got ${cols.distinctColorCount}`
    );
    assert.deepEqual(cols.materialErrors, [], `${meta.id}: unexpected material errors`);
    assert.deepEqual(cols.forbiddenMaterialsFound, [], `${meta.id}: forbidden fluid placeholder detected`);

    // Zero matte_voxel, zero unknown_solid, zero fluid placeholders across ALL occupied voxels
    // (Note: VoxelCraftGrid pre-seeds unused materialKeys[0] = 'matte_voxel' in its constructor.)
    let occupiedMatteVoxels = 0;
    let occupiedUnknownVoxels = 0;
    for (let i = 0; i < grid.cells.length; i += 1) {
      const cell = grid.cells[i];
      if (!cell) continue;
      const matKey = grid.materialKeys[(cell >>> 24) - 1];
      if (matKey === 'matte_voxel') occupiedMatteVoxels += 1;
      if (matKey === 'unknown_solid') occupiedUnknownVoxels += 1;
      assert.ok(!FORBIDDEN_FLUID_SET.has(matKey), `${meta.id}: forbidden fluid placeholder "${matKey}" in occupied cell`);
    }
    assert.equal(occupiedMatteVoxels, 0, `${meta.id}: found ${occupiedMatteVoxels} occupied matte_voxel cells`);
    assert.equal(occupiedUnknownVoxels, 0, `${meta.id}: found ${occupiedUnknownVoxels} occupied unknown_solid cells`);
    if (meta.forbiddenExtra) {
      for (const forb of meta.forbiddenExtra) {
        assert.ok(
          !cols.detectedMaterials.includes(forb),
          `${meta.id}: unexpected material "${forb}" in top surface`
        );
      }
    }

    // Zero NaN / non-finite height deltas
    for (let i = 0; i < cols.heightDeltaMm.length; i += 1) {
      assert.ok(Number.isFinite(cols.heightDeltaMm[i]), `${meta.id}: non-finite heightDeltaMm at ${i}`);
      assert.ok(Number.isFinite(cols.topY[i]), `${meta.id}: non-finite topY at ${i}`);
    }

    // Sidecar and seam validation
    const sidecar = makeSidecar(meta, cols.detectedMaterials);
    const sidecarCheck = validateSurfaceKitSidecar(sidecar);
    assert.equal(sidecarCheck.valid, true, `${meta.id} sidecar invalid: ${sidecarCheck.errors.join('; ')}`);

    const gridCheck = validateSurfaceKitGrid(grid, sidecar, cols, {
      maxSeamHeightDeltaVoxels: 2,
      maxMeanSeamHeightDeltaVoxels: 0.6,
      maxMeanSeamColorDeltaRgb: 48,
    });
    assert.equal(gridCheck.valid, true, `${meta.id} grid/seam invalid: ${gridCheck.errors.join('; ')}`);
    assert.ok(gridCheck.seamMetrics.xSeam.maxHeightDeltaVoxels <= 2);
    assert.ok(gridCheck.seamMetrics.zSeam.maxHeightDeltaVoxels <= 2);

    // Ensure no harsh cliffs anywhere internally or across wrapped edges
    let maxAdjStep = 0;
    let xMatMatch = 0;
    let zMatMatch = 0;
    for (let z = 0; z < 80; z += 1) {
      if (cols.semanticMaterialKeys[z * 80 + 0] === cols.semanticMaterialKeys[z * 80 + 79]) xMatMatch += 1;
      for (let x = 0; x < 80; x += 1) {
        const cur = cols.topY[z * 80 + x];
        const nx = cols.topY[z * 80 + ((x + 1) % 80)];
        const nz = cols.topY[((z + 1) % 80) * 80 + x];
        maxAdjStep = Math.max(maxAdjStep, Math.abs(cur - nx), Math.abs(cur - nz));
      }
    }
    for (let x = 0; x < 80; x += 1) {
      if (cols.semanticMaterialKeys[x] === cols.semanticMaterialKeys[79 * 80 + x]) zMatMatch += 1;
    }
    assert.ok(maxAdjStep <= 2, `${meta.id}: max wrapped adjacent height step ${maxAdjStep} exceeds 2 voxels`);
    assert.ok(xMatMatch >= 52, `${meta.id}: weak X wrap material band continuity (${xMatMatch}/80)`);
    assert.ok(zMatMatch >= 52, `${meta.id}: weak Z wrap material band continuity (${zMatMatch}/80)`);

    // Verify expected semantic composition and artistic restraint
    const counts = materialCounts(cols);
    for (const reqMat of meta.expectedMaterials) {
      assert.ok((counts[reqMat] ?? 0) > 0, `${meta.id}: missing expected material "${reqMat}"`);
    }
    if (meta.dominantMaterial) {
      const share = (counts[meta.dominantMaterial] ?? 0) / 6400;
      assert.ok(
        share >= meta.minDominantShare,
        `${meta.id}: dominant material "${meta.dominantMaterial}" share ${share.toFixed(3)} < ${meta.minDominantShare}`
      );
    }
    if (meta.minLimestoneShare) {
      const limeShare = ((counts.stone ?? 0) + (counts.ashlar ?? 0)) / 6400;
      assert.ok(
        limeShare >= meta.minLimestoneShare,
        `${meta.id}: karst limestone share ${limeShare.toFixed(3)} < ${meta.minLimestoneShare}`
      );
    }
    if (meta.maxEmissiveShare !== undefined) {
      const emShare = (counts.emissive_rune ?? 0) / 6400;
      assert.ok(
        emShare > 0 && emShare <= meta.maxEmissiveShare,
        `${meta.id}: emissive_rune share ${emShare.toFixed(3)} must be in (0, ${meta.maxEmissiveShare}]`
      );
    }
  }
});

test('all 3 new surface kits compile deterministically to valid 160x160 and 320x320 PBR PNGs with unit normals', () => {
  for (const meta of NEW_KITS) {
    const gridA = buildCanonicalKitGrid(meta.id);
    const gridB = buildCanonicalKitGrid(meta.id);
    const colsA = extractTopColumns(gridA);
    const sidecar = makeSidecar(meta, colsA.detectedMaterials);

    const c160A = compileSurfaceKit({ grid: gridA, sidecar }, { resolution: 160 });
    const c160B = compileSurfaceKit({ grid: gridB, sidecar }, { resolution: 160 });
    assert.equal(c160A.baked.albedo.sha256, c160B.baked.albedo.sha256, `${meta.id}: non-deterministic albedo`);
    assert.equal(c160A.baked.normal.sha256, c160B.baked.normal.sha256, `${meta.id}: non-deterministic normal`);
    assert.equal(c160A.baked.ormh.sha256, c160B.baked.ormh.sha256, `${meta.id}: non-deterministic ormh`);

    const c320 = compileSurfaceKit({ grid: gridA, sidecar }, { resolution: 320 });
    for (const ch of ['albedo', 'normal', 'ormh']) {
      const hdr = decodePngHeader(c320.baked[ch].png);
      assert.equal(hdr.valid, true, `${meta.id} ${ch} 320 PNG invalid: ${hdr.errors.join('; ')}`);
      assert.equal(hdr.width, 320);
      assert.equal(hdr.height, 320);
      const rgba = c320.baked[ch].rgba;
      for (let i = 0; i < rgba.length; i += 1) {
        assert.ok(Number.isFinite(rgba[i]), `${meta.id} ${ch}: non-finite byte at ${i}`);
      }
    }

    // Verify tangent-space normals remain unit length across the base baked texture
    const nRgba = c160A.baked.normal.rgba;
    for (let i = 0; i < nRgba.length; i += 4) {
      const nx = (nRgba[i] / 255) * 2 - 1;
      const ny = (nRgba[i + 1] / 255) * 2 - 1;
      const nz = (nRgba[i + 2] / 255) * 2 - 1;
      const len = Math.hypot(nx, ny, nz);
      assert.ok(Math.abs(len - 1.0) < 0.03, `${meta.id}: non-unit normal len=${len}`);
    }
  }
});

test('character and dependency hygiene: zero spaced middots, zero emoji, zero three imports', async () => {
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  const targets = [
    'scripts/export/surface-kit/canonical-kits.mjs',
    'tests/underdark-surface-kits.test.js',
  ];
  for (const rel of targets) {
    const raw = await readFile(path.join(repoRoot, rel), 'utf8');
    assert.ok(!raw.includes(' \u00b7 '), `Disallowed spaced middot found in ${rel}`);
    assert.ok(!emojiRe.test(raw), `Disallowed Unicode emoji found in ${rel}`);
    if (rel.endsWith('canonical-kits.mjs')) {
      assert.ok(!/from\s+['"]three['"]/.test(raw), `Unexpected three import in ${rel}`);
    }
  }
});
