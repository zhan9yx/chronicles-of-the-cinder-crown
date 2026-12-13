/**
 * @file tests/fixtures/save-fixtures.js
 * Synthetic legacy (V7/V10/V16/V18/V19), canonical (V19/V20), edge-case, and
 * intentionally broken/corrupted/future-schema save regression fixtures for WP-00-07.
 *
 * Redline compliance:
 * - EVERY synthetic save sample is explicitly tagged `sampleOrigin: 'synthetic'`.
 * - Synthetic samples are NEVER disguised as real user historical captures.
 * - Missing real historical captures are explicitly tracked in
 *   `HISTORICAL_SAMPLE_REGISTRY` and MUST NOT be counted as compatibility passes.
 */

import {
  CANONICAL_SAVE_SCHEMA_VERSION,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateSaveEnvelope,
} from '../../src/contracts/validators.js';
import {
  DEFAULT_BENCHMARK_SEED,
  DEFAULT_GENERATOR_VERSION,
  DEFAULT_REGION_ID,
  DEFAULT_REGION_NAME,
  createCharacterRecordFixture,
  createClockFixture,
} from './world-fixtures.js';

export const SAMPLE_ORIGIN_SYNTHETIC = 'synthetic';
export const SAMPLE_ORIGIN_REAL_CAPTURE = 'real_historical_capture';

/**
 * Explicit audit ledger separating real historical player save captures from
 * synthetic regression fixtures (per WP-00-07 redline).
 */
export const HISTORICAL_SAMPLE_REGISTRY = Object.freeze({
  hasRealHistoricalCaptures: false,
  realCaptures: Object.freeze([]),
  missingRealCaptureVersions: Object.freeze([7, 10, 16, 18, 19]),
  syntheticCoveredVersions: Object.freeze([7, 10, 16, 18, 19, 20]),
  policy:
    'Synthetic samples verify schema contracts, migration logic, and edge cases only. Missing real historical user captures MUST NEVER be counted as compatibility pass.',
});

/**
 * Audited V19 island ID divergence reference (SteamPlatformAndSaves.js:70-79 vs
 * MaritimeSeafaringAndShips3D.js:2026-2210 had zero ID overlap).
 * Explicitly records both registries so Wave 2 migration tests verify explicit mapping.
 */
export const V19_MARITIME_ISLAND_RECONCILIATION_REF = Object.freeze([
  Object.freeze({
    slot: 1,
    platformLegacyId: 'island_01_whitegull_lighthouse_key',
    runtimeSystemId: 'island_01_cliff_lighthouse_islet',
  }),
  Object.freeze({
    slot: 2,
    platformLegacyId: 'island_02_coral_siren_atoll',
    runtimeSystemId: 'island_02_coral_atoll_pearl_lagoon',
  }),
  Object.freeze({
    slot: 3,
    platformLegacyId: 'island_03_basalt_guano_crag',
    runtimeSystemId: 'island_06_chalk_cliff_seabird_roost',
  }),
  Object.freeze({
    slot: 4,
    platformLegacyId: 'island_04_sunken_galleon_shoal',
    runtimeSystemId: 'island_03_sunken_golden_galleon_reef',
  }),
  Object.freeze({
    slot: 5,
    platformLegacyId: 'island_05_ambergris_whale_isle',
    runtimeSystemId: 'island_08_whaler_driftwood_supply_cay',
  }),
  Object.freeze({
    slot: 6,
    platformLegacyId: 'island_06_monsoon_spice_archipelago',
    runtimeSystemId: 'island_04_sea_cave_smuggler_cove',
  }),
  Object.freeze({
    slot: 7,
    platformLegacyId: 'island_07_starfall_astrolabe_reef',
    runtimeSystemId: 'island_07_mist_elven_astrolabe_ruins',
  }),
  Object.freeze({
    slot: 8,
    platformLegacyId: 'island_08_cinder_volcanic_caldera_isle',
    runtimeSystemId: 'island_05_volcanic_hotspring_blacksand',
  }),
]);

/**
 * Deterministic pure-JS hex checksum helper (two salted FNV-1a 32-bit lanes -> 16-char hex).
 */
export function computeDeterministicHexDigest(input, salt = 'cinder_v20') {
  const text = `${salt}:${typeof input === 'string' ? input : JSON.stringify(input)}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((i + 1) * 31);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

export function computeDeterministicCrc32Hex(input) {
  const text = typeof input === 'string' ? input : JSON.stringify(input);
  let crc = 0xffffffff;
  for (let i = 0; i < text.length; i += 1) {
    crc ^= text.charCodeAt(i);
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

function signCanonicalEnvelope(envelopeWithoutHashes) {
  const clone = structuredClone(envelopeWithoutHashes);
  const crc32Signature = computeDeterministicCrc32Hex(clone);
  const checksum = computeDeterministicHexDigest({ ...clone, crc32Signature });
  return {
    ...clone,
    crc32Signature,
    checksum,
  };
}

/**
 * Builds a valid canonical SaveEnvelope (default schemaVersion 20) explicitly tagged
 * as synthetic in `extensions.sampleOrigin`.
 */
export function createCanonicalSaveEnvelope({
  schemaVersion = CANONICAL_SAVE_SCHEMA_VERSION,
  gameVersion = '1.0.0-v20',
  campaignId = 'camp_cinder_7042_synthetic',
  slotId = 'slot_1',
  revision = 1,
  savedAtUtc = '2026-12-13T17:15:00.000Z',
  seed = DEFAULT_BENCHMARK_SEED,
  regionId = DEFAULT_REGION_ID,
  regionName = DEFAULT_REGION_NAME,
  difficultyId = 'balanced',
  character = createCharacterRecordFixture(),
  party = [],
  clock = createClockFixture('goldenHourSave'),
  systems = {},
  v19Fidelity = {},
  extensions = {},
  worldDeltas = { openedChests: ['chest_mill_gorge_01'], defeatedEnemyIds: [] },
  rngState = { algorithm: 'mulberry32', state: 70421920 },
} = {}) {
  const mergedSystems = {
    combat: { activeEncounterId: null, heroHp: 12, heroMaxHp: 12 },
    quests: {
      activeIds: ['quest_tier0_mill_gorge_patrol'],
      completedIds: [],
      stages: { quest_tier0_mill_gorge_patrol: 'stage_defeat_raiders' },
    },
    inventory: {
      revision: 1,
      weightKg: 8.4,
      slots: structuredClone(character.inventory),
    },
    wardrobe: null,
    maritime: null,
    leasedPremises: null,
    economy: {
      currencyUnit: 'gp',
      balanceGp: character.goldGp,
      balanceCp: Math.round(character.goldGp * 100),
      ledgerRevision: 1,
    },
    companions: null,
    ...systems,
  };

  const mergedFidelity = {
    legacySourceVersion: schemaVersion,
    migratedFromLegacy: false,
    v19DomainsPreserved: {
      characterFaceMorphAndOrigin: true,
      wardrobeFashionAndDyes: Boolean(mergedSystems.wardrobe),
      leasedPremisesAndStaff: Boolean(mergedSystems.leasedPremises),
      companionPetsState: Boolean(mergedSystems.companions),
      maritimeSeafaringState: Boolean(mergedSystems.maritime),
      hiddenNpcAffinityCipherBlob: true,
      productionAndEcologyState: false,
      multiplayerSessionPrefs: false,
    },
    forbiddenAffinityNumbersScrubbed: true,
    canonicalCounts: {
      vesselClasses: 4,
      offshoreIslands: 8,
      oreVeinTypes: 24,
      homesteadCrops: 38,
      bardicScores: 36,
      musicalInstruments: 12,
    },
    migrationConflicts: [],
    ...v19Fidelity,
  };

  const baseEnvelope = {
    contractVersion: CONTRACT_VERSION,
    schemaVersion,
    gameVersion,
    campaignId,
    slotId,
    revision,
    savedAtUtc,
    units: { ...CANONICAL_UNITS },
    world: {
      seed,
      generatorVersion: DEFAULT_GENERATOR_VERSION,
      regionId,
      regionName,
      difficultyId,
      worldDeltas,
    },
    character,
    party,
    clock,
    systems: mergedSystems,
    rngState,
    v19Fidelity: mergedFidelity,
    extensions: {
      sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
      ...extensions,
    },
  };

  return signCanonicalEnvelope(baseEnvelope);
}

/* ============================================================================
 * SECTION 1: SYNTHETIC LEGACY HISTORICAL SAVE SAMPLES (V7, V10, V16, V18, V19)
 * ========================================================================== */

function createLegacyV7Sample() {
  return {
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    version: 7,
    schemaVersion: 7,
    slotId: 'slot_1',
    savedAt: 1735689600000,
    seed: DEFAULT_BENCHMARK_SEED,
    dayCount: 2,
    gold: 180,
    mithrilOre: 3,
    currentRegionIdx: 0,
    currentRegionName: DEFAULT_REGION_NAME,
    hero: {
      id: 'hero_0',
      name: '艾尔文·星烬',
      raceId: 'elf',
      subraceId: 'high_elf',
      classId: 'wizard',
      subclassId: 'evocation',
      backgroundId: 'monastery_scribe',
      level: 3,
      xp: 900,
      hp: 20,
      maxHp: 20,
      abilities: { STR: 10, DEX: 14, CON: 14, INT: 16, WIS: 12, CHA: 10 },
      position: { x: 0, y: 4.5, z: 5 },
    },
    party: [
      {
        id: 'hero_0',
        name: '艾尔文·星烬',
        raceId: 'elf',
        classId: 'wizard',
        level: 3,
        xp: 900,
        hp: 20,
        maxHp: 20,
        position: { x: 0, y: 4.5, z: 5 },
      },
    ],
    inventory: [{ id: 'wpn_ashwood_quarterstaff', quantity: 1 }],
    equipped: { mainHand: 'wpn_ashwood_quarterstaff' },
    worldFlags: { metWardenHelen: true },
    visitedLocations: ['anchor_mill_gorge'],
    lootedChests: ['chest_mill_01'],
    defeatedEnemies: ['enemy_gorge_goblin_01'],
    clues: ['clue_broken_seal'],
    timeOfDay: 'golden_hour',
  };
}

function createLegacyV10Sample() {
  return {
    ...createLegacyV7Sample(),
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    version: 10,
    schemaVersion: 10,
    difficultyMode: 'balanced',
    affixItems: [
      {
        id: 'affix_ember_blade_01',
        nameZh: '余烬锐锋长剑',
        slot: 'mainHand',
        rarity: 'uncommon',
        bonusAttack: 1,
      },
    ],
    craftingMaterials: { iron_ingot: 4, tanned_hide: 2 },
    activeMealBuff: { recipeId: 'dish_hearth_venison_stew', remainingSeconds: 1800 },
    guildState: {
      rankId: 'bronze',
      reputationPoints: 140,
      activePartyMercenaryIds: [],
      completedCommissionIds: ['comm_v10_gorge_scouts'],
    },
    fishingCookingState: {
      caughtSpeciesIds: ['fish_gorge_silver_trout'],
      knownRecipeIds: ['dish_hearth_venison_stew'],
      ingredients: { fish_gorge_silver_trout: 2 },
    },
    tradeState: {
      gold: 180,
      visitedCityIds: ['anchor_mill_gorge', 'settlement_greyhaven_port'],
      cargoManifest: [],
    },
  };
}

function createLegacyV16Sample() {
  return {
    ...createLegacyV10Sample(),
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    version: 16,
    schemaVersion: 16,
    dayCount: 9,
    labyrinthState: {
      insideLabyrinth: false,
      deepestStratumReached: 1,
      clearedRoomIds: ['stratum1_entry_hall'],
    },
    seasonWeatherState: {
      season: 'autumn',
      canonicalWeather: 'light_rain',
      preset: 'afternoon',
    },
    kingdomSettlementsState: {
      discoveredSettlementIds: ['anchor_mill_gorge', 'settlement_goldensheaf_windmill'],
      prosperityBySettlement: { anchor_mill_gorge: 54 },
    },
    mountStableState: {
      ownedMountIds: ['mount_steppe_bay_horse'],
      activeMountId: 'mount_steppe_bay_horse',
    },
    homesteadFarmingState: {
      unlockedPlotCount: 4,
      plantedCrops: [{ plotId: 0, cropId: 'crop_01_spring_wheat', growthStage: 2 }],
    },
    logHorizonEncounterState: {
      completedEventIds: ['evt_v11_gorge_caravan_escort'],
    },
    neutralEnclaveDiplomacyState: {
      treaties: { enclave_greyhaven_guild: 'trade_charter' },
    },
    mountBondAndPackState: {
      bondTier: 'trusted',
      saddlebagItems: [{ id: 'item_oats_bundle', quantity: 3 }],
    },
    armorSetAwakeningState: {
      unlockedSetIds: ['set_mill_warden_mail'],
    },
    worldEvolutionState: {
      worldTier: 2,
      resolvedCrisisIds: [],
    },
  };
}

function createLegacyV18Sample() {
  return {
    ...createLegacyV16Sample(),
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    version: 18,
    schemaVersion: 18,
    dayCount: 15,
    dungeonMeshiCulinaryState: {
      tastedMonsterDishIds: ['dish_v18_walking_mushroom_skewer'],
      monsterIngredients: { ing_walking_mushroom_cap: 3 },
    },
    isekaiGuildAndAppraisalState: {
      guildRank: 'silver',
      appraisedRelicIds: ['relic_v18_cracked_astrolabe'],
    },
    interconnectedSagaSnapshot: {
      activeSagaIds: ['saga_v18_01_cinder_gate'],
      completedNodeIds: ['node_mill_gorge_arrival'],
    },
    subterraneanLabyrinthState: {
      unlockedGateIds: ['gate_mill_gorge_well'],
      visitedStrata: [1, 2],
    },
    ecologyAndHomesteadV18: {
      magicalCropsPlanted: ['crop_v18_01_moonlight_mana_wheat'],
      spatialPouchLevel: 1,
    },
  };
}

/**
 * Synthetic V19 save matching the ACTUAL `src/main.js:_captureSavePayload()` keys,
 * reproducing the four audited V19 marker keys (`v19AppearanceSpec`, `v19WardrobeState`,
 * `v19MaritimeState`, `v19LeasedPremisesState`) that were lost by SteamPlatformAndSaves.js.
 */
function createLegacyV19MainJsRawSample() {
  return {
    ...createLegacyV18Sample(),
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    version: 19,
    schemaVersion: 19,
    dayCount: 22,
    gold: 420,
    hero: {
      id: 'hero_0',
      name: '艾尔文·灰炉',
      raceId: 'human',
      subraceId: 'sword_coast_human',
      classId: 'fighter',
      subclassId: 'champion',
      backgroundOriginId: 'origin_border_hunter',
      level: 4,
      xp: 2700,
      hp: 34,
      maxHp: 34,
      abilities: { STR: 16, DEX: 13, CON: 14, INT: 8, WIS: 12, CHA: 10 },
      position: { x: 12.4, y: 4.5, z: -8.2 },
    },
    v19AppearanceSpec: {
      faceShapeId: 'face_03_resolute_square',
      hairstyleId: 'hair_06_wavy_ronin',
      hairColorId: 'hair_col_02_chestnut',
      eyeStyleId: 'eye_02_amber_gold',
      facialMarkId: 'mark_04_brow_scar',
      skinToneId: 'skin_03_warm_wheat',
      bodyBuildId: 'sturdy',
      heightScale: 1.05,
      originId: 'origin_border_hunter',
      allegianceFactionId: 'faction_dawncrown_realm',
      markerTag: 'MARKER_V19_APPEARANCE_PRESERVED',
    },
    v19WardrobeState: {
      version: 'V19-R7-01',
      uidCounter: 8,
      ownedGarments: [
        {
          uid: 'gar_uid_1',
          garmentId: 'hat_sunspire_velvet_cavalier',
          primaryDyeId: 'dye_lapis_royal_blue',
          secondaryDyeId: 'dye_turmeric_dark_gold',
        },
        {
          uid: 'gar_uid_2',
          garmentId: 'upper_sunspire_velvet_tailcoat',
          primaryDyeId: 'dye_madder_crimson',
          secondaryDyeId: 'dye_bone_porcelain_ivory',
        },
      ],
      dyeInventory: {
        dye_lapis_royal_blue: 4,
        dye_turmeric_dark_gold: 3,
        dye_madder_crimson: 2,
      },
      equippedByActor: {
        player: {
          headwear_hat: 'gar_uid_1',
          upper_outfit: 'gar_uid_2',
        },
      },
      outfitLookbookPresets: [
        {
          presetKey: 'preset_0',
          slotIndex: 0,
          nameZh: '王都礼装',
          actorId: 'player',
          equippedPieceCount: 2,
          slots: { headwear_hat: 'gar_uid_1', upper_outfit: 'gar_uid_2' },
        },
      ],
      completedMilestones: ['milestone_first_dye'],
      markerTag: 'MARKER_V19_WARDROBE_PRESERVED',
    },
    v19MaritimeState: {
      ownedVesselIds: ['twin_mast_armed_caravel'],
      discoveredIslandIds: [
        'island_01_cliff_lighthouse_islet',
        'island_02_coral_atoll_pearl_lagoon',
        'island_03_sunken_golden_galleon_reef',
      ],
      navigationWindBonus: 0.08,
      sailingMode: 'ashore',
      activeRental: null,
      activeVessel: {
        instanceId: 'vessel_inst_01',
        archetypeId: 'twin_mast_armed_caravel',
        mooredHarborId: 'harbor_01_seagull_estuary_port',
        anchoredIslandId: 'island_01_cliff_lighthouse_islet',
        isAnchored: true,
        x: -240,
        y: 0,
        z: 1084,
        headingYaw: 0.42,
        hullHp: 220,
        freshWaterUnits: 18,
        lemonRationUnits: 14,
        steamCoalUnits: 0,
        cargoItems: [{ id: 'maritime_rainbow_sea_pearl', quantity: 2 }],
        fishCatchItems: [{ id: 'pelagic_bluefin_tuna', quantity: 1 }],
        distanceSailedM: 1840,
      },
      markerTag: 'MARKER_V19_MARITIME_PRESERVED',
    },
    v19LeasedPremisesState: {
      schemaVersion: 19,
      leasedPremisesCount: 1,
      leases: [
        {
          premisesId: 'valley_corner_shop',
          contract: {
            active: true,
            weeklyRentGp: 35,
            securityDepositGp: 35,
            businessMode: 'general_goods',
            paidThroughDay: 28,
            ledgerHistory: [{ day: 21, deltaGp: -35, kind: 'lease_rent' }],
          },
          placements: [
            { furnishingId: 'oak_cashier_abacus_counter', x: 2.0, y: 0, z: 1.5, yaw: 0 },
            { furnishingId: 'three_tier_pine_goods_shelf', x: 5.0, y: 0, z: 1.0, yaw: 1.57 },
          ],
          staffState: {
            staff: [{ npcId: 'npc_apprentice_lin', role: 'shop_clerk', dailyWageGp: 4 }],
            unlockedSpecialties: ['fresh_produce_display'],
          },
        },
      ],
      markerTag: 'MARKER_V19_LEASED_PREMISES_PRESERVED',
    },
  };
}

/**
 * Synthetic V19 dual-field conflict sample containing BOTH main.js keys AND
 * SteamPlatformAndSaves.js keys with divergent contents (tests conflict logging
 * and lossless raw backup preservation during Wave 2 migration).
 */
function createLegacyV19DualFieldConflictSample() {
  const base = createLegacyV19MainJsRawSample();
  return {
    ...base,
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    wardrobeFashionAndDyes: {
      equippedSlots: { headwear_hat: 'hat_maritime_admiral_tricorn' },
      ownedDyeIds: ['dye_deep_sea_navy'],
      conflictNote: 'Divergent platform-side wardrobe snapshot',
    },
    maritimeSeafaringState: {
      ownedVesselClasses: ['twin_mast_caravel'],
      discoveredOffshoreIslands: ['island_01_whitegull_lighthouse_key'],
      conflictNote: 'Divergent platform-side maritime island IDs',
    },
    leasedPremisesAndStaff: {
      activeLeaseIds: ['riverside_hearth_tavern'],
      conflictNote: 'Divergent platform-side lease snapshot',
    },
  };
}

/**
 * Synthetic legacy V19 edge sample capturing three audited falsy-value bugs:
 * `inventory: []` (main.js:6004), `gold: 0` (main.js:5998), `hp: 0` (main.js:6126).
 */
function createLegacyV19EdgeFalsySample() {
  const base = createLegacyV19MainJsRawSample();
  return {
    ...base,
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    gold: 0,
    inventory: [],
    hero: {
      ...base.hero,
      hp: 0,
      maxHp: 34,
    },
    party: [
      {
        ...base.hero,
        hp: 0,
        maxHp: 34,
      },
    ],
  };
}

/* ============================================================================
 * SECTION 2: CANONICAL VALID SAVE ENVELOPE FIXTURES (INCLUDING EDGE CASES)
 * ========================================================================== */

function createValidV20StandardEnvelope() {
  return createCanonicalSaveEnvelope({
    schemaVersion: 20,
    campaignId: 'camp_cinder_7042_standard',
    slotId: 'slot_1',
    revision: 3,
    extensions: {
      sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
      fixtureId: 'canonical_v20_standard',
    },
  });
}

function createValidV19CanonicalEnvelope() {
  return createCanonicalSaveEnvelope({
    schemaVersion: 19,
    gameVersion: '1.0.0-v19',
    campaignId: 'camp_cinder_7042_v19_envelope',
    slotId: 'slot_2',
    revision: 2,
    v19Fidelity: {
      legacySourceVersion: 19,
      migratedFromLegacy: false,
    },
    extensions: {
      sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
      fixtureId: 'canonical_v19_envelope',
    },
  });
}

function createValidEmptyInventoryEnvelope() {
  const character = createCharacterRecordFixture({
    overrides: {
      inventory: [],
      equipped: {
        mainHand: null,
        offHand: null,
        ranged: null,
        armor: null,
      },
    },
  });
  return createCanonicalSaveEnvelope({
    campaignId: 'camp_edge_empty_inventory',
    slotId: 'slot_1',
    character,
    systems: {
      inventory: {
        revision: 4,
        weightKg: 0,
        slots: [],
      },
    },
    extensions: {
      sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
      fixtureId: 'edge_empty_inventory',
      regressionTarget: 'src/main.js:6004 empty inventory restoration',
    },
  });
}

function createValidZeroGoldEnvelope() {
  const character = createCharacterRecordFixture({
    overrides: {
      goldGp: 0,
    },
  });
  return createCanonicalSaveEnvelope({
    campaignId: 'camp_edge_zero_gold',
    slotId: 'slot_1',
    character,
    systems: {
      economy: {
        currencyUnit: 'gp',
        balanceGp: 0,
        balanceCp: 0,
        ledgerRevision: 5,
      },
    },
    extensions: {
      sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
      fixtureId: 'edge_zero_gold',
      regressionTarget: 'zero goldGp must never fall back to 180 or 260',
    },
  });
}

function createValidDeadHeroEnvelope() {
  const character = createCharacterRecordFixture({
    overrides: {
      hp: 0,
      maxHp: 24,
    },
  });
  return createCanonicalSaveEnvelope({
    campaignId: 'camp_edge_dead_hero',
    slotId: 'slot_3',
    character,
    systems: {
      combat: {
        activeEncounterId: null,
        heroHp: 0,
        heroMaxHp: 24,
        heroIncapacitated: true,
        partyVitals: [{ actorId: character.id, hp: 0, maxHp: 24, status: 'dead' }],
      },
    },
    extensions: {
      sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
      fixtureId: 'edge_dead_hero_hp_zero',
      regressionTarget: 'src/main.js:6126 zero HP must not be clamped up to 1',
    },
  });
}

function createValidFullV19SubsystemsEnvelope() {
  const hero = createCharacterRecordFixture({
    id: 'hero_v19_full',
    classKey: 'fighter',
    profileKey: 'dwarf_broad',
    overrides: {
      level: 6,
      goldGp: 1485.5,
      equipped: {
        mainHand: 'wpn_iron_longsword',
        offHand: null,
        ranged: null,
        armor: 'arm_chain_shirt_starter',
        headwear_hat: 'hat_sunspire_velvet_cavalier',
        face_accessory: 'face_sunspire_noble_gold_monocle',
        upper_outfit: 'upper_sunspire_velvet_tailcoat',
        lower_outfit: 'lower_sunspire_court_riding_breeches',
        footwear_shoes: 'shoe_sunspire_cavalier_riding_boots',
        cloak_backpiece: 'cloak_sunspire_heraldic_swallowtail',
        waist_ornament: 'waist_sunspire_heraldic_brass_belt',
      },
    },
  });

  const companion = createCharacterRecordFixture({
    id: 'party_companion_elf_wizard',
    classKey: 'wizard',
    profileKey: 'elf_slender',
    overrides: {
      level: 5,
      goldGp: 0,
    },
  });

  return createCanonicalSaveEnvelope({
    schemaVersion: 20,
    campaignId: 'camp_v19_full_subsystems',
    slotId: 'slot_1',
    revision: 19,
    clock: createClockFixture('weeklyLeaseCycleDay7'),
    character: hero,
    party: [companion],
    systems: {
      combat: { activeEncounterId: null, heroHp: 52, heroMaxHp: 52 },
      quests: {
        activeIds: ['quest_v19_01_riverside_shack_new_signboard'],
        completedIds: ['quest_tier0_mill_gorge_patrol'],
      },
      inventory: {
        revision: 19,
        weightKg: 14.2,
        slots: structuredClone(hero.inventory),
      },
      wardrobe: {
        version: 'V19-R7-01',
        uidCounter: 12,
        dyePaletteVersion: 36,
        ownedGarments: [
          {
            uid: 'gar_uid_1',
            garmentId: 'hat_sunspire_velvet_cavalier',
            slot: 'headwear_hat',
            primaryDyeId: 'dye_lapis_royal_blue',
            secondaryDyeId: 'dye_turmeric_dark_gold',
          },
          {
            uid: 'gar_uid_2',
            garmentId: 'face_sunspire_noble_gold_monocle',
            slot: 'face_accessory',
            primaryDyeId: 'dye_turmeric_dark_gold',
            secondaryDyeId: 'dye_obsidian_pitch_black',
          },
          {
            uid: 'gar_uid_3',
            garmentId: 'upper_sunspire_velvet_tailcoat',
            slot: 'upper_outfit',
            primaryDyeId: 'dye_madder_crimson',
            secondaryDyeId: 'dye_bone_porcelain_ivory',
          },
          {
            uid: 'gar_uid_4',
            garmentId: 'lower_sunspire_court_riding_breeches',
            slot: 'lower_outfit',
            primaryDyeId: 'dye_obsidian_pitch_black',
            secondaryDyeId: 'dye_turmeric_dark_gold',
          },
          {
            uid: 'gar_uid_5',
            garmentId: 'shoe_sunspire_cavalier_riding_boots',
            slot: 'footwear_shoes',
            primaryDyeId: 'dye_walnut_deep_brown',
            secondaryDyeId: 'dye_turmeric_dark_gold',
          },
          {
            uid: 'gar_uid_6',
            garmentId: 'cloak_sunspire_heraldic_swallowtail',
            slot: 'cloak_backpiece',
            primaryDyeId: 'dye_malachite_emerald',
            secondaryDyeId: 'dye_turmeric_dark_gold',
          },
          {
            uid: 'gar_uid_7',
            garmentId: 'waist_sunspire_heraldic_brass_belt',
            slot: 'waist_ornament',
            primaryDyeId: 'dye_walnut_deep_brown',
            secondaryDyeId: 'dye_amber_beeswax',
          },
        ],
        dyeInventory: {
          dye_lapis_royal_blue: 5,
          dye_turmeric_dark_gold: 6,
          dye_madder_crimson: 4,
          dye_malachite_emerald: 3,
          dye_obsidian_pitch_black: 5,
        },
        equippedByActor: {
          [hero.id]: {
            headwear_hat: 'gar_uid_1',
            face_accessory: 'gar_uid_2',
            upper_outfit: 'gar_uid_3',
            lower_outfit: 'gar_uid_4',
            footwear_shoes: 'gar_uid_5',
            cloak_backpiece: 'gar_uid_6',
            waist_ornament: 'gar_uid_7',
          },
        },
        outfitLookbookPresets: [
          {
            presetKey: 'preset_royal_gala',
            slotIndex: 0,
            nameZh: '王都盛典全套',
            actorId: hero.id,
            equippedPieceCount: 7,
          },
        ],
      },
      maritime: {
        ownedVesselIds: ['coastal_wooden_skiff', 'twin_mast_armed_caravel'],
        discoveredIslandIds: V19_MARITIME_ISLAND_RECONCILIATION_REF.map(
          (entry) => entry.runtimeSystemId
        ),
        navigationWindBonus: 0.08,
        sailingMode: 'sailing',
        activeVessel: {
          instanceId: 'vessel_caravel_01',
          archetypeId: 'twin_mast_armed_caravel',
          mooredHarborId: 'harbor_01_seagull_estuary_port',
          anchoredIslandId: 'island_07_mist_elven_astrolabe_ruins',
          isAnchored: false,
          x: -1438,
          y: 0,
          z: 620,
          headingYaw: 1.15,
          hullHp: 240,
          freshWaterUnits: 20,
          lemonRationUnits: 16,
          steamCoalUnits: 0,
          cargoItems: [
            { id: 'maritime_rainbow_sea_pearl', quantity: 3 },
            { id: 'maritime_moonstone_astrolabe_shard', quantity: 1 },
          ],
          distanceSailedM: 6420,
        },
      },
      leasedPremises: {
        leasedPremisesCount: 2,
        leases: [
          {
            premisesId: 'valley_corner_shop',
            active: true,
            weeklyRentGp: 35,
            securityDepositGp: 35,
            paidThroughDay: 14,
            placements: [
              { furnishingId: 'oak_cashier_abacus_counter', x: 2.0, y: 0, z: 1.5, yaw: 0 },
              { furnishingId: 'three_tier_pine_goods_shelf', x: 5.0, y: 0, z: 1.0, yaw: 1.57 },
            ],
            staff: [{ npcId: 'npc_clerk_lin', role: 'shop_clerk', dailyWageGp: 4 }],
          },
          {
            premisesId: 'riverside_hearth_tavern',
            active: true,
            weeklyRentGp: 65,
            securityDepositGp: 65,
            paidThroughDay: 14,
            placements: [
              { furnishingId: 'tavern_oak_bartender_bar', x: 3.0, y: 0, z: 2.0, yaw: 0 },
            ],
            staff: [{ npcId: 'npc_barkeep_mira', role: 'tavern_host', dailyWageGp: 6 }],
          },
        ],
      },
      economy: {
        currencyUnit: 'gp',
        balanceGp: 1485.5,
        balanceCp: 148550,
        ledgerRevision: 44,
      },
      companions: {
        activePets: [
          {
            petId: 'pet_mill_black_cat_01',
            archetypeId: 'pet_black_cat',
            nameZh: '乌墨',
            bondStage: 'devoted',
          },
        ],
      },
    },
    v19Fidelity: {
      legacySourceVersion: 19,
      migratedFromLegacy: true,
      v19DomainsPreserved: {
        characterFaceMorphAndOrigin: true,
        wardrobeFashionAndDyes: true,
        leasedPremisesAndStaff: true,
        companionPetsState: true,
        maritimeSeafaringState: true,
        hiddenNpcAffinityCipherBlob: true,
        productionAndEcologyState: true,
        multiplayerSessionPrefs: true,
      },
      forbiddenAffinityNumbersScrubbed: true,
      migrationConflicts: [],
    },
    extensions: {
      sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
      fixtureId: 'edge_full_v19_subsystems',
      hiddenNpcAffinityCipherBlob: {
        version: 'v19_cipher_v1',
        salt: 'CINDER-7042-GORGE::v19_affinity',
        blob: '9f4a21c8e7b031d2a44c8f10b2e75d90',
      },
      productionAndEcologyState: {
        discoveredVeinCount: 24,
        unlockedCropCount: 38,
      },
      multiplayerSessionPrefs: {
        preferredMode: 'singleplayer',
        maxPeers: 4,
      },
    },
  });
}

/* ============================================================================
 * SECTION 3: BROKEN / CORRUPTED / FUTURE-SCHEMA FIXTURES (MUST FAIL LOUDLY)
 * ========================================================================== */

export const CORRUPTED_JSON_FIXTURES = Object.freeze({
  truncatedJson: Object.freeze({
    fixtureId: 'broken_corrupted_json_truncated',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    expectedErrorCodes: Object.freeze(['CORRUPTED_JSON']),
    rawJson:
      '{"contractVersion":1,"schemaVersion":20,"campaignId":"camp_broken_trunc","world":{"seed":"CINDER-7042-GORGE"',
    description: 'Truncated mid-write save JSON simulating interrupted non-atomic disk flush.',
  }),
  nonJsonGarbage: Object.freeze({
    fixtureId: 'broken_corrupted_json_garbage',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    expectedErrorCodes: Object.freeze(['CORRUPTED_JSON']),
    rawJson: '<<<CORRUPT_BINARY_SAVE_HEADER_00FF>>>',
    description: 'Non-JSON binary garbage simulating corrupted save file payload.',
  }),
});

function createBrokenFutureSchemaV99Envelope() {
  return createCanonicalSaveEnvelope({
    schemaVersion: 99,
    gameVersion: '9.9.0-v99-future',
    campaignId: 'camp_future_v99',
    slotId: 'slot_1',
    v19Fidelity: {
      legacySourceVersion: 20,
      migratedFromLegacy: false,
    },
    extensions: {
      sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
      fixtureId: 'broken_future_schema_v99',
    },
  });
}

function createBrokenParallelCurrencyAndOriginEnvelope() {
  const env = createValidV20StandardEnvelope();
  env.character.gold = 180;
  env.character.balance = 180;
  env.character.backgroundOriginId = 'monastery_scribe';
  return env;
}

function createBrokenRuntimeObjectLeakEnvelope() {
  const env = createValidV20StandardEnvelope();
  env.world.worldDeltas.leakedThreeMesh = {
    isObject3D: true,
    isMesh: true,
    name: 'VeinChunkMesh_Leaked',
  };
  return env;
}

function createBrokenUnscrubbedAffinityEnvelope() {
  const env = createValidV20StandardEnvelope();
  env.v19Fidelity.forbiddenAffinityNumbersScrubbed = false;
  return env;
}

function createBrokenInvalidChecksumAndUnitsEnvelope() {
  const env = createValidV20StandardEnvelope();
  env.checksum = 'NOT-HEX-!!!';
  env.units.currency = 'gold';
  return env;
}

function createBrokenDroppedV19SlicesEnvelope() {
  const env = createValidV20StandardEnvelope();
  delete env.systems.wardrobe;
  delete env.systems.maritime;
  delete env.systems.leasedPremises;
  return env;
}

/* ============================================================================
 * SECTION 4: STRUCTURED CATALOG & VALIDATION HELPER
 * ========================================================================== */

/**
 * Safely parses raw JSON text and validates it as a canonical SaveEnvelope.
 * Corrupted/truncated JSON fails explicitly with code `CORRUPTED_JSON`.
 */
export function parseAndValidateSaveJson(rawJson, options = {}) {
  if (typeof rawJson !== 'string' || rawJson.trim().length === 0) {
    return {
      ok: false,
      errors: [
        {
          path: '$',
          code: 'CORRUPTED_JSON',
          message: 'Save JSON input must be a non-empty string',
        },
      ],
    };
  }
  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    return {
      ok: false,
      errors: [
        {
          path: '$',
          code: 'CORRUPTED_JSON',
          message: `Failed to parse save JSON: ${err instanceof Error ? err.message : String(err)}`,
        },
      ],
    };
  }
  return validateSaveEnvelope(parsed, options);
}

/**
 * Master index of synthetic legacy save samples (unmigrated raw payloads).
 */
export const LEGACY_SAVE_FIXTURES = Object.freeze({
  v7Minimal: Object.freeze({
    fixtureId: 'legacy_v7_minimal',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    legacySchemaVersion: 7,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['UNMIGRATED_SAVE_VERSION']),
    createPayload: createLegacyV7Sample,
  }),
  v10GuildTrade: Object.freeze({
    fixtureId: 'legacy_v10_guild_trade',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    legacySchemaVersion: 10,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['UNMIGRATED_SAVE_VERSION']),
    createPayload: createLegacyV10Sample,
  }),
  v16ContinentDiplomacy: Object.freeze({
    fixtureId: 'legacy_v16_continent_diplomacy',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    legacySchemaVersion: 16,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['UNMIGRATED_SAVE_VERSION']),
    createPayload: createLegacyV16Sample,
  }),
  v18LabyrinthCulinary: Object.freeze({
    fixtureId: 'legacy_v18_labyrinth_culinary',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    legacySchemaVersion: 18,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['UNMIGRATED_SAVE_VERSION']),
    createPayload: createLegacyV18Sample,
  }),
  v19MainJsRaw: Object.freeze({
    fixtureId: 'legacy_v19_mainjs_raw',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    legacySchemaVersion: 19,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['INVALID_CONTRACT_VERSION', 'MISSING_SYSTEMS']),
    createPayload: createLegacyV19MainJsRawSample,
  }),
  v19DualFieldConflict: Object.freeze({
    fixtureId: 'legacy_v19_dual_field_conflict',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    legacySchemaVersion: 19,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['INVALID_CONTRACT_VERSION', 'MISSING_SYSTEMS']),
    createPayload: createLegacyV19DualFieldConflictSample,
  }),
  v19EdgeFalsyRaw: Object.freeze({
    fixtureId: 'legacy_v19_edge_falsy_raw',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    legacySchemaVersion: 19,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['INVALID_CONTRACT_VERSION', 'MISSING_SYSTEMS']),
    createPayload: createLegacyV19EdgeFalsySample,
  }),
});

/**
 * Master index of valid canonical SaveEnvelope fixtures (V19/V20 + edge cases).
 */
export const VALID_SAVE_ENVELOPE_FIXTURES = Object.freeze({
  v20Standard: Object.freeze({
    fixtureId: 'canonical_v20_standard',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    schemaVersion: 20,
    expectedCanonicalValidationOk: true,
    createEnvelope: createValidV20StandardEnvelope,
  }),
  v19Envelope: Object.freeze({
    fixtureId: 'canonical_v19_envelope',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    schemaVersion: 19,
    expectedCanonicalValidationOk: true,
    createEnvelope: createValidV19CanonicalEnvelope,
  }),
  edgeEmptyInventory: Object.freeze({
    fixtureId: 'edge_empty_inventory',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    schemaVersion: 20,
    expectedCanonicalValidationOk: true,
    createEnvelope: createValidEmptyInventoryEnvelope,
  }),
  edgeZeroGold: Object.freeze({
    fixtureId: 'edge_zero_gold',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    schemaVersion: 20,
    expectedCanonicalValidationOk: true,
    createEnvelope: createValidZeroGoldEnvelope,
  }),
  edgeDeadHeroHpZero: Object.freeze({
    fixtureId: 'edge_dead_hero_hp_zero',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    schemaVersion: 20,
    expectedCanonicalValidationOk: true,
    createEnvelope: createValidDeadHeroEnvelope,
  }),
  edgeFullV19Subsystems: Object.freeze({
    fixtureId: 'edge_full_v19_subsystems',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    schemaVersion: 20,
    expectedCanonicalValidationOk: true,
    createEnvelope: createValidFullV19SubsystemsEnvelope,
  }),
});

/**
 * Master index of intentionally broken / future-version SaveEnvelope fixtures
 * that MUST fail `validateSaveEnvelope` with explicit error codes.
 */
export const BROKEN_SAVE_ENVELOPE_FIXTURES = Object.freeze({
  futureSchemaV99: Object.freeze({
    fixtureId: 'broken_future_schema_v99',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['FUTURE_SCHEMA_VERSION']),
    createEnvelope: createBrokenFutureSchemaV99Envelope,
  }),
  parallelCurrencyAndOriginLeak: Object.freeze({
    fixtureId: 'broken_parallel_currency_and_origin',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze([
      'FORBIDDEN_PARALLEL_CURRENCY_FIELD',
      'LEGACY_FIELD_LEAK',
    ]),
    createEnvelope: createBrokenParallelCurrencyAndOriginEnvelope,
  }),
  runtimeThreeObjectLeak: Object.freeze({
    fixtureId: 'broken_runtime_object_leak',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['RUNTIME_OBJECT_LEAK']),
    createEnvelope: createBrokenRuntimeObjectLeakEnvelope,
  }),
  affinityNumbersUnscrubbed: Object.freeze({
    fixtureId: 'broken_affinity_unscrubbed',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['AFFINITY_SCRUB_REQUIRED']),
    createEnvelope: createBrokenUnscrubbedAffinityEnvelope,
  }),
  invalidChecksumAndUnits: Object.freeze({
    fixtureId: 'broken_invalid_checksum_and_units',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['INVALID_CHECKSUM', 'INVALID_CURRENCY_UNIT']),
    createEnvelope: createBrokenInvalidChecksumAndUnitsEnvelope,
  }),
  droppedV19SystemSlices: Object.freeze({
    fixtureId: 'broken_dropped_v19_slices',
    sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
    expectedCanonicalValidationOk: false,
    expectedErrorCodes: Object.freeze(['MISSING_SYSTEM_SLICE']),
    createEnvelope: createBrokenDroppedV19SlicesEnvelope,
  }),
});

export function getAllSaveFixtureDescriptors() {
  return [
    ...Object.values(LEGACY_SAVE_FIXTURES),
    ...Object.values(VALID_SAVE_ENVELOPE_FIXTURES),
    ...Object.values(BROKEN_SAVE_ENVELOPE_FIXTURES),
    ...Object.values(CORRUPTED_JSON_FIXTURES),
  ];
}
