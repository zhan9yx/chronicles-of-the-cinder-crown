/**
 * @file tests/packs/c7/mh_apex_monsters_and_gear.test.js
 * Verification suite for Wave 7 Round C7 + Resculpt Wave R1-04 (`pack_c7_mh_apex_monsters_and_gear`):
 * 16 Apex Hunting Monster Families across 5 Extreme Ecological Zones
 * (16 Apex Monsters + 16 Breakable Parts + 16 Monster-Material Weapons & Route-C Armors = 48 items),
 * all sculpted via `VoxelCraftKernel` (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  APEX_GEAR_ENTRIES,
  APEX_MONSTER_ENTRIES,
  APEX_PART_ENTRIES,
  FIVE_EXTREME_HABITAT_ZONES,
  PACK_ID,
  pack,
} from '../../../src/content/packs/monsters/mh_apex_monsters_and_gear/index.js';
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
  'src/content/packs/monsters/mh_apex_monsters_and_gear'
);

const LOCKED_16_APEX_FAMILIES = [
  // 1. 雪原冻土家族 (3)
  { slug: 'icecrown_mammoth', zone: 'tundra_permafrost', monsterZh: '冰冠猛犸兽', partZh: '猛犸冻长牙', gearZh: '冻牙重战锤', gearCat: 'weapon_tool' },
  { slug: 'frostwing_icedrake', zone: 'tundra_permafrost', monsterZh: '霜翼冰脊龙', partZh: '冰脊霜翼膜', gearZh: '霜翼斩太刀', gearCat: 'weapon_tool' },
  { slug: 'avalanche_sabertooth', zone: 'tundra_permafrost', monsterZh: '雪崩剑齿豹', partZh: '剑齿寒霜牙', gearZh: '寒牙双刺刃', gearCat: 'weapon_tool' },
  // 2. 大漠黄沙家族 (3)
  { slug: 'sandstorm_hornwhale', zone: 'great_sand_sea', monsterZh: '沙暴角鲸兽', partZh: '沙鲸螺旋角', gearZh: '沙鲸螺旋枪', gearCat: 'weapon_tool' },
  { slug: 'goldplate_scorpking', zone: 'great_sand_sea', monsterZh: '金甲巨钳蝎', partZh: '巨蝎鎏金螯', gearZh: '金螯重塔盾', gearCat: 'weapon_tool' },
  { slug: 'redsand_frilldrake', zone: 'great_sand_sea', monsterZh: '赤砂扇颈龙', partZh: '扇龙隔热褶', gearZh: '扇龙隔热氅', gearCat: 'garment' },
  // 3. 深海怒潮家族 (3)
  { slug: 'riptide_seawyrm', zone: 'abyssal_storm_sea', monsterZh: '怒潮海蛇龙', partZh: '海蛇逆浪鳞', gearZh: '海蛇破浪弓', gearCat: 'weapon_tool' },
  { slug: 'ironbeak_hammershark', zone: 'abyssal_storm_sea', monsterZh: '铁吻锤头鲛', partZh: '锤鲛铁骨吻', gearZh: '铁吻碎甲锤', gearCat: 'weapon_tool' },
  { slug: 'coralback_seaturtle', zone: 'abyssal_storm_sea', monsterZh: '珊甲巨海龟', partZh: '海龟珊瑚背', gearZh: '珊甲护胸铠', gearCat: 'garment' },
  // 4. 火山熔岩家族 (4)
  { slug: 'magmacrown_tyrant', zone: 'volcanic_magma_rift', monsterZh: '熔冠暴君蜥', partZh: '暴蜥熔岩冠', gearZh: '熔冠重战盔', gearCat: 'garment' },
  { slug: 'ashplume_firebird', zone: 'volcanic_magma_rift', monsterZh: '灰烬火翼鸟', partZh: '火鸟余烬羽', gearZh: '余烬羽披风', gearCat: 'garment' },
  { slug: 'blacksteel_taildrake', zone: 'volcanic_magma_rift', monsterZh: '黑钢锤尾龙', partZh: '锤龙黑钢尾', gearZh: '黑钢断尾剑', gearCat: 'weapon_tool' },
  { slug: 'brimstone_twinsalamander', zone: 'volcanic_magma_rift', monsterZh: '硫火双头鲵', partZh: '双鲵硫毒囊', gearZh: '硫火双刃戟', gearCat: 'weapon_tool' },
  // 5. 幽暗地底家族 (3)
  { slug: 'crystalcluster_blinddrake', zone: 'subterranean_gloom_cavern', monsterZh: '晶簇盲眼龙', partZh: '盲龙共鸣晶', gearZh: '共鸣晶法袍', gearCat: 'garment' },
  { slug: 'gloomfungus_scythebug', zone: 'subterranean_gloom_cavern', monsterZh: '幽蕈巨镰虫', partZh: '镰虫锯齿甲', gearZh: '镰虫轻护腿', gearCat: 'garment' },
  { slug: 'darkmagnet_armorrhino', zone: 'subterranean_gloom_cavern', monsterZh: '暗磁重甲犀', partZh: '磁犀重铁角', gearZh: '磁角重弩炮', gearCat: 'weapon_tool' },
];

const ALLOWED_PART_SLOTS = new Set([
  'horn',
  'tail',
  'carapace',
  'wing_membrane',
  'venom_sac',
  'jaw',
]);

const FORBIDDEN_EXTERNAL_IP_REGEX =
  /rathalos|rathian|nergigante|zinogre|tigrex|diablos|lagiacrus|fatalis|owlbear|beholder|mind[\s_-]*flayer|illithid|githyanki|aincrad|ilfang|gleam[\s_-]*eyes|chocobo|moogle|rimuru|dungeon[\s_-]*meshi|\bmithril\b|雄火龙|雌火龙|灭尽龙|雷狼龙|轰龙|角龙|眼魔|\u593a心魔|\u5409斯洋基|\u827e恩葛朗特|\u4f0a尔方格|\u95ea耀魔眼|\u9646行鸟|莫古力|利姆鲁|\u8ff7宫饭/i;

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

test('pack_c7_mh_apex_monsters_and_gear passes validateAssetPackDescriptor 100% with 48 domain=monsters entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(PACK_ID, 'pack_c7_mh_apex_monsters_and_gear');

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c7_mh_apex_monsters_and_gear');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'monsters');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, [
    'IsekaiMonsterEcologyArchetypeBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]);

  assert.equal(pack.entries.length, 48);
  assert.equal(APEX_MONSTER_ENTRIES.length, 16);
  assert.equal(APEX_PART_ENTRIES.length, 16);
  assert.equal(APEX_GEAR_ENTRIES.length, 16);

  const seenIds = new Set();
  const seenIcons = new Set();
  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'monsters', `${entry.id} must have domain='monsters'`);
    assert.ok(entry.id.startsWith('c7_apex_'), `${entry.id} must start with c7_apex_`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c7_apex_'));
    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenIcons.has(entry.iconRecipe.recipeId), false);
    seenIds.add(entry.id);
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.equal(entry.i18nKey, `pack.c7.monsters.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c7.monsters.${entry.id}.lore`);
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.geometryMode, 'greedy_micro_voxel');
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(
      entry.budget.voxelSizeMeters <= 0.075,
      `${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be <= 0.075m`
    );
  }
});

test('auditPackJsSource, 4-level import isolation, and check-copy-and-ip scan all subpack JS files with 0 errors and 0 warnings', () => {
  const jsFiles = collectJsFilesRecursive(PACK_DIR);
  assert.equal(jsFiles.length, 5);

  const allowedSharedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    'src/core/VoxelV3SurfaceCraft.js',
    'src/core/VoxelV3Anatomy.js',
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absFile).split(path.sep).join('/');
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
      const isSameSubpack = imp.resolved.startsWith('src/content/packs/monsters/mh_apex_monsters_and_gear/');
      const isAllowedShared = allowedSharedImports.has(imp.resolved);
      assert.equal(
        isSameSubpack || isAllowedShared,
        true,
        `Disallowed import "${imp.resolved}" (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('all 48 entries enforce 2-6 CJK name length (<= 5 chars), 25-60 char grounded lore, 0 external IP, and 0 smooth tokens', () => {
  const pureHanzi2To6 = /^[\u4e00-\u9fff]{2,6}$/;

  for (const entry of pack.entries) {
    assert.equal(
      pureHanzi2To6.test(entry.name) && entry.name.length <= 5,
      true,
      `${entry.id}: name "${entry.name}" (${entry.name.length}) must be 2-5 pure Chinese chars`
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
    }
  }
});

test('5 extreme ecological zones, 16 1:1:1 monster-part-gear closed loops, and 6 Route-C garments validate completely', async () => {
  const monsterBySlug = new Map(APEX_MONSTER_ENTRIES.map((e) => [e.apexEcologyMeta.apexFamilySlug, e]));
  const partBySlug = new Map(APEX_PART_ENTRIES.map((e) => [e.breakablePartMeta.apexFamilySlug, e]));
  const gearBySlug = new Map(APEX_GEAR_ENTRIES.map((e) => [e.apexForgeMeta.apexFamilySlug, e]));

  assert.equal(monsterBySlug.size, 16);
  assert.equal(partBySlug.size, 16);
  assert.equal(gearBySlug.size, 16);

  const zoneCounts = {};
  let weaponCount = 0;
  let garmentCount = 0;

  for (const expected of LOCKED_16_APEX_FAMILIES) {
    const m = monsterBySlug.get(expected.slug);
    const p = partBySlug.get(expected.slug);
    const g = gearBySlug.get(expected.slug);

    assert.ok(m, `Missing monster for family ${expected.slug}`);
    assert.ok(p, `Missing breakable part for family ${expected.slug}`);
    assert.ok(g, `Missing forged gear for family ${expected.slug}`);

    assert.equal(m.name, expected.monsterZh);
    assert.equal(p.name, expected.partZh);
    assert.equal(g.name, expected.gearZh);
    assert.equal(g.category, expected.gearCat);

    // 1:1:1 Cross-reference closed loop assertions
    assert.equal(m.apexEcologyMeta.habitatZone, expected.zone);
    assert.equal(m.apexEcologyMeta.breakablePartId, p.id);
    assert.equal(m.apexEcologyMeta.forgedGearId, g.id);
    assert.ok(ALLOWED_PART_SLOTS.has(p.breakablePartMeta.partSlot), `Invalid partSlot ${p.breakablePartMeta.partSlot}`);
    assert.ok(p.breakablePartMeta.breakDamageType.length > 0);
    assert.equal(g.apexForgeMeta.sourcePartId, p.id);
    assert.ok(g.apexForgeMeta.gearRole.length > 0);

    zoneCounts[expected.zone] = (zoneCounts[expected.zone] || 0) + 1;

    if (g.category === 'garment') {
      garmentCount += 1;
      const gm = g.garmentMeta;
      assert.ok(gm && FASHION_SLOTS.includes(gm.slot));
      assert.ok(gm.bodyMask.length >= 1 && gm.bodyMask.every((r) => BODY_REGIONS.includes(r)));
      assert.ok(gm.requiredBones.length >= 2);

      const hints = g.hybridRenderHints;
      assert.ok(hints && typeof hints === 'object');
      assert.equal(hints.renderRoute, 'route_c_hybrid_ready');
      assert.ok(Array.isArray(hints.softClothZones) && hints.softClothZones.length >= 1);
      assert.ok(Array.isArray(hints.rigidVoxelZones) && hints.rigidVoxelZones.length >= 1);
      assert.ok(Array.isArray(hints.anchorSockets) && hints.anchorSockets.length >= 2);
      assert.ok(Array.isArray(hints.expressionBlendTags) && hints.expressionBlendTags.length >= 2);
      assert.ok(typeof hints.materialFinish === 'string' && hints.materialFinish.length >= 10);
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
  assert.deepEqual(Object.keys(zoneCounts).sort(), [...FIVE_EXTREME_HABITAT_ZONES].sort());
  assert.deepEqual(zoneCounts, {
    tundra_permafrost: 3,
    great_sand_sea: 3,
    abyssal_storm_sea: 3,
    volcanic_magma_rift: 4,
    subterranean_gloom_cavern: 3,
  });

  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 48);
  assert.deepEqual(report.byBaseClass, {
    IsekaiMonsterEcologyArchetypeBase: 16,
    IsekaiRelicAndGuildArtifactBase: 32,
  });
  assert.equal(registry.isekaiMonsterEcologies.size, 16);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 32);

  for (const m of APEX_MONSTER_ENTRIES) {
    assert.ok(registry.isekaiMonsterEcologies.get(m.id) instanceof IsekaiMonsterEcologyArchetypeBase);
  }
  for (const item of [...APEX_PART_ENTRIES, ...APEX_GEAR_ENTRIES]) {
    assert.ok(registry.isekaiRelicsAndArtifacts.get(item.id) instanceof IsekaiRelicAndGuildArtifactBase);
  }

  const loadScope = new ResourceScope('test_c7_apex_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 48);
  loadScope.dispose();
  assert.equal(loadScope.disposed, true);
});

test('buildVisual(ctx) constructs V2 sculpted Baked-AO meshes within budget for all 48 entries (including #6 Frostwing 6.7m wingspan) and disposes with 0 leaks', () => {
  const scope = new ResourceScope('test_c7_apex_visuals');

  // Exercise every original budget renderer, including the dual-tier entries.
  for (const asset of pack.entries) {
    const entry = asset.budgetVariant ?? asset;
    const handle = entry.buildVisual({ scope, variantSeed: 5, lod: 0 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted', `${entry.id} must report craftTier='v2_sculpted'`);
    assert.equal(handle.isDisposed(), false);

    const root = handle.object3D;
    assert.equal(root.isObject3D, true);
    assert.equal(root.isGroup, true);
    assert.ok(root.children.length >= 2, `${entry.id} must emit multi-material submeshes`);

    const s0 = handle.stats;
    assert.equal(s0.craftTier, 'v2_sculpted');
    assert.equal(s0.hasBakedAO, true, `${entry.id} must bake 26-neighbor vertex AO`);
    assert.equal(s0.floatingVoxelCount, 0, `${entry.id} must prune all disconnected floating voxels`);
    assert.equal(s0.bounds.min.y, 0, `${entry.id} must sit grounded at y = 0`);
    assert.deepEqual(entry.bounds, s0.bounds, `${entry.id} entry.bounds must match sculpted visual bounds`);

    assert.ok(
      s0.distinctColorCount >= 7,
      `${entry.id} must have >= 7 distinct shades, got ${s0.distinctColorCount}`
    );

    const vs = entry.budget.voxelSizeMeters;
    if (entry.category === 'creature') {
      assert.equal(entry.creatureMeta.voxelSizeMeters, vs);
      assert.ok(vs >= 0.055 && vs <= 0.072, `${entry.id} creature voxelSizeMeters (${vs}) must be in [0.055, 0.072]`);
      assert.ok(s0.vertexCount >= 3200 && s0.vertexCount <= 8000, `${entry.id} creature vertices (${s0.vertexCount}) out of [3200, 8000]`);
    } else if (entry.category === 'weapon_tool') {
      assert.ok(vs >= 0.014 && vs <= 0.020, `${entry.id} weapon voxelSizeMeters (${vs}) must be in [0.014, 0.020]`);
      assert.ok(s0.vertexCount >= 1600 && s0.vertexCount <= 3000, `${entry.id} weapon vertices (${s0.vertexCount}) out of [1600, 3000]`);
    } else if (entry.category === 'garment') {
      assert.ok(vs >= 0.022 && vs <= 0.030, `${entry.id} garment voxelSizeMeters (${vs}) must be in [0.022, 0.030]`);
      assert.ok(s0.vertexCount >= 1600 && s0.vertexCount <= 4200, `${entry.id} garment vertices (${s0.vertexCount}) out of [1600, 4200]`);
    } else {
      assert.ok(vs >= 0.020 && vs <= 0.035, `${entry.id} relic part voxelSizeMeters (${vs}) must be in [0.020, 0.035]`);
      assert.ok(s0.vertexCount >= 1600 && s0.vertexCount <= 3200, `${entry.id} relic part vertices (${s0.vertexCount}) out of [1600, 3200]`);
    }

    if (entry.id === 'c7_apex_frostwing_icedrake' || entry.id === 'c7_apex_ashplume_firebird') {
      const wingspanM = +(s0.bounds.max.x - s0.bounds.min.x).toFixed(4);
      assert.ok(
        wingspanM >= 5.6 && wingspanM <= 7.8,
        `${entry.id} spread wingspan (${wingspanM}m) must be in [5.6, 7.8]m`
      );
    }

    assert.ok(
      s0.steppedPrimitives > 0 &&
        s0.steppedPrimitives <= entry.budget.declaredPrimitives &&
        s0.steppedPrimitives <= entry.budget.maxPrimitives,
      `${entry.id} steppedPrimitives (${s0.steppedPrimitives}) exceeds budget (${entry.budget.declaredPrimitives})`
    );
    assert.ok(
      s0.vertexCount > 0 &&
        s0.vertexCount <= entry.budget.declaredVertices &&
        s0.vertexCount <= entry.budget.maxVertices,
      `${entry.id} vertexCount (${s0.vertexCount}) exceeds budget (${entry.budget.declaredVertices})`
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
    assert.ok(s1.vertexCount < s0.vertexCount, `LOD 1 must reduce vertices on ${entry.id}`);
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
