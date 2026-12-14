/**
 * @file tests/packs/c8/living_town_streets_and_squares.test.js
 * Verification suite for Wave 8 Round C8 Agent 2 (`pack_c8_living_town_streets_and_squares`):
 * 28 living town streetscape, civic square, dawn market stall, and neighborhood
 * smoke-and-hearth micro-scene modules upgraded to V2 VoxelCraftKernel Baked AO.
 *
 * Run with:
 *   node --test tests/packs/c8/living_town_streets_and_squares.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  LIVING_TOWN_STREET_ENTRIES,
  PLAZA_AND_MARKET_SCENE_ENTRIES,
  ALLEYWAY_CORNER_ENTRIES,
} from '../../../src/content/packs/settlement_layouts/living_town_streets_and_squares/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalBuildingBase,
  PlaceableInteriorFurnishingBase,
  SettlementLayoutPlannerBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/settlement_layouts/living_town_streets_and_squares'
);

const EXPECTED_28_NAMES = [
  // Group 1: Civic Plazas & Landmarks (8)
  '石砌喷泉坪', '镇口布告亭', '露天木戏台', '钟鼓报时台',
  '老槐纳凉坪', '石晷日影坛', '巡夜更夫亭', '行会徽章柱',
  // Group 2: Dawn Market Stalls & Trade Posts (10)
  '早市菜摊列', '铁匠露天棚', '鱼市木栈桥', '马车换乘驿', '旧书杂货摊',
  '陶器草编摊', '香料干果廊', '烤饼热汤摊', '修鞋补锅担', '牲口交易栏',
  // Group 3: Neighborhood Smoke, Hearths & Alleyway Corners (10)
  '巷尾晾衣架', '斜坡酒窖口', '石阶汲水井', '柴垛堆放角', '屋檐喂鸽台',
  '墙根花盆阶', '木桶雨水槽', '后巷杂物箱', '石拱过街楼', '夜灯拴马桩',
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

function inspectRawReliefMetrics(object3D) {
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

test('pack_c8_living_town_streets_and_squares passes validateAssetPackDescriptor, i18nKey, naming, and streetSceneMeta contracts', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c8_living_town_streets_and_squares');
  assert.equal(pack.domain, 'settlement_layouts');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(PLAZA_AND_MARKET_SCENE_ENTRIES.length, 18);
  assert.equal(ALLEYWAY_CORNER_ENTRIES.length, 10);
  assert.equal(pack.entries.length, 28);
  assert.equal(pack.entries, LIVING_TOWN_STREET_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_28_NAMES
  );

  let buildingCount = 0;
  let furnishingCount = 0;
  let propCount = 0;

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'settlement_layouts');
    assert.ok(entry.id.startsWith('c8_str_'), `Invalid id prefix: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c8_str_'));
    assert.equal(entry.i18nKey, `pack.c8.settlement_layouts.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c8.settlement_layouts.${entry.id}.lore`);
    assert.ok(/^[\u4e00-\u9fa5]{2,6}$/.test(entry.name), `Invalid name: ${entry.name}`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} out of [25, 60]`
    );
    assert.equal(/\bmithril\b/i.test(`${entry.nameEn} ${entry.lore}`), false);

    // Streetscape scene metadata assertions
    const meta = entry.streetSceneMeta;
    assert.ok(meta, `Missing streetSceneMeta on ${entry.id}`);
    assert.ok(typeof meta.districtRole === 'string' && meta.districtRole.length > 0);
    assert.ok(
      Array.isArray(meta.footprintMeters) &&
        meta.footprintMeters.length === 2 &&
        meta.footprintMeters[0] > 0 &&
        meta.footprintMeters[1] > 0,
      `Invalid footprintMeters on ${entry.id}`
    );
    assert.ok(typeof meta.peakHours === 'string' && meta.peakHours.length > 0);
    assert.ok(
      Array.isArray(meta.ambientNpcRoles) &&
        meta.ambientNpcRoles.length >= 1 &&
        meta.ambientNpcRoles.every((r) => typeof r === 'string' && r.length > 0)
    );
    assert.ok(typeof meta.acousticMoodTag === 'string' && meta.acousticMoodTag.length > 0);

    if (entry.category === 'building') {
      buildingCount += 1;
      assert.equal(entry.allowSubmergedBelowZero, true);
      if (entry.id === 'c8_str_fishmarket_boardwalk') {
        assert.ok(entry.bounds.min.y < 0, `${entry.id} bounds.min.y=${entry.bounds.min.y}`);
      } else {
        assert.ok(entry.bounds.min.y <= -2.0, `${entry.id} bounds.min.y=${entry.bounds.min.y}`);
      }
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6);
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    } else if (entry.category === 'furnishing') {
      furnishingCount += 1;
      assert.equal(entry.bounds.min.y, 0);
      assert.ok(entry.furnishingMeta && typeof entry.furnishingMeta.functionalSlotType === 'string');
    } else if (entry.category === 'prop') {
      propCount += 1;
      assert.equal(entry.bounds.min.y, 0);
    } else {
      assert.fail(`Unexpected category ${entry.category} on ${entry.id}`);
    }
  }

  assert.equal(buildingCount, 12);
  assert.equal(furnishingCount, 12);
  assert.equal(propCount, 4);
});

test('auditPackJsSource and check-copy-and-ip scan all JS files in living_town_streets_and_squares/ with 0 errors and 0 warnings', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 4);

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
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
  }
});

test('registerIntoWorldContentRegistry registers all 28 modules across SettlementLayoutPlannerBase, ArchitecturalBuildingBase, and PlaceableInteriorFurnishingBase', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c8_living_town_streets_and_squares');
  assert.equal(report.domain, 'settlement_layouts');
  assert.equal(report.registeredCount, 28);
  assert.deepEqual(report.byBaseClass, {
    SettlementLayoutPlannerBase: 6,
    ArchitecturalBuildingBase: 9,
    PlaceableInteriorFurnishingBase: 13,
  });

  for (const p of registry.settlementPlanners.values()) {
    assert.ok(p instanceof SettlementLayoutPlannerBase);
    const ctx = p.createPlanningContext({ id: 'kingdom_morningstar' }, 'flourishing', 'seed-c8');
    assert.equal(ctx.plannerId, p.id);
  }
  for (const b of registry.buildingArchetypes.values()) {
    assert.ok(b instanceof ArchitecturalBuildingBase);
  }
  for (const f of registry.interiorFurnishings.values()) {
    assert.ok(f instanceof PlaceableInteriorFurnishingBase);
  }

  const scope = new ResourceScope('test_c8_living_streets_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 28);
  scope.dispose();
});

test('all 28 modules satisfy V2 Baked AO, building 10-layer relief & vignette color/drawCall budgets, 0 floating voxels, bounds containment, and 0-leak dispose()', () => {
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.ok(handle.object3D && handle.object3D.isGroup === true);
    assert.ok(
      handle.object3D.children.length >= 1 && handle.object3D.children.length <= cap.maxDrawCalls,
      `${entry.id} drawCalls=${handle.object3D.children.length} exceeds ${cap.maxDrawCalls}`
    );

    const stats = handle.object3D.userData.voxelStats;
    assert.equal(stats.hasBakedAO, true);
    assert.equal(stats.prunedFloatingVoxels, 0, `${entry.id} had pre-prune floating voxels`);
    assert.equal(stats.floatingVoxelsAfterPrune, 0, `${entry.id} has floating voxels`);

    const raw = inspectRawReliefMetrics(handle.object3D);
    assert.equal(raw.totalVertices, stats.vertexCount);
    assert.ok(
      raw.totalVertices <= entry.budget.declaredVertices && raw.totalVertices <= cap.maxVertices,
      `${entry.id} vertexCount=${raw.totalVertices} exceeds budget ${entry.budget.declaredVertices}/${cap.maxVertices}`
    );

    if (entry.category === 'building') {
      if (entry.id === 'c8_str_fishmarket_boardwalk') {
        assert.equal(stats.boundsMinY, -0.18);
      } else {
        assert.equal(stats.boundsMinY, -2.5);
      }
      assert.ok(raw.totalVertices >= 2800, `${entry.id} building vertexCount=${raw.totalVertices} < 2800`);
      assert.ok(raw.xDepthPlanes >= 8, `${entry.id} xDepthPlanes=${raw.xDepthPlanes} < 8`);
      assert.ok(raw.zDepthPlanes >= 8, `${entry.id} zDepthPlanes=${raw.zDepthPlanes} < 8`);
      assert.ok(raw.yElevationPlanes >= 10, `${entry.id} yElevationPlanes=${raw.yElevationPlanes} < 10`);
      assert.ok(raw.distinctColors >= 12, `${entry.id} distinctColors=${raw.distinctColors} < 12`);
    } else {
      assert.equal(stats.boundsMinY, 0);
      assert.ok(raw.totalVertices >= 2400, `${entry.id} vignette vertexCount=${raw.totalVertices} < 2400`);
      assert.ok(raw.distinctColors >= 12, `${entry.id} distinctColors=${raw.distinctColors} < 12`);
      assert.ok(handle.object3D.children.length <= 2, `${entry.id} drawCalls > 2`);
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
