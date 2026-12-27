/**
 * @file tests/guild-vaults-and-treasury-fixtures-pack.test.js
 * Contract, hygiene, grounding, zero-pruned-voxels (LOD0, LOD1 & downsampled grid),
 * zero-matte_voxel, zero-static-fluids, GUILD_VAULT_LINKS, discoveryMeta.rarityTier,
 * drawCalls<=12, declared-vs-built & LOD0-to-LOD1 bounds drift <=2%, emissive_rune
 * survival at LOD0 & LOD1, and PackLoader verification for
 * `pack_guild_vaults_and_treasury_fixtures`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_PACK_DOMAINS,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetDiscoveryMeta,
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
import * as packMod from '../src/content/packs/props_civic/guild_vaults_and_treasury_fixtures/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import worldAtlas from '../godot/data/world_atlas_v1.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_civic/guild_vaults_and_treasury_fixtures');

const FLUID_KEYS = new Set(['water', 'oil', 'magma']);
const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && !FLUID_KEYS.has(k))
);
const VALID_PAINT_PRESETS = new Set([
  'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch',
  'metal', 'silk', 'fur', 'feather', 'scale', 'glaze',
]);
const ATLAS_BELT_IDS = new Set(worldAtlas.belts.map((b) => b.id));

const EXPECTED_IDS = [
  'vlt_morningstar_royal_charter_safe',
  'vlt_copperanvil_runelock_mithril_vault',
  'vlt_sunspire_spice_and_gem_counting_desk',
  'vlt_greyharbor_admiralty_sea_chest_rack',
  'vlt_silverwoods_starlight_archive_reliquary',
];

const EXPECTED_POLITIES = [
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'sunspire_sultanate',
  'kingdom_greyharbor_south',
  'concord_emerald_bough',
];

const EXPECTED_LINKS = Object.freeze({
  vlt_morningstar_royal_charter_safe: Object.freeze({
    polity: 'kingdom_morningstar',
    subBiome: 'wildflower_meadow',
    belt: 'windward_meadows',
    rarityTier: 3,
    slot: 'storage_chest',
    buildingRole: 'royal_treasury_bank',
  }),
  vlt_copperanvil_runelock_mithril_vault: Object.freeze({
    polity: 'commonwealth_copperanvil',
    subBiome: 'terracotta_canyon',
    belt: 'copper_uplands',
    rarityTier: 4,
    slot: 'storage_chest',
    buildingRole: 'dwarven_mint_vault',
  }),
  vlt_sunspire_spice_and_gem_counting_desk: Object.freeze({
    polity: 'sunspire_sultanate',
    subBiome: 'amber_canyon_badlands',
    belt: 'red_mesa',
    rarityTier: 3,
    slot: 'counter',
    buildingRole: 'merchant_exchange_hall',
  }),
  vlt_greyharbor_admiralty_sea_chest_rack: Object.freeze({
    polity: 'kingdom_greyharbor_south',
    subBiome: 'coastal_saltmarsh_harbor',
    belt: 'mist_marsh',
    rarityTier: 3,
    slot: 'storage_chest',
    buildingRole: 'admiralty_customs_house',
  }),
  vlt_silverwoods_starlight_archive_reliquary: Object.freeze({
    polity: 'concord_emerald_bough',
    subBiome: 'whispering_forest',
    belt: 'silverwoods',
    rarityTier: 4,
    slot: 'display_shelf',
    buildingRole: 'elven_archive_reliquary',
  }),
});

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\(['"]three(?:\/[^'"]*)?['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const PAINT_CALL_RE = /\bpaint\s*\(\s*['"]([^'"]+)['"]/g;

function assertFiniteBuffers(label, handle) {
  assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
  const emitted = new Set();
  for (const buf of handle.object3D.buffers) {
    assert.notEqual(buf.materialKey, 'matte_voxel', `${label} emitted matte_voxel`);
    assert.ok(!FLUID_KEYS.has(buf.materialKey), `${label} emitted static fluid "${buf.materialKey}"`);
    assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${label} emitted non-canonical material "${buf.materialKey}"`);
    emitted.add(buf.materialKey);
    assert.ok(buf.vertexCount > 0, `${label} empty vertexCount in ${buf.materialKey}`);
    assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0, `${label} invalid index buffer`);
    const maxV = buf.positions.length / 3;
    for (let i = 0; i < buf.indices.length; i += 1) {
      assert.ok(Number.isInteger(buf.indices[i]) && buf.indices[i] >= 0 && buf.indices[i] < maxV);
    }
    for (const arr of [buf.positions, buf.normals, buf.colors]) {
      for (let i = 0; i < arr.length; i += 1) {
        assert.ok(Number.isFinite(arr[i]), `${label} non-finite float in ${buf.materialKey}`);
      }
    }
  }
  return emitted;
}

test('source hygiene: zero three imports, zero spaced middots, zero emoji, valid paint() presets, zero matte/fluids', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, ['index.js', 'vaultCraftHelpers.js', 'vaultFixturesA.js', 'vaultFixturesB.js']);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(content), false, `forbidden three import in ${file}`);
    assert.equal(SPACED_MIDDOT_RE.test(content), false, `forbidden spaced middot in ${file}`);
    assert.equal(EMOJI_RE.test(content), false, `forbidden emoji in ${file}`);
    for (const banned of ['matte_voxel', 'water', 'oil', 'magma']) {
      assert.equal(content.includes(`'${banned}'`), false, `forbidden '${banned}' literal in ${file}`);
      assert.equal(content.includes(`"${banned}"`), false, `forbidden "${banned}" literal in ${file}`);
    }
    for (const match of content.matchAll(PAINT_CALL_RE)) {
      assert.ok(VALID_PAINT_PRESETS.has(match[1]), `invalid paint() preset "${match[1]}" in ${file}`);
    }
  }

  const testSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(testSrc), false, 'forbidden spaced middot in test file');
  assert.equal(EMOJI_RE.test(testSrc), false, 'forbidden emoji in test file');
});

test('pack descriptor, GUILD_VAULT_LINKS, discoveryMeta.rarityTier, and validateAssetPackDescriptor pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_guild_vaults_and_treasury_fixtures');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.deepEqual(packMod.PACK_POLITY_IDS, EXPECTED_POLITIES);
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

  const links = packMod.GUILD_VAULT_LINKS;
  assert.deepEqual(Object.keys(links).sort(), [...EXPECTED_IDS].sort());
  const seenPolities = new Set();
  for (const id of EXPECTED_IDS) {
    const link = links[id];
    const exp = EXPECTED_LINKS[id];
    assert.equal(link.polity, exp.polity, `${id} polity mismatch`);
    assert.equal(link.subBiome, exp.subBiome, `${id} subBiome mismatch`);
    assert.equal(link.belt, exp.belt, `${id} belt mismatch`);
    assert.ok(ATLAS_BELT_IDS.has(link.belt), `${id} belt "${link.belt}" missing from world_atlas_v1.json`);
    assert.equal(link.rarityTier, exp.rarityTier, `${id} rarityTier mismatch`);
    assert.ok(Number.isInteger(link.rarityTier) && link.rarityTier >= 2 && link.rarityTier <= 4);
    assert.equal(link.slot, exp.slot, `${id} slot mismatch`);
    assert.ok(INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(link.slot));
    assert.equal(link.buildingRole, exp.buildingRole, `${id} buildingRole mismatch`);
    assert.equal(link.hasEmissive, true, `${id} must declare emissive rune`);
    seenPolities.add(link.polity);
  }
  assert.equal(seenPolities.size, 5, 'expected all 5 regional polities represented');
});

test('PackLoader lazy loads and registers all 5 guild vaults into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_civic/guild_vaults_and_treasury_fixtures/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.PACK_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_guild_vaults_and_treasury_fixtures');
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
  assert.deepEqual(registered.sort(), [...EXPECTED_IDS].sort());

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 5 vaults pass LOD0, LOD1 & grid1: minY===0, rawPruned===0, <=2% drift, drawCalls<=12, emissive survival, canonical mats', () => {
  for (const entry of packMod.ENTRIES) {
    const exp = EXPECTED_LINKS[entry.id];
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.voxelSizeMeters, 0.025);
    assert.equal(entry.furnishingMeta.functionalSlotType, exp.slot);
    assert.ok(INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(entry.furnishingMeta.functionalSlotType));
    assert.equal(entry.placement.groundedAtY, 0);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.polityId, exp.polity);

    const discRes = validateAssetDiscoveryMeta(entry.discoveryMeta);
    assert.equal(discRes.ok, true, `${entry.id} discoveryMeta invalid: ${JSON.stringify(discRes.errors)}`);
    assert.equal(entry.discoveryMeta.rarityTier, exp.rarityTier);
    assert.ok(Number.isInteger(entry.discoveryMeta.rarityTier) && entry.discoveryMeta.rarityTier >= 2 && entry.discoveryMeta.rarityTier <= 4);

    assert.ok(Array.isArray(entry.furnishingMeta.interactionSockets) && entry.furnishingMeta.interactionSockets.length >= 2);
    assert.deepEqual(entry.furnishingMeta.interactionSockets, entry.interactionSockets);

    let capturedGrid = null;
    const scope = new ResourceScope(`test:${entry.id}`);
    const h0 = entry.buildVisual({
      lodLevel: 0,
      scope,
      inspectGrid: (g, tag) => {
        if (tag === 'root') capturedGrid = g;
      },
    });
    assert.equal(h0.craftTier, 'v3_mastercraft');
    assert.equal(h0.forbidStaticWater, true);
    assert.equal(h0.rawPruned, 0, `${entry.id} LOD0 rawPruned=${h0.rawPruned}`);
    assert.equal(h0.droppedVoxels, 0, `${entry.id} LOD0 droppedVoxels=${h0.droppedVoxels}`);
    assert.equal(h0.pruneStats.pruned, 0, `${entry.id} LOD0 pruneStats.pruned=${h0.pruneStats.pruned}`);
    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY=${h0.bounds.min.y}`);
    assert.ok(h0.stats.vertexCount > 0 && h0.stats.triangleCount > 0);
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 12, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls}`);

    // True 6-connected grounding check AFTER step=2 LOD1 downsampling
    assert.ok(capturedGrid !== null, `${entry.id} did not expose root grid to inspectGrid`);
    const lod1Grid = capturedGrid.downsample(2);
    const lod1Prune = lod1Grid.pruneFloatingVoxels({ policy: 'ground' });
    assert.equal(lod1Prune.pruned, 0, `${entry.id} downsampled LOD1 grid pruned=${lod1Prune.pruned}`);

    const builtW = h0.bounds.max.x - h0.bounds.min.x;
    const builtH = h0.bounds.max.y - h0.bounds.min.y;
    const builtD = h0.bounds.max.z - h0.bounds.min.z;
    const declDriftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const declDriftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const declDriftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(
      declDriftW <= 0.02 && declDriftH <= 0.02 && declDriftD <= 0.02,
      `${entry.id} declared bounds drift > 2%: w=${declDriftW.toFixed(4)} h=${declDriftH.toFixed(4)} d=${declDriftD.toFixed(4)}`
    );
    assert.ok(['medium', 'large'].includes(classifySizeClass([builtW, builtH, builtD])));

    const mats0 = assertFiniteBuffers(`${entry.id}:LOD0`, h0);
    assert.ok(mats0.has('emissive_rune'), `${entry.id} missing emissive_rune glow at LOD0`);
    assert.deepEqual(
      [...mats0].sort(),
      [...entry.budget.sharedMaterialKeys].sort(),
      `${entry.id} sharedMaterialKeys mismatch`
    );

    const h1 = entry.build(entry.id, { lodLevel: 1 });
    assert.equal(h1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${h1.rawPruned}`);
    assert.equal(h1.droppedVoxels, 0, `${entry.id} LOD1 droppedVoxels=${h1.droppedVoxels}`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 minY=${h1.bounds.min.y}`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 12, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls}`);

    const w1 = h1.bounds.max.x - h1.bounds.min.x;
    const h1M = h1.bounds.max.y - h1.bounds.min.y;
    const d1 = h1.bounds.max.z - h1.bounds.min.z;
    const lodDriftW = Math.abs(w1 - builtW) / Math.max(0.1, builtW);
    const lodDriftH = Math.abs(h1M - builtH) / Math.max(0.1, builtH);
    const lodDriftD = Math.abs(d1 - builtD) / Math.max(0.1, builtD);
    assert.ok(
      lodDriftW <= 0.02 && lodDriftH <= 0.02 && lodDriftD <= 0.02,
      `${entry.id} LOD0-to-LOD1 bounds drift > 2%: w=${lodDriftW.toFixed(4)} h=${lodDriftH.toFixed(4)} d=${lodDriftD.toFixed(4)}`
    );

    const mats1 = assertFiniteBuffers(`${entry.id}:LOD1`, h1);
    assert.ok(mats1.has('emissive_rune'), `${entry.id} missing emissive_rune glow at LOD1`);
    h1.dispose();

    scope.dispose();
    assert.equal(h0.disposed, true);
    assert.equal(h0.object3D.buffers.length, 0);
  }
});
