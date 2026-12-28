/**
 * @file tests/harbor-and-shipyard-setpieces-pack.test.js
 * Contract, geometry integrity, grounding (LOD0 & LOD1), <= 2% bounds drift,
 * drawCalls <= 14, rawPruned === 0 (LOD0 & LOD1), canonical semantic material hygiene
 * (zero matte_voxel, zero static fluids), and source-hygiene verification for
 * `pack_harbor_and_shipyard_setpieces`.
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
  HARBOR_SETPIECE_LINKS,
  ENTRIES,
  buildAtomicBuffers,
} from '../src/content/packs/maritime/harbor_and_shipyard_setpieces/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(__dirname, '../src/content/packs/maritime/harbor_and_shipyard_setpieces');

const CANONICAL_MAT_KEYS = new Set(semanticTable.materials.map((m) => m.key));
const FORBIDDEN_MAT_KEYS = new Set(['matte_voxel', 'unknown_solid', 'water', 'oil', 'magma']);

const EXPECTED_SETPIECES = [
  {
    id: 'hrb_stone_tide_breakwater_beacon',
    targetSizeM: { x: 3.8, y: 6.4, z: 3.8 },
    minVerts: 80000,
    minMats: 11,
  },
  {
    id: 'hrb_shipwright_keel_slipway_cradle',
    targetSizeM: { x: 6.8, y: 3.4, z: 3.6 },
    minVerts: 90000,
    minMats: 11,
  },
  {
    id: 'hrb_harbor_customs_weigh_house',
    targetSizeM: { x: 4.8, y: 4.6, z: 4.0 },
    minVerts: 60000,
    minMats: 11,
  },
  {
    id: 'hrb_tidal_kelp_and_oyster_rack',
    targetSizeM: { x: 4.4, y: 2.6, z: 2.6 },
    minVerts: 65000,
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

test('pack metadata, HARBOR_SETPIECE_LINKS, validateAssetPackDescriptor, load, and registerInto pass cleanly', async () => {
  assert.equal(PACK_ID, 'pack_harbor_and_shipyard_setpieces');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'maritime');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.domain, 'maritime');
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES.length, 4);
  assert.deepEqual(ENTRIES.map((e) => e.id), EXPECTED_SETPIECES.map((s) => s.id));

  for (const target of ['coastal_saltmarsh_harbor', 'coastal_harbor', 'kingdom_greyharbor_south']) {
    assert.ok(Array.isArray(HARBOR_SETPIECE_LINKS[target]), `missing HARBOR_SETPIECE_LINKS.${target}`);
    for (const s of EXPECTED_SETPIECES) {
      assert.ok(HARBOR_SETPIECE_LINKS[target].includes(s.id), `${target} missing ${s.id}`);
      assert.ok(HARBOR_SETPIECE_LINKS.byEntryId[s.id].includes(target), `byEntryId.${s.id} missing ${target}`);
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

  const registry = new WorldContentRegistry();
  const count = pack.registerInto(registry);
  assert.equal(count, 4);
});

test('all 4 harbor setpieces satisfy finite buffers, yMin === 0 at LOD0 & LOD1, rawPruned === 0 at LOD0 & LOD1, <= 2% bounds drift, drawCalls <= 14, and zero matte_voxel or static fluids', () => {
  const origPrune = VoxelCraftGrid.prototype.pruneFloatingVoxels;
  let pruneEvents = [];
  VoxelCraftGrid.prototype.pruneFloatingVoxels = function patchedPrune(opts) {
    const res = origPrune.call(this, opts);
    pruneEvents.push({ dims: [this.dimX, this.dimY, this.dimZ], pruned: res.pruned, kept: res.kept });
    return res;
  };

  try {
    for (const s of EXPECTED_SETPIECES) {
      const entry = ENTRIES.find((e) => e.id === s.id);
      assert.ok(entry, `missing entry ${s.id}`);

      pruneEvents = [];
      const h0 = entry.buildVisual({ lodLevel: 0 });
      assert.ok(h0 && h0.object3D, `${s.id} missing object3D`);
      assert.equal(h0.craftTier, 'v3_mastercraft');
      assert.equal(h0.stats.hasBakedAO, true);
      assert.ok(pruneEvents.length >= 2, `${s.id} must run LOD0 and LOD1 prune checks`);
      assert.equal(pruneEvents[0].pruned, 0, `${s.id} LOD0 rawPruned must be 0, got ${pruneEvents[0].pruned}`);
      assert.equal(pruneEvents[1].pruned, 0, `${s.id} LOD1 rawPruned must be 0, got ${pruneEvents[1].pruned}`);
      assert.equal(h0.stats.prunedFloatingVoxels, 0, `${s.id} stats.prunedFloatingVoxels must be 0`);
      assert.equal(h0.stats.lod1PrunedFloatingVoxels, 0, `${s.id} stats.lod1PrunedFloatingVoxels must be 0`);

      const h1 = entry.buildVisual({ lodLevel: 1 });
      assert.ok(h1 && h1.object3D, `${s.id} LOD1 missing object3D`);

      const atomic = buildAtomicBuffers(s.id, { lodLevel: 0 });
      assert.ok(Array.isArray(atomic.buffers) && atomic.buffers.length > 0);
      assert.ok(atomic.buffers.length <= 14, `${s.id} drawCalls ${atomic.buffers.length} must be <= 14`);
      assert.ok(atomic.buffers.length >= s.minMats, `${s.id} expected >= ${s.minMats} materials, got ${atomic.buffers.length}`);
      assert.ok(h0.stats.drawCalls <= 14, `${s.id} handle drawCalls ${h0.stats.drawCalls} must be <= 14`);

      for (const mk of atomic.voxelGrid.materialKeys) {
        assert.ok(CANONICAL_MAT_KEYS.has(mk), `${s.id} non-canonical materialKey "${mk}"`);
        assert.equal(FORBIDDEN_MAT_KEYS.has(mk), false, `${s.id} forbidden materialKey "${mk}"`);
      }

      let totalVerts = 0;
      let totalTris = 0;
      for (const buf of atomic.buffers) {
        assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${s.id} buffer non-canonical "${buf.materialKey}"`);
        assert.equal(FORBIDDEN_MAT_KEYS.has(buf.materialKey), false, `${s.id} buffer forbidden "${buf.materialKey}"`);
        assertFiniteArray(buf.positions, `${s.id}.${buf.materialKey}.positions`);
        assertFiniteArray(buf.normals, `${s.id}.${buf.materialKey}.normals`);
        assertFiniteArray(buf.colors, `${s.id}.${buf.materialKey}.colors`);
        assertFiniteArray(buf.indices, `${s.id}.${buf.materialKey}.indices`);

        const vCount = buf.positions.length / 3;
        assert.equal(buf.normals.length, buf.positions.length);
        assert.equal(buf.colors.length, buf.positions.length);
        assert.equal(buf.indices.length % 3, 0);
        for (let i = 0; i < buf.indices.length; i += 1) {
          assert.ok(buf.indices[i] < vCount, `${s.id}.${buf.materialKey} index out of bounds`);
        }
        totalVerts += vCount;
        totalTris += buf.indices.length / 3;
      }

      assert.ok(totalVerts >= s.minVerts, `${s.id} LOD0 verts ${totalVerts} below ${s.minVerts}`);
      assert.ok(totalTris > 0, `${s.id} has no triangles`);
      assert.ok(h0.stats.aoModulatedVertexRatio > 0.25, `${s.id} AO ratio too low: ${h0.stats.aoModulatedVertexRatio}`);
      assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < totalVerts, `${s.id} invalid LOD1 reduction`);

      // Grounding at BOTH LOD0 and LOD1
      assert.ok(Math.abs(h0.bounds.min.y) <= 0.001, `${s.id} LOD0 min.y must be 0, got ${h0.bounds.min.y}`);
      assert.ok(Math.abs(h1.bounds.min.y) <= 0.001, `${s.id} LOD1 min.y must be 0, got ${h1.bounds.min.y}`);

      // Strict <= 2% bounds drift between declared entry.bounds and built LOD0 bounds
      for (const axis of ['x', 'y', 'z']) {
        const declaredSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
        const builtSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
        const relDrift = Math.abs(builtSpan - declaredSpan) / Math.max(0.001, declaredSpan);
        assert.ok(relDrift <= 0.02, `${s.id} ${axis} span drift ${(relDrift * 100).toFixed(2)}% > 2%`);
        assert.ok(Math.abs(h0.bounds.min[axis] - entry.bounds.min[axis]) <= 0.005, `${s.id} min.${axis} mismatch`);
        assert.ok(Math.abs(h0.bounds.max[axis] - entry.bounds.max[axis]) <= 0.005, `${s.id} max.${axis} mismatch`);

        // Also match target brief proportions within 6%
        const briefDrift = Math.abs(builtSpan - s.targetSizeM[axis]) / s.targetSizeM[axis];
        assert.ok(briefDrift <= 0.06, `${s.id} ${axis} size ${builtSpan.toFixed(3)}m vs target ${s.targetSizeM[axis]}m`);
      }

      // Closed atomicSpec whitelist & zero pre-baked static fluids
      assert.ok(Array.isArray(entry.fluidContainers) && entry.fluidContainers.length === 0);
      assert.ok(Array.isArray(entry.fluidSources) && entry.fluidSources.length === 0);
      if (entry.atomicSpec) {
        const allowed = new Set(['version', 'ports', 'item']);
        for (const k of Object.keys(entry.atomicSpec)) {
          assert.ok(allowed.has(k), `${s.id} atomicSpec has disallowed key: ${k}`);
        }
      }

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
