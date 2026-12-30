import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { renderGodotAssetIdAliases } from '../scripts/export/sync-asset-id-aliases.mjs';
import { loadAssetCatalog } from '../scripts/engineering/lib/asset-catalog.mjs';
import { resolveCanonicalAssetId, resolveCanonicalAssetRef } from '../src/content/packs/AssetIdAliases.js';
import { createRuntimePackLoader } from '../src/core/asset_runtime/RuntimePackLoader.js';
import { ZoneRequests } from '../src/core/asset_runtime/stream/ZoneRequests.js';
import { resolveQuestAsset } from '../src/domain/quests/seed/QuestAssets.js';

const natural = 'pack_c2_fauna_natural_wildlife';
const ambient = 'pack_c10_ambient_wildlife_and_critters';
const wildlife = 'pack_fauna_creature_families_wildlife';
const pairs = [
  [ambient, 'c10_amb_forest_sika_deer', natural, 'c2_fauna_forest_sika_deer'],
  [natural, 'c5_fau_woodland_red_fox', wildlife, 'c4_wildlife_red_fox'],
  [natural, 'c5_fau_thicket_hedgehog', natural, 'c2_fauna_thicket_hedgehog'],
];

test('retired fauna resolve to a single active catalog entry and retain the correct pack', async () => {
  const { descriptors, routes } = await loadAssetCatalog();
  const totalEntries = descriptors.reduce((total, pack) => total + pack.entries.length, 0);
  assert.ok(totalEntries >= 3092, `Catalog entry count ${totalEntries} must not regress below Round 6 baseline 3092`);
  assert.equal(routes.all.length, totalEntries, 'Catalog routes must match total descriptor entries 1:1');
  assert.equal(resolveCanonicalAssetId('unchanged_unknown_asset'), 'unchanged_unknown_asset');
  assert.equal(resolveCanonicalAssetId('constructor'), 'constructor');

  const loader = createRuntimePackLoader();
  try {
    for (const [oldPack, oldId, packId, assetId] of pairs) {
      assert.equal(resolveCanonicalAssetId(oldId), assetId);
      assert.equal(resolveCanonicalAssetId(assetId), assetId);
      assert.deepEqual(resolveCanonicalAssetRef(oldPack, oldId), { packId, assetId });
      assert.equal(routes.all.some((asset) => asset.assetId === oldId), false);
      assert.equal(routes.exact(oldPack, oldId), routes.exact(packId, assetId));
      assert.equal(routes.exact('unrelated_pack', oldId), null);
      const canonical = await loader.loadAssetEntry(packId, assetId);
      assert.equal(canonical.id, assetId);
      assert.equal(await loader.loadAssetEntry(oldPack, oldId), canonical);
    }
    const fox = (await loader.loadAssetEntry(natural, pairs[1][1])).createInstance();
    assert.equal(
      fox.evaluateEcologicalBehaviorAt({ hourOfDay: 19, distToThreatM: 45 }).behaviorState,
      'predator_stalk_and_hunt',
    );
  } finally {
    loader.dispose();
  }
});

test('a saved scene reference routes through the same asset request and quest fallback', async () => {
  const [oldPack, oldId, packId, assetId] = pairs[0];
  const opened = [];
  const zones = new ZoneRequests({
    leases: {
      async acquire(key) {
        const request = JSON.parse(key);
        opened.push(request);
        return { instance: request, release() {} };
      },
      releaseOwner() {},
    },
  });
  try {
    const base = { placementId: 'deer', lod: 0 };
    const restored = await zones.sync('glade', 1, [{ ...base, packId: oldPack, assetId: oldId }]);
    const canonical = await zones.sync('glade', 1, [{ ...base, packId, assetId }]);
    assert.equal(restored.ok, true);
    assert.equal(canonical.ok, true);
    assert.deepEqual(opened, [{ packId, assetId, lod: 0 }]);
  } finally {
    zones.dispose();
  }

  const fallback = { packId: oldPack, assetId: oldId };
  const resolution = resolveQuestAsset(fallback, null, () => false);
  assert.equal(resolution.requestedAssetId, oldId);
  assert.equal(resolution.resolvedAssetId, assetId);
  assert.equal(resolution.packId, packId);
});

test('Godot alias mirror is byte-identical to the generated source', () => {
  const data = new URL('../godot/data/asset_id_aliases_v1.gd', import.meta.url);
  assert.equal(readFileSync(data, 'utf8'), renderGodotAssetIdAliases());
});
