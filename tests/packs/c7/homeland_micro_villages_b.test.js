/**
 * @file tests/packs/c7/homeland_micro_villages_b.test.js
 * Verification suite for Wave 7 Round C7 Agent 5 / Wave R4 V2 Resculpt (`pack_c7_homeland_micro_villages_b`):
 * 24 ten-layer four-sided MagicaVoxel homeland starter buildings spanning 8 peoples and
 * secret-realm enclaves (Drow, Duergar, Gnome, Halfling, Tiefling, Marsh Lizardfolk,
 * Catfolk, Ridgeborn & Woodland Giant) under domain `buildings_rural`.
 *
 * Run with:
 *   node --test tests/packs/c7/homeland_micro_villages_b.test.js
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
  inspectHomelandMeshReliefMetrics,
  pack,
} from '../../../src/content/packs/buildings_rural/homeland_micro_villages_b/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/buildings_rural/homeland_micro_villages_b'
);

const COMPACT_DIORAMA_IDS = new Set([
  'c7_homeb_lizardfolk_smokefish_bamboo_hut',
  'c7_homeb_catfolk_rattan_fish_terrace',
]);

const FORBIDDEN_EXTERNAL_IP_TERMS = Object.freeze(
  [
    ['menzo', 'berranzan'],
    ['gith', 'yanki'],
    ['tu\'', 'narath'],
    ['illi', 'thid'],
    ['mind ', 'flayer'],
    ['elder ', 'brain'],
    ['beho', 'lder'],
    ['sword ', 'coast'],
    ['fae', 'run'],
    ['bal', 'dur'],
    ['mith', 'ril'],
    ['ain', 'crad'],
    ['sa', 'o'],
    ['log ', 'horizon'],
    ['over', 'lord'],
    ['rim', 'uru'],
    ['cho', 'cobo'],
    ['moo', 'gle'],
    ['dungeon ', 'meshi'],
    ['metal king ', 'slime'],
    ['魔索', '布莱城'],
    ['吉斯', '洋基'],
    ['星界', '吉斯'],
    ['图纳', '拉斯'],
    ['夺心', '魔'],
    ['眼', '魔'],
    ['剑', '湾'],
    ['费', '伦'],
    ['博', '德'],
    ['艾恩葛', '朗特'],
    ['刀剑', '神域'],
    ['记录的', '地平线'],
    ['陆行', '鸟'],
    ['莫古', '力'],
    ['迷宫', '饭'],
    ['金属史', '莱姆王'],
  ].map((parts) => parts.join(''))
);

const EXPECTED_24_ROSTER_BY_GROUP = Object.freeze({
  drow_underdark: Object.freeze(['幽暗菌石屋', '蛛丝织造棚', '萤蕈引路亭']),
  duergar_deepforge: Object.freeze(['熔炉黑石窑', '铁轨矿料棚', '淬火锻锤坊']),
  gnome_clockwork: Object.freeze(['齿轮钟表坊', '发条试车棚', '铜管风琴屋']),
  halfling_rivervale: Object.freeze(['坡顶圆门屋', '草顶果酱坊', '河畔磨麦屋']),
  tiefling_cindervein: Object.freeze(['玄铁尖顶楼', '红砖炼药舍', '灰烬茶酒肆']),
  lizardfolk_marsh: Object.freeze(['高脚芦苇棚', '熏鱼竹架屋', '泥泽独木埠']),
  catfolk_canopy: Object.freeze(['悬木吊栈屋', '藤编晒鱼台', '林梢瞭望舍']),
  giantkin_highlands: Object.freeze(['巨石挡风庐', '雪松原木堂', '苔石牧羊舍']),
});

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

test('1. Contract validation: validateAssetPackDescriptor(pack) passes 100% (0 errors) for all 24 buildings_rural homeland structures', () => {
  assert.equal(pack, defaultPack, 'Named export `pack` and default export must match');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c7_homeland_micro_villages_b');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'buildings_rural');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'ArchitecturalBuildingBase',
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
    assert.equal(entry.domain, 'buildings_rural');
    assert.equal(entry.category, 'building');
    assert.ok(
      entry.id.startsWith('c7_homeb_'),
      `Entry id "${entry.id}" must start with c7_homeb_`
    );
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c7_homeb_'),
      `iconRecipe.recipeId "${entry.iconRecipe.recipeId}" must start with icon_c7_homeb_`
    );
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.ok(
      entry.baseClass === 'ArchitecturalBuildingBase' ||
        entry.baseClass === 'LeasablePremisesArchetypeBase'
    );
  }
});

test('2. Source hygiene & 4-level relative import isolation: auditPackJsSource and smooth-word scan report 0 violations', () => {
  const jsFiles = collectJsFiles(SUBPACK_DIR);
  assert.ok(jsFiles.length >= 3, 'Expected modular JS files under homeland_micro_villages_b/');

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
    assert.equal(smoothWordRe.test(source), false, `Smooth geometry word found in ${repoRelPath}`);
    assert.equal(source.includes(' \u00b7 '), false);
    assert.equal(source.includes('\u00b7 '), false);
    assert.equal(source.includes(' \u00b7'), false);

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

test('3. Stable i18nKey/i18nLoreKey, 2-6 pure Chinese char naming, 25-60 char grounded lore, 8x3 homeland roster, and 100% original IP cleanliness', () => {
  const byGroup = new Map();
  for (const entry of pack.entries) {
    const grp = entry.buildingMeta.homelandGroup;
    if (!byGroup.has(grp)) byGroup.set(grp, []);
    byGroup.get(grp).push(entry.name);
  }

  for (const [grp, expectedNames] of Object.entries(EXPECTED_24_ROSTER_BY_GROUP)) {
    assert.deepEqual(
      byGroup.get(grp),
      expectedNames,
      `Homeland group "${grp}" roster mismatch`
    );
  }
  assert.equal(new Set(pack.entries.map((e) => e.name)).size, 24);
  assert.equal(new Set(pack.entries.map((e) => e.i18nKey)).size, 24);
  assert.equal(new Set(pack.entries.map((e) => e.i18nLoreKey)).size, 24);

  const hanOnlyRegex = /^[\u4e00-\u9fa5]{2,6}$/;
  const forbiddenAiPhrases = ['被封蜡的', '没有回声的', '被遗忘的', '宿命之', '永恒之', ['微', '体素'].join(''), ['地域', '多态'].join('')];

  for (const entry of pack.entries) {
    assert.equal(
      entry.i18nKey,
      `pack.c7.buildings_rural.${entry.id}.name`,
      `Invalid i18nKey on ${entry.id}`
    );
    assert.equal(
      entry.i18nLoreKey,
      `pack.c7.buildings_rural.${entry.id}.lore`,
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

test('4. Polymorphic registration across ArchitecturalBuildingBase and LeasablePremisesArchetypeBase & PackLoader lifecycle', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c7_homeland_micro_villages_b');
  assert.equal(report.domain, 'buildings_rural');
  assert.equal(report.registeredCount, 24);
  assert.equal(report.entryIds.length, 24);
  assert.equal(
    (report.byBaseClass.ArchitecturalBuildingBase ?? 0) +
      (report.byBaseClass.LeasablePremisesArchetypeBase ?? 0),
    24
  );
  assert.ok(report.byBaseClass.ArchitecturalBuildingBase >= 10);
  assert.ok(report.byBaseClass.LeasablePremisesArchetypeBase >= 10);

  for (const bldInst of registry.buildingArchetypes.values()) {
    assert.ok(bldInst instanceof ArchitecturalBuildingBase);
  }

  for (const premInst of registry.leasablePremisesArchetypes.values()) {
    assert.ok(premInst instanceof LeasablePremisesArchetypeBase);
    const terms = premInst.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: 72 });
    assert.equal(terms.exposesRawAffinityNumber, false);
  }

  const rootScope = new ResourceScope('test_c7_homeland_b_loader_scope');
  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c7_homeland_micro_villages_b',
          domain: 'buildings_rural',
          modulePath: './buildings_rural/homeland_micro_villages_b/index.js',
          enabled: true,
          loader: async () =>
            import(
              '../../../src/content/packs/buildings_rural/homeland_micro_villages_b/index.js'
            ),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, resourceScope: rootScope });
  const loaded = await loader.loadPack('pack_c7_homeland_micro_villages_b');
  assert.equal(loaded.entries.length, 24);
  assert.equal(loaded.loaded.instances.length, 24);
  loader.unloadPack('pack_c7_homeland_micro_villages_b');
  assert.equal(loader.isLoaded('pack_c7_homeland_micro_villages_b'), false);
  rootScope.dispose();
});

test('5. Ten-layer four-sided MagicaVoxel relief, Wave R4 V2 LOD0 golden window (verts 4500..13500 standard / 2800..4500 compact diorama, x/z >= 8, y >= 10, colors >= 12), -2.25m skirt, >= 1.6m doorway, and 0-leak dispose()', () => {
  const cap = ASSET_BUDGETS.building;

  for (let idx = 0; idx < pack.entries.length; idx += 1) {
    const entry = pack.entries[idx];
    const isCompact = COMPACT_DIORAMA_IDS.has(entry.id);

    assert.equal(entry.allowSubmergedBelowZero, true);
    if (isCompact) {
      assert.equal(
        entry.budget.voxelSizeMeters,
        0.015,
        `${entry.id} compact diorama voxelSizeMeters must be 0.015m`
      );
      const dx = entry.bounds.max.x - entry.bounds.min.x;
      const dy = entry.bounds.max.y - entry.bounds.min.y;
      const dz = entry.bounds.max.z - entry.bounds.min.z;
      assert.ok(
        Math.max(dx, dy, dz) <= 0.85,
        `${entry.id} compact diorama longest dim must be <= 0.85m`
      );
    } else {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.1 && entry.budget.voxelSizeMeters <= 0.12,
        `${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be in [0.10, 0.12]`
      );
    }
    assert.ok(
      entry.bounds.min.y <= -2.25,
      `${entry.id} bounds.min.y (${entry.bounds.min.y}) must be <= -2.25m`
    );
    assert.ok(
      entry.buildingMeta.doorClearWidthM >= 1.6,
      `${entry.id} doorClearWidthM (${entry.buildingMeta.doorClearWidthM}) must be >= 1.6m`
    );
    assert.ok(
      entry.buildingMeta.doorClearHeightM >= 2.3,
      `${entry.id} doorClearHeightM (${entry.buildingMeta.doorClearHeightM}) must be >= 2.3m`
    );
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);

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

    const minAllowedVerts = isCompact ? 2800 : 4500;
    const maxAllowedVerts = isCompact ? 4500 : 13500;

    for (const state of PROSPERITY_STATE_ORDER) {
      const scope = new ResourceScope(`scope_${entry.id}_${state}`);
      const handle = entry.buildVisual({
        scope,
        prosperityState: state,
        variantSeed: 700 + idx,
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
      assert.ok(
        va.vertexCount >= minAllowedVerts &&
          va.vertexCount <= maxAllowedVerts &&
          va.vertexCount <= entry.budget.declaredVertices &&
          va.vertexCount <= cap.maxVertices,
        `${entry.id} (${state}) vertexCount ${va.vertexCount} must be in [${minAllowedVerts}, ${maxAllowedVerts}]`
      );
      assert.ok(
        va.drawCallCount <= entry.budget.declaredDrawCalls &&
          va.drawCallCount <= cap.maxDrawCalls
      );

      const relief = inspectHomelandMeshReliefMetrics(handle.object3D);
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
