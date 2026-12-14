/**
 * @file tests/packs/c8/interior_shops_and_guild_rooms.test.js
 * Verification suite for Wave 8 Round C8 Agent 3 / Resculpt Wave R3-05 (`pack_c8_interior_shops_and_guild_rooms`):
 * 8 leasable/enterable specialty shop & guild room shells (`building` / `LeasablePremisesArchetypeBase`)
 * + 20 high-precision placeable interior shop & guild functional furnishings
 * (`furnishing` / `PlaceableInteriorFurnishingBase`) under domain `premises` with V2 VoxelCraftKernel.
 *
 * Run with:
 *   node --test tests/packs/c8/interior_shops_and_guild_rooms.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  FURNISHING_SLOT_TYPES,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  HiredNpcStaffContractBase,
  LeasablePremisesArchetypeBase,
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
  inspectMeshReliefAndColorMetrics,
  pack,
} from '../../../src/content/packs/premises/interior_shops_and_guild_rooms/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/premises/interior_shops_and_guild_rooms'
);

const REQUIRED_8_SHOP_BUILDING_NAMES = Object.freeze([
  '百草药剂铺',
  '重甲试衣坊',
  '阶梯藏书馆',
  '红砖烘焙坊',
  '锦绣裁缝铺',
  '弦鸣乐器行',
  '铁栅汇兑庄',
  '猎人剥制室',
]);

const REQUIRED_20_FURNISHING_NAMES = Object.freeze([
  '药草烘干柜',
  '护甲试穿架',
  '阶梯高书墙',
  '面包砖烤炉',
  '裁缝裁剪台',
  '乐器挂弦架',
  '钱庄铁栅台',
  '兽皮绷晒架',
  '药臼配平桌',
  '试剑木人桩',
  '活字印书台',
  '发酵醒面箱',
  '绸缎卷布架',
  '调音共鸣台',
  '金秤验币桌',
  '标本玻璃柜',
  '公会档案柜',
  '地图沙盘桌',
  '悬赏结算窗',
  '当铺高柜台',
]);

const FORBIDDEN_EXTERNAL_IP_TERMS = Object.freeze([
  'menzoberranzan',
  'githyanki',
  'tu\'narath',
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

function pointInsideAabbStrict(pt, bounds, eps = 0.01) {
  return (
    pt.x > bounds.min.x + eps &&
    pt.x < bounds.max.x - eps &&
    pt.y > bounds.min.y + eps &&
    pt.y < bounds.max.y - eps &&
    pt.z > bounds.min.z + eps &&
    pt.z < bounds.max.z - eps
  );
}

test('1. Contract validation: validateAssetPackDescriptor(pack) passes 100% (0 errors) for 8 shop buildings + 20 interior furnishings', () => {
  assert.equal(pack, defaultPack, 'Named export `pack` and default export must match');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c8_interior_shops_and_guild_rooms');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'premises');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'LeasablePremisesArchetypeBase',
    'PlaceableInteriorFurnishingBase',
  ]);
  assert.equal(pack.entries.length, 28);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  const buildingEntries = pack.entries.filter((e) => e.category === 'building');
  const furnishingEntries = pack.entries.filter((e) => e.category === 'furnishing');
  assert.equal(buildingEntries.length, 8);
  assert.equal(furnishingEntries.length, 20);

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'premises');
    assert.ok(entry.id.startsWith('c8_shop_'), `Entry id "${entry.id}" must start with c8_shop_`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c8_shop_'),
      `iconRecipe.recipeId "${entry.iconRecipe.recipeId}" must start with icon_c8_shop_`
    );
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.assetId, entry.id);
  }
});

test('2. Source hygiene, zero middle-dot (\\u00b7), zero smooth words, and 4-level relative import isolation', () => {
  const jsFiles = collectJsFiles(SUBPACK_DIR);
  assert.ok(jsFiles.length >= 3, 'Expected modular JS files under interior_shops_and_guild_rooms/');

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
    assert.equal(
      source.includes('\u00b7'),
      false,
      `${repoRelPath} must contain zero middle-dot characters (even unspaced)`
    );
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

test('3. Stable i18nKey/i18nLoreKey, 2-6 pure Chinese char naming, 25-60 char grounded lore, exact 8+20 roster, and 100% IP cleanliness', () => {
  const buildingNames = pack.entries
    .filter((e) => e.category === 'building')
    .map((e) => e.name);
  const furnishingNames = pack.entries
    .filter((e) => e.category === 'furnishing')
    .map((e) => e.name);

  assert.deepEqual(buildingNames, REQUIRED_8_SHOP_BUILDING_NAMES);
  assert.deepEqual(furnishingNames, REQUIRED_20_FURNISHING_NAMES);
  assert.equal(new Set(pack.entries.map((e) => e.name)).size, 28);
  assert.equal(new Set(pack.entries.map((e) => e.i18nKey)).size, 28);
  assert.equal(new Set(pack.entries.map((e) => e.i18nLoreKey)).size, 28);

  const hanOnlyRegex = /^[\u4e00-\u9fa5]{2,6}$/;
  const forbiddenAiPhrases = ['被封蜡的', '没有回声的', '被遗忘的', '宿命之', '永恒之', '微体素', '\u5730域多态'];

  for (const entry of pack.entries) {
    assert.equal(
      entry.i18nKey,
      `pack.c8.premises.${entry.id}.name`,
      `Invalid i18nKey on ${entry.id}`
    );
    assert.equal(
      entry.i18nLoreKey,
      `pack.c8.premises.${entry.id}.lore`,
      `Invalid i18nLoreKey on ${entry.id}`
    );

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
      entry.i18nKey,
      entry.i18nLoreKey,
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

test('4. Polymorphic registration, zero raw affinity exposure, interior grid placement compatibility, and PackLoader lifecycle', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c8_interior_shops_and_guild_rooms');
  assert.equal(report.domain, 'premises');
  assert.equal(report.registeredCount, 28);
  assert.equal(report.byBaseClass.LeasablePremisesArchetypeBase, 8);
  assert.equal(report.byBaseClass.PlaceableInteriorFurnishingBase, 20);
  assert.equal(registry.leasablePremisesArchetypes.size, 8);
  assert.equal(registry.interiorFurnishings.size, 20);

  const furnishingInstances = [...registry.interiorFurnishings.values()];
  for (const furnInst of furnishingInstances) {
    assert.ok(furnInst instanceof PlaceableInteriorFurnishingBase);
    assert.equal(FURNISHING_SLOT_TYPES.includes(furnInst.functionalSlotType), true);
    const snap = furnInst.buildVoxelMeshFn();
    assert.equal(snap.craftTier, 'v2_sculpted');
    assert.equal(snap.hasBakedAO, true);
    assert.equal(snap.floatingVoxelCount, 0);
    assert.ok(snap.distinctColorCount >= 9);
  }

  const clerk = new HiredNpcStaffContractBase({
    id: 'test_c8_clerk',
    name: '掌柜埃文',
    staffRole: 'shopkeeper',
    baseDailyWageGp: 8,
  });

  for (const shopInst of registry.leasablePremisesArchetypes.values()) {
    assert.ok(shopInst instanceof LeasablePremisesArchetypeBase);
    for (const aff of [18, 62, 90]) {
      const terms = shopInst.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: aff });
      assert.equal(terms.exposesRawAffinityNumber, false);
      assert.equal('landlordHiddenAffinity' in terms, false);
    }

    // Every single C8 furnishing must fit inside every C8 shop's interiorGridSpec
    for (const furnInst of furnishingInstances) {
      const placementCheck = furnInst.canPlaceInPremisesGrid(
        shopInst.interiorGridSpec,
        1,
        1,
        0,
        new Set()
      );
      assert.equal(
        placementCheck.allowed,
        true,
        `Furnishing ${furnInst.id} rejected in ${shopInst.id}: ${placementCheck.reason}`
      );
    }

    const ops = shopInst.computeOperatingCapacityAndFootfall(
      furnishingInstances.slice(0, 8),
      [clerk],
      { playerOnDuty: true }
    );
    assert.equal(ops.canOperateCommercial, true);
    assert.ok(ops.dailyCustomerFootfall >= 10);
  }

  const rootScope = new ResourceScope('test_c8_interior_shops_loader_scope');
  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c8_interior_shops_and_guild_rooms',
          domain: 'premises',
          modulePath: './premises/interior_shops_and_guild_rooms/index.js',
          enabled: true,
          loader: async () =>
            import(
              '../../../src/content/packs/premises/interior_shops_and_guild_rooms/index.js'
            ),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, resourceScope: rootScope });
  const loaded = await loader.loadPack('pack_c8_interior_shops_and_guild_rooms');
  assert.equal(loaded.entries.length, 28);
  assert.equal(loaded.loaded.instances.length, 28);
  loader.unloadPack('pack_c8_interior_shops_and_guild_rooms');
  assert.equal(loader.isLoaded('pack_c8_interior_shops_and_guild_rooms'), false);
  rootScope.dispose();
});

test('5. V2 3D micro-voxel visual audit across 8x4 shop buildings (0.125m, verts 2800..18000, colors >= 12) and 20x4 furnishings (0.04m, min.y = 0, verts 650..4800, colors >= 9) with 0-leak dispose()', () => {
  for (let idx = 0; idx < pack.entries.length; idx += 1) {
    const entry = pack.entries[idx];
    const cap = ASSET_BUDGETS[entry.category];

    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);

    if (entry.category === 'building') {
      assert.equal(entry.baseClass, 'LeasablePremisesArchetypeBase');
      assert.equal(entry.budget.voxelSizeMeters, 0.125);
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.ok(entry.bounds.min.y <= -2.0);
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6);
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

      const mainPortal = entry.buildingMeta.portals[0];
      assert.ok(mainPortal.width >= 1.6);
      for (const ox of [-0.7, 0, 0.7]) {
        const probe = { x: ox, y: 1.0, z: mainPortal.center.z - 0.25 };
        for (const col of entry.colliders) {
          assert.equal(
            pointInsideAabbStrict(probe, col.bounds),
            false,
            `${entry.id} doorway obstructed by collider ${col.id}`
          );
        }
      }
    } else {
      assert.equal(entry.category, 'furnishing');
      assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
      assert.equal(entry.budget.voxelSizeMeters, 0.04);
      assert.equal(entry.bounds.min.y, 0);
      assert.ok(entry.furnishingMeta);
      assert.equal(FURNISHING_SLOT_TYPES.includes(entry.furnishingMeta.functionalSlotType), true);
      assert.ok(entry.furnishingMeta.footprintW >= 1);
      assert.ok(entry.furnishingMeta.footprintD >= 1);
      assert.ok(entry.furnishingMeta.heightM > 0);
      assert.ok(
        Array.isArray(entry.furnishingMeta.interactionSockets) &&
          entry.furnishingMeta.interactionSockets.length >= 1
      );
      assert.ok(entry.interactionSockets.length >= 1);
    }

    for (const state of PROSPERITY_STATE_ORDER) {
      const scope = new ResourceScope(`scope_${entry.id}_${state}`);
      const handle = entry.buildVisual({
        scope,
        prosperityState: state,
        variantSeed: 800 + idx,
      });

      assert.equal(handle.assetId, entry.id);
      assert.equal(handle.craftTier, 'v2_sculpted');
      assert.ok(handle.object3D && handle.object3D.isGroup === true);
      assert.equal(handle.object3D.userData.craftTier, 'v2_sculpted');
      assert.equal(handle.object3D.userData.hasBakedAO, true);

      const va = handle.object3D.userData.voxelAudit;
      const relief = inspectMeshReliefAndColorMetrics(handle.object3D);
      assert.equal(va.floatingVoxelCount, 0, `${entry.id} (${state}) must have 0 floating voxels`);
      assert.equal(va.zeroFloatingVoxelsVerified, true);
      assert.equal(relief.vertexCount, va.vertexCount);

      assert.ok(
        va.mergedPrimitiveCount <= entry.budget.declaredPrimitives &&
          va.mergedPrimitiveCount <= cap.maxPrimitives,
        `${entry.id} (${state}) primitives ${va.mergedPrimitiveCount} exceeded ${entry.budget.declaredPrimitives}/${cap.maxPrimitives}`
      );
      assert.ok(
        va.vertexCount <= entry.budget.declaredVertices &&
          va.vertexCount <= cap.maxVertices,
        `${entry.id} (${state}) vertexCount ${va.vertexCount} exceeded ${entry.budget.declaredVertices}/${cap.maxVertices}`
      );
      assert.ok(
        va.drawCallCount <= entry.budget.declaredDrawCalls &&
          va.drawCallCount <= cap.maxDrawCalls
      );

      let minMeshY = Infinity;
      for (const child of handle.object3D.children) {
        const bb = child.geometry.boundingBox;
        if (bb.min.y < minMeshY) minMeshY = bb.min.y;
        assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4, `${entry.id} bb.min.x ${bb.min.x} < ${entry.bounds.min.x}`);
        assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4, `${entry.id} bb.max.x ${bb.max.x} > ${entry.bounds.max.x}`);
        assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4, `${entry.id} bb.min.y ${bb.min.y} < ${entry.bounds.min.y}`);
        assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4, `${entry.id} bb.max.y ${bb.max.y} > ${entry.bounds.max.y}`);
        assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4, `${entry.id} bb.min.z ${bb.min.z} < ${entry.bounds.min.z}`);
        assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4, `${entry.id} bb.max.z ${bb.max.z} > ${entry.bounds.max.z}`);
      }

      if (entry.category === 'building') {
        assert.equal(handle.object3D.children.length, 5);
        assert.ok(va.vertexCount >= 2800 && va.vertexCount <= 18000);
        assert.ok(relief.xDepthPlanes >= 8);
        assert.ok(relief.zDepthPlanes >= 8);
        assert.ok(relief.yElevationPlanes >= 10);
        assert.ok(
          relief.posXPlanes >= 4 &&
            relief.negXPlanes >= 4 &&
            relief.posZPlanes >= 4 &&
            relief.negZPlanes >= 4
        );
        assert.ok(
          relief.distinctColors >= 12,
          `${entry.id} (${state}) building distinctColors=${relief.distinctColors} must be >= 12`
        );
        assert.ok(minMeshY <= -2.0 + 1e-4);

        const roofMesh = handle.object3D.userData.roofMesh;
        assert.ok(roofMesh && roofMesh.visible === true);
        handle.object3D.userData.setRoofCutaway(true);
        assert.equal(roofMesh.visible, false);
        handle.object3D.userData.setRoofCutaway(false);
        assert.equal(roofMesh.visible, true);
      } else {
        assert.equal(handle.object3D.children.length, 2);
        assert.ok(va.vertexCount >= 650 && va.vertexCount <= 4800, `${entry.id} verts ${va.vertexCount} out of [650, 4800]`);
        assert.ok(
          relief.distinctColors >= 9,
          `${entry.id} (${state}) furnishing distinctColors=${relief.distinctColors} must be >= 9`
        );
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
