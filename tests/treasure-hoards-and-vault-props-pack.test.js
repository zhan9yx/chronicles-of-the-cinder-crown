/**
 * @file tests/treasure-hoards-and-vault-props-pack.test.js
 * Contract, grounding (`minY === 0` at LOD0 & LOD1), connectivity (`rawPruned === 0`),
 * bounds drift (`<= 2%`), draw-call budget (`<= 12`), finite buffers, zero matte fallback,
 * zero static fluids, canonical INTERIOR_FURNISHING_SLOT_TYPES, zero Three.js imports,
 * and source hygiene tests for `pack_treasure_hoards_and_vault_props`.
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
import {
  INTERIOR_FURNISHING_SLOT_TYPE_LIST,
  PlaceableInteriorFurnishingBase,
} from '../src/registry/PolymorphicBaseClasses.js';
import {
  classifySizeClass,
  extractPackEntries,
} from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/relics_artifacts/treasure_hoards_and_vault_props/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import worldAtlas from '../godot/data/world_atlas_v1.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/relics_artifacts/treasure_hoards_and_vault_props');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);
const FLUID_KEYS = new Set(['water', 'oil', 'magma']);

const EXPECTED_IDS = [
  'trs_dragon_lair_gold_hoard_mound',
  'trs_royal_crown_vault_display_case',
  'trs_pirate_cove_overflowing_booty_pile',
  'trs_dwarven_mithril_ingot_pallet',
  'trs_ancient_astral_gemstone_reliquary',
];

const EXPECTED_SLOTS = Object.freeze({
  trs_dragon_lair_gold_hoard_mound: 'decor',
  trs_royal_crown_vault_display_case: 'display_shelf',
  trs_pirate_cove_overflowing_booty_pile: 'storage_chest',
  trs_dwarven_mithril_ingot_pallet: 'storage_chest',
  trs_ancient_astral_gemstone_reliquary: 'display_shelf',
});

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\(['"]three(?:\/[^'"]*)?['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or static fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(files.sort(), [
    'hoardsA.js',
    'hoardsB.js',
    'index.js',
  ]);

  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `forbidden three import in ${file}`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `forbidden spaced middot in ${file}`);
    assert.equal(EMOJI_RE.test(src), false, `forbidden Unicode emoji in ${file}`);
    for (const forbidden of ['matte_voxel', 'water', 'oil', 'magma']) {
      assert.equal(src.includes(`'${forbidden}'`), false, `forbidden '${forbidden}' literal in ${file}`);
      assert.equal(src.includes(`"${forbidden}"`), false, `forbidden "${forbidden}" literal in ${file}`);
    }
  }

  const testSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(testSrc), false, 'forbidden spaced middot in test file');
  assert.equal(EMOJI_RE.test(testSrc), false, 'forbidden emoji in test file');
});

test('pack descriptor, TREASURE_HOARD_LINKS, canonical slot types, and validateAssetPackDescriptor pass cleanly', () => {
  assert.equal(packMod.PACK_ID, 'pack_treasure_hoards_and_vault_props');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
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

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 5);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );

  const links = packMod.TREASURE_HOARD_LINKS;
  const atlasSiteIds = new Set(worldAtlas.sites.map((s) => s.id));
  const atlasRoadIds = new Set(worldAtlas.roads.map((r) => r.id));
  assert.equal(Object.keys(links).length, 5);
  for (const id of EXPECTED_IDS) {
    const link = links[id];
    assert.ok(link, `missing TREASURE_HOARD_LINKS entry for ${id}`);
    assert.ok(packMod.TREASURE_HOARD_POLITY_IDS.includes(link.polityId), `unknown polityId on ${id}`);
    assert.ok(atlasSiteIds.has(link.hubSiteId), `unknown hubSiteId ${link.hubSiteId} on ${id}`);
    if (link.capitalCityId !== null) {
      assert.ok(atlasSiteIds.has(link.capitalCityId), `unknown capitalCityId ${link.capitalCityId} on ${id}`);
    }
    assert.ok(Array.isArray(link.roadIds) && link.roadIds.length >= 1);
    for (const rid of link.roadIds) {
      assert.ok(atlasRoadIds.has(rid), `unknown roadId ${rid} on ${id}`);
    }
    assert.ok(typeof link.vaultRole === 'string' && link.vaultRole.length > 0);
    assert.ok(Array.isArray(link.zoneRoles) && link.zoneRoles.length >= 2);
    assert.ok(Array.isArray(link.subBiomes) && link.subBiomes.includes(link.primarySubBiome));
  }

  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.voxelSizeMeters, 0.03);
    assert.equal(entry.furnishingMeta.functionalSlotType, EXPECTED_SLOTS[entry.id]);
    assert.ok(INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(entry.furnishingMeta.functionalSlotType));
    assert.ok(entry.interactionSockets.length >= 3, `${entry.id} needs >= 3 interactionSockets`);
  }
});

test('PackLoader lazy loads and registers all 5 treasure hoards into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './relics_artifacts/treasure_hoards_and_vault_props/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.TREASURE_HOARD_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_treasure_hoards_and_vault_props');
  assert.equal(record.entries.length, 5);

  const registered = [];
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(item) {
      assert.ok(item instanceof PlaceableInteriorFurnishingBase);
      registered.push(item.id);
    },
  };
  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 5);
  assert.equal(registered.length, 5);

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 5 treasure hoards pass finite buffers, minY===0 LOD0/LOD1, rawPruned===0, <=2% drift, drawCalls<=12, zero matte_voxel, zero static fluids', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.placement.groundedAtY, 0);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.furnishingMeta.forbidStaticWater, true);
    assert.equal(entry.budget.declaredDrawCalls, 2);
    assert.ok(entry.treasureHoardLink, `missing treasureHoardLink on ${entry.id}`);

    const scope = new ResourceScope(`test:${entry.id}`);
    const h0 = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(h0.craftTier, 'v3_mastercraft');
    assert.ok(h0.stats.vertexCount > 25000, `${entry.id} vertexCount too low: ${h0.stats.vertexCount}`);
    assert.ok(h0.stats.triangleCount > 12000, `${entry.id} triangleCount too low: ${h0.stats.triangleCount}`);
    assert.ok(h0.stats.distinctColorCount >= 40, `${entry.id} distinctColorCount too low: ${h0.stats.distinctColorCount}`);
    assert.ok(h0.stats.aoModulatedVertexRatio > 0.2, `${entry.id} aoRatio too low: ${h0.stats.aoModulatedVertexRatio}`);
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 12, `${entry.id} drawCalls=${h0.stats.drawCalls} exceeds 12`);
    assert.equal(h0.rawPruned, 0, `${entry.id} rawPruned=${h0.rawPruned}`);
    assert.equal(h0.droppedVoxels, 0, `${entry.id} droppedVoxels=${h0.droppedVoxels}`);
    assert.equal(h0.pruneStats.pruned, 0, `${entry.id} pruneStats.pruned=${h0.pruneStats.pruned}`);
    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY=${h0.bounds.min.y}`);

    const builtW = h0.bounds.max.x - h0.bounds.min.x;
    const builtH = h0.bounds.max.y - h0.bounds.min.y;
    const builtD = h0.bounds.max.z - h0.bounds.min.z;
    const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(
      driftW <= 0.02 && driftH <= 0.02 && driftD <= 0.02,
      `${entry.id} bounds drift > 2%: w=${driftW.toFixed(4)} h=${driftH.toFixed(4)} d=${driftD.toFixed(4)} (built ${builtW.toFixed(3)}x${builtH.toFixed(3)}x${builtD.toFixed(3)} vs declared ${entry.dimensions.widthM}x${entry.dimensions.heightM}x${entry.dimensions.depthM})`
    );
    assert.ok(['medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    assert.ok(Array.isArray(h0.object3D.buffers) && h0.object3D.buffers.length === h0.stats.drawCalls);
    const emittedMats = new Set();
    for (const buf of h0.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} emitted static fluid ${buf.materialKey}`);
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

    const h1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 12, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls}`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 minY=${h1.bounds.min.y}`);
    assert.equal(h1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${h1.rawPruned}`);
    const emittedMats1 = new Set();
    for (const buf of h1.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} LOD1 emitted matte_voxel`);
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} LOD1 emitted static fluid ${buf.materialKey}`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} LOD1 non-canonical "${buf.materialKey}"`);
      emittedMats1.add(buf.materialKey);
    }
    assert.deepEqual(
      [...emittedMats1].sort(),
      [...emittedMats].sort(),
      `${entry.id} LOD1 dropped a material present at LOD0`
    );
    h1.dispose();

    scope.dispose();
    assert.equal(h0.disposed, true);
    assert.equal(h0.object3D.buffers.length, 0);
  }
});
