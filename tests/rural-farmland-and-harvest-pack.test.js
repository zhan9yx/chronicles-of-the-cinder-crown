/**
 * @file tests/rural-farmland-and-harvest-pack.test.js
 * Contract, geometry integrity, grounding, bounds drift, material hygiene,
 * LOD0 & LOD1 zero-floating check, and source-hygiene verification for
 * `pack_rural_farmland_and_harvest` (4 pastoral countryside landmarks).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import semanticTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import pack, {
  PACK_ID,
  PACK_VERSION,
  PACK_DOMAIN,
  NINE_CANONICAL_POLITY_IDS,
  FARMLAND_BIOME_LINKS,
  ENTRIES,
  buildAtomicBuffers,
} from '../src/content/packs/buildings_rural/rural_farmland_and_harvest/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(__dirname, '../src/content/packs/buildings_rural/rural_farmland_and_harvest');

const CANONICAL_MAT_KEYS = new Set(semanticTable.materials.map((m) => m.key));
const FORBIDDEN_MAT_KEYS = new Set(['matte_voxel', 'unknown_solid', 'water', 'oil', 'magma']);

const EXPECTED_IDS = [
  'frm_dawncrest_stone_winepress_barn',
  'frm_alluvial_windmill_grain_silo',
  'frm_meadow_shepherd_stone_sheepfold',
  'frm_orchard_apple_harvest_cart_and_stall',
];

const EXPECTED_BIOMES = [
  'dawncrest_alluvial_farmland',
  'windward_meadows',
  'alluvial',
];

function assertFiniteArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite`);
  }
}

test('pack metadata, FARMLAND_BIOME_LINKS, and validateAssetPackDescriptor pass cleanly', async () => {
  assert.equal(PACK_ID, 'pack_rural_farmland_and_harvest');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'furnishings');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES.length, 4);
  assert.deepEqual(ENTRIES.map((e) => e.id), EXPECTED_IDS);

  for (const biome of EXPECTED_BIOMES) {
    assert.ok(Array.isArray(FARMLAND_BIOME_LINKS[biome]), `missing biome link ${biome}`);
    assert.equal(FARMLAND_BIOME_LINKS[biome].length, 4);
    for (const id of EXPECTED_IDS) {
      assert.ok(FARMLAND_BIOME_LINKS[biome].includes(id), `${biome} missing ${id}`);
    }
  }

  const report = validateAssetPackDescriptor(pack);
  assert.equal(
    report.ok,
    true,
    `validateAssetPackDescriptor errors: ${JSON.stringify(report.errors)}`
  );
  assert.equal(report.errors.length, 0);

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('source hygiene: zero three imports, zero spaced middots, zero Unicode emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.ok(files.includes('index.js'));
  assert.equal(files.length, 5);

  const emojiRe = /\p{Extended_Pictographic}/u;
  const threeImportRe = /(?:from\s+['"]three['"]|import\s*\(\s*['"]three['"]\s*\)|require\s*\(\s*['"]three['"]\s*\))/;

  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(threeImportRe.test(src), false, `${file} must not import three`);
    assert.equal(src.includes(' \u00b7 '), false, `${file} must not contain spaced middot`);
    assert.equal(emojiRe.test(src), false, `${file} must not contain Unicode emoji`);
  }
});

test('all 4 farmland landmarks pass LOD0 & LOD1 grounding, rawPruned === 0, <= 2% bounds drift, drawCalls <= 14, zero matte_voxel, zero static fluids', () => {
  const origPrune = VoxelCraftGrid.prototype.pruneFloatingVoxels;
  let lastPruned = -1;
  VoxelCraftGrid.prototype.pruneFloatingVoxels = function patchedPrune(opts) {
    const res = origPrune.call(this, opts);
    lastPruned = res.pruned;
    return res;
  };

  try {
    for (const entry of ENTRIES) {
      lastPruned = -1;
      const handle = entry.build({ lodLevel: 0 });
      assert.ok(handle && handle.object3D, `${entry.id} build() must return handle`);
      assert.equal(handle.craftTier, 'v3_mastercraft');
      assert.equal(lastPruned, 0, `${entry.id} LOD0 must prune 0 floating voxels`);

      const atomic = buildAtomicBuffers(entry.id, { lodLevel: 0 });
      assert.ok(Array.isArray(atomic.buffers) && atomic.buffers.length > 0);
      assert.ok(atomic.buffers.length <= 14, `${entry.id} drawCalls ${atomic.buffers.length} must be <= 14`);
      assert.ok(atomic.buffers.length >= 8, `${entry.id} should use >= 8 distinct PBR materials, got ${atomic.buffers.length}`);

      for (const mk of atomic.voxelGrid.materialKeys) {
        assert.ok(CANONICAL_MAT_KEYS.has(mk), `${entry.id} non-canonical materialKey "${mk}"`);
        assert.equal(FORBIDDEN_MAT_KEYS.has(mk), false, `${entry.id} forbidden materialKey "${mk}"`);
      }

      let totalVerts = 0;
      let totalTris = 0;
      for (const buf of atomic.buffers) {
        assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} buffer non-canonical "${buf.materialKey}"`);
        assert.equal(FORBIDDEN_MAT_KEYS.has(buf.materialKey), false, `${entry.id} buffer forbidden "${buf.materialKey}"`);
        assertFiniteArray(buf.positions, `${entry.id}.${buf.materialKey}.positions`);
        assertFiniteArray(buf.normals, `${entry.id}.${buf.materialKey}.normals`);
        assertFiniteArray(buf.colors, `${entry.id}.${buf.materialKey}.colors`);
        assertFiniteArray(buf.indices, `${entry.id}.${buf.materialKey}.indices`);

        const vCount = buf.positions.length / 3;
        assert.equal(buf.normals.length, buf.positions.length);
        assert.equal(buf.colors.length, buf.positions.length);
        assert.equal(buf.indices.length % 3, 0);
        for (let i = 0; i < buf.indices.length; i += 1) {
          assert.ok(buf.indices[i] < vCount, `${entry.id}.${buf.materialKey} index out of bounds`);
        }
        totalVerts += vCount;
        totalTris += buf.indices.length / 3;
      }

      assert.ok(totalVerts > 50000, `${entry.id} vertex count ${totalVerts} below mastercraft bar`);
      assert.ok(totalTris > 25000, `${entry.id} triangle count ${totalTris} below mastercraft bar`);

      // Grounding and <= 2% bounds drift check (exact match <= 0.0005m)
      const { min, max } = handle.bounds;
      assert.equal(min.y, 0, `${entry.id} LOD0 min.y must be exactly 0`);
      for (const axis of ['x', 'y', 'z']) {
        const declSpan = Math.max(0.01, entry.bounds.max[axis] - entry.bounds.min[axis]);
        const minDriftPct = Math.abs(min[axis] - entry.bounds.min[axis]) / declSpan;
        const maxDriftPct = Math.abs(max[axis] - entry.bounds.max[axis]) / declSpan;
        assert.ok(minDriftPct <= 0.02, `${entry.id} min.${axis} drift ${(minDriftPct * 100).toFixed(2)}% > 2%`);
        assert.ok(maxDriftPct <= 0.02, `${entry.id} max.${axis} drift ${(maxDriftPct * 100).toFixed(2)}% > 2%`);
        assert.ok(Math.abs(min[axis] - entry.bounds.min[axis]) <= 0.0005, `${entry.id} min.${axis} exact drift`);
        assert.ok(Math.abs(max[axis] - entry.bounds.max[axis]) <= 0.0005, `${entry.id} max.${axis} exact drift`);
      }

      // Dry closed-shell fluid container check (zero static water voxels!)
      if (entry.id === 'frm_meadow_shepherd_stone_sheepfold' || entry.id === 'frm_dawncrest_stone_winepress_barn') {
        assert.ok(Array.isArray(entry.fluidContainers) && entry.fluidContainers.length === 1);
        assert.equal(entry.fluidContainers[0].closedShell, true);
        assert.equal(entry.fluidContainers[0].dryShell, true);
        assert.equal(entry.fluidContainers[0].initialMass, 0);
      }

      // LOD1 downsampling integrity: rawPruned === 0, min.y === 0, drawCalls <= 14
      const g1 = atomic.voxelGrid.downsample(2);
      const prune1 = origPrune.call(g1, { policy: 'ground' });
      assert.equal(prune1.pruned, 0, `${entry.id} LOD1 must prune 0 floating voxels, got ${prune1.pruned}`);

      const lod1 = entry.build({ lodLevel: 1 });
      const atomic1 = buildAtomicBuffers(entry.id, { lodLevel: 1 });
      assert.equal(lod1.bounds.min.y, 0, `${entry.id} LOD1 min.y must be exactly 0`);
      assert.ok(atomic1.buffers.length <= 14, `${entry.id} LOD1 drawCalls ${atomic1.buffers.length} must be <= 14`);
      assert.ok(lod1.stats.vertexCount > 0 && lod1.stats.vertexCount < totalVerts);

      handle.dispose();
      lod1.dispose();
    }
  } finally {
    VoxelCraftGrid.prototype.pruneFloatingVoxels = origPrune;
  }
});
