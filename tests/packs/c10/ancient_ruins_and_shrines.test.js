/**
 * @file tests/packs/c10/ancient_ruins_and_shrines.test.js
 * Verification suite for Wave 8 Track C Round C10 Subagent 10 (`pack_c10_ancient_ruins_and_shrines`):
 * 32 ancient architectural ruins, broken colonnades, summit observatories, colossus guardians,
 * and folk roadside shrines.
 *
 * Run with:
 *   node --test tests/packs/c10/ancient_ruins_and_shrines.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  ANCIENT_RUINS_AND_SHRINES_ENTRIES,
  ANCIENT_RUIN_AND_COLONNADE_ENTRIES,
  COLOSSI_OBSERVATORY_AND_SHRINE_ENTRIES,
} from '../../../src/content/packs/biomes/ancient_ruins_and_shrines/index.js';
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
  ArchitecturalMassingAndDecayBase,
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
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
  'src/content/packs/biomes/ancient_ruins_and_shrines'
);

const EXPECTED_32_NAMES = [
  // Group 1: 12 Ancient Architectural Ruins & Broken Pillar Arrays
  '断壁石柱阵', '藤蔓残钟楼', '半塌拱回廊', '风化浮雕墙', '青苔古祭台', '半沉古石门',
  '倒塌剑尖碑', '残缺棋盘坪', '古堡角楼基', '碎彩镶石庭', '古剧场石阶', '地阶残入口',
  // Group 2: 10 Summit Observatories, Ancient Works & Colossus Guardians
  '黄铜观星台', '无首持盾像', '双翼狮身像', '废弃矿车轨', '锈绞吊桥台',
  '碎石巨日晷', '古引水断墩', '巨手托火盆', '古熔炉废址', '海崖古烽墩',
  // Group 3: 10 Folk Roadside Shrines, Prayer Pavilions & Pilgrimage Relics
  '路边土地龛', '青石鲜果桌', '苔顶祈福亭', '红绸许愿石', '旅人祈福堆',
  '山泉竹水钵', '古圣徒石像', '祈航贝壳龛', '鹿角守林龛', '路口镇风碑',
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

function inspectRawRuinMesh(object3D) {
  const xPlanes = new Set();
  const yPlanes = new Set();
  const zPlanes = new Set();
  const colors = new Set();
  let totalVertices = 0;

  for (const child of object3D.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.position.count;
    totalVertices += count;

    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const nx = norm[i];
      const ny = norm[i + 1];
      const nz = norm[i + 2];
      if (Math.abs(nx) > 0.5) xPlanes.add(Math.round(pos[i] * 100) / 100);
      else if (Math.abs(ny) > 0.5) yPlanes.add(Math.round(pos[i + 1] * 100) / 100);
      else if (Math.abs(nz) > 0.5) zPlanes.add(Math.round(pos[i + 2] * 100) / 100);

      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const b = Math.round(col[i + 2] * 255);
      colors.add((r << 16) | (g << 8) | b);
    }
  }

  return {
    totalVertices,
    xDepthPlanes: xPlanes.size,
    yElevationPlanes: yPlanes.size,
    zDepthPlanes: zPlanes.size,
    distinctColors: colors.size,
  };
}

test('pack_c10_ancient_ruins_and_shrines passes validateAssetPackDescriptor, i18nKey, naming, buildingMeta, and discoveryMeta contracts across all 32 entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c10_ancient_ruins_and_shrines');
  assert.equal(pack.domain, 'biomes');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(ANCIENT_RUIN_AND_COLONNADE_ENTRIES.length, 12);
  assert.equal(COLOSSI_OBSERVATORY_AND_SHRINE_ENTRIES.length, 20);
  assert.equal(pack.entries.length, 32);
  assert.equal(pack.entries, ANCIENT_RUINS_AND_SHRINES_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_32_NAMES
  );

  const byCategory = { building: 0, biome_wonder: 0, relic: 0 };

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'biomes');
    assert.ok(entry.category in byCategory, `Unexpected category ${entry.category}`);
    byCategory[entry.category] += 1;

    assert.ok(entry.id.startsWith('c10_run_'), `Invalid id prefix: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c10_run_'));
    assert.equal(entry.i18nKey, `pack.c10.biomes.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c10.biomes.${entry.id}.lore`);
    assert.ok(/^[\u4e00-\u9fa5]{2,6}$/.test(entry.name), `Invalid Chinese name: ${entry.name}`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} out of [25, 60]`
    );
    assert.equal(/\bmithril\b/i.test(`${entry.nameEn} ${entry.lore} ${entry.tags.join(' ')}`), false);
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    if (entry.category === 'building') {
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.ok(entry.bounds.min.y <= -2.25, `${entry.id} bounds.min.y=${entry.bounds.min.y} > -2.25`);
      assert.ok(entry.buildingMeta, `Missing buildingMeta on ${entry.id}`);
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.8, `${entry.id} doorClearWidthM < 1.8`);
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    } else {
      assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);
    }

    // Mandatory C10 discoveryMeta checks
    const dm = entry.discoveryMeta;
    assert.ok(dm, `Missing discoveryMeta on ${entry.id}`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors, null, 2));
    assert.equal(dm.schemaVersion, 1);
    assert.ok([1, 2, 3].includes(dm.rarityTier), `Invalid rarityTier ${dm.rarityTier} on ${entry.id}`);
    assert.equal(dm.provenanceEligible, false);
    assert.ok(typeof dm.familyId === 'string' && dm.familyId.length > 0);
    assert.ok(typeof dm.variantId === 'string' && dm.variantId.length > 0);
    assert.ok(typeof dm.appearanceSignature === 'string' && dm.appearanceSignature.length > 0);
    assert.deepEqual(dm.biomeTags, ['ancient_ruins', 'wilderness_shrine', 'highland_peak']);
    assert.deepEqual(dm.climateTags, ['temperate', 'alpine']);
    assert.deepEqual(dm.cultureTags, ['ancient_first_age', 'folk_shrine']);
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
  }

  assert.deepEqual(byCategory, {
    building: 8,
    biome_wonder: 14,
    relic: 10,
  });
});

test('strict 4-level import isolation, auditPackJsSource, and check-copy-and-ip pass with 0 errors and 0 warnings', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  const allowedResolvedTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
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

test('registerIntoWorldContentRegistry registers all 32 entries across BiomeAndLandformBase, ArchitecturalMassingAndDecayBase, and IsekaiRelicAndGuildArtifactBase', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c10_ancient_ruins_and_shrines');
  assert.equal(report.domain, 'biomes');
  assert.equal(report.registeredCount, 32);
  assert.deepEqual(report.byBaseClass, {
    BiomeAndLandformBase: 14,
    ArchitecturalMassingAndDecayBase: 8,
    IsekaiRelicAndGuildArtifactBase: 10,
  });

  for (const b of registry.biomes.values()) {
    assert.ok(b instanceof BiomeAndLandformBase);
  }
  for (const m of registry.architecturalMassingArchetypes.values()) {
    assert.ok(m instanceof ArchitecturalMassingAndDecayBase);
  }
  for (const r of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(r instanceof IsekaiRelicAndGuildArtifactBase);
    const view = r.inspectArtifactView(true);
    assert.equal(view.isAppraised, true);
  }

  const scope = new ResourceScope('test_c10_ruins_and_shrines_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 32);
  scope.dispose();
});

test('all 32 ruins & shrines satisfy >= 12 exposed colors, building 10-layer relief & -2.50m plinth, 0 floating voxels, bounds containment, and 0-leak dispose()', () => {
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });

    assert.equal(handle.assetId, entry.id);
    assert.ok(handle.object3D && handle.object3D.isGroup === true);
    assert.ok(
      handle.object3D.children.length >= 1 && handle.object3D.children.length <= cap.maxDrawCalls,
      `${entry.id} drawCalls=${handle.object3D.children.length} exceeds ${cap.maxDrawCalls}`
    );

    const stats = handle.object3D.userData.voxelStats;
    assert.equal(stats.prunedFloatingVoxels, 0, `${entry.id} had disconnected voxels before prune`);
    assert.equal(stats.floatingVoxelsAfterPrune, 0, `${entry.id} has floating voxels`);

    const raw = inspectRawRuinMesh(handle.object3D);
    assert.equal(raw.totalVertices, stats.vertexCount);
    assert.ok(
      raw.totalVertices >= 700 &&
        raw.totalVertices <= entry.budget.declaredVertices &&
        raw.totalVertices <= cap.maxVertices,
      `${entry.id} vertexCount=${raw.totalVertices} out of [700, ${entry.budget.declaredVertices}]`
    );
    assert.ok(raw.distinctColors >= 12, `${entry.id} distinctColors=${raw.distinctColors} < 12`);

    if (entry.category === 'building') {
      assert.equal(stats.boundsMinY, -2.5);
      assert.ok(raw.totalVertices >= 3200, `${entry.id} building vertexCount=${raw.totalVertices} < 3200`);
      assert.ok(raw.xDepthPlanes >= 10, `${entry.id} xDepthPlanes=${raw.xDepthPlanes} < 10`);
      assert.ok(raw.zDepthPlanes >= 10, `${entry.id} zDepthPlanes=${raw.zDepthPlanes} < 10`);
      assert.ok(raw.yElevationPlanes >= 12, `${entry.id} yElevationPlanes=${raw.yElevationPlanes} < 12`);
    } else {
      assert.equal(Object.is(stats.boundsMinY, 0), true);
    }

    for (const child of handle.object3D.children) {
      const bb = child.geometry.boundingBox;
      assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4, `${entry.id} bb.min.x overflow`);
      assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4, `${entry.id} bb.max.x overflow`);
      assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4, `${entry.id} bb.min.y overflow`);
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
