/**
 * @file tests/packs/c8/ranch_livestock_pets_and_coops.test.js
 * Unit & contract verification suite for Wave 8 Round C8 Agent 5
 * (`pack_c8_ranch_livestock_pets_and_coops` — 36 Ranch Livestock, Companion Pets & Coops).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  NINE_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  pack,
} from '../../../src/content/packs/fauna/ranch_livestock_pets_and_coops/index.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  NATURAL_FAUNA_SIZE_TIER_SPECS,
  NaturalFaunaSizeTierArchetypeBase,
  TameablePetArchetypeBase,
  WorldContentRegistry,
  validatePlainNaturalFaunaName,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/fauna/ranch_livestock_pets_and_coops'
);

const EXPECTED_LIVESTOCK_NAMES = [
  '黑白花奶牛',
  '厚毛绵绒羊',
  '弯角黑山羊',
  '耐力灰驮骡',
  '红冠芦花鸡',
  '白羽大灰鹅',
  '绿头水麻鸭',
  '粉鼻黑花猪',
  '温顺耕田牛',
  '短耳草饲兔',
  '采蜜黄蜂群',
  '看家牧羊犬',
];

const EXPECTED_PET_NAMES = [
  '寻菌黑鼻猪',
  '雪白长尾貂',
  '传书灰信鸽',
  '青苔背石龟',
  '幽蓝荧光蜥',
  '金斑树蛙宠',
  '松果红松鼠',
  '长耳沙狐宠',
  '斑纹小浣熊',
  '翠羽报春鸟',
  '温顺绒羊驼',
  '短尾小刺猬',
  '琥珀壁虎宠',
  '溪畔小水獭',
  '白冠葵花鹦',
  '夜行小飞鼠',
];

const EXPECTED_PROP_NAMES = [
  '长木饮水槽',
  '恒温孵蛋窝',
  '旋转剪毛台',
  '双层产蛋箱',
  '盐砖舔食架',
  '木格储草架',
  '信鸽栖木架',
  '多格养蜂箱',
];

test('pack descriptor satisfies frozen V1 contract, domain fauna, and 12+16+8=36 composition', () => {
  assert.equal(defaultPack, pack);
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, 'pack_c8_ranch_livestock_pets_and_coops');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'fauna');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, PACK_BASE_CLASSES_USED);
  assert.equal(pack.entries.length, 36);

  const packCheck = validateAssetPackDescriptor(pack);
  assert.equal(packCheck.ok, true, JSON.stringify(packCheck.errors));

  const livestock = pack.entries.filter((e) => e.category === 'fauna');
  const pets = pack.entries.filter((e) => e.category === 'pet');
  const props = pack.entries.filter((e) => e.category === 'prop');

  assert.equal(livestock.length, 12);
  assert.equal(pets.length, 16);
  assert.equal(props.length, 8);

  assert.deepEqual(
    livestock.map((e) => e.name),
    EXPECTED_LIVESTOCK_NAMES
  );
  assert.deepEqual(
    pets.map((e) => e.name),
    EXPECTED_PET_NAMES
  );
  assert.deepEqual(
    props.map((e) => e.name),
    EXPECTED_PROP_NAMES
  );
});

test('all 36 entries enforce c8_rnch_ IDs, stable i18nKey/i18nLoreKey, 2-6 CJK plain names, and 25-60 char lore', () => {
  const seenIds = new Set();
  const seenRecipes = new Set();

  for (const entry of pack.entries) {
    const entryCheck = validateAssetEntryDescriptor(entry);
    assert.equal(entryCheck.ok, true, `${entry.id}: ${JSON.stringify(entryCheck.errors)}`);

    assert.equal(entry.domain, 'fauna');
    assert.equal(entry.id.startsWith('c8_rnch_'), true, `${entry.id} must start with c8_rnch_`);
    assert.equal(seenIds.has(entry.id), false, `Duplicate entry.id ${entry.id}`);
    seenIds.add(entry.id);

    assert.equal(entry.i18nKey, `pack.c8.fauna.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c8.fauna.${entry.id}.lore`);

    assert.match(entry.name, /^[\u4e00-\u9fff]{2,6}$/, `Invalid CJK name on ${entry.id}: ${entry.name}`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length ${entry.lore.length} outside [25, 60]: ${entry.lore}`
    );

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c8_rnch_'), true);
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    seenRecipes.add(entry.iconRecipe.recipeId);

    if (entry.category === 'fauna' || entry.category === 'pet') {
      const plainCheck = validatePlainNaturalFaunaName(entry.name);
      assert.equal(plainCheck.valid, true, `${entry.id} failed plain name check: ${plainCheck.reason}`);
      assert.ok(entry.creatureMeta);
      assert.equal(entry.creatureMeta.plainNamingVerified, true);
    }
  }
});

test('all JS files in ranch_livestock_pets_and_coops pass source hygiene, 4-level import isolation, and copy/IP strict gate', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));
  assert.ok(files.length >= 6);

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
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep)
      .join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `${repoRelPath}: ${JSON.stringify(auditErrors)}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dots`);

    const smooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smooth.ok, true, JSON.stringify(smooth.errors));

    const copyIpFindings = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(copyIpFindings, [], `${repoRelPath} copy/IP findings: ${JSON.stringify(copyIpFindings)}`);

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import ${imp.specifier} in ${repoRelPath}`);
      const isLocalSubdir = imp.resolved.startsWith(
        'src/content/packs/fauna/ranch_livestock_pets_and_coops/'
      );
      const isAllowedShared = allowedShared.has(imp.resolved);
      assert.equal(
        isLocalSubdir || isAllowedShared,
        true,
        `Forbidden import ${imp.resolved} (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('all 36 micro-voxel sculpts build grounded y=0 meshes with 0 floating 6-BFS voxels and stay within frozen budgets', () => {
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const handle = entry.buildVisual({
      variantSeed: 1,
      polityId: 'kingdom_morningstar',
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.ok(
      handle.stats.vertexCount >= 1650 && handle.stats.vertexCount <= 4600,
      `${entry.id} vertexCount (${handle.stats.vertexCount}) must be in [1650, 4600]`
    );
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.018 && entry.budget.voxelSizeMeters <= 0.052,
      `${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be in [0.018, 0.052]`
    );
    if (entry.creatureMeta) {
      assert.equal(entry.creatureMeta.voxelSizeMeters, entry.budget.voxelSizeMeters);
    }
    assert.equal(handle.disposed, false);
    assert.equal(handle.stats.prunedFloatingVoxelCount, 0, `${entry.id} had floating voxels`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} bounds.min.y must be 0`);
    assert.ok(handle.bounds.max.y >= 0.1, `${entry.id} bounds.max.y must be >= 0.1m`);
    assert.ok(handle.stats.distinctColorCount >= 5, `${entry.id} distinct colors < 5`);
    assert.ok(handle.stats.quadCount > 12, `${entry.id} quadCount too small`);
    assert.ok(handle.stats.lod1QuadCount > 0, `${entry.id} LOD1 quadCount must be > 0`);

    assert.ok(handle.stats.primitiveCount <= cap.maxPrimitives);
    assert.ok(handle.stats.vertexCount <= cap.maxVertices);
    assert.ok(handle.stats.drawCalls <= cap.maxDrawCalls);

    const h0 = entry.buildVisual({ variantSeed: 0 });
    assert.deepEqual(h0.bounds, entry.bounds, `${entry.id} static bounds mismatch`);
    h0.dispose();

    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.geometryData.vertexCount, 0);
  }
});

test('polymorphic instances, WorldContentRegistry registration, and ResourceScope zero-leak disposal pass 100%', async () => {
  const registry = new WorldContentRegistry();
  const regSummary = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(regSummary.packId, 'pack_c8_ranch_livestock_pets_and_coops');
  assert.equal(regSummary.domain, 'fauna');
  assert.equal(regSummary.registeredCount, 36);
  assert.deepEqual(regSummary.byBaseClass, {
    NaturalFaunaSizeTierArchetypeBase: 12,
    TameablePetArchetypeBase: 16,
    IsekaiRelicAndGuildArtifactBase: 8,
  });

  assert.equal(registry.naturalFaunaArchetypes.size, 12);
  assert.equal(registry.tameablePetArchetypes.size, 16);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 8);

  for (const entry of pack.entries) {
    const inst = entry.createInstance();
    if (entry.category === 'fauna') {
      assert.ok(inst instanceof NaturalFaunaSizeTierArchetypeBase);
      assert.equal(inst.validatePlainNamingContract().valid, true);
      const tierSpec = NATURAL_FAUNA_SIZE_TIER_SPECS[inst.sizeTier];
      assert.ok(inst.bodySizeM >= tierSpec.minSizeM && inst.bodySizeM <= tierSpec.maxSizeM);
      assert.ok(entry.livestockYieldMeta?.produceItemTag);
      assert.ok(entry.livestockYieldMeta?.yieldIntervalDays >= 1);
      assert.ok(entry.livestockYieldMeta?.feedTag);
    } else if (entry.category === 'pet') {
      assert.ok(inst instanceof TameablePetArchetypeBase);
      assert.equal(inst.validatePlainNamingContract().valid, true);
      const demeanor = inst.resolveVisibleDemeanor(64);
      assert.equal(demeanor.exposesRawAffinityNumber, false);
      assert.equal(demeanor.demeanorTag, 'loyal_trot');
      const favBaitId = inst.favoriteBaits[0].itemId;
      const feedOutcome = inst.evaluateFeedingInteraction(favBaitId, 40);
      assert.equal(feedOutcome.acceptedBait, true);
      assert.equal(feedOutcome.isFavoriteBait, true);
      assert.equal(feedOutcome.exposesRawAffinityNumber, false);
      assert.ok(entry.companionSpecialtyMeta?.utilitySkillTag);
      assert.ok(entry.companionSpecialtyMeta?.favoriteTreatTag);
    } else {
      assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
      assert.ok(entry.ranchFacilityMeta?.facilityKind);
      assert.ok(entry.ranchFacilityMeta?.interactionActionTag);
    }
  }

  const scope = new ResourceScope('c8_ranch_scope_test');
  const loadedRecord = await pack.load(scope);
  assert.equal(loadedRecord.instances.length, 36);
  assert.equal(loadedRecord.disposed, false);

  const builtHandles = [];
  for (const entry of pack.entries) {
    builtHandles.push(entry.buildVisual({ scope, variantSeed: 0 }));
    builtHandles.push(entry.buildVisual({ scope, variantSeed: 2, prosperityState: 'weathered' }));
  }
  assert.equal(scope.getStats().activeHandles, 1 + builtHandles.length);

  scope.dispose();
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(loadedRecord.disposed, true);
  for (const h of builtHandles) {
    assert.equal(h.disposed, true);
  }
});
