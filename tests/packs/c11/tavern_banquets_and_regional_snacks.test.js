/**
 * @file tests/packs/c11/tavern_banquets_and_regional_snacks.test.js
 * Unit, contract, discoveryMeta, copy/IP hygiene, and 10-color tabletop plating
 * micro-voxel verification suite for Wave 8 Round C11 Subagent 8
 * (`pack_c11_tavern_banquets_and_regional_snacks` — 10+8+10+8 = 36 culinary items).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  CULINARY_FAMILY_IDS,
  NINE_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  entries,
  pack,
} from '../../../src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/index.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetDiscoveryMeta,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  MonsterCulinaryIngredientAndDishBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks'
);

const FORBIDDEN_DISCOVERY_KEYS = [
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
];

const FORBIDDEN_SMOOTH_WORDS_RE =
  /\b(sphere|spheres|cylinder|cylinders|cone|cones|torus|torusknot|capsule|capsules|ring|ringed|rings|circle|circles|tube|tubes|lathe|octahedron|icosahedron|dodecahedron|tetrahedron)\b/i;

const FORBIDDEN_COPY_RE = /\u5fae体素佳肴|\u8ff7宫饭|Dungeon\s*Meshi|\bMithril\b/i;

test('pack_c11_tavern_banquets_and_regional_snacks satisfies V1 contract and 10+8+10+8=36 composition', () => {
  assert.equal(defaultPack, pack);
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, 'pack_c11_tavern_banquets_and_regional_snacks');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'culinary_tableware');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, PACK_BASE_CLASSES_USED);
  assert.equal(pack.entries.length, 36);
  assert.equal(entries.length, 36);
  assert.equal(CULINARY_FAMILY_IDS.length, 4);

  const packCheck = validateAssetPackDescriptor(pack);
  assert.equal(packCheck.ok, true, JSON.stringify(packCheck.errors));

  const countsByFamily = new Map();
  for (const entry of pack.entries) {
    assert.equal(entry.category, 'dish_tableware');
    assert.equal(entry.domain, 'culinary_tableware');
    assert.equal(entry.baseClass, 'MonsterCulinaryIngredientAndDishBase');
    countsByFamily.set(entry.familyId, (countsByFamily.get(entry.familyId) || 0) + 1);
  }

  assert.equal(countsByFamily.get('c11_family_regional_street_snacks'), 10);
  assert.equal(countsByFamily.get('c11_family_march_portable_rations'), 8);
  assert.equal(countsByFamily.get('c11_family_tavern_banquet_mains'), 10);
  assert.equal(countsByFamily.get('c11_family_ethnic_desserts_drinks'), 8);
});

test('all 36 dishes enforce c11_snk_ IDs, 2-6 CJK names, 25-60 char lore, <12 char labels, and valid discoveryMeta', () => {
  const seenIds = new Set();
  const seenRecipes = new Set();
  const seenVariants = new Set();
  const seenSignatures = new Set();

  for (const entry of pack.entries) {
    const entryCheck = validateAssetEntryDescriptor(entry);
    assert.equal(entryCheck.ok, true, `${entry.id}: ${JSON.stringify(entryCheck.errors)}`);

    assert.equal(entry.id.startsWith('c11_snk_'), true);
    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c11_snk_'), true);
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    seenRecipes.add(entry.iconRecipe.recipeId);

    assert.equal(entry.i18nKey, `pack.c11.culinary_tableware.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c11.culinary_tableware.${entry.id}.lore`);

    assert.match(entry.name, /^[\u4e00-\u9fff]{2,6}$/, `Invalid CJK name: ${entry.name}`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length ${entry.lore.length} outside [25, 60]: ${entry.lore}`
    );

    const inst = entry.createInstance();
    for (const pr of inst.prepRequirements) {
      assert.ok(pr.labelZh.length < 12, `${entry.id} prep labelZh >= 12 chars: ${pr.labelZh}`);
    }
    assert.ok(
      inst.nutritionAndBuffs.wellFedBuffNameZh.length < 12,
      `${entry.id} buffNameZh >= 12 chars: ${inst.nutritionAndBuffs.wellFedBuffNameZh}`
    );

    const dm = entry.discoveryMeta;
    assert.ok(dm, `${entry.id} missing discoveryMeta`);
    const dmCheck = validateAssetDiscoveryMeta(dm);
    assert.equal(dmCheck.ok, true, `${entry.id} discoveryMeta: ${JSON.stringify(dmCheck.errors)}`);
    assert.equal(dm.schemaVersion, 1);
    assert.ok([0, 1, 2, 3].includes(dm.rarityTier));
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.rewardCategory, 'life_masterwork');
    assert.equal(dm.familyId, entry.familyId);
    assert.equal(seenVariants.has(dm.variantId), false);
    seenVariants.add(dm.variantId);
    assert.equal(seenSignatures.has(dm.appearanceSignature), false);
    seenSignatures.add(dm.appearanceSignature);
    assert.ok(dm.biomeTags.length >= 1);
    assert.ok(dm.cultureTags.length >= 1);
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);

    for (const badKey of FORBIDDEN_DISCOVERY_KEYS) {
      assert.equal(badKey in dm, false, `${entry.id}.discoveryMeta must not declare ${badKey}`);
    }
  }
});

test('all JS files in tavern_banquets_and_regional_snacks pass hygiene, 4-level import isolation, zero smooth words, and copy/IP strict gate', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));
  assert.equal(files.length, 5);

  const allowedShared = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const absFile of files) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absFile)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `${repoRelPath}: ${JSON.stringify(auditErrors)}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} contains middle-dot`);
    assert.equal(FORBIDDEN_COPY_RE.test(source), false, `${repoRelPath} contains forbidden copy/IP term`);
    assert.equal(
      FORBIDDEN_SMOOTH_WORDS_RE.test(source),
      false,
      `${repoRelPath} contains forbidden smooth geometry word`
    );

    const labelMatches = source.matchAll(/\b(?:labelZh|nameZh|titleZh|prepLabelZh|buffNameZh)\s*:\s*['"]([^'"]+)['"]/g);
    for (const m of labelMatches) {
      assert.ok(
        m[1].length < 12,
        `${repoRelPath} has label/name >= 12 chars: "${m[1]}" (${m[1].length})`
      );
    }

    const smooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smooth.ok, true, JSON.stringify(smooth.errors));

    const copyFindings = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(copyFindings, [], `${repoRelPath} copy/IP: ${JSON.stringify(copyFindings)}`);

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import ${imp.specifier} in ${repoRelPath}`);
      const isLocal = imp.resolved.startsWith(
        'src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/'
      );
      const isShared = allowedShared.has(imp.resolved);
      assert.equal(
        isLocal || isShared,
        true,
        `Forbidden import ${imp.resolved} (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('all 36 culinary sculpts enforce V2 craft tier,Baked AO, voxelSizeMeters 0.013-0.03, >= 10 exposed colors, 0 floating voxels, 1 draw call, and unique silhouettes', () => {
  const cap = ASSET_BUDGETS.dish_tableware;
  const fingerprints = new Set();

  for (const entry of pack.entries) {
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.013 && entry.budget.voxelSizeMeters <= 0.03,
      `${entry.id} voxelSizeMeters ${entry.budget.voxelSizeMeters} outside [0.013, 0.03]`
    );
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.equal(entry.budget.maxDrawCalls, 1);
    assert.equal(entry.budget.declaredDrawCalls, 1);

    const handle = entry.buildVisual({
      variantSeed: 0,
      polityId: entry.polityId,
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.equal(handle.stats.prunedFloatingVoxelCount, 0, `${entry.id} had floating voxels`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} bounds.min.y !== 0`);
    assert.deepEqual(handle.bounds, entry.bounds, `${entry.id} static bounds mismatch`);

    assert.ok(
      handle.stats.exposedDistinctColorCount >= 10,
      `${entry.id} exposed only ${handle.stats.exposedDistinctColorCount} colors (expected >= 10)`
    );
    assert.ok(handle.stats.primitiveCount <= cap.maxPrimitives);
    assert.ok(handle.stats.vertexCount >= 850, `${entry.id} vertexCount ${handle.stats.vertexCount} < 850`);
    assert.ok(handle.stats.vertexCount <= cap.maxVertices, `${entry.id} vertexCount ${handle.stats.vertexCount} > ${cap.maxVertices}`);
    assert.equal(handle.stats.drawCalls, 1);
    assert.ok(handle.stats.lod1QuadCount > 0);

    const fp = [
      handle.stats.solidVoxelCount,
      handle.stats.quadCount,
      handle.bounds.max.x,
      handle.bounds.max.y,
      handle.bounds.max.z,
    ].join('|');
    assert.equal(fingerprints.has(fp), false, `${entry.id} duplicate silhouette ${fp}`);
    fingerprints.add(fp);

    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.geometryData.vertexCount, 0);
  }
});

test('WorldContentRegistry registration and ResourceScope zero-leak lifecycle pass 100%', async () => {
  const registry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(summary.packId, 'pack_c11_tavern_banquets_and_regional_snacks');
  assert.equal(summary.domain, 'culinary_tableware');
  assert.equal(summary.registeredCount, 36);
  assert.deepEqual(summary.byBaseClass, { MonsterCulinaryIngredientAndDishBase: 36 });
  assert.equal(registry.monsterCulinaryEntries.size, 36);

  for (const entry of pack.entries) {
    const inst = registry.monsterCulinaryEntries.get(entry.id);
    assert.ok(inst instanceof MonsterCulinaryIngredientAndDishBase);
    const cookOutcome = inst.evaluatePrepAndCookingOutcome(22, {
      cookwareType: inst.cookwareAndHeatSpec.cookwareType,
      heatLevel: inst.cookwareAndHeatSpec.heatLevel,
    });
    assert.equal(cookOutcome.safeToEat, true);
  }

  const scope = new ResourceScope('c11_tavern_banquets_scope');
  const loadedRecord = await pack.load(scope);
  assert.equal(loadedRecord.instances.length, 36);
  assert.equal(loadedRecord.disposed, false);

  const built = [];
  for (const entry of pack.entries) {
    built.push(entry.buildVisual({ scope, variantSeed: 0 }));
    built.push(entry.buildVisual({ scope, variantSeed: 1, prosperityState: 'weathered' }));
  }
  assert.equal(scope.getStats().activeHandles, 1 + built.length);

  scope.dispose();
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(loadedRecord.disposed, true);
  for (const h of built) {
    assert.equal(h.disposed, true);
  }
});
