/**
 * @file tests/packs/c9/hub_social_exhibits_and_life.test.js
 * Verification suite for Wave 8 Track C Round C9 Subagent 3/10
 * (`pack_c9_hub_social_exhibits_and_life`):
 * 32 fine micro-voxel (0.022m-0.040m) hub & estate social exhibits (10), guild/shop social
 * interaction boards & desks (10), and open-air plaza life & harbor machinery fixtures (12)
 * under domain `furnishings`.
 *
 * Run with:
 *   node --test tests/packs/c9/hub_social_exhibits_and_life.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  CANONICAL_FIXED_HUB_IDS,
  FURNISHING_SLOT_TYPES,
  REWARD_CATEGORIES,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  PROSPERITY_STATE_ORDER,
  PlaceableInteriorFurnishingBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  PackRegistry,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/index.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

import defaultPack, {
  NINE_CANONICAL_POLITY_IDS,
  inspectExhibitColorAndReliefMetrics,
  pack,
} from '../../../src/content/packs/furnishings/hub_social_exhibits_and_life/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/furnishings/hub_social_exhibits_and_life'
);

const EXPECTED_PROVENANCE_EXHIBITS_10 = Object.freeze([
  '传世兵器柜',
  '双剑雕花架',
  '披风假人台',
  '礼服试衣座',
  '天鹅绒展柱',
  '兽骨铭牌座',
  '伙伴栖息栏',
  '庄园沙盘桌',
  '百层攻略碑',
  '匠师徽章匣',
]);

const EXPECTED_GUILD_SOCIAL_10 = Object.freeze([
  '公会大悬赏榜',
  '小队招募板',
  '铁艺商铺牌',
  '酒馆木幌架',
  '拍卖铜槌台',
  '汇率翻牌架',
  '诗人打赏箱',
  '地契签押柜',
  '信鸽投递柱',
  '货样陈列车',
]);

const EXPECTED_PLAZA_HARBOR_12 = Object.freeze([
  '遮阳露天茶座',
  '罗盘石喷泉',
  '阶梯石花坛',
  '彩绘灯笼坊',
  '船坞起货机',
  '青铜系船柱',
  '炭火烤栗摊',
  '铁艺观海椅',
  '藤蔓留影架',
  '黄铜观景镜',
  '石砌喂鸽盆',
  '巡街铸铁灯',
]);

const FORBIDDEN_DISCOVERY_FIELDS = Object.freeze([
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
]);

const FORBIDDEN_EXTERNAL_IP_TERMS = Object.freeze([
  'menzoberranzan',
  'githyanki',
  'illithid',
  'mind flayer',
  'beholder',
  'sword coast',
  'faerun',
  'baldur',
  'mithril',
  'aincrad',
  'sao',
  'log horizon',
  'overlord',
  'rimuru',
  'chocobo',
  'moogle',
  'dungeon meshi',
  'metal king slime',
  '\u9b54索布莱城',
  '\u5409斯洋基',
  '\u593a心魔',
  '眼魔',
  '\u5251湾',
  '费伦',
  '博德',
  '\u827e恩葛朗特',
  '刀剑神域',
  '\u8bb0录的地平线',
  '\u9646行鸟',
  '莫古力',
  '\u8ff7宫饭',
  '\u91d1属史莱姆王',
]);

function collectJsFiles(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFiles(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

test('1. Contract validation: validateAssetPackDescriptor(pack) passes 100% (0 errors) for all 32 c9_exh_* furnishings', () => {
  assert.equal(pack, defaultPack, 'Named export `pack` and default export must match');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c9_hub_social_exhibits_and_life');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'furnishings');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['PlaceableInteriorFurnishingBase']);
  assert.equal(pack.entries.length, 32);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'furnishings');
    assert.equal(entry.category, 'furnishing');
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.ok(entry.id.startsWith('c9_exh_'), `Entry id "${entry.id}" must start with c9_exh_`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.02 && entry.budget.voxelSizeMeters <= 0.05,
      `${entry.id} voxelSizeMeters ${entry.budget.voxelSizeMeters} must be in [0.02, 0.05]`
    );
    assert.ok(entry.furnishingMeta);
    assert.ok(
      Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 1,
      `${entry.id} must provide non-empty interactionSockets`
    );
  }
});

test('2. Source hygiene, zero middle-dot, zero smooth geometry words, and 4-level relative import isolation', () => {
  const jsFiles = collectJsFiles(SUBPACK_DIR);
  assert.ok(jsFiles.length >= 3, 'Expected modular JS files under hub_social_exhibits_and_life/');

  const allowedExternalTargets = new Set([
    path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js'),
    path.join(REPO_ROOT, 'src/contracts/validators.js'),
    path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js'),
  ]);
  const smoothWordRe =
    /\b(sphere|cylinder|cone|torus|torusknot|icosahedron|dodecahedron|octahedron|tetrahedron|capsule|lathe|tube|ring|circle)\b/i;

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absFile)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      errors,
      [],
      `auditPackJsSource violations in ${repoRelPath}: ${JSON.stringify(errors, null, 2)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false);
    assert.equal(smoothWordRe.test(source), false, `Smooth geometry word found in ${repoRelPath}`);

    const importRegex = /\bfrom\s+['"]([^'"]+)['"]/g;
    let match;
    while ((match = importRegex.exec(source)) !== null) {
      const spec = match[1];
      const resolvedAbs = path.resolve(path.dirname(absFile), spec);
      const isSameSubdir =
        spec.startsWith('./') &&
        path.dirname(resolvedAbs) === SUBPACK_DIR &&
        spec.endsWith('.js');
      assert.ok(
        allowedExternalTargets.has(resolvedAbs) || isSameSubdir,
        `Forbidden import "${spec}" in ${repoRelPath}`
      );
    }
  }
});

test('3. C9 mandatory discoveryMeta, i18nKey/i18nLoreKey, 10+10+12 roster, 2-6 pure Chinese naming, 25-60 char lore, and IP cleanliness', () => {
  const names = pack.entries.map((e) => e.name);
  assert.deepEqual(names.slice(0, 10), EXPECTED_PROVENANCE_EXHIBITS_10);
  assert.deepEqual(names.slice(10, 20), EXPECTED_GUILD_SOCIAL_10);
  assert.deepEqual(names.slice(20, 32), EXPECTED_PLAZA_HARBOR_12);
  assert.equal(new Set(names).size, 32);

  const validHubAnchors = new Set(['hub_grand_freeport', ...CANONICAL_FIXED_HUB_IDS]);
  const hanOnlyRegex = /^[\u4e00-\u9fa5]{2,6}$/;
  const forbiddenAiPhrases = ['被封蜡的', '没有回声的', '被遗忘的', '宿命之', '永恒之', '微体素', '\u5730域多态'];

  let provenanceTrueCount = 0;
  let provenanceFalseCount = 0;

  for (const entry of pack.entries) {
    const expectedKey = `pack.c9.furnishings.${entry.id}.name`;
    const expectedLoreKey = `pack.c9.furnishings.${entry.id}.lore`;
    assert.equal(entry.i18nKey, expectedKey);
    assert.equal(entry.i18nLoreKey, expectedLoreKey);

    const dm = entry.discoveryMeta;
    assert.ok(dm, `${entry.id} must mount discoveryMeta`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(
      dmRes.ok,
      true,
      `${entry.id} discoveryMeta failed validation: ${JSON.stringify(dmRes.errors)}`
    );
    assert.equal(dm.schemaVersion, 1);
    assert.ok([1, 2, 3, 4].includes(dm.rarityTier));
    assert.equal(typeof dm.provenanceEligible, 'boolean');
    if (dm.provenanceEligible) provenanceTrueCount += 1;
    else provenanceFalseCount += 1;
    assert.equal(dm.rewardCategory, 'life_masterwork');
    assert.equal(REWARD_CATEGORIES.includes(dm.rewardCategory), true);
    assert.ok(typeof dm.familyId === 'string' && dm.familyId.length > 0);
    assert.ok(typeof dm.variantId === 'string' && dm.variantId.length > 0);
    assert.ok(typeof dm.appearanceSignature === 'string' && dm.appearanceSignature.length > 0);
    assert.ok(Array.isArray(dm.biomeTags) && dm.biomeTags.length >= 1);
    assert.ok(Array.isArray(dm.cultureTags) && dm.cultureTags.length >= 1);
    assert.equal(
      validHubAnchors.has(dm.hubAnchorTag),
      true,
      `Unexpected hubAnchorTag "${dm.hubAnchorTag}" on ${entry.id}`
    );
    assert.ok(typeof dm.interactionPurpose === 'string' && dm.interactionPurpose.length > 0);
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, expectedKey);
    assert.equal(dm.i18nLoreKey, expectedLoreKey);

    for (const forbiddenKey of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(
        forbiddenKey in dm,
        false,
        `Forbidden core-adjudicated field "${forbiddenKey}" leaked in ${entry.id}.discoveryMeta`
      );
    }

    const nameChars = [...entry.name];
    assert.ok(
      nameChars.length >= 2 && nameChars.length <= 6 && hanOnlyRegex.test(entry.name),
      `entry.name "${entry.name}" must be 2-6 pure Chinese characters`
    );

    const loreChars = [...entry.lore];
    assert.ok(
      loreChars.length >= 25 && loreChars.length <= 60,
      `${entry.id} (${entry.name}) lore length ${loreChars.length} must be within [25, 60]: "${entry.lore}"`
    );

    for (const badPhrase of forbiddenAiPhrases) {
      assert.equal(entry.name.includes(badPhrase), false);
      assert.equal(entry.lore.includes(badPhrase), false);
    }

    const combinedLower = [
      entry.id,
      entry.name,
      entry.nameEn,
      entry.lore,
      dm.appearanceSignature,
      dm.variantId,
      ...entry.tags,
    ]
      .join(' | ')
      .toLowerCase();

    for (const bannedTerm of FORBIDDEN_EXTERNAL_IP_TERMS) {
      const termLower = bannedTerm.toLowerCase();
      if (/^[a-z0-9 ']+$/.test(termLower) && termLower.length <= 6) {
        const wordRe = new RegExp(`\\b${termLower}\\b`, 'i');
        assert.equal(
          wordRe.test(combinedLower),
          false,
          `Forbidden external IP term "${bannedTerm}" detected in ${entry.id}`
        );
      } else {
        assert.equal(
          combinedLower.includes(termLower),
          false,
          `Forbidden external IP term "${bannedTerm}" detected in ${entry.id}`
        );
      }
    }
  }

  assert.ok(provenanceTrueCount >= 10, 'Exhibit cases/custom signs must enable provenanceEligible');
  assert.ok(provenanceFalseCount >= 10, 'General civic/plaza fixtures must keep provenanceEligible=false');
});

test('4. WorldContentRegistry registration across all 10 FURNISHING_SLOT_TYPES, plot/premises placement, and PackLoader lifecycle', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c9_hub_social_exhibits_and_life');
  assert.equal(report.domain, 'furnishings');
  assert.equal(report.registeredCount, 32);
  assert.equal(report.byBaseClass.PlaceableInteriorFurnishingBase, 32);
  assert.equal(registry.interiorFurnishings.size, 32);

  const coveredSlots = new Set();
  const roomyHallGrid = { gridW: 14, gridD: 14, ceilingH: 3.6, entranceCell: { x: 13, z: 13 } };

  for (const inst of registry.interiorFurnishings.values()) {
    assert.ok(inst instanceof PlaceableInteriorFurnishingBase);
    coveredSlots.add(inst.functionalSlotType);

    const snap = inst.buildVoxelMeshFn();
    assert.equal(snap.floatingVoxelCount, 0);
    assert.ok(snap.distinctColorCount >= 11);

    for (const deg of [0, 90, 180, 270]) {
      const check = inst.canPlaceInPremisesGrid(roomyHallGrid, 3, 3, deg, new Set());
      assert.equal(check.allowed, true, `${inst.id} deg=${deg} rejected: ${check.reason}`);
    }
  }

  for (const slot of FURNISHING_SLOT_TYPES) {
    assert.equal(coveredSlots.has(slot), true, `Expected full 10-slot coverage, missing "${slot}"`);
  }

  const rootScope = new ResourceScope('test_c9_hub_exhibits_loader_scope');
  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c9_hub_social_exhibits_and_life',
          domain: 'furnishings',
          modulePath: './furnishings/hub_social_exhibits_and_life/index.js',
          enabled: true,
          loader: async () =>
            import(
              '../../../src/content/packs/furnishings/hub_social_exhibits_and_life/index.js'
            ),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, resourceScope: rootScope });
  const loaded = await loader.loadPack('pack_c9_hub_social_exhibits_and_life');
  assert.equal(loaded.entries.length, 32);
  assert.equal(loaded.loaded.instances.length, 32);
  loader.unloadPack('pack_c9_hub_social_exhibits_and_life');
  assert.equal(loader.isLoaded('pack_c9_hub_social_exhibits_and_life'), false);
  rootScope.dispose();
});

test('5. Fine V2 micro-voxel visual audit across 32x4 builds: >= 11 exposed colors, Baked AO, bounds.min.y === 0, 6-BFS 0 floating voxels, and 0-leak dispose()', () => {
  const cap = ASSET_BUDGETS.furnishing;

  for (let idx = 0; idx < pack.entries.length; idx += 1) {
    const entry = pack.entries[idx];

    for (const state of PROSPERITY_STATE_ORDER) {
      const scope = new ResourceScope(`scope_${entry.id}_${state}`);
      const handle = entry.buildVisual({
        scope,
        prosperityState: state,
        variantSeed: 900 + idx,
      });

      assert.equal(handle.assetId, entry.id);
      assert.equal(handle.craftTier, 'v2_sculpted');
      assert.equal(handle.stats.hasBakedAO, true);
      assert.ok(handle.object3D && handle.object3D.isGroup === true);
      assert.equal(handle.object3D.children.length, 2);

      const va = handle.object3D.userData.voxelAudit;
      const cm = inspectExhibitColorAndReliefMetrics(handle.object3D);

      assert.equal(va.floatingVoxelCount, 0, `${entry.id} (${state}) must have 0 floating voxels`);
      assert.equal(va.zeroFloatingVoxelsVerified, true);
      assert.equal(cm.vertexCount, va.vertexCount);
      assert.ok(
        cm.distinctColors >= 11,
        `${entry.id} (${state}) distinctColors=${cm.distinctColors} must be >= 11`
      );
      assert.ok(
        va.mergedPrimitiveCount <= entry.budget.declaredPrimitives &&
          va.mergedPrimitiveCount <= cap.maxPrimitives,
        `${entry.id} (${state}) primitives ${va.mergedPrimitiveCount} exceeded ${entry.budget.declaredPrimitives}/${cap.maxPrimitives}`
      );
      assert.ok(
        va.vertexCount >= 1100 &&
          va.vertexCount <= entry.budget.declaredVertices &&
          va.vertexCount <= cap.maxVertices,
        `${entry.id} (${state}) vertices ${va.vertexCount} outside [1100, ${entry.budget.declaredVertices}]`
      );
      assert.ok(
        va.drawCallCount <= entry.budget.declaredDrawCalls &&
          va.drawCallCount <= cap.maxDrawCalls
      );

      let minMeshY = Infinity;
      for (const child of handle.object3D.children) {
        const bb = child.geometry.boundingBox;
        if (bb.min.y < minMeshY) minMeshY = bb.min.y;
        assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4);
        assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4);
        assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4);
        assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4);
        assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4);
        assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4);
      }
      assert.ok(Math.abs(minMeshY) <= 1e-4, `${entry.id} must sit grounded at y = 0`);

      assert.ok(scope.getStats().activeHandles > 0);
      handle.dispose();
      handle.dispose();
      assert.equal(handle.disposed, true);
      assert.equal(handle.object3D.children.length, 0);
      assert.equal(scope.getStats().activeHandles, 0);
      assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);
      scope.dispose();
    }
  }
});
