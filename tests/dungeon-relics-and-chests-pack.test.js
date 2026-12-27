/**
 * @file tests/dungeon-relics-and-chests-pack.test.js
 * Contract, grounding, rawPruned === 0, zero-matte_voxel, dry-fluid-shell,
 * bounds-drift, interactionSockets, REWARD_INTERACTION_LINKS, and PackLoader
 * tests for `pack_dungeon_relics_and_chests`.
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
import * as packMod from '../src/content/packs/relics_artifacts/dungeon_relics_and_chests/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/relics_artifacts/dungeon_relics_and_chests');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_IDS = [
  'rel_chest_ironbound_raider_hoard',
  'rel_chest_gilded_royal_reliquary',
  'rel_chest_drow_obsidian_strongbox',
  'rel_shrine_wayfarer_healing_font',
  'rel_shrine_cinder_forge_anvil_altar',
  'rel_shrine_astral_fasttravel_obelisk',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or static fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(
    files.sort(),
    ['chestsAndShrinesA.js', 'chestsAndShrinesB.js', 'index.js']
  );

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    for (const forbidden of ['matte_voxel', 'water', 'oil', 'magma']) {
      assert.ok(!content.includes(`'${forbidden}'`), `forbidden ${forbidden} literal found in ${file}`);
      assert.ok(!content.includes(`"${forbidden}"`), `forbidden ${forbidden} literal found in ${file}`);
    }
  }
});

test('pack descriptor exports and validateAssetPackDescriptor contract pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_dungeon_relics_and_chests');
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

test('REWARD_INTERACTION_LINKS maps all 6 assets to valid tiers, roles, and interaction hooks', () => {
  const links = packMod.REWARD_INTERACTION_LINKS;
  assert.equal(Object.keys(links).length, 6);

  for (const id of EXPECTED_IDS) {
    const link = links[id];
    assert.ok(link, `missing REWARD_INTERACTION_LINKS entry for ${id}`);
    assert.ok(typeof link.lairTier === 'string' && link.lairTier.length > 0);
    assert.ok(typeof link.shrineRole === 'string' && link.shrineRole.length > 0);
    assert.ok(typeof link.interactionHook === 'string' && link.interactionHook.length > 0);
    assert.ok(Number.isFinite(link.recommendedRadiusM) && link.recommendedRadiusM >= 1.5 && link.recommendedRadiusM <= 5.0);
  }
});

test('PackLoader lazy loads and registers all 6 entries into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './relics_artifacts/dungeon_relics_and_chests/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_dungeon_relics_and_chests');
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

test('all 6 chests, shrines & waystone build cleanly: finite buffers, grounded minY===0 at LOD0&LOD1, rawPruned===0, <=2% drift, drawCalls<=14, zero matte_voxel, dry fluid shells', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.placement.groundedAtY, 0);
    assert.ok(entry.rewardInteractionLink, `missing rewardInteractionLink on ${entry.id}`);
    assert.ok(Array.isArray(entry.furnishingMeta.interactionSockets) && entry.furnishingMeta.interactionSockets.length >= 1);

    const scope = new ResourceScope(`test:${entry.id}`);
    const handle = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(
      handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 14,
      `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 14`
    );
    assert.equal(handle.rawPruned, 0, `${entry.id} rawPruned=${handle.rawPruned}`);
    assert.equal(handle.droppedVoxels, 0, `${entry.id} droppedVoxels=${handle.droppedVoxels}`);
    assert.equal(handle.pruneStats.pruned, 0, `${entry.id} pruneStats.pruned=${handle.pruneStats.pruned}`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} not strictly grounded minY=${handle.bounds.min.y}`);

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
    assert.ok(['small', 'medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    if (entry.forbidStaticWater) {
      assert.equal(handle.forbidStaticWater, true, `${entry.id} missing handle.forbidStaticWater`);
      assert.ok(Array.isArray(handle.fluidContainers) && handle.fluidContainers.length >= 1);
      for (const fc of handle.fluidContainers) {
        assert.equal(fc.closedShell, true);
        assert.equal(fc.dry, true);
        assert.equal(fc.dryShell, true);
        assert.equal(fc.forbidStaticWater, true);
        assert.equal(fc.initialVolumeLiters, 0);
        assert.equal(fc.initialMass, 0);
      }
    }

    assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
    const emittedMats = new Set();
    for (const buf of handle.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.notEqual(buf.materialKey, 'water', `${entry.id} emitted static water`);
      assert.notEqual(buf.materialKey, 'oil', `${entry.id} emitted static oil`);
      assert.notEqual(buf.materialKey, 'magma', `${entry.id} emitted static magma`);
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
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 ungrounded minY=${hLod1.bounds.min.y}`);
    hLod1.dispose();

    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
