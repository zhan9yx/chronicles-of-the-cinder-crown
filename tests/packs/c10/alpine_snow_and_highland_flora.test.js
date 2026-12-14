/**
 * @file tests/packs/c10/alpine_snow_and_highland_flora.test.js
 * Verification suite for Wave 8 Track C Round C10 Subagent 2 + Resculpt Wave R1-02
 * (`pack_c10_alpine_snow_and_highland_flora`):
 * 32 V2 VoxelCraftKernel subarctic alpine snowline conifers, cold-heath shrubs & wildflowers,
 * highland crags, icicle pillars, dwarven cairns, and geothermal hot-spring pools.
 *
 * Run with:
 *   node --test tests/packs/c10/alpine_snow_and_highland_flora.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  ALPINE_HIGHLAND_FLORA_ENTRIES,
  CONIFER_AND_SHRUB_ENTRIES,
  HIGHLAND_ROCK_AND_SPRING_ENTRIES,
} from '../../../src/content/packs/flora/alpine_snow_and_highland_flora/index.js';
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
  BiomeAndLandformBase,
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
  'src/content/packs/flora/alpine_snow_and_highland_flora'
);

const EXPECTED_32_NAMES = [
  // Group 1: 10 Alpine Snowline Conifers & Wind-Sculpted Pines
  '厚雪塔冷杉', '悬崖迎客松', '霜挂银云杉', '风折落叶松', '雪压双黑松',
  '冰挂枯老杉', '矮曲寒岳桦', '雪顶铁荆柏', '雾凇玉白松', '孤脊雷击松',
  // Group 2: 12 Cold-Heath Dwarf Shrubs, Permafrost Mosses & Alpine Wildflowers
  '雪地红果灌', '高山杜鹃丛', '雪绒白花簇', '冻原紫石楠', '高原红苔甸', '耐寒棘刺丛',
  '冰缘金莲丛', '岩缝雪莲株', '霜叶越橘丛', '匍匐高山柏', '寒风枯茅草', '融雪嫩苔垫',
  // Group 3: 10 Highland Crags, Icicle Pillars, Cairns & Geothermal Hot Springs
  '红苔高原岩', '风蚀层页岩', '冰棱垂石柱', '蓝冰裂雪堆', '温泉蒸汽池',
  '硫磺暖泥泉', '覆雪花岗砾', '古矮人界石', '山涧冰跌石', '栖鸦风化岩',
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

function inspectRawAlpineMesh(object3D) {
  const colors = new Set();
  let totalVertices = 0;
  let maxSnowTopY = -Infinity;
  let snowTopCount = 0;
  let maxFoliageBottomY = -Infinity;
  let foliageSideBottomCount = 0;

  for (const child of object3D.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.position.count;
    totalVertices += count;

    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const b = Math.round(col[i + 2] * 255);
      colors.add((r << 16) | (g << 8) | b);

      const ny = norm[i + 1];
      const y = (pos[i + 1] + pos[i + 4] + pos[i + 7] + pos[i + 10]) * 0.25;
      if (y > 1.0) {
        if (ny > 0.5 && r >= 190 && g >= 210 && b >= 225) {
          if (y > maxSnowTopY) maxSnowTopY = y;
          snowTopCount += 1;
        } else if (ny < -0.5 && ((g > r && g >= 50) || (r > 130 && g > 100 && b < 80))) {
          if (y > maxFoliageBottomY) maxFoliageBottomY = y;
          foliageSideBottomCount += 1;
        }
      }
    }
  }

  return {
    totalVertices,
    distinctColors: colors.size,
    maxSnowTopY,
    maxFoliageBottomY,
    snowTopCount,
    foliageSideBottomCount,
  };
}

test('pack_c10_alpine_snow_and_highland_flora passes validateAssetPackDescriptor, i18nKey, naming, and discoveryMeta contracts across all 32 entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c10_alpine_snow_and_highland_flora');
  assert.equal(pack.domain, 'flora');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['BiomeAndLandformBase']);
  assert.equal(CONIFER_AND_SHRUB_ENTRIES.length, 22);
  assert.equal(HIGHLAND_ROCK_AND_SPRING_ENTRIES.length, 10);
  assert.equal(pack.entries.length, 32);
  assert.equal(pack.entries, ALPINE_HIGHLAND_FLORA_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_32_NAMES
  );

  const byCategory = { flora: 0, biome_wonder: 0, prop: 0 };

  for (let idx = 0; idx < pack.entries.length; idx += 1) {
    const entry = pack.entries[idx];
    assert.equal(entry.domain, 'flora');
    assert.equal(entry.baseClass, 'BiomeAndLandformBase');
    assert.ok(entry.category in byCategory, `Unexpected category ${entry.category}`);
    byCategory[entry.category] += 1;

    assert.ok(entry.id.startsWith('c10_alp_'), `Invalid id prefix: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c10_alp_'));
    assert.equal(entry.i18nKey, `pack.c10.flora.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c10.flora.${entry.id}.lore`);
    assert.ok(/^[\u4e00-\u9fa5]{2,6}$/.test(entry.name), `Invalid Chinese name: ${entry.name}`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} out of [25, 60]`
    );
    assert.equal(/\bmithril\b/i.test(`${entry.nameEn} ${entry.lore} ${entry.tags.join(' ')}`), false);
    assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    // V2 micro-voxel scale craft gate: conifers in [0.035, 0.052]m, shrubs & rocks in [0.018, 0.035]m
    if (idx < 10) {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.035 && entry.budget.voxelSizeMeters <= 0.052,
        `${entry.id} conifer voxelSizeMeters=${entry.budget.voxelSizeMeters} out of [0.035, 0.052]`
      );
    } else {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.018 && entry.budget.voxelSizeMeters <= 0.035,
        `${entry.id} shrub/rock voxelSizeMeters=${entry.budget.voxelSizeMeters} out of [0.018, 0.035]`
      );
    }

    // Mandatory C10 discoveryMeta checks
    const dm = entry.discoveryMeta;
    assert.ok(dm, `Missing discoveryMeta on ${entry.id}`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors, null, 2));
    assert.equal(dm.schemaVersion, 1);
    assert.ok([0, 1, 2].includes(dm.rarityTier), `Invalid rarityTier ${dm.rarityTier} on ${entry.id}`);
    assert.equal(dm.provenanceEligible, false);
    assert.ok(typeof dm.familyId === 'string' && dm.familyId.length > 0);
    assert.ok(typeof dm.variantId === 'string' && dm.variantId.length > 0);
    assert.ok(typeof dm.appearanceSignature === 'string' && dm.appearanceSignature.length > 0);
    assert.deepEqual(dm.biomeTags, ['alpine_snowline', 'highland_crag']);
    assert.deepEqual(dm.climateTags, ['subarctic_alpine', 'cold_windy']);
    assert.deepEqual(dm.cultureTags, ['polity_ironthorn', 'polity_copperanvil']);
    assert.equal(dm.hubAnchorTag, 'capital_ironthorn_frostgate');
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
  }

  assert.deepEqual(byCategory, {
    flora: 12,
    biome_wonder: 14,
    prop: 6,
  });
});

test('strict 4-level import isolation, auditPackJsSource, and check-copy-and-ip pass with 0 errors and 0 warnings', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  const allowedResolvedTargets = new Set([
    'src/core/VoxelCraftKernel.js',
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    ...jsFiles.map((abs) => path.relative(REPO_ROOT, abs).split(path.sep).join('/')),
  ]);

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

test('registerIntoWorldContentRegistry registers all 32 BiomeAndLandformBase instances cleanly', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c10_alpine_snow_and_highland_flora');
  assert.equal(report.domain, 'flora');
  assert.equal(report.registeredCount, 32);
  assert.deepEqual(report.byBaseClass, {
    BiomeAndLandformBase: 32,
  });

  for (const inst of registry.biomes.values()) {
    assert.ok(inst instanceof BiomeAndLandformBase);
    const delta = inst.sampleElevationDelta(4.0, -3.0);
    assert.equal(typeof delta, 'number');
  }

  const scope = new ResourceScope('test_c10_alpine_flora_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 32);
  scope.dispose();
});

test('all 32 alpine assets satisfy V2 Baked AO, 600-4800v golden band, >= 11 exposed colors, snow-over-foliage layering, bounds.min.y === 0, 0 floating voxels, LOD downsampling, and 0-leak dispose()', () => {
  for (let idx = 0; idx < pack.entries.length; idx += 1) {
    const entry = pack.entries[idx];
    const cap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope, lodLevel: 0 });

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
    assert.equal(Object.is(stats.boundsMinY, 0), true, `${entry.id} stats.boundsMinY must be 0`);

    const raw = inspectRawAlpineMesh(handle.object3D);
    assert.equal(raw.totalVertices, stats.vertexCount);
    assert.ok(
      raw.totalVertices >= 800 &&
        raw.totalVertices <= 4800 &&
        raw.totalVertices <= entry.budget.declaredVertices &&
        raw.totalVertices <= cap.maxVertices,
      `${entry.id} vertexCount=${raw.totalVertices} out of [800, ${Math.min(4800, entry.budget.declaredVertices)}]`
    );
    assert.ok(raw.distinctColors >= 11, `${entry.id} distinctColors=${raw.distinctColors} < 11`);

    // Group 1 (first 10 snowline conifers): verify white snow upper faces sit above green needle undersides
    if (idx < 10) {
      assert.ok(raw.snowTopCount > 0, `${entry.id} missing upper white snow canopy quads`);
      assert.ok(raw.foliageSideBottomCount > 0, `${entry.id} missing lower green needle quads`);
      assert.ok(
        raw.maxSnowTopY > raw.maxFoliageBottomY,
        `${entry.id} snow canopy must sit above lower needle undersides (${raw.maxSnowTopY} vs ${raw.maxFoliageBottomY})`
      );
    }

    for (const child of handle.object3D.children) {
      const bb = child.geometry.boundingBox;
      assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4, `${entry.id} bb.min.x overflow (${bb.min.x} < ${entry.bounds.min.x})`);
      assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4, `${entry.id} bb.max.x overflow (${bb.max.x} > ${entry.bounds.max.x})`);
      assert.ok(Math.abs(bb.min.y) <= 1e-4 || bb.min.y >= 0, `${entry.id} bb.min.y < 0`);
      assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4, `${entry.id} bb.max.y overflow (${bb.max.y} > ${entry.bounds.max.y})`);
      assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4, `${entry.id} bb.min.z overflow (${bb.min.z} < ${entry.bounds.min.z})`);
      assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4, `${entry.id} bb.max.z overflow (${bb.max.z} > ${entry.bounds.max.z})`);
    }

    // Verify LOD1 downsampling works cleanly
    const lod1Handle = entry.buildVisual({ lodLevel: 1 });
    assert.ok(
      lod1Handle.stats.vertexCount > 0 && lod1Handle.stats.vertexCount < raw.totalVertices,
      `${entry.id} LOD1 vertices (${lod1Handle.stats.vertexCount}) should downsample LOD0 (${raw.totalVertices})`
    );
    lod1Handle.dispose();

    assert.ok(scope.getStats().activeHandles > 0);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    handle.dispose();
    scope.dispose();
  }
});
