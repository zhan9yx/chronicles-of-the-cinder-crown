/**
 * @file tests/monster-camp-props-pack.test.js
 * Contract, grounding, zero-dropped-voxel, material integrity, bounds drift,
 * and PackLoader/catalog compatibility tests for `pack_monster_camp_props`
 * (8 BotW-style interactive monster camp life & tactical props).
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
import * as packMod from '../src/content/packs/props_wilds/monster_camp_props/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_wilds/monster_camp_props');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_IDS = [
  'mprop_goblin_roast_spit_cauldron',
  'mprop_orc_war_horn_gong_stand',
  'mprop_kobold_tallow_candle_minecart',
  'mprop_boarfolk_hide_war_drum',
  'mprop_shaman_totem_brazier_rack',
  'mprop_raider_loot_cage_and_crates',
  'mprop_troll_frozen_bone_pile_hearth',
  'mprop_drow_violet_signal_beacon',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 3, 'expected modular pack source files (index + campPropsA + campPropsB)');

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    assert.ok(!content.includes("'matte_voxel'"), `forbidden matte_voxel string found in ${file}`);
    assert.ok(!content.includes('"matte_voxel"'), `forbidden matte_voxel string found in ${file}`);
  }
});

test('pack descriptor exports and validateAssetPackDescriptor contract pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_monster_camp_props');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.equal(packMod.NINE_CANONICAL_POLITY_IDS.length, 9);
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
  assert.equal(extracted.length, 8);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );
});

test('CAMP_INTENT_PROP_LINKS covers all 8 props with valid ecology intents and camp templates', () => {
  const links = packMod.CAMP_INTENT_PROP_LINKS;
  assert.equal(Object.keys(links).length, 8);

  for (const id of EXPECTED_IDS) {
    const link = links[id];
    assert.ok(link, `missing CAMP_INTENT_PROP_LINKS entry for ${id}`);
    assert.ok(typeof link.primaryIntent === 'string' && link.primaryIntent.length > 0);
    assert.ok(Array.isArray(link.orderKinds) && link.orderKinds.length >= 1);
    assert.ok(Array.isArray(link.campTemplates) && link.campTemplates.length >= 1);
    assert.ok(Array.isArray(link.actionClips) && link.actionClips.length >= 1);
    assert.ok(typeof link.anchorRole === 'string' && link.anchorRole.length > 0);
  }
});

test('PackLoader lazy loads and registers all 8 entries into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_wilds/monster_camp_props/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_monster_camp_props');
  assert.equal(record.entries.length, 8);

  const furnishings = [];
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(item) {
      assert.ok(item instanceof PlaceableInteriorFurnishingBase);
      furnishings.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 8);
  assert.equal(furnishings.length, 8);

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 8 monster camp props build cleanly: finite buffers, grounded yMin===0, <=2% drift, drawCalls<=14, zero dropped voxels, zero matte_voxel', () => {
  for (const entry of packMod.ENTRIES) {
    assert.ok(entry.dimensions && entry.placement && entry.intentLink, `missing metadata on ${entry.id}`);
    assert.equal(entry.placement.groundedAtY, 0);

    const scope = new ResourceScope(`test:${entry.id}`);
    const handle = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(
      handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 14,
      `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 14`
    );
    assert.equal(handle.bounds.min.y, 0, `${entry.id} ungrounded minY=${handle.bounds.min.y}`);
    assert.equal(handle.pruneStats.pruned, 0, `${entry.id} dropped ${handle.pruneStats.pruned} floating voxels`);

    // Tight <= 2% bounds drift check against declared metadata
    const builtW = handle.bounds.max.x - handle.bounds.min.x;
    const builtH = handle.bounds.max.y - handle.bounds.min.y;
    const builtD = handle.bounds.max.z - handle.bounds.min.z;
    const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(
      driftW <= 0.02 && driftH <= 0.02 && driftD <= 0.02,
      `${entry.id} bounds drift exceeds 2%: w=${driftW.toFixed(4)} h=${driftH.toFixed(4)} d=${driftD.toFixed(4)}`
    );

    // Finite buffer checks, zero matte_voxel, canonical keys
    assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
    for (const buf of handle.object3D.buffers) {
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }

    // Verify dual build() signature & LOD1 grounding + decimation
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(
      hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount,
      `${entry.id} LOD1 did not decimate`
    );
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 ungrounded minY=${hLod1.bounds.min.y}`);
    hLod1.dispose();

    // Verify scope disposal cleans up handle idempotently
    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
