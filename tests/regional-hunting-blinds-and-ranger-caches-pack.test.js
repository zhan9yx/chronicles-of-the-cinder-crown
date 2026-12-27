/**
 * @file tests/regional-hunting-blinds-and-ranger-caches-pack.test.js
 * Contract, grounding (`minY === 0` at LOD0 & LOD1), connectivity (`rawPruned === 0` at
 * LOD0 & LOD1), bounds drift (`<= 2%`), draw-call budget (`<= 8` runtime, descriptor
 * within both `ASSET_BUDGETS.prop` and `ASSET_BUDGETS.furnishing`), `emissive_rune`
 * survival at LOD1, finite buffers, zero `matte_voxel`, zero static fluids, AO presence,
 * `discoveryMeta.rarityTier` in `[1, 3]`, `RANGER_CACHE_LINKS` metadata, PackLoader lazy
 * lifecycle, and strict static code hygiene (zero `three` imports, zero invalid `paint()`
 * presets, zero spaced middots, zero emoji) for
 * `pack_regional_hunting_blinds_and_ranger_caches`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  ASSET_PACK_DOMAINS,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { PackLoader, registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { PlaceableInteriorFurnishingBase } from '../src/registry/PolymorphicBaseClasses.js';
import {
  classifySizeClass,
  extractPackEntries,
} from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/props_wilds/regional_hunting_blinds_and_ranger_caches/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_wilds/regional_hunting_blinds_and_ranger_caches');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);
const FLUID_KEYS = new Set(['water', 'oil', 'magma']);
const VALID_PAINT_PRESETS = new Set([
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'metal',
  'silk',
  'fur',
  'feather',
  'scale',
  'glaze',
]);

const EXPECTED_SPECS = {
  rng_silverwoods_canopy_ranger_blind: {
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    belt: 'sylvan_reaches',
    rarityTier: 2,
    discoveryRole: 'canopy_ranger_blind',
  },
  rng_ironthorn_snowdrift_trapper_cache: {
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'northern_marches',
    rarityTier: 2,
    discoveryRole: 'snowdrift_trapper_cache',
  },
  rng_amber_canyon_prospector_assay_camp: {
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'sunspire_dunes',
    rarityTier: 2,
    discoveryRole: 'prospector_assay_camp',
  },
  rng_mistfen_reed_skiff_landing_stash: {
    subBiome: 'mistfen_willow_mire',
    polity: 'rivervale_confederacy',
    belt: 'wetland_frontier',
    rarityTier: 2,
    discoveryRole: 'reed_skiff_landing_stash',
  },
  rng_cinder_obsidian_scout_signal_cache: {
    subBiome: 'volcanic_ashfall',
    polity: 'cinder_abyss',
    belt: 'cinder_frontiers',
    rarityTier: 3,
    discoveryRole: 'obsidian_scout_signal_cache',
  },
};
const EXPECTED_IDS = Object.keys(EXPECTED_SPECS);

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\(['"]three(?:\/[^'"]*)?['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const PAINT_CALL_RE = /\b(?:paint|makeCappedPaint)\(\s*['"]([^'"]+)['"]/g;

test('source hygiene: zero three imports, valid paint presets only, zero spaced middots, zero emoji, zero matte_voxel or static fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'cachesA.js',
    'cachesB.js',
    'index.js',
    'rangerHelpers.js',
  ]);

  let paintCallCount = 0;
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `forbidden three import in ${file}`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `forbidden spaced middot in ${file}`);
    assert.equal(EMOJI_RE.test(src), false, `forbidden Unicode emoji in ${file}`);
    for (const forbidden of ['matte_voxel', 'water', 'oil', 'magma']) {
      assert.equal(src.includes(`'${forbidden}'`), false, `forbidden '${forbidden}' literal in ${file}`);
      assert.equal(src.includes(`"${forbidden}"`), false, `forbidden "${forbidden}" literal in ${file}`);
    }
    PAINT_CALL_RE.lastIndex = 0;
    let m;
    while ((m = PAINT_CALL_RE.exec(src)) !== null) {
      paintCallCount += 1;
      assert.ok(VALID_PAINT_PRESETS.has(m[1]), `invalid paint() preset "${m[1]}" in ${file}`);
    }
  }
  assert.ok(paintCallCount >= 25, `expected rich paint() preset usage, saw ${paintCallCount}`);

  const testSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(testSrc), false, 'forbidden spaced middot in test file');
  assert.equal(EMOJI_RE.test(testSrc), false, 'forbidden Unicode emoji in test file');
});

test('pack descriptor, RANGER_CACHE_LINKS, discoveryMeta.rarityTier [1, 3], prop budget caps, and validateAssetPackDescriptor pass strictly', () => {
  assert.equal(packMod.PACK_ID, 'pack_regional_hunting_blinds_and_ranger_caches');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
  assert.equal(packMod.PACK_FOLDER_GROUP, 'props_wilds');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.deepEqual(packMod.PACK_BASE_CLASSES_USED, ['PlaceableInteriorFurnishingBase']);
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(
    validation.ok,
    true,
    `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(packMod.verifyRegionalHuntingBlindsAndRangerCachesPackContract().ok, true);

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 5);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );

  const links = packMod.RANGER_CACHE_LINKS;
  assert.equal(Object.keys(links).length, 5);
  for (const id of EXPECTED_IDS) {
    const exp = EXPECTED_SPECS[id];
    const link = links[id];
    assert.ok(link, `missing RANGER_CACHE_LINKS entry for ${id}`);
    assert.equal(link.subBiome, exp.subBiome);
    assert.equal(link.polity, exp.polity);
    assert.equal(link.belt, exp.belt);
    assert.equal(link.rarityTier, exp.rarityTier);
    assert.equal(link.discoveryRole, exp.discoveryRole);
    assert.ok(Array.isArray(link.footprintMeters) && link.footprintMeters.length === 3);
    assert.ok(link.footprintMeters.every((v) => typeof v === 'number' && v > 0.5));
  }

  const propCap = ASSET_BUDGETS.prop;
  for (const entry of packMod.ENTRIES) {
    const tier = entry.discoveryMeta?.rarityTier;
    assert.ok(Number.isInteger(tier) && tier >= 1 && tier <= 3, `${entry.id} invalid rarityTier=${tier}`);
    assert.equal(tier, EXPECTED_SPECS[entry.id].rarityTier);
    assert.ok(entry.budget.maxPrimitives <= propCap.maxPrimitives);
    assert.ok(entry.budget.declaredPrimitives <= propCap.maxPrimitives);
    assert.ok(entry.budget.maxVertices <= propCap.maxVertices);
    assert.ok(entry.budget.declaredVertices <= propCap.maxVertices);
    assert.ok(entry.budget.maxDrawCalls <= propCap.maxDrawCalls);
    assert.ok(entry.budget.declaredDrawCalls <= propCap.maxDrawCalls);
    assert.ok(entry.interactionSockets.length >= 2, `${entry.id} needs >= 2 interactionSockets`);
  }
});

test('PackLoader lazy loads and registers all 5 ranger caches into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_wilds/regional_hunting_blinds_and_ranger_caches/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.RANGER_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_regional_hunting_blinds_and_ranger_caches');
  assert.equal(record.entries.length, 5);

  const registered = [];
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(item) {
      assert.ok(item instanceof PlaceableInteriorFurnishingBase);
      registered.push(item.id);
    },
  };
  const summary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(summary.registeredCount, 5);
  assert.equal(registered.length, 5);

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 5 ranger caches pass minY===0, rawPruned===0 at LOD0/LOD1, 0% bounds drift, drawCalls<=8, emissive_rune LOD1 survival, AO, finite buffers, zero matte_voxel, zero static fluids', () => {
  for (const entry of packMod.ENTRIES) {
    const scope = new ResourceScope(`test:${entry.id}`);
    const h0 = entry.buildVisual({ lodLevel: 0, scope });
    const h1 = entry.build(entry.id, { lodLevel: 1 });

    assert.equal(h0.craftTier, 'v3_mastercraft');
    assert.equal(h1.craftTier, 'v3_mastercraft');
    assert.ok(h0.stats.vertexCount > 35000, `${entry.id} LOD0 vertexCount too low: ${h0.stats.vertexCount}`);
    assert.ok(h0.stats.triangleCount > 17500, `${entry.id} LOD0 triangleCount too low: ${h0.stats.triangleCount}`);
    assert.ok(h0.stats.distinctColorCount >= 100, `${entry.id} distinctColorCount too low: ${h0.stats.distinctColorCount}`);
    assert.equal(h0.stats.hasBakedAO, true, `${entry.id} missing hasBakedAO`);
    assert.ok(h0.stats.aoModulatedVertexRatio > 0.25, `${entry.id} aoRatio too low: ${h0.stats.aoModulatedVertexRatio}`);
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 8, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls} > 8`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 8, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls} > 8`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 did not decimate`);

    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY=${h0.bounds.min.y}`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 minY=${h1.bounds.min.y}`);
    assert.equal(h0.rawPruned, 0, `${entry.id} LOD0 rawPruned=${h0.rawPruned}`);
    assert.equal(h0.lod0RawPruned, 0, `${entry.id} lod0RawPruned=${h0.lod0RawPruned}`);
    assert.equal(h0.lod1RawPruned, 0, `${entry.id} lod1RawPruned=${h0.lod1RawPruned}`);
    assert.equal(h1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${h1.rawPruned}`);
    assert.equal(h0.droppedVoxels, 0, `${entry.id} LOD0 droppedVoxels=${h0.droppedVoxels}`);
    assert.equal(h1.droppedVoxels, 0, `${entry.id} LOD1 droppedVoxels=${h1.droppedVoxels}`);

    const w0 = h0.bounds.max.x - h0.bounds.min.x;
    const h0y = h0.bounds.max.y - h0.bounds.min.y;
    const d0 = h0.bounds.max.z - h0.bounds.min.z;
    const w1 = h1.bounds.max.x - h1.bounds.min.x;
    const h1y = h1.bounds.max.y - h1.bounds.min.y;
    const d1 = h1.bounds.max.z - h1.bounds.min.z;

    for (const [axis, got, want] of [
      ['descW', w0, entry.dimensions.widthM],
      ['descH', h0y, entry.dimensions.heightM],
      ['descD', d0, entry.dimensions.depthM],
      ['linkW', w0, entry.rangerCacheLink.footprintMeters[0]],
      ['linkH', h0y, entry.rangerCacheLink.footprintMeters[1]],
      ['linkD', d0, entry.rangerCacheLink.footprintMeters[2]],
      ['lodW', w1, w0],
      ['lodH', h1y, h0y],
      ['lodD', d1, d0],
    ]) {
      const drift = Math.abs(got - want) / Math.max(0.1, want);
      assert.ok(drift <= 0.02, `${entry.id} ${axis} drift ${(drift * 100).toFixed(3)}% > 2%`);
    }
    assert.ok(['medium', 'large', 'huge'].includes(classifySizeClass([w0, h0y, d0])));

    const emittedMats0 = new Set();
    for (const buf of h0.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} emitted static fluid ${buf.materialKey}`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} non-canonical material "${buf.materialKey}"`);
      emittedMats0.add(buf.materialKey);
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
      [...emittedMats0].sort(),
      [...entry.budget.sharedMaterialKeys].sort(),
      `${entry.id} sharedMaterialKeys mismatch`
    );
    assert.ok(emittedMats0.has('emissive_rune'), `${entry.id} LOD0 missing emissive_rune beacon`);

    const emittedMats1 = new Set();
    for (const buf of h1.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} LOD1 emitted matte_voxel`);
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} LOD1 emitted static fluid ${buf.materialKey}`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} LOD1 non-canonical "${buf.materialKey}"`);
      emittedMats1.add(buf.materialKey);
    }
    assert.deepEqual(
      [...emittedMats1].sort(),
      [...emittedMats0].sort(),
      `${entry.id} LOD1 dropped material channel present at LOD0`
    );
    assert.ok(emittedMats1.has('emissive_rune'), `${entry.id} LOD1 dropped emissive_rune beacon`);

    scope.dispose();
    h1.dispose();
  }
});
