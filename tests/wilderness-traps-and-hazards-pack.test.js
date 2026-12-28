/**
 * @file tests/wilderness-traps-and-hazards-pack.test.js
 * Contract, hygiene, grounding, zero-dropped-voxels (LOD0 & LOD1), zero-matte_voxel,
 * bounds calibration, LOD1 material survival, tactical linkage, and PackLoader tests
 * for `pack_wilderness_traps_and_hazards`.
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
import * as packMod from '../src/content/packs/props_wilds/wilderness_traps_and_hazards/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_wilds/wilderness_traps_and_hazards');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_FILES = [
  'index.js',
  'trapsA.js',
  'trapsB.js',
];

const EXPECTED_IDS = [
  'trp_iron_jaw_bear_snare_set',
  'trp_goblin_explosive_pitch_kegs',
  'trp_mistfen_poison_spore_bulb_cluster',
  'trp_kobold_tripwire_rockfall_frame',
  'trp_cinder_magma_vent_geyser_crack',
];

const EXPECTED_SUBBIOMES = {
  trp_iron_jaw_bear_snare_set: 'bandit_ruined_watchpost',
  trp_goblin_explosive_pitch_kegs: 'goblin_watchtower_camp',
  trp_mistfen_poison_spore_bulb_cluster: 'mistfen_willow_mire',
  trp_kobold_tripwire_rockfall_frame: 'kobold_candle_warren',
  trp_cinder_magma_vent_geyser_crack: 'cinder_charred_thicket',
};

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or static fluids', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, EXPECTED_FILES);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    for (const bad of ['matte_voxel', 'water', 'oil', 'magma']) {
      assert.ok(!content.includes(`'${bad}'`), `forbidden material '${bad}' found in ${file}`);
      assert.ok(!content.includes(`"${bad}"`), `forbidden material "${bad}" found in ${file}`);
    }
  }
});

test('pack descriptor exports and validateAssetPackDescriptor contract pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_wilderness_traps_and_hazards');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.equal(packMod.NINE_CANONICAL_POLITY_IDS.length, 9);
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
});

test('TACTICAL_HAZARD_LINKS maps all 5 traps to trigger mechanics, damage families, and target camps/sub-biomes', () => {
  const links = packMod.TACTICAL_HAZARD_LINKS;
  assert.equal(Object.keys(links).length, 5);

  for (const id of EXPECTED_IDS) {
    const link = links[id];
    assert.ok(link, `missing TACTICAL_HAZARD_LINKS entry for ${id}`);
    assert.ok(typeof link.triggerMechanic === 'string' && link.triggerMechanic.length > 0);
    assert.ok(typeof link.elementalDamageFamily === 'string' && link.elementalDamageFamily.length > 0);
    assert.ok(Array.isArray(link.targetCamps) && link.targetCamps.length >= 1);
    assert.ok(Array.isArray(link.targetSubBiomes) && link.targetSubBiomes.length >= 1);
    assert.ok(
      link.targetSubBiomes.includes(EXPECTED_SUBBIOMES[id]),
      `${id} missing expected sub-biome/camp ${EXPECTED_SUBBIOMES[id]}`
    );
  }
  assert.ok(
    links.trp_goblin_explosive_pitch_kegs.targetCamps.includes('orc_rib_palisade_warcamp'),
    'explosive pitch kegs must also target orc_rib_palisade_warcamp'
  );
});

test('PackLoader lazy loads and registers all 5 traps into mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_wilds/wilderness_traps_and_hazards/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_wilderness_traps_and_hazards');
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

test('all 5 tactical traps build cleanly: finite buffers, minY===0 at LOD0 & LOD1, rawPruned===0 at LOD0 & LOD1, <=2% drift, drawCalls<=12, zero matte_voxel or static fluids', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.placement.groundedAtY, 0);
    assert.equal(entry.budget.declaredDrawCalls, 2);
    assert.equal(entry.forbidStaticWater, true);
    assert.ok(
      Array.isArray(entry.furnishingMeta?.interactionSockets) && entry.furnishingMeta.interactionSockets.length >= 2,
      `${entry.id} must declare >= 2 furnishingMeta.interactionSockets`
    );

    const scope = new ResourceScope(`test:${entry.id}`);
    let rootGrid = null;
    const handle = entry.buildVisual({
      lodLevel: 0,
      scope,
      inspectGrid: (g, tag) => {
        if (tag === 'root') rootGrid = g;
      },
    });
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.ok(rootGrid, `${entry.id} did not call inspectGrid('root')`);
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 LOD0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 LOD0 triangles`);
    assert.ok(
      handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 12,
      `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 12`
    );
    assert.equal(handle.rawPruned, 0, `${entry.id} pruned ${handle.rawPruned} floating voxels at LOD0`);
    assert.equal(handle.droppedVoxels, 0, `${entry.id} dropped ${handle.droppedVoxels} floating voxels at LOD0`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} ungrounded at LOD0 minY=${handle.bounds.min.y}`);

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

    assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
    const emittedMats = new Set();
    for (const buf of handle.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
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

    // LOD1 decimation, grounding, connectivity (rawPruned===0), material survival & finite buffers
    const lod1Prune = rootGrid.downsample(2).pruneFloatingVoxels({ policy: 'ground' });
    assert.equal(lod1Prune.pruned, 0, `${entry.id} pruned ${lod1Prune.pruned} floating voxels at LOD1`);

    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(
      hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount,
      `${entry.id} LOD1 did not decimate`
    );
    assert.ok(hLod1.stats.drawCalls <= 12, `${entry.id} LOD1 drawCalls=${hLod1.stats.drawCalls} exceeds 12`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} ungrounded at LOD1 minY=${hLod1.bounds.min.y}`);
    const lod1Mats = new Set(hLod1.object3D.buffers.map((b) => b.materialKey));
    assert.deepEqual(
      [...lod1Mats].sort(),
      [...emittedMats].sort(),
      `${entry.id} lost material channel(s) at LOD1`
    );
    for (const buf of hLod1.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} LOD1 emitted matte_voxel`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} LOD1 emitted non-canonical material "${buf.materialKey}"`);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} LOD1 non-finite float in ${buf.materialKey}`);
        }
      }
    }
    hLod1.dispose();

    // Idempotent ResourceScope disposal
    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
