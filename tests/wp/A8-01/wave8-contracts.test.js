/**
 * @file tests/wp/A8-01/wave8-contracts.test.js
 * Wave 8 Pre-B6 Shared Contracts (A-P01 ~ A-P08) verification suite.
 * Run with: node --test tests/wp/A8-01/wave8-contracts.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  IDENTITY_ID_PREFIXES,
  REWARD_CATEGORIES,
  REWARD_GRANT_SCOPES,
  HUB_TIERS,
  HUB_CRAFTSMANSHIP_FLOORS,
  FORTUNE_OMEN_BANDS,
  validateContractVersion,
  validateContractLock,
  validateTextHygiene,
  validateSaveEnvelope,
  validateAssetEntryDescriptor,
  validateIdentityId,
  validatePlayerProfileManifest,
  validateCharacterPassport,
  validateWorldDescriptor,
  validateRarityTuningProfile,
  validateProvenanceStamp,
  validateAssetDiscoveryMeta,
  validatePlotLocalDocument,
  validateHubAnchor,
} from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const CONTRACTS_DIR = path.join(REPO_ROOT, 'src/contracts');
const LOCK_PATH = path.join(CONTRACTS_DIR, 'contract-lock.json');

const WAVE8_CONTRACT_FILES = Object.freeze({
  'Passport.d.ts': [
    'ProfileId',
    'PassportId',
    'WorldId',
    'CampaignId',
    'RoomId',
    'PeerId',
    'ActorId',
    'ItemInstanceId',
    'EncounterId',
    'PlotId',
    'BlueprintId',
    'PlayerProfileManifest',
    'DiscoveryCodexSummary',
    'HeirloomStashSlice',
    'CharacterPassport',
    'PortableItem',
  ],
  'WorldInstance.d.ts': [
    'WorldMode',
    'WorldDescriptor',
    'WorldInstance',
    'WorldMembership',
    'PoliticsAndWarState',
    'DeepwellProgress',
    'WorldEconomySnapshot',
  ],
  'HubTopology.d.ts': [
    'HubTier',
    'HubDistrictSpec',
    'HubAnchor',
    'ServiceSocket',
    'ArrivalSocket',
    'ConnectionPort',
    'ExhibitDisplaySocket',
    'HubCraftsmanshipBudget',
  ],
  'RegionDelta.d.ts': [
    'RegionKey',
    'RegionSubscription',
    'RegionDeltaPatch',
    'RegionCheckpoint',
    'DeltaSyncFrame',
    'ReconnectCatchupEnvelope',
  ],
  'Travel.d.ts': [
    'WorldJoinHandshake',
    'PassportAdmissionPolicy',
    'TravelDepartureReceipt',
    'TravelReturnReceipt',
    'EconomyTrustCircle',
  ],
  'Rewards.d.ts': [
    'RewardClassification',
    'RarityTuningProfile',
    'HiddenFortuneVector',
    'FortuneOmenBand',
    'RewardCategory',
    'RewardGrantScope',
    'ProvenanceStamp',
    'ClaimBoxEntry',
    'RewardGrantReceipt',
    'WorldRarityState',
  ],
  'Plot.d.ts': [
    'PlotLocalTransform',
    'PlotLayoutDocument',
    'TerritoryPermission',
    'EstateVisitSession',
    'PortableBlueprint',
    'PlotInstance',
  ],
});

/* ============================================================================
 * Valid Fixture Factories
 * ========================================================================== */

function makeValidProvenance(overrides = {}) {
  return {
    version: 1,
    instanceId: 'inst_cloak_eve_0001',
    definitionId: 'reward_double_travel_cloak_t4',
    originWorldId: 'world_greybay_01',
    originWorldName: '灰湾大陆',
    originSeedDigest: '7f3a9c12',
    generatorVersion: 3,
    sourceEncounterId: 'enc_old_tailor_last_order_01',
    sourceQuestNameKey: 'quest.rare.old_tailor_last_order.title',
    sourceLocationKey: 'location.whitebirch.tailor_lane',
    firstOwnerPassportId: 'pass_eve_001',
    firstOwnerDisplayName: '伊芙',
    acquiredGameDay: 317,
    acquiredWorldTime: 27388800,
    creatorPassportId: 'pass_eve_001',
    trustDomain: 'personal',
    receiptId: 'rcpt_grant_0001',
    ...overrides,
  };
}

function makeValidPortableItem(overrides = {}) {
  return {
    instanceId: 'inst_cloak_eve_0001',
    definitionId: 'reward_double_travel_cloak_t4',
    quantity: 1,
    durability: 100,
    maxDurability: 100,
    dyeChannels: { primary: 'dye_forest_wool', secondary: 'dye_deep_emerald' },
    affixIds: ['affix_windproof_hem'],
    provenance: makeValidProvenance(),
    binding: 'bind_on_equip',
    lifecycleState: 'OWNED',
    originTrustDomain: 'personal',
    ...overrides,
  };
}

function makeValidPortableBlueprint(overrides = {}) {
  return {
    schemaVersion: 1,
    blueprintId: 'bp_tavern_oak_01',
    name: '白桦双层旅店蓝图',
    authorPassportId: 'pass_eve_001',
    sourcePlotId: 'plot_homestead_01',
    coordinateSpace: 'plot_local',
    gridSizeM: 0.5,
    requiredFootprintCells: { width: 24, depth: 20 },
    localBounds: {
      min: { x: -6, y: 0, z: -5 },
      max: { x: 6, y: 7.5, z: 5 },
    },
    buildings: [
      {
        placementId: 'plc_bldg_01',
        assetId: 'bldg_timber_tavern_01',
        kind: 'building',
        transform: {
          localPos: { x: 0, y: 0, z: 0 },
          localYawRad: 0,
          floorId: 0,
          gridX: 0,
          gridZ: 0,
        },
        objectVersion: 2,
      },
    ],
    furnishings: [
      {
        placementId: 'plc_furn_01',
        assetId: 'furn_oak_counter_01',
        kind: 'furnishing',
        transform: {
          localPos: { x: 1.5, y: 0, z: -1.0 },
          localYawRad: Math.PI / 2,
          floorId: 0,
          gridX: 3,
          gridZ: -2,
        },
        objectVersion: 1,
      },
    ],
    materialPaletteIds: ['mat_birch_timber', 'mat_slate_shingle'],
    signageAndMenu: {
      signboardTextKey: 'estate.sign.birch_hearth',
      menuRecipeIds: ['recipe_spiced_mead'],
      themeId: 'theme_woodland_inn',
    },
    excludesLiveAssets: true,
    createdAtUtc: '2026-12-14T07:00:00.000Z',
    ...overrides,
  };
}

function makeValidCharacterPassport(overrides = {}) {
  return {
    version: 1,
    passportId: 'pass_eve_001',
    profileId: 'prof_player_001',
    revision: 12,
    createdAtUtc: '2026-12-01T10:00:00.000Z',
    updatedAtUtc: '2026-12-14T07:00:00.000Z',
    identity: {
      name: '伊芙',
      raceId: 'elf',
      subraceId: 'wood_elf',
      cultureId: 'culture_emeraldbough',
      originId: 'origin_master_tailor_apprentice',
      bodyProfile: {
        raceId: 'elf',
        stature: 1.72,
        shoulderWidth: 0.4,
        chestDepth: 0.22,
        waistWidth: 0.28,
        hipWidth: 0.34,
        armLength: 0.63,
        legLength: 0.87,
        headScale: 0.98,
        footPlaneY: 0,
      },
      appearance: {
        faceShapeId: 'face_02_sylvan',
        hairstyleId: 'hair_05_braided_crown',
        hairColorId: 'hair_color_silver_ash',
        eyeStyleId: 'eye_04_moss_green',
        facialMarkId: 'mark_none',
        skinToneId: 'skin_02_fair_warm',
        bodyBuildId: 'slender',
        heightScale: 1.0,
        morphHash: 'c7e8a901b2d3f456',
      },
    },
    progression: {
      level: 8,
      experience: 34500,
      classLevels: { ranger: 5, artisan: 3 },
      learnedSkillIds: ['skill_double_lining_tailoring', 'skill_forest_stride'],
      crystalSlots: [
        {
          slotId: 'crys_slot_1',
          crystalId: 'crystal_verdant_loom',
          attunedSkillId: 'skill_double_lining_tailoring',
          tier: 2,
          charge: 100,
        },
      ],
      professionProgress: [
        { professionId: 'tailoring', rank: 6, experience: 12400 },
        { professionId: 'brewing', rank: 3, experience: 2800 },
      ],
      recipeIds: ['recipe_double_travel_cloak', 'recipe_autumn_berry_ale'],
      blueprintIds: ['bp_tavern_oak_01'],
    },
    possessions: {
      inventory: [makeValidPortableItem()],
      equippedBySlot: {
        cloak_backpiece: 'inst_cloak_eve_0001',
        mainHand: null,
      },
      wardrobe: {
        unlockedGarmentIds: ['garment_double_travel_cloak'],
        unlockedDyeIds: ['dye_forest_wool', 'dye_deep_emerald'],
        unlockedAppearanceIds: ['app_tailor_crest_hem'],
      },
      companions: [
        {
          companionInstanceId: 'inst_pet_white_ear_deer_01',
          speciesId: 'fauna_white_ear_deer',
          displayName: '霜耳',
          kind: 'pet',
          variantId: 'variant_albino_ear',
          provenance: makeValidProvenance({
            instanceId: 'inst_pet_white_ear_deer_01',
            definitionId: 'pet_white_ear_deer',
            sourceEncounterId: 'enc_saltflat_footprints_01',
          }),
        },
      ],
      mounts: [],
      titleIds: ['title_royal_tailor'],
      activeTitleId: 'title_royal_tailor',
      packedBlueprints: [makeValidPortableBlueprint()],
    },
    claimBox: [
      {
        claimEntryId: 'claim_box_01',
        claimKey: 'ck_world_greybay_01_enc_01_slot_1',
        recipientPassportId: 'pass_eve_001',
        originWorldId: 'world_greybay_01',
        rewardDefinitionId: 'reward_mill_irrigation_blueprint',
        category: 'life_masterwork',
        reason: 'inventory_full',
        status: 'pending',
        createdAtUtc: '2026-12-14T06:50:00.000Z',
      },
    ],
    ownedPlotRefs: [
      {
        plotId: 'plot_homestead_01',
        worldId: 'world_greybay_01',
        worldName: '灰湾大陆',
        regionId: 'region_whitebirch_vale',
        estateName: '白桦旅店',
        tier: 2,
      },
    ],
    provenanceRefs: ['rcpt_grant_0001'],
    hiddenFortune: {
      neverDisplayNumericValues: true,
      explorationAttunement: 42.5,
      craftSerendipity: 68.0,
      ecologicalHarmony: 55.2,
      socialResonance: 61.8,
      omenBand: 'gathering_tide',
      lastEvaluatedDay: 317,
    },
    trustDomain: 'personal',
    travelState: 'at_home',
    activeTravelId: null,
    homeWorldId: 'world_greybay_01',
    lastCommittedReceiptSeq: 18,
    ...overrides,
  };
}

function makeValidProfileManifest(overrides = {}) {
  return {
    version: 1,
    profileId: 'prof_player_001',
    displayName: '旅人档案',
    createdAtUtc: '2026-12-01T10:00:00.000Z',
    updatedAtUtc: '2026-12-14T07:00:00.000Z',
    activePassportId: 'pass_eve_001',
    passportIds: ['pass_eve_001', 'pass_rowan_002', 'pass_kael_003'],
    worldIds: ['world_greybay_01', 'world_standard_01'],
    discoveryCodex: {
      schemaVersion: 1,
      discoveredEncounterFamilyIds: ['fam_mill_water_dispute', 'fam_old_tailor_last_order'],
      discoveredRewardDefinitionIds: ['reward_double_travel_cloak_t4'],
      discoveredBiomeIds: ['biome_whitebirch_glade', 'biome_salt_flat_basin'],
      discoveredRecipeIds: ['recipe_double_travel_cloak'],
      discoveredCreatureFamilyIds: ['fam_salt_flat_migrator'],
      visitedWorldSeedDigests: ['7f3a9c12', 'a1b2c3d4'],
      totalDiscoveries: 6,
      updatedAtUtc: '2026-12-14T07:00:00.000Z',
    },
    heirloomStash: {
      stashId: 'stash_prof_001',
      capacity: 48,
      items: [makeValidPortableItem({ instanceId: 'inst_heirloom_ring_01' })],
      revision: 3,
    },
    schemaRevision: 1,
    ...overrides,
  };
}

function makeValidRarityTuningProfile(overrides = {}) {
  return {
    profileId: 'rarity_tuning_v20_standard',
    version: 1,
    schemaVersion: 1,
    label: 'V20 五级世界奇遇标准预算',
    tiers: {
      0: {
        tier: 0,
        minPerWorld: 80,
        maxPerWorld: 160,
        selectionWeight: 100,
        luckSensitivity: 0.1,
        replenishCooldownDays: 7,
        allowDuplicateFamilyInWorld: true,
      },
      1: {
        tier: 1,
        minPerWorld: 32,
        maxPerWorld: 56,
        selectionWeight: 40,
        luckSensitivity: 0.25,
        replenishCooldownDays: 14,
        perPolityMinimum: 6,
        allowDuplicateFamilyInWorld: true,
      },
      2: {
        tier: 2,
        minPerWorld: 12,
        maxPerWorld: 20,
        selectionWeight: 16,
        luckSensitivity: 0.35,
        replenishCooldownDays: 30,
        perPolityMinimum: 2,
        allowDuplicateFamilyInWorld: false,
      },
      3: {
        tier: 3,
        minPerWorld: 4,
        maxPerWorld: 8,
        selectionWeight: 6,
        luckSensitivity: 0.2,
        replenishCooldownDays: null,
        perPolityMinimum: 1,
        allowDuplicateFamilyInWorld: false,
      },
      4: {
        tier: 4,
        minPerWorld: 2,
        maxPerWorld: 3,
        selectionWeight: 2,
        luckSensitivity: 0.1,
        replenishCooldownDays: null,
        requireLifeBranchMinimum: 1,
        requireAdventureBranchMinimum: 1,
        allowDuplicateFamilyInWorld: false,
      },
    },
    maxRepeatFamilyRateAcrossConsecutiveWorlds: 0.15,
    override: {
      overrideId: 'ov_season_harvest_focus',
      reason: '秋收节轻度调高 T2 生活奇遇权重',
      globalLuckMultiplier: 1.1,
      tierOverrides: {
        2: { minPerWorld: 14, maxPerWorld: 22, luckSensitivity: 0.4 },
      },
      disabledFamilyIds: ['fam_winter_blizzard_lost_bell'],
      forcedFamilyIds: ['fam_mill_water_dispute'],
    },
    antiInflationCapsRef: 'V19_ANTI_INFLATION_CAPS',
    ...overrides,
  };
}

function makeValidGrandHubAnchor(tier = 'grand_freeport') {
  const isFreeport = tier === 'grand_freeport';
  const floor = HUB_CRAFTSMANSHIP_FLOORS[tier];
  const halfSpan = isFreeport ? 110 : 80;
  const districts = isFreeport
    ? [
        {
          districtId: 'dist_grand_quays',
          nameKey: 'hub.greysail.grand_quays',
          role: 'harbor_quays',
          localBounds: { min: { x: -110, y: 0, z: -110 }, max: { x: 110, y: 24, z: -20 } },
          elevationStories: 2,
          landmarkAssetIds: ['landmark_greysail_lighthouse', 'landmark_harbor_arch'],
          serviceSocketIds: ['svc_harbor_master', 'svc_estate_gate'],
          exhibitSocketIds: ['exh_trophy_arch_01'],
          cameraSafeZones: [{ min: { x: -40, y: 0, z: -60 }, max: { x: 40, y: 18, z: -20 } }],
        },
        {
          districtId: 'dist_guild_concourse',
          nameKey: 'hub.greysail.guild_concourse',
          role: 'grand_guild_hall',
          localBounds: { min: { x: -110, y: 0, z: -20 }, max: { x: 0, y: 32, z: 60 } },
          elevationStories: 3,
          landmarkAssetIds: ['landmark_grand_guild_rotunda'],
          serviceSocketIds: ['svc_guild_reception', 'svc_party_board'],
          exhibitSocketIds: ['exh_relic_pedestal_01'],
          cameraSafeZones: [{ min: { x: -80, y: 0, z: -10 }, max: { x: -10, y: 20, z: 50 } }],
        },
        {
          districtId: 'dist_auction_promenade',
          nameKey: 'hub.greysail.auction_promenade',
          role: 'auction_exchange',
          localBounds: { min: { x: 0, y: 0, z: -20 }, max: { x: 110, y: 28, z: 60 } },
          elevationStories: 3,
          landmarkAssetIds: ['landmark_gilded_exchange_hall'],
          serviceSocketIds: ['svc_auction_house', 'svc_provenance_appraiser'],
          exhibitSocketIds: ['exh_garment_mannequin_01', 'exh_weapon_rack_01'],
          cameraSafeZones: [{ min: { x: 10, y: 0, z: -10 }, max: { x: 90, y: 20, z: 50 } }],
        },
        {
          districtId: 'dist_deepwell_gatehouse',
          nameKey: 'hub.greysail.deepwell_gatehouse',
          role: 'deepwell_gatehouse',
          localBounds: { min: { x: -70, y: 0, z: 60 }, max: { x: 70, y: 34, z: 110 } },
          elevationStories: 3,
          landmarkAssetIds: ['landmark_deepwell_monolith_gate'],
          serviceSocketIds: ['svc_deepwell_entry'],
          exhibitSocketIds: ['exh_estate_plaque_01'],
          cameraSafeZones: [{ min: { x: -40, y: 0, z: 65 }, max: { x: 40, y: 24, z: 105 } }],
        },
      ]
    : [
        {
          districtId: 'dist_sun_plaza',
          nameKey: 'hub.morningstar.sun_plaza',
          role: 'ceremonial_plaza',
          localBounds: { min: { x: -80, y: 0, z: -80 }, max: { x: 80, y: 28, z: 0 } },
          elevationStories: 2,
          landmarkAssetIds: ['landmark_dawncrest_fountain_arch'],
          serviceSocketIds: ['svc_guild_reception', 'svc_party_board'],
          exhibitSocketIds: ['exh_garment_mannequin_01'],
          cameraSafeZones: [{ min: { x: -45, y: 0, z: -45 }, max: { x: 45, y: 20, z: -5 } }],
        },
        {
          districtId: 'dist_royal_citadel',
          nameKey: 'hub.morningstar.royal_citadel',
          role: 'royal_citadel',
          localBounds: { min: { x: -80, y: 0, z: 0 }, max: { x: 0, y: 38, z: 80 } },
          elevationStories: 4,
          landmarkAssetIds: ['landmark_dawncrest_keep'],
          serviceSocketIds: ['svc_estate_gate'],
          exhibitSocketIds: ['exh_relic_pedestal_01'],
          cameraSafeZones: [{ min: { x: -65, y: 0, z: 10 }, max: { x: -10, y: 22, z: 65 } }],
        },
        {
          districtId: 'dist_artisan_promenade',
          nameKey: 'hub.morningstar.artisan_promenade',
          role: 'artisan_promenade',
          localBounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 80, y: 24, z: 80 } },
          elevationStories: 2,
          landmarkAssetIds: ['landmark_sunspire_guild_colonnade'],
          serviceSocketIds: ['svc_tailor_salon', 'svc_blacksmith_atelier'],
          exhibitSocketIds: ['exh_shop_signboard_01'],
          cameraSafeZones: [{ min: { x: 10, y: 0, z: 10 }, max: { x: 65, y: 18, z: 65 } }],
        },
      ];

  const serviceSockets = isFreeport
    ? [
        { socketId: 'svc_harbor_master', serviceKind: 'harbor_master', districtId: 'dist_grand_quays', localPosition: { x: -12, y: 0, z: -70 }, facingYawRad: 0, floorId: 0, interactionRadiusM: 2.5, requiredClearanceM: 1.5 },
        { socketId: 'svc_estate_gate', serviceKind: 'estate_visit_gate', districtId: 'dist_grand_quays', localPosition: { x: 18, y: 0, z: -42 }, facingYawRad: 0, floorId: 0, interactionRadiusM: 2.5, requiredClearanceM: 2.0 },
        { socketId: 'svc_guild_reception', serviceKind: 'guild_reception', districtId: 'dist_guild_concourse', localPosition: { x: -40, y: 0, z: 15 }, facingYawRad: 1.57, floorId: 0, interactionRadiusM: 2.5, requiredClearanceM: 1.5 },
        { socketId: 'svc_party_board', serviceKind: 'party_recruitment_board', districtId: 'dist_guild_concourse', localPosition: { x: -24, y: 0, z: 10 }, facingYawRad: 1.57, floorId: 0, interactionRadiusM: 2.0, requiredClearanceM: 1.5 },
        { socketId: 'svc_auction_house', serviceKind: 'auction_house', districtId: 'dist_auction_promenade', localPosition: { x: 42, y: 0, z: 18 }, facingYawRad: -1.57, floorId: 0, interactionRadiusM: 2.5, requiredClearanceM: 2.0 },
        { socketId: 'svc_provenance_appraiser', serviceKind: 'provenance_appraiser', districtId: 'dist_auction_promenade', localPosition: { x: 56, y: 0, z: 24 }, facingYawRad: -1.57, floorId: 0, interactionRadiusM: 2.0, requiredClearanceM: 1.5 },
        { socketId: 'svc_deepwell_entry', serviceKind: 'deepwell_main_entry', districtId: 'dist_deepwell_gatehouse', localPosition: { x: 0, y: 0, z: 88 }, facingYawRad: Math.PI, floorId: 0, interactionRadiusM: 3.5, requiredClearanceM: 3.0 },
      ]
    : [
        { socketId: 'svc_guild_reception', serviceKind: 'guild_reception', districtId: 'dist_sun_plaza', localPosition: { x: -20, y: 0, z: -24 }, facingYawRad: 0, floorId: 0, interactionRadiusM: 2.5, requiredClearanceM: 1.5 },
        { socketId: 'svc_party_board', serviceKind: 'party_recruitment_board', districtId: 'dist_sun_plaza', localPosition: { x: 20, y: 0, z: -24 }, facingYawRad: 0, floorId: 0, interactionRadiusM: 2.0, requiredClearanceM: 1.5 },
        { socketId: 'svc_estate_gate', serviceKind: 'estate_visit_gate', districtId: 'dist_royal_citadel', localPosition: { x: -30, y: 0, z: 32 }, facingYawRad: 1.57, floorId: 0, interactionRadiusM: 2.5, requiredClearanceM: 2.0 },
        { socketId: 'svc_tailor_salon', serviceKind: 'tailor_salon', districtId: 'dist_artisan_promenade', localPosition: { x: 28, y: 0, z: 26 }, facingYawRad: -1.57, floorId: 0, interactionRadiusM: 2.2, requiredClearanceM: 1.5 },
        { socketId: 'svc_blacksmith_atelier', serviceKind: 'blacksmith_atelier', districtId: 'dist_artisan_promenade', localPosition: { x: 42, y: 0, z: 40 }, facingYawRad: -1.57, floorId: 0, interactionRadiusM: 2.2, requiredClearanceM: 1.5 },
      ];

  const exhibitDisplaySockets = isFreeport
    ? [
        { exhibitId: 'exh_trophy_arch_01', districtId: 'dist_grand_quays', displayKind: 'trophy_arch', localPosition: { x: 0, y: 0, z: -45 }, facingYawRad: 0, floorId: 0, bounds: { min: { x: -4, y: 0, z: -2 }, max: { x: 4, y: 6, z: 2 } }, supportsProvenancePlaque: true, supportsVisitorInspection: true },
        { exhibitId: 'exh_relic_pedestal_01', districtId: 'dist_guild_concourse', displayKind: 'relic_pedestal', localPosition: { x: -30, y: 0, z: 24 }, facingYawRad: 0, floorId: 0, bounds: { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } }, supportsProvenancePlaque: true, supportsVisitorInspection: true },
        { exhibitId: 'exh_garment_mannequin_01', districtId: 'dist_auction_promenade', displayKind: 'garment_mannequin', localPosition: { x: 36, y: 0, z: 20 }, facingYawRad: 0, floorId: 0, bounds: { min: { x: -0.8, y: 0, z: -0.8 }, max: { x: 0.8, y: 2.2, z: 0.8 } }, supportsProvenancePlaque: true, supportsVisitorInspection: true },
        { exhibitId: 'exh_weapon_rack_01', districtId: 'dist_auction_promenade', displayKind: 'weapon_rack', localPosition: { x: 48, y: 0, z: 20 }, facingYawRad: 0, floorId: 0, bounds: { min: { x: -1.5, y: 0, z: -0.6 }, max: { x: 1.5, y: 2.2, z: 0.6 } }, supportsProvenancePlaque: true, supportsVisitorInspection: true },
        { exhibitId: 'exh_estate_plaque_01', districtId: 'dist_deepwell_gatehouse', displayKind: 'estate_showcase_plaque', localPosition: { x: 14, y: 0, z: 76 }, facingYawRad: Math.PI, floorId: 0, bounds: { min: { x: -1.2, y: 0, z: -0.5 }, max: { x: 1.2, y: 2.5, z: 0.5 } }, supportsProvenancePlaque: true, supportsVisitorInspection: true },
      ]
    : [
        { exhibitId: 'exh_garment_mannequin_01', districtId: 'dist_sun_plaza', displayKind: 'garment_mannequin', localPosition: { x: -10, y: 0, z: -16 }, facingYawRad: 0, floorId: 0, bounds: { min: { x: -0.8, y: 0, z: -0.8 }, max: { x: 0.8, y: 2.2, z: 0.8 } }, supportsProvenancePlaque: true, supportsVisitorInspection: true },
        { exhibitId: 'exh_relic_pedestal_01', districtId: 'dist_royal_citadel', displayKind: 'relic_pedestal', localPosition: { x: -24, y: 0, z: 20 }, facingYawRad: 0, floorId: 0, bounds: { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } }, supportsProvenancePlaque: true, supportsVisitorInspection: true },
        { exhibitId: 'exh_shop_signboard_01', districtId: 'dist_artisan_promenade', displayKind: 'shop_signboard', localPosition: { x: 24, y: 0, z: 18 }, facingYawRad: 0, floorId: 0, bounds: { min: { x: -1, y: 0, z: -0.4 }, max: { x: 1, y: 2.6, z: 0.4 } }, supportsProvenancePlaque: true, supportsVisitorInspection: true },
      ];

  return {
    hubId: isFreeport ? 'enclave_caravan_greysail_cove_port' : 'capital_morningstar_dawncrest',
    hubTier: tier,
    polityId: isFreeport ? 'neutral_greysail_freeport' : 'kingdom_morningstar',
    topologyVersion: 1,
    layer: 'L0_fixed_core',
    localBounds: {
      min: { x: -halfSpan, y: 0, z: -halfSpan },
      max: { x: halfSpan, y: 40, z: halfSpan },
    },
    districts,
    craftsmanshipBudget: {
      tier,
      minFootprintSpanMeters: floor.minFootprintSpanMeters,
      minDistrictCount: floor.minDistrictCount,
      minLandmarkCount: floor.minLandmarkCount,
      minInteractiveServiceSockets: floor.minInteractiveServiceSockets,
      minExhibitDisplaySockets: floor.minExhibitDisplaySockets,
      minAmbientPropDensityPer100Sqm: 6.5,
      requiresMultiStoryInteriors: true,
      requiresPromenadeLightingAndSignage: true,
      requiresHandcraftedSilhouettes: true,
      disallowBarePlaceholderGeometry: true,
      maxActiveDrawCallsPerDistrict: 28,
      voxelStyleVerified: true,
    },
    serviceSockets,
    arrivalSockets: [
      {
        socketId: 'arr_friend_rally_01',
        arrivalKind: 'friend_join',
        districtId: districts[0].districtId,
        localPosition: { x: 0, y: 0, z: -30 },
        facingYawRad: 0,
        floorId: 0,
        safeRadiusM: 4.5,
        maxSimultaneousActors: 8,
      },
    ],
    roadPorts: [
      {
        portId: 'port_imperial_north',
        portKind: 'imperial_road',
        localPosition: { x: 0, y: 0, z: halfSpan },
        outwardDirection: { x: 0, y: 0, z: 1 },
        widthMeters: 12,
        floorId: 0,
        blendCorridorLengthM: 24,
        targetDomainId: 0,
      },
    ],
    harborPorts: isFreeport
      ? [
          {
            portId: 'port_harbor_south_channel',
            portKind: 'harbor_channel',
            localPosition: { x: 0, y: 0, z: -halfSpan },
            outwardDirection: { x: 0, y: 0, z: -1 },
            widthMeters: 28,
            floorId: 0,
            blendCorridorLengthM: 40,
            targetDomainId: 0,
          },
        ]
      : [],
    exhibitDisplaySockets,
    protectedZones: [
      {
        id: 'prot_core_perimeter',
        label: 'Fixed Hub Core Perimeter',
        vertices: [
          { x: -halfSpan, z: -halfSpan },
          { x: halfSpan, z: -halfSpan },
          { x: halfSpan, z: halfSpan },
          { x: -halfSpan, z: halfSpan },
        ],
        protectionKind: 'no_procedural_overlap',
      },
    ],
    cameraSafeZones: [
      {
        min: { x: -60, y: 0, z: -60 },
        max: { x: 60, y: 28, z: 60 },
      },
    ],
  };
}

function makeValidLegacySaveEnvelope() {
  return {
    contractVersion: 1,
    schemaVersion: 20,
    gameVersion: '1.0.0-v20',
    campaignId: 'camp_cinder_7042',
    slotId: 'slot_1',
    revision: 4,
    savedAtUtc: '2026-12-14T07:00:00.000Z',
    units: {
      length: 'meter',
      time: 'second',
      angle: 'radian',
      currency: 'gp',
      currencyMinorUnit: 'cp',
      currencyMinorPerMajor: 100,
    },
    world: {
      seed: 'CINDER-7042-GORGE',
      generatorVersion: 2,
      regionId: 'anchor_mill_gorge',
      worldDeltas: {},
    },
    character: {
      id: 'hero_01',
      name: '艾尔文',
      level: 1,
      raceId: 'human',
      classId: 'fighter',
      originId: 'origin_border_hunter',
      abilities: { STR: 15, DEX: 14, CON: 13, INT: 10, WIS: 12, CHA: 8 },
      bodyProfile: {
        raceId: 'human',
        stature: 1.76,
        shoulderWidth: 0.44,
        chestDepth: 0.24,
        waistWidth: 0.31,
        hipWidth: 0.35,
        armLength: 0.64,
        legLength: 0.86,
        headScale: 1.0,
        footPlaneY: 0,
      },
      appearanceMorph: {
        faceShapeId: 'face_01_noble_oval',
        hairstyleId: 'hair_03_wayfarer_wave',
        hairColorId: 'hair_color_ash_brown',
        eyeStyleId: 'eye_02_amber_sharp',
        facialMarkId: 'mark_none',
        skinToneId: 'skin_03_warm_olive',
        bodyBuildId: 'balanced',
        heightScale: 1.0,
        morphHash: 'a94f2c10e8b73d01',
      },
      spawnWorldPos: { x: 0, y: 0, z: 0 },
      goldGp: 180,
      inventory: [{ id: 'item_iron_longsword', quantity: 1 }],
    },
    party: [],
    clock: {
      schemaVersion: 1,
      totalGameSeconds: 28800,
      fractionalSecond: 0,
      epochDay: 0,
      calendarId: 'cinder_imperial',
      baseRate: 60,
      lastEventSequence: 1,
    },
    systems: {
      combat: null,
      quests: null,
      inventory: null,
      wardrobe: null,
      maritime: null,
      leasedPremises: null,
      economy: null,
      companions: null,
    },
    rngState: null,
    v19Fidelity: {
      legacySourceVersion: 20,
      migratedFromLegacy: false,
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
    extensions: {},
    checksum: '9a8b7c6d',
  };
}

function makeValidAssetEntry(extra = {}) {
  return {
    id: 'relic_tailor_shears_01',
    name: '老裁缝铜剪',
    nameEn: 'Master Tailor Brass Shears',
    lore: '白桦城退隐裁缝留下的手工铜剪，刃口刻有双层剪裁标记。',
    category: 'relic',
    domain: 'relics_artifacts',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['tailoring', 'craft', 'whitebirch'],
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { x: -0.15, y: 0, z: -0.06 },
      max: { x: 0.15, y: 0.12, z: 0.06 },
    },
    colliders: [],
    budget: {
      category: 'relic',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 72,
      declaredPrimitives: 28,
      maxVertices: 3600,
      declaredVertices: 980,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_brass_metal', 'voxel_steel_polished'],
      instanced: false,
      voxelSizeMeters: 0.02,
      usesSmoothPrimitives: false,
    },
    iconRecipe: {
      recipeId: 'recipe_relic_tailor_shears_01',
      assetId: 'relic_tailor_shears_01',
      track: 'atlas',
      projection: 'orthographic',
      geometryId: 'geom_relic_tailor_shears_01',
      bakeResolutionPx: 256,
      outputSizePx: 128,
    },
    ...extra,
  };
}

/* ============================================================================
 * 1. Wave 8 Contract Inventory, Lock Integrity, Hygiene & @internal Tagging
 * ========================================================================== */

test('all 7 Wave 8 .d.ts files exist, export required symbols, uphold hygiene, and lock at contractVersion 1', () => {
  assert.equal(CONTRACT_VERSION, 1);
  assert.equal(validateContractVersion(1).ok, true);
  assert.equal(validateContractVersion(2).ok, false);

  for (const [fileName, symbols] of Object.entries(WAVE8_CONTRACT_FILES)) {
    const fullPath = path.join(CONTRACTS_DIR, fileName);
    assert.equal(fs.existsSync(fullPath), true, `Missing Wave 8 contract file: ${fileName}`);
    const content = fs.readFileSync(fullPath, 'utf8');

    for (const sym of symbols) {
      const declRegex = new RegExp(`export\\s+(?:interface|type|const\\s+enum|enum|class)\\s+${sym}\\b`);
      assert.match(content, declRegex, `${fileName} must export symbol "${sym}"`);
    }

    const hygiene = validateTextHygiene(content, fileName);
    assert.equal(hygiene.ok, true, `${fileName} failed text hygiene: ${JSON.stringify(hygiene.errors)}`);

    for (const m of content.matchAll(/from\s+['"]\.\/([A-Za-z0-9_-]+)\.js['"]/g)) {
      assert.equal(
        fs.existsSync(path.join(CONTRACTS_DIR, `${m[1]}.d.ts`)),
        true,
        `${fileName} imports ./${m[1]}.js which must resolve to ${m[1]}.d.ts`
      );
    }
  }

  // Verify HiddenFortuneVector carries @internal UI non-render warning in both Passport.d.ts and Rewards.d.ts
  const passportDts = fs.readFileSync(path.join(CONTRACTS_DIR, 'Passport.d.ts'), 'utf8');
  const rewardsDts = fs.readFileSync(path.join(CONTRACTS_DIR, 'Rewards.d.ts'), 'utf8');
  assert.match(passportDts, /@internal[\s\S]*never render numeric values in player UI/i);
  assert.match(rewardsDts, /@internal[\s\S]*never render numeric values in player UI/i);

  // Verify additive optional fields on existing AssetPackContract, Save, and Multiplayer .d.ts files
  const assetDts = fs.readFileSync(path.join(CONTRACTS_DIR, 'AssetPackContract.d.ts'), 'utf8');
  assert.match(assetDts, /export interface AssetDiscoveryMeta\b/);
  assert.match(assetDts, /discoveryMeta\?:\s*AssetDiscoveryMeta;/);
  assert.match(assetDts, /hubPlazaMeta\?:\s*HubPlazaAssetMeta;/);

  const saveDts = fs.readFileSync(path.join(CONTRACTS_DIR, 'Save.d.ts'), 'utf8');
  assert.match(saveDts, /profileId\?:\s*ProfileId;/);
  assert.match(saveDts, /passportRef\?:\s*SaveSliceRef;/);
  assert.match(saveDts, /worldInstanceRef\?:\s*SaveSliceRef;/);
  assert.match(saveDts, /dualSliceVersion\?:\s*1;/);

  const mpDts = fs.readFileSync(path.join(CONTRACTS_DIR, 'Multiplayer.d.ts'), 'utf8');
  assert.match(mpDts, /worldDescriptor\?:\s*WorldDescriptor/);
  assert.match(mpDts, /passportId\?:\s*PassportId/);
  assert.match(mpDts, /protocolCapabilities\?:\s*MultiplayerProtocolCapabilities/);

  // Verify SHA-256 lock covers all 26 files (18 legacy .d.ts + 7 Wave 8 .d.ts + validators.js)
  const lock = JSON.parse(fs.readFileSync(LOCK_PATH, 'utf8'));
  assert.equal(lock.contractVersion, 1);
  const onDiskFiles = fs
    .readdirSync(CONTRACTS_DIR)
    .filter((f) => f !== 'contract-lock.json')
    .sort();
  assert.equal(onDiskFiles.length, 26);

  const actualDigests = {};
  for (const name of onDiskFiles) {
    const buf = fs.readFileSync(path.join(CONTRACTS_DIR, name));
    actualDigests[name] = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(lock.files[name]?.bytes, buf.byteLength, `Byte length mismatch for ${name}`);
  }
  const lockCheck = validateContractLock(lock, actualDigests);
  assert.equal(lockCheck.ok, true, JSON.stringify(lockCheck.errors));
});

/* ============================================================================
 * 2. Decoupled Identity Validation (A-P01)
 * ========================================================================== */

test('validateIdentityId enforces decoupled canonical prefixes and rejects cross-domain collisions', () => {
  for (const [kind, prefix] of Object.entries(IDENTITY_ID_PREFIXES)) {
    const validId = `${prefix}alpha_01`;
    assert.equal(validateIdentityId(validId, kind).ok, true, `Expected ${validId} to pass for ${kind}`);
    assert.equal(validateIdentityId(validId).ok, true, `Expected ${validId} to pass without kind`);
  }

  // Cross-domain collision: campaign ID MUST NOT be accepted as passportId or worldId
  const crossPassport = validateIdentityId('camp_v20_001', 'passport');
  assert.equal(crossPassport.ok, false);
  assert.ok(crossPassport.errors.some((e) => e.code === 'IDENTITY_PREFIX_MISMATCH'));

  const crossWorld = validateIdentityId('prof_user_001', 'world');
  assert.equal(crossWorld.ok, false);
  assert.ok(crossWorld.errors.some((e) => e.code === 'IDENTITY_PREFIX_MISMATCH'));

  // Reject bare unprefixed strings, traversal, uppercase, unknown kind, and emoji
  assert.equal(validateIdentityId('hero_01').ok, false);
  assert.equal(validateIdentityId('pass_../escape', 'passport').ok, false);
  assert.equal(validateIdentityId('pass_UPPER', 'passport').ok, false);
  assert.equal(validateIdentityId('pass_a', 'passport').ok, false);
  assert.equal(validateIdentityId('pass_ok_01', 'not_a_kind').ok, false);
  assert.equal(validateIdentityId('pass_ok_\u{1F525}', 'passport').ok, false);
});

/* ============================================================================
 * 3. Multi-Character PlayerProfileManifest & CharacterPassport (A-P01 / A-P02)
 * ========================================================================== */

test('validatePlayerProfileManifest supports multi-character profiles, shared codex, and heirloomStash', () => {
  const manifest = makeValidProfileManifest();
  const res = validatePlayerProfileManifest(manifest);
  assert.equal(res.ok, true, JSON.stringify(res.errors));

  // Without optional heirloomStash
  const withoutStash = makeValidProfileManifest();
  delete withoutStash.heirloomStash;
  assert.equal(validatePlayerProfileManifest(withoutStash).ok, true);

  // Reject unregistered activePassportId and duplicate passportIds
  const badManifest = makeValidProfileManifest({
    activePassportId: 'pass_unlisted_999',
    passportIds: ['pass_eve_001', 'pass_eve_001'],
  });
  const badRes = validatePlayerProfileManifest(badManifest);
  assert.equal(badRes.ok, false);
  assert.ok(badRes.errors.some((e) => e.code === 'DUPLICATE_PASSPORT_ID'));
  assert.ok(badRes.errors.some((e) => e.code === 'ACTIVE_PASSPORT_NOT_REGISTERED'));
});

test('validateCharacterPassport enforces unique item instances, packed blueprints, and internal HiddenFortuneVector', () => {
  const valid = makeValidCharacterPassport();
  const res = validateCharacterPassport(valid);
  assert.equal(res.ok, true, JSON.stringify(res.errors));

  // Reject bare base item IDs in equippedBySlot (must be ItemInstanceId inst_*)
  const bareEquipped = makeValidCharacterPassport();
  bareEquipped.possessions.equippedBySlot.mainHand = 'item_iron_longsword';
  const rEquip = validateCharacterPassport(bareEquipped);
  assert.equal(rEquip.ok, false);
  assert.ok(rEquip.errors.some((e) => e.code === 'IDENTITY_PREFIX_MISMATCH'));

  // Reject duplicate instanceId in inventory
  const dupInv = makeValidCharacterPassport();
  dupInv.possessions.inventory.push(makeValidPortableItem());
  const rDup = validateCharacterPassport(dupInv);
  assert.equal(rDup.ok, false);
  assert.ok(rDup.errors.some((e) => e.code === 'DUPLICATE_ITEM_INSTANCE_ID'));

  // Reject HiddenFortuneVector missing neverDisplayNumericValues guard or exposing numeric UI text
  const exposedFortune = makeValidCharacterPassport();
  exposedFortune.hiddenFortune.neverDisplayNumericValues = false;
  exposedFortune.hiddenFortune.numericDisplayText = '幸运值 68.0';
  exposedFortune.hiddenFortune.omenBand = 'invalid_band';
  const rFort = validateCharacterPassport(exposedFortune);
  assert.equal(rFort.ok, false);
  assert.ok(rFort.errors.some((e) => e.code === 'HIDDEN_FORTUNE_EXPOSURE_GUARD_MISSING'));
  assert.ok(rFort.errors.some((e) => e.code === 'HIDDEN_FORTUNE_UI_LEAK'));
  assert.ok(rFort.errors.some((e) => e.code === 'INVALID_OMEN_BAND'));

  assert.equal(FORTUNE_OMEN_BANDS.includes('rare_alignment'), true);
});

/* ============================================================================
 * 4. WorldDescriptor (free_random & official_standard) (A-P02 / A-P03)
 * ========================================================================== */

test('validateWorldDescriptor validates free_random and official_standard worlds', () => {
  const freeRandom = {
    worldId: 'world_greybay_01',
    worldName: '灰湾大陆',
    worldSeed: 'CINDER-RANDOM-88412',
    worldMode: 'free_random',
    generatorVersion: 3,
    hubTopologyVersion: 1,
    gameplayManifestHash: 'a91f30c4e8b71201',
    rulesetHash: 'b22d84a901cc4f11',
    rarityPlanVersion: 1,
  };
  assert.equal(validateWorldDescriptor(freeRandom).ok, true);

  const officialStandard = {
    ...freeRandom,
    worldId: 'world_standard_01',
    worldMode: 'official_standard',
    presetId: 'standard_01',
  };
  assert.equal(validateWorldDescriptor(officialStandard).ok, true);

  // official_standard without presetId MUST fail
  const missingPreset = { ...freeRandom, worldMode: 'official_standard' };
  const rMissing = validateWorldDescriptor(missingPreset);
  assert.equal(rMissing.ok, false);
  assert.ok(rMissing.errors.some((e) => e.code === 'MISSING_STANDARD_PRESET_ID'));

  // Wrong worldId prefix & invalid worldMode
  const badDesc = {
    ...freeRandom,
    worldId: 'camp_not_a_world',
    worldMode: 'global_mmo',
    generatorVersion: 0,
  };
  const rBad = validateWorldDescriptor(badDesc);
  assert.equal(rBad.ok, false);
  assert.ok(rBad.errors.some((e) => e.code === 'IDENTITY_PREFIX_MISMATCH'));
  assert.ok(rBad.errors.some((e) => e.code === 'INVALID_WORLD_MODE'));
  assert.ok(rBad.errors.some((e) => e.code === 'INVALID_GENERATOR_VERSION'));
});

/* ============================================================================
 * 5. Data-Driven Tunable RarityTuningProfile & ProvenanceStamp (A-P06)
 * ========================================================================== */

test('validateRarityTuningProfile validates 5-tier tunable budgets and rejects T3/T4 inflation violations', () => {
  const valid = makeValidRarityTuningProfile();
  const res = validateRarityTuningProfile(valid);
  assert.equal(res.ok, true, JSON.stringify(res.errors));

  // Verify T3/T4 cannot auto-refresh on timer or duplicate families, even via override
  const badProfile = makeValidRarityTuningProfile();
  badProfile.tiers[3].replenishCooldownDays = 10;
  badProfile.tiers[4].allowDuplicateFamilyInWorld = true;
  badProfile.tiers[2].minPerWorld = 30;
  badProfile.tiers[2].maxPerWorld = 10;
  badProfile.override.tierOverrides[4] = { replenishCooldownDays: 3, allowDuplicateFamilyInWorld: true };
  badProfile.override.forcedFamilyIds = ['fam_winter_blizzard_lost_bell'];

  const rBad = validateRarityTuningProfile(badProfile);
  assert.equal(rBad.ok, false);
  assert.ok(rBad.errors.some((e) => e.code === 'HIGH_TIER_TIMER_REFRESH_FORBIDDEN'));
  assert.ok(rBad.errors.some((e) => e.code === 'HIGH_TIER_DUPLICATE_FAMILY_FORBIDDEN'));
  assert.ok(rBad.errors.some((e) => e.code === 'INVERTED_TIER_RANGE'));
  assert.ok(rBad.errors.some((e) => e.code === 'CONFLICTING_FAMILY_OVERRIDE'));

  assert.deepEqual([...REWARD_CATEGORIES], [
    'weapon',
    'armor_relic',
    'skill_art',
    'rare_affix',
    'title',
    'signature_appearance',
    'life_masterwork',
  ]);
  assert.deepEqual([...REWARD_GRANT_SCOPES], ['per_player', 'world_unique', 'shared_witness']);
});

test('validateProvenanceStamp enforces short seed digest, decoupled IDs, and verified issuer/signature', () => {
  assert.equal(validateProvenanceStamp(makeValidProvenance()).ok, true);

  const verifiedStamp = makeValidProvenance({
    trustDomain: 'verified',
    issuerId: 'season_authority_s1',
    signature: 'ed25519_sig_abcdef123456',
    parentInstanceIds: ['inst_parent_deer_00'],
  });
  assert.equal(validateProvenanceStamp(verifiedStamp).ok, true);

  // Reject raw full worldSeed in originSeedDigest and unverified verified-trust claims
  const forged = makeValidProvenance({
    originSeedDigest: 'CINDER-FULL-RAW-WORLD-SEED-EXPOSED',
    trustDomain: 'verified',
  });
  const rForged = validateProvenanceStamp(forged);
  assert.equal(rForged.ok, false);
  assert.ok(rForged.errors.some((e) => e.code === 'INVALID_SEED_DIGEST'));
  assert.ok(rForged.errors.some((e) => e.code === 'MISSING_VERIFIED_ISSUER'));
  assert.ok(rForged.errors.some((e) => e.code === 'MISSING_VERIFIED_SIGNATURE'));
});

/* ============================================================================
 * 6. AssetDiscoveryMeta Optionality & Track C Authority Boundary (A-P08)
 * ========================================================================== */

test('AssetDiscoveryMeta is strictly optional on AssetEntryDescriptor and enforces Track C permission boundaries', () => {
  // 1. Existing entry WITHOUT discoveryMeta passes 100% unchanged
  const legacyEntry = makeValidAssetEntry();
  assert.equal(validateAssetEntryDescriptor(legacyEntry).ok, true);

  // 2. Entry WITH valid discoveryMeta passes
  const validMeta = {
    schemaVersion: 1,
    rarityTier: 4,
    provenanceEligible: true,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_old_tailor_last_order',
    variantId: 'var_whitebirch_brass',
    appearanceSignature: 'sig_tailor_double_shears_v1',
    biomeTags: ['temperate_birch_forest'],
    climateTags: ['mild_autumn'],
    cultureTags: ['emeraldbough'],
    sourceEventTags: ['old_tailor_last_order'],
    blueprintEligible: false,
    companionEligible: false,
    hybridProfileId: 'hybrid_craft_metallic_01',
    i18nKey: 'item.relic_tailor_shears.name',
    i18nLoreKey: 'item.relic_tailor_shears.lore',
  };
  assert.equal(validateAssetDiscoveryMeta(validMeta).ok, true);
  assert.equal(validateAssetEntryDescriptor(makeValidAssetEntry({ discoveryMeta: validMeta })).ok, true);

  // 3. Reject Track C attempts to declare core-adjudicated drop probabilities or combat math
  const overreachingMeta = {
    ...validMeta,
    dropRate: 0.99,
    combatDamageBonus: 50,
    verifiedSignature: 'fake_sig',
    rarityTier: 9,
    rewardCategory: 'illegal_category',
  };
  const rOver = validateAssetDiscoveryMeta(overreachingMeta);
  assert.equal(rOver.ok, false);
  assert.ok(rOver.errors.some((e) => e.code === 'FORBIDDEN_CORE_ADJUDICATED_FIELD'));
  assert.ok(rOver.errors.some((e) => e.code === 'INVALID_RARITY_TIER'));
  assert.ok(rOver.errors.some((e) => e.code === 'INVALID_REWARD_CATEGORY'));
});

/* ============================================================================
 * 7. Plot-Local Documents & PortableBlueprint Boundaries (A-P07)
 * ========================================================================== */

test('validatePlotLocalDocument enforces plot_local coordinates and blocks live assets in PortableBlueprint', () => {
  const validBlueprint = makeValidPortableBlueprint();
  assert.equal(validatePlotLocalDocument(validBlueprint).ok, true);

  const validLayout = {
    schemaVersion: 1,
    plotId: 'plot_homestead_01',
    worldId: 'world_greybay_01',
    coordinateSpace: 'plot_local',
    gridSizeM: 0.5,
    localBounds: validBlueprint.localBounds,
    plotRevision: 7,
    buildings: validBlueprint.buildings,
    furnishings: validBlueprint.furnishings,
  };
  assert.equal(validatePlotLocalDocument(validLayout).ok, true);

  // Reject hardcoded world coordinates and live assets inside blueprint
  const dirtyBlueprint = makeValidPortableBlueprint({
    coordinateSpace: 'world',
    worldPos: { x: 1024, y: 12, z: -880 },
    excludesLiveAssets: false,
    goldGp: 5000,
    inventory: [],
    livestockStates: [{ id: 'cow_1' }],
  });
  dirtyBlueprint.buildings[0].transform.worldX = 1024;

  const rDirty = validatePlotLocalDocument(dirtyBlueprint);
  assert.equal(rDirty.ok, false);
  assert.ok(rDirty.errors.some((e) => e.code === 'HARDCODED_WORLD_COORDS_FORBIDDEN'));
  assert.ok(rDirty.errors.some((e) => e.code === 'BLUEPRINT_LIVE_ASSET_GUARD_MISSING'));
  assert.ok(rDirty.errors.some((e) => e.code === 'BLUEPRINT_LIVE_ASSET_FORBIDDEN'));
});

/* ============================================================================
 * 8. Grand Luxurious Fixed Core HubAnchor Validation (A-P03)
 * ========================================================================== */

test('validateHubAnchor passes grand_freeport and grand_capital_plaza and rejects bare placeholders', () => {
  assert.deepEqual([...HUB_TIERS], ['grand_freeport', 'grand_capital_plaza']);

  const freeport = makeValidGrandHubAnchor('grand_freeport');
  const rFree = validateHubAnchor(freeport);
  assert.equal(rFree.ok, true, JSON.stringify(rFree.errors));

  const capital = makeValidGrandHubAnchor('grand_capital_plaza');
  const rCap = validateHubAnchor(capital);
  assert.equal(rCap.ok, true, JSON.stringify(rCap.errors));

  // Bare small placeholder hub MUST be strictly rejected
  const tinyPlaceholder = makeValidGrandHubAnchor('grand_freeport');
  tinyPlaceholder.localBounds = {
    min: { x: -12, y: 0, z: -12 },
    max: { x: 12, y: 10, z: 12 },
  };
  tinyPlaceholder.craftsmanshipBudget.minFootprintSpanMeters = 24;
  tinyPlaceholder.craftsmanshipBudget.disallowBarePlaceholderGeometry = false;
  tinyPlaceholder.craftsmanshipBudget.requiresHandcraftedSilhouettes = false;
  tinyPlaceholder.districts = tinyPlaceholder.districts.slice(0, 1);
  tinyPlaceholder.harborPorts = [];

  const rTiny = validateHubAnchor(tinyPlaceholder);
  assert.equal(rTiny.ok, false);
  assert.ok(rTiny.errors.some((e) => e.code === 'HUB_PLACEHOLDER_SCALE_REJECTED'));
  assert.ok(rTiny.errors.some((e) => e.code === 'BARE_PLACEHOLDER_FORBIDDEN'));
  assert.ok(rTiny.errors.some((e) => e.code === 'HANDCRAFTED_SILHOUETTES_REQUIRED'));
  assert.ok(rTiny.errors.some((e) => e.code === 'HUB_DISTRICT_COUNT_TOO_LOW'));
  assert.ok(rTiny.errors.some((e) => e.code === 'FREEPORT_MISSING_HARBOR_PORT'));
});

/* ============================================================================
 * 9. Backward Compatibility with Legacy SaveEnvelope + Dual-Slice Refs (A-P02)
 * ========================================================================== */

test('SaveEnvelope remains 100% backward compatible and validates optional Wave 8 dual-slice refs', () => {
  // 1. Legacy V20 save without Wave 8 fields passes cleanly
  const legacy = makeValidLegacySaveEnvelope();
  assert.equal(validateSaveEnvelope(legacy).ok, true);

  // 2. V20 save with optional Wave 8 dual-slice refs passes cleanly
  const dualSlice = {
    ...legacy,
    profileId: 'prof_player_001',
    passportRef: {
      id: 'pass_eve_001',
      revision: 12,
      checksum: 'a1b2c3d4',
      storageFormatVersion: 1,
    },
    worldInstanceRef: {
      id: 'world_greybay_01',
      revision: 8,
      checksum: 'deadbeef',
      storageFormatVersion: 1,
    },
    dualSliceVersion: 1,
  };
  assert.equal(validateSaveEnvelope(dualSlice).ok, true);

  // 3. Malformed optional dual-slice ref fails explicitly
  const badDual = {
    ...dualSlice,
    profileId: 'wrong_prefix',
    dualSliceVersion: 2,
    passportRef: { id: 'world_wrong_kind', revision: -1, checksum: 'not_hex!', storageFormatVersion: 2 },
  };
  const rBad = validateSaveEnvelope(badDual);
  assert.equal(rBad.ok, false);
  assert.ok(rBad.errors.some((e) => e.code === 'IDENTITY_PREFIX_MISMATCH'));
  assert.ok(rBad.errors.some((e) => e.code === 'INVALID_DUAL_SLICE_VERSION'));
});
