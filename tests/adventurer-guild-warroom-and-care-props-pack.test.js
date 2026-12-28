/**
 * @file tests/adventurer-guild-warroom-and-care-props-pack.test.js
 * Contract, hygiene, grounding, zero-pruned-voxels (LOD0, LOD1 & downsampled grid1),
 * zero-matte_voxel, zero-static-fluids, GUILD_WARROOM_PROP_LINKS, discoveryMeta.rarityTier,
 * drawCalls<=12, declared-vs-built & LOD0-to-LOD1 bounds drift <=2%, emissive_rune
 * survival at LOD0 & LOD1, and PackLoader verification for
 * `pack_adventurer_guild_warroom_and_care_props`.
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
import * as packMod from '../src/content/packs/props_civic/adventurer_guild_warroom_and_care_props/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_civic/adventurer_guild_warroom_and_care_props');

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

const EXPECTED_IDS = [
  'gld_morningstar_heraldry_tapestry_stand',
  'gld_ironthorn_whetstone_armor_bench',
  'gld_copperanvil_tactical_siege_sandtable',
  'gld_sunspire_falcon_dispatch_lectern',
  'gld_silverwoods_guild_rank_seal_cabinet',
];

const EXPECTED_POLITIES = [
  'kingdom_morningstar',
  'marches_ironthorn',
  'commonwealth_copperanvil',
  'sunspire_sultanate',
  'concord_emerald_bough',
];

const EXPECTED_LINKS = Object.freeze({
  gld_morningstar_heraldry_tapestry_stand: Object.freeze({
    polity: 'kingdom_morningstar',
    subBiome: 'wildflower_meadow',
    belt: 'dawn_heartlands',
    rarityTier: 3,
    slot: 'decor',
    guildRole: 'heraldry_briefing_stand',
    emissiveHex: '#f0b844',
  }),
  gld_ironthorn_whetstone_armor_bench: Object.freeze({
    polity: 'marches_ironthorn',
    subBiome: 'alpine_frost_ridge',
    belt: 'northern_marches',
    rarityTier: 2,
    slot: 'workbench_anvil',
    guildRole: 'armor_maintenance_bench',
    emissiveHex: '#ea8224',
  }),
  gld_copperanvil_tactical_siege_sandtable: Object.freeze({
    polity: 'commonwealth_copperanvil',
    subBiome: 'terracotta_canyon',
    belt: 'copper_uplands',
    rarityTier: 4,
    slot: 'dining_table',
    guildRole: 'tactical_war_sandtable',
    emissiveHex: '#f0a630',
  }),
  gld_sunspire_falcon_dispatch_lectern: Object.freeze({
    polity: 'sunspire_sultanate',
    subBiome: 'amber_canyon_badlands',
    belt: 'sunspire_dunes',
    rarityTier: 3,
    slot: 'counter',
    guildRole: 'falcon_dispatch_lectern',
    emissiveHex: '#f0b844',
  }),
  gld_silverwoods_guild_rank_seal_cabinet: Object.freeze({
    polity: 'concord_emerald_bough',
    subBiome: 'whispering_forest',
    belt: 'sylvan_reaches',
    rarityTier: 3,
    slot: 'display_shelf',
    guildRole: 'rank_seal_registry_cabinet',
    emissiveHex: '#6ce4a8',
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
    for (const arr of [buf.positions, buf.normals, buf.colors]) {
      for (let i = 0; i < arr.length; i += 1) {
        assert.ok(Number.isFinite(arr[i]), `${label} non-finite float in ${buf.materialKey}`);
      }
    }
  }
  return emitted;
}

test('source hygiene: zero three imports, zero spaced middots, zero emoji, valid paint presets, zero matte_voxel or fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'guildWarroomCraftHelpers.js',
    'guildWarroomPropsA.js',
    'guildWarroomPropsB.js',
    'index.js',
  ]);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji in ${file}`);
    for (const banned of ['matte_voxel', 'water', 'oil', 'magma']) {
      assert.ok(!content.includes(`'${banned}'`), `forbidden '${banned}' literal in ${file}`);
      assert.ok(!content.includes(`"${banned}"`), `forbidden "${banned}" literal in ${file}`);
    }
    let m;
    PAINT_CALL_RE.lastIndex = 0;
    while ((m = PAINT_CALL_RE.exec(content)) !== null) {
      assert.ok(VALID_PAINT_PRESETS.has(m[1]), `invalid paint() preset "${m[1]}" in ${file}`);
    }
  }
});

test('pack descriptor, GUILD_WARROOM_PROP_LINKS, discoveryMeta, and validateAssetPackDescriptor pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_adventurer_guild_warroom_and_care_props');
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

  const links = packMod.GUILD_WARROOM_PROP_LINKS;
  assert.deepEqual(Object.keys(links).sort(), [...EXPECTED_IDS].sort());
  const seenPolities = new Set();
  for (const id of EXPECTED_IDS) {
    const actual = links[id];
    const exp = EXPECTED_LINKS[id];
    assert.equal(actual.polity, exp.polity, `${id} polity mismatch`);
    assert.equal(actual.subBiome, exp.subBiome, `${id} subBiome mismatch`);
    assert.equal(actual.belt, exp.belt, `${id} belt mismatch`);
    assert.equal(actual.rarityTier, exp.rarityTier, `${id} rarityTier mismatch`);
    assert.ok(Number.isInteger(actual.rarityTier) && actual.rarityTier >= 1 && actual.rarityTier <= 4);
    assert.equal(actual.slot, exp.slot, `${id} slot mismatch`);
    assert.equal(actual.guildRole, exp.guildRole, `${id} guildRole mismatch`);
    assert.equal(actual.hasEmissive, true, `${id} should have emissive link`);
    assert.equal(actual.emissiveHex, exp.emissiveHex, `${id} emissiveHex mismatch`);
    seenPolities.add(actual.polity);
  }
  assert.equal(seenPolities.size, 5, 'expected all 5 polities represented');
});

test('PackLoader lazy loads, registers, and disposes all 5 guild war-room & care props cleanly', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_civic/adventurer_guild_warroom_and_care_props/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.PACK_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_adventurer_guild_warroom_and_care_props');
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

test('all 5 assets pass LOD0 & LOD1: minY===0, rawPruned===0 (LOD0/LOD1/grid1), <=2% drift, drawCalls<=12, emissive_rune survival, zero matte/fluids', () => {
  for (const entry of packMod.ENTRIES) {
    const exp = EXPECTED_LINKS[entry.id];
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.voxelSizeMeters, 0.025);
    assert.equal(entry.furnishingMeta.functionalSlotType, exp.slot);
    assert.ok(
      INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(entry.furnishingMeta.functionalSlotType),
      `${entry.id} non-canonical functionalSlotType "${entry.furnishingMeta.functionalSlotType}"`
    );

    const discValidation = validateAssetDiscoveryMeta(entry.discoveryMeta);
    assert.equal(
      discValidation.ok,
      true,
      `${entry.id} discoveryMeta failed validation: ${JSON.stringify(discValidation.errors)}`
    );
    assert.equal(entry.discoveryMeta.schemaVersion, 1);
    assert.equal(entry.discoveryMeta.rarityTier, exp.rarityTier);
    assert.ok(Number.isInteger(entry.discoveryMeta.rarityTier) && entry.discoveryMeta.rarityTier >= 1 && entry.discoveryMeta.rarityTier <= 4);
    assert.equal(entry.placement.groundedAtY, 0);
    assert.equal(entry.forbidStaticWater, true);
    assert.ok(EXPECTED_POLITIES.includes(entry.polityId), `${entry.id} unexpected polityId`);
    assert.ok(Array.isArray(entry.furnishingMeta.interactionSockets) && entry.furnishingMeta.interactionSockets.length >= 2);
    assert.deepEqual(entry.furnishingMeta.interactionSockets, entry.interactionSockets);

    if (entry.fluidContainers) {
      for (const c of entry.fluidContainers) {
        assert.equal(c.dry, true, `${entry.id} container ${c.id} must be dry`);
        assert.equal(c.dryShell, true, `${entry.id} container ${c.id} must be dryShell`);
        assert.equal(c.forbidStaticWater, true, `${entry.id} container ${c.id} must forbidStaticWater`);
        assert.equal(c.initialVolumeLiters, 0, `${entry.id} container ${c.id} initialVolumeLiters must be 0`);
      }
    }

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
