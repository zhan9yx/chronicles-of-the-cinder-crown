/**
 * @file tests/packs/c9/rare_crops_orchards_and_crafts.test.js
 * Contract, discoveryMeta, 3-stage crop growth, static hygiene, 4-level import isolation,
 * >= 10 exposed color tones, 6-BFS connectivity, and ResourceScope lifecycle tests for
 * Wave 8 Track C Round C9 Subagent 7: `pack_c9_rare_crops_orchards_and_crafts` (40 entries).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import pack, {
  pack as namedPack,
  ALL_RARE_HARVEST_ENTRIES,
  RARE_CROP_ENTRIES,
  SECRET_CULINARY_ENTRIES,
  MASTERCRAFT_BLUEPRINT_ENTRIES,
  VALID_GROWTH_STAGES,
  verifyRareHarvestPackContract,
} from '../../../src/content/packs/flora/rare_crops_orchards_and_crafts/index.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import {
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(REPO_ROOT, 'src/content/packs/flora/rare_crops_orchards_and_crafts');

const FORBIDDEN_DISCOVERY_FIELDS = [
  'dropRate',
  'combatDamageBonus',
  'provenanceStamp',
  'dropWeight',
  'attackPower',
];

function collectJsFiles(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...collectJsFiles(full));
    else if (ent.isFile() && ent.name.endsWith('.js')) out.push(full);
  }
  return out.sort();
}

test('pack_c9_rare_crops_orchards_and_crafts passes validateAssetPackDescriptor for all 40 entries (12 flora + 16 dish_tableware + 12 blueprint crafts)', () => {
  assert.equal(pack, namedPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c9_rare_crops_orchards_and_crafts');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'flora');
  assert.equal(pack.lazyLoadable, true);

  assert.equal(RARE_CROP_ENTRIES.length, 12);
  assert.equal(SECRET_CULINARY_ENTRIES.length, 16);
  assert.equal(MASTERCRAFT_BLUEPRINT_ENTRIES.length, 12);
  assert.equal(ALL_RARE_HARVEST_ENTRIES.length, 40);
  assert.equal(pack.entries.length, 40);

  const check = verifyRareHarvestPackContract();
  assert.equal(check.ok, true, JSON.stringify(check.errors, null, 2));
  const direct = validateAssetPackDescriptor(pack);
  assert.equal(direct.ok, true, JSON.stringify(direct.errors, null, 2));
});

test('static hygiene, 4-level import isolation, 0 middle-dot, 0 smooth primitives, and 0 banned IP/jargon words across all subpack JS files', () => {
  const allowedExternalSpecs = new Set([
    '../../../../registry/PolymorphicBaseClasses.js',
    '../../../../contracts/validators.js',
    '../../../../core/VoxelCraftKernel.js',
  ]);
  const forbiddenWordRe = /\b(?:sphere|cylinder|cone|torus|capsule|ring|circle|mithril)\b/i;
  const forbiddenZhRe = /\u5fae体素佳肴|\u8ff7宫饭/;

  const jsFiles = collectJsFiles(SUBPACK_DIR);
  assert.equal(jsFiles.length, 5);

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const repoRel = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath: repoRel,
    });
    assert.equal(auditErrors.length, 0, `Audit errors in ${repoRel}: ${JSON.stringify(auditErrors)}`);

    const hygiene = validateTextHygiene(source, repoRel);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `Forbidden middle-dot found in ${repoRel}`);
    assert.equal(forbiddenWordRe.test(source), false, `Forbidden smooth/jargon word in ${repoRel}`);
    assert.equal(forbiddenZhRe.test(source), false, `Forbidden Zh phrase in ${repoRel}`);

    const noSmooth = validateNoSmoothPrimitives(source, repoRel);
    assert.equal(noSmooth.ok, true, JSON.stringify(noSmooth.errors));

    const importRe = /\b(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g;
    let m;
    while ((m = importRe.exec(source)) !== null) {
      const spec = m[1];
      const isLocal = spec.startsWith('./') && !spec.includes('..');
      assert.ok(
        isLocal || allowedExternalSpecs.has(spec),
        `Disallowed import "${spec}" in ${repoRel}`
      );
    }
  }
});

test('all 40 entries enforce domain=flora, c9_har_ prefix, stable i18nKey, 2-6 CJK names, 25-60 char lore, and valid T2-T4 discoveryMeta', () => {
  const tiersSeen = new Set();
  let blueprintTrueCount = 0;

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c9_har_'), `Expected c9_har_ prefix on ${entry.id}`);
    assert.equal(entry.domain, 'flora');
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c9_har_'));

    assert.match(entry.name, /^[\u4e00-\u9fff]{2,6}$/, `Invalid name "${entry.name}"`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} out of [25, 60]`
    );
    assert.equal(entry.lore.includes('\u00b7'), false);

    const expectedNameKey = `pack.c9.flora.${entry.id}.name`;
    const expectedLoreKey = `pack.c9.flora.${entry.id}.lore`;
    assert.equal(entry.i18nKey, expectedNameKey);
    assert.equal(entry.i18nLoreKey, expectedLoreKey);

    const dm = entry.discoveryMeta;
    assert.ok(dm, `Missing discoveryMeta on ${entry.id}`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors));

    assert.equal(dm.schemaVersion, 1);
    assert.ok([2, 3, 4].includes(dm.rarityTier), `Expected T2-T4 rarityTier on ${entry.id}`);
    assert.equal(dm.provenanceEligible, true);
    assert.equal(dm.rewardCategory, 'life_masterwork');
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, expectedNameKey);
    assert.equal(dm.i18nLoreKey, expectedLoreKey);
    assert.ok(Array.isArray(dm.biomeTags) && dm.biomeTags.length >= 1);
    assert.ok(Array.isArray(dm.climateTags) && dm.climateTags.length >= 1);
    assert.ok(Array.isArray(dm.cultureTags) && dm.cultureTags.length >= 1);

    for (const forbidden of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(forbidden in dm, false, `Forbidden field "${forbidden}" in ${entry.id}.discoveryMeta`);
    }

    if (dm.blueprintEligible) blueprintTrueCount += 1;
    tiersSeen.add(dm.rarityTier);
  }

  assert.deepEqual([...tiersSeen].sort(), [2, 3, 4]);
  assert.equal(blueprintTrueCount, 12);
  for (const bpEntry of MASTERCRAFT_BLUEPRINT_ENTRIES) {
    assert.equal(bpEntry.discoveryMeta.blueprintEligible, true);
    assert.ok(bpEntry.category === 'relic' || bpEntry.category === 'prop');
  }
});

test('registerIntoWorldContentRegistry registers all 40 polymorphic instances and pack.load leaves 0 active handles', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c9_rare_crops_orchards_and_crafts');
  assert.equal(report.domain, 'flora');
  assert.equal(report.registeredCount, 40);
  assert.deepEqual(report.byBaseClass, {
    BiomeAndLandformBase: 12,
    MonsterCulinaryIngredientAndDishBase: 16,
    IsekaiRelicAndGuildArtifactBase: 12,
  });

  for (const inst of registry.biomes.values()) {
    assert.ok(inst instanceof BiomeAndLandformBase);
    assert.ok(inst.cropGrowthMeta && inst.cropGrowthMeta.stages.length === 3);
  }
  for (const inst of registry.monsterCulinaryEntries.values()) {
    assert.ok(inst instanceof MonsterCulinaryIngredientAndDishBase);
    for (const pr of inst.prepRequirements) {
      assert.ok(pr.labelZh.length < 14);
    }
    assert.ok(inst.nutritionAndBuffs.wellFedBuffNameZh.length < 14);
  }
  for (const inst of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.ok(inst.unidentifiedMask.maskedNameZh.length < 14);
    assert.ok(inst.revealedTrueState.trueNameZh.length < 14);
  }

  const scope = new ResourceScope('test_c9_rare_harvest_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.entryCount, 40);
  assert.equal(loaded.instances.length, 40);
  assert.equal(scope.getStats().activeHandles, 0);
  scope.dispose();
});

test('12 crops dynamically sculpt seedling -> flowering -> fruiting stages and all 40 entries expose >= 10 colors, bounds.min.y === 0, and 6-BFS 0 floating voxels', () => {
  assert.deepEqual(VALID_GROWTH_STAGES, ['seedling', 'flowering', 'fruiting']);

  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    assert.equal(entry.bounds.min.y, 0);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(entry.budget.declaredPrimitives <= cap.maxPrimitives);
    assert.ok(entry.budget.declaredVertices <= cap.maxVertices);
    assert.ok(entry.budget.declaredDrawCalls <= cap.maxDrawCalls);

    const stagesToCheck = entry.category === 'flora' ? VALID_GROWTH_STAGES : ['default'];
    const stageVolumes = [];
    const stageHeights = [];

    for (const stageKey of stagesToCheck) {
      const scope = new ResourceScope(`scope_${entry.id}_${stageKey}`);
      const handle = entry.buildVisual(
        stageKey === 'default' ? { scope } : { scope, growthStage: stageKey }
      );
      assert.equal(handle.craftTier, 'v2_sculpted');
      assert.equal(handle.stats.hasBakedAO, true);
      const stats = handle.object3D.userData.voxelStats;

      assert.equal(stats.boundsMinY, 0, `${entry.id} (${stageKey}) boundsMinY must be 0`);
      assert.equal(stats.prunedFloatingVoxels, 0, `${entry.id} (${stageKey}) had pre-prune floating voxels`);
      assert.equal(stats.floatingVoxelsAfterPrune, 0, `${entry.id} (${stageKey}) had floating voxels`);
      assert.ok(
        stats.distinctColors >= 10,
        `${entry.id} (${stageKey}) distinctColors=${stats.distinctColors} must be >= 10`
      );
      assert.ok(
        stats.vertexCount > 0 &&
          stats.vertexCount <= entry.budget.declaredVertices &&
          stats.vertexCount <= cap.maxVertices,
        `${entry.id} (${stageKey}) vertexCount=${stats.vertexCount} exceeds declared=${entry.budget.declaredVertices}`
      );
      assert.ok(
        stats.primitiveStamps <= entry.budget.declaredPrimitives &&
          stats.primitiveStamps <= cap.maxPrimitives,
        `${entry.id} (${stageKey}) primitiveStamps=${stats.primitiveStamps} exceeds declared=${entry.budget.declaredPrimitives}`
      );
      assert.ok(stats.drawCalls >= 1 && stats.drawCalls <= cap.maxDrawCalls);

      for (const child of handle.object3D.children) {
        const bb = child.geometry.boundingBox;
        assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4);
        assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4);
        assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4);
        assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4);
        assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4);
        assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4);
      }

      if (entry.category === 'flora') {
        assert.equal(handle.object3D.userData.growthStage, stageKey);
        stageVolumes.push(stats.solidVoxels);
        stageHeights.push(stats.boundsMaxY);
      }

      assert.ok(scope.getStats().activeHandles > 0);
      handle.dispose();
      assert.equal(handle.disposed, true);
      assert.equal(scope.getStats().activeHandles, 0);
      scope.dispose();
    }

    if (entry.category === 'flora') {
      const stagesMeta = entry.cropGrowthMeta.stages.map((s) => s.stageId);
      assert.deepEqual(stagesMeta, ['seedling', 'flowering', 'fruiting']);
      assert.ok(
        stageVolumes[0] < stageVolumes[1] && stageVolumes[1] < stageVolumes[2],
        `${entry.id} expected monotonic voxel growth across stages, got ${stageVolumes.join(' -> ')}`
      );
      assert.ok(
        stageHeights[0] < stageHeights[1] && stageHeights[1] <= stageHeights[2],
        `${entry.id} expected monotonic height growth across stages, got ${stageHeights.join(' -> ')}`
      );
    }
  }
});
