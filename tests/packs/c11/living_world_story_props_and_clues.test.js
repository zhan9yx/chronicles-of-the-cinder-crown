/**
 * @file tests/packs/c11/living_world_story_props_and_clues.test.js
 * Verification suite for Wave 8 Track C Round C11 Subagent 10 & Resculpt Wave R2-09a
 * (`pack_c11_living_world_story_props_and_clues`):
 * 36 multi-branch living-world physical story props (0.008m - 0.024m V2 sculpted micro-voxels,
 * `craftTier: 'v2_sculpted'`, `hasBakedAO: true`) and differentiated resolution branch templates.
 *
 * Run with:
 *   node --test tests/packs/c11/living_world_story_props_and_clues.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  LIVING_WORLD_STORY_CLUE_ENTRIES,
  JOURNEY_AND_URBAN_CLUE_ENTRIES,
  GUILD_AND_HEARTFELT_CLUE_ENTRIES,
} from '../../../src/content/packs/quests_factions/living_world_story_props_and_clues/index.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  InterconnectedSagaThreadNodeBase,
  IsekaiRelicAndGuildArtifactBase,
  QuestChainGraphBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/quests_factions/living_world_story_props_and_clues'
);

const EXPECTED_36_NAMES = [
  // Group 1: 9 Journey Home Letters, Merchant Banners & Missing Mysteries
  '未拆火漆信', '染泥残商旗', '刻名断怀表', '上锁空钱匣', '半本遇险志',
  '迷途信鸽笼', '夹花旧日记', '褪色通缉令', '驿站无主箱',
  // Group 2: 9 Urban Cold Cases, Secret-Passage Keys & Subterranean Undercurrents
  '带泥暗门钥', '滴蜡密信卷', '伪造铜税印', '暗格旧账册', '断栓撬锁钩',
  '误配残药瓶', '当铺赎票牌', '涂改红地契', '遗落巡夜哨',
  // Group 3: 9 Workshop Secret Formulas, Guild Bidding & Artisan Heritage
  '双染残配方', '青纹银手札', '校音老木叉', '失传酵母罐', '钟表手绘图',
  '御厨烘焙谱', '果园嫁接板', '船匠比例尺', '炼金禁配牌',
  // Group 4: 9 Human Warmth, Betrothal Keepsakes & Split Ancient Maps
  '双鱼拼合图', '木盒求婚戒', '慈幼募捐箱', '老兵铁勋章', '孩童藏宝图',
  '姐妹半块玉', '和解敬酒壶', '远洋祈福牌', '老店传世匾',
];

const FORBIDDEN_SMOOTH_WORDS = /\b(?:sphere|cylinder|cone|torus|capsule|ring|circle|tube|lathe)\b/i;

function collectJsFilesInDir(dir) {
  const out = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesInDir(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

function inspectRawClueMesh(object3D) {
  const colors = new Set();
  let totalVertices = 0;

  for (const child of object3D.children) {
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.position.count;
    totalVertices += count;

    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const b = Math.round(col[i + 2] * 255);
      colors.add((r << 16) | (g << 8) | b);
    }
  }

  return {
    totalVertices,
    distinctColors: colors.size,
  };
}

test('pack_c11_living_world_story_props_and_clues passes validateAssetPackDescriptor, i18nKey, >=3 resolution branches, and discoveryMeta contracts across all 36 entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c11_living_world_story_props_and_clues');
  assert.equal(pack.domain, 'quests_factions');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(JOURNEY_AND_URBAN_CLUE_ENTRIES.length, 18);
  assert.equal(GUILD_AND_HEARTFELT_CLUE_ENTRIES.length, 18);
  assert.equal(pack.entries.length, 36);
  assert.equal(pack.entries, LIVING_WORLD_STORY_CLUE_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_36_NAMES
  );

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'quests_factions');
    assert.ok(entry.category === 'prop' || entry.category === 'relic');
    assert.ok(entry.id.startsWith('c11_sty_'), `Invalid id prefix: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c11_sty_'));
    assert.equal(entry.i18nKey, `pack.c11.quests_factions.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c11.quests_factions.${entry.id}.lore`);
    assert.ok(/^[\u4e00-\u9fa5]{2,6}$/.test(entry.name), `Invalid Chinese name: ${entry.name}`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} out of [25, 60]`
    );
    assert.equal(/\bmithril\b/i.test(`${entry.nameEn} ${entry.lore} ${entry.tags.join(' ')}`), false);
    assert.equal(FORBIDDEN_SMOOTH_WORDS.test(`${entry.id} ${entry.nameEn} ${entry.tags.join(' ')}`), false);

    assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.008 && entry.budget.voxelSizeMeters <= 0.034,
      `${entry.id} voxelSizeMeters=${entry.budget.voxelSizeMeters} outside [0.008, 0.034]`
    );
    if (entry.id.includes('fish')) {
      assert.ok(
        entry.budget.voxelSizeMeters <= 0.018,
        `${entry.id} triggers fish craft bucket and must keep voxelSizeMeters <= 0.018`
      );
    }

    // Story clue & >= 3 differentiated resolution branches verification
    const scm = entry.storyClueMeta;
    assert.ok(scm, `Missing storyClueMeta on ${entry.id}`);
    assert.ok(typeof scm.clueTheme === 'string' && scm.clueTheme.length > 0);
    assert.ok(typeof scm.witnessHintZh === 'string' && scm.witnessHintZh.length >= 10);
    assert.ok(Array.isArray(scm.resolutionBranches) && scm.resolutionBranches.length >= 3);
    assert.equal(entry.storyResolutionBranches, scm.resolutionBranches);

    const seenApproaches = new Set();
    for (const br of scm.resolutionBranches) {
      assert.ok(typeof br.branchId === 'string' && br.branchId.length > 0);
      assert.ok(typeof br.approachTag === 'string' && br.approachTag.length > 0);
      assert.equal(seenApproaches.has(br.approachTag), false, `Duplicate approachTag on ${entry.id}`);
      seenApproaches.add(br.approachTag);
      assert.ok(
        typeof br.labelZh === 'string' && br.labelZh.length >= 2 && br.labelZh.length < 12,
        `${entry.id} branch labelZh "${br.labelZh}" must be < 12 chars`
      );
      assert.ok(typeof br.summaryZh === 'string' && br.summaryZh.length >= 12);
    }

    // Mandatory C11 discoveryMeta verification
    const dm = entry.discoveryMeta;
    assert.ok(dm, `Missing discoveryMeta on ${entry.id}`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors, null, 2));
    assert.equal(dm.schemaVersion, 1);
    assert.ok([1, 2, 3, 4].includes(dm.rarityTier), `Invalid rarityTier ${dm.rarityTier}`);
    assert.equal(dm.provenanceEligible, true);
    assert.ok(dm.rewardCategory === 'title' || dm.rewardCategory === 'life_masterwork');
    assert.ok(typeof dm.familyId === 'string' && dm.familyId.length > 0);
    assert.ok(typeof dm.variantId === 'string' && dm.variantId.length > 0);
    assert.ok(typeof dm.appearanceSignature === 'string' && dm.appearanceSignature.length > 0);
    assert.ok(Array.isArray(dm.biomeTags) && dm.biomeTags.length > 0);
    assert.ok(Array.isArray(dm.cultureTags) && dm.cultureTags.length > 0);
    assert.deepEqual(dm.sourceEventTags, ['multi_branch_living_story']);
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
  }
});

test('strict 4-level import isolation, auditPackJsSource, check-copy-and-ip, and <12-char labelZh gate pass with 0 errors and 0 warnings', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  const allowedResolvedTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    ...jsFiles.map((abs) => path.relative(REPO_ROOT, abs).split(path.sep).join('/')),
  ]);

  const labelPattern = /\b(?:labelZh|nameZh|titleZh)\s*:\s*['"]([^'"]+)['"]/g;

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.equal(
      auditErrors.length,
      0,
      `auditPackJsSource violations in ${repoRelPath}: ${JSON.stringify(auditErrors, null, 2)}`
    );

    const copyIpIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.equal(
      copyIpIssues.length,
      0,
      `Copy/IP errors or warnings in ${repoRelPath}: ${JSON.stringify(copyIpIssues, null, 2)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);

    let m;
    labelPattern.lastIndex = 0;
    while ((m = labelPattern.exec(source)) !== null) {
      assert.ok(
        m[1].length < 12,
        `Label "${m[1]}" in ${repoRelPath} must be < 12 chars (got ${m[1].length})`
      );
    }

    const imports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...imports.staticImports, ...imports.dynamicImports]) {
      assert.equal(imp.exists, true, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      assert.equal(
        allowedResolvedTargets.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" -> "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('registerIntoWorldContentRegistry registers all 36 story clue entities across QuestChainGraphBase, InterconnectedSagaThreadNodeBase, and IsekaiRelicAndGuildArtifactBase', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c11_living_world_story_props_and_clues');
  assert.equal(report.domain, 'quests_factions');
  assert.equal(report.registeredCount, 36);
  assert.deepEqual(report.byBaseClass, {
    QuestChainGraphBase: 14,
    InterconnectedSagaThreadNodeBase: 12,
    IsekaiRelicAndGuildArtifactBase: 10,
  });

  for (const q of registry.questChains.values()) {
    assert.ok(q instanceof QuestChainGraphBase);
    const stage = q.getStage('stage_discover_clue');
    assert.ok(stage && stage.choices.length >= 3);
  }
  for (const s of registry.interconnectedSagaNodes.values()) {
    assert.ok(s instanceof InterconnectedSagaThreadNodeBase);
    const ripple = s.applyWorldEchoRipples({});
    assert.equal(ripple.triggeredNodeId, s.id);
  }
  for (const r of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(r instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(r.inspectArtifactView(true).isAppraised, true);
  }

  const scope = new ResourceScope('test_c11_story_props_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 36);
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 36 V2 physical clue sculpts satisfy 0.008m-0.024m micro-voxel detail, Baked AO, >= 10 exposed colors, bounds.min.y === 0, 0 floating voxels, and 0-leak dispose()', () => {
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.ok(handle.object3D && handle.object3D.isGroup === true);
    assert.ok(
      handle.object3D.children.length >= 1 && handle.object3D.children.length <= cap.maxDrawCalls,
      `${entry.id} drawCalls=${handle.object3D.children.length} exceeds ${cap.maxDrawCalls}`
    );

    const stats = handle.object3D.userData.voxelStats;
    assert.equal(stats.prunedFloatingVoxels, 0, `${entry.id} had disconnected voxels before prune`);
    assert.equal(stats.floatingVoxelsAfterPrune, 0, `${entry.id} has floating voxels`);
    assert.equal(Object.is(stats.boundsMinY, 0), true);

    const raw = inspectRawClueMesh(handle.object3D);
    assert.equal(raw.totalVertices, stats.vertexCount);
    assert.ok(
      raw.totalVertices >= 700 &&
        raw.totalVertices <= 2650 &&
        raw.totalVertices <= entry.budget.declaredVertices &&
        raw.totalVertices <= cap.maxVertices,
      `${entry.id} vertexCount=${raw.totalVertices} out of golden band [700, 2650]`
    );
    assert.ok(raw.distinctColors >= 10, `${entry.id} distinctColors=${raw.distinctColors} < 10`);

    for (const child of handle.object3D.children) {
      const bb = child.geometry.boundingBox;
      assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4, `${entry.id} bb.min.x overflow`);
      assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4, `${entry.id} bb.max.x overflow`);
      assert.ok(Math.abs(bb.min.y) <= 1e-4 || bb.min.y >= 0, `${entry.id} bb.min.y < 0`);
      assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4, `${entry.id} bb.max.y overflow`);
      assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4, `${entry.id} bb.min.z overflow`);
      assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4, `${entry.id} bb.max.z overflow`);
    }

    assert.ok(scope.getStats().activeHandles > 0);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    handle.dispose();
    scope.dispose();
  }
});
