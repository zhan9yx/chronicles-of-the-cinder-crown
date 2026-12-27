/**
 * @file tests/traveling-merchants-and-camps-pack.test.js
 * Contract, geometry integrity, grounding (LOD0 & LOD1), zero pruned floating voxels,
 * <= 2% bounds drift, drawCalls <= 16, material hygiene, PackLoader registration,
 * and source-hygiene tests for `pack_traveling_merchants_and_camps` (4 stations).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_PACK_DOMAINS,
  CONTRACT_VERSION,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { PackLoader, registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { PlaceableInteriorFurnishingBase } from '../src/registry/PolymorphicBaseClasses.js';
import { extractPackEntries } from '../scripts/export/build-full-catalog-registry.mjs';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import pack, {
  PACK_ID,
  PACK_VERSION,
  PACK_DOMAIN,
  NINE_CANONICAL_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  ENCOUNTER_CAMP_BIOME_LINKS,
  ENTRIES,
  buildAtomicBuffers,
} from '../src/content/packs/props_wilds/traveling_merchants_and_camps/index.js';
import * as packMod from '../src/content/packs/props_wilds/traveling_merchants_and_camps/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(__dirname, '../src/content/packs/props_wilds/traveling_merchants_and_camps');

const CANONICAL_MAT_KEYS = new Set(semanticMaterialTable.materials.map((m) => m.key));
const FORBIDDEN_MAT_KEYS = new Set(['matte_voxel', 'unknown_solid', 'water', 'oil', 'magma']);

const EXPECTED_IDS = [
  'trv_apothecary_herb_wagon',
  'trv_tinker_clockwork_handcart',
  'trv_wayfarer_campfire_bivouac',
  'trv_bounty_guild_field_post',
];

const THREE_IMPORT_RE = /(?:from\s+['"]three['"]|import\s*\(\s*['"]three['"]\s*\)|require\s*\(\s*['"]three['"]\s*\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

function assertFiniteArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite`);
  }
}

test('source hygiene: zero three imports, zero spaced middots, zero Unicode emoji, zero matte_voxel literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.ok(files.includes('index.js'));
  assert.equal(files.length, 5);

  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${file} must not import three`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${file} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${file} must not contain Unicode emoji`);
    assert.equal(src.includes("'matte_voxel'"), false, `${file} must not reference matte_voxel`);
    assert.equal(src.includes('"matte_voxel"'), false, `${file} must not reference matte_voxel`);
  }
});

test('pack metadata, ENCOUNTER_CAMP_BIOME_LINKS, and validateAssetPackDescriptor pass cleanly', async () => {
  assert.equal(PACK_ID, 'pack_traveling_merchants_and_camps');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'furnishings');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN));
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(NINE_CANONICAL_POLITY_IDS.length, 9);
  for (const cls of PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  assert.equal(ENTRIES.length, 4);
  assert.deepEqual(ENTRIES.map((e) => e.id), EXPECTED_IDS);

  const linkKeys = Object.keys(ENCOUNTER_CAMP_BIOME_LINKS);
  assert.ok(linkKeys.length >= 6, 'expected open-world road & sub-biome links');
  const linkedIds = new Set();
  for (const biome of linkKeys) {
    const arr = ENCOUNTER_CAMP_BIOME_LINKS[biome];
    assert.ok(Array.isArray(arr) && arr.length >= 2, `${biome} should map to encounter stations`);
    for (const id of arr) {
      assert.ok(EXPECTED_IDS.includes(id), `${biome} references unknown station ${id}`);
      linkedIds.add(id);
    }
  }
  for (const id of EXPECTED_IDS) {
    assert.ok(linkedIds.has(id), `station ${id} missing from ENCOUNTER_CAMP_BIOME_LINKS`);
  }

  const report = validateAssetPackDescriptor(pack);
  assert.equal(
    report.ok,
    true,
    `validateAssetPackDescriptor errors: ${JSON.stringify(report.errors, null, 2)}`
  );
  assert.equal(report.errors.length, 0);

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 4);
  assert.deepEqual(extracted.map((e) => e.id), EXPECTED_IDS);

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  for (const inst of loaded.instances) {
    assert.ok(inst instanceof PlaceableInteriorFurnishingBase);
  }
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('PackLoader lazy loads and registers all 4 stations into mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: PACK_ID,
    domain: PACK_DOMAIN,
    packVersion: PACK_VERSION,
    modulePath: './props_wilds/traveling_merchants_and_camps/index.js',
    baseClassesUsed: [...PACK_BASE_CLASSES_USED],
    polityIds: [...NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(PACK_ID);
  assert.equal(record.packId, PACK_ID);
  assert.equal(record.entries.length, 4);

  const registered = [];
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(item) {
      assert.ok(item instanceof PlaceableInteriorFurnishingBase);
      registered.push(item.id);
    },
  };

  const summary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(summary.registeredCount, 4);
  assert.equal(registered.length, 4);

  loader.dispose();
  assert.equal(loader.isLoaded(PACK_ID), false);
});

test('all 4 stations build cleanly: finite buffers, grounded yMin===0 at LOD0 & LOD1, rawPruned===0, <=2% drift, drawCalls<=16, zero matte_voxel', () => {
  const origPrune = VoxelCraftGrid.prototype.pruneFloatingVoxels;
  let lastPruned = -1;
  VoxelCraftGrid.prototype.pruneFloatingVoxels = function patchedPrune(opts) {
    const res = origPrune.call(this, opts);
    lastPruned = res.pruned;
    return res;
  };

  try {
    for (const entry of ENTRIES) {
      assert.ok(entry.dimensions && entry.placement && entry.furnishingMeta);
      assert.equal(entry.placement.groundedAtY, 0);

      lastPruned = -1;
      const scope = new ResourceScope(`test:${entry.id}`);
      const handle = entry.buildVisual({ lodLevel: 0, scope });
      assert.equal(handle.craftTier, 'v3_mastercraft');
      assert.equal(lastPruned, 0, `${entry.id} pruned ${lastPruned} floating voxels during build`);
      assert.equal(handle.pruneStats.pruned, 0, `${entry.id} handle.pruneStats.pruned must be 0`);
      assert.ok(handle.stats.vertexCount > 40000, `${entry.id} vertexCount ${handle.stats.vertexCount} too low`);
      assert.ok(handle.stats.triangleCount > 20000, `${entry.id} triangleCount ${handle.stats.triangleCount} too low`);
      assert.ok(
        handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 16,
        `${entry.id} drawCalls=${handle.stats.drawCalls} must be <= 16`
      );
      assert.equal(handle.bounds.min.y, 0, `${entry.id} LOD0 minY=${handle.bounds.min.y} must be 0`);

      // <= 2% bounds drift check against declared entry.bounds & entry.dimensions
      const builtW = handle.bounds.max.x - handle.bounds.min.x;
      const builtH = handle.bounds.max.y - handle.bounds.min.y;
      const builtD = handle.bounds.max.z - handle.bounds.min.z;
      const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
      const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
      const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
      assert.ok(
        driftW <= 0.02 && driftH <= 0.02 && driftD <= 0.02,
        `${entry.id} bounds drift > 2%: w=${driftW.toFixed(4)} h=${driftH.toFixed(4)} d=${driftD.toFixed(4)}`
      );

      for (const axis of ['x', 'y', 'z']) {
        assert.ok(
          Math.abs(handle.bounds.min[axis] - entry.bounds.min[axis]) <= 0.0005,
          `${entry.id} min.${axis} mismatch`
        );
        assert.ok(
          Math.abs(handle.bounds.max[axis] - entry.bounds.max[axis]) <= 0.0005,
          `${entry.id} max.${axis} mismatch`
        );
      }

      const atomic = buildAtomicBuffers(entry.id, { lodLevel: 0 });
      assert.ok(Array.isArray(atomic.buffers) && atomic.buffers.length > 0);
      assert.ok(atomic.buffers.length <= 16, `${entry.id} atomic drawCalls=${atomic.buffers.length} > 16`);
      assert.equal(atomic.pruneStats.pruned, 0);

      for (const mk of atomic.voxelGrid.materialKeys) {
        assert.ok(CANONICAL_MAT_KEYS.has(mk), `${entry.id} non-canonical materialKey "${mk}"`);
        assert.equal(FORBIDDEN_MAT_KEYS.has(mk), false, `${entry.id} forbidden materialKey "${mk}"`);
      }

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
      }

      // LOD1 grounding, decimation, drawCalls <= 16, zero matte_voxel
      const lod1 = entry.build(entry.id, { lodLevel: 1 });
      assert.equal(lod1.bounds.min.y, 0, `${entry.id} LOD1 minY=${lod1.bounds.min.y} must be 0`);
      assert.ok(lod1.stats.vertexCount > 0 && lod1.stats.vertexCount < handle.stats.vertexCount);
      assert.ok(lod1.stats.drawCalls > 0 && lod1.stats.drawCalls <= 16);
      for (const buf of lod1.object3D.buffers) {
        assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey));
        assert.equal(FORBIDDEN_MAT_KEYS.has(buf.materialKey), false);
      }
      lod1.dispose();

      // Idempotent scope disposal
      scope.dispose();
      assert.equal(handle.disposed, true);
      assert.equal(handle.object3D.buffers.length, 0);
    }
  } finally {
    VoxelCraftGrid.prototype.pruneFloatingVoxels = origPrune;
  }
});
