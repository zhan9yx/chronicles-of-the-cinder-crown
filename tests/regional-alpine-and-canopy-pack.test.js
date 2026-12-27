/**
 * @file tests/regional-alpine-and-canopy-pack.test.js
 * Contract, hygiene, grounding, dimensional accuracy, material integrity, and LOD1
 * verification tests for `pack_regional_alpine_and_canopy` (5 regional landmarks).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_PACK_DOMAINS,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { PackLoader, registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { ArchitecturalBuildingBase } from '../src/registry/PolymorphicBaseClasses.js';
import { extractPackEntries } from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/buildings_rural/regional_alpine_and_canopy/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/buildings_rural/regional_alpine_and_canopy');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const TARGET_DIMENSIONS = Object.freeze({
  reg_alp_clifferry_suspension_cabin: { w: 7.2, d: 5.4, h: 6.6 },
  reg_alp_frostgate_copper_signal_brazier: { w: 3.8, d: 3.8, h: 5.4 },
  reg_alp_tundra_frost_sled_lodge: { w: 7.6, d: 6.2, h: 5.6 },
  reg_for_canopy_treehouse_platform: { w: 6.8, d: 6.4, h: 8.8 },
  reg_for_druid_oak_ring_sanctum: { w: 7.8, d: 7.8, h: 4.8 },
});

const REQUIRED_BIOMES = Object.freeze([
  'highland_windswept_larch',
  'alpine_frost_ridge',
  'ancient_dense_pinewood',
]);

const EXPECTED_IDS = Object.keys(TARGET_DIMENSIONS);

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'index.js',
    'reg_alp_clifferry_suspension_cabin.js',
    'reg_alp_frostgate_copper_signal_brazier.js',
    'reg_alp_tundra_frost_sled_lodge.js',
    'reg_for_canopy_treehouse_platform.js',
    'reg_for_druid_oak_ring_sanctum.js',
  ]);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    assert.ok(!content.includes("'matte_voxel'"), `forbidden matte_voxel string found in ${file}`);
    assert.ok(!content.includes('"matte_voxel"'), `forbidden matte_voxel string found in ${file}`);
  }
});

test('pack descriptor, REGIONAL_BIOME_LINKS, and validateAssetPackDescriptor contract pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_regional_alpine_and_canopy');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'buildings_rural');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  for (const biomeId of REQUIRED_BIOMES) {
    const link = packMod.REGIONAL_BIOME_LINKS[biomeId];
    assert.ok(link, `missing REGIONAL_BIOME_LINKS entry for ${biomeId}`);
    assert.ok(Array.isArray(link.landmarkIds) && link.landmarkIds.length >= 2);
    for (const lid of link.landmarkIds) {
      assert.ok(EXPECTED_IDS.includes(lid), `unknown landmark ${lid} in ${biomeId}`);
    }
  }

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(
    validation.ok,
    true,
    `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`
  );

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 5);
  assert.deepEqual(extracted.map((e) => e.id).sort(), [...EXPECTED_IDS].sort());
});

test('PackLoader lazy loads and registers all 5 landmarks as ArchitecturalBuildingBase', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './buildings_rural/regional_alpine_and_canopy/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_regional_alpine_and_canopy');
  assert.equal(record.entries.length, 5);

  const buildings = [];
  const mockWorldRegistry = {
    registerBuildingArchetype(item) {
      assert.ok(item instanceof ArchitecturalBuildingBase);
      buildings.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 5);
  assert.deepEqual(buildings.sort(), [...EXPECTED_IDS].sort());

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 5 regional landmarks build cleanly with zero matte_voxel, grounding, finite buffers, realistic dimensions, drawCalls <= 22, and LOD1 parity', () => {
  for (const entry of packMod.ENTRIES) {
    const target = TARGET_DIMENSIONS[entry.id];
    assert.ok(target, `missing target dimensions for ${entry.id}`);

    const scope = new ResourceScope(`test:${entry.id}`);
    const handle = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.ok(handle.stats.vertexCount > 50000, `${entry.id} vertexCount unexpectedly low: ${handle.stats.vertexCount}`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(
      handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 22,
      `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 22`
    );
    assert.ok(
      handle.bounds.min.y >= -0.02 && handle.bounds.min.y <= 0.02,
      `${entry.id} ungrounded minY=${handle.bounds.min.y}`
    );

    const builtW = handle.bounds.max.x - handle.bounds.min.x;
    const builtH = handle.bounds.max.y - handle.bounds.min.y;
    const builtD = handle.bounds.max.z - handle.bounds.min.z;

    // Metadata bounds match runtime tightly (<= 2% drift)
    assert.ok(Math.abs(builtW - entry.dimensions.widthM) / builtW <= 0.02, `${entry.id} metadata width drift`);
    assert.ok(Math.abs(builtH - entry.dimensions.heightM) / builtH <= 0.02, `${entry.id} metadata height drift`);
    assert.ok(Math.abs(builtD - entry.dimensions.depthM) / builtD <= 0.02, `${entry.id} metadata depth drift`);

    // Runtime world dimensions match brief specifications (<= 8% drift)
    assert.ok(Math.abs(builtW - target.w) / target.w <= 0.08, `${entry.id} width ${builtW} vs target ${target.w}`);
    assert.ok(Math.abs(builtD - target.d) / target.d <= 0.08, `${entry.id} depth ${builtD} vs target ${target.d}`);
    assert.ok(Math.abs(builtH - target.h) / target.h <= 0.08, `${entry.id} height ${builtH} vs target ${target.h}`);

    // Buffer finiteness, canonical semantic materials, zero matte_voxel, glowing emissive present
    assert.equal(handle.object3D.buffers.length, handle.stats.drawCalls);
    let emissiveVerts = 0;
    for (const buf of handle.object3D.buffers) {
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} non-canonical material "${buf.materialKey}"`);
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      if (buf.materialKey === 'emissive_rune') emissiveVerts += buf.vertexCount;
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }
    assert.ok(emissiveVerts >= 100, `${entry.id} expected prominent emissive glow, got ${emissiveVerts} verts`);

    // Dual build() signature + LOD1 decimation and grounding
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(hLod1.bounds.min.y >= -0.02 && hLod1.bounds.min.y <= 0.02, `${entry.id} LOD1 ungrounded minY=${hLod1.bounds.min.y}`);
    hLod1.dispose();

    // Idempotent scope disposal
    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
