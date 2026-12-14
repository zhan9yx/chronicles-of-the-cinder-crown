/**
 * @file tests/packs/c7/territory_town_building_kits.test.js
 * Verification suite for Wave 7 Round C7 Agent 6 (`pack_c7_territory_town_building_kits`):
 * 30 modular territory buildings and Tier 1-to-3 upgrade variants for land purchase,
 * town building, fortification, commerce, and resident recruitment.
 *
 * Run with:
 *   node --test tests/packs/c7/territory_town_building_kits.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  TERRITORY_TOWN_KIT_ENTRIES,
  MANOR_PRODUCTION_KIT_ENTRIES,
  DEFENSE_MARKET_HOUSING_KIT_ENTRIES,
} from '../../../src/content/packs/settlement_layouts/territory_town_building_kits/index.js';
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
  ArchitecturalComplexBase,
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
  'src/content/packs/settlement_layouts/territory_town_building_kits'
);

const EXPECTED_30_NAMES = [
  '初阶领主宅', '二阶石砌府', '三阶议事堡',
  '木架小粮仓', '砖石双谷仓', '丰年巨粮库',
  '林边伐木棚', '水力锯木坊', '重型木材厂',
  '露天采石站', '滑车切石坊', '精雕石材院',
  '路边麦酒棚', '暖炉大酒馆', '双层宴会楼',
  '悬赏联络站', '冒险者分部', '边疆公会堂',
  '尖桩护城栅', '青石护城墙',
  '包铁木寨门', '瓮城铁闸门',
  '木架瞭望塔', '石砌烽火台',
  '露天集市棚', '行商卸货坪', '长廊百货街',
  '移民安置屋', '工匠联排舍',
  '中心水井亭',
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

test('pack_c7_territory_town_building_kits passes validateAssetPackDescriptor, i18nKey, naming, and domain contracts', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c7_territory_town_building_kits');
  assert.equal(pack.domain, 'settlement_layouts');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(MANOR_PRODUCTION_KIT_ENTRIES.length, 18);
  assert.equal(DEFENSE_MARKET_HOUSING_KIT_ENTRIES.length, 12);
  assert.equal(pack.entries.length, 30);
  assert.equal(pack.entries, TERRITORY_TOWN_KIT_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_30_NAMES
  );

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'settlement_layouts');
    assert.ok(entry.id.startsWith('c7_town_'), `Invalid id prefix: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c7_town_'));
    assert.equal(entry.i18nKey, `pack.c7.settlement_layouts.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c7.settlement_layouts.${entry.id}.lore`);
    assert.ok(/^[\u4e00-\u9fa5]{2,6}$/.test(entry.name), `Invalid name: ${entry.name}`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} out of [25, 60]`
    );
    assert.equal(/\bmithril\b/i.test(`${entry.nameEn} ${entry.lore}`), false);
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.ok(entry.bounds.min.y <= -2.0, `${entry.id} bounds.min.y=${entry.bounds.min.y}`);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
  }
});

test('auditPackJsSource and check-copy-and-ip scan all JS files in territory_town_building_kits/ with 0 errors and 0 warnings', () => {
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

test('registerIntoWorldContentRegistry registers all 30 kits across ArchitecturalBuildingBase, ArchitecturalComplexBase, and SettlementLayoutPlannerBase', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c7_territory_town_building_kits');
  assert.equal(report.domain, 'settlement_layouts');
  assert.equal(report.registeredCount, 30);
  assert.deepEqual(report.byBaseClass, {
    ArchitecturalBuildingBase: 23,
    ArchitecturalComplexBase: 3,
    SettlementLayoutPlannerBase: 4,
  });

  for (const b of registry.buildingArchetypes.values()) {
    assert.ok(b instanceof ArchitecturalBuildingBase);
  }
  for (const c of registry.architecturalComplexes.values()) {
    assert.ok(c instanceof ArchitecturalComplexBase);
  }
  for (const p of registry.settlementPlanners.values()) {
    assert.ok(p instanceof SettlementLayoutPlannerBase);
    const ctx = p.createPlanningContext({ id: 'kingdom_morningstar' }, 'flourishing', 'seed-c7');
    assert.equal(ctx.plannerId, p.id);
  }

  const scope = new ResourceScope('test_c7_town_kits_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 30);
  scope.dispose();
});

test('all 30 kits enforce Tier 1->2->3 prerequisiteId chains and strict monotonic cost, resource, capacity, defense, and voxel-mass growth', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));
  const byLine = new Map();

  for (const entry of pack.entries) {
    const k = entry.territoryKitMeta;
    assert.ok(k, `Missing territoryKitMeta on ${entry.id}`);
    assert.ok([1, 2, 3].includes(k.tier));
    assert.ok(k.maxTier >= k.tier && k.maxTier <= 3);
    assert.ok(Number.isInteger(k.buildCostGp) && k.buildCostGp > 0);
    assert.ok(Number.isInteger(k.timberUnits) && k.timberUnits >= 0);
    assert.ok(Number.isInteger(k.stoneUnits) && k.stoneUnits >= 0);
    assert.ok(Number.isInteger(k.ironUnits) && k.ironUnits >= 0);
    assert.ok(Number.isInteger(k.residentBeds) && k.residentBeds >= 0);
    assert.ok(Number.isInteger(k.jobSlots) && k.jobSlots >= 1);
    assert.ok(typeof k.jobRoleTag === 'string' && k.jobRoleTag.length > 0);
    assert.ok(Number.isInteger(k.defenseRating) && k.defenseRating > 0);

    if (!byLine.has(k.upgradeLineId)) byLine.set(k.upgradeLineId, []);
    byLine.get(k.upgradeLineId).push(entry);
  }

  assert.equal(byLine.size, 12, 'Expected 12 distinct territory upgrade lines');

  for (const [lineId, lineEntries] of byLine.entries()) {
    lineEntries.sort((a, b) => a.territoryKitMeta.tier - b.territoryKitMeta.tier);
    assert.equal(lineEntries.length, lineEntries[0].territoryKitMeta.maxTier, `Incomplete tiers in ${lineId}`);

    let prevSolidVoxels = 0;
    for (let idx = 0; idx < lineEntries.length; idx += 1) {
      const cur = lineEntries[idx];
      const ck = cur.territoryKitMeta;
      assert.equal(ck.tier, idx + 1);

      const handle = cur.buildVisual({});
      const curSolid = handle.object3D.userData.voxelStats.solidVoxels;
      handle.dispose();

      if (idx === 0) {
        assert.equal(ck.prerequisiteId, null, `${cur.id} tier 1 must have prerequisiteId === null`);
      } else {
        const prev = lineEntries[idx - 1];
        const pk = prev.territoryKitMeta;
        assert.equal(ck.prerequisiteId, prev.id, `${cur.id} prerequisiteId must match ${prev.id}`);
        assert.ok(ck.buildCostGp > pk.buildCostGp, `${cur.id} buildCostGp must exceed ${prev.id}`);
        assert.ok(ck.stoneUnits > pk.stoneUnits, `${cur.id} stoneUnits must exceed ${prev.id}`);
        assert.ok(ck.ironUnits > pk.ironUnits, `${cur.id} ironUnits must exceed ${prev.id}`);
        assert.ok(
          ck.timberUnits + ck.stoneUnits + ck.ironUnits > pk.timberUnits + pk.stoneUnits + pk.ironUnits,
          `${cur.id} total materials must exceed ${prev.id}`
        );
        assert.ok(ck.residentBeds >= pk.residentBeds, `${cur.id} residentBeds must be >= ${prev.id}`);
        assert.ok(ck.jobSlots > pk.jobSlots, `${cur.id} jobSlots must exceed ${prev.id}`);
        assert.ok(
          ck.residentBeds + ck.jobSlots > pk.residentBeds + pk.jobSlots,
          `${cur.id} total capacity must exceed ${prev.id}`
        );
        assert.ok(ck.defenseRating > pk.defenseRating, `${cur.id} defenseRating must exceed ${prev.id}`);
        assert.ok(curSolid > prevSolidVoxels, `${cur.id} 3D solid voxel mass must exceed ${prev.id}`);
      }
      assert.ok(byId.has(cur.id));
      prevSolidVoxels = curSolid;
    }
  }
});

test('all 30 kits satisfy LOD0 4-side relief density (verts >= 2800, x/zPlanes >= 8, yPlanes >= 10, colors >= 12), 0 floating voxels, bounds, and 0-leak dispose()', () => {
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.ok(entry.budget.voxelSizeMeters >= 0.1 && entry.budget.voxelSizeMeters <= 0.12);
    assert.ok(handle.object3D && handle.object3D.isGroup === true);
    assert.ok(handle.object3D.children.length >= 2);

    const stats = handle.object3D.userData.voxelStats;
    assert.equal(stats.hasBakedAO, true);
    assert.equal(stats.prunedFloatingVoxels, 0, `${entry.id} had floating voxels before prune`);
    assert.equal(stats.floatingVoxelsAfterPrune, 0, `${entry.id} has floating voxels`);
    assert.equal(stats.boundsMinY, -2.5);

    const raw = inspectRawReliefMetrics(handle.object3D);
    assert.equal(raw.totalVertices, stats.vertexCount);
    assert.ok(
      raw.totalVertices >= 2800 &&
        raw.totalVertices <= 18000 &&
        raw.totalVertices <= entry.budget.declaredVertices &&
        raw.totalVertices <= cap.maxVertices,
      `${entry.id} vertexCount=${raw.totalVertices} out of [2800, ${entry.budget.declaredVertices}]`
    );
    assert.ok(raw.xDepthPlanes >= 8, `${entry.id} xDepthPlanes=${raw.xDepthPlanes} < 8`);
    assert.ok(raw.zDepthPlanes >= 8, `${entry.id} zDepthPlanes=${raw.zDepthPlanes} < 8`);
    assert.ok(raw.yElevationPlanes >= 10, `${entry.id} yElevationPlanes=${raw.yElevationPlanes} < 10`);
    assert.ok(raw.distinctColors >= 12, `${entry.id} distinctColors=${raw.distinctColors} < 12`);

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
