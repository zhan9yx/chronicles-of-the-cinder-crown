/**
 * @file tests/packs/c10/underdark_fungi_and_crystals.test.js
 * Verification suite for Wave 8 Track C Round C10 — Subagent 5/10:
 * `pack_c10_underdark_fungi_and_crystals` (domain: 'subterranean').
 *
 * Verifies:
 *   1. `validateAssetPackDescriptor(pack)` and `validateAssetDiscoveryMeta` across all 32 entries
 *      (12 Giant Bioluminescent Fungi & Spore Flora + 10 Karst Stalactites & Crystal Clusters
 *      + 10 Underground River Ferry Crossings & Cavern Ruins).
 *   2. Full-content `auditPackJsSource`, `scanSourceForCopyAndIp` (0 errors, 0 warnings),
 *      0 `\u00b7` middle-dots, 0 dynamic `import()`, 0 WotC PI / high-risk IP words
 *      (`魔索布莱城`, `Menzoberranzan`, `夺心魔`, `Mind Flayer`, `眼魔`, `Beholder`, `Mithril`),
 *      0 smooth tokens, and strict 4-level relative imports.
 *   3. Top-level `i18nKey` / `i18nLoreKey`, 2-6 pure Chinese char names, 25-60 char concrete lore,
 *      and `discoveryMeta` tags & authority boundaries.
 *   4. Grounded micro-voxel meshes (`boundsMinY === 0`), 6-BFS `floatingVoxels === 0`,
 *      `exposedDistinctColors >= 11`, rock + bioluminescent/crystal dual draw calls,
 *      polymorphic `SubterraneanStratumBiomeBase` & `SubterraneanSparseEnclaveBase` registration,
 *      and zero-leak `ResourceScope` disposal.
 *
 * Run with:
 *   node --test tests/packs/c10/underdark_fungi_and_crystals.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  UNDERDARK_POLITY_IDS,
  BASE_CLASSES_USED,
  CANONICAL_BIOME_TAGS,
  CANONICAL_CLIMATE_TAGS,
  CANONICAL_CULTURE_TAGS,
  UNDERDARK_WONDER_ENTRIES,
  UDK_SHARED_MATERIAL_KEYS,
} from '../../../src/content/packs/subterranean/underdark_fungi_and_crystals/index.js';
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
  SubterraneanSparseEnclaveBase,
  SubterraneanStratumBiomeBase,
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
  'src/content/packs/subterranean/underdark_fungi_and_crystals'
);

const FORBIDDEN_SMOOTH_WORDS = [
  'sphere',
  'cylinder',
  'cone',
  'torus',
  'torusknot',
  'icosahedron',
  'dodecahedron',
  'octahedron',
  'tetrahedron',
  'capsule',
  'lathe',
  'tube',
  'ring',
  'circle',
];

const FORBIDDEN_DISCOVERY_FIELDS = [
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
];

const FORBIDDEN_NON_SRD_IP_REGEX =
  /\bmithril\b|menzoberranzan|\u9b54索布莱城|mind\s*flayer|illithid|\u593a心魔|elder\s*brain|beholder|眼魔|githyanki|\u5409斯洋基|sword\s*coast|\u5251湾|baldur|\u535a德之门|aincrad|\u827e恩葛朗特|dungeon\s*meshi|\u8ff7宫饭|chocobo|\u9646行鸟/i;

const PURE_CHINESE_2_TO_6 = /^[\u4e00-\u9fff]{2,6}$/;

const EXPECTED_32_UNDERDARK_WONDERS = [
  // Group 1: 12 Giant Bioluminescent Fungi & Spore Flora (`SubterraneanStratumBiomeBase`)
  { id: 'c10_udk_fungi_cyan_canopy_shroom', name: '巨伞青光蘑菇', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },
  { id: 'c10_udk_fungi_twin_violet_cap_tree', name: '双层紫盖菌树', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },
  { id: 'c10_udk_fungi_hanging_spore_vine', name: '垂挂光孢子藤', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },
  { id: 'c10_udk_fungi_lantern_glow_cluster', name: '灯笼微光菌簇', baseClass: 'SubterraneanStratumBiomeBase', tier: 1 },
  { id: 'c10_udk_fungi_coral_jade_tuft', name: '珊瑚状白玉菌', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },
  { id: 'c10_udk_fungi_mist_puffball_mound', name: '喷雾灰马勃菌', baseClass: 'SubterraneanStratumBiomeBase', tier: 1 },
  { id: 'c10_udk_fungi_azure_moss_carpet', name: '幽蓝苔藓岩毯', baseClass: 'SubterraneanStratumBiomeBase', tier: 1 },
  { id: 'c10_udk_fungi_spiral_goldvein_shroom', name: '金纹螺旋夜蕈', baseClass: 'SubterraneanStratumBiomeBase', tier: 3 },
  { id: 'c10_udk_fungi_mycelium_root_rock', name: '盘根菌丝腐岩', baseClass: 'SubterraneanStratumBiomeBase', tier: 1 },
  { id: 'c10_udk_fungi_fan_woodear_reef', name: '叠生扇木耳礁', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },
  { id: 'c10_udk_fungi_speckled_jelly_cap', name: '晶斑透果冻菌', baseClass: 'SubterraneanStratumBiomeBase', tier: 3 },
  { id: 'c10_udk_fungi_darkriver_glow_algae', name: '暗河夜光浮藻', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },

  // Group 2: 10 Karst Stalactites & Subterranean Crystal Clusters (`SubterraneanStratumBiomeBase`)
  { id: 'c10_udk_karst_calcite_drapery', name: '层叠碳酸钟乳', baseClass: 'SubterraneanStratumBiomeBase', tier: 1 },
  { id: 'c10_udk_karst_stalagmite_pillar', name: '粗壮石笋迎台', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },
  { id: 'c10_udk_cryst_amethyst_slant_cluster', name: '紫晶斜生晶簇', baseClass: 'SubterraneanStratumBiomeBase', tier: 3 },
  { id: 'c10_udk_cryst_fluorite_hex_prism', name: '翠萤石六方柱', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },
  { id: 'c10_udk_cryst_gypsum_blossom_wall', name: '石膏雪花晶壁', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },
  { id: 'c10_udk_karst_travertine_terrace_pool', name: '钙华梯田水池', baseClass: 'SubterraneanStratumBiomeBase', tier: 3 },
  { id: 'c10_udk_cryst_magnetite_dark_spire', name: '磁铁黑亮岩柱', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },
  { id: 'c10_udk_cryst_moonwhite_radial_spray', name: '月白晶放射簇', baseClass: 'SubterraneanStratumBiomeBase', tier: 3 },
  { id: 'c10_udk_cryst_amber_resin_outcrop', name: '琥珀封脂岩块', baseClass: 'SubterraneanStratumBiomeBase', tier: 3 },
  { id: 'c10_udk_karst_echo_lotus_basin', name: '滴水石莲音盆', baseClass: 'SubterraneanStratumBiomeBase', tier: 2 },

  // Group 3: 10 Underground River Ferry Crossings & Cavern Ruins (`SubterraneanSparseEnclaveBase`)
  { id: 'c10_udk_ruin_bluestone_ferry_steps', name: '暗河青石渡阶', baseClass: 'SubterraneanSparseEnclaveBase', tier: 2 },
  { id: 'c10_udk_ruin_dugout_mooring_post', name: '地底系船木桩', baseClass: 'SubterraneanSparseEnclaveBase', tier: 1 },
  { id: 'c10_udk_ruin_drow_wrought_waylamp', name: '卓尔铁引路灯', baseClass: 'SubterraneanSparseEnclaveBase', tier: 2 },
  { id: 'c10_udk_ruin_duergar_riveted_marker', name: '灰矮铆钉矿标', baseClass: 'SubterraneanSparseEnclaveBase', tier: 2 },
  { id: 'c10_udk_ruin_natural_chasm_arch', name: '跨渊天然石拱', baseClass: 'SubterraneanSparseEnclaveBase', tier: 3 },
  { id: 'c10_udk_ruin_eddy_cobble_shoal', name: '暗流漩涡卵滩', baseClass: 'SubterraneanSparseEnclaveBase', tier: 1 },
  { id: 'c10_udk_ruin_vent_cold_fount', name: '深窟冷泉风口', baseClass: 'SubterraneanSparseEnclaveBase', tier: 2 },
  { id: 'c10_udk_ruin_glowstone_waystele', name: '荧光镶嵌路碑', baseClass: 'SubterraneanSparseEnclaveBase', tier: 1 },
  { id: 'c10_udk_ruin_cliff_plank_catwalk', name: '岩壁凿刻栈道', baseClass: 'SubterraneanSparseEnclaveBase', tier: 2 },
  { id: 'c10_udk_ruin_mirror_still_pool', name: '地下静水镜潭', baseClass: 'SubterraneanSparseEnclaveBase', tier: 3 },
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

test('1. pack_c10_underdark_fungi_and_crystals passes validateAssetPackDescriptor and 32-entry subterranean contract', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c10_underdark_fungi_and_crystals');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'subterranean');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, UNDERDARK_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, BASE_CLASSES_USED);
  assert.equal(pack.entries.length, 32);
  assert.equal(pack.entries, UNDERDARK_WONDER_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenIcons = new Set();
  const seenNames = new Set();

  for (let i = 0; i < EXPECTED_32_UNDERDARK_WONDERS.length; i += 1) {
    const exp = EXPECTED_32_UNDERDARK_WONDERS[i];
    const entry = pack.entries[i];

    assert.equal(entry.id, exp.id);
    assert.equal(entry.name, exp.name);
    assert.equal(entry.baseClass, exp.baseClass);
    assert.equal(entry.domain, 'subterranean');
    assert.equal(entry.category, 'biome_wonder');
    assert.ok(entry.id.startsWith('c10_udk_'));
    assert.ok(!seenIds.has(entry.id));
    seenIds.add(entry.id);

    assert.ok(!seenNames.has(entry.name));
    seenNames.add(entry.name);

    assert.equal(entry.i18nKey, `pack.c10.subterranean.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c10.subterranean.${entry.id}.lore`);

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c10_udk_'));
    assert.ok(!seenIcons.has(entry.iconRecipe.recipeId));
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y > 0.8);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.budget.usesSmoothPrimitives, false);
  }
});

test('2. all 4 JS files pass auditPackJsSource, check-copy-and-ip (0 errors / 0 warnings), 0 middle-dot, 0 dynamic imports, and 4-level import isolation', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  const allowedResolvedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const absPath of jsFiles) {
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');
    const packRelPath = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const source = fs.readFileSync(absPath, 'utf8');

    assert.equal(
      source.includes('\u00b7'),
      false,
      `${repoRelPath} must contain zero middle-dot (\\u00b7) characters`
    );

    const auditErrors = auditPackJsSource(source, packRelPath, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      auditErrors,
      [],
      `auditPackJsSource failed on ${repoRelPath}: ${JSON.stringify(auditErrors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(
      FORBIDDEN_NON_SRD_IP_REGEX.test(source),
      false,
      `${repoRelPath} contains forbidden non-SRD IP or \u004dithril token`
    );

    const copyIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIssues,
      [],
      `check-copy-and-ip reported issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`
    );

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0, `${repoRelPath} must have 0 dynamic imports`);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isSamePackDir = imp.resolved.startsWith(
        'src/content/packs/subterranean/underdark_fungi_and_crystals/'
      );
      const isWhitelistedShared = allowedResolvedImports.has(imp.resolved);
      assert.equal(
        isSamePackDir || isWhitelistedShared,
        true,
        `Disallowed import "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('3. all 32 entries carry valid C10 discoveryMeta, 2-6 pure Chinese names, 25-60 char cavern lore, and 0 smooth tokens', () => {
  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const exp = EXPECTED_32_UNDERDARK_WONDERS[i];

    assert.ok(
      PURE_CHINESE_2_TO_6.test(entry.name),
      `${entry.id} name "${entry.name}" must be 2..6 pure Chinese characters`
    );
    const loreLen = [...entry.lore].length;
    assert.ok(
      loreLen >= 25 && loreLen <= 60,
      `${entry.id} lore length ${loreLen} must be in [25, 60]`
    );

    const textBag = [
      entry.id,
      entry.i18nKey,
      entry.i18nLoreKey,
      entry.name,
      entry.nameEn,
      entry.lore,
      ...entry.tags,
    ].join(' | ');
    assert.equal(
      FORBIDDEN_NON_SRD_IP_REGEX.test(textBag),
      false,
      `${entry.id} triggered forbidden non-SRD IP check`
    );

    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object', `${entry.id} missing discoveryMeta`);
    const dmRes = validateAssetDiscoveryMeta(dm, `${entry.id}.discoveryMeta`);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors, null, 2));
    assert.equal(dm.schemaVersion, 1);
    assert.equal(dm.rarityTier, exp.tier);
    assert.ok([1, 2, 3].includes(dm.rarityTier));
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, false);
    assert.ok(dm.familyId.startsWith('fam_c10_udk_'));
    assert.equal(dm.variantId, `var_${entry.id}`);
    assert.equal(dm.appearanceSignature, `appsig_${entry.id}_v1`);
    assert.deepEqual(dm.biomeTags, CANONICAL_BIOME_TAGS);
    assert.deepEqual(dm.climateTags, CANONICAL_CLIMATE_TAGS);
    assert.deepEqual(dm.cultureTags, CANONICAL_CULTURE_TAGS);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);

    for (const badKey of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(badKey in dm, false, `${entry.id} discoveryMeta contains forbidden field ${badKey}`);
    }

    const serializedTokens = JSON.stringify({
      id: entry.id,
      nameEn: entry.nameEn,
      tags: entry.tags,
      discoveryMeta: entry.discoveryMeta,
    })
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
    const tokenSet = new Set(serializedTokens);
    for (const bad of FORBIDDEN_SMOOTH_WORDS) {
      assert.equal(tokenSet.has(bad), false, `${entry.id} contains smooth token "${bad}"`);
    }
  }
});

test('4. all 32 subterranean wonders build grounded micro-voxel meshes with >= 11 exposed colors, 6-BFS 0 floating voxels, and leak-free disposal', () => {
  const cap = ASSET_BUDGETS.biome_wonder;

  for (const entry of pack.entries) {
    assert.ok(entry.budget.declaredPrimitives <= cap.maxPrimitives);
    assert.ok(entry.budget.declaredVertices <= cap.maxVertices);
    assert.ok(entry.budget.declaredDrawCalls <= cap.maxDrawCalls);

    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });
    const stats = handle.stats;

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(stats.hasBakedAO, true);
    assert.equal(handle.isDisposed(), false);
    assert.equal(handle.object3D.isGroup, true);
    assert.equal(stats.boundsMinY, 0, `${entry.id} must rest grounded at y === 0`);
    assert.ok(stats.boundsMaxY > 0);
    assert.ok(stats.rockVoxelCount > 0, `${entry.id} must include rock/mycelium voxels`);
    assert.ok(stats.emissiveVoxelCount > 0, `${entry.id} must include bioluminescent/crystal/water voxels`);
    assert.equal(
      stats.floatingVoxels,
      0,
      `${entry.id} has ${stats.floatingVoxels} floating voxels (must be 0 via 6-BFS)`
    );
    assert.equal(stats.groundedVoxels, stats.solidVoxels);
    assert.ok(
      stats.exposedDistinctColors >= 11,
      `${entry.id} exposedDistinctColors (${stats.exposedDistinctColors}) must be >= 11`
    );
    assert.equal(stats.drawCalls, 2);
    assert.ok(
      stats.vertexCount > 0 && stats.vertexCount <= entry.budget.declaredVertices,
      `${entry.id} vertexCount ${stats.vertexCount} exceeds declaredVertices ${entry.budget.declaredVertices}`
    );

    scope.dispose();
    assert.equal(handle.isDisposed(), true);
    handle.dispose();
  }
});

test('5. pack registers 22 SubterraneanStratumBiomeBase + 10 SubterraneanSparseEnclaveBase instances into WorldContentRegistry and supports load/dispose', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c10_underdark_fungi_and_crystals');
  assert.equal(report.domain, 'subterranean');
  assert.equal(report.registeredCount, 32);
  assert.deepEqual(report.byBaseClass, {
    SubterraneanStratumBiomeBase: 22,
    SubterraneanSparseEnclaveBase: 10,
  });
  assert.equal(registry.subterraneanStrataBiomes.size, 22);
  assert.equal(registry.subterraneanSparseEnclaves.size, 10);

  for (const entry of pack.entries) {
    if (entry.baseClass === 'SubterraneanSparseEnclaveBase') {
      const enclave = registry.subterraneanSparseEnclaves.get(entry.id);
      assert.ok(enclave instanceof SubterraneanSparseEnclaveBase);
      assert.ok(enclave.minEnclaveSpacingM >= 260);
      assert.ok(enclave.coverageDensityRatioVsSurface <= 0.28);
    } else {
      const biome = registry.subterraneanStrataBiomes.get(entry.id);
      assert.ok(biome instanceof SubterraneanStratumBiomeBase);
      const sample = biome.sampleSubterraneanHeightAndMoisture(12, -8, 'c10_seed');
      assert.ok(Number.isFinite(sample.heightY));
      assert.ok(sample.headroomM >= 3.5);
      const painted = [];
      biome.stampGeologicalWonder(painted, 0, -60, 0);
      assert.ok(painted.length > 50);
      assert.ok(painted.some((v) => v.emissive === true));
    }
  }

  const scope = new ResourceScope('c10_underdark_pack_scope');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c10_underdark_fungi_and_crystals');
  assert.equal(loaded.instances.length, 32);
  assert.equal(loaded.disposed, false);

  scope.dispose();
  assert.equal(loaded.disposed, true);
  loaded.dispose();
  pack.dispose();
});
