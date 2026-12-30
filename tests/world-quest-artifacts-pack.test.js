/**
 * @file tests/world-quest-artifacts-pack.test.js
 * Contract, grounding (`yMin === 0` at LOD0 & LOD1), connectivity (`rawPruned === 0`),
 * bounds drift (`<= 2%`), draw-call budget (`<= 10`), finite buffers, zero matte fallback,
 * zero static fluids, zero Three.js imports, QUEST_ARTIFACT_LINKS, PackLoader, and
 * source hygiene tests for `pack_world_quest_artifacts`.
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
import * as packMod from '../src/content/packs/relics_artifacts/world_quest_artifacts/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/relics_artifacts/world_quest_artifacts');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_IDS = [
  'qart_sundered_cinder_crown_shard',
  'qart_sunken_bell_bronze_clapper',
  'qart_astral_celestial_chronometer',
  'qart_copperanvil_runic_heart_ingot',
  'qart_emeraldbough_heartseed_chalice',
  'qart_underdark_drow_matron_seal',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\(['"]three(?:\/[^'"]*)?['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or static fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(
    files.sort(),
    ['index.js', 'questArtifactsA.js', 'questArtifactsB.js']
  );

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(content), false, `forbidden three import found in ${file}`);
    assert.equal(SPACED_MIDDOT_RE.test(content), false, `forbidden spaced middot found in ${file}`);
    assert.equal(EMOJI_RE.test(content), false, `forbidden Unicode emoji found in ${file}`);
    for (const forbidden of ['matte_voxel', 'water', 'oil', 'magma']) {
      assert.equal(content.includes(`'${forbidden}'`), false, `forbidden '${forbidden}' literal found in ${file}`);
      assert.equal(content.includes(`"${forbidden}"`), false, `forbidden "${forbidden}" literal found in ${file}`);
    }
  }

  const testSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(testSrc), false, 'forbidden spaced middot in test file');
  assert.equal(EMOJI_RE.test(testSrc), false, 'forbidden Unicode emoji in test file');
});

test('pack descriptor exports and validateAssetPackDescriptor contract pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_world_quest_artifacts');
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
  assert.equal(extracted.length, 6);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );
});

test('QUEST_ARTIFACT_LINKS maps all 6 relics to valid polity, faction arc, rarity 3..4, and interaction hook', () => {
  const links = packMod.QUEST_ARTIFACT_LINKS;
  assert.equal(Object.keys(links).length, 6);

  for (const id of EXPECTED_IDS) {
    const link = links[id];
    assert.ok(link, `missing QUEST_ARTIFACT_LINKS entry for ${id}`);
    assert.ok(packMod.NINE_CANONICAL_POLITY_IDS.includes(link.polityId), `invalid polityId ${link.polityId} on ${id}`);
    assert.ok(typeof link.factionArc === 'string' && link.factionArc.length > 0);
    assert.ok(link.rarityTier === 3 || link.rarityTier === 4, `unexpected rarityTier=${link.rarityTier} on ${id}`);
    assert.ok(typeof link.artifactRole === 'string' && link.artifactRole.length > 0);
    assert.ok(typeof link.interactionHook === 'string' && link.interactionHook.length > 0);
    assert.ok(Number.isFinite(link.recommendedRadiusM) && link.recommendedRadiusM >= 1.0 && link.recommendedRadiusM <= 4.0);
  }
});

test('PackLoader lazy loads and registers all 6 relics into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  assert.equal(registry.has(packMod.PACK_ID), true, 'pack_world_quest_artifacts must be registered in default manifest.json');
  registry.registerManifestEntry(
    {
      packId: packMod.PACK_ID,
      domain: packMod.PACK_DOMAIN,
      packVersion: packMod.PACK_VERSION,
      modulePath: './relics_artifacts/world_quest_artifacts/index.js',
      baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
      polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
      enabled: true,
      loader: async () => packMod,
    },
    { override: true }
  );

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_world_quest_artifacts');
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

test('all 6 relics build cleanly: finite buffers, minY===0 & rawPruned===0 at LOD0&LOD1, <=2% drift, drawCalls<=10, zero matte_voxel, zero static fluids', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.placement.groundedAtY, 0);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.voxelSizeMeters, 0.01);
    assert.ok(entry.questArtifactLink, `missing questArtifactLink on ${entry.id}`);
    assert.equal(entry.rarityTier, entry.questArtifactLink.rarityTier);
    assert.ok(
      Array.isArray(entry.furnishingMeta.interactionSockets) && entry.furnishingMeta.interactionSockets.length >= 1,
      `missing interactionSockets on ${entry.id}`
    );

    const scope = new ResourceScope(`test:${entry.id}`);
    const handle = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.equal(handle.forbidStaticWater, true);
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(
      handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 10,
      `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 10`
    );
    assert.equal(handle.rawPruned, 0, `${entry.id} rawPruned=${handle.rawPruned}`);
    assert.equal(handle.droppedVoxels, 0, `${entry.id} droppedVoxels=${handle.droppedVoxels}`);
    assert.equal(handle.pruneStats.pruned, 0, `${entry.id} pruneStats.pruned=${handle.pruneStats.pruned}`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} LOD0 not grounded minY=${handle.bounds.min.y}`);

    const builtW = handle.bounds.max.x - handle.bounds.min.x;
    const builtH = handle.bounds.max.y - handle.bounds.min.y;
    const builtD = handle.bounds.max.z - handle.bounds.min.z;
    const maxDim = Math.max(builtW, builtH, builtD);
    assert.ok(maxDim >= 0.55 && maxDim <= 0.90, `${entry.id} maxDim=${maxDim.toFixed(3)}m outside hero relic range`);

    const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(
      driftW <= 0.02 && driftH <= 0.02 && driftD <= 0.02,
      `${entry.id} bounds drift > 2%: w=${driftW.toFixed(4)} h=${driftH.toFixed(4)} d=${driftD.toFixed(4)}`
    );
    assert.ok(['small', 'medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
    const emittedMats = new Set();
    for (const buf of handle.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.notEqual(buf.materialKey, 'water', `${entry.id} emitted static fluid`);
      assert.notEqual(buf.materialKey, 'oil', `${entry.id} emitted static fluid`);
      assert.notEqual(buf.materialKey, 'magma', `${entry.id} emitted static fluid`);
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

    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.equal(hLod1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${hLod1.rawPruned}`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 not grounded minY=${hLod1.bounds.min.y}`);
    assert.ok(hLod1.stats.drawCalls <= 10, `${entry.id} LOD1 drawCalls=${hLod1.stats.drawCalls} exceeds 10`);
    for (const buf of hLod1.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} LOD1 emitted matte_voxel`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} LOD1 emitted non-canonical material "${buf.materialKey}"`);
    }
    hLod1.dispose();

    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
