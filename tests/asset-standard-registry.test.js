/**
 * @file tests/asset-standard-registry.test.js
 * Comprehensive verification suite for WP-AC00 Frozen Per-Category Asset Standard Registry.
 *
 * Covers:
 * - Frozen on-disk registry integrity (registry.v1, common.v1, exemptions.v1, release_scope.v1)
 * - Positive standard resolution across every frozen asset category & benchmark
 * - Composable precision tightening and union semantics across feature standards
 * - Negative rejection of:
 *     1. Unknown categories & unknown standardIds
 *     2. Duplicate rules, duplicate categories/standards/features/exemptions/waves, and rule-file conflicts
 *     3. Contradictory thresholds (voxel bounds, vertex bounds, shell layers, rule intervals, incompatible features)
 *     4. Implicit default-category fallbacks & regex/name category guessing
 *     5. Missing capability consumers, invalid/mismatched hostSlots, whole-category/permanent/wildcard exemptions
 * - Wave-8A, Wave-8B (287 garments, 7 hostSlots, Opt 1/2/3), and Wave-8D scope lock checks
 * - Zero spaced middle-dot and zero Unicode emoji hygiene across all 6 WP-AC00 files
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  AssetStandardRegistryError,
  CANONICAL_GATES,
  DEFAULT_REPO_ROOT,
  DEFAULT_STANDARDS_DIR,
  DIAGNOSTIC_STATUSES,
  REGISTRY_ERROR_CODES,
  assertValidRegistry,
  createDiagnosticRecord,
  findApplicableExemptions,
  getReleaseScopeForWave,
  loadAssetStandardRegistry,
  resolveStandard,
  tryResolveStandard,
  validateRegistry,
} from '../scripts/engineering/lib/asset-standard-registry.mjs';

function cloneMutable(obj) {
  return JSON.parse(JSON.stringify(obj));
}

const FROZEN_REGISTRY = loadAssetStandardRegistry({ dir: DEFAULT_STANDARDS_DIR });

test('on-disk frozen registry validates cleanly with all 11 Wave 1 rule file slots', () => {
  const report = validateRegistry(FROZEN_REGISTRY);
  assert.equal(report.ok, true, `Unexpected validation errors: ${JSON.stringify(report.errors)}`);
  assert.equal(report.errors.length, 0);
  assert.equal(report.summary.ruleFiles, 11);
  assert.ok(report.summary.categories >= 27, `Expected >=27 categories, got ${report.summary.categories}`);
  assert.ok(report.summary.standards >= 39, `Expected >=39 standards, got ${report.summary.standards}`);
  assert.ok(report.summary.features >= 20, `Expected >=20 features, got ${report.summary.features}`);
  assert.equal(report.summary.activeWaves, 3);

  const ac06Files = FROZEN_REGISTRY.ruleFiles.filter((r) => r.ownerWp === 'WP-AC06').map((r) => r.file);
  const ac07Files = FROZEN_REGISTRY.ruleFiles.filter((r) => r.ownerWp === 'WP-AC07').map((r) => r.file);
  assert.deepEqual(
    ac06Files.sort(),
    [
      'buildings.v1.json',
      'creatures.v1.json',
      'flora.v1.json',
      'furnishings.v1.json',
      'props.v1.json',
      'surfaces.v1.json',
      'vehicles.v1.json',
      'weapons.v1.json',
    ]
  );
  assert.deepEqual(ac07Files.sort(), ['components.v1.json', 'garments.v1.json', 'humanoids.v1.json']);
});

test('positive resolution matches Astra Plan garment.lower.split example and composes union + strictest precision', () => {
  const resolved = resolveStandard(
    {
      schemaVersion: 1,
      standardId: 'garment.lower.split',
      standardVersion: '1.0.0',
      entryId: 'example_entry',
      category: 'garment',
      features: ['wearable', 'body_mask', 'split_skirt', 'xpbd_cloth'],
      hostSlot: 'lower_outfit',
      geometryProfile: 'garment_10mm',
      rigProfile: 'avatar20',
      materialProfile: 'semantic_v1',
      reviewProfile: 'wearable_multiview',
    },
    FROZEN_REGISTRY
  );

  assert.equal(resolved.ok, true);
  assert.equal(resolved.standardRef, 'garment.lower.split@1.0.0');
  assert.equal(resolved.category, 'garment');
  assert.equal(resolved.hostSlot, 'lower_outfit');
  assert.deepEqual(resolved.mountSlots, ['under_bottom', 'outer_bottom', 'skirt', 'greaves']);
  assert.equal(resolved.maxVoxelSizeMeters, 0.01);
  assert.equal(resolved.minVoxelSizeMeters, 0.005);
  assert.equal(resolved.ruleFile, 'garments.v1.json');
  assert.equal(resolved.ownerWp, 'WP-AC07');
  assert.ok(resolved.features.includes('split_skirt'));
  assert.ok(resolved.features.includes('xpbd_cloth'));
  assert.ok(resolved.requiredFields.includes('clothParts'));
  assert.ok(resolved.requiredFields.includes('coverageMask'));
  assert.ok(resolved.requiredFields.includes('preserveMask'));
  assert.equal(resolved.thresholds.clothMinClearanceMeters.min, 0.025);
  assert.equal(resolved.thresholds.clothMaxBackwardPenetrationMeters.equals, 0);
  assert.deepEqual(resolved.requiredGates, CANONICAL_GATES);
  assert.ok(resolved.activeWaveScopes.includes('Wave-8B'));
});

test('positive resolution covers every frozen category slot across the entire taxonomy', () => {
  const cases = [
    { entry: { entryId: 'b_01', category: 'building' }, expectedStd: 'building.standard', maxVs: 0.0625, file: 'buildings.v1.json' },
    { entry: { entryId: 'c_01', category: 'complex' }, expectedStd: 'building.complex', maxVs: 0.08, file: 'buildings.v1.json' },
    { entry: { entryId: 'm_01', category: 'megacity_module' }, expectedStd: 'megacity.module', maxVs: 0.08, file: 'buildings.v1.json' },
    { entry: { entryId: 'p_01', category: 'prop' }, expectedStd: 'prop.small', maxVs: 0.008, file: 'props.v1.json' },
    { entry: { entryId: 'd_01', category: 'dish_tableware' }, expectedStd: 'prop.dish_tableware', maxVs: 0.008, file: 'props.v1.json' },
    { entry: { entryId: 'r_01', category: 'relic' }, expectedStd: 'prop.relic', maxVs: 0.008, file: 'props.v1.json' },
    { entry: { entryId: 'f_01', category: 'furnishing' }, expectedStd: 'furnishing.interior', maxVs: 0.02, file: 'furnishings.v1.json' },
    { entry: { entryId: 'c6_mnt_dapple_saddle_horse', category: 'mount' }, expectedStd: 'creature.quadruped.mount', maxVs: 0.016, file: 'creatures.v1.json' },
    { entry: { entryId: 'c2_fauna_forest_sika_deer', category: 'quadruped' }, expectedStd: 'creature.quadruped', maxVs: 0.025, file: 'creatures.v1.json' },
    { entry: { entryId: 'c5_fau_pond_white_goose', category: 'avian' }, expectedStd: 'creature.avian', maxVs: 0.025, file: 'creatures.v1.json' },
    { entry: { entryId: 'c7_life_blind_cave_whitefish', category: 'aquatic', features: ['honestly_eyeless'] }, expectedStd: 'creature.aquatic', maxVs: 0.025, file: 'creatures.v1.json' },
    { entry: { entryId: 'cfam_goblin_elite_hierarchy', category: 'monster', features: ['option_b_eyes'] }, expectedStd: 'creature.monster', maxVs: 0.025, file: 'creatures.v1.json' },
    { entry: { entryId: 'boss_colossal_01', category: 'creature', standardId: 'creature.colossal' }, expectedStd: 'creature.colossal', maxVs: 0.036, file: 'creatures.v1.json' },
    { entry: { entryId: 'c2_rc_race_steppe_nomad_human', category: 'humanoid_body' }, expectedStd: 'humanoid.body', maxVs: 0.01, file: 'humanoids.v1.json' },
    { entry: { entryId: 'steppe_head_01', category: 'humanoid_head' }, expectedStd: 'humanoid.head', maxVs: 0.01, file: 'humanoids.v1.json' },
    { entry: { entryId: 'guard_npc_01', category: 'humanoid_npc', standardId: 'humanoid.npc.tier_b' }, expectedStd: 'humanoid.npc.tier_b', maxVs: 0.012, file: 'humanoids.v1.json' },
    { entry: { entryId: 'steppe_braid_03', category: 'appearance_component', standardId: 'component.hair' }, expectedStd: 'component.hair', maxVs: 0.01, file: 'components.v1.json' },
    { entry: { entryId: 'g_hat_01', category: 'garment', hostSlot: 'headwear_hat' }, expectedStd: 'garment.headwear', maxVs: 0.01, file: 'garments.v1.json' },
    { entry: { entryId: 'g_ear_01', category: 'garment', hostSlot: 'face_accessory' }, expectedStd: 'garment.face_accessory', maxVs: 0.01, file: 'garments.v1.json' },
    { entry: { entryId: 'g_cloak_01', category: 'garment', hostSlot: 'cloak_backpiece', features: ['xpbd_cloth'] }, expectedStd: 'garment.cloak', maxVs: 0.01, file: 'garments.v1.json' },
    { entry: { entryId: 'g_boot_01', category: 'garment', hostSlot: 'footwear_shoes' }, expectedStd: 'garment.footwear', maxVs: 0.01, file: 'garments.v1.json' },
    { entry: { entryId: 'g_belt_01', category: 'garment', hostSlot: 'waist_ornament' }, expectedStd: 'garment.waist', maxVs: 0.01, file: 'garments.v1.json' },
    { entry: { entryId: 'v_brig_01', category: 'vessel', features: ['xpbd_cloth'] }, expectedStd: 'vehicle.vessel', maxVs: 0.04, file: 'vehicles.v1.json' },
    { entry: { entryId: 'v_cart_01', category: 'vehicle' }, expectedStd: 'vehicle.land', maxVs: 0.04, file: 'vehicles.v1.json' },
    { entry: { entryId: 'fl_oak_01', category: 'flora' }, expectedStd: 'flora.botany', maxVs: 0.05, file: 'flora.v1.json' },
    { entry: { entryId: 'bw_mesa_01', category: 'biome_wonder' }, expectedStd: 'flora.biome_wonder', maxVs: 0.05, file: 'flora.v1.json' },
    { entry: { entryId: 'wc_gale_01', category: 'weather_curtain' }, expectedStd: 'surface.weather_curtain', maxVs: null, file: 'surfaces.v1.json' },
    { entry: { entryId: 'nar_lore_01', category: 'narrative' }, expectedStd: 'surface.non_physical', maxVs: null, file: 'surfaces.v1.json' },
    { entry: { entryId: 'wep_sword_01', category: 'weapon_tool', standardId: 'weapon.melee' }, expectedStd: 'weapon.melee', maxVs: 0.01, file: 'weapons.v1.json' },
    { entry: { entryId: 'wep_staff_01', category: 'weapon_tool', standardId: 'weapon.staff' }, expectedStd: 'weapon.staff', maxVs: 0.01, file: 'weapons.v1.json' },
  ];

  for (const tc of cases) {
    const res = resolveStandard(tc.entry, FROZEN_REGISTRY);
    assert.equal(res.standardId, tc.expectedStd, `Mismatch for ${tc.entry.entryId}`);
    assert.equal(res.maxVoxelSizeMeters, tc.maxVs, `Voxel ceiling mismatch for ${tc.entry.entryId}`);
    assert.equal(res.ruleFile, tc.file, `Rule file mismatch for ${tc.entry.entryId}`);
  }
});

test('precision composition strictly takes the tightest maxVoxelSizeMeters when adding stricter features', () => {
  const tierBBase = resolveStandard(
    { entryId: 'npc_guard_01', category: 'humanoid_npc', standardId: 'humanoid.npc.tier_b' },
    FROZEN_REGISTRY
  );
  assert.equal(tierBBase.maxVoxelSizeMeters, 0.012);

  // Adding modular_humanoid_core (0.010m) tightens effective maxVoxelSizeMeters from 0.012m to 0.010m
  const tierBUpgraded = resolveStandard(
    {
      entryId: 'npc_guard_02',
      category: 'humanoid_npc',
      standardId: 'humanoid.npc.tier_b',
      features: ['modular_humanoid_core'],
    },
    FROZEN_REGISTRY
  );
  assert.equal(tierBUpgraded.maxVoxelSizeMeters, 0.01);
  assert.ok(tierBUpgraded.requiredMaterialKeys.includes('skin_living'));
});

test('NEGATIVE: rejects unknown category and unknown standardId', () => {
  assert.throws(
    () => resolveStandard({ entryId: 'bad_cat_01', category: 'flying_saucer' }, FROZEN_REGISTRY),
    (err) => err instanceof AssetStandardRegistryError && err.code === REGISTRY_ERROR_CODES.UNKNOWN_CATEGORY
  );

  assert.throws(
    () => resolveStandard({ entryId: 'bad_std_01', category: 'building', standardId: 'building.castle_mega' }, FROZEN_REGISTRY),
    (err) => err instanceof AssetStandardRegistryError && err.code === REGISTRY_ERROR_CODES.UNKNOWN_STANDARD_ID
  );

  assert.throws(
    () => resolveStandard({ entryId: 'mismatch_01', category: 'building', standardId: 'garment.upper' }, FROZEN_REGISTRY),
    (err) => err instanceof AssetStandardRegistryError && err.code === REGISTRY_ERROR_CODES.CATEGORY_STANDARD_MISMATCH
  );

  // Registry-level unknown category in a standard definition must also be rejected
  const mutated = cloneMutable(FROZEN_REGISTRY);
  mutated.standards['building.standard'].category = 'nonexistent_category';
  const report = validateRegistry(mutated);
  assert.equal(report.ok, false);
  assert.ok(report.errors.some((e) => e.code === REGISTRY_ERROR_CODES.UNKNOWN_CATEGORY));
});

test('NEGATIVE: rejects implicit default-category fallbacks and name/regex category guessing', () => {
  // Missing category and standardId (even with Chinese name that old VoxelV3Standards guessed via regex)
  assert.throws(
    () => resolveStandard({ entryId: 'legacy_01', name: '橡木商车' }, FROZEN_REGISTRY),
    (err) =>
      err instanceof AssetStandardRegistryError &&
      err.code === REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN
  );

  // Forbidden fallback category names
  for (const badCat of ['default', 'fallback', 'other', 'unknown', 'misc', '*']) {
    const out = tryResolveStandard({ entryId: `fb_${badCat}`, category: badCat }, FROZEN_REGISTRY);
    assert.equal(out.ok, false);
    assert.equal(out.errors[0].code, REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN);
  }

  // Explicit regex inference flag rejected
  assert.throws(
    () => resolveStandard({ entryId: 'regex_01', category: 'prop', inferCategory: true }, FROZEN_REGISTRY),
    (err) =>
      err instanceof AssetStandardRegistryError &&
      err.code === REGISTRY_ERROR_CODES.REGEX_CATEGORY_GUESSING_FORBIDDEN
  );

  // Garment without hostSlot rejected (no silent fallback to upper_outfit)
  assert.throws(
    () => resolveStandard({ entryId: 'g_missing_slot', category: 'garment' }, FROZEN_REGISTRY),
    (err) => err instanceof AssetStandardRegistryError && err.code === REGISTRY_ERROR_CODES.HOST_SLOT_REQUIRED
  );

  // Appearance component without explicit standardId rejected
  assert.throws(
    () => resolveStandard({ entryId: 'comp_missing_std', category: 'appearance_component' }, FROZEN_REGISTRY),
    (err) => err instanceof AssetStandardRegistryError && err.code === REGISTRY_ERROR_CODES.UNKNOWN_STANDARD_ID
  );

  // Registry configured with a defaultCategory or rejectImplicitDefaultFallback=false must be rejected
  const withFallback = cloneMutable(FROZEN_REGISTRY);
  withFallback.defaultCategory = 'prop';
  const rep1 = validateRegistry(withFallback);
  assert.equal(rep1.ok, false);
  assert.ok(rep1.errors.some((e) => e.code === REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN));

  const disabledPolicy = cloneMutable(FROZEN_REGISTRY);
  disabledPolicy.resolutionPolicy.rejectImplicitDefaultFallback = false;
  const rep2 = validateRegistry(disabledPolicy);
  assert.equal(rep2.ok, false);
  assert.ok(rep2.errors.some((e) => e.code === REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN));
});

test('NEGATIVE: rejects duplicate rules, duplicate array entries, duplicate exemptions, and rule-file conflicts', () => {
  // 1. Duplicate ruleId across two different standards
  const dupRule = cloneMutable(FROZEN_REGISTRY);
  dupRule.standards['prop.relic'].rules.push({
    ruleId: 'PROP.VOXEL_SIZE_MAX',
    gate: 'S2',
    severity: 'error',
    consumerId: 'prop_standard_gate',
    description: 'Duplicate ruleId collision test.',
  });
  const repDupRule = validateRegistry(dupRule);
  assert.equal(repDupRule.ok, false);
  assert.ok(repDupRule.errors.some((e) => e.code === REGISTRY_ERROR_CODES.DUPLICATE_RULE));

  // 2. Duplicate ruleId inside common.globalRules
  const dupGlobal = cloneMutable(FROZEN_REGISTRY);
  dupGlobal.common.globalRules.push({ ...dupGlobal.common.globalRules[0] });
  const repDupGlobal = validateRegistry(dupGlobal);
  assert.equal(repDupGlobal.ok, false);
  assert.ok(repDupGlobal.errors.some((e) => e.code === REGISTRY_ERROR_CODES.DUPLICATE_RULE));

  // 3. Duplicate standard ownership across two Wave 1 ruleFiles
  const dupOwner = cloneMutable(FROZEN_REGISTRY);
  dupOwner.ruleFiles[1].standardIds.push('building.standard');
  const repDupOwner = validateRegistry(dupOwner);
  assert.equal(repDupOwner.ok, false);
  assert.ok(repDupOwner.errors.some((e) => e.code === REGISTRY_ERROR_CODES.RULE_FILE_OWNERSHIP_CONFLICT));

  // 4. Duplicate exemptionId
  const dupEx = cloneMutable(FROZEN_REGISTRY);
  dupEx.exemptions.entries.push({ ...dupEx.exemptions.entries[0] });
  const repDupEx = validateRegistry(dupEx);
  assert.equal(repDupEx.ok, false);
  assert.ok(repDupEx.errors.some((e) => e.code === REGISTRY_ERROR_CODES.DUPLICATE_EXEMPTION));

  // 5. Duplicate active waveId
  const dupWave = cloneMutable(FROZEN_REGISTRY);
  dupWave.releaseScope.activeCloudWaves.push({ ...dupWave.releaseScope.activeCloudWaves[0] });
  const repDupWave = validateRegistry(dupWave);
  assert.equal(repDupWave.ok, false);
  assert.ok(repDupWave.errors.some((e) => e.code === REGISTRY_ERROR_CODES.DUPLICATE_WAVE_SCOPE));

  // 6. Duplicate category / standard / feature in array-form fixtures
  const dupCatArr = cloneMutable(FROZEN_REGISTRY);
  dupCatArr.categories = [
    ...Object.values(dupCatArr.categories),
    { ...dupCatArr.categories.building },
  ];
  assert.ok(
    validateRegistry(dupCatArr).errors.some((e) => e.code === REGISTRY_ERROR_CODES.DUPLICATE_CATEGORY)
  );

  // 7. Wave 1 loadedRuleFiles duplicate ruleId rejected
  const dupWave1 = cloneMutable(FROZEN_REGISTRY);
  dupWave1.loadedRuleFiles = [
    {
      file: 'buildings.v1.json',
      rules: [
        {
          ruleId: 'BUILDING.VOXEL_SIZE_MAX',
          gate: 'S2',
          severity: 'error',
          consumerId: 'building_craft_gate',
        },
      ],
    },
  ];
  assert.ok(
    validateRegistry(dupWave1).errors.some((e) => e.code === REGISTRY_ERROR_CODES.DUPLICATE_RULE)
  );
});

test('NEGATIVE: rejects contradictory thresholds, non-monotonic shell layers, and mutually incompatible features', () => {
  // 1. minVoxelSizeMeters > maxVoxelSizeMeters
  const badVoxel = cloneMutable(FROZEN_REGISTRY);
  badVoxel.standards['prop.small'].minVoxelSizeMeters = 0.02;
  badVoxel.standards['prop.small'].maxVoxelSizeMeters = 0.008;
  const rep1 = validateRegistry(badVoxel);
  assert.equal(rep1.ok, false);
  assert.ok(rep1.errors.some((e) => e.code === REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD));

  // 2. warnVerticesLod0 > maxVerticesLod0
  const badWarn = cloneMutable(FROZEN_REGISTRY);
  badWarn.standards['building.standard'].warnVerticesLod0 = 350000;
  badWarn.standards['building.standard'].maxVerticesLod0 = 340000;
  const rep2 = validateRegistry(badWarn);
  assert.equal(rep2.ok, false);
  assert.ok(rep2.errors.some((e) => e.code === REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD));

  // 3. Non-monotonic garment L1..L4 shell clearance
  const badShell = cloneMutable(FROZEN_REGISTRY);
  badShell.common.garmentContractV2.shellLayers.L2.minClearanceMeters = 0.012; // overlaps L1 max 0.015
  const rep3 = validateRegistry(badShell);
  assert.equal(rep3.ok, false);
  assert.ok(rep3.errors.some((e) => e.code === REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD));

  // 4. Composed rule interval contradiction (rule min > standard max)
  const badRuleInterval = cloneMutable(FROZEN_REGISTRY);
  badRuleInterval.standards['prop.small'].rules.push({
    ruleId: 'PROP.IMPOSSIBLE_VOXEL_FLOOR',
    gate: 'S2',
    severity: 'error',
    consumerId: 'prop_standard_gate',
    metric: 'voxel_size',
    min: 0.02,
    unit: 'm',
    description: 'Contradicts 0.008m prop ceiling.',
  });
  const rep4 = validateRegistry(badRuleInterval);
  assert.equal(rep4.ok, false);
  assert.ok(rep4.errors.some((e) => e.code === REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD));

  // 5. Mutually incompatible features at resolution time (option_b_eyes + honestly_eyeless)
  assert.throws(
    () =>
      resolveStandard(
        {
          entryId: 'paradox_fish',
          category: 'aquatic',
          features: ['option_b_eyes', 'honestly_eyeless'],
        },
        FROZEN_REGISTRY
      ),
    (err) => err instanceof AssetStandardRegistryError && err.code === REGISTRY_ERROR_CODES.CONTRADICTORY_FEATURES
  );

  // 6. Feature incompatible with category
  assert.throws(
    () =>
      resolveStandard(
        {
          entryId: 'building_with_skirt',
          category: 'building',
          features: ['split_skirt'],
        },
        FROZEN_REGISTRY
      ),
    (err) =>
      err instanceof AssetStandardRegistryError &&
      err.code === REGISTRY_ERROR_CODES.FEATURE_CATEGORY_INCOMPATIBLE
  );

  // 7. Unknown feature rejected
  assert.throws(
    () =>
      resolveStandard(
        {
          entryId: 'prop_unknown_feat',
          category: 'prop',
          features: ['imaginary_rainbow_beam'],
        },
        FROZEN_REGISTRY
      ),
    (err) => err instanceof AssetStandardRegistryError && err.code === REGISTRY_ERROR_CODES.UNKNOWN_FEATURE
  );
});

test('NEGATIVE: rejects wrong garment hostSlot botches, missing capability consumers, and illegal exemptions', () => {
  // Catch Wave-7B Hall of Shame wrong-slot jacket botch
  assert.throws(
    () =>
      resolveStandard(
        {
          entryId: 'c11_wda_gnm_goggle_leather_aviator',
          category: 'garment',
          standardId: 'garment.upper',
          hostSlot: 'headwear_hat',
        },
        FROZEN_REGISTRY
      ),
    (err) =>
      err instanceof AssetStandardRegistryError &&
      err.code === REGISTRY_ERROR_CODES.HOST_SLOT_STANDARD_MISMATCH
  );

  // Unregistered capability without consumer
  assert.throws(
    () =>
      resolveStandard(
        {
          entryId: 'ghost_cap_prop',
          category: 'prop',
          capabilities: [{ id: 'telekinesis_aura', consumerId: '' }],
        },
        FROZEN_REGISTRY
      ),
    (err) =>
      err instanceof AssetStandardRegistryError &&
      err.code === REGISTRY_ERROR_CODES.MISSING_CAPABILITY_CONSUMER
  );

  // Whole-category exemption forbidden
  const badCatEx = cloneMutable(FROZEN_REGISTRY);
  badCatEx.exemptions.entries.push({
    exemptionId: 'EX-BAD-WHOLE-CAT',
    scopeType: 'category',
    targetIds: ['garment'],
    category: 'garment',
    exemptRuleIds: ['GARMENT.VOXEL_SIZE_MAX'],
    reason: 'Illegal blanket exemption',
    owner: 'nobody',
    expiresAt: '2027-01-01',
    exitCondition: 'never',
  });
  assert.ok(
    validateRegistry(badCatEx).errors.some((e) => e.code === REGISTRY_ERROR_CODES.WHOLE_CATEGORY_EXEMPTION_FORBIDDEN)
  );

  // Permanent exemption forbidden
  const badPermEx = cloneMutable(FROZEN_REGISTRY);
  badPermEx.exemptions.entries[0].expiresAt = 'permanent';
  assert.ok(
    validateRegistry(badPermEx).errors.some((e) => e.code === REGISTRY_ERROR_CODES.PERMANENT_EXEMPTION_FORBIDDEN)
  );

  // Wildcard exemption target forbidden
  const badWildEx = cloneMutable(FROZEN_REGISTRY);
  badWildEx.exemptions.entries[0].targetIds = ['src/content/packs/*'];
  assert.ok(
    validateRegistry(badWildEx).errors.some((e) => e.code === REGISTRY_ERROR_CODES.WILDCARD_EXEMPTION_FORBIDDEN)
  );

  // Incompatible major standardVersion rejected
  assert.throws(
    () =>
      resolveStandard(
        { entryId: 'v2_future', category: 'building', standardVersion: '2.0.0' },
        FROZEN_REGISTRY
      ),
    (err) =>
      err instanceof AssetStandardRegistryError &&
      err.code === REGISTRY_ERROR_CODES.INCOMPATIBLE_STANDARD_VERSION
  );
});

test('explicit frozen legacy mapping requires opt-in and exemptions match deterministically by entry/file', () => {
  // Without opt-in, missing category is rejected
  assert.throws(
    () => resolveStandard({ entryId: 'c11_veh_legacy_minecart_switch' }, FROZEN_REGISTRY),
    (err) =>
      err instanceof AssetStandardRegistryError &&
      err.code === REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN
  );

  // With explicit opt-in, pinned legacy mapping resolves deterministically
  const migrated = resolveStandard(
    { entryId: 'c11_veh_legacy_minecart_switch' },
    FROZEN_REGISTRY,
    { allowFrozenLegacyMapping: true }
  );
  assert.equal(migrated.standardId, 'vehicle.mechanism');
  assert.equal(migrated.resolutionSource, 'explicit_legacy_migration');

  // Active vs expired exemption matching
  const active = findApplicableExemptions(
    { entryId: 'c2_sea_vessel_copperanvil_paddlewheel_ironclad' },
    FROZEN_REGISTRY,
    { asOfDate: '2026-12-22' }
  );
  assert.equal(active.active.length, 1);
  assert.equal(active.active[0].exemptionId, 'EX-VESSEL-OVER-BUDGET-W8D-001');
  assert.equal(active.expired.length, 0);

  const expired = findApplicableExemptions(
    { entryId: 'c2_sea_vessel_copperanvil_paddlewheel_ironclad' },
    FROZEN_REGISTRY,
    { asOfDate: '2027-02-01' }
  );
  assert.equal(expired.active.length, 0);
  assert.equal(expired.expired.length, 1);
});

test('release_scope.v1.json locks Wave-8A, Wave-8B (287 garments + hostSlot + Opt 1/2/3), Wave-8D, and approved benchmarks', () => {
  const w8a = getReleaseScopeForWave('Wave-8A', FROZEN_REGISTRY);
  const w8b = getReleaseScopeForWave('Wave-8B', FROZEN_REGISTRY);
  const w8d = getReleaseScopeForWave('Wave-8D', FROZEN_REGISTRY);

  assert.ok(w8a && w8b && w8d);
  assert.equal(w8a.totalFiles, 160);
  assert.equal(w8a.contract.sightedCount + w8a.contract.eyelessCount, 160);

  assert.equal(w8b.totalGarments, 287);
  assert.equal(w8b.intakeVerificationStatus, 'unverified');
  assert.deepEqual(w8b.contract.hostSlotCounts, {
    upper_outfit: 78,
    cloak_backpiece: 64,
    headwear_hat: 49,
    lower_outfit: 41,
    waist_ornament: 24,
    face_accessory: 19,
    footwear_shoes: 12,
  });
  assert.deepEqual(w8b.contract.optTierCounts, {
    'G-OPT1': 133,
    'G-OPT12': 71,
    'G-OPT13': 82,
    'G-OPT123': 1,
  });
  assert.equal(w8b.contract.splitSkirtCount, 72);
  assert.equal(w8b.contract.xpbdClothCount, 83);
  assert.equal(w8b.contract.hairstylesWithinHeadwearHatCount, 16);
  assert.equal(w8b.contract.antiCloneGates.globalMinUniqueShapes, 259);

  assert.equal(w8d.totalFiles, 134);
  assert.equal(
    w8d.contract.phase1ZeroThreeCleanup.count +
      w8d.contract.phase2VesselPolish.count +
      w8d.contract.phase3InplaceAtomicSpec.count +
      w8d.contract.phase4NewStandaloneAtomicSpec.count,
    134
  );

  // Approved frozen benchmarks recorded
  const bm = FROZEN_REGISTRY.releaseScope.approvedFrozenBenchmarks;
  assert.equal(bm.quadrupedAnatomyV2.core, 'QuadrupedAnatomyCore');
  assert.equal(bm.quadrupedAnatomyV2.status, 'approved_frozen');
  assert.equal(bm.modularHumanoidV2.core, 'ReusableHumanoidAnatomyCore');
  assert.equal(bm.modularHumanoidV2.voxelSizeMeters, 0.01);
  assert.equal(bm.modularHumanoidV2.approvedOutfitPlans.planA.status, 'approved_frozen');
  assert.equal(bm.modularHumanoidV2.approvedOutfitPlans.planB.status, 'approved_frozen');

  // Corrupted Wave-8B arithmetic must be rejected by validateRegistry
  const badW8b = cloneMutable(FROZEN_REGISTRY);
  badW8b.releaseScope.activeCloudWaves.find((w) => w.waveId === 'Wave-8B').contract.hostSlotCounts.upper_outfit = 99;
  assert.ok(
    validateRegistry(badW8b).errors.some((e) => e.code === REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD)
  );

  // Wave-8B optTier resolution cleanly composes Opt 1/2/3 features and rejects invalid optTier
  const opt123 = resolveStandard(
    {
      entryId: 'w8b_combo_garment',
      category: 'garment',
      hostSlot: 'lower_outfit',
      optTier: 'G-OPT123',
    },
    FROZEN_REGISTRY
  );
  assert.equal(opt123.standardId, 'garment.lower.split');
  assert.ok(opt123.features.includes('split_skirt'));
  assert.ok(opt123.features.includes('xpbd_cloth'));

  assert.throws(
    () =>
      resolveStandard(
        {
          entryId: 'w8b_bad_opt',
          category: 'garment',
          hostSlot: 'cloak_backpiece',
          optTier: 'G-OPT99',
        },
        FROZEN_REGISTRY
      ),
    (err) => err instanceof AssetStandardRegistryError && err.code === REGISTRY_ERROR_CODES.INVALID_SCHEMA
  );
});

test('diagnostic record enforces passed/failed/unverified/blocked statuses cleanly', () => {
  for (const status of DIAGNOSTIC_STATUSES) {
    const rec = createDiagnosticRecord({
      entryId: 'example_entry',
      standard: 'garment.lower.split@1.0.0',
      gate: 'S4',
      rule: 'GARMENT.KNEE_CLEARANCE',
      severity: 'error',
      measured: 0.007,
      limit: 0.003,
      unit: 'm',
      variant: 'short_stout',
      pose: 'deep_crouch',
      frame: 19,
      sourcePath: 'example.js',
      status,
    });
    assert.equal(rec.status, status);
  }

  assert.throws(
    () =>
      createDiagnosticRecord({
        entryId: 'x',
        standard: 'prop.small@1.0.0',
        gate: 'S2',
        rule: 'PROP.VOXEL_SIZE_MAX',
        status: 'skipped_ok',
      }),
    (err) => err instanceof AssetStandardRegistryError && err.code === REGISTRY_ERROR_CODES.INVALID_DIAGNOSTIC_STATUS
  );
});

test('all 6 WP-AC00 files pass strict zero-middot and zero-emoji hygiene', () => {
  const files = [
    'data/asset_standards/registry.v1.json',
    'data/asset_standards/common.v1.json',
    'data/asset_standards/exemptions.v1.json',
    'data/asset_standards/release_scope.v1.json',
    'scripts/engineering/lib/asset-standard-registry.mjs',
    'tests/asset-standard-registry.test.js',
  ];
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of files) {
    const text = fs.readFileSync(path.join(DEFAULT_REPO_ROOT, rel), 'utf8');
    assert.equal(text.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);
    assert.equal(text.includes('\u00b7'), false, `Middle-dot found in ${rel}`);
    assert.equal(emojiRe.test(text), false, `Unicode emoji found in ${rel}`);
  }
  assert.ok(assertValidRegistry(FROZEN_REGISTRY).ok);
});
