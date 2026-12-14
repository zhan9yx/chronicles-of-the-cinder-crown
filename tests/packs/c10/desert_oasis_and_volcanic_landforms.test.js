/**
 * @file tests/packs/c10/desert_oasis_and_volcanic_landforms.test.js
 * Unit and contract verification suite for Wave 8 Round C10 Subagent 4:
 * `pack_c10_desert_oasis_and_volcanic_landforms` (32 desert-oasis vitality clusters,
 * redrock-canyon yardang formations, and volcanic-scoria basalt/crystal landforms,
 * `domain: 'biomes'`, ID prefix `c10_dsv_`).
 *
 * Run with:
 *   node --test tests/packs/c10/desert_oasis_and_volcanic_landforms.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import packDefault, {
  pack,
  C10_DSV_POLITY_IDS,
  C10_DESERT_VOLCANIC_ENTRIES,
} from '../../../src/content/packs/biomes/desert_oasis_and_volcanic_landforms/index.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  BiomeAndLandformBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACKS_ROOT = path.join(REPO_ROOT, 'src/content/packs');
const SUBPACK_DIR = path.join(PACKS_ROOT, 'biomes/desert_oasis_and_volcanic_landforms');

const EXPECTED_32_NAMES = Object.freeze([
  // 1. 沙丘绿洲生机集群 (11)
  '挂果椰枣树簇',
  '绿洲清澈石泉',
  '沙地仙人掌柱',
  '沙漠红柳灌丛',
  '波纹风积沙脊',
  '绿洲芦苇水塘',
  '巨兽枯骨沙堆',
  '胡杨扭曲金树',
  '沙海骆驼刺丛',
  '沙漠玫瑰石簇',
  '绿洲引水陶渠',
  // 2. 红岩峡谷与风蚀雅丹 (10)
  '风蚀红岩天拱',
  '层叠蘑菇砂岩',
  '红岩一线狭谷',
  '赭石阶梯台岩',
  '峡谷干涸砾床',
  '风蚀蜂窝孔岩',
  '赤壁悬垂荆丛',
  '砂岩风化孤柱',
  '铁锈层理岩墙',
  '红土白刺矮丛',
  // 3. 火山焦土与玄武晶簇 (11)
  '玄武六棱柱群',
  '硫磺黄晶气孔',
  '黑曜锋利晶簇',
  '余烬暗红裂岩',
  '冷却绳纹熔壳',
  '火山灰焦枯木',
  '沸腾灰泥泡池',
  '多孔浮石砾堆',
  '赤铁裸露矿岩',
  '熔岩坍塌天窗',
  '火苔玄武岩块',
]);

const FORBIDDEN_DISCOVERY_KEYS = Object.freeze([
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
]);

const FORBIDDEN_EXTERNAL_IP_AND_JARGON_TERMS = Object.freeze([
  'mithril',
  '\u8ff7宫饭',
  'dungeon meshi',
  '猫饭',
  'palico',
  'felyne',
  'monster hunter',
  '怪猎',
  'aincrad',
  'chocobo',
  'moogle',
  'rimuru',
  'bg3',
  'baldur',
  'sword coast',
  'faerun',
  'githyanki',
  'mind flayer',
  'beholder',
  'teyvat',
  'genshin',
  'hyrule',
  'zelda',
  '微体素',
]);

function countDistinctRgbColors(colorFloatArray) {
  const seen = new Set();
  for (let i = 0; i < colorFloatArray.length; i += 3) {
    const r = Math.round(colorFloatArray[i] * 255);
    const g = Math.round(colorFloatArray[i + 1] * 255);
    const b = Math.round(colorFloatArray[i + 2] * 255);
    seen.add((r << 16) | (g << 8) | b);
  }
  return seen.size;
}

test('1. Contract, i18nKey & validateAssetDiscoveryMeta pass 100% across all 32 desert, redrock, and volcanic landforms', () => {
  assert.strictEqual(pack, packDefault);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c10_desert_oasis_and_volcanic_landforms');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'biomes');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.strictEqual(pack.polityIds, C10_DSV_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['BiomeAndLandformBase']);
  assert.equal(pack.entries.length, 32);
  assert.strictEqual(pack.entries, C10_DESERT_VOLCANIC_ENTRIES);

  const packVal = validateAssetPackDescriptor(pack);
  assert.equal(
    packVal.ok,
    true,
    `Expected 0 pack validation errors, got: ${JSON.stringify(packVal.errors, null, 2)}`
  );
  assert.equal(packVal.errors.length, 0);

  const seenIds = new Set();
  const seenRecipes = new Set();
  const seenI18nKeys = new Set();
  const familyCounts = {};
  const categoryCounts = {};

  const allowedBiomeTags = new Set(['desert_oasis', 'redrock_canyon', 'volcanic_scoria']);
  const allowedClimateTags = new Set(['arid_hot', 'geothermal_ash']);
  const allowedCultureTags = new Set(['neutral_steppe_nomad_khanate', 'polity_copperanvil']);

  for (const entry of pack.entries) {
    assert.equal(validateAssetEntryDescriptor(entry).ok, true);
    assert.ok(entry.id.startsWith('c10_dsv_'), `${entry.id} must start with c10_dsv_`);
    assert.equal(entry.domain, 'biomes');
    assert.equal(entry.baseClass, 'BiomeAndLandformBase');
    assert.ok(['biome_wonder', 'flora', 'prop'].includes(entry.category));
    assert.equal(entry.i18nKey, `pack.c10.biomes.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c10.biomes.${entry.id}.lore`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c10_dsv_'));

    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    assert.equal(seenI18nKeys.has(entry.i18nKey), false);
    seenIds.add(entry.id);
    seenRecipes.add(entry.iconRecipe.recipeId);
    seenI18nKeys.add(entry.i18nKey);

    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);

    // Strict C10 discoveryMeta checks
    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object', `${entry.id} missing discoveryMeta`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(
      dmRes.ok,
      true,
      `${entry.id} discoveryMeta failed validation: ${JSON.stringify(dmRes.errors)}`
    );
    assert.equal(dm.schemaVersion, 1);
    assert.ok(
      Number.isInteger(dm.rarityTier) && dm.rarityTier >= 0 && dm.rarityTier <= 3,
      `${entry.id} rarityTier (${dm.rarityTier}) must be an integer in 0..3`
    );
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.variantId, entry.id);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
    assert.ok(dm.biomeTags.length >= 1 && dm.biomeTags.every((t) => allowedBiomeTags.has(t)));
    assert.ok(dm.climateTags.length >= 1 && dm.climateTags.every((t) => allowedClimateTags.has(t)));
    assert.ok(dm.cultureTags.length >= 1 && dm.cultureTags.every((t) => allowedCultureTags.has(t)));

    for (const badKey of FORBIDDEN_DISCOVERY_KEYS) {
      assert.equal(badKey in dm, false, `${entry.id} discoveryMeta must not contain "${badKey}"`);
    }

    familyCounts[dm.familyId] = (familyCounts[dm.familyId] ?? 0) + 1;
    categoryCounts[entry.category] = (categoryCounts[entry.category] ?? 0) + 1;

    // Voxel budget checks
    const cap = ASSET_BUDGETS[entry.category];
    const b = entry.budget;
    assert.equal(b.geometryMode, 'greedy_micro_voxel');
    assert.equal(b.maxPrimitives, cap.maxPrimitives);
    assert.equal(b.maxVertices, cap.maxVertices);
    assert.equal(b.maxDrawCalls, cap.maxDrawCalls);
    assert.equal(b.declaredDrawCalls, 1);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }

  assert.equal(familyCounts.desert_oasis_vitality, 11);
  assert.equal(familyCounts.redrock_canyon_yardang, 10);
  assert.equal(familyCounts.volcanic_scoria_basalt, 11);
  assert.ok(categoryCounts.biome_wonder >= 10);
  assert.ok(categoryCounts.flora >= 8);
  assert.ok(categoryCounts.prop >= 6);
});

test('2. Source hygiene & 4-level relative import isolation: auditPackJsSource reports 0 violations and 0 forbidden imports', () => {
  const jsFiles = fs
    .readdirSync(SUBPACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.equal(jsFiles.length, 4);

  const allowedExternalTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  const smoothWordRegex = /\b(SphereGeometry|CylinderGeometry|ConeGeometry|CapsuleGeometry|TorusGeometry|RingGeometry|CircleGeometry|sphere|cylinder|cone|torus|capsule|ring|circle|tube)\b/;

  for (const fileName of jsFiles) {
    const absPath = path.join(SUBPACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `biomes/desert_oasis_and_volcanic_landforms/${fileName}`;
    const repoRelPath = `src/content/packs/biomes/desert_oasis_and_volcanic_landforms/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      auditErrors,
      [],
      `auditPackJsSource violations in ${repoRelPath}: ${JSON.stringify(auditErrors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain 0 middle-dot characters`);
    assert.equal(/\bMithril\b/.test(source), false, `${repoRelPath} must not contain \u004dithril`);
    assert.equal(smoothWordRegex.test(source), false, `${repoRelPath} must contain 0 smooth geometry words`);

    const parsed = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...parsed.staticImports, ...parsed.dynamicImports]) {
      assert.equal(imp.exists, true, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isLocalSubdir =
        imp.specifier.startsWith('./') &&
        typeof imp.resolved === 'string' &&
        imp.resolved.startsWith('src/content/packs/biomes/desert_oasis_and_volcanic_landforms/');
      const isFourLevelContractOrRegistry =
        imp.specifier.startsWith('../../../../') && allowedExternalTargets.has(imp.resolved);
      assert.equal(
        isLocalSubdir || isFourLevelContractOrRegistry,
        true,
        `Disallowed import "${imp.specifier}" -> "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('3. Human naming (2-6 pure Han chars), concrete landform lore (25-60 chars), and 100% IP cleanliness', () => {
  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_32_NAMES
  );

  for (const entry of pack.entries) {
    assert.ok(
      entry.name.length >= 2 && entry.name.length <= 6,
      `${entry.id} name "${entry.name}" length ${entry.name.length} must be 2..6`
    );
    assert.match(
      entry.name,
      /^[\u4e00-\u9fff]{2,6}$/,
      `${entry.id} name "${entry.name}" must contain 2..6 pure Chinese characters`
    );

    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length ${entry.lore.length} must be 25..60: "${entry.lore}"`
    );

    const searchableBlob = [
      entry.id,
      entry.i18nKey,
      entry.i18nLoreKey,
      entry.name,
      entry.nameEn,
      entry.lore,
      entry.discoveryMeta.appearanceSignature,
      entry.discoveryMeta.interactionPurpose,
      ...entry.tags,
    ]
      .join(' ')
      .toLowerCase();

    for (const term of FORBIDDEN_EXTERNAL_IP_AND_JARGON_TERMS) {
      assert.equal(
        searchableBlob.includes(term.toLowerCase()),
        false,
        `${entry.id} contains forbidden external IP or dev jargon term "${term}"`
      );
    }
  }
});

test('4. WorldContentRegistry, PackLoader, and BiomeAndLandformBase elevation & voxel stamping across all 32 entries', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c10_desert_oasis_and_volcanic_landforms');
  assert.equal(report.domain, 'biomes');
  assert.equal(report.registeredCount, 32);
  assert.equal(registry.biomes.size, 32);

  for (const entry of pack.entries) {
    const inst = registry.biomes.get(entry.id);
    assert.ok(inst instanceof BiomeAndLandformBase);
    assert.deepEqual(inst.discoveryMeta, entry.discoveryMeta);

    const elev = inst.sampleElevationDelta(3.0, -2.0);
    assert.equal(typeof elev, 'number');
    assert.ok(Number.isFinite(elev));

    let stampedCount = 0;
    inst.stampGeologicalWonder(
      {
        setVoxel() {
          stampedCount += 1;
        },
      },
      0,
      0,
      0,
      0
    );
    assert.ok(stampedCount > 100, `${entry.id} stampGeologicalWonder must stamp solid voxels`);
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: pack.packId,
          domain: pack.domain,
          modulePath: './biomes/desert_oasis_and_volcanic_landforms/index.js',
          loader: async () => ({ pack, default: pack }),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test_c10_desert_volcanic' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 32);
  loader.dispose();
  assert.equal(loader.disposed, true);
});

test('5. buildVisual(ctx) verifies buffers.length === 1, distinctColors >= 12, 6-BFS 0 floating voxels, grounded bounds.min.y === 0, outward normals & zero-leak dispose()', () => {
  const scope = new ResourceScope('test_c10_dsv_visual_scope');
  const sharedMaterials = {
    voxel_biomes_desert_volcanic_shared: {
      key: 'voxel_biomes_desert_volcanic_shared',
      shared: true,
    },
  };

  const handles = [];

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({
      scope,
      variantSeed: 0,
      prosperityState: 'flourishing',
      sharedMaterials,
    });
    handles.push(handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.object3D.stats.hasBakedAO, true);
    assert.equal(handle.disposed, false);
    assert.ok(Array.isArray(handle.buffers));
    assert.equal(handle.buffers.length, 1, `${entry.id} must merge into single vertex-colored buffer`);
    assert.equal(handle.object3D.buffers.length, 1);
    assert.equal(handle.object3D.children.length, 1);

    const stats = handle.object3D.stats;
    assert.equal(stats.drawCalls, 1);
    assert.equal(stats.usesSmoothPrimitives, false);
    assert.equal(stats.floatingVoxelsPruned, 0, `${entry.id} must have 0 floating voxels`);
    assert.equal(stats.zeroFloatingVoxelsVerified, true);
    assert.equal(handle.object3D.bounds.min.y, 0);
    assert.deepEqual(handle.object3D.bounds, entry.bounds);

    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(stats.primitiveCount <= entry.budget.maxPrimitives);
    assert.equal(stats.vertexCount, entry.budget.declaredVertices);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= entry.budget.maxVertices);

    // Rich strata/mineral palette gate: distinctColors >= 12 on all 32 landforms
    const buf = handle.buffers[0];
    const actualDistinctColors = countDistinctRgbColors(buf.colors);
    assert.equal(stats.distinctColors, actualDistinctColors);
    assert.ok(
      actualDistinctColors >= 12,
      `${entry.id} (${entry.name}) expected >= 12 distinct RGB colors, got ${actualDistinctColors}`
    );

    // Outward right-handed triangle normal winding check
    const pos = buf.positions;
    const nrm = buf.normals;
    const idx = buf.indices;
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t] * 3;
      const i1 = idx[t + 1] * 3;
      const i2 = idx[t + 2] * 3;
      const ux = pos[i1] - pos[i0];
      const uy = pos[i1 + 1] - pos[i0 + 1];
      const uz = pos[i1 + 2] - pos[i0 + 2];
      const vx = pos[i2] - pos[i0];
      const vy = pos[i2 + 1] - pos[i0 + 1];
      const vz = pos[i2 + 2] - pos[i0 + 2];
      const cx = uy * vz - uz * vy;
      const cy = uz * vx - ux * vz;
      const cz = ux * vy - uy * vx;
      const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
      assert.ok(dot > 0, `Inward or degenerate triangle on ${entry.id}`);
    }
  }

  assert.equal(scope.getStats().activeHandles, 32);

  // Idempotent single-handle release
  handles[0].dispose();
  handles[0].dispose();
  assert.equal(handles[0].disposed, true);
  assert.equal(handles[0].buffers.length, 0);
  assert.equal(scope.getStats().activeHandles, 31);

  // Full ResourceScope release
  scope.dispose();
  assert.equal(scope.disposed, true);
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);

  for (const h of handles) {
    assert.equal(h.disposed, true);
    assert.equal(h.buffers.length, 0);
    const geom = h.object3D.children[0].geometry;
    assert.equal(geom.disposed, true);
    assert.equal(geom.attributes.position.array.length, 0);
    assert.equal(geom.index.array.length, 0);
  }
});
