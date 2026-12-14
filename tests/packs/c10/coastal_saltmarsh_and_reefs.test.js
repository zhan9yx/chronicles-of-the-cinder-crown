/**
 * @file tests/packs/c10/coastal_saltmarsh_and_reefs.test.js
 * Verification suite for Wave 8 Track C Round C10 Subagent 3/10
 * (`pack_c10_coastal_saltmarsh_and_reefs`):
 * 32 micro-voxel coastal saltmarsh, saltpan village works (10), intertidal reef bay ecology (12),
 * and fishing harbor shoreworks & navigation aids (10) under domain `maritime`.
 *
 * Run with:
 *   node --test tests/packs/c10/coastal_saltmarsh_and_reefs.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  BiomeAndLandformBase,
  OffshoreIslandAndSeaEncounterBase,
  PROSPERITY_STATE_ORDER,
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
  inspectCoastalClusterMetrics,
  pack,
} from '../../../src/content/packs/maritime/coastal_saltmarsh_and_reefs/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/maritime/coastal_saltmarsh_and_reefs'
);

const EXPECTED_SALTPAN_WORKS_10 = Object.freeze([
  '阶梯晒盐池',
  '引卤木水槽',
  '竹席白盐垛',
  '提卤风车架',
  '煮盐铁盘灶',
  '刮盐木耙架',
  '运盐独轮车',
  '盐工遮阳棚',
  '卤水沉淀池',
  '验卤浮标桶',
]);

const EXPECTED_REEF_ECOLOGY_12 = Object.freeze([
  '藤壶礁石簇',
  '潮汐海星坑',
  '海芦苇草丛',
  '红树盘根丛',
  '珊瑚碎石带',
  '海浪海蚀柱',
  '紫菜海带礁',
  '沙丘滨草簇',
  '鲸骨沙丘堆',
  '白沙海螺滩',
  '咸水灌木丛',
  '歪冠海椰树',
]);

const EXPECTED_HARBOR_SHOREWORKS_10 = Object.freeze([
  '消浪防波石',
  '晾渔网木架',
  '漂流木栈桥',
  '铜钟航标浮',
  '麻绳停泊桩',
  '竹编蟹笼堆',
  '晒鱼竹匾架',
  '礁顶石灯桩',
  '修船沥青台',
  '鹅卵石矮堤',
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

test('1. Contract validation: validateAssetPackDescriptor(pack) passes 100% (0 errors) for all 32 c10_cst_* maritime entries', () => {
  assert.equal(pack, defaultPack, 'Named export `pack` and default export must match');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c10_coastal_saltmarsh_and_reefs');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'maritime');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'BiomeAndLandformBase',
    'OffshoreIslandAndSeaEncounterBase',
  ]);
  assert.equal(pack.entries.length, 32);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'maritime');
    assert.ok(entry.id.startsWith('c10_cst_'), `Entry id "${entry.id}" must start with c10_cst_`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c10_cst_'),
      `iconRecipe.recipeId "${entry.iconRecipe.recipeId}" must start with icon_c10_cst_`
    );
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    if (entry.allowSubmergedBelowZero === true) {
      assert.ok(entry.bounds.min.y < 0, `${entry.id} submerged skirt bounds.min.y must be < 0`);
    } else {
      assert.equal(entry.bounds.min.y, 0);
    }
  }
});

test('2. Source hygiene, zero middle-dot, zero smooth geometry words, and 4-level relative import isolation', () => {
  const jsFiles = collectJsFiles(SUBPACK_DIR);
  assert.ok(jsFiles.length >= 3, 'Expected modular JS files under coastal_saltmarsh_and_reefs/');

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

test('3. C10 mandatory discoveryMeta, i18nKey/i18nLoreKey, 10+12+10 roster, 2-6 pure Chinese naming, 25-60 char lore, and IP cleanliness', () => {
  const names = pack.entries.map((e) => e.name);
  assert.deepEqual(names.slice(0, 10), EXPECTED_SALTPAN_WORKS_10);
  assert.deepEqual(names.slice(10, 22), EXPECTED_REEF_ECOLOGY_12);
  assert.deepEqual(names.slice(22, 32), EXPECTED_HARBOR_SHOREWORKS_10);
  assert.equal(new Set(names).size, 32);

  const hanOnlyRegex = /^[\u4e00-\u9fa5]{2,6}$/;
  const forbiddenAiPhrases = ['被封蜡的', '没有回声的', '被遗忘的', '宿命之', '永恒之', '微体素', '\u5730域多态'];

  for (const entry of pack.entries) {
    const expectedKey = `pack.c10.maritime.${entry.id}.name`;
    const expectedLoreKey = `pack.c10.maritime.${entry.id}.lore`;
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
    assert.ok([0, 1, 2].includes(dm.rarityTier));
    assert.equal(dm.provenanceEligible, false);
    assert.ok(typeof dm.familyId === 'string' && dm.familyId.length > 0);
    assert.ok(typeof dm.variantId === 'string' && dm.variantId.length > 0);
    assert.ok(typeof dm.appearanceSignature === 'string' && dm.appearanceSignature.length > 0);
    assert.deepEqual(dm.biomeTags, ['coastal_saltmarsh', 'tidal_reef_bay']);
    assert.deepEqual(dm.climateTags, ['maritime_breezy']);
    assert.deepEqual(dm.cultureTags, [
      'neutral_free_caravan_harbor_league',
      'kingdom_greyharbor_south',
    ]);
    assert.equal(dm.hubAnchorTag, 'hub_grand_freeport');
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
});

test('4. Polymorphic registration across BiomeAndLandformBase and OffshoreIslandAndSeaEncounterBase & PackLoader lifecycle', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c10_coastal_saltmarsh_and_reefs');
  assert.equal(report.domain, 'maritime');
  assert.equal(report.registeredCount, 32);
  assert.equal(
    (report.byBaseClass.BiomeAndLandformBase ?? 0) +
      (report.byBaseClass.OffshoreIslandAndSeaEncounterBase ?? 0),
    32
  );
  assert.ok(registry.biomes.size >= 20);
  assert.ok(registry.offshoreIslandsAndSeaEncounters.size >= 10);

  for (const bInst of registry.biomes.values()) {
    assert.ok(bInst instanceof BiomeAndLandformBase);
    assert.equal(bInst.biomeKey, 'coastal_saltmarsh');
  }

  for (const sInst of registry.offshoreIslandsAndSeaEncounters.values()) {
    assert.ok(sInst instanceof OffshoreIslandAndSeaEncounterBase);
    const skiffCheck = sInst.canVesselAnchorDirectly({ draftDepthM: 0.45 });
    const galleonCheck = sInst.canVesselAnchorDirectly({ draftDepthM: 3.8 });
    assert.equal(skiffCheck.directDockAllowed, true);
    assert.equal(galleonCheck.requiresRowboatLanding, true);
  }

  const rootScope = new ResourceScope('test_c10_coastal_saltmarsh_loader_scope');
  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c10_coastal_saltmarsh_and_reefs',
          domain: 'maritime',
          modulePath: './maritime/coastal_saltmarsh_and_reefs/index.js',
          enabled: true,
          loader: async () =>
            import(
              '../../../src/content/packs/maritime/coastal_saltmarsh_and_reefs/index.js'
            ),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, resourceScope: rootScope });
  const loaded = await loader.loadPack('pack_c10_coastal_saltmarsh_and_reefs');
  assert.equal(loaded.entries.length, 32);
  assert.equal(loaded.loaded.instances.length, 32);
  loader.unloadPack('pack_c10_coastal_saltmarsh_and_reefs');
  assert.equal(loader.isLoaded('pack_c10_coastal_saltmarsh_and_reefs'), false);
  rootScope.dispose();
});

test('5. Micro-voxel visual audit across 32x4 builds: >= 11 exposed colors, 6-BFS 0 floating voxels, grounded/submerged bounds, and 0-leak dispose()', () => {
  for (let idx = 0; idx < pack.entries.length; idx += 1) {
    const entry = pack.entries[idx];
    const cap = ASSET_BUDGETS[entry.category];

    for (const state of PROSPERITY_STATE_ORDER) {
      const scope = new ResourceScope(`scope_${entry.id}_${state}`);
      const handle = entry.buildVisual({
        scope,
        prosperityState: state,
        variantSeed: 1000 + idx,
      });

      assert.equal(handle.assetId, entry.id);
      assert.equal(handle.craftTier, 'v2_sculpted');
      assert.equal(handle.stats.hasBakedAO, true);
      assert.ok(handle.object3D && handle.object3D.isGroup === true);
      assert.equal(handle.object3D.children.length, 2);

      const va = handle.object3D.userData.voxelAudit;
      const cm = inspectCoastalClusterMetrics(handle.object3D);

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
        va.vertexCount <= entry.budget.declaredVertices &&
          va.vertexCount <= cap.maxVertices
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

      if (entry.allowSubmergedBelowZero === true) {
        assert.ok(Math.abs(minMeshY - entry.bounds.min.y) <= 1e-4);
      } else {
        assert.ok(Math.abs(minMeshY) <= 1e-4);
      }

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
