/**
 * @file tests/packs/c6/labyrinth_floors_and_ff_crystals.test.js
 * Verification suite for Round C6 Agent 9 (`pack_c6_labyrinth_floors_and_ff_crystals`):
 * 28 multi-layer floating/subterranean labyrinth floor biomes, mana crystal cores,
 * mega-gates/safehouses/lifts, and mechanical traps.
 *
 * Run with:
 *   node --test tests/packs/c6/labyrinth_floors_and_ff_crystals.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  entries,
  FLOOR_BIOME_AND_CRYSTAL_ENTRIES,
  GATES_AND_TRAPS_ENTRIES,
} from '../../../src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
  SubterraneanStratumBiomeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals'
);

const EXPECTED_28_NAMES = [
  // Group 1: 6 Floor Biomes
  '晶石矿脉层',
  '倒悬钟楼层',
  '荧光菌林层',
  '熔岩铁桥层',
  '淹没神殿层',
  '浮空风蚀层',
  // Group 2: 6 Mana Crystal Ruin Cores
  '魔导主晶柱',
  '共鸣副晶簇',
  '折光导魔台',
  '星轨铜环台',
  '浮空锚定碑',
  '魔晶冷却池',
  // Group 3: 8 Labyrinth Gates, Safehouses & Traversal Facilities
  '首领青铜门',
  '安全屋石碑',
  '迷宫传送盘',
  '营火补给龛',
  '铁栅升降闸',
  '齿轮升降台',
  '浮雕拱廊段',
  '断桥跳板台',
  // Group 4: 8 Labyrinth Traps & Mechanisms
  '落石压力板',
  '喷火兽首墙',
  '摆锤利刃槽',
  '毒箭射孔墙',
  '翻转地刺格',
  '符文锁链柱',
  '毒雾喷发口',
  '机关诱饵箱',
];

const FORBIDDEN_EXTERNAL_IP_PATTERNS = [
  /\baincrad\b/i,
  /\u827e恩葛朗特/,
  /\bsao\b/i,
  /刀剑神域/,
  /\beorzea\b/i,
  /艾欧泽亚/,
  /\bhydaelyn\b/i,
  /海德林/,
  /\bmako\b/i,
  /魔晄/,
  /\bfinal\s*fantasy\b/i,
  /最终幻想/,
  /\bgithyanki\b/i,
  /\billithid\b/i,
  /\bbeholder\b/i,
  /\u593a心魔/,
  /眼魔/,
  /\bsword\s*coast\b/i,
  /\bfaerun\b/i,
  /费伦/,
  /\bbg3\b/i,
  /\bbaldur/i,
  /\u535a德之门/,
  /\bdungeon\s*meshi\b/i,
  /\u8ff7宫饭/,
  /\bchocobo\b/i,
  /\u9646行鸟/,
  /\bmoogle\b/i,
  /莫古力/,
];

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

function countDistinctRgbColorsInObject3D(object3D) {
  const set = new Set();
  for (const child of object3D.children) {
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.color.count;
    for (let v = 0; v < count; v += 4) {
      const idx = v * 3;
      const r = Math.round(col[idx] * 255);
      const g = Math.round(col[idx + 1] * 255);
      const b = Math.round(col[idx + 2] * 255);
      set.add((r << 16) | (g << 8) | b);
    }
  }
  return set.size;
}

test('pack_c6_labyrinth_floors_and_ff_crystals passes validateAssetPackDescriptor (0 errors) and domain/prefix contracts', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c6_labyrinth_floors_and_ff_crystals');
  assert.equal(pack.domain, 'labyrinth_structures');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(FLOOR_BIOME_AND_CRYSTAL_ENTRIES.length, 12);
  assert.equal(GATES_AND_TRAPS_ENTRIES.length, 16);
  assert.equal(pack.entries.length, 28);
  assert.equal(pack.entries, entries);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    assert.equal(entry.domain, 'labyrinth_structures');
    assert.ok(entry.id.startsWith('c6_lab_'), `Invalid id prefix: ${entry.id}`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c6_lab_'),
      `Invalid iconRecipe prefix: ${entry.iconRecipe.recipeId}`
    );
    assert.equal(entry.iconRecipe.assetId, entry.id);

    if (entry.category === 'building') {
      assert.ok(entry.buildingMeta, `Building entry ${entry.id} requires buildingMeta`);
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6);
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
      assert.ok(entry.buildingMeta.floors.length >= 1);
    }
  }
});

test('auditPackJsSource scans all JS files in labyrinth_floors_and_ff_crystals/ with 0 violations', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.equal(
      errors.length,
      0,
      `Violations in ${repoRelPath}: ${JSON.stringify(errors, null, 2)}`
    );

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));

    const noSmooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(noSmooth.ok, true, JSON.stringify(noSmooth.errors));
  }
});

test('all 28 entries enforce 2-6 character grounded Chinese names, 25-60 character lore, and 0 external IP terms', () => {
  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_28_NAMES
  );

  for (const entry of pack.entries) {
    assert.ok(
      /^[\u4e00-\u9fa5]{2,6}$/.test(entry.name),
      `entry.name "${entry.name}" must be 2-6 pure Chinese characters`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} ("${entry.lore}") must be 25-60`
    );

    const combinedText = [
      entry.id,
      entry.name,
      entry.nameEn,
      entry.lore,
      ...entry.tags,
    ].join(' | ');

    for (const forbiddenRe of FORBIDDEN_EXTERNAL_IP_PATTERNS) {
      assert.equal(
        forbiddenRe.test(combinedText),
        false,
        `Forbidden external IP pattern ${forbiddenRe} matched in ${entry.id}: ${combinedText}`
      );
    }
  }
});

test('registerIntoWorldContentRegistry registers all 28 entries cleanly across 3 canonical polymorphic base classes', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c6_labyrinth_floors_and_ff_crystals');
  assert.equal(report.domain, 'labyrinth_structures');
  assert.equal(report.registeredCount, 28);
  assert.deepEqual(report.byBaseClass, {
    SubterraneanStratumBiomeBase: 6,
    LabyrinthInhabitedStructureBase: 8,
    IsekaiRelicAndGuildArtifactBase: 14,
  });

  for (const biome of registry.subterraneanStrataBiomes.values()) {
    assert.ok(biome instanceof SubterraneanStratumBiomeBase);
    const sample = biome.sampleSubterraneanHeightAndMoisture(8, -6, 101);
    assert.ok(Number.isFinite(sample.heightY) && sample.headroomM >= 3.5);
  }
  for (const struct of registry.labyrinthInhabitedStructures.values()) {
    assert.ok(struct instanceof LabyrinthInhabitedStructureBase);
    assert.ok(struct.foundationSkirtDepthM >= 2.4);
  }
  for (const relic of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(relic instanceof IsekaiRelicAndGuildArtifactBase);
    const masked = relic.inspectArtifactView(false);
    const revealed = relic.attemptTrueEyeAppraisal({ hasTrueSight: true });
    assert.equal(masked.isAppraised, false);
    assert.equal(revealed.appraised, true);
  }

  const scope = new ResourceScope('test_c6_lab_pack_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 28);
  scope.dispose();
});

test('all 28 entries build colorful stepped micro-voxel meshes (floor biomes >= 10 colors), obey budgets with 0 floating voxels, and dispose with 0 leaks', () => {
  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const cap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });

    assert.equal(handle.assetId, entry.id);
    assert.ok(handle.object3D && handle.object3D.isGroup === true);
    assert.ok(handle.object3D.children.length >= 1);

    const stats = handle.object3D.userData.voxelStats;
    assert.equal(stats.floatingVoxelsAfterPrune, 0, `${entry.id} has floating voxels`);
    assert.ok(
      stats.vertexCount > 0 &&
        stats.vertexCount <= entry.budget.declaredVertices &&
        stats.vertexCount <= cap.maxVertices,
      `${entry.id} vertexCount=${stats.vertexCount} exceeds declared=${entry.budget.declaredVertices} or cap=${cap.maxVertices}`
    );
    assert.ok(
      stats.drawCalls >= 1 && stats.drawCalls <= cap.maxDrawCalls,
      `${entry.id} drawCalls=${stats.drawCalls} exceeds cap=${cap.maxDrawCalls}`
    );

    const rawColorCount = countDistinctRgbColorsInObject3D(handle.object3D);
    assert.equal(rawColorCount, stats.distinctColorCount);
    if (i < 6) {
      assert.ok(
        rawColorCount >= 10,
        `Floor biome ${entry.id} distinct colors=${rawColorCount} must be >= 10`
      );
    } else {
      assert.ok(
        rawColorCount >= 8,
        `Entry ${entry.id} distinct colors=${rawColorCount} must be >= 8`
      );
    }

    for (const child of handle.object3D.children) {
      const bb = child.geometry.boundingBox;
      assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4);
      assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4);
      assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4);
      assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4);
      assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4);
      assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4);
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
