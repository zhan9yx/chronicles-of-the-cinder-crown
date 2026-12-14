/**
 * @file tests/packs/c8/mh_subspecies_and_endgame_gear.test.js
 * Verification suite for Wave 8 Round C8 — Agent 8 (`pack_c8_mh_subspecies_and_endgame_gear`):
 * 16 Subspecies / High-Rank Original Ecological Monsters + 16 Rare Part Drops +
 * 16 Bespoke Endgame Monster Weapons (10) & Route C v2 Armors (6) = 48 V2 Baked-AO items.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  ALLOWED_VARIANT_CLASSIFICATIONS,
  ENDGAME_GEAR_ENTRIES,
  ENDGAME_MONSTER_ENTRIES,
  ENDGAME_PART_ENTRIES,
  PACK_ID,
  pack,
} from '../../../src/content/packs/monsters/mh_subspecies_and_endgame_gear/index.js';
import {
  BODY_REGIONS,
  FASHION_SLOTS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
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
  'src/content/packs/monsters/mh_subspecies_and_endgame_gear'
);

const LOCKED_16_ENDGAME_TRIADS = [
  { slug: 'storm_azurewyvern', monsterZh: '雷暴苍翼龙', partZh: '苍翼蓄电膜', gearZh: '雷翼斩大剑', gearCat: 'weapon_tool' },
  { slug: 'rediron_moltencrab', monsterZh: '赤铁熔甲蟹', partZh: '赤铁巨蟹螯', gearZh: '赤铁重壁盾', gearCat: 'weapon_tool' },
  { slug: 'frostbone_archmammoth', monsterZh: '霜骸古猛犸', partZh: '霜骸弯巨牙', gearZh: '霜骸碎地锤', gearCat: 'weapon_tool' },
  { slug: 'venomfog_plumeserpent', monsterZh: '毒雾飞羽蛇', partZh: '飞蛇剧毒囊', gearZh: '毒羽双曲刃', gearCat: 'weapon_tool' },
  { slug: 'prismhorn_monocular', monsterZh: '晶角独目兽', partZh: '独目折光角', gearZh: '晶角导魔杖', gearCat: 'weapon_tool' },
  { slug: 'embermane_flamelion', monsterZh: '烬鬃炎狮兽', partZh: '炎狮燃火鬃', gearZh: '烬鬃重胸铠', gearCat: 'garment', anchor: 'clavicle_bridge' },
  { slug: 'silvercrest_galehawk', monsterZh: '银冠裂风鹰', partZh: '银冠破风翎', gearZh: '裂风复合弓', gearCat: 'weapon_tool' },
  { slug: 'abyssjaw_lanternwhale', monsterZh: '渊颚灯笼鲸', partZh: '渊鲸诱光须', gearZh: '渊光长披风', gearCat: 'garment', anchor: 'clavicle_bridge' },
  { slug: 'jadeplate_pangolord', monsterZh: '翠甲穿山兽', partZh: '翠甲叠鳞片', gearZh: '翠鳞突刺枪', gearCat: 'weapon_tool' },
  { slug: 'thunderhoof_violetstag', monsterZh: '雷蹄紫角鹿', partZh: '紫鹿引雷角', gearZh: '紫角斩太刀', gearCat: 'weapon_tool' },
  { slug: 'obsidian_magmaape', monsterZh: '黑曜熔拳猿', partZh: '熔拳黑曜甲', gearZh: '黑曜重战衣', gearCat: 'garment', anchor: 'spine_upper' },
  { slug: 'quicksand_goldmantis', monsterZh: '流沙金镰虫', partZh: '金镰锯齿刃', gearZh: '金镰双战刃', gearCat: 'weapon_tool' },
  { slug: 'rimefeather_nightstrigid', monsterZh: '凝霜夜枭兽', partZh: '夜枭无声羽', gearZh: '霜羽潜行氅', gearCat: 'garment', anchor: 'clavicle_bridge' },
  { slug: 'starfall_prismdrake', monsterZh: '星陨晶脊龙', partZh: '星陨龙晶核', gearZh: '星晶重战盔', gearCat: 'garment', anchor: 'head_occipital' },
  { slug: 'blackmire_polyboa', monsterZh: '黑沼多头蟒', partZh: '黑沼再生皮', gearZh: '沼蟒重弩炮', gearCat: 'weapon_tool' },
  { slug: 'galewing_dunefish', monsterZh: '飓翼沙海鳐', partZh: '沙鳐浮空鳍', gearZh: '飓翼轻护腿', gearCat: 'garment', anchor: 'pelvis_back' },
];

const ALLOWED_ROUTE_C_V2_ANCHOR_BONES = new Set([
  'clavicle_bridge',
  'spine_upper',
  'pelvis_back',
  'neck_base',
  'head_crown',
  'head_occipital',
]);

const FORBIDDEN_EXTERNAL_IP_REGEX =
  /rathalos|rathian|nergigante|zinogre|tigrex|diablos|lagiacrus|fatalis|kushala|teostra|kirin|owlbear|beholder|mind[\s_-]*flayer|illithid|githyanki|aincrad|ilfang|gleam[\s_-]*eyes|chocobo|moogle|rimuru|dungeon[\s_-]*meshi|\bmithril\b|雄火龙|雌火龙|灭尽龙|钢龙|炎王龙|麒麟|雷狼龙|轰龙|角龙|眼魔|\u593a心魔|\u5409斯洋基|\u827e恩葛朗特|\u4f0a尔方格|\u95ea耀魔眼|\u9646行鸟|莫古力|利姆鲁|\u8ff7宫饭|秘银/i;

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

function assertUnitQuaternion(quat, label) {
  assert.ok(quat && typeof quat === 'object', `${label}: missing quaternion`);
  const norm = Math.hypot(quat.x, quat.y, quat.z, quat.w);
  assert.ok(Math.abs(norm - 1.0) < 1e-5, `${label}: quaternion norm must be 1.0`);
}

test('pack_c8_mh_subspecies_and_endgame_gear passes validateAssetPackDescriptor 100% with 48 domain=monsters entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(PACK_ID, 'pack_c8_mh_subspecies_and_endgame_gear');

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c8_mh_subspecies_and_endgame_gear');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'monsters');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, [
    'IsekaiMonsterEcologyArchetypeBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]);

  assert.equal(pack.entries.length, 48);
  assert.equal(ENDGAME_MONSTER_ENTRIES.length, 16);
  assert.equal(ENDGAME_PART_ENTRIES.length, 16);
  assert.equal(ENDGAME_GEAR_ENTRIES.length, 16);

  const seenIds = new Set();
  const seenIcons = new Set();
  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'monsters', `${entry.id} must have domain='monsters'`);
    assert.ok(entry.id.startsWith('c8_end_'), `${entry.id} must start with c8_end_`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c8_end_'));
    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenIcons.has(entry.iconRecipe.recipeId), false);
    seenIds.add(entry.id);
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.equal(entry.i18nKey, `pack.c8.monsters.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c8.monsters.${entry.id}.lore`);
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.budget.voxelSizeMeters <= 0.075, `${entry.id}: voxelSizeMeters (${entry.budget.voxelSizeMeters}) exceeds 0.075m`);
    if (entry.creatureMeta) {
      assert.equal(entry.creatureMeta.voxelSizeMeters, entry.budget.voxelSizeMeters);
    }
    assert.equal(entry.budget.geometryMode, 'greedy_micro_voxel');
    assert.equal(entry.budget.usesSmoothPrimitives, false);
  }
});

test('auditPackJsSource, 4-level import isolation, and check-copy-and-ip scan all subpack JS files with 0 errors and 0 warnings', () => {
  const jsFiles = collectJsFilesRecursive(PACK_DIR);
  assert.equal(jsFiles.length, 5);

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
        'src/content/packs/monsters/mh_subspecies_and_endgame_gear/'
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

test('all 48 entries enforce 2-6 CJK name length (5 chars), 25-60 char grounded lore, 0 external IP, and 0 smooth tokens', () => {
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

    const textFields = [
      entry.id,
      entry.i18nKey,
      entry.i18nLoreKey,
      entry.name,
      entry.nameEn,
      entry.lore,
      ...entry.tags,
    ];
    for (const field of textFields) {
      assert.equal(
        FORBIDDEN_EXTERNAL_IP_REGEX.test(field),
        false,
        `${entry.id}: forbidden external IP word detected in "${field}"`
      );
      assert.equal(
        FORBIDDEN_SMOOTH_WORD_REGEX.test(field),
        false,
        `${entry.id}: forbidden smooth primitive word detected in "${field}"`
      );
    }

    if (entry.hybridRenderHints) {
      const serialized = JSON.stringify(entry.hybridRenderHints);
      assert.equal(
        FORBIDDEN_SMOOTH_WORD_REGEX.test(serialized),
        false,
        `${entry.id}: hybridRenderHints contains smooth geometry word: ${serialized}`
      );
      const smoothObjCheck = validateNoSmoothPrimitives(entry.hybridRenderHints);
      assert.equal(smoothObjCheck.ok, true, JSON.stringify(smoothObjCheck.errors));
    }
  }
});

test('16 1:1:1 subspecies-part-gear closed loops and 6 Route-C v2 soft-cloth garments validate completely', async () => {
  const monsterBySlug = new Map(
    ENDGAME_MONSTER_ENTRIES.map((e) => [e.subspeciesEcologyMeta.endgameSpeciesSlug, e])
  );
  const partBySlug = new Map(
    ENDGAME_PART_ENTRIES.map((e) => [e.rarePartMeta.endgameSpeciesSlug, e])
  );
  const gearBySlug = new Map(
    ENDGAME_GEAR_ENTRIES.map((e) => [e.endgameForgeMeta.endgameSpeciesSlug, e])
  );

  assert.equal(monsterBySlug.size, 16);
  assert.equal(partBySlug.size, 16);
  assert.equal(gearBySlug.size, 16);

  let weaponCount = 0;
  let garmentCount = 0;

  for (const expected of LOCKED_16_ENDGAME_TRIADS) {
    const m = monsterBySlug.get(expected.slug);
    const p = partBySlug.get(expected.slug);
    const g = gearBySlug.get(expected.slug);

    assert.ok(m, `Missing subspecies monster for ${expected.slug}`);
    assert.ok(p, `Missing rare part drop for ${expected.slug}`);
    assert.ok(g, `Missing endgame forged gear for ${expected.slug}`);

    assert.equal(m.name, expected.monsterZh);
    assert.equal(p.name, expected.partZh);
    assert.equal(g.name, expected.gearZh);
    assert.equal(g.category, expected.gearCat);

    // 1:1:1 bidirectional closed-loop cross-references
    assert.ok(ALLOWED_VARIANT_CLASSIFICATIONS.includes(m.subspeciesEcologyMeta.variantClassification));
    assert.ok(m.subspeciesEcologyMeta.habitatBiome.length > 0);
    assert.equal(m.subspeciesEcologyMeta.rarePartId, p.id);
    assert.equal(m.subspeciesEcologyMeta.endgameGearId, g.id);

    assert.equal(p.rarePartMeta.sourceMonsterId, m.id);
    assert.equal(p.rarePartMeta.forgesGearId, g.id);
    assert.ok(p.rarePartMeta.partSlot.length > 0);
    assert.ok(p.rarePartMeta.breakCondition.length > 0);

    assert.equal(g.endgameForgeMeta.sourceMonsterId, m.id);
    assert.equal(g.endgameForgeMeta.sourcePartId, p.id);
    assert.ok(g.endgameForgeMeta.gearArchetype.length > 0);

    if (g.category === 'garment') {
      garmentCount += 1;
      const gm = g.garmentMeta;
      assert.ok(gm && FASHION_SLOTS.includes(gm.slot));
      assert.ok(gm.bodyMask.length >= 1 && gm.bodyMask.every((r) => BODY_REGIONS.includes(r)));
      assert.ok(gm.requiredBones.length >= 2);
      assert.ok(gm.shellOffsetMeters > 0 && gm.shellOffsetMeters <= 0.12);

      const hints = g.hybridRenderHints;
      assert.ok(hints && typeof hints === 'object');
      assert.equal(hints.routeVersion, 'route_c_v2');
      assert.equal(hints.colliderProxyType, 'obb_chain');
      assert.equal(hints.anchorBone, expected.anchor);
      assert.ok(ALLOWED_ROUTE_C_V2_ANCHOR_BONES.has(hints.anchorBone));
      assert.ok(hints.stiffness >= 0.18 && hints.stiffness <= 0.72);
      assert.ok(hints.damping >= 0.12 && hints.damping <= 0.55);
      assert.ok(hints.windScale >= 0.35 && hints.windScale <= 1.25);
      assert.ok(hints.collisionRadius >= 0.06 && hints.collisionRadius <= 0.24);
      assert.ok(hints.maxSwingDeg >= 18 && hints.maxSwingDeg <= 62);

      assert.ok(hints.dualDyeMask && typeof hints.dualDyeMask === 'object');
      assert.equal(hints.dualDyeMask.primaryChannel, true);
      assert.equal(hints.dualDyeMask.secondaryChannel, true);
      assert.equal(hints.dualDyeMask.fixedHardwareTrim, true);
      assert.ok(
        [...hints.dualDyeMask.primaryZoneLabel].length >= 2 &&
          [...hints.dualDyeMask.primaryZoneLabel].length <= 14
      );
      assert.ok(
        [...hints.dualDyeMask.secondaryZoneLabel].length >= 2 &&
          [...hints.dualDyeMask.secondaryZoneLabel].length <= 14
      );

      assert.ok(Array.isArray(hints.softClothZones) && hints.softClothZones.length >= 1);
      for (const zone of hints.softClothZones) {
        assert.ok(typeof zone.zoneId === 'string' && zone.zoneId.length > 0);
        assert.ok(ALLOWED_ROUTE_C_V2_ANCHOR_BONES.has(zone.anchorBoneId));
        assert.equal(zone.colliderProxyType, 'obb_chain');
        assert.ok(Array.isArray(zone.swingWeightRange) && zone.swingWeightRange.length === 2);
        assert.ok(zone.swingWeightRange[0] >= 0 && zone.swingWeightRange[0] < zone.swingWeightRange[1]);
        assert.ok(zone.swingWeightRange[1] <= 1);
        assert.ok(zone.stiffness >= 0.18 && zone.stiffness <= 0.72);
        assert.ok(zone.damping >= 0.12 && zone.damping <= 0.55);
        assert.ok(zone.windResponse >= 0.35 && zone.windResponse <= 1.25);
        assert.ok(zone.collisionRadiusM >= 0.06 && zone.collisionRadiusM <= 0.24);
      }

      assert.ok(Array.isArray(hints.expressionBlendTags) && hints.expressionBlendTags.length >= 2);
    } else {
      weaponCount += 1;
      assert.ok(g.attachmentProfile && g.gripSockets.length >= 2);
      assertUnitQuaternion(g.attachmentProfile.primaryGrip.rotation, `${g.id}.primaryGrip`);
      assertUnitQuaternion(g.attachmentProfile.stowGrip.rotation, `${g.id}.stowGrip`);
    }

    assert.ok(g.equipmentMeta.enchantmentBonus <= 3);
    assert.ok(g.equipmentMeta.sellPrice <= 0.75 * g.equipmentMeta.buyPrice);
  }

  assert.equal(weaponCount, 10);
  assert.equal(garmentCount, 6);

  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 48);
  assert.deepEqual(report.byBaseClass, {
    IsekaiMonsterEcologyArchetypeBase: 16,
    IsekaiRelicAndGuildArtifactBase: 32,
  });
  assert.equal(registry.isekaiMonsterEcologies.size, 16);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 32);

  for (const m of ENDGAME_MONSTER_ENTRIES) {
    assert.ok(registry.isekaiMonsterEcologies.get(m.id) instanceof IsekaiMonsterEcologyArchetypeBase);
  }
  for (const item of [...ENDGAME_PART_ENTRIES, ...ENDGAME_GEAR_ENTRIES]) {
    assert.ok(registry.isekaiRelicsAndArtifacts.get(item.id) instanceof IsekaiRelicAndGuildArtifactBase);
  }

  const loadScope = new ResourceScope('test_c8_endgame_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 48);
  loadScope.dispose();
  assert.equal(loadScope.disposed, true);
});

test('buildVisual(ctx) constructs V2 Baked-AO micro-voxel meshes within budget for all 48 entries and disposes with 0 leaks', () => {
  const scope = new ResourceScope('test_c8_endgame_visuals');

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope, variantSeed: 7, lod: 0 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.isDisposed(), false);

    const root = handle.object3D;
    assert.equal(root.isObject3D, true);
    assert.equal(root.isGroup, true);
    assert.equal(root.craftTier, 'v2_sculpted');
    assert.ok(root.children.length >= 2, `${entry.id} must emit multi-material submeshes`);

    const s0 = handle.stats;
    assert.equal(s0.hasBakedAO, true, `${entry.id} must have 26-neighbor Baked Vertex AO`);
    assert.ok(s0.aoModulatedVertexRatio > 0.1, `${entry.id} AO modulation ratio must be > 0.1`);
    assert.equal(
      s0.prunedFloatingVoxels,
      0,
      `${entry.id} must be single-component 6-connected with 0 pruned floating voxels (got ${s0.prunedFloatingVoxels})`
    );
    assert.equal(s0.floatingVoxelCount, 0);
    assert.equal(s0.bounds.min.y, 0, `${entry.id} must sit grounded at y = 0`);
    assert.deepEqual(s0.bounds, entry.bounds, `${entry.id} static bounds must match exact LOD0 mesh bounds`);

    assert.ok(
      s0.distinctColorCount >= 7,
      `${entry.id} must have >= 7 distinct shades, got ${s0.distinctColorCount}`
    );

    assert.ok(
      s0.steppedPrimitives > 0 &&
        s0.steppedPrimitives <= entry.budget.declaredPrimitives &&
        s0.steppedPrimitives <= entry.budget.maxPrimitives,
      `${entry.id} steppedPrimitives (${s0.steppedPrimitives}) exceeds budget (${entry.budget.declaredPrimitives})`
    );
    assert.ok(
      s0.vertexCount >= 1600 &&
        s0.vertexCount <= entry.budget.declaredVertices &&
        s0.vertexCount <= entry.budget.maxVertices,
      `${entry.id} vertexCount (${s0.vertexCount}) out of V2 craft range [1600, ${entry.budget.declaredVertices}]`
    );
    assert.ok(
      s0.drawCalls >= 2 &&
        s0.drawCalls <= entry.budget.declaredDrawCalls &&
        s0.drawCalls <= entry.budget.maxDrawCalls,
      `${entry.id} drawCalls (${s0.drawCalls}) out of budget`
    );

    const prevGeo = root.children[0].geometry;
    const s1 = handle.setLod(1);
    assert.equal(prevGeo.disposed, true);
    assert.ok(
      s1.vertexCount < s0.vertexCount,
      `LOD 1 must reduce vertices on ${entry.id} (lod0=${s0.vertexCount}, lod1=${s1.vertexCount})`
    );
    assert.equal(s1.bounds.min.y, 0);

    const activeGeos = root.children.map((m) => m.geometry);
    handle.dispose();
    handle.dispose();
    assert.equal(handle.isDisposed(), true);
    assert.equal(root.disposed, true);
    assert.equal(root.children.length, 0);
    for (const g of activeGeos) {
      assert.equal(g.disposed, true);
    }
    assert.equal(
      scope.getStats().activeHandles,
      0,
      `Disposing ${entry.id} must leave 0 active handles in ResourceScope`
    );
  }

  scope.dispose();
  assert.equal(scope.getStats().errorsCount, 0);
});
