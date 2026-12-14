/**
 * @file tests/wp/A8-02/core-rarity-luck-hubs.test.js
 * Comprehensive verification suite for A8-Core modules:
 * - src/core/IdentityIds.js
 * - src/core/GrandHubTopologySpec.js
 * - src/core/RarityTuningConfig.js
 * - src/core/HiddenLuckService.js
 * - src/core/RewardCatalog.js
 * - src/core/index.js (additive barrel exports preserving Core Service Spine)
 *
 * Run with: node --test tests/wp/A8-02/*.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { createI18nService } from '../../../src/i18n/index.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

import {
  // Preserved Core Service Spine
  EventBus,
  CommandBus,
  ResourceScope,

  // IdentityIds
  IDENTITY_PREFIXES,
  IDENTITY_KINDS,
  computeShortDigest,
  createIdentityId,
  deriveMigrationId,
  parseIdentityId,
  isValidIdentityId,
  getIdentityKind,
  assertValidIdentityId,
  validateDecoupledIdentityBundle,
  computeRewardClaimKey,
  createMigrationIdManifest,
  createProfileId,
  createPassportId,
  createWorldId,
  createCampaignId,
  createRoomId,
  createPeerId,
  createActorId,
  createInstanceId,
  createEncounterId,
  createPlotId,
  createBlueprintId,

  // GrandHubTopologySpec
  GRAND_HUB_TOPOLOGY_VERSION,
  LEGACY_HUB_ANCHOR_ALIASES,
  GRAND_HUB_ANCHORS,
  GRAND_HUB_ANCHOR_LIST,
  OFFICIAL_STANDARD_WORLD_PRESETS,
  resolveCanonicalHubId,
  resolveHubAnchorByLegacyId,
  getOfficialWorldPreset,
  listOfficialWorldPresets,
  validateGrandHubAnchor,
  validateAllGrandHubs,

  // RarityTuningConfig
  RARITY_PLAN_VERSION,
  ENCOUNTER_TIER_IDS,
  ITEM_QUALITY_TIERS,
  DEFAULT_RARITY_TUNING_PROFILE,
  RARITY_TUNING_PRESETS,
  createRarityTuningProfile,
  validateRarityTuningProfile,
  computeEffectiveTierDistribution,
  rollWeightedEncounterTier,
  rollItemQualityForTier,
  evaluateProvenanceClassRule,

  // HiddenLuckService
  HIDDEN_FORTUNE_VERSION,
  FORTUNE_OMEN_BANDS,
  FORTUNE_OMEN_METADATA,
  EVENT_TWIST_DEFINITIONS,
  createInitialHiddenFortune,
  getPublicFortuneView,
  computeEncounterGenerationBias,
  evaluateEventDevelopmentTwist,
  recordOutcomeEcho,
  HiddenLuckService,
  createHiddenLuckService,

  // RewardCatalog
  REWARD_CATEGORIES,
  REWARD_POWER_BUDGET_CAPS,
  PROVENANCE_STAMP_VERSION,
  normalizeRewardCategory,
  validateRewardPowerBudget,
  buildProvenanceStamp,
  appendProvenanceTransfer,
  formatProvenanceSummary,
  DEFAULT_REWARD_DEFINITIONS,
  RewardCatalog,
  createDefaultRewardCatalog,
} from '../../../src/core/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function makeMulberry32(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 1. Barrel Preservation & Permanent Decoupled Identities (IdentityIds.js)
// ============================================================================

test('src/core/index.js preserves existing Core Service Spine exports', () => {
  assert.equal(typeof EventBus, 'function');
  assert.equal(typeof CommandBus, 'function');
  assert.equal(typeof ResourceScope, 'function');
});

test('IdentityIds defines all 11 canonical prefixes and generates collision-free runtime IDs', () => {
  const expectedPrefixes = {
    profile: 'prof_',
    passport: 'pass_',
    world: 'world_',
    campaign: 'camp_',
    room: 'room_',
    peer: 'peer_',
    actor: 'actor_',
    instance: 'inst_',
    encounter: 'enc_',
    plot: 'plot_',
    blueprint: 'bp_',
  };
  assert.deepEqual(IDENTITY_PREFIXES, expectedPrefixes);
  assert.equal(IDENTITY_KINDS.length, 11);

  const factories = [
    ['profile', createProfileId],
    ['passport', createPassportId],
    ['world', createWorldId],
    ['campaign', createCampaignId],
    ['room', createRoomId],
    ['peer', createPeerId],
    ['actor', createActorId],
    ['instance', createInstanceId],
    ['encounter', createEncounterId],
    ['plot', createPlotId],
    ['blueprint', createBlueprintId],
  ];

  for (const [kind, fn] of factories) {
    const seen = new Set();
    for (let i = 0; i < 400; i += 1) {
      const id = fn();
      assert.equal(id.startsWith(expectedPrefixes[kind]), true, `${kind} ID must start with ${expectedPrefixes[kind]}`);
      assert.equal(isValidIdentityId(id, kind), true);
      assert.equal(getIdentityKind(id), kind);
      assert.equal(seen.has(id), false, `Collision detected for ${kind}`);
      seen.add(id);
    }
  }
});

test('IdentityIds deterministic legacy migration IDs are idempotent across re-runs and kind-isolated', () => {
  const passA = deriveMigrationId('passport', 'v19_slot_1', 'camp_01:hero_main');
  const passB = deriveMigrationId('passport', 'v19_slot_1', 'camp_01:hero_main');
  const worldSameKey = deriveMigrationId('world', 'v19_slot_1', 'camp_01:hero_main');
  const passOtherSlot = deriveMigrationId('passport', 'v19_slot_2', 'camp_01:hero_main');

  assert.equal(passA, passB);
  assert.notEqual(passA, worldSameKey);
  assert.notEqual(passA, passOtherSlot);

  const parsed = parseIdentityId(passA);
  assert.equal(parsed.valid, true);
  assert.equal(parsed.kind, 'passport');
  assert.equal(parsed.isMigrated, true);

  const manifest1 = createMigrationIdManifest('v19_archive_alpha');
  const manifest2 = createMigrationIdManifest('v19_archive_alpha');
  const inst1 = manifest1.resolve('instance', 'slot_0:legacy_sword_4');
  const inst2 = manifest2.resolve('instance', 'slot_0:legacy_sword_4');
  assert.equal(inst1, inst2);
  assert.equal(isValidIdentityId(inst1, 'instance'), true);
  assert.equal(manifest1.exportMappings().length, 1);
});

test('IdentityIds strictly enforces P0-5 decoupling and validation errors', () => {
  const validBundle = {
    profileId: createProfileId(),
    passportId: createPassportId(),
    worldId: createWorldId(),
    campaignId: createCampaignId(),
    roomId: createRoomId(),
    peerId: createPeerId(),
    actorId: createActorId(),
    instanceId: createInstanceId(),
    encounterId: createEncounterId(),
    plotId: createPlotId(),
    blueprintId: createBlueprintId(),
  };
  assert.equal(validateDecoupledIdentityBundle(validBundle).valid, true);

  // Coupled / wrong-prefix bundle (e.g. peerId reusing passportId or raw seed string)
  const badBundle = {
    ...validBundle,
    peerId: validBundle.passportId,
    worldId: 'CINDER-7042-GORGE',
  };
  const check = validateDecoupledIdentityBundle(badBundle);
  assert.equal(check.valid, false);
  assert.ok(check.errors.length >= 2);

  assert.equal(isValidIdentityId('pass_short', 'passport'), false);
  assert.equal(isValidIdentityId('pass_INVALID_UPPERCASE_1234', 'passport'), false);
  assert.equal(isValidIdentityId(validBundle.passportId, 'world'), false);
  assert.throws(() => assertValidIdentityId(validBundle.passportId, 'world', 'worldId'), TypeError);
});

test('computeRewardClaimKey pins world-scope uniqueness regardless of claiming character', () => {
  const worldId = createWorldId();
  const pass1 = createPassportId();
  const pass2 = createPassportId();

  const worldClaimA = computeRewardClaimKey({
    worldId,
    opportunityId: 'opp_old_tailor_01',
    stageId: 'finale',
    rewardSlotId: 'slot_shears',
    scope: 'world',
    beneficiaryId: pass1,
  });
  const worldClaimB = computeRewardClaimKey({
    worldId,
    opportunityId: 'opp_old_tailor_01',
    stageId: 'finale',
    rewardSlotId: 'slot_shears',
    scope: 'world',
    beneficiaryId: pass2,
  });
  assert.equal(worldClaimA, worldClaimB, 'World-unique reward claimKey must be identical across players');

  const passClaimA = computeRewardClaimKey({
    worldId,
    opportunityId: 'opp_old_tailor_01',
    stageId: 'finale',
    rewardSlotId: 'slot_skill',
    scope: 'passport',
    beneficiaryId: pass1,
  });
  const passClaimB = computeRewardClaimKey({
    worldId,
    opportunityId: 'opp_old_tailor_01',
    stageId: 'finale',
    rewardSlotId: 'slot_skill',
    scope: 'passport',
    beneficiaryId: pass2,
  });
  assert.notEqual(passClaimA, passClaimB, 'Passport-scoped rewards must generate distinct claimKeys per character');
});

// ============================================================================
// 2. Grand Luxurious Fixed Core Hubs ("四城一港") & Curated Presets
// ============================================================================

test('GrandHubTopologySpec defines Grand Freeport (220x180m, 3 terraces, 9 rich districts) and 4 Grand Capitals', () => {
  assert.equal(GRAND_HUB_TOPOLOGY_VERSION, 1);
  assert.equal(GRAND_HUB_ANCHOR_LIST.length, 5);
  assert.equal(Object.keys(GRAND_HUB_ANCHORS).length, 5);

  const freeport = GRAND_HUB_ANCHORS.hub_grand_freeport;
  assert.ok(freeport);
  assert.deepEqual(freeport.protectedCoreFootprintM, { width: 220, depth: 180 });
  assert.equal(freeport.elevationTerraces.length, 3);
  assert.equal(freeport.districts.length, 9);

  const expectedDistrictIds = [
    'freeport_lighthouse_sky_pier',
    'freeport_royal_auction_promenade',
    'freeport_grand_adventurers_guild',
    'freeport_deepwell_monument_plaza',
    'freeport_estate_embarkation_quay',
    'freeport_artisan_masterwork_row',
    'freeport_hearth_tavern_amphitheater',
    'freeport_hall_of_provenance',
    'freeport_harbor_garden_walk',
  ];
  assert.deepEqual(
    freeport.districts.map((d) => d.districtId),
    expectedDistrictIds
  );
  assert.ok(freeport.serviceSockets.length >= 18);
  assert.ok(freeport.arrivalSockets.length >= 4);
  assert.ok(freeport.roadPorts.length >= 3);
  assert.ok(freeport.harborPorts.length >= 3);
  assert.ok(freeport.exhibitSockets.length >= 6);
  assert.equal(freeport.craftsmanshipBudget.zeroBareWalls, true);
  assert.ok(freeport.craftsmanshipBudget.minHandcraftedLandmarks >= 28);

  // Verify legacy alias resolution for old sparse enclave_caravan_greysail_cove_port
  assert.equal(LEGACY_HUB_ANCHOR_ALIASES.enclave_caravan_greysail_cove_port, 'hub_grand_freeport');
  assert.equal(resolveCanonicalHubId('enclave_caravan_greysail_cove_port'), 'hub_grand_freeport');
  const resolved = resolveHubAnchorByLegacyId('enclave_caravan_greysail_cove_port');
  assert.equal(resolved.hubId, 'hub_grand_freeport');
  assert.equal(resolveHubAnchorByLegacyId('nonexistent_hub_xyz'), null);

  // Verify 4 Grand Capitals
  const capitalIds = [
    'capital_morningstar_dawncrest',
    'capital_emeraldbough_whitebirch',
    'capital_copperanvil_ironvein',
    'capital_ironthorn_frostgate',
  ];
  for (const capId of capitalIds) {
    const cap = GRAND_HUB_ANCHORS[capId];
    assert.ok(cap, `Missing capital ${capId}`);
    assert.ok(cap.protectedCoreFootprintM.width >= 140 && cap.protectedCoreFootprintM.width <= 160);
    assert.ok(cap.protectedCoreFootprintM.depth >= 140 && cap.protectedCoreFootprintM.depth <= 160);
    assert.ok(cap.districts.length >= 5 && cap.districts.length <= 6);
    assert.ok(cap.serviceSockets.length >= 5);
    assert.ok(cap.arrivalSockets.length >= 2);
    assert.ok(cap.roadPorts.length >= 3);
    assert.ok(cap.exhibitSockets.length >= 2);
    assert.ok(cap.protectedZones.length >= 1);
    assert.equal(cap.craftsmanshipBudget.zeroBareWalls, true);
    assert.ok(Object.isFrozen(cap));
  }

  const allValid = validateAllGrandHubs();
  assert.equal(allValid.valid, true, JSON.stringify(allValid.errors));
  assert.equal(allValid.hubCount, 5);

  // Ensure validator catches sparse placeholder hubs
  const badHub = validateGrandHubAnchor({
    hubId: 'hub_grand_freeport',
    protectedCoreFootprintM: { width: 40, depth: 40 },
    districts: [],
    elevationTerraces: [],
    serviceSockets: [],
    arrivalSockets: [],
    roadPorts: [],
    exhibitSockets: [],
    protectedZones: [],
    craftsmanshipBudget: { zeroBareWalls: false, maxBareWallSpanM: 20 },
  });
  assert.equal(badHub.valid, false);
  assert.ok(badHub.errors.length >= 5);
});

test('OFFICIAL_STANDARD_WORLD_PRESETS exposes standard_01 with complete deterministic descriptor', () => {
  const std01 = getOfficialWorldPreset('standard_01');
  assert.ok(std01);
  assert.equal(std01.presetId, 'standard_01');
  assert.equal(std01.hubTopologyVersion, GRAND_HUB_TOPOLOGY_VERSION);
  assert.equal(std01.rarityPlanVersion, RARITY_PLAN_VERSION);
  assert.equal(std01.fixedHubIds.length, 5);
  assert.equal(OFFICIAL_STANDARD_WORLD_PRESETS.standard_01, std01);
  assert.ok(listOfficialWorldPresets().length >= 1);
});

// ============================================================================
// 3. Centralized Tunable Rarity Config (RarityTuningConfig.js)
// ============================================================================

test('RarityTuningConfig presets all validate cleanly and enforce Section 2.3 & anti-inflation guarantees', () => {
  for (const [presetName, profile] of Object.entries(RARITY_TUNING_PRESETS)) {
    const check = validateRarityTuningProfile(profile);
    assert.equal(check.valid, true, `Preset ${presetName} failed: ${JSON.stringify(check.errors)}`);
    assert.equal(Object.isFrozen(profile), true);

    // T4 guarantees at least 1 life line + 1 adventure line per world
    const t4 = profile.encounterTiers[4];
    assert.ok(t4.minPerWorld >= 2);
    assert.ok(t4.lifeLineMinGuarantee >= 1);
    assert.ok(t4.adventureLineMinGuarantee >= 1);

    // Anti-inflation: no tier allows legacy 60% legendary item quality
    for (const tier of ENCOUNTER_TIER_IDS) {
      assert.ok(
        profile.itemQualityWeights[tier].legendary <= profile.maxLegendaryQualityCap + 1e-9,
        `${presetName} tier ${tier} legendary exceeds cap`
      );
      assert.ok(profile.itemQualityWeights[tier].legendary <= 0.25);
    }
  }

  // Exact Section 2.3 STANDARD_BALANCED world budgets
  const std = DEFAULT_RARITY_TUNING_PROFILE.encounterTiers;
  assert.equal(std[0].minPerWorld, 80);
  assert.equal(std[1].minPerWorld, 32);
  assert.equal(std[1].maxPerWorld, 56);
  assert.equal(std[1].perPolityMin, 6);
  assert.equal(std[2].minPerWorld, 12);
  assert.equal(std[2].maxPerWorld, 20);
  assert.equal(std[2].perPolityMin, 2);
  assert.equal(std[3].minPerWorld, 4);
  assert.equal(std[3].maxPerWorld, 8);
  assert.equal(std[3].perPolityMin, 1);
  assert.equal(std[3].refreshAllowed, false);
  assert.equal(std[4].minPerWorld, 2);
  assert.equal(std[4].maxPerWorld, 3);
  assert.equal(std[4].refreshAllowed, false);
  assert.equal(std[4].lifeLineMinGuarantee, 1);
  assert.equal(std[4].adventureLineMinGuarantee, 1);
});

test('createRarityTuningProfile supports 1-number overrides and rejects broken configs', () => {
  const custom = createRarityTuningProfile({
    encounterTiers: {
      4: { maxPerWorld: 5, baseDiscoveryWeight: 0.03 },
    },
  });
  assert.equal(custom.encounterTiers[4].maxPerWorld, 5);
  assert.equal(custom.encounterTiers[4].baseDiscoveryWeight, 0.03);
  assert.equal(custom.encounterTiers[4].minPerWorld, 2);
  // Original default remains immutable
  assert.equal(DEFAULT_RARITY_TUNING_PROFILE.encounterTiers[4].maxPerWorld, 3);

  const fromPreset = createRarityTuningProfile('SCARCE_HARDCORE', {
    encounterTiers: { 3: { maxPerWorld: 7 } },
  });
  assert.equal(fromPreset.encounterTiers[3].maxPerWorld, 7);
  assert.equal(fromPreset.encounterTiers[4].maxPerWorld, 2);

  // Reject broken T4 life guarantee
  assert.throws(
    () =>
      createRarityTuningProfile({
        encounterTiers: { 4: { lifeLineMinGuarantee: 0 } },
      }),
    RangeError
  );

  // Reject legacy 60% legendary inflation
  assert.throws(
    () =>
      createRarityTuningProfile({
        itemQualityWeights: {
          4: { common: 0.1, fine: 0.1, masterwork: 0.1, exquisite: 0.1, legendary: 0.6 },
        },
      }),
    RangeError
  );

  // Reject min > max
  assert.throws(
    () =>
      createRarityTuningProfile({
        encounterTiers: { 2: { minPerWorld: 30, maxPerWorld: 20 } },
      }),
    RangeError
  );
});

test('computeEffectiveTierDistribution & rollWeightedEncounterTier respect luck shifts and exhausted world budgets', () => {
  const neutralDist = computeEffectiveTierDistribution(DEFAULT_RARITY_TUNING_PROFILE, { effectiveLuck: 0 });
  const luckyDist = computeEffectiveTierDistribution(DEFAULT_RARITY_TUNING_PROFILE, { effectiveLuck: 0.85 });
  const unluckyDist = computeEffectiveTierDistribution(DEFAULT_RARITY_TUNING_PROFILE, { effectiveLuck: -0.85 });

  const sumProb = (d) => ENCOUNTER_TIER_IDS.reduce((acc, t) => acc + d.probabilities[t], 0);
  assert.ok(Math.abs(sumProb(neutralDist) - 1.0) < 1e-9);
  assert.ok(Math.abs(sumProb(luckyDist) - 1.0) < 1e-9);
  assert.ok(luckyDist.probabilities[4] > neutralDist.probabilities[4]);
  assert.ok(luckyDist.probabilities[3] > neutralDist.probabilities[3]);
  assert.ok(unluckyDist.probabilities[4] < neutralDist.probabilities[4]);

  // Exhausted T3 & T4 budgets must NEVER be rolled
  const exhaustedBudget = { 0: 50, 1: 20, 2: 5, 3: 0, 4: 0 };
  const rng = makeMulberry32(9001);
  for (let i = 0; i < 600; i += 1) {
    const res = rollWeightedEncounterTier(rng, DEFAULT_RARITY_TUNING_PROFILE, {
      effectiveLuck: 1.0,
      worldRemainingByTier: exhaustedBudget,
    });
    assert.equal(res.exhausted, false);
    assert.ok(res.tier <= 2, `Rolled exhausted tier ${res.tier}`);
  }

  // Quality roll stays bounded well below legacy 60% legendary inflation even at T4 + max luck
  const qRng = makeMulberry32(4242);
  let legCount = 0;
  const trials = 3000;
  for (let i = 0; i < trials; i += 1) {
    const q = rollItemQualityForTier(qRng, DEFAULT_RARITY_TUNING_PROFILE, 4, { effectiveLuck: 1.0 });
    assert.ok(ITEM_QUALITY_TIERS.includes(q.quality));
    if (q.quality === 'legendary') legCount += 1;
  }
  const legRate = legCount / trials;
  assert.ok(legRate <= 0.18, `Expected bounded T4 legendary quality rate <= 0.18, got ${legRate.toFixed(3)}`);

  // Provenance class rule gate
  assert.equal(
    evaluateProvenanceClassRule(DEFAULT_RARITY_TUNING_PROFILE, 'season_verified', {
      encounterTier: 4,
      trustDomain: 'personal',
    }).allowed,
    false
  );
  assert.equal(
    evaluateProvenanceClassRule(DEFAULT_RARITY_TUNING_PROFILE, 'season_verified', {
      encounterTier: 4,
      trustDomain: 'verified',
    }).allowed,
    true
  );
});

// ============================================================================
// 4. Hidden Luck / Fortune System (HiddenLuckService.js)
// ============================================================================

test('HiddenLuckService creates deterministic private fortune and NEVER exposes raw numbers in public view', () => {
  const f1 = createInitialHiddenFortune('pass_seed_alpha_001');
  const f2 = createInitialHiddenFortune('pass_seed_alpha_001');
  assert.deepEqual(f1, f2);
  assert.equal(f1.version, HIDDEN_FORTUNE_VERSION);
  assert.ok(f1.baseLuck >= -1 && f1.baseLuck <= 1);
  assert.ok(f1.fateTurbulence >= 0 && f1.fateTurbulence <= 1);

  const probeVectors = [
    { baseLuck: 0.0, karmaStreak: 0, blessingShift: 0, fateTurbulence: 0.25, misfortuneDebt: 0 }, // quiet_stars
    { baseLuck: 0.2, karmaStreak: 0, blessingShift: 0, fateTurbulence: 0.25, misfortuneDebt: 0 }, // warm_breeze
    { baseLuck: 0.1, karmaStreak: 0, blessingShift: 0, fateTurbulence: 0.72, misfortuneDebt: 0 }, // keen_wind
    { baseLuck: 0.75, karmaStreak: 0.3, blessingShift: 0.2, fateTurbulence: 0.3, misfortuneDebt: 0 }, // gilded_omen
    { baseLuck: -0.75, karmaStreak: -0.3, blessingShift: -0.2, fateTurbulence: 0.7, misfortuneDebt: 0 }, // storm_shadow
  ];

  const observedBands = new Set();
  for (const vec of probeVectors) {
    const view = getPublicFortuneView(vec);
    observedBands.add(view.omenBand);
    assert.ok(FORTUNE_OMEN_BANDS.includes(view.omenBand));
    assert.ok(typeof view.labelKey === 'string' && view.labelKey.startsWith('fortune.omen.'));
    assert.ok(typeof view.readingText === 'string' && view.readingText.length > 4);

    // STRICT PRIVACY AUDIT: zero numbers, zero digits, zero private field names anywhere!
    for (const [k, v] of Object.entries(view)) {
      assert.notEqual(typeof v, 'number', `Public fortune view leaked numeric field "${k}"`);
      assert.equal(
        /baseLuck|karmaStreak|blessingShift|fateTurbulence|misfortuneDebt/.test(k),
        false,
        `Public view leaked private key "${k}"`
      );
      if (typeof v === 'string') {
        assert.equal(/\d/.test(v), false, `Public view string "${k}" must not leak numeric digits: ${v}`);
      }
    }
  }
  assert.equal(observedBands.size, 5, 'All 5 public omen bands should be reachable');
});

test('HiddenLuckService biases encounter generation within world budget and drives serendipitous + grim twists', () => {
  const svc = createHiddenLuckService();
  const brightFortune = {
    version: 1,
    baseLuck: 0.78,
    karmaStreak: 0.35,
    blessingShift: 0.25,
    fateTurbulence: 0.30,
    misfortuneDebt: 0.40,
    echoCount: 2,
    lastOutcomeTag: 'shrine_blessing',
  };
  const stormyFortune = {
    version: 1,
    baseLuck: -0.78,
    karmaStreak: -0.30,
    blessingShift: -0.25,
    fateTurbulence: 0.85,
    misfortuneDebt: 0.0,
    echoCount: 2,
    lastOutcomeTag: 'ominous_pact',
  };

  // Encounter generation bias
  const brightBias = svc.computeEncounterGenerationBias(brightFortune, {
    tier: 3,
    isRareVariant: true,
    colorMorphCandidate: true,
    remainingBudget: 2,
  });
  const stormyBias = svc.computeEncounterGenerationBias(stormyFortune, {
    tier: 3,
    isRareVariant: true,
    colorMorphCandidate: true,
    remainingBudget: 2,
  });
  assert.ok(brightBias.weightMultiplier > stormyBias.weightMultiplier);
  assert.ok(brightBias.rareVariantMultiplier > stormyBias.rareVariantMultiplier);
  assert.ok(brightBias.colorMorphChanceBonus > stormyBias.colorMorphChanceBonus);
  assert.ok(brightBias.weightMultiplier <= DEFAULT_RARITY_TUNING_PROFILE.luckClamps.maxEffectiveWeightMultiplier);

  // Exhausted budget always collapses bias to 0
  const exhaustedBias = svc.computeEncounterGenerationBias(brightFortune, {
    tier: 4,
    remainingBudget: 0,
  });
  assert.equal(exhaustedBias.budgetExhausted, true);
  assert.equal(exhaustedBias.weightMultiplier, 0);

  // Event development twists: bright fortune triggers serendipity, stormy fortune triggers grim twists!
  const rngBright = makeMulberry32(777);
  let brightSerendipity = 0;
  let brightGrim = 0;
  const brightKinds = new Set();
  for (let i = 0; i < 800; i += 1) {
    const twist = svc.evaluateEventDevelopmentTwist(
      brightFortune,
      { tier: 3, stage: i % 2 === 0 ? 'investigation' : 'climax', domain: i % 3 === 0 ? 'life' : 'adventure' },
      rngBright
    );
    if (twist.polarity === 'serendipitous') {
      brightSerendipity += 1;
      brightKinds.add(twist.twistKind);
    }
    if (twist.polarity === 'grim') brightGrim += 1;
  }

  const rngStorm = makeMulberry32(888);
  let stormSerendipity = 0;
  let stormGrim = 0;
  const stormKinds = new Set();
  for (let i = 0; i < 800; i += 1) {
    const twist = svc.evaluateEventDevelopmentTwist(
      stormyFortune,
      { tier: 3, stage: 'climax', domain: i % 3 === 0 ? 'life' : 'adventure' },
      rngStorm
    );
    if (twist.polarity === 'serendipitous') stormSerendipity += 1;
    if (twist.polarity === 'grim') {
      stormGrim += 1;
      stormKinds.add(twist.twistKind);
    }
  }

  assert.ok(brightSerendipity > brightGrim * 2, 'Bright fortune should strongly favor serendipitous twists');
  assert.ok(stormGrim > stormSerendipity * 1.5, 'Stormy/turbulent fortune should prominently surface grim twists');
  assert.ok(brightKinds.size >= 3, 'Should exercise all 3 serendipitous twist kinds');
  assert.ok(stormKinds.size >= 3, 'Should exercise all 3 grim twist kinds');

  // allowGrimTwist: false disables grim twists cleanly
  const rngSafe = makeMulberry32(555);
  for (let i = 0; i < 200; i += 1) {
    const twist = evaluateEventDevelopmentTwist(
      stormyFortune,
      { tier: 3, stage: 'climax', allowGrimTwist: false },
      rngSafe
    );
    assert.notEqual(twist.polarity, 'grim');
  }
});

test('recordOutcomeEcho performs pure mean-reverting karmic drift while preserving permanent baseLuck', () => {
  const initial = createInitialHiddenFortune('karmic_test_seed');
  let cur = initial;

  // Dry streak gently builds misfortuneDebt & positive karmaStreak
  for (let i = 0; i < 4; i += 1) {
    cur = recordOutcomeEcho(cur, 'dry_streak');
  }
  assert.equal(cur.baseLuck, initial.baseLuck, 'baseLuck must remain immutable across echoes');
  assert.ok(cur.misfortuneDebt > 0.4);
  assert.ok(cur.karmaStreak > 0.25);

  // Mythic jackpot cools down streak and burns down misfortuneDebt
  const afterJackpot = recordOutcomeEcho(cur, 'mythic_jackpot');
  assert.ok(afterJackpot.misfortuneDebt < cur.misfortuneDebt);
  assert.ok(afterJackpot.karmaStreak < cur.karmaStreak);
  assert.equal(afterJackpot.echoCount, cur.echoCount + 1);

  // World day ticks drift temporary values back toward equilibrium
  let drifted = afterJackpot;
  for (let d = 0; d < 25; d += 1) {
    drifted = recordOutcomeEcho(drifted, 'world_day_tick');
  }
  assert.ok(Math.abs(drifted.karmaStreak) < 0.08);
  assert.ok(Math.abs(drifted.blessingShift) < 0.05);
  assert.equal(drifted.baseLuck, initial.baseLuck);
});

// ============================================================================
// 5. Immutable Unified Reward Catalog & Provenance Builder (RewardCatalog.js)
// ============================================================================

test('RewardCatalog covers all 7 categories, all T0-T4 tiers, combat + slow-life masterworks, and alias queries', () => {
  const catalog = createDefaultRewardCatalog();
  assert.ok(catalog.size >= 25);
  assert.equal(Object.isFrozen(catalog), true);

  // All 7 canonical categories populated
  for (const cat of REWARD_CATEGORIES) {
    const entries = catalog.getByCategory(cat);
    assert.ok(entries.length >= 2, `Category "${cat}" should have >= 2 baseline entries`);
  }

  // All 5 tiers T0..T4 populated
  for (const tier of ENCOUNTER_TIER_IDS) {
    assert.ok(catalog.getByTier(tier).length >= 2, `Tier T${tier} should have baseline entries`);
  }

  // T4 contains BOTH adventure and life entries
  const t4Life = catalog.query({ rarityTier: 4, line: 'life' });
  const t4Adventure = catalog.query({ rarityTier: 4, line: 'adventure' });
  assert.ok(t4Life.length >= 2, 'T4 must include rich life masterworks/arts/appearances');
  assert.ok(t4Adventure.length >= 2, 'T4 must include adventure weapons/skills/titles');

  // Verify Section 2.2 orthogonal proof: fine-quality Old Tailor Brass Shears is a T4 world_unique heirloom!
  const shears = catalog.get('rew_lif_t4_old_tailor_brass_shears');
  assert.ok(shears);
  assert.equal(shears.rarityTier, 4);
  assert.equal(shears.defaultItemQuality, 'fine');
  assert.equal(shears.provenanceClass, 'world_unique');

  // Shorthand aliases work identically
  assert.equal(normalizeRewardCategory('equipment'), 'armor_relic');
  assert.equal(normalizeRewardCategory('life'), 'life_masterwork');
  assert.deepEqual(catalog.getByCategory('equipment'), catalog.getByCategory('armor_relic'));
  assert.deepEqual(catalog.getByCategory('skill'), catalog.getByCategory('skill_art'));

  // Catalog hash is deterministic regardless of input ordering
  const reversedCatalog = new RewardCatalog([...DEFAULT_REWARD_DEFINITIONS].reverse());
  assert.equal(catalog.getCatalogHash(), reversedCatalog.getCatalogHash());
});

test('validateRewardPowerBudget blocks every anti-inflation redline violation', () => {
  // Exceeds V19 enhancement/attack/DPS caps
  const opWeapon = validateRewardPowerBudget({
    category: 'weapon',
    rarityTier: 4,
    powerBudget: {
      enhancementPlus: REWARD_POWER_BUDGET_CAPS.maxEnhancementPlus + 1,
      attackBonus: 5,
      damageBonus: 9,
      sustainedDpsUpliftPct: 35,
      coreMechanicAffixCount: 2,
    },
  });
  assert.equal(opWeapon.valid, false);
  assert.ok(opWeapon.errors.length >= 4);

  // Title with combat stat forbidden
  const badTitle = validateRewardPowerBudget({
    category: 'title',
    rarityTier: 3,
    powerBudget: { attackBonus: 1, globalCombatMultiplier: 0.1 },
  });
  assert.equal(badTitle.valid, false);

  // Signature appearance with combat stat OR permanent full-body glow forbidden
  const badCloak = validateRewardPowerBudget({
    category: 'signature_appearance',
    rarityTier: 4,
    appearanceSpec: { permanentFullBodyGlow: true },
    powerBudget: { acBonus: 2 },
  });
  assert.equal(badCloak.valid, false);
  assert.equal(badCloak.errors.length, 2);

  // Recursive affix forbidden
  const badAffix = validateRewardPowerBudget({
    category: 'rare_affix',
    rarityTier: 4,
    affixSpec: {
      oncePerTurn: false,
      internalCooldown: 0,
      maxTriggerDepth: 4,
      selfTriggerAllowed: true,
      exclusiveGroup: '',
    },
  });
  assert.equal(badAffix.valid, false);
  assert.ok(badAffix.errors.length >= 4);

  // Zero-cost infinite life production or offspring inheriting world-unique forbidden
  const badLife = validateRewardPowerBudget({
    category: 'life_masterwork',
    rarityTier: 4,
    lifeSpec: {
      productionConstraints: [],
      breedableOrCraftable: true,
      offspringInheritsWorldUnique: true,
      zeroCostInfiniteCopy: true,
    },
  });
  assert.equal(badLife.valid, false);
  assert.ok(badLife.errors.length >= 3);
});

test('ProvenanceStamp hides raw world seed, preserves original origin on transfer, and distinguishes offspring', () => {
  const catalog = createDefaultRewardCatalog();
  const cloakDef = catalog.get('rew_app_t4_double_lined_travel_cloak');
  const rawSecretSeed = 'SECRET-RAW-SEED-99887766';
  const instId = createInstanceId();
  const worldId = createWorldId();
  const evePassport = createPassportId();
  const rowanPassport = createPassportId();

  const stamp = buildProvenanceStamp({
    instanceId: instId,
    definitionId: cloakDef.rewardId,
    itemDisplayName: cloakDef.nameZh,
    originWorldId: worldId,
    originWorldName: '灰湾大陆',
    originWorldSeed: rawSecretSeed,
    generatorVersion: 3,
    sourceEncounterId: createEncounterId(),
    sourceQuestNameKey: 'quest.old_tailor_last_order',
    sourceQuestFallbackName: '老裁缝的最后一单',
    sourceLocationKey: 'city.whitebirch',
    sourceLocationFallbackName: '白桦城外',
    firstOwnerPassportId: evePassport,
    firstOwnerDisplayName: '伊芙',
    creatorPassportId: evePassport,
    creatorDisplayName: '伊芙',
    acquiredGameDay: 142,
    acquiredWorldTime: 34120,
    trustDomain: 'friends',
    receiptId: 'rcpt_travel_0001',
    issuerId: 'spoofed_issuer',
    signature: 'spoofed_sig',
  });

  assert.equal(stamp.version, PROVENANCE_STAMP_VERSION);
  assert.equal(stamp.originSeedDigest, computeShortDigest(rawSecretSeed, 4));
  assert.equal(stamp.issuerId, null, 'Non-verified domain must strip issuerId');
  assert.equal(stamp.signature, null, 'Non-verified domain must strip signature');
  assert.equal(stamp.isOffspring, false);
  assert.equal(stamp.inheritsWorldUnique, true);

  // Transfer preserves original fields immutably
  const transferred = appendProvenanceTransfer(stamp, {
    toPassportId: rowanPassport,
    toDisplayName: '罗恩',
    transferKind: 'friend_gift',
    gameDay: 168,
    receiptId: 'rcpt_travel_0009',
  });
  assert.equal(transferred.firstOwnerPassportId, evePassport);
  assert.equal(transferred.firstOwnerDisplayName, '伊芙');
  assert.equal(transferred.originWorldName, '灰湾大陆');
  assert.equal(transferred.currentOwnerDisplayName, '罗恩');
  assert.equal(transferred.transferHistory.length, 1);

  // Format summary in zh-CN & en-US, verify raw seed never leaks & text hygiene is spotless
  const zhSummary = formatProvenanceSummary(transferred, { definition: cloakDef });
  assert.equal(zhSummary.text.includes(rawSecretSeed), false, 'Raw world seed must NEVER leak into summary');
  assert.equal(zhSummary.text.includes('伊芙'), true);
  assert.equal(zhSummary.text.includes('罗恩'), true);
  assert.equal(zhSummary.text.includes(stamp.originSeedDigest), true);
  assert.equal(validateTextHygiene(zhSummary).ok, true);

  const enI18n = createI18nService({ locale: 'en-US' });
  const enSummary = formatProvenanceSummary(transferred, { i18n: enI18n, definition: cloakDef });
  assert.equal(enSummary.text.includes('First Owner: 伊芙'), true);
  assert.equal(validateTextHygiene(enSummary).ok, true);

  // Bred offspring retains lineage without inheriting original world-unique status
  const offspringStamp = buildProvenanceStamp({
    instanceId: createInstanceId(),
    definitionId: 'rew_lif_t3_white_eared_reedhorn_fawn',
    itemDisplayName: '白耳苇角幼鹿',
    originWorldId: worldId,
    originWorldName: '灰湾大陆',
    originWorldSeed: rawSecretSeed,
    generatorVersion: 3,
    sourceEncounterId: createEncounterId(),
    sourceQuestNameKey: 'quest.saltflat_footprints',
    sourceQuestFallbackName: '盐滩上的脚印',
    sourceLocationKey: 'region.longbay_coast',
    sourceLocationFallbackName: '盐滩牧场',
    firstOwnerPassportId: evePassport,
    firstOwnerDisplayName: '伊芙',
    creatorPassportId: evePassport,
    creatorDisplayName: '伊芙',
    parentInstanceIds: [instId],
    acquiredGameDay: 210,
    acquiredWorldTime: 51000,
    trustDomain: 'personal',
    receiptId: 'rcpt_breed_001',
  });
  assert.equal(offspringStamp.isOffspring, true);
  assert.equal(offspringStamp.inheritsWorldUnique, false);
  const offspringSummary = formatProvenanceSummary(offspringStamp);
  assert.equal(offspringSummary.text.includes('后代血统'), true);
  assert.equal(validateTextHygiene(offspringSummary).ok, true);
});

// ============================================================================
// 6. Strict Text Hygiene & Copy/IP Compliance Across All A8-Core Files
// ============================================================================

test('All A8-Core data structures and source files pass text hygiene and copy-IP rules with zero violations', () => {
  assert.equal(validateTextHygiene(GRAND_HUB_ANCHORS).ok, true);
  assert.equal(validateTextHygiene(OFFICIAL_STANDARD_WORLD_PRESETS).ok, true);
  assert.equal(validateTextHygiene(RARITY_TUNING_PRESETS).ok, true);
  assert.equal(validateTextHygiene(FORTUNE_OMEN_METADATA).ok, true);
  assert.equal(validateTextHygiene(EVENT_TWIST_DEFINITIONS).ok, true);
  assert.equal(validateTextHygiene(DEFAULT_REWARD_DEFINITIONS).ok, true);

  const ownedSources = [
    'src/core/IdentityIds.js',
    'src/core/GrandHubTopologySpec.js',
    'src/core/RarityTuningConfig.js',
    'src/core/HiddenLuckService.js',
    'src/core/RewardCatalog.js',
    'src/core/index.js',
  ];

  for (const relPath of ownedSources) {
    const absPath = path.resolve(REPO_ROOT, relPath);
    const content = fs.readFileSync(absPath, 'utf8');
    const issues = scanSourceForCopyAndIp(content, relPath);
    assert.deepEqual(issues, [], `Copy/IP violations in ${relPath}: ${JSON.stringify(issues)}`);
    assert.equal(validateTextHygiene(content, relPath).ok, true, `Text hygiene failure in ${relPath}`);
  }
});
