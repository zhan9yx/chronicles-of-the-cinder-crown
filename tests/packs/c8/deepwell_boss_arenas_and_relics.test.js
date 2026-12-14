/**
 * @file tests/packs/c8/deepwell_boss_arenas_and_relics.test.js
 * Contract, source-hygiene, strict copy/IP zero-warning, i18nKey stability,
 * 20 Deepwell Floors 20-100 Boss Arena mechanisms (>=9 colors, y=0 grounded, 0 floating),
 * and 20 multi-solution guild commissions (>=3 branches, 4-13 char labelZh, 0 affinity leaks)
 * verification suite for Wave 8 Round C8 Agent 9 (`pack_c8_deepwell_boss_arenas_and_relics`).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  DEEPWELL_BOSS_ARENA_ENTRIES,
  FIVE_COMMISSION_THEMES,
  HIGH_TIER_COMMISSION_ENTRIES,
  PACK_ID,
  pack,
} from '../../../src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/index.js';
import { validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { WorldContentRegistry } from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics'
);

const EXPECTED_20_ARENA_NAMES = [
  '裂震落石柱',
  '熔流导火槽',
  '齿轮升降板',
  '共鸣增幅簇',
  '寒霜喷气阀',
  '磁极反转碑',
  '悬索断桥台',
  '折光棱镜塔',
  '重力锚定环',
  '毒沼排风闸',
  '钟摆撞击锤',
  '星纹封魔阵',
  '浮空踏脚石',
  '雷弧导电极',
  '水压泄洪门',
  '风洞上升井',
  '骨刺围栏圈',
  '回音震波钟',
  '暗影遮光屏',
  '百层王座台',
];

const EXPECTED_20_COMMISSION_NAMES = [
  '重货护送约',
  '深井寻失踪',
  '魔物迁徙考',
  '官坊竞标赛',
  '断碑破译录',
  '暗河勘航线',
  '雪山救商队',
  '古窑复烧案',
  '疫区送药行',
  '沉船打捞令',
  '矿脉定界争',
  '名琴寻弦记',
  '夜巡捉内鬼',
  '珍兽活捕单',
  '冰湖开渔节',
  '边关验粮草',
  '废堡清巢穴',
  '失传酒方考',
  '灯塔换晶芯',
  '四国通商盟',
];

const FORBIDDEN_SMOOTH_WORD_REGEX =
  /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

const RAW_AFFINITY_NUMBER_LEAK_REGEX =
  /(?:好感|亲密|affinity|affection)[^\n]{0,10}[+-]?\d+/i;

test('pack_c8_deepwell_boss_arenas_and_relics (40 entries) passes validateAssetPackDescriptor 100% with stable i18nKeys', () => {
  assert.equal(defaultPack, pack);
  assert.equal(PACK_ID, 'pack_c8_deepwell_boss_arenas_and_relics');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c8_deepwell_boss_arenas_and_relics');
  assert.equal(pack.domain, 'labyrinth_structures');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 40);
  assert.equal(DEEPWELL_BOSS_ARENA_ENTRIES.length, 20);
  assert.equal(HIGH_TIER_COMMISSION_ENTRIES.length, 20);

  assert.deepEqual(
    DEEPWELL_BOSS_ARENA_ENTRIES.map((e) => e.name),
    EXPECTED_20_ARENA_NAMES
  );
  assert.deepEqual(
    HIGH_TIER_COMMISSION_ENTRIES.map((e) => e.name),
    EXPECTED_20_COMMISSION_NAMES
  );

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 validation errors, got: ${JSON.stringify(validation.errors)}`
  );
  assert.equal(validation.errors.length, 0);

  const hanzi2To6 = /^[\u4e00-\u9fff]{2,6}$/;
  const seenIds = new Set();
  const seenIcons = new Set();

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'labyrinth_structures');
    assert.ok(entry.id.startsWith('c8_dwb_'));
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c8_dwb_'));
    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenIcons.has(entry.iconRecipe.recipeId), false);
    seenIds.add(entry.id);
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.equal(entry.i18nKey, `pack.c8.labyrinth_structures.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c8.labyrinth_structures.${entry.id}.lore`);
    assert.ok(hanzi2To6.test(entry.name), `${entry.id}: "${entry.name}" must be 2-6 Hanzi`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: lore length ${entry.lore.length} must be in [25, 60]`
    );

    const serialized = JSON.stringify(entry);
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(serialized),
      false,
      `${entry.id}: forbidden smooth word in serialized entry`
    );
  }
});

test('auditPackJsSource and check-copy-and-ip scan all pack JS modules with 0 errors and 0 warnings', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.length >= 4);

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `labyrinth_structures/deepwell_boss_arenas_and_relics/${fileName}`;
    const repoRelPath = `src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/${fileName}`;

    const hygieneErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      hygieneErrors,
      [],
      `Expected 0 auditPackJsSource errors in ${repoRelPath}, got ${JSON.stringify(hygieneErrors)}`
    );

    const copyIpIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIpIssues,
      [],
      `Expected 0 copy/IP errors or warnings in ${repoRelPath}, got ${JSON.stringify(copyIpIssues)}`
    );

    assert.equal(source.includes('\u00b7'), false);
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(source),
      false,
      `${repoRelPath} must contain zero smooth geometry words`
    );
  }
});

test('20 Deepwell Boss Arena mechanisms cover floors 20-100, >=9 distinct colors, y=0 grounded 6-BFS 0-floating meshes, and zero-leak dispose()', () => {
  const scope = new ResourceScope('test_c8_dwb_arena_visuals');
  const handles = [];
  const floors = [];

  for (const entry of DEEPWELL_BOSS_ARENA_ENTRIES) {
    const meta = entry.bossArenaMechanismMeta;
    assert.ok(meta && typeof meta === 'object', `${entry.id}: missing bossArenaMechanismMeta`);
    assert.ok(
      Number.isInteger(meta.deepwellFloor) &&
        meta.deepwellFloor >= 20 &&
        meta.deepwellFloor <= 100,
      `${entry.id}: deepwellFloor ${meta.deepwellFloor} must be in [20, 100]`
    );
    floors.push(meta.deepwellFloor);
    assert.ok(typeof meta.arenaTheme === 'string' && meta.arenaTheme.length >= 4);
    assert.ok(typeof meta.triggerAction === 'string' && meta.triggerAction.length >= 4);
    assert.ok(typeof meta.tacticalEffectTag === 'string' && meta.tacticalEffectTag.length >= 4);
    assert.equal(typeof meta.staggerBreakable, 'boolean');
    assert.ok(typeof meta.counterSkillTag === 'string' && meta.counterSkillTag.length >= 4);
    assert.ok(Number.isInteger(meta.cooldownRounds) && meta.cooldownRounds >= 1);

    if (entry.category === 'building') {
      assert.ok(entry.buildingMeta, `${entry.id}: building requires buildingMeta`);
      assert.ok(
        entry.buildingMeta.doorClearWidthM >= 1.6,
        `${entry.id}: doorClearWidthM (${entry.buildingMeta.doorClearWidthM}) must be >= 1.6m`
      );
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    }

    const handle = entry.buildVisual({ scope });
    handles.push(handle);

    const ud = handle.object3D.userData;
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(ud.craftTier, 'v2_sculpted');
    assert.equal(ud.hasBakedAO, true);
    if (entry.category === 'building') {
      assert.ok(entry.budget.voxelSizeMeters <= 0.125);
      assert.ok(ud.vertexCount >= 2400 && ud.vertexCount <= 18000);
    } else {
      assert.ok(entry.budget.voxelSizeMeters <= 0.035);
      assert.ok(ud.vertexCount >= 420 && ud.vertexCount <= 6000);
    }
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.equal(ud.computedBounds.min.y, 0);
    assert.ok(
      ud.distinctColors >= 9,
      `${entry.id}: expected distinctColors >= 9, got ${ud.distinctColors}`
    );

    // Verify compiled vertex color buffer also exposes >= 9 distinct RGB colors
    const vertexRgbSet = new Set();
    for (const child of handle.object3D.children) {
      const col = child.geometry.attributes.color.array;
      for (let i = 0; i < col.length; i += 3) {
        vertexRgbSet.add(
          `${Math.round(col[i] * 255)},${Math.round(col[i + 1] * 255)},${Math.round(col[i + 2] * 255)}`
        );
      }
    }
    assert.ok(
      vertexRgbSet.size >= 9,
      `${entry.id}: vertex buffer expected >= 9 distinct colors, got ${vertexRgbSet.size}`
    );

    assert.ok(
      ud.primitiveCount >= 12 &&
        ud.primitiveCount <= entry.budget.declaredPrimitives &&
        ud.primitiveCount <= entry.budget.maxPrimitives
    );
    assert.ok(
      ud.vertexCount >= 120 &&
        ud.vertexCount <= entry.budget.declaredVertices &&
        ud.vertexCount <= entry.budget.maxVertices
    );
    assert.ok(ud.drawCallCount >= 1 && ud.drawCallCount <= entry.budget.maxDrawCalls);

    for (const corner of ['min', 'max']) {
      for (const axis of ['x', 'y', 'z']) {
        assert.ok(
          Math.abs(ud.computedBounds[corner][axis] - entry.bounds[corner][axis]) <= 1e-3,
          `${entry.id}: computedBounds.${corner}.${axis} mismatch`
        );
      }
    }
  }

  assert.ok(floors.includes(20) && floors.includes(100));

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const h of handles) {
    assert.equal(h.disposed, true);
    assert.equal(h.object3D.children.length, 0);
  }
});

test('20 multi-solution commissions cover all 5 themes, >=3 diverse branches with 4-13 char labelZh, 0 affinity leaks, and register all 40 pack instances', async () => {
  const coveredThemes = new Set();
  const hanziLabel = /^[\u4e00-\u9fff]{4,13}$/;

  for (const entry of HIGH_TIER_COMMISSION_ENTRIES) {
    assert.equal(entry.category, 'narrative');
    coveredThemes.add(entry.commissionTheme);
    assert.ok(Array.isArray(entry.branches) && entry.branches.length >= 3);
    assert.equal(entry.commissionTemplate.exposesRawAffinityNumber, false);

    const approaches = new Set();
    for (const br of entry.branches) {
      approaches.add(br.approachType);
      assert.ok(
        br.labelZh.length >= 4 && br.labelZh.length <= 13 && hanziLabel.test(br.labelZh),
        `${entry.id}.${br.branchId}: labelZh "${br.labelZh}" (${br.labelZh.length}) must be 4-13 pure Hanzi`
      );
      assert.equal(br.exposesRawAffinityNumber, false);
      assert.equal(RAW_AFFINITY_NUMBER_LEAK_REGEX.test(br.labelZh), false);
      assert.equal(RAW_AFFINITY_NUMBER_LEAK_REGEX.test(br.outcomeSummaryZh), false);
    }

    assert.ok(approaches.has('social_investigation'));
    assert.ok(approaches.has('artisan_craft'));
    assert.ok(approaches.has('tactical_stealth'));
  }

  assert.deepEqual([...coveredThemes].sort(), [...FIVE_COMMISSION_THEMES].sort());

  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 40);

  const loadScope = new ResourceScope('test_c8_dwb_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 40);
  loadScope.dispose();
  assert.equal(loaded.disposed, true);
});
