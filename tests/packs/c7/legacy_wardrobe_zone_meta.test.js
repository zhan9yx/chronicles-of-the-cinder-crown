/**
 * @file tests/packs/c7/legacy_wardrobe_zone_meta.test.js
 * Verification suite for Wave 7 Round C7 — Agent 3 / Resculpt Wave R2-04a:
 * `pack_c7_legacy_wardrobe_zone_meta` (domain: 'wardrobe').
 *
 * Verifies:
 * 1. Dynamic manifest scan: all 119 historical C1-C6 `category === 'garment'` IDs exist 100%
 *    in `LEGACY_WARDROBE_ZONE_INDEX` with zero omissions, alongside 140 core wardrobe blueprints
 *    and 20 C7 occupational workwear garments (279 indexed garments total).
 * 2. `validateAssetPackDescriptor(pack)` passes with 0 errors across all 24 entries
 *    (4 `narrative` slot-group zone atlases + 20 `garment` multi-cultural daily workwear items),
 *    with mandatory `i18nKey` and `i18nLoreKey`.
 * 3. `auditPackJsSource` & `scanSourceForCopyAndIp` pass with 0 errors and 0 warnings
 *    (0 high-risk IP terms, 0 `Mithril`, 0 smooth geometry tokens, 2-6 Chinese char names, 25-60 char lore).
 * 4. All 20 V2 workwear garments (`craftTier === 'v2_sculpted'`, `hasBakedAO === true`,
 *    `voxelSizeMeters` in `0.018..0.028m`, LOD0 `650..2400v`) pass `buildVisual(ctx)`,
 *    dual-channel dyeing with fixed hardware invariance, `hybridRenderHints`, and `ResourceScope.dispose()`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import defaultPack, {
  pack,
  LEGACY_WARDROBE_ZONE_INDEX,
  LEGACY_WARDROBE_ZONE_LIST,
  LEGACY_WARDROBE_PACK_ENTRIES,
  ZONE_ATLAS_NARRATIVE_ENTRIES,
  DAILY_WORKWEAR_GARMENT_ENTRIES,
  resolveGarmentRigidSoftZones,
} from '../../../src/content/packs/wardrobe/legacy_wardrobe_zone_meta/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  FASHION_SLOTS,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACKS_ROOT = path.join(REPO_ROOT, 'src/content/packs');
const C7_PACK_DIR = path.join(PACKS_ROOT, 'wardrobe/legacy_wardrobe_zone_meta');

const CANONICAL_BONES = new Set([
  'root',
  'pelvis',
  'spine',
  'chest',
  'neck',
  'head',
  'shoulder.L',
  'shoulder.R',
  'upperArm.L',
  'upperArm.R',
  'forearm.L',
  'forearm.R',
  'hand.L',
  'hand.R',
  'thigh.L',
  'thigh.R',
  'shin.L',
  'shin.R',
  'foot.L',
  'foot.R',
]);

const EXPECTED_20_WORKWEAR_NAMES = [
  '粗麻农夫衫',
  '草编遮阳帽',
  '牧羊毛毡背',
  '防泥绑腿裤',
  '白布厨师服',
  '双排扣围裙',
  '酒窖防潮衣',
  '厚牛皮锻裙',
  '隔热护臂衫',
  '矿工帆布服',
  '多袋药师袍',
  '防溅皮围胸',
  '采药轻便衫',
  '丝领行商褂',
  '多扣账房衣',
  '驼队防风袍',
  '驿卒短夹克',
  '桐油渔夫衣',
  '涉水高腰裤',
  '船工粗布衫',
];

function floatArraysDiffer(arrA, arrB) {
  if (arrA.length !== arrB.length) return true;
  for (let i = 0; i < arrA.length; i += 1) {
    if (Math.abs(arrA[i] - arrB[i]) > 1e-5) return true;
  }
  return false;
}

test('1. Dynamic manifest scan: all 119 historical C1-C6 garment IDs exist 100% in LEGACY_WARDROBE_ZONE_INDEX with zero omissions', async () => {
  const manifestPath = path.join(PACKS_ROOT, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  const historicalGarments = [];
  for (const p of manifest.packs) {
    if (p.packId === 'pack_c7_legacy_wardrobe_zone_meta') continue;
    if (!/^pack_c[1-6]_/.test(p.packId)) continue;
    const abs = path.resolve(PACKS_ROOT, p.modulePath);
    const mod = await import(pathToFileURL(abs).href);
    const loadedPack = mod.pack || mod.default;
    for (const entry of loadedPack.entries) {
      if (entry.category === 'garment') {
        historicalGarments.push({
          id: entry.id,
          packId: loadedPack.packId,
          slot: entry.garmentMeta.slot,
        });
      }
    }
  }

  assert.equal(
    historicalGarments.length,
    119,
    `Expected 119 historical C1-C6 garment entries across manifest, found ${historicalGarments.length}`
  );
  assert.equal(pack.legacyWardrobeZoneIndex, LEGACY_WARDROBE_ZONE_INDEX);
  assert.equal(LEGACY_WARDROBE_ZONE_LIST.length, 279, 'Expected 119 legacy + 140 core + 20 C7 = 279 indexed garments');

  let toggleableCount = 0;
  let pureRigidCount = 0;

  for (const hg of historicalGarments) {
    const rec = LEGACY_WARDROBE_ZONE_INDEX[hg.id];
    assert.ok(rec, `Missing historical garment "${hg.id}" (from ${hg.packId}) in LEGACY_WARDROBE_ZONE_INDEX`);
    assert.equal(rec.garmentId, hg.id);
    assert.equal(rec.slot, hg.slot);
    assert.equal(rec.sourcePackId, hg.packId);
    assert.equal(resolveGarmentRigidSoftZones(hg.id), rec);
    assert.equal(resolveGarmentRigidSoftZones({ id: hg.id }), rec);

    assert.ok(Array.isArray(rec.rigidMicroVoxelZones) && rec.rigidMicroVoxelZones.length >= 1);
    for (const rz of rec.rigidMicroVoxelZones) {
      assert.ok(typeof rz.zoneId === 'string' && rz.zoneId.length > 0);
      assert.ok(CANONICAL_BONES.has(rz.anchorBone), `${hg.id}: unknown rigid anchorBone "${rz.anchorBone}"`);
      assert.ok(typeof rz.labelZh === 'string' && rz.labelZh.length <= 14);
    }

    assert.ok(Array.isArray(rec.routeCSoftClothZones));
    if (rec.canToggleRouteC) {
      toggleableCount += 1;
      assert.ok(rec.routeCSoftClothZones.length >= 1, `${hg.id}: canToggleRouteC=true requires soft zones`);
      for (const sz of rec.routeCSoftClothZones) {
        assert.ok(typeof sz.zoneId === 'string' && sz.zoneId.length > 0);
        assert.ok(CANONICAL_BONES.has(sz.anchorBone), `${hg.id}: unknown soft anchorBone "${sz.anchorBone}"`);
        assert.ok(sz.stiffness > 0 && sz.stiffness <= 1);
        assert.ok(sz.damping > 0 && sz.damping <= 1);
        assert.ok(sz.windScale > 0 && sz.windScale <= 2);
        assert.ok(sz.collisionRadius > 0 && sz.collisionRadius <= 0.25);
        assert.equal(sz.canToggleRouteC, true);
      }
    } else {
      pureRigidCount += 1;
      assert.equal(rec.routeCSoftClothZones.length, 0, `${hg.id}: pure rigid garment must have empty routeCSoftClothZones`);
    }
  }

  assert.ok(toggleableCount > 40, 'Must classify soft-cloth toggleable garments');
  assert.ok(pureRigidCount > 20, 'Must classify pure-rigid boots/helms/visors with canToggleRouteC=false');

  for (const slot of FASHION_SLOTS) {
    const fallback = resolveGarmentRigidSoftZones(slot);
    assert.ok(fallback && fallback.slot === slot);
  }
  assert.equal(resolveGarmentRigidSoftZones('nonexistent_slot_or_id'), null);

  const atlasRecordSum = ZONE_ATLAS_NARRATIVE_ENTRIES.reduce(
    (acc, e) => acc + e.zoneAtlasMeta.totalRecords,
    0
  );
  assert.equal(atlasRecordSum, 279);
});

test('2. pack_c7_legacy_wardrobe_zone_meta passes validateAssetPackDescriptor and 24-entry i18n/naming/contract gates', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c7_legacy_wardrobe_zone_meta');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'wardrobe');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 24);
  assert.equal(ZONE_ATLAS_NARRATIVE_ENTRIES.length, 4);
  assert.equal(DAILY_WORKWEAR_GARMENT_ENTRIES.length, 20);
  assert.equal(pack.entries, LEGACY_WARDROBE_PACK_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  const actualWorkwearNames = DAILY_WORKWEAR_GARMENT_ENTRIES.map((e) => e.name);
  assert.deepEqual(actualWorkwearNames, EXPECTED_20_WORKWEAR_NAMES);

  const pureChinese2To6 = /^[\u4e00-\u9fff]{2,6}$/;
  const seenIds = new Set();
  const seenIcons = new Set();

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c7_wzone_'), `${entry.id} must start with c7_wzone_`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c7_wzone_'),
      `${entry.iconRecipe.recipeId} must start with icon_c7_wzone_`
    );
    assert.equal(entry.domain, 'wardrobe');
    assert.equal(entry.i18nKey, `pack.c7.wardrobe.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c7.wardrobe.${entry.id}.lore`);
    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);
    assert.equal(seenIcons.has(entry.iconRecipe.recipeId), false);
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.ok(
      pureChinese2To6.test(entry.name),
      `${entry.id}: entry.name "${entry.name}" must be 2-6 pure Chinese characters`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: entry.lore length (${entry.lore.length}) must be in [25, 60]`
    );
  }
});

test('3. auditPackJsSource and check-copy-and-ip pass with 0 errors, 0 warnings, 0 \u004dithril, and 0 smooth tokens', () => {
  const files = fs
    .readdirSync(C7_PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.equal(files.length, 4);
  const forbiddenSmoothOrMithril = /\b(?:sphere|cylinder|cone|torus|capsule|ring|circle|mithril)\b/i;

  for (const filename of files) {
    const absPath = path.join(C7_PACK_DIR, filename);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `wardrobe/legacy_wardrobe_zone_meta/${filename}`;
    const repoRelPath = `src/content/packs/wardrobe/legacy_wardrobe_zone_meta/${filename}`;

    const packErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(packErrors, [], `auditPackJsSource violations in ${repoRelPath}: ${JSON.stringify(packErrors)}`);

    const copyIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(copyIssues, [], `check-copy-and-ip issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`);

    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain 0 middle-dot characters`);
    const badToken = source.match(forbiddenSmoothOrMithril);
    assert.equal(badToken, null, `${repoRelPath} contains forbidden smooth/\u004dithril token: ${badToken?.[0]}`);
  }
});

test('4. 20 V2 daily workwear garments (0.018..0.028m, 650..2400v, Baked AO) pass buildVisual, dual-channel dyeing, fixed hardware invariance, hybridRenderHints, and ResourceScope cleanup', async () => {
  const worldRegistry = new WorldContentRegistry();
  const regSummary = registerIntoWorldContentRegistry(pack, worldRegistry);
  assert.equal(regSummary.registeredCount, 24);
  assert.equal(worldRegistry.isekaiRelicsAndArtifacts.size, 24);

  for (const entry of pack.entries) {
    const inst = worldRegistry.isekaiRelicsAndArtifacts.get(entry.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
  }

  const atlasScope = new ResourceScope('test_c7_zone_atlas');
  for (const atlasEntry of ZONE_ATLAS_NARRATIVE_ENTRIES) {
    const h = atlasEntry.buildVisual({ scope: atlasScope });
    assert.equal(h.assetId, atlasEntry.id);
    assert.equal(h.disposed, false);
  }
  atlasScope.dispose();
  assert.equal(atlasScope.getStats().activeHandles, 0);

  for (const entry of DAILY_WORKWEAR_GARMENT_ENTRIES) {
    const gm = entry.garmentMeta;
    assert.ok(FASHION_SLOTS.includes(gm.slot));
    assert.ok([1, 2, 3, 4].includes(gm.shellLayer));
    assert.ok(gm.shellOffsetMeters > 0 && gm.shellOffsetMeters <= 0.12);
    assert.ok(gm.bodyMask.every((r) => BODY_REGIONS.includes(r)));
    assert.ok(gm.requiredBones.every((b) => CANONICAL_BONES.has(b)));
    assert.ok(entry.hybridRenderHints && entry.hybridRenderHints.routeVersion === 'route_c_v1');
    assert.equal(entry.hybridRenderHints.dualDyeMaskReady, true);
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.018 && entry.budget.voxelSizeMeters <= 0.028,
      `${entry.id} voxelSizeMeters=${entry.budget.voxelSizeMeters} must be in 0.018..0.028m`
    );

    const scope = new ResourceScope(`scope_${entry.id}`);
    const hDefault = entry.buildVisual({ scope });
    assert.equal(hDefault.assetId, entry.id);
    assert.equal(hDefault.craftTier, 'v2_sculpted');
    assert.equal(hDefault.stats.hasBakedAO, true);
    assert.equal(hDefault.object3D.voxelStats.boundsMinY, 0);
    assert.equal(hDefault.object3D.voxelStats.vertexCount, entry.budget.declaredVertices);
    assert.ok(
      hDefault.object3D.voxelStats.vertexCount >= 650 &&
        hDefault.object3D.voxelStats.vertexCount <= 2400 &&
        hDefault.object3D.voxelStats.vertexCount <= ASSET_BUDGETS.garment.maxVertices,
      `${entry.id} vertexCount=${hDefault.object3D.voxelStats.vertexCount} must be in 650..2400v`
    );
    assert.equal(hDefault.object3D.voxelStats.drawCalls, 2);
    assert.ok(hDefault.object3D.voxelStats.distinctColorCount >= 8);

    const defFab = hDefault.object3D.mesh.subMeshes.find((m) => m.channelRole === 'dyeable_fabric');
    const defHw = hDefault.object3D.mesh.subMeshes.find((m) => m.channelRole === 'hardware_fixed');
    assert.ok(defFab && defHw);
    const defFabColors = Float32Array.from(defFab.colors);
    const defHwColors = Float32Array.from(defHw.colors);

    const hPri = entry.buildVisual({ primaryDyeHex: 0xe63946 });
    const priFab = hPri.object3D.mesh.subMeshes.find((m) => m.channelRole === 'dyeable_fabric');
    const priHw = hPri.object3D.mesh.subMeshes.find((m) => m.channelRole === 'hardware_fixed');
    assert.equal(floatArraysDiffer(defFabColors, priFab.colors), true);
    assert.deepEqual(Array.from(priHw.colors), Array.from(defHwColors));

    const hSec = entry.buildVisual({ primaryDyeHex: 0xe63946, secondaryDyeHex: '#14b8a6' });
    const secFab = hSec.object3D.mesh.subMeshes.find((m) => m.channelRole === 'dyeable_fabric');
    const secHw = hSec.object3D.mesh.subMeshes.find((m) => m.channelRole === 'hardware_fixed');
    assert.equal(floatArraysDiffer(priFab.colors, secFab.colors), true);
    assert.deepEqual(Array.from(secHw.colors), Array.from(defHwColors));

    assert.ok(scope.getStats().activeHandles > 0);
    hDefault.dispose();
    assert.equal(hDefault.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    scope.dispose();
    hPri.dispose();
    hSec.dispose();
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c7_legacy_wardrobe_zone_meta',
          domain: 'wardrobe',
          modulePath: './wardrobe/legacy_wardrobe_zone_meta/index.js',
          loader: () =>
            import('../../../src/content/packs/wardrobe/legacy_wardrobe_zone_meta/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test_c7_wardrobe_zone_meta' });
  const loaded = await loader.loadPack('pack_c7_legacy_wardrobe_zone_meta');
  assert.equal(loaded.loaded.instances.length, 24);
  assert.equal(loaded.loaded.legacyWardrobeZoneIndex, LEGACY_WARDROBE_ZONE_INDEX);
  loader.dispose();
  assert.equal(loader.disposed, true);
});
