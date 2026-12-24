/**
 * @file tests/packs/c10/ambient_wildlife_and_critters.test.js
 * Contract, discoveryMeta validation, source-hygiene, strict copy/IP zero-warning,
 * stable i18nKey/i18nLoreKey, plain natural fauna naming, >=10 distinct exposed colors,
 * y=0 grounded 6-BFS zero-floating micro-voxel sculptures (including grounded botanical/pebble
 * swarm & shoal clusters), and ResourceScope disposal suite for Wave 8 Round C10 Subagent 9
 * (pack_c10_ambient_wildlife_and_critters).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  ALPINE_ARID_NOCTURNAL_WILDLIFE_ENTRIES,
  FOREST_MEADOW_WILDLIFE_ENTRIES,
  PACK_ID,
  PLAZA_COAST_WETLAND_WILDLIFE_ENTRIES,
  pack,
} from '../../../src/content/packs/fauna/ambient_wildlife_and_critters/index.js';
import {
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  NaturalFaunaSizeTierArchetypeBase,
  WorldContentRegistry,
  validatePlainNaturalFaunaName,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/fauna/ambient_wildlife_and_critters'
);

const EXPECTED_9_FOREST_MEADOW_NAMES = [
  '红尾大松鼠',
  '灌丛灰野兔',
  '草甸小刺猬',
  '黑纹花狸猫',
  '阔叶林野猪',
  '黄腹小鼬鼠',
  '树洞啄木鸟',
  '林地花斑雉',
  '草坡小土拨鼠',
];

const EXPECTED_11_PLAZA_COAST_WETLAND_NAMES = [
  '广场白鸽群',
  '礁岸白海鸥',
  '红螯招潮蟹',
  '浅滩白鹭鸟',
  '芦苇绿野鸭',
  '溪水红锦鲤',
  '荷塘青蛙群',
  '屋檐家燕群',
  '田埂麻雀群',
  '海滩沙蟹群',
  '河湾大白鹅',
];

const EXPECTED_11_ALPINE_ARID_NOCTURNAL_NAMES = [
  '林夜萤火虫群',
  '花丛彩蝶群',
  '高山弯角岩羊',
  '冻原白雪鸮',
  '沙丘耳廓小狐',
  '红岩晒阳岩蜥',
  '雪地白雷鸟',
  '溪涧小河狸',
  '山崖灰岩鸽',
  '戈壁长腿跳鼠',
  '夜林棕长耳蝠',
];

const FORBIDDEN_SMOOTH_WORD_REGEX =
  /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

const FORBIDDEN_DISCOVERY_CORE_FIELDS = [
  'dropRate',
  'combatDamageBonus',
  'provenanceStamp',
  'guaranteedDrop',
  'statMultiplier',
];

test('pack_c10_ambient_wildlife_and_critters (31 entries) passes validateAssetPackDescriptor, validatePlainNaturalFaunaName, and validateAssetDiscoveryMeta 100%', () => {
  assert.equal(defaultPack, pack);
  assert.equal(PACK_ID, 'pack_c10_ambient_wildlife_and_critters');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c10_ambient_wildlife_and_critters');
  assert.equal(pack.domain, 'fauna');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['NaturalFaunaSizeTierArchetypeBase']);

  assert.equal(pack.entries.length, 31);
  assert.equal(FOREST_MEADOW_WILDLIFE_ENTRIES.length, 9);
  assert.equal(PLAZA_COAST_WETLAND_WILDLIFE_ENTRIES.length, 11);
  assert.equal(ALPINE_ARID_NOCTURNAL_WILDLIFE_ENTRIES.length, 11);

  assert.deepEqual(
    FOREST_MEADOW_WILDLIFE_ENTRIES.map((e) => e.name),
    EXPECTED_9_FOREST_MEADOW_NAMES
  );
  assert.deepEqual(
    PLAZA_COAST_WETLAND_WILDLIFE_ENTRIES.map((e) => e.name),
    EXPECTED_11_PLAZA_COAST_WETLAND_NAMES
  );
  assert.deepEqual(
    ALPINE_ARID_NOCTURNAL_WILDLIFE_ENTRIES.map((e) => e.name),
    EXPECTED_11_ALPINE_ARID_NOCTURNAL_NAMES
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
    assert.equal(entry.domain, 'fauna');
    assert.equal(entry.category, 'fauna');
    assert.equal(entry.baseClass, 'NaturalFaunaSizeTierArchetypeBase');
    assert.ok(entry.id.startsWith('c10_amb_'), `${entry.id} must start with c10_amb_`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c10_amb_'),
      `${entry.iconRecipe.recipeId} must start with icon_c10_amb_`
    );
    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenIcons.has(entry.iconRecipe.recipeId), false);
    seenIds.add(entry.id);
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.equal(entry.i18nKey, `pack.c10.fauna.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c10.fauna.${entry.id}.lore`);
    assert.ok(hanzi2To6.test(entry.name), `${entry.id}: "${entry.name}" must be 2-6 pure Hanzi`);

    const plainCheck = validatePlainNaturalFaunaName(entry.name);
    assert.equal(plainCheck.valid, true, `${entry.id}: ${plainCheck.reason}`);
    assert.equal(entry.creatureMeta.plainNamingVerified, true);

    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: lore length ${entry.lore.length} must be in [25, 60]`
    );
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    // discoveryMeta gate
    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object');
    const dmReport = validateAssetDiscoveryMeta(dm, `entry(${entry.id}).discoveryMeta`);
    assert.equal(
      dmReport.ok,
      true,
      `Expected valid discoveryMeta on ${entry.id}, got ${JSON.stringify(dmReport.errors)}`
    );
    assert.equal(dm.schemaVersion, 1);
    assert.ok([0, 1, 2].includes(dm.rarityTier));
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, true);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
    assert.ok(Array.isArray(dm.biomeTags) && dm.biomeTags.length >= 1);
    assert.ok(Array.isArray(dm.climateTags) && dm.climateTags.length >= 1);
    assert.ok(Array.isArray(dm.cultureTags) && dm.cultureTags.length >= 1);

    for (const forbiddenKey of FORBIDDEN_DISCOVERY_CORE_FIELDS) {
      assert.equal(
        Object.prototype.hasOwnProperty.call(dm, forbiddenKey),
        false,
        `${entry.id}: discoveryMeta must not contain ${forbiddenKey}`
      );
    }

    const serialized = JSON.stringify(entry);
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(serialized),
      false,
      `${entry.id}: forbidden smooth word in serialized entry`
    );
  }
});

test('all JS modules in ambient_wildlife_and_critters pass auditPackJsSource, check-copy-and-ip, zero middle-dots, zero dynamic imports, and strict import isolation', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.equal(jsFiles.length, 3);

  const allowedResolvedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    'src/content/packs/AssetIdAliases.js',
    'src/core/VoxelV3SurfaceCraft.js',
    'src/core/VoxelV3Anatomy.js',
  ]);

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `fauna/ambient_wildlife_and_critters/${fileName}`;
    const repoRelPath = `src/content/packs/fauna/ambient_wildlife_and_critters/${fileName}`;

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

    const textCheck = validateTextHygiene(source, repoRelPath);
    assert.equal(textCheck.ok, true, JSON.stringify(textCheck.errors));
    assert.equal(source.includes('\u00b7'), false);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(source),
      false,
      `${repoRelPath} must contain zero smooth geometry words`
    );

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved);
      const isSameSubdir = imp.resolved.startsWith(
        'src/content/packs/fauna/ambient_wildlife_and_critters/'
      );
      const isWhitelistedShared = allowedResolvedImports.has(imp.resolved);
      assert.equal(isSameSubdir || isWhitelistedShared, true);
    }
  }
});

test('all 31 wildlife and micro-ecology cluster visuals satisfy >=10 distinct exposed colors, y=0 grounded 6-BFS 0-floating voxels, exact bounds, and 0-leak dispose()', () => {
  const scope = new ResourceScope('test_c10_amb_visuals');
  const handles = [];

  // Exercise every original budget renderer, including the dual-tier entries.
  for (const asset of pack.entries) {
    const entry = asset.budgetVariant ?? asset;
    const handle = entry.buildVisual({ scope });
    handles.push(handle);

    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    const ud = handle.object3D.userData;
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.equal(ud.computedBounds.min.y, 0);
    assert.ok(
      ud.distinctColors >= 10,
      `${entry.id}: expected distinctColors >= 10, got ${ud.distinctColors}`
    );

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
      vertexRgbSet.size >= 10,
      `${entry.id}: vertex buffer expected >= 10 distinct colors, got ${vertexRgbSet.size}`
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
          Math.abs(ud.computedBounds[corner][axis] - entry.bounds[corner][axis]) <= 1e-4,
          `${entry.id}: computedBounds.${corner}.${axis} (${ud.computedBounds[corner][axis]}) != declared (${entry.bounds[corner][axis]})`
        );
      }
    }
  }

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const h of handles) {
    assert.equal(h.disposed, true);
    assert.equal(h.object3D.children.length, 0);
  }
});

test('registerIntoWorldContentRegistry registers all 31 NaturalFaunaSizeTierArchetypeBase instances with Boids steering and clean pack.load() lifecycle', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 31);
  assert.equal(registry.naturalFaunaArchetypes.size, 31);

  for (const entry of pack.entries) {
    const inst = registry.naturalFaunaArchetypes.get(entry.id);
    assert.ok(inst instanceof NaturalFaunaSizeTierArchetypeBase);
    assert.equal(inst.validatePlainNamingContract().valid, true);
    assert.equal(inst.i18nKey, entry.i18nKey);
    assert.equal(inst.discoveryMeta.companionEligible, true);

    const steer = inst.computeBoidsSteeringVector(
      { x: 0, z: 0 },
      { vx: 1, vz: 0 },
      [{ x: 0.4, z: 0.2, vx: 1, vz: 0.1 }]
    );
    assert.ok(Number.isFinite(steer.vx) && Number.isFinite(steer.vz));
  }

  const loadScope = new ResourceScope('test_c10_amb_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 31);
  loadScope.dispose();
  assert.equal(loaded.disposed, true);
});
