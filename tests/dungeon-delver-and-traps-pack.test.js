/**
 * @file tests/dungeon-delver-and-traps-pack.test.js
 * Verification suite for `pack_dungeon_delver_and_traps` (5 subterranean dungeon,
 * delver camp & trap landmarks).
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
  SUBTERRANEAN_FOUR_FACTION_LIST,
  SubterraneanSparseEnclaveBase,
} from '../src/registry/PolymorphicBaseClasses.js';
import * as packMod from '../src/content/packs/subterranean/dungeon_delver_and_traps/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/subterranean/dungeon_delver_and_traps');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_IDS = [
  'dng_dlv_dwarven_steam_lift_cage',
  'dng_dlv_ancient_seal_obelisk_gate',
  'dng_dlv_pressure_plate_dart_pillar',
  'dng_dlv_delver_camp_survey_tent',
  'dng_dlv_cinder_forge_relic_pedestal',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

function assertHandleIntegrity(label, handle, expectedBounds) {
  assert.equal(handle.craftTier, 'v3_mastercraft', `${label} craftTier`);
  assert.equal(handle.rawPruned, 0, `${label} rawPruned=${handle.rawPruned} (expected 0)`);
  assert.ok(handle.stats.vertexCount > 0, `${label} has 0 vertices`);
  assert.ok(handle.stats.triangleCount > 0, `${label} has 0 triangles`);
  assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 16, `${label} drawCalls=${handle.stats.drawCalls} exceeds 16`);
  assert.equal(handle.bounds.min.y, 0, `${label} ungrounded yMin=${handle.bounds.min.y}`);

  const builtW = handle.bounds.max.x - handle.bounds.min.x;
  const builtH = handle.bounds.max.y - handle.bounds.min.y;
  const builtD = handle.bounds.max.z - handle.bounds.min.z;
  const expW = expectedBounds.max.x - expectedBounds.min.x;
  const expH = expectedBounds.max.y - expectedBounds.min.y;
  const expD = expectedBounds.max.z - expectedBounds.min.z;
  assert.ok(Math.abs(builtW - expW) / Math.max(0.1, expW) <= 0.02, `${label} width drift > 2%`);
  assert.ok(Math.abs(builtH - expH) / Math.max(0.1, expH) <= 0.02, `${label} height drift > 2%`);
  assert.ok(Math.abs(builtD - expD) / Math.max(0.1, expD) <= 0.02, `${label} depth drift > 2%`);

  assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
  for (const buf of handle.object3D.buffers) {
    assert.notEqual(buf.materialKey, 'matte_voxel', `${label} emitted matte_voxel`);
    assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${label} emitted non-canonical material "${buf.materialKey}"`);
    assert.ok(buf.vertexCount > 0, `${label} empty vertex buffer`);
    assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0, `${label} invalid index count`);
    for (const arr of [buf.positions, buf.normals, buf.colors]) {
      for (let i = 0; i < arr.length; i += 1) {
        assert.ok(Number.isFinite(arr[i]), `${label} non-finite value in ${buf.materialKey}`);
      }
    }
  }
}

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel literals', () => {
  const packFiles = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).map((f) => path.join(PACK_DIR, f));
  assert.equal(packFiles.length, 6);

  for (const filePath of packFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    const rel = path.relative(REPO_ROOT, filePath);
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import in ${rel}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot in ${rel}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji in ${rel}`);
    assert.ok(!content.includes("'matte_voxel'"), `forbidden matte_voxel literal in ${rel}`);
    assert.ok(!content.includes('"matte_voxel"'), `forbidden matte_voxel literal in ${rel}`);
  }
});

test('pack descriptor, DEEPWELL_DUNGEON_LINKS, factions, and rarityTier pass contract validation', () => {
  assert.equal(packMod.PACK_ID, 'pack_dungeon_delver_and_traps');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'subterranean');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(validation.ok, true, `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`);

  assert.deepEqual(packMod.ENTRIES.map((e) => e.id).sort(), [...EXPECTED_IDS].sort());

  for (const entry of packMod.ENTRIES) {
    const tier = entry.discoveryMeta?.rarityTier;
    assert.ok(Number.isInteger(tier) && tier >= 0 && tier <= 4, `${entry.id} invalid rarityTier=${tier}`);
    const inst = entry.createInstance();
    assert.ok(inst instanceof SubterraneanSparseEnclaveBase);
    assert.ok(SUBTERRANEAN_FOUR_FACTION_LIST.includes(inst.subterraneanFactionId), `${entry.id} invalid faction`);
  }

  const links = packMod.DEEPWELL_DUNGEON_LINKS;
  assert.ok(links.underdark_mycelium_cavern.assetIds.length >= 2);
  assert.ok(links.deepwell_salt_karst_darkriver.assetIds.length === 5);
  assert.ok(links.cinder_charred_thicket.assetIds.includes('dng_dlv_cinder_forge_relic_pedestal'));
  assert.ok(links.cinder_charred_thicket.assetIds.includes('dng_dlv_pressure_plate_dart_pillar'));
  assert.ok(links.cinder_charred_thicket.assetIds.includes('dng_dlv_delver_camp_survey_tent'));
});

test('PackLoader lazy loads and registers all 5 dungeon & delver entries cleanly', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './subterranean/dungeon_delver_and_traps/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.DUNGEON_DELVER_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.entries.length, 5);

  const enclaves = [];
  const mockWorldRegistry = {
    registerSubterraneanSparseEnclave(inst) {
      assert.ok(inst instanceof SubterraneanSparseEnclaveBase);
      enclaves.push(inst.id);
    },
  };

  const summary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(summary.registeredCount, 5);
  assert.equal(enclaves.length, 5);

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 5 dungeon structures build cleanly at LOD0 & LOD1 with rawPruned === 0 and closed atomicSpec', () => {
  for (const entry of packMod.ENTRIES) {
    const scope = new ResourceScope(`test:${entry.id}`);
    const h0 = entry.buildVisual({ lodLevel: 0, scope });
    assertHandleIntegrity(entry.id, h0, entry.bounds);

    assert.deepEqual(Object.keys(h0.atomicSpec).sort(), ['ports', 'version']);
    const socketIds = new Set(h0.interactionSockets.map((s) => s.id));
    for (const port of h0.atomicSpec.ports) {
      assert.ok(socketIds.has(port.socket), `${entry.id} port references missing socket ${port.socket}`);
    }

    const h1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 16, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls}`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 ungrounded yMin=${h1.bounds.min.y}`);
    assert.equal(h1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${h1.rawPruned}`);
    for (const buf of h1.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} LOD1 emitted matte_voxel`);
    }
    h1.dispose();

    scope.dispose();
    assert.equal(h0.disposed, true);
    assert.equal(h0.object3D.buffers.length, 0);
  }
});
