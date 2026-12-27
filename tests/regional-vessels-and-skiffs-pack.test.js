/**
 * @file tests/regional-vessels-and-skiffs-pack.test.js
 * Contract, geometry integrity, grounding (LOD0 & LOD1), <= 2% bounds drift,
 * drawCalls <= 16, rawPruned === 0, canonical semantic material hygiene (zero matte_voxel,
 * zero static fluids), and source-hygiene verification for `pack_regional_vessels_and_skiffs`.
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
import { WorldContentRegistry } from '../src/registry/PolymorphicBaseClasses.js';
import pack, {
  PACK_ID,
  PACK_VERSION,
  PACK_DOMAIN,
  NINE_CANONICAL_POLITY_IDS,
  VESSEL_BIOME_LINKS,
  ENTRIES,
  buildAtomicBuffers,
} from '../src/content/packs/maritime/regional_vessels_and_skiffs/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(__dirname, '../src/content/packs/maritime/regional_vessels_and_skiffs');

const CANONICAL_MAT_KEYS = new Set(semanticTable.materials.map((m) => m.key));
const FORBIDDEN_MAT_KEYS = new Set(['matte_voxel', 'unknown_solid', 'water', 'oil', 'magma']);

const EXPECTED_VESSELS = [
  {
    id: 'vsl_mar_blacksail_raider_sloop',
    biome: 'coastal_saltmarsh_harbor',
    targetSizeM: { x: 2.5, y: 4.4, z: 6.2 },
    minVerts: 80000,
    minMats: 9,
  },
  {
    id: 'vsl_mir_mistfen_reed_punt_skiff',
    biome: 'mistfen_willow_mire',
    targetSizeM: { x: 1.7, y: 2.0, z: 4.6 },
    minVerts: 45000,
    minMats: 10,
  },
  {
    id: 'vsl_udk_karst_darkriver_barge',
    biome: 'deepwell_salt_karst_darkriver',
    targetSizeM: { x: 2.4, y: 2.3, z: 5.8 },
    minVerts: 60000,
    minMats: 9,
  },
  {
    id: 'vsl_alp_clifferry_cable_gondola',
    biome: 'highland_windswept_larch',
    targetSizeM: { x: 2.4, y: 3.6, z: 3.4 },
    minVerts: 80000,
    minMats: 11,
  },
];

const SPACED_MIDDOT = ' \u00b7 ';
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;

function assertFiniteArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite`);
  }
}

test('pack metadata, VESSEL_BIOME_LINKS, validateAssetPackDescriptor, load, and registerInto pass cleanly', async () => {
  assert.equal(PACK_ID, 'pack_regional_vessels_and_skiffs');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'maritime');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.domain, 'maritime');
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES.length, 4);
  assert.deepEqual(ENTRIES.map((e) => e.id), EXPECTED_VESSELS.map((v) => v.id));

  for (const v of EXPECTED_VESSELS) {
    assert.ok(Array.isArray(VESSEL_BIOME_LINKS[v.biome]), `missing biome key ${v.biome}`);
    assert.ok(VESSEL_BIOME_LINKS[v.biome].includes(v.id), `${v.biome} missing ${v.id}`);
    assert.ok(VESSEL_BIOME_LINKS.byEntryId[v.id].includes(v.biome), `byEntryId missing ${v.biome}`);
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

  const registry = new WorldContentRegistry();
  const count = pack.registerInto(registry);
  assert.equal(count, 4);
});

test('all 4 regional vessels satisfy finite buffers, yMin === 0 at LOD0 & LOD1, rawPruned === 0, <= 2% bounds drift, drawCalls <= 16, and zero matte_voxel or static fluids', () => {
  const origPrune = VoxelCraftGrid.prototype.pruneFloatingVoxels;
  let lastPruned = -1;
  VoxelCraftGrid.prototype.pruneFloatingVoxels = function patchedPrune(opts) {
    const res = origPrune.call(this, opts);
    lastPruned = res.pruned;
    return res;
  };

  try {
    for (const v of EXPECTED_VESSELS) {
      const entry = ENTRIES.find((e) => e.id === v.id);
      assert.ok(entry, `missing entry ${v.id}`);

      lastPruned = -1;
      const h0 = entry.buildVisual({ lodLevel: 0 });
      assert.ok(h0 && h0.object3D, `${v.id} missing object3D`);
      assert.equal(h0.craftTier, 'v3_mastercraft');
      assert.equal(h0.stats.hasBakedAO, true);
      assert.equal(lastPruned, 0, `${v.id} must prune 0 floating voxels (rawPruned === 0), got ${lastPruned}`);

      const h1 = entry.buildVisual({ lodLevel: 1 });
      assert.ok(h1 && h1.object3D, `${v.id} LOD1 missing object3D`);

      const atomic = buildAtomicBuffers(v.id, { lodLevel: 0 });
      assert.ok(Array.isArray(atomic.buffers) && atomic.buffers.length > 0);
      assert.ok(atomic.buffers.length <= 16, `${v.id} drawCalls ${atomic.buffers.length} must be <= 16`);
      assert.ok(atomic.buffers.length >= v.minMats, `${v.id} expected >= ${v.minMats} materials, got ${atomic.buffers.length}`);
      assert.ok(h0.stats.drawCalls <= 16, `${v.id} handle drawCalls ${h0.stats.drawCalls} must be <= 16`);

      for (const mk of atomic.voxelGrid.materialKeys) {
        assert.ok(CANONICAL_MAT_KEYS.has(mk), `${v.id} non-canonical materialKey "${mk}"`);
        assert.equal(FORBIDDEN_MAT_KEYS.has(mk), false, `${v.id} forbidden materialKey "${mk}"`);
      }

      let totalVerts = 0;
      let totalTris = 0;
      for (const buf of atomic.buffers) {
        assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${v.id} buffer non-canonical "${buf.materialKey}"`);
        assert.equal(FORBIDDEN_MAT_KEYS.has(buf.materialKey), false, `${v.id} buffer forbidden "${buf.materialKey}"`);
        assertFiniteArray(buf.positions, `${v.id}.${buf.materialKey}.positions`);
        assertFiniteArray(buf.normals, `${v.id}.${buf.materialKey}.normals`);
        assertFiniteArray(buf.colors, `${v.id}.${buf.materialKey}.colors`);
        assertFiniteArray(buf.indices, `${v.id}.${buf.materialKey}.indices`);

        const vCount = buf.positions.length / 3;
        assert.equal(buf.normals.length, buf.positions.length);
        assert.equal(buf.colors.length, buf.positions.length);
        assert.equal(buf.indices.length % 3, 0);
        for (let i = 0; i < buf.indices.length; i += 1) {
          assert.ok(buf.indices[i] < vCount, `${v.id}.${buf.materialKey} index out of bounds`);
        }
        totalVerts += vCount;
        totalTris += buf.indices.length / 3;
      }

      assert.ok(totalVerts >= v.minVerts, `${v.id} LOD0 verts ${totalVerts} below ${v.minVerts}`);
      assert.ok(totalTris > 0, `${v.id} has no triangles`);
      assert.ok(h0.stats.aoModulatedVertexRatio > 0.25, `${v.id} AO ratio too low: ${h0.stats.aoModulatedVertexRatio}`);
      assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < totalVerts, `${v.id} invalid LOD1 reduction`);

      // Grounding at BOTH LOD0 and LOD1
      assert.ok(Math.abs(h0.bounds.min.y) <= 0.001, `${v.id} LOD0 min.y must be 0, got ${h0.bounds.min.y}`);
      assert.ok(Math.abs(h1.bounds.min.y) <= 0.001, `${v.id} LOD1 min.y must be 0, got ${h1.bounds.min.y}`);

      // Strict <= 2% bounds drift between declared entry.bounds and built LOD0 bounds
      for (const axis of ['x', 'y', 'z']) {
        const declaredSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
        const builtSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
        const relDrift = Math.abs(builtSpan - declaredSpan) / Math.max(0.001, declaredSpan);
        assert.ok(relDrift <= 0.02, `${v.id} ${axis} span drift ${(relDrift * 100).toFixed(2)}% > 2%`);
        assert.ok(Math.abs(h0.bounds.min[axis] - entry.bounds.min[axis]) <= 0.005, `${v.id} min.${axis} mismatch`);
        assert.ok(Math.abs(h0.bounds.max[axis] - entry.bounds.max[axis]) <= 0.005, `${v.id} max.${axis} mismatch`);

        // Also match target brief proportions within 6%
        const briefDrift = Math.abs(builtSpan - v.targetSizeM[axis]) / v.targetSizeM[axis];
        assert.ok(briefDrift <= 0.06, `${v.id} ${axis} size ${builtSpan.toFixed(3)}m vs target ${v.targetSizeM[axis]}m`);
      }

      // Zero pre-baked static fluids
      assert.ok(Array.isArray(entry.fluidContainers) && entry.fluidContainers.length === 0);
      assert.ok(Array.isArray(entry.fluidSources) && entry.fluidSources.length === 0);

      // Idempotent dispose
      h0.dispose();
      h0.dispose();
      assert.equal(h0.disposed, true);
      h1.dispose();
    }
  } finally {
    VoxelCraftGrid.prototype.pruneFloatingVoxels = origPrune;
  }
});

test('source hygiene: zero three imports, zero spaced middots, zero Unicode emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.equal(files.length, 5);
  for (const fname of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, fname), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${fname} must not import three`);
    assert.equal(src.includes(SPACED_MIDDOT), false, `${fname} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${fname} must not contain Unicode emoji`);
  }
});
