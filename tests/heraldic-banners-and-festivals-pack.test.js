/**
 * @file tests/heraldic-banners-and-festivals-pack.test.js
 * Contract, polity linkage, grounding, connectivity (`rawPruned === 0` LOD0 & LOD1),
 * draw-call budget (`<= 12`), zero-`matte_voxel`, zero static fluids, and PackLoader
 * compatibility tests for `pack_heraldic_banners_and_festivals`.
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
import {
  classifySizeClass,
  extractPackEntries,
} from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/props_civic/heraldic_banners_and_festivals/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import worldAtlas from '../godot/data/world_atlas_v1.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_civic/heraldic_banners_and_festivals');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);
const FLUID_KEYS = new Set(['water', 'oil', 'magma']);

const EXPECTED_IDS = [
  'bnr_morningstar_sun_standard',
  'bnr_copperanvil_forge_gear_pennant',
  'bnr_emeraldbough_leaf_arch_garland',
  'bnr_ironthorn_blackiron_war_standard',
  'bnr_greyharbor_tide_signal_mast',
  'bnr_blacksail_corsair_jolly_totem',
];

const EXPECTED_POLITIES = {
  bnr_morningstar_sun_standard: 'kingdom_morningstar',
  bnr_copperanvil_forge_gear_pennant: 'commonwealth_copperanvil',
  bnr_emeraldbough_leaf_arch_garland: 'concord_emerald_bough',
  bnr_ironthorn_blackiron_war_standard: 'marches_ironthorn',
  bnr_greyharbor_tide_signal_mast: 'kingdom_greyharbor_south',
  bnr_blacksail_corsair_jolly_totem: 'blacksail_corsair_syndicate',
};

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or static fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(
    files.sort(),
    ['bannersA.js', 'bannersB.js', 'index.js']
  );

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    assert.ok(!content.includes("'matte_voxel'"), `forbidden matte_voxel string found in ${file}`);
    assert.ok(!content.includes('"matte_voxel"'), `forbidden matte_voxel string found in ${file}`);
    for (const fk of FLUID_KEYS) {
      assert.ok(!content.includes(`'${fk}'`), `forbidden static fluid material '${fk}' found in ${file}`);
      assert.ok(!content.includes(`"${fk}"`), `forbidden static fluid material "${fk}" found in ${file}`);
    }
  }
});

test('pack descriptor exports and validateAssetPackDescriptor contract pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_heraldic_banners_and_festivals');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.equal(packMod.HERALDIC_POLITY_IDS.length, 6);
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
  assert.equal(extracted.length, 6);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );
});

test('HERALDIC_POLITY_LINKS maps all 6 banners/garlands to exact polities/factions, hubs, and sub-biomes', () => {
  const links = packMod.HERALDIC_POLITY_LINKS;
  assert.equal(Object.keys(links).length, 6);
  const atlasSiteIds = new Set(worldAtlas.sites.map((s) => s.id));

  for (const id of EXPECTED_IDS) {
    const link = links[id];
    assert.ok(link, `missing HERALDIC_POLITY_LINKS entry for ${id}`);
    assert.equal(link.polityId, EXPECTED_POLITIES[id], `polity mismatch for ${id}`);
    assert.ok(packMod.HERALDIC_POLITY_IDS.includes(link.polityId));
    assert.ok(atlasSiteIds.has(link.hubSiteId), `unknown atlas hubSiteId ${link.hubSiteId} for ${id}`);
    if (link.capitalCityId !== null) {
      assert.ok(atlasSiteIds.has(link.capitalCityId), `unknown atlas capitalCityId ${link.capitalCityId} for ${id}`);
    }
    assert.ok(typeof link.primarySubBiome === 'string' && link.primarySubBiome.length > 0);
    assert.ok(Array.isArray(link.subBiomes) && link.subBiomes.includes(link.primarySubBiome));
  }
});

test('PackLoader lazy loads and registers all 6 entries into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_civic/heraldic_banners_and_festivals/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.HERALDIC_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_heraldic_banners_and_festivals');
  assert.equal(record.entries.length, 6);

  const furnishings = [];
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(item) {
      assert.ok(item instanceof PlaceableInteriorFurnishingBase);
      furnishings.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 6);
  assert.equal(furnishings.length, 6);

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 6 standards pass grounding (yMin===0 LOD0/LOD1), rawPruned===0, <=2% drift, drawCalls<=12, zero matte_voxel, finite buffers', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.placement.groundedAtY, 0);
    assert.ok(entry.polityLink, `missing polityLink on ${entry.id}`);
    assert.equal(entry.polityId, EXPECTED_POLITIES[entry.id]);
    assert.ok(Array.isArray(entry.furnishingMeta?.interactionSockets) && entry.furnishingMeta.interactionSockets.length >= 1);

    const scope = new ResourceScope(`test:${entry.id}`);
    const handle = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 12, `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 12`);
    assert.equal(handle.rawPruned, 0, `${entry.id} rawPruned=${handle.rawPruned}`);
    assert.equal(handle.droppedVoxels, 0, `${entry.id} droppedVoxels=${handle.droppedVoxels}`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} not grounded at LOD0 minY=${handle.bounds.min.y}`);

    // Verify metadata bounds match built runtime bounds tightly (<= 2% drift)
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
    assert.ok(['medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    // Finite buffer checks + zero matte_voxel + zero static fluids + canonical material keys
    assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
    const emittedMats = new Set();
    for (const buf of handle.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} emitted static fluid ${buf.materialKey}`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      emittedMats.add(buf.materialKey);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }
    assert.deepEqual(
      [...emittedMats].sort(),
      [...entry.budget.sharedMaterialKeys].sort(),
      `${entry.id} declared sharedMaterialKeys mismatch emitted buffers`
    );

    // Dual build() signature + LOD1 decimation + strict grounding + rawPruned===0
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(hLod1.stats.drawCalls > 0 && hLod1.stats.drawCalls <= 12, `${entry.id} LOD1 drawCalls=${hLod1.stats.drawCalls} exceeds 12`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 ungrounded minY=${hLod1.bounds.min.y}`);
    assert.equal(hLod1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${hLod1.rawPruned}`);
    for (const buf of hLod1.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} LOD1 emitted matte_voxel`);
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} LOD1 emitted static fluid ${buf.materialKey}`);
    }
    hLod1.dispose();

    // Idempotent scope disposal
    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
