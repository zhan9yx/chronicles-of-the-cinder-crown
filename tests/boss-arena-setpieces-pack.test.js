/**
 * @file tests/boss-arena-setpieces-pack.test.js
 * Contract, biome linkage, grounding (`yMin === 0` at LOD0 & LOD1), connectivity
 * (`rawPruned === 0`), draw-call budget (`<= 14`), bounds drift (`<= 2%`), zero-`matte_voxel`,
 * zero static fluid, and source hygiene tests for `pack_boss_arena_setpieces`.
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
import { PlaceableInteriorFurnishingBase } from '../src/registry/PolymorphicBaseClasses.js';
import { extractPackEntries } from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/labyrinth_structures/boss_arena_setpieces/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import biomeRules from '../godot/data/full_catalog_biome_rules.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/labyrinth_structures/boss_arena_setpieces');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_BIOMES = {
  boss_cinder_abyss_cracked_throne: 'cinder_charred_thicket',
  boss_sunken_bell_drowned_belfry_altar: 'mistfen_willow_mire',
  boss_drow_matron_web_dais: 'underdark_mycelium_cavern',
  boss_frostspine_mammoth_skull_throne: 'alpine_frost_ridge',
};

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\(['"]three(?:\/[^'"]*)?['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or static fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(files.sort(), [
    'boss_cinder_abyss_cracked_throne.js',
    'boss_drow_matron_web_dais.js',
    'boss_frostspine_mammoth_skull_throne.js',
    'boss_sunken_bell_drowned_belfry_altar.js',
    'index.js',
  ]);

  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `forbidden three import in ${file}`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `forbidden spaced middot in ${file}`);
    assert.equal(EMOJI_RE.test(src), false, `forbidden Unicode emoji in ${file}`);
    assert.equal(src.includes("'matte_voxel'"), false, `forbidden matte_voxel string in ${file}`);
    assert.equal(src.includes('"matte_voxel"'), false, `forbidden matte_voxel string in ${file}`);
    assert.equal(src.includes("'water'"), false, `forbidden static water material string in ${file}`);
    assert.equal(src.includes('"water"'), false, `forbidden static water material string in ${file}`);
    assert.equal(src.includes("'oil'"), false, `forbidden static oil material string in ${file}`);
    assert.equal(src.includes('"oil"'), false, `forbidden static oil material string in ${file}`);
    assert.equal(src.includes("'magma'"), false, `forbidden static magma material string in ${file}`);
    assert.equal(src.includes('"magma"'), false, `forbidden static magma material string in ${file}`);
  }

  const testSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(testSrc), false, 'forbidden spaced middot in test file');
  assert.equal(EMOJI_RE.test(testSrc), false, 'forbidden emoji in test file');
});

test('pack descriptor, BOSS_ARENA_BIOME_LINKS, and validateAssetPackDescriptor pass cleanly', () => {
  assert.equal(packMod.PACK_ID, 'pack_boss_arena_setpieces');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'labyrinth_structures');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.deepEqual(packMod.PACK_BASE_CLASSES_USED, ['PlaceableInteriorFurnishingBase']);
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(validation.ok, true, `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`);

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 4);
  assert.deepEqual(extracted.map((e) => e.id).sort(), Object.keys(EXPECTED_BIOMES).sort());

  const knownBiomes = new Set(Object.keys(biomeRules.sub_biomes || {}));
  assert.ok(knownBiomes.size > 0, 'expected non-empty sub_biomes in full_catalog_biome_rules.json');
  for (const biomeId of Object.values(EXPECTED_BIOMES)) {
    assert.ok(knownBiomes.has(biomeId), `unknown biomeId ${biomeId} in full_catalog_biome_rules.json`);
  }

  const links = packMod.BOSS_ARENA_BIOME_LINKS;
  assert.equal(Object.keys(links).length, 4);
  for (const [id, expectedBiome] of Object.entries(EXPECTED_BIOMES)) {
    const link = links[id];
    assert.ok(link, `missing BOSS_ARENA_BIOME_LINKS entry for ${id}`);
    assert.equal(link.biomeId, expectedBiome);
    assert.equal(link.primarySubBiome, expectedBiome);
    assert.equal(link.arenaTier, 'T3');
  }
});

test('PackLoader lazy loads and registers all 4 boss centerpieces into WorldContentRegistry mock', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './labyrinth_structures/boss_arena_setpieces/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.PACK_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_boss_arena_setpieces');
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
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 4 boss centerpieces pass finite buffers, yMin===0 at LOD0 & LOD1, rawPruned===0, <=2% drift, drawCalls<=14, zero matte_voxel', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.placement.groundedAtY, 0);
    assert.ok(Array.isArray(entry.furnishingMeta?.interactionSockets) && entry.furnishingMeta.interactionSockets.length >= 2);
    assert.equal(entry.biomeId, EXPECTED_BIOMES[entry.id]);

    const scope = new ResourceScope(`test:${entry.id}`);
    const h0 = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(h0.craftTier, 'v3_mastercraft');
    assert.ok(h0.stats.vertexCount > 60000, `${entry.id} vertexCount too low: ${h0.stats.vertexCount}`);
    assert.ok(h0.stats.triangleCount > 30000, `${entry.id} triangleCount too low: ${h0.stats.triangleCount}`);
    assert.ok(h0.stats.distinctColorCount >= 200, `${entry.id} distinctColorCount too low: ${h0.stats.distinctColorCount}`);
    assert.ok(h0.stats.aoModulatedVertexRatio > 0.25, `${entry.id} aoRatio too low: ${h0.stats.aoModulatedVertexRatio}`);
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 14, `${entry.id} drawCalls=${h0.stats.drawCalls} exceeds 14`);
    assert.equal(h0.rawPruned, 0, `${entry.id} rawPruned=${h0.rawPruned}`);
    assert.equal(h0.droppedVoxels, 0, `${entry.id} droppedVoxels=${h0.droppedVoxels}`);
    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY=${h0.bounds.min.y}`);

    const builtW = h0.bounds.max.x - h0.bounds.min.x;
    const builtH = h0.bounds.max.y - h0.bounds.min.y;
    const builtD = h0.bounds.max.z - h0.bounds.min.z;
    const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(
      driftW <= 0.02 && driftH <= 0.02 && driftD <= 0.02,
      `${entry.id} bounds drift > 2%: w=${driftW.toFixed(4)} h=${driftH.toFixed(4)} d=${driftD.toFixed(4)}`
    );

    assert.ok(Array.isArray(h0.object3D.buffers) && h0.object3D.buffers.length === h0.stats.drawCalls);
    const emittedMats = new Set();
    for (const buf of h0.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.notEqual(buf.materialKey, 'water', `${entry.id} emitted static water`);
      assert.notEqual(buf.materialKey, 'oil', `${entry.id} emitted static oil`);
      assert.notEqual(buf.materialKey, 'magma', `${entry.id} emitted static magma`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      emittedMats.add(buf.materialKey);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      const maxV = buf.positions.length / 3;
      for (let i = 0; i < buf.indices.length; i += 1) {
        assert.ok(Number.isInteger(buf.indices[i]) && buf.indices[i] >= 0 && buf.indices[i] < maxV);
      }
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }
    assert.deepEqual(
      [...emittedMats].sort(),
      [...entry.budget.sharedMaterialKeys].sort(),
      `${entry.id} sharedMaterialKeys mismatch`
    );

    // LOD1 strict grounding, decimation, bounds drift <= 2%, draw calls <= 14, zero matte_voxel
    const h1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 14, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls}`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 minY=${h1.bounds.min.y}`);
    assert.equal(h1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${h1.rawPruned}`);
    const w1 = h1.bounds.max.x - h1.bounds.min.x;
    const hgt1 = h1.bounds.max.y - h1.bounds.min.y;
    const d1 = h1.bounds.max.z - h1.bounds.min.z;
    assert.ok(Math.abs(w1 - builtW) / builtW <= 0.02, `${entry.id} LOD1 width drift > 2%`);
    assert.ok(Math.abs(hgt1 - builtH) / builtH <= 0.02, `${entry.id} LOD1 height drift > 2%`);
    assert.ok(Math.abs(d1 - builtD) / builtD <= 0.02, `${entry.id} LOD1 depth drift > 2%`);
    for (const buf of h1.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} LOD1 emitted matte_voxel`);
      assert.notEqual(buf.materialKey, 'water', `${entry.id} LOD1 emitted static water`);
      assert.notEqual(buf.materialKey, 'oil', `${entry.id} LOD1 emitted static oil`);
      assert.notEqual(buf.materialKey, 'magma', `${entry.id} LOD1 emitted static magma`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} LOD1 non-canonical "${buf.materialKey}"`);
    }
    h1.dispose();

    scope.dispose();
    assert.equal(h0.disposed, true);
    assert.equal(h0.object3D.buffers.length, 0);
  }
});
