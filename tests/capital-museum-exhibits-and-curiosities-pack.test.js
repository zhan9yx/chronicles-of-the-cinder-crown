/**
 * @file tests/capital-museum-exhibits-and-curiosities-pack.test.js
 * Contract, hygiene, grounding, zero-pruned-voxels (LOD0, LOD1 & downsampled grid1),
 * zero-matte_voxel, zero-static-fluids, MUSEUM_EXHIBIT_LINKS, discoveryMeta.rarityTier,
 * drawCalls<=12, declared-vs-built & LOD0-to-LOD1 bounds drift <=2%, emissive_rune
 * survival, and PackLoader verification for `pack_capital_museum_exhibits_and_curiosities`.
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
import * as packMod from '../src/content/packs/props_civic/capital_museum_exhibits_and_curiosities/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_civic/capital_museum_exhibits_and_curiosities');

const FLUID_KEYS = new Set(['water', 'oil', 'magma']);
const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && !FLUID_KEYS.has(k))
);

const EXPECTED_IDS = [
  'mus_morningstar_fossil_wyvern_skeleton_mount',
  'mus_copperanvil_clockwork_orrery_cabinet',
  'mus_sunspire_gilded_sarcophagus_vitrine',
  'mus_greyharbor_galleon_model_and_globe_case',
  'mus_silverwoods_crystal_botanical_terrarium',
];

const EXPECTED_POLITIES = [
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'sunspire_sultanate',
  'kingdom_greyharbor_south',
  'concord_emerald_bough',
];

const EXPECTED_META = {
  mus_morningstar_fossil_wyvern_skeleton_mount: {
    polity: 'kingdom_morningstar',
    subBiome: 'wildflower_meadow',
    belt: 'windward_meadows',
    rarityTier: 4,
    slot: 'decor',
    exhibitTheme: 'paleontology_wyvern_skeleton',
  },
  mus_copperanvil_clockwork_orrery_cabinet: {
    polity: 'commonwealth_copperanvil',
    subBiome: 'terracotta_canyon',
    belt: 'copper_uplands',
    rarityTier: 3,
    slot: 'lighting',
    exhibitTheme: 'clockwork_celestial_orrery',
  },
  mus_sunspire_gilded_sarcophagus_vitrine: {
    polity: 'sunspire_sultanate',
    subBiome: 'amber_canyon_badlands',
    belt: 'red_mesa',
    rarityTier: 4,
    slot: 'display_shelf',
    exhibitTheme: 'royal_funerary_vitrine',
  },
  mus_greyharbor_galleon_model_and_globe_case: {
    polity: 'kingdom_greyharbor_south',
    subBiome: 'coastal_saltmarsh_harbor',
    belt: 'mist_marsh',
    rarityTier: 3,
    slot: 'display_shelf',
    exhibitTheme: 'maritime_admiralty_galleon_globe',
  },
  mus_silverwoods_crystal_botanical_terrarium: {
    polity: 'concord_emerald_bough',
    subBiome: 'whispering_forest',
    belt: 'silverwoods',
    rarityTier: 3,
    slot: 'decor',
    exhibitTheme: 'elven_crystal_botanical_terrarium',
  },
};

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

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

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, ['index.js', 'museumCraftHelpers.js', 'museumExhibitsA.js', 'museumExhibitsB.js']);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji in ${file}`);
    for (const banned of ['matte_voxel', 'water', 'oil', 'magma']) {
      assert.ok(!content.includes(`'${banned}'`), `forbidden '${banned}' literal in ${file}`);
      assert.ok(!content.includes(`"${banned}"`), `forbidden "${banned}" literal in ${file}`);
    }
  }
});

test('pack descriptor, MUSEUM_EXHIBIT_LINKS, discoveryMeta.rarityTier, and validateAssetPackDescriptor pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_capital_museum_exhibits_and_curiosities');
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

  const links = packMod.MUSEUM_EXHIBIT_LINKS;
  assert.deepEqual(Object.keys(links).sort(), [...EXPECTED_IDS].sort());
  const seenPolities = new Set();
  for (const id of EXPECTED_IDS) {
    const exp = EXPECTED_META[id];
    const link = links[id];
    assert.equal(link.polity, exp.polity, `${id} polity mismatch`);
    assert.equal(link.subBiome, exp.subBiome, `${id} subBiome mismatch`);
    assert.equal(link.belt, exp.belt, `${id} belt mismatch`);
    assert.equal(link.rarityTier, exp.rarityTier, `${id} rarityTier mismatch`);
    assert.ok(Number.isInteger(link.rarityTier) && link.rarityTier >= 3 && link.rarityTier <= 4);
    assert.equal(link.slot, exp.slot, `${id} slot mismatch`);
    assert.equal(link.exhibitTheme, exp.exhibitTheme, `${id} exhibitTheme mismatch`);
    assert.equal(link.hasEmissive, true, `${id} should have emissive link`);
    seenPolities.add(link.polity);
  }
  assert.equal(seenPolities.size, 5, 'expected all 5 capital polities represented');
});

test('PackLoader lazy loads, registers, and disposes all 5 museum exhibits cleanly', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_civic/capital_museum_exhibits_and_curiosities/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.PACK_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_capital_museum_exhibits_and_curiosities');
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

test('all 5 exhibits pass LOD0 & LOD1: minY===0, rawPruned===0, <=2% drift, drawCalls<=12, emissive survival, zero matte/fluids', () => {
  for (const entry of packMod.ENTRIES) {
    const exp = EXPECTED_META[entry.id];
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.voxelSizeMeters, 0.025);
    assert.equal(entry.furnishingMeta.functionalSlotType, exp.slot);
    assert.ok(
      INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(entry.furnishingMeta.functionalSlotType),
      `${entry.id} non-canonical functionalSlotType "${entry.furnishingMeta.functionalSlotType}"`
    );
    assert.equal(entry.placement.groundedAtY, 0);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.polityId, exp.polity);
    assert.ok(entry.discoveryMeta, `${entry.id} missing discoveryMeta`);
    const dmRes = validateAssetDiscoveryMeta(entry.discoveryMeta, `${entry.id}.discoveryMeta`);
    assert.equal(dmRes.ok, true, `${entry.id} invalid discoveryMeta: ${JSON.stringify(dmRes.errors)}`);
    assert.equal(entry.discoveryMeta.rarityTier, exp.rarityTier);
    assert.ok(Number.isInteger(entry.discoveryMeta.rarityTier) && entry.discoveryMeta.rarityTier >= 3 && entry.discoveryMeta.rarityTier <= 4);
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
