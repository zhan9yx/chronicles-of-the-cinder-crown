/**
 * @file tests/packs/c6/mh_monster_forged_gear.test.js
 * Unit, contract, source-hygiene, anti-AI plain naming, IP cleanliness,
 * 24-monster pairing, Route-C garment hybridRenderHints, and micro-voxel visual
 * verification suite for Round C6 Agent 5 (`pack_c6_mh_monster_forged_gear`).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  MONSTER_ARMOR_ENTRIES,
  MONSTER_WEAPON_ENTRIES,
  PACK_ID,
  TWENTY_FOUR_SOURCE_MONSTERS,
  WEAPON_ARCHETYPES,
  pack,
} from '../../../src/content/packs/weapons_tools/mh_monster_forged_gear/index.js';
import {
  BODY_REGIONS,
  FASHION_SLOTS,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/weapons_tools/mh_monster_forged_gear'
);

const EXPECTED_24_MONSTER_SLUGS = [
  'cragback_lizard',
  'frosthorn_stag',
  'redscale_wyvern',
  'mire_king_crab',
  'prism_beetle',
  'shadow_strigibear',
  'thunder_mane_lion',
  'magmacore_tortoise',
  'thorn_sand_scorpion',
  'mist_scythe_mantis',
  'gale_crest_hawk',
  'obsidian_boar',
  'silversilk_spider',
  'mossback_bear',
  'venomcrest_salamander',
  'goldhorn_sandwyrm',
  'abyss_lantern_shark',
  'whitefur_snow_ape',
  'ironscale_pangolin',
  'gloomglow_medusa',
  'redhorn_aurochs',
  'greywing_stonebeast',
  'sandstone_boa',
  'jadescale_waterbeast',
];

const EXPECTED_8_ARCHETYPES = [
  'warhammer',
  'greatsword',
  'katana',
  'greatshield',
  'lance',
  'twin_blades',
  'arcane_staff',
  'composite_bow',
];

const FORBIDDEN_EXTERNAL_IP_REGEX =
  /rathalos|nergigante|zinogre|owlbear|beholder|mind[\s_-]*flayer|illithid|githyanki|aincrad|chocobo|moogle|rimuru|dungeon[\s_-]*meshi|雄火龙|火龙王|灭尽龙|雷狼龙|枭熊|眼魔|\u593a心魔|灵吸怪|\u5409斯洋基|\u827e恩葛朗特|\u9646行鸟|莫古力|利姆鲁|\u8ff7宫饭/i;

const FORBIDDEN_SMOOTH_WORD_REGEX =
  /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

function assertUnitQuaternion(quat, label) {
  assert.ok(quat && typeof quat === 'object', `${label}: missing quaternion`);
  const norm = Math.hypot(quat.x, quat.y, quat.z, quat.w);
  assert.ok(
    Math.abs(norm - 1.0) < 1e-5,
    `${label}: quaternion norm must be 1.0, got ${norm}`
  );
}

test('pack_c6_mh_monster_forged_gear passes validateAssetPackDescriptor 100% with 0 errors', () => {
  assert.equal(defaultPack, pack);
  assert.equal(PACK_ID, 'pack_c6_mh_monster_forged_gear');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c6_mh_monster_forged_gear');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'weapons_tools');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 32);
  assert.equal(MONSTER_WEAPON_ENTRIES.length, 24);
  assert.equal(MONSTER_ARMOR_ENTRIES.length, 8);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 validation errors, got: ${JSON.stringify(validation.errors)}`
  );
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenRecipes = new Set();
  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'weapons_tools');
    assert.ok(entry.id.startsWith('c6_mhg_'), `${entry.id} must start with c6_mhg_`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c6_mhg_'),
      `${entry.iconRecipe.recipeId} must start with icon_c6_mhg_`
    );
    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    seenIds.add(entry.id);
    seenRecipes.add(entry.iconRecipe.recipeId);
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.geometryMode, 'greedy_micro_voxel');
    assert.equal(entry.budget.usesSmoothPrimitives, false);
  }
});

test('auditPackJsSource scans all JS files in mh_monster_forged_gear with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.length >= 5);

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `weapons_tools/mh_monster_forged_gear/${fileName}`;
    const repoRelPath = `src/content/packs/weapons_tools/mh_monster_forged_gear/${fileName}`;
    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      errors,
      [],
      `Expected 0 hygiene/import violations in ${repoRelPath}, got: ${JSON.stringify(errors)}`
    );
    assert.equal(
      source.includes('\u00b7'),
      false,
      `${repoRelPath} must contain zero middle-dot characters`
    );
  }
});

test('all 32 entries satisfy 2-6 char plain Chinese naming, 25-60 char grounded lore, 0 external IP nouns, and 0 smooth tokens', () => {
  const pureHanzi2To6 = /^[\u4e00-\u9fff]{2,6}$/;

  for (const entry of pack.entries) {
    assert.ok(
      entry.name.length >= 2 && entry.name.length <= 6 && pureHanzi2To6.test(entry.name),
      `${entry.id}: name "${entry.name}" (${entry.name.length}) must be 2-6 pure Chinese chars`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: lore length (${entry.lore.length}) must be within [25, 60]: "${entry.lore}"`
    );

    const ipFields = [
      entry.id,
      entry.name,
      entry.nameEn,
      entry.lore,
      ...entry.tags,
    ];
    for (const val of ipFields) {
      assert.equal(
        FORBIDDEN_EXTERNAL_IP_REGEX.test(val),
        false,
        `${entry.id}: forbidden external IP term detected in "${val}"`
      );
      assert.equal(
        FORBIDDEN_SMOOTH_WORD_REGEX.test(val),
        false,
        `${entry.id}: forbidden smooth primitive word detected in "${val}"`
      );
    }

    if (entry.hybridRenderHints) {
      const serializedHints = JSON.stringify(entry.hybridRenderHints);
      assert.equal(
        FORBIDDEN_SMOOTH_WORD_REGEX.test(serializedHints),
        false,
        `${entry.id}: hybridRenderHints must not reference smooth geometry words: ${serializedHints}`
      );
    }
  }
});

test('100% coverage of all 24 Agent-4 sourceMonsterSlugs, 8 weapon archetypes, and 8 Route-C monster armors', async () => {
  // 24 weapons pair 1-to-1 with all 24 monsters
  const weaponSlugs = MONSTER_WEAPON_ENTRIES.map(
    (e) => e.monsterForgeMeta.sourceMonsterSlug
  );
  assert.deepEqual([...weaponSlugs], EXPECTED_24_MONSTER_SLUGS);
  assert.deepEqual([...TWENTY_FOUR_SOURCE_MONSTERS], EXPECTED_24_MONSTER_SLUGS);
  assert.equal(new Set(weaponSlugs).size, 24);

  // All 8 weapon archetypes covered
  const coveredArchetypes = new Set(
    MONSTER_WEAPON_ENTRIES.map((e) => e.monsterForgeMeta.weaponArchetype)
  );
  assert.deepEqual([...coveredArchetypes].sort(), [...EXPECTED_8_ARCHETYPES].sort());
  assert.deepEqual([...WEAPON_ARCHETYPES].sort(), [...EXPECTED_8_ARCHETYPES].sort());

  for (const wep of MONSTER_WEAPON_ENTRIES) {
    assert.equal(wep.category, 'weapon_tool');
    assert.equal(wep.budget.maxPrimitives, 64);
    assert.equal(wep.budget.maxVertices, 3000);
    assert.equal(wep.budget.maxDrawCalls, 2);
    assert.ok(wep.attachmentProfile && wep.gripSockets.length >= 2);
    assertUnitQuaternion(wep.attachmentProfile.primaryGrip.rotation, `${wep.id}.primaryGrip`);
    assertUnitQuaternion(wep.attachmentProfile.stowGrip.rotation, `${wep.id}.stowGrip`);
    if (wep.attachmentProfile.secondaryGrip) {
      assertUnitQuaternion(
        wep.attachmentProfile.secondaryGrip.rotation,
        `${wep.id}.secondaryGrip`
      );
    }
    assert.ok(
      typeof wep.monsterForgeMeta.sourceMonsterName === 'string' &&
        wep.monsterForgeMeta.sourceMonsterName.length >= 2
    );
    assert.ok(
      typeof wep.monsterForgeMeta.sourcePartName === 'string' &&
        wep.monsterForgeMeta.sourcePartName.length >= 4
    );
  }

  // 8 monster armors validate garmentMeta + Route-C hybridRenderHints
  const expectedMonsterSet = new Set(EXPECTED_24_MONSTER_SLUGS);
  for (const arm of MONSTER_ARMOR_ENTRIES) {
    assert.equal(arm.category, 'garment');
    assert.equal(arm.budget.maxPrimitives, 84);
    assert.equal(arm.budget.maxVertices, 4200);
    assert.equal(arm.budget.maxDrawCalls, 2);
    assert.ok(expectedMonsterSet.has(arm.monsterForgeMeta.sourceMonsterSlug));

    const gm = arm.garmentMeta;
    assert.ok(gm && FASHION_SLOTS.includes(gm.slot), `${arm.id}: invalid slot ${gm?.slot}`);
    assert.ok(gm.bodyMask.length >= 1 && gm.bodyMask.every((r) => BODY_REGIONS.includes(r)));
    assert.ok(gm.requiredBones.length >= 2);

    const hints = arm.hybridRenderHints;
    assert.ok(hints && typeof hints === 'object', `${arm.id}: missing hybridRenderHints`);
    assert.ok(Array.isArray(hints.softClothZones) && hints.softClothZones.length >= 1);
    assert.ok(Array.isArray(hints.anchorSockets) && hints.anchorSockets.length >= 2);
    assert.ok(
      Array.isArray(hints.expressionBlendTags) && hints.expressionBlendTags.length >= 2
    );
    assert.ok(
      typeof hints.materialFinish === 'string' && hints.materialFinish.length >= 8
    );
  }

  // WorldContentRegistry & D&D economic caps
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 32);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 32);

  for (const entry of pack.entries) {
    assert.ok(entry.equipmentMeta.enchantmentBonus <= 3);
    assert.ok(entry.equipmentMeta.sellPrice <= 0.75 * entry.equipmentMeta.buyPrice);
  }

  const loadScope = new ResourceScope('test_c6_mhg_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 32);
  loadScope.dispose();
});

test('buildVisual constructs 3D y=0 grounded monster-anatomical micro-voxel meshes for all 32 entries and disposes with 0 leaks', () => {
  const scope = new ResourceScope('test_c6_mhg_visuals');
  const handles = [];

  // Exercise every original budget renderer, including the dual-tier entries.
  for (const asset of pack.entries) {
    const entry = asset.budgetVariant ?? asset;
    const handle = entry.buildVisual({ scope });
    handles.push(handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.equal(handle.disposed, false);
    if (entry.category === 'weapon_tool') {
      assert.ok(entry.budget.voxelSizeMeters >= 0.014 && entry.budget.voxelSizeMeters <= 0.020);
      assert.ok(handle.stats.vertexCount >= 1000 && handle.stats.vertexCount <= 2600);
    } else {
      assert.ok(entry.budget.voxelSizeMeters >= 0.022 && entry.budget.voxelSizeMeters <= 0.030);
      assert.ok(handle.stats.vertexCount >= 850 && handle.stats.vertexCount <= 2400);
    }

    const ud = handle.object3D.userData;
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.equal(ud.computedBounds.min.y, 0);
    assert.equal(ud.hasThreeDimensionalRelief, true, `${entry.id} must have 3D relief`);
    assert.ok(ud.distinctColorCount >= 5, `${entry.id} must exhibit monster color layers`);

    const primCap = entry.category === 'garment' ? 84 : 64;
    const vertCap = entry.category === 'garment' ? 4200 : 3000;
    assert.ok(
      ud.primitiveCount >= 14 &&
        ud.primitiveCount <= entry.budget.declaredPrimitives &&
        ud.primitiveCount <= primCap,
      `${entry.id}: primitiveCount ${ud.primitiveCount} exceeded cap ${primCap}`
    );
    assert.ok(
      ud.vertexCount >= 180 &&
        ud.vertexCount <= entry.budget.declaredVertices &&
        ud.vertexCount <= vertCap,
      `${entry.id}: vertexCount ${ud.vertexCount} exceeded cap ${vertCap}`
    );
    assert.equal(ud.drawCallCount, 2);
    assert.equal(handle.object3D.children.length, 2);

    for (const corner of ['min', 'max']) {
      for (const axis of ['x', 'y', 'z']) {
        assert.ok(
          Math.abs(ud.computedBounds[corner][axis] - entry.bounds[corner][axis]) <= 1e-3,
          `${entry.id}: computedBounds.${corner}.${axis} mismatch`
        );
      }
    }
  }

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const handle of handles) {
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
  }
});
