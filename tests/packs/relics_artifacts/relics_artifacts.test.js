/**
 * @file tests/packs/relics_artifacts/relics_artifacts.test.js
 * Unit and contract verification suite for Track C C2-08 & Round C5 C5-06 (`relics_artifacts`):
 * `pack_c2_relics_artifacts_curios` (21 F~SSS Isekai relics: 16 preserved `c2_relic_*` curios
 * + 5 new `c5_rel_*` guild investigation exhibits & curios, sculpted with molded velvet pedestals,
 * hinged brass-clasp relief lockboxes, crimson wax scroll cases, dual-state visuals, and 6N BFS 0 floating).
 *
 * Run with:
 *   node --test tests/packs/relics_artifacts/relics_artifacts.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  validateAssetPackDescriptor,
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';
import {
  GUILD_PLATE_RANKS,
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackRegistry,
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/index.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

import defaultPack, {
  pack,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_RELIC_MATERIAL_KEYS,
} from '../../../src/content/packs/relics_artifacts/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const RELICS_PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/relics_artifacts');

const EXPECTED_RELICS = Object.freeze([
  // Preserved 16 C2 relics (100% unchanged IDs)
  {
    id: 'c2_relic_f_calcified_slime_magic_core',
    prefix: 'c2_relic_',
    rank: 'F',
    category: 'monster_magic_core',
    aspect: 'blessed',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_e_wayfarer_canvas_fold_pouch',
    prefix: 'c2_relic_',
    rank: 'E',
    category: 'dimensional_satchel',
    aspect: 'isekai_hero_relic',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_d_golden_belfry_sundial_compass',
    prefix: 'c2_relic_',
    rank: 'D',
    category: 'unidentified_relic',
    aspect: 'ancient_golden_kingdom',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_c_living_armor_colony_amber_core',
    prefix: 'c2_relic_',
    rank: 'C',
    category: 'monster_magic_core',
    aspect: 'blessed',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_c_greyharbor_black_pearl_astrolabe',
    prefix: 'c2_relic_',
    rank: 'C',
    category: 'unidentified_relic',
    aspect: 'blessed',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_b_otherworld_leather_rucksack',
    prefix: 'c2_relic_',
    rank: 'B',
    category: 'dimensional_satchel',
    aspect: 'isekai_hero_relic',
    requiresTrueSightEye: false,
    carryBonusKg: 95,
    slotBonus: 16,
  },
  {
    id: 'c2_relic_b_cursed_bloodthorn_chalice',
    prefix: 'c2_relic_',
    rank: 'B',
    category: 'unidentified_relic',
    aspect: 'cursed',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_b_copperanvil_slag_fire_heartstone',
    prefix: 'c2_relic_',
    rank: 'B',
    category: 'monster_magic_core',
    aspect: 'blessed',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_a_emeraldbough_moonwell_dew_vial',
    prefix: 'c2_relic_',
    rank: 'A',
    category: 'unidentified_relic',
    aspect: 'blessed',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_a_otherworld_pocket_chronometer',
    prefix: 'c2_relic_',
    rank: 'A',
    category: 'otherworld_hero_keepsake',
    aspect: 'isekai_hero_relic',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_a_cursed_weeping_obsidian_mirror',
    prefix: 'c2_relic_',
    rank: 'A',
    category: 'unidentified_relic',
    aspect: 'cursed',
    requiresTrueSightEye: true,
  },
  {
    id: 'c2_relic_s_starfall_mithril_orrery_cube',
    prefix: 'c2_relic_',
    rank: 'S',
    category: 'unidentified_relic',
    aspect: 'blessed',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_s_archmage_dimensional_trunk',
    prefix: 'c2_relic_',
    rank: 'S',
    category: 'dimensional_satchel',
    aspect: 'isekai_hero_relic',
    requiresTrueSightEye: false,
    carryBonusKg: 160,
    slotBonus: 28,
  },
  {
    id: 'c2_relic_ss_crimson_chimera_dragoncrystal',
    prefix: 'c2_relic_',
    rank: 'SS',
    category: 'monster_magic_core',
    aspect: 'blessed',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_ss_golden_kingdom_sunken_scepter',
    prefix: 'c2_relic_',
    rank: 'SS',
    category: 'unidentified_relic',
    aspect: 'ancient_golden_kingdom',
    requiresTrueSightEye: false,
  },
  {
    id: 'c2_relic_sss_cinder_crown_orichalcum_reliquary',
    prefix: 'c2_relic_',
    rank: 'SSS',
    category: 'otherworld_hero_keepsake',
    aspect: 'isekai_hero_relic',
    requiresTrueSightEye: true,
  },

  // 5 New Round C5 Investigation Exhibits & Guild Curios (`c5_rel_*`)
  {
    id: 'c5_rel_royal_wax_cipher_scroll_case',
    prefix: 'c5_rel_',
    rank: 'C',
    category: 'unidentified_relic',
    aspect: 'ancient_golden_kingdom',
    requiresTrueSightEye: false,
  },
  {
    id: 'c5_rel_cracked_mithril_appraiser_loupe',
    prefix: 'c5_rel_',
    rank: 'B',
    category: 'otherworld_hero_keepsake',
    aspect: 'isekai_hero_relic',
    requiresTrueSightEye: false,
  },
  {
    id: 'c5_rel_smuggler_false_bottom_ledger_box',
    prefix: 'c5_rel_',
    rank: 'D',
    category: 'dimensional_satchel',
    aspect: 'blessed',
    requiresTrueSightEye: false,
    carryBonusKg: 24,
    slotBonus: 4,
  },
  {
    id: 'c5_rel_ancient_survey_brass_plumb_reliquary',
    prefix: 'c5_rel_',
    rank: 'A',
    category: 'unidentified_relic',
    aspect: 'ancient_golden_kingdom',
    requiresTrueSightEye: false,
  },
  {
    id: 'c5_rel_petrified_heartwood_amber_core',
    prefix: 'c5_rel_',
    rank: 'S',
    category: 'monster_magic_core',
    aspect: 'blessed',
    requiresTrueSightEye: false,
  },
]);

function collectDirJsFiles(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  out.sort();
  return out;
}

test('1. Contract validation: validateAssetPackDescriptor(pack) passes 100% with all 21 curios (16 c2_relic_ + 5 c5_rel_) and 9 polities', () => {
  assert.equal(pack, defaultPack, 'Named export `pack` and `default` export must be identical');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_relics_artifacts_curios');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'relics_artifacts');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.equal(pack.entries.length, 21);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  for (let i = 0; i < EXPECTED_RELICS.length; i += 1) {
    const expected = EXPECTED_RELICS[i];
    const entry = pack.entries[i];
    assert.equal(entry.id, expected.id);
    assert.ok(entry.id.startsWith(expected.prefix));
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith(`icon_${expected.prefix}`));
    assert.equal(entry.iconRecipe.geometryId, `geo_${entry.id}`);
    assert.equal(entry.iconRecipe.track, 'atlas');
    assert.equal(entry.iconRecipe.projection, 'orthographic');
    assert.equal(entry.iconRecipe.bakeResolutionPx, 256);
    assert.equal(entry.iconRecipe.outputSizePx, 128);
    assert.deepEqual(entry.iconRecipe.tintChannels, ['primary', 'secondary', 'fixed']);
  }
});

test('2. Source hygiene & hard import isolation: auditPackJsSource scans 0 violations across src/content/packs/relics_artifacts/**', () => {
  const jsFiles = collectDirJsFiles(RELICS_PACK_DIR);
  assert.ok(jsFiles.length >= 3);

  const allowedResolvedTargets = new Set([
    path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js'),
    path.join(REPO_ROOT, 'src/contracts/validators.js'),
    path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js'),
    path.join(REPO_ROOT, 'src/core/VoxelV3SurfaceCraft.js'),
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absFile).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      errors,
      [],
      `auditPackJsSource reported violations in ${repoRelPath}: ${JSON.stringify(errors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);

    const importRegex = /\bfrom\s+['"]([^'"]+)['"]/g;
    let match;
    while ((match = importRegex.exec(source)) !== null) {
      const spec = match[1];
      const resolvedAbs = path.resolve(path.dirname(absFile), spec);
      const isSameDir =
        spec.startsWith('./') &&
        path.dirname(resolvedAbs) === path.dirname(absFile) &&
        spec.endsWith('.js');
      assert.ok(
        allowedResolvedTargets.has(resolvedAbs) || isSameDir,
        `Forbidden import "${spec}" in ${repoRelPath}`
      );
    }
  }
});

test('3. Grounded spatial bounds (min.y === 0), pedestal appraisal sockets, and relic budget compliance', () => {
  for (const entry of pack.entries) {
    assert.equal(entry.category, 'relic');
    assert.equal(entry.domain, 'relics_artifacts');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y > 0.2 && entry.bounds.max.y <= (entry.craftTier === 'v3_mastercraft' ? .972 : .6));

    assert.ok(Array.isArray(entry.colliders) && entry.colliders.length >= 1);
    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 2);
    const roles = new Set(entry.interactionSockets.map((s) => s.socketRole));
    assert.equal(roles.has('relic_appraisal_pedestal'), true);
    assert.equal(roles.has('relic_inspect_or_equip'), true);

    const b = entry.budget;
    assert.equal(b.category, 'relic');
    assert.equal(b.geometryMode, 'greedy_micro_voxel');
    assert.equal(b.maxPrimitives, 72);
    assert.ok(b.declaredPrimitives > 0 && b.declaredPrimitives <= 72);
    assert.equal(b.maxVertices, 3600);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 3600);
    assert.equal(b.maxDrawCalls, 2);
    assert.equal(b.declaredDrawCalls, 2);
    assert.deepEqual(b.sharedMaterialKeys, [...SHARED_RELIC_MATERIAL_KEYS]);
    assert.equal(b.instanced, false);
    assert.equal(b.voxelSizeMeters, entry.craftTier === 'v3_mastercraft' ? .006 : .016);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
  }
});

test('4. WorldContentRegistry registration (21 relics), F~SSS 9-rank & 4-category full coverage, and AC/DC/sellPrice bounds', () => {
  const worldRegistry = new WorldContentRegistry();
  const regResult = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(regResult.packId, 'pack_c2_relics_artifacts_curios');
  assert.equal(regResult.domain, 'relics_artifacts');
  assert.equal(regResult.registeredCount, 21);
  assert.equal(regResult.byBaseClass.IsekaiRelicAndGuildArtifactBase, 21);
  assert.equal(worldRegistry.isekaiRelicsAndArtifacts.size, 21);

  const seenRanks = new Set();
  const seenCategories = new Set();
  const seenAspects = new Set();
  const seenPolities = new Set();

  for (let i = 0; i < EXPECTED_RELICS.length; i += 1) {
    const expected = EXPECTED_RELICS[i];
    const inst = worldRegistry.isekaiRelicsAndArtifacts.get(expected.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.requiredGuildPlateRank, expected.rank);
    assert.equal(inst.artifactCategory, expected.category);
    assert.equal(inst.revealedTrueState.alignmentAspect, expected.aspect);
    assert.equal(inst.requiresTrueSightEye, expected.requiresTrueSightEye);

    seenRanks.add(inst.requiredGuildPlateRank);
    seenCategories.add(inst.artifactCategory);
    seenAspects.add(inst.revealedTrueState.alignmentAspect);
    seenPolities.add(inst.polityId);

    // Numerical invariants: AC <= 26, Save DC <= 21, sellPrice <= 0.75 * buyPrice
    assert.ok(inst.appraisalDifficultyDc <= 21, `${inst.id} appraisalDifficultyDc exceeds 21`);

    for (const st of [inst.unidentifiedMask.disguisedStats, inst.revealedTrueState.trueStats]) {
      assert.ok(typeof st.buyPriceGp === 'number' && st.buyPriceGp > 0);
      assert.ok(typeof st.sellPriceGp === 'number' && st.sellPriceGp > 0);
      assert.ok(
        st.sellPriceGp <= 0.75 * st.buyPriceGp,
        `${inst.id} sellPriceGp (${st.sellPriceGp}) must be <= 0.75 * buyPriceGp (${st.buyPriceGp})`
      );
      if (st.maxEffectiveAc !== undefined) {
        assert.ok(st.maxEffectiveAc <= 26, `${inst.id} maxEffectiveAc (${st.maxEffectiveAc}) > 26`);
      }
      if (st.acBonus !== undefined) {
        assert.ok(10 + st.acBonus <= 26 && st.acBonus <= 3);
      }
      if (st.saveDc !== undefined) {
        assert.ok(st.saveDc <= 21, `${inst.id} saveDc (${st.saveDc}) > 21`);
      }
    }

    if (inst.revealedTrueState.cursePenalty) {
      assert.ok(inst.revealedTrueState.cursePenalty.saveDc <= 21);
      assert.ok(
        typeof inst.revealedTrueState.curseRemovalRitualId === 'string' &&
          inst.revealedTrueState.curseRemovalRitualId.length > 0
      );
    }

    if (expected.carryBonusKg !== undefined) {
      assert.equal(inst.revealedTrueState.dimensionalCarryBonusKg, expected.carryBonusKg);
      assert.equal(inst.revealedTrueState.spatialSlotBonus, expected.slotBonus);
    }
  }

  for (const r of GUILD_PLATE_RANKS) {
    assert.equal(seenRanks.has(r), true, `Missing guild plate rank "${r}"`);
  }
  for (const cat of [
    'monster_magic_core',
    'dimensional_satchel',
    'unidentified_relic',
    'otherworld_hero_keepsake',
  ]) {
    assert.equal(seenCategories.has(cat), true, `Missing artifactCategory "${cat}"`);
  }
  for (const aspect of ['blessed', 'cursed', 'isekai_hero_relic', 'ancient_golden_kingdom']) {
    assert.equal(seenAspects.has(aspect), true, `Missing alignmentAspect "${aspect}"`);
  }
  for (const pid of NINE_CANONICAL_POLITY_IDS) {
    assert.equal(seenPolities.has(pid), true, `Missing polityId "${pid}"`);
  }
});

test('5. True-Eye appraisal, cursed blind-equip warnings, and F~SSS guild plate permission gating across C2 & C5 curios', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e.createInstance()]));

  const obsidianMirror = byId.get('c2_relic_a_cursed_weeping_obsidian_mirror');
  const blockedNoTrueSight = obsidianMirror.attemptTrueEyeAppraisal({
    arcanaRoll: 28,
    hasTrueSight: false,
  });
  assert.equal(blockedNoTrueSight.appraised, false);
  assert.equal(blockedNoTrueSight.reason, 'requires_true_sight_or_senior_guild_appraiser');
  assert.equal(blockedNoTrueSight.view.isAppraised, false);

  const revealedMirror = obsidianMirror.attemptTrueEyeAppraisal({
    arcanaRoll: 12,
    hasTrueSight: true,
  });
  assert.equal(revealedMirror.appraised, true);
  assert.equal(revealedMirror.alignmentAspect, 'cursed');
  assert.equal(revealedMirror.view.isCursed, true);

  const chalice = byId.get('c2_relic_b_cursed_bloodthorn_chalice');
  assert.equal(chalice.canEquipWithGuildPlate('C', true, false).allowed, false);
  assert.equal(chalice.canEquipWithGuildPlate('B', false, true).triggersHiddenCurseOnBlindEquip, true);

  // Verify new C5 exhibits guild plate rank gates (C, B, D, A, S)
  const waxScroll = byId.get('c5_rel_royal_wax_cipher_scroll_case');
  assert.equal(waxScroll.canEquipWithGuildPlate('D', true).allowed, false);
  assert.equal(waxScroll.canEquipWithGuildPlate('C', true).allowed, true);

  const loupe = byId.get('c5_rel_cracked_mithril_appraiser_loupe');
  assert.equal(loupe.canEquipWithGuildPlate('C', true).allowed, false);
  assert.equal(loupe.canEquipWithGuildPlate('B', true).allowed, true);

  const ledgerBox = byId.get('c5_rel_smuggler_false_bottom_ledger_box');
  assert.equal(ledgerBox.canEquipWithGuildPlate('E', true).allowed, false);
  assert.equal(ledgerBox.canEquipWithGuildPlate('D', true).allowed, true);

  const plumbBox = byId.get('c5_rel_ancient_survey_brass_plumb_reliquary');
  assert.equal(plumbBox.canEquipWithGuildPlate('B', true).allowed, false);
  assert.equal(plumbBox.canEquipWithGuildPlate('A', true).allowed, true);

  const amberCore = byId.get('c5_rel_petrified_heartwood_amber_core');
  assert.equal(amberCore.canEquipWithGuildPlate('A', true).allowed, false);
  assert.equal(amberCore.canEquipWithGuildPlate('S', true).allowed, true);

  const sssReliquary = byId.get('c2_relic_sss_cinder_crown_orichalcum_reliquary');
  assert.equal(sssReliquary.attemptTrueEyeAppraisal({ arcanaRoll: 30, hasTrueSight: false }).appraised, false);
  assert.equal(sssReliquary.attemptTrueEyeAppraisal({ arcanaRoll: 15, hasTrueSight: true }).appraised, true);
  assert.equal(sssReliquary.canEquipWithGuildPlate('SS', true).allowed, false);
  assert.equal(sssReliquary.canEquipWithGuildPlate('SSS', true).allowed, true);
});

test('6. Dual-state buildVisual(ctx), multi-color pedestal/lockbox 3D relief assertions, 6N BFS 0 floating, and leak-free dispose()', async () => {
  const rootScope = new ResourceScope('test_relics_visual_scope', { sessionId: 'sess_c5_06' });

  // Exercise every original budget renderer, including the dual-tier entries.
  for (const asset of pack.entries) {
    const entry = asset.budgetVariant ?? asset;
    const scopeUnid = rootScope.createChildScope(`${entry.id}_unid`);
    const scopeApp = rootScope.createChildScope(`${entry.id}_app`);

    const hUnid = entry.buildVisual({ scope: scopeUnid, isAppraised: false });
    const hApp = entry.buildVisual({ scope: scopeApp, isAppraised: true });

    assert.equal(hUnid.craftTier, 'v2_sculpted');
    assert.equal(hApp.craftTier, 'v2_sculpted');
    assert.equal(hUnid.object3D.userData.hasBakedAO, true);
    assert.equal(hApp.object3D.userData.hasBakedAO, true);
    assert.equal(hUnid.object3D.userData.isAppraised, false);
    assert.equal(hUnid.object3D.userData.visualState, 'unidentified_calcified_dust');
    assert.equal(hApp.object3D.userData.isAppraised, true);
    assert.equal(hApp.object3D.userData.visualState, 'appraised_gleam');

    // Multi-color stratification & stepped pedestal/lockbox 3D relief check
    const appAudit = hApp.object3D.userData.voxelAudit;
    const unidAudit = hUnid.object3D.userData.voxelAudit;
    assert.ok(
      appAudit.distinctColorCount >= 5,
      `${entry.id} appraised sculpt must feature >= 5 stratified micro-voxel colors, got ${appAudit.distinctColorCount}`
    );
    assert.equal(
      appAudit.hasSteppedPedestalRelief,
      true,
      `${entry.id} must have true 3D stepped molding / relief between base plinth (y=0) and collar (y=1)`
    );
    assert.ok(
      unidAudit.totalVoxels > appAudit.totalVoxels,
      `${entry.id} unidentified state must include physical calcified mineral/moss encrustation voxels`
    );

    // Verify distinct vertex coloration between calcified dust state and appraised gleam state
    const colUnid = hUnid.object3D.children[1].geometry.attributes.color.array;
    const colApp = hApp.object3D.children[1].geometry.attributes.color.array;
    let colorDiffSum = 0;
    const sampleLen = Math.min(colUnid.length, colApp.length);
    for (let k = 0; k < sampleLen; k += 1) {
      colorDiffSum += Math.abs(colUnid[k] - colApp[k]);
    }
    assert.ok(colorDiffSum > 0.5, `${entry.id} unidentified vs appraised colors must be visually distinct`);

    for (const [label, handle, childScope] of [
      ['unidentified', hUnid, scopeUnid],
      ['appraised', hApp, scopeApp],
    ]) {
      const audit = handle.object3D.userData.voxelAudit;
      assert.equal(audit.floatingVoxelCount, 0, `${entry.id} (${label}) has floating voxels`);
      assert.equal(audit.zeroFloatingVoxelsVerified, true);
      assert.ok(
        audit.mergedPrimitiveCount <= entry.budget.declaredPrimitives &&
          audit.mergedPrimitiveCount <= entry.budget.maxPrimitives,
        `${entry.id} (${label}) prims ${audit.mergedPrimitiveCount} > declared ${entry.budget.declaredPrimitives}`
      );
      assert.ok(
        audit.vertexCount <= entry.budget.declaredVertices &&
          audit.vertexCount <= entry.budget.maxVertices,
        `${entry.id} (${label}) verts ${audit.vertexCount} > declared ${entry.budget.declaredVertices}`
      );
      assert.ok(audit.drawCallCount <= entry.budget.declaredDrawCalls && audit.drawCallCount <= 2);

      let minY = Infinity;
      let maxY = -Infinity;
      for (const mesh of handle.object3D.children) {
        const pos = mesh.geometry.attributes.position.array;
        for (let p = 0; p < pos.length; p += 3) {
          const vx = pos[p];
          const vy = pos[p + 1];
          const vz = pos[p + 2];
          if (vy < minY) minY = vy;
          if (vy > maxY) maxY = vy;
          assert.ok(vx >= entry.bounds.min.x - 1e-4 && vx <= entry.bounds.max.x + 1e-4);
          assert.ok(vy >= entry.bounds.min.y - 1e-4 && vy <= entry.bounds.max.y + 1e-4);
          assert.ok(vz >= entry.bounds.min.z - 1e-4 && vz <= entry.bounds.max.z + 1e-4);
        }
      }
      assert.ok(Math.abs(minY) < 1e-4, `${entry.id} (${label}) minY must sit at y = 0, got ${minY}`);
      assert.ok(maxY >= 0.25, `${entry.id} (${label}) maxY must have 3D display elevation`);

      assert.ok(childScope.getStats().activeHandles > 0);
      handle.dispose();
      handle.dispose();
      assert.equal(handle.disposed, true);
      assert.equal(handle.object3D.children.length, 0);
      assert.equal(childScope.getStats().activeHandles, 0);
      assert.equal(childScope.getStats().totalEstimatedGpuBytes, 0);
      childScope.dispose();
    }
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c2_relics_artifacts_curios',
          domain: 'relics_artifacts',
          modulePath: './relics_artifacts/index.js',
          enabled: true,
          loader: async () => import('../../../src/content/packs/relics_artifacts/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, resourceScope: rootScope });
  const loadedRecord = await loader.loadPack('pack_c2_relics_artifacts_curios');
  assert.equal(loadedRecord.entries.length, 21);
  assert.equal(loadedRecord.loaded.instances.length, 21);

  loader.unloadPack('pack_c2_relics_artifacts_curios');
  assert.equal(loader.isLoaded('pack_c2_relics_artifacts_curios'), false);

  rootScope.dispose();
  assert.equal(rootScope.disposed, true);
});
