/**
 * @file tests/regional-lighting-and-braziers-pack.test.js
 * Contract, biome/polity/Kelvin linkage, grounding (`yMin === 0` LOD0 & LOD1),
 * connectivity (`rawPruned === 0` LOD0 & LOD1), bounds drift (`<= 2%`),
 * draw-call budget (`<= 10`), emissive_rune survival at LOD0 & LOD1,
 * zero-`matte_voxel`, zero static fluids, zero Three.js imports, and hygiene
 * tests for `pack_regional_lighting_and_braziers`.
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
import * as packMod from '../src/content/packs/props_civic/regional_lighting_and_braziers/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import worldAtlas from '../godot/data/world_atlas_v1.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_civic/regional_lighting_and_braziers');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);
const FLUID_KEYS = new Set(['water', 'oil', 'magma']);

const EXPECTED_IDS = [
  'lgt_morningstar_wrought_streetlamp',
  'lgt_copperanvil_brass_arc_lamp',
  'lgt_emeraldbough_dew_vine_lamp',
  'lgt_frostgate_blueflame_torch_pillar',
  'lgt_desert_pierced_brass_lantern_post',
  'lgt_drow_violet_crystal_sconce_pillar',
];

const EXPECTED_LINKS = {
  lgt_morningstar_wrought_streetlamp: { polityId: 'kingdom_morningstar', thermalBand: 'warm' },
  lgt_copperanvil_brass_arc_lamp: { polityId: 'commonwealth_copperanvil', thermalBand: 'warm' },
  lgt_emeraldbough_dew_vine_lamp: { polityId: 'concord_emerald_bough', thermalBand: 'warm' },
  lgt_frostgate_blueflame_torch_pillar: { polityId: 'marches_ironthorn', thermalBand: 'cool' },
  lgt_desert_pierced_brass_lantern_post: { primarySubBiome: 'amber_canyon_badlands', thermalBand: 'warm' },
  lgt_drow_violet_crystal_sconce_pillar: { primarySubBiome: 'underdark_mycelium_cavern', thermalBand: 'cool' },
};

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or static fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(
    files.sort(),
    ['index.js', 'lampsA.js', 'lampsB.js']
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
  assert.equal(packMod.PACK_ID, 'pack_regional_lighting_and_braziers');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.equal(packMod.LIGHTING_POLITY_IDS.length, 6);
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

test('LIGHTING_BIOME_LINKS maps all 6 lamps to exact polities/biomes, hubs, and warm/cool Kelvin signatures', () => {
  const links = packMod.LIGHTING_BIOME_LINKS;
  assert.equal(Object.keys(links).length, 6);
  const atlasSiteIds = new Set(worldAtlas.sites.map((s) => s.id));

  for (const id of EXPECTED_IDS) {
    const link = links[id];
    const exp = EXPECTED_LINKS[id];
    assert.ok(link, `missing LIGHTING_BIOME_LINKS entry for ${id}`);
    if (exp.polityId) assert.equal(link.polityId, exp.polityId);
    if (exp.primarySubBiome) assert.equal(link.primarySubBiome, exp.primarySubBiome);
    assert.equal(link.thermalBand, exp.thermalBand);
    assert.ok(packMod.LIGHTING_POLITY_IDS.includes(link.polityId));
    assert.ok(atlasSiteIds.has(link.hubSiteId), `unknown atlas hubSiteId ${link.hubSiteId} for ${id}`);
    if (link.capitalCityId !== null) {
      assert.ok(atlasSiteIds.has(link.capitalCityId), `unknown atlas capitalCityId ${link.capitalCityId} for ${id}`);
    }
    assert.ok(Array.isArray(link.subBiomes) && link.subBiomes.includes(link.primarySubBiome));
    assert.ok(Number.isFinite(link.kelvin) && link.kelvin >= 1800 && link.kelvin <= 12000);
    if (link.thermalBand === 'warm') assert.ok(link.kelvin <= 4500, `${id} warm kelvin too high: ${link.kelvin}`);
    if (link.thermalBand === 'cool') assert.ok(link.kelvin >= 6000, `${id} cool kelvin too low: ${link.kelvin}`);
    assert.ok(HEX_COLOR_RE.test(link.emissiveHex), `${id} invalid emissiveHex ${link.emissiveHex}`);
    assert.ok(link.attenuationRadiusM > 0);
  }
});

test('PackLoader lazy loads and registers all 6 streetlamps into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_civic/regional_lighting_and_braziers/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.LIGHTING_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_regional_lighting_and_braziers');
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

test('all 6 streetlamps pass grounding, rawPruned===0, <=2% drift, drawCalls<=10, emissive_rune LOD0/LOD1, zero matte_voxel, finite buffers', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.placement.groundedAtY, 0);
    assert.ok(entry.lightingLink, `missing lightingLink on ${entry.id}`);
    assert.equal(entry.budget.declaredDrawCalls, 2);
    assert.ok(Array.isArray(entry.furnishingMeta?.interactionSockets) && entry.furnishingMeta.interactionSockets.length >= 1);

    const scope = new ResourceScope(`test:${entry.id}`);
    const handle = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 10, `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 10`);
    assert.equal(handle.rawPruned, 0, `${entry.id} rawPruned=${handle.rawPruned}`);
    assert.equal(handle.droppedVoxels, 0, `${entry.id} droppedVoxels=${handle.droppedVoxels}`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} not grounded at LOD0 minY=${handle.bounds.min.y}`);

    // Verify metadata bounds match built runtime bounds tightly (<= 2% drift) & height 3.2m..3.8m
    const builtW = handle.bounds.max.x - handle.bounds.min.x;
    const builtH = handle.bounds.max.y - handle.bounds.min.y;
    const builtD = handle.bounds.max.z - handle.bounds.min.z;
    assert.ok(builtH >= 3.2 && builtH <= 3.8, `${entry.id} height ${builtH}m outside 3.2-3.8m`);
    const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(
      driftW <= 0.02 && driftH <= 0.02 && driftD <= 0.02,
      `${entry.id} bounds drift > 2%: w=${driftW.toFixed(4)} h=${driftH.toFixed(4)} d=${driftD.toFixed(4)}`
    );
    assert.ok(['medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    // Finite buffer checks + zero matte_voxel + zero static fluids + canonical keys + emissive_rune
    assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
    const emittedMats = new Set();
    let emissiveVertsLod0 = 0;
    for (const buf of handle.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} emitted static fluid ${buf.materialKey}`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      emittedMats.add(buf.materialKey);
      if (buf.materialKey === 'emissive_rune') emissiveVertsLod0 += buf.vertexCount;
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }
    assert.ok(emissiveVertsLod0 > 0, `${entry.id} missing emissive_rune at LOD0`);
    assert.deepEqual(
      [...emittedMats].sort(),
      [...entry.budget.sharedMaterialKeys].sort(),
      `${entry.id} declared sharedMaterialKeys mismatch emitted buffers`
    );

    // Dual build() signature + LOD1 decimation + strict grounding + rawPruned===0 + emissive_rune
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(hLod1.stats.drawCalls > 0 && hLod1.stats.drawCalls <= 10, `${entry.id} LOD1 drawCalls=${hLod1.stats.drawCalls} exceeds 10`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 ungrounded minY=${hLod1.bounds.min.y}`);
    assert.equal(hLod1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${hLod1.rawPruned}`);
    let emissiveVertsLod1 = 0;
    for (const buf of hLod1.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} LOD1 emitted matte_voxel`);
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} LOD1 emitted static fluid ${buf.materialKey}`);
      if (buf.materialKey === 'emissive_rune') emissiveVertsLod1 += buf.vertexCount;
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} LOD1 non-finite float in ${buf.materialKey}`);
        }
      }
    }
    assert.ok(emissiveVertsLod1 > 0, `${entry.id} missing emissive_rune at LOD1`);
    hLod1.dispose();

    // Idempotent scope disposal
    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
