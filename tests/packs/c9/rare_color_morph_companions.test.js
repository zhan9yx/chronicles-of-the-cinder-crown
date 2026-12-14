/**
 * @file tests/packs/c9/rare_color_morph_companions.test.js
 * Verification suite for Wave 8 Track C Round C9 — Subagent 8/10
 * (`pack_c9_rare_color_morph_companions`):
 * 28 Rare Color-Morph & Hidden-Encounter Mounts (14) and Companion Critters (14).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  PACK_ID,
  RARE_CRITTER_ENTRIES,
  RARE_MOUNT_ENTRIES,
  pack,
} from '../../../src/content/packs/pets/rare_color_morph_companions/index.js';
import {
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  NATURAL_FAUNA_SIZE_TIER_SPECS,
  PET_FIELD_SPECIALTIES,
  PET_LATENT_AFFINITY_DEMEANORS,
  TameablePetArchetypeBase,
  WorldContentRegistry,
  validatePlainNaturalFaunaName,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/pets/rare_color_morph_companions'
);

const EXPECTED_14_MOUNTS = [
  ['c9_pet_whiteear_snow_stag', '白耳雪灵鹿'],
  ['c9_pet_silvermane_plate_steed', '银鬃重甲驹'],
  ['c9_pet_redplume_swift_strider', '赤羽疾走禽'],
  ['c9_pet_blackhorn_plate_rhino', '黑角重甲犀'],
  ['c9_pet_starspot_highland_yak', '星斑高地牛'],
  ['c9_pet_frostblue_mane_wolf', '霜蓝披毛狼'],
  ['c9_pet_copperplate_gear_steed', '铜甲机巧驹'],
  ['c9_pet_coral_bay_camel', '珊瑚海湾驼'],
  ['c9_pet_jadesaddle_grove_elk', '翠鞍林间麋'],
  ['c9_pet_goldstripe_dune_camel', '金纹沙海驼'],
  ['c9_pet_greysail_twinsaddle_mule', '灰帆双鞍骡'],
  ['c9_pet_gloomcrystal_cavern_lizard', '幽晶地底蜥'],
  ['c9_pet_amber_glider_beast', '琥珀滑翔兽'],
  ['c9_pet_redmane_crag_ram', '赤鬃攀岩羊'],
];

const EXPECTED_14_CRITTERS = [
  ['c9_pet_frostblue_snow_fox', '霜蓝小雪狐'],
  ['c9_pet_glazemoss_stone_turtle', '琉璃苔石龟'],
  ['c9_pet_nightglow_gold_owl', '夜光金林鸮'],
  ['c9_pet_crystalwing_rock_gecko', '晶翼小岩蜥'],
  ['c9_pet_snowfluff_lop_rabbit', '雪绒垂耳兔'],
  ['c9_pet_goldcrest_dawn_finch', '金冠报晓雀'],
  ['c9_pet_amberstripe_honey_badger', '琥珀纹蜜獾'],
  ['c9_pet_silverspot_brook_otter', '银斑溪水獭'],
  ['c9_pet_mapleleaf_tail_squirrel', '红叶尾松鼠'],
  ['c9_pet_starspot_float_jelly', '星点浮水母'],
  ['c9_pet_blacknose_truffle_hound', '黑鼻寻宝犬'],
  ['c9_pet_celadon_hermit_crab', '青瓷寄居蟹'],
  ['c9_pet_hearth_tabby_cat', '暖炉虎斑猫'],
  ['c9_pet_jadeplume_chickadee', '翠羽小山雀'],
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
  /chocobo|moogle|mithril|aincrad|dungeon[\s_-]*meshi|beholder|mind[\s_-]*flayer|illithid|githyanki|\u9646行鸟|莫古力|秘银|\u4e09维灵兽|微体素|\u827e恩葛朗特|\u8ff7宫饭|眼魔|\u593a心魔|\u5409斯洋基/i;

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

test('pack_c9_rare_color_morph_companions passes validateAssetPackDescriptor and validateAssetDiscoveryMeta across all 28 entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(PACK_ID, 'pack_c9_rare_color_morph_companions');

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c9_rare_color_morph_companions');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'pets');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, ['TameablePetArchetypeBase']);

  assert.equal(pack.entries.length, 28);
  assert.equal(RARE_MOUNT_ENTRIES.length, 14);
  assert.equal(RARE_CRITTER_ENTRIES.length, 14);

  assert.deepEqual(
    RARE_MOUNT_ENTRIES.map((e) => [e.id, e.name]),
    EXPECTED_14_MOUNTS
  );
  assert.deepEqual(
    RARE_CRITTER_ENTRIES.map((e) => [e.id, e.name]),
    EXPECTED_14_CRITTERS
  );

  const seenIds = new Set();
  const seenVariants = new Set();
  const seenSignatures = new Set();

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'pets');
    assert.equal(entry.category, 'pet');
    assert.equal(entry.baseClass, 'TameablePetArchetypeBase');
    assert.ok(entry.id.startsWith('c9_pet_'), `${entry.id} must start with c9_pet_`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c9_pet_'));
    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);

    const expectedNameKey = `pack.c9.pets.${entry.id}.name`;
    const expectedLoreKey = `pack.c9.pets.${entry.id}.lore`;
    assert.equal(entry.i18nKey, expectedNameKey);
    assert.equal(entry.i18nLoreKey, expectedLoreKey);

    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    // creatureMeta & plain natural naming verification
    const cm = entry.creatureMeta;
    assert.ok(cm && typeof cm === 'object');
    assert.equal(cm.plainNamingVerified, true);
    const plainRes = validatePlainNaturalFaunaName(entry.name);
    assert.equal(plainRes.valid, true, `${entry.id} failed plain naming: ${plainRes.reason}`);
    assert.ok(Array.isArray(cm.sockets) && cm.sockets.length >= 3);
    assert.ok(Array.isArray(cm.colliders) && cm.colliders.length >= 1);
    assert.ok(Array.isArray(cm.animateStates) && cm.animateStates.length >= 4);

    if (entry.companionRole === 'mount') {
      assert.equal(cm.sizeTier, 'large_beast');
      const saddleSocket = cm.sockets.find((s) => s.socketId === 'saddle_seat');
      assert.ok(saddleSocket, `Mount ${entry.id} must mount a saddle_seat socket`);
      assert.ok(saddleSocket.position.y > 0.7, `Mount ${entry.id} saddle_seat must sit above ground`);
    } else {
      assert.ok(
        cm.sizeTier === 'tiny_critter' || cm.sizeTier === 'small_fauna',
        `Critter ${entry.id} sizeTier must be tiny_critter or small_fauna`
      );
    }

    // discoveryMeta contract verification (C9 mandatory)
    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object', `${entry.id} missing discoveryMeta`);
    const dmCheck = validateAssetDiscoveryMeta(dm);
    assert.equal(dmCheck.ok, true, `${entry.id} discoveryMeta errors: ${JSON.stringify(dmCheck.errors)}`);
    assert.equal(dm.schemaVersion, 1);
    assert.ok([2, 3, 4].includes(dm.rarityTier), `${entry.id} rarityTier must be 2, 3, or 4`);
    assert.equal(dm.provenanceEligible, true);
    assert.equal(dm.rewardCategory, 'signature_appearance');
    assert.ok(dm.familyId.length > 0);
    assert.ok(dm.variantId.length > 0);
    assert.ok(dm.appearanceSignature.length > 0);
    assert.ok(dm.biomeTags.length >= 1);
    assert.ok(dm.climateTags.length >= 1);
    assert.ok(dm.cultureTags.length >= 1);
    assert.ok(dm.sourceEventTags.length >= 1);
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, true, `${entry.id} companionEligible MUST be true`);
    assert.equal(dm.i18nKey, expectedNameKey);
    assert.equal(dm.i18nLoreKey, expectedLoreKey);

    assert.equal(seenVariants.has(dm.variantId), false, `Duplicate variantId ${dm.variantId}`);
    assert.equal(seenSignatures.has(dm.appearanceSignature), false);
    seenVariants.add(dm.variantId);
    seenSignatures.add(dm.appearanceSignature);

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
        'src/content/packs/pets/rare_color_morph_companions/'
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

test('all 28 names are 2-6 pure CJK chars, lores are 25-60 chars, 0 external IP / \u0043hocobo / \u004dithril, and 0 smooth tokens', () => {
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

    const serializedEntry = JSON.stringify({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      tags: entry.tags,
      discoveryMeta: entry.discoveryMeta,
    });

    assert.equal(
      FORBIDDEN_IP_AND_JARGON_REGEX.test(serializedEntry),
      false,
      `${entry.id} contains forbidden IP/jargon token`
    );
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(serializedEntry),
      false,
      `${entry.id} contains forbidden smooth primitive token`
    );
  }
});

test('WorldContentRegistry registration, TameablePetArchetypeBase behaviors, and zero raw affinity leaks work across all 28 companions', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 28);
  assert.equal(registry.tameablePetArchetypes.size, 28);

  const allowedDemeanors = new Set(Object.values(PET_LATENT_AFFINITY_DEMEANORS));
  const seenSpecialties = new Set();

  for (const entry of pack.entries) {
    const pet = registry.tameablePetArchetypes.get(entry.id);
    assert.ok(pet instanceof TameablePetArchetypeBase);
    assert.equal(pet.validatePlainNamingContract().valid, true);

    const tierSpec = NATURAL_FAUNA_SIZE_TIER_SPECS[pet.sizeTier];
    assert.ok(
      pet.bodySizeM >= tierSpec.minSizeM && pet.bodySizeM <= tierSpec.maxSizeM,
      `${pet.id} bodySizeM (${pet.bodySizeM}) out of ${pet.sizeTier} range [${tierSpec.minSizeM}, ${tierSpec.maxSizeM}]`
    );

    seenSpecialties.add(pet.fieldSpecialtySpec.specialtyType);

    const favBait = pet.favoriteBaits[0];
    const feedView = pet.evaluateFeedingInteraction(favBait.itemId, 68);
    assert.equal(feedView.acceptedBait, true);
    assert.equal(feedView.exposesRawAffinityNumber, false);
    assert.ok(allowedDemeanors.has(feedView.demeanorTag));
    for (const key of Object.keys(feedView)) {
      assert.notEqual(typeof feedView[key], 'number', `Numeric affinity leak "${key}" on ${pet.id}`);
    }
  }

  for (const reqSpec of Object.values(PET_FIELD_SPECIALTIES)) {
    assert.ok(seenSpecialties.has(reqSpec), `Missing PET_FIELD_SPECIALTIES coverage: ${reqSpec}`);
  }

  const loadScope = new ResourceScope('test_c9_rare_pets_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 28);
  loadScope.dispose();
  assert.equal(loaded.disposed, true);
});

test('buildVisual(ctx) generates 6-BFS grounded micro-voxel meshes exposing >= 11 surface color shades within pet budget and disposes with 0 leaks', () => {
  const scope = new ResourceScope('test_c9_rare_pets_visuals');

  for (const entry of pack.entries) {
    if (entry.companionRole === 'mount') {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.038 && entry.budget.voxelSizeMeters <= 0.052,
        `Mount ${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be in [0.038, 0.052]`
      );
    } else {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.018 && entry.budget.voxelSizeMeters <= 0.030,
        `Critter ${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be in [0.018, 0.030]`
      );
    }
    assert.equal(entry.creatureMeta.voxelSizeMeters, entry.budget.voxelSizeMeters);

    const handle = entry.buildVisual({ scope, variantSeed: 3, lod: 0 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.deepEqual(handle.bounds, entry.bounds);
    assert.ok(
      handle.stats.vertexCount >= 1650 && handle.stats.vertexCount <= 4600,
      `${entry.id} vertexCount (${handle.stats.vertexCount}) must be in [1650, 4600]`
    );
    assert.equal(handle.isDisposed(), false);

    const root = handle.object3D;
    assert.equal(root.isObject3D, true);
    assert.equal(root.isGroup, true);
    assert.equal(root.children.length, 2, `${entry.id} must emit both coat and tack submeshes`);

    const s0 = handle.stats;
    assert.equal(
      s0.prunedFloatingVoxels,
      0,
      `${entry.id} must be natively 6-BFS grounded with 0 pruned floating voxels (got ${s0.prunedFloatingVoxels})`
    );
    assert.equal(s0.floatingVoxelCount, 0);
    assert.equal(s0.bounds.min.y, 0, `${entry.id} must sit grounded at y = 0`);

    assert.ok(
      s0.exposedColorCount >= 11 && s0.distinctColorCount >= 11,
      `${entry.id} must expose >= 11 distinct surface color shades, got ${s0.exposedColorCount}`
    );

    assert.ok(
      s0.steppedPrimitives > 0 &&
        s0.steppedPrimitives <= entry.budget.declaredPrimitives &&
        s0.steppedPrimitives <= 110,
      `${entry.id} steppedPrimitives (${s0.steppedPrimitives}) exceeds pet budget (${entry.budget.declaredPrimitives})`
    );
    assert.ok(
      s0.vertexCount > 0 &&
        s0.vertexCount <= entry.budget.declaredVertices &&
        s0.vertexCount <= 5400,
      `${entry.id} vertexCount (${s0.vertexCount}) exceeds pet budget (${entry.budget.declaredVertices})`
    );
    assert.equal(s0.drawCalls, 2);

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
