/**
 * @file tests/regional-desert-oasis-pack.test.js
 * Contract, geometry integrity, material hygiene, and world-dimension verification
 * for `pack_regional_desert_oasis` (3 desert/canyon regional landmarks).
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
import pack, {
  PACK_ID,
  PACK_VERSION,
  PACK_DOMAIN,
  NINE_CANONICAL_POLITY_IDS,
  REGIONAL_BIOME_LINKS,
  ENTRIES,
  buildAtomicBuffers,
} from '../src/content/packs/buildings_rural/regional_desert_oasis/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(__dirname, '../src/content/packs/buildings_rural/regional_desert_oasis');

const CANONICAL_MAT_KEYS = new Set(semanticTable.materials.map((m) => m.key));
const FORBIDDEN_MAT_KEYS = new Set(['matte_voxel', 'unknown_solid', 'water', 'oil', 'magma']);

const EXPECTED_DIMS = {
  reg_des_oasis_caravanserai_inn: {
    w: [10.0, 12.2],
    d: [8.0, 10.2],
    h: [6.0, 7.2],
  },
  reg_des_windcatcher_wellhouse: {
    w: [4.8, 6.2],
    d: [4.8, 6.2],
    h: [7.5, 9.0],
  },
  reg_des_canyon_rockcut_shrine: {
    w: [6.0, 7.8],
    d: [4.6, 6.0],
    h: [5.6, 6.9],
  },
};

function assertFiniteArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite`);
  }
}

test('pack metadata, biome links, and validateAssetPackDescriptor pass cleanly', async () => {
  assert.equal(PACK_ID, 'pack_regional_desert_oasis');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'buildings_rural');
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.equal(ENTRIES.length, 3);

  for (const biome of ['amber_canyon_badlands', 'red_mesa', 'arid_desert']) {
    assert.ok(Array.isArray(REGIONAL_BIOME_LINKS[biome]), `missing biome link ${biome}`);
    assert.equal(REGIONAL_BIOME_LINKS[biome].length, 3);
  }

  const report = validateAssetPackDescriptor(pack);
  assert.equal(
    report.ok,
    true,
    `validateAssetPackDescriptor errors: ${JSON.stringify(report.errors)}`
  );

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 3);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('source hygiene: zero three imports, zero spaced middots, zero Unicode emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.ok(files.includes('index.js'));
  assert.equal(files.length, 4);

  const emojiRe = /\p{Extended_Pictographic}/u;
  const threeImportRe = /(?:from\s+['"]three['"]|import\s*\(\s*['"]three['"]\s*\)|require\s*\(\s*['"]three['"]\s*\))/;

  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(threeImportRe.test(src), false, `${file} must not import three`);
    assert.equal(src.includes(' \u00b7 '), false, `${file} must not contain spaced middot`);
    assert.equal(emojiRe.test(src), false, `${file} must not contain Unicode emoji`);
  }
});

test('all 3 desert/canyon landmarks build cleanly with grounded bounds, finite buffers, realistic dims, drawCalls <= 22, and canonical zero-matte PBR materials', () => {
  for (const entry of ENTRIES) {
    const handle = entry.build({ lodLevel: 0 });
    assert.ok(handle && handle.object3D, `${entry.id} build() must return handle`);
    assert.equal(handle.craftTier, 'v3_mastercraft');

    const atomic = buildAtomicBuffers(entry.id, { lodLevel: 0 });
    assert.ok(Array.isArray(atomic.buffers) && atomic.buffers.length > 0);
    assert.ok(atomic.buffers.length <= 22, `${entry.id} drawCalls ${atomic.buffers.length} must be <= 22`);
    assert.ok(atomic.buffers.length >= 8, `${entry.id} should use >= 8 distinct PBR materials, got ${atomic.buffers.length}`);

    // Verify voxel grid materialKeys are 100% canonical and non-banned
    for (const mk of atomic.voxelGrid.materialKeys) {
      assert.ok(CANONICAL_MAT_KEYS.has(mk), `${entry.id} non-canonical materialKey "${mk}"`);
      assert.equal(FORBIDDEN_MAT_KEYS.has(mk), false, `${entry.id} forbidden materialKey "${mk}"`);
    }

    // Verify buffers are finite and indexed validly, zero matte_voxel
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

    assert.ok(totalVerts > 10000, `${entry.id} vertex count ${totalVerts} too low for mastercraft`);
    assert.ok(totalTris > 5000, `${entry.id} triangle count ${totalTris} too low for mastercraft`);

    // Check grounding & realistic world dimensions
    const { min, max } = handle.bounds;
    assert.ok(Math.abs(min.y) <= 0.01, `${entry.id} min.y ${min.y} must be grounded near 0`);
    const w = max.x - min.x;
    const h = max.y - min.y;
    const d = max.z - min.z;
    const exp = EXPECTED_DIMS[entry.id];
    assert.ok(w >= exp.w[0] && w <= exp.w[1], `${entry.id} width ${w.toFixed(3)}m out of [${exp.w}]`);
    assert.ok(d >= exp.d[0] && d <= exp.d[1], `${entry.id} depth ${d.toFixed(3)}m out of [${exp.d}]`);
    assert.ok(h >= exp.h[0] && h <= exp.h[1], `${entry.id} height ${h.toFixed(3)}m out of [${exp.h}]`);

    // Check zero floating voxels remain
    const pruneCheck = atomic.voxelGrid.pruneFloatingVoxels({ policy: 'ground' });
    assert.equal(pruneCheck.pruned, 0, `${entry.id} must have 0 floating voxels`);

    // Dry closed-shell fluidContainers invariant for basin landmarks
    if (entry.id !== 'reg_des_canyon_rockcut_shrine') {
      assert.ok(Array.isArray(entry.fluidContainers) && entry.fluidContainers.length >= 1);
      for (const fc of entry.fluidContainers) {
        assert.equal(fc.closedShell, true);
        assert.equal(fc.dryShell, true);
        assert.equal(fc.initialMass, 0);
      }
    }

    // Confirm LOD1 downsampling works cleanly and stays grounded
    const lod1 = entry.build({ lodLevel: 1 });
    assert.ok(Math.abs(lod1.bounds.min.y) <= 0.05, `${entry.id} LOD1 min.y ${lod1.bounds.min.y} grounded`);
    assert.ok(lod1.stats.vertexCount > 0 && lod1.stats.vertexCount < totalVerts);

    handle.dispose();
    lod1.dispose();
  }
});
