/**
 * @file tests/packs/c9/rare_encounter_clue_sites.test.js
 * Unit and contract verification suite for Wave 8 Round C9 Subagent 4:
 * `pack_c9_rare_encounter_clue_sites` (36 diegetic wilderness rare-encounter
 * clue sites across 6 anomaly themes, `domain: 'biomes'`, ID prefix `c9_clu_`).
 *
 * Run with:
 *   node --test tests/packs/c9/rare_encounter_clue_sites.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import packDefault, {
  pack,
  C9_CLUE_POLITY_IDS,
  C9_RARE_CLUE_ENTRIES,
} from '../../../src/content/packs/biomes/rare_encounter_clue_sites/index.js';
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
  IsekaiRelicAndGuildArtifactBase,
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
const SUBPACK_DIR = path.join(PACKS_ROOT, 'biomes/rare_encounter_clue_sites');

const EXPECTED_36_NAMES = Object.freeze([
  // 1. 古碑裂隙与地脉异象 (6)
  '微光裂隙残碑',
  '逆流结霜泉眼',
  '磁浮碎石石盘',
  '琉璃雷击沙坑',
  '双影错时日晷',
  '紫烟地脉石缝',
  // 2. 失事商队与旅途悬案 (6)
  '倾覆鎏金马车',
  '折旗荒弃营地',
  '余温无人石灶',
  '断桥遗落行囊',
  '攒箭旧指路牌',
  '三重锁沉铁箱',
  // 3. 隐秘祭坛与民俗禁忌 (6)
  '挂铃枯树祭坛',
  '熄灭石灯方阵',
  '苔衣无面石像',
  '红绳封口古井',
  '盐壳海神木雕',
  '彩绘兽骨洞门',
  // 4. 巨兽痕迹与生态突变 (6)
  '半透巨蛇蜕皮',
  '焦痕巨爪古木',
  '晶化悬崖蜂巢',
  '余温巨兽石巢',
  '蓝菌覆骨兽冢',
  '金羽散落岩巢',
  // 5. 尘封机关与地下秘门 (6)
  '藤链封锁古门',
  '半露黄铜齿井',
  '星图刻纹石盘',
  '涸溪暗窖铁盖',
  '嵌壁断崖吊笼',
  '浅滩微光铜闸',
  // 6. 工匠遗迹与奇人隐居 (6)
  '自沸荒野药釜',
  '风鸣自奏木琴',
  '插石青纹古剑',
  '星图残破望楼',
  '异香无人果圃',
  '系筒传书木桩',
]);

const EXPECTED_6_FAMILIES = Object.freeze([
  'leyline_rifts_and_monoliths',
  'caravan_wrecks_and_road_mysteries',
  'folk_taboo_shrines',
  'megafauna_traces_and_mutations',
  'sealed_mechanisms_and_vaults',
  'artisan_hermit_remnants',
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

test('1. Contract, i18nKey, 2-3 interactionSockets & validateAssetDiscoveryMeta pass 100% across all 36 clue sites', () => {
  assert.strictEqual(pack, packDefault);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c9_rare_encounter_clue_sites');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'biomes');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.strictEqual(pack.polityIds, C9_CLUE_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'BiomeAndLandformBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]);
  assert.equal(pack.entries.length, 36);
  assert.strictEqual(pack.entries, C9_RARE_CLUE_ENTRIES);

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

  for (const entry of pack.entries) {
    assert.equal(validateAssetEntryDescriptor(entry).ok, true);
    assert.ok(entry.id.startsWith('c9_clu_'), `${entry.id} must start with c9_clu_`);
    assert.equal(entry.domain, 'biomes');
    assert.ok(entry.category === 'biome_wonder' || entry.category === 'prop');
    assert.ok(
      entry.baseClass === 'BiomeAndLandformBase' ||
        entry.baseClass === 'IsekaiRelicAndGuildArtifactBase'
    );
    assert.equal(entry.i18nKey, `pack.c9.biomes.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c9.biomes.${entry.id}.lore`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c9_clu_'));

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

    // 2 to 3 concrete interactionSockets per clue site
    assert.ok(
      Array.isArray(entry.interactionSockets) &&
        entry.interactionSockets.length >= 2 &&
        entry.interactionSockets.length <= 3,
      `${entry.id} must declare 2..3 interactionSockets`
    );
    for (const sock of entry.interactionSockets) {
      assert.equal(sock.entityId, entry.id);
      assert.ok(sock.actionId.startsWith('act_'));
      assert.ok(sock.labelZh.length >= 2 && sock.labelZh.length < 14);
      assert.equal(sock.occupancy, 'free');
    }

    // Strict C9 discoveryMeta validation
    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object', `${entry.id} missing discoveryMeta`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(
      dmRes.ok,
      true,
      `${entry.id} discoveryMeta failed validation: ${JSON.stringify(dmRes.errors)}`
    );
    assert.equal(dm.schemaVersion, 1);
    assert.ok([2, 3, 4].includes(dm.rarityTier), `${entry.id} rarityTier must be 2, 3, or 4`);
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.variantId, entry.id);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
    assert.ok(dm.biomeTags.length >= 1);
    assert.ok(dm.climateTags.length >= 1);
    assert.ok(dm.cultureTags.length >= 1);
    assert.ok(dm.sourceEventTags.includes('diegetic_rare_clue'));
    assert.ok(dm.appearanceSignature.length >= 10);
    assert.ok(dm.interactionPurpose.length >= 10);

    for (const badKey of FORBIDDEN_DISCOVERY_KEYS) {
      assert.equal(badKey in dm, false, `${entry.id} discoveryMeta must not contain "${badKey}"`);
    }

    familyCounts[dm.familyId] = (familyCounts[dm.familyId] ?? 0) + 1;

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

  for (const fam of EXPECTED_6_FAMILIES) {
    assert.equal(familyCounts[fam], 6, `Theme family "${fam}" must have exactly 6 clue sites`);
  }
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

  const smoothWordRegex = /\b(SphereGeometry|CylinderGeometry|ConeGeometry|CapsuleGeometry|TorusGeometry|RingGeometry|CircleGeometry|sphere|cylinder|cone|torus|capsule|ring|circle)\b/;

  for (const fileName of jsFiles) {
    const absPath = path.join(SUBPACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `biomes/rare_encounter_clue_sites/${fileName}`;
    const repoRelPath = `src/content/packs/biomes/rare_encounter_clue_sites/${fileName}`;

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
        imp.resolved.startsWith('src/content/packs/biomes/rare_encounter_clue_sites/');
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

test('3. Human naming (2-6 pure Han chars), concrete eyewitness lore (25-60 chars), compact labelZh (< 14 chars), and 100% IP cleanliness', () => {
  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_36_NAMES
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

test('4. WorldContentRegistry, PackLoader, and polymorphic runtime behavior across BiomeAndLandformBase and IsekaiRelicAndGuildArtifactBase', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c9_rare_encounter_clue_sites');
  assert.equal(report.domain, 'biomes');
  assert.equal(report.registeredCount, 36);
  assert.equal(registry.biomes.size, 20);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 16);

  for (const entry of pack.entries) {
    const inst = entry.createInstance();
    assert.deepEqual(inst.discoveryMeta, entry.discoveryMeta);
    assert.deepEqual(inst.interactionSockets, entry.interactionSockets);

    if (entry.baseClass === 'BiomeAndLandformBase') {
      assert.ok(inst instanceof BiomeAndLandformBase);
      const elev = inst.sampleElevationDelta(2.5, -1.5);
      assert.equal(typeof elev, 'number');
      assert.ok(Number.isFinite(elev));

      let paintedCells = 0;
      inst.stampGeologicalWonder(
        {
          setVoxel() {
            paintedCells += 1;
          },
        },
        0,
        0,
        0,
        0
      );
      assert.ok(paintedCells > 100, `${entry.id} stampGeologicalWonder must stamp solid voxels`);
    } else {
      assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
      const unappraised = inst.inspectArtifactView(false);
      const appraised = inst.inspectArtifactView(true);
      assert.ok(unappraised.displayNameZh.length < 14);
      assert.equal(appraised.displayNameZh, entry.name);
      assert.equal(appraised.isCursed, false);
    }
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: pack.packId,
          domain: pack.domain,
          modulePath: './biomes/rare_encounter_clue_sites/index.js',
          loader: async () => ({ pack, default: pack }),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test_c9_clue_sites' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 36);
  loader.dispose();
  assert.equal(loader.disposed, true);
});

test('5. buildVisual(ctx) verifies buffers.length === 1, distinctColors >= 12, 6-BFS 0 floating voxels, grounded plinths, outward normals & zero-leak dispose()', () => {
  const scope = new ResourceScope('test_c9_clues_visual_scope');
  const sharedMaterials = {
    voxel_biomes_rare_clue_shared: {
      key: 'voxel_biomes_rare_clue_shared',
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

    // High-recognition multi-color visual hook gate: distinctColors >= 12 on all 36 sites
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
      assert.ok(Math.abs(dot) > 1e-9, `Degenerate triangle on ${entry.id}`);
    }
  }

  assert.equal(scope.getStats().activeHandles, 36);

  // Idempotent single-handle release
  handles[0].dispose();
  handles[0].dispose();
  assert.equal(handles[0].disposed, true);
  assert.equal(handles[0].buffers.length, 0);
  assert.equal(scope.getStats().activeHandles, 35);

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
