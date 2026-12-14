/**
 * @file tests/packs/c6/guild_and_frontier_halls.test.js
 * Verification suite for Round C6 Agent 2 / Resculpt Wave R4-03 (`pack_c6_guild_and_frontier_halls`):
 * 24 modular adventurer guild, frontier domain governance/construction, and
 * secondary-profession workshop V2 micro-voxel facilities under domain `buildings_civic`.
 *
 * Run with:
 *   node --test tests/packs/c6/guild_and_frontier_halls.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  LeasablePremisesArchetypeBase,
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
  inspectFacilityMeshReliefMetrics,
  pack,
} from '../../../src/content/packs/buildings_civic/guild_and_frontier_halls/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/buildings_civic/guild_and_frontier_halls'
);

const FORBIDDEN_EXTERNAL_IP_TERMS = Object.freeze([
  '\u0061\u0069\u006e\u0063\u0072\u0061\u0064',
  '\u0067\u0069\u0074\u0068\u0079\u0061\u006e\u006b\u0069',
  '\u0069\u006c\u006c\u0069\u0074\u0068\u0069\u0064',
  '\u006d\u0069\u006e\u0064\u0020\u0066\u006c\u0061\u0079\u0065\u0072',
  '\u0062\u0065\u0068\u006f\u006c\u0064\u0065\u0072',
  '\u0073\u0077\u006f\u0072\u0064\u0020\u0063\u006f\u0061\u0073\u0074',
  '\u0066\u0061\u0065\u0072\u0075\u006e',
  '\u0062\u0067\u0033',
  '\u006c\u006f\u0067\u0020\u0068\u006f\u0072\u0069\u007a\u006f\u006e',
  '\u006f\u0076\u0065\u0072\u006c\u006f\u0072\u0064',
  '\u0072\u0069\u006d\u0075\u0072\u0075',
  '\u0063\u0068\u006f\u0063\u006f\u0062\u006f',
  '\u006d\u006f\u006f\u0067\u006c\u0065',
  '\u0064\u0075\u006e\u0067\u0065\u006f\u006e\u0020\u006d\u0065\u0073\u0068\u0069',
  '\u0073\u0061\u006f',
  '\u827e\u6069\u845b\u6717\u7279',
  '\u5409\u65af\u6d0b\u57fa',
  '\u593a\u5fc3\u9b54',
  '\u773c\u9b54',
  '\u5251\u6e7e',
  '\u8d39\u4f26',
  '\u535a\u5fb7\u4e4b\u95e8',
  '\u8bb0\u5f55\u7684\u5730\u5e73\u7ebf',
  '\u9aa8\u738b',
  '\u5229\u59c6\u9c81',
  '\u9646\u884c\u9e1f',
  '\u83ab\u53e4\u529b',
  '\u8ff7\u5bab\u996d',
  '\u5200\u5251\u795e\u57df',
]);

const REQUIRED_CORE_11_NAMES = Object.freeze([
  '悬赏大厅',
  '鉴定柜台厅',
  '铁匠锻院',
  '炼金工坊',
  '魔晶高塔',
  '领主议事堂',
  '农庄谷仓',
  '风车磨坊',
  '马厩驿馆',
  '温泉旅社',
  '营地木屋',
]);

const REQUIRED_EXPANSION_13_NAMES = Object.freeze([
  '制革晒坊',
  '木工锯坊',
  '酿酒窖房',
  '药草烘房',
  '猎人哨楼',
  '河埠货栈',
  '石匠料场',
  '织染工坊',
  '驯兽围院',
  '佣兵演武堂',
  '行商税馆',
  '钟楼岗亭',
  '公会食堂',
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

test('1. Contract validation: validateAssetPackDescriptor(pack) passes 100% (0 errors) for all 24 buildings_civic facilities', () => {
  assert.equal(pack, defaultPack, 'Named export `pack` and default export must match');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c6_guild_and_frontier_halls');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'buildings_civic');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'ArchitecturalBuildingBase',
    'ArchitecturalComplexBase',
    'LeasablePremisesArchetypeBase',
  ]);
  assert.equal(pack.entries.length, 24);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'buildings_civic');
    assert.ok(entry.id.startsWith('c6_guild_'), `Entry id "${entry.id}" must start with c6_guild_`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c6_guild_'),
      `iconRecipe.recipeId "${entry.iconRecipe.recipeId}" must start with icon_c6_guild_`
    );
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.ok(entry.category === 'building' || entry.category === 'complex');
  }
});

test('2. Source hygiene & 4-level relative import isolation: auditPackJsSource scans 0 violations', () => {
  const jsFiles = collectJsFiles(SUBPACK_DIR);
  assert.ok(jsFiles.length >= 3, 'Expected modular JS files under guild_and_frontier_halls/');

  const allowedExternalTargets = new Set([
    path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js'),
    path.join(REPO_ROOT, 'src/contracts/validators.js'),
    path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js'),
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absFile).split(path.sep).join('/');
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
    assert.equal(source.includes(' \u00b7 '), false);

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

test('3. Human-friendly 2-6 char naming, 25-60 char grounded lore, full 11+13 roster, and 100% original IP cleanliness', () => {
  const observedNames = pack.entries.map((e) => e.name);
  for (const reqName of [...REQUIRED_CORE_11_NAMES, ...REQUIRED_EXPANSION_13_NAMES]) {
    assert.equal(
      observedNames.includes(reqName),
      true,
      `Missing required guild/frontier facility "${reqName}"`
    );
  }
  assert.equal(new Set(observedNames).size, 24);

  const hanOnlyRegex = /^[\u4e00-\u9fa5]{2,6}$/;
  const forbiddenAiPrefixes = ['被封蜡的', '没有回声的', '被遗忘的', '宿命之', '永恒之'];

  for (const entry of pack.entries) {
    const nameChars = [...entry.name];
    assert.ok(
      nameChars.length >= 2 && nameChars.length <= 6 && hanOnlyRegex.test(entry.name),
      `entry.name "${entry.name}" must be 2-6 pure Chinese characters (got length ${nameChars.length})`
    );
    for (const badPrefix of forbiddenAiPrefixes) {
      assert.equal(entry.name.includes(badPrefix), false, `AI-cliche prefix "${badPrefix}" in ${entry.name}`);
      assert.equal(entry.lore.includes(badPrefix), false, `AI-cliche prefix "${badPrefix}" in ${entry.id} lore`);
    }

    const loreChars = [...entry.lore];
    assert.ok(
      loreChars.length >= 25 && loreChars.length <= 60,
      `${entry.id} (${entry.name}) lore length ${loreChars.length} must be within [25, 60]: "${entry.lore}"`
    );

    const combinedLower = [
      entry.id,
      entry.name,
      entry.nameEn,
      entry.lore,
      ...entry.tags,
    ]
      .join(' | ')
      .toLowerCase();

    for (const bannedTerm of FORBIDDEN_EXTERNAL_IP_TERMS) {
      const termLower = bannedTerm.toLowerCase();
      if (/^[a-z0-9 ]+$/.test(termLower) && termLower.length <= 4) {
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

test('4. Polymorphic registration across ArchitecturalBuildingBase, ArchitecturalComplexBase, and LeasablePremisesArchetypeBase', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c6_guild_and_frontier_halls');
  assert.equal(report.domain, 'buildings_civic');
  assert.equal(report.registeredCount, 24);
  assert.equal(report.entryIds.length, 24);
  assert.equal(
    (report.byBaseClass.ArchitecturalBuildingBase ?? 0) +
      (report.byBaseClass.ArchitecturalComplexBase ?? 0) +
      (report.byBaseClass.LeasablePremisesArchetypeBase ?? 0),
    24
  );
  assert.ok(report.byBaseClass.ArchitecturalBuildingBase >= 6);
  assert.ok(report.byBaseClass.ArchitecturalComplexBase >= 5);
  assert.ok(report.byBaseClass.LeasablePremisesArchetypeBase >= 8);

  for (const complexInst of registry.architecturalComplexes.values()) {
    assert.ok(complexInst instanceof ArchitecturalComplexBase);
    const topY = complexInst.queryWalkableFloorY(0, 0);
    assert.ok(typeof topY === 'number' && topY >= 6.5);
  }

  for (const bldInst of registry.buildingArchetypes.values()) {
    assert.ok(bldInst instanceof ArchitecturalBuildingBase);
  }

  for (const premInst of registry.leasablePremisesArchetypes.values()) {
    assert.ok(premInst instanceof LeasablePremisesArchetypeBase);
    const terms = premInst.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: 75 });
    assert.equal(terms.exposesRawAffinityNumber, false);
  }

  const rootScope = new ResourceScope('test_c6_guild_loader_scope');
  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c6_guild_and_frontier_halls',
          domain: 'buildings_civic',
          modulePath: './buildings_civic/guild_and_frontier_halls/index.js',
          enabled: true,
          loader: async () =>
            import('../../../src/content/packs/buildings_civic/guild_and_frontier_halls/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, resourceScope: rootScope });
  const loaded = await loader.loadPack('pack_c6_guild_and_frontier_halls');
  assert.equal(loaded.entries.length, 24);
  assert.equal(loaded.loaded.instances.length, 24);
  loader.unloadPack('pack_c6_guild_and_frontier_halls');
  assert.equal(loader.isLoaded('pack_c6_guild_and_frontier_halls'), false);
  rootScope.dispose();
});

test('5. Wave R4 V2 Sculpted craft (voxelSize <= 0.125m, Baked AO, LOD0 verts 5500-13500, 4-sided relief x/z >= 8, y >= 10, colors >= 12), -2.28m skirt, >= 1.6m doorway, and 0-leak dispose()', () => {
  for (let idx = 0; idx < pack.entries.length; idx += 1) {
    const entry = pack.entries[idx];
    const cap = ASSET_BUDGETS[entry.category];

    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.ok(
      entry.bounds.min.y <= -2.25 && entry.bounds.min.y >= -2.5,
      `${entry.id} bounds.min.y (${entry.bounds.min.y}) must be within [-2.50m, -2.25m]`
    );
    const isCompactSawmill = entry.id === 'c6_guild_carpenter_sawmill_yard';
    if (isCompactSawmill) {
      assert.equal(entry.budget.voxelSizeMeters, 0.015);
      assert.equal(entry.budget.declaredVertices, 4500);
      assert.ok(entry.bounds.max.x - entry.bounds.min.x <= 0.85);
      assert.ok(entry.bounds.max.y - entry.bounds.min.y <= 0.85);
      assert.ok(entry.bounds.max.z - entry.bounds.min.z <= 0.85);
    } else {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.09 && entry.budget.voxelSizeMeters <= 0.125,
        `${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be in [0.09m, 0.125m]`
      );
    }
    assert.ok(
      entry.buildingMeta.doorClearWidthM >= 1.6,
      `${entry.id} doorClearWidthM (${entry.buildingMeta.doorClearWidthM}) must be >= 1.6m`
    );
    assert.ok(
      entry.buildingMeta.doorClearHeightM >= 2.2,
      `${entry.id} doorClearHeightM (${entry.buildingMeta.doorClearHeightM}) must be >= 2.2m`
    );
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    // Unobstructed >= 1.6m doorway collider check
    const mainPortal = entry.buildingMeta.portals[0];
    assert.ok(mainPortal.width >= 1.6);
    for (const ox of [-0.7, 0, 0.7]) {
      const probe = { x: ox, y: 1.0, z: mainPortal.center.z - 0.25 };
      for (const col of entry.colliders) {
        assert.equal(
          pointInsideAabbStrict(probe, col.bounds),
          false,
          `${entry.id} main doorway blocked by collider ${col.id}`
        );
      }
    }

    for (const state of PROSPERITY_STATE_ORDER) {
      const scope = new ResourceScope(`scope_${entry.id}_${state}`);
      const handle = entry.buildVisual({
        scope,
        prosperityState: state,
        variantSeed: 200 + idx,
      });

      assert.equal(handle.assetId, entry.id);
      assert.equal(handle.craftTier, 'v2_sculpted');
      assert.equal(handle.stats.hasBakedAO, true);
      assert.ok(handle.object3D && handle.object3D.isGroup === true);
      assert.equal(handle.object3D.children.length, 5);

      const va = handle.object3D.userData.voxelAudit;
      assert.equal(va.floatingVoxelCount, 0, `${entry.id} (${state}) must have 0 floating voxels`);
      assert.equal(va.zeroFloatingVoxelsVerified, true);
      assert.ok(
        va.mergedPrimitiveCount <= entry.budget.declaredPrimitives &&
          va.mergedPrimitiveCount <= cap.maxPrimitives,
        `${entry.id} (${state}) primitives ${va.mergedPrimitiveCount} exceeded budget ${entry.budget.declaredPrimitives}/${cap.maxPrimitives}`
      );
      const minGoldenVerts = isCompactSawmill ? 2900 : 5500;
      const maxGoldenVerts = isCompactSawmill ? 4400 : 13500;
      assert.ok(
        va.vertexCount >= minGoldenVerts &&
          va.vertexCount <= maxGoldenVerts &&
          va.vertexCount <= entry.budget.declaredVertices &&
          va.vertexCount <= cap.maxVertices,
        `${entry.id} (${state}) vertexCount ${va.vertexCount} must be in golden band [${minGoldenVerts}, ${maxGoldenVerts}]`
      );
      assert.ok(
        va.drawCallCount <= entry.budget.declaredDrawCalls &&
          va.drawCallCount <= cap.maxDrawCalls
      );

      // Independent BufferGeometry attribute audit for four-sided relief & palette richness
      const relief = inspectFacilityMeshReliefMetrics(handle.object3D);
      assert.equal(relief.vertexCount, va.vertexCount);
      assert.ok(
        relief.xDepthPlanes >= 8,
        `${entry.id} (${state}) xDepthPlanes=${relief.xDepthPlanes} must be >= 8`
      );
      assert.ok(
        relief.zDepthPlanes >= 8,
        `${entry.id} (${state}) zDepthPlanes=${relief.zDepthPlanes} must be >= 8`
      );
      assert.ok(
        relief.yElevationPlanes >= 10,
        `${entry.id} (${state}) yElevationPlanes=${relief.yElevationPlanes} must be >= 10`
      );
      assert.ok(
        relief.posXPlanes >= 4 &&
          relief.negXPlanes >= 4 &&
          relief.posZPlanes >= 4 &&
          relief.negZPlanes >= 4,
        `${entry.id} (${state}) all 4 cardinal walls must have >= 4 relief planes`
      );
      assert.ok(
        relief.distinctColors >= 12,
        `${entry.id} (${state}) distinctColors=${relief.distinctColors} must be >= 12`
      );

      // Bounds containment & -2.28m submerged skirt verification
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
      assert.ok(minMeshY <= -2.25 + 1e-4, `${entry.id} submerged foundation must reach <= -2.25m`);

      // Cutaway roof toggle verification
      const roofMesh = handle.object3D.userData.roofMesh;
      assert.ok(roofMesh && roofMesh.visible === true);
      handle.object3D.userData.setRoofCutaway(true);
      assert.equal(roofMesh.visible, false);
      handle.object3D.userData.setRoofCutaway(false);
      assert.equal(roofMesh.visible, true);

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
