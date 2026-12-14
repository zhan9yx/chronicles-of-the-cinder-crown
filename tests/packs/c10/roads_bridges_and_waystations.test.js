/**
 * @file tests/packs/c10/roads_bridges_and_waystations.test.js
 * Verification suite for Wave 8 Track C Round C10 — Subagent 6/10
 * (`pack_c10_roads_bridges_and_waystations`):
 * 32 Road Networks, Bridges, Boardwalks, Waymarkers, Tea Sheds, Caravan Camps & Waterworks.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  BRIDGES_AND_ROADWAYS_ENTRIES,
  PACK_ID,
  ROADS_BRIDGES_WAYSTATIONS_ENTRIES,
  WAYSTATIONS_AND_WATERWORKS_ENTRIES,
  pack,
} from '../../../src/content/packs/settlement_layouts/roads_bridges_and_waystations/index.js';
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
  ArchitecturalBuildingBase,
  IsekaiRelicAndGuildArtifactBase,
  SettlementLayoutPlannerBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/settlement_layouts/roads_bridges_and_waystations'
);

const EXPECTED_32_ENTRIES = [
  // Group 1: Bridges & Boardwalks (10)
  ['c10_rdw_bluestone_single_arch_bridge', '青石单拱桥'],
  ['c10_rdw_twinpier_covered_bridge', '双墩木廊桥'],
  ['c10_rdw_gorge_rope_plank_bridge', '峡谷绳吊桥'],
  ['c10_rdw_ford_stepping_stone_bridge', '浅滩汀步桥'],
  ['c10_rdw_redbrick_twin_arch_bridge', '红砖双拱桥'],
  ['c10_rdw_ironchain_slab_bridge', '铁链石板桥'],
  ['c10_rdw_birch_carved_zigzag_bridge', '白桦曲木桥'],
  ['c10_rdw_bend_pile_boardwalk', '河湾木栈道'],
  ['c10_rdw_cliff_cantilever_trestle', '山崖挑栈桥'],
  ['c10_rdw_culvert_stone_causeway', '涵洞石路堤'],
  // Group 2: Ancient Roads, Arches, Milestones & Benches (11)
  ['c10_rdw_mossy_bluestone_road', '青石苔古道'],
  ['c10_rdw_rutted_cobble_highway', '车辙鹅卵道'],
  ['c10_rdw_fork_twinpost_wood_arch', '三岔木牌坊'],
  ['c10_rdw_carved_granite_milestone', '花岗里程碑'],
  ['c10_rdw_shaded_traveler_bench', '林荫歇脚椅'],
  ['c10_rdw_fourway_wood_signpost', '四向指路牌'],
  ['c10_rdw_roadside_blessing_shrine', '遮雨祈福龛'],
  ['c10_rdw_border_stream_wood_barrier', '界河木栏杆'],
  ['c10_rdw_uphill_antislip_steps', '防滑石阶道'],
  ['c10_rdw_broken_ancient_parapet', '残断石护栏'],
  ['c10_rdw_night_guide_stone_lantern', '路引石灯柱'],
  // Group 3: Tea Sheds, Caravan Campfires & Waterworks (11)
  ['c10_rdw_thatched_roadside_teashed', '茅顶歇茶棚'],
  ['c10_rdw_caravan_campfire_laager', '商队围车营'],
  ['c10_rdw_roadside_horse_trough', '拴马饮水槽'],
  ['c10_rdw_masonry_elevated_aqueduct', '高架引水渠'],
  ['c10_rdw_stream_timber_waterwheel', '溪流大水车'],
  ['c10_rdw_highway_relay_pavilion', '换马小驿亭'],
  ['c10_rdw_peddler_awning_pack_stall', '行商货担摊'],
  ['c10_rdw_roadwatch_timber_lookout', '守路木望台'],
  ['c10_rdw_field_diversion_sluice', '分水石闸门'],
  ['c10_rdw_free_herbal_tea_urn', '路边凉茶缸'],
  ['c10_rdw_mountain_windbreak_hearth', '避风石火塘'],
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

const FORBIDDEN_IP_AND_JARGON_REGEX =
  /chocobo|moogle|mithril|aincrad|dungeon[\s_-]*meshi|beholder|mind[\s_-]*flayer|illithid|githyanki|sword\s*coast|baldur|\u9646行鸟|莫古力|秘银|\u4e09维灵兽|微体素|\u827e恩葛朗特|\u8ff7宫饭|眼魔|\u593a心魔|\u5409斯洋基|\u5251湾|\u535a德之门/i;

const FORBIDDEN_SMOOTH_WORD_REGEX =
  /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

function collectJsFilesRecursive(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

function inspectMeshReliefAndColors(rootGroup) {
  const xPlanes = new Set();
  const yPlanes = new Set();
  const zPlanes = new Set();
  const colors = new Set();
  let totalVertices = 0;

  for (const child of rootGroup.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.vertexCount;
    totalVertices += count;

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      const nx = norm[i3];
      const ny = norm[i3 + 1];
      const nz = norm[i3 + 2];
      if (Math.abs(nx) > 0.5) xPlanes.add(Math.round(pos[i3] * 1000));
      if (Math.abs(ny) > 0.5) yPlanes.add(Math.round(pos[i3 + 1] * 1000));
      if (Math.abs(nz) > 0.5) zPlanes.add(Math.round(pos[i3 + 2] * 1000));

      const r = Math.round(col[i3] * 255);
      const g = Math.round(col[i3 + 1] * 255);
      const b = Math.round(col[i3 + 2] * 255);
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

test('pack_c10_roads_bridges_and_waystations passes validateAssetPackDescriptor and validateAssetDiscoveryMeta across all 32 entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(PACK_ID, 'pack_c10_roads_bridges_and_waystations');

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c10_roads_bridges_and_waystations');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'settlement_layouts');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, [
    'SettlementLayoutPlannerBase',
    'ArchitecturalBuildingBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]);

  assert.equal(pack.entries.length, 32);
  assert.equal(BRIDGES_AND_ROADWAYS_ENTRIES.length, 21);
  assert.equal(WAYSTATIONS_AND_WATERWORKS_ENTRIES.length, 11);
  assert.deepEqual(
    ROADS_BRIDGES_WAYSTATIONS_ENTRIES.map((e) => [e.id, e.name]),
    EXPECTED_32_ENTRIES
  );

  const allowedBaseClasses = new Set(pack.baseClassesUsed);
  const seenIds = new Set();
  const seenVariants = new Set();

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'settlement_layouts');
    assert.ok(allowedBaseClasses.has(entry.baseClass));
    assert.ok(entry.id.startsWith('c10_rdw_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c10_rdw_'));
    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);

    const expectedNameKey = `pack.c10.settlement_layouts.${entry.id}.name`;
    const expectedLoreKey = `pack.c10.settlement_layouts.${entry.id}.lore`;
    assert.equal(entry.i18nKey, expectedNameKey);
    assert.equal(entry.i18nLoreKey, expectedLoreKey);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    if (entry.category === 'building') {
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.equal(
        entry.bounds.min.y,
        -2.25,
        `Building ${entry.id} must have -2.25m foundation skirt (got ${entry.bounds.min.y})`
      );
      assert.ok(entry.buildingMeta, `Building ${entry.id} must declare buildingMeta`);
      assert.ok(
        entry.buildingMeta.doorClearWidthM >= 1.8,
        `Building ${entry.id} doorClearWidthM (${entry.buildingMeta.doorClearWidthM}) must be >= 1.8`
      );
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
      assert.ok(entry.buildingMeta.floors.length >= 1);
    } else {
      assert.equal(entry.bounds.min.y, 0);
    }

    // discoveryMeta contract verification (C10 mandatory)
    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object', `${entry.id} missing discoveryMeta`);
    const dmCheck = validateAssetDiscoveryMeta(dm);
    assert.equal(dmCheck.ok, true, `${entry.id} discoveryMeta errors: ${JSON.stringify(dmCheck.errors)}`);
    assert.equal(dm.schemaVersion, 1);
    assert.ok([0, 1, 2].includes(dm.rarityTier), `${entry.id} rarityTier must be 0, 1, or 2`);
    assert.equal(dm.provenanceEligible, false);
    assert.ok(dm.familyId.length > 0);
    assert.ok(dm.variantId.length > 0);
    assert.ok(dm.appearanceSignature.length > 0);
    assert.deepEqual(dm.biomeTags, ['road_network', 'river_crossing', 'countryside']);
    assert.deepEqual(dm.climateTags, ['temperate']);
    assert.deepEqual(dm.cultureTags, ['four_realms_trade_network']);
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, expectedNameKey);
    assert.equal(dm.i18nLoreKey, expectedLoreKey);

    assert.equal(seenVariants.has(dm.variantId), false, `Duplicate variantId ${dm.variantId}`);
    seenVariants.add(dm.variantId);

    for (const forbidden of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(forbidden in dm, false, `Forbidden field "${forbidden}" in ${entry.id}.discoveryMeta`);
    }
  }
});

test('auditPackJsSource, 4-level import isolation, and check-copy-and-ip scan all subpack JS files with 0 errors and 0 warnings', () => {
  const jsFiles = collectJsFilesRecursive(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  const allowedSharedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absFile)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      auditErrors,
      [],
      `auditPackJsSource failed on ${repoRelPath}: ${JSON.stringify(auditErrors)}`
    );

    const copyIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIssues,
      [],
      `check-copy-and-ip reported issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`
    );

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isSameSubpack = imp.resolved.startsWith(
        'src/content/packs/settlement_layouts/roads_bridges_and_waystations/'
      );
      const isAllowedShared = allowedSharedImports.has(imp.resolved);
      assert.equal(
        isSameSubpack || isAllowedShared,
        true,
        `Disallowed import "${imp.resolved}" (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('all 32 names are 2-6 pure CJK chars, lores are 25-60 chars, 0 external IP / \u004dithril, and 0 smooth tokens', () => {
  const pureHanzi2To6 = /^[\u4e00-\u9fff]{2,6}$/;

  for (const entry of pack.entries) {
    assert.equal(
      pureHanzi2To6.test(entry.name),
      true,
      `${entry.id}: name "${entry.name}" (${entry.name.length}) must be 2-6 pure Chinese chars`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: lore length (${entry.lore.length}) must be in [25, 60]: "${entry.lore}"`
    );

    const serialized = JSON.stringify({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      tags: entry.tags,
      discoveryMeta: entry.discoveryMeta,
    });

    assert.equal(
      FORBIDDEN_IP_AND_JARGON_REGEX.test(serialized),
      false,
      `${entry.id} contains forbidden IP or jargon token`
    );
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(serialized),
      false,
      `${entry.id} contains forbidden smooth primitive token`
    );
  }
});

test('WorldContentRegistry registers all 32 polymorphic entities across the 3 allowed base classes', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 32);
  assert.equal(
    registry.settlementPlanners.size +
      registry.buildingArchetypes.size +
      registry.isekaiRelicsAndArtifacts.size,
    32
  );

  for (const p of registry.settlementPlanners.values()) {
    assert.ok(p instanceof SettlementLayoutPlannerBase);
  }
  for (const b of registry.buildingArchetypes.values()) {
    assert.ok(b instanceof ArchitecturalBuildingBase);
  }
  for (const r of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(r instanceof IsekaiRelicAndGuildArtifactBase);
  }

  const loadScope = new ResourceScope('test_c10_roads_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 32);
  loadScope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 32 entries satisfy building >= 22 colors / 10-layer relief / -2.25m skirt and vignette >= 11 colors, 0 floating voxels, and 0-leak dispose()', () => {
  let buildingCount = 0;
  let vignetteCount = 0;

  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });

    assert.equal(handle.assetId, entry.id);
    assert.ok(handle.object3D && handle.object3D.isGroup === true);
    assert.ok(
      handle.object3D.children.length >= 2 && handle.object3D.children.length <= cap.maxDrawCalls,
      `${entry.id} drawCalls=${handle.object3D.children.length} out of [2, ${cap.maxDrawCalls}]`
    );

    const stats = handle.object3D.userData.voxelStats;
    assert.equal(
      stats.prunedFloatingVoxels,
      0,
      `${entry.id} must be natively 6-BFS grounded with 0 pruned floating voxels (got ${stats.prunedFloatingVoxels})`
    );
    assert.equal(stats.floatingVoxelsAfterPrune, 0);

    const raw = inspectMeshReliefAndColors(handle.object3D);
    assert.equal(raw.totalVertices, stats.vertexCount);
    assert.ok(
      raw.totalVertices > 0 &&
        raw.totalVertices <= entry.budget.declaredVertices &&
        raw.totalVertices <= cap.maxVertices,
      `${entry.id} vertexCount=${raw.totalVertices} exceeds budget ${entry.budget.declaredVertices}/${cap.maxVertices}`
    );

    if (entry.category === 'building') {
      buildingCount += 1;
      assert.equal(
        stats.boundsMinY,
        -2.25,
        `${entry.id} building skirt min.y must be -2.25m (got ${stats.boundsMinY})`
      );
      assert.ok(raw.xDepthPlanes >= 10, `${entry.id} xDepthPlanes=${raw.xDepthPlanes} < 10`);
      assert.ok(raw.zDepthPlanes >= 10, `${entry.id} zDepthPlanes=${raw.zDepthPlanes} < 10`);
      assert.ok(raw.yElevationPlanes >= 10, `${entry.id} yElevationPlanes=${raw.yElevationPlanes} < 10`);
      assert.ok(
        raw.distinctColors >= 22 && stats.exposedColorCount >= 22,
        `Building ${entry.id} must expose >= 22 distinct colors, got ${raw.distinctColors}`
      );
    } else {
      vignetteCount += 1;
      assert.equal(stats.boundsMinY, 0, `${entry.id} vignette min.y must be 0`);
      assert.ok(
        raw.distinctColors >= 11 && stats.exposedColorCount >= 11,
        `Vignette ${entry.id} must expose >= 11 distinct colors, got ${raw.distinctColors}`
      );
      assert.ok(handle.object3D.children.length <= 2);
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
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    scope.dispose();
  }

  assert.equal(buildingCount, 14);
  assert.equal(vignetteCount, 18);
});
