/**
 * @file tests/packs/c8/random_biome_landmarks.test.js
 * Wave 8 Round C8 Agent 1 Verification Suite for `pack_c8_random_biome_landmarks`:
 * 32 High-Recognition Wilderness Landmarks & Micro-Geomorphological Wonders.
 *
 * Run with:
 *   node --test tests/packs/c8/random_biome_landmarks.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/biomes/random_biome_landmarks/index.js';
import { validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalMassingAndDecayBase,
  BiomeAndLandformBase,
  OffshoreIslandAndSeaEncounterBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/biomes/random_biome_landmarks');

const EXPECTED_32_NAMES = [
  '断桥古渡口',
  '沉船暗礁湾',
  '苔石温泉池',
  '芦苇搁浅滩',
  '双瀑回音潭',
  '盐晶干涸洼',
  '残塔海角崖',
  '朽坝旧水车',
  '古战残碑林',
  '采石废弃坑',
  '断柱祭坛丘',
  '朽木攻城车',
  '坍塌烽火墩',
  '苔覆石巨像',
  '荒草界碑亭',
  '半埋青铜钟',
  '风蚀天生桥',
  '枯树寒鸦巢',
  '林间猎人棚',
  '巨兽白骨坡',
  '悬崖野蜂窠',
  '雷劈空心樟',
  '藤蔓隐士洞',
  '乱石避风坳',
  '冰裂蓝雪洞',
  '玄武石柱群',
  '硫烟地热口',
  '雪岭指路堆',
  '冻湖破冰口',
  '黑曜碎石坡',
  '高山牧人圈',
  '陨铁焦土坑',
];

const FORBIDDEN_SMOOTH_WORDS = /\b(sphere|cylinder|cone|torus|capsule|ring|circle)\b/i;

function countDistinctRgbColorsInMesh(meshData) {
  const rgbSet = new Set();
  for (const sub of meshData.subMeshes) {
    const col = sub.colors;
    for (let v = 0; v < sub.vertexCount; v += 4) {
      const i0 = v * 3;
      const r = Math.round(col[i0] * 255);
      const g = Math.round(col[i0 + 1] * 255);
      const b = Math.round(col[i0 + 2] * 255);
      rgbSet.add((r << 16) | (g << 8) | b);
    }
  }
  return rgbSet.size;
}

test('1. validateAssetPackDescriptor passes 0 errors across all 32 wilderness landmarks', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c8_random_biome_landmarks');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'biomes');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(
    [...pack.baseClassesUsed],
    [
      'BiomeAndLandformBase',
      'ArchitecturalMassingAndDecayBase',
      'OffshoreIslandAndSeaEncounterBase',
    ]
  );
  assert.equal(pack.entries.length, 32);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );

  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_32_NAMES
  );

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'biomes');
    assert.ok(entry.id.startsWith('c8_lnd_'));
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c8_lnd_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.i18nKey, `pack.c8.biomes.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c8.biomes.${entry.id}.lore`);
    assert.equal(entry.bounds.min.y, 0);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(entry.category === 'biome_wonder' || entry.category === 'prop');

    // Name (2-6 pure Hanzi) & Lore (25-60 chars)
    assert.ok(
      /^[\u4e00-\u9fff]{2,6}$/.test(entry.name),
      `${entry.id} name "${entry.name}" must be 2-6 pure Chinese chars`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length (${entry.lore.length}) must be in [25, 60]: "${entry.lore}"`
    );

    // landmarkSpawnMeta verification
    const sm = entry.landmarkSpawnMeta;
    assert.ok(sm && typeof sm === 'object');
    assert.ok(Array.isArray(sm.biomeAffinityTags) && sm.biomeAffinityTags.length >= 2);
    assert.ok(['common', 'uncommon', 'rare', 'mythic_rare'].includes(sm.rarityTier));
    assert.ok(Number.isFinite(sm.minSeedSpacingM) && sm.minSeedSpacingM >= 100);
    assert.equal(typeof sm.shelterCapable, 'boolean');
    assert.ok(typeof sm.interactionHookTag === 'string' && sm.interactionHookTag.length >= 6);
  }

  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 32);
  assert.ok(registry.biomes.size > 0);
  assert.ok(registry.architecturalMassingArchetypes.size > 0);
  assert.ok(registry.offshoreIslandsAndSeaEncounters.size > 0);
  assert.equal(
    registry.biomes.size +
      registry.architecturalMassingArchetypes.size +
      registry.offshoreIslandsAndSeaEncounters.size,
    32
  );

  for (const inst of registry.biomes.values()) {
    assert.ok(inst instanceof BiomeAndLandformBase);
    const elev = inst.sampleElevationDelta(12.5, -8.0, 42);
    assert.ok(Number.isFinite(elev));
  }
  for (const inst of registry.architecturalMassingArchetypes.values()) {
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
  }
  for (const inst of registry.offshoreIslandsAndSeaEncounters.values()) {
    assert.ok(inst instanceof OffshoreIslandAndSeaEncounterBase);
  }
});

test('2. auditPackJsSource, 0 middle-dot (\\u00b7), check-copy-and-ip (0 errors, 0 warnings), and 0 smooth words', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.length >= 3);

  for (const file of jsFiles) {
    const absPath = path.join(PACK_DIR, file);
    const relFromPacks = `biomes/random_biome_landmarks/${file}`;
    const repoRelPath = `src/content/packs/biomes/random_biome_landmarks/${file}`;
    const source = fs.readFileSync(absPath, 'utf8');

    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `Expected 0 auditPackJsSource violations in ${repoRelPath}, got: ${JSON.stringify(violations)}`
    );

    assert.equal(
      source.includes('\u00b7'),
      false,
      `${repoRelPath} must contain zero middle-dot (\\u00b7) characters`
    );

    const copyIpIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIpIssues,
      [],
      `Expected 0 copy/IP errors or warnings in ${repoRelPath}, got: ${JSON.stringify(copyIpIssues)}`
    );

    assert.equal(
      FORBIDDEN_SMOOTH_WORDS.test(source),
      false,
      `${repoRelPath} contains forbidden smooth geometry word matching ${FORBIDDEN_SMOOTH_WORDS}`
    );
    assert.equal(/\bmithril\b/i.test(source), false, `${repoRelPath} must not contain \u004dithril`);
    assert.equal(/^\s*import\b[^\n]*i18n/m.test(source), false);
  }
});

test('3. all 32 landmarks build grounded 0-floating-voxel meshes with distinctColors >= 10, within budget, and leak-free dispose()', () => {
  const scope = new ResourceScope('test_c8_random_biome_landmarks');

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope, variantSeed: 21 });
    const obj = handle.object3D;
    const rawDistinctColors = countDistinctRgbColorsInMesh(obj.mesh);

    assert.equal(obj.mesh.usesSmoothPrimitives, false);
    assert.equal(obj.voxelStats.floatingVoxelCount, 0, `${entry.id} must have 0 floating voxels`);
    assert.equal(obj.voxelStats.zeroFloatingVoxelsVerified, true);
    assert.ok(
      rawDistinctColors >= 10 && handle.distinctColors >= 10,
      `${entry.id} requires distinctColors >= 10, got raw=${rawDistinctColors}, mesh=${handle.distinctColors}`
    );

    if (entry.category === 'biome_wonder') {
      assert.ok(
        handle.vertexCount >= 600 &&
          handle.vertexCount <= entry.budget.declaredVertices &&
          handle.vertexCount <= 18000,
        `${entry.id} biome_wonder vertexCount (${handle.vertexCount}) out of [600, ${entry.budget.declaredVertices}]`
      );
      assert.ok(obj.mesh.drawCallCount >= 2 && obj.mesh.drawCallCount <= 4);
    } else {
      assert.ok(
        handle.vertexCount >= 360 &&
          handle.vertexCount <= entry.budget.declaredVertices &&
          handle.vertexCount <= 3200,
        `${entry.id} prop vertexCount (${handle.vertexCount}) out of [360, ${entry.budget.declaredVertices}]`
      );
      assert.ok(obj.mesh.drawCallCount >= 1 && obj.mesh.drawCallCount <= 2);
    }
  }

  assert.equal(scope.getStats().activeHandles, 32);
  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(scope.getStats().activeHandles, 0);
});
